// town-ring.js: scenery past the town line, so the view out of West Hartford is not an island on a plain.
//
// Data: data/tiles/weha-town/ring/<tile id>.json (tools/town_ring.py): the neighbours' OSM buildings (lidar heights where
// OSM has none), roads and 2023 canopy-height tree tops in a band ~1.2 km wide outside the municipal boundary, on the
// town's 1 km grid (a tile that straddles the line carries only what lies outside it). manifest.ring lists the tiles with
// their features' bounding boxes.
// Built with the town's own builders at their cheapest: buildings.js extrusions on the shared building material (no
// landmarks, no colliders, 250 m batches), the town's tree prototypes in a renderer of the ring's own (near and far
// tiers placed as the town's measured trees), and the roads as flat asphalt ribbons on the ground (no curbs, sidewalks,
// markings or furniture). Unknown conifer flags (no imagery here): ~12 % of the tops >= 8 m. No ground paint, grass, litter,
// minimap or collision: the player cannot cross the town line (town-world.js withinBoundary), so this is only looked at.
// Ground: the ribbons, pads and trunks sit on whichever surface is drawn there: the far terrain (terrain.js
// buildFarTerrain, a coarser lattice) or, in a tile that straddles the line, the town tile's own lattice. Pads and
// trunks take the lower of the two, roads the higher (with a depth offset).
// Streaming: the town's own window (town-world.js tier.load / keep: 1000 / 1200 m desktop, 650 / 850 m phone), measured
// to a ring tile's features: fetched and built once the player is that close (never before Play unless the start is),
// in the frame time the town's own tile builds leave over, and dropped past keep.
import * as THREE from 'three';
import { buildingsSteps } from './buildings.js';
import { placeTreesSteps } from './trees.js';
import { solidMaterial } from './look.js';
import { makeLatticeField } from './terrain.js';

const MAX_FETCHES = 2;
// One asphalt for every ribbon: terrain.js SURF.asphalt. The town's streets are mostly the paler SURF.asphaltRes, but its
// ground shader darkens that with the paint's tint and grime, and on screen they match SURF.asphalt drawn flat (measured
// at the two town-line seams); ribbons in asphaltRes read as a different, lighter road where they met the town's.
const ASPHALT = new THREE.Color('#58585d'), ASPHALT_RES = ASPHALT;
const distToBox = (x, z, [x0, z0, x1, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
const hash2 = (x, z) => { let h = Math.imul(Math.round(x * 2) | 0, 73856093) ^ Math.imul(Math.round(z * 2) | 0, 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ring: manifest.ring; heightAt: the town lattice; terrain: the regional grid; farStep: the far terrain's lattice (m);
// townTile(id): true where the town builds a tile of its own (its lattice may be drawn there)
// onBuilt(box): a ring tile's scenery is in (the town re-plants grass chunks by the line off its road ribbons)
export function createRing({ ring, base, heightAt, terrain, farStep, townTile, treeR, styleTransform, mobile, shadows, range = 1000, keep = 200, onBuilt = null }) {
  const group = new THREE.Group(); group.name = 'ring';
  const list = Object.entries(ring?.tiles || {}).map(([id, [bytes, ...box]]) => ({ id, bytes, box, state: 'new' }));
  if (!list.length) return { group, plan() {}, pump() {}, ready: async () => true, roadsIn: () => null, stats: { tiles: 0 }, tiles: [] };
  const farAt = makeLatticeField({ ...terrain, detail: undefined }, farStep).heightAt;
  const roadMat = solidMaterial(); roadMat.polygonOffset = true; roadMat.polygonOffsetFactor = -1; roadMat.polygonOffsetUnits = -4;
  const kinds = ring.kinds || [], roofs = ring.roofs || [];
  const stats = { tiles: list.length, built: 0, disposed: 0, buildings: 0, trees: 0, roads: 0, builds: [], maxStepMs: 0 };
  let fetching = 0, building = null, wanted = [], px = 1e9, pz = 1e9;

  const decode = (T, raw) => {
    const [ox, oz] = raw.o, q = raw.q, P = (r, k0) => { const o = []; for (let k = k0; k + 1 < r.length; k += 2) o.push(ox + r[k] * q, oz + r[k + 1] * q); return o; };
    const buildings = raw.b.map((r, i) => ({ id: `ring:${T.id}:${i}`, h: r[0] / 10, kind: kinds[r[1]] || undefined, roof: roofs[r[2]] || undefined, rings: [P(r, 3)] }));
    const roads = raw.r.map(r => ({ k: 'road', w: r[0] / 10, p: P(r, 1) }));
    const t = raw.t, d = [];
    for (let k = 0; k + 3 < t.length; k += 4) { const x = ox + t[k] * q, z = oz + t[k + 1] * q, h = t[k + 2] / 10; d.push(x, z, h, t[k + 3] / 10, h >= 8 && hash2(x, z) < 0.12 ? 1 : 0); }
    T.data = { buildings, roads, lidar: { stride: 5, d } };
  };
  const fetchTile = T => {
    T.state = 'fetching'; fetching++;
    fetch(`${base}${ring.dir}${T.id}.json`).then(r => { if (!r.ok) throw new Error(`${r.status}`); return r.json(); })
      .then(raw => { decode(T, raw); T.state = 'data'; })
      .catch(e => { console.warn('ring: tile unavailable', T.id, e); T.state = 'error'; })
      .finally(() => { fetching--; });
  };

  // asphalt ribbons on the ground, resampled every ~10 m so they follow it
  const roadMesh = (roads, low, high) => {
    const P = [], N = [], C = [], I = [];
    for (const r of roads) {
      const pts = [];
      for (let i = 0; i + 3 < r.p.length; i += 2) {
        const ax = r.p[i], az = r.p[i + 1], bx = r.p[i + 2], bz = r.p[i + 3], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 10));
        for (let k = i ? 1 : 0; k <= n; k++) pts.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]);
      }
      if (pts.length < 2) continue;
      const hw = r.w / 2, col = r.w >= 10 ? ASPHALT : ASPHALT_RES, lift = r.w >= 10 ? 0.16 : 0.1, v0 = P.length / 3;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, [x, z] = pts[i];
        for (const s of [-1, 1]) { const X = x + nx * hw * s, Z = z + nz * hw * s; P.push(X, high(X, Z) + lift, Z); N.push(0, 1, 0); C.push(col.r, col.g, col.b); }
        if (i) { const v = v0 + i * 2; I.push(v - 2, v - 1, v, v - 1, v + 1, v); } // (counter-clockwise seen from above)
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, roadMat); m.name = 'ring-roads'; m.receiveShadow = true; m.matrixAutoUpdate = false;
    return m;
  };

  function* buildTile(T) {
    const D = T.data, own = townTile(T.id);
    const low = own ? (x, z) => Math.min(heightAt(x, z), farAt(x, z)) : farAt, high = own ? (x, z) => Math.max(heightAt(x, z), farAt(x, z)) : farAt;
    const g = new THREE.Group(); g.name = `ring:${T.id}`;
    const b = yield* buildingsSteps({ buildings: D.buildings, paths: D.roads }, low, new Set(), styleTransform, { material: true, chunk: 250 }); // (250 m batches: most of the ring is outside the view, and culled)
    g.add(b.group);
    yield;
    const roads = roadMesh(D.roads, low, high); g.add(roads);
    const segs = [];  // the ribbons as segments [ax, az, bx, bz, half width] (roadsIn: the town's grass keeps off them)
    for (const r of D.roads) for (let i = 0; i + 3 < r.p.length; i += 2) segs.push(r.p[i], r.p[i + 1], r.p[i + 2], r.p[i + 3], r.w / 2);
    yield;
    const [ix, iz] = T.id.match(/x([+-]\d+)_z([+-]\d+)/).slice(1).map(Number), rect = [ix * 1000, iz * 1000, (ix + 1) * 1000, (iz + 1) * 1000];
    const ground = { maskAt: () => 0, litterSteps: function* () {} }; // (no ground paint out here)
    const seed = (Math.imul(ix, 73856093) ^ Math.imul(iz, 19349663) ^ 0x5bd1e995) >>> 0;
    const place = !D.lidar.d.length ? null : yield* placeTreesSteps({ trees: [], lidar: [D.lidar], areas: [], fields: [], paths: D.roads, terrain: { x0: rect[0], z0: rect[1], dx: 1000, dz: 1000, nx: 2, nz: 2 } },
      low, { grid: b.grid, records: b.records }, ground, { x: 1e9, z: 1e9 }, seed, { rect });
    return { group: g, place, segs: new Float32Array(segs), counts: [D.buildings.length, place?.N || 0, D.roads.length] };
  }
  const attach = (T, B) => {
    group.add(B.group); B.trees = B.place ? treeR.add(B.place) : null;
    T.built = B; T.state = 'built'; T.data = null; stats.built++;
    stats.buildings += B.counts[0]; stats.trees += B.counts[1]; stats.roads += B.counts[2];
    shadows?.rescan(); if (B.segs.length) onBuilt?.(T.box);
  };
  const detach = T => {
    const B = T.built; if (!B) return;
    group.remove(B.group);
    B.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); // (the building material is shared, the road material the ring's)
    B.trees?.remove();
    stats.buildings -= B.counts[0]; stats.trees -= B.counts[1]; stats.roads -= B.counts[2];
    T.built = null; T.state = 'new'; stats.disposed++;
  };

  // which tiles to have, nearest first (re-planned every 10 m of travel)
  const plan = (x, z) => {
    if (Math.hypot(x - px, z - pz) >= 10) {
      px = x; pz = z;
      for (const T of list) { T.d = distToBox(x, z, T.box); if (T.built && T.d > range + keep) detach(T); }
      if (building && building.T.d > range + keep) { building.T.state = 'new'; building.T.data = null; building = null; } // (its half-built objects are dropped: nothing was added yet)
      wanted = list.filter(T => T.d <= range).sort((a, b) => a.d - b.d);
      for (const T of list) if (T.state === 'data' && T.d > range + keep) { T.data = null; T.state = 'new'; }
    }
    for (const T of wanted) { if (fetching >= MAX_FETCHES) break; if (T.state === 'new') fetchTile(T); }
  };
  // build work for up to ms
  const pump = ms => {
    if (ms < 0.5) return;
    const t0 = performance.now();
    while (performance.now() - t0 < ms) {
      if (!building) {
        const T = wanted.find(T => T.state === 'data'); if (!T) return;
        T.state = 'building'; building = { T, gen: buildTile(T), cpu: 0, t0: performance.now() };
      }
      const s0 = performance.now();
      let r;
      try { r = building.gen.next(); } catch (e) { console.error('ring: tile build failed', building.T.id, e); building.T.state = 'error'; building = null; continue; }
      const dt = performance.now() - s0; building.cpu += dt; if (dt > stats.maxStepMs) stats.maxStepMs = +dt.toFixed(1);
      if (r.done) { attach(building.T, r.value); stats.builds.push({ id: building.T.id, cpuMs: Math.round(building.cpu), wallMs: Math.round(performance.now() - building.t0) }); building = null; }
    }
  };
  // the built ribbons near a box (a grass chunk by the town line): null when none, else a test (x, z) -> on a ribbon
  // (with 0.3 m to spare, so no blade stands at its edge)
  const roadsIn = (x0, z0, x1, z1) => {
    const near = [];
    for (const T of list) {
      if (!T.built || distToBox((x0 + x1) / 2, (z0 + z1) / 2, T.box) > Math.hypot(x1 - x0, z1 - z0) / 2 + 30) continue;
      const S = T.built.segs;
      for (let k = 0; k + 4 < S.length; k += 5) {
        const r = S[k + 4] + 0.3;
        if (Math.max(S[k], S[k + 2]) < x0 - r || Math.min(S[k], S[k + 2]) > x1 + r || Math.max(S[k + 1], S[k + 3]) < z0 - r || Math.min(S[k + 1], S[k + 3]) > z1 + r) continue;
        near.push(k, S);
      }
    }
    if (!near.length) return null;
    return (x, z) => {
      for (let n = 0; n < near.length; n += 2) {
        const k = near[n], S = near[n + 1], ax = S[k], az = S[k + 1], dx = S[k + 2] - ax, dz = S[k + 3] - az, r = S[k + 4] + 0.3;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        if ((x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2 < r * r) return true;
      }
      return false;
    };
  };
  // resolves once every tile in range is built (the frame loop must be running)
  const ready = (timeout = 60000) => new Promise(res => { const t0 = performance.now(); const poll = () => { const ok = wanted.every(T => T.built || T.state === 'error'); if (ok || performance.now() - t0 > timeout) res(ok); else setTimeout(poll, 50); }; poll(); });
  return { group, plan, pump, ready, roadsIn, stats, tiles: list, range };
}
