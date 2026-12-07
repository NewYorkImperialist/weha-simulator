#!/usr/bin/env python3
"""The car graph of West Hartford: data/weha-town-nav-osm.json (tools/fetch_nav.py) -> data/tiles/weha-town/nav.json.

  python3 -I tools/build_nav.py [--stats] [--route X0,Z0:X1,Z1 ...]

Loaded once for the whole town (about 120 KB gzip), never per tile, and only when something asks for it (today: the
`?nav=1` debug overlay, src/nav-debug.js). Town-local metres (+x east, +z south), the tiles' frame.

How it is built
  Ways: every car class (motorway .. residential, living_street, unclassified, road and the _link ramps); service roads
    only when named or service=alley (driveways, parking aisles and drive-throughs are left out); nothing with
    access / motor_vehicle = private | no (unless motor_vehicle allows it); not the busway (buses only). A way is kept
    when any of its nodes lies within KEEP_M m of the town line, so roads leaving town end a little past it.
  Nodes: junctions only: the OSM nodes two or more kept ways share, and every way end. Ways are split there into edges.
    Two ways that cross without a shared OSM node (an overpass, a tunnel) never meet: grade separation is exact.
  Edges: the polyline between two junctions (Douglas-Peucker 0.5 m, 0.1 m steps), its class, name, one-way (oneway=yes|1|
    true|-1 and roundabouts; -1 ways are reversed so a one-way edge always runs a -> b), lanes per direction
    (lanes:forward / backward, else lanes split, else by class), speed (maxspeed, else by class, in mph), bridge / tunnel
    and layer.
  Control at each edge end (what a car arriving there meets): a traffic_signals node on or within SIGNAL_M m of the
    junction (clustered at 35 m the way src/streets.js draws its poles, so poles and logic agree) -> signal; a stop or
    give_way node on the edge within STOP_M m of that end, facing that way (direction=forward/backward if tagged) ->
    stop / yield; stop=all or every approach a stop -> all-way stop. Otherwise none (priority by class at runtime).
  Signal phases: the legs into a signalised junction paired by opposite bearing (dot < -0.82, as streets.js pairs legs);
    each pair (or lone leg) is one phase group, in bearing order.
  Restrictions: type=restriction relations with a via node: (from edge, via node, to edge), no_* or only_*.

Format (all lists flat; xz in decimetres as integers):
  {"v": 1, "frame": "weha-town", "units": {"xz": "dm", "speed": "mph"}, "osm_date", "credits",
   "classes": [highway names], "names": [street names],
   "nodes": [x, z, ...]                  junction i at (nodes[2i], nodes[2i+1]) / 10 m
   "edges": [a, b, cls, name, flags, lanes_fwd, lanes_back, mph, layer, ctl_a, ctl_b, npts, ...]   EDGE_W numbers each
            flags: 1 one-way (a -> b only), 2 bridge, 4 tunnel, 8 roundabout, 16 link (ramp)
            name: index into names, -1 none; layer: OSM layer (0 default)
            ctl_a / ctl_b: control met by traffic arriving at a / b: 0 none, 1 signal, 2 stop, 3 yield, 4 all-way stop
            npts: number of interior points of the edge's polyline, which follow in "geom"
   "geom": [dx, dz, ...]                 the interior points of every edge in order, each as a delta (dm) from the
                                         previous point (the edge's start node first)
   "signals": [node, ngroups, n1, e, e, ..., n2, e, ...]  per signalised junction: its phase groups of incoming edges
   "restrictions": [from_edge, via_node, to_edge, kind]   kind: 0 no_*, 1 only_*
   "stats": {...}}
"""
import argparse, collections, heapq, json, math, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from fetch_campus import simplify_line, num  # noqa: E402
from fetch_nav import ORIGIN  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'data', 'weha-town-nav-osm.json')
TOWN = os.path.join(ROOT, 'data', 'weha-town.json')
BOUNDARY = os.path.join(ROOT, 'data', 'west-hartford-boundary.geojson')
OUT = os.path.join(ROOT, 'data', 'tiles', 'weha-town', 'nav.json')
CLASSES = ['motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary', 'primary_link', 'secondary', 'secondary_link',
           'tertiary', 'tertiary_link', 'unclassified', 'residential', 'living_street', 'service', 'road']
MPH = {'motorway': 55, 'motorway_link': 35, 'trunk': 35, 'trunk_link': 25, 'primary': 30, 'primary_link': 25, 'secondary': 30,
       'secondary_link': 25, 'tertiary': 25, 'tertiary_link': 25, 'unclassified': 25, 'residential': 25, 'living_street': 15,
       'service': 15, 'road': 20}
EDGE_W = 12
KEEP_M, SIGNAL_M, STOP_M = 150.0, 25.0, 30.0
CTL = {'signal': 1, 'stop': 2, 'yield': 3, 'allstop': 4}


def drivable(t):
    hw = t.get('highway')
    if hw not in CLASSES: return False
    if t.get('area') == 'yes': return False
    if hw == 'service' and not (t.get('name') or t.get('service') == 'alley'): return False
    mv = t.get('motor_vehicle') or t.get('vehicle')
    if t.get('access') in ('private', 'no') and mv not in ('yes', 'designated', 'destination', 'permissive'): return False
    if mv in ('no', 'private'): return False
    return True


def oneway(t):
    o = str(t.get('oneway', '')).lower()
    if o in ('yes', '1', 'true'): return 1
    if o == '-1': return -1
    if o in ('no', 'false', '0', 'reversible', 'alternating'): return 0
    if t.get('junction') in ('roundabout', 'circular') or t.get('highway') in ('motorway',): return 1
    return 0


def lanes(t, ow):
    hw = t['highway']; n = num(t.get('lanes'))
    f, b = num(t.get('lanes:forward')), num(t.get('lanes:backward'))
    if ow:
        return int(f or n or (3 if hw == 'motorway' else 1)), 0
    if f or b:
        return int(f or max(1, (n or 2) - (b or 1))), int(b or max(1, (n or 2) - (f or 1)))
    if n: k = max(1, int(n) // 2); return k, k
    return 1, 1


def mph(t):
    v = t.get('maxspeed')
    if v:
        s = num(v)
        if s: return int(round(s if 'mph' in v else s / 1.609))
    return MPH[t['highway']]


def inside_boundary():
    g = json.load(open(BOUNDARY))['features'][0]['geometry']
    lat0, lon0 = json.load(open(SRC))['center']; kx, kz = 111320.0 * math.cos(math.radians(lat0)), 110574.0
    rings = [[((lon - lon0) * kx, -(lat - lat0) * kz) for lon, lat in r] for r in g['coordinates']]
    ring = rings[0]
    def inr(x, z, r):
        yes = False
        for (ax, az), (bx, bz) in zip(r, r[1:]):
            if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax: yes = not yes
        return yes
    # distance to the line (coarse: segment distances), for the KEEP_M margin
    segs = list(zip(ring, ring[1:]))
    def near(x, z):
        if inr(x, z, ring): return True
        for (ax, az), (bx, bz) in segs:
            dx, dz = bx - ax, bz - az; L = dx * dx + dz * dz or 1; u = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / L))
            if math.hypot(x - ax - u * dx, z - az - u * dz) < KEEP_M: return True
        return False
    return near


def build():
    src = json.load(open(SRC))
    xy = dict(zip(src['node_ids'], zip(src['node_xz'][::2], src['node_xz'][1::2])))
    tags = {int(k): v for k, v in src['node_tags'].items()}
    near = inside_boundary()
    ways = [w for w in src['ways'] if drivable(w['t']) and all(i in xy for i in w['n'])]
    ways = [w for w in ways if any(near(*xy[i]) for i in w['n'][::max(1, len(w['n']) // 6)] + [w['n'][-1]])]
    use = collections.Counter(i for w in ways for i in set(w['n']))
    junction = {i for i, c in use.items() if c > 1} | {w['n'][0] for w in ways} | {w['n'][-1] for w in ways}
    # a way that passes through a node twice (a loop) is split there too
    for w in ways:
        seen = set()
        for i in w['n'][1:-1]:
            if i in seen: junction.add(i)
            seen.add(i)
    nid = {}
    def node(i):
        if i not in nid: nid[i] = len(nid)
        return nid[i]
    classes, names = {c: k for k, c in enumerate(CLASSES)}, {}
    edges, way_edges = [], collections.defaultdict(list)  # way id -> [(edge index, first osm node, last osm node)]
    for w in sorted(ways, key=lambda w: w['id']):
        t, ids = w['t'], w['n']
        ow = oneway(t)
        if ow < 0: ids = ids[::-1]
        cuts = [k for k, i in enumerate(ids) if k in (0, len(ids) - 1) or i in junction]
        lf, lb = lanes(t, ow)
        flags = (1 if ow else 0) | (2 if t.get('bridge') not in (None, 'no') else 0) | (4 if t.get('tunnel') not in (None, 'no') else 0) \
            | (8 if t.get('junction') in ('roundabout', 'circular') else 0) | (16 if t['highway'].endswith('_link') else 0)
        name = t.get('name') or t.get('ref')
        if name and name not in names: names[name] = len(names)
        for a, b in zip(cuts, cuts[1:]):
            seg = ids[a:b + 1]
            pts = simplify_line([xy[i] for i in seg], 0.5)
            e = {'a': node(seg[0]), 'b': node(seg[-1]), 'oa': seg[0], 'ob': seg[-1], 'osm': seg, 'pts': pts, 'cls': classes[t['highway']],
                 'name': names[name] if name else -1, 'flags': flags, 'lf': lf, 'lb': lb, 'mph': mph(t),
                 'layer': int(num(t.get('layer')) or 0) if str(t.get('layer', '0')).lstrip('-').replace('.', '').isdigit() else 0,
                 'ca': 0, 'cb': 0, 'way': w['id'],
                 'len': sum(math.dist(p, q) for p, q in zip(pts, pts[1:]))}
            if str(t.get('layer', '')).startswith('-'): e['layer'] = -int(num(t['layer']) or 1)
            way_edges[w['id']].append(len(edges)); edges.append(e)
    npos = [None] * len(nid)
    for i, k in nid.items(): npos[k] = xy[i]
    # ---- junction control
    inc = collections.defaultdict(list)  # node -> [(edge, end 'a'|'b')] for traffic arriving there
    for k, e in enumerate(edges):
        inc[e['b']].append((k, 'b'))
        if not e['flags'] & 1: inc[e['a']].append((k, 'a'))
    deg = collections.Counter()
    for e in edges: deg[e['a']] += 1; deg[e['b']] += 1
    # signals: cluster the signal nodes (35 m, like streets.js), then every junction of degree >= 3 within SIGNAL_M of a
    # cluster's signal nodes is signalised (a signal on a single carriageway node between two junctions counts for both)
    sig = [xy[i] for i, t in tags.items() if t.get('highway') == 'traffic_signals' and i in xy]
    cell = collections.defaultdict(list)
    for p in sig: cell[(int(p[0] // 50), int(p[1] // 50))].append(p)
    def sig_near(x, z, r):
        for gx in (int(x // 50) - 1, int(x // 50), int(x // 50) + 1):
            for gz in (int(z // 50) - 1, int(z // 50), int(z // 50) + 1):
                for p in cell.get((gx, gz), []):
                    if math.hypot(p[0] - x, p[1] - z) < r: return True
        return False
    signal_nodes = set()
    for n, lst in inc.items():
        if deg[n] >= 3 and sig_near(*npos[n], SIGNAL_M): signal_nodes.add(n)
        elif deg[n] >= 2 and any(tags.get(e['ob' if end == 'b' else 'oa'], {}).get('highway') == 'traffic_signals' for k, end in lst for e in [edges[k]]):
            signal_nodes.add(n)
    for n in signal_nodes:
        for k, end in inc[n]: edges[k]['c' + end] = CTL['signal']
    # stops / yields: a tagged node on the edge within STOP_M of the end the traffic arrives at
    for k, e in enumerate(edges):
        for idx, i in enumerate(e['osm']):
            t = tags.get(i); hw = (t or {}).get('highway')
            if hw not in ('stop', 'give_way'): continue
            p = xy[i]; da = math.dist(p, npos[e['a']]); db = math.dist(p, npos[e['b']])
            d = (t.get('direction') or '').lower()
            # direction=forward: met by traffic going the way's own direction, i.e. arriving at b (edges keep way order;
            # reversed oneway=-1 edges are one-way, where only b counts anyway); untagged: the nearer end
            end = 'b' if db <= da else 'a'
            if d in ('forward', 'backward'): end = 'b' if d == 'forward' else 'a'
            if min(da, db) > STOP_M and not d: continue
            if end == 'a' and e['flags'] & 1: continue
            if e['c' + end] == 0: e['c' + end] = CTL['stop'] if hw == 'stop' else CTL['yield']
            if hw == 'stop' and t.get('stop') == 'all':
                for kk, ee in inc[e[end]]: edges[kk]['c' + ee] = CTL['allstop']
    # stop nodes on the junction node itself: they bind every approach only at a 2-way node or when stop=all
    for i, t in tags.items():
        if t.get('highway') not in ('stop', 'give_way') or i not in nid: continue
        n = nid[i]
        for k, end in inc[n]:
            e = edges[k]
            if e['c' + end] == 0 and (t.get('stop') == 'all' or len(inc[n]) <= 2):
                e['c' + end] = CTL['allstop'] if t.get('stop') == 'all' else CTL['stop'] if t['highway'] == 'stop' else CTL['yield']
    # all-way: every approach of a junction (>= 3) a stop
    for n, lst in inc.items():
        if len(lst) >= 3 and all(edges[k]['c' + end] in (CTL['stop'], CTL['allstop']) for k, end in lst):
            for k, end in lst: edges[k]['c' + end] = CTL['allstop']
    # ---- signal phase groups: incoming legs paired by opposite bearing
    def bearing_in(k, end):
        e = edges[k]; pts = e['pts'] if end == 'b' else e['pts'][::-1]
        (x0, z0), (x1, z1) = pts[-1], pts[-2] if len(pts) > 1 else pts[0]
        # walk back ~15 m for a steadier direction
        acc, q = 0, len(pts) - 1
        while q > 0 and acc < 15: acc += math.dist(pts[q], pts[q - 1]); q -= 1
        dx, dz = pts[q][0] - x0, pts[q][1] - z0; L = math.hypot(dx, dz) or 1
        return dx / L, dz / L  # from the junction out along the leg
    signals = []
    for n in sorted(signal_nodes):
        legs = [(k, end, bearing_in(k, end)) for k, end in inc[n]]
        legs.sort(key=lambda l: math.atan2(l[2][1], l[2][0]))
        used, groups = set(), []
        for i, (k, end, d) in enumerate(legs):
            if i in used: continue
            used.add(i); g = [k]
            best = min(((d[0] * l[2][0] + d[1] * l[2][1], j) for j, l in enumerate(legs) if j not in used), default=None)
            if best and best[0] < -0.82: used.add(best[1]); g.append(legs[best[1]][0])
            groups.append(g)
        signals.append((n, groups))
    # ---- restrictions (via a node)
    res = []
    for r in src['restrictions']:
        if r.get('conditional') or r['via_node'] is None or r['via_node'] not in nid: continue
        v = nid[r['via_node']]
        kind = 1 if r['r'].startswith('only_') else 0 if r['r'].startswith('no_') else None
        if kind is None: continue
        fe = [k for w in r['from'] for k in way_edges.get(w, []) if v in (edges[k]['a'], edges[k]['b'])]
        te = [k for w in r['to'] for k in way_edges.get(w, []) if v in (edges[k]['a'], edges[k]['b'])]
        for f in fe:
            for t in te: res.append((f, v, t, kind))
    return src, npos, edges, names, signals, res


def components(nn, edges):
    """weakly connected components (sizes) and the largest strongly connected component's share of nodes"""
    parent = list(range(nn))
    def find(x):
        while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]
        return x
    for e in edges: parent[find(e['a'])] = find(e['b'])
    sizes = collections.Counter(find(i) for i in range(nn))
    # strongly connected: iterative Tarjan
    adj = collections.defaultdict(list)
    for e in edges:
        adj[e['a']].append(e['b'])
        if not e['flags'] & 1: adj[e['b']].append(e['a'])
    index, low, on, st, out, cnt = {}, {}, set(), [], [], [0]
    for s in range(nn):
        if s in index: continue
        work = [(s, 0)]
        while work:
            v, i = work.pop()
            if i == 0: index[v] = low[v] = cnt[0]; cnt[0] += 1; st.append(v); on.add(v)
            nbrs = adj[v]
            if i < len(nbrs):
                work.append((v, i + 1)); w = nbrs[i]
                if w not in index: work.append((w, 0))
                elif w in on: low[v] = min(low[v], index[w])
                continue
            for w in nbrs:
                if w in on and index[w] > index[v]: low[v] = min(low[v], low[w])
            if low[v] == index[v]:
                comp = []
                while True:
                    w = st.pop(); on.discard(w); comp.append(w)
                    if w == v: break
                out.append(len(comp))
            if work: u = work[-1][0]; low[u] = min(low[u], low[v])
    return sorted(sizes.values(), reverse=True), sorted(out, reverse=True)


def route(npos, edges, names, a, b, restr=()):
    """fastest path between the junctions nearest a and b (seconds at the edges' speeds), honouring one-ways"""
    adj, into = collections.defaultdict(list), set()
    for k, e in enumerate(edges):
        t = e['len'] / (e['mph'] * 0.447)
        adj[e['a']].append((e['b'], t, k)); into.add(e['b'])
        if not e['flags'] & 1: adj[e['b']].append((e['a'], t, k)); into.add(e['a'])
    # start at the nearest junction one can leave, end at the nearest one can reach (a motorway end is one or the other)
    na = min(adj, key=lambda i: math.dist(npos[i], a)); nb = min(into, key=lambda i: math.dist(npos[i], b))
    dist, prev, pq = {na: 0}, {}, [(0, na)]
    while pq:
        d, v = heapq.heappop(pq)
        if v == nb: break
        if d > dist[v]: continue
        for w, t, k in adj[v]:
            if d + t < dist.get(w, 1e18): dist[w] = d + t; prev[w] = (v, k); heapq.heappush(pq, (d + t, w))
    if nb not in dist: return None
    path, v = [], nb
    while v != na: v, k = prev[v]; path.append(k)
    path.reverse()
    inv = {i: n for n, i in names.items()}
    seq = []
    for k in path:
        n = inv.get(edges[k]['name'], '(unnamed)')
        if not seq or seq[-1] != n: seq.append(n)
    return {'seconds': round(dist[nb]), 'metres': round(sum(edges[k]['len'] for k in path)), 'edges': len(path), 'via': seq}


def write(src, npos, edges, names, signals, res, path):
    dm = lambda v: int(round(v * 10))
    nodes = [dm(v) for p in npos for v in p]
    E, G = [], []
    for e in edges:
        inner = e['pts'][1:-1]
        E += [e['a'], e['b'], e['cls'], e['name'], e['flags'], e['lf'], e['lb'], e['mph'], e['layer'], e['ca'], e['cb'], len(inner)]
        px, pz = dm(npos[e['a']][0]), dm(npos[e['a']][1])
        for x, z in inner:
            qx, qz = dm(x), dm(z); G += [qx - px, qz - pz]; px, pz = qx, qz
    S = []
    for n, groups in signals:
        S += [n, len(groups)]
        for g in groups: S += [len(g)] + g
    R = [v for r in res for v in r]
    out = {'v': 1, 'frame': 'weha-town', 'units': {'xz': 'dm', 'speed': 'mph'}, 'osm_date': src.get('osm_date'),
           'credits': ['© OpenStreetMap contributors (ODbL)'], 'edge_fields': ['a', 'b', 'cls', 'name', 'flags', 'lanes_fwd', 'lanes_back', 'mph', 'layer', 'ctl_a', 'ctl_b', 'npts'],
           'classes': CLASSES, 'names': [n for n, _ in sorted(names.items(), key=lambda kv: kv[1])],
           'nodes': nodes, 'edges': E, 'geom': G, 'signals': S, 'restrictions': R}
    with open(path, 'w') as f: json.dump(out, f, separators=(',', ':'), ensure_ascii=False)
    return out


PLACES = {  # town metres: junctions used for the route sanity checks
    'Center (Farmington Ave / Main St)': (1289, 62), 'Bishops Corner (Albany Ave / N Main St)': (851, -2564),
    'Elmwood (New Britain Ave / S Main St)': (1157, 3418), 'I-84 at the west town line': (-641, 3915),
    'Farmington Ave / Prospect Ave': (3420, -335), 'Albany Ave / Mountain Rd': (-742, -2741), 'Park Rd / Prospect Ave': (3529, 677),
    'I-84 at the east town line': (3663, 1387)}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', default=OUT); ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    src, npos, edges, names, signals, res = build()
    weak, strong = components(len(npos), edges)
    deg = collections.Counter()
    for e in edges: deg[e['a']] += 1; deg[e['b']] += 1
    dead = [n for n in range(len(npos)) if deg[n] == 1]
    # a dead end within 3 m of another edge that it does not join: a topology fault (a dangling end)
    cell = collections.defaultdict(list)
    for k, e in enumerate(edges):
        for p, q in zip(e['pts'], e['pts'][1:]):
            for gx in range(int(min(p[0], q[0]) // 20), int(max(p[0], q[0]) // 20) + 1):
                for gz in range(int(min(p[1], q[1]) // 20), int(max(p[1], q[1]) // 20) + 1): cell[(gx, gz)].append((k, p, q))
    def dseg(x, z, p, q):
        dx, dz = q[0] - p[0], q[1] - p[1]; L = dx * dx + dz * dz or 1; u = max(0, min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / L))
        return math.hypot(x - p[0] - u * dx, z - p[1] - u * dz)
    dangling = 0
    for n in dead:
        x, z = npos[n]
        if any(n not in (edges[k]['a'], edges[k]['b']) and edges[k]['layer'] == 0 and not edges[k]['flags'] & 6 and dseg(x, z, p, q) < 3 for k, p, q in cell[(int(x // 20), int(z // 20))]): dangling += 1
    ctl = collections.Counter(c for e in edges for c in (e['ca'], e['cb']) if c)
    stats = {'nodes': len(npos), 'edges': len(edges), 'km': round(sum(e['len'] for e in edges) / 1000, 1),
             'oneway_edges': sum(1 for e in edges if e['flags'] & 1), 'bridges': sum(1 for e in edges if e['flags'] & 2),
             'ramps': sum(1 for e in edges if e['flags'] & 16), 'weak_components': len(weak), 'largest_weak': weak[0],
             'strong_components': len(strong), 'largest_strong': strong[0], 'dead_ends': len(dead), 'dangling_ends': dangling,
             'signal_junctions': len(signals), 'controls': {k: ctl[v] for k, v in CTL.items()}, 'restrictions': len(res)}
    print(json.dumps(stats))
    print('weak component sizes (top 8):', weak[:8], ' strong (top 8):', strong[:8])
    places = list(PLACES.items())
    for (na, pa), (nb, pb) in [(places[0], places[1]), (places[1], places[0]), (places[0], places[2]), (places[3], places[7]),
                               (places[2], places[4]), (places[5], places[6]), (places[2], places[1])]:
        r = route(npos, edges, names, pa, pb)
        print(f'route {na} -> {nb}:', r and f"{r['metres']} m, {r['seconds'] // 60} min {r['seconds'] % 60} s, via {' > '.join(r['via'][:12])}")
    if a.dry: return
    out = write(src, npos, edges, names, signals, res, a.out)
    out['stats'] = stats
    with open(a.out, 'w') as f: json.dump(out, f, separators=(',', ':'), ensure_ascii=False)
    import gzip
    raw = open(a.out, 'rb').read()
    print(f'wrote {os.path.relpath(a.out, ROOT)}: {len(raw) // 1024} KB, {len(gzip.compress(raw)) // 1024} KB gzip')


if __name__ == '__main__':
    main()
