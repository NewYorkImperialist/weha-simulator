#!/usr/bin/env python3
"""Assessor (CAMA) attributes for every 2023 CT footprint in West Hartford (data/weha-town-buildings-2023.json).

  PY=/path/to/venv/bin/python     # numpy, pyproj, shapely
  $PY -I tools/town_cama.py --cache DIR [--dry]
  python3 tools/export_town_tiles.py

Sources (State of Connecticut, Office of Policy and Management / CT GIS Office; both CC0 1.0 per the CT Geodata
Portal item 82a733423a244c43a9d4bf552954cea9 "Connecticut CAMA and Parcel Layer"; data.ct.gov lists the CAMA table
without a separate licence):
  parcels  https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/ArcGIS/rest/services/Connecticut_CAMA_and_Parcel_Layer/FeatureServer/0
           (2026 collection; West Hartford parcels; only id / location / use fields and geometry are requested)
  CAMA     https://data.ct.gov/resource/ibe8-9i3q  "2026 Connecticut Parcel and CAMA Data" (Socrata), town_id 64 rows whose
           link starts with the West Hartford prefix 82590- (town_id 64 also holds some rows of another town). Only building
           description columns are requested: no owner, mailing or sale fields.
Join: the parcel's CAMA_Link equals the CAMA link. A footprint belongs to the parcel that contains its representative
point (stacked condo parcels with the same outline are merged into one parcel with all their unit records). In each
parcel the N largest footprints get the record (N = CAMA number_of_buildings, at least 1; footprints over 150 m2 in a
condo or apartment parcel also count as main), the rest get an outbuilding class from their area.
The CAMA records describe the main building of the parcel as of the 2025-2026 grand list; the footprints are spring 2023.
"""
import argparse, collections, glob, json, math, os, re, sys, time, urllib.parse, urllib.request

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)
from town_rasters import Frame, BUILDINGS, UA  # noqa: E402

PARCELS = 'https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/ArcGIS/rest/services/Connecticut_CAMA_and_Parcel_Layer/FeatureServer/0'
CAMA = 'https://data.ct.gov/resource/ibe8-9i3q.json'
CAMA_PAGE = 'https://data.ct.gov/d/ibe8-9i3q'
TOWN_PREFIX = '82590-'
COLS = ('pid,link,location,unit,condo_main_id,state_use,state_use_description,style_desc,model,ayb,eyb,stories,'
        'ext_wall1_description,roof_structure_description,roof_cover_description,frame_type_description,occupancy,'
        'number_of_units,number_of_buildings,outbuilding_count,living_area,gross_area_of_primary_building,zone,'
        'grade_desc,condition_description,wall_height')
FIELDS = ('style', 'style_raw', 'year_built', 'stories', 'ext_wall', 'ext_wall_raw', 'roof_cover', 'roof_cover_raw',
          'roof_struct', 'roof_struct_raw', 'land_use', 'land_use_raw', 'units', 'parcel_id', 'lot', 'parcel_bldg', 'cama_n')


def get(url, path):
    if os.path.exists(path): return open(path, 'rb').read()
    for k in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=300) as r: b = r.read()
            with open(path + '.part', 'wb') as f: f.write(b)
            os.replace(path + '.part', path); time.sleep(1.0)
            return b
        except Exception as e:
            print(f'  {e}; retry', file=sys.stderr); time.sleep(5 * 2 ** k)
    raise RuntimeError(url)


def fetch(cache):
    os.makedirs(cache, exist_ok=True)
    q = urllib.parse.urlencode({'$select': COLS, '$where': "town_id='64'", '$limit': 50000, '$order': 'pid,link'})
    rows = [r for r in json.loads(get(f'{CAMA}?{q}', os.path.join(cache, 'cama_2026_town64.json'))) if r.get('link', '').startswith(TOWN_PREFIX)]
    feats, off = [], 0
    while True:
        q = urllib.parse.urlencode({'where': "Town_Name='West Hartford'", 'outFields': 'OBJECTID,Link,CAMA_Link,Parcel_Type,Location,State_Use',
                                    'outSR': 4326, 'orderByFields': 'OBJECTID', 'resultOffset': off, 'resultRecordCount': 2000, 'f': 'geojson'})
        page = json.loads(get(f'{PARCELS}/query?{q}', os.path.join(cache, f'parcels_2026_{off}.geojson')))['features']
        feats += page; off += 2000
        if len(page) < 2000: break
    return rows, feats


# ---- normalisation (raw strings are kept next to each enum) --------------------------------------------------------
def _num(v):
    try: return float(v)
    except (TypeError, ValueError): return None

STYLE = [  # (regex on the lower-case raw style, enum); first match wins
    (r'raised ranch|high ranch', 'raised_ranch'), (r'split|tri-level', 'split_level'), (r'ranch', 'ranch'),
    (r'cape', 'cape'), (r'colonial|salt box|garrison', 'colonial'), (r'tudor', 'tudor'), (r'victorian|queen', 'victorian'),
    (r'antique|old style|mansion', 'old_style'), (r'contemporary|modern', 'contemporary'), (r'cottage|cabin|bungalow', 'cottage'),
    (r'two family|three family|four family|duplex|multi family|family', 'multi_family'), (r'condo', 'condo'),
    (r'apart|stores/apt|multi use aptmnt|elderly|nursing', 'apartments'), (r'church|chapel|synagogue|temple', 'religious'),
    (r'school|classroom|college|univ|library|auditorium|gymnas', 'school_civic'),
    (r'fire|police|post office|government|municipal|telephone|water treat|restroom', 'civic'),
    (r'office|bank|medical|clinic', 'office'),
    (r'retail|store|shop|market|restaurant|fast food|pharmacy|gas w|service station|auto|commercial|mall|plaza|dealer|theater|hotel|motel|club|green house', 'commercial'),
    (r'whse|warehouse|manuf|indust|ind |storage|truck|distribution', 'industrial'),
]
WALL = [(r'vinyl|alum', 'vinyl_aluminum'), (r'asbest', 'asbestos_shingle'), (r'brick', 'brick'), (r'stone|masonry', 'stone'),
        (r'stucco', 'stucco'), (r'hardie|fiber', 'fiber_cement'), (r'shingle', 'wood_shingle'),
        (r'clapboard|wood|cedar|vertical|board|logs|frame|pre-fab', 'wood'), (r'concr|cinder|block|precast|reinf', 'concrete'),
        (r'metal|glass', 'metal_glass')]
ROOFC = [(r'slate', 'slate'), (r'built up|tar|rubber|roll|membrane|epdm|fiberglass', 'flat_membrane'),
         (r'clay|concrete tile|tile', 'tile'), (r'wood', 'wood_shingle'), (r'metal|mtl|tin', 'metal'),
         (r'arch|asphalt|comp|shingle|asbestos|vinyl', 'asphalt_shingle'), (r'solar', 'solar')]
ROOFS = [(r'gable', 'gable'), (r'hip', 'hip'), (r'gambrel', 'gambrel'), (r'flat', 'flat'), (r'salt', 'saltbox'),
         (r'shed', 'shed'), (r'mansard', 'mansard')]

def classify(raw, table, other='other'):
    if not raw: return None
    s = raw.lower()
    for rx, v in table:
        if re.search(rx, s): return v
    return other

def land_use(code, desc):
    d = (desc or '').lower(); c = (code or '').strip()
    if 'vac' in d or 'unbuildable' in d or d in ('forest', 'pasture', 'tillable c', 'prod wood'): return 'vacant_open'
    if 'condo' in d: return 'condo'
    if 'two fam' in d: return 'two_family'
    if 'three fam' in d or 'four fam' in d or 'multi houses' in d: return 'multi_family'
    if 'apt' in d or 'apartment' in d: return 'apartments'
    if 'church' in d: return 'religious'
    if 'exempt' in d or 'municipal' in d or 'mun ' in d or 'state' in d or 'non-profit' in d or 'non p' in d or 'cemetery' in d or 'open space' in d:
        return 'exempt_public'
    if 'utility' in d or 'water comp' in d: return 'utility'
    if c.startswith('1') or 'res' in d or 'single fam' in d or 'sfr' in d: return 'single_family'
    if c.startswith('3') or 'ind' in d or 'factory' in d: return 'industrial'
    if c.startswith('2') or 'comm' in d or 'store' in d or 'office' in d: return 'commercial'
    return 'other'


def record(rows):
    """one parcel's record from its CAMA rows (several for stacked condo units)"""
    def mode(vals):
        vals = [v for v in vals if v not in (None, '', 'Not Applicable')]
        return collections.Counter(vals).most_common(1)[0][0] if vals else None
    r = {}
    r['style_raw'] = mode(x.get('style_desc') for x in rows)
    yb = [int(_num(x.get('ayb'))) for x in rows if (_num(x.get('ayb')) or 0) > 1600]
    r['year_built'] = min(yb) if yb else None
    st = [_num(x.get('stories')) for x in rows if (_num(x.get('stories')) or 0) > 0]
    r['stories'] = max(st) if st else None
    r['ext_wall_raw'] = mode(x.get('ext_wall1_description') for x in rows)
    r['roof_cover_raw'] = mode(x.get('roof_cover_description') for x in rows)
    r['roof_struct_raw'] = mode(x.get('roof_structure_description') for x in rows)
    r['land_use_raw'] = mode(x.get('state_use_description') for x in rows)
    code = mode(x.get('state_use') for x in rows)
    occ = [_num(x.get('occupancy')) for x in rows]
    units = sum(int(o) for o in occ if o and o > 0)
    r['units'] = units if units else (len(rows) if len(rows) > 1 else None)
    nb = [_num(x.get('number_of_buildings')) for x in rows]
    r['n_buildings'] = int(max([v for v in nb if v] or [1]))
    r['style'] = classify(r['style_raw'], STYLE)
    r['ext_wall'] = classify(r['ext_wall_raw'], WALL)
    r['roof_cover'] = classify(r['roof_cover_raw'], ROOFC)
    r['roof_struct'] = classify(r['roof_struct_raw'], ROOFS)
    r['land_use'] = land_use(code, r['land_use_raw']) if r['land_use_raw'] else None
    r['cama_n'] = len(rows)
    return r


def out_class(a):
    """outbuilding class from footprint area (m2)"""
    return 'shed' if a < 18 else 'garage' if a < 90 else 'outbuilding'


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--cache', required=True); ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    from shapely.geometry import shape, Polygon
    from shapely.ops import transform
    from shapely.strtree import STRtree
    fr = Frame()
    rows, feats = fetch(a.cache)
    print(f'{len(rows):,} West Hartford CAMA rows, {len(feats):,} parcels')
    by_link = collections.defaultdict(list)
    for r in rows: by_link[r['link']].append(r)

    # parcels in town-local metres; stacked condo parcels with the same outline become one parcel
    groups = {}
    for f in feats:
        if not f.get('geometry'): continue
        g = transform(lambda x, y, z=None: fr.ll_to_local(np.asarray(x), np.asarray(y)), shape(f['geometry'])).buffer(0)
        if g.is_empty: continue
        key = tuple(round(v) for v in g.bounds) + (round(g.area),)
        p = f['properties']
        grp = groups.setdefault(key, {'geom': g, 'links': [], 'ids': []})
        grp['links'].append(p.get('CAMA_Link')); grp['ids'].append(p.get('Link'))
    parcels = list(groups.values())
    for p in parcels:
        p['rows'] = [r for l in p['links'] for r in by_link.get(l, [])]
        p['rec'] = record(p['rows']) if p['rows'] else None
    tree = STRtree([p['geom'] for p in parcels])
    print(f'{len(parcels):,} distinct parcel outlines, {sum(1 for p in parcels if p["rec"]):,} with CAMA records')

    data = json.load(open(BUILDINGS))
    for b in data['buildings']:
        for k in FIELDS: b.pop(k, None)
    members = collections.defaultdict(list)
    no_parcel = 0
    for i, b in enumerate(data['buildings']):
        rings = [np.asarray(r).reshape(-1, 2) for r in b['rings']]
        poly = Polygon(rings[0], rings[1:]).buffer(0)
        b['_area'] = poly.area
        pt = poly.representative_point()
        hits = [j for j in tree.query(pt, predicate='within')]
        if not hits: no_parcel += 1; continue
        j = min(hits, key=lambda j: parcels[j]['geom'].area)   # smallest containing outline
        members[j].append(i)
    counts = collections.Counter()
    # footprints on one parcel share 'lot', an anonymous number (by first footprint), never the parcel id or address
    lot_no = {j: n + 1 for n, j in enumerate(sorted(members, key=lambda j: min(members[j])))}
    for j, idx in members.items():
        p = parcels[j]; rec = p['rec']
        idx.sort(key=lambda i: -data['buildings'][i]['_area'])
        n_main = max(1, rec['n_buildings']) if rec else 1
        for rank, i in enumerate(idx):
            b = data['buildings'][i]
            b['lot'] = lot_no[j]
            if not rec: b['parcel_bldg'] = 'no_cama'; counts['no_cama'] += 1; continue
            big_multi = rec['land_use'] in ('condo', 'apartments', 'multi_family') and b['_area'] > 150
            if rank < n_main or big_multi or (rank > 0 and b['_area'] > 400):
                b['parcel_bldg'] = 'main' if rank == 0 else 'secondary'
                for k in ('style', 'style_raw', 'year_built', 'stories', 'ext_wall', 'ext_wall_raw', 'roof_cover',
                          'roof_cover_raw', 'roof_struct', 'roof_struct_raw', 'land_use', 'land_use_raw', 'units', 'cama_n'):
                    if rec.get(k) is not None: b[k] = rec[k]
            else:
                b['parcel_bldg'] = out_class(b['_area'])
                if rec.get('land_use'): b['land_use'] = rec['land_use']; b['land_use_raw'] = rec['land_use_raw']
            counts[b['parcel_bldg']] += 1
    N = len(data['buildings'])
    for b in data['buildings']: b.pop('_area', None)
    cov = {k: sum(1 for b in data['buildings'] if b.get(k) is not None) for k in
           ('lot', 'style', 'year_built', 'stories', 'ext_wall', 'roof_cover', 'roof_struct', 'land_use', 'units')}
    main = [b for b in data['buildings'] if b.get('parcel_bldg') in ('main', 'secondary')]
    cov_main = {k: sum(1 for b in main if b.get(k) is not None) for k in ('style', 'year_built', 'stories', 'ext_wall', 'roof_cover', 'roof_struct')}
    print(f'footprints: {N:,}; in no parcel: {no_parcel:,}; classes {dict(counts)}')
    print('coverage (all footprints):', {k: f'{v / N * 100:.1f}%' for k, v in cov.items()})
    print('coverage (main/secondary):', {k: f'{v / max(1, len(main)) * 100:.1f}%' for k, v in cov_main.items()})
    for k in ('style', 'ext_wall', 'roof_cover', 'roof_struct', 'land_use'):
        print(f'  {k}:', collections.Counter(b.get(k) for b in main).most_common(14))
    if a.dry: return print('--dry: not written')
    data['cama'] = {
        'tool': 'tools/town_cama.py', 'built': time.strftime('%Y-%m-%d'),
        'sources': {'parcels': PARCELS, 'cama': CAMA_PAGE,
                    'portal_item': 'https://geodata.ct.gov/ (item 82a733423a244c43a9d4bf552954cea9, Connecticut CAMA and Parcel Layer)'},
        'licence': 'CC0 1.0 (CT Geodata Portal item licence); State of Connecticut, Office of Policy and Management; '
                   '"The State of Connecticut assume no legal responsibility for the information contained herein."',
        'vintage': 'CAMA 2026 collection (2025 grand list, valuation_year 2026); footprints spring 2023',
        'join': 'footprint representative point in parcel outline; N largest footprints (N = number_of_buildings) get the record',
        'fields': {
            'lot': 'anonymous number shared by the footprints on one parcel (not the parcel id)', 'parcel_bldg': 'main | secondary | garage (18-90 m2) | shed (<18 m2) | outbuilding (>=90 m2) | no_cama',
            'style': 'enum from CAMA style_desc', 'year_built': 'CAMA ayb (actual year built), earliest of stacked units',
            'stories': 'CAMA stories (fractions as recorded, e.g. 1.5, 1.7, 2.5)', 'ext_wall': 'enum from ext_wall1_description',
            'roof_cover': 'enum from roof_cover_description', 'roof_struct': 'enum from roof_structure_description',
            'land_use': 'enum from state_use / state_use_description', 'units': 'CAMA occupancy (dwelling units), summed over stacked units',
            'cama_n': 'number of CAMA rows merged (condo units)', '*_raw': 'the CAMA string as published (source JSON only, not in tiles)'},
        'enums': {'style': sorted({v for _, v in STYLE} | {'other'}), 'ext_wall': sorted({v for _, v in WALL} | {'other'}),
                  'roof_cover': sorted({v for _, v in ROOFC} | {'other'}), 'roof_struct': sorted({v for _, v in ROOFS} | {'other'}),
                  'land_use': ['single_family', 'two_family', 'multi_family', 'apartments', 'condo', 'commercial', 'industrial',
                               'religious', 'exempt_public', 'utility', 'vacant_open', 'other']},
        'footprints': N, 'parcel_classes': dict(counts), 'coverage_pct': {k: round(v / N * 100, 1) for k, v in cov.items()},
        'coverage_main_pct': {k: round(v / max(1, len(main)) * 100, 1) for k, v in cov_main.items()},
        'cama_rows': len(rows), 'parcels': len(feats),
    }
    cr = 'State of Connecticut OPM / CT GIS Office (2026 parcel and CAMA data, CC0 1.0)'
    if cr not in data['credits']: data['credits'].append(cr)
    with open(BUILDINGS, 'w') as f: json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
    print(f'wrote {BUILDINGS} ({os.path.getsize(BUILDINGS) // 1024} KB)')


if __name__ == '__main__':
    main()
