// Separate opt-in runtime for the tiled town candidate. The published Center scene stays on main.js's existing path.
import * as THREE from 'three';
import { buildTerrainMaterial, makeHeightField } from './terrain.js';
import { paintGround } from './ground.js';
import { buildBuildings } from './buildings.js';
import { buildTrees } from './trees.js';
import { buildStreets } from './streets.js';
import { buildSky } from './sky.js';
import { createPlayer } from './player.js';
import { createTouch, guardContext, isMobile } from './touch.js';
import { createPost } from './post.js';
import { installDebug } from './debug.js';
import { palette, U } from './look.js';
import { createShadows } from './shadows.js';
import { LANDMARKS, buildLandmarks } from './landmarks/index.js';

const TILE = 1000, RADIUS = 1, MAX_FETCHES = 3;
const $ = id => document.getElementById(id);
const idFor = (x, z) => `x${x >= 0 ? '+' : '-'}${String(Math.abs(x)).padStart(3, '0')}_z${z >= 0 ? '+' : '-'}${String(Math.abs(z)).padStart(3, '0')}`;
const tileCoord = (x, z) => [Math.floor(x / TILE), Math.floor(z / TILE)];
const pts = flat => { const a = []; for (let i = 0; i + 1 < flat.length; i += 2) a.push([flat[i], flat[i + 1]]); return a; };

function makeDem(field) {
  const { x0, z0, sx, sz, cx, cz, grid } = field;
  const pos = [], index = [];
  for (let j = 0; j <= sz; j++) for (let i = 0; i <= sx; i++) pos.push(x0 + i * cx, grid(x0 + i * cx, z0 + j * cz), z0 + j * cz);
  for (let j = 0; j < sz; j++) for (let i = 0; i < sx; i++) {
    const a = j * (sx + 1) + i, b = a + 1, c = a + sx + 1, d = c + 1; index.push(a, c, b, c, d, b);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(index); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: palette.ground, roughness: 1 }));
  mesh.receiveShadow = true; mesh.frustumCulled = false; return mesh;
}

function makeTileTerrain(bounds, field, groundTexture, tileField) {
  const [xmin, zmin, xmax, zmax] = bounds, { x0, z0, sx, sz, cx, cz, grid } = field, pos = [], index = [];
  const clip = (poly, axis, edge, keepGreater) => {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], av = a[axis], bv = b[axis];
      const ain = keepGreater ? av >= edge - 1e-8 : av <= edge + 1e-8;
      const bin = keepGreater ? bv >= edge - 1e-8 : bv <= edge + 1e-8;
      if (ain) out.push(a);
      if (ain !== bin) { const t = (edge - av) / (bv - av); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  };
  const clipRect = poly => clip(clip(clip(clip(poly, 0, xmin, true), 0, xmax, false), 1, zmin, true), 1, zmax, false);
  const addTri = (a, b, c, height) => {
    const base = pos.length / 3;
    for (const [x, z] of [a, b, c]) pos.push(x, height(x, z) + 0.035, z);
    index.push(base, base + 1, base + 2);
  };
  const tri = (a, b, c) => {
    const [ha, hb, hc] = [a, b, c].map(([x, z]) => grid(x, z));
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    const height = (x, z) => {
      const wa = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (z - c[1])) / den;
      const wb = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (z - c[1])) / den;
      return wa * ha + wb * hb + (1 - wa - wb) * hc;
    };
    const poly = clipRect([a, b, c]); if (poly.length < 3) return;
    for (let i = 1; i + 1 < poly.length; i++) addTri(poly[0], poly[i], poly[i + 1], height);
  };
  const i0 = Math.max(0, Math.floor((xmin - x0) / cx)), i1 = Math.min(sx - 1, Math.floor((xmax - x0) / cx));
  const j0 = Math.max(0, Math.floor((zmin - z0) / cz)), j1 = Math.min(sz - 1, Math.floor((zmax - z0) / cz));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const ax = x0 + i * cx, bx = ax + cx, az = z0 + j * cz, bz = az + cz;
    tri([ax, az], [ax, bz], [bx, az]); tri([ax, bz], [bx, bz], [bx, az]);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(index); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, buildTerrainMaterial(groundTexture, tileField));
  mesh.receiveShadow = true; return mesh;
}

function dispose(root) {
  root.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) m.dispose();
    o.userData.shadowMaterial?.dispose?.();
  });
}

async function tileMeshes(tile, field, renderer, styleTransform, landmarkIds, coreTileIds, coreBuildings, semanticByOsm, mobile, spawn) {
  const [xmin, zmin, xmax, zmax] = tile.bounds_local_m, { heightAt } = field;
  const tileField = { ...field, x0: xmin, z0: zmin, W: xmax - xmin, D: zmax - zmin, paintScale: 1, styleTransform };
  const candidates = coreTileIds.has(tile.tile_id) ? (coreBuildings.get(tile.tile_id) || []) : tile.buildings_2023.map(b => {
    const osm = b.osm_id ? semanticByOsm.get(b.osm_id) : null;
    const strictHeight = b.osm_id && Number.isFinite(osm?.h);
    return { ...b, id: b.osm_id || b.id, h: strictHeight ? osm.h : b.h,
      runtime_height_source: strictHeight ? 'OSM-derived matched height (tag/levels/heuristic; not LiDAR-measured)' : b.height_source,
      name: b.osm_id ? (b.osm_name || osm?.name) : undefined,
      kind: b.osm_id ? (b.osm_kind || osm?.kind) : undefined, lv: b.osm_id ? (b.osm_lv || osm?.lv) : undefined,
      roof: b.osm_id ? (b.osm_roof || osm?.roof) : undefined };
  });
  const [x, z] = tile.bounds_local_m;
  const data = { buildings: candidates, paths: tile.paths, areas: tile.areas, trees: tile.trees, terrain: { x0: x, z0: z, nx: 2, nz: 2, dx: xmax - xmin, dz: zmax - zmin } };
  const ground = paintGround(data, tileField, renderer);
  const buildings = buildBuildings(data, heightAt, landmarkIds, styleTransform);
  const tileSeed = (Math.imul(Math.floor(xmin / TILE), 73856093) ^ Math.imul(Math.floor(zmin / TILE), 19349663)) >>> 0;
  const trees = buildTrees(data, heightAt, buildings, ground, spawn, tileSeed);
  const streets = await buildStreets({ data, name: 'weha-town', heightAt, buildings, mobile, streetData: tile.streets });
  const group = new THREE.Group();
  group.add(makeTileTerrain(tile.bounds_local_m, field, ground.texture, tileField), buildings.group, trees.group, streets.group);
  return { group, buildings, trees, streets, ground, tileField };
}

export async function runTownWorld({ canvas, bar }) {
  const fail = msg => { $('status').textContent = msg; $('loading').classList.add('error'); throw new Error(msg); };
  bar(0.03, 'Loading West Hartford town tiles');
  const [manifestRes, terrainRes, centerRes, boundaryRes] = await Promise.all([
    fetch('data/tiles/weha-town/manifest.json'), fetch('data/tiles/weha-town/terrain.json'),
    fetch('data/weha.json'), fetch('data/west-hartford-boundary.geojson'),
  ]);
  if (!manifestRes.ok || !terrainRes.ok || !centerRes.ok || !boundaryRes.ok) fail('Could not load town tiles, Center source, or municipal boundary.');
  const [manifest, terrainData, centerData, boundaryData] = await Promise.all([manifestRes.json(), terrainRes.json(), centerRes.json(), boundaryRes.json()]);
  const terrain = makeHeightField(terrainData.terrain), { heightAt } = terrain;
  const manifestTiles = new Map(manifest.tiles.map(t => [t.tile_id, t]));
  const mobile = isMobile(), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.75 : 2)); guardContext(canvas);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.3, 9000);
  scene.add(makeDem(terrain));
  scene.add(new THREE.HemisphereLight('#fff1d6', '#6c624d', 1.5));
  const sun = new THREE.DirectionalLight('#ffe0aa', 2.2); sun.position.set(-400, 700, -300); scene.add(sun);
  const sky = buildSky(); scene.add(sky.mesh);
  const townTileData = new Map(), semanticByOsm = new Map(), loaded = new Map(), pending = new Map(), queued = new Set(), failed = new Set();
  let centerTile = '', activeFetches = 0;
  const taskQueue = [];
  const centerScaleX = 1.0000169090553184, centerOffsetX = -1273.1944730060666, centerOffsetZ = -119.97279000036858;
  const centerToTown = (x, z) => [(x - centerOffsetX) / centerScaleX, z - centerOffsetZ];
  const townToCenter = (x, z) => [centerScaleX * x + centerOffsetX, z + centerOffsetZ];
  const centerToTownPoint = (lat, lon) => {
    const [lat0, lon0] = centerData.center, x = (lon - lon0) * 111320 * Math.cos(lat0 * Math.PI / 180), z = -(lat - lat0) * 110574;
    return centerToTown(x, z);
  };
  const centerTiles = new Set(), centerBuildings = new Map();
  const [south, west, north, east] = centerData.bbox;
  const bboxTown = [[south, west], [south, east], [north, west], [north, east]].map(([lat, lon]) => centerToTownPoint(lat, lon));
  const cx0 = Math.floor(Math.min(...bboxTown.map(p => p[0])) / TILE), cx1 = Math.floor(Math.max(...bboxTown.map(p => p[0])) / TILE);
  const cz0 = Math.floor(Math.min(...bboxTown.map(p => p[1])) / TILE), cz1 = Math.floor(Math.max(...bboxTown.map(p => p[1])) / TILE);
  for (let x = cx0; x <= cx1; x++) for (let z = cz0; z <= cz1; z++) centerTiles.add(idFor(x, z));
  for (const b of centerData.buildings) {
    const transformed = { ...b, rings: b.rings.map(r => {
      const out = []; for (let i = 0; i + 1 < r.length; i += 2) out.push(...centerToTown(r[i], r[i + 1])); return out;
    }) };
    const outer = transformed.rings[0], x = outer.filter((_, i) => i % 2 === 0).reduce((a, v) => a + v, 0) / (outer.length / 2);
    const z = outer.filter((_, i) => i % 2 === 1).reduce((a, v) => a + v, 0) / (outer.length / 2), id = idFor(...tileCoord(x, z));
    if (!centerBuildings.has(id)) centerBuildings.set(id, []); centerBuildings.get(id).push(transformed);
  }
  const landmarkIds = new Set(Object.keys(LANDMARKS));
  const landmarkSource = { buildings: centerData.buildings.filter(b => landmarkIds.has(b.id)), paths: centerData.paths, areas: [] };
  const heightAtCenter = (x, z) => { const [tx, tz] = centerToTown(x, z); return heightAt(tx, tz); };
  const landmarkRecords = buildBuildings(landmarkSource, heightAtCenter, landmarkIds).records;
  const landmarkBuilt = buildLandmarks(landmarkRecords, heightAtCenter);
  const landmarkRoot = new THREE.Group();
  landmarkRoot.position.set(-centerOffsetX / centerScaleX, 0, -centerOffsetZ);
  landmarkRoot.scale.x = 1 / centerScaleX; landmarkRoot.add(landmarkBuilt.group); scene.add(landmarkRoot);
  const boundaryFeature = boundaryData.features?.[0]?.geometry;
  const boundaryLL = boundaryFeature?.type === 'Polygon' ? boundaryFeature.coordinates[0] : boundaryFeature?.coordinates?.[0]?.[0];
  if (!boundaryLL?.length) fail('The municipal boundary file has no exterior ring.');
  const [townLat0, townLon0] = manifest.center, townKx = 111320 * Math.cos(townLat0 * Math.PI / 180);
  const boundary = boundaryLL.map(([lon, lat]) => [(lon - townLon0) * townKx, -(lat - townLat0) * 110574]);
  const withinBoundary = (x, z) => {
    let inside = false;
    for (let i = 0, j = boundary.length - 1; i < boundary.length; j = i++) {
      const [xi, zi] = boundary[i], [xj, zj] = boundary[j];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  };
  const segmentHitsRect = (a, b, xmin, zmin, xmax, zmax) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], p = [-dx, dx, -dz, dz], q = [a[0] - xmin, xmax - a[0], a[1] - zmin, zmax - a[1]];
    let lo = 0, hi = 1;
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-10) { if (q[i] < 0) return false; continue; }
      const t = q[i] / p[i];
      if (p[i] < 0) { if (t > hi) return false; lo = Math.max(lo, t); }
      else { if (t < lo) return false; hi = Math.min(hi, t); }
    }
    return hi >= lo;
  };
  const tileCovered = (xmin, zmin, xmax, zmax) => {
    if (withinBoundary((xmin + xmax) / 2, (zmin + zmax) / 2)) return true;
    if (boundary.some(([x, z]) => x >= xmin && x <= xmax && z >= zmin && z <= zmax)) return true;
    if ([[xmin,zmin],[xmin,zmax],[xmax,zmin],[xmax,zmax]].some(([x,z]) => withinBoundary(x,z))) return true;
    for (let i = 0; i + 1 < boundary.length; i++) if (segmentHitsRect(boundary[i], boundary[i + 1], xmin, zmin, xmax, zmax)) return true;
    return false;
  };
  const manager = {
    desired: new Set(),
    buildingIndex: { at(x, z) { const all = []; for (const t of loaded.values()) all.push(...t.buildings.grid.at(x, z)); return all; } },
    plan(x, z) {
      const [cx, cz] = tileCoord(x, z), center = idFor(cx, cz);
      if (center === centerTile) return; centerTile = center;
      const next = new Set();
      for (let ix = cx - RADIUS; ix <= cx + RADIUS; ix++) for (let iz = cz - RADIUS; iz <= cz + RADIUS; iz++) {
        const id = idFor(ix, iz), x0 = ix * TILE, z0 = iz * TILE;
        if (manifestTiles.has(id) || tileCovered(x0, z0, x0 + TILE, z0 + TILE)) next.add(id);
      }
      this.desired = next;
      landmarkRoot.visible = [...next].some(id => centerTiles.has(id));
      for (const [id, t] of loaded) if (!next.has(id)) {
        scene.remove(t.group); dispose(t.group); t.ground.texture.userData.surface.tex.dispose(); t.ground.texture.dispose(); loaded.delete(id); townTileData.delete(id);
        for (const b of t.tile.osm_buildings || []) if (semanticByOsm.get(b.id) === b) semanticByOsm.delete(b.id);
      }
      for (const id of failed) if (!next.has(id)) failed.delete(id);
      for (const [id, p] of pending) if (!next.has(id)) p.abort.abort();
      for (const id of next) if (!loaded.has(id) && !pending.has(id) && !queued.has(id) && !failed.has(id)) { queued.add(id); taskQueue.push(id); }
      pump();
    },
  };
  const styleTransform = townToCenter;
  const pump = () => {
    while (activeFetches < MAX_FETCHES && taskQueue.length) {
      const id = taskQueue.shift(); queued.delete(id); if (!manager.desired.has(id) || pending.has(id)) continue;
      const row = manifestTiles.get(id);
      if (!row) {
        const [ix, iz] = id.match(/x([+-]\d+)_z([+-]\d+)/).slice(1).map(Number), x0 = ix * TILE, z0 = iz * TILE;
        if (!tileCovered(x0, z0, x0 + TILE, z0 + TILE)) continue;
        const tile = { tile_id: id, bounds_local_m: [x0, z0, x0 + TILE, z0 + TILE], areas: [], paths: [], trees: [],
          buildings_2023: [], osm_buildings: [], streets: { sidewalks: [], roads: [], crossings: [], signals_dir: [], nodes: {} }, credits: manifest.credits };
        pending.set(id, { abort: new AbortController() }); activeFetches++;
        tileMeshes(tile, terrain, renderer, styleTransform, landmarkIds, centerTiles, centerBuildings, semanticByOsm, mobile, spawn)
          .then(built => {
            if (!manager.desired.has(id)) { dispose(built.group); built.ground.texture.userData.surface.tex.dispose(); built.ground.texture.dispose(); return; }
            scene.add(built.group); loaded.set(id, { ...built, tile });
          }).catch(e => { failed.add(id); console.warn('empty town tile build failed', id, e); })
          .finally(() => { pending.delete(id); activeFetches--; pump(); });
        continue;
      }
      const abort = new AbortController(); pending.set(id, { abort }); activeFetches++;
      let retryAborted = false, tileData = null;
      fetch(`data/tiles/weha-town/${row.file}`, { signal: abort.signal }).then(r => {
        if (!r.ok) throw new Error(`Tile ${id} fetch failed (${r.status})`); return r.json();
      }).then(async tile => {
        if (!manager.desired.has(id)) return;
        tileData = tile;
        for (const b of tile.osm_buildings) semanticByOsm.set(b.id, b);
        const built = await tileMeshes(tile, terrain, renderer, styleTransform, landmarkIds, centerTiles, centerBuildings, semanticByOsm, mobile, spawn);
        if (!manager.desired.has(id)) { dispose(built.group); built.ground.texture.userData.surface.tex.dispose(); built.ground.texture.dispose(); return; }
        scene.add(built.group); loaded.set(id, { ...built, tile }); townTileData.set(id, tile);
      }).catch(e => {
        if (e.name === 'AbortError') retryAborted = true;
        else {
          failed.add(id);
          if (tileData && !loaded.has(id)) for (const b of tileData.osm_buildings || []) if (semanticByOsm.get(b.id) === b) semanticByOsm.delete(b.id);
          console.warn('town tile unavailable', id, e);
        }
      })
        .finally(() => {
          pending.delete(id); activeFetches--;
          if (retryAborted && manager.desired.has(id) && !loaded.has(id) && !queued.has(id)) { queued.add(id); taskQueue.push(id); }
          pump();
        });
    }
  };

  // Transform the saved production Center spawn into the town candidate frame.
  const [spawnX, spawnZ] = centerToTown(centerData.spawn.x, centerData.spawn.z);
  const spawn = { x: spawnX, z: spawnZ };
  manager.plan(spawn.x, spawn.z);
  const buildings = { grid: manager.buildingIndex };
  const player = createPlayer({ camera, dom: canvas, heightAt, buildings, canMove: (x, z) => withinBoundary(x, z) && loaded.has(idFor(...tileCoord(x, z))) });
  player.go(spawn.x, spawn.z); player.look(centerData.spawn.yaw || 0, centerData.spawn.pitch ?? -0.08); scene.add(player.rig);
  if (centerData.spawn.title) {
    $('arrive').innerHTML = '<b></b><i></i>'; $('arrive').firstChild.textContent = centerData.spawn.title;
    $('arrive').lastChild.textContent = centerData.spawn.sub || ''; setTimeout(() => $('arrive').classList.add('gone'), 4500);
  }
  createTouch({ canvas, look: player.turn, setMove: player.setMove, setSprint: player.setSprint, jump: player.jump, zoomBy: player.zoomBy });
  landmarkBuilt.group.traverse(o => { if (o.isMesh) o.castShadow = true; });
  { let any = false; player.rig.traverse(o => { if (o.castShadow) any = true; }); if (!any) player.rig.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
  const shadows = createShadows({ renderer, scene, camera, sunDir: U.uSunDir.value, heightAt, dynamic: [player.rig], mobile });
  const post = createPost({ renderer, scene, camera, mobile, before: () => shadows.render(player.pos) });
  const resize = () => { const w = innerWidth || 1280, h = innerHeight || 800; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); post.resize(w, h); };
  addEventListener('resize', resize); resize();

  let placeAt = 0;
  const updatePlace = t => {
    if (t - placeAt < 300) return; placeAt = t;
    const { x, z } = player.pos; let best = null, bd = 30;
    for (const tile of townTileData.values()) for (const p of tile.paths) if (p.k === 'road' && p.n) {
      const a = pts(p.p);
      for (let i = 0; i + 1 < a.length; i++) {
        const [ax, az] = a[i], [bx, bz] = a[i + 1], dx = bx - ax, dz = bz - az;
        const u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        const d = Math.hypot(x - ax - u * dx, z - az - u * dz);
        if (d < bd) { bd = d; best = p.n; }
      }
    }
    $('place').textContent = best || 'West Hartford';
  };
  const frame = dt => {
    player.update(dt); manager.plan(player.pos.x, player.pos.z); sky.update(camera.position); updatePlace(performance.now());
    for (const tile of loaded.values()) { tile.trees.update(camera.position); tile.streets.update?.(camera.position); }
    post.render(dt);
    const count = loaded.size;
    if (!$('loading').classList.contains('done') && loaded.has(centerTile)) { bar(1, ''); $('loading').classList.add('done'); }
    $('credit').textContent = [...new Set(manifest.credits || [])].join(' · ');
    $('status').textContent = `${count} tiles loaded · ${manager.desired.size} desired · ${centerTile} · ${player.pos.x.toFixed(0)}, ${player.pos.z.toFixed(0)} · ${failed.size} load errors`;
  };
  const info = { name: 'weha-town', mode: 'streamed 1 km tiles', maxLoadedTiles: (RADIUS * 2 + 1) ** 2, manifestTiles: manifestTiles.size, landmarks: landmarkBuilt.stats, shadows: shadows.info };
  installDebug({ renderer, frame, player, heightAt, info });
  globalThis.toolkit.townTiles = manager;
  globalThis.toolkit.shadows = shadows;
  console.info('toolkit: built town tile runtime', info);
  let last = performance.now();
  renderer.setAnimationLoop(t => { frame(Math.min(0.1, (t - last) / 1000)); last = t; });
}
