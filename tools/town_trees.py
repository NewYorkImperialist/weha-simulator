#!/usr/bin/env python3
"""Individual trees for West Hartford from the CT 2023 lidar surfaces: per tile `trees_lidar` in data/tiles/weha-town.

  PY=/path/to/venv/bin/python     # numpy, pyproj, rasterio, shapely, scipy, scikit-image
  $PY -I tools/town_rasters.py --cache DIR dsm dem ortho    # once (cached)
  $PY -I tools/town_trees.py --cache DIR [--tiles x+001_z+000,...] [--dry] [--csv out.csv]

Sources (CT ECO / UConn image services, 2023 statewide lidar and orthoimagery, CC0 1.0 per the CT Geodata Portal):
  canopy height model CHM = MaxSurfaceHeight_2023 (first-return max surface, 4 ft) - Statewide2023 bare-earth DEM, both
  resampled to 1 m cells on the EPSG:6434 grid; building footprints (CT 2023, dilated 1 m) are set to 0 (dilated 2 m).
Method per 1 km tile (with a 30 m margin so crowns at tile edges are whole; each tree is owned by the tile holding its top):
  1. CHM smoothed with a Gaussian (sigma 1 m).
  2. Tree tops: cells >= 4 m that are the maximum within a disk of radius r(h) = clip(2 + 0.1 h, 2, 6) m (variable window,
     so tall crowns do not split into several tops); plateaus give one top.
  3. Crowns: marker watershed of the smoothed CHM within CHM > 2 m; crown radius r = sqrt(crown area / pi), at most 12 m.
     h is the highest raw CHM cell within 1 m of the top. Tops whose 2 m disk is less than 80 % filled by CHM >= h/2 are
     dropped (utility wires, poles, light standards and roof edges show in the max surface).
  4. Conifer guess: the spring 2023 flight is leaf-off, so evergreen crowns are the green ones in the 4-band orthoimagery.
     Median NDVI ((NIR - R) / (NIR + R)) and green excess over the inner half of the crown: conifer when NDVI >= NDVI_C and
     the crown is not bright (lawn showing through bare branches is bright green; conifer crowns are dark green), for
     tops >= 8 m. A 40-crown visual spot check put the precision of the conifer flag near 60 % before the 8 m rule and
     about 80 % after it; it is a guess, not a species map.
Output per tile: "trees_lidar": {"stride": 5, "fields": ["x", "z", "h", "r", "conifer"], "d": [...]} in town-local metres
(x east, z south), h and r in metres, conifer 1/0.
"""
import argparse, json, math, os, sys, time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from town_rasters import Frame, Mosaic, LAYERS, FT, BUILDINGS, tile_id, tile_window, town_tiles, update_tiles, SOURCE_DATE  # noqa: E402

MIN_H = 4.0
NDVI_C = 0.38       # conifer NDVI threshold (leaf-off); tuned on visual spot checks, see docs
BRIGHT_MAX = 80     # mean RGB above this = lawn / bare ground seen through bare branches
CON_MIN_H = 8.0     # below this a green crown is as often lawn seen past a small bare tree as an evergreen
MIN_FILL = 0.8      # crown solidity below this = pole, wire or roof edge
CREDIT = 'CT ECO / UConn (2023 orthoimagery and lidar surface, CC0 1.0)'


def disk(r):
    y, x = np.mgrid[-r:r + 1, -r:r + 1]; return (x * x + y * y) <= r * r + 0.5


def footprints_sp(frame, data):
    """footprint rings in EPSG:6434 ft with their local bbox, for rasterising"""
    out = []
    for b in data['buildings']:
        r0 = np.asarray(b['rings'][0]).reshape(-1, 2)
        X, Y = frame.local_to_sp(r0[:, 0], r0[:, 1])
        out.append((r0[:, 0].min(), r0[:, 1].min(), r0[:, 0].max(), r0[:, 1].max(), np.c_[X, Y]))
    return out


def building_mask(fps, X0, Y1, w, h, res, bounds_local):
    from rasterio.features import rasterize
    from rasterio.transform import from_origin
    x0, z0, x1, z1 = bounds_local
    shapes = [({'type': 'Polygon', 'coordinates': [ring.tolist()]}, 1) for (a, b, c, d, ring) in fps
              if c > x0 and a < x1 and d > z0 and b < z1]
    if not shapes: return np.zeros((h, w), bool)
    return rasterize(shapes, out_shape=(h, w), transform=from_origin(X0, Y1, res, res), fill=0, dtype='uint8').astype(bool)


def process_tile(frame, dsm, dem, ortho, fps, ix, iz, margin=30.0):
    from scipy import ndimage as ndi
    from skimage.segmentation import watershed
    res = LAYERS['dsm'][1]
    X0, Y1, w, h = tile_window(frame, ix, iz, res, margin)
    S = dsm.read(X0, Y1, w, h)[0]; G = dem.read(X0, Y1, w, h)[0]
    chm = (S - G) * FT
    chm[~np.isfinite(chm)] = 0; chm = np.clip(chm, 0, 60)
    bm = building_mask(fps, X0, Y1, w, h, res, (ix * 1000 - margin - 60, iz * 1000 - margin - 60, (ix + 1) * 1000 + margin + 60, (iz + 1) * 1000 + margin + 60))
    bm = ndi.binary_dilation(bm, iterations=2)   # eaves overhang the footprint
    chm[bm] = 0
    sm = ndi.gaussian_filter(chm, 1.0)
    rad = np.clip(np.rint(2 + 0.1 * sm), 2, 6).astype(int)
    peak = np.zeros_like(sm, bool)
    for r in range(2, 7):
        sel = rad == r
        if not sel.any(): continue
        mx = ndi.maximum_filter(sm, footprint=disk(r), mode='nearest')
        peak |= sel & (sm >= mx) & (sm >= MIN_H)
    lab, n = ndi.label(peak, structure=np.ones((3, 3)))
    if n == 0: return np.zeros((0, 5)), {}
    cy, cx = np.array(ndi.center_of_mass(peak, lab, np.arange(1, n + 1))).T
    ci, cj = np.rint(cx).astype(int), np.rint(cy).astype(int)
    markers = np.zeros(sm.shape, np.int32); markers[cj, ci] = np.arange(1, n + 1)
    ws = watershed(-sm, markers, mask=sm > 2.0)
    area = np.bincount(ws.ravel(), minlength=n + 1)[1:] * (res * FT) ** 2
    crown = np.minimum(12.0, np.sqrt(np.maximum(area, 1.0) / math.pi))
    hmax = ndi.maximum_filter(chm, size=3)[cj, ci]
    # crown solidity: share of the cells within 2 m of the top whose CHM is at least half the top height. Utility wires,
    # poles and light standards (also in the max surface) are thin, tree crowns are not.
    fill = np.zeros(n)
    d2 = disk(2); oy, ox = np.nonzero(d2); oy -= 2; ox -= 2
    for k in range(n):
        yy = np.clip(cj[k] + oy, 0, h - 1); xx = np.clip(ci[k] + ox, 0, w - 1)
        fill[k] = (chm[yy, xx] >= 0.5 * hmax[k]).mean()
    # cell centres -> state plane -> town-local
    Xs = X0 + (ci + 0.5) * res; Ys = Y1 - (cj + 0.5) * res
    lx, lz = frame.sp_to_local(Xs, Ys)
    own = (np.floor(lx / 1000) == ix) & (np.floor(lz / 1000) == iz) & (fill >= MIN_FILL)
    # conifer guess from the leaf-off orthoimagery (1 ft cells): inner half of the crown
    ores = LAYERS['ortho'][1]
    oX0 = math.floor(X0 / ores) * ores; oY1 = math.ceil(Y1 / ores) * ores
    ow, oh = int(math.ceil(w * res / ores)) + 2, int(math.ceil(h * res / ores)) + 2
    O = ortho.read(oX0, oY1, ow, oh).astype(np.float32)
    R, Gr, B, N = O
    ndvi = (N - R) / np.maximum(N + R, 1)
    bright = (R + Gr + B) / 3
    con = np.zeros(n, np.int8); nd_med = np.full(n, np.nan); br_med = np.full(n, np.nan)
    for k in np.flatnonzero(own):
        rr = max(1.0, 0.5 * crown[k]) / (ores * FT)   # radius in ortho pixels
        oc = (Xs[k] - oX0) / ores; orow = (oY1 - Ys[k]) / ores
        a0, a1 = int(max(0, orow - rr)), int(min(oh, orow + rr + 1)); b0, b1 = int(max(0, oc - rr)), int(min(ow, oc + rr + 1))
        if a1 <= a0 or b1 <= b0: continue
        yy, xx = np.mgrid[a0:a1, b0:b1]
        m = (yy - orow) ** 2 + (xx - oc) ** 2 <= rr * rr
        v = ndvi[a0:a1, b0:b1][m]; bb = bright[a0:a1, b0:b1][m]
        valid = (O[3, a0:a1, b0:b1][m] > 0)
        if valid.sum() < 4: continue
        nd_med[k] = np.median(v[valid]); br_med[k] = np.median(bb[valid])
        con[k] = 1 if (nd_med[k] >= NDVI_C and br_med[k] <= BRIGHT_MAX and hmax[k] >= CON_MIN_H) else 0
    T = np.c_[lx, lz, hmax, crown, con][own]
    dbg = {'ndvi': nd_med[own], 'bright': br_med[own], 'fill': fill[own]}
    return T, dbg


def osm_trees(frame):
    """OSM natural=tree nodes in the town bake (town-local)"""
    t = json.load(open(os.path.join(os.path.dirname(BUILDINGS), 'weha-town.json')))['trees']
    return np.asarray(t, np.float64).reshape(-1, 2)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True); ap.add_argument('--tiles'); ap.add_argument('--dry', action='store_true')
    ap.add_argument('--csv')
    a = ap.parse_args()
    t0 = time.time()
    fr = Frame()
    dsm, dem, ortho = Mosaic(a.cache, 'dsm', fr), Mosaic(a.cache, 'dem', fr), Mosaic(a.cache, 'ortho', fr)
    data = json.load(open(BUILDINGS))
    fps = footprints_sp(fr, data)
    tiles = town_tiles()
    if a.tiles: tiles = [t for t in tiles if tile_id(*t) in a.tiles.split(',')]
    from shapely import contains_xy
    per, allT, dbgs = {}, [], []
    for k, (ix, iz) in enumerate(tiles):
        T, dbg = process_tile(fr, dsm, dem, ortho, fps, ix, iz)
        if len(T):
            inb = contains_xy(fr.boundary_local.buffer(20), T[:, 0], T[:, 1]); T = T[inb]
            dbg = {kk: v[inb] for kk, v in dbg.items()}
        per[tile_id(ix, iz)] = {'trees_lidar': {'stride': 5, 'fields': ['x', 'z', 'h', 'r', 'conifer'],
                                                'd': [v for row in T for v in (round(row[0], 1), round(row[1], 1), round(row[2], 1), round(row[3], 1), int(row[4]))]}}
        allT.append(T); dbgs.append(dbg)
        print(f'  {tile_id(ix, iz)}: {len(T):,} trees ({k + 1}/{len(tiles)}, {time.time() - t0:.0f} s)', flush=True)
    T = np.concatenate([t for t in allT if len(t)]) if allT else np.zeros((0, 5))
    print(f'{len(T):,} trees; h p10/p50/p90 {np.percentile(T[:, 2], [10, 50, 90]).round(1)}; r p50 {np.median(T[:, 3]):.1f}; conifer {T[:, 4].mean() * 100:.1f} %')
    if a.csv:
        nd = np.concatenate([d['ndvi'] for d in dbgs if len(d.get('ndvi', []))]); br = np.concatenate([d['bright'] for d in dbgs if len(d.get('bright', []))])
        fl = np.concatenate([d['fill'] for d in dbgs if len(d.get('fill', []))])
        np.savetxt(a.csv, np.c_[T, nd, br, fl], fmt='%.2f', delimiter=',', header='x,z,h,r,conifer,ndvi,bright,fill', comments='')
    # validation: OSM trees (town bake) matched to a lidar top within 3 m, in the Center bbox and town-wide
    from scipy.spatial import cKDTree
    O = osm_trees(fr)
    kd = cKDTree(T[:, :2]); d, _ = kd.query(O, distance_upper_bound=50)
    covered = np.zeros(len(O), bool)
    for (ix, iz) in tiles: covered |= (np.floor(O[:, 0] / 1000) == ix) & (np.floor(O[:, 1] / 1000) == iz)
    cen = covered & (np.abs(O[:, 0] - 1273.19) < 1081) & (np.abs(O[:, 1] - 119.97) < 940)   # stored Center bbox
    val = {}
    for name, m in (('center', cen), ('town', covered)):
        if m.sum(): val[name] = {'osm_trees': int(m.sum()), 'match_3m_pct': round(float((d[m] <= 3).mean() * 100), 1),
                                 'match_5m_pct': round(float((d[m] <= 5).mean() * 100), 1), 'median_dist_m': round(float(np.median(d[m])), 1)}
    print('OSM tree validation:', val)
    if a.dry: return print('--dry: not written')
    meta = {'tool': 'tools/town_trees.py', 'built': time.strftime('%Y-%m-%d'), 'source_date': SOURCE_DATE,
            'sources': {'dsm': LAYERS['dsm'][0], 'dem': LAYERS['dem'][0], 'ortho (conifer guess)': LAYERS['ortho'][0]},
            'licence': 'CC0 1.0 (CT ECO / CT GIS Office 2023 flight products)',
            'format': 'per tile trees_lidar = {stride 5, fields [x, z, h, r, conifer], d: flat list}; town-local metres; h = top above bare earth; r = crown radius from the watershed crown area',
            'method': f'CHM = DSM - DEM at 1 m, buildings masked; tops = variable-window maxima (r = clip(2 + 0.1 h, 2, 6) m) >= {MIN_H} m on a sigma-1 m smoothed CHM; '
                      f'conifer = leaf-off crown NDVI >= {NDVI_C} and mean RGB <= {BRIGHT_MAX} and h >= {CON_MIN_H} m; crowns with < {MIN_FILL} solidity dropped',
            'trees': int(len(T)), 'conifer_pct': round(float(T[:, 4].mean() * 100), 1),
            'h_p10_p50_p90': [round(float(v), 1) for v in np.percentile(T[:, 2], [10, 50, 90])],
            'r_p10_p50_p90': [round(float(v), 1) for v in np.percentile(T[:, 3], [10, 50, 90])],
            'validation_osm': val}
    update_tiles(per, 'trees_lidar', meta, CREDIT)
    print(f'wrote trees_lidar into {len(per)} tiles ({time.time() - t0:.0f} s)')


if __name__ == '__main__':
    main()
