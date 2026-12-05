#!/usr/bin/env python3
"""Measured heights and roof shapes for every 2023 CT footprint in West Hartford (data/weha-town-buildings-2023.json).

  PY=/path/to/venv/bin/python          # needs numpy + pyproj (the lidar_heights.py venv has both)
  $PY -I tools/town_heights.py --cache DIR            # fetch (cached) + measure + write the JSON
  $PY -I tools/town_heights.py --cache DIR --dry      # measure + report only
  python3 tools/export_town_tiles.py                   # then re-export data/tiles/weha-town/*

Sources (both public, fetched politely, cached in --cache; keep it outside the repo: downloads are untrusted data,
so run with python -I):
  roofs   Connecticut 3D Buildings (2023 lidar-derived, Dewberry for the CT GIS Office; CC0 1.0), the I3S scene
          service https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer
          (item a7a66b4375934b70900864f7c86282e8). Leaf nodes of the mesh pyramid hold the full-detail meshes
          (uncompressed geometry buffer 0: positions as Float32 offsets from the node OBB centre in EPSG:3857 metres,
          heights in metres, per-feature face ranges). Only leaves whose OBB touches the town bbox are fetched.
  ground  CT ECO 2023 bare-earth DEM image service (2 ft cells, EPSG:6434 NAD83(2011) CT state plane ft, NAVD88
          GEOID18 ft) https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023/ImageServer, exported as
          raw float32 at 1 m cells in 4000 x 4000 px chunks.

Method, per footprint (outer ring minus holes, town-local metres):
  roof skin  up-facing mesh triangles (normal y > 0.1) of every 3D feature are sampled at ~4 points / m2; the samples inside
             the footprint (more than 0.5 m in from the outline when the footprint is > 60 m2) are reduced to the
             highest sample per 1 m cell, keeping that sample's slope and aspect.
  ground     median DEM 1.5 m outside the outline (the same rule as tools/lidar_heights.py, and close to the builder's
             median ground along the outline). Mesh heights are put on the DEM datum with one town-wide offset
             (median of mesh base minus the lowest DEM sample along the outline: the 3D models are extruded down to a
             flat base at about that level).
  h          p95 of the skin heights above ground when the roof reads as pitched, else p90 (as lidar_heights.py),
             clamped to 2.5..80 m. Measured when cover (skin cells / footprint m2) >= 0.5 and >= 4 cells.
  roof       share of skin cells sloped 12..55 deg: >= 0.55 -> pitched: 'gabled', or 'hipped' when > 25 % of the
             sloped cells face across the main ridge axis; < 0.25 -> 'flat'; between -> 'mixed'.
             `roof` (read by src/buildings.js) is only set to 'gabled' / 'hipped'; `roof_shape` carries all four.
Footprints without enough mesh cover keep their previous h / height_source (see the report for counts).
Re-runs are idempotent: the pre-measurement h / height_source are kept in h_prev / height_source_prev.
"""
import argparse, gzip, json, math, os, sys, time, urllib.parse, urllib.request

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from lidar_heights import Proj, Index, inside, edge_dist, outward, area, ring_arr  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
SRC = os.path.join(DATA, 'weha-town-buildings-2023.json')
BOUNDARY = os.path.join(DATA, 'west-hartford-boundary.geojson')
TOWN = os.path.join(DATA, 'weha-town.json')
SCENE = 'https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0'
DEM = 'https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023/ImageServer/exportImage'
UA = 'weha-simulator/1.0 (public CT 2023 building data)'
FT = 0.3048006096012192
R3857 = 6378137.0
SOURCE = 'ct3d-2023'
MEASURED = {'ct3d-2023', 'lidar-2023', 'lidar-2016'}


def get(url, path=None, data=None, tries=6, pause=0.3):
    if path and os.path.exists(path): return open(path, 'rb').read()
    for k in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=180) as r: b = r.read()
            if b[:2] == b'\x1f\x8b': b = gzip.decompress(b)
            if path:
                with open(path + '.part', 'wb') as f: f.write(b)
                os.replace(path + '.part', path)
            time.sleep(pause)
            return b
        except Exception as e:
            wait = min(60, 4 * 2 ** k)
            print(f'  {url[-60:]}: {e}; retry in {wait}s', file=sys.stderr); time.sleep(wait)
    raise RuntimeError(f'could not fetch {url}')


# ---- CT 3D Buildings (I3S) ----------------------------------------------------------------------------------------
def merc(lon, lat): return lon * math.pi / 180 * R3857, math.log(math.tan((90 + lat) * math.pi / 360)) * R3857

def scene_leaves(cache, bbox):
    """leaf nodes of the mesh pyramid whose OBB (as a circle) touches bbox = (s, w, n, e)"""
    s, w, n, e = bbox
    (x0, y0), (x1, y1) = merc(w, s), merc(e, n)
    pages = {}
    def node(i):
        pg = i // 64
        if pg not in pages:
            pages[pg] = json.loads(get(f'{SCENE}/nodepages/{pg}', os.path.join(cache, f'nodepage_{pg}.json')))['nodes']
        return pages[pg][i % 64]
    stack, leaves = [0], []
    while stack:
        nd = node(stack.pop()); c = nd['obb']['center']; r = math.hypot(*nd['obb']['halfSize'][:2])
        if c[0] + r < x0 or c[0] - r > x1 or c[1] + r < y0 or c[1] - r > y1: continue
        if nd.get('children'): stack += nd['children']
        elif 'mesh' in nd: leaves.append(nd)
    return leaves

def leaf_mesh(cache, nd):
    """-> (abs EPSG:3857 x, y, height m) per vertex of the non-indexed triangle list, feature ids, face ranges"""
    res = nd['mesh']['geometry']['resource']
    b = get(f'{SCENE}/nodes/{res}/geometries/0', os.path.join(cache, f'geom_{res}.bin'), pause=0.25)
    vc, fc = (int(v) for v in np.frombuffer(b[:8], np.uint32))
    o = 8
    pos = np.frombuffer(b, np.float32, vc * 3, o).reshape(-1, 3).astype(np.float64); o += vc * 12
    o += vc * 12 + vc * 8 + vc * 4  # normal, uv0, color
    fid = np.frombuffer(b, np.uint64, fc, o).astype(np.int64); o += fc * 8
    fr = np.frombuffer(b, np.uint32, fc * 2, o).reshape(-1, 2).astype(np.int64); o += fc * 8
    if o != len(b): raise ValueError(f'geometry {res}: unexpected layout ({o} != {len(b)})')
    pos += np.asarray(nd['obb']['center'])   # offsets are in the vertex CRS axes, not the OBB frame
    return pos, fid, fr

def to_local(proj, X, Y):
    lon = X / R3857 * 180 / math.pi
    lat = (2 * np.arctan(np.exp(Y / R3857)) - math.pi / 2) * 180 / math.pi
    return proj(lat, lon)

def sample_roofs(cache, leaves, proj, step=0.7):
    """-> points dict (x, z, y abs mesh m, slope deg, aspect rad, base: mesh base m of the feature), feature count"""
    parts, seen = [], set()
    for k, nd in enumerate(leaves):
        pos, fid, fr = leaf_mesh(cache, nd)
        x, z = to_local(proj, pos[:, 0], pos[:, 1])
        T = np.stack([x, z, pos[:, 2]], 1).reshape(-1, 3, 3)   # triangle, corner, (x, z, y)
        base = np.empty(len(T)); keep = np.zeros(len(T), bool)
        for f, (a, b) in zip(fid, fr):
            if f in seen: continue   # a feature is stored once per leaf; guard against repeats across leaves
            seen.add(f); base[a:b + 1] = T[a:b + 1, :, 2].min(); keep[a:b + 1] = True
        e1, e2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]
        nrm = np.cross(e1, e2)   # (x, z, y) cross; y-up component sign depends on handedness: use |.| and wall test
        L = np.linalg.norm(nrm, axis=1); ok = L > 1e-6
        ny = np.where(ok, nrm[:, 2] / np.maximum(L, 1e-9), 0)
        # (x east, z south, y up) is left-handed, so an upward face has ny < 0 here when wound CCW from above;
        # the meshes are not consistently wound, so take the face as roof when it is not a wall (|ny| > 0.1)
        # and not the flat base (its lowest corner above the feature base + 1.5 m or it is sloped).
        up = keep & ok & (np.abs(ny) > 0.1)
        zmin = T[:, :, 2].min(1)
        up &= (zmin > base + 1.5) | (np.abs(ny) < 0.98)
        T, nrm, base = T[up], nrm[up], base[up]
        nrm = nrm * np.sign(nrm[:, 2:3]); nrm /= np.linalg.norm(nrm, axis=1, keepdims=True)
        slope = np.degrees(np.arccos(np.clip(nrm[:, 2], -1, 1)))
        aspect = np.arctan2(nrm[:, 1], nrm[:, 0])
        # lattice of m x m sub-triangles; m from the plan area so slivers are not oversampled (~2 samples / m2)
        pa = 0.5 * np.abs((T[:, 1, 0] - T[:, 0, 0]) * (T[:, 2, 1] - T[:, 0, 1]) - (T[:, 2, 0] - T[:, 0, 0]) * (T[:, 1, 1] - T[:, 0, 1]))
        m = np.clip(np.ceil(np.sqrt(pa * 2) / step), 1, 400).astype(int)
        for mm in np.unique(m):
            sel = np.flatnonzero(m == mm)
            ii, jj = np.meshgrid(np.arange(mm), np.arange(mm), indexing='ij')
            up_ = (ii + jj) <= mm - 1; dn_ = (ii + jj) <= mm - 2
            u = np.r_[(ii[up_] + 1 / 3) / mm, (ii[dn_] + 2 / 3) / mm]; v = np.r_[(jj[up_] + 1 / 3) / mm, (jj[dn_] + 2 / 3) / mm]
            A, B, C = T[sel, 0], T[sel, 1], T[sel, 2]
            P = A[:, None] + (B - A)[:, None] * u[None, :, None] + (C - A)[:, None] * v[None, :, None]
            n = P.shape[1]
            parts.append((P[..., 0].ravel().astype(np.float32), P[..., 1].ravel().astype(np.float32), P[..., 2].ravel().astype(np.float32),
                          np.repeat(slope[sel], n).astype(np.float32), np.repeat(aspect[sel], n).astype(np.float32),
                          np.repeat(base[sel], n).astype(np.float32)))
        if (k + 1) % 50 == 0: print(f'  {k + 1}/{len(leaves)} leaves, {sum(len(p[0]) for p in parts):,} roof samples', flush=True)
    keys = ('x', 'z', 'y', 'slope', 'aspect', 'base')
    return {kk: np.concatenate([p[i] for p in parts]) for i, kk in enumerate(keys)}, len(seen)


# ---- CT ECO 2023 DEM ----------------------------------------------------------------------------------------------
class Dem:
    """bare-earth DEM on its native EPSG:6434 grid, sampled at town-local points (metres, NAVD88)"""
    def __init__(self, cache, proj, half_w, half_d, margin=150, res_ft=1 / FT, chunk=2000):
        from pyproj import Transformer
        self.proj = proj
        self.tr = Transformer.from_crs('EPSG:4326', 'EPSG:6434', always_xy=True)
        cx = [-half_w - margin, half_w + margin]; cz = [-half_d - margin, half_d + margin]
        lons = [proj.lon0 + x / proj.kx for x in cx]; lats = [proj.lat0 - z / proj.kz for z in cz]
        X, Y = self.tr.transform(*np.meshgrid(lons, lats))
        r = res_ft
        x0, x1 = math.floor(X.min() / 100) * 100, math.ceil(X.max() / 100) * 100
        y0, y1 = math.floor(Y.min() / 100) * 100, math.ceil(Y.max() / 100) * 100
        nx, ny = int(math.ceil((x1 - x0) / r)), int(math.ceil((y1 - y0) / r))
        self.x0, self.y1, self.r = x0, y0 + ny * r, r
        key = os.path.join(cache, f'dem_{x0}_{y0}_{nx}x{ny}.npy')
        if os.path.exists(key): self.E = np.load(key)
        else:
            E = np.full((ny, nx), np.nan, np.float32)
            for j0 in range(0, ny, chunk):
                for i0 in range(0, nx, chunk):
                    w, h = min(chunk, nx - i0), min(chunk, ny - j0)
                    bx0, by1 = x0 + i0 * r, self.y1 - j0 * r
                    q = urllib.parse.urlencode({'bbox': f'{bx0},{by1 - h * r},{bx0 + w * r},{by1}', 'bboxSR': 6434, 'imageSR': 6434,
                                                'size': f'{w},{h}', 'format': 'bsq', 'pixelType': 'F32', 'f': 'image',
                                                'interpolation': 'RSP_BilinearInterpolation'})
                    p = os.path.join(cache, f'dem_chunk_{bx0:.0f}_{by1:.0f}_{w}x{h}.bin')
                    b = get(f'{DEM}?{q}', p, pause=1.0)
                    v = np.frombuffer(b, np.float32, w * h).reshape(h, w).copy()
                    mask = np.unpackbits(np.frombuffer(b, np.uint8, offset=w * h * 4))[:w * h].reshape(h, w).astype(bool)
                    v[~mask] = np.nan
                    E[j0:j0 + h, i0:i0 + w] = v * FT
                    print(f'  DEM chunk {i0},{j0}: {mask.mean() * 100:.1f} % valid', flush=True)
            np.save(key, E); self.E = E
        print(f'DEM {self.E.shape[1]} x {self.E.shape[0]} cells of {r * FT:.2f} m, {np.isfinite(self.E).mean() * 100:.1f} % valid')

    def __call__(self, x, z):
        x = np.asarray(x, np.float64); z = np.asarray(z, np.float64)
        X, Y = self.tr.transform(self.proj.lon0 + x / self.proj.kx, self.proj.lat0 - z / self.proj.kz)
        fx = (X - self.x0) / self.r - 0.5; fy = (self.y1 - Y) / self.r - 0.5
        ny, nx = self.E.shape
        fx = np.clip(fx, 0, nx - 1.001); fy = np.clip(fy, 0, ny - 1.001)
        i, j = fx.astype(int), fy.astype(int); u, v = fx - i, fy - j
        E = self.E
        return (E[j, i] * (1 - u) * (1 - v) + E[j, i + 1] * u * (1 - v) + E[j + 1, i] * (1 - u) * v + E[j + 1, i + 1] * u * v)


# ---- per footprint --------------------------------------------------------------------------------------------------
def classify_roof(slope, aspect):
    if len(slope) < 8: return None, 0.0, None
    sloped = (slope > 12) & (slope < 55)
    frac = float(sloped.mean())
    pitch = float(np.median(slope[sloped])) if sloped.sum() >= 4 else None
    if frac < 0.25: return 'flat', frac, pitch
    if frac < 0.55: return 'mixed', frac, pitch
    asp = aspect[sloped]
    ax = 0.5 * np.arctan2(np.sin(2 * asp).mean(), np.cos(2 * asp).mean())   # main slope directions are +-ax
    off = np.abs(np.sin(asp - ax))                                       # ~1 for faces at 90 deg to them (hip ends)
    return ('hipped' if (off > 0.7).mean() > 0.25 else 'gabled'), frac, pitch

def measure(b, P, idx, dem):
    rings = [ring_arr(r) for r in b['rings']]
    outer = rings[0]
    if area(outer) < 0: outer = outer[::-1]
    a = abs(area(outer)) - sum(abs(area(r)) for r in rings[1:])
    gs = dem(*outward(outer).T); gs = gs[np.isfinite(gs)]
    res = {'area': a, 'n': 0, 'cover': 0.0, 'ground': float(np.median(gs)) if len(gs) else float('nan'),
           'gmin': float(gs.min()) if len(gs) else float('nan')}
    x0, z0 = outer.min(0); x1, z1 = outer.max(0)
    ids = idx.query(x0, z0, x1, z1)
    if len(ids) == 0: return res
    px, pz = P['x'][ids].astype(np.float64), P['z'][ids].astype(np.float64)
    m = inside(px, pz, outer)
    for r in rings[1:]: m &= ~inside(px, pz, r)
    sel = ids[m]
    if len(sel) and a > 60:
        d = edge_dist(P['x'][sel].astype(np.float64), P['z'][sel].astype(np.float64), outer); sel = sel[d > 0.5]
    if len(sel) == 0: return res
    y = P['y'][sel]
    ci, cj = np.floor(P['x'][sel]).astype(np.int64), np.floor(P['z'][sel]).astype(np.int64)
    key = cj * 1000003 + ci
    order = np.lexsort((-y, key)); key = key[order]; sel = sel[order]
    first = np.r_[True, key[1:] != key[:-1]]
    top = sel[first]
    res['n'] = int(len(top)); res['cover'] = min(1.0, len(top) / max(a, 1))
    res['y'] = P['y'][top].astype(np.float64); res['base'] = float(np.median(P['base'][top]))
    res['shape'], res['sloped'], res['pitch'] = classify_roof(P['slope'][top], P['aspect'][top])
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True, help='download cache (outside the repo)')
    ap.add_argument('--dry', action='store_true', help='measure and report, do not write')
    ap.add_argument('--min-cover', type=float, default=0.5)
    ap.add_argument('--report', help='per-footprint CSV')
    a = ap.parse_args()
    t0 = time.time()
    os.makedirs(a.cache, exist_ok=True)
    data = json.load(open(SRC))
    s, w, n, e = data['bbox']
    lat0, lon0 = data['center']
    proj = Proj(lat0, lon0)
    pad = 0.003
    bbox = (s - pad, w - pad, n + pad, e + pad)
    (xa, za), (xb, zb) = proj(bbox[0], bbox[1]), proj(bbox[2], bbox[3])
    half_w, half_d = max(abs(xa), abs(xb)), max(abs(za), abs(zb))

    dem = Dem(os.path.join(a.cache), proj, half_w, half_d)
    leaves = scene_leaves(a.cache, bbox)
    print(f'{len(leaves)} CT 3D Buildings leaf nodes touch the town bbox '
          f'({sum(l["mesh"]["geometry"]["featureCount"] for l in leaves):,} features)')
    P, nfeat = sample_roofs(a.cache, leaves, proj)
    keep = (np.abs(P['x']) < half_w + 50) & (np.abs(P['z']) < half_d + 50)
    P = {k: v[keep] for k, v in P.items()}
    print(f'{nfeat:,} 3D features, {len(P["x"]):,} roof samples in the bbox ({time.time() - t0:.0f} s)')
    idx = Index(P['x'], P['z'], float(P['x'].min()) - 10, float(P['z'].min()) - 10)

    # restore pre-measurement values so a re-run starts from the same input
    for b in data['buildings']:
        if 'h_prev' in b:
            b['h'] = b.pop('h_prev'); b['height_source'] = b.pop('height_source_prev', b['height_source'])
        for k in ('roof', 'roof_shape', 'roof_pitch', 'h_eave', 'h_max', 'ground_navd88', 'height_cover'): b.pop(k, None)

    rows = []
    for i, b in enumerate(data['buildings']):
        rows.append(measure(b, P, idx, dem))
        if (i + 1) % 5000 == 0: print(f'  measured {i + 1:,} footprints ({time.time() - t0:.0f} s)', flush=True)
    # one datum offset: mesh base (flat bottom of each model) vs the lowest DEM sample around the footprint
    d = np.array([r['base'] - r['gmin'] for r in rows if r['n'] >= 4 and r['cover'] >= a.min_cover and math.isfinite(r['gmin'])])
    off = float(np.median(d))
    print(f'mesh base - lowest DEM around the footprint: median {off:+.2f} m, p10..p90 {np.percentile(d, 10) - off:+.2f}..{np.percentile(d, 90) - off:+.2f}')

    got, shapes = 0, {}
    for b, r in zip(data['buildings'], rows):
        if not (r['n'] >= 4 and r['cover'] >= a.min_cover and math.isfinite(r['ground'])): continue
        hy = r['y'] - off - r['ground']
        pitched = r['shape'] in ('gabled', 'hipped')
        p10, p90, p95, mx = np.percentile(hy, [10, 90, 95, 100])
        h = round(float(min(80.0, max(2.5, p95 if pitched else p90))), 1)
        b['h_prev'] = b['h']; b['height_source_prev'] = b['height_source']
        b['h'] = h; b['height_source'] = SOURCE
        b['h_max'] = round(float(max(mx, h)), 1)
        b['ground_navd88'] = round(r['ground'], 2)
        b['height_cover'] = round(r['cover'], 2)
        if r['shape']:
            b['roof_shape'] = r['shape']; shapes[r['shape']] = shapes.get(r['shape'], 0) + 1
        if pitched:
            b['roof'] = r['shape']
            b['h_eave'] = round(float(min(h, max(2.0, p10))), 1)
            if r['pitch']: b['roof_pitch'] = round(r['pitch'])
        got += 1
    N = len(rows)
    H = np.array([b['h'] for b in data['buildings'] if b['height_source'] == SOURCE])
    print(f'\n{got:,} of {N:,} footprints measured ({got / N * 100:.1f} %); roof shapes {shapes}')
    print('h p5/p25/p50/p75/p95/max:', ' / '.join(f'{v:.1f}' for v in np.percentile(H, [5, 25, 50, 75, 95, 100])))
    miss = [r for r in rows if not (r['n'] >= 4 and r['cover'] >= a.min_cover)]
    if miss:
        A = np.array([r['area'] for r in miss]); C = np.array([r['cover'] for r in miss])
        print(f'not measured: {len(miss):,}; area median {np.median(A):.0f} m2, {(A < 20).sum()} under 20 m2, '
              f'{(C == 0).sum()} with no mesh at all, {((C > 0) & (C < a.min_cover)).sum()} with partial cover')

    # town terrain datum: data/weha-town.json terrain is re-zeroed at the town centre
    zero = None
    if os.path.exists(TOWN):
        t = json.load(open(TOWN))['terrain']
        gx, gz = np.meshgrid(t['x0'] + np.arange(t['nx']) * t['dx'], t['z0'] + np.arange(t['nz']) * t['dz'])
        dd = dem(gx.ravel(), gz.ravel()) - np.asarray(t['h']); dd = dd[np.isfinite(dd)]
        zero = round(float(np.median(dd)), 2)
        print(f'DEM - town terrain grid: median {zero:.2f} m (NAVD88 of the terrain zero), p5..p95 '
              f'{np.percentile(dd, 5) - zero:+.2f}..{np.percentile(dd, 95) - zero:+.2f} m')
    if a.report:
        with open(a.report, 'w') as f:
            f.write('id,area,n,cover,ground,gmin,base,shape,sloped,pitch,h,h_prev,source\n')
            for b, r in zip(data['buildings'], rows):
                f.write(f"{b['id']},{r['area']:.1f},{r['n']},{r['cover']:.2f},{r['ground']:.2f},{r['gmin']:.2f},{r.get('base', float('nan')):.2f},"
                        f"{r.get('shape') or ''},{r.get('sloped', 0):.2f},{r.get('pitch') or ''},{b['h']},{b.get('h_prev', '')},{b['height_source']}\n")
    if a.dry: return print('\n--dry: not written')
    data['heights'] = {
        'tool': 'tools/town_heights.py',
        'source': 'Connecticut 3D Buildings 2023 (lidar-derived, CT GIS Office / Dewberry), CC0 1.0',
        'source_url': SCENE.rsplit('/layers', 1)[0],
        'ground_source': 'CT ECO 2023 bare-earth DEM (NAVD88 GEOID18), ' + DEM.rsplit('/exportImage', 1)[0],
        'units': 'metres', 'h': 'roof top above the median ground 1.5 m outside the outline (p95 of the 1 m roof skin when pitched, p90 otherwise)',
        'ground_datum': 'ground_navd88 is NAVD88 (GEOID18) metres', 'terrain_zero_navd88_m': zero,
        'mesh_to_dem_offset_m': round(off, 2),
        'measured': got, 'footprints': N, 'coverage_pct': round(got / N * 100, 1), 'roof_shapes': shapes,
        'built': time.strftime('%Y-%m-%d'),
    }
    data['height_note'] = ("height_source 'ct3d-2023' = measured from the CT 2023 3D Buildings meshes over the CT ECO 2023 DEM "
                           "(see 'heights'); other values are the earlier unmeasured OSM-derived heights or area placeholders.")
    cr = 'State of Connecticut GIS Office (2023 3D buildings, CC0 1.0); CT ECO / UConn (2023 lidar DEM)'
    if cr not in data['credits']: data['credits'].append(cr)
    with open(SRC, 'w') as f: json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
    print(f'\nwrote {SRC} ({os.path.getsize(SRC) // 1024} KB) in {time.time() - t0:.0f} s')


if __name__ == '__main__':
    main()
