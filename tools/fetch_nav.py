#!/usr/bin/env python3
"""The drivable road network of West Hartford with OSM node ids and full tags: the source for tools/build_nav.py (the
car graph) and tools/town_roads.py (junction-true road geometry for the renderer).

  python3 tools/fetch_nav.py [--date 2026-12-05T08:25:00Z] [--save-raw DL/nav.json]   # one Overpass query by bbox
  python3 -I tools/fetch_nav.py --raw DL/nav.json                                   # re-extract a saved download

The bbox and projection are the town bake's (data/weha-town.json: same Proj as tools/fetch_campus.py, centre = bbox
centre), so everything lines up with the tiles. --date asks Overpass for the map as it was then (attic data): the
committed extract uses the moment data/weha-town.json was baked, so the two agree way for way. A saved download is
untrusted data: keep it outside the repo and read it with python3 -I.

One query (by bbox only):
  way[highway ~ motorway|trunk|primary|secondary|tertiary (and their _link ramps)|unclassified|residential|
      living_street|service|road|busway]          with every node they use (positions and tags)
  node[highway ~ traffic_signals|stop|give_way|crossing|mini_roundabout|turning_circle|turning_loop|motorway_junction]
  node[crossing=traffic_signals]
  relation[type=restriction]                       (turn restrictions: from / via / to)

Output data/weha-town-nav-osm.json (town-local metres, +x east, +z south; x/z at 1 mm):
  {"v": 1, "name", "center": [lat, lon], "bbox": [s, w, n, e], "osm_date": iso or null, "credits": [...],
   "node_ids": [id, ...], "node_xz": [x, z, ...],           every node a kept way uses, plus the control nodes
   "node_tags": {"id": {highway, crossing, traffic_signals, direction, stop, ref, name, barrier, ...}},  (tagged ones only)
   "ways": [{"id", "t": {kept tags}, "n": [node id, ...]}, ...],
   "restrictions": [{"id", "r": restriction value, "from": [way], "via_node": id | null, "via_ways": [way],
                     "to": [way], "except": str?}, ...]}
Kept way tags: highway, name, ref, oneway, junction, lanes (+ :forward / :backward / :both_ways), turn:lanes (+ :forward /
:backward), maxspeed (+ :forward / :backward), bridge, tunnel, layer, access, motor_vehicle, vehicle, service, width,
area, covered. Nothing is simplified or dropped here: build_nav.py and town_roads.py decide.

Standard library only. Generic User-Agent, a polite retry.
"""
import argparse, json, os, sys, time, urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from fetch_campus import Proj, http, OVERPASS  # noqa: E402  (same projection and request helper as the bake)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'weha-town-nav-osm.json')
TOWN = os.path.join(ROOT, 'data', 'weha-town.json')
# The town bake's projection origin. data/weha-town.json stores its centre rounded to 6 decimals (41.762585, -72.757333),
# but the bake projected with the unrounded bbox centre, ~5 cm away; this is that centre, recovered by fitting 22k road
# vertices of data/weha-town.json (residual: the file's 0.1 m rounding). With it town_roads.py reproduces the baked roads.
ORIGIN = (41.7625854, -72.7573328)
CAR = ('motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary', 'primary_link', 'secondary', 'secondary_link',
       'tertiary', 'tertiary_link', 'unclassified', 'residential', 'living_street', 'service', 'road', 'busway')
CONTROL = ('traffic_signals', 'stop', 'give_way', 'crossing', 'mini_roundabout', 'turning_circle', 'turning_loop', 'motorway_junction')
WAY_TAGS = ('highway', 'name', 'ref', 'oneway', 'junction', 'lanes', 'lanes:forward', 'lanes:backward', 'lanes:both_ways',
            'turn:lanes', 'turn:lanes:forward', 'turn:lanes:backward', 'maxspeed', 'maxspeed:forward', 'maxspeed:backward',
            'bridge', 'tunnel', 'layer', 'access', 'motor_vehicle', 'vehicle', 'service', 'width', 'area', 'covered')
NODE_TAGS = ('highway', 'crossing', 'traffic_signals', 'traffic_signals:direction', 'direction', 'stop', 'give_way',
             'ref', 'name', 'barrier', 'access', 'motor_vehicle', 'railway')


def query(s, w, n, e, date=None):
    b = f'{s},{w},{n},{e}'
    head = f'[out:json][timeout:300]' + (f'[date:"{date}"]' if date else '')
    q = f"""{head};
way["highway"~"^({'|'.join(CAR)})$"]({b})->.w;
.w out body qt;
node(w.w)->.wn;
(
  .wn;
  node["highway"~"^({'|'.join(CONTROL)})$"]({b});
  node["crossing"="traffic_signals"]({b});
);
out body qt;
relation["type"="restriction"]({b});
out body qt;"""
    print('Overpass: one query for the drivable network' + (f' as of {date}' if date else '') + ' ...', flush=True)
    return http(OVERPASS, urllib.parse.urlencode({'data': q}).encode(), timeout=360, tries=3, wait=30)


def extract(osm, proj, bbox, date):
    ways, nodes, rels = [], {}, []
    for el in osm['elements']:
        if el['type'] == 'way': ways.append(el)
        elif el['type'] == 'node': nodes[el['id']] = el
        elif el['type'] == 'relation': rels.append(el)
    out_ways = []
    for w in ways:
        t = w.get('tags') or {}
        if t.get('highway') not in CAR or len(w.get('nodes', [])) < 2: continue
        out_ways.append({'id': w['id'], 't': {k: t[k] for k in WAY_TAGS if k in t}, 'n': w['nodes']})
    used = {i for w in out_ways for i in w['n']}
    keep = sorted(i for i, el in nodes.items() if i in used or (el.get('tags') or {}).get('highway') in CONTROL
                  or (el.get('tags') or {}).get('crossing') == 'traffic_signals')
    missing = used - set(nodes)
    if missing: print(f'WARNING: {len(missing)} way nodes missing from the download', file=sys.stderr)
    xz, tags = [], {}
    for i in keep:
        el = nodes[i]
        x, z = proj(el['lat'], el['lon'])
        xz += [round(x, 3), round(z, 3)]
        t = {k: v for k, v in (el.get('tags') or {}).items() if k in NODE_TAGS}
        if t: tags[str(i)] = t
    res = []
    for r in rels:
        t = r.get('tags') or {}
        kind = t.get('restriction') or t.get('restriction:motorcar') or t.get('restriction:conditional', '').split('@')[0].strip()
        if not kind: continue
        m = r.get('members', [])
        via = [x for x in m if x.get('role') == 'via']
        rec = {'id': r['id'], 'r': kind,
               'from': [x['ref'] for x in m if x.get('role') == 'from' and x['type'] == 'way'],
               'via_node': next((x['ref'] for x in via if x['type'] == 'node'), None),
               'via_ways': [x['ref'] for x in via if x['type'] == 'way'],
               'to': [x['ref'] for x in m if x.get('role') == 'to' and x['type'] == 'way']}
        if 'restriction:conditional' in t and 'restriction' not in t: rec['conditional'] = t['restriction:conditional']
        if t.get('except'): rec['except'] = t['except']
        if rec['from'] and rec['to']: res.append(rec)
    return {'v': 1, 'name': 'weha-town', 'center': [round(proj.lat0, 6), round(proj.lon0, 6)], 'bbox': bbox,
            'osm_date': date, 'fetched': time.strftime('%Y-%m-%d'), 'credits': ['© OpenStreetMap contributors (ODbL)'],
            'node_ids': keep, 'node_xz': xz, 'node_tags': tags, 'ways': out_ways, 'restrictions': res}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--bbox', help='south,west,north,east (default: the bbox of data/weha-town.json)')
    ap.add_argument('--date', help='ISO time: the map as it was then (Overpass attic data)')
    ap.add_argument('--save-raw', help='also write the raw Overpass JSON here (outside the repo)')
    ap.add_argument('--raw', help='read a saved Overpass JSON instead of querying (run with python3 -I)')
    ap.add_argument('--out', default=OUT)
    a = ap.parse_args()
    town = json.load(open(TOWN))
    bbox = [float(v) for v in a.bbox.split(',')] if a.bbox else town['bbox']
    s, w, n, e = bbox
    proj = Proj(*ORIGIN) if not a.bbox else Proj((s + n) / 2, (w + e) / 2)
    if [round(proj.lat0, 6), round(proj.lon0, 6)] != town['center'] and not a.bbox: raise SystemExit('origin does not match data/weha-town.json')
    if a.raw:
        osm = json.load(open(a.raw))
    else:
        osm = query(s, w, n, e, a.date)
        if a.save_raw:
            with open(a.save_raw, 'w') as f: json.dump(osm, f)
    data = extract(osm, proj, bbox, a.date or osm.get('osm3s', {}).get('timestamp_osm_base'))
    with open(a.out, 'w') as f: json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
    import collections
    cls = collections.Counter(w['t']['highway'] for w in data['ways'])
    ctl = collections.Counter(t.get('highway') or 'crossing=' + t.get('crossing', '') for t in data['node_tags'].values())
    print(f'wrote {os.path.relpath(a.out)} ({os.path.getsize(a.out) // 1024} KB): {len(data["ways"])} ways, '
          f'{len(data["node_ids"])} nodes, {len(data["restrictions"])} restrictions; classes {dict(cls)}; nodes {dict(ctl)}')


if __name__ == '__main__':
    main()
