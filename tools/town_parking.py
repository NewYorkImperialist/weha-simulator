#!/usr/bin/env python3
"""Parking lots that look like the aerial photo: clean outlines, and the stall rows, islands and curbs the 2023 orthophoto
shows, for the streamed town (data/tiles/weha-town).

  PY=/path/to/venv/bin/python     # numpy, pyproj, rasterio, shapely 2, scipy, pillow (the stage-4a venv)
  python3 tools/fetch_parking.py                               # OSM lots and aisles (once; committed extract)
  $PY -I tools/town_rasters.py --cache DIR ortho dsm dem       # once (cached; shared with town_ortho.py)
  $PY -I tools/town_parking.py --cache DIR [--tiles x+002_z+003,...] [--debug DIR] [--dry]
  (town_ortho.py runs this itself at its end, when given the same cache)

Sources: OSM amenity=parking polygons and parking_aisle ways (data/weha-town-parking-osm.json, ODbL); the CT ECO 2023
orthophoto (CC0; 1 ft, leaf-off spring 2023) and the lidar canopy (DSM - DEM) through tools/town_rasters.py; the lots
tools/town_ortho.py traced from the photo's pixel classes.

1. Outlines. OSM lots win: the bake already paints them (k 'paving' areas without src); multipolygon lots the bake skips
   are added (src 'osm-parking'). The photo fills the lots OSM lacks: town_ortho.py's raw 'parking' tracing, minus
   anything not asphalt-coloured (bare earth and gravel are warmer: R - B, averaged over 2.7 m, above ASPHALT_RB), minus
   the OSM lots (grown 1.5 m), streets, sidewalks and buildings; then closed (2 m: cars, paint), opened (2.5 m: spurs,
   curbs, slivers), holes under 50 m2 filled, pieces under 150 m2 dropped, simplified 0.8 m. The raw tracing is kept in
   data/weha-town-landcover-2023.json (tiles[id].parking_raw), so a re-run starts from it, not from its own output.
2. Stall rows, per lot (OSM lot or cleaned photo lot, minus buildings), from the photo: white stall lines and parked cars
   repeat every ~2.7 m along a row. A 2D FFT of the lot finds that period and its direction (one or two directions per
   lot); demodulating the photo at it gives, per pixel, how strongly the 2.7 m rhythm is there (stall rows: strong;
   aisles, loading areas, yards: weak) and its phase (where the lines fall). Across the rows, the strong bands are the
   stall rows (one ~5.5 m deep or two back to back); along each band, the strong stretches are where stalls are painted.
   A lot with no clear rhythm but OSM parking aisles gets rows 3.5 m either side of each aisle; a lot with neither stays
   plain asphalt (yards, school play areas, loading docks).
2b. West Hartford Center (CENTER box): small lots behind the shops, half shaded and half full in the photo, where one
   rhythm per lot often fails. Candidate rows run along both sides of every OSM parking aisle (3.4 m off its line),
   the photo's rows, and along each straight lot edge (backs to the edge); each is kept where the photo shows the
   2.45-3.05 m rhythm along it (row_evidence, which also places the lines), stalls on the lot, off the aisles, off lit
   lawn and off stalls already placed (aisle rows first). A lit green slot past a row's end becomes an island.
3. Islands: a stall-sized slot just past a row's end that the photo shows green (NDVI > 0.15) becomes a grass island;
   so does the stall slot under each real tree standing in the lot (a 2023 lidar top >= 5 m tall with a >= 2 m crown and
   canopy round it, at least 1.5 m inside the lot; a round island where no row runs). trees.js drops real trees deep in
   paving, but not on an island, so those trees come back. Light poles and box trucks have no crown and get none.
4. Curbs: the lot outline (not along streets, driveways or buildings) and every island get a curb. Islands, and lot
   edges with lawn outside (raised_split: nothing paved in the tile data and lit NDVI over 0.08 just outside), get a
   raised one (parking.raised, drawn as 15 cm concrete curbs); the rest stay a flush concrete line (parking.curbs).
Lots hand-painted by a landmark (KEEP_OUT) get none of 2-4.

Per tile (data/tiles/weha-town/*.json):
  areas: k 'paving' lc 'parking' src 'ortho-2023' (cleaned; clean: 1), src 'osm-parking' (OSM multipolygon lots);
         k 'island' src 'lot' rings (grass islands cut out of the paving by roads.js)
  parking: {rows: [ax, az, bx, bz, d, n, ...] (a stall row: front line a -> b on the aisle side, n stalls, d m deep to
            the left of a -> b, negative = right), curbs: [[x, z, ...], ...] (flush polylines),
            raised: [[x, z, ...], ...] (raised curbs, the paving on their left; islands closed)}
  Rows and curbs belong to the tile of their midpoint and are drawn whole by it (streets.js, as road paint).
"""
import argparse, json, math, os, sys, time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from town_rasters import Frame, Mosaic, LAYERS, FT, TILES_DIR, tile_id, tile_window, town_tiles, update_tiles  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OSM_PARKING = os.path.join(ROOT, 'data', 'weha-town-parking-osm.json')
LANDCOVER = os.path.join(ROOT, 'data', 'weha-town-landcover-2023.json')
PX = 0.3048006096012192
RHYTHM = 0.22           # stall rhythm: demodulated amplitude / local RMS
ASPHALT_RB = 9.0        # max mean R - B of asphalt / concrete over 2.7 m (old faded asphalt +4..+9; bare earth up to +20)
STALL_W, STALL_D, AISLE = 2.7, 5.5, 7.0
SKIP_KINDS = ('multi-storey', 'underground', 'rooftop', 'street_side', 'lane', 'carports', 'garage_boxes')
CREDIT = 'CT ECO / UConn (2023 orthoimagery and lidar surface, CC0 1.0)'


# ---------------------------------------------------------------------------------------------------- stall analysis
def fft_dirs(z, mask, px=PX, pmin=2.3, pmax=3.3):
    """the strongest 1-2 stall rhythms of a lot: [(theta, freq cycles/m, strength)], theta = direction along the row
    (pixel axes: +col east, +row south), from the power spectrum of the masked, zero-mean brightness"""
    h, w = z.shape
    N = 1 << int(math.ceil(math.log2(max(h, w, 64))))
    F = np.fft.rfft2(z, s=(N, N))
    P = (F.real ** 2 + F.imag ** 2)
    fy = np.fft.fftfreq(N, d=px)[:, None]; fx = np.fft.rfftfreq(N, d=px)[None, :]
    fr = np.hypot(fx, fy)
    ring = (fr >= 1 / pmax) & (fr <= 1 / pmin)
    if ring.sum() < 8: return []
    ang = np.arctan2(fy, fx) % math.pi + 0 * fx
    base = np.median(P[ring]) + 1e-9
    # angular profile: the max over the annulus per 2-degree bin (both signs of k are the same rhythm)
    nb = 90; bi = np.minimum((ang / math.pi * nb).astype(int), nb - 1)
    prof = np.zeros(nb); arg = np.zeros(nb, int)
    idx = np.flatnonzero(ring.ravel()); pv = P.ravel()[idx]; bv = bi.ravel()[idx]
    order = np.argsort(pv)
    prof[bv[order]] = pv[order]; arg[bv[order]] = idx[order]   # (last write wins: the max)
    sm = np.maximum(prof, np.maximum(np.roll(prof, 1), np.roll(prof, -1)))
    out = []
    for _ in range(2):
        b = int(np.argmax(sm)); s = sm[b] / base
        if s < 12 or (out and s < out[0][2] * 0.25): break
        k = arg[b] if prof[b] == sm[b] else arg[(b + 1) % nb] if prof[(b + 1) % nb] == sm[b] else arg[(b - 1) % nb]
        r, c = divmod(int(k), fx.shape[1])
        kx, ky = fx[0, c], fy[r, 0]
        out.append((math.atan2(ky, kx), math.hypot(kx, ky), s))
        for d in range(-10, 11): sm[(b + d) % nb] = 0   # (+-20 degrees)
    return out


def runs(flag, gap=0, minlen=1):
    """[(i0, i1)] runs of True (i1 exclusive), gaps of <= gap merged, runs shorter than minlen dropped"""
    out = []; i = 0; n = len(flag)
    while i < n:
        if not flag[i]: i += 1; continue
        j = i
        while j < n and flag[j]: j += 1
        if out and i - out[-1][1] <= gap: out[-1] = (out[-1][0], j)
        else: out.append((i, j))
        i = j
    return [(a, b) for a, b in out if b - a >= minlen]


def layout(g, inner, green=None, px=PX, dbg=None, dirs=None):
    """stall rows of one lot from the photo. g: brightness (h, w), pixel axes +col east, +row south, px m; inner: the lot
    (eroded ~0.6 m); green: vegetation / canopy (h, w) bool or None. dirs: [(theta, f, s)] to use instead of the FFT's.
    Returns (rows, islands) in pixel coordinates: row {'a', 'b': front-line ends (col, row), 'n': stalls, 'd': depth
    (pixels, signed: + = to the left of a -> b in x-east / z-south axes), 'th'}; island: 4 corners (col, row)."""
    from scipy import ndimage as ndi
    if inner.sum() * px * px < 120: return [], []
    wm = inner.astype(np.float32)
    m = g[inner].mean()
    z = np.where(inner, g - m, 0).astype(np.float32)
    s6 = 6 / px
    z = np.where(inner, z - ndi.gaussian_filter(z, s6) / np.maximum(ndi.gaussian_filter(wm, s6), 1e-3), 0)   # off the shading
    if dirs is None: dirs = fft_dirs(z, inner)
    if not dirs: return [], []
    h, w = g.shape
    rows, islands, per, taken = [], [], [], []
    for th, f, s in dirs:
        ct, st = math.cos(th), math.sin(th)
        # a grid aligned with the rows: u along (ct, st), v across (-st, ct), in pixels; sample the lot onto it
        cs = np.array([[0, 0], [w, 0], [0, h], [w, h]], float)
        us = cs @ [ct, st]; vs = cs @ [-st, ct]
        u0, v0 = us.min(), vs.min(); nu, nv = int(us.max() - u0) + 1, int(vs.max() - v0) + 1
        U, V = np.meshgrid(u0 + np.arange(nu), v0 + np.arange(nv))
        C = ct * U - st * V; Rr = st * U + ct * V                          # back to (col, row)
        Zr = ndi.map_coordinates(z, [Rr, C], order=1, cval=0)
        Mr = ndi.map_coordinates(wm, [Rr, C], order=0, cval=0) > 0.5
        Gr = ndi.map_coordinates(green[0].astype(np.float32), [Rr, C], order=0, cval=0) > 0.5 if green is not None else np.zeros_like(Mr)
        Cr = ndi.map_coordinates(green[1].astype(np.float32), [Rr, C], order=0, cval=0) > 0.5 if green is not None else np.zeros_like(Mr)
        ph = (2 * math.pi * f * px) * (U - u0)
        sig = (0.8 / px, 2.5 / px)                                          # (across, along) the row
        wt = ndi.gaussian_filter(Mr.astype(np.float32), sig) + 1e-3
        A = (ndi.gaussian_filter(Zr * np.cos(ph), sig) - 1j * ndi.gaussian_filter(Zr * np.sin(ph), sig)) / wt
        rms = np.sqrt(ndi.gaussian_filter(Zr * Zr, sig) / wt) + 2.0
        E = np.where(Mr, np.abs(A) / rms, 0)
        per.append((th, f, ct, st, u0, v0, nu, nv, Mr, Gr, Cr, A, E))
    # where two directions overlap, each pixel belongs to the stronger (compared in image space)
    if len(per) > 1:
        Ei = []
        for th, f, ct, st, u0, v0, nu, nv, Mr, Gr, Cr, A, E in per:
            yy, xx = np.mgrid[0:h, 0:w]
            Ei.append(ndi.map_coordinates(E, [yy * ct - xx * st - v0, xx * ct + yy * st - u0], order=0, cval=0))   # (row index = v, col = u)
        win = np.argmax(np.stack(Ei), 0)
    for k, (th, f, ct, st, u0, v0, nu, nv, Mr, Gr, Cr, A, E) in enumerate(per):
        strong = E > RHYTHM
        if len(per) > 1:
            U, V = np.meshgrid(u0 + np.arange(nu), v0 + np.arange(nv))
            wk = ndi.map_coordinates((win == k).astype(np.float32), [st * U + ct * V, ct * U - st * V], order=0, cval=0) > 0.5
            strong &= wk
        # rows: bands along u. Close along u (4 m: a gap of a stall or two), open along u (6 m) and across (2 m)
        S = ndi.binary_closing(strong, structure=np.ones((1, int(6 / px))))
        S = ndi.binary_opening(S, structure=np.ones((int(2 / px), int(6 / px))))
        if dbg is not None: dbg.setdefault('maps', []).append((th, f, E, S))
        lab, nl = ndi.label(S)
        P = 1 / f / px                                                      # stall pitch, pixels
        for i, sl in enumerate(ndi.find_objects(lab)):
            comp = lab[sl] == i + 1
            cols = comp.sum(0)
            if comp.sum() * px * px < 25: continue
            # the band's top and bottom: medians over the columns where it is at least 60% of its typical height
            good = cols >= 0.6 * np.median(cols[cols > 0])
            js = np.flatnonzero(good)
            tops = np.array([np.argmax(comp[:, j]) for j in js]); bots = np.array([comp.shape[0] - np.argmax(comp[::-1, j]) for j in js])
            top, bot = np.median(tops) + sl[0].start, np.median(bots) + sl[0].start
            H = (bot - top) * px
            if H < 3.2: continue
            nmod = 1 if H < 14.5 else max(1, round(H / 11.0))
            for q in range(nmod):
                t_, b_ = top + (bot - top) * q / nmod, top + (bot - top) * (q + 1) / nmod
                hh = (b_ - t_) * px
                if hh >= 8.0:
                    c = (t_ + b_) / 2; d = min(STALL_D, hh / 2) / px
                    cand = [(c - d, c, 'top'), (c, c + d, 'bot')]                # front on the top side / the bottom side
                else:
                    d = min(max(hh, 4.8), 6.0) / px
                    above = Mr[max(0, int(t_ - 2.5 / px)):max(0, int(t_ - 1.5 / px)), sl[1]].mean() if t_ > 2.5 / px else 0
                    below = Mr[int(b_ + 1.5 / px):int(b_ + 2.5 / px), sl[1]].mean() if b_ + 2.5 / px < nv else 0
                    cand = [(b_ - d, b_, 'top')] if above >= below else [(t_, t_ + d, 'bot')]
                for r0, r1, face in cand:
                    r0i, r1i = max(0, int(r0)), min(nv, int(math.ceil(r1)))
                    if r1i - r0i < 3: continue
                    band = Mr[r0i:r1i]; bs = strong[r0i:r1i]
                    full = band.mean(0) >= 0.8
                    fr_ = np.convolve(bs.mean(0), np.ones(int(2.7 / px)) / int(2.7 / px), 'same')
                    seed = runs(full & (fr_ > 0.25), gap=int(6 / px), minlen=int(5 / px))
                    # hysteresis: a row runs on, through weaker stretches (empty stalls, a dark car), while the lot does
                    weak = full & (fr_ > 0.06)
                    seg = []
                    for a0, a1 in seed:
                        while a0 > 0 and weak[a0 - 1]: a0 -= 1
                        while a1 < nu and weak[a1]: a1 += 1
                        if seg and a0 <= seg[-1][1]: seg[-1] = (seg[-1][0], max(a1, seg[-1][1]))
                        else: seg.append((a0, a1))
                    # where the lines fall: the phase of the rhythm over the band (bright lines at phase 0)
                    for a0, a1 in seg:
                        if a1 - a0 < 5 / px: continue
                        phi = np.angle(A[r0i:r1i, a0:a1][band[:, a0:a1]].mean())
                        off = -phi / (2 * math.pi) * P
                        ja = math.ceil((a0 - off) / P - 0.2); jb = math.floor((a1 - off) / P + 0.2)
                        if jb - ja < 2: continue
                        sa, sb = off + ja * P, off + jb * P
                        while sa < 0: sa += P
                        while sb >= nu: sb -= P
                        n = round((sb - sa) / P)
                        if n < 2: continue
                        # the same stalls found twice (two components of one band): keep the first
                        if any(kk == k and min(r1, q1) - max(r0, q0) > 0.5 * (r1 - r0) and min(sb, b1) - max(sa, a1_) > 0.3 * (sb - sa)
                               for kk, q0, q1, a1_, b1 in taken): continue
                        taken.append((k, r0, r1, sa, sb))
                        fr = r0 if face == 'top' else r1; dep = (r1 - r0) if face == 'top' else -(r1 - r0)
                        # (u, v) -> (col, row): col = ct u - st v, row = st u + ct v (u, v absolute)
                        P2 = lambda uu, vv: (ct * (uu + u0) - st * (vv + v0), st * (uu + u0) + ct * (vv + v0))
                        rows.append({'a': P2(sa, fr), 'b': P2(sb, fr), 'n': n, 'd': dep, 'th': th, 'uv': (sa, sb, r0, r1, face), 'k': k})
                        # islands: a green stall slot at either end of the row or in it
                        for j in range(-1, n + 1):
                            ua, ub = sa + j * P, sa + (j + 1) * P
                            if ua < 0 or ub >= nu: continue
                            slot = (slice(r0i, r1i), slice(int(ua), int(ub)))
                            if Mr[slot].mean() < 0.5 and not (0 <= j < n): continue
                            if Gr[slot].mean() > 0.45 and not (0 <= j < n):   # (mid-row green is paint or a green car: the lidar trees make those islands)
                                islands.append([P2(ua + 0.15 / px, r0 + 0.15 / px), P2(ub - 0.15 / px, r0 + 0.15 / px), P2(ub - 0.15 / px, r1 - 0.15 / px), P2(ua + 0.15 / px, r1 - 0.15 / px)])
    return rows, islands


# ---------------------------------------------------------------------------------------------------- debug driver
def debug_crop(frame, ortho, x, z, half, osm, out):
    """the analysis on every OSM lot near (x, z), drawn over the photo"""
    from rasterio.features import rasterize
    from rasterio.transform import from_origin
    from scipy import ndimage as ndi
    from PIL import Image, ImageDraw
    from shapely.geometry import Polygon, box
    X, Y = frame.local_to_sp(np.array([x - half, x + half]), np.array([z + half, z - half]))
    X0 = math.floor(X.min()); Y1 = math.ceil(Y.max()); w = int(X.max() - X0); h = int(Y1 - Y.min())
    O = ortho.read(X0, Y1, w, h).astype(np.float32); R, G, B, Nir = O
    g = (R + G + B) / 3
    T = from_origin(X0, Y1, 1.0, 1.0)
    im = Image.fromarray(np.clip(O[:3].transpose(1, 2, 0), 0, 255).astype(np.uint8)); dr = ImageDraw.Draw(im)
    view = box(x - half, z - half, x + half, z + half)
    def sp_ring(flat):
        r = np.asarray(flat).reshape(-1, 2); Xs, Ys = frame.local_to_sp(r[:, 0], r[:, 1]); return np.c_[Xs, Ys].tolist()
    for L in osm['lots']:
        if L['t'].get('parking') in SKIP_KINDS: continue
        r0 = np.asarray(L['rings'][0]).reshape(-1, 2)
        if not Polygon(r0).intersects(view): continue
        lot = rasterize([({'type': 'Polygon', 'coordinates': [sp_ring(r) for r in L['rings']]}, 1)], out_shape=(h, w), transform=T, fill=0, dtype='uint8').astype(bool)
        inner = ndi.binary_erosion(lot, iterations=2)
        dbg = {}
        green = ((Nir - R) / np.maximum(Nir + R, 1)) > 0.15
        rows, isl = layout(g, inner, (green, np.zeros_like(green)), dbg=dbg)
        for qi, (th_, f_, E_, S_) in enumerate(dbg.get('maps', [])):
            Image.fromarray(np.clip(np.c_[E_ / 0.5, S_ * 1.0] * 255, 0, 255).astype(np.uint8)).save(out.replace('.png', f'_{L["id"]}_{qi}.png'))
        print(L['id'], 'dirs', [(round(math.degrees(t)), round(1 / f, 2)) for t, f, E, S in dbg.get('maps', [])], 'rows', len(rows), 'islands', len(isl))
        cs = [tuple(v) for v in (np.asarray(sp_ring(L['rings'][0])) - [X0, Y1]) * [1, -1]]
        dr.line(cs, fill=(255, 0, 255), width=2)
        for q in isl: dr.polygon([tuple(v) for v in q], outline=(0, 255, 0))
        for rw in rows:
            ax, ay = rw['a']; bx, by = rw['b']; th = rw['th']; d = rw['d']
            nx_, ny_ = -math.sin(th), math.cos(th)
            for j in range(rw['n'] + 1):
                t = j / rw['n']; px_, py_ = ax + (bx - ax) * t, ay + (by - ay) * t
                dr.line([(px_, py_), (px_ + nx_ * d, py_ + ny_ * d)], fill=(0, 255, 255), width=1)
            dr.line([(ax, ay), (bx, by)], fill=(255, 255, 0), width=1)
    im.save(out)
    if half <= 60: im.resize((im.width * 3, im.height * 3), Image.NEAREST).save(out)


# ---------------------------------------------------------------------------------------------------- the town run
KEEP_OUT = [  # lots a landmark paints by hand: [x0, z0, x1, z1] town metres (no rows, islands or curbs here)
    [1466, 78, 1584, 170],     # Blue Back: the Whole Foods lot (center-d-whole-foods.js)
    [2628, -322, 2684, -268],  # Farmington Ave: Black Bamboo's lot (town-bamboo.js)
]
SURFACE_SKIP = ('grass', 'gravel', 'dirt', 'unpaved', 'ground', 'fine_gravel', 'grass_paver', 'sand', 'compacted', 'pebblestone')


def kept_out(x, z): return any(b[0] <= x <= b[2] and b[1] <= z <= b[3] for b in KEEP_OUT)


# West Hartford Center (town metres [x0, z0, x1, z1]: Farmington Ave / LaSalle / South Main / Isham / Memorial / Raymond,
# the hand-built Center landmarks' ground): tight lots behind the shops, half in shadow and half full in the April photo,
# where the whole-lot rhythm often fails; they are laid from their aisles and edges instead (center_rows)
CENTER = [700, -460, 1900, 620]


def in_center(x, z): return CENTER[0] <= x <= CENTER[2] and CENTER[1] <= z <= CENTER[3]


def ndvi_window(frame, ortho, ix, iz, margin=160.0):
    """NDVI of the photo over a tile and a margin wide enough for the lots it owns: f(points (n, 2) local) -> (n,)
    (0 off the window, NaN in shadow)"""
    X0, Y1, w, h = tile_window(frame, ix, iz, 1.0, margin)
    O = ortho.read(X0, Y1, w, h)
    R, N = O[0].astype(np.float32), O[3].astype(np.float32)
    nd = (N - R) / np.maximum(N + R, 1)
    nd[O[:3].mean(0) < 60] = np.nan   # (shadow reads green in NDVI: 0.2-0.3 over shaded asphalt; unknown there)
    del O, R, N
    def at(q):
        Xs, Ys = frame.local_to_sp(q[:, 0], q[:, 1]); c = np.floor(Xs - X0).astype(int); r = np.floor(Y1 - Ys).astype(int)
        ok = (c >= 0) & (c < w) & (r >= 0) & (r < h)
        out = np.zeros(len(q), np.float32); out[ok] = nd[r[ok], c[ok]]; return out
    return at


def poly_of(rings):
    from shapely.geometry import Polygon
    r = [np.asarray(f).reshape(-1, 2) for f in rings]
    if len(r[0]) < 3: return None
    p = Polygon(r[0], [h for h in r[1:] if len(h) >= 3]).buffer(0)
    return p if not p.is_empty else None


def parts(g):
    if g is None or g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [q for h in getattr(g, 'geoms', []) for q in parts(h)]


def owner(p):
    c = p.representative_point(); return tile_id(math.floor(c.x / 1000), math.floor(c.y / 1000))


def street_polys(t):
    """public street ribbons, wide private roads and sidewalks of a tile's (+ neighbours') data, as local polygons"""
    from shapely.geometry import LineString
    from town_ortho import ROAD_W
    out = []
    for r in t['streets']['roads']:
        if r.get('k') in ROAD_W and len(r['p']) >= 4: out.append(LineString(np.asarray(r['p']).reshape(-1, 2)).buffer(ROAD_W[r['k']] / 2 + 1.0, cap_style=2))
    for q in t['paths']:
        if q.get('k') == 'road' and (q.get('w') or 0) >= 6 and len(q['p']) >= 4: out.append(LineString(np.asarray(q['p']).reshape(-1, 2)).buffer(q['w'] / 2 + 1.0, cap_style=2))
    for s in t['streets'].get('sidewalks', []):
        if len(s) >= 4: out.append(LineString(np.asarray(s).reshape(-1, 2)).buffer(1.2, cap_style=2))
    return out


def sp_geom(frame, p):
    from shapely.ops import transform
    return transform(lambda x, z, _=None: frame.local_to_sp(np.asarray(x), np.asarray(z)), p)


def raster(frame, polys, T, h, w):
    from rasterio.features import rasterize
    sh = [(sp_geom(frame, p).__geo_interface__, 1) for p in polys if p is not None and not p.is_empty]
    if not sh: return np.zeros((h, w), bool)
    return rasterize(sh, out_shape=(h, w), transform=T, fill=0, dtype='uint8').astype(bool)


def clean_tile(frame, ortho, ix, iz, raw, osm_lots, streets, blds, margin=25.0):
    """the photo-only lots of one tile, cleaned (see the module doc, step 1): local polygons cut to the tile and town"""
    from scipy import ndimage as ndi
    from rasterio.transform import from_origin
    from shapely.geometry import box
    from town_ortho import vectorise, clip_own
    X0, Y1, w, h = tile_window(frame, ix, iz, 1.0, margin)
    T = from_origin(X0, Y1, 1.0, 1.0)
    R, G, B, N = ortho.read(X0, Y1, w, h).astype(np.float32)
    win = box(ix * 1000 - margin - 5, iz * 1000 - margin - 5, (ix + 1) * 1000 + margin + 5, (iz + 1) * 1000 + margin + 5)
    near = lambda L: [p for p in L if p.intersects(win)]
    m = raster(frame, near(raw), T, h, w)
    warm = ndi.uniform_filter(R - B, 9) > ASPHALT_RB                     # bare earth, gravel, dead leaves
    block = raster(frame, [p.buffer(1.5) for p in near(osm_lots)] + near(streets) + near(blds), T, h, w) | (N == 0)
    m &= ~warm & ~block
    m = ndi.binary_closing(m, structure=np.ones((13, 13))) & ~block     # cars, paint, small gaps (2 m)
    m = ndi.binary_opening(m, structure=np.ones((17, 17)))              # spurs, curbs, slivers (< 5 m wide)
    holes, nh = ndi.label(~m)
    if nh:
        ha = np.bincount(holes.ravel()) * PX * PX
        edge = np.unique(np.r_[holes[0], holes[-1], holes[:, 0], holes[:, -1]])
        small = ha < 50; small[edge] = False; small[0] = False
        m |= small[holes]
    m &= ~block
    polys = vectorise(m, X0, Y1, 1.0, frame, 150, simplify_m=0.8)
    region = frame.boundary_local.intersection(box(ix * 1000, iz * 1000, (ix + 1) * 1000, (iz + 1) * 1000))
    return clip_own(polys, region, 30)


def row_evidence(g, to_px, a, b, d, okf=None):
    """the stall rhythm along one candidate row (front line a -> b, d m deep, signed as in the rows), from the photo:
    [(u0, u1, n)] runs of stalls along a -> b (metres from a), lines where the photo puts them. g: brightness; to_px(x, z)
    -> (col, row) arrays. A run starts where the 2.45-3.05 m rhythm is clear (demodulated amplitude / local RMS over
    RHYTHM) for at least 5 m and runs on through weaker stretches (empty stalls, a dark car) while it is still there."""
    from scipy import ndimage as ndi
    L = float(np.linalg.norm(b - a))
    if L < 5: return []
    t = (b - a) / L; nrm = np.array([-t[1], t[0]]); step = 0.15
    u = np.arange(0, L, step); vs = np.linspace(0.08, 0.92, 7) * d
    P_ = a[None, None, :] + u[None, :, None] * t + vs[:, None, None] * nrm                # (v, u, 2)
    c, r = to_px(P_[..., 0].ravel(), P_[..., 1].ravel())
    prof = ndi.map_coordinates(g, [r, c], order=1, cval=np.nan).reshape(len(vs), len(u))
    prof = np.nanmean(prof, 0)
    if okf is not None: prof = np.where(okf(u), prof, np.nan)
    good = np.isfinite(prof)
    if good.sum() * step < 5: return []
    z = np.where(good, prof - np.nanmean(prof), 0)
    s3 = 3 / step; wt = ndi.gaussian_filter(good.astype(float), s3) + 1e-3
    z = np.where(good, z - ndi.gaussian_filter(z, s3) / wt, 0)
    sig = 2.5 / step; w2 = ndi.gaussian_filter(good.astype(float), sig) + 1e-3
    rms = np.sqrt(ndi.gaussian_filter(z * z, sig) / w2) + 2.0
    best = None
    for P in np.linspace(2.45, 3.05, 13):
        ph = 2 * math.pi * u / P
        A = (ndi.gaussian_filter(z * np.cos(ph), sig) - 1j * ndi.gaussian_filter(z * np.sin(ph), sig)) / w2
        E = np.where(good, np.abs(A) / rms, 0)
        sc = np.sort(E)[-max(1, int(len(E) * 0.4)):].mean()
        if best is None or sc > best[0]: best = (sc, P, A, E)
    _, P, A, E = best
    seed = runs(E > RHYTHM + 0.03, gap=int(3 / step), minlen=int(5 / step))
    weak = E > 0.08
    out = []
    for a0, a1 in seed:
        while a0 > 0 and weak[a0 - 1]: a0 -= 1
        while a1 < len(u) and weak[a1]: a1 += 1
        if out and a0 <= out[-1][1]: out[-1] = (out[-1][0], max(a1, out[-1][1])); continue
        out.append((a0, a1))
    res = []
    for a0, a1 in out:
        phi = np.angle(A[a0:a1].mean()); off = -phi / (2 * math.pi) * P
        ja = math.ceil((u[a0] - off) / P - 0.25); jb = math.floor((u[a1 - 1] - off) / P + 0.25)
        u0, u1 = max(0.0, off + ja * P), min(L, off + jb * P)
        n = round((u1 - u0) / P)
        if n >= 2: res.append((u0, u0 + n * P, n))
    return res


def center_rows(frame, g, to_px, lot, area_, aisles, fft_rows, veg):
    """stall rows for a West Hartford Center lot (step 2b): candidates along each side of every OSM parking aisle in the
    lot (3.4 m off its line) and along the lot's own straight edges (backs to the edge), plus the photo-rhythm rows,
    each kept where the photo shows the stall rhythm along it (row_evidence), stalls on the lot, off the aisles and off
    stalls already placed (aisle rows first: OSM aisles fix the real direction; then the photo's rows; then edges)"""
    from shapely.geometry import Polygon, Point
    from shapely.ops import unary_union
    ok_area = area_.buffer(0.4)
    lanes = unary_union([ln.buffer(2.6, cap_style=2) for ln in aisles]) if aisles else None
    cands = []
    for ln in aisles:
        q = ln.intersection(lot.buffer(2.0))
        for g_ in (getattr(q, 'geoms', None) or [q]):
            if g_.is_empty or g_.geom_type != 'LineString': continue
            cs = np.asarray(g_.simplify(0.5).coords)
            for i in range(len(cs) - 1):
                a, b = cs[i], cs[i + 1]; L = np.linalg.norm(b - a)
                if L < 6: continue
                t = (b - a) / L; lf = np.array([-t[1], t[0]])
                for sd in (1, -1): cands.append(('aisle', a + lf * sd * 3.4 - t * 1.5, b + lf * sd * 3.4 + t * 1.5, sd * STALL_D))
    for a, b, n, d in fft_rows: cands.append(('photo', a, b, d, n))
    for ring in [p.exterior for p in parts(area_)] + [r for p in parts(area_) for r in p.interiors]:
        cs = np.asarray(ring.simplify(0.6).coords)
        for i in range(len(cs) - 1):
            a, b = cs[i], cs[i + 1]; L = np.linalg.norm(b - a)
            if L < 8: continue
            t = (b - a) / L; lf = np.array([-t[1], t[0]]); m = (a + b) / 2
            inw = lf if area_.contains(Point(*(m + lf * 0.5))) else -lf
            a2, b2 = a + t * 0.4 + inw * STALL_D, b - t * 0.4 + inw * STALL_D
            cands.append(('edge', a2, b2, -STALL_D if (inw @ lf) > 0 else STALL_D))
    taken, out = [], []
    for c in cands:
        kind, a, b, d = c[:4]
        t = (b - a) / max(np.linalg.norm(b - a), 1e-6); nrm = np.array([-t[1], t[0]])
        if kind == 'photo': spans = [(0.0, float(np.linalg.norm(b - a)), c[4])]
        else:
            def okf(u, a=a, t=t, nrm=nrm, d=d):   # only where the slot lies on the lot
                from shapely import contains_xy
                p = a[None, :] + u[:, None] * t + nrm * d * 0.5
                return contains_xy(area_, p[:, 0], p[:, 1])
            spans = row_evidence(g, to_px, a, b, d, okf)
        for u0, u1, n in spans:
            W_ = (u1 - u0) / n; flags = []
            for j in range(n):
                p0 = a + t * (u0 + j * W_); p1 = p0 + t * W_
                q = Polygon([p0, p1, p1 + nrm * d, p0 + nrm * d])
                inner = Polygon([p0 + t * 0.25 + nrm * d * 0.05, p1 - t * 0.25 + nrm * d * 0.05, p1 - t * 0.25 + nrm * d * 0.95, p0 + t * 0.25 + nrm * d * 0.95])
                okk = q.area > 0 and q.intersection(ok_area).area / q.area >= 0.8
                okk = okk and not any(inner.intersection(s).area > 0.15 * inner.area for s in taken if s.distance(inner) < 0.01)
                if okk and kind != 'aisle' and lanes is not None: okk = inner.intersection(lanes).area < 0.2 * inner.area
                if okk:   # not a planted strip (a green slot is an island's place, not a stall's)
                    cc, rr = to_px(np.array([q.centroid.x]), np.array([q.centroid.y]))
                    ci, ri = int(cc[0]), int(rr[0])
                    if 0 <= ri < veg.shape[0] and 0 <= ci < veg.shape[1]: okk = veg[max(0, ri - 2):ri + 3, max(0, ci - 2):ci + 3].mean() < 0.5
                flags.append(okk)
            for j0, j1 in runs(flags, gap=0, minlen=2):
                pa, pb = a + t * (u0 + j0 * W_), a + t * (u0 + j1 * W_)
                out.append((pa, pb, d, j1 - j0))
                for j in range(j0, j1):
                    p0 = a + t * (u0 + j * W_); p1 = p0 + t * W_
                    taken.append(Polygon([p0, p1, p1 + nrm * d, p0 + nrm * d]))
    return out


def lot_layout(frame, ortho, dsm, dem, lot, blds, trees, osm_aisles, center=False):
    """rows, islands (local metres) of one lot polygon"""
    from scipy import ndimage as ndi
    from rasterio.transform import from_origin
    from shapely.geometry import Polygon, Point
    x0, z0, x1, z1 = lot.bounds
    X, Y = frame.local_to_sp(np.array([x0 - 4, x1 + 4]), np.array([z1 + 4, z0 - 4]))
    X0 = math.floor(X.min()); Y1 = math.ceil(Y.max()); w = int(math.ceil(X.max() - X0)); h = int(math.ceil(Y1 - Y.min()))
    if w * h > 9e6: return [], []
    T = from_origin(X0, Y1, 1.0, 1.0)
    R, G, B, N = ortho.read(X0, Y1, w, h).astype(np.float32)
    area_ = lot.difference(blds) if blds is not None else lot
    mask = raster(frame, parts(area_), T, h, w) & (N > 0)
    inner = ndi.binary_erosion(mask, iterations=2)
    g = (R + G + B) / 3
    ndvi = (N - R) / np.maximum(N + R, 1)
    # canopy from the lidar (DSM - DEM, 1 m), sampled at the photo's pixels
    lX0 = math.floor(X0 / (1 / FT)) * (1 / FT); lY1 = math.ceil(Y1 / (1 / FT)) * (1 / FT)
    lres = 1 / FT; lw = int(math.ceil((w + (X0 - lX0)) / lres)) + 1; lh = int(math.ceil((h + (lY1 - Y1)) / lres)) + 1
    chm = (dsm.read(lX0, lY1, lw, lh)[0] - dem.read(lX0, lY1, lw, lh)[0]) * FT
    chm[~np.isfinite(chm)] = 0
    ci = np.clip(((X0 + np.arange(w) + 0.5) - lX0) // lres, 0, lw - 1).astype(int); cj = np.clip((lY1 - (Y1 - np.arange(h) - 0.5)) // lres, 0, lh - 1).astype(int)
    chm = chm[np.ix_(cj, ci)]
    rows, isl = layout(g, inner, (ndvi > 0.15, chm >= 3.0))
    def loc(c, r):
        x, z = frame.sp_to_local(np.array([X0 + c + 0.5]), np.array([Y1 - r - 0.5])); return float(x[0]), float(z[0])
    out_rows, out_isl = [], []
    ok_area = area_.buffer(0.4)
    cand = [(np.array(loc(*rw['a'])), np.array(loc(*rw['b'])), rw['n'], rw['d'] * PX) for rw in rows]
    if center:
        def to_px(xs, zs):
            Xs, Ys = frame.local_to_sp(np.asarray(xs, float), np.asarray(zs, float)); return Xs - X0 - 0.5, Y1 - Ys - 0.5
        veg = (ndvi > 0.15) & (g >= 60)   # (lit only: shadow reads green in NDVI)
        out_rows = center_rows(frame, g, to_px, lot, area_, osm_aisles, cand, veg)
        # islands: a green stall-sized slot just past either end of a row
        for a, b, d, n in out_rows:
            L = np.linalg.norm(b - a); t = (b - a) / L; nrm = np.array([-t[1], t[0]]); W_ = L / n
            for p0 in (a - t * W_, b):
                p1 = p0 + t * W_
                q = Polygon([p0 + t * 0.15 + nrm * d * 0.03, p1 - t * 0.15 + nrm * d * 0.03, p1 - t * 0.15 + nrm * d * 0.97, p0 + t * 0.15 + nrm * d * 0.97])
                if not q.is_valid or q.intersection(lot).area < 0.5 * q.area or any(i.intersects(q) for i in out_isl): continue
                cc, rr = to_px(np.array([q.centroid.x]), np.array([q.centroid.y])); ci, ri = int(cc[0]), int(rr[0])
                if 3 <= ri < h - 3 and 3 <= ci < w - 3 and veg[ri - 3:ri + 4, ci - 2:ci + 3].mean() > 0.45: out_isl.append(q)
        cand = []
    if not cand and osm_aisles and not center:
        # no stall rhythm in the photo, but OSM maps the lot's aisles: a row of stalls either side of each straight run
        for ln in osm_aisles:
            q = ln.intersection(lot.buffer(2.0))
            for g_ in (getattr(q, 'geoms', None) or [q]):
                if g_.is_empty or g_.geom_type != 'LineString': continue
                cs = np.asarray(g_.simplify(0.5).coords)
                for i in range(len(cs) - 1):
                    a, b = cs[i], cs[i + 1]; L = np.linalg.norm(b - a)
                    if L < 8: continue
                    t = (b - a) / L; lf = np.array([-t[1], t[0]]); n = int(L // STALL_W); a = a + t * (L - n * STALL_W) / 2; b = a + t * n * STALL_W
                    for sd in (1, -1): cand.append((a + lf * sd * AISLE / 2, b + lf * sd * AISLE / 2, n, sd * STALL_D))
    for a, b, n, d in cand:
        t = (b - a) / max(np.linalg.norm(b - a), 1e-6); nrm = np.array([-t[1], t[0]])
        # stalls that lie on the lot (off buildings): runs of at least two
        okf = []
        for j in range(n):
            p0 = a + (b - a) * j / n; p1 = a + (b - a) * (j + 1) / n
            q = Polygon([p0, p1, p1 + nrm * d, p0 + nrm * d])
            okf.append(q.area > 0 and q.intersection(ok_area).area / q.area >= 0.8)
        for j0, j1 in runs(okf, gap=0, minlen=2):
            out_rows.append((a + (b - a) * j0 / n, a + (b - a) * j1 / n, d, j1 - j0))
    for q in isl:
        P = Polygon([loc(*c) for c in q])
        if P.is_valid and P.area > 4 and P.intersection(lot).area / P.area > 0.7: out_isl.append(P)
    # real trees standing in the lot (2023 lidar tops at least 1.5 m inside it): an island under each
    for (tx, tz, th_, tr) in trees:
        pt = Point(tx, tz)
        # a crown in the photo's canopy (the lidar also tops light poles and flagpoles: thin, no crown)
        Xs, Ys = frame.local_to_sp(np.array([tx]), np.array([tz])); pc, pr = int(Xs[0] - X0), int(Y1 - Ys[0]); q = int(1.5 / PX)
        if th_ < 5 or tr < 2.0 or not (q <= pc < w - q and q <= pr < h - q) or (chm[pr - q:pr + q, pc - q:pc + q] >= 2.5).mean() < 0.6: continue
        if not area_.contains(pt) or area_.exterior.distance(pt) < 1.5 or any(i.buffer(0.5).contains(pt) for i in out_isl): continue
        slot = None
        for a, b, d, n in out_rows:
            L = np.linalg.norm(b - a); t = (b - a) / L; nrm = np.array([-t[1], t[0]]); v = np.array([tx, tz]) - a
            u, s_ = v @ t, v @ nrm
            if -0.5 < u < L + 0.5 and 0 <= s_ / d <= 1:
                j = min(n - 1, max(0, int(u / (L / n)))); p0 = a + t * (L / n) * j; p1 = p0 + t * (L / n)
                e = 0.15; slot = Polygon([p0 + t * e + nrm * d * 0.03, p1 - t * e + nrm * d * 0.03, p1 - t * e + nrm * d * 0.97, p0 + t * e + nrm * d * 0.97]); break
        out_isl.append(slot if slot is not None else pt.buffer(1.3, 2))
    return out_rows, out_isl


def curbs_of(lot, others, block):
    """the lot's edge as curb polylines: not along streets, buildings, driveways or a neighbouring lot"""
    from shapely.ops import unary_union
    from shapely.geometry import LineString, MultiLineString
    edge = lot.boundary.difference(block.buffer(1.0)) if block is not None else lot.boundary
    if others: edge = edge.difference(unary_union([o.buffer(0.8) for o in others]))
    out = []
    for g in (getattr(edge, 'geoms', None) or [edge]):
        if g.is_empty or g.geom_type != 'LineString' or g.length < 2.0: continue
        out.append(g.simplify(0.2))
    return out


def paving_left(line, paved):
    """line with the paving (polygon `paved`) on its left: x east, z south, left of a -> b = (-tz, tx), as rows' d"""
    from shapely.geometry import LineString, Point
    cs = np.asarray(line.coords)
    if len(cs) < 2 or line.length < 0.1: return line
    h = line.length / 2; m = np.asarray(line.interpolate(h - 0.05).coords[0]); m2 = np.asarray(line.interpolate(h + 0.05).coords[0])
    t = (m2 - m) / max(np.linalg.norm(m2 - m), 1e-9); lf = np.array([-t[1], t[0]]); c = (m + m2) / 2
    return line if paved.contains(Point(*(c + lf * 0.3))) else LineString(cs[::-1])


def raised_split(line, lot, hard, ndvi_at, step=0.5):
    """split one lot-edge curb line into (raised, painted) pieces: raised where what lies outside the lot is lawn, in
    the tile data (no paving, pitch, pool, path, road, sidewalk or building at 0.5, 1.2 or 2 m out) and in the photo (lit
    NDVI over 0.6-1.8 m out above 0.08; in shadow, the nearest lit reading along the edge); runs under 3 m join their neighbours. raised pieces have the lot on their left."""
    from shapely.geometry import LineString, Point
    from shapely import points as spoints
    line = paving_left(line, lot)
    L = line.length
    if L < 1: return [], [line]
    us = np.linspace(0, L, max(2, int(L / step) + 1))
    P_ = np.array([line.interpolate(u).coords[0] for u in us])
    T = np.gradient(P_, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9)
    out = np.c_[T[:, 1], -T[:, 0]]                                   # right of travel: away from the lot
    soft = np.ones(len(us), bool)
    for k in (0.5, 1.2, 2.0):
        q = P_ + out * k
        hit = np.zeros(len(us), bool)
        if hard is not None:
            ii, _ = hard.query(spoints(q[:, 0], q[:, 1]), predicate='intersects'); hit[ii] = True
        soft &= ~hit
    with np.errstate(all='ignore'):
        nd = np.nanmean([ndvi_at(P_ + out * k) for k in (0.6, 1.2, 1.8)], axis=0)
    # in shadow the photo can't tell: carry the nearest lit reading along the line (none at all: trust the tile data)
    known = np.isfinite(nd)
    if not known.any(): nd = np.where(soft, 1.0, 0.0)
    elif not known.all():
        ki = np.flatnonzero(known); i_ = np.arange(len(nd)); j = np.clip(np.searchsorted(ki, i_), 1, len(ki) - 1) if len(ki) > 1 else np.zeros(len(nd), int)
        if len(ki) > 1: j = np.where(np.abs(ki[j - 1] - i_) <= np.abs(ki[j] - i_), j - 1, j)
        nd = nd[ki[j]]
    flag = soft & (nd > 0.08)
    # tidy: short runs of either kind join their neighbours
    n3 = int(3 / step)
    for val in (True, False):
        r_ = runs(flag == val, gap=0, minlen=1)
        for a0, a1 in r_:
            if a1 - a0 < n3 and a0 > 0 and a1 < len(flag): flag[a0:a1] = not val
    raised, painted = [], []
    proj = [line.project(Point(c)) for c in line.coords]
    for val, dst in ((True, raised), (False, painted)):
        for a0, a1 in runs(flag == val, gap=0, minlen=1):
            # pieces meet halfway between samples; the line's own corners between are kept
            u0 = us[a0] if a0 == 0 else (us[a0 - 1] + us[a0]) / 2
            u1 = us[-1] if a1 >= len(us) else (us[a1 - 1] + us[a1]) / 2
            if u1 - u0 < 0.5: continue
            cs = [line.interpolate(u0).coords[0]] + [c for c, uu in zip(line.coords, proj) if u0 < uu < u1] + [line.interpolate(u1).coords[0]]
            dst.append(LineString(cs))
    return raised, painted


def run(a):
    from shapely.geometry import Polygon, box, LineString
    from shapely.strtree import STRtree
    from shapely.ops import unary_union
    from town_ortho import with_neighbours, ring_flat
    t0 = time.time()
    fr = Frame()
    ortho, dsm, dem = Mosaic(a.cache, 'ortho', fr), Mosaic(a.cache, 'dsm', fr), Mosaic(a.cache, 'dem', fr)
    osm = json.load(open(a.osm))
    arc = json.load(open(LANDCOVER)) if os.path.exists(LANDCOVER) else {'v': 1, 'tiles': {}}
    all_tiles = [tile_id(*t) for t in town_tiles()]
    want = set(a.tiles.split(',')) if a.tiles else set(all_tiles)
    ij = {tid: tuple(int(v) for v in tid[1:].split('_z')) for tid in all_tiles}
    # tiles whose lots are worked: the wanted ones and their neighbours (their rows and curbs can land in a wanted tile)
    work = {tid for tid in all_tiles if any(abs(ij[tid][0] - ij[w][0]) <= 1 and abs(ij[tid][1] - ij[w][1]) <= 1 for w in want)}
    tiles = {tid: json.load(open(os.path.join(TILES_DIR, tid + '.json'))) for tid in all_tiles}
    # raw photo lots: the archive's, or (first run, or town_ortho.py has just written new ones) the tile's own
    raw = {}
    for tid, t in tiles.items():
        fresh = [ar['rings'] for ar in t['areas'] if ar.get('src') == 'ortho-2023' and ar.get('lc') == 'parking' and not ar.get('clean')]
        if fresh: raw[tid] = fresh
        else: raw[tid] = arc['tiles'].get(tid, {}).get('parking_raw', [])
        arc['tiles'].setdefault(tid, {})['parking_raw'] = raw[tid]
    raw_p = {tid: [p for p in (poly_of(r) for r in v) if p is not None] for tid, v in raw.items()}
    # OSM lots: the bake's paving (no src) is drawn already; lots the bake lacks (multipolygons) are added
    bake = [p for t in tiles.values() for ar in t['areas'] if ar.get('k') == 'paving' and not ar.get('src') for p in [poly_of(ar['rings'])] if p is not None]
    bt = STRtree(bake)
    lots_osm, add_osm = [], {}
    for L in osm['lots']:
        p = poly_of(L['rings'])
        if p is None or p.area < 20: continue
        if L['t'].get('parking') in SKIP_KINDS or L['t'].get('surface') in SURFACE_SKIP: continue
        if not fr.boundary_local.buffer(5).intersects(p): continue
        lots_osm.append((L['id'], p))
        same = [bake[j] for j in bt.query(p) if bake[j].intersection(p).area > 0.8 * max(p.area, bake[j].area)]
        if not same: add_osm.setdefault(owner(p), []).append(p)
    osm_polys = [p for _, p in lots_osm] + [q for v in add_osm.values() for q in v]
    ot = STRtree(osm_polys)
    rows, islands, curbs, raised, clean = [], [], [], [], {}
    aisles = [LineString(np.asarray(x['p']).reshape(-1, 2)) for x in osm['aisles'] if len(x['p']) >= 4]
    at_ = STRtree(aisles)
    for k, tid in enumerate(sorted(work)):
        ix, iz = ij[tid]
        tn = with_neighbours(tiles[tid], ix, iz)
        streets = street_polys(tn)
        st_u = unary_union(streets) if streets else None
        rawn = list(raw_p.get(tid, []))
        for dx in (-1, 0, 1):
            for dz in (-1, 0, 1):
                n = tile_id(ix + dx, iz + dz)
                if (dx or dz) and n in raw_p: rawn += raw_p[n]
        sq = box(ix * 1000 - 40, iz * 1000 - 40, (ix + 1) * 1000 + 40, (iz + 1) * 1000 + 40)
        blds = [p for dx in (-1, 0, 1) for dz in (-1, 0, 1) for b in tiles.get(tile_id(ix + dx, iz + dz), {}).get('buildings_2023', [])
                for p in [poly_of(b['rings'])] if p is not None and p.intersects(sq)]
        osm_near = [osm_polys[j] for j in ot.query(sq)]
        clean[tid] = clean_tile(fr, ortho, ix, iz, rawn, osm_near, streets, blds)
        bt_ = STRtree(blds) if blds else None
        # this tile's lots: its cleaned photo lots and the OSM lots it owns
        mine = [('o', p) for p in clean[tid]] + [('s', p) for p in osm_polys if owner(p) == tid]
        drv = [poly_of(ar['rings']) for t2 in [tiles[tid]] for ar in t2['areas'] if ar.get('lc') == 'driveway']
        drv = [p for p in drv if p is not None]
        lidar = tiles[tid].get('trees_lidar') or {}
        d_ = lidar.get('d') or []; stv = lidar.get('stride', 5)
        tpts = [(d_[i], d_[i + 1], d_[i + 2], d_[i + 3]) for i in range(0, len(d_), stv)]
        tt = STRtree([Polygon([(x - .1, z - .1), (x + .1, z - .1), (x + .1, z + .1)]) for x, z, _, _ in tpts]) if tpts else None
        allmine = [p for _, p in mine] + osm_near
        # what a lot edge can meet besides lawn (raised_split): paving, pitches, pools, paths, streets, buildings
        hard = [p for dx in (-1, 0, 1) for dz in (-1, 0, 1) for ar in tiles.get(tile_id(ix + dx, iz + dz), {}).get('areas', [])
                if ar.get('k') in ('paving', 'pitch', 'pool', 'water') for p in [poly_of(ar['rings'])] if p is not None and p.intersects(sq)]
        hard += [LineString(np.asarray(q['p']).reshape(-1, 2)).buffer((q.get('w') or 2) / 2 + 0.3, cap_style=2) for q in tn['paths'] if len(q['p']) >= 4]
        hard_t = STRtree(hard + streets + blds + [p for _, p in mine] + osm_near)
        ndvi_at = ndvi_window(fr, ortho, ix, iz)
        for src, lot in mine:
            c = lot.representative_point()
            if kept_out(c.x, c.y) or lot.area < 60: continue
            bl = unary_union([blds[j] for j in bt_.query(lot)]) if bt_ is not None and len(bt_.query(lot)) else None
            trees = [tpts[j] for j in tt.query(lot)] if tt is not None else []
            r_, i_ = lot_layout(fr, ortho, dsm, dem, lot, bl, trees, [aisles[j] for j in at_.query(lot) if aisles[j].intersects(lot)], center=in_center(c.x, c.y))
            rows += [r for r in r_ if not kept_out(*((r[0] + r[1]) / 2))]
            islands += [i for i in i_ if not kept_out(i.centroid.x, i.centroid.y)]
            others = [o for o in allmine if o is not lot and o.distance(lot) < 1.0] + [p for p in drv if p.distance(lot) < 1.0]
            block = unary_union([g for g in [st_u, bl] if g is not None]) if (st_u is not None or bl is not None) else None
            for cb in curbs_of(lot, others, block):
                if kept_out(*cb.interpolate(0.5, normalized=True).coords[0]): continue
                r2, p2 = raised_split(cb, lot, hard_t, ndvi_at); raised += r2; curbs += p2
        print(f'  {tid}: {len(clean[tid])} photo lots, {len(mine)} lots; {len(rows)} rows, {len(islands)} islands so far ({k + 1}/{len(work)}, {time.time() - t0:.0f} s)', flush=True)
    for i in islands: raised.append(paving_left(LineString(i.exterior.coords), i.buffer(3).difference(i)))
    # distribute: rows and curbs by their midpoint, islands by their centroid
    per = {tid: {'rows': [], 'curbs': [], 'raised': [], 'islands': []} for tid in want}
    for a_, b_, d, n in rows:
        m_ = (a_ + b_) / 2; tid = tile_id(math.floor(m_[0] / 1000), math.floor(m_[1] / 1000))
        if tid in per: per[tid]['rows'] += [round(float(a_[0]), 2), round(float(a_[1]), 2), round(float(b_[0]), 2), round(float(b_[1]), 2), round(float(d), 2), int(n)]
    for key, L_ in (('curbs', curbs), ('raised', raised)):
        for cb in L_:
            m_ = cb.interpolate(0.5, normalized=True); tid = tile_id(math.floor(m_.x / 1000), math.floor(m_.y / 1000))
            if tid in per: per[tid][key].append([round(v, 2) for xy in cb.coords for v in xy])
    for i in islands:
        c = i.centroid; tid = tile_id(math.floor(c.x / 1000), math.floor(c.y / 1000))
        if tid in per: per[tid]['islands'].append(i)
    out, counts = {}, {}
    for tid in sorted(want):
        t = tiles[tid]
        keep = [ar for ar in t['areas'] if not ((ar.get('src') == 'ortho-2023' and ar.get('lc') == 'parking') or ar.get('src') in ('osm-parking', 'lot'))]
        new = [{'k': 'paving', 'lc': 'parking', 'src': 'ortho-2023', 'clean': 1, 'rings': ring_flat(p)} for p in clean.get(tid, [])]
        new += [{'k': 'paving', 'lc': 'parking', 'src': 'osm-parking', 'rings': ring_flat(p)} for p in add_osm.get(tid, [])]
        new += [{'k': 'island', 'src': 'lot', 'rings': ring_flat(p)} for p in per[tid]['islands']]
        # (after the other imagery paving, the order export_town_tiles.py writes)
        out[tid] = {'areas': keep + new, 'parking': {'rows': per[tid]['rows'], 'curbs': per[tid]['curbs'], 'raised': per[tid]['raised']}}
        counts[tid] = {'photo_lots': len(clean.get(tid, [])), 'osm_added': len(add_osm.get(tid, [])), 'rows': len(per[tid]['rows']) // 6,
                       'stalls': sum(per[tid]['rows'][5::6]), 'islands': len(per[tid]['islands']), 'curbs': len(per[tid]['curbs']),
                       'raised': len(per[tid]['raised'])}
    tot = {k: sum(c[k] for c in counts.values()) for k in ('photo_lots', 'osm_added', 'rows', 'stalls', 'islands', 'curbs', 'raised')}
    print('totals', tot, f'({time.time() - t0:.0f} s)')
    if a.dry: return out
    if a.tiles:
        prev = json.load(open(os.path.join(TILES_DIR, 'manifest.json'))).get('parking_2023') or {}
        counts = {**prev.get('per_tile', {}), **counts}
        tot = {k: sum(c.get(k, 0) for c in counts.values()) for k in tot}
    meta = {'tool': 'tools/town_parking.py', 'built': time.strftime('%Y-%m-%d'), 'sources': {'lots': 'OSM amenity=parking (data/weha-town-parking-osm.json) and CT ECO 2023 orthoimagery',
            'rows': 'CT ECO 2023 orthoimagery (stall rhythm)', 'islands': 'orthoimagery NDVI, 2023 lidar canopy and tree tops'},
            'licence': 'CC0 1.0 (CT ECO 2023 orthoimagery and lidar); outlines use OSM (ODbL)', 'counts': tot, 'per_tile': counts,
            'stall': {'width_m': STALL_W, 'depth_m': STALL_D, 'aisle_m': AISLE}}
    update_tiles(out, 'parking_2023', meta, CREDIT)
    with open(LANDCOVER, 'w') as f: json.dump(arc, f, separators=(',', ':'), ensure_ascii=False)
    print(f'wrote {len(out)} tiles ({time.time() - t0:.0f} s)')
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True); ap.add_argument('--tiles'); ap.add_argument('--dry', action='store_true')
    ap.add_argument('--debug', help='write per-lot overlays here'); ap.add_argument('--crop', help='x,z,half: debug one area')
    ap.add_argument('--osm', default=OSM_PARKING)
    a = ap.parse_args()
    import warnings; warnings.filterwarnings('ignore', category=DeprecationWarning)   # (shapely.ops.transform)
    if a.crop:
        fr = Frame(); ortho = Mosaic(a.cache, 'ortho', fr); osm = json.load(open(a.osm))
        x, z, hf = (float(v) for v in a.crop.split(','))
        return debug_crop(fr, ortho, x, z, hf, osm, os.path.join(a.debug or '.', f'crop_{x:.0f}_{z:.0f}.png'))
    run(a)


if __name__ == '__main__':
    main()
