#!/usr/bin/env python3
"""Roof colours, paved areas, pools, courts and a ground-cover raster for West Hartford from the CT ECO 2023 orthoimagery.

  PY=/path/to/venv/bin/python     # numpy, pyproj, rasterio, shapely, scipy, pillow
  $PY -I tools/town_rasters.py --cache DIR ortho dsm dem    # once (cached)
  $PY -I tools/town_ortho.py --cache DIR [--tiles x+001_z-001,...] [--dry] [--png DIR] [--osm overpass.json]
  python3 tools/export_town_tiles.py                         # carries the CAMA / roof fields into the tiles
  (then tools/town_parking.py runs on the same tiles: clean lot outlines, stall rows, islands, curbs)

Sources: CT ECO 2023 4-band orthoimagery (3 inch, leaf-off spring 2023; CC0 1.0 per the CT Geodata Portal), resampled to
1 ft (0.3048 m); canopy from the 2023 lidar CHM (DSM - DEM, see tools/town_trees.py), because NDVI under bare deciduous
trees in leaf-off imagery says nothing about the canopy; CT 2023 building footprints; OSM public streets and sidewalks
(from the tiles) to keep street pavement out of the parking / driveway polygons.

Per pixel (1 ft): building (footprint) > canopy (CHM >= 2.5 m and not paved-looking) > water / pool (blue-cyan, dark NIR) >
court (saturated green / blue / red, low NDVI) > pavement (NDVI < 0.10, saturation < 0.16, not shadow) > lawn (NDVI >= 0.14) > bare /
dormant (between) ; shadow pixels (mean RGB < 50) get the class of their surroundings (majority filter).
Outputs
  data/weha-town-buildings-2023.json, per footprint: roof_rgb [r, g, b] (median of the footprint eroded 0.6 m, without
    shadow, canopy and green pixels), roof_colour (palette class), roof_px (pixels used).
  per tile (data/tiles/weha-town/*.json):
    areas += {k: 'paving', lc: 'parking' | 'driveway', src: 'ortho-2023', rings}   (renderers paint k 'paving' as asphalt;
      the parking ones are raw here: town_parking.py replaces them with clean outlines, clean: 1)
    landcover_2023 = {source_date, pools: [ring...], courts: [ring...], raster: {cell_m 2, x0, z0, w, h, classes, png (base64
      8-bit greyscale PNG of class ids, row 0 = north edge z0)}}; the app never reads it, so the run ends with
      tools/slim_town_tiles.py, which moves it to data/weha-town-landcover-2023.json (keyed by tile id) out of the
      served tiles
  Rings are flat [x, z, ...] town-local metres, simplified with a 0.5 m tolerance.
  Each tile is analysed with a 20 m margin; the street mask there comes from the neighbouring tiles too, and the paved
  polygons are cut to the tile's own square and the town line (a lot straddling either is split, not dropped).
  --tiles rebuilds only those tiles (roof colours and manifest counts of the other tiles are kept).
"""
import argparse, base64, io, json, math, os, sys, time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from town_rasters import Frame, Mosaic, LAYERS, FT, BUILDINGS, TILES_DIR, tile_id, tile_window, town_tiles, update_tiles, SOURCE_DATE  # noqa: E402

CREDIT = 'CT ECO / UConn (2023 orthoimagery and lidar surface, CC0 1.0)'
CLASSES = ['none', 'lawn', 'pavement', 'canopy', 'building', 'water', 'bare', 'pool', 'court']
C = {k: i for i, k in enumerate(CLASSES)}
ROAD_W = {'primary': 14.0, 'secondary': 12.0, 'tertiary': 11.0, 'residential': 9.0}
PX = 0.3048006096012192   # ortho pixel, m


def palette(rgb):
    """small roof palette from a median RGB"""
    r, g, b = (float(v) for v in rgb)
    mx, mn = max(r, g, b), min(r, g, b); v = mx; s = (mx - mn) / max(mx, 1)
    if v < 55: return 'black'
    if s < 0.18 or (b > r and b - r < 30):   # the imagery has a slight blue cast: blue-grey shingles are grey
        return 'white' if v > 175 else 'light_grey' if v > 125 else 'grey' if v > 85 else 'dark_grey'
    if r >= g and r >= b:
        return 'red' if (r - g) > 35 and s > 0.3 else 'brown' if v < 140 else 'tan'
    if g >= r and g >= b: return 'green'
    return 'blue'


def sp_rings_of(frame, flat_rings):
    out = []
    for fr_ in flat_rings:
        r = np.asarray(fr_).reshape(-1, 2); X, Y = frame.local_to_sp(r[:, 0], r[:, 1]); out.append(np.c_[X, Y].tolist())
    return out


def line_shapes(frame, lines, half_w, X0=None):
    from shapely.geometry import LineString
    out = []
    for flat, hw in zip(lines, half_w):
        r = np.asarray(flat).reshape(-1, 2)
        if len(r) < 2: continue
        X, Y = frame.local_to_sp(r[:, 0], r[:, 1])
        out.append((LineString(np.c_[X, Y]).buffer(hw / FT, cap_style=2), 1))
    return out


def vectorise(mask, X0, Y1, res, frame, min_area_m2, simplify_m=0.5):
    """mask (rows south) -> list of shapely polygons in town-local metres"""
    from rasterio.features import shapes
    from rasterio.transform import from_origin
    from shapely.geometry import shape, Polygon
    from shapely.ops import transform
    polys = []
    for g, v in shapes(mask.astype(np.uint8), mask=mask, transform=from_origin(X0, Y1, res, res), connectivity=4):
        p = shape(g)
        if p.area * FT * FT < min_area_m2: continue
        p = transform(lambda X, Y, Z=None: frame.sp_to_local(np.asarray(X), np.asarray(Y)), p)
        p = p.simplify(simplify_m, preserve_topology=True).buffer(0)
        if p.is_empty: continue
        for q in (p.geoms if p.geom_type == 'MultiPolygon' else [p]):
            q = Polygon(q.exterior, [h for h in q.interiors if Polygon(h).area > 4.0])
            if q.area >= min_area_m2: polys.append(q)
    return polys


def ring_flat(poly):
    """outer + holes as flat lists, outer ring in the same orientation as the bake (positive signed area in x,z)"""
    from shapely.geometry.polygon import orient
    p = orient(poly, 1.0)
    rr = [p.exterior] + list(p.interiors)
    return [[round(v, 1) for xy in r.coords for v in xy] for r in rr]


def mode_downsample(cls, f):
    h, w = cls.shape; H, W = h // f, w // f
    blk = cls[:H * f, :W * f].reshape(H, f, W, f).transpose(0, 2, 1, 3).reshape(H, W, f * f)
    cnt = np.stack([(blk == c).sum(-1) for c in range(len(CLASSES))], -1)
    cnt[..., 0] = 0
    out = cnt.argmax(-1).astype(np.uint8); out[cnt.max(-1) == 0] = 0
    return out


def process_tile(frame, ortho, dsm, dem, tile, ix, iz, bidx, data, margin=20.0):
    from scipy import ndimage as ndi
    from rasterio.features import rasterize
    from rasterio.transform import from_origin
    res = LAYERS['ortho'][1]
    X0, Y1, w, h = tile_window(frame, ix, iz, res, margin)
    O = ortho.read(X0, Y1, w, h).astype(np.float32)
    R, G, B, N = O
    valid = N > 0
    # CHM on the 1 m grid, sampled at the ortho pixels
    lres = LAYERS['dsm'][1]
    lX0 = math.floor(X0 / lres) * lres; lY1 = math.ceil(Y1 / lres) * lres
    lw = int(math.ceil((w * res + (X0 - lX0)) / lres)) + 1; lh = int(math.ceil((h * res + (lY1 - Y1)) / lres)) + 1
    chm = (dsm.read(lX0, lY1, lw, lh)[0] - dem.read(lX0, lY1, lw, lh)[0]) * FT
    chm[~np.isfinite(chm)] = 0
    ci = np.clip(((X0 + (np.arange(w) + 0.5) * res) - lX0) // lres, 0, lw - 1).astype(int)
    cj = np.clip((lY1 - (Y1 - (np.arange(h) + 0.5) * res)) // lres, 0, lh - 1).astype(int)
    chm = chm[np.ix_(cj, ci)]
    T = from_origin(X0, Y1, res, res)
    # buildings: label raster (index + 1) for roofs, and a mask
    near = [i for i in bidx if True]
    shapes_b = [({'type': 'Polygon', 'coordinates': sp_rings_of(frame, data['buildings'][i]['rings'])}, i + 1) for i in near]
    blab = rasterize(shapes_b, out_shape=(h, w), transform=T, fill=0, dtype='int32') if shapes_b else np.zeros((h, w), np.int32)
    bmask = blab > 0
    # streets: public road surfaces and sidewalks (OSM) are excluded from parking / driveways
    roads = [r for r in tile['streets']['roads'] if r.get('k') in ROAD_W]
    smask = np.zeros((h, w), bool)
    sh = line_shapes(frame, [r['p'] for r in roads], [ROAD_W[r['k']] / 2 + 1.0 for r in roads])
    # every OSM road ribbon at public-street width (unnamed / unclassified streets are not in streets.roads);
    # 4.5 m service ways (parking aisles, driveways) stay out of the mask so lots are not cut along their aisles
    pr = [q for q in tile['paths'] if q.get('k') == 'road' and (q.get('w') or 0) >= 6]
    sh += line_shapes(frame, [q['p'] for q in pr], [q['w'] / 2 + 1.0 for q in pr])
    sh += line_shapes(frame, tile['streets'].get('sidewalks', []), [1.2] * len(tile['streets'].get('sidewalks', [])))
    if sh: smask = rasterize(sh, out_shape=(h, w), transform=T, fill=0, dtype='uint8').astype(bool)
    wat = [({'type': 'Polygon', 'coordinates': sp_rings_of(frame, ar['rings'])}, 1) for ar in tile['areas'] if ar.get('k') == 'water']
    wmask = rasterize(wat, out_shape=(h, w), transform=T, fill=0, dtype='uint8').astype(bool) if wat else np.zeros((h, w), bool)

    ndvi = (N - R) / np.maximum(N + R, 1)
    br = (R + G + B) / 3
    mx = np.maximum(np.maximum(R, G), B); mn = np.minimum(np.minimum(R, G), B); sat = (mx - mn) / np.maximum(mx, 1)
    shadow = br < 50
    cls = np.full((h, w), C['bare'], np.uint8)
    lawn = ndvi >= 0.14
    pave = (ndvi < 0.10) & (sat < 0.16) & ~shadow
    cls[lawn] = C['lawn']; cls[pave] = C['pavement']
    # blue / teal surfaces (pool water, winterised pools, acrylic court paint): NIR at or below blue, unlike vegetation;
    # shadows are blue-tinted too but darker
    blue = (B - R >= 20) & (G - R >= 10) & (N < B + 10) & (br >= 55)
    pool = blue   # split into pools / courts by size and shape below
    court = (sat >= 0.25) & (ndvi < 0.05) & (R - G >= 30) & ~shadow   # red clay / painted courts
    water = (N < 45) & (ndvi < 0.0) & (br < 90)
    cls[court] = C['court']; cls[pool] = C['pool']; cls[water] = C['water']
    canopy = (chm >= 2.5) & ~bmask
    cls[canopy & ~pave] = C['canopy']
    cls[bmask] = C['building']
    # shadows take the majority class of their 3 m neighbourhood
    if shadow.any():
        sm = ndi.median_filter(np.where(shadow & ~bmask & ~canopy, 255, cls), size=11)
        fill = shadow & ~bmask & ~canopy & (sm != 255); cls[fill] = sm[fill]
    cls[~valid] = 0

    # --- paved polygons: pavement (incl. parked cars: closing) outside streets and buildings
    pv = (cls == C['pavement'])
    pv = ndi.binary_closing(pv, structure=np.ones((7, 7)))            # cars, paint, small gaps (2 m)
    pv = ndi.binary_opening(pv, structure=np.ones((5, 5)))            # thin curbs, lines and noise
    pv &= ~bmask & ~smask & valid
    lab, n = ndi.label(pv)
    areas = np.bincount(lab.ravel()) * PX * PX
    # residential parcels: driveways (< 400 m2 next to a house); everything >= 150 m2 elsewhere is a lot
    big = np.zeros(n + 1, bool); big[1:] = areas[1:] >= 400
    small = np.zeros(n + 1, bool); small[1:] = (areas[1:] >= 15) & (areas[1:] < 400)
    out = {'parking': [], 'driveway': [], 'pools': [], 'courts': []}
    lots = big[lab]
    out['parking'] = vectorise(lots, X0, Y1, res, frame, 150)
    # driveway = small paved patch within 4 m of a building
    near_b = ndi.binary_dilation(bmask, iterations=13)
    drv_ids = np.unique(lab[small[lab] & near_b]); drv_ids = drv_ids[drv_ids > 0]
    dm = np.isin(lab, drv_ids)
    out['driveway'] = vectorise(dm, X0, Y1, res, frame, 15)
    # blue patches: compact 15..400 m2 = pool, unless it is one court-shaped rectangle; >= 400 m2 rectangular = court(s)
    pm = ndi.binary_opening(ndi.binary_closing(cls == C['pool'], structure=np.ones((3, 3))), structure=np.ones((5, 5))) & ~bmask
    pl, pn = ndi.label(pm); pa = np.bincount(pl.ravel()) * PX * PX
    # pools: 15..400 m2 (cars are smaller), water-like (mean NIR below blue; blue tarps and roofs are NIR-bright),
    # not on a paved lot (blue cars) and not in mapped open water (wave glint on reservoirs reads as blue)
    idx = np.arange(pn + 1)
    nb = np.asarray(ndi.mean(N - B, pl, idx)) if pn else np.zeros(1)
    on_lot = np.zeros(pn + 1, bool)
    if pn: on_lot = ndi.maximum(ndi.binary_dilation(lots, iterations=3).astype(np.uint8), pl, idx) > 0
    keep = np.zeros(pn + 1, bool); keep[1:] = (pa[1:] >= 15) & (pa[1:] < 400) & (nb[1:] < 0) & ~on_lot[1:] & ~wmask_any(pl, wmask, pn)[1:]
    def court_like(p):   # one painted court: a rectangle of about 11-18 x 24-36 m
        mr = p.minimum_rotated_rectangle; xs, ys = mr.exterior.coords.xy
        e = sorted([math.hypot(xs[1] - xs[0], ys[1] - ys[0]), math.hypot(xs[2] - xs[1], ys[2] - ys[1])])
        return p.area >= 150 and p.area / mr.area > 0.85 and 1.7 <= e[1] / max(e[0], 0.1) <= 2.8
    cand = [p for p in vectorise(keep[pl], X0, Y1, res, frame, 15) if p.area / p.minimum_rotated_rectangle.area > 0.6]
    out['pools'] = [p for p in cand if not court_like(p)]
    keep = np.zeros(pn + 1, bool); keep[1:] = (pa[1:] >= 150) & (pa[1:] <= 20000) & ~wmask_any(pl, wmask, pn)[1:]
    courts = [p for p in vectorise(keep[pl], X0, Y1, res, frame, 150)
              if (p.area >= 400 and p.area / p.minimum_rotated_rectangle.area > 0.7) or court_like(p)]
    # red / clay courts
    cm = ndi.binary_opening(ndi.binary_closing(cls == C['court'], structure=np.ones((5, 5))), structure=np.ones((9, 9))) & ~bmask
    cl, cn = ndi.label(cm); ca = np.bincount(cl.ravel()) * PX * PX
    keep = np.zeros(cn + 1, bool); keep[1:] = (ca[1:] >= 200) & (ca[1:] <= 6000)
    courts += [p for p in vectorise(keep[cl], X0, Y1, res, frame, 200) if p.area / p.minimum_rotated_rectangle.area > 0.8]
    out['courts'] = courts
    # class raster: blue patches >= 400 m2 are courts, stray blue pixels (shadow edges, cars, tarps) are pavement / bare
    if courts:
        from rasterio.features import rasterize as _r
        cm_ = _r([({'type': 'Polygon', 'coordinates': [np.c_[frame.local_to_sp(*np.asarray(c.exterior.coords).T)].tolist()]}, 1) for c in courts],
                 out_shape=(h, w), transform=T, fill=0, dtype='uint8').astype(bool)
        cls[cm_ & pm] = C['court']
    stray = (cls == C['pool']) & ~pm
    cls[stray & (ndvi < 0.10)] = C['pavement']; cls[stray & (ndvi >= 0.10)] = C['bare']

    # --- roof colours: footprint eroded by 2 px, without shadow / green / canopy-over pixels
    roofs = {}
    er = (ndi.minimum_filter(blab, size=5) == ndi.maximum_filter(blab, size=5)) & bmask
    use = er & ~shadow & (ndvi < 0.2) & valid
    ids = blab[use]; order = np.argsort(ids, kind='stable'); ids = ids[order]
    if len(ids):
        rgb = np.stack([R[use], G[use], B[use]], 1)[order]
        cut = np.flatnonzero(np.diff(ids)) + 1
        for seg_ids, seg in zip(np.split(ids, cut), np.split(rgb, cut)):
            if len(seg) >= 12: roofs[int(seg_ids[0]) - 1] = (np.median(seg, 0).round().astype(int).tolist(), len(seg))

    # --- 2 m class raster for the tile itself (north-up in town-local x/z)
    cell = 2.0
    gx = ix * 1000 + (np.arange(500) + 0.5) * cell; gz = iz * 1000 + (np.arange(500) + 0.5) * cell
    # sample the 1 ft classes at 4 x 4 sub-points per 2 m cell and take the mode
    sub = (np.arange(4) + 0.5) / 4 * cell - cell / 2
    XX, ZZ = np.meshgrid(np.repeat(gx, 4) + np.tile(sub, 500), np.repeat(gz, 4) + np.tile(sub, 500))
    SX, SY = frame.local_to_sp(XX.ravel(), ZZ.ravel())
    pc = ((SX - X0) / res).astype(int); pr = ((Y1 - SY) / res).astype(int)
    ok = (pc >= 0) & (pc < w) & (pr >= 0) & (pr < h)
    samp = np.zeros(len(pc), np.uint8); samp[ok] = cls[pr[ok], pc[ok]]
    ras = mode_downsample(samp.reshape(2000, 2000), 4)
    return out, roofs, ras, cls, (X0, Y1, w, h)


def with_neighbours(tile, ix, iz):
    """the tile's streets, sidewalks, roads and water plus those of its 8 neighbours: the tile JSONs are clipped to their
    own square, so without the neighbours the 20 m analysis margin had no street mask and a lot could join, across a
    street just past the tile edge, a paved area in the next tile or outside the town (and then be dropped whole)"""
    t = {'streets': {'roads': list(tile['streets']['roads']), 'sidewalks': list(tile['streets'].get('sidewalks', []))},
         'paths': list(tile['paths']), 'areas': [a for a in tile['areas'] if a.get('k') == 'water']}
    for dx in (-1, 0, 1):
        for dz in (-1, 0, 1):
            p = os.path.join(TILES_DIR, tile_id(ix + dx, iz + dz) + '.json')
            if (dx or dz) and os.path.exists(p):
                n = json.load(open(p))
                t['streets']['roads'] += n['streets']['roads']; t['streets']['sidewalks'] += n['streets'].get('sidewalks', [])
                t['paths'] += n['paths']; t['areas'] += [a for a in n['areas'] if a.get('k') == 'water']
    return t


def clip_own(polys, region, min_m2):
    """paved polygons cut to the tile's own square inside the town line (instead of keeping or dropping each whole by its
    representative point: a lot across a tile edge or the town line was lost when that point fell outside); cut pieces
    lose slivers under 1 m wide"""
    from shapely.geometry import Polygon
    out = []
    for p in polys:
        if p.within(region): out.append(p); continue
        q = p.intersection(region)
        if q.is_empty: continue
        q = q.buffer(-0.5, join_style=2).buffer(0.5, join_style=2)
        for g in (q.geoms if hasattr(q, 'geoms') else [q]):
            if g.geom_type == 'Polygon' and g.area >= min_m2:
                out.append(Polygon(g.exterior, [h for h in g.interiors if Polygon(h).area > 4.0]))
    return out


def wmask_any(lab, wmask, n):
    """per label: does the component touch mapped open water"""
    from scipy import ndimage as ndi
    if n == 0: return np.zeros(1, bool)
    return ndi.maximum(wmask.astype(np.uint8), lab, np.arange(n + 1)) > 0


def png_b64(a):
    from PIL import Image
    buf = io.BytesIO(); Image.fromarray(a, 'L').save(buf, 'PNG', optimize=True); return base64.b64encode(buf.getvalue()).decode()


def validate(frame, osm_path, results):
    """overlap with OSM parking / pools / courts (OSM is incomplete: precision is measured where OSM maps that feature)"""
    from shapely.geometry import Polygon
    from shapely.strtree import STRtree
    from shapely.ops import unary_union
    osm = json.load(open(osm_path))['elements']
    def poly(e):
        if 'geometry' not in e: return None
        lon = np.array([g['lon'] for g in e['geometry']]); lat = np.array([g['lat'] for g in e['geometry']])
        x, z = frame.ll_to_local(lon, lat)
        if len(x) < 4: return None
        p = Polygon(np.c_[x, z]).buffer(0); return p if p.area > 1 else None
    sets = {'parking': [e for e in osm if e['type'] == 'way' and e['tags'].get('amenity') == 'parking'],
            'pools': [e for e in osm if e['type'] == 'way' and e['tags'].get('leisure') == 'swimming_pool'],
            'courts': [e for e in osm if e['type'] == 'way' and e['tags'].get('leisure') == 'pitch' and e['tags'].get('sport') in ('tennis', 'basketball', 'pickleball', 'multi', 'paddleball')]}
    rep = {}
    for key, es in sets.items():
        ref = [p for p in (poly(e) for e in es) if p is not None]
        det = [p for r in results for p in r[key]]
        if not ref or not det: continue
        rt = STRtree(ref); dt = STRtree(det)
        refu = unary_union(ref)
        hit_ref = sum(1 for p in ref if any(det[j].intersects(p) for j in dt.query(p)))
        if key == 'parking':
            area_cov = sum(unary_union([det[j] for j in dt.query(p)]).intersection(p).area for p in ref if len(dt.query(p))) / refu.area
            # precision where OSM maps parking: detected lot area inside OSM lots / detected area of lots touching an OSM lot
            touching = [d for d in det if any(ref[j].intersects(d) for j in rt.query(d))]
            prec = sum(d.intersection(refu).area for d in touching) / max(1, sum(d.area for d in touching))
            rep[key] = {'osm': len(ref), 'detected': len(det), 'osm_with_detection_pct': round(hit_ref / len(ref) * 100, 1),
                        'osm_area_covered_pct': round(area_cov * 100, 1), 'area_precision_on_touching_pct': round(prec * 100, 1),
                        'detected_touching_osm': len(touching)}
        else:
            hit_det = sum(1 for d in det if any(ref[j].intersects(d) for j in rt.query(d)))
            rep[key] = {'osm': len(ref), 'detected': len(det), 'recall_pct': round(hit_ref / len(ref) * 100, 1),
                        'detected_matching_osm_pct': round(hit_det / len(det) * 100, 1)}
    return rep


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True); ap.add_argument('--tiles'); ap.add_argument('--dry', action='store_true')
    ap.add_argument('--png', help='write class raster previews here'); ap.add_argument('--dump', help='write all detected polygons (JSON) here'); ap.add_argument('--osm', help='Overpass JSON for validation')
    a = ap.parse_args()
    t0 = time.time()
    fr = Frame()
    ortho, dsm, dem = Mosaic(a.cache, 'ortho', fr), Mosaic(a.cache, 'dsm', fr), Mosaic(a.cache, 'dem', fr)
    data = json.load(open(BUILDINGS))
    cen = np.array([np.asarray(b['rings'][0]).reshape(-1, 2).mean(0) for b in data['buildings']])
    tiles = town_tiles()
    if a.tiles: tiles = [t for t in tiles if tile_id(*t) in a.tiles.split(',')]
    run = {tile_id(*t) for t in tiles}
    for b, c in zip(data['buildings'], cen):   # (only the footprints of the tiles being rebuilt: --tiles keeps the rest)
        if tile_id(math.floor(c[0] / 1000), math.floor(c[1] / 1000)) in run:
            for k in ('roof_rgb', 'roof_colour', 'roof_px'): b.pop(k, None)
    per, results, counts = {}, [], {}
    from shapely import contains_xy
    from shapely.geometry import box
    town = fr.boundary_local.buffer(10)
    for k, (ix, iz) in enumerate(tiles):
        tid = tile_id(ix, iz)
        tile = json.load(open(os.path.join(TILES_DIR, tid + '.json')))
        near = np.flatnonzero((cen[:, 0] > ix * 1000 - 120) & (cen[:, 0] < (ix + 1) * 1000 + 120) & (cen[:, 1] > iz * 1000 - 120) & (cen[:, 1] < (iz + 1) * 1000 + 120))
        out, roofs, ras, cls, win = process_tile(fr, ortho, dsm, dem, with_neighbours(tile, ix, iz), ix, iz, near, data)
        own = lambda p: (math.floor(p.representative_point().x / 1000) == ix and math.floor(p.representative_point().y / 1000) == iz
                         and town.contains(p.representative_point()))
        # (paved polygons end at the town line itself: past it the 10 m margin is another town's sidewalk and frontage)
        region = fr.boundary_local.intersection(box(ix * 1000, iz * 1000, (ix + 1) * 1000, (iz + 1) * 1000))
        out = {kk: clip_own(v, region, 10 if kk == 'parking' else 5) if kk in ('parking', 'driveway') else [p for p in v if own(p)]
               for kk, v in out.items()}
        results.append(out)
        for i, (rgb, n) in roofs.items():
            b = data['buildings'][i]
            if math.floor(cen[i, 0] / 1000) == ix and math.floor(cen[i, 1] / 1000) == iz:
                b['roof_rgb'] = rgb; b['roof_colour'] = palette(rgb); b['roof_px'] = n
        old = [ar for ar in tile['areas'] if ar.get('src') != 'ortho-2023' or ar.get('k') != 'paving']   # (keeps town_pools_courts.py's pools)
        new = [{'k': 'paving', 'lc': lc, 'src': 'ortho-2023', 'rings': ring_flat(p)} for lc in ('parking', 'driveway') for p in out[lc]]
        gx = ix * 1000 + (np.arange(500) + 0.5) * 2; gz = iz * 1000 + (np.arange(500) + 0.5) * 2
        GX, GZ = np.meshgrid(gx, gz); ras[~contains_xy(town, GX, GZ)] = 0
        per[tid] = {'areas': old + new,
                    'landcover_2023': {'source_date': SOURCE_DATE, 'src': 'ortho-2023',
                                       'pools': [ring_flat(p) for p in out['pools']], 'courts': [ring_flat(p) for p in out['courts']],
                                       'parking_raw': [ring_flat(p) for p in out['parking']],   # (tools/town_parking.py starts from these)
                                       'raster': {'cell_m': 2.0, 'x0': ix * 1000.0, 'z0': iz * 1000.0, 'w': 500, 'h': 500,
                                                  'classes': CLASSES, 'png': png_b64(ras)}}}
        counts[tid] = {kk: len(v) for kk, v in out.items()}
        if a.png:
            from PIL import Image
            os.makedirs(a.png, exist_ok=True)
            pal = np.array([[0, 0, 0], [120, 200, 90], [150, 150, 150], [20, 90, 30], [200, 60, 60], [30, 60, 200], [190, 170, 120], [0, 220, 255], [230, 120, 0]], np.uint8)
            Image.fromarray(pal[ras]).save(os.path.join(a.png, f'{tid}_classes.png'))
        print(f'  {tid}: {counts[tid]}, {len(roofs)} roofs ({k + 1}/{len(tiles)}, {time.time() - t0:.0f} s)', flush=True)
    tot = {kk: sum(c[kk] for c in counts.values()) for kk in ('parking', 'driveway', 'pools', 'courts')}
    nroof = sum(1 for b in data['buildings'] if 'roof_rgb' in b)
    import collections
    pal_counts = collections.Counter(b.get('roof_colour') for b in data['buildings'] if 'roof_colour' in b)
    print(f'totals {tot}; roof colour for {nroof:,} / {len(data["buildings"]):,} footprints; {dict(pal_counts)}')
    val = validate(fr, a.osm, results) if a.osm else {}
    if val: print('validation vs OSM:', json.dumps(val))
    if a.dump:
        json.dump({**{kk: [ring_flat(p) for r in results for p in r[kk]] for kk in ('parking', 'driveway', 'pools', 'courts')},
                   'per_tile': {tile_id(*t): {kk: [ring_flat(p) for p in r[kk]] for kk in ('parking', 'driveway')} for t, r in zip(tiles, results)}},
                  open(a.dump, 'w'))
    if a.dry: return print('--dry: not written')
    if a.tiles:   # a partial rebuild keeps the other tiles' counts (and the last full run's validation) in the manifest
        prev = json.load(open(os.path.join(TILES_DIR, 'manifest.json'))).get('landcover_2023') or {}
        counts = {**prev.get('per_tile', {}), **counts}
        tot = {kk: sum(c[kk] for c in counts.values()) for kk in ('parking', 'driveway', 'pools', 'courts')}
        val = val or prev.get('validation_osm', {})
    meta = {'tool': 'tools/town_ortho.py', 'built': time.strftime('%Y-%m-%d'), 'source_date': SOURCE_DATE,
            'sources': {'ortho': LAYERS['ortho'][0], 'canopy (lidar CHM)': [LAYERS['dsm'][0], LAYERS['dem'][0]], 'streets': 'OSM (tile streets.roads, sidewalks)'},
            'licence': 'CC0 1.0 (CT ECO 2023 orthoimagery and lidar); street exclusion uses OSM (ODbL)',
            'classes': CLASSES, 'counts': tot, 'per_tile': counts, 'validation_osm': val,
            'notes': 'Leaf-off imagery: canopy comes from the lidar CHM (>= 2.5 m), not NDVI. Lawns are dormant in places, so lawn vs bare is approximate. '
                     'Parking = paved components >= 400 m2 outside public streets, sidewalks and buildings (includes school yards, '
                     'commercial service areas and wide private roads); driveway = 15..400 m2 paved patches within 4 m of a building.'}
    update_tiles(per, 'landcover_2023', meta, CREDIT)
    from slim_town_tiles import slim
    slim()   # (landcover_2023 out of the served tiles, into data/weha-town-landcover-2023.json)
    # the lots just traced are raw: tools/town_parking.py cleans them and lays out their stalls (OSM lots first)
    from town_parking import run as parking, OSM_PARKING
    if os.path.exists(OSM_PARKING): parking(argparse.Namespace(cache=a.cache, tiles=a.tiles, dry=False, osm=OSM_PARKING))
    else: print(f'no {os.path.relpath(OSM_PARKING)} (tools/fetch_parking.py): the lots stay as traced')
    data['roof_colour'] = {'tool': 'tools/town_ortho.py', 'source': LAYERS['ortho'][0], 'source_date': SOURCE_DATE, 'licence': 'CC0 1.0',
                           'fields': {'roof_rgb': 'median sRGB (0-255) of the footprint eroded by 0.6 m, without shadow (mean < 50), green (NDVI >= 0.2) pixels',
                                      'roof_colour': 'palette class: black, dark_grey, grey, light_grey, white, red, brown, tan, green, blue',
                                      'roof_px': 'number of 1 ft pixels in the median'},
                           'notes': 'The orthoimagery is not true-ortho: tall roofs lean away from the image centre by up to a few metres, so '
                                    'small or tall buildings can sample some ground or a neighbouring roof.',
                           'coverage': nroof, 'footprints': len(data['buildings']), 'palette_counts': dict(pal_counts)}
    with open(BUILDINGS, 'w') as f: json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
    print(f'wrote {len(per)} tiles and {BUILDINGS} ({time.time() - t0:.0f} s)')


if __name__ == '__main__':
    main()
