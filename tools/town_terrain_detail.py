#!/usr/bin/env python3
"""Fine ground patches for the streamed town: the CT ECO 2023 bare-earth DEM at 1 m round a hand-built landmark.

  PY=/path/to/venv/bin/python     # numpy, pyproj, rasterio (the stage-4a venv)
  $PY -I tools/town_terrain_detail.py --cache DIR [--box NAME:X0,Z0,X1,Z1 ...] [--taper M] [--dry]

The town terrain (data/tiles/weha-town/terrain.json) is a ~45 x 61 m regional grid meshed on a 20-25 m lattice, so a
retaining wall or a terrace step is smoothed into a gentle slope. A patch is the 2023 bare-earth DEM (CT ECO
Statewide2023, 2 ft native, cached at 1 m by tools/town_rasters.py; fetched by bounding box only) on a 1 m grid in
town metres and the town datum (NAVD88 - terrain_zero_navd88_m). terrain.js (makeLatticeField) blends it in:
  height = lattice + w * (patch - lattice), w = smoothstep(0, taper, distance inside the box's edge)
so the patch meets the ordinary lattice exactly at its edge (no seam), and meshes the lattice cells under the box at
1 m. Patches are written into terrain.json as terrain.detail = [{name, x0, z0, cell, nx, nz, taper, h}] (h in cm,
row-major from (x0, z0), +x east, +z south). Re-exporting tiles (tools/export_town_tiles.py) rewrites terrain.json:
run this again afterwards.

Boxes are town-local metres and snap outward to whole metres. Keep them small (each costs ~2 triangles per m2 while
its tile is loaded) and only where a hand-built landmark has ground detail (walls, terraces, steps) the lattice loses.
"""
import argparse, json, math, os, sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from town_rasters import Frame, Mosaic, LAYERS, FT, TILES_DIR  # noqa: E402

# the residence (landmark ct23/735092/0): its curved rear retaining wall drops the back yard ~1.4 m
BOXES = {'residence': (245, -2035, 318, -1965)}
TAPER = 10.0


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
    a = ap.parse_args()
    boxes = dict(BOXES)
    for b in a.box or []:
        n, v = b.split(':'); boxes[n] = tuple(float(q) for q in v.split(','))
    fr = Frame(); dem = Mosaic(a.cache, 'dem', fr)
    m = json.load(open(os.path.join(TILES_DIR, 'manifest.json')))
    zero = m.get('building_heights', {}).get('terrain_zero_navd88_m', 46.63)
    tpath = os.path.join(TILES_DIR, 'terrain.json')
    T = json.load(open(tpath))
    out = []
    for name, (x0, z0, x1, z1) in boxes.items():
        x0, z0, x1, z1 = math.floor(x0), math.floor(z0), math.ceil(x1), math.ceil(z1)
        xs = np.arange(x0, x1 + 1, 1.0); zs = np.arange(z0, z1 + 1, 1.0)
        H = sample_dem(fr, dem, xs, zs) - zero
        out.append({'name': name, 'x0': x0, 'z0': z0, 'cell': 1, 'nx': len(xs), 'nz': len(zs), 'taper': a.taper,
                    'h': [int(round(v * 100)) for v in H.ravel()]})
        print(f'{name}: {len(xs)} x {len(zs)} at 1 m, {H.min():.2f}..{H.max():.2f} m (town datum)')
    if a.dry: return print('--dry: not written')
    T['terrain']['detail'] = out
    T.setdefault('detail_source', {}).update({
        'tool': 'tools/town_terrain_detail.py', 'source': LAYERS['dem'][0], 'licence': 'CC0 1.0 (CT ECO 2023 lidar bare-earth DEM)',
        'datum': f'NAVD88 - {zero} m', 'units': 'h in cm on a 1 m grid'})
    with open(tpath, 'w') as f: json.dump(T, f, separators=(',', ':'))
    print('wrote', tpath)


if __name__ == '__main__':
    main()
