#!/usr/bin/env python3
"""Make the served town tiles (data/tiles/weha-town/x*.json) lean: drop what the app never reads.

  python3 tools/slim_town_tiles.py          # idempotent; prints the before / after bytes

The phone is byte-bound before Play, so the tiles carry only what src/town-world.js (and the builders it hands the
records to: buildings.js, house-style.js, trees.js, streets.js, pools-courts.js, minimap.js) reads. The tools that write
tiles run this last (export_town_tiles.py, town_ortho.py); run it by hand after any other tool that writes full records.
Nothing is lost: every dropped value still lives in a source the tools read.

  landcover_2023            (town_ortho.py's 2 m class raster, pools and courts candidates; no app or tool reads it)
                            moved to data/weha-town-landcover-2023.json, {tiles: {tile_id: landcover_2023}}
  buildings_2023[] fields   h_max, ground_navd88, height_cover (town_heights.py audit), roof_px (town_ortho.py),
                            height_osm_id, height_osm_match_distance_m, height_osm_name (fetch_ct_buildings.py),
                            cama_n, roof_cover (town_cama.py): kept in data/weha-town-buildings-2023.json
  assessor fields           (town_cama.py) become compact codes, decoded by src/house-style.js: yr (year built),
                            st (storeys), sty / wall / roofT / lu / pb (style, exterior wall, roof structure, land use,
                            parcel class: 1-based indexes into CODES below), u (units, when not 1). Footprints on the
                            same parcel (town_cama.py's anonymous lot) share pg, a number local to the tile (only
                            written when a parcel has more than one footprint in it), so a garage can be painted
                            like its house.
  osm_buildings[]           rings dropped, and records no buildings_2023 osm_id points at dropped (the app only looks
                            the record up by id for h / name / kind / lv): kept in data/weha-town.json
  paths[], streets.roads[]  tile_segment (export provenance): recomputed by every export

The tools only read tiles' streets, paths and areas (and export_town_tiles.py the enrichment keys trees_lidar, walk
nodes and imagery areas), none of which this touches.
"""
import glob, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TILES_DIR = os.path.join(ROOT, 'data', 'tiles', 'weha-town')
LANDCOVER = os.path.join(ROOT, 'data', 'weha-town-landcover-2023.json')
DROP_BUILDING = ('h_max', 'ground_navd88', 'height_cover', 'roof_px', 'height_osm_id', 'height_osm_match_distance_m',
                 'height_osm_name', 'cama_n', 'roof_cover')
# assessor enums (tools/town_cama.py) -> tile codes; a code is the 1-based index in its list. Append only: the app
# (src/house-style.js CODES) decodes by position.
CODES = {
    'sty': ('style', ['colonial', 'cape', 'ranch', 'raised_ranch', 'split_level', 'tudor', 'victorian', 'old_style',
                      'contemporary', 'cottage', 'multi_family', 'condo', 'apartments', 'religious', 'school_civic',
                      'civic', 'office', 'commercial', 'industrial', 'other']),
    'wall': ('ext_wall', ['vinyl_aluminum', 'asbestos_shingle', 'brick', 'stone', 'stucco', 'fiber_cement',
                          'wood_shingle', 'wood', 'concrete', 'metal_glass', 'other']),
    'roofT': ('roof_struct', ['gable', 'hip', 'gambrel', 'flat', 'saltbox', 'shed', 'mansard', 'other']),
    'lu': ('land_use', ['single_family', 'two_family', 'multi_family', 'apartments', 'condo', 'commercial', 'industrial',
                        'religious', 'exempt_public', 'utility', 'vacant_open', 'other']),
    'pb': ('parcel_bldg', ['main', 'secondary', 'garage', 'shed', 'outbuilding', 'no_cama']),
}
PLAIN = {'year_built': 'yr', 'stories': 'st'}


def compact(buildings):
    """assessor fields of one tile's footprints -> compact codes (idempotent: already compact records are kept)"""
    lots = {}
    for b in buildings:
        pid = b.get('lot', b.get('parcel_id'))
        if pid: lots[pid] = lots.get(pid, 0) + 1
    pg = {pid: i + 1 for i, pid in enumerate(p for p, n in lots.items() if n > 1)}
    for b in buildings:
        pid = b.pop('lot', None) or b.pop('parcel_id', None)
        b.pop('parcel_id', None)
        if pid in pg: b['pg'] = pg[pid]
        for key, (name, vals) in CODES.items():
            v = b.pop(name, None)
            if v is not None: b[key] = vals.index(v) + 1 if v in vals else vals.index('other') + 1 if 'other' in vals else None
            if b.get(key) is None: b.pop(key, None)
        for name, key in PLAIN.items():
            v = b.pop(name, None)
            if v is not None: b[key] = int(v) if float(v).is_integer() else v
        u = b.pop('units', None)
        if u is not None and u != 1: b['u'] = u


def dump(obj, path):
    with open(path, 'w') as f: json.dump(obj, f, separators=(',', ':'), ensure_ascii=False)


def slim(tiles_dir=TILES_DIR, landcover_path=LANDCOVER, quiet=False):
    paths = sorted(glob.glob(os.path.join(tiles_dir, 'x*.json')))
    tiles = {p: json.load(open(p)) for p in paths}
    before = sum(os.path.getsize(p) for p in paths)
    # landcover_2023 -> the archive (a tile written by town_ortho.py replaces its entry; the others are kept)
    moved = {t['tile_id']: t.pop('landcover_2023') for t in tiles.values() if 'landcover_2023' in t}
    if moved:
        arc = json.load(open(landcover_path)) if os.path.exists(landcover_path) else {}
        arc = {'v': 1, 'note': 'landcover_2023 of each town tile (tools/town_ortho.py), kept out of the served tiles by '
                               'tools/slim_town_tiles.py; the method is in the tile manifest under landcover_2023',
               'tiles': dict(sorted({**arc.get('tiles', {}), **moved}.items()))}
        dump(arc, landcover_path)
    # the OSM records some CT footprint points at, in any tile (town-world.js looks them up across tiles)
    ref = {b['osm_id'] for t in tiles.values() for b in t.get('buildings_2023', []) if b.get('osm_id')}
    for t in tiles.values():
        for b in t.get('buildings_2023', []):
            for k in DROP_BUILDING: b.pop(k, None)
        compact(t.get('buildings_2023', []))
        t['osm_buildings'] = [{k: v for k, v in b.items() if k != 'rings'} for b in t.get('osm_buildings', []) if b.get('id') in ref]
        for p in t.get('paths', []) + t.get('streets', {}).get('roads', []): p.pop('tile_segment', None)
    for p, t in tiles.items(): dump(t, p)
    # manifest: file sizes and the OSM record count
    mpath = os.path.join(tiles_dir, 'manifest.json')
    if os.path.exists(mpath):
        m = json.load(open(mpath)); by_file = {os.path.basename(p): t for p, t in tiles.items()}
        for row in m['tiles']:
            t = by_file.get(row['file'])
            if t is None: continue
            row['bytes'] = os.path.getsize(os.path.join(tiles_dir, row['file']))
            row.setdefault('counts', {})['osm_buildings'] = len(t['osm_buildings'])
        m['slim'] = {'tool': 'tools/slim_town_tiles.py', 'landcover_2023': os.path.relpath(landcover_path, ROOT),
                     'dropped_building_fields': list(DROP_BUILDING), 'osm_buildings': 'id-referenced records, no rings',
                     'building_codes': {**{k: {'field': n, 'values': v} for k, (n, v) in CODES.items()},
                                        'yr': 'year_built', 'st': 'stories', 'u': 'units (when not 1)',
                                        'pg': 'parcel group, local to the tile (parcels with several footprints in it)'},
                     'dropped_line_fields': ['tile_segment']}
        dump(m, mpath)
    after = sum(os.path.getsize(p) for p in paths)
    if not quiet: print(f'slim: {len(paths)} tiles, {before:,} -> {after:,} bytes; {len(moved)} landcover_2023 moved to {os.path.relpath(landcover_path, ROOT)}')


if __name__ == '__main__': slim()
