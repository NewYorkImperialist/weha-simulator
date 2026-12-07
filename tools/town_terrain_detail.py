#!/usr/bin/env python3
"""Fine ground patches for the streamed town: the CT ECO 2023 bare-earth DEM at 1 m round a hand-built landmark.

  PY=/path/to/venv/bin/python     # numpy, pyproj, rasterio (the stage-4a venv)
  $PY -I tools/town_terrain_detail.py --cache DIR [--box NAME:X0,Z0,X1,Z1 ...] [--taper M] [--no-bridges] [--dry]

The town terrain (data/tiles/weha-town/terrain.json) is a ~45 x 61 m regional grid meshed on a 20-25 m lattice, so a
retaining wall or a terrace step is smoothed into a gentle slope. A patch is the 2023 bare-earth DEM (CT ECO
Statewide2023, 2 ft native, cached at 1 m by tools/town_rasters.py; fetched by bounding box only) on a 1 m grid in
town metres and the town datum (NAVD88 - terrain_zero_navd88_m). terrain.js (makeLatticeField) blends it in:
  height = lattice + w * (patch - lattice), w = smoothstep(0, taper, distance inside the box's edge)
so the patch meets the ordinary lattice exactly at its edge (no seam), and meshes the lattice cells under the box at
1 m. Patches are written into terrain.json as terrain.detail = [{name, x0, z0, cell, nx, nz, taper, h}] (h in cm,
row-major from (x0, z0), +x east, +z south; the bridge patches below instead carry q and hd: heights in q cm steps, each
minus the value one row above, which terrain.js unpacks). Re-exporting tiles (tools/export_town_tiles.py) rewrites terrain.json:
run this again afterwards.

Boxes are town-local metres and snap outward to whole metres. Keep them small (each costs ~2 triangles per m2 while
its tile is loaded) and only where a hand-built landmark has ground detail (walls, terraces, steps) the lattice loses.

Bridges: every grade-separating bridge of data/weha-town.json (paths with b, tools/town_roads.py: the overpasses over
I-84, I-84 over Ridgewood and Berkshire Rds, the busway bridge) gets a patch over it and BRIDGE_MARGIN m round it, at
BRIDGE_CELL m (a quarter of the triangles of 1 m; terrain.js meshes it at the nearest step that divides its lattice
cell), boxes that overlap merged: the 45 x 61 m regional grid smooths I-84's cuts and embankments away, so without it
the road below and the bridge above would sit at one level. The bare-earth DEM has the bridges removed, so under a
deck it is the road below; bridges.js puts the deck between the ground at its two ends. --no-bridges leaves them out.
"""
import argparse, json, math, os, sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from town_rasters import Frame, Mosaic, LAYERS, FT, TILES_DIR  # noqa: E402

# the residence (landmark ct23/735092/0): its curved rear retaining wall drops the back yard ~1.4 m
BOXES = {'residence': (245, -2035, 318, -1965)}
TAPER = 10.0
BRIDGE_MARGIN, BRIDGE_CELL, BRIDGE_TAPER, BRIDGE_Q = 45.0, 2, 18.0, 5
TOWN = os.path.join(os.path.dirname(TILES_DIR), '..', 'weha-town.json')


def bridge_boxes():
    """one box per bridge path (b) of data/weha-town.json, grown by BRIDGE_MARGIN, overlapping boxes merged"""
    boxes = []
    for p in json.load(open(TOWN))['paths']:
        if not p.get('b'): continue
        xs, zs = p['p'][0::2], p['p'][1::2]
        boxes.append([min(xs) - BRIDGE_MARGIN, min(zs) - BRIDGE_MARGIN, max(xs) + BRIDGE_MARGIN, max(zs) + BRIDGE_MARGIN])
    merged = True
    while merged:
        merged = False
        for i in range(len(boxes)):
            for j in range(i + 1, len(boxes)):
                a, b = boxes[i], boxes[j]
                if a[0] <= b[2] and b[0] <= a[2] and a[1] <= b[3] and b[1] <= a[3]:
                    boxes[i] = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]; boxes.pop(j); merged = True; break
            if merged: break
    return {f'bridges-{round((b[0] + b[2]) / 2)}_{round((b[1] + b[3]) / 2)}': tuple(b) for b in sorted(boxes)}


def sample_dem(frame, dem, xs, zs):
    """bilinear DEM (NAVD88 m) at the town-local grid xs x zs"""
    X, Z = np.meshgrid(xs, zs)
    SX, SY = frame.local_to_sp(X.ravel(), Z.ravel())
    res = LAYERS['dem'][1]
    X0 = math.floor(SX.min() / res) * res - 2 * res; Y1 = math.ceil(SY.max() / res) * res + 2 * res
    w = int(math.ceil((SX.max() - X0) / res)) + 3; h = int(math.ceil((Y1 - SY.min()) / res)) + 3
    a = dem.read(X0, Y1, w, h)[0]
    fx = (SX - X0) / res - 0.5; fy = (Y1 - SY) / res - 0.5
    i = np.floor(fx).astype(int); j = np.floor(fy).astype(int); u = fx - i; v = fy - j
    val = (a[j, i] * (1 - u) * (1 - v) + a[j, i + 1] * u * (1 - v) + a[j + 1, i] * (1 - u) * v + a[j + 1, i + 1] * u * v) * FT
    if not np.isfinite(val).all(): raise SystemExit('DEM has no data inside the box (fetch it with town_rasters.py dem)')
    return val.reshape(X.shape)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True); ap.add_argument('--box', action='append', help='NAME:X0,Z0,X1,Z1 (town m)')
    ap.add_argument('--taper', type=float, default=TAPER); ap.add_argument('--dry', action='store_true')
    ap.add_argument('--no-bridges', action='store_true')
    a = ap.parse_args()
    boxes = {k: (v, 1, a.taper) for k, v in BOXES.items()}
    for b in a.box or []:
        n, v = b.split(':'); boxes[n] = (tuple(float(q) for q in v.split(',')), 1, a.taper)
    if not a.no_bridges: boxes.update({k: (v, BRIDGE_CELL, BRIDGE_TAPER) for k, v in bridge_boxes().items()})
    fr = Frame(); dem = Mosaic(a.cache, 'dem', fr)
    m = json.load(open(os.path.join(TILES_DIR, 'manifest.json')))
    zero = m.get('building_heights', {}).get('terrain_zero_navd88_m', 46.63)
    tpath = os.path.join(TILES_DIR, 'terrain.json')
    T = json.load(open(tpath))
    out = []
    for name, ((x0, z0, x1, z1), cell, taper) in boxes.items():
        x0, z0, x1, z1 = (math.floor(x0 / cell) * cell, math.floor(z0 / cell) * cell, math.ceil(x1 / cell) * cell, math.ceil(z1 / cell) * cell)
        xs = np.arange(x0, x1 + cell / 2, float(cell)); zs = np.arange(z0, z1 + cell / 2, float(cell))
        H = sample_dem(fr, dem, xs, zs) - zero
        rec = {'name': name, 'x0': x0, 'z0': z0, 'cell': cell, 'nx': len(xs), 'nz': len(zs), 'taper': taper}
        if cell == 1: rec['h'] = [int(round(v * 100)) for v in H.ravel()]
        else:  # (packed: BRIDGE_Q cm steps, each minus the value a row above; terrain.js unpacks it into h)
            q = [int(round(v * 100 / BRIDGE_Q)) for v in H.ravel()]; n = len(xs)
            rec.update(q=BRIDGE_Q, hd=q[:n] + [q[i] - q[i - n] for i in range(n, len(q))])
        out.append(rec)
        print(f'{name}: {len(xs)} x {len(zs)} at {cell} m, {H.min():.2f}..{H.max():.2f} m (town datum)')
    if a.dry: return print('--dry: not written')
    T['terrain']['detail'] = out
    T.setdefault('detail_source', {}).update({
        'tool': 'tools/town_terrain_detail.py', 'source': LAYERS['dem'][0], 'licence': 'CC0 1.0 (CT ECO 2023 lidar bare-earth DEM)',
        'datum': f'NAVD88 - {zero} m', 'units': 'h in cm on the patch grid (cell m)'})
    with open(tpath, 'w') as f: json.dump(T, f, separators=(',', ':'))
    print('wrote', tpath)


if __name__ == '__main__':
    main()
