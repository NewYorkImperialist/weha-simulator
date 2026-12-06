#!/usr/bin/env python3
"""Merge the CT ECO 2023 orthoimagery parking-lot (and driveway) outlines into the default route's data/weha.json.

  $PY -I tools/merge_center_paving.py [--dry] [--report out.json] [--no-driveways]
      (PY: any venv with shapely 2, e.g. the one tools/town_ortho.py uses; re-runnable: it first removes the areas a
      previous run added, so running it again after a tile rebuild replaces them)

Why: OSM maps only the thin aisles of most Center lots, so the lots behind the Farmington Ave shops rendered as lawn
strips between asphalt aisles. tools/town_ortho.py traced every paved lot and driveway in the 2023 imagery into the
town tiles (data/tiles/weha-town/*.json, areas with src 'ortho-2023'); this copies those inside the stored Center bbox
into the Center frame (transform in docs/town-streaming-implementation-plan.md) and appends them to data/weha.json
`areas` as {k: 'paving', lc, src: 'ortho-2023', rings}, which ground.js / grass.js / roads.js paint as asphalt with no
grass. The existing OSM areas are kept as they are; the credit line for the outlines is added once.

Cleanup against the Center's own OSM data (the tiles were cut against the town bake, which misses some streets here):
  every piece: public streets (k 'road', w >= 6) are cut out with their painted sidewalk band (roads.js: downtown CORE
    w/2 + 2.6 m, or + 4.4 m for w >= 10; elsewhere w/2 + 3.3 m: curb, grass tree lawn and walk), so no lot or driveway
    paints over a tree lawn; then slivers under 1.2 m wide are opened away, holes under 30 m2 (cars, shadows, single
    crowns) filled and the outlines simplified (0.3 m).
  lots (lc 'parking', >= 400 m2 in the imagery): pitches and water are cut out. A lot more than 25% inside a park,
    cemetery or wood (Fernridge Park courts and pool deck, ball-field infields, cemetery lanes) is dropped unless at
    least 20% of it is already OSM paving (the park lots of Fernridge and Norfeldt Parks). Every green area is then
    cut out of every lot except where OSM maps paving on it too (Veterans Memorial Park, Unity Green, the playground
    beside the Isham Rd lot stay as they are). Lots more than 25% on OSM building
    footprints are dropped. Pieces under 30 m2 are dropped, and so are thin pieces (area / perimeter < 3.5 m) lying
    mostly within 8 m of the street cut: wide carriageways and verges the Center data maps narrower than the imagery.
  driveways (lc 'driveway': 15-400 m2 paved patches within 4 m of a building). The imagery classifier cannot tell a
    driveway from a patio, terrace, pool deck or paved yard, so one is kept only if it reaches a street or a lot: some
    part within 7 m of a road edge (any k 'road', incl. OSM service ways and drives) or within 1.5 m of a kept lot.
    Dropped as well: more than 30% on OSM building footprints (footprints are cut out of the rest), any part (> 2%) in
    park / pitch / grass / wood / water, pieces under 15 m2 after the cuts, and pieces nowhere 2.5 m wide (front walks
    from the sidewalk to a door: concrete, not a drive).
"""
import argparse, glob, json, os

from shapely import STRtree, make_valid
from shapely.geometry import LineString, Polygon, Point
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data', 'weha.json')
TILES = os.path.join(ROOT, 'data', 'tiles', 'weha-town')
SX, OX, OZ = 1.0000169090553184, -1273.1944730060666, -119.97279000036858   # town-local -> Center frame
HALF_X, HALF_Z = 1081, 940                                                    # stored Center bbox (half extents, m)
CREDIT = 'Parking outlines: CT ECO 2023 orthoimagery (CC0)'
# roads.js CORE (downtown streets: concrete sidewalk to the shopfronts) and its sidewalk widths
CORE = Polygon([(-345, -15), (-120, -110), (-60, -330), (70, -330), (90, -200), (320, -200), (330, 330), (160, 360),
                (20, 420), (-80, 330), (-200, 230), (-345, 60)])


def pts(flat): return [(flat[i], flat[i + 1]) for i in range(0, len(flat) - 1, 2)]


def poly(rings):
    g = Polygon(pts(rings[0]), [pts(r) for r in rings[1:] if len(r) >= 6])
    return g if g.is_valid else make_valid(g).buffer(0)


def parts(g):
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [p for q in getattr(g, 'geoms', []) for p in parts(q)]


def flat(ring): return [round(v, 1) for xy in list(ring.coords)[:-1] for v in xy]


def load_source():
    out = []
    for p in sorted(glob.glob(os.path.join(TILES, 'x*.json'))):
        for a in json.load(open(p)).get('areas', []):
            if a.get('src') != 'ortho-2023' or a.get('k') != 'paving': continue
            r = a['rings'][0]
            if abs(sum(r[0::2]) / (len(r) / 2) * SX + OX) > HALF_X or abs(sum(r[1::2]) / (len(r) / 2) + OZ) > HALF_Z: continue
            out.append({'lc': a['lc'], 'rings': [[v * SX + OX if i % 2 == 0 else v + OZ for i, v in enumerate(rr)] for rr in a['rings']]})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry', action='store_true'); ap.add_argument('--report'); ap.add_argument('--no-driveways', action='store_true')
    a = ap.parse_args()
    d = json.load(open(DATA))
    base = [x for x in d['areas'] if x.get('src') != 'ortho-2023' or x.get('k') != 'paving']   # (keeps town_pools_courts.py's pools)
    src = load_source()
    print(f'source: {len(src)} areas ({sum(x["lc"] == "parking" for x in src)} lots) inside the Center bbox')

    bld = [poly(b['rings']) for b in d['buildings'] if len(b['rings'][0]) >= 6]
    BT = STRtree(bld)
    def on_bld(g):
        hit = [bld[i] for i in BT.query(g)]
        return unary_union([h.intersection(g) for h in hit]).area / g.area if hit else 0.0, hit
    green = {k: unary_union([poly(x['rings']) for x in base if x['k'] in ks]) for k, ks in
             (('soft', ('park', 'grass', 'wood')), ('hard', ('pitch', 'water')))}
    green['all'] = unary_union([green['soft'], green['hard']])
    osm_pave = unary_union([poly(x['rings']) for x in base if x['k'] == 'paving'])
    green_cut = green['all'].difference(osm_pave)   # lawn, park, pitch, wood, water that OSM does not also map as paving
    cut, roads = [], []
    for p in d['paths']:
        if p['k'] != 'road' or len(p['p']) < 4: continue
        ln = LineString(pts(p['p'])); roads.append(ln.buffer(p['w'] / 2, cap_style='flat'))
        if p['w'] < 6: continue
        core = CORE.contains(ln.interpolate(0.5, normalized=True))
        cut.append(ln.buffer(p['w'] / 2 + ((4.4 if p['w'] >= 10 else 2.6) if core else 3.3)))
    streets = unary_union(cut); road_any = unary_union(roads)
    near_st = unary_union([c.buffer(8) for c in cut])

    def clean(g, minimum):
        g = g.buffer(-0.6, join_style='mitre').buffer(0.6, join_style='mitre')   # slivers under 1.2 m
        # holes under 30 m2 are cars, shadows and single tree crowns over the lot, not lawn islands: filled
        return [Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area >= 30]).simplify(0.3) for p in parts(g) if p.area >= minimum]

    kept, dropped = [], []   # (lc, geometry or source rings, metrics, reason)
    lots_kept = []
    for x in [s for s in src if s['lc'] == 'parking']:
        g = poly(x['rings']); A = g.area
        fb, _ = on_bld(g); fs = g.intersection(green['soft']).area / A; fo = g.intersection(osm_pave).area / A
        m = {'area': round(A), 'bld': round(fb, 2), 'park': round(fs, 2), 'osm_paving': round(fo, 2)}
        if fb > 0.25: dropped.append(('parking', g, m, 'on buildings')); continue
        if fs > 0.25 and fo < 0.20: dropped.append(('parking', g, m, 'in a park / cemetery / wood')); continue
        g2 = g.difference(green_cut).difference(streets)
        ps = clean(g2, 30)
        strips = [p for p in ps if p.area / p.length < 3.5 and p.intersection(near_st).area > 0.7 * p.area]
        for p in strips: dropped.append(('parking', p, m, 'strip along a street (carriageway or verge the Center data maps narrower)'))
        ps = [p for p in ps if not any(p is q for q in strips)]
        if not ps:
            if not strips: dropped.append(('parking', g, m, 'nothing left after street / green cuts'))
            continue
        for p in ps: kept.append(('parking', p, m, '')); lots_kept.append(p)
    LT = STRtree(lots_kept) if lots_kept else None
    for x in ([] if a.no_driveways else [s for s in src if s['lc'] == 'driveway']):
        g = poly(x['rings']); A = g.area
        fb, hit = on_bld(g); fg = g.intersection(green['all']).area / A
        gap = g.distance(road_any)
        near_lot = bool(LT is not None and any(lots_kept[i].distance(g) < 1.5 for i in LT.query(g.buffer(1.5))))
        m = {'area': round(A), 'bld': round(fb, 2), 'green': round(fg, 2), 'road_gap': round(gap, 1), 'near_lot': near_lot}
        why = []
        if fb > 0.30: why.append('on buildings')
        if fg > 0.02: why.append('in green')
        if gap > 7 and not near_lot: why.append('no street or lot access (patio / yard)')
        if why: dropped.append(('driveway', g, m, ', '.join(why))); continue
        g2 = g.difference(streets)
        if hit: g2 = g2.difference(unary_union(hit))
        ps = clean(g2, 15)
        walks = [p for p in ps if p.buffer(-1.25).is_empty]
        for p in walks: dropped.append(('driveway', p, m, 'narrower than 2.5 m (front walk or path)'))
        ps = [p for p in ps if not p.buffer(-1.25).is_empty]
        if not ps:
            if not walks: dropped.append(('driveway', g, m, 'nothing left after street / building cuts'))
            continue
        for p in ps: kept.append(('driveway', p, m, ''))

    new = [{'k': 'paving', 'lc': lc, 'src': 'ortho-2023', 'rings': [flat(p.exterior)] + [flat(r) for r in p.interiors]}
           for lc, p, _, _ in kept]
    nsrc = {lc: sum(s['lc'] == lc for s in src) for lc in ('parking', 'driveway')}
    for lc in ('parking', 'driveway'):
        dr = [w for l, _, _, w in dropped if l == lc]
        print(f'{lc}: {nsrc[lc]} in -> {sum(l == lc for l, *_ in kept)} pieces kept, '
              f'{sum(p.area for l, p, *_ in kept if l == lc):,.0f} m2; {len(dr)} dropped')
        for w in sorted(set(dr)): print(f'   {dr.count(w):5d}  {w}')
    if a.report:
        json.dump({'kept': [{'lc': lc, 'rings': [flat(p.exterior)] + [flat(r) for r in p.interiors], **m} for lc, p, m, _ in kept],
                   'dropped': [{'lc': lc, 'rings': [flat(g.exterior if g.geom_type == 'Polygon' else max(parts(g), key=lambda q: q.area).exterior)], 'why': w, **m}
                               for lc, g, m, w in dropped]}, open(a.report, 'w'))
    if a.dry: return
    d['areas'] = base + new
    if CREDIT not in d['credits']: d['credits'].append(CREDIT)
    with open(DATA, 'w') as f: f.write(json.dumps(d, separators=(',', ':')) + '\n')   # the file's own layout: one compact line
    print(f'wrote {DATA}: {len(base)} OSM + {len(new)} ortho areas, {os.path.getsize(DATA):,} bytes')


if __name__ == '__main__':
    main()
