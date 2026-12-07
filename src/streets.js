// streets.js: street furniture (crosswalks, traffic signals, street lamps, signs, benches, hydrants ...).
//
// Data: data/<name>-streets.json from tools/fetch_streets.py (OSM nodes and ways, same projection as data/<name>.json).
// Missing file: nothing is built (one console note).
//
// - Crosswalks: ladder stripes on the road surface (roads.js marking strips), across the road. footway=crossing ways give
//   the walking direction; crossing nodes without a way use the normal of the nearest road segment (data.paths).
//   Signalised junctions also get a stop bar before each crosswalk, across the lanes heading in.
// - Curbs (with ramps at the crosswalks) and lane lines come from roads.js and are added to this group.
// - Walk sides (streamed town only): walk_yes / walk_no nodes turn the residential default walk off per side of a street
//   in the surface field (roads.js walkSidesSteps), before anything below reads it.
// - Signals: traffic_signals nodes are clustered into intersections; each road leg gets a black mast-arm pole on its
//   far-right corner with yellow (Connecticut) heads hanging over the approach lanes, facing the drivers.
// - Lamps: mapped street_lamp nodes, plus black acorn lamps every ~25 m along both sidewalks of the downtown streets
//   within ~350 m of the Center.
// - Benches, bins, hydrants, bike racks, post boxes, bus stop and stop signs at mapped nodes.
// Everything is merged per cell (300 m near, 450 m far) into two meshes (small "near" props + paint, tall "far" lamps + signals), all on
// ONE shared solidMaterial: a handful of draw calls in view. update(cameraPos) hides near cells past ~250 m and far
// cells past ~900 m. Props are snapped to heightAt, pushed off the carriageway (and off the rounded corners the surface
// field draws) onto the sidewalk, and dropped if inside a building.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { solidMaterial } from './look.js';
import { inside, closest, hash } from './geom.js';
import { prototypes, signal, COL } from './streets/props.js';
import { lampPools, POOL } from './lamp-pools.js';
import { Markings, laneMarkings, buildCurbsSteps, surface, roadChains, PAINT, walkSidesSteps } from './roads.js';

const CELL = 300, FAR_CELL = 450; // near props per 300 m cell, lamps + signals per 450 m
const LAMP_ROADS = new Set(['Farmington Avenue', 'LaSalle Road', 'South Main Street', 'North Main Street', 'Isham Road', 'Raymond Road', 'Memorial Road']);
const DOWNTOWN = 350;

// ---- road index: segments of data.paths roads in a uniform grid --------------------------------------------------
function roadIndex(paths) {
  const cell = 24, map = new Map(), segs = [];
  const key = (i, j) => i * 65536 + j;
  paths.forEach((p, pi) => {
    if (p.k !== 'road') return;
    for (let i = 0; i + 3 < p.p.length; i += 2) {
      const s = { ax: p.p[i], az: p.p[i + 1], bx: p.p[i + 2], bz: p.p[i + 3], w: p.w, pi, i: i / 2 };
      segs.push(s);
      const r = p.w / 2;
      for (let x = Math.floor((Math.min(s.ax, s.bx) - r) / cell); x <= Math.floor((Math.max(s.ax, s.bx) + r) / cell); x++)
        for (let z = Math.floor((Math.min(s.az, s.bz) - r) / cell); z <= Math.floor((Math.max(s.az, s.bz) + r) / cell); z++) {
          const k = key(x, z); if (!map.has(k)) map.set(k, []); map.get(k).push(s);
        }
    }
  });
  const near = (x, z, R) => { // segments whose bbox cells touch the R-disc (deduped)
    const out = new Set();
    for (let i = Math.floor((x - R) / cell); i <= Math.floor((x + R) / cell); i++)
      for (let j = Math.floor((z - R) / cell); j <= Math.floor((z + R) / cell); j++) for (const s of map.get(key(i, j)) || []) out.add(s);
    return out;
  };
  // nearest segment centreline within R: { s, x, z, d }
  const nearest = (x, z, R = 12, minW = 0) => {
    let best = null;
    for (const s of near(x, z, R)) {
      if (s.w < minW) continue;
      const [cx, cz, d2] = closest(x, z, s.ax, s.az, s.bx, s.bz);
      if (d2 < R * R && (!best || d2 < best.d * best.d)) best = { s, x: cx, z: cz, d: Math.sqrt(d2) };
    }
    return best;
  };
  // how far (x, z) is inside the carriageway of any road (> 0 means on the road), and that road
  const onRoad = (x, z, margin = 0.3) => {
    let worst = null, depth = -Infinity;
    for (const s of near(x, z, 10)) {
      const [cx, cz, d2] = closest(x, z, s.ax, s.az, s.bx, s.bz), dd = s.w / 2 + margin - Math.sqrt(d2);
      if (dd > depth) { depth = dd; worst = { s, x: cx, z: cz }; }
    }
    return depth > 0 ? worst : null;
  };
  return { nearest, onRoad, near, segs };
}
const dir = s => { const dx = s.bx - s.ax, dz = s.bz - s.az, L = Math.hypot(dx, dz) || 1; return [dx / L, dz / L]; };

const drain = g => { for (;;) { const r = g.next(); if (r.done) return r.value; } };
export async function buildStreets(opts) {
  let S = opts.streetData;
  if (!S) {
    try {
      const res = await fetch(`data/${encodeURIComponent(opts.name)}-streets.json`);
      if (!res.ok) throw new Error(res.status);
      S = await res.json();
    } catch {
      console.info(`streets: no data/${opts.name}-streets.json (run tools/fetch_streets.py); no street furniture`);
      const group = new THREE.Group(); group.name = 'streets';
      return { group };
    }
  }
  return drain(streetsSteps({ ...opts, streetData: S }));
}

// The builder as a generator (yields between sections) so the streamed town can spread a tile over frames.
// surface: the roads.js field to settle on (default: the page's surface()); rect [x0, z0, x1, z1]: a streamed tile's
// own rect. Everything is worked out from the data handed in (the tile plus a margin of its neighbours), but only what
// stands inside rect is drawn (a signal by its junction's middle, a crosswalk by its centre), so the neighbour that
// owns the rest makes the same decisions and nothing is drawn twice or lost at a seam. origin: the Center in this
// frame (the downtown acorn lamps reach DOWNTOWN m from it).
export function* streetsSteps({ data, heightAt, buildings, mobile, streetData, surface: SF = surface(), rect = null, origin = [0, 0], quiet = false, material: shared = null, lots = null }) {
  const group = new THREE.Group();
  group.name = 'streets';
  const S = streetData;
  const own = (x, z) => !rect || (x >= rect[0] && x < rect[2] && z >= rect[1] && z < rect[3]);

  const roads = roadIndex(data.paths || []);
  const inBuilding = (x, z, pad = 0) => {
    for (const [a, b] of pad ? [[0, 0], [pad, 0], [-pad, 0], [0, pad], [0, -pad]] : [[0, 0]])
      if (buildings.grid.at(x + a, z + b).some(r => inside(r.rings, x + a, z + b))) return true;
    return false;
  };
  // Push a point off the carriageway to the kerb side, then make sure it is not inside a building. null = drop it.
  const settle = (x, z, pad = 0.3, kerb = 0.7) => {
    const r = roads.onRoad(x, z, 0.2);
    if (r) {
      let nx = x - r.x, nz = z - r.z, L = Math.hypot(nx, nz);
      if (L < 0.05) { const [dx, dz] = dir(r.s); nx = -dz; nz = dx; L = 1; }
      x = r.x + nx / L * (r.s.w / 2 + kerb); z = r.z + nz / L * (r.s.w / 2 + kerb);
      if (roads.onRoad(x, z, 0.1)) return null; // squeezed between two roads
    }
    // the drawn carriageway (roads.js surface field) also rounds every corner: step out of it and off the curb
    const sf = SF;
    if (sf) for (let k = 0; k < 6; k++) {
      const d = sf.roadSd(x, z); if (d >= kerb - 0.05) break;
      const gx = sf.roadSd(x + 0.5, z) - sf.roadSd(x - 0.5, z), gz = sf.roadSd(x, z + 0.5) - sf.roadSd(x, z - 0.5), L = Math.hypot(gx, gz);
      if (L < 0.1) break;
      x += gx / L * (kerb - d); z += gz / L * (kerb - d);
    }
    if (!inBuilding(x, z, pad)) return [x, z];
    const n = roads.nearest(x, z, 15); // step toward the street
    if (n) for (let k = 1; k <= 10; k++) {
      const t = k * 0.5 / Math.max(n.d, 0.5), px = x + (n.x - x) * t, pz = z + (n.z - z) * t;
      if (t < 1 && !inBuilding(px, pz, pad) && !roads.onRoad(px, pz, 0.1)) return [px, pz];
    }
    return null;
  };

  // ---- buckets: per cell, near (small props + paint) and far (lamps, signals) ------------------------------------
  const cells = new Map();
  const bucket = (x, z, far) => {
    const c = far ? FAR_CELL : CELL, k = `${Math.floor(x / c)},${Math.floor(z / c)},${far ? 1 : 0}`;
    if (!cells.has(k)) cells.set(k, { far, geos: [] });
    return cells.get(k).geos;
  };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v3 = new THREE.Vector3();
  // place a prototype with its front (+z) facing (fx, fz)
  const put = (geo, x, z, fx, fz, far, sink = 0.05, owner = null) => {
    if (!(owner ? own(owner[0], owner[1]) : own(x, z))) return;
    q.setFromAxisAngle(Y, Math.atan2(fx, fz));
    m4.compose(v3.set(x, heightAt(x, z) - sink, z), q, one);
    bucket(x, z, far).push(geo.clone().applyMatrix4(m4));
  };
  yield 's-index';
  const P = prototypes(), counts = {}, count = k => { counts[k] = (counts[k] || 0) + 1; };
  const taken = []; // [x, z, r] of placed tall things, so lamps do not stand in signal poles
  const free = (x, z, r) => !taken.some(([a, b, rr]) => (a - x) ** 2 + (b - z) ** 2 < (r + rr) ** 2);
  const pts = flat => { const o = []; for (let i = 0; i + 1 < (flat?.length || 0); i += 2) o.push([flat[i], flat[i + 1]]); return o; };
  const N = S.nodes || {}, placed = []; // placed: debug list of tall things
  // the streamed town's per-side walk decisions (tools/town_sidewalks.py: walk_yes / walk_no nodes) into the surface
  // field before its texture is uploaded; the Center's street data has none, so the default route is untouched
  if (N.walk_no?.length) { counts.walkNoTexels = yield* walkSidesSteps(SF, N.walk_yes, N.walk_no); yield 's-walks'; }

  // ---- crosswalks -------------------------------------------------------------------------------------------------
  // Painted on the road surface as marking strips (roads.js): ladder bars along the road between two rails.
  const mk = new Markings(heightAt, 1e5, rect), xw = [];
  const crosswalk = (cx, cz, ux, uz, span, s) => { // u = walking direction; stripes run along the road (perpendicular to u)
    if (xw.some(c => (c.x - cx) ** 2 + (c.z - cz) ** 2 < 64)) return; // one per crossing (crossing ways and nodes overlap)
    xw.push({ x: cx, z: cz, ux, uz, span, s }); placed.push(['xw', +cx.toFixed(1), +cz.toFixed(1), +ux.toFixed(2), +uz.toFixed(2), span]);
    if (!own(cx, cz)) return;
    const vx = -uz, vz = ux, half = 1.6, P = (a, b) => [cx + ux * a + vx * b, cz + uz * a + vz * b];
    const n = Math.max(2, Math.round(span / 1.2)), step = span / n;
    for (let i = 0; i < n; i++) { const a = -span / 2 + (i + 0.5) * step; mk.strip(...P(a, -half), ...P(a, half), 0.28, PAINT.white); }
    for (const b of [half + 0.11, -half - 0.11]) mk.strip(...P(-span / 2, b), ...P(span / 2, b), 0.11, PAINT.white); // the ladder rails
    count('crosswalks');
  };
  // crossing ways often run along the sidewalk too: paint at every place a way segment crosses a road centreline,
  // across the road in that segment's direction
  for (const w of S.crossings || []) {
    const p = pts(w);
    for (let i = 0; i + 1 < p.length; i++) {
      const [x0, z0] = p[i], [x1, z1] = p[i + 1], L = Math.hypot(x1 - x0, z1 - z0);
      if (L < 0.5) continue;
      const ux = (x1 - x0) / L, uz = (z1 - z0) / L;
      for (const s of roads.near((x0 + x1) / 2, (z0 + z1) / 2, L / 2 + 1)) {
        if (s.w < 4.5) continue;
        const ex = s.bx - s.ax, ez = s.bz - s.az, den = (x1 - x0) * ez - (z1 - z0) * ex;
        if (Math.abs(den) < 1e-6) continue;
        const t = ((s.ax - x0) * ez - (s.az - z0) * ex) / den, k = ((s.ax - x0) * (z1 - z0) - (s.az - z0) * (x1 - x0)) / den;
        if (t < 0 || t > 1 || k < 0 || k > 1) continue;
        const [dx, dz] = dir(s);
        if (Math.abs(dx * ux + dz * uz) > 0.8) continue; // grazing, not across
        crosswalk(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, ux, uz, Math.min(s.w * 1.5, s.w / Math.sqrt(1 - (dx * ux + dz * uz) ** 2)), s);
      }
    }
  }
  for (const [x, z] of pts(N.crossing)) {
    const r = roads.nearest(x, z, 3, 4.5); if (!r) continue;
    const [dx, dz] = dir(r.s);
    crosswalk(r.x, r.z, -dz, dx, r.s.w, r.s);
  }
  yield 's-xwalk';

  // ---- traffic signals --------------------------------------------------------------------------------------------
  const clusters = [];
  for (const [x, z] of pts(N.signals)) {
    const c = clusters.find(c => Math.hypot(c.x0 - x, c.z0 - z) < 35);
    if (c) c.list.push([x, z]); else clusters.push({ x0: x, z0: z, list: [[x, z]] });
  }
  for (const c of clusters) {
    const C = [c.list.reduce((s, p) => s + p[0], 0) / c.list.length, c.list.reduce((s, p) => s + p[1], 0) / c.list.length];
    // legs: walk 15 m both ways along every road passing within 16 m
    const legs = [];
    yield;
    // (only the roads passing near: the index's candidates, in data order, so the legs come out as a full scan would)
    const near = [...new Set([...roads.near(C[0], C[1], 16)].map(s => s.pi))].sort((a, b) => a - b);
    near.forEach(pi => {
      const p = data.paths[pi];
      if (p.k !== 'road' || p.w < 5.5) return;
      let best = null;
      for (let i = 0; i + 3 < p.p.length; i += 2) {
        const [x, z, d2] = closest(C[0], C[1], p.p[i], p.p[i + 1], p.p[i + 2], p.p[i + 3]);
        if (d2 < 256 && (!best || d2 < best.d2)) best = { x, z, d2, i: i / 2 };
      }
      if (!best) return;
      const vs = pts(p.p);
      for (const sgn of [1, -1]) {
        let [x, z] = [best.x, best.z], left = 15, k = sgn > 0 ? best.i + 1 : best.i;
        while (left > 0 && k >= 0 && k < vs.length) {
          const L = Math.hypot(vs[k][0] - x, vs[k][1] - z);
          if (L >= left) { x += (vs[k][0] - x) * left / L; z += (vs[k][1] - z) * left / L; left = 0; }
          else { [x, z] = vs[k]; left -= L; k += sgn; }
        }
        const dx = x - C[0], dz = z - C[1], L = Math.hypot(dx, dz);
        if (L < 7) continue;
        const d = [dx / L, dz / L], same = legs.find(l => l.d[0] * d[0] + l.d[1] * d[1] > 0.82);
        if (same) { if (p.w >= same.w || !same.n) same.n = p.n || same.n; same.w = Math.max(same.w, p.w); }
        else legs.push({ d, w: p.w, n: p.n || '' });
      }
    });
    if (!legs.length) continue;
    const maxHalf = Math.max(...legs.map(l => l.w / 2));
    for (const leg of legs) {
      const [tx, tz] = [-leg.d[0], -leg.d[1]], rx = -tz, rz = tx;               // travel toward and through C; its right
      const exit = legs.reduce((b, l) => (l.d[0] * tx + l.d[1] * tz > (b ? b.d[0] * tx + b.d[1] * tz : 0.5) ? l : b), null);
      const hw = (exit || leg).w / 2, ahead = (exit ? maxHalf : 0) + 3.8;      // past the far crosswalk, or at the stop line
      let x = C[0] + tx * ahead + rx * (hw + 1.3), z = C[1] + tz * ahead + rz * (hw + 1.3);
      const at = settle(x, z, 0.35, 1.3); if (!at) continue;
      [x, z] = at;
      if (!free(x, z, 1.5)) continue;
      // distance from the pole to the centreline of the approach, measured across the travel direction
      const reach = Math.max(3, Math.abs((x - C[0]) * rx + (z - C[1]) * rz));
      const lanes = leg.w >= 10 ? [0.3, 0.62, 0.92] : [0.35, 0.8];
      const offsets = lanes.map(f => 1.2 + (reach - 1.2) * f), armLen = offsets[offsets.length - 1] + 0.5;
      put(signal(armLen, offsets, leg.n), x, z, leg.d[0], leg.d[1], true, 0.1, C);
      taken.push([x, z, 1.5]); count('signalPoles'); placed.push(['sig', +x.toFixed(1), +z.toFixed(1), +leg.d[0].toFixed(2), +leg.d[1].toFixed(2), +armLen.toFixed(1)]);
    }
    count('intersections'); placed.push(['C', +C[0].toFixed(1), +C[1].toFixed(1)]);
  }
  yield 's-signals';

  // ---- stop bars: before each crosswalk at a signalised junction, across the lanes heading into it ----------------
  for (const c of xw) {
    if (!c.s || c.s.w < 7) continue;
    if (!clusters.some(k => Math.hypot(k.x0 - c.x, k.z0 - c.z) < 50)) continue;
    let [tx, tz] = dir(c.s); // along the road, pointing away from the junction: the side with no crossing road
    const cross = (x, z) => [...roads.near(x, z, 8)].some(s => { const [dx, dz] = dir(s); return s.w >= 4.5 && Math.abs(dx * tx + dz * tz) < 0.85 && closest(x, z, s.ax, s.az, s.bx, s.bz)[2] < (s.w / 2 + 1) ** 2; });
    const fwd = cross(c.x + tx * 9, c.z + tz * 9), bwd = cross(c.x - tx * 9, c.z - tz * 9);
    if (fwd === bwd) continue; // mid-block or boxed in: no bar
    if (fwd) { tx = -tx; tz = -tz; }
    if (!own(c.x, c.z)) continue;
    const back = 1.6 + 0.22 + 1.0 + 0.22, bx = c.x + tx * back, bz = c.z + tz * back;
    // traffic heading into the junction travels -t; its right-hand side is (tz, -tx)
    const rx = tz, rz = -tx, hw = c.s.w / 2 - 0.3;
    mk.strip(bx + rx * 0.25, bz + rz * 0.25, bx + rx * hw, bz + rz * hw, 0.22, PAINT.white);
    count('stopBars');
  }

  // ---- lamps ------------------------------------------------------------------------------------------------------
  const pools = [];
  const lampAt = (x, z, mapped) => {
    const at = settle(x, z, 0.4, 0.9); if (!at) return false;
    if (!free(at[0], at[1], mapped ? 1 : 3.5)) return false;
    put(P.lamp, at[0], at[1], 0, 1, true, 0.1); taken.push([at[0], at[1], mapped ? 4 : 1]); count('lamps');
    if (own(at[0], at[1])) pools.push(at[0], at[1], ...POOL.acorn);   // its pool of light at night (lamp-pools.js)
    return at;
  };
  for (const [x, z] of pts(N.lamp)) lampAt(x, z, true);
  const spacing = mobile ? 34 : 25, bins = [];
  let nth = 0;
  for (const r of S.roads || []) {
    if (!LAMP_ROADS.has(r.n)) continue;
    const vs = pts(r.p);
    let carry = spacing / 2;
    for (let i = 0; i + 1 < vs.length; i++) {
      const [x0, z0] = vs[i], [x1, z1] = vs[i + 1], L = Math.hypot(x1 - x0, z1 - z0);
      if (L < 0.01) continue;
      const ux = (x1 - x0) / L, uz = (z1 - z0) / L;
      for (let s = carry; s < L; s += spacing) {
        const cx = x0 + ux * s, cz = z0 + uz * s;
        if (Math.hypot(cx - origin[0], cz - origin[1]) > DOWNTOWN) continue;
        const w = roads.nearest(cx, cz, 10)?.s.w ?? 9;
        for (const side of [1, -1]) {
          const off = w / 2 + 0.9, x = cx - uz * off * side, z = cz + ux * off * side;
          if (roads.onRoad(x, z, 0.3)) continue; // in a side street
          const at = lampAt(x, z, false);
          if (at && ++nth % 4 === 0) bins.push([at[0] + ux * 1.6, at[1] + uz * 1.6, -uz * side, ux * side]);
        }
      }
      carry = ((carry - L) % spacing + spacing) % spacing;
    }
  }

  yield 's-lamps';
  // ---- small props ------------------------------------------------------------------------------------------------
  const facing = (x, z) => { // toward the nearest road, else a stable random direction
    const r = roads.nearest(x, z, 20);
    if (r && r.d > 0.3) return [(r.x - x) / r.d, (r.z - z) / r.d];
    const a = hash(x * 131 + z) * Math.PI * 2; return [Math.sin(a), Math.cos(a)];
  };
  const small = (key, geo, x, z, along = false, faceAway = false) => {
    if (mobile && hash(`${key}${x},${z}`) < 0.35 && key !== 'stop') return;
    const at = settle(x, z, 0.3, 0.8); if (!at) return;
    let [fx, fz] = facing(at[0], at[1]);
    if (along) [fx, fz] = [-fz, fx];
    if (faceAway) [fx, fz] = [-fx, -fz];
    put(geo, at[0], at[1], fx, fz, false); count(key);
    return at;
  };
  for (const [x, z] of pts(N.bench)) {
    const at = small('benches', P.bench, x, z);
    if (at && hash(x + z) < 0.5) { const [fx, fz] = facing(at[0], at[1]); bins.push([at[0] + fz * 1.4, at[1] - fx * 1.4, fx, fz]); }
  }
  for (const [x, z] of pts(N.bin)) bins.push([x, z, ...facing(x, z)]);
  for (const [x, z] of bins) small('bins', P.bin, x, z);
  for (const [x, z] of pts(N.hydrant)) small('hydrants', P.hydrant, x, z);
  for (const [x, z] of pts(N.bike)) small('bikeRacks', P.bike, x, z, true);
  for (const [x, z] of pts(N.post_box)) small('postBoxes', P.post, x, z);
  for (const [x, z] of pts(N.bus_stop)) small('busStops', P.bus, x, z, true);
  // stop signs: on the right of the traffic heading to the nearest end of the road, facing it
  for (const [x, z] of pts(N.stop)) {
    const r = roads.nearest(x, z, 8); if (!r) continue;
    const p = data.paths[r.s.pi].p, ends = [[p[0], p[1]], [p[p.length - 2], p[p.length - 1]]];
    const e = ends.reduce((b, e) => (Math.hypot(e[0] - x, e[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? e : b));
    let [tx, tz] = dir(r.s); if ((e[0] - r.x) * tx + (e[1] - r.z) * tz < 0) { tx = -tx; tz = -tz; }
    const off = r.s.w / 2 + 0.9, sx = r.x - tz * off, sz = r.z + tx * off;
    if (mobile && hash(x + z * 7) < 0.3) continue;
    const at = settle(sx, sz, 0.3, 0.9); if (!at) continue;
    put(P.stop, at[0], at[1], -tx, -tz, false); count('stopSigns');
  }

  // ---- merge per cell ---------------------------------------------------------------------------------------------
  const material = shared || solidMaterial();

  // ---- curbs and lane lines (roads.js) ---------------------------------------------------------------------------
  // curb ramps: no curb where a crosswalk meets the kerb line
  const ramp = (x, z) => xw.some(c => { const dx = x - c.x, dz = z - c.z; return Math.abs(dx * c.ux + dz * c.uz) < c.span / 2 + 2 && Math.abs(-dx * c.uz + dz * c.ux) < 2.1; });
  const tRoads = performance.now();
  yield 's-props';
  const curbs = yield* buildCurbsSteps({ heightAt, material, ramp, surface: SF, rect, lots: lots?.raised }); // (+ the lots' raised curbs)
  yield 's-curbs';
  group.add(curbs.group);
  const oneSegs = [];
  for (const r of S.roads || []) if (r.o) { const v = pts(r.p); for (let i = 0; i + 1 < v.length; i++) oneSegs.push([r.n, ...v[i], ...v[i + 1]]); }
  const oneway = c => {
    const m = c.pts[Math.floor(c.pts.length / 2)], q = c.pts[Math.floor(c.pts.length / 2) - 1] || c.pts[1];
    const x = (m[0] + q[0]) / 2, z = (m[1] + q[1]) / 2;
    return oneSegs.some(([n, ax, az, bx, bz]) => n === c.n && closest(x, z, ax, az, bx, bz)[2] < 16);
  };
  const onCrosswalk = (x, z) => xw.some(c => { const dx = x - c.x, dz = z - c.z; return Math.abs(dx * c.ux + dz * c.uz) < c.span / 2 + 1 && Math.abs(-dx * c.uz + dz * c.ux) < 3.2; });
  laneMarkings(mk, SF?.chains || roadChains(data.paths || []), oneway, onCrosswalk);
  yield 's-lanes';
  // parking lots (the streamed town's tiles: tools/town_parking.py): white stall lines (15 cm) across each stall row, read
  // off the 2023 aerial photo, and a flush concrete curb line along lot edges against other paving, drives and buildings
  // (islands and edges against lawn get a raised curb: lots.raised, swept with the street curbs above). A tile draws
  // the rows and curbs whose middle is its own, whole (no clip: the tool already gave each to one tile).
  if (lots) {
    const R = lots.rows || [];
    for (let i = 0; i + 5 < R.length; i += 6) {
      const ax = R[i], az = R[i + 1], bx = R[i + 2], bz = R[i + 3], d = R[i + 4], n = R[i + 5], L = Math.hypot(bx - ax, bz - az);
      if (L < 1 || n < 1) continue;
      const nx = -(bz - az) / L * d, nz = (bx - ax) / L * d; // d m deep, to the left of a -> b (negative: right)
      for (let j = 0; j <= n; j++) { const x = ax + (bx - ax) * j / n, z = az + (bz - az) * j / n; mk.strip(x, z, x + nx, z + nz, 0.075, PAINT.stall, 2.8); }
      count('stallRows'); counts.stalls = (counts.stalls || 0) + n;
    }
    for (const c of lots.curbs || []) for (let i = 0; i + 3 < c.length; i += 2) mk.strip(c[i], c[i + 1], c[i + 2], c[i + 3], 0.08, PAINT.curb, 3);
    yield 's-lots';
  }
  const marks = mk.build(mobile ? 380 : 520);
  yield 's-markbuild';
  group.add(marks.group);
  Object.assign(counts, curbs.stats, marks.stats, { surfaceFieldMs: SF?.ms, curbsAndLinesMs: Math.round(performance.now() - tRoads) });
  let triangles = 0;
  const furniture = [];
  for (const { far, geos } of cells.values()) {
    if (!geos.length) continue;
    if (rect) yield 's-merge';
    const g = mergeGeometries(geos); g.computeBoundingSphere();
    for (const x of geos) x.dispose();
    const mesh = new THREE.Mesh(g, material);
    mesh.userData.far = far; mesh.matrixAutoUpdate = false; mesh.castShadow = true; // lamps, signs, benches: shadows.js
    triangles += g.attributes.position.count / 3;
    group.add(mesh); furniture.push(mesh);
  }
  for (const g of Object.values(P)) g.dispose();
  const poolMesh = lampPools(pools, heightAt);
  if (poolMesh) group.add(poolMesh);
  const nearMax = mobile ? 170 : 260, farMax = mobile ? 650 : 950;
  const curbMax = mobile ? 300 : 420;
  const update = cam => {
    for (const m of furniture) {
      const s = m.geometry.boundingSphere;
      m.visible = s.center.distanceTo(cam) - s.radius < (m.userData.far ? farMax : nearMax);
    }
    for (const m of curbs.group.children) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(cam) - s.radius < curbMax; }
    marks.update(cam);
  };
  const stats = { ...counts, meshes: furniture.length, triangles: Math.round(triangles) };
  if (!quiet) { console.info('streets: built', stats); window.__streets = { group, stats, placed }; } // debug handle (bench with/without)
  return { group, update, stats };
}
