// landmarks/index.js: the registry of hand-built landmarks. One builder file per landmark, keyed here by the id of
// the map building it replaces (OSM "w<way id>" / "r<relation id>", or "s<n>" in the offline sample). The extruded
// building with that id is skipped (buildings.js), its footprint still blocks the player, and the builder's merged
// mesh stands in its place. See README.md in this folder for the workflow and the budget.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, paint, solidMaterial } from '../look.js';
import { lampPools } from '../lamp-pools.js';
import { Grid } from '../geom.js';
import exampleTower from './example.js';
import blueBackBarnes from './blue-back-barnes.js';
import blueBackCheesecake from './blue-back-cheesecake.js';
import blueBackOffice from './blue-back-office.js';
import blueBackResidences from './blue-back-residences.js';
import townHall from './town-hall.js';
import centerBCentral from './center-b-central.js';
import centerB977 from './center-b-977.js';
import { centerBTudor981, centerBTudorCorner, centerBTudorLaSalle } from './center-b-tudor.js';
import { centerBNorth976, centerBTreva, centerBNorth982, centerBNorth984, centerBNorth984b, centerBElbowRoom, centerBNorth990, centerB994 } from './center-b-north.js';
import { centerB989, centerB991, centerB995, centerBStarbucks, centerB25LaSalle, centerB30LaSalle, centerB971 } from './center-b-lasalle.js';
import centerDLibrary from './center-d-library.js';
import centerDStrip from './center-d-strip.js';
import centerDTownCenter from './center-d-town-center.js';
import centerDGarage from './center-d-garage.js';
import centerDWholeFoods from './center-d-whole-foods.js';
import centerDDelamar from './center-d-delamar.js';
import centerDMemorialGarage from './center-d-memorial-garage.js';
import centerAOneSouthMain from './center-a-one-south-main.js';
import centerCFirstChurch from './center-c-first-church.js';
import centerCByline from './center-c-byline.js';
import centerCFireStation from './center-c-fire-station.js';
import { farm945 as centerC945, farm941 as centerC941, farm955 as centerC955, farmIsham as centerCIsham, farm928 as centerC928 } from './center-c-farmington.js';
import { northMain10 as centerCNorthMain10, northMain15 as centerCNorthMain15, northMain18 as centerCNorthMain18 } from './center-c-north-main.js';
import centerASevenSouthMain from './center-a-seven-south-main.js';
import centerALandmark from './center-a-landmark.js';
import centerAMaxBlock from './center-a-max-block.js';
import centerABank from './center-a-bank.js';
import centerAOldLibrary from './center-a-old-library.js';
import centerAFirehouse from './center-a-firehouse.js';
import { centerA953, centerA959, centerA965, centerA967, centerA968 } from './center-a-farmington-row.js';
import { CENTER_G } from './center-g-index.js';
import { eFriendlyToast, eLuxBond, eLaSalle52, eHarvest, eLaSalle74, eBricco, eManeLoft } from './center-e-lasalle-east.js';
import { eWebster65, ePostOffice, eMaxBurger, eLaSalle125 } from './center-e-lasalle-south.js';
import { eSouthMain39, eSouthMain41, eKeyBank } from './center-e-south-main.js';
import { e1001Farmington, eLunaGarage, e1010Farmington, eDale9, eDale10, eWaldenHouse, eFarm974, eFarm972, eFarmGarage } from './center-e-farmington-west.js';
import { brace14 as fBrace14, northMain21 as fNorthMain21, northMain29 as fNorthMain29, northMain35 as fNorthMain35, northMain41 as fNorthMain41, northMain24 as fNorthMain24, northMain28 as fNorthMain28 } from './center-f-north-main.js';
import { mews42 as fMews42, mews38 as fMews38, condoNorthW as fCondoNorthW, condoNorthE as fCondoNorthE } from './center-f-mews.js';
import { rear927 as fRear927, rearMaxA as fRearMaxA, rearMaxB as fRearMaxB, farm932 as fFarm932, beaconBank as fBeaconBank, farm921 as fFarm921, molloy as fMolloy, farm901 as fFarm901 } from './center-f-farmington.js';
import { BISHOPS } from './town-bishops-index.js';
import { FARM, FARM_CENTER } from './town-farm-index.js';
import { USJ } from './town-usj-index.js';
import { NMAIN, NMAIN_CENTER } from './town-nmain-index.js';
import { SMAIN } from './town-smain-index.js';
import { PARK, PARK_CENTER, EPARK } from './town-park-index.js';
import { hallMain as hsHallMain, hallStadium as hsHallStadium } from './town-hs-hall.js';
import { conardMain as hsConardMain, conardStadium as hsConardStadium, conardTeamHouse as hsConardTeamHouse, conardDugout1B as hsConardDugout1B, conardDugout3B as hsConardDugout3B } from './town-hs-conard.js';
import { EAST } from './town-east-index.js';
import { SCHOOLS } from './town-schools-index.js';
import { PARKS2 } from './town-parks2-index.js';
import { PARKRD } from './town-parkrd-index.js';
import { TROUTBROOK } from './town-troutbrook-index.js';
import blackBamboo from './town-bamboo.js';
import { EXTRA } from './town-extra-index.js';
import { ELMWOOD2 } from './town-elmwood2-index.js';
import { CIVIC2 } from './town-civic2-index.js';
import { REST3 } from './town-rest3-index.js';
import townHome from './town-home.js';
import residence2, { residence2Shed } from './town-home2.js';
import residence3, { residence3Garage } from './town-home3.js';
import residence4 from './town-home4.js';

export const LANDMARKS = {
  s4: exampleTower, // "Tower" in data/sample.json. Add yours: w123456789: myLibrary,
  w138368403: blueBackBarnes, // Blue Back Square: Barnes & Noble / cinema / Crate & Barrel block
  w88854462: blueBackCheesecake, // Blue Back Square: Cheesecake Factory block (Isham / Memorial / Raymond)
  w88854463: blueBackOffice, // Blue Back Square: maroon-brick office block south of Memorial Rd
  w146536151: blueBackResidences, // Blue Back Square: residences over shops, Isham Rd south / Memorial Rd
  w88854468: townHall, // West Hartford Town Hall + the Noah Webster statue (library plaza)
  w88236361: centerBCentral, // Center B: The Central (old Central Theater), 970-972 Farmington Ave
  w59608439: centerB977, // Center B: 977 Farmington Ave (Westfield Bank glass corner, Sparrow, mural wall)
  w59608431: centerBTudor981, // Center B: Tudor row, 981-983 Farmington Ave
  w59608432: centerBTudorCorner, // Center B: Tudor row corner, 985-987 Farmington Ave at LaSalle Rd
  w59608433: centerBTudorLaSalle, // Center B: Tudor row, 10-16 LaSalle Rd
  w59652303: centerBNorth976, // Center B: 976-978 Farmington Ave, cream shopfronts
  w138369078: centerBTreva, // Center B: Treva, 980 Farmington Ave (the old West Hartford Diner inside)
  w59652297: centerBNorth982, // Center B: 982 Farmington Ave, the white-column arcade
  w59652293: centerBNorth984, // Center B: 982-984 Farmington Ave, the arcade
  w59652331: centerBElbowRoom, // Center B: The Elbow Room, 986 Farmington Ave (arcade + rooftop deck)
  w59652328: centerBNorth990, // Center B: 990 Farmington Ave (arcade end, balustraded black canopy)
  w59652334: centerBNorth984b, // Center B: 984 Farmington Ave (Cafe Sofia, Toast Wines), the arcade
  w155525358: centerB994, // Center B: 994 Farmington Ave, two-storey brick
  w59665205: centerB989, // Center B: 989 Farmington Ave, SW corner of LaSalle Rd
  w59665213: centerB991, // Center B: 991 Farmington Ave
  w59665211: centerB995, // Center B: 995 Farmington Ave
  w59608444: centerBStarbucks, // Center B: 21 LaSalle Rd (Starbucks)
  w59608443: centerB25LaSalle, // Center B: 25-27 LaSalle Rd
  w1576304513: centerB30LaSalle, // Center B: 30-36 LaSalle Rd (JoS. A. Bank, Savoy, Shish Kebab House)
  w59608430: centerB971, // Center B: 971-975 Farmington Ave (old garage: Barcelona, bartaco; Le Mazet, Mecha)
  w146536144: centerDLibrary, // Center D: Noah Webster Memorial Library, 20 South Main St
  w59608436: centerDStrip, // Center D: 13-17 South Main St shop row (Next Chapter, Citizens, Kaoud Rugs)
  w31032592: centerDTownCenter, // Center D: Town Center offices, 29 South Main St
  w31032566: centerDGarage, // Center D: Town Center Parking Garage (+ the cell tower on its east side)
  w56819447: centerDWholeFoods, // Center D: Whole Foods Market, 50 Raymond Rd (Blue Back)
  w556534659: centerDDelamar, // Center D: Delamar West Hartford hotel, 1 Memorial Rd (Blue Back)
  w56819458: centerDMemorialGarage, // Center D: Memorial Parking Garage, 75 Memorial Rd (Blue Back)
  w88236367: centerAOneSouthMain, // Center A: 1-5 1/2 South Main St, SW corner of Farmington & Main (Bruegger's)
  w155541452: centerCFirstChurch, // Center C: First Church of Christ Congregational, 12 South Main St
  w1381991551: centerCByline, // Center C: The Byline, 920 Farmington Ave (2023 apartments over shops)
  w156026096: centerCFireStation, // Center C: Fire Station No. 2, 20 Brace Rd
  w155546768: centerC945, // Center C: 945 Farmington Ave (Sanditz Travel), stucco
  w155546778: centerC941, // Center C: 939-941 Farmington Ave (Jefferson Radiology), stucco
  w1577436955: centerC955, // Center C: one-storey commercial, south side of Farmington by Isham Rd garage
  w155557897: centerCIsham, // Center C: two-storey building behind Farmington, by the Isham Rd garage
  w156131756: centerC928, // Center C: 928 Farmington Ave (dentists), white two-storey box
  w1575775862: centerCNorthMain10, // Center C: 8-12 North Main St (Sally & Bob's), brick over shops
  w155557734: centerCNorthMain15, // Center C: 15 North Main St, office
  w155557438: centerCNorthMain18, // Center C: 18 North Main St, 1973 office
  w88236369: centerASevenSouthMain, // Center A: 7 South Main St, two-storey shops with a false mansard (The Brownstone, Blue Elephant Trail)
  w1224654329: centerALandmark, // Center A: The Landmark, 11 South Main St (apartments over Charles Schwab)
  w59651244: centerAMaxBlock, // Center A: 962-966 Farmington Ave, NW corner (M&T Bank, Max's Oyster Bar, Chipotle)
  w89970155: centerABank, // Center A: Bank of America (1926 West Hartford Trust Co.), 4 North Main St, NE corner
  w155542125: centerAOldLibrary, // Center A: the 1917 Noah Webster Memorial Library, 7 North Main St
  w67688741: centerAFirehouse, // Center A: Firehouse Square, 21 Brace Rd (1925 fire station)
  w88236356: centerA953, // Center A: 953 Farmington Ave (Arugula)
  w88236374: centerA959, // Center A: 959 Farmington Ave, front-gabled shop
  w62371720: centerA965, // Center A: 965 Farmington Ave
  w62371721: centerA967, // Center A: 967 Farmington Ave (Milkcraft, Robeks, The Toy Shop)
  w59652347: centerA968, // Center A: 968 Farmington Ave
  ...CENTER_G, // Center G (stage 2 east/south: police HQ, Isham Rd garage, Lofts, Raymond / Memorial / South Main): center-g-index.js
  w59648527: eFriendlyToast, // Center E: 36-40 LaSalle Rd (The Friendly Toast, The Bunker)
  w59648522: eLuxBond, // Center E: 46 LaSalle Rd (Lux Bond & Green)
  w59648523: eLaSalle52, // Center E: 52-56 LaSalle Rd
  w59648524: eHarvest, // Center E: 64-68 LaSalle Rd (Harvest Wine Bar, Matthew Phillips)
  w1576304515: eLaSalle74, // Center E: 74 LaSalle Rd (Song, Qais Convenience)
  w59648525: eBricco, // Center E: 76-78 LaSalle Rd (Restaurant Bricco, NY Deli)
  w59608438: eManeLoft, // Center E: Mane Loft Salon, 977R Farmington Ave
  w59608442: eWebster65, // Center E: 65 LaSalle Rd, the Webster Bank office building
  w59651263: ePostOffice, // Center E: 102 LaSalle Rd (post office, PeoplesBank)
  w447116226: eMaxBurger, // Center E: 124 LaSalle Rd (Max Burger)
  w447116220: eLaSalle125, // Center E: 125 LaSalle Rd office
  w60417457: eSouthMain39, // Center E: 37-39 South Main St shop strip
  w1576304518: eSouthMain41, // Center E: 41-49 South Main St (Dunkin')
  w702165716: eKeyBank, // Center E: KeyBank, 55 South Main St
  w59665210: e1001Farmington, // Center E: 1001 Farmington Ave
  w59665212: eLunaGarage, // Center E: garage block behind Luna Pizza
  w155526576: e1010Farmington, // Center E: 1010 Farmington Ave (1957 office + bank)
  w919302728: eWaldenHouse, // Center E: hip-roofed house by Walden St, Farmington Ave
  w155525716: eDale9, // Center E: 9 Dale St
  w155512924: eDale10, // Center E: 10 Dale St (office)
  w59652307: eFarm974, // Center E: one-storey Farmington shopfront east of 976-978
  w59652311: eFarm972, // Center E: one-storey Farmington shopfront by The Central
  w59652319: eFarmGarage, // Center E: garage behind 986-990 Farmington Ave
  w156026886: fBrace14, // Center F: 14 Brace Rd offices, front-gabled house
  w155557735: fNorthMain21, // Center F: 21 North Main St, one-storey medical offices
  w156035961: fNorthMain29, // Center F: 29 North Main St, two-storey office
  w156038820: fNorthMain35, // Center F: 35 North Main St, gabled house turned office
  w166379414: fNorthMain41, // Center F: 41 North Main St, three-storey office / medical
  w739432328: fNorthMain24, // Center F: 24 North Main St, 2016 red-brick apartments
  w155557439: fNorthMain28, // Center F: two-storey office behind 24 North Main St
  w156039539: fMews42, // Center F: The Mews condominiums, 42 North Main St
  w156039543: fMews38, // Center F: The Mews condominiums, 38 North Main St
  w155940899: fCondoNorthW, // Center F: hipped-roof apartment block, east side of North Main (~60)
  w155941689: fCondoNorthE, // Center F: hipped-roof apartment block around a courtyard, east of the last
  w89970187: fRear927, // Center F: one-storey commercial behind Bank of America (OSM 927 Farmington Ave)
  w448501119: fRearMaxA, // Center F: one-storey service building behind 962-966 Farmington Ave
  w59651245: fRearMaxB, // Center F: one-storey service building behind 962-966 Farmington Ave
  w156131644: fFarm932, // Center F: 932 Farmington Ave, gabled
  w155558229: fBeaconBank, // Center F: Beacon Bank, 927 Farmington Ave
  w155558232: fFarm921, // Center F: 921 Farmington Ave, one storey
  w155549688: fMolloy, // Center F: Molloy Funeral Home, 906 Farmington Ave
  w183643573: fFarm901, // Center F: 901 Farmington Ave, 1966 three-storey office
  ...BISHOPS, // town route: Bishops Corner (North Main St x Albany Ave), town-bishops-index.js
  ...FARM, // town route: Farmington Ave, Mountain Rd to Prospect Ave (town-farm-index.js)
  ...FARM_CENTER, // Farmington Ave landmarks inside the Center bbox (Center OSM ids; built on both routes)
  ...USJ, // town route: University of Saint Joseph + Asylum Ave, Trout Brook Dr to Prospect Ave (town-usj-index.js)
  ...NMAIN, // town route: North Main St, Center to Bishops Corner (American School for the Deaf; town-nmain-index.js)
  ...NMAIN_CENTER, // North Main / Fern St churches inside the Center bbox (Center OSM ids; built on both routes)
  ...SMAIN, // town route: South Main St to New Britain Ave, Elmwood, Corbins Corner (town-smain-index.js)
  ...PARK, // town route: Park Rd, Prospect Ave to Trout Brook (town-park-index.js)
  ...EPARK, // town route: Elizabeth Park, West Hartford side: rose garden, greenhouses (town-park-index.js)
  ...PARK_CENTER, // Park Rd landmarks inside the Center bbox (Center OSM ids; built on both routes)
  'ct23/856285/0': hsHallMain, // town: William H. Hall High School, 975 North Main St (town-hs-hall.js)
  'ct23/724637/0': hsHallStadium, // town: Hall High home grandstand + stadium (press box, bleachers, lights, scoreboard, dugouts)
  'ct23/856452/0': hsConardMain, // town: Conard High School, 110 Beechwood Rd (town-hs-conard.js; + Beechwood Rd sign, flagpole)
  'ct23/732630/0': hsConardStadium, // town: Conard stadium press box + home/visitor bleachers, lights, scoreboard
  w167456373: hsConardTeamHouse, // town: Conard gabled team house east of the track
  'ct23/732563/0': hsConardDugout1B, // town: Conard baseball dugout, first-base side
  'ct23/732554/0': hsConardDugout3B, // town: Conard baseball dugout, third-base side
  ...EAST, // town route: Albany Ave east, Prospect Ave / Kane St, New Park Ave, the Boulevard at Prospect (town-east-index.js)
  ...SCHOOLS, // town route: public elementary and middle schools (town-schools-index.js; Morley also on the default route)
  ...PARKS2, // town route: Westmoor Park farm + education centre, Beachland / Fernridge / Wolcott Parks, Elizabeth Park yard (town-parks2-index.js)
  ...PARKRD, // town route: the Park Rd commercial strip, Quaker Lane South to Prospect Ave (town-parkrd-index.js)
  ...TROUTBROOK, // Farmington Ave at Trout Brook Dr + Park Rd, Butler's to Quaker Lane South, inside the Center bbox (Center OSM ids; both routes)
  w294435583: blackBamboo, // town: Black Bamboo (Chinese restaurant) at Farmington Ave / Vanderbilt Rd: the 2024 black box + the house behind (town-bamboo.js)
  ...EXTRA, // the most visible remaining generic non-residential buildings town-wide: churches, institutions, Elmwood commercial (town-extra-index.js)
  ...ELMWOOD2, // town route: New Britain Ave in Elmwood (2nd pass), the Stop & Shop plaza, the South Main / New Britain Ave west fringe (town-elmwood2-index.js)
  ...CIVIC2, // recognisable buildings still to hand-build (2026-12-07): Center gaps, civic, campuses and private schools (town-civic2-index.js)
  ...REST3, // recognisable buildings still to hand-build (2026-12-07): the remaining sections and C entries (town-rest3-index.js)
  'ct23/735092/0': townHome, // town: residence (hand-built)
  w919005666: residence2, // town: residence 2 (hand-built)
  'ct23/721352/0': residence2Shed, // town: residence 2 (hand-built)
  w919014290: residence3, // town: residence 3 (hand-built)
  w919008412: residence4, // town: residence 4 (hand-built)
  'ct23/721572/0': residence3Garage, // town: residence 3's detached garage (hand-built)
};

// One draw call per landmark adds up (100+ in the Center). Every mesh on the shared material is baked into one merged
// mesh per `cell` metres square, so a street of hand-built buildings costs a few draws; anything else (own material,
// skinned, instanced, userData.noBatch) stays as built. The group's own transform is kept (town-world.js moves it).
function* batchByCellSteps(group, material, cell) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), bins = new Map(), done = [];
  const c = new THREE.Vector3(), m = new THREE.Matrix4();
  group.traverse(o => {
    if (!o.isMesh || o.material !== material || o.isSkinnedMesh || o.isInstancedMesh || o.userData.noBatch) return;
    done.push(o);
  });
  for (let i = 0; i < done.length; i++) {
    const o = done[i], g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld));
    g.computeBoundingBox(); g.boundingBox.getCenter(c);
    const sig = Object.keys(g.attributes).sort().map(k => `${k}${g.attributes[k].itemSize}`).join(',');
    for (const k of Object.keys(g.morphAttributes)) delete g.morphAttributes[k];
    const key = `${Math.floor(c.x / cell)},${Math.floor(c.z / cell)}|${sig}`;
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(g);
    if ((i & 15) === 15) yield 'lm-bin';
  }
  for (const o of done) o.parent.remove(o);
  for (const [key, list] of bins) {
    const g = list.length === 1 ? list[0] : mergeGeometries(list, false);
    if (!g) { console.warn(`landmark batch ${key} failed to merge`); continue; }
    g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, material); mesh.name = `landmarks:${key.split('|')[0]}`;
    group.add(mesh);
    yield 'lm-merge';
  }
}

// Tree keep-outs: a builder may carry `clearTrees`, rings [[x, z], ...] in the frame it builds in (or a function of the
// building record returning them), where no tree should stand (a new lot, a cleared yard). trees.js drops trees inside
// them the way it drops trees on pools and courts, so no other tree moves. map: frame -> the caller's (town route).
export function clearTreesOf(records, map = null) {
  const out = [];
  for (const b of records) {
    const c = LANDMARKS[b.id]?.clearTrees;
    if (!c) continue;
    try { for (const ring of typeof c === 'function' ? c(b) : c) out.push(map ? ring.map(([x, z]) => map(x, z)) : ring); }
    catch (e) { console.warn(`landmark ${b.id}: clearTrees failed:`, e); }
  }
  return out;
}

// Walk blocks: a builder may carry `blocks`, rings [[x, z], ...] in its frame (or a function of the building record
// returning them) that the walker and the bike can't pass but that aren't its footprint (a hedge, a garden fence).
// Returns a Grid of footprint-like obstacle records ({ rings, base, top }: player.js) in the caller's frame (map:
// frame -> the caller's, as clearTreesOf), 2.2 m tall over the highest ground under the ring so it can't be jumped.
export function blocksOf(records, heightAt, map = null) {
  const grid = new Grid(16);
  for (const b of records) {
    const c = LANDMARKS[b.id]?.blocks;
    if (!c) continue;
    try {
      for (const r of typeof c === 'function' ? c(b) : c) {
        const ring = map ? r.map(([x, z]) => map(x, z)) : r;
        let lo = Infinity, hi = -Infinity, x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
        for (const [x, z] of ring) { const h = heightAt(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
        grid.add({ rings: [ring], base: lo, top: hi + 2.2, box: [x0, z0, x1, z1] }, x0, z0, x1, z1);
      }
    } catch (e) { console.warn(`landmark ${b.id}: blocks failed:`, e); }
  }
  return grid;
}

export function buildLandmarks(records, heightAt, opts) {
  const g = buildLandmarksSteps(records, heightAt, opts);
  for (;;) { const r = g.next(); if (r.done) return r.value; }
}
// the same as a generator (yields after each landmark and each merged batch), for the streamed town
export function* buildLandmarksSteps(records, heightAt, { batch = true } = {}) {
  const material = solidMaterial(), group = new THREE.Group(), built = [], lamps = []; // lamps: pools of light (lamp-pools.js addLamp)
  for (const rec of records) {
    const build = LANDMARKS[rec.id];
    if (!build) continue;
    try {
      let obj = build({ THREE, building: rec, heightAt, palette, paint, mergeGeometries, material, lamps });
      if (obj && typeof obj.next === 'function') obj = yield* obj; // a heavy builder can be a generator: it yields 'lm-part' between sections
      obj.name = `landmark:${rec.id}`;
      group.add(obj);
      built.push(rec.id);
    } catch (e) { console.warn(`landmark ${rec.id} failed to build:`, e); } // a silent failure is easy to miss: check toolkit.info.landmarks
    yield 'lm-build';
  }
  if (batch) yield* batchByCellSteps(group, material, batch === true ? 150 : batch);
  const pools = lampPools(lamps, heightAt);   // one draw call for every lamp's pool of light at night
  if (pools) group.add(pools);
  let triangles = 0, drawCalls = 0;
  group.traverse(o => { if (o.isMesh) { drawCalls++; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  return { group, stats: { landmarks: built, drawCalls, triangles } };
}
