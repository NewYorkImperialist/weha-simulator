#!/usr/bin/env python3
"""Export separate West Hartford townwide data into 1 km local-coordinate tiles.

  python3 tools/export_town_tiles.py

The export is a candidate for future streaming; it does not alter the app's
current data or wire tile loading into the runtime. Polygon features have a
single owner tile based on their outer-ring vertex mean. Linear features are
clipped at tile edges so roads, sidewalks and paths join across neighboring
tiles, except grade-separating bridges (paths with b, tools/town_roads.py),
which stay whole in the tile of their middle point. The full DEM is stored once in terrain.json.

The export ends with tools/slim_town_tiles.py, which drops what the app never reads from the served tiles (audit-only
per-building fields, OSM building rings, tile_segment; landcover_2023 moves to data/weha-town-landcover-2023.json); the
source JSONs above keep every field.
"""
import json, math, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # our own tools only (run with -I)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'tiles', 'weha-town')
TILE_SIZE = 1000.0
# keys written into the tiles / manifest by the stage-4a enrichment tools (tools/town_trees.py, tools/town_ortho.py);
# a re-export keeps them from the previous files, so the enrichment does not have to be re-run after an export
# (landcover_2023 lives in data/weha-town-landcover-2023.json once slim_town_tiles.py has run; kept here for old tiles)
ENRICH_TILE_KEYS = ('trees_lidar', 'landcover_2023', 'parking')  # (parking: tools/town_parking.py)
ENRICH_MANIFEST_KEYS = ('trees_lidar', 'landcover_2023', 'sidewalks_2023', 'pools_courts_2023', 'ring', 'parking_2023')  # (ring: tools/town_ring.py)
ENRICH_CREDITS = ('CT ECO / UConn (2023 orthoimagery and lidar surface, CC0 1.0)',)
SOURCES = {
    'osm': os.path.join(ROOT, 'data', 'weha-town.json'),
    'streets': os.path.join(ROOT, 'data', 'weha-town-streets.json'),
    'buildings_2023': os.path.join(ROOT, 'data', 'weha-town-buildings-2023.json'),
}

def tile_index(v): return math.floor(v / TILE_SIZE)
def tile_id(ix, iz): return f'x{ix:+04d}_z{iz:+04d}'
def point_tiles(x,z): return (tile_index(x), tile_index(z))
def flat_points(flat): return list(zip(flat[::2],flat[1::2]))
def flatten(points): return [round(v,1) for p in points for v in p]

def line_intersection(a,b,bounds):
    """Liang-Barsky clip of one local-metre segment against x/z tile bounds."""
    xmin,zmin,xmax,zmax=bounds
    dx,dz=b[0]-a[0],b[1]-a[1]
    p=(-dx,dx,-dz,dz); q=(a[0]-xmin,xmax-a[0],a[1]-zmin,zmax-a[1])
    lo,hi=0.0,1.0
    for pi,qi in zip(p,q):
        if abs(pi)<1e-12:
            if qi < -1e-8: return None
            continue
        t=qi/pi
        if pi<0:
            if t>hi: return None
            lo=max(lo,t)
        else:
            if t<lo: return None
            hi=min(hi,t)
    if hi-lo < 1e-10: return None
    return ((a[0]+dx*lo,a[1]+dz*lo),(a[0]+dx*hi,a[1]+dz*hi))

def fragments_in_tile(points,bounds):
    fragments=[]; current=[]
    for a,b in zip(points,points[1:]):
        seg=line_intersection(a,b,bounds)
        if not seg:
            if len(current)>1: fragments.append(current)
            current=[]; continue
        p,q=seg
        if not current or math.dist(current[-1],p)>0.2:
            if len(current)>1: fragments.append(current)
            current=[p,q]
        elif math.dist(current[-1],q)>0.1:
            current.append(q)
    if len(current)>1: fragments.append(current)
    return fragments

def ensure(tiles,ix,iz,base):
    key=(ix,iz)
    if key not in tiles:
        bounds=(ix*TILE_SIZE,iz*TILE_SIZE,(ix+1)*TILE_SIZE,(iz+1)*TILE_SIZE)
        tiles[key]={'v':1,'tile_id':tile_id(ix,iz),'center':base['center'],'tile_size_m':TILE_SIZE,
                    'bounds_local_m':[round(v,1) for v in bounds],
                    'credits':base['credits'][:], 'osm_buildings':[],'buildings_2023':[],
                    'paths':[],'areas':[],'trees':[],'streets':{'nodes':{},'signals_dir':[],
                    'crossings':[],'sidewalks':[],'roads':[]}}
    return tiles[key]

def add_point(tiles,x,z,base,collection,*value):
    ix,iz=point_tiles(x,z); t=ensure(tiles,ix,iz,base)
    arr=t
    for i,k in enumerate(collection): arr=arr.setdefault(k,[] if i==len(collection)-1 else {})
    arr.extend(value)

def polygon_owner(rings):
    pts=flat_points(rings[0]) if rings else []
    if not pts: return None
    return point_tiles(sum(x for x,_ in pts)/len(pts),sum(z for _,z in pts)/len(pts))

def centroid(flat):
    pts=flat_points(flat)
    return (sum(x for x,_ in pts)/len(pts),sum(z for _,z in pts)/len(pts)) if pts else (0,0)

def semantic_joins(osm_buildings, ct_buildings, cell=20.0, max_distance=2.0):
    """Return mutual-nearest, close centroid joins only; ambiguous/loose matches keep CT-only tags."""
    from collections import defaultdict
    def index(buildings):
        cells=defaultdict(list); centers=[]
        for i,b in enumerate(buildings):
            p=centroid(b.get('rings',[[]])[0]); centers.append(p)
            cells[(math.floor(p[0]/cell),math.floor(p[1]/cell))].append(i)
        return cells,centers
    def nearest(p, centers, cells):
        cx,cz=math.floor(p[0]/cell),math.floor(p[1]/cell); found=[]
        for ix in range(cx-1,cx+2):
            for iz in range(cz-1,cz+2):
                for i in cells.get((ix,iz),[]): found.append((math.hypot(p[0]-centers[i][0],p[1]-centers[i][1]),i))
        found.sort()
        if not found: return None
        # A near-tie means the target cannot be assigned confidently.
        if len(found)>1 and found[1][0]-found[0][0]<0.05: return None
        return found[0]
    og,oc=index(osm_buildings); cg,cc=index(ct_buildings)
    c_to_o=[nearest(p,oc,og) for p in cc]; o_to_c=[nearest(p,cc,cg) for p in oc]
    joined={}
    for ci,pair in enumerate(c_to_o):
        if pair is None: continue
        distance,oi=pair
        if distance>=max_distance or o_to_c[oi] is None or o_to_c[oi][1]!=ci: continue
        joined[ct_buildings[ci]['id']]=osm_buildings[oi]
    return joined

def add_lines(tiles,flat,template,base,which,source_index,raw=False):
    points=flat_points(flat)
    if len(points)<2: return
    minx,maxx=min(x for x,z in points),max(x for x,z in points)
    minz,maxz=min(z for x,z in points),max(z for x,z in points)
    for ix in range(tile_index(minx),tile_index(maxx)+1):
        for iz in range(tile_index(minz),tile_index(maxz)+1):
            bounds=(ix*TILE_SIZE,iz*TILE_SIZE,(ix+1)*TILE_SIZE,(iz+1)*TILE_SIZE)
            for frag_i,frag in enumerate(fragments_in_tile(points,bounds)):
                tile=ensure(tiles,ix,iz,base)
                bucket=tile
                for part in which.split('.'): bucket=bucket[part]
                if raw: bucket.append(flatten(frag))
                else:
                    obj=dict(template); obj['p']=flatten(frag); obj['tile_segment']=f'{source_index}:{frag_i}'
                    bucket.append(obj)

def main():
    osm=json.load(open(SOURCES['osm'])); streets=json.load(open(SOURCES['streets'])); ct=json.load(open(SOURCES['buildings_2023']))
    if not (osm['center']==streets['center']==ct['center']): raise SystemExit('candidate coordinate origins do not match')
    credits=list(dict.fromkeys(osm.get('credits',[])+streets.get('credits',[])+ct.get('credits',[])))
    base={'center':osm['center'],'credits':credits}
    tiles={}
    for i,b in enumerate(osm['buildings']):
        owner=polygon_owner(b.get('rings',[]))
        if owner: ensure(tiles,*owner,base)['osm_buildings'].append(b)
    joins=semantic_joins(osm['buildings'],ct['buildings'])
    for i,b in enumerate(ct['buildings']):
        owner=polygon_owner(b.get('rings',[]))
        if owner:
            # audit-only fields of tools/town_heights.py stay in the source JSON, not in the streamed tiles
            # *_raw CAMA strings stay in the source JSON too (tiles carry the enums as compact codes: slim_town_tiles.py)
            enriched={k:v for k,v in b.items() if k not in ('h_prev','height_source_prev') and not k.endswith('_raw')}; match=joins.get(b.get('id'))
            if match:
                enriched['osm_id']=match['id']
                for k in ('name','kind','lv','roof'):
                    if k in match: enriched[f'osm_{k}']=match[k]
            ensure(tiles,*owner,base)['buildings_2023'].append(enriched)
    for i,p in enumerate(osm['paths']):
        if p.get('b'):  # a grade-separating bridge (tools/town_roads.py) stays whole in the tile of its middle: bridges.js
            pts=flat_points(p['p']); m=pts[len(pts)//2] if len(pts)%2 else tuple((a+b)/2 for a,b in zip(pts[len(pts)//2-1],pts[len(pts)//2]))
            obj=dict(p); obj['tile_segment']=f'{i}:0'; ensure(tiles,*point_tiles(*m),base)['paths'].append(obj); continue  # draws its deck from end to end
        add_lines(tiles,p['p'],{k:v for k,v in p.items() if k!='p'},base,'paths',i)
    for i,a in enumerate(osm['areas']):
        owner=polygon_owner(a.get('rings',[]))
        if owner: ensure(tiles,*owner,base)['areas'].append(a)
    tree=flat_points(osm['trees'])
    for x,z in tree: add_point(tiles,x,z,base,('trees',),round(x,1),round(z,1))
    for kind,flat in streets['nodes'].items():
        for x,z in flat_points(flat): add_point(tiles,x,z,base,('streets','nodes',kind),round(x,1),round(z,1))
    for x,z,d in zip(streets.get('signals_dir',[])[::3],streets.get('signals_dir',[])[1::3],streets.get('signals_dir',[])[2::3]):
        add_point(tiles,x,z,base,('streets','signals_dir'),round(x,1),round(z,1),d)
    for key in ('crossings','sidewalks'):
        for i,flat in enumerate(streets.get(key,[])):
            add_lines(tiles,flat,{},base,f'streets.{key}',i,raw=True)
    for i,r in enumerate(streets.get('roads',[])):
        add_lines(tiles,r['p'],{k:v for k,v in r.items() if k!='p'},base,'streets.roads',i)

    os.makedirs(OUT,exist_ok=True)
    terrain_path=os.path.join(OUT,'terrain.json')
    terrain_out={'v':1,'center':osm['center'],'credits':osm['credits'],'terrain':osm['terrain']}
    if os.path.exists(terrain_path):  # keep the 1 m DEM patches written by town_terrain_detail.py
        old_t=json.load(open(terrain_path))
        if 'detail' in old_t.get('terrain',{}): terrain_out['terrain']=dict(terrain_out['terrain'],detail=old_t['terrain']['detail'])
        if 'detail_source' in old_t: terrain_out['detail_source']=old_t['detail_source']
        # the grid extended past the town line by town_ring.py (its 'base' window is this source grid, kept as is)
        ob=old_t.get('terrain',{}).get('base')
        if ob and all(ob[k]==osm['terrain'][k] for k in ('x0','z0','nx','nz')):
            terrain_out['terrain']=dict(old_t['terrain'],**({'detail':terrain_out['terrain']['detail']} if 'detail' in terrain_out['terrain'] else {}))
            terrain_out['credits']=list(dict.fromkeys(terrain_out['credits']+old_t.get('credits',[])))
    with open(terrain_path,'w') as f: json.dump(terrain_out,f,separators=(',',':'))
    rows=[]
    for (ix,iz),tile in sorted(tiles.items()):
        # Omit empty nested node buckets to keep compact.
        tile['streets']['nodes']={k:v for k,v in tile['streets']['nodes'].items() if v}
        rel=f'{tile_id(ix,iz)}.json'; path=os.path.join(OUT,rel)
        if os.path.exists(path):
            old=json.load(open(path))
            for k in ENRICH_TILE_KEYS:
                if k in old: tile[k]=old[k]
            # sidewalk-side decisions written by town_sidewalks.py
            for k in ('walk_yes','walk_no'):
                v=old.get('streets',{}).get('nodes',{}).get(k)
                if v: tile['streets']['nodes'][k]=v
            # pools and courts written by town_pools_courts.py (OSM and ortho-2023 sources alike), then the imagery-derived
            # areas (k:'paving' parking lots etc., src 'ortho-2023'), after the OSM areas: the order town_ortho.py writes
            tile['areas']+= [a for a in old.get('areas',[]) if a.get('k') in ('pool','court')]
            tile['areas']+= [a for a in old.get('areas',[]) if a.get('src')=='ortho-2023' and a.get('k') not in ('pool','court')]
            # and tools/town_parking.py's: OSM multipolygon lots the bake skips, planted islands in the lots
            tile['areas']+= [a for a in old.get('areas',[]) if a.get('src') in ('osm-parking','lot')]
            for c in old.get('credits',[]):
                if c in ENRICH_CREDITS and c not in tile['credits']: tile['credits'].append(c)
        with open(path,'w') as f: json.dump(tile,f,separators=(',',':'),ensure_ascii=False)
        c={k:len(tile[k]) for k in ('osm_buildings','buildings_2023','paths','areas')}
        c.update({'trees':len(tile['trees'])//2,'roads':len(tile['streets']['roads']),'sidewalks':len(tile['streets']['sidewalks']),'crossings':len(tile['streets']['crossings'])})
        c['nodes']=sum(len(v)//2 for v in tile['streets']['nodes'].values())
        rows.append({'tile_id':tile['tile_id'],'file':rel,'bounds_local_m':tile['bounds_local_m'],'counts':c,'bytes':os.path.getsize(path)})
    manifest={'v':1,'name':'West Hartford townwide 1 km data tiles','center':osm['center'],'tile_size_m':TILE_SIZE,
              'coordinate_convention':'+x east, +z south; local metres from center','terrain_file':'terrain.json',
              'credits':credits,'sources':{'osm_geometry':'data/weha-town.json','street_geometry':'data/weha-town-streets.json',
              '2023_buildings':'data/weha-town-buildings-2023.json'},
              'ownership':'Polygon features are assigned once by outer-ring vertex mean. Linear features are clipped to each tile; boundary points are shared between adjacent tile segments.',
              'tiles':rows}
    if ct.get('heights'): manifest['building_heights']={k:v for k,v in ct['heights'].items()}
    if ct.get('cama'): manifest['building_cama']=ct['cama']
    if ct.get('roof_colour'): manifest['building_roof_colour']=ct['roof_colour']
    mpath=os.path.join(OUT,'manifest.json')
    if os.path.exists(mpath):
        old=json.load(open(mpath))
        for k in ENRICH_MANIFEST_KEYS:
            if k in old: manifest[k]=old[k]
        for c in old.get('credits',[]):
            if c in ENRICH_CREDITS and c not in manifest['credits']: manifest['credits'].append(c)
    with open(os.path.join(OUT,'manifest.json'),'w') as f: json.dump(manifest,f,separators=(',',':'),ensure_ascii=False)
    allfiles=[os.path.join(OUT,r['file']) for r in rows]+[terrain_path,os.path.join(OUT,'manifest.json')]
    sizes=[os.path.getsize(p) for p in allfiles]
    print(f'Wrote {len(rows)} tiles; {len(joins):,} unambiguous OSM semantic joins; largest tile {max(sizes[:-2]):,} bytes; total export {sum(sizes):,} bytes.')
    from slim_town_tiles import slim
    slim()   # (last: the served tiles carry only what the app reads)

if __name__=='__main__': main()
