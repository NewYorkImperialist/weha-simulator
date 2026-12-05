#!/usr/bin/env python3
"""Keep baked features that fall within a municipal GeoJSON boundary.

The town bake uses a rectangular Overpass request for reliability; this pass
removes features outside the target municipality. Line features are retained
only when their midpoint falls inside the boundary, so boundary-crossing ways
may extend a short distance past the line.
"""
import json, math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def main():
    if len(sys.argv) != 4:
        raise SystemExit('usage: clip_to_boundary.py DATA.json BOUNDARY.geojson OUTPUT.json')
    data_path, boundary_path, out_path = sys.argv[1:]
    data = json.load(open(data_path))
    boundary = json.load(open(boundary_path))
    geom = boundary['features'][0]['geometry']
    if geom['type'] != 'Polygon': raise SystemExit('expected a Polygon boundary')
    rings = []
    lat0, lon0 = data['center']
    kx, kz = 111320.0 * math.cos(math.radians(lat0)), 110574.0
    for ring in geom['coordinates']:
        rings.append([((lon-lon0)*kx, -(lat-lat0)*kz) for lon, lat in ring])
    def in_ring(x, z, ring):
        yes = False
        for (ax, az), (bx, bz) in zip(ring, ring[1:]):
            if (az > z) != (bz > z) and x < (bx-ax)*(z-az)/(bz-az)+ax: yes = not yes
        return yes
    def inside(x, z): return in_ring(x, z, rings[0]) and not any(in_ring(x,z,r) for r in rings[1:])
    def points(flat): return list(zip(flat[::2], flat[1::2]))
    def center(ps): return (sum(x for x,_ in ps)/len(ps), sum(z for _,z in ps)/len(ps)) if ps else (0,0)
    def ring_center(flat): return center(points(flat))
    before = {k:len(data.get(k,[])) for k in ('buildings','paths','areas')}
    if 'buildings' in data:
        data['buildings'] = [b for b in data['buildings'] if b.get('rings') and inside(*ring_center(b['rings'][0]))]
    def in_path(p):
        ps = points(p)
        return len(ps) >= 2 and inside(*center(ps))
    if 'paths' in data: data['paths'] = [p for p in data['paths'] if in_path(p['p'])]
    if 'areas' in data: data['areas'] = [a for a in data['areas'] if a.get('rings') and inside(*ring_center(a['rings'][0]))]
    if 'trees' in data:
        old_trees = points(data['trees'])
        data['trees'] = [v for x,z in old_trees if inside(x,z) for v in (x,z)]
    if 'nodes' in data:
        for key, flat in list(data['nodes'].items()):
            ps = points(flat)
            data['nodes'][key] = [v for x,z in ps if inside(x,z) for v in (x,z)]
        dirs = data.get('signals_dir', [])
        data['signals_dir'] = [v for x,z,d in zip(dirs[::3], dirs[1::3], dirs[2::3]) if inside(x,z) for v in (x,z,d)]
        for key in ('crossings','sidewalks'):
            data[key] = [p for p in data.get(key,[]) if in_path(p)]
        data['roads'] = [r for r in data.get('roads',[]) if in_path(r['p'])]
    data['credits'] = list(dict.fromkeys(data.get('credits', []) + ['Municipal boundary: CTDOT / CTDEEP / OPM / Councils of Government']))
    data['boundary'] = 'West Hartford municipal boundary; centroid filtered from rectangular source query'
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path,'w') as f: json.dump(data,f,separators=(',',':'),ensure_ascii=False)
    print('before',before,'after',{'buildings':len(data.get('buildings',[])),'paths':len(data.get('paths',[])),'areas':len(data.get('areas',[])),'trees':len(data.get('trees',[]))//2})

if __name__ == '__main__': main()
