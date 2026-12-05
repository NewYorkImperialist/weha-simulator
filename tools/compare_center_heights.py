#!/usr/bin/env python3
"""Check tools/town_heights.py against the Center's 2016 LiDAR heights (data/weha.json).

  python3 tools/compare_center_heights.py [--orig PRE_LIDAR_weha.json]

Uses the strict CT->OSM joins of export_town_tiles.py (mutual nearest centroid < 2 m), so each pair is one OSM building
and one CT footprint. With --orig (a copy of data/weha.json from before lidar_heights.py ran), only Center buildings
whose h was changed by the LiDAR pass are compared; without it, every matched Center building is (some are guesses).
"""
import argparse, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from export_town_tiles import semantic_joins  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def pct(v, q):
    v = sorted(v); return v[min(len(v) - 1, int(round(q / 100 * (len(v) - 1))))]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--orig'); a = ap.parse_args()
    town = json.load(open(os.path.join(ROOT, 'data', 'weha-town.json')))
    ct = json.load(open(os.path.join(ROOT, 'data', 'weha-town-buildings-2023.json')))
    weha = {b['id']: b for b in json.load(open(os.path.join(ROOT, 'data', 'weha.json')))['buildings']}
    orig = {b['id']: b for b in json.load(open(a.orig))['buildings']} if a.orig else None
    joins = semantic_joins(town['buildings'], ct['buildings'])
    pairs = []
    for b in ct['buildings']:
        o = joins.get(b['id'])
        if not o or o['id'] not in weha or b.get('height_source') != 'ct3d-2023': continue
        w = weha[o['id']]
        if orig is not None and (o['id'] not in orig or orig[o['id']]['h'] == w['h']): continue
        pairs.append((b, w))
    d = [b['h'] - w['h'] for b, w in pairs]; ad = [abs(x) for x in d]
    print(f'{len(pairs)} Center buildings (strict joins, CT measured{", LiDAR-2016 measured in weha.json" if orig else ""})')
    if not d: return
    print(f'h(ct3d-2023) - h(weha.json): median {pct(d, 50):+.2f} m; |diff| median {pct(ad, 50):.2f} m, p90 {pct(ad, 90):.2f} m, p95 {pct(ad, 95):.2f} m')
    rs = [(b.get('roof'), w.get('roof')) for b, w in pairs if w.get('roof') and b.get('roof_shape')]
    if rs:
        agree = sum(1 for x, y in rs if x == y)
        print(f'roof shape agreement where both are set: {agree}/{len(rs)} ({agree / len(rs) * 100:.0f} %)')
        from collections import Counter
        print('  (ct roof_shape, weha roof):', Counter((b.get('roof_shape'), w.get('roof')) for b, w in pairs if w.get('roof')).most_common(8))
    print('largest differences:')
    for b, w in sorted(pairs, key=lambda p: -abs(p[0]['h'] - p[1]['h']))[:12]:
        print(f"  {w['id']:>12} {(w.get('name') or '')[:30]:30s} weha {w['h']:5.1f}  ct3d {b['h']:5.1f}  cover {b.get('height_cover')}")

if __name__ == '__main__': main()
