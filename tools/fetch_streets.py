#!/usr/bin/env python3
"""Street furniture for one baked place: crossings, signals, lamps, signs, benches, bins, hydrants, sidewalks.

  python3 tools/fetch_streets.py                      # West Hartford (the bbox below) -> data/weha-streets.json
  python3 tools/fetch_streets.py --name x --bbox s,w,n,e

One Overpass query. Everything is projected exactly like tools/fetch_campus.py (same Proj, centre = bbox centre), so
it lines up with data/<name>.json. Output (local metres, +x east, +z south, rounded to 0.1 m):

  {"v": 1, "name": ..., "center": [lat, lon],
   "nodes": {"crossing": [x, z, ...], "signals": [...], "lamp": [...], "stop": [...], "bus_stop": [...],
             "bench": [...], "bin": [...], "bike": [...], "post_box": [...], "hydrant": [...]},
   "signals_dir": [x, z, d, ...]   (signals with direction=forward/backward: d = +1 / -1, else 0)
   "crossings": [[x0, z0, x1, z1, ...], ...]       footway=crossing ways (unmarked crossings are left out)
   "sidewalks": [[...], ...]                       footway=sidewalk ways
   "roads": [{"n": name, "k": highway, "l": lanes, "p": [...]}, ...]   named car roads (for lamp rows and signals)}

Standard library only. Generic User-Agent, a polite retry.
"""
import argparse, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_campus import Proj, http, OVERPASS, OUT  # same projection and the same polite request helper

import urllib.parse

BBOX = (41.7530, -72.7550, 41.7700, -72.7290)
UNMARKED = {'unmarked', 'no', 'informal'}
CAR = 'primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|residential|unclassified|living_street|service'


def query(s, w, n, e):
    b = f'{s},{w},{n},{e}'
    q = f"""[out:json][timeout:90];
(
  node["highway"~"^(crossing|traffic_signals|street_lamp|stop|bus_stop)$"]({b});
  node["amenity"~"^(bench|waste_basket|bicycle_parking|post_box)$"]({b});
  node["emergency"="fire_hydrant"]({b});
  way["footway"~"^(crossing|sidewalk)$"]({b});
  way["highway"~"^({CAR})$"]["name"]({b});
);
out body;
>;
out skel qt;"""
    print('Overpass: one query for street furniture ...', flush=True)
    return http(OVERPASS, urllib.parse.urlencode({'data': q}).encode(), tries=3, wait=20)


def r1(v): return round(v, 1)


def bake(osm, proj, name):
    nodes, ways = {}, []
    out = {k: [] for k in ('crossing', 'signals', 'lamp', 'stop', 'bus_stop', 'bench', 'bin', 'bike', 'post_box', 'hydrant')}
    sig_dir = []
    for el in osm['elements']:
        if el['type'] == 'way': ways.append(el); continue
        if el['type'] != 'node': continue
        x, z = proj(el['lat'], el['lon'])
        nodes[el['id']] = (x, z)
        t = el.get('tags') or {}
        hw, am = t.get('highway'), t.get('amenity')
        key = {'crossing': 'crossing', 'traffic_signals': 'signals', 'street_lamp': 'lamp', 'stop': 'stop', 'bus_stop': 'bus_stop'}.get(hw) \
            or {'bench': 'bench', 'waste_basket': 'bin', 'bicycle_parking': 'bike', 'post_box': 'post_box'}.get(am) \
            or ('hydrant' if t.get('emergency') == 'fire_hydrant' else None)
        if not key: continue
        if key == 'crossing' and t.get('crossing') in UNMARKED: continue  # no paint on the road
        out[key] += [r1(x), r1(z)]
        if key == 'signals':
            d = (t.get('traffic_signals:direction') or t.get('direction') or '').lower()
            sig_dir += [r1(x), r1(z), 1 if d == 'forward' else -1 if d == 'backward' else 0]
    crossings, sidewalks, roads = [], [], []
    for w in ways:
        t = w.get('tags') or {}
        p = [r1(v) for i in w['nodes'] if i in nodes for v in nodes[i]]
        if len(p) < 4: continue
        if t.get('footway') == 'crossing':
            if t.get('crossing') not in UNMARKED: crossings.append(p)
        elif t.get('footway') == 'sidewalk': sidewalks.append(p)
        elif t.get('highway') and t.get('name'):
            r = {'n': t['name'], 'k': t['highway'], 'p': p}
            try: r['l'] = int(str(t.get('lanes', '')).split(';')[0])
            except ValueError: pass
            if t.get('oneway') == 'yes': r['o'] = 1
            roads.append(r)
    return {'v': 1, 'name': name, 'center': [round(proj.lat0, 6), round(proj.lon0, 6)],
            'credits': ['© OpenStreetMap contributors (ODbL)'],
            'nodes': out, 'signals_dir': sig_dir, 'crossings': crossings, 'sidewalks': sidewalks, 'roads': roads}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--name', default='weha')
    ap.add_argument('--bbox', help='south,west,north,east (default: the West Hartford bbox)')
    a = ap.parse_args()
    s, w, n, e = (float(v) for v in a.bbox.split(',')) if a.bbox else BBOX
    proj = Proj((s + n) / 2, (w + e) / 2)
    data = bake(query(s, w, n, e), proj, a.name)
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, f'{a.name}-streets.json')
    with open(path, 'w') as f: json.dump(data, f, separators=(',', ':'))
    counts = {k: len(v) // 2 for k, v in data['nodes'].items()}
    print(f'wrote {os.path.normpath(path)} ({os.path.getsize(path) // 1024} KB): {counts}, '
          f'{len(data["crossings"])} crossing ways, {len(data["sidewalks"])} sidewalks, {len(data["roads"])} named roads')


if __name__ == '__main__':
    main()
