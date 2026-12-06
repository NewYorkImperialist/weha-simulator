#!/usr/bin/env python3
"""Fetch (and cache) CT ECO 2023 rasters over West Hartford on a fixed EPSG:6434 grid. Shared by the stage-4a tools.

  PY=/path/to/venv/bin/python     # numpy, pyproj, rasterio, shapely, scipy
  $PY -I tools/town_rasters.py --cache DIR ortho     # 2023 4-band orthoimagery resampled to 1 ft (0.3048 m)
  $PY -I tools/town_rasters.py --cache DIR dsm dem   # 2023 lidar max-surface (DSM) and bare-earth DEM at 1 m

Sources (CT ECO / UConn image services, public; the 2023 flight products are CC0 1.0 per the CT Geodata Portal):
  ortho  https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer
         (3-inch / 0.25 ft native, bands R, G, B, NIR, U8, leaf-off spring 2023)
  dsm    https://cteco.uconn.edu/ctraster/rest/services/elevation/MaxSurfaceHeight_2023/ImageServer (4 ft native,
         first-return maximum surface, NAVD88 ft)
  dem    https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023/ImageServer (2 ft native,
         bare earth, NAVD88 ft)
Chunks are exported as LZW GeoTIFFs in EPSG:6434 (NAD83(2011) CT state plane, US ft), one request at a time with a
pause, and only where the chunk touches the municipal boundary (plus a margin). Re-runs skip cached chunks.
Downloads are untrusted data: run with python -I and keep the cache outside the repo.
"""
import argparse, json, math, os, sys, time, urllib.parse, urllib.request

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
BOUNDARY = os.path.join(DATA, 'west-hartford-boundary.geojson')
BUILDINGS = os.path.join(DATA, 'weha-town-buildings-2023.json')
UA = 'weha-simulator/1.0 (public CT ECO 2023 data, small paced requests)'
FT = 0.3048006096012192   # US survey foot
SVC = 'https://cteco.uconn.edu/ctraster/rest/services'
LAYERS = {
    # name: (service, cell size ft, chunk px, pixelType, interpolation)
    'ortho': (SVC + '/images/Ortho_2023_CTspNAD83_2011/ImageServer', 1.0, 2000, 'U8', 'RSP_BilinearInterpolation'),
    'dsm': (SVC + '/elevation/MaxSurfaceHeight_2023/ImageServer', 1 / FT, 2000, 'F32', 'RSP_BilinearInterpolation'),
    'dem': (SVC + '/elevation/Statewide2023/ImageServer', 1 / FT, 2000, 'F32', 'RSP_BilinearInterpolation'),
}
SOURCE_DATE = '2023-03/2023-04 (spring 2023 leaf-off flight)'


class Frame:
    """town-local metres (fetch_campus projection) <-> lon/lat <-> EPSG:6434 ft, and the municipal boundary"""
    def __init__(self):
        from pyproj import Transformer
        from shapely.geometry import shape
        meta = json.load(open(BUILDINGS))
        self.lat0, self.lon0 = meta['center']
        self.kx = 111320.0 * math.cos(math.radians(self.lat0)); self.kz = 110574.0
        self.fwd = Transformer.from_crs('EPSG:4326', 'EPSG:6434', always_xy=True)
        self.inv = Transformer.from_crs('EPSG:6434', 'EPSG:4326', always_xy=True)
        g = json.load(open(BOUNDARY))
        geom = g['features'][0]['geometry'] if 'features' in g else g.get('geometry', g)
        self.boundary_ll = shape(geom)
        from shapely.ops import transform
        self.boundary_sp = transform(lambda x, y, z=None: self.fwd.transform(x, y), self.boundary_ll)
        self.boundary_local = transform(lambda x, y, z=None: self.ll_to_local(np.asarray(x), np.asarray(y)), self.boundary_ll)

    def ll_to_local(self, lon, lat): return (lon - self.lon0) * self.kx, -(lat - self.lat0) * self.kz
    def local_to_ll(self, x, z): return self.lon0 + np.asarray(x) / self.kx, self.lat0 - np.asarray(z) / self.kz
    def local_to_sp(self, x, z): return self.fwd.transform(*self.local_to_ll(x, z))
    def sp_to_local(self, X, Y): return self.ll_to_local(*self.inv.transform(np.asarray(X, np.float64), np.asarray(Y, np.float64)))


def get(url, path, tries=6, pause=1.0):
    if os.path.exists(path): return path
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=300) as r: b = r.read()
            if b[:1] == b'{': raise RuntimeError(b[:300].decode('utf8', 'replace'))
            with open(path + '.part', 'wb') as f: f.write(b)
            os.replace(path + '.part', path)
            time.sleep(pause)
            return path
        except Exception as e:
            wait = min(120, 5 * 2 ** k)
            print(f'  {os.path.basename(path)}: {e}; retry in {wait}s', file=sys.stderr, flush=True); time.sleep(wait)
    raise RuntimeError(f'could not fetch {url}')


def chunks(frame, layer, margin_ft=300):
    """[(X0, Y1, w, h)] chunk origins (upper-left, ft) on a grid aligned to multiples of the chunk size"""
    from shapely.geometry import box
    _, res, px, _, _ = LAYERS[layer]
    size = res * px
    b = frame.boundary_sp.buffer(margin_ft)
    x0, y0, x1, y1 = b.bounds
    out = []
    for i in range(math.floor(x0 / size), math.ceil(x1 / size)):
        for j in range(math.floor(y0 / size), math.ceil(y1 / size)):
            X0, Y0 = i * size, j * size
            if b.intersects(box(X0, Y0, X0 + size, Y0 + size)): out.append((X0, Y0 + size, px, px))
    return out


def chunk_path(cache, layer, X0, Y1):
    return os.path.join(cache, layer, f'{layer}_{X0:.0f}_{Y1:.0f}.tif')


def fetch(cache, layer, frame):
    svc, res, px, ptype, interp = LAYERS[layer]
    os.makedirs(os.path.join(cache, layer), exist_ok=True)
    cs = chunks(frame, layer)
    t0 = time.time(); got = 0
    for k, (X0, Y1, w, h) in enumerate(cs):
        p = chunk_path(cache, layer, X0, Y1)
        if os.path.exists(p): continue
        q = urllib.parse.urlencode({'bbox': f'{X0},{Y1 - h * res},{X0 + w * res},{Y1}', 'bboxSR': 6434, 'imageSR': 6434,
                                    'size': f'{w},{h}', 'format': 'tiff', 'compression': 'LZW', 'pixelType': ptype,
                                    'interpolation': interp, 'f': 'image'})
        get(f'{svc}/exportImage?{q}', p)
        got += 1
        print(f'  {layer} {k + 1}/{len(cs)} ({time.time() - t0:.0f} s)', flush=True)
    print(f'{layer}: {len(cs)} chunks ({got} fetched now) in {os.path.join(cache, layer)}')
    return cs


class Mosaic:
    """read any EPSG:6434 window from the cached chunks of one layer"""
    def __init__(self, cache, layer, frame):
        self.cache, self.layer, self.frame = cache, layer, frame
        _, self.res, self.px, ptype, _ = LAYERS[layer]
        self.size = self.res * self.px
        self.dtype = np.uint8 if ptype == 'U8' else np.float32
        self._open = {}

    def _chunk(self, i, j):
        key = (i, j)
        if key not in self._open:
            import rasterio
            p = chunk_path(self.cache, self.layer, i * self.size, (j + 1) * self.size)
            if os.path.exists(p):
                with rasterio.open(p) as r: a = r.read()
                if self.dtype == np.float32:
                    a = a.astype(np.float32); a[(a < -1000) | (a > 1e6) | (a == 0)] = np.nan   # NoData (0 ft never occurs in town)
            else: a = None
            if len(self._open) > 12: self._open.pop(next(iter(self._open)))
            self._open[key] = a
        return self._open[key]

    def read(self, X0, Y1, w, h):
        """bands x h x w array for the window whose upper-left corner is (X0, Y1), cells of self.res ft; must be grid-aligned"""
        nb = 4 if self.layer == 'ortho' else 1
        out = np.zeros((nb, h, w), self.dtype) if self.dtype == np.uint8 else np.full((nb, h, w), np.nan, self.dtype)
        c0 = round(X0 / self.res); r0 = round(-Y1 / self.res)    # global col / row (row grows southward)
        for gi in range(math.floor(c0 / self.px), math.floor((c0 + w - 1) / self.px) + 1):
            for gr in range(math.floor(r0 / self.px), math.floor((r0 + h - 1) / self.px) + 1):
                j = -gr - 1   # chunk j covers Y in [j*size, (j+1)*size]: its top row index is -(j+1)*px
                a = self._chunk(gi, j)
                if a is None: continue
                top = gr * self.px; left = gi * self.px
                ra, rb = max(r0, top), min(r0 + h, top + self.px)
                ca, cb = max(c0, left), min(c0 + w, left + self.px)
                out[:, ra - r0:rb - r0, ca - c0:cb - c0] = a[:nb, ra - top:rb - top, ca - left:cb - left]
        return out


TILE = 1000.0
TILES_DIR = os.path.join(DATA, 'tiles', 'weha-town')

def tile_id(ix, iz): return f'x{ix:+04d}_z{iz:+04d}'

def tile_window(frame, ix, iz, res_ft, margin_m=30.0):
    """grid-aligned EPSG:6434 window (X0, Y1, w, h) covering a 1 km town-local tile plus a margin"""
    xs = np.array([ix * TILE - margin_m, (ix + 1) * TILE + margin_m]); zs = np.array([iz * TILE - margin_m, (iz + 1) * TILE + margin_m])
    gx, gz = np.meshgrid(xs, zs)
    X, Y = frame.local_to_sp(gx.ravel(), gz.ravel())
    X0 = math.floor(X.min() / res_ft) * res_ft; Y1 = math.ceil(Y.max() / res_ft) * res_ft
    w = int(math.ceil((X.max() - X0) / res_ft)); h = int(math.ceil((Y1 - Y.min()) / res_ft))
    return X0, Y1, w, h

def town_tiles():
    """(ix, iz) of the exported feature tiles (manifest order)"""
    m = json.load(open(os.path.join(TILES_DIR, 'manifest.json')))
    out = []
    for t in m['tiles']:
        x, z = t['tile_id'][1:].split('_z'); out.append((int(x), int(z)))
    return out

def update_tiles(per_tile, manifest_key, manifest_meta, credit=None):
    """write enrichment keys into the exported tile JSONs (export_town_tiles.py carries them over on re-export)"""
    mpath = os.path.join(TILES_DIR, 'manifest.json')
    m = json.load(open(mpath))
    for row in m['tiles']:
        upd = per_tile.get(row['tile_id'])
        if upd is None: continue
        p = os.path.join(TILES_DIR, row['file'])
        t = json.load(open(p)); t.update(upd)
        if credit and credit not in t['credits']: t['credits'].append(credit)
        with open(p, 'w') as f: json.dump(t, f, separators=(',', ':'), ensure_ascii=False)
        row['bytes'] = os.path.getsize(p)
    m[manifest_key] = manifest_meta
    if credit and credit not in m['credits']: m['credits'].append(credit)
    with open(mpath, 'w') as f: json.dump(m, f, separators=(',', ':'), ensure_ascii=False)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True)
    ap.add_argument('layers', nargs='+', choices=sorted(LAYERS))
    a = ap.parse_args()
    fr = Frame()
    for layer in a.layers: fetch(a.cache, layer, fr)


if __name__ == '__main__':
    main()
