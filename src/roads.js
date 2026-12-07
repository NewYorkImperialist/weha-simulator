// roads.js: streets as crisp surfaces, real curbs and painted lines.
//
// 1. roadChains(): OSM road ways joined into continuous chains (same name and width, running on through a shared end),
//    each with a class: 0 service road / parking aisle (no curb), 1 residential street (curb, grass tree lawn),
//    2 downtown street (curb, concrete sidewalk), 3 downtown main street (curb, wide sidewalk with a brick paver band).
//    Optional path fields (tools/town_roads.py): o one-way (points run with the traffic), l lanes, m limited access
//    (motorway, ramp, busway: class 0, no curb or walk), b grade-separating bridge (left out here: bridges.js draws it).
// 2. surfaceField(): a 1 m signed-distance texture the terrain shader reads instead of painted road strokes:
//    R = distance to the carriageway edge (negative on the road; chains meet through a smooth minimum, so every
//    corner gets a curb radius), G = distance to the edge of footways and steps, B = distance to the edge of paved
//    areas (parking lots), A = class of the nearest road. A distance field stays a straight, sharp edge under
//    bilinear filtering at any magnification, so curbs, sidewalks and lot edges are vector-crisp without a big canvas.
// 3. buildCurbs(): ~14 cm granite curbs as geometry along the R = 0 line of curbed roads (marching squares on the same
//    field, so they follow the fillets the shader draws), with a sloped back so no sidewalk needs raising; gaps at
//    crosswalk ramps. One mesh on the shared solidMaterial.
// 4. Markings: thin strips draped on the terrain (double yellow centre lines, white parking/edge lines, stop bars,
//    crosswalk ladders) on one shader that keeps every line at least a pixel wide and fades it, so nothing shimmers.
//    Lines stop short of junctions.
import * as THREE from 'three';
import { U, LIGHT, FOG } from './look.js';
import { inside, closest } from './geom.js';

// The downtown core (same outline as buildings.js CORE): Farmington Ave from about Ardmore Rd to Main St, LaSalle Rd,
// North and South Main round the Center, and Blue Back Square.
export const CORE = [[-345, -15], [-120, -110], [-60, -330], [70, -330], [90, -200], [320, -200], [330, 330], [160, 360],
  [20, 420], [-80, 330], [-200, 230], [-345, 60]];
export const SIDEWALK = [0, 0, 2.6, 4.4]; // m of concrete from the curb, by class (residential: grass tree lawn)

// ---- chains -----------------------------------------------------------------------------------------------------------
// opts.splitCore (the streamed town): cut every chain where it crosses the CORE outline, so a chain's class never depends
// on how much of it a tile happens to see (each tile joins only the ways near it).
export function roadChains(paths, styleTransform = null, opts = {}) {
  const ways = [];
  for (const p of paths) if (p.k === 'road' && p.p.length >= 4 && !p.b) {
    const pts = []; for (let i = 0; i + 1 < p.p.length; i += 2) pts.push([p.p[i], p.p[i + 1]]);
    ways.push({ w: p.w, n: p.n || '', o: p.o || 0, l: p.l || 0, m: p.m || 0, pts, used: false });
  }
  const key = q => `${Math.round(q[0] * 4)},${Math.round(q[1] * 4)}`, ends = new Map();
  ways.forEach(w => { for (const q of [w.pts[0], w.pts[w.pts.length - 1]]) { const k = key(q); if (!ends.has(k)) ends.set(k, []); ends.get(k).push(w); } });
  const dirAt = (pts, atEnd) => { // unit direction leaving the chain at that end
    const a = atEnd ? pts[pts.length - 2] : pts[1], b = atEnd ? pts[pts.length - 1] : pts[0], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  };
  const chains = [];
  for (const w0 of ways) {
    if (w0.used) continue;
    w0.used = true;
    let pts = w0.pts.slice();
    for (const atEnd of [true, false]) for (;;) {
      const q = atEnd ? pts[pts.length - 1] : pts[0], out = dirAt(pts, atEnd);
      let best = null, bc = 0.75;
      for (const w of ends.get(key(q)) || []) {
        if (w.used || w.n !== w0.n || w.w !== w0.w || w.o !== w0.o || w.m !== w0.m) continue;
        const rev = key(w.pts[0]) !== key(q), wp = rev ? w.pts.slice().reverse() : w.pts; // wp starts at q
        if (w.o && rev === atEnd) continue; // a one-way way joins only head to tail (the chain keeps the travel direction)
        const L = Math.hypot(wp[1][0] - wp[0][0], wp[1][1] - wp[0][1]) || 1, c = ((wp[1][0] - wp[0][0]) * out[0] + (wp[1][1] - wp[0][1]) * out[1]) / L;
        if (c > bc) { bc = c; best = { w, wp }; }
      }
      if (!best) break;
      best.w.used = true;
      pts = atEnd ? pts.concat(best.wp.slice(1)) : best.wp.slice(1).reverse().concat(pts);
    }
    for (const piece of opts.splitCore ? splitAtCore(pts, styleTransform) : [pts]) chains.push(chainOf(piece, w0, styleTransform, chains.length));
  }
  return chains;
}

// a chain record: length, class from the midpoint along it (inside the downtown CORE or not, and its width)
function chainOf(pts, w0, styleTransform, i) {
  {
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    // class from the midpoint along the chain
    let mid = pts[0], acc = 0;
    for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + L >= len / 2) { const t = (len / 2 - acc) / (L || 1); mid = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; break; } acc += L; }
    const stylePoint = styleTransform ? styleTransform(mid[0], mid[1]) : mid;
    const core = inside([CORE], stylePoint[0], stylePoint[1]);
    const cls = w0.w < 6 || w0.m ? 0 : !core ? 1 : w0.w >= 10 ? 3 : 2;
    return { i, w: w0.w, hw: w0.w / 2, n: w0.n, cls, pts, len, o: w0.o, l: w0.l, m: w0.m };
  }
}
function splitAtCore(pts, styleTransform) {
  const inC = q => { const s = styleTransform ? styleTransform(q[0], q[1]) : q; return inside([CORE], s[0], s[1]); };
  const out = []; let cur = [pts[0]], was = inC(pts[0]);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], now = inC(b);
    if (now !== was) { // bisect the crossing
      let lo = 0, hi = 1;
      for (let k = 0; k < 24; k++) { const t = (lo + hi) / 2; if (inC([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) === was) lo = t; else hi = t; }
      const t = (lo + hi) / 2, c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      cur.push(c); out.push(cur); cur = [c]; was = now;
    }
    cur.push(b);
  }
  out.push(cur);
  return out.filter(p => p.length >= 2);
}

// Segments of every chain in a uniform grid: "which roads are near (x, z)".
export function chainIndex(chains, cell = 20) {
  const map = new Map(), key = (i, j) => i * 65536 + j;
  for (const c of chains) for (let k = 0; k + 1 < c.pts.length; k++) {
    const [ax, az] = c.pts[k], [bx, bz] = c.pts[k + 1], r = c.hw + 3, s = { c, ax, az, bx, bz };
    for (let i = Math.floor((Math.min(ax, bx) - r) / cell); i <= Math.floor((Math.max(ax, bx) + r) / cell); i++)
      for (let j = Math.floor((Math.min(az, bz) - r) / cell); j <= Math.floor((Math.max(az, bz) + r) / cell); j++) {
        const kk = key(i, j); if (!map.has(kk)) map.set(kk, []); map.get(kk).push(s);
      }
  }
  // is (x, z) within `extra` m of the carriageway of a chain other than `self` (wider than minW)?
  const nearOther = (x, z, self, minW = 0, extra = 0) => {
    for (const s of map.get(key(Math.floor(x / cell), Math.floor(z / cell))) || []) {
      if (s.c === self || s.c.w < minW) continue;
      const d2 = closest(x, z, s.ax, s.az, s.bx, s.bz)[2], r = s.c.hw + extra;
      if (d2 < r * r) return true;
    }
    return false;
  };
  return { nearOther };
}

// ---- the surface field ------------------------------------------------------------------------------------------------
const ENC_LO = -6, ENC_SPAN = 16; // stored distance range, m (8 bits: ~6 cm steps, sub-step under bilinear filtering)
let SURFACE = null;
export const surface = () => SURFACE;

const drain = g => { for (;;) { const r = g.next(); if (r.done) return r.value; } };
export const surfaceField = (...a) => drain(surfaceFieldSteps(...a));
// A generator (yields between bounded pieces of work) so the streamed town can spread a tile over frames.
// opts.local: do not publish it as the page's surface(); opts.splitCore: see roadChains.
export function* surfaceFieldSteps(data, field, renderer, styleTransform = null, opts = {}) {
  const t0 = performance.now(), RES = 1;
  const x0 = field.x0, z0 = field.z0, nx = Math.ceil(field.W / RES), nz = Math.ceil(field.D / RES), N = nx * nz;
  const chains = roadChains(data.paths || [], styleTransform, opts);
  yield 'r-roads';
  let nc = 0;
  const road = new Float32Array(N).fill(99), cls = new Uint8Array(N), walk = new Float32Array(N).fill(99);
  yield 'r-alloc';
  const pave = new Float32Array(N).fill(99), scratch = new Float32Array(N).fill(99), touched = [];
  yield 'r-alloc';
  // stamp distance-to-capsule minus half width into `dst` for texels within `band` of the segment
  const stamp = (dst, ax, az, bx, bz, hw, band, onNew) => {
    const r = hw + band;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r - x0) / RES)), i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + r - x0) / RES));
    const j0 = Math.max(0, Math.floor((Math.min(az, bz) - r - z0) / RES)), j1 = Math.min(nz - 1, Math.ceil((Math.max(az, bz) + r - z0) / RES));
    const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1e-9;
    for (let j = j0; j <= j1; j++) {
      const pz = z0 + (j + 0.5) * RES;
      for (let i = i0; i <= i1; i++) {
        const px = x0 + (i + 0.5) * RES, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L2));
        const ex = px - ax - dx * t, ez = pz - az - dz * t, d = Math.sqrt(ex * ex + ez * ez) - hw;
        if (d > band) continue;
        const k = j * nx + i;
        if (d < dst[k]) { if (onNew && dst[k] === 99) onNew(k); dst[k] = d; }
      }
    }
  };
  const mark = k => touched.push(k);
  for (const c of chains) {
    for (let k = 0; k + 1 < c.pts.length; k++) stamp(scratch, c.pts[k][0], c.pts[k][1], c.pts[k + 1][0], c.pts[k + 1][1], c.hw, 9, mark);
    for (const k of touched) {
      const d = scratch[k], g = road[k];
      scratch[k] = 99;
      if (g === 99) { road[k] = d; cls[k] = c.cls; continue; }
      const K = cls[k] && c.cls ? 4.5 : 1.2, h = Math.max(K - Math.abs(d - g), 0) / K; // smooth union: the curb radius
      if (d < g) cls[k] = c.cls;
      road[k] = Math.min(d, g) - h * h * K / 4;
    }
    touched.length = 0;
    if ((++nc & 7) === 0) yield 'r-chains';
  }
  yield 'r-chains';
  let np = 0;
  for (const p of data.paths || []) if (p.k === 'path' || p.k === 'steps') {
    for (let i = 0; i + 3 < p.p.length; i += 2) stamp(walk, p.p[i], p.p[i + 1], p.p[i + 2], p.p[i + 3], p.w / 2, 5);
    if ((++np & 31) === 0) yield 'r-paths';
  }
  yield 'r-paths';
  // paved areas: inside from a 1 px/m fill, distance from the outline segments
  const cv = document.createElement('canvas'); cv.width = nx; cv.height = nz;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.fillStyle = '#fff'; cx.setTransform(1 / RES, 0, 0, 1 / RES, -x0 / RES, -z0 / RES);
  for (const a of data.areas || []) if (a.k === 'paving') {
    cx.beginPath();
    for (const r of a.rings) { cx.moveTo(r[0], r[1]); for (let i = 2; i + 1 < r.length; i += 2) cx.lineTo(r[i], r[i + 1]); cx.closePath(); }
    cx.fill('evenodd');
    for (const r of a.rings) for (let i = 0; i + 1 < r.length; i += 2) {
      const j = (i + 2) % r.length; stamp(pave, r[i], r[i + 1], r[j], r[j + 1], 0, 5);
    }
    if ((++np & 7) === 0) yield 'r-paving'; // (residential tiles: a few hundred paved patches and driveways)
  }
  // planted islands in a lot (tools/town_parking.py, k 'island'): cut out of the paving, their edges in its distance
  cx.globalCompositeOperation = 'destination-out';
  for (const a of data.areas || []) if (a.k === 'island') {
    cx.beginPath();
    for (const r of a.rings) { cx.moveTo(r[0], r[1]); for (let i = 2; i + 1 < r.length; i += 2) cx.lineTo(r[i], r[i + 1]); cx.closePath(); }
    cx.fill('evenodd');
    for (const r of a.rings) for (let i = 0; i + 1 < r.length; i += 2) { const j = (i + 2) % r.length; stamp(pave, r[i], r[i + 1], r[j], r[j + 1], 0, 5); }
  }
  cx.globalCompositeOperation = 'source-over';
  yield 'r-paving';
  // swimming pools (pools-courts.js): a DECK m concrete deck round the coping, painted as footway (the water sheet
  // covers the inside); none round an above-ground pool (ag)
  const DECK = 1.1;
  for (const a of data.areas || []) if (a.k === 'pool' && !a.ag) {
    const r = a.rings[0];
    for (let i = 0; i + 1 < r.length; i += 2) { const j = (i + 2) % r.length; stamp(walk, r[i], r[i + 1], r[j], r[j + 1], DECK, 5); }
  }
  yield 'r-pools';
  const inPave = cx.getImageData(0, 0, nx, nz).data;
  // downtown frontage: between a downtown street's sidewalk and the shopfronts behind it is all paving (the Center has
  // no lawn strips there). A texel past the sidewalk band is paved when a building stands within ~12 m straight out
  // from the curb, behind it.
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, nx, nz); cx.setTransform(1 / RES, 0, 0, 1 / RES, -x0 / RES, -z0 / RES);
  for (const b of data.buildings || []) {
    const r = b.rings[0]; if (!r || r.length < 6) continue;
    cx.beginPath(); cx.moveTo(r[0], r[1]); for (let i = 2; i + 1 < r.length; i += 2) cx.lineTo(r[i], r[i + 1]); cx.closePath(); cx.fill();
  }
  yield 'r-bfill';
  const bld = cx.getImageData(0, 0, nx, nz).data, inB = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && bld[(j * nx + i) * 4 + 3] > 127;
  const front = new Uint8Array(N);
  for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
    if (i === 1 && (j & 63) === 0) yield 'r-front';
    const k = j * nx + i, d = road[k];
    if (cls[k] < 2 || d < SIDEWALK[cls[k]] - 1 || d > 22 || walk[k] < 0 || inB(i, j)) continue;
    let gx = road[k + 1] - road[k - 1], gz = road[k + nx] - road[k - nx]; const L = Math.hypot(gx, gz); if (L < 0.5) continue;
    gx /= L; gz /= L;
    ray: for (const a of [0, 0.45, -0.45]) { // straight out, and fanned a little so corners and setbacks are caught
      const rx = gx * Math.cos(a) - gz * Math.sin(a), rz = gx * Math.sin(a) + gz * Math.cos(a);
      for (let s = 1; s <= Math.min(16, 24 - d); s++) if (inB(Math.round(i + rx * s), Math.round(j + rz * s))) { front[k] = 1; break ray; }
    }
  }
  for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
    if (i === 1 && (j & 255) === 0) yield 'r-front2';
    const k = j * nx + i;
    if (front[k]) walk[k] = Math.min(walk[k], -0.7);
    else if (front[k - 1] || front[k + 1] || front[k - nx] || front[k + nx]) walk[k] = Math.min(walk[k], 0.7);
  }
  yield 'r-front2';
  const u8 = new Uint8Array(N * 4), enc = d => Math.max(0, Math.min(255, Math.round((d - ENC_LO) / ENC_SPAN * 255)));
  for (let k = 0; k < N; k++) {
    if (k % (nx * 192) === 0) yield 'r-encode';
    const ins = inPave[k * 4 + 3] > 127;
    if (ins) pave[k] = -Math.min(pave[k], 5);
    u8[k * 4] = enc(road[k]); u8[k * 4 + 1] = enc(walk[k]); u8[k * 4 + 2] = enc(pave[k]); u8[k * 4 + 3] = cls[k] * 85;
  }
  const tex = new THREE.DataTexture(u8, nx, nz, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  const rect = new THREE.Vector4(x0, z0, nx * RES, nz * RES);
  // CPU lookups (bilinear, like the GPU)
  const sample = (arr, x, z) => {
    const gx = (x - x0) / RES - 0.5, gz = (z - z0) / RES - 0.5, i = Math.max(0, Math.min(nx - 2, Math.floor(gx))), j = Math.max(0, Math.min(nz - 2, Math.floor(gz)));
    const u = Math.max(0, Math.min(1, gx - i)), v = Math.max(0, Math.min(1, gz - j)), k = j * nx + i;
    return (arr[k] * (1 - u) + arr[k + 1] * u) * (1 - v) + (arr[k + nx] * (1 - u) + arr[k + nx + 1] * u) * v;
  };
  const roadSd = (x, z) => sample(road, x, z);
  const clsAt = (x, z) => { const i = Math.floor((x - x0) / RES), j = Math.floor((z - z0) / RES); return i < 0 || j < 0 || i >= nx || j >= nz ? 0 : cls[j * nx + i]; };
  const out = { tex, rect, chains, road, cls, nx, nz, x0, z0, RES, roadSd, clsAt, ms: Math.round(performance.now() - t0) };
  if (!opts.local) SURFACE = out;
  return out;
}

// ---- which side of a residential street has a walk --------------------------------------------------------------------
// The terrain shader draws a 1.4 m walk behind a 2 m tree lawn on both sides of every residential (class 1) street that
// OSM maps no footway beside. The streamed town knows better per side: tools/town_sidewalks.py puts points on that walk's
// centre line, `yes` where OSM tags or the 2023 imagery show a walk, `no` where they show lawn to the curb. Every texel of
// a class-1 walk band takes the nearest point within REACH m; a `no` lowers its footway distance (G) to NO_WALK, where
// the shader's residential walk (smoothstep 3.0..4.5 of it) and grass.js's walk mask are both off. No points: no change
// (the Center route's data has none). Runs before the field's texture is uploaded (and grass reads the same bytes).
const WALK_REACH = 8, NO_WALK = 3.0;
export function* walkSidesSteps(S, yes, no) {
  if (!S?.road || !S.tex?.image?.data || !no?.length) return 0;
  const cell = WALK_REACH, grid = new Map(), key = (i, j) => i * 65536 + j;
  const add = (flat, v) => { for (let i = 0; i + 1 < flat.length; i += 2) { const k = key(Math.floor(flat[i] / cell), Math.floor(flat[i + 1] / cell)); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(flat[i], flat[i + 1], v); } };
  add(yes || [], 1); add(no, 0);
  const { road, cls, nx, nz, x0, z0, RES } = S, d8 = S.tex.image.data;
  const lim = Math.round((NO_WALK - ENC_LO) / ENC_SPAN * 255), R2 = WALK_REACH * WALK_REACH;
  let n = 0;
  for (let j = 0; j < nz; j++) {
    if ((j & 63) === 63) yield;
    const z = z0 + (j + 0.5) * RES, gj = Math.floor(z / cell);
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i, d = road[k];
      if (cls[k] !== 1 || d < 0.9 || d > 4.8 || d8[k * 4 + 1] <= lim) continue;
      const x = x0 + (i + 0.5) * RES, gi = Math.floor(x / cell);
      let best = R2, v = 1;
      for (let a = gi - 1; a <= gi + 1; a++) for (let b = gj - 1; b <= gj + 1; b++) {
        const L = grid.get(key(a, b)); if (!L) continue;
        for (let q = 0; q < L.length; q += 3) { const e = (L[q] - x) ** 2 + (L[q + 1] - z) ** 2; if (e < best) { best = e; v = L[q + 2]; } }
      }
      if (best < R2 && v === 0) { d8[k * 4 + 1] = lim; n++; }
    }
  }
  if (n) S.tex.needsUpdate = true;
  return n;
}

// ---- curbs ------------------------------------------------------------------------------------------------------------
const CURB_CELL = 1e5; // one mesh: ~100k triangles cost less than the draw calls a finer split would add
// cross-section from the road outward: [offset m, height m]: gutter foot, face top (slight batter), back of the top, then
// a sloped back that runs into the sidewalk or tree lawn
const SEC = [[0.0, -0.04], [0.025, 0.145], [0.17, 0.15], [0.42, -0.03]];
const CURB_COL = [new THREE.Color('#b9b4ab'), new THREE.Color('#aaa59c')]; // granite downtown, concrete elsewhere
// a parking lot's raised curb (tools/town_parking.py `raised`: islands and lot edges against lawn), from the lot's edge
// outward: a 15 cm square concrete curb, then the soil banked up behind it
const SEC_LOT = [[0.0, -0.04], [0.012, 0.15], [0.15, 0.15], [0.34, -0.03]];

// one curb run r ([[x, z], ...]) swept along the section sec ([offset, height]), out = the unit side the section runs
// to at each point ([ox, oz]); pushes flat-shaded quads into o {P, N, C}. Returns the triangle count.
function sweep(o, r, outs, sec, c, heightAt) {
  const ring = r.map((q, i) => {
    const g = heightAt(q[0], q[1]), [ox, oz] = outs[i], l = Math.hypot(ox, oz) || 1; // (offsets may be mitred; normals unit)
    return sec.map(([d, y]) => [q[0] + ox * d, g + y, q[1] + oz * d, ox / l, oz / l]);
  });
  let tris = 0;
  for (let i = 0; i + 1 < ring.length; i++) for (let s = 0; s < sec.length - 1; s++) {
    const A0 = ring[i][s], A1 = ring[i][s + 1], B0 = ring[i + 1][s], B1 = ring[i + 1][s + 1];
    // flat normal of this facet: across the section (outward, up), lifted
    const dd = sec[s + 1][0] - sec[s][0], dy = sec[s + 1][1] - sec[s][1], L = Math.hypot(dd, dy) || 1;
    const nh = -dy / L, nv = dd / L; // perpendicular in the (outward, up) plane
    const nx3 = A0[3] * nh, nz3 = A0[4] * nh;
    // wind the quad so its front faces along the facet normal (the material culls back faces)
    const ux = B0[0] - A0[0], uy = B0[1] - A0[1], uz = B0[2] - A0[2], wx = B1[0] - A0[0], wy = B1[1] - A0[1], wz = B1[2] - A0[2];
    const cx3 = uy * wz - uz * wy, cy3 = uz * wx - ux * wz, cz3 = ux * wy - uy * wx;
    const order = cx3 * nx3 + cy3 * nv + cz3 * nz3 >= 0 ? [A0, B0, B1, A0, B1, A1] : [A0, B1, B0, A0, A1, B1];
    for (const q of order) { o.P.push(q[0], q[1], q[2]); o.N.push(q[3] * nh, nv, q[4] * nh); o.C.push(c.r, c.g, c.b); }
    tris += 2;
  }
  return tris;
}

// surface: the field to trace (default: the page's surface()); rect [x0, z0, x1, z1]: trace only the marching-squares
// cells whose middle lies inside it (a streamed tile owns its rect; its field runs on past it into the neighbours).
export const buildCurbs = opts => drain(buildCurbsSteps(opts));
// lots: raised lot curbs, flat polylines [x, z, x, z, ...] with the lot (paving) on their left (x east, z south: left
// of a -> b is (-dz, dx)); closed rings repeat their first point. Swept with SEC_LOT into the same meshes.
export function* buildCurbsSteps({ heightAt, material, ramp = () => false, surface: S = SURFACE, rect = null, lots = null }) {
  if (!S) return { group: new THREE.Group(), stats: {} };
  const { road, cls, nx, nz, x0, z0, RES } = S;
  let ci0 = 0, ci1 = nx - 1, cj0 = 0, cj1 = nz - 1; // cell (i, j) spans texel centres i..i+1, middle at x0 + (i + 1) * RES
  if (rect) {
    ci0 = Math.max(0, Math.ceil((rect[0] - x0) / RES - 1)); ci1 = Math.min(nx - 1, Math.ceil((rect[2] - x0) / RES - 1));
    cj0 = Math.max(0, Math.ceil((rect[1] - z0) / RES - 1)); cj1 = Math.min(nz - 1, Math.ceil((rect[3] - z0) / RES - 1));
  }
  const v = (i, j) => road[j * nx + i];
  const P = new Map(), adj = new Map();
  const cxp = i => x0 + (i + 0.5) * RES, czp = j => z0 + (j + 0.5) * RES;
  const edgePt = (key, i, j, h) => {
    if (!P.has(key)) {
      const a = v(i, j), b = h ? v(i + 1, j) : v(i, j + 1), t = Math.max(0, Math.min(1, a / (a - b || 1e-6)));
      P.set(key, h ? [cxp(i) + t * RES, czp(j)] : [cxp(i), czp(j) + t * RES]);
    }
    return key;
  };
  const seg = (a, b) => { (adj.get(a) ?? adj.set(a, []).get(a)).push(b); (adj.get(b) ?? adj.set(b, []).get(b)).push(a); };
  for (let j = cj0; j < cj1; j++) for (let i = ci0; i < ci1; i++) {
    if (i === ci0 && (j & 63) === 0) yield;
    const k = j * nx + i, a = road[k], b = road[k + 1], d = road[k + nx + 1], e = road[k + nx];
    const code = (a < 0) | (b < 0) << 1 | (d < 0) << 2 | (e < 0) << 3;
    if (code === 0 || code === 15) continue;
    if (!cls[k] && !cls[k + 1] && !cls[k + nx] && !cls[k + nx + 1]) continue; // no curbed road here
    const top = () => edgePt(2 * k, i, j, true), bot = () => edgePt(2 * (k + nx), i, j + 1, true);
    const lef = () => edgePt(2 * k + 1, i, j, false), rig = () => edgePt(2 * (k + 1) + 1, i + 1, j, false);
    const mid = (a + b + d + e) / 4 < 0;
    switch (code) {
      case 1: case 14: seg(lef(), top()); break;
      case 2: case 13: seg(top(), rig()); break;
      case 3: case 12: seg(lef(), rig()); break;
      case 4: case 11: seg(rig(), bot()); break;
      case 6: case 9: seg(top(), bot()); break;
      case 7: case 8: seg(lef(), bot()); break;
      case 5: if (mid) { seg(top(), rig()); seg(bot(), lef()); } else { seg(lef(), top()); seg(rig(), bot()); } break;
      case 10: if (mid) { seg(lef(), top()); seg(rig(), bot()); } else { seg(top(), rig()); seg(bot(), lef()); } break;
    }
  }
  const seen = new Set(), loops = [];
  const walk = s => {
    const out = [s]; seen.add(s); let prev = -1, cur = s;
    for (;;) { const n = (adj.get(cur) ?? []).find(q => q !== prev && !seen.has(q)); if (n === undefined) break; out.push(n); seen.add(n); prev = cur; cur = n; }
    if (out.length > 2 && (adj.get(cur) ?? []).includes(s)) out.push(s);
    return out;
  };
  for (const [k, n] of adj) if (n.length === 1 && !seen.has(k)) loops.push(walk(k));
  for (const k of adj.keys()) if (!seen.has(k)) loops.push(walk(k));

  const simplify = (p, tol) => { // Douglas-Peucker
    if (p.length < 3) return p;
    const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
    const st = [[0, p.length - 1]];
    while (st.length) {
      const [a, b] = st.pop(), [ax, az] = p[a], dx = p[b][0] - ax, dz = p[b][1] - az, L = Math.hypot(dx, dz) || 1e-9;
      let m = -1, md = tol;
      for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - ax) * dz - (p[i][1] - az) * dx) / L; if (d > md) { md = d; m = i; } }
      if (m > 0) { keep[m] = 1; st.push([a, m], [m, b]); }
    }
    return p.filter((_, i) => keep[i]);
  };
  const resample = (p, step) => {
    const o = [p[0]];
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], [bx, bz] = p[i], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / step);
      for (let k = 1; k <= n; k++) o.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]);
    }
    return o;
  };
  const curbedAt = (x, z) => { // the nearest road (sampled just inside the carriageway) is a curbed one
    const i = Math.floor((x - x0) / RES), j = Math.floor((z - z0) / RES);
    let c = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = (j + b) * nx + i + a; if (k >= 0 && k < cls.length) c = Math.max(c, cls[k]); }
    return c;
  };
  yield;
  const cells = new Map(); let tris = 0, nl = 0;
  const out = (x, z) => { const k = `${Math.floor(x / CURB_CELL + 0.5)},${Math.floor(z / CURB_CELL + 0.5)}`; if (!cells.has(k)) cells.set(k, { P: [], N: [], C: [] }); return cells.get(k); };
  for (const lp of loops) {
    if ((++nl & 63) === 0) yield;
    const p = lp.map(k => P.get(k)); if (p.length < 3) continue;
    // runs of curbed boundary, broken at crosswalk ramps
    const runs = []; let run = [];
    for (const q of p) {
      const c = curbedAt(q[0], q[1]);
      if (!c || ramp(q[0], q[1])) { if (run.length > 1) runs.push(run); run = []; } else run.push(q);
    }
    if (run.length > 1) runs.push(run);
    for (const r0 of runs) {
      let r = simplify(r0, 0.04); if (r.length < 2) continue;
      r = resample(r, 5);
      const c = curbedAt(r[0][0], r[0][1]) >= 2 ? CURB_COL[0] : CURB_COL[1];
      const outs = r.map((q, i) => {
        const a = r[Math.max(0, i - 1)], b = r[Math.min(r.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
        let ox = dz / l, oz = -dx / l;
        if (S.roadSd(q[0] + ox * 0.4, q[1] + oz * 0.4) < S.roadSd(q[0] - ox * 0.4, q[1] - oz * 0.4)) { ox = -ox; oz = -oz; } // outward: away from the road
        return [ox, oz];
      });
      tris += sweep(out(r[0][0], r[0][1]), r, outs, SEC, c, heightAt);
    }
  }
  // raised lot curbs: outward = right of travel; corners mitred (offset / cos of the half angle, at most 2x) so a small
  // island's curb keeps its width round the corner. Points every 2.5 m at most, to follow the ground.
  for (const f of lots || []) {
    if ((++nl & 63) === 0) yield;
    let p = []; for (let i = 0; i + 1 < f.length; i += 2) p.push([f[i], f[i + 1]]);
    if (p.length < 2) continue;
    const closed = p.length > 3 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 0.01;
    p = resample(p, 2.5);
    const n = p.length, outs = p.map((q, i) => {
      const prev = i > 0 ? p[i - 1] : closed ? p[n - 2] : null, next = i < n - 1 ? p[i + 1] : closed ? p[1] : null;
      const seg = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; }; // right of a -> b
      const r0 = prev ? seg(prev, q) : seg(q, next), r1 = next ? seg(q, next) : r0;
      let ox = r0[0] + r1[0], oz = r0[1] + r1[1]; const l = Math.hypot(ox, oz);
      if (l < 1e-3) return r1;
      ox /= l; oz /= l;
      const k = Math.min(2, 1 / Math.max(0.5, ox * r1[0] + oz * r1[1]));
      return [ox * k, oz * k];
    });
    tris += sweep(out(p[0][0], p[0][1]), p, outs, SEC_LOT, CURB_COL[1], heightAt);
  }
  const group = new THREE.Group(); group.name = 'curbs';
  for (const c of cells.values()) {
    // keep the winding seen from outside consistent for single-sided culling: material is double-sided safe either way
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(c.P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(c.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c.C, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material); m.matrixAutoUpdate = false; m.userData.curb = true;
    group.add(m);
  }
  return { group, stats: { curbMeshes: group.children.length, curbTriangles: tris } };
}

// ---- markings ---------------------------------------------------------------------------------------------------------
export const PAINT = { white: 0, yellow: 1, curb: 2, stall: 3 };
export class Markings {
  // clip [x0, z0, x1, z1]: line() keeps only the parts of a polyline inside it (a streamed tile's own rect, so a line
  // that runs on into the neighbour tile is drawn once, ending exactly on the seam)
  constructor(heightAt, cell = 1e5, clip = null) { this.h = heightAt; this.CELL = cell; this.cells = new Map(); this.count = 0; this.clip = clip; }
  cell(x, z) {
    const k = `${Math.floor(x / this.CELL + 0.5)},${Math.floor(z / this.CELL + 0.5)}`;
    let c = this.cells.get(k); if (!c) this.cells.set(k, c = { P: [], N: [], K: [], I: [] });
    return c;
  }
  // one straight strip from a to b, hw half wide, draped every `step` m
  strip(ax, az, bx, bz, hw, kind, step = 3) {
    const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 1e-3) return;
    const n = Math.max(1, Math.ceil(L / step)), nxv = -dz / L, nzv = dx / L;
    const c = this.cell((ax + bx) / 2, (az + bz) / 2), i0 = c.P.length / 3;
    for (let k = 0; k <= n; k++) {
      const x = ax + dx * k / n, z = az + dz * k / n, y = this.h(x, z) + 0.025;
      for (const sg of [-1, 1]) { c.P.push(x, y, z); c.N.push(nxv, nzv, hw, sg); c.K.push(kind); }
    }
    for (let k = 0; k < n; k++) { const a = i0 + k * 2; c.I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    this.count++;
  }
  // a polyline; dash = [on, off] m; keep(x, z) = false drops that piece (junctions)
  // With a clip (a streamed tile) the dash pattern is anchored to the world, not to wherever this tile's chain happens to
  // start: phase 0 sits on every point where the line crosses a tile seam (the grid of the clip's size), and between
  // two crossings the period is stretched a hair so a whole number of dashes fits. Both tiles see the same crossings,
  // so a dash runs on across a seam with no jump.
  line(p, hw, kind, dash = null, keep = null, piece = 3) {
    const phase = dash && this.clip ? this.dashPhase(p, dash) : null;
    let s = 0;
    for (let k = 0; k + 1 < p.length; k++) {
      const [ax, az] = p[k], [bx, bz] = p[k + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1e-3) continue;
      let t0 = 0, t1 = L;
      if (this.clip) { // Liang-Barsky, in metres along the segment
        const [cx0, cz0, cx1, cz1] = this.clip, dx = (bx - ax) / L, dz = (bz - az) / L;
        for (const [pp, q] of [[-dx, ax - cx0], [dx, cx1 - ax], [-dz, az - cz0], [dz, cz1 - az]]) {
          if (Math.abs(pp) < 1e-12) { if (q < 0) t1 = -1; continue; }
          const r = q / pp; if (pp < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
        }
        if (t1 <= t0) { s += L; continue; }
      }
      for (let t = t0; t < t1;) {
        let e = Math.min(t1, t + piece), on = true;
        if (phase) { const [o, next] = phase(s + t); on = o; e = Math.min(e, t + next + 1e-4); }
        else if (dash) { const ph = (s + t) % (dash[0] + dash[1]); on = ph < dash[0]; e = Math.min(e, t + (on ? dash[0] - ph : dash[0] + dash[1] - ph) + 1e-4); }
        const x = ax + (bx - ax) * (t + e) / 2 / L, z = az + (bz - az) * (t + e) / 2 / L;
        if (on && (!keep || keep(x, z))) this.strip(ax + (bx - ax) * t / L, az + (bz - az) * t / L, ax + (bx - ax) * e / L, az + (bz - az) * e / L, hw, kind, piece);
        t = e;
      }
      s += L;
    }
  }
  // u (m along p) -> [dash on?, m to the next change]: see line()
  dashPhase(p, dash) {
    const P = dash[0] + dash[1], [cx0, cz0, cx1, cz1] = this.clip, TX = cx1 - cx0, TZ = cz1 - cz0, cross = [];
    let s = 0;
    for (let k = 0; k + 1 < p.length; k++) {
      const [ax, az] = p[k], [bx, bz] = p[k + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1e-3) continue;
      for (const [a, b, g0, G] of [[ax, bx, cx0, TX], [az, bz, cz0, TZ]]) {
        for (let m = Math.ceil((Math.min(a, b) - g0) / G); g0 + m * G <= Math.max(a, b); m++) {
          const g = g0 + m * G; if (a === b) continue;
          cross.push(s + (g - a) / (b - a) * L);
        }
      }
      s += L;
    }
    cross.sort((a, b) => a - b);
    const c = cross.filter((v, i) => i === 0 || v - cross[i - 1] > 1e-3);
    if (!c.length) return u => { const ph = u % P; return ph < dash[0] ? [true, dash[0] - ph] : [false, P - ph]; };
    return u => {
      let i = 0; while (i < c.length && c[i] <= u) i++; // c[i - 1] <= u < c[i]
      const a = i ? c[i - 1] : c[0], b = i < c.length ? c[i] : Infinity;
      const k = i && i < c.length ? (b - a) / Math.max(1, Math.round((b - a) / P)) / P : 1; // stretch between two crossings
      let ph = ((u - a) / k) % P; if (ph < 0) ph += P;
      const next = (ph < dash[0] ? dash[0] - ph : P - ph) * k;
      return [ph < dash[0], Math.min(next, (i < c.length ? b : Infinity) - u)];
    };
  }
  build(fadeFar = 520) {
    const group = new THREE.Group(); group.name = 'markings';
    const mat = markingMaterial(fadeFar);
    let tris = 0;
    for (const c of this.cells.values()) {
      if (!c.I.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(c.P, 3));
      g.setAttribute('aAcross', new THREE.Float32BufferAttribute(c.N, 4));
      g.setAttribute('aKind', new THREE.Float32BufferAttribute(c.K, 1));
      g.setIndex(c.I); g.computeBoundingSphere(); g.boundingSphere.radius += 2;
      const m = new THREE.Mesh(g, mat); m.renderOrder = 1; m.matrixAutoUpdate = false;
      tris += c.I.length / 3;
      group.add(m);
    }
    const update = pos => { for (const m of group.children) { const b = m.geometry.boundingSphere; m.visible = Math.hypot(b.center.x - pos.x, b.center.z - pos.z) < b.radius + fadeFar + 20; } };
    return { group, update, stats: { markingMeshes: group.children.length, markingTriangles: tris } };
  }
}

let MARK_MAT = null;
export function markingMaterial(fadeFar = 520) {
  if (MARK_MAT) return MARK_MAT;
  MARK_MAT = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    uniforms: { ...U, uFar: { value: fadeFar } },
    vertexShader: /* glsl */`
      attribute vec4 aAcross; attribute float aKind;
      uniform float uFar;
      varying vec3 vWorld; varying float vSide, vAlpha, vKind;
      void main() {
        vec3 wp = position; float d = distance(wp, cameraPosition), hw = max(aAcross.z, d * 0.0008); // never under ~a pixel
        wp.xz += aAcross.xy * aAcross.w * hw; wp.y += d * 0.0003;
        vWorld = wp; vSide = aAcross.w; vKind = aKind;
        vAlpha = aAcross.z / hw * (1.0 - smoothstep(uFar * 0.72, uFar, d));
        gl_Position = projectionMatrix * (viewMatrix * vec4(wp, 1.0));
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      varying vec3 vWorld; varying float vSide, vAlpha, vKind;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + 1.0), f.x), f.y); }
      void main() {
        float a = vAlpha * (1.0 - smoothstep(1.0 - 1.5 * fwidth(vSide), 1.0, abs(vSide)));
        float wear = vn(vWorld.xz * 0.9) * 0.6 + vn(vWorld.xz * 3.7 + 4.0) * 0.4; // paint scuffed thin in soft patches
        a *= mix(0.62, 0.95, smoothstep(0.3, 0.62, wear));
        vec3 col = vKind > 2.5 ? vec3(0.88, 0.88, 0.84) : vKind > 1.5 ? vec3(0.66, 0.64, 0.60) : vKind > 0.5 ? vec3(0.80, 0.52, 0.07) : vec3(0.80, 0.79, 0.74);
        if (vKind > 1.5) a = vAlpha * (1.0 - smoothstep(1.0 - 1.5 * fwidth(vSide), 1.0, abs(vSide))) * (vKind > 2.5 ? mix(0.8, 1.0, wear) : 1.0); // (lot stalls: repainted often, barely scuffed; a curb is not paint)
        gl_FragColor = vec4(fog(twoTone(col, vec3(0.0, 1.0, 0.0), sunShadow(vWorld, vec3(0.0, 1.0, 0.0))), vWorld), a);
        #include <colorspace_fragment>
      }`,
  });
  return MARK_MAT;
}

// offset a polyline sideways (+ = right of travel when +z is south: (-dz, dx))
export const offsetLine = (p, d) => p.map((q, i) => {
  const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return [q[0] - dz / l * d, q[1] + dx / l * d];
});

// Lane lines from the chains: double yellow centre lines on two-way streets 8 m and wider, white parking lines downtown
// (2.2 m in from each curb) and white edge lines on the wider roads elsewhere. oneway(chain) says if a chain is one-way
// (a chain's own o flag, from tools/town_roads.py, says so too). One-way roads with l >= 2 lanes get dashed lines between
// the lanes; limited-access ones (m: motorway, ramp) a yellow left edge and a white right edge round 3.65 m lanes, the
// shoulders left over.
export const LANE_W = 3.65;
export function laneMarkings(mk, chains, oneway = () => false, clear = () => false) {
  const idx = chainIndex(chains);
  for (const c of chains) {
    if ((c.w < 8 && !(c.m && c.o)) || c.len < 12) continue;
    const ow = c.o || oneway(c);
    const keepC = (x, z) => !clear(x, z) && !idx.nearOther(x, z, c, 6.5, 2.5);
    const keepE = (x, z) => !clear(x, z) && !idx.nearOther(x, z, c, 0, 1.2);
    if (c.m && ow) { // lanes block across the carriageway: shoulders 3 : 1.25 right : left (ramps keep the same ratio)
      const n = c.l || Math.max(1, Math.round((c.w - 4.25) / LANE_W)), span = Math.min(c.w - 1, n * LANE_W), left = -c.hw + (c.w - span) * 0.3;
      mk.line(offsetLine(c.pts, left), 0.07, PAINT.yellow, null, keepE);
      mk.line(offsetLine(c.pts, left + span), 0.07, PAINT.white, null, keepE);
      for (let k = 1; k < n; k++) mk.line(offsetLine(c.pts, left + k * span / n), 0.07, PAINT.white, [3, 9], keepC);
      continue;
    }
    const e = c.cls >= 2 ? c.hw - 2.3 : c.hw - 0.45;
    if (!ow) { mk.line(offsetLine(c.pts, -0.11), 0.055, PAINT.yellow, null, keepC); mk.line(offsetLine(c.pts, 0.11), 0.055, PAINT.yellow, null, keepC); }
    else if (c.l >= 2) for (let k = 1; k < c.l; k++) mk.line(offsetLine(c.pts, -e + 2 * e * k / c.l), 0.06, PAINT.white, [3, 9], keepC);
    else if (c.w >= 10) mk.line(c.pts, 0.06, PAINT.white, [3, 9], keepC);
    for (const s of [-1, 1]) mk.line(offsetLine(c.pts, s * e), 0.06, PAINT.white, null, keepE);
  }
}
