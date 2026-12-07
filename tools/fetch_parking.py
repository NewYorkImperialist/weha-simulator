#!/usr/bin/env python3
"""Parking lots, aisles and mapped stalls of West Hartford from OpenStreetMap: the outline source for tools/town_parking.py.

  python3 tools/fetch_parking.py [--save-raw DL/parking.json]   # one Overpass query by the town bake's bbox
  python3 -I tools/fetch_parking.py --raw DL/parking.json       # re-extract a saved download

Same bbox and projection as tools/fetch_nav.py (the town bake's, data/weha-town.json), so everything lines up with the
tiles. A saved download is untrusted data: keep it outside the repo and read it with python3 -I.

One query (by bbox only, with geometry):
  way / relation[amenity=parking]          surface lots (multi-storey and underground ones are kept, tagged, and skipped
                                           by town_parking.py: those are buildings)
  way[highway=service][service=parking_aisle]
  way / node[amenity=parking_space]        (few are mapped)

Output data/weha-town-parking-osm.json (town-local metres, +x east, +z south; 0.1 m):
  {"v": 1, "name", "center", "bbox", "osm_date", "fetched", "credits",
   "lots":   [{"id": "w123" | "r123", "t": {kept tags}, "rings": [[outer x, z, ...], [inner ...], ...]}, ...],
             (a multipolygon relation becomes one record per outer ring, each with the inner rings inside it)
   "aisles": [{"id", "t", "p": [x, z, ...]}, ...],
   "spaces": [{"id", "t", "rings"} | {"id", "t", "p": [x, z]}, ...]}
Kept tags: amenity, parking, parking_space, access, name, surface, capacity, fee, operator, layer, building, service,
oneway, orientation.

Standard library only. Generic User-Agent, a polite retry.
"""
import argparse, json, os, sys, time, urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from fetch_campus import Proj, http, OVERPASS  # noqa: E402
from fetch_nav import ORIGIN, TOWN  # noqa: E402  (the bake's fitted projection origin)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'weha-town-parking-osm.json')
TAGS = ('amenity', 'parking', 'parking_space', 'access', 'name', 'surface', 'capacity', 'fee', 'operator', 'layer',
        'building', 'service', 'oneway', 'orientation')


def query(s, w, n, e):
    b = f'{s},{w},{n},{e}'
    q = f"""[out:json][timeout:300];
(
  way["amenity"="parking"]({b});
  relation["amenity"="parking"]({b});
  way["highway"="service"]["service"="parking_aisle"]({b});
  way["amenity"="parking_space"]({b});
  node["amenity"="parking_space"]({b});
);
out tags geom qt;"""
    print('Overpass: one query for parking lots, aisles and spaces ...', flush=True)
    return http(OVERPASS, urllib.parse.urlencode({'data': q}).encode(), timeout=360, tries=3, wait=30)


def stitch(parts):
    """join way geometries (lists of (lat, lon)) end to end into closed rings"""
    parts = [list(p) for p in parts if len(p) >= 2]
    rings = []
    while parts:
        r = parts.pop(0)
        changed = True
        while r[0] != r[-1] and changed:
            changed = False
            for i, p in enumerate(parts):
                if p[0] == r[-1]: r += p[1:]
                elif p[-1] == r[-1]: r += p[::-1][1:]
                elif p[-1] == r[0]: r = p + r[1:]
                elif p[0] == r[0]: r = p[::-1] + r[1:]
                else: continue
                parts.pop(i); changed = True; break
        if r[0] == r[-1] and len(r) >= 4: rings.append(r)
    return rings


def area2(r):
    return sum(r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1] for i in range(len(r) - 1)) / 2


def inside(pt, r):
    x, z = pt; c = False
    for i in range(len(r) - 1):
        (ax, az), (bx, bz) = r[i], r[i + 1]
        if (az > z) != (bz > z) and x < ax + (z - az) / (bz - az) * (bx - ax): c = not c
    return c


def extract(osm, proj, bbox, date):
    P = lambda g: [proj(q['lat'], q['lon']) for q in g]
    flat = lambda pts: [round(v, 1) for p in pts for v in p]
    tags = lambda el: {k: v for k, v in (el.get('tags') or {}).items() if k in TAGS}
    lots, aisles, spaces = [], [], []
    for el in osm['elements']:
        t = el.get('tags') or {}
        if el['type'] == 'node':
            if t.get('amenity') == 'parking_space': spaces.append({'id': f'n{el["id"]}', 't': tags(el), 'p': flat([proj(el['lat'], el['lon'])])})
            continue
        if el['type'] == 'way':
            g = P(el.get('geometry') or [])
            if len(g) < 2: continue
            if t.get('highway') == 'service' and t.get('service') == 'parking_aisle': aisles.append({'id': f'w{el["id"]}', 't': tags(el), 'p': flat(g)}); continue
            if g[0] != g[-1] or len(g) < 4: continue
            rec = {'id': f'w{el["id"]}', 't': tags(el), 'rings': [flat(g)]}
            (spaces if t.get('amenity') == 'parking_space' else lots).append(rec)
            continue
        if el['type'] == 'relation' and t.get('amenity') == 'parking':
            outer = stitch([[tuple(v) for v in P(m.get('geometry') or [])] for m in el.get('members', []) if m['type'] == 'way' and m.get('role') in ('outer', '')])
            inner = stitch([[tuple(v) for v in P(m.get('geometry') or [])] for m in el.get('members', []) if m['type'] == 'way' and m.get('role') == 'inner'])
            for o in outer:
                hs = [h for h in inner if inside(h[0], o)]
                lots.append({'id': f'r{el["id"]}', 't': tags(el), 'rings': [flat(o)] + [flat(h) for h in hs]})
    return {'v': 1, 'name': 'weha-town', 'center': [round(proj.lat0, 6), round(proj.lon0, 6)], 'bbox': bbox,
            'osm_date': date, 'fetched': time.strftime('%Y-%m-%d'), 'credits': ['© OpenStreetMap contributors (ODbL)'],
            'lots': lots, 'aisles': aisles, 'spaces': spaces}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--save-raw', help='also write the raw Overpass JSON here (outside the repo)')
    ap.add_argument('--raw', help='read a saved Overpass JSON instead of querying (run with python3 -I)')
    ap.add_argument('--out', default=OUT)
    a = ap.parse_args()
    town = json.load(open(TOWN))
    bbox = town['bbox']; s, w, n, e = bbox
    proj = Proj(*ORIGIN)
    if [round(proj.lat0, 6), round(proj.lon0, 6)] != town['center']: raise SystemExit('origin does not match data/weha-town.json')
    if a.raw: osm = json.load(open(a.raw))
    else:
        osm = query(s, w, n, e)
        if a.save_raw:
            with open(a.save_raw, 'w') as f: json.dump(osm, f)
    data = extract(osm, proj, bbox, osm.get('osm3s', {}).get('timestamp_osm_base'))
    with open(a.out, 'w') as f: json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
    import collections
    kinds = collections.Counter(l['t'].get('parking', '(untagged)') for l in data['lots'])
    print(f'wrote {os.path.relpath(a.out)} ({os.path.getsize(a.out) // 1024} KB): {len(data["lots"])} lot rings {dict(kinds)}, '
          f'{len(data["aisles"])} aisles, {len(data["spaces"])} spaces')


if __name__ == '__main__':
    main()
