// rocket.js: a rocket launcher that really blows the world apart. A local test toy, gated exactly like fly mode
// (player.js FLY_OK): it exists on localhost, or with ?boom in the URL; anywhere else nothing here is created and the
// game is unchanged. Per session only: a reload restores every building.
//
// Controls: G equips / holsters (on foot or flying; hidden on the bike). Equipped: the camera moves over the right
// shoulder, a crosshair appears, the figure faces where you aim; click (with the pointer locked) or Enter fires.
// Phones: a launcher button above Bike equips, then a Fire button left of Jump fires.
//
// How the destruction works:
//   targets   every visible, non-instanced mesh that casts a sun shadow (generic building chunks, merged landmark
//             batches, landmarks that kept their own mesh) plus our own patches. Each gets a Carvable: a 2D grid
//             (local x/z, ~2.5 m cells) of its triangles by bounding box, built in slices of a few ms a frame while
//             the launcher is out (finished on the spot if a shot needs it sooner).
//   aim       the camera's centre ray finds the target point (grid DDA + ray/triangle tests per mesh, the terrain by
//             marching heightAt); the rocket flies from the muzzle to it in a straight line, re-casting if something
//             else blew up meanwhile, and goes off at the first triangle (or ground) it meets.
//   carve     every triangle within the blast radius (~8.5 m, ragged by a 3D noise) goes: in the source mesh it is
//             collapsed to a point (the position, or the index for indexed meshes; only the touched ranges are
//             re-uploaded). Large triangles that cross the rim are split (longest-edge bisection, finer near the rim)
//             first; the pieces outside the blast live on in a per-mesh patch (a child mesh, same material), which is
//             itself carvable. Landmark materials are front-sided, so a hit mesh switches to a double-sided copy
//             (shared uniforms; compiled when the launcher comes out) and holes show the walls' inside.
//   chunks    the removed triangles become chunky pieces (boxes and irregular lumps, their colours and places), thrown
//             out and up, spinning, bouncing on heightAt, settling as rubble.
//   collapse  each footprint record near a blast (buildings.grid: generic houses and landmarks alike) has its standing
//             area measured (triangles on the footprint, 1 m above the base) before the first hit, while the launcher
//             is out. The building the blast lands on (footprint + 4 m for porches) counts a direct hit. Once it has
//             lost ~40% of that area, or taken a second direct hit, it comes down ~0.45 s later: every triangle left on
//             the footprint (+2.5 m: eaves, porches, chimneys) is cut to <= ~2 m pieces that drop, tumble, drift and
//             shrink into the pile over ~1 s; the pile (15-25% of the height, higher in the middle, boxes and lumps
//             in the building's own colours, a few charred beams) settles in, and a dust cloud rolls outward.
//   rubble    two InstancedMeshes (box, lump) on the world's two-tone material with per-instance colour, ring buffers
//             (3500 / 1400 on phones); sleeping pieces cost nothing per frame.
//   collision the player collides with footprints (player.js): a collapsed footprint's top drops below its base, so you
//             (and the camera) can walk into the rubble.
//   timing    the carve, chunks and collapse are generator jobs run ~3 ms a frame (the fireball hides the first frames).
//   shadows   casters draw the same meshes, so holes cast holes; after each job the sun map is redrawn and new
//             meshes picked up (toolkit.shadows rescan / force).
// Effects (fireball, smoke, sparks, scorch, flash, boom, shake, the rocket's trail) come from rocket-fx.js
// (createRocketFX); until it has loaded, a stand-in with the same API draws them (createLocalFX below). Its flash
// brightens the shared sun / shade / bounce uniforms, as the world's shaders ignore three.js lights.
//
// Debug: toolkit.rocket = { equip(on), fire(), aim(x, y, z), stats, cfg }.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { solidMaterial, U } from './look.js';
import { inside, closest, area } from './geom.js';
import { isMobile } from './touch.js';

export const ROCKET_OK = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || new URLSearchParams(location.search).has('boom');

const MOBILE = isMobile();
const CFG = {
  speed: 85, range: 600, radius: 8.5, cooldown: 0.35, gravity: 13, split: 1.6,
  rubbleCap: MOBILE ? 1400 : 3500, chunksPer: MOBILE ? 30 : 60, pilePer: MOBILE ? 220 : 520, collapseTris: MOBILE ? 1500 : 4000,
  particles: MOBILE ? 900 : 2400, decals: 24, prewarm: 150, buildMs: MOBILE ? 1.5 : 2.5, sliceMs: 3,
};
const hyp = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c); // (Math.hypot is slow in the hot loops)
const rnd = (a, b) => a + Math.random() * (b - a);
// a smooth 3D value in [0.78, 1.12]: the blast's ragged rim (the same everywhere for neighbouring triangles)
const jit = (x, y, z) => 0.95 + 0.11 * Math.sin(x * 0.9 + 1.7 * Math.sin(z * 0.7)) * Math.sin(y * 1.3 + z * 0.4) + 0.06 * Math.sin(x * 2.3 - y * 1.9 + z * 2.7);

// ---------------------------------------------------------------------------------------------------------------
// Carvable: a mesh's triangles, indexed on a local x/z grid, that can be ray-tested, carved, and counted.
let stampSeq = 1, carvSeq = 1;
const layoutOf = g => {
  const out = []; let off = 0;
  for (const [name, a] of Object.entries(g.attributes)) {
    if (a.isInterleavedBufferAttribute || !(a.array instanceof Float32Array)) return null;
    out.push([name, a.itemSize, off]); off += a.itemSize;
  }
  return out.length && out[0] && g.attributes.position ? { list: out, stride: off, pos: out.find(l => l[0] === 'position')[2], nrm: out.find(l => l[0] === 'normal')?.[2] ?? -1 } : null;
};

// a mesh with far levels (lod.js) keeps its full geometry in userData.lodFull: carve that one, and once carved it stays
// on the full geometry (lodLock), so the hole is drawn at every distance
const fullGeo = mesh => mesh.userData.lodFull || mesh.geometry;
class Carvable {
  constructor(mesh, layout, owner = null) {
    const g = fullGeo(mesh);
    this.id = carvSeq++; this.mesh = mesh; this.owner = owner; this.layout = layout;
    this.attrs = Object.fromEntries(layout.list.map(([n]) => [n, g.attributes[n].array]));
    this.P = g.attributes.position.array; this.I = g.index ? g.index.array : null;
    this.n = ((g.index ? g.index.count : g.attributes.position.count) / 3) | 0;
    this.dead = new Uint8Array(this.n); this.stamp = new Uint32Array(this.n);
    this.ready = false; this.job = this.build(); this.dirty = [];
    this.patch = null; this.pending = []; // (sources) the patch Carvable, pieces waiting to go into it
  }
  v(t, k) { return this.I ? this.I[3 * t + k] : 3 * t + k; }
  readTri(t) {
    const { list, stride } = this.layout, out = new Float32Array(3 * stride);
    for (let k = 0; k < 3; k++) {
      const v = this.v(t, k);
      for (const [n, s, o] of list) { const a = this.attrs[n]; for (let c = 0; c < s; c++) out[k * stride + o + c] = a[v * s + c]; }
    }
    return out;
  }
  *build() {
    const g = fullGeo(this.mesh); if (!g.boundingBox) g.computeBoundingBox();
    const bb = g.boundingBox, w = Math.max(1e-3, bb.max.x - bb.min.x), d = Math.max(1e-3, bb.max.z - bb.min.z);
    const cs = Math.max(2.5, Math.sqrt(w * d / 40000)), nx = Math.ceil(w / cs) + 1, nz = Math.ceil(d / cs) + 1;
    Object.assign(this, { cs, x0: bb.min.x, z0: bb.min.z, nx, nz });
    const P = this.P, n = this.n, R = new Int32Array(n * 4), cnt = new Uint32Array(nx * nz + 1);
    for (let t = 0; t < n; t++) {
      if ((t & 2047) === 2047) yield;
      let a = Infinity, b = -Infinity, c = Infinity, e = -Infinity;
      for (let k = 0; k < 3; k++) { const v = this.v(t, k), x = P[3 * v], z = P[3 * v + 2]; if (x < a) a = x; if (x > b) b = x; if (z < c) c = z; if (z > e) e = z; }
      const i0 = Math.max(0, Math.floor((a - this.x0) / cs)), i1 = Math.min(nx - 1, Math.floor((b - this.x0) / cs));
      const j0 = Math.max(0, Math.floor((c - this.z0) / cs)), j1 = Math.min(nz - 1, Math.floor((e - this.z0) / cs));
      R[4 * t] = i0; R[4 * t + 1] = i1; R[4 * t + 2] = j0; R[4 * t + 3] = j1;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cnt[j * nx + i + 1]++;
    }
    for (let i = 1; i < cnt.length; i++) cnt[i] += cnt[i - 1];
    const items = new Uint32Array(cnt[cnt.length - 1]), cur = cnt.slice(0, nx * nz);
    yield;
    for (let t = 0; t < n; t++) {
      if ((t & 4095) === 4095) yield;
      for (let j = R[4 * t + 2]; j <= R[4 * t + 3]; j++) for (let i = R[4 * t]; i <= R[4 * t + 1]; i++) items[cur[j * nx + i]++] = t;
    }
    this.start = cnt; this.items = items; this.ready = true;
  }
  finish() { if (!this.ready) for (const _ of this.job); return this; } // eslint-disable-line no-unused-vars
  step(ms) { const t0 = performance.now(); while (!this.ready && performance.now() - t0 < ms) this.job.next(); }

  // nearest hit of the local ray o + d t (t in world units: d is the world direction through the inverse matrix)
  ray(ox, oy, oz, dx, dy, dz, tMax) {
    this.finish();
    const { cs, nx, nz, x0, z0 } = this, x1 = x0 + nx * cs, z1 = z0 + nz * cs, P = this.P, st = stampSeq++;
    let tn = 0, tf = tMax;
    if (Math.abs(dx) < 1e-12) { if (ox < x0 || ox > x1) return null; } else { let a = (x0 - ox) / dx, b = (x1 - ox) / dx; if (a > b) [a, b] = [b, a]; tn = Math.max(tn, a); tf = Math.min(tf, b); }
    if (Math.abs(dz) < 1e-12) { if (oz < z0 || oz > z1) return null; } else { let a = (z0 - oz) / dz, b = (z1 - oz) / dz; if (a > b) [a, b] = [b, a]; tn = Math.max(tn, a); tf = Math.min(tf, b); }
    if (tn > tf) return null;
    let i = Math.min(nx - 1, Math.max(0, Math.floor((ox + dx * tn - x0) / cs))), j = Math.min(nz - 1, Math.max(0, Math.floor((oz + dz * tn - z0) / cs)));
    const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1;
    const tdx = Math.abs(dx) > 1e-12 ? cs / Math.abs(dx) : Infinity, tdz = Math.abs(dz) > 1e-12 ? cs / Math.abs(dz) : Infinity;
    let tnx = Math.abs(dx) > 1e-12 ? (x0 + (i + (dx > 0 ? 1 : 0)) * cs - ox) / dx : Infinity;
    let tnz = Math.abs(dz) > 1e-12 ? (z0 + (j + (dz > 0 ? 1 : 0)) * cs - oz) / dz : Infinity;
    let best = tf, bt = -1;
    for (let guard = 0; guard < 100000; guard++) {
      const c = j * nx + i;
      for (let k = this.start[c], e = this.start[c + 1]; k < e; k++) {
        const t = this.items[k];
        if (this.dead[t] || this.stamp[t] === st) continue;
        this.stamp[t] = st;
        const a = 3 * this.v(t, 0), b = 3 * this.v(t, 1), q = 3 * this.v(t, 2);
        // Moller-Trumbore, both sides
        const e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2];
        const e2x = P[q] - P[a], e2y = P[q + 1] - P[a + 1], e2z = P[q + 2] - P[a + 2];
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
        const det = e1x * px + e1y * py + e1z * pz;
        if (Math.abs(det) < 1e-14) continue;
        const inv = 1 / det, sx = ox - P[a], sy = oy - P[a + 1], sz = oz - P[a + 2];
        const u = (sx * px + sy * py + sz * pz) * inv; if (u < 0 || u > 1) continue;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const w = (dx * qx + dy * qy + dz * qz) * inv; if (w < 0 || u + w > 1) continue;
        const tt = (e2x * qx + e2y * qy + e2z * qz) * inv;
        if (tt > 1e-4 && tt < best) { best = tt; bt = t; }
      }
      const exit = Math.min(tnx, tnz);
      if (bt >= 0 && best <= exit) break;
      if (exit > tf) break;
      if (tnx < tnz) { i += si; tnx += tdx; } else { j += sj; tnz += tdz; }
      if (i < 0 || i >= nx || j < 0 || j >= nz) break;
    }
    return bt >= 0 ? { t: best, tri: bt } : null;
  }
  // visit every live triangle whose x/z box meets the local box (each once)
  each(ax, az, bx, bz, fn) {
    this.finish();
    const st = stampSeq++, { cs, nx, nz, x0, z0 } = this;
    const i0 = Math.max(0, Math.floor((ax - x0) / cs)), i1 = Math.min(nx - 1, Math.floor((bx - x0) / cs));
    const j0 = Math.max(0, Math.floor((az - z0) / cs)), j1 = Math.min(nz - 1, Math.floor((bz - z0) / cs));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const c = j * nx + i;
      for (let k = this.start[c], e = this.start[c + 1]; k < e; k++) {
        const t = this.items[k];
        if (this.dead[t] || this.stamp[t] === st) continue;
        this.stamp[t] = st; fn(t);
      }
    }
  }
  kill(t) {
    this.dead[t] = 1;
    if (this.owner) return; // a patch: rebuilt without its dead triangles
    if (this.I) { this.I[3 * t + 1] = this.I[3 * t + 2] = this.I[3 * t]; }
    else { const P = this.P, a = 9 * t; P[a + 3] = P[a + 6] = P[a]; P[a + 4] = P[a + 7] = P[a + 1]; P[a + 5] = P[a + 8] = P[a + 2]; }
    this.dirty.push(t);
  }
  flush() { // upload only the touched ranges
    if (!this.dirty.length) return;
    const ids = this.dirty.sort((a, b) => a - b), g = fullGeo(this.mesh);
    this.mesh.userData.lodLock = true; if (this.mesh.geometry !== g) this.mesh.geometry = g;
    const attr = this.I ? g.index : g.attributes.position, per = this.I ? 3 : 9;
    let s = ids[0], e = ids[0];
    const push = () => attr.addUpdateRange(s * per, (e - s + 1) * per);
    for (let k = 1; k < ids.length; k++) { if (ids[k] - e > 64) { push(); s = ids[k]; } e = ids[k]; }
    push(); attr.needsUpdate = true; this.dirty = [];
  }
}

// ---------------------------------------------------------------------------------------------------------------
// particles: one additive pool (fire, sparks, glow) and one alpha pool (smoke, dust), each one THREE.Points
const PVERT = /* glsl */`
attribute vec4 aCol; attribute float aSize; uniform float uScale; varying vec4 vCol; varying float vSeed;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(aSize * uScale / max(0.2, -mv.z), 1.0, 380.0);
  vCol = aCol; vSeed = fract(position.x * 0.37 + position.z * 0.113 + position.y * 0.71);
}`;
const PFRAG = /* glsl */`
uniform float uSmoke; varying vec4 vCol; varying float vSeed;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; float r = dot(c, c); if (r > 1.0) discard;
  float a = 1.0 - r; a *= a;
  if (uSmoke > 0.5) a = smoothstep(1.0, 0.15, r) * (0.72 + 0.28 * sin(c.x * 5.0 + vSeed * 40.0) * sin(c.y * 4.3 + vSeed * 23.0));
  gl_FragColor = vec4(vCol.rgb, vCol.a * a);
}`;
const FIRE = 0, SPARK = 1, GLOW = 2, SMOKE = 3, TRAIL = 4, DUST = 5, EXHAUST = 6;
class Pool {
  constructor(n, smoke) {
    Object.assign(this, { n, c: 0, P: new Float32Array(n * 3), C: new Float32Array(n * 4), S: new Float32Array(n), V: new Float32Array(n * 3),
      age: new Float32Array(n), life: new Float32Array(n), k: new Uint8Array(n), s0: new Float32Array(n), s1: new Float32Array(n),
      c0: new Float32Array(n * 4), drag: new Float32Array(n), buoy: new Float32Array(n) });
    const g = new THREE.BufferGeometry();
    for (const [name, arr, s] of [['position', this.P, 3], ['aCol', this.C, 4], ['aSize', this.S, 1]]) g.setAttribute(name, new THREE.BufferAttribute(arr, s).setUsage(THREE.DynamicDrawUsage));
    this.uniforms = { uScale: { value: 800 }, uSmoke: { value: smoke ? 1 : 0 } };
    const m = new THREE.ShaderMaterial({ vertexShader: PVERT, fragmentShader: PFRAG, uniforms: this.uniforms, transparent: true, depthWrite: false,
      blending: smoke ? THREE.NormalBlending : THREE.AdditiveBlending });
    this.points = new THREE.Points(g, m); this.points.frustumCulled = false; this.points.renderOrder = smoke ? 2 : 3;
    this.points.userData.boom = true; this.points.visible = false;
  }
  add(k, x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a, drag = 1, buoy = 0) {
    let i = this.c;
    if (i >= this.n) { i = (Math.random() * this.n) | 0; } else this.c++; // full: replace a random one
    this.P.set([x, y, z], 3 * i); this.V.set([vx, vy, vz], 3 * i); this.c0.set([r, g, b, a], 4 * i);
    this.age[i] = 0; this.life[i] = life; this.k[i] = k; this.s0[i] = s0; this.s1[i] = s1; this.drag[i] = drag; this.buoy[i] = buoy;
  }
  move(from, to) {
    this.P.copyWithin(3 * to, 3 * from, 3 * from + 3); this.V.copyWithin(3 * to, 3 * from, 3 * from + 3); this.c0.copyWithin(4 * to, 4 * from, 4 * from + 4);
    for (const a of [this.age, this.life, this.k, this.s0, this.s1, this.drag, this.buoy]) a[to] = a[from];
  }
  update(dt, scale) {
    const { P, V, C, S } = this;
    for (let i = 0; i < this.c; i++) {
      const age = (this.age[i] += dt), life = this.life[i];
      if (age >= life) { this.c--; if (i < this.c) this.move(this.c, i); i--; continue; }
      const f = Math.exp(-this.drag[i] * dt), k = age / life, kind = this.k[i];
      V[3 * i] *= f; V[3 * i + 1] = V[3 * i + 1] * f + this.buoy[i] * dt; V[3 * i + 2] *= f;
      P[3 * i] += V[3 * i] * dt; P[3 * i + 1] += V[3 * i + 1] * dt; P[3 * i + 2] += V[3 * i + 2] * dt;
      const e = 1 - (1 - k) * (1 - k); S[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * e;
      const r = this.c0[4 * i], g = this.c0[4 * i + 1], b = this.c0[4 * i + 2], a = this.c0[4 * i + 3];
      let cr = r, cg = g, cb = b, ca = a;
      if (kind === FIRE || kind === EXHAUST) { // white-hot -> orange -> dark red, fading
        const h = Math.max(0, 1 - k * 2.2);
        cr = r * (0.35 + 0.65 * h) + 0.9 * (1 - h); cg = g * h * h + 0.25 * (1 - h) * (1 - k); cb = b * h * h * h;
        ca = a * Math.pow(1 - k, 1.4);
      } else if (kind === SPARK) { ca = a * (1 - k); }
      else if (kind === GLOW) { ca = a * (1 - k) * (1 - k); }
      else { ca = a * Math.min(1, k * 8) * (1 - k) * (1 - k * 0.3); } // smoke / trail / dust: fade in fast, out slowly
      C[4 * i] = cr; C[4 * i + 1] = cg; C[4 * i + 2] = cb; C[4 * i + 3] = ca;
    }
    const g = this.points.geometry, n = this.c;
    this.points.visible = n > 0; this.uniforms.uScale.value = scale;
    if (n) {
      g.setDrawRange(0, n);
      for (const [name, s] of [['position', 3], ['aCol', 4], ['aSize', 1]]) { const a = g.attributes[name]; a.clearUpdateRanges(); a.addUpdateRange(0, n * s); a.needsUpdate = true; }
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// sound: synthesised with WebAudio (no assets). Distance sets volume and a speed-of-sound delay.
let AC = null, master = null, noiseBuf = null;
const audio = () => {
  if (AC) return AC;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createDynamicsCompressor(); master.threshold.value = -10; master.ratio.value = 6; master.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const d = noiseBuf.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = last * 0.6 + w * 0.4; d[i] = last * 1.6; } // a little brown
  } catch { AC = null; }
  return AC;
};
const noise = (t, dur) => { const s = AC.createBufferSource(); s.buffer = noiseBuf; s.start(t, Math.random(), dur); return s; };
function boomSound(dist) {
  if (!audio()) return; if (AC.state === 'suspended') AC.resume();
  const vol = 1 / (1 + dist / 35), t = AC.currentTime + Math.min(1.2, dist / 343);
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(5000 / (1 + dist / 80), t); lp.frequency.exponentialRampToValueAtTime(180, t + 1.4);
  const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1.0 * vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + 2.2);
  noise(t, 2.3).connect(lp).connect(g).connect(master);
  const o = AC.createOscillator(); o.frequency.setValueAtTime(85, t); o.frequency.exponentialRampToValueAtTime(28, t + 0.7);
  const og = AC.createGain(); og.gain.setValueAtTime(1.2 * vol, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
  o.connect(og).connect(master); o.start(t); o.stop(t + 1);
  const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800; // the crack, then debris rattle
  const cg = AC.createGain(); cg.gain.setValueAtTime(0.5 * vol / (1 + dist / 40), t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  noise(t, 0.3).connect(hp).connect(cg).connect(master);
  const rg = AC.createGain(); rg.gain.setValueAtTime(0.0001, t + 0.3); rg.gain.linearRampToValueAtTime(0.12 * vol, t + 0.5); rg.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
  const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8;
  noise(t + 0.3, 1.6).connect(bp).connect(rg).connect(master);
}
function launchSound() {
  if (!audio()) return; if (AC.state === 'suspended') AC.resume();
  const t = AC.currentTime;
  const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.setValueAtTime(500, t); bp.frequency.exponentialRampToValueAtTime(2600, t + 0.5);
  const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
  noise(t, 0.9).connect(bp).connect(g).connect(master);
  const o = AC.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.15);
  const og = AC.createGain(); og.gain.setValueAtTime(0.5, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  o.connect(og).connect(master); o.start(t); o.stop(t + 0.25);
}

// ---------------------------------------------------------------------------------------------------------------
// models: the launcher and the rocket (vertex-coloured, the world's own two-tone material)
const M4 = new THREE.Matrix4();
function part(geo, hex, m) {
  geo = geo.index ? geo.toNonIndexed() : geo; geo.deleteAttribute('uv'); if (m) geo.applyMatrix4(m);
  const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], 3 * i);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}
const alongZ = (x, y, z) => new THREE.Matrix4().makeRotationX(Math.PI / 2).premultiply(M4.makeTranslation(x, y, z)); // cylinder axis -> z
function launcherModel() {
  const olive = '#4f5a35', dark = '#26282a', sand = '#a8936a';
  const g = mergeGeometries([
    part(new THREE.CylinderGeometry(0.078, 0.078, 1.15, 14, 1, true), olive, alongZ(0, 0, -0.1)),
    part(new THREE.CylinderGeometry(0.1, 0.085, 0.16, 14), dark, alongZ(0, 0, -0.62)), // muzzle ring
    part(new THREE.CylinderGeometry(0.085, 0.115, 0.2, 14, 1, true), olive, alongZ(0, 0, 0.5)), // rear flare (open: reads as a tube from behind)
    part(new THREE.CylinderGeometry(0.117, 0.117, 0.03, 14, 1, true), sand, alongZ(0, 0, 0.6)),
    part(new THREE.CylinderGeometry(0.084, 0.084, 0.05, 14), sand, alongZ(0, 0, -0.3)),
    part(new THREE.BoxGeometry(0.04, 0.16, 0.06), dark, M4.clone().makeTranslation(0, -0.13, -0.05)), // grip
    part(new THREE.BoxGeometry(0.04, 0.12, 0.05), dark, M4.clone().makeTranslation(0, -0.12, -0.32)), // fore grip
    part(new THREE.BoxGeometry(0.05, 0.07, 0.16), dark, M4.clone().makeTranslation(-0.08, 0.06, -0.18)), // sight
    part(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 10), '#1b2a3a', alongZ(-0.08, 0.08, -0.29)),
  ]);
  const m = new THREE.Mesh(g, solidMaterial()); m.castShadow = true; m.userData.boom = true; m.visible = false; m.matrixAutoUpdate = true;
  return m;
}
function rocketModel(mat) {
  const fin = (r) => part(new THREE.BoxGeometry(0.012, 0.14, 0.16), '#30332e', M4.clone().makeRotationZ(r).multiply(new THREE.Matrix4().makeTranslation(0, 0.08, 0.25)));
  const g = mergeGeometries([
    part(new THREE.CylinderGeometry(0.055, 0.055, 0.6, 10), '#59623e', alongZ(0, 0, 0.02)),
    part(new THREE.ConeGeometry(0.055, 0.22, 10), '#7a2a1c', new THREE.Matrix4().makeRotationX(-Math.PI / 2).premultiply(M4.clone().makeTranslation(0, 0, -0.39))),
    part(new THREE.CylinderGeometry(0.04, 0.05, 0.06, 10), '#202020', alongZ(0, 0, 0.35)),
    fin(0), fin(Math.PI / 2), fin(Math.PI), fin(-Math.PI / 2),
  ]);
  const m = new THREE.Mesh(g, mat); m.userData.boom = true; return m;
}
let scorchTex = null;
function scorchTexture() {
  if (scorchTex) return scorchTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(14,10,8,0.92)'); gr.addColorStop(0.45, 'rgba(22,16,12,0.78)'); gr.addColorStop(0.8, 'rgba(40,30,22,0.3)'); gr.addColorStop(1, 'rgba(40,30,22,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 40; i++) { // splatter rays and blotches
    const a = Math.random() * 6.283, r0 = 20 + Math.random() * 30, r = 3 + Math.random() * 7;
    x.fillStyle = `rgba(16,12,9,${0.25 + Math.random() * 0.35})`; x.beginPath(); x.arc(64 + Math.cos(a) * r0, 64 + Math.sin(a) * r0, r, 0, 6.283); x.fill();
  }
  scorchTex = new THREE.CanvasTexture(c); scorchTex.colorSpace = THREE.SRGBColorSpace;
  return scorchTex;
}

// cut a triangle (full attributes, stride S) in half across its edge (r, r+1): (v_r, m, v_r+2) and (m, v_r+1, v_r+2)
function halve(tri, S, r, t1, t2) {
  const i0 = r * S, i1 = ((r + 1) % 3) * S, i2 = ((r + 2) % 3) * S;
  for (let i = 0; i < S; i++) {
    const m = (tri[i0 + i] + tri[i1 + i]) * 0.5, v2 = tri[i2 + i];
    t1[i] = tri[i0 + i]; t1[S + i] = m; t1[2 * S + i] = v2;
    t2[i] = m; t2[S + i] = tri[i1 + i]; t2[2 * S + i] = v2;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// rubble: two InstancedMeshes (boxes and irregular lumps) on the world's two-tone material, tinted per instance, a
// ring buffer each (the oldest piece is reused when full). Pieces either fly (gravity, spin, bounce on heightAt, then
// sleep) or grow into place (a pile settling in); sleeping pieces cost nothing per frame.
const STATIC = 0, FLY = 1, GROW = 2;
function unitGeo(g) {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv');
  const n = g.attributes.position.count;
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  g.setAttribute('aTint', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); // solidMaterial: the instance colour applies fully
  return g;
}
function lumpGeo() {
  const g = new THREE.IcosahedronGeometry(0.62, 0), P = g.attributes.position, k = new Map();
  for (let i = 0; i < P.count; i++) {
    const key = `${P.getX(i).toFixed(3)},${P.getY(i).toFixed(3)},${P.getZ(i).toFixed(3)}`;
    if (!k.has(key)) k.set(key, rnd(0.7, 1.2));
    const s = k.get(key); P.setXYZ(i, P.getX(i) * s, P.getY(i) * s, P.getZ(i) * s);
  }
  g.deleteAttribute('normal'); g.computeVertexNormals(); // non-indexed: flat facets
  return unitGeo(g);
}
class Rubble {
  constructor(cap, heightAt) {
    this.cap = cap; this.heightAt = heightAt;
    const mat = solidMaterial();
    this.parts = [unitGeo(new THREE.BoxGeometry(1, 1, 1)), lumpGeo()].map(geo => {
      const mesh = new THREE.InstancedMesh(geo, mat, cap);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.castShadow = true; mesh.userData.boom = true;
      // instance 0: a speck far below, so the programs compile now (when the launcher exists), not at the first hit
      mesh.setMatrixAt(0, new THREE.Matrix4().makeScale(1e-4, 1e-4, 1e-4).setPosition(0, -1e4, 0)); mesh.setColorAt(0, new THREE.Color(1, 1, 1)); mesh.count = 1;
      return { mesh, next: 1, used: 1, P: new Float32Array(cap * 3), Q: new Float32Array(cap * 4), S: new Float32Array(cap * 3), V: new Float32Array(cap * 3),
        K: new Float32Array(cap * 4), G: new Float32Array(cap * 2), mode: new Uint8Array(cap), awake: new Set() };
    });
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.dq = new THREE.Quaternion(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3(); this.ax = new THREE.Vector3(); this.c = new THREE.Color();
  }
  get count() { return this.parts[0].used + this.parts[1].used - 2; }
  add(o) {
    const R = this.parts[o.box || Math.random() < 0.55 ? 0 : 1], i = R.next;
    R.next = i + 1 >= this.cap ? 1 : i + 1; R.used = Math.max(R.used, i + 1); R.mesh.count = R.used;
    R.P.set([o.x, o.y, o.z], 3 * i); R.S.set([o.sx, o.sy, o.sz], 3 * i);
    const t = o.tilt ?? 3.2;
    this.q.setFromEuler(new THREE.Euler(rnd(-t, t), Math.random() * 6.283, rnd(-t, t)));
    R.Q.set([this.q.x, this.q.y, this.q.z, this.q.w], 4 * i);
    const ax = this.ax.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize();
    R.K.set([ax.x, ax.y, ax.z, o.spin || 0], 4 * i);
    if (o.v) { R.V.set(o.v, 3 * i); R.mode[i] = FLY; }
    else if (o.grow !== undefined) { R.G[2 * i] = 0; R.G[2 * i + 1] = o.grow; R.mode[i] = GROW; }
    else R.mode[i] = STATIC;
    R.mesh.setColorAt(i, this.c.setRGB(o.col[0], o.col[1], o.col[2]));
    R.mesh.instanceColor.needsUpdate = true;
    this.write(R, i, R.mode[i] === GROW ? 0 : 1, 0);
    R.mesh.instanceMatrix.needsUpdate = true;
    if (R.mode[i] !== STATIC) R.awake.add(i); else R.awake.delete(i);
  }
  write(R, i, k, lift) {
    this.p.set(R.P[3 * i], R.P[3 * i + 1] + lift, R.P[3 * i + 2]); this.q.set(R.Q[4 * i], R.Q[4 * i + 1], R.Q[4 * i + 2], R.Q[4 * i + 3]);
    this.s.set(R.S[3 * i] * k + 1e-4, R.S[3 * i + 1] * k + 1e-4, R.S[3 * i + 2] * k + 1e-4);
    R.mesh.setMatrixAt(i, this.m4.compose(this.p, this.q, this.s));
  }
  update(dt) {
    for (const R of this.parts) {
      if (!R.awake.size) continue;
      for (const i of R.awake) {
        if (R.mode[i] === GROW) {
          const t = (R.G[2 * i] += dt), k = Math.min(1, Math.max(0, (t - R.G[2 * i + 1]) / 0.35)), e = 1 - (1 - k) ** 3;
          this.write(R, i, e, (1 - e) * 1.2);
          if (k >= 1) R.awake.delete(i);
          continue;
        }
        const V = R.V, j = 3 * i;
        V[j + 1] -= CFG.gravity * dt;
        R.P[j] += V[j] * dt; R.P[j + 1] += V[j + 1] * dt; R.P[j + 2] += V[j + 2] * dt;
        this.q.set(R.Q[4 * i], R.Q[4 * i + 1], R.Q[4 * i + 2], R.Q[4 * i + 3]);
        this.dq.setFromAxisAngle(this.ax.set(R.K[4 * i], R.K[4 * i + 1], R.K[4 * i + 2]), R.K[4 * i + 3] * dt); this.q.premultiply(this.dq);
        R.Q[4 * i] = this.q.x; R.Q[4 * i + 1] = this.q.y; R.Q[4 * i + 2] = this.q.z; R.Q[4 * i + 3] = this.q.w;
        const floor = this.heightAt(R.P[j], R.P[j + 2]) + R.S[j + 1] * 0.35;
        if (R.P[j + 1] < floor) {
          R.P[j + 1] = floor;
          if (V[j + 1] < 0) V[j + 1] *= -0.28;
          V[j] *= 0.5; V[j + 2] *= 0.5; R.K[4 * i + 3] *= 0.5;
          if (V[j] * V[j] + V[j + 1] * V[j + 1] + V[j + 2] * V[j + 2] < 0.6) { R.mode[i] = STATIC; R.awake.delete(i); }
        }
        this.write(R, i, 1, 0);
      }
      R.mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The explosion effects live in rocket-fx.js (createRocketFX, another file). Until that file is there (or if it fails
// to load), this stand-in with the same API draws them: { explode(pos, normal, scale), smokeTrail(obj3d) ->
// { update(dt), stop() }, shake(amount), update(dt), dispose() }. update(dt) runs after the camera is placed.
function createLocalFX({ scene, camera }) {
  const heightAt = (x, z) => window.toolkit?.heightAt?.(x, z) ?? 0;
  const grp = new THREE.Group(); grp.name = 'boom-fx'; grp.userData.boom = true; scene.add(grp);
  const fire = new Pool(Math.round(CFG.particles * 0.55), false), smoke = new Pool(Math.round(CFG.particles * 0.45), true);
  grp.add(smoke.points, fire.points);
  const decals = [], trails = new Set(), up = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3();
  let trauma = 0, flash = 0, flashBase = null, clock = 0;
  function scorch(x, z) {
    const S = rnd(5, 6.5), geo = new THREE.PlaneGeometry(S, S, 6, 6); geo.rotateX(-Math.PI / 2); geo.rotateY(Math.random() * 6.283);
    const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, heightAt(x + P.getX(i), z + P.getZ(i)) + 0.05);
    const mat = new THREE.MeshBasicMaterial({ map: scorchTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, toneMapped: false });
    const m = new THREE.Mesh(geo, mat); m.position.set(x, 0, z); m.renderOrder = 1; grp.add(m); decals.push(m);
    if (decals.length > CFG.decals) { const o = decals.shift(); grp.remove(o); o.geometry.dispose(); o.material.dispose(); }
  }
  return {
    explode(p, normal, scale = 1) {
      const camD = camera.position.distanceTo(p), nf = MOBILE ? 16 : 30, ns = MOBILE ? 12 : 22, nk = MOBILE ? 28 : 60;
      fire.add(GLOW, p.x, p.y, p.z, 0, 0, 0, 0.35, 16 * scale, 26 * scale, 4, 2.2, 0.9, 1, 0);
      for (let i = 0; i < nf; i++) {
        const a = Math.random() * 6.283, b = Math.acos(rnd(-0.6, 1)), sp = rnd(3, 11) * scale;
        fire.add(FIRE, p.x, p.y, p.z, Math.cos(a) * Math.sin(b) * sp, Math.cos(b) * sp + 2, Math.sin(a) * Math.sin(b) * sp, rnd(0.5, 1.1), rnd(1.5, 2.5) * scale, rnd(4, 7.5) * scale, 4.5, 2.6, 1.1, 0.9, 3.2, 3);
      }
      for (let i = 0; i < ns; i++) {
        const a = Math.random() * 6.283, sp = rnd(1, 5);
        smoke.add(SMOKE, p.x + rnd(-2, 2), p.y + rnd(-1, 2), p.z + rnd(-2, 2), Math.cos(a) * sp, rnd(1, 4), Math.sin(a) * sp, rnd(3.5, 7), rnd(2.5, 4) * scale, rnd(8, 14) * scale, 0.2, 0.19, 0.18, 0.75, 0.9, 0.9);
      }
      for (let i = 0; i < nk; i++) {
        const a = Math.random() * 6.283, b = Math.acos(rnd(-0.3, 1)), sp = rnd(10, 30);
        fire.add(SPARK, p.x, p.y, p.z, Math.cos(a) * Math.sin(b) * sp, Math.cos(b) * sp, Math.sin(a) * Math.sin(b) * sp, rnd(0.5, 1.3), 0.12, 0.08, 6, 3.2, 1.2, 1, 0.6, -14);
      }
      const g = heightAt(p.x, p.z);
      if (p.y - g < 3) {
        for (let i = 0; i < (MOBILE ? 8 : 14); i++) { const a = i / 14 * 6.283; smoke.add(DUST, p.x, g + 0.4, p.z, Math.cos(a) * rnd(6, 11), rnd(0.2, 1), Math.sin(a) * rnd(6, 11), rnd(2.5, 4.5), 1.5, rnd(5, 8), 0.42, 0.36, 0.29, 0.6, 1.6, 0.3); }
        scorch(p.x, p.z);
      }
      flash = Math.max(flash, 1 / (1 + camD / 30));
      trauma = Math.min(1, trauma + 1.0 / (1 + camD / 22));
      boomSound(camD);
    },
    smokeTrail(obj) {
      const last = obj.position.clone(), d = new THREE.Vector3(), q = new THREE.Vector3(); let acc = 0, on = true;
      const tr = {
        update() {
          if (!on) return;
          d.subVectors(obj.position, last); const L = d.length(); if (L < 1e-4) return; d.divideScalar(L);
          fire.add(EXHAUST, obj.position.x - d.x * 0.4, obj.position.y - d.y * 0.4, obj.position.z - d.z * 0.4, -d.x * 4, -d.y * 4, -d.z * 4, 0.12, 0.35, 0.15, 5, 3.4, 1.4, 1, 2);
          for (acc += L; acc >= 0.7; acc -= 0.7) {
            q.copy(obj.position).addScaledVector(d, -0.4 - (acc - 0.7));
            smoke.add(TRAIL, q.x + rnd(-0.05, 0.05), q.y, q.z + rnd(-0.05, 0.05), rnd(-0.3, 0.3), rnd(0, 0.5), rnd(-0.3, 0.3), rnd(1.4, 2.2), 0.3, rnd(1.6, 2.6), 0.78, 0.76, 0.74, 0.55, 1.2, 0.3);
          }
          last.copy(obj.position);
        },
        stop() { on = false; trails.delete(tr); },
      };
      trails.add(tr); return tr;
    },
    shake(a) { trauma = Math.min(1, trauma + a); },
    update(dt) {
      clock += dt;
      const scale = (window.toolkit?.renderer?.domElement?.height || innerHeight * devicePixelRatio) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
      fire.update(dt, scale); smoke.update(dt, scale);
      // flash: the world's two-tone shaders ignore three.js lights, so brighten the shared sun / shade / bounce uniforms
      if (flash > 0.002) {
        if (!flashBase) flashBase = { sun: U.uSunTint.value.clone(), shade: U.uShadeMul.value.clone(), bounce: U.uBounce.value.clone() };
        const k = flash;
        U.uSunTint.value.set(flashBase.sun.x * (1 + 1.6 * k), flashBase.sun.y * (1 + 1.1 * k), flashBase.sun.z * (1 + 0.5 * k));
        U.uShadeMul.value.set(flashBase.shade.x * (1 + 2.6 * k), flashBase.shade.y * (1 + 1.8 * k), flashBase.shade.z * (1 + 0.8 * k));
        U.uBounce.value.set(flashBase.bounce.x + 0.5 * k, flashBase.bounce.y + 0.3 * k, flashBase.bounce.z + 0.1 * k);
        flash *= Math.exp(-dt * 11);
      } else if (flashBase) {
        U.uSunTint.value.copy(flashBase.sun); U.uShadeMul.value.copy(flashBase.shade); U.uBounce.value.copy(flashBase.bounce); flashBase = null; flash = 0;
      }
      if (trauma > 0.001) {
        const s = trauma * trauma, t = clock;
        right.set(1, 0, 0).applyQuaternion(camera.quaternion);
        camera.position.addScaledVector(right, 0.35 * s * (Math.sin(t * 41) * 0.6 + Math.sin(t * 67 + 1) * 0.4)).addScaledVector(up, 0.3 * s * (Math.sin(t * 53 + 2) * 0.6 + Math.sin(t * 29) * 0.4));
        camera.rotateZ(0.035 * s * Math.sin(t * 47 + 3)); camera.rotateX(0.02 * s * Math.sin(t * 59));
        trauma = Math.max(0, trauma - dt * 1.4);
      }
    },
    get particles() { return fire.c + smoke.c; },
    dispose() { scene.remove(grp); },
  };
}
// rocket-fx.js, once it exists; until then (or if it fails) the stand-in above

// ---------------------------------------------------------------------------------------------------------------
// createRocket({ camera, dom, heightAt, buildings, rig, st, pos }) -> { update(dt), get equipped }
// st / pos: player.js's state and feet (read: yaw, camYaw, camPitch, riding, camDist; written: nothing).
export function createRocket({ camera, dom, heightAt, buildings, rig, st, pos }) {
  const root = document.documentElement;
  let scene = null, fx = null, fxKind = 'local', equipped = false, cool = 0, aimBlend = 0, epoch = 0, clock = 0, fxMod = null;
  import('./rocket-fx.js').then(m => { fxMod = m; }).catch(() => {}); // the effects file, when it is there
  const stats = { shots: 0, blasts: 0, collapses: 0, maxStepMs: 0, lastMs: 0, maxMs: 0, lastTris: 0, removedTris: 0, rubble: 0, particles: 0, indexMs: 0, collisionOff: 0 };

  // ---- objects (added to the scene on the first frame that has one)
  const launcher = launcherModel();
  rig.add(launcher);
  const grp = new THREE.Group(); grp.name = 'boom'; grp.userData.boom = true;
  const rocketMat = solidMaterial();
  const rockets = [];
  let rubble = null, dust = null; // (made with the scene)

  // ---- HUD: crosshair, a tip, the touch buttons
  const cross = document.createElement('div'); cross.id = 'boom-cross'; cross.innerHTML = '<i></i><i></i><i></i><i></i><b></b>';
  const tip = document.createElement('div'); tip.id = 'boom-tip';
  tip.textContent = MOBILE ? 'Launcher out · Fire to shoot · launcher button to put away' : 'Launcher out · click or Enter to fire · G to put away';
  document.body.append(cross, tip);
  let tipT = 0, btns = null;
  const ICON_L = '<path d="M3 14.5l13-6.5 2 4-13 6.5z"/><path d="M16 8l3.5-1.7 1.5 3-3 1.5M7 16.5l1 3.5M10.5 14.8l1.2 3"/>';
  const ICON_F = '<circle cx="12" cy="12" r="7.5"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>';
  const touchButtons = () => {
    if (btns || !MOBILE && !root.classList.contains('touch')) return;
    const box = document.querySelector('.touch-hud .touch-btns'); if (!box) return;
    const mk = (k, label, icon) => {
      const b = document.createElement('button'); b.className = 'touch-btn'; b.dataset.k = k; b.setAttribute('aria-label', label);
      b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>`;
      box.append(b); return b;
    };
    btns = { boom: mk('boom', 'Rocket launcher', ICON_L), fire: mk('fire', 'Fire', ICON_F) };
    btns.boom.addEventListener('pointerdown', () => equip(!equipped));
    btns.fire.addEventListener('pointerdown', () => fireRocket());
    btns.boom.classList.toggle('lit', equipped);
  };

  function equip(on) {
    if (on === equipped) return;
    equipped = on; root.classList.toggle('boom-armed', on); btns?.boom.classList.toggle('lit', on);
    if (on) { tipT = 2.5; tip.classList.add('on'); prewarm(); audio(); } else tip.classList.remove('on');
  }
  addEventListener('keydown', e => {
    if (e.code === 'KeyG' && !e.repeat && !e.ctrlKey && !e.metaKey) equip(!equipped);
    if (equipped && (e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat) fireRocket();
  });
  dom.addEventListener('mousedown', e => { if (equipped && e.button === 0 && document.pointerLockElement === dom) fireRocket(); });

  // ---- targets
  const carvs = new WeakMap(); // mesh -> Carvable (or false: not carvable)
  let cands = [], candAt = -1e9;
  const ownedByUs = o => { for (let p = o; p; p = p.parent) if (p === rig || p.userData.boom) return true; return false; };
  const refresh = (force = false) => {
    if (!scene || (!force && clock - candAt < 1.5)) return;
    candAt = clock; cands = [];
    scene.traverseVisible(o => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.castShadow || !o.geometry?.attributes?.position || o.material?.transparent) return;
      if (ownedByUs(o)) return;
      const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
      cands.push(o);
    });
  };
  const carvOf = mesh => {
    let c = carvs.get(mesh);
    if (c === undefined) { const L = layoutOf(fullGeo(mesh)); c = L ? new Carvable(mesh, L) : false; carvs.set(mesh, c); }
    return c;
  };
  const sph = new THREE.Sphere(), inv = new THREE.Matrix4(), lo = new THREE.Vector3(), ld = new THREE.Vector3();
  const worldSphere = m => sph.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);
  // prewarm: index the meshes near the player a slice at a time, and compile the double-sided copies of their materials
  let warmList = [], warmMeshes = [], warmRecs = [];
  function prewarm() {
    refresh(true);
    warmList = cands.filter(m => worldSphere(m).distanceToPoint(pos) < CFG.prewarm).sort((a, b) => worldSphere(a).distanceToPoint(pos) - worldSphere(b).distanceToPoint(pos));
    warmRecs = [...recordsNear(pos, 70)].filter(r => !r._boom); // and what stands on the footprints nearby (measured before the first hit)
    for (const m of warmList) {
      if (m.material.side === THREE.DoubleSide || dsCache.has(m.material)) continue;
      const ds = dsOf(m.material), L = layoutOf(m.geometry); if (!L) continue;
      const g = new THREE.BufferGeometry(); // one tiny triangle with the same attributes: the draw compiles the program
      for (const [n, s] of L.list) g.setAttribute(n, new THREE.BufferAttribute(m.geometry.attributes[n].array.slice(0, 3 * s), s));
      const w = new THREE.Mesh(g, ds); w.frustumCulled = false; w.userData.boom = true; w.scale.setScalar(1e-4); w.position.copy(pos);
      grp.add(w); warmMeshes.push([w, 3]);
    }
  }
  const dsCache = new Map();
  const dsOf = mat => {
    if (mat.side === THREE.DoubleSide) return mat;
    let d = dsCache.get(mat);
    if (!d) { d = mat.clone(); if (mat.uniforms) d.uniforms = mat.uniforms; d.side = THREE.DoubleSide; dsCache.set(mat, d); }
    return d;
  };

  // nearest hit along a world ray: { t, point, mesh, terrain }
  function cast(o, d, tMax) {
    refresh();
    let best = { t: tMax, point: null, mesh: null, terrain: false };
    for (const m of cands) {
      const s = worldSphere(m);
      // segment vs sphere
      const ox = s.center.x - o.x, oy = s.center.y - o.y, oz = s.center.z - o.z, tc = ox * d.x + oy * d.y + oz * d.z;
      const d2 = ox * ox + oy * oy + oz * oz - tc * tc;
      if (d2 > s.radius * s.radius || tc + s.radius < 0 || tc - s.radius > best.t) continue;
      const c = carvOf(m); if (!c) continue;
      if (!c.ready) { const t0 = performance.now(); c.finish(); stats.indexMs += performance.now() - t0; }
      inv.copy(m.matrixWorld).invert();
      lo.copy(o).applyMatrix4(inv); ld.copy(o).add(d).applyMatrix4(inv).sub(lo);
      const h = c.ray(lo.x, lo.y, lo.z, ld.x, ld.y, ld.z, best.t);
      if (h && h.t < best.t) best = { t: h.t, point: null, mesh: m, terrain: false };
    }
    // the ground: march, then bisect
    let prev = 0, step = 0.6;
    for (let t = 0.3; t < best.t; t += step, step = Math.min(3, 0.6 + t * 0.012)) {
      if (o.y + d.y * t < heightAt(o.x + d.x * t, o.z + d.z * t)) {
        let a = prev, b = t;
        for (let k = 0; k < 10; k++) { const m = (a + b) / 2; if (o.y + d.y * m < heightAt(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; }
        best = { t: b, point: null, mesh: null, terrain: true }; break;
      }
      prev = t;
    }
    best.point = o.clone().addScaledVector(d, best.t);
    best.hit = !!(best.mesh || best.terrain);
    return best;
  }

  // ---- firing
  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
  const muzzle = () => launcher.localToWorld(new THREE.Vector3(0, 0, -0.72));
  function fireRocket(target) {
    if (!equipped || !scene || cool > 0 || st.riding) return false;
    cool = CFG.cooldown; stats.shots++;
    launcher.updateMatrixWorld(true);
    const m0 = muzzle();
    let aim;
    if (target) aim = target.clone();
    else { camera.getWorldDirection(fwd); aim = cast(camera.position, fwd, CFG.range).point; }
    const dir = aim.clone().sub(m0); if (dir.lengthSq() < 0.25) dir.copy(fwd); dir.normalize();
    const hit = cast(m0, dir, CFG.range);
    const mesh = rocketModel(rocketMat); mesh.position.copy(m0); mesh.quaternion.setFromUnitVectors(tmp.set(0, 0, -1), dir);
    grp.add(mesh);
    rockets.push({ mesh, o: m0, dir, s: 0, v: 40, hit, epoch, trail: fx?.smokeTrail(mesh) });
    launchSound();
    fx?.shake(0.18);
    return true;
  }

  // ---- the blast
  function explode(p, info) {
    const t0 = performance.now(); stats.blasts++;
    try { fx?.explode(p, info?.normal || new THREE.Vector3(0, 1, 0), 1); } catch (e) { console.warn('rocket-fx explode failed', e); }
    stats.fxMs = +(performance.now() - t0).toFixed(1);
    // carve the world: a job run a few ms a frame (the fireball covers the first frames)
    jobs.push({ gen: carve(p, CFG.radius, info), ms: 0, frames: 0 });
  }
  let shadowForce = 0;
  const jobs = [], later = [];
  function runJobs() {
    for (let i = later.length - 1; i >= 0; i--) if (clock >= later[i].at) { jobs.push({ gen: collapse(later[i].rec), ms: 0, frames: 0 }); later.splice(i, 1); }
    if (!jobs.length) return;
    const t0 = performance.now();
    while (jobs.length && performance.now() - t0 < CFG.sliceMs) {
      const j = jobs[0], a = performance.now(), r = j.gen.next(), d = performance.now() - a; j.ms += d; if (d > stats.maxStepMs) { stats.maxStepMs = +d.toFixed(1); stats.maxStepAt = r.done ? 'end' : r.value; }
      if (r.done) {
        jobs.shift(); epoch++;
        stats.lastTris = r.value; stats.lastJobMs = +j.ms.toFixed(1); stats.lastJobFrames = j.frames + 1;
        const sh = window.toolkit?.shadows; if (sh) { sh.rescan?.(); if (sh.info) { sh.info.force = true; shadowForce = 2; } }
      }
    }
    for (const j of jobs) j.frames++;
    const ms = performance.now() - t0; stats.lastMs = +ms.toFixed(2); stats.maxMs = Math.max(stats.maxMs, stats.lastMs);
  }

  // ---- buildings: footprint records (player.js collides with them), how much of each still stands, collapse
  const ringBox = rings => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, z] of rings[0]) { a = Math.min(a, x); b = Math.min(b, z); c = Math.max(c, x); d = Math.max(d, z); } return [a, b, c, d]; };
  const boxOf = rec => rec.box || (rec._bb ||= ringBox(rec.rings));
  // inside the footprint, or within pad metres of its outline (eaves, porches, chimneys)
  const inFoot = (rec, x, z, pad) => {
    const [x0, z0, x1, z1] = boxOf(rec);
    if (x < x0 - pad || x > x1 + pad || z < z0 - pad || z > z1 + pad) return false;
    if (inside(rec.rings, x, z)) return true;
    if (pad <= 0) return false;
    const p2 = pad * pad;
    for (const ring of rec.rings) for (let i = 0, n = ring.length; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
      const u = L ? Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / L)) : 0, ex = a[0] + dx * u - x, ez = a[1] + dz * u - z;
      if (ex * ex + ez * ez < p2) return true;
    }
    return false;
  };
  const edgeDist = (rec, x, z) => { let d = Infinity; for (const ring of rec.rings) for (let i = 0; i < ring.length; i++) d = Math.min(d, closest(x, z, ...ring[i], ...ring[(i + 1) % ring.length])[2]); return Math.sqrt(d); };
  const recordsNear = (p, r) => {
    const out = new Set(), grid = buildings?.grid; if (!grid) return out;
    for (let x = p.x - r; x <= p.x + r + 1e-6; x += r / 2) for (let z = p.z - r; z <= p.z + r + 1e-6; z += r / 2) for (const b of grid.at(x, z)) {
      const [x0, z0, x1, z1] = boxOf(b), dx = Math.max(x0 - p.x, 0, p.x - x1), dz = Math.max(z0 - p.z, 0, p.z - z1);
      if (dx * dx + dz * dz < r * r && b.top > b.base) out.add(b);
    }
    return out;
  };
  const meshesFor = rec => { const [x0, z0, x1, z1] = boxOf(rec), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = hyp(x1 - x0, z1 - z0) / 2 + 2;
    return cands.filter(m => { const s = worldSphere(m); return hyp(s.center.x - cx, s.center.z - cz) < s.radius + r; }); };
  // visit the live triangles of the meshes whose centroid is on the footprint (pad m) and above y0: fn(c, t, X, Y, Z, area)
  function onFoot(rec, meshes, pad, y0, fn, every = 1) {
    const [x0, z0, x1, z1] = boxOf(rec);
    for (const m of meshes) {
      const c = carvOf(m); if (!c) continue;
      const e = m.matrixWorld.elements; inv.copy(m.matrixWorld).invert();
      const a = lo.set(x0 - pad, 0, z0 - pad).applyMatrix4(inv).clone(), b = ld.set(x1 + pad, 0, z1 + pad).applyMatrix4(inv);
      const ids = []; c.each(Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z), t => ids.push(t));
      const P = c.P;
      for (const t of ids) {
        if (every > 1 && t % every) continue;
        const i0 = 3 * c.v(t, 0), i1 = 3 * c.v(t, 1), i2 = 3 * c.v(t, 2);
        const sx = (P[i0] + P[i1] + P[i2]) / 3, sy = (P[i0 + 1] + P[i1 + 1] + P[i2 + 1]) / 3, sz = (P[i0 + 2] + P[i1 + 2] + P[i2 + 2]) / 3;
        const X = e[0] * sx + e[4] * sy + e[8] * sz + e[12], Y = e[1] * sx + e[5] * sy + e[9] * sz + e[13], Z = e[2] * sx + e[6] * sy + e[10] * sz + e[14];
        if (Y < y0 || !inFoot(rec, X, Z, pad)) continue;
        const ux = P[i1] - P[i0], uy = P[i1 + 1] - P[i0 + 1], uz = P[i1 + 2] - P[i0 + 2], vx = P[i2] - P[i0], vy = P[i2 + 1] - P[i0 + 1], vz = P[i2 + 2] - P[i0 + 2];
        fn(c, t, X, Y, Z, 0.5 * hyp(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx));
      }
    }
  }
  // what stands: the area of the triangles on the footprint, 1 m above its base (subdivision keeps area, unlike counts)
  function standing(rec) { let A = 0; onFoot(rec, meshesFor(rec), 0.3, rec.base + 1, (c, t, X, Y, Z, a) => { A += a; }, 2); return A; } // (every 2nd: a ratio)
  // the building's own colours, area-weighted, from triangles with a colour attribute: [[r, g, b, w], ...]
  const colorOf = (c, tri) => { const o = c.layout.list.find(l => l[0] === 'color'); if (!o) return null; const S = c.layout.stride, k = o[2]; return [(tri[k] + tri[S + k] + tri[2 * S + k]) / 3, (tri[k + 1] + tri[S + k + 1] + tri[2 * S + k + 1]) / 3, (tri[k + 2] + tri[S + k + 2] + tri[2 * S + k + 2]) / 3]; };
  const triArea = (c, tri) => { const S = c.layout.stride, p = c.layout.pos; const ux = tri[S + p] - tri[p], uy = tri[S + p + 1] - tri[p + 1], uz = tri[S + p + 2] - tri[p + 2], vx = tri[2 * S + p] - tri[p], vy = tri[2 * S + p + 1] - tri[p + 1], vz = tri[2 * S + p + 2] - tri[p + 2]; return 0.5 * hyp(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); };
  const pickColor = pal => { if (!pal.length) return [0.45, 0.4, 0.36]; let r = Math.random() * pal.at(-1)[3]; let lo_ = 0, hi = pal.length - 1; while (lo_ < hi) { const m = (lo_ + hi) >> 1; if (pal[m][3] < r) lo_ = m + 1; else hi = m; } return pal[lo_]; };
  const addColor = (pal, col, w) => { if (col && w > 0) pal.push([col[0], col[1], col[2], (pal.at(-1)?.[3] || 0) + w]); };

  function* carve(H, R, info) {
    refresh(true);
    const near = cands.filter(m => { const s = worldSphere(m); return s.center.distanceTo(H) < s.radius + R * 1.25; });
    const recs = recordsNear(H, R);
    for (const rec of recs) if (!rec._boom) { rec._boom = { init: standing(rec), top: rec.top, pal: [] }; yield 'y1'; }
    const out = [], touched = new Set();
    let removed = 0;
    const R2 = (R * 1.25) ** 2;
    for (const m of near) {
      const c = carvOf(m); if (!c) continue;
      c.finish();
      const e = m.matrixWorld.elements; inv.copy(m.matrixWorld).invert();
      const hl = lo.copy(H).applyMatrix4(inv), sc = Math.max(1e-6, Math.min(hyp(e[0], e[1], e[2]), hyp(e[4], e[5], e[6]), hyp(e[8], e[9], e[10])));
      const rl = R * 1.25 / sc, S = c.layout.stride, po = c.layout.pos;
      const W = (a, i) => { const x = a[i], y = a[i + 1], z = a[i + 2]; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
      const owner = c.owner || c;
      let killed = 0;
      // split a triangle (full attributes, local) near the rim; leaves go to inn / outs
      const subdivide = (tri, depth, inn, outs, budget) => {
        const x0 = tri[po], y0 = tri[po + 1], z0 = tri[po + 2], x1 = tri[S + po], y1 = tri[S + po + 1], z1 = tri[S + po + 2], x2 = tri[2 * S + po], y2 = tri[2 * S + po + 1], z2 = tri[2 * S + po + 2];
        const ax = e[0] * x0 + e[4] * y0 + e[8] * z0, ay = e[1] * x0 + e[5] * y0 + e[9] * z0, az = e[2] * x0 + e[6] * y0 + e[10] * z0;
        const bx = e[0] * x1 + e[4] * y1 + e[8] * z1, by = e[1] * x1 + e[5] * y1 + e[9] * z1, bz = e[2] * x1 + e[6] * y1 + e[10] * z1;
        const qx = e[0] * x2 + e[4] * y2 + e[8] * z2, qy = e[1] * x2 + e[5] * y2 + e[9] * z2, qz = e[2] * x2 + e[6] * y2 + e[10] * z2;
        const cx = (ax + bx + qx) / 3 + e[12], cy = (ay + by + qy) / 3 + e[13], cz = (az + bz + qz) / 3 + e[14];
        const lab = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2, lbc = (bx - qx) ** 2 + (by - qy) ** 2 + (bz - qz) ** 2, lca = (qx - ax) ** 2 + (qy - ay) ** 2 + (qz - az) ** 2;
        const L2 = Math.max(lab, lbc, lca), L = Math.sqrt(L2), dc = hyp(cx - H.x, cy - H.y, cz - H.z);
        // split while big and on the rim (wholly outside or wholly inside: leave it whole)
        if (L > CFG.split && dc - L < R * 1.15 && dc + L > R * 0.78 && depth < 14 && budget.n > 0) {
          budget.n--;
          const t1 = new Float32Array(3 * S), t2 = new Float32Array(3 * S);
          halve(tri, S, L2 === lab ? 0 : L2 === lbc ? 1 : 2, t1, t2);
          subdivide(t1, depth + 1, inn, outs, budget); subdivide(t2, depth + 1, inn, outs, budget);
          return;
        }
        (dc < R * jit(cx, cy, cz) ? inn : outs).push(tri);
      };
      const ids = []; c.each(hl.x - rl, hl.z - rl, hl.x + rl, hl.z + rl, t => ids.push(t));
      let work = 0;
      for (let n = 0; n < ids.length; n++) {
        if (++work > 160) { work = 0; yield 'y2'; } // (a split triangle counts its pieces)
        const t = ids[n]; if (c.dead[t]) continue;
        const P = c.P, A = W(P, 3 * c.v(t, 0)), B = W(P, 3 * c.v(t, 1)), C = W(P, 3 * c.v(t, 2));
        let d2 = 0; // distance from H to the triangle's box
        for (let k = 0; k < 3; k++) { const lo_ = Math.min(A[k], B[k], C[k]), hi = Math.max(A[k], B[k], C[k]), h = k === 0 ? H.x : k === 1 ? H.y : H.z; const dd = h < lo_ ? lo_ - h : h > hi ? h - hi : 0; d2 += dd * dd; }
        if (d2 > R2) continue;
        const L = Math.max(hyp(A[0] - B[0], A[1] - B[1], A[2] - B[2]), hyp(B[0] - C[0], B[1] - C[1], B[2] - C[2]), hyp(C[0] - A[0], C[1] - A[1], C[2] - A[2]));
        const cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3, cz = (A[2] + B[2] + C[2]) / 3;
        if (L > CFG.split) {
          const inn = [], outs = [];
          subdivide(c.readTri(t), 0, inn, outs, { n: 700 }); work += (inn.length + outs.length) >> 1;
          if (!inn.length) continue;
          c.kill(t); killed++;
          for (const tri of inn) out.push({ tri, c });
          owner.pending.push(...outs);
          touched.add(owner);
        } else if (hyp(cx - H.x, cy - H.y, cz - H.z) < R * jit(cx, cy, cz)) {
          out.push({ tri: c.readTri(t), c }); c.kill(t); killed++;
        }
      }
      if (killed) {
        removed += killed;
        if (c.owner) touched.add(owner); else c.flush();
        if (!c.owner && m.material.side !== THREE.DoubleSide) m.material = dsOf(m.material); // holes show the inside
        if (c.owner === null && c.patch?.mesh && c.patch.mesh.material !== m.material) c.patch.mesh.material = m.material;
      }
      yield 'y3';
    }
    for (const o of touched) { rebuildPatch(o); yield 'y4'; }
    stats.removedTris += removed;
    // what flew off becomes chunky pieces; the colours also feed the footprints' rubble
    const pal = [];
    for (const { tri, c } of out) addColor(pal, colorOf(c, tri), triArea(c, tri));
    for (const rec of recs) for (const p of pal) if (rec._boom.pal.length < 400 && Math.random() < 0.3) addColor(rec._boom.pal, p, 1);
    yield* chunks(out, H, info);
    // the building the blast belongs to (on its footprint, or within 4 m of it: porches) takes a hit; a building that has
    // lost ~40%, or has taken a second direct hit, comes down
    for (const rec of recs) if (rec._boom && H.y < rec._boom.top + 3 && inFoot(rec, H.x, H.z, 4)) rec._boom.hits = (rec._boom.hits || 0) + 1;
    for (const rec of recs) {
      const b = rec._boom; if (!b || !b.init || b.down) continue;
      const now = standing(rec); yield 'y5';
      if (now < b.init * 0.6 || b.hits >= 2) { b.down = true; later.push({ at: clock + 0.45, rec }); } // after the fireball, so you see it go
    }
    return removed;
  }

  // ---- the blast's own debris: chunky pieces from the removed triangles (colour and place), thrown out
  function* chunks(list, H, info) {
    if (!list.length) return;
    let A = 0; const cum = list.map(({ tri, c }) => (A += triArea(c, tri)));
    const n = Math.min(CFG.chunksPer, Math.max(8, Math.round(A / 1.5)));
    const nrm = info?.normal;
    for (let k = 0; k < n; k++) {
      let r = Math.random() * A, lo_ = 0, hi = cum.length - 1; while (lo_ < hi) { const m = (lo_ + hi) >> 1; if (cum[m] < r) lo_ = m + 1; else hi = m; }
      const { tri, c } = list[lo_], e = c.mesh.matrixWorld.elements, S = c.layout.stride, p = c.layout.pos;
      let x = 0, y = 0, z = 0; for (let j = 0; j < 3; j++) { x += tri[j * S + p]; y += tri[j * S + p + 1]; z += tri[j * S + p + 2]; }
      x /= 3; y /= 3; z /= 3;
      const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
      let ox = X - H.x, oy = Y - H.y, oz = Z - H.z; const d = hyp(ox, oy, oz) || 1; ox /= d; oy /= d; oz /= d;
      const sp = rnd(6, 18) * (1 - 0.6 * Math.min(1, d / CFG.radius)) + 2;
      const v = [ox * sp + rnd(-2, 2), Math.max(0, oy) * sp * 0.5 + rnd(3, 10), oz * sp + rnd(-2, 2)];
      if (nrm) { const s = rnd(1, 6); v[0] += nrm.x * s; v[1] += nrm.y * s; v[2] += nrm.z * s; }
      const col = colorOf(c, tri) || [0.45, 0.4, 0.36], s = 0.25 + 0.9 * Math.random() ** 2;
      rubble.add({ x: X, y: Y, z: Z, sx: s * rnd(0.6, 1.4), sy: s * rnd(0.35, 0.9), sz: s * rnd(0.6, 1.4), col: shade(col), v, spin: rnd(3, 12) });
      if ((k & 15) === 15) yield 'y6';
    }
  }
  const shade = c => { const k = Math.random() < 0.08 ? 0.18 : rnd(0.68, 1.02); return [c[0] * k, c[1] * k, c[2] * k]; };

  // ---- collapse: everything left on the footprint drops, sags and breaks up (~1 s) into a rubble pile
  function* collapse(rec) {
    const b = rec._boom; stats.collapses++;
    rec.top = rec.base - 50; stats.collisionOff++; // you can walk into (and over) the rubble
    const meshes = meshesFor(rec), bySrc = new Map(), touched = new Set(), pal = b.pal;
    const hits = []; onFoot(rec, meshes, 2.5, rec.base - 0.4, (c, t) => hits.push(c, t)); // (2.5 m: eaves, porches, chimneys)
    yield 'gather';
    for (let h = 0; h < hits.length; h += 2) {
      if ((h & 511) === 510) yield 'kill';
      const c = hits[h], t = hits[h + 1];
      if (c.dead[t]) continue;
      const tri = c.readTri(t); c.kill(t);
      addColor(pal, colorOf(c, tri), triArea(c, tri));
      const key = c.owner || c; let l = bySrc.get(key); if (!l) bySrc.set(key, l = []); l.push(tri);
      if (c.owner) touched.add(c.owner); else touched.add(c);
    }
    for (const c of touched) { if (c.dirty.length) c.flush(); if (c.patch?.dead.some(x => x)) { rebuildPatch(c); yield 'patch'; } }
    yield 'y7';
    const H0 = b.top - rec.base, Hp = Math.max(0.8, H0 * rnd(0.15, 0.25));
    const [x0, z0, x1, z1] = boxOf(rec), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    // the falling shell: per source, its triangles cut to <= ~2 m and thrown into world space
    let budget = CFG.collapseTris;
    for (const [c, tris] of bySrc) {
      const S = c.layout.stride, po = c.layout.pos, e = c.mesh.matrixWorld.elements, pieces = [];
      const cut = tri => {
        const a = [0, 1, 2].map(k => { const i = k * S + po, x = tri[i], y = tri[i + 1], z = tri[i + 2]; return [e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z]; });
        const l = [0, 1, 2].map(k => { const p = a[k], q = a[(k + 1) % 3]; return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; });
        const L2 = Math.max(...l);
        if (L2 > 4.5 && budget > 0) { budget--; const t1 = new Float32Array(3 * S), t2 = new Float32Array(3 * S); halve(tri, S, l.indexOf(L2), t1, t2); cut(t1); cut(t2); }
        else pieces.push(tri);
      };
      for (const t of tris) cut(t);
      yield 'y8';
      const anim = yield* fallMesh(c, pieces, rec, Hp, cx, cz);
      if (anim) falling.push(anim);
      yield 'y9';
    }
    // the pile: chunky boxes and lumps in the building's colours, higher in the middle, and a few charred beams
    const A = Math.abs(area(rec.rings[0])) || (x1 - x0) * (z1 - z0), want = A * Hp * 0.5 / 0.3;
    const N = Math.round(Math.min(CFG.pilePer, Math.max(40, want))), grow = Math.min(2.2, Math.max(1, Math.cbrt(want / N)));
    const minDim = Math.min(x1 - x0, z1 - z0), ramp = Math.max(1.2, 0.3 * minDim);
    for (let k = 0; k < N; k++) {
      let x = 0, z = 0; for (let tries = 0; tries < 20; tries++) { x = rnd(x0, x1); z = rnd(z0, z1); if (inside(rec.rings, x, z)) break; }
      const f = Math.min(1, edgeDist(rec, x, z) / ramp) ** 0.6, hp = Hp * (0.25 + 0.75 * f);
      const s = (0.3 + 1.2 * Math.random() ** 2.2) * grow, y = heightAt(x, z) + Math.random() ** 0.7 * hp;
      rubble.add({ x, y, z, sx: s * rnd(0.6, 1.5), sy: s * rnd(0.35, 0.9), sz: s * rnd(0.6, 1.5), col: shade(pickColor(pal)), grow: rnd(0.15, 1.0), tilt: 0.6 });
      if ((k & 31) === 31) yield 'y10';
    }
    const beams = 2 + Math.min(6, Math.round(A / 40));
    for (let k = 0; k < beams; k++) {
      let x = 0, z = 0; for (let tries = 0; tries < 20; tries++) { x = rnd(x0, x1); z = rnd(z0, z1); if (inside(rec.rings, x, z)) break; }
      rubble.add({ x, y: heightAt(x, z) + Hp * rnd(0.4, 0.9), z, sx: rnd(0.16, 0.24), sy: rnd(0.16, 0.24), sz: rnd(2.5, 5), col: [rnd(0.04, 0.07), rnd(0.03, 0.05), 0.025], grow: rnd(0.4, 1.0), tilt: 0.7, box: true });
    }
    // a dust cloud that rolls outward from the footprint
    const g0 = heightAt(cx, cz), nd = MOBILE ? 22 : 46, R0 = Math.max(x1 - x0, z1 - z0) / 2;
    for (let k = 0; k < nd; k++) {
      const a = k / nd * 6.283 + rnd(-0.1, 0.1), r = R0 * rnd(0.4, 1), sp = rnd(3, 8);
      dust.add(DUST, cx + Math.cos(a) * r, g0 + rnd(0.5, 2.5), cz + Math.sin(a) * r, Math.cos(a) * sp, rnd(0.2, 1.5), Math.sin(a) * sp, rnd(4, 7.5), rnd(3, 5), rnd(9, 15), 0.5, 0.45, 0.38, 0.62, 0.7, 0.25);
    }
    for (let k = 0; k < nd / 2; k++) dust.add(DUST, rnd(x0, x1), g0 + rnd(1, H0), rnd(z0, z1), rnd(-1, 1), rnd(0.5, 2), rnd(-1, 1), rnd(4, 7), rnd(4, 6), rnd(10, 16), 0.46, 0.42, 0.36, 0.5, 0.6, 0.2);
    fx?.shake(0.35 / (1 + camera.position.distanceTo(lo.set(cx, g0, cz)) / 25));
  }

  // one falling mesh: world-space triangles; per triangle a delay, a drop under gravity to a floor in the pile, a drift
  // outward, a tumble about its centre, then a shrink into the pile
  const falling = [];
  function* fallMesh(c, tris, rec, Hp, cx, cz) {
    if (!tris.length) return null;
    const L = c.layout, S = L.stride, e = c.mesh.matrixWorld.elements, n = tris.length * 3, g = new THREE.BufferGeometry();
    for (const [name, s, off] of L.list) {
      const a = new Float32Array(n * s);
      for (let q = 0; q < tris.length; q++) for (let k = 0; k < 3; k++) {
        if (k === 0 && (q & 1023) === 1023) yield 'fall-attr';
        const tri = tris[q], src = k * S + off, dst = (q * 3 + k) * s;
        if (name === 'position' || name === 'normal') {
          const x = tri[src], y = tri[src + 1], z = tri[src + 2], w = name === 'position' ? 1 : 0;
          let X = e[0] * x + e[4] * y + e[8] * z + e[12] * w, Y = e[1] * x + e[5] * y + e[9] * z + e[13] * w, Z = e[2] * x + e[6] * y + e[10] * z + e[14] * w;
          if (!w) { const l = hyp(X, Y, Z) || 1; X /= l; Y /= l; Z /= l; }
          a[dst] = X; a[dst + 1] = Y; a[dst + 2] = Z;
        } else for (let j = 0; j < s; j++) a[dst + j] = tri[src + j];
      }
      g.setAttribute(name, new THREE.BufferAttribute(a, s));
    }
    g.computeBoundingSphere();
    const P = g.attributes.position.array, O = P.slice(), m = tris.length, T = new Float32Array(m * 10);
    for (let q = 0; q < m; q++) {
      if ((q & 1023) === 1023) yield 'fall-params';
      const i = q * 9, x = (O[i] + O[i + 3] + O[i + 6]) / 3, y = (O[i + 1] + O[i + 4] + O[i + 7]) / 3, z = (O[i + 2] + O[i + 5] + O[i + 8]) / 3;
      let ox = x - cx, oz = z - cz; const d = hyp(ox, oz) || 1;
      const ax = rnd(-1, 1), ay = rnd(-1, 1), az = rnd(-1, 1), al = hyp(ax, ay, az) || 1;
      const floor = heightAt(x, z) + Hp * rnd(0.1, 0.8);
      T.set([x, y, z, rnd(0, 0.35) + 0.15 * Math.max(0, 1 - (y - rec.base) / 6), ox / d * rnd(0.3, 2.2), oz / d * rnd(0.3, 2.2), ax / al, ay / al, az / al, floor], q * 10);
    }
    const mesh = new THREE.Mesh(g, dsOf(c.mesh.material)); mesh.frustumCulled = false; mesh.userData.boom = true; grp.add(mesh);
    return { mesh, O, T, t: 0, spin: rnd(1.5, 3.5) };
  }
  function updateFalling(dt) {
    const G = 24;
    for (let f = falling.length - 1; f >= 0; f--) {
      const A = falling[f]; A.t += dt;
      const P = A.mesh.geometry.attributes.position.array, O = A.O, T = A.T, m = O.length / 9;
      for (let q = 0; q < m; q++) {
        const b = q * 10, cx = T[b], cy = T[b + 1], cz = T[b + 2], t = Math.max(0, A.t - T[b + 3]), floor = T[b + 9];
        const drop = 0.5 * G * t * t, fallH = Math.max(0, cy - floor), tl = Math.sqrt(2 * fallH / G);
        const y = Math.max(floor, cy - drop), s = t < tl ? 1 - 0.25 * Math.min(1, t / 0.4) : Math.max(0, 0.75 - (t - tl) / 0.35 * 0.75);
        const X = cx + T[b + 4] * t, Z = cz + T[b + 5] * t;
        const ang = A.spin * t * (1 + (q % 5) * 0.2), cs = Math.cos(ang), sn = Math.sin(ang), kx = T[b + 6], ky = T[b + 7], kz = T[b + 8];
        for (let k = 0; k < 3; k++) {
          const i = q * 9 + k * 3, vx = O[i] - cx, vy = O[i + 1] - cy, vz = O[i + 2] - cz;
          // Rodrigues: v cos + (k x v) sin + k (k.v)(1 - cos)
          const dot = kx * vx + ky * vy + kz * vz;
          const rx = vx * cs + (ky * vz - kz * vy) * sn + kx * dot * (1 - cs), ry = vy * cs + (kz * vx - kx * vz) * sn + ky * dot * (1 - cs), rz = vz * cs + (kx * vy - ky * vx) * sn + kz * dot * (1 - cs);
          P[i] = X + rx * s; P[i + 1] = y + ry * s; P[i + 2] = Z + rz * s;
        }
      }
      A.mesh.geometry.attributes.position.needsUpdate = true;
      if (A.t > 1.8) { grp.remove(A.mesh); A.mesh.geometry.dispose(); falling.splice(f, 1); }
    }
  }

  function rebuildPatch(o) {
    const L = o.layout, S = L.stride, tris = [];
    if (o.patch) for (let t = 0; t < o.patch.n; t++) if (!o.patch.dead[t]) tris.push(o.patch.readTri(t));
    for (const t of o.pending) tris.push(t);
    o.pending = [];
    const g = new THREE.BufferGeometry(), n = tris.length * 3;
    for (const [name, s, off] of L.list) {
      const a = new Float32Array(n * s);
      for (let i = 0; i < tris.length; i++) for (let k = 0; k < 3; k++) for (let j = 0; j < s; j++) a[(i * 3 + k) * s + j] = tris[i][k * S + off + j];
      g.setAttribute(name, new THREE.BufferAttribute(a, s));
    }
    g.computeBoundingSphere(); g.computeBoundingBox();
    let mesh = o.patch?.mesh;
    if (!mesh) {
      mesh = new THREE.Mesh(g, o.mesh.material); mesh.name = 'boom-patch'; mesh.castShadow = o.mesh.castShadow; mesh.receiveShadow = o.mesh.receiveShadow;
      o.mesh.add(mesh); mesh.updateMatrixWorld(true); cands.push(mesh);
    } else { const old = mesh.geometry; mesh.geometry = g; old.dispose(); }
    mesh.material = o.mesh.material;
    o.patch = new Carvable(mesh, L, o).finish();
    carvs.set(mesh, o.patch);
  }


  // ---- per frame (player.js calls this last, after the camera is placed)
    function update(dt) {
    clock += dt;
    if (!scene) { let p = rig; while (p.parent) p = p.parent; if (p.isScene) { scene = p; scene.add(grp); fx = createLocalFX({ scene, camera }); rubble = new Rubble(CFG.rubbleCap, heightAt); dust = new Pool(MOBILE ? 260 : 600, true); grp.add(...rubble.parts.map(r => r.mesh), dust.points); } }
    if (window.toolkit && !window.toolkit.rocket) window.toolkit.rocket = api;
    touchButtons();
    if (shadowForce > 0 && --shadowForce === 0) { const sh = window.toolkit?.shadows; if (sh?.info) sh.info.force = false; }
    for (let i = warmMeshes.length - 1; i >= 0; i--) if (--warmMeshes[i][1] <= 0) { const [w] = warmMeshes[i]; grp.remove(w); w.geometry.dispose(); warmMeshes.splice(i, 1); }
    // index the meshes around a few ms at a time while the launcher is out
    if (equipped && warmList.length) {
      const t0 = performance.now();
      while (warmList.length && performance.now() - t0 < CFG.buildMs) { const c = carvOf(warmList[0]); if (!c || c.ready) { warmList.shift(); continue; } c.step(CFG.buildMs - (performance.now() - t0)); }
    } else if (equipped && warmRecs.length && !jobs.length) {
      const t0 = performance.now();
      while (warmRecs.length && performance.now() - t0 < CFG.buildMs) { const r = warmRecs.pop(); if (!r._boom && r.top > r.base) r._boom = { init: standing(r), top: r.top, pal: [] }; }
    }
    cool = Math.max(0, cool - dt);
    if (tipT > 0 && (tipT -= dt) <= 0) tip.classList.remove('on');
    const show = equipped && !st.riding;
    cross.classList.toggle('on', show);

    // the launcher on the right shoulder, pointing where the camera aims
    launcher.visible = show && st.camDist > 1.2;
    if (show) {
      const y = st.yaw, fx_ = -Math.sin(y), fz = -Math.cos(y), rx = -fz, rz = fx_;
      launcher.position.set(pos.x + rx * 0.25 + fx_ * 0.08, pos.y + 1.47, pos.z + rz * 0.25 + fz * 0.08);
      launcher.rotation.set(Math.max(-0.9, Math.min(0.7, st.camPitch * 0.9 + 0.04)), y, 0, 'YXZ');
    }

    // rockets
    runJobs();
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      if (r.epoch !== epoch) { // something blew up meanwhile: look again from here
        const here = r.o.clone().addScaledVector(r.dir, r.s), h = cast(here, r.dir, CFG.range - r.s);
        h.t += r.s; r.hit = h; r.epoch = epoch;
      }
      r.v = Math.min(CFG.speed, r.v + 180 * dt);
      r.s += r.v * dt;
      const done = r.s >= r.hit.t;
      if (done) r.s = r.hit.t;
      r.mesh.position.copy(r.o).addScaledVector(r.dir, r.s);
      r.trail?.update(dt);
      if (done || r.s >= CFG.range) {
        grp.remove(r.mesh); r.mesh.geometry.dispose(); r.trail?.stop(); rockets.splice(i, 1);
        if (r.hit.hit) {
          const p = r.o.clone().addScaledVector(r.dir, r.hit.t - 0.15);
          epoch++; explode(p, { normal: r.dir.clone().negate(), mesh: r.hit.mesh });
        }
      }
    }
    rubble?.update(dt); updateFalling(dt);
    if (dust) { dust.update(dt, (window.toolkit?.renderer?.domElement?.height || innerHeight * devicePixelRatio) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))); }
    stats.rubble = rubble?.count ?? 0;
    // the camera: over the right shoulder while aiming, and shake
    aimBlend += ((show ? 1 : 0) - aimBlend) * Math.min(1, dt * 8);
    if (aimBlend > 0.002) {
      right.set(1, 0, 0).applyQuaternion(camera.quaternion);
      camera.position.addScaledVector(right, 0.62 * aimBlend).addScaledVector(up, 0.12 * aimBlend);
    }
    if (fxMod && fxKind === 'local' && scene) { // rocket-fx.js arrived: switch to it
      try { const f = fxMod.createRocketFX({ THREE, scene, camera, heightAt }); fx?.dispose(); fx = f; fxKind = 'rocket-fx'; } catch (e) { console.warn('rocket-fx failed, keeping the stand-in', e); fxKind = 'local-forced'; }
    }
    fx?.update(dt);
    stats.particles = fx?.particles ?? 0; stats.fx = fxKind;
  }

  const api = {
    get equipped() { return equipped; }, equip, update, stats, cfg: CFG,
    fire: () => fireRocket(),
    aim: (x, y, z) => fireRocket(new THREE.Vector3(x, y, z)), // fire at a world point
    cast: (o, d, t = CFG.range) => cast(o, d.clone().normalize(), t),
    rockets, get rubble() { return rubble; },
  };
  return api;
}
