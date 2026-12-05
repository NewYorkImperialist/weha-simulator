#!/usr/bin/env python3
"""Real building heights from USGS 3DEP LiDAR point clouds, written back into a baked data/<name>.json.

  python3 -I tools/lidar_heights.py --name weha --cache ~/.cache/bbs-lidar            # fetch + measure + write
  python3 -I tools/lidar_heights.py --name weha --cache DIR --dry                        # measure + report, write nothing

Needs: pip install "laspy[lazrs]" numpy pyproj  (use a venv; fetch_campus.py itself stays standard-library only).

Source: USGS Lidar Point Cloud project CT_Statewide_C16 (2016 spring, leaf-off; public domain), listed by the TNM API
(https://tnmaccess.nationalmap.gov/api/v1/products). Tiles are ~10 MB LAZ each and go into --cache, which should be
outside the repo: downloaded files are untrusted data, so run this with python -I.

CRS: the tiles are EPSG:6434 NAD83(2011) / Connecticut (US survey ft) + NAVD88 (GEOID12B) height in US survey ft.
x/y go through pyproj to lat/lon (EPSG:4326; NAD83(2011)->WGS84 is ~1 m here, below footprint accuracy), then through
the same equirectangular Proj as fetch_campus.py (centred on the bbox centre). Z is multiplied by 0.3048006 to metres.

Classes: this project only has 1 (unclassified) and 2 (ground) (+7/18 noise, 17 bridge deck): there is no class 6, so
roofs are single-return (number_of_returns == 1) non-ground points; the leaf-off canopy mostly gives multiple returns.

Per building (outer ring minus holes):
  ground  median of the bare-earth grid (1 m, from class-2 points, holes filled) sampled just outside the outline
  roof    single returns inside the footprint, more than 0.5 m in from the outline, higher than ground + 1.8 m;
          then the max per 1 m cell ("roof skin": drops anything under an overhang)
  h       p90 of the roof-skin cells (p95 when the roof reads as pitched), clamped to 2.5..80 m
  cover   share of the footprint's 1 m cells that have a roof-skin value. h is only replaced when cover >= 0.5 and
          there are >= 4 cells; otherwise the existing guess stays (post-2016 buildings, under canopy, tiny sheds).
          Names/ids in --keep (default POST_2016) always keep their guess.
  roof    when the building has no roof tag: slopes of the roof-skin raster; >= 55 % of cells sloped 12..55 deg ->
          'gabled' (or 'hipped' when the slope directions point four ways). Only for footprints <= 1500 m2.
With --tag, measured buildings also get 'lid': 1 so later steps can see where h came from (off by default: size).
"""
import argparse, json, math, os, sys, time, urllib.parse, urllib.request

import numpy as np

UA = 'campus-toolkit/1.0'
TNM = 'https://tnmaccess.nationalmap.gov/api/v1/products'
PROJECT = 'CT_Statewide_C16'
FT = 0.3048006096012192
# built (or rebuilt) after the spring-2016 flight, so the point cloud shows what stood there before
POST_2016 = ['The Byline']  # 920 Farmington Ave, 5 storeys, opened ~2021
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')


class Proj:  # same numbers as fetch_campus.Proj
    def __init__(self, lat0, lon0):
        self.lat0, self.lon0 = lat0, lon0
        self.kx = 111320.0 * math.cos(math.radians(lat0))
        self.kz = 110574.0
    def __call__(self, lat, lon):
        return ((lon - self.lon0) * self.kx, -(lat - self.lat0) * self.kz)


# ---- fetch --------------------------------------------------------------------------------------------------------
def get(url, path=None, tries=8):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=120) as r:
                if not path: return r.read()
                with open(path + '.part', 'wb') as f:
                    while True:
                        b = r.read(1 << 20)
                        if not b: break
                        f.write(b)
                os.replace(path + '.part', path)
                return path
        except Exception as e:
            wait = min(60, 5 * 2 ** k)
            print(f'  {os.path.basename(url)}: {e}; retry in {wait}s', file=sys.stderr)
            time.sleep(wait)
    raise RuntimeError(f'could not fetch {url}')

def fetch_tiles(bbox, cache):
    s, w, n, e = bbox
    q = urllib.parse.urlencode({'datasets': 'Lidar Point Cloud (LPC)', 'bbox': f'{w},{s},{e},{n}', 'max': 100})
    items = json.loads(get(f'{TNM}?{q}'))['items']
    urls = sorted({it['downloadURL'] for it in items if PROJECT in it['title'] and it['downloadURL'].endswith('.laz')})
    print(f'{len(urls)} {PROJECT} tiles')
    out = []
    for u in urls:
        p = os.path.join(cache, os.path.basename(u))
        if not os.path.exists(p):
            print(f'  fetching {os.path.basename(u)}')
            get(u, p); time.sleep(2)  # rockyweb answers 429 to bursts
        out.append(p)
    return out


# ---- points -------------------------------------------------------------------------------------------------------
def load_points(tiles, proj, half_w, half_d, cache, margin=60):
    """-> dict of x, z (local m), h (NAVD88 m), c (class), single (bool). Cached as points_<lat0>_<lon0>.npz."""
    key = os.path.join(cache, f'points_{proj.lat0:.6f}_{proj.lon0:.6f}_{len(tiles)}.npz')
    if os.path.exists(key):
        P = np.load(key); return {k: P[k] for k in P.files}
    import laspy
    from pyproj import CRS, Transformer
    parts = []
    for t in tiles:
        f = laspy.read(t)
        crs = f.header.parse_crs()
        src = CRS.from_epsg(6434) if crs is None else (crs.sub_crs_list[0] if crs.is_compound else crs)
        zunit = 1.0
        if crs is not None and crs.is_compound:
            u = crs.sub_crs_list[1].axis_info[0].unit_conversion_factor
            zunit = u
        elif 'foot' in src.axis_info[0].unit_name.lower():
            zunit = FT
        tr = Transformer.from_crs(src, 'EPSG:4326', always_xy=True)
        c = np.asarray(f.classification)
        ok = (c == 1) | (c == 2)
        ok &= ~np.asarray(f.withheld, bool)
        lon, lat = tr.transform(np.asarray(f.x)[ok], np.asarray(f.y)[ok])
        x, z = proj(lat, lon)
        keep = (np.abs(x) < half_w + margin) & (np.abs(z) < half_d + margin)
        single = (np.asarray(f.number_of_returns)[ok] == 1)
        parts.append((x[keep].astype(np.float32), z[keep].astype(np.float32),
                      (np.asarray(f.z)[ok][keep] * zunit).astype(np.float32), c[ok][keep], single[keep]))
        print(f'  {os.path.basename(t)}: {src.name}, z unit {zunit:.7f} m, {keep.sum():,} points kept')
    P = {k: np.concatenate([p[i] for p in parts]) for i, k in enumerate(('x', 'z', 'h', 'c', 'single'))}
    np.savez(key, **P)
    return P


# ---- bare earth ---------------------------------------------------------------------------------------------------
class Grid:
    def __init__(self, x0, z0, d, nx, nz): self.x0, self.z0, self.d, self.nx, self.nz = x0, z0, d, nx, nz
    def ij(self, x, z):
        return (np.clip(((x - self.x0) / self.d).astype(int), 0, self.nx - 1),
                np.clip(((z - self.z0) / self.d).astype(int), 0, self.nz - 1))

def make_dtm(P, half_w, half_d, d=1.0, margin=50):
    g = Grid(-half_w - margin, -half_d - margin, d, int((2 * (half_w + margin)) / d) + 1, int((2 * (half_d + margin)) / d) + 1)
    m = P['c'] == 2
    i, j = g.ij(P['x'][m], P['z'][m])
    k = j * g.nx + i
    s = np.bincount(k, P['h'][m].astype(np.float64), g.nx * g.nz); n = np.bincount(k, None, g.nx * g.nz)
    E = np.where(n > 0, s / np.maximum(n, 1), np.nan).reshape(g.nz, g.nx)
    print(f'bare earth: {np.isfinite(E).mean() * 100:.1f} % of 1 m cells measured')
    # fill holes (under buildings, water) by repeated neighbour averaging, coarse-to-fine enough for building scale
    for _ in range(400):
        bad = ~np.isfinite(E)
        if not bad.any(): break
        Ep = np.pad(E, 1, constant_values=np.nan)
        nb = np.stack([Ep[1 + a:1 + a + g.nz, 1 + b:1 + b + g.nx] for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b])
        cnt = np.isfinite(nb).sum(0)
        mean = np.where(cnt > 0, np.nansum(nb, 0) / np.maximum(cnt, 1), np.nan)
        E = np.where(bad, mean, E)
    g.E = E
    return g

def sample(g, x, z):
    fx = np.clip((np.asarray(x) - g.x0) / g.d - 0.5, 0, g.nx - 1.001); fz = np.clip((np.asarray(z) - g.z0) / g.d - 0.5, 0, g.nz - 1.001)
    i, j = fx.astype(int), fz.astype(int); u, v = fx - i, fz - j
    E = g.E
    return (E[j, i] * (1 - u) * (1 - v) + E[j, i + 1] * u * (1 - v) + E[j + 1, i] * (1 - u) * v + E[j + 1, i + 1] * u * v)


# ---- geometry -----------------------------------------------------------------------------------------------------
def ring_arr(flat): return np.asarray(flat, np.float64).reshape(-1, 2)

def inside(px, pz, r):
    """even-odd ray cast, vectorised over points"""
    res = np.zeros(len(px), bool)
    xa, za = r[:, 0], r[:, 1]; xb, zb = np.roll(xa, -1), np.roll(za, -1)
    for k in range(len(r)):
        c = (za[k] > pz) != (zb[k] > pz)
        if not c.any(): continue
        xi = xa[k] + (pz - za[k]) * (xb[k] - xa[k]) / (zb[k] - za[k] + 1e-12)
        res ^= c & (px < xi)
    return res

def edge_dist(px, pz, r):
    a = r; b = np.roll(r, -1, 0); ab = b - a; L2 = np.maximum((ab ** 2).sum(1), 1e-12)
    best = np.full(len(px), np.inf)
    for k in range(len(r)):
        t = np.clip(((px - a[k, 0]) * ab[k, 0] + (pz - a[k, 1]) * ab[k, 1]) / L2[k], 0, 1)
        best = np.minimum(best, np.hypot(px - a[k, 0] - t * ab[k, 0], pz - a[k, 1] - t * ab[k, 1]))
    return best

def densify(r, step=1.0):
    out = []
    for a, b in zip(r, np.roll(r, -1, 0)):
        n = max(1, int(math.ceil(math.dist(a, b) / step)))
        out.append(a + (b - a) * np.arange(n)[:, None] / n)
    return np.vstack(out)

def outward(r, dist=1.5):
    """points just outside an outer ring (positive signed area in fetch_campus orientation, wall normal (dz, -dx))"""
    p = densify(r); nxt = np.roll(p, -1, 0); t = nxt - p
    L = np.maximum(np.hypot(t[:, 0], t[:, 1]), 1e-9)
    return p + np.c_[t[:, 1], -t[:, 0]] / L[:, None] * dist

def area(r): return 0.5 * (np.dot(r[:, 0], np.roll(r[:, 1], -1)) - np.dot(np.roll(r[:, 0], -1), r[:, 1]))


# ---- per building -------------------------------------------------------------------------------------------------
class Index:
    """points bucketed by 4 m cell for bbox queries"""
    def __init__(self, x, z, x0, z0, cell=4.0):
        self.x0, self.z0, self.cell = x0, z0, cell
        self.nx = int((x.max() - x0) / cell) + 2
        k = ((z - z0) // cell).astype(np.int64) * self.nx + ((x - x0) // cell).astype(np.int64)
        self.order = np.argsort(k, kind='stable'); self.keys = k[self.order]
    def query(self, xa, za, xb, zb):
        ia, ib = int((xa - self.x0) // self.cell), int((xb - self.x0) // self.cell)
        out = []
        for j in range(int((za - self.z0) // self.cell), int((zb - self.z0) // self.cell) + 1):
            lo, hi = np.searchsorted(self.keys, [j * self.nx + ia, j * self.nx + ib + 1])
            if hi > lo: out.append(self.order[lo:hi])
        return np.concatenate(out) if out else np.zeros(0, np.int64)

def roof_shape(cx, cz, ch):
    """cells (1 m) of the roof skin -> 'gabled' | 'hipped' | None, plus the sloped share"""
    if len(ch) < 12: return None, 0.0
    i0, j0 = cx.min(), cz.min()
    R = np.full((cz.max() - j0 + 1, cx.max() - i0 + 1), np.nan); R[cz - j0, cx - i0] = ch
    gz, gx = np.gradient(R)   # nan where a neighbour is missing
    ok = np.isfinite(gx) & np.isfinite(gz)
    if ok.sum() < 8: return None, 0.0
    sl = np.degrees(np.arctan(np.hypot(gx[ok], gz[ok])))
    sloped = (sl > 12) & (sl < 55)
    frac = sloped.mean()
    if frac < 0.55: return None, float(frac)
    asp = np.arctan2(gz[ok][sloped], gx[ok][sloped])
    ax = 0.5 * np.arctan2(np.sin(2 * asp).mean(), np.cos(2 * asp).mean())   # gable faces point along +-ax
    off = np.abs(np.sin(asp - ax))                                       # ~1 for faces at 90 deg to that
    return ('hipped' if (off > 0.7).mean() > 0.25 else 'gabled'), float(frac)

def measure(b, P, idx, dtm):
    rings = [ring_arr(r) for r in b['rings']]
    outer = rings[0]
    x0, z0 = outer.min(0); x1, z1 = outer.max(0)
    ids = idx.query(x0, z0, x1, z1)
    a = abs(area(outer)) - sum(abs(area(r)) for r in rings[1:])
    ground = float(np.median(sample(dtm, *outward(outer).T)))
    res = {'ground': ground, 'area': a, 'n': 0, 'cover': 0.0}
    if len(ids) == 0: return res
    px, pz = P['x'][ids].astype(np.float64), P['z'][ids].astype(np.float64)
    m = inside(px, pz, outer)
    for r in rings[1:]: m &= ~inside(px, pz, r)
    m &= P['c'][ids] != 2
    m &= P['single'][ids]
    m &= P['h'][ids] > ground + 1.8
    if m.sum() == 0: return res
    sel = np.flatnonzero(m)
    d = edge_dist(px[sel], pz[sel], outer)
    if a > 60: sel = sel[d > 0.5]
    if len(sel) == 0: return res
    hx = P['h'][ids][sel] - ground
    ci, cj = np.floor(px[sel]).astype(int), np.floor(pz[sel]).astype(int)
    key = cj.astype(np.int64) * 100000 + ci
    order = np.lexsort((-hx, key)); key, hx, ci, cj = key[order], hx[order], ci[order], cj[order]
    first = np.r_[True, key[1:] != key[:-1]]
    ch, cx, cz = hx[first], ci[first], cj[first]
    res['n'] = len(ch); res['cover'] = min(1.0, len(ch) / max(a, 1))
    shape, frac = roof_shape(cx, cz, ch)
    res['shape'] = shape if a <= 1500 else None
    res['sloped'] = frac
    res['p50'], res['p90'], res['p95'] = (float(v) for v in np.percentile(ch, [50, 90, 95]))
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--name', required=True, help='data/<name>.json to update (must already be baked)')
    ap.add_argument('--cache', default=os.path.expanduser('~/.cache/bbs-lidar'), help='LAZ tile cache (keep outside the repo)')
    ap.add_argument('--dry', action='store_true', help='measure and report, do not write')
    ap.add_argument('--min-cover', type=float, default=0.5, help='roof cells per m2 of footprint needed to trust LiDAR')
    ap.add_argument('--keep', default=','.join(POST_2016), help='comma list of names/ids built after the 2016 flight: keep their h')
    ap.add_argument('--tag', action='store_true', help="mark measured buildings with 'lid': 1 (adds ~25 KB)")
    ap.add_argument('--report', help='write a per-building CSV here (id, name, area, old h, new h, cover, ...)')
    a = ap.parse_args()
    path = os.path.join(DATA, f'{a.name}.json')
    data = json.load(open(path))
    s, w, n, e = data['bbox']
    proj = Proj((s + n) / 2, (w + e) / 2)
    (xa, za), (xb, zb) = proj(s, w), proj(n, e)
    half_w, half_d = abs(xb - xa) / 2, abs(zb - za) / 2
    os.makedirs(a.cache, exist_ok=True)
    tiles = fetch_tiles(data['bbox'], a.cache)
    P = load_points(tiles, proj, half_w, half_d, a.cache)
    print(f'{len(P["x"]):,} points (class 1/2) in the bbox')
    dtm = make_dtm(P, half_w, half_d)
    # datum check against the baked terrain (re-zeroed USGS DEM): the offset should be ~constant
    t = data['terrain']
    gx, gz = np.meshgrid(t['x0'] + np.arange(t['nx']) * t['dx'], t['z0'] + np.arange(t['nz']) * t['dz'])
    diff = sample(dtm, gx.ravel(), gz.ravel()) - np.asarray(t['h'])
    print(f'LiDAR ground - terrain grid: median {np.median(diff):.2f} m (= NAVD88 of the terrain zero), '
          f'p5..p95 {np.percentile(diff, 5) - np.median(diff):+.2f}..{np.percentile(diff, 95) - np.median(diff):+.2f} m')
    nb = P['c'] != 2
    Q = {k: v[nb] for k, v in P.items()}
    idx = Index(Q['x'], Q['z'], -half_w - 100, -half_d - 100)
    keep = {k.strip() for k in a.keep.split(',') if k.strip()}
    got, kept, shapes, rows, measured = 0, 0, {}, [], set()
    for b in data['buildings']:
        r = measure(b, Q, idx, dtm)
        old = b['h']
        if r['n'] >= 4 and r['cover'] >= a.min_cover and not ({b['id'], b.get('name')} & keep):
            pitched = r.get('shape') and 'roof' not in b
            h = r['p95'] if r.get('shape') else r['p90']
            h = round(min(80.0, max(2.5, h)), 1)
            b['h'] = h
            if a.tag: b['lid'] = 1
            measured.add(id(b))
            if pitched:
                b['roof'] = r['shape']; shapes[r['shape']] = shapes.get(r['shape'], 0) + 1
            got += 1
        else:
            b.pop('lid', None); kept += 1
        rows.append((b, old, r))
    H = np.array([b['h'] for b, _, r in rows if id(b) in measured])
    print(f'\n{got} of {len(rows)} buildings got LiDAR heights; {kept} kept their guess '
          f'(too few roof returns / cover < {a.min_cover}); roof shapes added: {shapes}')
    print('LiDAR h percentiles p5/p25/p50/p75/p95/max:', ' / '.join(f'{v:.1f}' for v in np.percentile(H, [5, 25, 50, 75, 95, 100])))
    edges = [2.5, 4, 6, 8, 10, 12, 15, 20, 30, 50, 81]
    hist, _ = np.histogram(H, edges)
    print('histogram:', ', '.join(f'{edges[i]:g}-{edges[i + 1]:g}: {hist[i]}' for i in range(len(hist))))
    dh = np.array([b['h'] - old for b, old, r in rows if id(b) in measured])
    print(f'change vs guess: median {np.median(dh):+.1f} m, mean |d| {np.abs(dh).mean():.1f} m')
    print('\nnamed buildings (old guess -> LiDAR; ground NAVD88 m; roof cells; cover; p50/p90/p95):')
    for b, old, r in sorted(rows, key=lambda t: -t[0]['h']):
        if not b.get('name'): continue
        tag = f"{b['h']:5.1f}" if id(b) in measured else '  (kept)'
        pc = f"{r.get('p50', 0):.1f}/{r.get('p90', 0):.1f}/{r.get('p95', 0):.1f}" if r['n'] else '-'
        print(f"  {b['name'][:38]:38s} {old:5.1f} -> {tag}  g={r['ground']:.1f}  n={r['n']:<5d} cov={r['cover']:.2f}  {pc}"
              f"{'  roof=' + b['roof'] if b.get('roof') else ''}")
    if a.report:
        with open(a.report, 'w') as f:
            f.write('id,name,area,old,h,ground,n,cover,p50,p90,p95,sloped,shape,used\n')
            for b, old, r in rows:
                f.write(f"{b['id']},\"{b.get('name', '')}\",{r['area']:.0f},{old},{b['h']},{r['ground']:.2f},{r['n']},{r['cover']:.2f},"
                        f"{r.get('p50', 0):.1f},{r.get('p90', 0):.1f},{r.get('p95', 0):.1f},{r.get('sloped', 0):.2f},{r.get('shape') or ''},{int(id(b) in measured)}\n")
    if a.dry: return print('\n--dry: not written')
    with open(path, 'w') as f: json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
    print(f'\nwrote {os.path.abspath(path)} ({os.path.getsize(path) // 1024} KB)')


if __name__ == '__main__':
    main()
