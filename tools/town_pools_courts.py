#!/usr/bin/env python3
"""Swimming pools and sports courts (tennis, basketball, pickleball) for both routes: OSM where mapped, plus backyard
pools found in the CT ECO 2023 orthoimagery.

  PY=/path/to/venv/bin/python     # numpy, pyproj, rasterio, shapely 2, scipy (the stage-4a venv)
  $PY -I tools/town_rasters.py --cache DIR ortho dsm dem     # once (cached; shared with town_ortho.py)
  $PY -I tools/town_pools_courts.py --cache DIR --osm OSM.json [--tiles x+000_z-002,...] [--dry] [--report out.json]
        [--no-center]

OSM.json: an Overpass JSON (out geom) inside West Hartford's bounding box with at least leisure=swimming_pool and
leisure=pitch (fetched by bounding box only; keep it outside the repo; it is read as data, never executed):
  [out:json];(way["leisure"~"^(swimming_pool|pitch)$"](S,W,N,E););out tags geom;

Re-runnable: every run first removes the areas a previous run added (k 'pool' / 'court'), then writes them again, in
the town tiles (data/tiles/weha-town/*.json) and in the default route's data/weha.json (the tiles' features inside the
stored Center bbox, moved into the Center frame). tools/export_town_tiles.py keeps them on re-export.

Output areas (flat [x, z, ...] rings in local metres, outer ring first):
  {k: 'pool', src: 'osm' | 'ortho-2023', shape: 'rect' | 'round' | 'free', rings[, ag: h]}
      ag = above-ground pool wall height (m) when the lidar surface stands 0.7-1.8 m over the ground (round pools only)
  {k: 'court', sport: 'tennis' | 'basketball' | 'pickleball', src: 'osm' | 'ortho-2023', rings, c: [r, g, b] playing
      surface, c2: [r, g, b] surround (sRGB 0-255 medians from the imagery), f: [cx, cz, angle, L, W, half, ...] one
      line-marking frame per court (centre, angle of the long axis from +x toward +z in radians, length and width in m,
      half = 1 for a half basketball court), fence: ring (tennis only, on one court of each fenced cluster)}
The renderer (src/pools-courts.js) draws water below a light coping and the court colours and lines; trees keep off
both (trees.js fieldsOf) and grass does not grow there (grass.js).

Pools from the imagery (1 ft pixels; spring 2023, leaf-off, so most pools are under winter covers):
  pixel: blue or teal (B - R >= 14, G - R >= 3, NIR <= B + 28: water and pool covers absorb NIR; dormant lawns do not),
    mean RGB >= 42, not on a building, street, parking lot, pitch or mapped water, not under lidar canopy >= 2.5 m.
  component (after a 0.6 m closing and opening, holes filled): 16-160 m2 (bigger pools are public and in OSM), teal
    (mean G - R >= 9; or >= 4, a grey cover, when the 0.6-1.8 m ring round it is a bright deck: mean RGB >= 140 and 40
    brighter than the pool), mean RGB >= 55 (blue-cast shade is darker), less than 25 % of the ring on a building and no
    dark patch (mean RGB < 72) against a wall (house shadows on lawns are blue and rectangular), not a blue tarp (mean
    B - G <= 55), less than 20 % of the ring on a street, OSM lot or pitch (parked cars, turf, court paint); with 15 % or
    more of the ring on an imagery parking lot (the patch is a hole in the lot: parked cars, trucks, tarps, shade) only
    teal (mean G - R >= 15, B - G <= 16) with a bright ring (mean RGB >= 140) or >= 60 m2 (a pool deck read as a lot); solid
    (area / convex hull >= 0.80), not a sliver (minimum rotated rectangle >= 2.2 m wide, long / short <= 4), lidar
    surface <= 0.5 m over the ground (no cars or roofs), or <= 1.7 m for a round pool up to 60 m2 (above-ground).
    OSM pools win where both exist (an imagery pool within 1 m of an OSM pool is dropped).
  shape: 'rect' when the outline fills >= 88 % of its minimum rotated rectangle (that rectangle is written), 'round'
    when it overlaps a circle of its own area about its centroid by >= 85 % (a 32-gon), else 'free' (the outline,
    smoothed: kidney and lagoon shapes).
Courts: OSM leisure=pitch with sport tennis / basketball / pickleball / paddleball (first recognised value of a ';'
  list), outdoors (not inside a 2023 building footprint). Colours are the imagery medians of the playing area and of
  the surround (none under a white winter bubble: the renderer's defaults). Each polygon gets line frames: the nominal
  court with run-off (tennis 36.6 x 18.3 m, basketball 30 x 17 or a half court, pickleball 18.3 x 9.1) tiled 1-8 times
  along either axis, whichever fits best, so a polygon over a row of courts is marked as that row. A one-court polygon
  drawn tight round the lines grows toward the nominal run-off (by at most half the gap to the next court, and not
  within 1 m of a building); the area's ring is then the outline plus its frames. Adjacent courts (surfaces within
  3 m) share the median surround colour. Tennis courts whose surfaces are
  within 3 m of each other share one fence round their union.
"""
import argparse, json, math, os, sys, time, warnings

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from town_rasters import Frame, Mosaic, LAYERS, FT, BUILDINGS, TILES_DIR, tile_id, tile_window, town_tiles, SOURCE_DATE  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CENTER = os.path.join(ROOT, 'data', 'weha.json')
SX, OX, OZ = 1.0000169090553184, -1273.1944730060666, -119.97279000036858   # town-local -> Center frame
HALF_X, HALF_Z = 1081, 940                                                    # stored Center bbox (half extents, m)
KINDS = ('pool', 'court')
PX = 0.3048006096012192
ROAD_W = {'primary': 14.0, 'secondary': 12.0, 'tertiary': 11.0, 'residential': 9.0}
SPORTS = {'tennis': 'tennis', 'basketball': 'basketball', 'pickleball': 'pickleball', 'paddleball': 'pickleball',
          'paddle_tennis': 'pickleball', 'platform_tennis': 'pickleball'}
# nominal frame (court + run-off) and playing area, m
FRAME = {'tennis': (36.6, 18.3), 'basketball': (30.0, 17.0), 'pickleball': (18.3, 9.1)}
CREDIT = 'CT ECO / UConn (2023 orthoimagery and lidar surface, CC0 1.0)'
MANIFEST_KEY = 'pools_courts_2023'


# ---------------------------------------------------------------- geometry helpers
def flat_ring(coords):
    pts = list(coords)
    if len(pts) > 1 and pts[0] == pts[-1]: pts = pts[:-1]
    return [round(v, 1) for xy in pts for v in xy]


def rings_of(p):
    from shapely.geometry.polygon import orient
    p = orient(p, 1.0)
    return [flat_ring(p.exterior.coords)] + [flat_ring(r.coords) for r in p.interiors]


def poly_of(rings):
    from shapely.geometry import Polygon
    from shapely import make_valid
    pts = lambda f: [(f[i], f[i + 1]) for i in range(0, len(f) - 1, 2)]
    g = Polygon(pts(rings[0]), [pts(r) for r in rings[1:] if len(r) >= 6])
    return g if g.is_valid else make_valid(g).buffer(0)


def parts(g):
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [q for h in getattr(g, 'geoms', []) for q in parts(h)]


def obb(p):
    """minimum rotated rectangle as (cx, cz, angle of the long side, L, W)"""
    mr = p.minimum_rotated_rectangle
    c = np.asarray(mr.exterior.coords)[:4]
    e1, e2 = c[1] - c[0], c[2] - c[1]
    l1, l2 = math.hypot(*e1), math.hypot(*e2)
    e, L, W = (e1, l1, l2) if l1 >= l2 else (e2, l2, l1)
    ang = math.atan2(e[1], e[0])
    if ang > math.pi / 2: ang -= math.pi
    if ang <= -math.pi / 2: ang += math.pi
    cx, cz = c.mean(0)
    return cx, cz, ang, L, W


def shape_pool(p):
    """('rect' | 'round' | 'free', polygon) in local metres"""
    from shapely.geometry import Point
    mr = p.minimum_rotated_rectangle
    if p.area / max(mr.area, 1e-6) >= 0.88: return 'rect', mr
    c = p.centroid; r = math.sqrt(p.area / math.pi)
    circ = Point(c.x, c.y).buffer(r, quad_segs=8)
    if p.intersection(circ).area / max(p.union(circ).area, 1e-6) >= 0.85: return 'round', circ
    q = p.buffer(0.45, join_style='round').buffer(-0.9, join_style='round').buffer(0.45, join_style='round')
    if q.is_empty or q.geom_type != 'Polygon': q = p
    return 'free', q.simplify(0.15, preserve_topology=True)


def court_frames(p, sport):
    """line frames [cx, cz, angle, L, W, half] tiling the polygon's rectangle with the best-fitting row of courts"""
    cx, cz, ang, L, W = obb(p)
    Lf, Wf = FRAME[sport]
    ux, uz = math.cos(ang), math.sin(ang)
    best = None
    for rot in (0, 1):                      # 0: courts along the rectangle's long side; 1: across it
        A, B = (L, W) if rot == 0 else (W, L)   # A: along the court's length
        for na in range(1, 5):
            for nb in range(1, 9):
                fl, fw = A / na, B / nb
                if fl < fw * 0.95: continue
                score = abs(math.log(fl / Lf)) + abs(math.log(fw / Wf)) + 0.05 * (na * nb - 1)
                if best is None or score < best[0]: best = (score, rot, na, nb, fl, fw)
    _, rot, na, nb, fl, fw = best
    half = 0
    if sport == 'basketball' and na * nb == 1 and fl < 20:   # a backyard / park half court
        half = 1
    out = []
    a2 = ang if rot == 0 else ang + math.pi / 2
    vx, vz = math.cos(a2), math.sin(a2)                       # court length axis
    wx, wz = -vz, vx
    A, B = (L, W) if rot == 0 else (W, L)
    for i in range(na):
        for j in range(nb):
            du = -A / 2 + (i + 0.5) * fl; dv = -B / 2 + (j + 0.5) * fw
            out += [round(cx + vx * du + wx * dv, 2), round(cz + vz * du + wz * dv, 2), round(a2, 4), round(fl, 2), round(fw, 2), half]
    return out


def frame_rect(cx, cz, a, L, W):
    from shapely.geometry import Polygon
    ux, uz = math.cos(a), math.sin(a); vx, vz = -uz, ux
    return Polygon([(cx + ux * u + vx * v, cz + uz * u + vz * v) for u, v in ((-L / 2, -W / 2), (L / 2, -W / 2), (L / 2, W / 2), (-L / 2, W / 2))])


def grow_frame(f, sport, courts, buildings):
    """A one-court polygon drawn tight round the lines (OSM often maps just the playing area) grows to the nominal court
    with its run-off, first along its length, then across it, each side by at most half the gap to the next court and
    never within 1 m of a building it was clear of."""
    cx, cz, a, L, W, half = f
    Lf, Wf = FRAME[sport]
    if half: return f
    tl, tw = max(L, Lf * 0.97), max(W, Wf * 0.97)
    base = frame_rect(cx, cz, a, L, W)
    lim = [(q, base.distance(q) / 2) for q in courts] + [(q, min(base.distance(q), 1.0)) for q in buildings]
    def fits(l, w):
        r = frame_rect(cx, cz, a, l, w)
        return all(r.distance(q) >= d - 1e-6 for q, d in lim)
    def search(ok, lo, hi):
        if ok(hi): return hi
        for _ in range(14):
            mid = (lo + hi) / 2
            if ok(mid): lo = mid
            else: hi = mid
        return lo
    L2 = search(lambda l: fits(l, W), L, tl) if tl > L else L
    W2 = search(lambda w: fits(L2, w), W, tw) if tw > W else W
    return [cx, cz, a, round(L2, 2), round(W2, 2), half]


# ---------------------------------------------------------------- OSM
def load_osm(fr, path):
    from shapely.geometry import Polygon
    els = json.load(open(path))['elements']
    pools, courts, seen = [], [], set()
    for e in els:
        if e.get('type') != 'way' or 'geometry' not in e: continue
        t = e.get('tags', {})
        lon = np.array([g['lon'] for g in e['geometry']]); lat = np.array([g['lat'] for g in e['geometry']])
        if len(lon) < 4: continue
        x, z = fr.ll_to_local(lon, lat)
        p = Polygon(np.c_[x, z]).buffer(0)
        if p.is_empty or p.area < 4: continue
        if p.geom_type != 'Polygon': p = max(p.geoms, key=lambda q: q.area)
        key = (round(p.centroid.x, 0), round(p.centroid.y, 0), round(p.area, -1))
        if key in seen: continue   # duplicated ways (the same pool mapped twice)
        if t.get('leisure') == 'swimming_pool':
            if t.get('location') == 'indoor' or t.get('indoor') == 'yes' or t.get('covered') == 'yes': continue
            seen.add(key); pools.append({'id': e['id'], 'poly': p})
        elif t.get('leisure') == 'pitch':
            sp = next((SPORTS[s.strip()] for s in t.get('sport', '').split(';') if s.strip() in SPORTS), None)
            if not sp or t.get('indoor') == 'yes' or t.get('covered') == 'yes': continue
            seen.add(key); courts.append({'id': e['id'], 'poly': p, 'sport': sp})
    return pools, courts


# ---------------------------------------------------------------- imagery
class TileImage:
    """the 1 ft orthoimage, lidar surface height and masks over one tile (+ margin), and local <-> pixel maps"""
    def __init__(self, fr, ortho, dsm, dem, tile, ix, iz, bld_rings, margin=25.0):
        from rasterio.features import rasterize
        from rasterio.transform import from_origin
        from town_ortho import sp_rings_of, line_shapes
        res = LAYERS['ortho'][1]
        X0, Y1, w, h = tile_window(fr, ix, iz, res, margin)
        self.X0, self.Y1, self.w, self.h, self.res, self.fr = X0, Y1, w, h, res, fr
        self.R, self.G, self.B, self.N = ortho.read(X0, Y1, w, h).astype(np.float32)
        lres = LAYERS['dsm'][1]
        lX0 = math.floor(X0 / lres) * lres; lY1 = math.ceil(Y1 / lres) * lres
        lw = int(math.ceil((w * res + (X0 - lX0)) / lres)) + 1; lh = int(math.ceil((h * res + (lY1 - Y1)) / lres)) + 1
        chm = (dsm.read(lX0, lY1, lw, lh)[0] - dem.read(lX0, lY1, lw, lh)[0]) * FT
        chm[~np.isfinite(chm)] = 0
        ci = np.clip(((X0 + (np.arange(w) + 0.5) * res) - lX0) // lres, 0, lw - 1).astype(int)
        cj = np.clip((lY1 - (Y1 - (np.arange(h) + 0.5) * res)) // lres, 0, lh - 1).astype(int)
        self.chm = chm[np.ix_(cj, ci)]
        T = self.T = from_origin(X0, Y1, res, res)
        R = lambda shapes: rasterize(shapes, out_shape=(h, w), transform=T, fill=0, dtype='uint8').astype(bool) if shapes else np.zeros((h, w), bool)
        self.bmask = R([({'type': 'Polygon', 'coordinates': sp_rings_of(fr, r)}, 1) for r in bld_rings])
        roads = [r for r in tile['streets']['roads'] if r.get('k') in ROAD_W]
        sh = line_shapes(fr, [r['p'] for r in roads], [ROAD_W[r['k']] / 2 + 1.0 for r in roads])
        pr = [q for q in tile['paths'] if q.get('k') == 'road' and (q.get('w') or 0) >= 4]
        sh += line_shapes(fr, [q['p'] for q in pr], [q['w'] / 2 + 0.5 for q in pr])
        self.smask = rasterize(sh, out_shape=(h, w), transform=T, fill=0, dtype='uint8').astype(bool) if sh else np.zeros((h, w), bool)
        self.lots = R([({'type': 'Polygon', 'coordinates': sp_rings_of(fr, a['rings'])}, 1) for a in tile['areas']
                       if a.get('k') == 'paving' and a.get('lc') != 'driveway' and a.get('src') in ('ortho-2023', None)])
        self.hard = R([({'type': 'Polygon', 'coordinates': sp_rings_of(fr, a['rings'])}, 1) for a in tile['areas'] if a.get('k') in ('paving', 'pitch') and not a.get('src')])
        self.pitch = R([({'type': 'Polygon', 'coordinates': sp_rings_of(fr, a['rings'])}, 1) for a in tile['areas'] if a.get('k') == 'pitch'])
        self.water = R([({'type': 'Polygon', 'coordinates': sp_rings_of(fr, a['rings'])}, 1) for a in tile['areas'] if a.get('k') == 'water'])

    def mask_of(self, polys):
        from rasterio.features import rasterize
        from town_ortho import sp_rings_of
        shapes = [({'type': 'Polygon', 'coordinates': sp_rings_of(self.fr, rings_of(p))}, 1) for p in polys if not p.is_empty]
        if not shapes: return np.zeros((self.h, self.w), bool)
        return rasterize(shapes, out_shape=(self.h, self.w), transform=self.T, fill=0, dtype='uint8').astype(bool)

    def median_rgb(self, polys):
        m = self.mask_of(polys) & (self.N > 0)
        br = (self.R + self.G + self.B) / 3
        m &= br > 35   # not the deep shade of a tree or a fence
        if m.sum() < 20: return None
        return [int(round(float(np.median(a[m])))) for a in (self.R, self.G, self.B)]


def detect_pools(img, min_area=16.0, max_area=160.0, debug=False):
    """[(polygon in local metres, features)] of the imagery pools; debug: every size-ok component, with 'ok' set"""
    from scipy import ndimage as ndi
    from town_ortho import vectorise
    R, G, B, N = img.R, img.G, img.B, img.N
    br = (R + G + B) / 3
    cand = (B - R >= 14) & (G - R >= 3) & (N <= B + 28) & (br >= 42) & (N > 0)
    cand &= ~img.bmask & ~img.smask & ~img.lots & ~img.water & ~img.pitch & ~((img.chm >= 2.5) & (br < 90))
    cand = ndi.binary_opening(ndi.binary_closing(cand, structure=np.ones((3, 3))), structure=np.ones((3, 3)))
    cand = ndi.binary_fill_holes(cand)
    lab, n = ndi.label(cand)
    if n == 0: return [], {'components': 0}
    idx = np.arange(n + 1)
    area = np.bincount(lab.ravel(), minlength=n + 1) * PX * PX
    M = lambda a: np.asarray(ndi.mean(a, lab, idx))
    f = {'area': area, 'br': M(br), 'gr': M(G - R), 'bb': M(B - R), 'bg': M(B - G), 'chm': np.asarray(ndi.median(img.chm, lab, idx)),
         'sd': np.asarray(ndi.standard_deviation(br, lab, idx))}
    # the ring 0.6-1.8 m round each component: its brightness, and how much of it is a building
    ring_lab = ndi.grey_dilation(lab, size=(13, 13)); ring_lab[ndi.grey_dilation(lab, size=(5, 5)) > 0] = 0; ring_lab[lab > 0] = 0
    MR = lambda a: np.asarray(ndi.mean(a, ring_lab, idx))
    f['ring_br'] = MR(br); f['ring_b'] = MR(img.bmask.astype(np.float32)); f['ring_hard'] = MR((img.smask | img.hard).astype(np.float32))
    f['ring_lot'] = MR(img.lots.astype(np.float32))
    size_ok = (area >= min_area) & (area <= max_area); size_ok[0] = False
    stats = {'components': int(n), 'size_ok': int(size_ok.sum())}
    # teal or blue (green above red: water and pool covers; blue-cast shade and asphalt are grey-blue), not too dark,
    # not hemmed in by a building, and no dark patch against a house wall (its shadow)
    # (a grey pool cover, green barely above red, counts when a bright deck or coping rings it)
    teal = (f['gr'] >= 9) | ((f['gr'] >= 4) & (f['ring_br'] >= 140) & (f['ring_br'] - f['br'] >= 40))
    # not a blue tarp (blue far above green), not cars along a street or an OSM lot or pitch edge (turf, court paint)
    ok = size_ok & teal & (f['br'] >= 55) & (f['ring_b'] < 0.25) & ~((f['br'] < 72) & (f['ring_b'] > 0.02)) & (f['chm'] <= 1.7)
    ok &= (f['bg'] <= 55) & (f['ring_hard'] < 0.2)
    # a blue patch ringed by an imagery parking lot (a hole in it) is a car, a truck, a tarp or a blue-cast shadow:
    # keep it only when it is teal water or a green-teal cover (green well above red, blue not far above green) with a
    # bright deck round it or pool-sized (a pool deck read as a lot)
    on_lot = f['ring_lot'] >= 0.15
    ok &= ~on_lot | ((f['gr'] >= 15) & (f['bg'] <= 16) & ((f['ring_br'] >= 140) | (area >= 60)))
    sel = size_ok if debug else ok
    if not sel.any(): return [], stats
    out = []
    for p in vectorise(sel[lab], img.X0, img.Y1, img.res, img.fr, min_area, simplify_m=0.15):
        q = p.representative_point(); X, Y = img.fr.local_to_sp(np.array([q.x]), np.array([q.y]))
        c = int((X[0] - img.X0) / img.res); r = int((img.Y1 - Y[0]) / img.res)
        if not (0 <= r < img.h and 0 <= c < img.w and lab[r, c]): continue
        i = lab[r, c]; ft = {k: round(float(v[i]), 2) for k, v in f.items()}
        good = bool(ok[i]) and p.area <= max_area and p.area / max(p.convex_hull.area, 1e-6) >= 0.80
        _, _, _, L, W = obb(p)
        good = good and W >= 2.2 and L / max(W, 0.1) <= 4.0
        # lidar surface over 0.5 m: only a round above-ground pool (a tarp or a car is not round)
        if good and ft['chm'] > 0.5: good = shape_pool(p)[0] == 'round' and p.area <= 60
        ft['ok'] = good
        if debug or good: out.append((p, ft))
    stats['kept'] = sum(1 for _, ft in out if ft['ok'])
    return out, stats


def above_ground(img, p):
    """wall height of an above-ground pool from the lidar surface, or None"""
    m = img.mask_of([p.buffer(-0.6)])
    if m.sum() < 30: return None
    h = float(np.median(img.chm[m]))
    return round(h, 1) if 0.7 <= h <= 1.8 else None


# ---------------------------------------------------------------- per tile
def owner_ok(p, ix, iz, town):
    q = p.representative_point()
    return math.floor(q.x / 1000) == ix and math.floor(q.y / 1000) == iz and town.contains(q)


def process(fr, ortho, dsm, dem, tile, ix, iz, bld, osm_pools, osm_courts, town, rep):
    from shapely.strtree import STRtree
    from shapely.ops import unary_union
    x0, z0, x1, z1 = ix * 1000 - 30, iz * 1000 - 30, (ix + 1) * 1000 + 30, (iz + 1) * 1000 + 30
    inwin = lambda p: p.bounds[2] > x0 and p.bounds[0] < x1 and p.bounds[3] > z0 and p.bounds[1] < z1
    bpolys = [b for b in bld if inwin(b)]
    img = TileImage(fr, ortho, dsm, dem, tile, ix, iz, [rings_of(b) for b in bpolys])
    BT = STRtree(bpolys) if bpolys else None
    in_building = lambda p: BT is not None and any(bpolys[i].contains(p.representative_point()) for i in BT.query(p.representative_point()))
    areas = []
    # OSM pools
    mine_osm_pools = [o for o in osm_pools if inwin(o['poly'])]
    for o in mine_osm_pools:
        p = o['poly']
        if not owner_ok(p, ix, iz, town): continue
        if in_building(p): rep['osm_pools_indoor'] += 1; continue
        shape, q = shape_pool(p)
        if shape == 'free': q = p.simplify(0.1)
        a = {'k': 'pool', 'src': 'osm', 'shape': shape, 'rings': rings_of(q)}
        if shape == 'round':
            ag = above_ground(img, p)
            if ag: a['ag'] = ag
        areas.append(a)
    # imagery pools
    det, st = detect_pools(img)
    det = [p for p, _ in det]
    rep['detect'].append(st)
    OT = STRtree([o['poly'] for o in mine_osm_pools]) if mine_osm_pools else None
    for p in det:
        if not owner_ok(p, ix, iz, town): continue
        rep['all_detections'].append(p)
        if OT is not None and any(mine_osm_pools[i]['poly'].buffer(1.0).intersects(p) for i in OT.query(p.buffer(1.0))): continue
        shape, q = shape_pool(p)
        a = {'k': 'pool', 'src': 'ortho-2023', 'shape': shape, 'rings': rings_of(q)}
        if shape == 'round':
            ag = above_ground(img, p)
            if ag: a['ag'] = ag
        areas.append(a)
    # courts
    mine = [c for c in osm_courts if inwin(c['poly'])]
    out_courts = []
    for c in mine:
        p = c['poly']
        if not owner_ok(p, ix, iz, town): continue
        if in_building(p): rep['osm_courts_indoor'] += 1; continue
        f = court_frames(p, c['sport'])
        if len(f) == 6:
            near = p.buffer(30)
            f = grow_frame(f, c['sport'], [o['poly'] for o in osm_courts if o is not c and o['poly'].intersects(near)],
                           [b for b in bpolys if b.intersects(near)])
        # colours: the playing areas (frames shrunk to the lines) and the surround (polygon minus them, else a ring outside)
        from shapely.geometry import Polygon
        inner = []
        for k in range(0, len(f), 6):
            cx, cz, a2, L, W, half = f[k:k + 6]
            Lp, Wp = {'tennis': (23.77, 10.97), 'basketball': (26.0, 14.0), 'pickleball': (13.41, 6.1)}[c['sport']]
            s = min(1.0, L / (Lp * 1.06), W / (Wp * 1.06))
            hl, hw = Lp * s / 2 * 0.8, Wp * s / 2 * 0.8
            u = (math.cos(a2), math.sin(a2)); v = (-u[1], u[0])
            inner.append(Polygon([(cx + u[0] * a + v[0] * b, cz + u[1] * a + v[1] * b) for a, b in ((-hl, -hw), (hl, -hw), (hl, hw), (-hl, hw))]))
        c_in = img.median_rgb(inner)
        rects = [frame_rect(*f[k:k + 5]) for k in range(0, len(f), 6)]
        ring = p.difference(unary_union(inner).buffer(1.0))
        if ring.area < 0.15 * p.area: ring = p.buffer(2.5).difference(p.buffer(0.5))
        c_out = img.median_rgb([g for g in getattr(ring, 'geoms', [ring])])
        # the drawn surface: the OSM outline and the (grown) frames
        surf = unary_union([p] + rects).buffer(0)
        if surf.geom_type != 'Polygon': surf = max(parts(surf), key=lambda q: q.area)
        a = {'k': 'court', 'sport': c['sport'], 'src': 'osm', 'rings': rings_of(surf.simplify(0.1)), 'f': f}
        white = lambda rgb: rgb and min(rgb) > 175   # a winter bubble over the court: keep the default colours
        if c_in and not white(c_in): a['c'] = c_in
        if c_out and not white(c_out) and not white(c_in): a['c2'] = c_out
        out_courts.append((a, surf))
    # one surround colour per group of adjacent courts (each court's own sample may catch lawn past the paint)
    sg = []
    for a, p in out_courts:
        hit = [g for g in sg if g['u'].distance(p) < 3.0]
        if hit:
            g0 = hit[0]
            for g in hit[1:]: g0['m'] += g['m']; g0['u'] = g0['u'].union(g['u']); sg.remove(g)
            g0['m'].append(a); g0['u'] = g0['u'].union(p)
        else: sg.append({'m': [a], 'u': p})
    for g in sg:
        cs = [a['c2'] for a in g['m'] if 'c2' in a]
        if len(g['m']) > 1 and cs:
            med = [int(np.median([c[i] for c in cs])) for i in range(3)]
            for a in g['m']: a['c2'] = med
    # one fence round each cluster of tennis courts (their surfaces within 3 m of each other)
    ten = [(a, p) for a, p in out_courts if a['sport'] == 'tennis']
    groups = []
    for a, p in ten:
        hit = [g for g in groups if g['u'].distance(p) < 3.0]
        if hit:
            g0 = hit[0]
            for g in hit[1:]: g0['m'] += g['m']; g0['u'] = g0['u'].union(g['u']); groups.remove(g)
            g0['m'].append(a); g0['u'] = g0['u'].union(p)
        else: groups.append({'m': [a], 'u': p})
    for g in groups:
        u = g['u'].buffer(0.3, join_style='mitre')
        mr = u.minimum_rotated_rectangle
        fen = mr if u.area / max(mr.area, 1e-6) > 0.85 else u.convex_hull
        g['m'][0]['fence'] = flat_ring(fen.simplify(0.2).exterior.coords)
    areas += [a for a, _ in out_courts]
    return areas


# ---------------------------------------------------------------- validation
def validate(osm_pools, all_det, town):
    from shapely.strtree import STRtree
    ref = [o['poly'] for o in osm_pools if town.contains(o['poly'].representative_point())]
    if not ref or not all_det: return {}
    dt = STRtree(all_det); rt = STRtree(ref)
    hit_ref = sum(1 for p in ref if any(all_det[j].intersects(p) for j in dt.query(p)))
    hit_det = sum(1 for d in all_det if any(ref[j].intersects(d) for j in rt.query(d)))
    # precision where OSM is complete enough to judge: detections within 150 m of an OSM pool
    near = [d for d in all_det if len(rt.query(d.buffer(150)))]
    hit_near = sum(1 for d in near if any(ref[j].intersects(d) for j in rt.query(d)))
    return {'osm_pools': len(ref), 'detected': len(all_det), 'recall_pct': round(hit_ref / len(ref) * 100, 1),
            'detected_matching_osm': hit_det, 'detected_within_150m_of_osm_pool': len(near), 'matching_of_those': hit_near}


# ---------------------------------------------------------------- the Center (data/weha.json)
def merge_center(dry=False):
    import glob
    d = json.load(open(CENTER))
    base = [a for a in d['areas'] if a.get('k') not in KINDS]
    new = []
    tx = lambda x: x * SX + OX
    for p in sorted(glob.glob(os.path.join(TILES_DIR, 'x*.json'))):
        for a in json.load(open(p)).get('areas', []):
            if a.get('k') not in KINDS: continue
            r = a['rings'][0]
            cx, cz = sum(r[0::2]) / (len(r) / 2), sum(r[1::2]) / (len(r) / 2)
            if abs(tx(cx)) > HALF_X or abs(cz + OZ) > HALF_Z: continue
            b = dict(a)
            b['rings'] = [[round(tx(v), 1) if i % 2 == 0 else round(v + OZ, 1) for i, v in enumerate(rr)] for rr in a['rings']]
            if 'fence' in a: b['fence'] = [round(tx(v), 1) if i % 2 == 0 else round(v + OZ, 1) for i, v in enumerate(a['fence'])]
            if 'f' in a:
                f = list(a['f'])
                for k in range(0, len(f), 6): f[k] = round(tx(f[k]), 2); f[k + 1] = round(f[k + 1] + OZ, 2)
                b['f'] = f
            new.append(b)
    print(f'Center: {sum(a["k"] == "pool" for a in new)} pools, {sum(a["k"] == "court" for a in new)} courts inside the bbox')
    if dry: return
    d['areas'] = base + new
    if 'Pools: OSM and CT ECO 2023 orthoimagery (CC0)' not in d['credits']: d['credits'].append('Pools: OSM and CT ECO 2023 orthoimagery (CC0)')
    with open(CENTER, 'w') as f: f.write(json.dumps(d, separators=(',', ':')) + '\n')
    print(f'wrote {CENTER}: {os.path.getsize(CENTER):,} bytes')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True); ap.add_argument('--osm', required=True); ap.add_argument('--tiles')
    ap.add_argument('--dry', action='store_true'); ap.add_argument('--report'); ap.add_argument('--no-center', action='store_true')
    a = ap.parse_args()
    warnings.filterwarnings('ignore', module='rasterio')   # (degenerate footprint rings are skipped when rasterising)
    t0 = time.time()
    fr = Frame()
    ortho, dsm, dem = Mosaic(a.cache, 'ortho', fr), Mosaic(a.cache, 'dsm', fr), Mosaic(a.cache, 'dem', fr)
    osm_pools, osm_courts = load_osm(fr, a.osm)
    print(f'OSM: {len(osm_pools)} outdoor pools, {len(osm_courts)} courts ({", ".join(f"{s} {sum(c["sport"] == s for c in osm_courts)}" for s in FRAME)})')
    data = json.load(open(BUILDINGS))
    bld = [q for b in data['buildings'] for q in parts(poly_of(b['rings']))]
    town = fr.boundary_local.buffer(10)
    tiles = town_tiles()
    if a.tiles: tiles = [t for t in tiles if tile_id(*t) in a.tiles.split(',')]
    rep = {'detect': [], 'all_detections': [], 'osm_pools_indoor': 0, 'osm_courts_indoor': 0}
    per, counts = {}, {}
    for k, (ix, iz) in enumerate(tiles):
        tid = tile_id(ix, iz)
        tile = json.load(open(os.path.join(TILES_DIR, tid + '.json')))
        new = process(fr, ortho, dsm, dem, tile, ix, iz, bld, osm_pools, osm_courts, town, rep)
        per[tid] = new
        counts[tid] = {'pools_osm': sum(x['k'] == 'pool' and x['src'] == 'osm' for x in new), 'pools_ortho': sum(x['k'] == 'pool' and x['src'] != 'osm' for x in new),
                       'courts': sum(x['k'] == 'court' for x in new)}
        print(f'  {tid}: {counts[tid]} ({k + 1}/{len(tiles)}, {time.time() - t0:.0f} s)', flush=True)
    tot = {kk: sum(c[kk] for c in counts.values()) for kk in ('pools_osm', 'pools_ortho', 'courts')}
    shapes = {}
    for v in per.values():
        for x in v:
            if x['k'] == 'pool': shapes[x['shape']] = shapes.get(x['shape'], 0) + 1
    val = validate(osm_pools, rep['all_detections'], town) if not a.tiles else validate(
        [o for o in osm_pools if any(math.floor(o['poly'].centroid.x / 1000) == ix and math.floor(o['poly'].centroid.y / 1000) == iz for ix, iz in tiles)], rep['all_detections'], town)
    print('totals', tot, 'shapes', shapes, 'indoor OSM pools', rep['osm_pools_indoor'], 'indoor OSM courts', rep['osm_courts_indoor'])
    print('validation vs OSM pools:', json.dumps(val))
    if a.report:
        json.dump({'counts': counts, 'totals': tot, 'validation': val,
                   'detections': [rings_of(p) for p in rep['all_detections']],
                   'pools': [x for v in per.values() for x in v if x['k'] == 'pool'],
                   'courts': [x for v in per.values() for x in v if x['k'] == 'court']}, open(a.report, 'w'))
    if a.dry: return print('--dry: not written')
    mpath = os.path.join(TILES_DIR, 'manifest.json')
    m = json.load(open(mpath))
    for row in m['tiles']:
        if row['tile_id'] not in per: continue
        p = os.path.join(TILES_DIR, row['file'])
        t = json.load(open(p))
        t['areas'] = [x for x in t['areas'] if x.get('k') not in KINDS] + per[row['tile_id']]
        if per[row['tile_id']] and CREDIT not in t['credits']: t['credits'].append(CREDIT)
        with open(p, 'w') as f: json.dump(t, f, separators=(',', ':'), ensure_ascii=False)
        row['bytes'] = os.path.getsize(p)
    m[MANIFEST_KEY] = {
        'tool': 'tools/town_pools_courts.py', 'built': time.strftime('%Y-%m-%d'), 'source_date': SOURCE_DATE,
        'sources': {'osm': 'OpenStreetMap leisure=swimming_pool, leisure=pitch + sport (ODbL)', 'ortho': LAYERS['ortho'][0],
                    'lidar surface': [LAYERS['dsm'][0], LAYERS['dem'][0]]},
        'licence': 'OSM features ODbL; imagery-derived pools and court colours CC0 1.0 (CT ECO 2023)',
        'counts': tot, 'pool_shapes': shapes, 'validation_osm_pools': val,
        'notes': 'Pools: OSM outlines, plus blue / teal compact patches in the leaf-off 2023 imagery (most pools are under '
                 'winter covers then; white covers are not detected). Courts: OSM only; colours from the imagery.'}
    with open(mpath, 'w') as f: json.dump(m, f, separators=(',', ':'), ensure_ascii=False)
    print(f'wrote {len(per)} tiles ({time.time() - t0:.0f} s)')
    if not a.no_center: merge_center()


if __name__ == '__main__':
    main()
