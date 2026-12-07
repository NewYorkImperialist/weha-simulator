#!/usr/bin/env python3
"""Junction-true car roads for the renderer, from the nav extract (tools/fetch_nav.py): rewrites the k 'road' paths of
data/weha-town.json (the streamed town) and data/weha.json (the Center-only route). Footways, steps, areas, buildings
and trees are left exactly as they are.

  python3 -I tools/town_roads.py [--dry] [--only town|center]
  then: python3 tools/export_town_tiles.py; $PY -I tools/town_ortho.py --cache DIR --tiles <the tiles it lists>;
        $PY -I tools/town_terrain_detail.py --cache DIR; $PY -I tools/merge_center_paving.py   (see the plan log)

The bakes (tools/fetch_campus.py) Douglas-Peucker every way at 0.5 m with no node ids, so a junction node in the middle
of a through street vanished whenever the street ran straight through it (2,412 town road ends met another road only
mid-segment; 1,470 crossings shared no point), and `_link` ramps, the CTfastrak busway, one-way, lanes and bridges were
not kept. Here every way is rebuilt from the same OSM snapshot with the same rule (same 0.5 m tolerance, same 0.1 m
rounding, so a way with no junction inside comes out identical), except that it is simplified piecewise between the
nodes it must keep: its ends and every node another drawn road uses. Path records gain (all optional):
  o: 1      one-way (oneway=yes|1|true|-1, junction=roundabout|circular, motorways); points run the way traffic does
            (oneway=-1 ways are reversed)
  l: n      lanes (when tagged), for lane lines on one-way roads
  m: 1      limited access (motorway, motorway_link, busway): no curb, no sidewalk, no tree lawn (roads.js class 0)
  b: layer  a grade-separating bridge (bridge=* over another drawn road it shares no node with): roads.js leaves it out of
            the ground and bridges.js draws it as a deck in the air; export_town_tiles.py keeps it whole in one tile
Widths: the bake's (OSM width, else fetch_campus.ROAD_W by class) except motorways and ramps, sized by their lanes
(3.65 m a lane plus shoulders: 3 lanes 15.2 m, 1-lane ramp 7.0 m) and the busway (7 m).
Which ways: the bake's own rules. Town: car classes whose vertex mean lies inside the municipal boundary
(tools/clip_to_boundary.py). Center: car classes with a vertex inside the stored bbox (tools/fetch_campus.py).
The Center frame comes from the same lat/lon (fetch_nav.ORIGIN inverted, then the Center bake's projection).
"""
import argparse, collections, json, math, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from fetch_campus import Proj, ROAD_W, num, flat, simplify_line  # noqa: E402
from fetch_nav import ORIGIN  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAV = os.path.join(ROOT, 'data', 'weha-town-nav-osm.json')
TOWN = os.path.join(ROOT, 'data', 'weha-town.json')
CENTER = os.path.join(ROOT, 'data', 'weha.json')
BOUNDARY = os.path.join(ROOT, 'data', 'west-hartford-boundary.geojson')
LIMITED = {'motorway', 'motorway_link', 'busway'}
LANE = 3.65


def drawn(t):
    hw = t.get('highway')
    if hw not in ROAD_W or ROAD_W[hw] < 4.5 or hw == 'pedestrian': return False
    return True


def width(t):
    hw = t['highway']
    lanes = num(t.get('lanes'))
    if hw == 'motorway': return round((lanes or 3) * LANE + 4.25, 1)       # right shoulder 3 m, left 1.25 m
    if hw == 'motorway_link': return round((lanes or 1) * LANE + 3.35, 1)  # 2.4 m + 0.95 m shoulders
    return round(num(t.get('width')) or ROAD_W[hw], 1)


def oneway(t):
    o = str(t.get('oneway', '')).lower()
    if o in ('yes', '1', 'true'): return 1
    if o == '-1': return -1
    if o in ('no', 'false', '0', 'reversible', 'alternating'): return 0
    if t.get('junction') in ('roundabout', 'circular') or t.get('highway') in ('motorway',): return 1
    return 0


def seg_cross(a, b, c, d):
    cr = lambda o, p, q: (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])
    d1, d2, d3, d4 = cr(c, d, a), cr(c, d, b), cr(a, b, c), cr(a, b, d)
    return (d1 > 0) != (d2 > 0) and (d3 > 0) != (d4 > 0)


def grade_separated(ways, xy):
    """ids of bridge ways that cross another drawn way without sharing a node with it"""
    cell = 50.0
    grid = collections.defaultdict(list)
    for w in ways:
        p = [xy[i] for i in w['n']]
        for a, b in zip(p, p[1:]):
            for gx in range(int(math.floor(min(a[0], b[0]) / cell)), int(math.floor(max(a[0], b[0]) / cell)) + 1):
                for gz in range(int(math.floor(min(a[1], b[1]) / cell)), int(math.floor(max(a[1], b[1]) / cell)) + 1):
                    grid[(gx, gz)].append((w['id'], a, b))
    nodes_of = {w['id']: set(w['n']) for w in ways}
    out = set()
    for w in ways:
        br = w['t'].get('bridge')
        if not br or br == 'no': continue
        p = [xy[i] for i in w['n']]
        for a, b in zip(p, p[1:]):
            mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            for gx in range(int(math.floor(min(a[0], b[0]) / cell)), int(math.floor(max(a[0], b[0]) / cell)) + 1):
                for gz in range(int(math.floor(min(a[1], b[1]) / cell)), int(math.floor(max(a[1], b[1]) / cell)) + 1):
                    for oid, c, d in grid[(gx, gz)]:
                        if oid == w['id'] or nodes_of[w['id']] & nodes_of[oid]: continue
                        if seg_cross(a, b, c, d): out.add(w['id'])
    return out


def build(nav, to_frame, keep_way):
    """road path records in the target frame, in way-id order"""
    llxz = dict(zip(nav['node_ids'], zip(nav['node_xz'][::2], nav['node_xz'][1::2])))
    xy = {i: to_frame(*q) for i, q in llxz.items()}
    ways = [w for w in sorted(nav['ways'], key=lambda w: w['id'])
            if drawn(w['t']) and not (w['t'].get('area') == 'yes' and w['n'][0] == w['n'][-1]) and all(i in xy for i in w['n'])]
    ways = [w for w in ways if keep_way([xy[i] for i in w['n']])]
    use = collections.Counter(i for w in ways for i in set(w['n']))
    grade = grade_separated(ways, xy)
    out = []
    for w in ways:
        t, ids = w['t'], w['n']
        keep = [k for k, i in enumerate(ids) if k in (0, len(ids) - 1) or use[i] > 1]
        pts = []
        for a, b in zip(keep, keep[1:]):
            piece = simplify_line([xy[i] for i in ids[a:b + 1]], 0.5)
            pts += piece if not pts else piece[1:]
        o = oneway(t)
        if o < 0: pts = pts[::-1]
        if len(pts) < 2: continue
        rec = {'k': 'road', 'w': width(t), 'p': flat(pts)}
        if t.get('name'): rec['n'] = t['name']
        if o: rec['o'] = 1
        ln = num(t.get('lanes'))
        if ln and ln >= 1 and (o or t['highway'] in ('motorway', 'trunk')): rec['l'] = int(ln)
        if t['highway'] in LIMITED: rec['m'] = 1
        if w['id'] in grade: rec['b'] = int(num(t.get('layer')) or 1)
        rec['_id'] = w['id']
        out.append(rec)
    return out


def ring_inside(boundary):
    def inr(x, z, r):
        yes = False
        for (ax, az), (bx, bz) in zip(r, r[1:]):
            if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: yes = not yes
        return yes
    return lambda x, z: inr(x, z, boundary[0]) and not any(inr(x, z, r) for r in boundary[1:])


def splice(old_paths, new_roads):
    """non-road paths stay where they were; the road slots take the new roads in order, extras go at the end"""
    out, it = [], iter(new_roads)
    for p in old_paths:
        if p['k'] != 'road': out.append(p); continue
        nxt = next(it, None)
        if nxt is not None: out.append(nxt)
    out += list(it)
    return out


def compare(old, new):
    o = collections.Counter(tuple(p['p']) for p in old if p['k'] == 'road')
    n = collections.Counter(tuple(p['p']) for p in new if p['k'] == 'road')
    same = sum(min(c, n[k]) for k, c in o.items())
    return {'old_roads': sum(o.values()), 'new_roads': sum(n.values()), 'identical': same}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--dry', action='store_true'); ap.add_argument('--only', choices=['town', 'center'])
    a = ap.parse_args()
    nav = json.load(open(NAV))
    src = Proj(*ORIGIN)
    if [round(src.lat0, 6), round(src.lon0, 6)] != nav['center']: raise SystemExit('nav extract origin mismatch')
    jobs = []
    if a.only in (None, 'town'):
        town = json.load(open(TOWN))
        g = json.load(open(BOUNDARY))['features'][0]['geometry']
        lat0, lon0 = town['center']; kx, kz = 111320.0 * math.cos(math.radians(lat0)), 110574.0
        # (tools/clip_to_boundary.py projects the boundary with the stored centre: same here)
        rings = [[((lon - lon0) * kx, -(lat - lat0) * kz) for lon, lat in r] for r in g['coordinates']]
        ins = ring_inside(rings)
        keep = lambda ps: ins(sum(x for x, _ in ps) / len(ps), sum(z for _, z in ps) / len(ps))
        jobs.append(('town', TOWN, town, lambda x, z: (x, z), keep))
    if a.only in (None, 'center'):
        cen = json.load(open(CENTER))
        cp = Proj(*cen['center'])
        s, w, n, e = cen['bbox']; (xa, za), (xb, zb) = cp(s, w), cp(n, e); hx, hz = abs(xb - xa) / 2, abs(zb - za) / 2
        keep = lambda ps: any(abs(x) <= hx and abs(z) <= hz for x, z in ps)
        jobs.append(('center', CENTER, cen, lambda x, z: cp(*src.inv(x, z)), keep))
    for name, path, data, frame, keep in jobs:
        roads = build(nav, frame, keep)
        ids = [r.pop('_id') for r in roads]
        new = splice(data['paths'], roads)
        stats = compare(data['paths'], new)
        hw = {w['id']: w['t']['highway'] for w in nav['ways']}
        cls = collections.Counter(hw[i] for i, r in zip(ids, roads) if r.get('b'))
        extra = {'oneway': sum(1 for r in roads if r.get('o')), 'limited': sum(1 for r in roads if r.get('m')),
                 'bridges': sum(1 for r in roads if r.get('b')), 'bridge_classes': dict(cls),
                 'links': sum(1 for i in ids if '_link' in hw[i])}
        print(name, stats, extra)
        if a.dry: continue
        data['paths'] = new
        with open(path, 'w') as f: json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
        print('wrote', os.path.relpath(path, ROOT))


if __name__ == '__main__':
    main()
