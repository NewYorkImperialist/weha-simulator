// grass.js: real grass blades and fallen leaves round the player, and the turf mask the ground shader shares.
//
// Ported in spirit from Stanford Simulator's nature.js grass (Matthew Yu, used with permission): painted dabs, not
// hairs. Each blade is one opaque, leaf-shaped ribbon (5 vertices, no texture, no discard) turned to the eye, and its
// colour is the ground's own (the painted canvas plus terrain.js TURF), so the ground between blades is the same
// paint and only silhouettes, shaded roots and lit tips read as strokes. Past the blades the ground carries on in the
// same colour, so the ring fades out by shrinking, with no visible edge.
//
// Where: the turf mask (1 px per metre over the map) says where grass may grow: everywhere open, minus buildings,
// water, paved areas and anything low a landmark builds over the ground (statue plinths, porches, steps: scanned from
// the landmark meshes). Roads, curbs, sidewalks and footways come from the same distance field the terrain shader
// draws them with (roads.js surfaceField), so blades stop exactly at the painted edges. Kept lawns (OSM grass, parks,
// pitches) are mown short in stripes; yards are a little longer; the unmown strip along a wall, a curb or a walk is
// shaggier. The mask's other channels: g = leaf litter (from the trees, ground.litter), b = mown, a = stripe angle.
//
// Streaming: blades are placed on the CPU in 8 m chunks (jittered grid, exact heightAt, so roots sit on the drawn
// surface) in a window that follows the player and leans ahead of the view. Chunks are cached; a few are built per
// frame; the live ones are packed into one InstancedBufferGeometry (one draw call). The vertex shader drops whole
// blades by rank toward the rim and shrinks the rest to nothing, so the ring has no edge.
//
// Leaves: under the trees some instances are fallen leaves instead (flat, lying in the grass, in the litter colours).
// The ground shader adds a crisp carpet of leaf flecks under the same litter (terrain.js leafFleck).
//
// Tiers: desktop 6 x 6 chunks, a blade per ~0.165 m, fade to 22 m; phones 4 x 4 chunks, a blade per ~0.2 m (wider),
// fade to 14 m, shorter blades. ?grass=0 turns it off, ?grass=low|high forces a tier.
import * as THREE from 'three';
import { U, LIGHT, FOG, palette } from './look.js';
import { TURF, leafColors } from './terrain.js';
import { rng, toPts } from './geom.js';

const TIERS = {
  high: { chunks: 6, spacing: 0.165, fade: 22, ahead: 9, perFrame: 3, height: 1, width: 1 },
  low: { chunks: 4, spacing: 0.2, fade: 14, ahead: 6, perFrame: 2, height: 0.85, width: 1.35 },
};
const CH = 8; // chunk size, m
const FLOATS = 8; // per instance: root x, y, z, h (m; < 0 = a fallen leaf, -size) | 4 randoms (the last is the rank)

// ---- the turf mask ---------------------------------------------------------------------------------------------------
// Low, up-facing landmark triangles (plinths, porches, steps, plaza decks) as flat [ax, az, bx, bz, cx, cz, ...], for the
// turf mask to keep grass off. The streamed town scans its landmarks once and hands each tile this list.
export function landmarkLowTris(landmarks, heightAt) {
  const g = landmarkLowTrisSteps(landmarks, heightAt); for (;;) { const r = g.next(); if (r.done) return r.value; }
}
// the same, yielding 'g-lowtris' every ~20k triangles (a tile's landmarks: up to ~20 ms in one step)
export function* landmarkLowTrisSteps(landmarks, heightAt) {
  const out = [];
  yield* lowTrisOf(landmarks, heightAt, (ax, az, bx, bz, dx, dz) => out.push(ax, az, bx, bz, dx, dz));
  return Float32Array.from(out);
}
// every flat-ish landmark triangle within ~1.3 m of the ground: cb(ax, az, bx, bz, dx, dz) in world metres. The same
// arithmetic, in the same order, as Vector3 fromBufferAttribute / applyMatrix4 / subVectors / cross / length, on the raw
// arrays (the Center's ~0.5M triangles: ~0.6 s through Vector3 methods, a fraction of that here)
function* lowTrisOf(landmarks, heightAt, cb) {
  landmarks.updateMatrixWorld(true);
  const P = new Float64Array(9), meshes = [];
  landmarks.traverse(o => meshes.push(o));
  let work = 0;
  for (const o of meshes) {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.position) continue;
    const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count, r = o.matrixWorld.elements;
    const raw = !pos.isInterleavedBufferAttribute && !pos.normalized && pos.itemSize === 3 ? pos.array : null, I = idx?.array;
    const put = (i, q) => {
      let x, y, z;
      if (raw) { x = raw[i * 3]; y = raw[i * 3 + 1]; z = raw[i * 3 + 2]; } else { x = pos.getX(i); y = pos.getY(i); z = pos.getZ(i); }
      const s = 1 / (r[3] * x + r[7] * y + r[11] * z + r[15]);
      P[q] = (r[0] * x + r[4] * y + r[8] * z + r[12]) * s; P[q + 1] = (r[1] * x + r[5] * y + r[9] * z + r[13]) * s; P[q + 2] = (r[2] * x + r[6] * y + r[10] * z + r[14]) * s;
    };
    for (let k = 0; k + 2 < n; k += 3) {
      if (k && k % 60000 === 0) yield 'g-lowtris'; // (a merged batch can be ~100k triangles)
      put(idx ? I[k] : k, 0); put(idx ? I[k + 1] : k + 1, 3); put(idx ? I[k + 2] : k + 2, 6);
      const e1x = P[3] - P[0], e1y = P[4] - P[1], e1z = P[5] - P[2], e2x = P[6] - P[0], e2y = P[7] - P[1], e2z = P[8] - P[2];
      const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
      const L = Math.sqrt(nx * nx + ny * ny + nz * nz); if (L < 1e-6 || Math.abs(ny) / L < 0.6) continue; // flat-ish faces only
      const cx = (P[0] + P[3] + P[6]) / 3, cz = (P[2] + P[5] + P[8]) / 3, y = (P[1] + P[4] + P[7]) / 3 - heightAt(cx, cz);
      if (y < -0.25 || y > 1.3) continue; // buried, or clear of the blades
      cb(P[0], P[2], P[3], P[5], P[6], P[8]);
    }
    if ((work += n / 3) > 20000) { work = 0; yield 'g-lowtris'; }
  }
}

// The litter channel's soft spots, one per tree, into a context in world metres ('lighter': they add up). world: each
// tree's jitter from its own seed (the streamed town paints a neighbour's trees by a seam exactly as their own tile does).
const drainG = g => { for (;;) { const r = g.next(); if (r.done) return r.value; } };
function* litterSpots(c, items, world) {
  const shared = rng(11);
  let nl = 0;
  for (const t of items) {
    if ((++nl & 255) === 0) yield 'g-litter';
    const lr = world ? rng((Math.imul(Math.round(t.x * 10), 73856093) ^ Math.imul(Math.round(t.z * 10), 19349663) ^ 0x7a11) >>> 0) : shared;
    const r = t.r * (t.conifer ? 0.9 : 1.35), k = t.conifer ? 0.25 : 0.55 + 0.3 * lr(), x = t.x + 0.6 * lr(), z = t.z + 0.3 * lr();
    if (t.ghost) continue; // (trees.js: a tree taken off a sports field; its random numbers drawn all the same)
    const g = c.createRadialGradient(x, z, 0, x, z, r);
    g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(0.55, `rgba(255,255,255,${k * 0.6})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(x - r, z - r, 2 * r, 2 * r);
  }
}

function* turfMaskSteps({ data, field, ground, landmarks, lowTris, heightAt, world = false }) {
  const t0 = performance.now();
  const W = Math.ceil(field.W), D = Math.ceil(field.D), x0 = field.x0, z0 = field.z0, N = W * D;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = D;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.setTransform(1, 0, 0, 1, -x0, -z0); // world metres
  const path = rings => { c.beginPath(); for (const r of rings) { const p = toPts(r); c.moveTo(p[0][0], p[0][1]); for (const q of p) c.lineTo(q[0], q[1]); c.closePath(); } };
  // (generators: the streamed town spreads a tile's mask over frames; the default route drains them at once)
  const STRIP = 96; // rows per getImageData read (a few ms each)
  const read = function* (ch, a = new Uint8Array(N)) { for (let y = 0; y < D; y += STRIP) { const h = Math.min(STRIP, D - y), px = c.getImageData(0, y, W, h).data, o = y * W; for (let k = 0, n = W * h; k < n; k++) a[o + k] = px[k * 4 + ch]; yield 'g-read'; } return a; };
  const clear = col => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = col; c.fillRect(0, 0, W, D); c.restore(); };

  // r: grass may grow
  clear('#fff');
  c.fillStyle = c.strokeStyle = '#000'; c.lineWidth = 0.7; c.lineJoin = 'round';
  { let n = 0; for (const b of data.buildings || []) { path(b.rings); c.fill('evenodd'); c.stroke(); if ((++n & 127) === 0) yield 'g-houses'; } }
  for (const a of data.areas || []) if (a.k === 'water' || a.k === 'paving') { path(a.rings); c.fill('evenodd'); }
  c.fillStyle = '#fff';
  for (const a of data.areas || []) if (a.k === 'island') { path(a.rings); c.fill('evenodd'); } // (planted islands in a lot)
  c.fillStyle = '#000';
  for (const a of data.areas || []) if (a.k === 'pool' || a.k === 'court') { path(a.rings); c.fill('evenodd'); c.stroke(); } // (pools-courts.js; the stroke: the coping)
  // low landmark surfaces: anything facing up within ~1.3 m of the ground (plinths, porches, steps, plaza decks)
  let stamped = 0;
  if (lowTris) {
    yield 'g-buildings';
    c.lineWidth = 0.35;
    const X1 = x0 + W + 2, Z1 = z0 + D + 2, t = lowTris, mine = [];
    for (let k = 0; k + 5 < t.length; k += 6) {
      if (Math.max(t[k], t[k + 2], t[k + 4]) < x0 - 2 || Math.min(t[k], t[k + 2], t[k + 4]) > X1 || Math.max(t[k + 1], t[k + 3], t[k + 5]) < z0 - 2 || Math.min(t[k + 1], t[k + 3], t[k + 5]) > Z1) continue;
      mine.push(k);
    }
    for (let q = 0; q < mine.length; q += 1500) {
      yield 'g-low';
      c.beginPath();
      for (const k of mine.slice(q, q + 1500)) { c.moveTo(t[k], t[k + 1]); c.lineTo(t[k + 2], t[k + 3]); c.lineTo(t[k + 4], t[k + 5]); c.closePath(); stamped++; }
      c.fill(); c.stroke();
    }
  } else if (landmarks) {
    c.lineWidth = 0.35; c.beginPath();
    yield* lowTrisOf(landmarks, heightAt, (ax, az, bx, bz, dx, dz) => { c.moveTo(ax, az); c.lineTo(bx, bz); c.lineTo(dx, dz); c.closePath(); stamped++; });
    c.fill(); c.stroke();
  }
  yield 'g-r-paint';
  const R = yield* read(0);

  // g: leaf litter under the trees (broadleaf thick, conifers a few needles), drifting a little downwind
  clear('#000');
  c.globalCompositeOperation = 'lighter';
  yield* litterSpots(c, ground.litterItems || [], world);
  for (const a of data.areas || []) if (a.k === 'wood') { c.fillStyle = 'rgba(255,255,255,0.45)'; path(a.rings); c.fill('evenodd'); }
  c.globalCompositeOperation = 'source-over';
  yield 'g-litter';
  const G = yield* read(1);

  // b: mown, a: stripe angle (each kept lawn striped along its longest side)
  clear('#000');
  const A = new Uint8Array(N);
  const B = new Uint8Array(N);
  const keep = (data.areas || []).filter(a => a.k === 'grass' || a.k === 'park' || a.k === 'pitch');
  keep.forEach((a, i) => {
    const p = toPts(a.rings[0]); let best = 0, ang = 0;
    for (let k = 0; k + 1 < p.length; k++) { const dx = p[k + 1][0] - p[k][0], dz = p[k + 1][1] - p[k][1], L = dx * dx + dz * dz; if (L > best) { best = L; ang = Math.atan2(dz, dx); } }
    // stripes run along the side, so they repeat across it: the stripe normal is the side's perpendicular
    let an = (ang + Math.PI / 2) % Math.PI; if (an < 0) an += Math.PI;
    const v = 1 + Math.round(an / Math.PI * 254);
    c.fillStyle = `rgb(${i % 256},${v},255)`; path(a.rings); c.fill('evenodd');
  });
  yield 'g-stripes';
  yield* read(2, B); yield* read(1, A);

  const u8 = new Uint8Array(N * 4);
  for (let y = 0; y < D; y += STRIP) {
    for (let k = y * W, e = Math.min(D, y + STRIP) * W; k < e; k++) { u8[k * 4] = R[k]; u8[k * 4 + 1] = G[k]; u8[k * 4 + 2] = B[k]; u8[k * 4 + 3] = A[k]; }
    yield 'g-pack';
  }
  const tex = new THREE.DataTexture(u8, W, D, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const at = (arr, x, z) => { const i = Math.floor(x - x0), j = Math.floor(z - z0); return i < 0 || j < 0 || i >= W || j >= D ? 0 : arr[j * W + i]; };
  const bil = (arr, x, z) => {
    const gx = x - x0 - 0.5, gz = z - z0 - 0.5, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    if (i < 0 || j < 0 || i >= W - 1 || j >= D - 1) return 0;
    const k = j * W + i;
    return ((arr[k] * (1 - u) + arr[k + 1] * u) * (1 - v) + (arr[k + W] * (1 - u) + arr[k + W + 1] * u) * v) / 255;
  };
  // addLitter(items, renderer): a neighbour tile's trees by the seam add their spots here too (the streamed town; their
  // tile was built after this one). Returns the [x0, z0, x1, z1] it touched, or null.
  const addLitter = (items, renderer) => {
    let bx0 = Infinity, bz0 = Infinity, bx1 = -Infinity, bz1 = -Infinity;
    for (const t of items) { const r = t.r * 1.4 + 1; bx0 = Math.min(bx0, t.x - r); bz0 = Math.min(bz0, t.z - r); bx1 = Math.max(bx1, t.x + r); bz1 = Math.max(bz1, t.z + r); }
    const i0 = Math.max(0, Math.floor(bx0 - x0)), j0 = Math.max(0, Math.floor(bz0 - z0)), i1 = Math.min(W, Math.ceil(bx1 - x0)), j1 = Math.min(D, Math.ceil(bz1 - z0));
    if (i1 <= i0 || j1 <= j0) return null;
    const w = i1 - i0, h = j1 - j0, cv2 = document.createElement('canvas'); cv2.width = w; cv2.height = h;
    const c2 = cv2.getContext('2d', { willReadFrequently: true });
    c2.fillStyle = '#000'; c2.fillRect(0, 0, w, h); // (opaque black first, as the mask's own canvas: 'lighter' then adds the spots' values)
    c2.setTransform(1, 0, 0, 1, -(x0 + i0), -(z0 + j0)); c2.globalCompositeOperation = 'lighter';
    drainG(litterSpots(c2, items, true));
    const px = c2.getImageData(0, 0, w, h).data, sub = new Uint8Array(w * h * 4);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (j0 + j) * W + i0 + i, q = (j * w + i) * 4, g = Math.min(255, G[k] + px[q + 1]);
      G[k] = g; u8[k * 4 + 1] = g; sub[q] = u8[k * 4]; sub[q + 1] = g; sub[q + 2] = u8[k * 4 + 2]; sub[q + 3] = u8[k * 4 + 3];
    }
    const st = new THREE.DataTexture(sub, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
    st.needsUpdate = true;
    renderer.copyTextureToTexture(st, tex, null, new THREE.Vector2(i0, j0)); st.dispose();
    return [x0 + i0, z0 + j0, x0 + i1, z0 + j1];
  };
  return { tex, rect: new THREE.Vector4(x0, z0, W, D), grow: (x, z) => bil(R, x, z), litter: (x, z) => bil(G, x, z), mown: (x, z) => at(B, x, z) / 255, addLitter, stamped, ms: Math.round(performance.now() - t0) };
}

// CPU reading of roads.js's surface field (the same bytes the terrain shader samples): how far a point is from the
// nearest hard surface the shader paints (negative = on it), for the blades to stop where the paint does.
function hardEdge(sf) {
  const img = sf.tex.image, d8 = img.data, nx = img.width, nz = img.height, { x: fx, y: fz, z: fw, w: fd } = sf.rect;
  const sx = nx / fw, sz = nz / fd;
  return (x, z) => {
    const gx = (x - fx) * sx - 0.5, gz = (z - fz) * sz - 0.5, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return 9;
    const k = (j * nx + i) * 4, K = k + nx * 4;
    const ch = c => ((d8[k + c] * (1 - u) + d8[k + 4 + c] * u) * (1 - v) + (d8[K + c] * (1 - u) + d8[K + 4 + c] * u) * v) / 255 * 16 - 6;
    const dR = ch(0), dW = ch(1), dP = ch(2), cls = Math.round(d8[k + 3] / 85);
    let e = Math.min(dR - (cls >= 1 ? 0.42 : 0), dW, dP); // the road (and the back of its curb), footways, paved lots
    if (cls >= 2) e = Math.min(e, dR - (cls >= 3 ? 4.4 : 2.6)); // downtown sidewalk
    else if (cls === 1 && dW > 3.75) e = Math.min(e, Math.abs(dR - 2.75) - 0.7); // residential walk behind the tree lawn
    return e;
  };
}

// ---- the blades ------------------------------------------------------------------------------------------------------
function bladeMaterial(groundTex, mask, tier) {
  const leaves = leafColors();
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      ...U, uMap: { value: groundTex }, uRect: { value: mask.rect }, uMapRect: { value: groundTex.userData.rect || mask.rect }, uTurf: { value: mask.tex }, uLeaf: { value: leaves },
      uTime: { value: 0 }, uFocus: { value: new THREE.Vector3() }, uFade: { value: tier.fade }, uHeight: { value: tier.height }, uWidth: { value: tier.width },
      uBack: { value: 0.7 },
    },
    vertexShader: /* glsl */`
      uniform sampler2D uMap, uTurf; uniform vec4 uRect, uMapRect; uniform vec3 uFocus, uSunDir; uniform float uTime, uFade, uHeight, uWidth;
      attribute vec4 aRoot, aRand;
      varying vec3 vWorld, vCol; varying float vTip, vLeaf;
      ${TURF}
      void main() {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // a dropped blade: all its vertices off-screen
        vec3 root = aRoot.xyz;
        float dF = distance(root.xz, uFocus.xz), dC = distance(root, cameraPosition);
        // whole blades drop out by rank toward the rim; the rest shrink to nothing at the fade radius
        float keep = 1.0 - 0.65 * smoothstep(uFade * 0.22, uFade * 0.95, dF);
        if (aRand.w > keep) return;
        float grow = 1.0 - smoothstep(uFade * 0.72, uFade, dF);
        if (grow <= 0.0) return;
        vec4 cp = projectionMatrix * (viewMatrix * vec4(root, 1.0));
        if (cp.w < -0.6 || abs(cp.x) > cp.w + 0.8 || cp.y > cp.w + 0.8 || cp.y < -cp.w - 0.8) return;
        vec2 uv = (root.xz - uRect.xy) / uRect.zw;
        vec4 T = texture2D(uTurf, uv); T.a = texelFetch(uTurf, ivec2(uv * uRect.zw), 0).a;
        vec2 mv = (root.xz - uMapRect.xy) / uMapRect.zw;
        vec3 ground = texture2D(uMap, vec2(mv.x, 1.0 - mv.y)).rgb * turfMod(root.xz, T, 1.0);
        float y = position.y, x = position.x;
        vec3 wp;
        if (aRoot.w < 0.0) {
          // a fallen leaf lying in the grass: flat, turned at random, slightly cupped
          float s = -aRoot.w * grow * smoothstep(0.6, 1.8, dC), an = aRand.x * 6.2832; // (none in the lens)
          vec2 a = vec2(cos(an), sin(an)), b = vec2(-a.y, a.x);
          float lx = y < 0.01 ? 0.0 : x * 1.4;          // the dab's flat base pinched to a point: a kite, a leaf
          vec2 o = a * (y - 0.45) * s + b * lx * s;
          wp = root + vec3(o.x, 0.015 + aRand.z * 0.05 + abs(lx) * s * 0.3, o.y); // cupped, resting on the blades
          int ci = int(aRand.y * 4.99); vec3 lc = uLeaf[0];
          for (int j = 1; j < 5; j++) if (j == ci) lc = uLeaf[j];
          vCol = lc * (0.85 + 0.3 * aRand.z) * (0.9 + 0.2 * y); vTip = 0.0; vLeaf = 1.0;
        } else {
          float h = aRoot.w * uHeight * grow * smoothstep(0.4, 1.6, dC); // no giant blades in the lens
          // lean: mostly downwind, each clump its own way, swaying in slow gusts
          float g = tNoise(vec2(dot(root.xz, TURF_WIND) * 0.12 - uTime * 0.45, dot(root.xz, vec2(-TURF_WIND.y, TURF_WIND.x)) * 0.05));
          float ca = tNoise(root.xz * 1.7) * 6.2832;
          vec2 ld = normalize(TURF_WIND * 1.2 + vec2(cos(ca), sin(ca)) * 0.8 + (aRand.xz - 0.5) * 0.7);
          if (T.b > 0.3) { // mown stripes: the mower lays each pass the other way
            float an = T.a * 3.14159265; vec2 sd = vec2(cos(an), sin(an)), al = vec2(-sd.y, sd.x);
            ld = normalize(mix(ld, al * sign(sin(dot(root.xz, sd) * 1.745)) + (aRand.xz - 0.5) * 0.5, T.b * 0.75));
          }
          float th = 0.35 + 0.5 * aRand.y + 0.55 * smoothstep(0.45, 0.8, g) + 0.08 * sin(uTime * 2.1 + aRand.x * 6.28 + root.x * 0.3);
          vec3 L3 = vec3(ld.x, 0.0, ld.y), up = vec3(0.0, 1.0, 0.0);
          float a1 = th * (0.35 + 0.65 * y), a2 = th * (0.35 + 1.3 * y);
          wp = root + (L3 * sin(a1) + up * cos(a1)) * (h * y);
          // a ribbon turned to the eye round its own spine, then twisted a little so neighbours differ
          vec3 Tg = normalize(L3 * sin(a2) + up * cos(a2)), V = normalize(cameraPosition - wp), side = cross(Tg, V);
          float sl = length(side); side = sl > 0.08 ? side / sl : vec3(ld.y, 0.0, -ld.x);
          float tw = (aRand.x - 0.5) * 1.2; side = side * cos(tw) + cross(side, Tg) * sin(tw);
          float w = (0.034 + 0.03 * aRand.z) * uWidth * (1.0 + 0.06 * max(dC - 4.0, 0.0)) * mix(1.0, 1.3, step(0.2, h)); // far blades are fewer, wider touches
          wp += side * (x * w);
          // colour: the ground's own at the root, a darker shaded root, tips that catch the light step lighter and gold
          float catchL = smoothstep(0.45, 0.9, aRand.y * 0.6 + g * 0.5 + tNoise(root.xz * 0.3 + 60.0) * 0.4);
          vec3 root_ = ground * vec3(0.66, 0.7, 0.74), tip = ground * mix(vec3(1.04, 1.03, 0.94), vec3(1.2, 1.12, 0.82), catchL);
          vCol = y < 0.4 ? mix(root_, ground, y / 0.4) : mix(ground, tip, (y - 0.4) / 0.6);
          vTip = y * catchL; vLeaf = 0.0;
        }
        vWorld = wp;
        gl_Position = projectionMatrix * (viewMatrix * vec4(wp, 1.0));
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform float uBack;
      varying vec3 vWorld, vCol; varying float vTip, vLeaf;
      void main() {
        vec3 n = vec3(0.0, 1.0, 0.0);
        float lit = sunShadow(vWorld, n);
        vec3 col = twoTone(vCol, n, lit);
        // looking toward the low sun, the upper blade glows (translucency), and blooms a little
        vec3 v = normalize(vWorld - cameraPosition);
        float fwd = max(dot(v, uSunDir), 0.0);
        col *= 1.0 + uBack * vTip * lit * fwd * fwd * vec3(1.25, 1.05, 0.55);
        gl_FragColor = vec4(fog(col, vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

function bladeGeometry() {
  // [height, half-width]: a leaf-shaped dab (wide body, pointed tip); 5 vertices, 3 triangles
  const pos = [-0.5, 0, 0, 0.5, 0, 0, -0.38, 0.45, 0, 0.38, 0.45, 0, 0, 1, 0];
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  return g;
}

// buildGrass({ data, field, ground, landmarks, mobile }) -> { mesh, update(dt, focus, camera), info }
// The streamed town builds one per tile: field = the tile's rect (x0, z0, W, D, heightAt), rect = that rect as
// [x0, z0, x1, z1] (only chunks inside it grow here; tile edges are multiples of the 8 m chunk), lowTris = the
// landmark footprints (landmarkLowTris), clock = a shared { value } for the wind (so neighbours sway together),
// lazy = make the blade buffer only when the player first comes near, quiet = no window.__grass.
const drain = drainG;
export const buildGrass = opts => drain(grassSteps(opts));
// avoid(x0, z0, x1, z1): optional, for a chunk's box a test (x, z) -> true where no blade may stand (or null): the
// streamed town's ring road ribbons past the town line (town-ring.js roadsIn), which its turf mask knows nothing of
export function* grassSteps({ data, field, ground, landmarks, mobile, rect = null, lowTris = null, clock = null, lazy = false, quiet = false, avoid = null }) {
  const q = new URLSearchParams(location.search).get('grass');
  const info = { on: q !== '0', tier: q === 'low' || q === 'high' ? q : mobile ? 'low' : 'high', blades: 0, leaves: 0, chunks: 0, built: 0 };
  const group = new THREE.Group();
  if (!info.on) return { mesh: group, update() {}, info };
  const tier = TIERS[info.tier], { heightAt } = field;
  const mask = yield* turfMaskSteps({ data, field, ground, landmarks, lowTris, heightAt, world: !!rect });
  info.maskMs = mask.ms; info.stamped = mask.stamped;
  const tm = ground.texture.userData.terrainMaterial;
  if (tm) { tm.uniforms.uTurf.value = mask.tex; tm.uniforms.uTurfOn.value = 1; }
  const edge = hardEdge(ground.texture.userData.surface);

  // one chunk: a jittered grid of candidates, kept where grass grows; returns packed instance floats
  const cand = Math.round(CH / tier.spacing), cell = CH / cand;
  const buildChunk = (ci, cj) => {
    const r = rng((ci * 73856093) ^ (cj * 19349663) ^ 0x5bd1e995), out = [];
    const X0 = ci * CH, Z0 = cj * CH, away = avoid?.(X0, Z0, X0 + CH, Z0 + CH);
    for (let j = 0; j < cand; j++) for (let i = 0; i < cand; i++) {
      const x = X0 + (i + 0.1 + r() * 0.8) * cell, z = Z0 + (j + 0.1 + r() * 0.8) * cell;
      const r0 = r(), r1 = r(), r2 = r(), r3 = r(), r4 = r();
      const g = mask.grow(x, z); if (g < 0.5 + (r4 - 0.5) * 0.3) continue;
      const e = edge(x, z); if (e < 0.06 + r4 * 0.1) continue;
      if (away && away(x, z)) continue;
      const lit = mask.litter(x, z), mown = mask.mown(x, z);
      if (lit > 0.08 && r0 < lit * 0.16) { // a fallen leaf instead of a blade
        out.push(x, heightAt(x, z), z, -(0.07 + 0.06 * r1), r2, r3, r1, r4); continue;
      }
      // height: kept lawn short, yards longer; a shaggy unmown strip along walls, curbs and walks; clumps and the odd weed
      const wall = 1 - Math.min(1, (g - 0.5) * 2.2), fringe = Math.max(1 - (e - 0.06) / 0.35, wall);
      let h = (0.15 + 0.08 * r1) * (1 - 0.25 * mown);
      h *= 0.7 + 0.6 * clump(x, z);
      h = Math.max(h, h * (1 - fringe) + (0.22 + 0.14 * r1) * fringe);
      if (r2 < 0.012 * (1 - mown)) h = 0.3 + 0.2 * r1;
      h *= 1 - 0.35 * Math.min(1, lit * 1.5);
      out.push(x, heightAt(x, z), z, h, r2, r1, r3, r4);
    }
    return new Float32Array(out);
  };
  const clump = (x, z) => { // cheap value noise, ~0.7 m clumps
    const X = x / 0.7, Z = z / 0.7, i = Math.floor(X), j = Math.floor(Z), u = X - i, v = Z - j;
    const H = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    return (H(i, j) * (1 - su) + H(i + 1, j) * su) * (1 - sv) + (H(i, j + 1) * (1 - su) + H(i + 1, j + 1) * su) * sv;
  };

  let geo = null, mat = null, buf = null, aRoot = null, mesh = null;
  const make = () => {
    geo = bladeGeometry(); mat = bladeMaterial(ground.texture, mask, tier);
    if (clock) mat.uniforms.uTime = clock;
    // one buffer for the most the window can hold (three.js reads an instanced buffer's size once, at its first draw)
    const cap = tier.chunks * tier.chunks * cand * cand; buf = new Float32Array(cap * FLOATS);
    const ib = new THREE.InstancedInterleavedBuffer(buf, FLOATS, 1); ib.setUsage(THREE.DynamicDrawUsage);
    aRoot = new THREE.InterleavedBufferAttribute(ib, 4, 0); const aRand = new THREE.InterleavedBufferAttribute(ib, 4, 4);
    geo.setAttribute('aRoot', aRoot); geo.setAttribute('aRand', aRand);
    geo.instanceCount = 0;
    mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = -1; // drawn early: the ground and walls behind it fail the depth test
    group.add(mesh);
  };
  if (!lazy) make();
  const inRect = (i, j) => !rect || (i * CH >= rect[0] && i * CH < rect[2] && j * CH >= rect[1] && j * CH < rect[3]);

  const cache = new Map(), MAXCACHE = tier.chunks * tier.chunks * 3;
  let want = '', live = [], pending = [];
  const look = new THREE.Vector3();
  const pack = () => {
    let n = 0, o = 0, leaves = 0;
    for (const k of live) { const a = cache.get(k); buf.set(a, o); n += a.length / FLOATS; for (let i = 3; i < a.length; i += FLOATS) if (a[i] < 0) leaves++; o += a.length; }
    geo.instanceCount = n; aRoot.data.needsUpdate = true;
    aRoot.data.updateRanges.length = 0; aRoot.data.addUpdateRange(0, o);
    info.blades = n - leaves; info.leaves = leaves; info.chunks = live.length;
  };
  const update = (dt, focus, camera) => {
    camera.getWorldDirection(look); look.y = 0; look.normalize();
    const cx = focus.x + look.x * tier.ahead, cz = focus.z + look.z * tier.ahead, half = tier.chunks / 2;
    const i0 = Math.round(cx / CH - half), j0 = Math.round(cz / CH - half), key = `${i0},${j0}`;
    if (rect) { // a tile: idle (and hidden) while the window is clear of it
      const near = (i0 + tier.chunks) * CH > rect[0] && i0 * CH < rect[2] && (j0 + tier.chunks) * CH > rect[1] && j0 * CH < rect[3];
      if (mesh) mesh.visible = near;
      if (!near) return;
      if (!mesh) make();
    }
    if (!clock) mat.uniforms.uTime.value += dt;
    mat.uniforms.uFocus.value.copy(focus);
    if (key !== want) {
      want = key; pending = [];
      for (let j = j0; j < j0 + tier.chunks; j++) for (let i = i0; i < i0 + tier.chunks; i++) if (inRect(i, j)) pending.push([i, j]);
      // nearest the player first
      pending.sort((a, b) => Math.hypot((a[0] + 0.5) * CH - focus.x, (a[1] + 0.5) * CH - focus.z) - Math.hypot((b[0] + 0.5) * CH - focus.x, (b[1] + 0.5) * CH - focus.z));
    }
    if (!pending.length) return;
    let made = 0;
    const first = live.length === 0 && !lazy; // the first fill builds everything at once (load time)
    while (pending.length && (first || made < tier.perFrame)) {
      const [i, j] = pending[0], k = `${i},${j}`;
      if (!cache.has(k)) { cache.set(k, buildChunk(i, j)); made++; info.built++; }
      pending.shift();
    }
    if (pending.length && !first) return; // swap in the new set only once it is complete (no holes)
    const [I0, J0] = want.split(',').map(Number);
    live = [];
    for (let j = J0; j < J0 + tier.chunks; j++) for (let i = I0; i < I0 + tier.chunks; i++) if (inRect(i, j)) live.push(`${i},${j}`);
    if (cache.size > MAXCACHE) for (const k of cache.keys()) { if (cache.size <= MAXCACHE) break; if (!live.includes(k)) cache.delete(k); }
    pack();
  };
  const dispose = () => { if (mesh) { geo.dispose(); mat.dispose(); } mask.tex.dispose(); cache.clear(); };
  // a neighbour's trees by the seam (town-world.js): their litter into the mask, and the chunks under it rebuilt
  // drop the cached chunks over box b [x0, z0, x1, z1] and re-plan the window (rebuilds them, then repacks)
  const refresh = b => {
    for (const k of [...cache.keys()]) { const [i, j] = k.split(',').map(Number); if ((i + 1) * CH > b[0] && i * CH < b[2] && (j + 1) * CH > b[1] && j * CH < b[3]) cache.delete(k); }
    want = '';
  };
  const addLitter = (items, renderer) => { const b = mask.addLitter(items, renderer); if (b) refresh(b); };
  const api = { mesh: group, update, info, mask, edge, addLitter, refresh, get material() { return mat; }, dispose };
  if (!quiet) window.__grass = api; // debug: mask.grow/litter/mown(x, z), edge(x, z), info
  return api;
}
