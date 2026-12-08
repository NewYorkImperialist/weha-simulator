// town-world.js: the town route (/, ?data=weha-town). The whole town, streamed in 1 km tiles (data/tiles/weha-town/),
// each tile built by the SAME pipeline as the Center (main.js), so walking out of the Center is the same game.
// createTown() is the town as a library (no loop, player or HUD: see its comment); runTownWorld() is WeHa's page on it.
//
// Per tile (rect = its 1 km square):
//   ground    roads.js surface field (distance-field asphalt, curbs, sidewalks, lots) over the rect plus a MARGIN of the
//             neighbours' roads, so both sides of a seam compute the same distances; ground.js paints the canvas with
//             the neighbours' areas and world-anchored lawn patches; terrain.js meshes the rect on one world lattice
//             (shared edge samples) with the terrain shader; grass.js turf mask (stripes, litter) and blades.
//   buildings buildings.js over the tile's own footprints (CT 2023, or the Center's OSM footprints inside the Center
//             bbox, with the hand-built landmarks), one shared material, 250 m chunks, collision records.
//   trees     trees.js placement inside the rect: the tile's 2023 LiDAR tree tops (trees_lidar: real positions, heights,
//             crowns), procedural only for a tile without them; one tree renderer (near tier, far cells) for every tile.
//   streets   streets.js furniture, crosswalks, curbs and lane lines from the tile's streets data plus the margin;
//             each thing is drawn only by the tile that owns its position (Markings and curbs clip to the rect).
//   bridges   bridges.js decks for the tile's own grade-separating bridges (paths with b: each is whole in one tile).
// A tile is built only once its eight neighbours' data have arrived (the data ring is one tile wider than the build
// ring), as a generator that the frame loop runs for a few ms a frame, so crossing into new tiles never stalls.
// Tiles that leave the window are disposed: geometry, per-tile materials, canvases, data textures, minimap layer.
//
// Tiers: desktop keeps tiles within 1000 m of the player (the 3x3 around you), 10 m terrain lattice, 1.5 px/m ground
// paint, 5 ms of build work a frame; phones 650 m (4-6 tiles), 20 m lattice, 1 px/m, 3 ms, canvas scale <= 1.5.
// ?tiles=<metres> overrides the window, ?scale=<x> the canvas scale.
// Past the town line: town-ring.js streams a cheap scenery ring (the neighbours' roads, buildings and trees; never walked)
// in the build time the tiles leave over, once you are within range of it.
// Loading: index.html starts the manifest, terrain, Center and boundary downloads before the modules load; tile data is
// fetched in the order the builds need it (the nearest tile's ring first). The title waits only for the tiles within
// tier.first (500 m) of the start (fetching only their rings until then); the rest of the window builds behind the title
// (10 ms a frame) and then at the tier's budget once you play.
import * as THREE from 'three';
import { makeLatticeField, buildTerrainTile, buildFarTerrain } from './terrain.js';
import { paintGroundSteps, LITTER_REACH } from './ground.js';
import { buildingsSteps } from './buildings.js';
import { lotPlansSteps, lotDressingSteps } from './house-lots.js';
import { placeTreesSteps, createTreeRenderer } from './trees.js';
import { streetsSteps } from './streets.js';
import { surfaceFieldSteps } from './roads.js';
import { buildBridges } from './bridges.js';
import { grassSteps, landmarkLowTris, landmarkLowTrisSteps } from './grass.js';
import { buildPoolsCourts, poolClock } from './pools-courts.js';
import { buildSky } from './sky.js';
import { createPlayer } from './player.js';
import { createTouch, guardContext, isMobile } from './touch.js';
import { createPost } from './post.js';
import { createDaylight } from './daylight.js';
import { installDebug } from './debug.js';
import { U, solidMaterial } from './look.js';
import { createShadows } from './shadows.js';
import { createMinimap } from './minimap.js';
import { LANDMARKS, buildLandmarks, buildLandmarksSteps, clearTreesOf, blocksOf } from './landmarks/index.js';
import { Grid, inside, toPts, area } from './geom.js';
import { farLevels } from './lod.js';
import { createRing } from './town-ring.js';

const TILE = 1000, MARGIN = 40, MAX_FETCHES = 4, EDGE = 30; // EDGE: the ground rim (m) a neighbour's litter may reach into
// on the road? from a tile's surface field bytes (roads.js: r = distance to the carriageway, -6..10 m in 8 bits)
const roadAt = sf => {
  const img = sf.tex.image, d = img.data, nx = img.width, nz = img.height, { x: fx, y: fz, z: fw, w: fd } = sf.rect;
  return (x, z) => { const i = Math.floor((x - fx) / fw * nx), j = Math.floor((z - fz) / fd * nz); return i >= 0 && j >= 0 && i < nx && j < nz && d[(j * nx + i) * 4] / 255 * 16 - 6 < 1; };
};
const TIERS = {
  desk: { load: 1000, keep: 1200, first: 500, lattice: 20, paint: 1.5, budget: 5, scale: 2, trees: 800 },
  phone: { load: 650, keep: 850, first: 500, lattice: 25, fineMin: 4, paint: 1, budget: 3, scale: 1.5, trees: 600 },
};
const $ = id => document.getElementById(id);
const idFor = (x, z) => `x${x >= 0 ? '+' : '-'}${String(Math.abs(x)).padStart(3, '0')}_z${z >= 0 ? '+' : '-'}${String(Math.abs(z)).padStart(3, '0')}`;
const tileCoord = (x, z) => [Math.floor(x / TILE), Math.floor(z / TILE)];
const rectOf = (ix, iz) => [ix * TILE, iz * TILE, (ix + 1) * TILE, (iz + 1) * TILE];
const distToRect = (x, z, [x0, z0, x1, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
const flatBox = (flat, b = [Infinity, Infinity, -Infinity, -Infinity]) => {
  for (let i = 0; i + 1 < flat.length; i += 2) { b[0] = Math.min(b[0], flat[i]); b[1] = Math.min(b[1], flat[i + 1]); b[2] = Math.max(b[2], flat[i]); b[3] = Math.max(b[3], flat[i + 1]); }
  return b;
};
const hits = (b, r) => b[0] <= r[2] && b[2] >= r[0] && b[1] <= r[3] && b[3] >= r[1];
const grow = (r, m) => [r[0] - m, r[1] - m, r[2] + m, r[3] + m];
const ROOFS = { gabled: 'gabled', gable: 'gabled', hipped: 'hipped', hip: 'hipped', pyramidal: 'pyramidal', pyramid: 'pyramidal', flat: 'flat', skillion: 'flat', shed: 'flat' };

// the streaming tier for this device (?tiles=<metres> overrides the window)
export function townTier(mobile = isMobile(), params = new URLSearchParams(location.search)) {
  const tier = { ...TIERS[mobile ? 'phone' : 'desk'] };
  if (params.get('tiles')) { tier.load = +params.get('tiles'); tier.keep = tier.load + 200; }
  return tier;
}

// ---- the town as a library -------------------------------------------------------------------------------------------
// createTown streams the town into `scene` around a focus point and owns no game loop, player, HUD or post pipeline.
// A page (runTownWorld below, or a game) makes the renderer, scene and camera, calls update() once a frame, and draws.
//
//   const town = await createTown({ renderer, scene, camera, start: [x, z], onProgress: (done, total) => {} });
//   town.update(dt, focus, { budget })  plans the tile window around focus ({ x, y, z }: the player), runs up to
//                                       `budget` ms of tile builds (45 ms until the first tiles are in, else
//                                       tier.budget), animates grass, pools, sky, trees and landmark LODs for `camera`
//   town.heightAt(x, z)                 the terrain height (m); town.deckAt(x, z): a bridge deck's height there or null
//   town.colliders.buildings.at(x, z)   building footprint records near a point ({ rings, box, name, ... }: player.js);
//   town.colliders.obstacles.at(x, z)   pool and court-fence colliders; both cover the built tiles only
//   town.withinBoundary(x, z), town.builtAt(x, z)   inside West Hartford; the tile there is built
//   town.on('tile', e => {})            e = { type: 'built' | 'removed', id, rect, tile }: a 1 km tile came or went
//   town.on('ring', e => {})            a ring tile (scenery past the town line) was built
//   town.on('loaded', () => {})         the tiles near the start are built (town.loaded is then true)
//   town.ready()                        resolves once every tile in the window is built (update() must be running)
//   town.spawn                          the Center's spawn: { x, z, yaw, pitch, title, sub } in town metres
// Everything else on the returned object (tiles, stats, ring, ...) is there for WeHa's HUD and debug tools.
// Importing this module has no side effects (no DOM); the shaders read look.js's shared uniforms U (daylight.js drives
// them in WeHa), and shadows.js / post.js are the page's to add.
export async function createTown({ renderer, scene, camera, start = null, onProgress = () => {}, mobile = isMobile(), params = new URLSearchParams(location.search),
  tileSteps = null, fail = msg => { throw new Error(msg); } }) {
  // tileSteps(id, { buildings, paths, areas }, rect): an optional generator run as the last steps of each tile's build
  // (WeHa paints its minimap layer there)
  const tier = townTier(mobile, params);
  const listeners = {}, emit = (ev, e) => { for (const fn of listeners[ev] || []) fn(e); };
  const pre = window.__prefetch || {}, get = u => { const r = pre[u]; delete pre[u]; return r || fetch(u); }; // (index.html starts these before the modules load)
  const [manifestRes, terrainRes, centerRes, boundaryRes] = await Promise.all([
    get('data/tiles/weha-town/manifest.json'), get('data/tiles/weha-town/terrain.json'),
    get('data/weha.json'), get('data/west-hartford-boundary.geojson'),
  ]);
  if (!manifestRes.ok || !terrainRes.ok || !centerRes.ok || !boundaryRes.ok) fail('Could not load town tiles, Center source, or municipal boundary.');
  const [manifest, terrainData, centerData, boundaryData] = await Promise.all([manifestRes.json(), terrainRes.json(), centerRes.json(), boundaryRes.json()]);
  { // the regional grid as tools/town_ring.py packs it (hd: decimetres, each minus the value a row above)
    const t = terrainData.terrain;
    if (t.hd && !t.h) { const n = t.nx, d = Int32Array.from(t.hd); for (let i = n; i < d.length; i++) d[i] += d[i - n]; t.h = Float64Array.from(d, v => v / 10); }
  }
  const field = makeLatticeField(terrainData.terrain, tier.lattice, { coarseMin: tier.fineMin || 0 }), { heightAt } = field;
  const manifestTiles = new Map(manifest.tiles.map(t => [t.tile_id, t]));

  const far = buildFarTerrain(field, TILE, mobile ? 100 : 50); scene.add(far.mesh);
  const sky = buildSky(); scene.add(sky.mesh);

  // ---- the Center, in this frame (docs/town-streaming-implementation-plan.md: the stored-center transform)
  const centerScaleX = 1.0000169090553184, centerOffsetX = -1273.1944730060666, centerOffsetZ = -119.97279000036858;
  const centerToTown = (x, z) => [(x - centerOffsetX) / centerScaleX, z - centerOffsetZ];
  const townToCenter = (x, z) => [centerScaleX * x + centerOffsetX, z + centerOffsetZ];
  const [townLat0, townLon0] = manifest.center, townKx = 111320 * Math.cos(townLat0 * Math.PI / 180);
  const llToTown = (lat, lon) => [(lon - townLon0) * townKx, -(lat - townLat0) * 110574];
  const [south, west, north, east] = centerData.bbox;
  const [cbx0, cbz1] = llToTown(south, west), [cbx1, cbz0] = llToTown(north, east), centerBox = [cbx0, cbz0, cbx1, cbz1];
  const inCenterBox = (x, z) => x >= cbx0 && x < cbx1 && z >= cbz0 && z < cbz1;
  const centerOrigin = centerToTown(0, 0);
  // the Center's footprints (LiDAR heights, landmark ids) in town metres, by tile of their middle
  const centerBuildings = new Map(), centerGrid = new Grid(32), centerIds = new Set();
  for (const b of centerData.buildings) {
    const rings = b.rings.map(r => { const o = []; for (let i = 0; i + 1 < r.length; i += 2) o.push(...centerToTown(r[i], r[i + 1])); return o; });
    const bx = flatBox(rings[0]), id = idFor(...tileCoord((bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2)), t = { ...b, rings };
    (centerBuildings.get(id) ?? centerBuildings.set(id, []).get(id)).push(t);
    centerGrid.add({ rings: rings.map(toPts) }, ...bx); centerIds.add(b.id);
  }
  const landmarkIds = new Set(Object.keys(LANDMARKS));
  // Vertical datum: the Center data (data/weha.json) has terrain y = NAVD88 - 39.51 m, the town tiles y = NAVD88 - 46.63
  // (manifest building_heights.terrain_zero_navd88_m). Several Center builders place parts at LiDAR ABSOLUTE heights in
  // the Center datum, so the Center landmarks are built in the Center datum (ground = town ground + DY) and their root
  // is lowered by DY: ground-relative and absolute parts both land on the town's ground.
  const CENTER_ZERO_NAVD88 = 39.51; // (weha.json carries no datum field; measured when the Center was baked)
  const DY = (manifest.building_heights?.terrain_zero_navd88_m ?? 46.63) - CENTER_ZERO_NAVD88;
  const heightAtCenter = (x, z) => heightAt(...centerToTown(x, z)) + DY;
  const landmarkSource = { buildings: centerData.buildings.filter(b => landmarkIds.has(b.id)), paths: centerData.paths, areas: [] };
  // ---- the municipal boundary: where tiles exist and where the player may walk
  const boundaryFeature = boundaryData.features?.[0]?.geometry;
  const boundaryLL = boundaryFeature?.type === 'Polygon' ? boundaryFeature.coordinates[0] : boundaryFeature?.coordinates?.[0]?.[0];
  if (!boundaryLL?.length) fail('The municipal boundary file has no exterior ring.');
  const boundary = boundaryLL.map(([lon, lat]) => llToTown(lat, lon)), boundaryBox = flatBox(boundary.flat());
  const withinBoundary = (x, z) => inside([boundary], x, z);
  let ringRoads = () => null; // town-ring.js roadsIn once the ring exists: the grass keeps off its road ribbons
  const covered = new Map();
  const tileCovered = r => { const k = r.join(); if (!covered.has(k)) covered.set(k, coveredNow(r)); return covered.get(k); };
  const coveredNow = r => {
    if (!hits(boundaryBox, r)) return false;
    for (let x = r[0]; x <= r[2]; x += 100) for (let z = r[1]; z <= r[3]; z += 100) if (withinBoundary(x, z)) return true;
    return boundary.some(([x, z]) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
  };

  // ---- shared drawing state
  // trees: near-tier card LOD on (?treelod=0 turns it off), and far cells of 1/6 tile with nearer blob levels, so a cell
  // switches to fewer lumps close to where its trees do (town woods: 2.0M -> 1.2M triangles, -1.2 ms GPU on desktop)
  const tq = new URLSearchParams(location.search).get('treelod');
  const treeR = createTreeRenderer({ farCell: 1000 / 6, far: tier.trees, lod: tq !== '0', farLod: [220, 450] }); scene.add(treeR.group);
  // the ring's trees (town-ring.js): the same prototypes and look in a renderer of their own: 500 m far cells (the town's
  // 1/6 tile cells cost ~70 draw calls a ring tile), the one- and three-lump blobs sooner (120 / 250 m), small near caps
  const ringTrees = createTreeRenderer({ farCell: 500, far: tier.trees, farLod: [120, 250], caps: new Array(7).fill(mobile ? 200 : 400) }); scene.add(ringTrees.group);
  const streetMat = solidMaterial(), grassClock = { value: 0 };
  const styleTransform = townToCenter;

  // ---- tiles
  // T: { id, ix, iz, rect, state: fetching | data | none | error | queued | building | built, data, built, ms }
  const tiles = new Map(), semanticByOsm = new Map();
  let fetching = 0, building = null, loaded = false; // (loaded: the title's tiles are built)
  const stats = { built: 0, disposed: 0, builds: [], phase: {}, maxStep: 0, maxStepAt: '', frames: [], fetchMs: [] };
  const tileAt = id => { let T = tiles.get(id); if (!T) { const [ix, iz] = id.match(/x([+-]\d+)_z([+-]\d+)/).slice(1).map(Number); tiles.set(id, T = { id, ix, iz, rect: rectOf(ix, iz), state: 'new' }); } return T; };
  const neighbours = T => { const out = []; for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (dx || dz) out.push(tileAt(idFor(T.ix + dx, T.iz + dz))); return out; };
  const hasData = T => T.state !== 'new' && T.state !== 'fetching';

  // prepare a fetched tile: bounding boxes for the margin queries, footprints chosen and normalised
  const prepare = (T, raw) => {
    const d = { paths: raw.paths || [], areas: raw.areas || [], trees: raw.trees || [], lidar: raw.trees_lidar?.d?.length ? raw.trees_lidar : null, streets: raw.streets || {}, rawBuildings: raw.buildings_2023 || [], parking: raw.parking || null };
    for (const p of d.paths) p.box = flatBox(p.p);
    for (const a of d.areas) a.box = flatBox(a.rings[0]);
    const s = d.streets;
    for (const k of ['roads', 'crossings', 'sidewalks']) s[k] = (s[k] || []).map(r => (Array.isArray(r) ? { p: r, box: flatBox(r) } : { ...r, box: flatBox(r.p) }));
    s.nodes = s.nodes || {};
    for (const b of raw.osm_buildings || []) semanticByOsm.set(b.id, b);
    for (const b of d.rawBuildings) if (b.pg) b.lot = `${T.id}/${b.pg}`; // (footprints on one parcel: house-style.js, house-lots.js)
    T.osm = raw.osm_buildings || [];
    T.data = d;
  };
  // footprints a tile builds (done at build time, when the neighbours' OSM records have arrived too)
  const footprints = T => {
    const out = [];
    const measured = b => /lidar|ct3d|measured/i.test(b.height_source || '');
    for (const b of T.data.rawBuildings) {
      const bx = flatBox(b.rings[0]), cx = (bx[0] + bx[2]) / 2, cz = (bx[1] + bx[3]) / 2;
      // (a footprint across the Center box's edge is the town's unless the Center has it: weha.json holds only what lies inside)
      if ((inCenterBox(bx[0], bx[1]) && inCenterBox(bx[2] - 1e-6, bx[3] - 1e-6)) || (b.osm_id && centerIds.has(b.osm_id)) || centerGrid.at(cx, cz).some(r => inside(r.rings, cx, cz))) continue; // the Center's own footprints stand here
      const osm = b.osm_id ? semanticByOsm.get(b.osm_id) : null, ct3d = b.height_source === 'ct3d-2023';
      // measured (CT 3D Buildings 2023): the record's own height, roof and pitch; OSM only for name, kind and levels.
      // roof_shape 'flat' is passed as 'flat' (buildings.js: no pitched roof), 'mixed' left to the builder.
      const h = ct3d || measured(b) ? b.h : Number.isFinite(osm?.h) ? osm.h : b.h;
      const roof = ct3d ? (b.roof ? ROOFS[b.roof] : b.roof_shape === 'flat' ? 'flat' : undefined) : ROOFS[String(b.roof ?? osm?.roof ?? '').toLowerCase()];
      const pitch = ct3d && b.roof ? b.roof_pitch : undefined;
      const lv = b.lv ?? b.levels ?? (b.osm_id ? (b.osm_lv || osm?.lv) : undefined);
      out.push({ id: b.osm_id || b.id, h: Math.max(2.5, h || 6), rings: b.rings, name: b.osm_id ? (b.osm_name || osm?.name) : undefined,
        kind: b.osm_id ? (b.osm_kind || osm?.kind) : undefined, lv, roof, pitch, height_source: b.height_source, ct: b }); // (ct: assessor and imagery fields for buildings.js)
    }
    for (const b of centerBuildings.get(T.id) || []) out.push(b);
    return out;
  };

  const fetchTile = T => {
    const row = manifestTiles.get(T.id);
    if (!row) { T.state = tileCovered(T.rect) ? 'data' : 'none'; prepare(T, {}); return; }
    T.state = 'fetching'; fetching++;
    const t0 = performance.now();
    fetch(`data/tiles/weha-town/${row.file}`).then(r => { if (!r.ok) throw new Error(`${r.status}`); return r.json(); })
      .then(raw => { prepare(T, raw); T.state = 'data'; stats.fetchMs.push(Math.round(performance.now() - t0)); })
      .catch(e => { console.warn('town: tile unavailable', T.id, e); prepare(T, {}); T.state = 'error'; })
      .finally(() => { fetching--; });
  };

  // the data a tile builds from: its own, plus everything of its neighbours' that reaches within MARGIN of its rect
  const assemble = T => {
    const ex = grow(T.rect, MARGIN), D = T.data, near = neighbours(T).filter(n => n.data);
    const pick = (list, key) => { const out = list.slice(); for (const n of near) for (const f of n.data[key]) if (hits(f.box, ex)) out.push(f); return out; };
    const paths = pick(D.paths, 'paths'), areas = D.areas.slice(), padAreas = [], pad = grow(T.rect, 10);
    for (const n of near) for (const a of n.data.areas) if (hits(a.box, T.rect)) areas.push(a); else if (hits(a.box, pad)) padAreas.push(a); // (padAreas: only the ground paint's few texels past the rect)
    const own = T.foot = footprints(T), maskB = own.slice();
    for (const n of near) for (const b of n.foot ?? (n.foot = n.data ? footprints(n) : [])) if (hits(flatBox(b.rings[0]), ex)) maskB.push(b);
    const S = D.streets, streets = { nodes: {} };
    for (const k of ['roads', 'crossings', 'sidewalks']) {
      streets[k] = (S[k] || []).slice();
      for (const n of near) for (const r of n.data.streets[k] || []) if (hits(r.box, ex)) streets[k].push(r);
    }
    for (const [k, flat] of Object.entries(S.nodes)) streets.nodes[k] = flat.slice();
    for (const n of near) for (const [k, flat] of Object.entries(n.data.streets.nodes || {})) {
      const o = streets.nodes[k] ?? (streets.nodes[k] = []);
      for (let i = 0; i + 1 < flat.length; i += 2) if (flat[i] >= ex[0] && flat[i] <= ex[2] && flat[i + 1] >= ex[1] && flat[i + 1] <= ex[3]) o.push(flat[i], flat[i + 1]);
    }
    streets.roads = streets.roads.map(r => ({ ...r, p: r.p })); streets.crossings = streets.crossings.map(r => r.p); streets.sidewalks = streets.sidewalks.map(r => r.p);
    // measured trees (2023 LiDAR tops): the tile's own, then the neighbours' (trees.js matches OSM trees across the seam)
    const lidar = D.lidar ? [D.lidar, ...near.map(n => n.data.lidar).filter(Boolean)] : null;
    return { paths, areas, padAreas, own, maskB, trees: D.trees, lidar, streets };
  };

  // ---- one tile, as a generator: every yield is a point where the frame may end
  let phase = '';
  function* buildTile(T) {
    phase = 'assemble';
    const rect = T.rect, [x0, z0, x1, z1] = rect, seed = (Math.imul(T.ix, 73856093) ^ Math.imul(T.iz, 19349663)) >>> 0;
    const A = assemble(T);
    yield;
    const fieldRect = { x0: x0 - MARGIN, z0: z0 - MARGIN, W: x1 - x0 + 2 * MARGIN, D: z1 - z0 + 2 * MARGIN };
    // house lots (house-lots.js): every house the surface sees is planned once (cached per record, so both sides of
    // a seam agree); the driveways are painted with the paving, the front walks keep the grass off
    phase = 'lots';
    const lots = yield* lotPlansSteps(A.maskB, A.paths, A.areas, [x0 - MARGIN, z0 - MARGIN, x1 + MARGIN, z1 + MARGIN], b => !!LANDMARKS[b.id]);
    const paved = lots.drives.length ? A.areas.concat(lots.drives) : A.areas;
    phase = 'surface';
    const surface = yield* surfaceFieldSteps({ paths: A.paths, areas: paved, buildings: A.maskB }, fieldRect, renderer, styleTransform, { local: true, splitCore: true });
    const tileField = { x0, z0, W: x1 - x0, D: z1 - z0, paintScale: tier.paint, heightAt, styleTransform };
    phase = 'ground';
    const ground = yield* paintGroundSteps({ areas: A.padAreas.length ? A.areas.concat(A.padAreas) : A.areas, paths: A.paths }, tileField, renderer, { surface, world: true, seed });
    phase = 'buildings';
    const buildings = yield* buildingsSteps({ buildings: A.own, paths: A.paths }, heightAt, { has: id => !!LANDMARKS[id] }, styleTransform, { material: true, chunk: 500, lots: lots.ctx }); // (ids registered at any time)
    // hand-built landmarks outside the Center (src/landmarks LANDMARKS, keyed by OSM id or CT id): built here per tile,
    // batched per tile; the footprint keeps its collision record. A builder that fails falls back to the extrusion.
    phase = 'landmarks';
    const lmSrc = new Map(A.own.filter(b => LANDMARKS[b.id] && !centerIds.has(b.id)).map(b => [b.id, b]));
    let tileLm = null;
    if (lmSrc.size) {
      const recs = buildings.records.filter(r => lmSrc.has(r.id)).map(r => { const b = lmSrc.get(r.id); return { kind: b.kind, lv: b.lv, roof: b.roof, pitch: b.pitch, height_source: b.height_source, ...r }; });
      tileLm = yield* buildLandmarksSteps(recs, heightAt, { batch: true }); // (a landmark a step)
      tileLm.group.name = `landmarks:${T.id}`;
      tileLm.group.traverse(o => { if (o.isMesh) o.castShadow = true; });
      tileLm.lod = farLevels(tileLm.group.children); yield; yield* tileLm.lod.steps(); // (far levels, a mesh a step)
      const failed = [...lmSrc.keys()].filter(id => !tileLm.stats.landmarks.includes(id));
      if (failed.length) {
        console.warn('town: landmark builders failed, generic extrusion instead:', failed.join(', '));
        const fb = yield* buildingsSteps({ buildings: failed.map(id => lmSrc.get(id)), paths: A.paths }, heightAt, new Set(), styleTransform, { material: true, chunk: 500 });
        buildings.group.add(fb.group);
      }
      yield;
    }
    // masks see the neighbours' footprints too (no tree or lamp in a house just over the seam)
    const maskGrid = new Grid(16), maskRecords = [];
    for (const r of buildings.records) { maskGrid.add(r, ...r.box); maskRecords.push(r); }
    for (const b of A.maskB) if (!A.own.includes(b)) { const rings = b.rings.map(toPts), bx = flatBox(b.rings[0]), r = { rings, box: bx }; maskGrid.add(r, ...bx); maskRecords.push(r); }
    const masks = { grid: maskGrid, records: maskRecords };
    yield;
    phase = 'trees';
    // the built neighbours' trees whose shade and litter reach over the seam paint here too (and this tile's into them,
    // below), so litter and shade run on across tile edges whichever side was built first
    const painted = new Set(), extra = [];
    for (const N of neighbours(T)) if (N.built) { painted.add(N.id); for (const t of N.built.place.litter) if (distToRect(t.x, t.z, rect) < LITTER_REACH(t.r)) extra.push(t); }
    const groundL = Object.assign(Object.create(ground), { litterSteps: items => ground.litterSteps(extra.length ? items.concat(extra) : items) });
    // fields (pitches, paving) that keep trees off: also the neighbours' within reach of a stadium track (~110 m)
    const fieldAreas = A.areas.slice(), reach = grow(rect, 110);
    for (const N of neighbours(T)) for (const a of N.data?.areas || []) if ((a.k === 'pitch' || a.k === 'paving') && !fieldAreas.includes(a) && hits(a.box, reach)) fieldAreas.push(a);
    // landmark keep-outs (clearTrees) of this tile's and its neighbours' landmarks (A.maskB), whichever is built first;
    // the Center's builders give theirs in Center metres
    const clearTrees = [...clearTreesOf(A.maskB.filter(b => !centerIds.has(b.id))), ...clearTreesOf(A.maskB.filter(b => centerIds.has(b.id)), centerToTown)];
    const place = yield* placeTreesSteps({ trees: A.trees, lidar: A.lidar, areas: A.areas, fields: fieldAreas, paths: A.paths, terrain: { x0, z0, dx: x1 - x0, dz: z1 - z0, nx: 2, nz: 2 } },
      heightAt, masks, groundL, spawn, seed, { rect, clearTrees });
    ground.release();
    phase = 'streets';
    const streets = yield* streetsSteps({ data: { paths: A.paths }, heightAt, buildings: masks, mobile, streetData: A.streets, surface, rect, origin: centerOrigin, quiet: true, material: streetMat, lots: T.data.parking });
    phase = 'dressing'; // front walks, mailboxes, shrubs and fences of the tile's own houses (house-lots.js), with the street furniture
    const dress = yield* lotDressingSteps(A.own.filter(b => b.ct && !LANDMARKS[b.id]), heightAt, { mobile });
    if (dress.group.children.length) { streets.group.add(dress.group); const su = streets.update; streets.update = cam => { su?.(cam); dress.update(cam); }; }
    phase = 'bridges';
    const bridges = buildBridges({ bridges: T.data.paths.filter(p => p.b), paths: A.paths, heightAt, material: streetMat });
    const centerTile = hits(centerBox, rect);
    phase = 'pools'; // the tile's own pools and courts (areas owned by this tile), on the shared solid material
    const pools = buildPoolsCourts(T.data.areas, heightAt, { material: streetMat });
    yield;
    phase = 'terrain';
    const terrain = buildTerrainTile(field, rect, ground.texture); // (before the grass: it hands the terrain its turf mask)
    yield;
    phase = 'grass';
    let tileLow = centerTile ? lowTris : null;
    if (tileLm) { const t = yield* landmarkLowTrisSteps(tileLm.group, heightAt); if (tileLow) { const u = new Float32Array(tileLow.length + t.length); u.set(tileLow); u.set(t, tileLow.length); tileLow = u; } else tileLow = t; }
    const grass = yield* grassSteps({ data: { buildings: A.maskB, areas: lots.walks.length ? paved.concat(lots.walks) : paved }, field: { ...tileField, heightAt }, ground, mobile, rect, lowTris: tileLow, clock: grassClock, lazy: true, quiet: true,
      avoid: (x0, z0, x1, z1) => ringRoads(x0, z0, x1, z1) }); // (no blades on the ring's road ribbons past the town line)
    yield;
    phase = 'upload'; renderer.initTexture(ground.texture); yield;
    renderer.initTexture(surface.tex); yield;
    if (grass.mask?.tex) { renderer.initTexture(grass.mask.tex); yield; }
    ground.keepEdges(EDGE); // (rims for neighbours built later)
    ground.canvas.width = ground.canvas.height = 1; // uploaded: free the 2D canvas (the texture lives on the GPU)
    surface.road = null; // (curbs and props are placed; grass reads the field's bytes, which stay)
    // this tile's trees by a seam into the neighbours built before it: their ground rims and turf masks
    phase = 'seams';
    for (const N of neighbours(T)) {
      const NB = N.built; if (!NB || NB.painted.has(T.id)) continue;
      const items = place.litter.filter(t => distToRect(t.x, t.z, N.rect) < LITTER_REACH(t.r));
      if (items.length) {
        yield* NB.ground.paintEdges(items, roadAt(NB.surface), renderer, () => N.built === NB);
        for (let k = 0; k < items.length; k += 120) { if (N.built !== NB) break; NB.grass.addLitter?.(items.slice(k, k + 120), renderer); yield; }
      }
      NB.painted.add(T.id);
      yield;
    }
    // the page's own per-tile work (WeHa: the minimap's bitmap of this tile)
    if (tileSteps) { phase = 'minimap'; yield* tileSteps(T.id, { buildings: A.maskB, paths: A.paths, areas: A.areas }, rect); }
    yield;
    // named roads (for the HUD) and named areas
    const streetSegs = [];
    for (const p of T.data.paths) if (p.n && p.k === 'road') for (let i = 0; i + 3 < p.p.length; i += 2) streetSegs.push([p.p[i], p.p[i + 1], p.p[i + 2], p.p[i + 3], p.w / 2 + 5, p.n]);
    const named = T.data.areas.filter(a => a.name && a.k !== 'paving').map(a => ({ name: a.name, rings: a.rings.map(toPts), box: a.box, size: Math.abs(area(toPts(a.rings[0]))) }));
    return { terrain, buildings, streets, bridges, grass, ground, surface, place, painted, landmarks: tileLm, pools, streetSegs, named, osm: T.osm,
      bytes: Math.round(((x1 - x0) * tier.paint) ** 2 * 4 * 1.33 + surface.nx * surface.nz * 4 * 1.33 + (x1 - x0) * (z1 - z0) * 4) };
  }

  // put a finished tile in the world
  const attach = (T, B) => {
    const group = new THREE.Group(); group.name = `tile:${T.id}`;
    B.terrain.receiveShadow = true;
    group.add(B.terrain, B.buildings.group, B.streets.group, B.grass.mesh);
    if (B.landmarks) group.add(B.landmarks.group); // (after the four the debug tools index by position)
    if (B.pools.group.children.length) group.add(B.pools.group);
    if (B.bridges.group.children.length) group.add(B.bridges.group);
    scene.add(group);
    B.group = group; B.trees = treeR.add(B.place);
    if (B.landmarks) { B.lod = B.landmarks.lod; lmLods.add(B.lod); }
    T.built = B; T.state = 'built';
    let bytes = 0; group.traverse(o => { if (o.geometry) for (const a of Object.values(o.geometry.attributes)) bytes += a.array?.byteLength || 0; });
    B.geoBytes = bytes;
    far.setHoles([...tiles.values()].filter(t => t.state === 'built').map(t => t.rect));
    stats.built++;
    emit('tile', { type: 'built', id: T.id, rect: T.rect, tile: T }); // (WeHa: redraw the sun map with it)
  };
  const detach = T => {
    const B = T.built; if (!B) return;
    if (B.lod) { lmLods.delete(B.lod); B.lod.dispose(); } // (full geometry back on the meshes, levels freed)
    scene.remove(B.group);
    B.group.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
    B.terrain.material.dispose();
    if (B.landmarks) B.landmarks.group.traverse(o => { if (o.isMesh) o.material.dispose?.(); });
    B.ground.texture.dispose(); B.surface.tex.dispose(); B.grass.dispose();
    B.trees.remove();
    T.built = null; T.state = 'data';
    far.setHoles([...tiles.values()].filter(t => t.state === 'built').map(t => t.rect));
    stats.disposed++;
    emit('tile', { type: 'removed', id: T.id, rect: T.rect, tile: T }); // (WeHa: drop its minimap layer, redraw the sun map)
  };

  // ---- the window: which tiles to build, which to keep, which data to fetch
  let desired = new Set();
  const plan = (x, z) => {
    const [cx, cz] = tileCoord(x, z), next = new Set(), R = Math.ceil(tier.keep / TILE);
    for (let ix = cx - R; ix <= cx + R; ix++) for (let iz = cz - R; iz <= cz + R; iz++) {
      const r = rectOf(ix, iz), d = distToRect(x, z, r), id = idFor(ix, iz);
      if (d > tier.keep) continue;
      if (d > tier.load && !tiles.get(id)?.built) continue; // keep what is built a little further than we start building
      if (manifestTiles.has(id) || tileCovered(r)) next.add(id);
    }
    desired = next;
    for (const T of tiles.values()) if (T.built && !desired.has(T.id)) detach(T);
    if (building && !desired.has(building.T.id)) { building = null; } // (its half-built objects are dropped: nothing was added yet)
    // data ring: the desired tiles and their neighbours, in the order they are needed: the nearest tile's ring first (a tile
    // builds once its ring has arrived), then the next one's; until the title's tiles are built, only their rings
    const need = new Set(), near = T => distToRect(x, z, T.rect);
    for (const T of [...desired].map(tileAt).sort((a, b) => near(a) - near(b))) {
      if (!loaded && near(T) > tier.first) continue;
      need.add(T); for (const n of neighbours(T).sort((a, b) => near(a) - near(b))) need.add(n);
    }
    for (const T of need) { if (fetching >= MAX_FETCHES) break; if (T.state === 'new') fetchTile(T); }
    // forget the data of tiles far outside the ring
    for (const T of tiles.values()) if (!need.has(T) && hasData(T) && !T.built && distToRect(x, z, T.rect) > tier.keep + 2 * TILE) {
      for (const b of T.osm || []) if (semanticByOsm.get(b.id) === b) semanticByOsm.delete(b.id);
      tiles.delete(T.id);
    }
  };
  const nextBuild = (x, z) => {
    let best = null, bd = Infinity;
    for (const id of desired) {
      const T = tileAt(id);
      if (T.built || T.state === 'none' || T.state === 'error' || !hasData(T) || !neighbours(T).every(hasData)) continue;
      const d = distToRect(x, z, T.rect); if (d < bd) { bd = d; best = T; }
    }
    return best;
  };
  // run build work for up to `ms` this frame
  const pump = ms => {
    const t0 = performance.now(), log = stats.trace ? (stats.pumpLog = []) : null; // (debug: toolkit.town.stats.trace = [] records every frame's parts and build steps)
    for (;;) {
      if (!building) {
        const T = nextBuild(focus.x, focus.z); if (!T) return;
        building = { T, gen: buildTile(T), t0: performance.now(), cpu: 0, steps: 0, max: 0 };
      }
      const s0 = performance.now();
      let r;
      try { r = building.gen.next(); } catch (e) { console.error('town: tile build failed', building.T.id, e); building.T.state = 'error'; building = null; continue; }
      const dt = performance.now() - s0;
      building.cpu += dt; building.steps++; if (dt > building.max) { building.max = dt; building.maxPhase = phase; }
      const ph = typeof r.value === 'string' && !r.done ? `${phase}:${r.value}` : phase;
      stats.phase[ph] = Math.max(stats.phase[ph] || 0, +dt.toFixed(1));
      if (log && dt > 1) log.push(`${ph} ${dt.toFixed(1)}`);
      if (dt > stats.maxStep && loaded) { stats.maxStep = dt; stats.maxStepAt = building.T.id; }
      if (r.done) {
        const a0 = performance.now(); attach(building.T, r.value); const at = performance.now() - a0;
        if (log) log.push(`attach ${at.toFixed(1)}`);
        stats.builds.push({ id: building.T.id, cpuMs: Math.round(building.cpu + at), wallMs: Math.round(performance.now() - building.t0), steps: building.steps, maxStepMs: +Math.max(building.max, at).toFixed(1), maxPhase: building.maxPhase, attachMs: +at.toFixed(1) });
        building = null;
      }
      if (performance.now() - t0 > ms) return;
    }
  };

  // start the first tiles' downloads now (nearest first), before the Center's landmarks are built below
  const [spawnX, spawnZ] = centerToTown(centerData.spawn.x, centerData.spawn.z);
  const spawn = { x: spawnX, z: spawnZ };
  const [startX, startZ] = start ?? [spawnX, spawnZ], focus = new THREE.Vector3(startX, heightAt(startX, startZ), startZ); // (what update() streams around)
  plan(focus.x, focus.z);

  // ---- the Center's hand-built landmarks (one group, in the Center's frame)
  const landmarkRecords = (() => { const g = buildingsSteps(landmarkSource, heightAtCenter, landmarkIds); for (;;) { const r = g.next(); if (r.done) return r.value.records; } })();
  const landmarkBuilt = buildLandmarks(landmarkRecords, heightAtCenter);
  const landmarkRoot = new THREE.Group();
  landmarkRoot.position.set(-centerOffsetX / centerScaleX, -DY, -centerOffsetZ);
  landmarkRoot.scale.x = 1 / centerScaleX; landmarkRoot.add(landmarkBuilt.group); scene.add(landmarkRoot);
  landmarkBuilt.group.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const lowTris = landmarkLowTris(landmarkRoot, heightAt); // grass stays off plinths, porches and steps
  // far levels for the landmark batches (lod.js): from 1-2 km away most of the Center's ~490k landmark triangles are
  // sub-pixel (Bugbee, Morley, the Boulevard, Prospect Ave: 0.3-0.4M fewer drawn, 0.5-1 ms on an M1); ?lod=0 turns them off
  const lodQ = { on: params.get('lod') !== '0' }, lmLods = new Set(), landmarkLod = farLevels(landmarkBuilt.group.children); lmLods.add(landmarkLod);
  let lodJob = landmarkLod.steps(); // (built in slices while the first tiles load, ~300 ms in all on an M1)

  // ---- what a walker or a car collides with: the built tiles' footprints, pools and court fences, bridge decks
  const builtAt = (x, z) => tiles.get(idFor(...tileCoord(x, z)))?.built;
  const buildingIndex = { at(x, z) {
    const out = [];
    for (const T of tiles.values()) if (T.built && x >= T.rect[0] - 60 && x <= T.rect[2] + 60 && z >= T.rect[1] - 60 && z <= T.rect[3] + 60) for (const b of T.built.buildings.grid.at(x, z)) out.push(b);
    return out;
  } };
  // pools and court fences (each built tile's own colliders: they come and go with the tile), and the Center
  // landmarks' walk blocks (a hedge, a fence: landmarks/index.js blocksOf, in town metres)
  const landmarkBlocks = blocksOf(landmarkRecords, heightAt, centerToTown);
  const obstacleIndex = { at(x, z) {
    const out = [...landmarkBlocks.at(x, z)];
    for (const T of tiles.values()) if (T.built && x >= T.rect[0] - 60 && x <= T.rect[2] + 60 && z >= T.rect[1] - 60 && z <= T.rect[3] + 60) for (const b of T.built.pools.colliders.at(x, z)) out.push(b);
    return out;
  } };
  // the deck height of a bridge (bridges.js) over a point, or null
  const deckAt = (x, z) => { let d = null; for (const T of tiles.values()) if (T.built?.bridges.stats.bridges && x >= T.rect[0] - 300 && x <= T.rect[2] + 300 && z >= T.rect[1] - 300 && z <= T.rect[3] + 300) { const y = T.built.bridges.deckAt(x, z); if (y !== null && (d === null || y > d)) d = y; } return d; };

  // ---- scenery past the town line (town-ring.js): the neighbours' roads, buildings and trees, looked at, never walked (?ring=0: off)
  const ring = createRing({ ring: params.get('ring') === '0' ? null : manifest.ring, base: 'data/tiles/weha-town/', heightAt, terrain: terrainData.terrain, farStep: mobile ? 100 : 50,
    townTile: id => { const [ix, iz] = id.match(/x([+-]\d+)_z([+-]\d+)/).slice(1).map(Number); return manifestTiles.has(id) || tileCovered(rectOf(ix, iz)); },
    treeR: ringTrees, styleTransform, mobile, shadows: { rescan: () => emit('ring', { type: 'built' }) }, range: tier.load, keep: tier.keep - tier.load,
    onBuilt: box => { for (const T of tiles.values()) if (T.built && hits(T.rect, box)) T.built.grass.refresh?.(box); } });
  scene.add(ring.group); ringRoads = ring.roadsIn;

  // ---- one frame of streaming and animation (no drawing). stats.parts: the times after plan, pump, trees and tiles
  const initial = new Set();
  const update = (dt, at = focus, { budget = tier.budget } = {}) => {
    focus.set(at.x, at.y ?? heightAt(at.x, at.z), at.z); // (grass.js bends the blades round its y too)
    const P = stats.parts = [performance.now()];
    plan(focus.x, focus.z); P.push(performance.now());
    budget = !loaded ? 45 : budget; // (until the first tiles are in: more a frame)
    pump(budget);
    ring.plan(focus.x, focus.z); ring.pump(budget - (performance.now() - P[1])); P.push(performance.now()); // (the ring: what the town's builds leave)
    grassClock.value += dt; poolClock.value += dt;
    sky.update(camera.position); treeR.update(camera.position); ringTrees.update(camera.position); P.push(performance.now());
    for (const T of tiles.values()) if (T.built) { T.built.streets.update?.(camera.position); T.built.grass.update(dt, focus, camera); }
    P.push(performance.now());
    landmarkRoot.visible = [...tiles.values()].some(T => T.built && hits(centerBox, T.rect));
    if (lodJob && !loaded) { const t0 = performance.now(); while (performance.now() - t0 < 12) if (lodJob.next().done) { lodJob = null; break; } } // (during the loading screen)
    for (const L of lmLods) L.update(camera, lodQ.on ? renderer.domElement.height : 0); // (toolkit.town.lodQ.on = false: full meshes)
    if (!loaded) {
      // the first tiles: those within tier.first of the start (the rest build behind the title and as you go)
      if (!initial.size) for (const id of desired) if (distToRect(focus.x, focus.z, tileAt(id).rect) <= tier.first) initial.add(id);
      const done = [...initial].filter(id => tiles.get(id)?.built || ['none', 'error'].includes(tiles.get(id)?.state)).length;
      onProgress(done, initial.size);
      if (done === initial.size && !lodJob) { loaded = true; town.loaded = true; emit('loaded'); }
    }
  };

  const tileStats = () => {
    const built = [...tiles.values()].filter(t => t.built), f = stats.frames.slice().sort((a, b) => a - b);
    return {
      tiles: built.map(t => t.id), desired: desired.size, fetched: [...tiles.values()].filter(hasData).length, building: building?.T.id || null,
      builds: stats.builds.slice(-12), phaseMaxMs: stats.phase, maxStepMs: +stats.maxStep.toFixed(1), maxStepAt: stats.maxStepAt, built: stats.built, disposed: stats.disposed,
      frameP50: f.length ? +f[f.length >> 1].toFixed(1) : 0, frameP99: f.length ? +f[Math.floor(f.length * 0.99)].toFixed(1) : 0, worstFrame: +stats.worst.toFixed(1),
      estTextureMB: Math.round(built.reduce((s, t) => s + t.built.bytes, 0) / 1e6), estGeometryMB: Math.round(built.reduce((s, t) => s + t.built.geoBytes, 0) / 1e6),
      cpuMs: +(stats.cpuMs || 0).toFixed(2), gl: { ...renderer.info.memory }, trees: treeR.stats.trees, tier: { ...tier, mobile },
    };
  };
  stats.worst = 0; // (the page's frame timing: stats.frames, stats.worst, stats.cpuMs)

  const town = {
    update, heightAt, deckAt, withinBoundary, builtAt, spawn: { ...centerData.spawn, x: spawnX, z: spawnZ },
    colliders: { buildings: buildingIndex, obstacles: obstacleIndex },
    on: (ev, fn) => { (listeners[ev] ||= []).push(fn); return () => { listeners[ev] = listeners[ev].filter(f => f !== fn); }; },
    loaded: false,
    // resolves once every tile in the window is built (update() must be running)
    ready: (timeout = 60000) => new Promise(res => { const t0 = performance.now(); const poll = () => { const ok = [...desired].every(id => tiles.get(id)?.built || ['none', 'error'].includes(tiles.get(id)?.state)); if (ok || performance.now() - t0 > timeout) res(ok); else setTimeout(poll, 50); }; poll(); }),
    // for WeHa's HUD and debug tools
    tier, manifest, boundaryBox, centerOrigin, llToTown, tiles, footprints, stats, tileStats, ring, ringTrees, lodQ,
    lod: () => [...lmLods].map(L => L.stats), landmarkStats: landmarkBuilt.stats, buildingId: () => building?.T.id || '',
    landmarks: () => [...tiles.values()].filter(T => T.built?.landmarks).flatMap(T => T.built.landmarks.stats.landmarks),
  };
  return town;
}

// ---- WeHa's page: the town plus the player, HUD, shadows, post and the frame loop ----------------------------------------
export async function runTownWorld({ canvas, bar }) {
  const { setPlace } = await import('./hud.js'); // (main.js has already run it; a static import here would make importing createTown build WeHa's HUD)
  const fail = msg => { $('status').textContent = msg; $('loading').classList.add('error'); throw new Error(msg); };
  const params = new URLSearchParams(location.search), mobile = isMobile(), tier = townTier(mobile, params);
  bar(0.03, 'Loading West Hartford');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, +(params.get('scale') || tier.scale)));
  guardContext(canvas);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.3, 9000);
  let minimap = null, shadows = null, forceShadow = false;
  const atQ = params.get('at')?.split(',').map(Number), at = atQ?.length >= 2 && atQ.every(Number.isFinite) ? atQ : null;
  const town = await createTown({ renderer, scene, camera, start: at, mobile, params, fail,
    tileSteps: (id, layer, rect) => minimap.addLayer(id, layer, rect),
    onProgress: (done, total) => bar(0.1 + 0.9 * done / Math.max(1, total), `Building West Hartford: ${done} of ${total} tiles`) });
  const { heightAt, deckAt, withinBoundary, builtAt, spawn, tiles, stats, manifest, boundaryBox, centerOrigin, llToTown } = town;
  // a tile came or went: redraw the sun map with it (and its minimap layer goes with it)
  town.on('tile', e => { if (e.type === 'removed') minimap.removeLayer(e.id); shadows?.rescan(); forceShadow = true; });
  town.on('ring', () => shadows?.rescan());

  // ---- the player, camera, shadows, post
  // the player stands on a bridge deck (bridges.js) when it comes at it from the deck's level, and walks under it from below
  let playerRef = null;
  const playerHeight = (x, z) => { const g = heightAt(x, z), d = playerRef ? deckAt(x, z) : null; return d !== null && d > g && playerRef.pos.y > d - 1.6 ? d : g; };
  const player = createPlayer({ camera, dom: canvas, heightAt: playerHeight, buildings: { grid: town.colliders.buildings }, obstacles: town.colliders.obstacles, canMove: (x, z) => withinBoundary(x, z) && !!builtAt(x, z) });
  playerRef = player;
  player.go(spawn.x, spawn.z); player.look(spawn.yaw || 0, spawn.pitch ?? -0.08); scene.add(player.rig);
  { // ?at=x,z (town metres) starts there instead; &face=x,z turns to look at that point
    const face = params.get('face')?.split(',').map(Number);
    if (at) {
      player.go(at[0], at[1]);
      if (face?.length >= 2 && face.every(Number.isFinite)) player.look(Math.atan2(-(face[0] - at[0]), -(face[1] - at[1])), -0.08);
    }
  }
  if (spawn.title) {
    $('arrive').innerHTML = '<b></b><i></i>'; $('arrive').firstChild.textContent = spawn.title;
    $('arrive').lastChild.textContent = spawn.sub || ''; setTimeout(() => $('arrive').classList.add('gone'), 4500);
  }
  createTouch({ canvas, look: player.turn, setMove: player.setMove, setSprint: player.setSprint, jump: player.jump, zoomBy: player.zoomBy });
  { let any = false; player.rig.traverse(o => { if (o.castShadow) any = true; }); if (!any) player.rig.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
  shadows = createShadows({ renderer, scene, camera, sunDir: U.uSunDir.value, heightAt, dynamic: [player.rig], mobile });
  const post = createPost({ renderer, scene, camera, mobile, before: () => shadows.render(player.pos) });
  const daylight = createDaylight(); // the sun, sky and lamps follow the real clock in West Hartford (?time=HH:MM pins it)
  const resize = () => { const w = innerWidth || 1280, h = innerHeight || 800; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); post.resize(w, h); };
  addEventListener('resize', resize); resize();

  // ---- the minimap: one bitmap per tile; labels and the full map from the loaded tiles' data
  minimap = createMinimap({ data: { buildings: [], paths: [], areas: [], center: manifest.center }, player, camera, mobile, tiles: true,
    label: { x: centerOrigin[0] - 40, z: centerOrigin[1] - 40, text: 'W E S T   H A R T F O R D   C E N T E R' } });
  let mapKey = '';
  const refreshMapData = () => {
    const built = [...tiles.values()].filter(t => t.built), key = built.map(t => t.id).sort().join();
    if (key === mapKey) return; mapKey = key;
    const d = { buildings: [], paths: [], areas: [], center: manifest.center };
    for (const T of built) { d.paths.push(...T.data.paths); d.areas.push(...T.data.areas); d.buildings.push(...(T.foot ?? (T.foot = town.footprints(T)))); }
    minimap.setData(d, [boundaryBox[0] - 200, boundaryBox[1] - 200, boundaryBox[2] + 200, boundaryBox[3] + 200]);
  };

  // ---- where am I: building, street, named area, district
  const DISTRICTS = [['West Hartford Center', ...centerOrigin, 650], ['Bishops Corner', ...llToTown(41.7890, -72.7472), 600], ['Elmwood', ...llToTown(41.7365, -72.7395), 800],
    ['Park Road', ...llToTown(41.7650, -72.7150), 450], ['Elizabeth Park', ...llToTown(41.7790, -72.7195), 450]];
  let placeAt = 0;
  const updatePlace = t => {
    if (t - placeAt < 250) return; placeAt = t;
    const { x, z } = player.pos;
    const b = town.colliders.buildings.at(x, z).find(b => b.name && inside(b.rings, x, z));
    let best = null, bd = Infinity, here = null, small = Infinity;
    for (const T of tiles.values()) {
      const B = T.built; if (!B || distToRect(x, z, T.rect) > 40) continue;
      for (const [ax, az, bx, bz, r, n] of B.streetSegs) {
        const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L));
        const d = Math.hypot(x - ax - u * dx, z - az - u * dz); if (d < r && d < bd) { bd = d; best = n; }
      }
      for (const a of B.named) if (a.size < small && x >= a.box[0] && x <= a.box[2] && z >= a.box[1] && z <= a.box[3] && inside(a.rings, x, z)) { small = a.size; here = a.name; }
    }
    const dist = DISTRICTS.find(([, X, Z, r]) => Math.hypot(x - X, z - Z) < r)?.[0] || 'West Hartford';
    const name = b?.name || best;
    setPlace(name || here || dist, name ? here || dist : here ? dist : '');
  };
  town.on('loaded', () => {
    refreshMapData();
    $('credit').textContent = [...new Set(manifest.credits || [])].join(' · ');
    bar(1, ''); $('loading').classList.add('done');
    console.info('town: ready', JSON.stringify(stats.builds));
  });

  // ---- the frame
  let lastT = performance.now();
  const frame = dt => {
    const now = performance.now(), gap = now - lastT; lastT = now;
    if (town.loaded) { stats.frames.push(gap); if (stats.frames.length > 600) stats.frames.shift(); stats.worst = Math.max(stats.worst, gap); }
    player.update(dt);
    const fc = window.toolkit?.freeCam; // debug: a free camera { pos: [x, y, z], at: [x, y, z] }
    if (fc) { camera.position.set(...fc.pos); camera.lookAt(...fc.at); }
    daylight.update();
    town.update(dt, player.pos, { budget: document.body.classList.contains('in-game') ? tier.budget : 10 }); // (behind the title: more a frame)
    const P = stats.parts; // per-part times of the slowest frame (debug: toolkit.town.stats.slow)
    updatePlace(now);
    if (town.loaded) { refreshMapData(); minimap.update(); }
    P.push(performance.now());
    stats.cpuMs = performance.now() - now;
    if (forceShadow) shadows.info.force = true; // a tile came or went: redraw the sun map with it
    post.render(dt); P.push(performance.now());
    if (town.loaded && P[6] - P[0] > 30) (stats.slow ||= []).push(['plan', 'pump', 'trees', 'tiles', 'hud', 'render'].map((k, i) => `${k} ${(P[i + 1] - P[i]).toFixed(1)}`).join(' ') + ` @${Math.round(player.pos.x)},${Math.round(player.pos.z)}`);
    if (stats.trace && town.loaded) stats.trace.push({ gap: +gap.toFixed(1), parts: P.slice(1).map((p, i) => +(p - P[i]).toFixed(1)), log: stats.pumpLog?.join(', ') || '', // (plan, pump, trees, tiles, hud, render; steps > 1 ms)
      prog: renderer.info.programs?.length, tex: renderer.info.memory.textures, x: Math.round(player.pos.x), z: Math.round(player.pos.z), bld: town.buildingId() });
    if (forceShadow) { shadows.info.force = false; forceShadow = false; }
  };

  const info = { name: 'weha-town', mode: 'streamed 1 km tiles, production pipeline', tier, manifestTiles: town.manifest.tiles.length, landmarks: town.landmarkStats, shadows: shadows.info };
  installDebug({ renderer, frame, player, heightAt, info });
  const tk = globalThis.toolkit;
  tk.map = minimap; tk.shadows = shadows; tk.townStats = town.tileStats;
  tk.town = { tiles, stats, tileStats: town.tileStats, ring: town.ring, ringTrees: town.ringTrees, lod: town.lod, lodQ: town.lodQ, landmarks: town.landmarks,
    resetFrames: () => { stats.frames.length = 0; stats.worst = 0; stats.maxStep = 0; }, ready: town.ready, api: town };
  console.info('town: runtime', info);
  if (params.get('nav') === '1') import('./nav-debug.js').then(m => m.showNav({ scene, heightAt })); // debug: the car graph (only then fetched)
  renderer.setAnimationLoop(t => { frame(Math.min(0.1, (t - (tk._last ?? t)) / 1000)); tk._last = t; });
}
