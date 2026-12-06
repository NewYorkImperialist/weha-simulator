#!/usr/bin/env python3
"""Which side of each town street has a sidewalk: OSM sidewalk tags where mapped, else the CT ECO 2023 orthoimagery.

  PY=/path/to/venv/bin/python     # numpy, pyproj, rasterio, shapely (the stage-4a venv)
  $PY -I tools/town_rasters.py --cache DIR ortho dsm dem     # once (cached; shared with town_ortho.py)
  $PY -I tools/town_sidewalks.py --cache DIR --osm TAGS.json [--tiles x+000_z-002,...] [--dry] [--png DIR]

TAGS.json: an Overpass JSON (out tags geom) of the highways inside West Hartford's bounding box that carry sidewalk,
sidewalk:left, sidewalk:right or sidewalk:both (fetched by bounding box only; keep it outside the repo):
  [out:json];(way["highway"]["sidewalk"](S,W,N,E);way["highway"]["sidewalk:left"](S,W,N,E);
             way["highway"]["sidewalk:right"](S,W,N,E);way["highway"]["sidewalk:both"](S,W,N,E););out tags geom;

Why: on the town route roads.js / terrain.js draw a 1.4 m concrete walk behind a 2 m tree lawn along BOTH sides of
every residential street that OSM does not map a footway beside. Many West Hartford streets have a sidewalk on one
side only, or none. The 2 m landcover_2023 raster is too coarse for a 1.4 m walk (its mode filter loses most of them),
so this reads the 1 ft imagery directly.

Method, per tile road path (tile `paths`, k 'road', w >= 6), in 10 m windows along each side:
  1. OSM tag of a parallel tagged way within 4 m (sidewalk / sidewalk:left|right|both, sides from the way's own
     direction): yes|both|left|right -> walk; no|none|separate -> no default walk (a separate footway is drawn from
     the paths already).
  2. Else the imagery: each 1 ft pixel is pavement (NDVI < 0.10, saturation < 0.16, not shadow), soft (lawn or
     dormant ground, not a green crown over 2.5 m of lidar canopy) or unknown (shadow, canopy, building, no data). Profiles across
     the side every 0.5 m along the window find the road edge (median over the window), then classify each profile:
     walk (a 0.9-3 m band of pavement beyond the edge, soft ground past it; or pavement running 0.9-3 m past the edge
     onto soft ground: a walk at the curb), drive (pavement on past 4.5 m), lawn (soft, no pavement band), unknown.
     The window is walk when >= 30 % of its known profiles are walk, no-walk when >= 75 % are lawn and <= 10 % walk
     (and at least 8 known); otherwise it is left out (the renderer keeps its default).
Output, per tile: streets.nodes.walk_yes / walk_no = flat [x, z, ...] at the default walk's centre line (2.75 m behind
the nominal kerb), one per decided window and side; roads.js sets the default walk off within reach of the nearest
walk_no point (streets.js applies it on the streamed town only; the Center data has no such nodes).
The manifest gets `sidewalks_2023` (provenance, method, counts and validation against OSM footway=sidewalk ways).
Re-exporting tiles (tools/export_town_tiles.py) rebuilds streets.nodes from the source: run this again afterwards.
"""
import argparse, json, math, os, sys, time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from town_rasters import Frame, Mosaic, LAYERS, FT, TILES_DIR, tile_id, tile_window, town_tiles, update_tiles, SOURCE_DATE  # noqa: E402

WHY = {}
WIN = 10.0          # m of street per decision
ROW = 0.5           # m between profiles
OFF = np.arange(-2.0, 10.01, 0.3)   # offsets from the nominal kerb (centre line + w/2), m
WALK_AT = 2.75      # the renderer's default walk: 2.05..3.45 m behind the kerb


def affine_to_px(frame, ix, iz, X0, Y1, res):
    """local metres -> (col, row) in the tile window: an affine fit (the projection is linear to mm over 1 km)"""
    g = np.linspace(-60, 1060, 5)
    gx, gz = np.meshgrid(ix * 1000 + g, iz * 1000 + g)
    X, Y = frame.local_to_sp(gx.ravel(), gz.ravel())
    A = np.c_[gx.ravel(), gz.ravel(), np.ones(gx.size)]
    cx = np.linalg.lstsq(A, (X - X0) / res, rcond=None)[0]
    cy = np.linalg.lstsq(A, (Y1 - Y) / res, rcond=None)[0]
    return lambda x, z: (cx[0] * x + cx[1] * z + cx[2], cy[0] * x + cy[1] * z + cy[2])


def pixel_ndvi(frame, ortho, dsm, dem, ix, iz, margin=20.0):
    res = LAYERS['ortho'][1]
    X0, Y1, w, h = tile_window(frame, ix, iz, res, margin)
    R, G, B, N = ortho.read(X0, Y1, w, h).astype(np.float32)
    lres = LAYERS['dsm'][1]
    lX0 = math.floor(X0 / lres) * lres; lY1 = math.ceil(Y1 / lres) * lres
    lw = int(math.ceil((w * res + (X0 - lX0)) / lres)) + 1; lh = int(math.ceil((h * res + (lY1 - Y1)) / lres)) + 1
    chm = (dsm.read(lX0, lY1, lw, lh)[0] - dem.read(lX0, lY1, lw, lh)[0]) * FT
    chm[~np.isfinite(chm)] = 0
    ci = np.clip(((X0 + (np.arange(w) + 0.5) * res) - lX0) // lres, 0, lw - 1).astype(int)
    cj = np.clip((lY1 - (Y1 - (np.arange(h) + 0.5) * res)) // lres, 0, lh - 1).astype(int)
    chm = chm[np.ix_(cj, ci)]
    ndvi = (N - R) / np.maximum(N + R, 1)
    br = (R + G + B) / 3
    mx = np.maximum(np.maximum(R, G), B); mn = np.minimum(np.minimum(R, G), B); sat = (mx - mn) / np.maximum(mx, 1)
    # NDVI per pixel; unknown (NaN): shadow, no data, and dark green crowns over 2.5 m of lidar canopy (evergreens; in
    # the leaf-off flight the ground shows through bare deciduous crowns)
    bad = (br < 50) | (N == 0) | ((chm >= 2.5) & (ndvi >= 0.30) & (br < 70))
    nd = ndvi.astype(np.float16); nd[bad] = np.nan
    return nd, affine_to_px(frame, ix, iz, X0, Y1, res)


def classify_window(prof):
    """prof: rows x len(OFF) NDVI (NaN unknown) across one side of a 10 m window -> ('walk' | 'no' | None, why)

    The median over the rows across the side (driveways, cars and odd shadows drop out). Asphalt reads about 0.05-0.1,
    a concrete walk 0.08-0.2 (a 1.2 m walk is a few blended pixels at 1 ft), lawn 0.25-0.5 and dormant ground
    0.12-0.25, so everything is judged against this window's own road and lawn levels.
    """
    step = OFF[1] - OFF[0]
    valid = np.isfinite(prof).mean(0)
    with np.errstate(all='ignore'):
        m = np.nanmedian(prof, axis=0)
    m[valid < 0.5] = np.nan
    k0, k1 = int(np.searchsorted(OFF, -2.0)), int(np.searchsorted(OFF, -0.8))
    road = m[k0:k1 + 1]
    if np.isnan(road).any() or road.max() > 0.14: return None, 'no road'
    r0 = float(np.median(road))
    # road edge: the first offset past which the ground is greener than the road for two bins running
    k = k1
    while k + 2 < len(OFF) and not (m[k + 1] > r0 + 0.05 and m[k + 2] > r0 + 0.05): k += 1
    E = OFF[k] + step / 2
    if E > 4.0: return None, 'paved past 4 m'
    lo, hi = k + 1, int(np.searchsorted(OFF, E + 6.0))
    seg = m[lo:hi]
    if len(seg) < 12 or np.isnan(seg[:12]).sum() > 1: return None, 'unknown'
    # a walk: a dip of 0.6-3 m back toward road level, with greener ground on both sides (tree lawn before, yard after)
    sk = int(round(0.9 / step))                                  # (the first 0.9 m past the edge: curb and blend)
    lawn = float(np.nanpercentile(seg[sk:], 75))
    thr = max(r0 + 0.08, min(lawn - 0.15, 0.25))
    for a in range(1, len(seg) - 2):
        if not np.isfinite(seg[a]) or seg[a] > thr: continue
        b = a
        while b + 1 < len(seg) and np.isfinite(seg[b + 1]) and seg[b + 1] <= thr: b += 1
        wd = (b - a + 1) * step
        if 0.6 <= wd <= 3.0 and b + 1 < len(seg):
            before, after, dip = np.nanmax(seg[:a]), np.nanmax(seg[b + 1:]), float(np.nanmean(seg[a:b + 1]))
            if before > dip + 0.06 and after > dip + 0.06: return 'walk', f'E {E:.1f} dip {OFF[lo + a]:.1f}..{OFF[lo + b]:.1f}'
        break  # (only the first stretch back near road level counts: further out it is a drive or a path)
    # no walk: past the curb and blend, 3.6 m of ground clearly greener than the road and never dipping back
    band = seg[sk:int(round(4.5 / step))]
    # (and green: on dormant ground a walk can be too faint to see, so that stays undecided; no faint dip either)
    run = np.fmax.accumulate(np.nan_to_num(band, nan=0.0)) - np.nan_to_num(band, nan=1.0)
    if np.isfinite(band).mean() >= 0.8 and np.nanmin(band) >= max(0.22, r0 + 0.1) and lawn >= 0.28 and run.max() < 0.05 and E <= 1.5:
        return 'no', f'E {E:.1f} lawn {np.nanmin(band):.2f}'
    return None, 'unclear'


FILL_GAP, FILL_END = 40.0, 15.0


def fill_along(ws):
    """undecided windows of one side of one street take the decision around them: the same decision on both sides
    within FILL_GAP m, or the only one within FILL_END m (walks and lawns run on along a street)"""
    dec = [(w[0], w[3]) for w in ws if w[3]]
    for w in ws:
        if w[3]: continue
        before = [d for d in dec if d[0] < w[0]]; after = [d for d in dec if d[0] > w[0]]
        b = before[-1] if before else None; f = after[0] if after else None
        if b and f and b[1] == f[1] and f[0] - b[0] <= FILL_GAP: w[3], w[4] = b[1], 'fill'
        elif b and not f and w[0] - b[0] <= FILL_END: w[3], w[4] = b[1], 'fill'
        elif f and not b and f[0] - w[0] <= FILL_END: w[3], w[4] = f[1], 'fill'


def osm_sides(frame, path):
    """tagged OSM ways -> list of (segments Nx4 local, left_code, right_code), codes 'walk' | 'no' | 'separate' | None"""
    if not path: return []
    d = json.load(open(path))
    out = []
    def code(v):
        if v in ('yes', 'both', 'left', 'right'): return 'walk'
        if v in ('no', 'none'): return 'no'
        if v == 'separate': return 'separate'
        return None
    for e in d.get('elements', []):
        if e.get('type') != 'way' or 'geometry' not in e: continue
        t = e.get('tags', {})
        s = t.get('sidewalk')
        L = R = None
        if s in ('both', 'yes'): L = R = 'walk'
        elif s in ('no', 'none'): L = R = 'no'
        elif s == 'separate': L = R = 'separate'
        elif s == 'left': L, R = 'walk', 'no'
        elif s == 'right': L, R = 'no', 'walk'
        if t.get('sidewalk:both'): L = R = code(t['sidewalk:both'])
        if t.get('sidewalk:left'): L = code(t['sidewalk:left'])
        if t.get('sidewalk:right'): R = code(t['sidewalk:right'])
        if L is None and R is None: continue
        lon = np.array([g['lon'] for g in e['geometry']]); lat = np.array([g['lat'] for g in e['geometry']])
        x, z = frame.ll_to_local(lon, lat)
        out.append((np.c_[x[:-1], z[:-1], x[1:], z[1:]], L, R))
    return out


def osm_lookup(tagged, x, z, ux, uz, side_nx, side_nz):
    """code of the tagged way parallel to (ux, uz) within 4 m of (x, z), for the side whose outward normal is n"""
    best, bd = None, 4.0
    for segs, L, R in tagged:
        ax, az, bx, bz = segs.T
        dx, dz = bx - ax, bz - az; L2 = dx * dx + dz * dz + 1e-9
        t = np.clip(((x - ax) * dx + (z - az) * dz) / L2, 0, 1)
        dd = np.hypot(x - ax - dx * t, z - az - dz * t)
        i = int(dd.argmin())
        if dd[i] >= bd: continue
        ln = math.sqrt(L2[i]); wx, wz = dx[i] / ln, dz[i] / ln
        if abs(wx * ux + wz * uz) < 0.85: continue
        # +x east, +z south: the way's left-hand normal (seen from above, north up) is (wz, -wx)
        left = (wz * side_nx - wx * side_nz) > 0
        best, bd = (L if left else R), dd[i]
    return best


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True); ap.add_argument('--osm'); ap.add_argument('--tiles')
    ap.add_argument('--dry', action='store_true'); ap.add_argument('--png', help='write decision previews here')
    a = ap.parse_args()
    t0 = time.time()
    fr = Frame()
    ortho, dsm, dem = Mosaic(a.cache, 'ortho', fr), Mosaic(a.cache, 'dsm', fr), Mosaic(a.cache, 'dem', fr)
    tagged = osm_sides(fr, a.osm)
    tiles = town_tiles()
    if a.tiles: tiles = [t for t in tiles if tile_id(*t) in a.tiles.split(',')]
    per, counts = {}, {}
    # how the imagery alone decides where OSM knows the answer: sides with a mapped footway=sidewalk way (2.5 m of the
    # default walk line), and sides tagged on the street (sidewalk=no / =separate / =yes ...)
    val = {k: {'walk': 0, 'no': 0, 'none': 0} for k in ('osm_sidewalk_side', 'osm_tag_no', 'osm_tag_separate', 'osm_tag_walk')}
    total = {'walk_osm': 0, 'no_osm': 0, 'walk_ortho': 0, 'no_ortho': 0, 'walk_fill': 0, 'no_fill': 0, 'undecided': 0}
    for k, (ix, iz) in enumerate(tiles):
        tid = tile_id(ix, iz)
        tile = json.load(open(os.path.join(TILES_DIR, tid + '.json')))
        cls, to_px = pixel_ndvi(fr, ortho, dsm, dem, ix, iz)
        H, W = cls.shape
        # OSM footway=sidewalk ways (for validation only)
        sw = []
        for s in tile['streets'].get('sidewalks', []):
            r = np.asarray(s).reshape(-1, 2)
            for i in range(len(r) - 1): sw.append((*r[i], *r[i + 1]))
        sw = np.array(sw) if sw else np.zeros((0, 4))
        def near_sw(x, z, ux, uz):
            if not len(sw): return 99.0
            ax, az, bx, bz = sw.T; dx, dz = bx - ax, bz - az; L2 = dx * dx + dz * dz + 1e-9
            t = np.clip(((x - ax) * dx + (z - az) * dz) / L2, 0, 1)
            dd = np.hypot(x - ax - dx * t, z - az - dz * t)
            par = np.abs(dx * ux + dz * uz) / np.sqrt(L2) > 0.85
            dd[~par] = 99
            return float(dd.min())
        yes, no, dbg = [], [], []
        c = {k: 0 for k in total}
        for p in tile['paths']:
            if p.get('k') != 'road' or (p.get('w') or 0) < 6: continue
            P = np.asarray(p['p'], float).reshape(-1, 2); hw = p['w'] / 2
            wins = {1: [], -1: []}   # per side, in order along the path: [along m, x, z, decision, source]
            along = 0.0
            for i in range(len(P) - 1):
                (ax, az), (bx, bz) = P[i], P[i + 1]; L = math.hypot(bx - ax, bz - az)
                if L < 4: along += L; continue
                ux, uz = (bx - ax) / L, (bz - az) / L
                nwin = max(1, int(round(L / WIN)))
                wl = L / nwin
                for wi in range(nwin):
                    s0 = wi * wl
                    ss = np.arange(s0 + ROW / 2, s0 + wl, ROW)
                    sm = s0 + wl / 2
                    for side in (1, -1):
                        nx, nz = -uz * side, ux * side
                        mx, mz = ax + ux * sm + nx * (hw + WALK_AT), az + uz * sm + nz * (hw + WALK_AT)
                        tag = osm_lookup(tagged, ax + ux * sm, az + uz * sm, ux, uz, nx, nz) if tagged else None
                        gx = (ax + ux * ss)[:, None] + nx * (hw + OFF)[None, :]
                        gz = (az + uz * ss)[:, None] + nz * (hw + OFF)[None, :]
                        ci, cj = to_px(gx, gz)
                        ci = np.round(ci - 0.5).astype(int); cj = np.round(cj - 0.5).astype(int)
                        ok = (ci >= 0) & (cj >= 0) & (ci < W) & (cj < H)
                        prof = np.where(ok, cls[np.clip(cj, 0, H - 1), np.clip(ci, 0, W - 1)], np.nan).astype(np.float32)
                        od, why = classify_window(prof)
                        WHY[why.split(' ')[0] if od else why] = WHY.get(why.split(' ')[0] if od else why, 0) + 1
                        if tag: val['osm_tag_' + tag][od or 'none'] += 1
                        if near_sw(mx, mz, ux, uz) < 2.5: val['osm_sidewalk_side'][od or 'none'] += 1
                        if tag: wins[side].append([along + sm, mx, mz, 'no' if tag == 'separate' else tag, 'osm'])
                        else: wins[side].append([along + sm, mx, mz, od, 'ortho'])
                along += L
            for side, ws in wins.items():
                fill_along(ws)
                for _, mx, mz, dec, src in ws:
                    if dec == 'walk': yes += [round(mx, 1), round(mz, 1)]
                    elif dec == 'no': no += [round(mx, 1), round(mz, 1)]
                    c[(dec + '_' + src) if dec else 'undecided'] += 1
                    if a.png: dbg.append((mx, mz, dec, src))
        st = tile['streets']; st.setdefault('nodes', {})
        st['nodes'].pop('walk_yes', None); st['nodes'].pop('walk_no', None)
        if yes: st['nodes']['walk_yes'] = yes
        if no: st['nodes']['walk_no'] = no
        per[tid] = {'streets': st}
        counts[tid] = c
        for kk in total: total[kk] += c[kk]
        if a.png: preview(a.png, tid, cls, to_px, dbg, ix, iz)
        print(f'  {tid}: {c} ({k + 1}/{len(tiles)}, {time.time() - t0:.0f} s)', flush=True)
    print('totals', total, 'reasons', WHY)
    print('validation', json.dumps(val))
    if a.dry: return print('--dry: not written')
    meta = {'tool': 'tools/town_sidewalks.py', 'built': time.strftime('%Y-%m-%d'), 'source_date': SOURCE_DATE,
            'sources': {'ortho': LAYERS['ortho'][0], 'canopy (lidar CHM)': [LAYERS['dsm'][0], LAYERS['dem'][0]],
                        'osm tags': 'OSM highway sidewalk / sidewalk:left|right|both (Overpass, bounding box)',
                        'validation': 'OSM footway=sidewalk ways (tile streets.sidewalks)'},
            'licence': 'CC0 1.0 (CT ECO 2023 orthoimagery and lidar); OSM tags ODbL',
            'nodes': {'walk_yes': 'a sidewalk on this side (point on the default walk centre line, 2.75 m behind the kerb)',
                      'walk_no': 'no sidewalk on this side: the renderer draws no default walk near it'},
            'window_m': WIN, 'counts': total, 'per_tile': counts, 'validation': val,
            'notes': 'Undecided windows (canopy, shadow, parked cars, driveways) are left out; the renderer keeps its default '
                     'there. OSM sidewalk=separate counts as no default walk (the separate footway is drawn from the paths).'}
    update_tiles(per, 'sidewalks_2023', meta)
    print(f'wrote {len(per)} tiles ({time.time() - t0:.0f} s)')


def preview(out, tid, cls, to_px, dbg, ix, iz):
    from PIL import Image, ImageDraw
    os.makedirs(out, exist_ok=True)
    # resample the tile at 0.5 m in local metres
    xs = ix * 1000 + (np.arange(2000) + 0.5) * 0.5; zs = iz * 1000 + (np.arange(2000) + 0.5) * 0.5
    X, Z = np.meshgrid(xs, zs)
    ci, cj = to_px(X, Z); ci = np.clip(np.round(ci - 0.5).astype(int), 0, cls.shape[1] - 1); cj = np.clip(np.round(cj - 0.5).astype(int), 0, cls.shape[0] - 1)
    v = cls[cj, ci].astype(np.float32)
    g = np.clip((v + 0.1) / 0.6 * 255, 0, 255); g[~np.isfinite(v)] = 0
    im = Image.fromarray(np.stack([g * 0.6, g, g * 0.5], -1).astype(np.uint8)); d = ImageDraw.Draw(im)
    for x, z, dec, src in dbg:
        px, pz = (x - ix * 1000) * 2, (z - iz * 1000) * 2
        col = {'walk': (0, 90, 255), 'no': (255, 40, 0)}.get(dec, (255, 220, 0))
        r = 4 if src == 'osm' else 3
        (d.rectangle if src == 'osm' else d.ellipse)([px - r, pz - r, px + r, pz + r], fill=col)
    im.save(os.path.join(out, f'{tid}_sides.png'))


if __name__ == '__main__':
    main()
