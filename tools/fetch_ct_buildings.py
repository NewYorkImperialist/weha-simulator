#!/usr/bin/env python3
"""Fetch and convert the CC0 2023 CT building footprints for West Hartford.

Writes data/weha-town-buildings-2023.json in the simulator's local-metre frame.
Heights are joined to nearby OSM buildings when available; unmatched features
receive a conservative area-based placeholder. Preserve height_source when
reviewing the candidate. Source polygons are filtered by the town boundary.
"""
import json, math, os, ssl, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOUNDARY = os.path.join(ROOT, 'data', 'west-hartford-boundary.geojson')
OSM = os.path.join(ROOT, 'data', 'weha-town.json')
OUT = os.path.join(ROOT, 'data', 'weha-town-buildings-2023.json')
CACHE = '/private/tmp/weha_ct_buildings_pages'
SERVICE = 'https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query'
UA = 'weha-simulator/1.0 (public CT 2023 building-footprint download)'

class Proj:
    def __init__(self, lat, lon):
        self.lat, self.lon = lat, lon
        self.kx, self.kz = 111320 * math.cos(math.radians(lat)), 110574
    def __call__(self, lat, lon): return ((lon-self.lon)*self.kx, -(lat-self.lat)*self.kz)

def request(params):
    data = urllib.parse.urlencode(params).encode()
    req = urllib.request.Request(SERVICE, data=data, headers={'User-Agent':UA})
    ctx = ssl.create_default_context()
    # On managed macOS Python installs, use the bundled CA roots if configured.
    cafile = os.environ.get('SSL_CERT_FILE')
    if cafile and os.path.exists(cafile): ctx = ssl.create_default_context(cafile=cafile)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, context=ctx, timeout=120) as r:
                result = json.loads(r.read())
            break
        except Exception:
            if attempt == 3: raise
            time.sleep(8 * (attempt + 1))
    if 'error' in result: raise RuntimeError(result['error'])
    return result

def area(r):
    return abs(sum(r[i][0]*r[(i+1)%len(r)][1] - r[(i+1)%len(r)][0]*r[i][1] for i in range(len(r)))/2)

def inside(p, ring):
    x,y=p; yes=False
    for (ax,ay),(bx,by) in zip(ring,ring[1:]):
        if (ay>y)!=(by>y) and x<(bx-ax)*(y-ay)/(by-ay)+ax: yes=not yes
    return yes

def main():
    boundary=json.load(open(BOUNDARY))['features'][0]['geometry']['coordinates']
    rings_ll=boundary
    exterior=rings_ll[0]
    center=json.load(open(OSM))['center']
    proj=Proj(*center)
    bbox=[min(p[0] for p in exterior), min(p[1] for p in exterior), max(p[0] for p in exterior), max(p[1] for p in exterior)]
    geom={'rings':[exterior], 'spatialReference':{'wkid':4326}}
    params={'where':"Municipality='West Hartford'",'geometry':json.dumps(geom,separators=(',',':')),'geometryType':'esriGeometryPolygon',
            'spatialRel':'esriSpatialRelIntersects','outFields':'OBJECTID,Municipality','returnGeometry':'true',
            'inSR':'4326','outSR':'4326','f':'geojson','resultRecordCount':2000,'resultOffset':0}
    os.makedirs(CACHE, exist_ok=True)
    features=[]; offset=0
    while True:
        cache_path=os.path.join(CACHE, f'page_{offset:07d}.json')
        if os.path.exists(cache_path):
            batch=json.load(open(cache_path))
        else:
            params['resultOffset']=offset
            page=request(params)
            batch=page.get('features',[])
            with open(cache_path,'w') as cache: json.dump(batch,cache,separators=(',',':'))
        if not batch: break
        features.extend(batch)
        print(f'  fetched {len(features):,} footprints',flush=True)
        offset += len(batch)
        if len(batch)<2000: break
        time.sleep(0.25)
    # Build a small grid of OSM centers for nearest height/name matching.
    osm=json.load(open(OSM))
    cells={}; cell=40.0
    for b in osm['buildings']:
        flat=b.get('rings',[[]])[0]
        pts=list(zip(flat[::2],flat[1::2]))
        if not pts: continue
        cx=sum(x for x,z in pts)/len(pts); cz=sum(z for x,z in pts)/len(pts)
        cells.setdefault((int(cx//cell),int(cz//cell)),[]).append((cx,cz,b))
    output=[]; rejects=0; linked=0; estimated=0
    for f in features:
        g=f.get('geometry') or {}
        coords=g.get('coordinates') or []
        if g.get('type')=='Polygon': polygons=[coords]
        elif g.get('type')=='MultiPolygon': polygons=coords
        else: rejects+=1; continue
        for component,polygon in enumerate(polygons):
            local=[[proj(coord[1],coord[0]) for coord in ring] for ring in polygon]
            if not local or not local[0]: rejects+=1; continue
            centroid=(sum(x for x,z in local[0])/len(local[0]),sum(z for x,z in local[0])/len(local[0]))
            if not inside((centroid[0]/proj.kx+center[1], center[0]-centroid[1]/proj.kz), exterior):
                rejects+=1; continue
            rings=[[round(v,1) for x,z in r for v in (x,z)] for r in local]
            a=area(local[0]); cx,cz=centroid; best=None; bestd=1e9
            for ix in range(int(cx//cell)-1,int(cx//cell)+2):
                for iz in range(int(cz//cell)-1,int(cz//cell)+2):
                    for ox,oz,b in cells.get((ix,iz),[]):
                        d=math.hypot(cx-ox,cz-oz)
                        if d<bestd: bestd,best=d,b
            matched = best is not None and bestd < 18
            if matched:
                h=best.get('h',7.0); source='nearby OSM-derived height (tag/level/heuristic)'; name=best.get('name')
                linked+=1
            else:
                h=7.0 if a<200 else min(19.0,9+math.sqrt(a)/6); source='area-based placeholder'
                name=None; estimated+=1
            rec={'id':f"ct23/{f.get('properties',{}).get('OBJECTID','')}/{component}",'h':round(float(h),1),'rings':rings,'height_source':source}
            if matched:
                # This nearest-centroid join can support the estimated height but is too loose
                # to serve as the canonical identity join for landmarks or storefront names.
                rec['height_osm_id']=best.get('id')
                rec['height_osm_match_distance_m']=round(bestd,1)
                if name: rec['height_osm_name']=name
            output.append(rec)
    out={'v':1,'name':'West Hartford 2023 LiDAR building footprint candidate','center':center,
         'source':'Connecticut GIS Office, 2D Building Footprints (2023 LiDAR), CC0 1.0',
         'credits':['State of Connecticut GIS Office (2023 building footprints, CC0 1.0)','© OpenStreetMap contributors (ODbL) for matched height/name attributes'],
         'source_url':'https://geodata.ct.gov/datasets/ctmaps::2d-building-footprints',
         'boundary':'CTDOT West Hartford municipal boundary; footprint centroid filtered',
         'bbox':[round(v,6) for v in [bbox[1],bbox[0],bbox[3],bbox[2]]],
         'building_count':len(output),'height_note':'Footprints are LiDAR-derived; height_source distinguishes nearby OSM-derived values (which may be heuristic) from area-based placeholders. No 3D roof geometry included.',
         'buildings':output}
    with open(OUT,'w') as w: json.dump(out,w,separators=(',',':'),ensure_ascii=False)
    print(f'wrote {OUT}: {len(output):,} buildings ({linked:,} height/name matched, {estimated:,} placeholders, {rejects:,} outside/invalid), {os.path.getsize(OUT):,} bytes')

if __name__=='__main__': main()
