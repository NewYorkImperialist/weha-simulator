#!/usr/bin/env python3
"""Scenery past the town line: a cheap, not-walkable ring of the neighbours' roads, buildings and trees.

  PY=/path/to/venv/bin/python     # numpy, pyproj, rasterio, shapely, scipy (the same venv as town_rasters.py)
  $PY -I tools/town_ring.py --cache DIR fetch    # Overpass (by bounding box) + CT ECO 2023 DEM / max surface at 4 m
  $PY -I tools/town_ring.py --cache DIR build    # data/tiles/weha-town/ring/*.json, the terrain extension, manifest.ring

West Hartford's tiles stop at the municipal boundary, so from the town line the view out was a bare plain. This writes
scenery tiles for a band RING_M wide outside the boundary, on the town's 1 km tile grid (data/tiles/weha-town/ring/
<tile id>.json; a tile that straddles the line carries only what lies outside it). src/town-ring.js streams them by
distance once you play and builds them with the town's own builders at their far-LOD cost: no sidewalks, litter,
grass, landmarks, ground paint or colliders.

Sources (fetched by bounding box only; downloads are untrusted data: run with python -I, keep the cache outside the repo):
  OSM (Overpass API, (c) OpenStreetMap contributors, ODbL): building and highway ways in the band's bbox (a few
    sub-boxes, `out geom`)
  State of Connecticut GIS Office 2023 building footprints (CC0 1.0; the town's own footprint source), by envelope:
    used only where OSM has no building (OSM maps few of Farmington's, Bloomfield's and Newington's houses)
  CT ECO / UConn 2023 lidar (CC0 1.0): Statewide2023 bare-earth DEM and MaxSurfaceHeight_2023 at 4 m cells
    (tools/town_rasters.py services). The DEM extends the regional terrain grid (terrain.json) past the town so the
    ground under the ring is real (stored row-delta packed as terrain.hd); DSM - DEM (canopy height) gives building heights where OSM has none, and tree tops.

Ring tile schema (v 1; coordinates are integers in units of q = 0.5 m from the tile's north-west corner o):
  b: [[h_dm, kind, roof, x, z, x, z, ...], ...]   outer ring only (counter-clockwise like the town's), simplified 0.5 m
     kind: index into KINDS ('' = untagged); roof: index into ROOF_CODES (0 = builder's choice)
  r: [[w_dm, x, z, x, z, ...], ...]               road centre lines clipped to the band (town widths, fetch_campus.ROAD_W)
  t: [x, z, h_dm, r_dm, ...]                       tree tops (canopy height maxima), crown radius
"""
import argparse, json, math, os, sys, time, urllib.parse, urllib.request

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from town_rasters import Frame, Mosaic, LAYERS, FT, SVC, chunks, chunk_path, get  # noqa: E402
from fetch_campus import ROAD_W, ROOFS, SKIP_BUILDING, num  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TILES_DIR = os.path.join(ROOT, 'data', 'tiles', 'weha-town')
RING_DIR = os.path.join(TILES_DIR, 'ring')
RING_M = 1200.0            # band width past the town line
TILE = 1000.0
Q = 0.5                    # coordinate quantum (m)
RES = 4.0                  # raster cell (m)
OVERPASS = ('https://z.overpass-api.de/api/interpreter', 'https://overpass-api.de/api/interpreter',
            'https://lz4.overpass-api.de/api/interpreter')  # (tried in turn when one is busy)
UA = 'weha-simulator/1.0 (public OSM data by bounding box, paced requests)'
ROADS = ('motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street',
         'motorway_link', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link')
LINK_W = {'motorway_link': 7, 'trunk_link': 7, 'primary_link': 7, 'secondary_link': 7, 'tertiary_link': 6}
KINDS = ['', 'house', 'garage', 'commercial', 'apartments', 'industrial', 'school', 'church', 'retail', 'office']
KIND_OF = {'detached': 'house', 'semidetached_house': 'house', 'terrace': 'house', 'bungalow': 'house', 'house': 'house',
           'garage': 'garage', 'garages': 'garage', 'shed': 'garage', 'carport': 'garage', 'commercial': 'commercial',
           'apartments': 'apartments', 'residential': 'apartments', 'dormitory': 'apartments', 'industrial': 'industrial',
           'warehouse': 'industrial', 'school': 'school', 'university': 'school', 'college': 'school', 'church': 'church',
           'chapel': 'church', 'retail': 'retail', 'supermarket': 'retail', 'office': 'office'}
ROOF_CODES = ['', 'gabled', 'hipped', 'flat', 'pyramidal']
# (both already in the town's credits: the ring adds no new source)
CREDITS = ['© OpenStreetMap contributors (ODbL)', 'CT ECO / UConn (2023 orthoimagery and lidar surface, CC0 1.0)',
           'State of Connecticut GIS Office (2023 building footprints, CC0 1.0)']
LAYERS['dem4'] = (SVC + '/elevation/Statewide2023/ImageServer', RES / FT, 2000, 'F32', 'RSP_BilinearInterpolation')
LAYERS['dsm4'] = (SVC + '/elevation/MaxSurfaceHeight_2023/ImageServer', RES / FT, 2000, 'F32', 'RSP_BilinearInterpolation')


def band(fr):
    """the ring: RING_M past the boundary, outside it (town-local metres)"""
    b = fr.boundary_local
    return b.buffer(RING_M).difference(b), b


# ---- fetch --------------------------------------------------------------------------------------------------------
def overpass_boxes(fr, n=4):
    from shapely.geometry import box
    ring, _ = band(fr)
    x0, z0, x1, z1 = ring.bounds
    out = []
    for i in range(n):
        for j in range(n):
            bx = box(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * j / n, x0 + (x1 - x0) * (i + 1) / n, z0 + (z1 - z0) * (j + 1) / n)
            if not bx.intersects(ring): continue
            a, b_, c, d = bx.bounds
            (w, s), (e, nn) = fr.local_to_ll(a, d), fr.local_to_ll(c, b_)
            out.append((i, j, float(s), float(w), float(nn), float(e)))
    return out


def fetch_osm(cache, fr):
    os.makedirs(os.path.join(cache, 'osm'), exist_ok=True)
    hw = '|'.join(ROADS)
    for i, j, s, w, n, e in overpass_boxes(fr):
        p = os.path.join(cache, 'osm', f'osm_{i}_{j}.json')
        if os.path.exists(p): continue
        b = f'{s:.6f},{w:.6f},{n:.6f},{e:.6f}'
        q = f'[out:json][timeout:180];(way["building"]({b});way["highway"~"^({hw})$"]({b}););out tags geom qt;'
        for k in range(9):
            try:
                req = urllib.request.Request(OVERPASS[k % len(OVERPASS)], data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': UA})
                with urllib.request.urlopen(req, timeout=300) as r: raw = r.read()
                json.loads(raw)
                with open(p + '.part', 'wb') as f: f.write(raw)
                os.replace(p + '.part', p)
                print(f'  osm box {i},{j}: {len(raw):,} bytes', flush=True); time.sleep(5)
                break
            except Exception as ex:
                wait = min(240, 10 * 2 ** k); print(f'  osm box {i},{j}: {ex}; retry in {wait}s', file=sys.stderr, flush=True); time.sleep(wait)
        else: raise SystemExit('Overpass unavailable')


CT_SERVICE = 'https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query'


def fetch_ct(cache, fr):
    """CT 2023 building footprints (CC0; the town's own footprints, tools/fetch_ct_buildings.py) by envelope: OSM barely
    maps the houses of Farmington, Bloomfield and Newington, so these fill where OSM has no building"""
    os.makedirs(os.path.join(cache, 'ct'), exist_ok=True)
    for i, j, s, w, n, e in overpass_boxes(fr):
        off = 0
        while True:
            p = os.path.join(cache, 'ct', f'ct_{i}_{j}_{off:06d}.json')
            if not os.path.exists(p):
                params = {'where': '1=1', 'geometry': f'{w},{s},{e},{n}', 'geometryType': 'esriGeometryEnvelope', 'inSR': 4326,
                          'spatialRel': 'esriSpatialRelIntersects', 'outFields': 'OBJECTID', 'returnGeometry': 'true', 'outSR': 4326,
                          'f': 'geojson', 'resultRecordCount': 2000, 'resultOffset': off}
                for k in range(6):
                    try:
                        req = urllib.request.Request(CT_SERVICE, data=urllib.parse.urlencode(params).encode(), headers={'User-Agent': UA})
                        with urllib.request.urlopen(req, timeout=180) as r: page = json.loads(r.read())
                        if 'error' in page: raise RuntimeError(str(page['error'])[:200])
                        break
                    except Exception as ex:
                        wait = min(120, 8 * 2 ** k); print(f'  ct {i},{j}+{off}: {ex}; retry in {wait}s', file=sys.stderr, flush=True); time.sleep(wait)
                else: raise SystemExit('CT footprint service unavailable')
                with open(p, 'w') as f: json.dump(page.get('features', []), f, separators=(',', ':'))
                time.sleep(0.5)
            batch = json.load(open(p))
            print(f'  ct box {i},{j}: +{len(batch)} at {off}', flush=True)
            off += len(batch)
            if len(batch) < 2000: break


def load_ct(cache, fr):
    import glob
    seen, out = set(), []
    for p in sorted(glob.glob(os.path.join(cache, 'ct', 'ct_*.json'))):
        for f in json.load(open(p)):
            oid = f.get('properties', {}).get('OBJECTID') or f.get('id')
            g = f.get('geometry') or {}
            if oid in seen or g.get('type') not in ('Polygon', 'MultiPolygon'): continue
            seen.add(oid)
            polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
            for poly in polys:
                c = np.asarray(poly[0], float)
                if len(c) < 4: continue
                x, z = fr.ll_to_local(c[:, 0], c[:, 1])
                out.append((f'ct{oid}', {'building': 'yes'}, np.c_[x, z]))
    return out


def fetch_rasters(cache, fr):
    margin_ft = (RING_M + 300) / FT
    for layer in ('dem4', 'dsm4'):
        svc, res, px, ptype, interp = LAYERS[layer]
        os.makedirs(os.path.join(cache, layer), exist_ok=True)
        for X0, Y1, w, h in chunks(fr, layer, margin_ft):
            p = chunk_path(cache, layer, X0, Y1)
            if os.path.exists(p): continue
            q = urllib.parse.urlencode({'bbox': f'{X0},{Y1 - h * res},{X0 + w * res},{Y1}', 'bboxSR': 6434, 'imageSR': 6434,
                                        'size': f'{w},{h}', 'format': 'tiff', 'compression': 'LZW', 'pixelType': ptype,
                                        'interpolation': interp, 'f': 'image'})
            get(f'{svc}/exportImage?{q}', p)
            print(f'  {layer} {os.path.basename(p)}', flush=True)


# ---- rasters in town-local metres ----------------------------------------------------------------------------------
class LocalRaster:
    """a layer resampled onto a town-local grid of RES m cells (row = +z), NAVD88 metres"""
    def __init__(self, cache, layer, fr, bounds):
        from scipy.ndimage import map_coordinates
        x0, z0, x1, z1 = bounds
        self.x0, self.z0 = math.floor(x0 / RES) * RES, math.floor(z0 / RES) * RES
        self.nx, self.nz = int(math.ceil((x1 - self.x0) / RES)) + 1, int(math.ceil((z1 - self.z0) / RES)) + 1
        m = Mosaic(cache, layer, fr)
        gx, gz = np.meshgrid(self.x0 + np.arange(self.nx) * RES, self.z0 + np.arange(self.nz) * RES)
        X, Y = fr.local_to_sp(gx.ravel(), gz.ravel())
        X, Y = np.asarray(X), np.asarray(Y)
        res = m.res
        WX0 = math.floor(X.min() / res) * res - 2 * res; WY1 = math.ceil(Y.max() / res) * res + 2 * res
        w = int(math.ceil((X.max() - WX0) / res)) + 4; h = int(math.ceil((WY1 - Y.min()) / res)) + 4
        a = m.read(WX0, WY1, w, h)[0]
        cols, rows = (X - WX0) / res - 0.5, (WY1 - Y) / res - 0.5
        v = map_coordinates(np.nan_to_num(a, nan=-9999.0), [rows, cols], order=1, mode='nearest')
        v[v < -1000] = np.nan
        self.a = (v * FT).reshape(self.nz, self.nx).astype(np.float32)   # US ft -> m

    def at(self, x, z):
        """bilinear (NaN outside)"""
        fx = (np.asarray(x) - self.x0) / RES; fz = (np.asarray(z) - self.z0) / RES
        i = np.clip(np.floor(fx).astype(int), 0, self.nx - 2); j = np.clip(np.floor(fz).astype(int), 0, self.nz - 2)
        u, v = np.clip(fx - i, 0, 1), np.clip(fz - j, 0, 1); a = self.a
        return (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v


# ---- build --------------------------------------------------------------------------------------------------------
def tile_id(ix, iz): return f'x{ix:+04d}_z{iz:+04d}'


def load_osm(cache, fr):
    import glob
    ways = {}
    for p in sorted(glob.glob(os.path.join(cache, 'osm', 'osm_*.json'))):
        for el in json.load(open(p))['elements']:
            if el.get('type') == 'way' and el.get('geometry'): ways[el['id']] = el
    out = []
    for wid, el in ways.items():
        g = el['geometry']
        lon = np.array([q['lon'] for q in g], float); lat = np.array([q['lat'] for q in g], float)
        x, z = fr.ll_to_local(lon, lat)
        out.append((wid, el.get('tags', {}), np.c_[x, z]))
    return out


def pack_rows(h, nx):
    d = np.rint(np.asarray(h, np.float64).ravel() * 10).astype(np.int64)
    out = d.copy(); out[nx:] = d[nx:] - d[:-nx]
    return [int(v) for v in out]


def unpack_rows(hd, nx):
    d = np.asarray(hd, np.int64).copy()
    for j in range(1, len(d) // nx): d[j * nx:(j + 1) * nx] += d[(j - 1) * nx:j * nx]
    return list(d / 10.0)


def extend_terrain(cache, fr, dem):
    """the regional grid (terrain.json) grown by whole cells past the ring, from the CT 2023 DEM (old cells kept)"""
    path = os.path.join(TILES_DIR, 'terrain.json')
    T = json.load(open(path)); t = T['terrain']
    base = t.get('base') or {k: t[k] for k in ('x0', 'z0', 'nx', 'nz')}
    zero = json.load(open(os.path.join(TILES_DIR, 'manifest.json')))['building_heights']['terrain_zero_navd88_m']
    x0, z0, dx, dz, nx, nz = base['x0'], base['z0'], t['dx'], t['dz'], base['nx'], base['nz']
    old = np.array(t['h'] if 'h' in t else unpack_rows(t['hd'], t['nx']), np.float64).reshape(t['nz'], t['nx'])
    if 'base' in t:  # re-run: the original cells are the base window of the extended grid
        oi, oj = round((base['x0'] - t['x0']) / dx), round((base['z0'] - t['z0']) / dz)
        old = old[oj:oj + nz, oi:oi + nx]
    rb = band(fr)[0].bounds
    ei = int(math.ceil(max(x0 - rb[0], rb[2] - (x0 + dx * (nx - 1))) / dx)) + 2
    ej = int(math.ceil(max(z0 - rb[1], rb[3] - (z0 + dz * (nz - 1))) / dz)) + 2
    NX, NZ, X0, Z0 = nx + 2 * ei, nz + 2 * ej, x0 - ei * dx, z0 - ej * dz
    gx, gz = np.meshgrid(X0 + np.arange(NX) * dx, Z0 + np.arange(NZ) * dz)
    h = dem.at(gx, gz) - zero
    # the DEM against the old (USGS 3DEP) cells: report the offset; the old cells win
    ov = h[ej:ej + nz, ei:ei + nx]; ok = np.isfinite(ov)
    d = (ov - old)[ok]
    print(f'terrain: CT 2023 DEM - old grid over {ok.sum()} shared cells: median {np.median(d):+.2f} m, p90 |d| {np.percentile(np.abs(d), 90):.2f} m')
    h = h - np.median(d)   # match the old grid's datum
    # blend the first cells out from the old window so the seam has no step
    out = h.copy(); out[ej:ej + nz, ei:ei + nx] = old
    if not np.isfinite(out).all():  # (outside the state DEM: none expected here) nearest finite value
        from scipy.ndimage import distance_transform_edt
        bad = ~np.isfinite(out); idx = distance_transform_edt(bad, return_distances=False, return_indices=True)
        out = out[tuple(idx)]
    t.pop('h', None)
    # hd: heights in decimetres, each minus the one a row above (north): gzips to ~2/3 of plain 0.1 m values, so the
    # bigger grid costs ~4 KB more before Play instead of ~31 KB (town-world.js unpacks it)
    t.update({'x0': round(X0, 3), 'z0': round(Z0, 3), 'nx': NX, 'nz': NZ, 'hd': pack_rows(out, NX),
              'base': {'x0': x0, 'z0': z0, 'nx': nx, 'nz': nz}})
    if CREDITS[1] not in T['credits']: T['credits'].append(CREDITS[1])
    with open(path, 'w') as f: json.dump(T, f, separators=(',', ':'))
    print(f'terrain: {nx}x{nz} -> {NX}x{NZ} cells, {os.path.getsize(path):,} bytes')


def build(cache, fr):
    from shapely.geometry import Polygon, LineString, Point, box
    from shapely.prepared import prep
    from scipy.ndimage import gaussian_filter, maximum_filter
    ring, town = band(fr)
    pring = prep(ring)
    rb = ring.bounds
    dem = LocalRaster(cache, 'dem4', fr, rb); dsm = LocalRaster(cache, 'dsm4', fr, rb)
    extend_terrain(cache, fr, dem)
    chm = dsm.a - dem.a; chm[~np.isfinite(chm)] = 0
    gx = dem.x0 + np.arange(dem.nx) * RES; gz = dem.z0 + np.arange(dem.nz) * RES
    tiles = {}
    def T(x, z):
        k = (math.floor(x / TILE), math.floor(z / TILE))
        return tiles.setdefault(k, {'b': [], 'r': [], 't': []}), k
    def qxy(pts, k):
        o = np.array([k[0] * TILE, k[1] * TILE])
        return [int(v) for v in np.round((np.asarray(pts) - o) / Q).astype(int).ravel()]

    feats = load_osm(cache, fr)
    from shapely import contains_xy, STRtree
    # CT 2023 footprints where OSM has no building (centroid not in an OSM footprint, footprint not mostly covered)
    osm_polys = []
    for wid, tags, P in feats:
        if 'building' in tags and len(P) >= 4:
            try: q = Polygon(P).buffer(0)
            except Exception: continue
            if not q.is_empty: osm_polys.append(q)
    tree = STRtree(osm_polys); added = 0
    for fid, tags, P in load_ct(cache, fr):
        try: q = Polygon(P).buffer(0)
        except Exception: continue
        if q.is_empty or q.area < 20 or not pring.contains(q.centroid): continue
        hit = [osm_polys[k] for k in tree.query(q)]
        if any(h.contains(q.centroid) or h.intersection(q).area > 0.3 * q.area for h in hit): continue
        feats.append((fid, tags, P)); added += 1
    print(f'CT 2023 footprints added where OSM has none: {added:,}')
    # buildings: centroid in the band
    bmask = np.zeros(chm.shape, bool)
    nb = 0; hsrc = {'osm': 0, 'lidar': 0, 'default': 0}
    for wid, tags, P in feats:
        if 'building' not in tags or tags['building'] in SKIP_BUILDING or len(P) < 4: continue
        try: poly = Polygon(P).buffer(0)
        except Exception: continue
        if poly.is_empty or poly.geom_type != 'Polygon' or poly.area < 20: continue
        c = poly.centroid
        if not pring.contains(c): continue
        poly = poly.simplify(0.5, preserve_topology=True)
        if poly.is_empty or poly.geom_type != 'Polygon': continue
        ext = list(poly.exterior.coords)[:-1]
        if len(ext) < 3: continue
        # counter-clockwise in x/z the way the town's are (fetch_campus.signed_area > 0)
        a2 = sum(ext[i][0] * ext[(i + 1) % len(ext)][1] - ext[(i + 1) % len(ext)][0] * ext[i][1] for i in range(len(ext)))
        if a2 < 0: ext = ext[::-1]
        # cells inside: canopy-height samples (lidar height) and the tree mask
        x0, z0, x1, z1 = poly.bounds
        i0, i1 = max(0, int((x0 - dem.x0) / RES) - 1), min(dem.nx - 1, int((x1 - dem.x0) / RES) + 2)
        j0, j1 = max(0, int((z0 - dem.z0) / RES) - 1), min(dem.nz - 1, int((z1 - dem.z0) / RES) + 2)
        sx, sz = np.meshgrid(gx[i0:i1], gz[j0:j1])
        grown = poly.buffer(3.0)
        m = contains_xy(grown, sx, sz); bmask[j0:j1, i0:i1] |= m
        inner = contains_xy(poly.buffer(-1.5) if poly.area > 120 else poly, sx, sz)
        h = num(tags.get('height')); lv = num(tags.get('building:levels'))
        if h and 2 < h < 300: hsrc['osm'] += 1
        elif lv and lv < 80: h = lv * 3.3 + 1.5; hsrc['osm'] += 1
        else:
            v = chm[j0:j1, i0:i1][inner]
            if v.size < 2: v = np.atleast_1d(np.asarray(dsm.at(c.x, c.y) - dem.at(c.x, c.y)))
            v = v[np.isfinite(v)]
            if v.size and np.percentile(v, 75) > 2.5: h = float(np.percentile(v, 75)); hsrc['lidar'] += 1
            else: h = 7.0 if poly.area < 400 else 9.0; hsrc['default'] += 1
        h = min(max(h, 3.0), 150.0)
        kind = KIND_OF.get(tags.get('building', ''), '')
        roof = ROOFS.get(tags.get('roof:shape', '')) or ('flat' if tags.get('roof:shape') == 'flat' else '')
        tile, k = T(c.x, c.y)
        tile['b'].append([int(round(h * 10)), KINDS.index(kind), ROOF_CODES.index(roof)] + qxy(ext, k))
        nb += 1
    print(f'buildings: {nb:,} ({hsrc})')
    # roads: clipped to the band (the town's own run a little past the line; overlapping is fine)
    nr = 0
    for wid, tags, P in feats:
        hw = tags.get('highway')
        if hw not in ROADS or len(P) < 2 or tags.get('area') == 'yes': continue
        w = num(tags.get('width')) or LINK_W.get(hw) or ROAD_W.get(hw, 7)
        if tags.get('tunnel') in ('yes', 'building_passage'): continue
        g = LineString(P).intersection(ring)
        parts = [g] if g.geom_type == 'LineString' else [p for p in getattr(g, 'geoms', []) if p.geom_type == 'LineString']
        for part in parts:
            if part.length < 2: continue
            part = part.simplify(0.5)
            coords = np.asarray(part.coords)
            # split into tile pieces at tile edges (owner = the piece's midpoint tile)
            for ix in range(math.floor(coords[:, 0].min() / TILE), math.floor(coords[:, 0].max() / TILE) + 1):
                for iz in range(math.floor(coords[:, 1].min() / TILE), math.floor(coords[:, 1].max() / TILE) + 1):
                    piece = part.intersection(box(ix * TILE, iz * TILE, (ix + 1) * TILE, (iz + 1) * TILE))
                    ps = [piece] if piece.geom_type == 'LineString' else [p for p in getattr(piece, 'geoms', []) if p.geom_type == 'LineString']
                    for p in ps:
                        if p.length < 1: continue
                        tile = tiles.setdefault((ix, iz), {'b': [], 'r': [], 't': []})
                        tile['r'].append([int(round(w * 10))] + qxy(np.asarray(p.coords), (ix, iz))); nr += 1
    print(f'roads: {nr:,} pieces')
    # trees: canopy-height maxima (>= 4 m) in a 3x3-cell window, off the buildings, in the band. At 4 m cells this finds
    # about half the tops tools/town_trees.py finds in the 1 m CHM (same test over the town: ~80k against its 152k);
    # the crowns are sized from the canopy round each top, so the cover still reads as the town's (~56-59 % both sides)
    sm = gaussian_filter(chm, 0.5)
    peak = (sm == maximum_filter(sm, size=3)) & (sm >= 4.0) & ~bmask & (chm < 45)
    js, is_ = np.nonzero(peak)
    xs, zs = gx[is_], gz[js]
    keep = contains_xy(ring, xs, zs) if hasattr(ring, 'geom_type') else np.ones(len(xs), bool)
    rng = np.random.default_rng(7)
    nt = 0
    for x, z, j, i in zip(xs[keep], zs[keep], js[keep], is_[keep]):
        h = float(chm[max(0, j - 1):j + 2, max(0, i - 1):i + 2].max())
        # crown radius: the canopy run round the top (cells >= h / 2 in a 7x7 window), as a disc
        win = sm[max(0, j - 3):j + 4, max(0, i - 3):i + 4]
        cr = math.sqrt((win >= h * 0.5).sum() * RES * RES / math.pi)
        cr = min(max(cr, 2.0), 9.0)
        jx, jz = (rng.random(2) - 0.5) * RES
        tile, k = T(x + jx, z + jz)
        tile['t'] += qxy([[x + jx, z + jz]], k) + [int(round(h * 10)), int(round(cr * 10))]
        nt += 1
    print(f'trees: {nt:,}')
    # write
    os.makedirs(RING_DIR, exist_ok=True)
    for f in os.listdir(RING_DIR):
        if f.endswith('.json'): os.remove(os.path.join(RING_DIR, f))
    rows = {}
    for (ix, iz), t in sorted(tiles.items()):
        if not (t['b'] or t['r'] or t['t']): continue
        tid = tile_id(ix, iz)
        out = {'v': 1, 'id': tid, 'o': [ix * TILE, iz * TILE], 'q': Q, 'b': t['b'], 'r': t['r'], 't': t['t']}
        p = os.path.join(RING_DIR, f'{tid}.json')
        with open(p, 'w') as f: json.dump(out, f, separators=(',', ':'))
        xs, zs = [], []
        for r in t['b']: xs += r[3::2]; zs += r[4::2]
        for r in t['r']: xs += r[1::2]; zs += r[2::2]
        xs += t['t'][0::4]; zs += t['t'][1::4]
        rows[tid] = [os.path.getsize(p), ix * TILE + min(xs) * Q, iz * TILE + min(zs) * Q, ix * TILE + max(xs) * Q, iz * TILE + max(zs) * Q]
    mpath = os.path.join(TILES_DIR, 'manifest.json')
    m = json.load(open(mpath))
    m['ring'] = {'dir': 'ring/', 'band_m': RING_M, 'kinds': KINDS, 'roofs': ROOF_CODES, 'tiles_format': '[bytes, x0, z0, x1, z1] (features bbox)', 'tiles': rows,
                 'source': 'tools/town_ring.py: OSM building and highway ways (Overpass, by bbox), CT 2023 footprints where OSM has none, CT ECO 2023 lidar DEM / max surface at 4 m'}
    for c in CREDITS:
        if c not in m['credits']: m['credits'].append(c)
    with open(mpath, 'w') as f: json.dump(m, f, separators=(',', ':'), ensure_ascii=False)
    print(f'ring: {len(rows)} tiles, {sum(r[0] for r in rows.values()):,} bytes; largest {max(r[0] for r in rows.values()):,}')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True)
    ap.add_argument('stage', choices=['fetch', 'fetch-osm', 'fetch-ct', 'fetch-rasters', 'build'])
    a = ap.parse_args()
    fr = Frame()
    if a.stage in ('fetch', 'fetch-osm'): fetch_osm(a.cache, fr)
    if a.stage in ('fetch', 'fetch-ct'): fetch_ct(a.cache, fr)
    if a.stage in ('fetch', 'fetch-rasters'): fetch_rasters(a.cache, fr)
    if a.stage == 'build': build(a.cache, fr)


if __name__ == '__main__': main()
