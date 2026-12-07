// tree-kit.js: parametric branching trees and their light model, ported from Stanford Simulator's trees.js
// (branchTree, crownTexture, crownMaterial, barkMaterial, FOLIAGE_GLSL; with Matthew Yu's permission) and folded into
// one mesh per species so a species is one instanced draw call:
//   - a real branching skeleton: one continuous tapered tube per branch (parallel-transport frames), gnarl / rise /
//     droop bending each segment, limbs spiralling up the trunk, twigs off the limbs;
//   - leaf clumps along the outer twigs, each a few dozen camera-facing leaf cards (a painted bough: lumpy clump of
//     small leaves over a dark heart), so a crown is layered rounded masses with gaps and limbs showing through,
//     instead of one ball on a pole;
//   - one material for wood and leaves (aLeaf.x says which). Leaves: three painterly mixes (cool shade, half-tone,
//     sunlit) stepped by a soft crown normal, darker toward the crown's heart (ao) and its underside, a few warm dabs
//     where the sun lands squarely, a gold rim where thin outer leaves are seen against the low sun. Bark: plates, a foot
//     in contact shade, limbs going dark inside the crown, lit with look.js twoTone.
// Shadows (shadows.js): treeDepthMaterial turns the same cards to face the sun camera and cuts them by the leaf alpha,
// so crowns cast dappled shadows; crowns receive sunShadow() once per card (vertex shader), through a lookup stepped
// out toward the sun (their own sun side is not shadowed by their own leaves, their far side is).
import * as THREE from 'three';
import { U, LIGHT, FOG } from './look.js';
import { rng } from './geom.js';

const V3 = THREE.Vector3, DEG = Math.PI / 180;

// ---------------------------------------------------------------- leaf-card textures (Stanford crownTexture)
// Red = leaf tone (dark gaps .. light outer leaves), alpha = silhouette.
//   'oak' small stiff ovals (maples, oaks), 'fine' slim little leaflets (honey locust), 'needle' short sprays (pine, spruce)
const crownTex = new Map(), STYLES = ['oak', 'fine', 'euc', 'needle'];
export function crownTexture(style) {
  if (!STYLES.includes(style)) style = 'oak';
  if (crownTex.has(style)) return crownTex.get(style);
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), rnd = rng(STYLES.indexOf(style) * 97 + 5);
  const lobes = [[S / 2, S / 2, S * 0.2]], nl = 6;
  for (let i = 0; i < nl; i++) {
    const a = (i + rnd() * 0.7) / nl * Math.PI * 2, d = S * (0.12 + 0.07 * rnd());
    lobes.push([S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d * 0.92, S * (0.15 + 0.04 * rnd())]);
  }
  const heart = { oak: 0.74, fine: 0.55, euc: 0.4, needle: 0.6 }[style];
  const leaves = [], N = { oak: 170, fine: 230, euc: 64, needle: 230 }[style];
  for (let i = 0; i < N; i++) {
    const [lx, ly, lr] = lobes[Math.floor(rnd() * lobes.length)], a = rnd() * Math.PI * 2, e = Math.sqrt(rnd()), d = lr * e;
    const px = lx + Math.cos(a) * d, py = ly + Math.sin(a) * d, out = Math.atan2(py - S / 2, px - S / 2);
    let len, wid, ang;
    if (style === 'oak') { len = S * (0.066 + 0.034 * rnd()); wid = len * 0.52; ang = out + (rnd() - 0.5) * 1.8; }
    else if (style === 'fine') { len = S * (0.06 + 0.03 * rnd()); wid = len * 0.32; ang = out + (rnd() - 0.5) * 1.5; }
    else { len = S * (0.05 + 0.03 * rnd()); wid = len * 0.2; ang = out + (rnd() - 0.5) * 1.1; }
    leaves.push([px, py, ang, len, wid, 112 + 88 * e + 34 * (1 - py / S) + rnd() * 34]);
  }
  for (const [lx, ly, lr] of lobes) for (let j = 0; j < 16; j++) { // the bough's heart: dark leaves, never a disc
    const a = rnd() * Math.PI * 2, d = lr * heart * 0.85 * Math.sqrt(rnd()), len = S * (0.085 + 0.04 * rnd());
    leaves.push([lx + Math.cos(a) * d, ly + Math.sin(a) * d, rnd() * Math.PI * 2, len, len * (style === 'oak' ? 0.5 : 0.3), 56 + rnd() * 26]);
  }
  leaves.sort((a, b) => a[5] - b[5]); // darker inner leaves first, the light outer ones over them
  for (const [px, py, ang, len, wid, v] of leaves) {
    x.save(); x.translate(px, py); x.rotate(ang);
    const g = x.createLinearGradient(0, 0, len, 0), v0 = Math.max(0, v - 46) | 0, v1 = Math.min(255, v + 12) | 0;
    g.addColorStop(0, `rgb(${v0},${v0},${v0})`); g.addColorStop(1, `rgb(${v1},${v1},${v1})`);
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 0);
    x.quadraticCurveTo(len * 0.45, -wid, len, 0); x.quadraticCurveTo(len * 0.5, wid, 0, 0); x.fill();
    x.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  crownTex.set(style, t);
  return t;
}

// ---------------------------------------------------------------- skeleton
// One continuous tube along pts (radii rads), rings of `radial` sides carried by parallel transport (no twist).
function tube(pts, rads, radial, out) {
  const n = pts.length, T = new V3(), nrm = new V3(), bin = new V3(), d = new V3();
  const base = out.P.length / 3;
  T.subVectors(pts[1], pts[0]).normalize();
  nrm.set(Math.abs(T.y) < 0.9 ? 0 : 1, Math.abs(T.y) < 0.9 ? 1 : 0, 0).cross(T).normalize();
  let v = 0;
  for (let i = 0; i < n; i++) {
    T.subVectors(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)]).normalize();
    nrm.addScaledVector(T, -nrm.dot(T)).normalize(); bin.crossVectors(T, nrm);
    if (i) v += pts[i].distanceTo(pts[i - 1]);
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2;
      d.copy(nrm).multiplyScalar(Math.cos(a)).addScaledVector(bin, Math.sin(a));
      out.P.push(pts[i].x + d.x * rads[i], pts[i].y + d.y * rads[i], pts[i].z + d.z * rads[i]);
      out.N.push(d.x, d.y, d.z); out.UV.push(j / radial, v);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) {
    const a = base + i * (radial + 1) + j, b = a + radial + 1;
    out.I.push(a, b, a + 1, a + 1, b, b + 1);
  }
}
// a direction tilted `tilt` from `axis`, turned `az` around it
function tilted(axis, tilt, az) {
  const ref = Math.abs(axis.y) < 0.95 ? new V3(0, 1, 0) : new V3(1, 0, 0);
  const u = new V3().crossVectors(axis, ref).normalize(), w = new V3().crossVectors(axis, u);
  return new V3().copy(axis).multiplyScalar(Math.cos(tilt)).addScaledVector(u, Math.sin(tilt) * Math.cos(az)).addScaledVector(w, Math.sin(tilt) * Math.sin(az)).normalize();
}

// P (metres, degrees; see tree-presets.js): height, trunkH, trunkR, flare, lean, leader, limbs, limbAngle, limbLen,
// crownTaper, rise, droop, gnarl, levels, twigs, twigAngle, twigLen, childRad, tipRad, clumpsPerM, clumpR, density,
// flatten, stretch, shell, softness, radial, whorl (conifers: limbs come in level whorls, not a spiral).
// opts.cards scales the leaf-card count (phones), opts.radial caps the tube sides.
// Returns { geo, top, lo, crownR } with geo: position, normal, uv, aCorner (card corner, 0 for wood),
// aLeaf (x: leaf 1 / wood 0, y: ao 0 heart .. 1 surface, z: random per card).
export function branchTree(seed, P, opts = {}) {
  const r = rng(seed * 7919 + 13), rr = (a, b) => a + (b - a) * r();
  const wood = { P: [], N: [], UV: [], I: [] }, twig = { P: [], N: [], UV: [], I: [] }, clumps = [];
  const H = P.height, levels = Math.round(P.levels), cardK = opts.cards ?? 1, radialMax = opts.radial ?? 9;
  const keep = opts.lodKeep ?? 0.4, pickR = rng(seed * 104729 + 71); // the mid-distance subset (its own stream: shapes stay put)

  const grow = (o, dir, len, rad, level) => {
    const segs = Math.max(3, Math.min(level === 0 ? 8 : level === 1 ? 6 : 3, Math.round(len / (level ? 0.9 : 1.1)) + 2));
    const pts = [o.clone()], rads = [rad * (level ? 1 : 1 + P.flare)], d = dir.clone(), wob = new V3();
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      wob.set(rr(-1, 1), rr(-0.5, 0.5), rr(-1, 1)).multiplyScalar(P.gnarl * (level ? 0.32 : 0.12));
      d.add(wob);
      if (level) d.y += P.rise * 0.22 * (1 - t) - P.droop * 0.3 * t;
      d.normalize();
      pts.push(pts[i - 1].clone().addScaledVector(d, len / segs));
      rads.push(Math.max(0.012, rad * (1 - (1 - P.tipRad) * t)));
    }
    if (level === 0 && P.flare > 0) rads[1] = rad * (1 + P.flare * 0.35);
    const sides = Math.min(radialMax, Math.max(3, Math.round(P.radial) - 2 * level));
    if (level < 2 || rad > 0.03) tube(pts, rads, sides, level < 2 ? wood : twig); // (the finest twigs are lost in the leaves)
    return { pts, rads, len, level };
  };
  const sample = (b, t) => {
    const f = t * (b.pts.length - 1), i = Math.min(Math.floor(f), b.pts.length - 2), k = f - i;
    return [b.pts[i].clone().lerp(b.pts[i + 1], k), b.rads[i] + (b.rads[i + 1] - b.rads[i]) * k, b.pts[i + 1].clone().sub(b.pts[i]).normalize()];
  };
  const flatDir = v => { const t = new V3(v.x, 0, v.z); return t.lengthSq() > 1e-4 ? t.normalize() : new V3(Math.cos(r() * 6.28), 0, Math.sin(r() * 6.28)); };
  const addClumps = (b, from) => {
    const n = Math.max(1, Math.round(b.len * (1 - from) * P.clumpsPerM));
    for (let k = 0; k < n; k++) {
      const t = n === 1 ? 1 : from + (1 - from) * (k + rr(0.2, 0.8)) / n;
      const [p, , tan] = sample(b, Math.min(1, t));
      clumps.push({ c: p.add(new V3(rr(-1, 1), rr(-0.3, 0.6), rr(-1, 1)).multiplyScalar(P.clumpR * 0.35)), r: P.clumpR * rr(0.75, 1.2), t: flatDir(tan) });
    }
  };
  const children = b => {
    if (b.level >= levels) { addClumps(b, 0.45); return; }
    const n = Math.round(P.twigs);
    for (let k = 0; k < n; k++) {
      const t = 0.3 + 0.62 * (k + rr(0.1, 0.9)) / Math.max(n, 1);
      const [p, rad, tan] = sample(b, t);
      const dir = tilted(tan, P.twigAngle * DEG * rr(0.75, 1.25), k * 2.4 + rr(-0.5, 0.5) + b.level);
      children(grow(p, dir, b.len * P.twigLen * (1 - 0.35 * t) * rr(0.8, 1.15), rad * P.childRad, b.level + 1));
    }
    clumps.push({ c: b.pts[b.pts.length - 1].clone(), r: P.clumpR * rr(0.8, 1.15), t: flatDir(sample(b, 1)[2]) }); // the branch tip itself
  };

  // trunk, then limbs up it from trunkH to its top: a golden-angle spiral, or level whorls (conifers)
  const leanDir = new V3(Math.cos(seed), 0, Math.sin(seed));
  const trunkLen = Math.max(P.trunkH + 0.3, P.trunkH + P.leader * (H - P.trunkH));
  const trunk = grow(new V3(0, -0.3, 0), new V3(0, 1, 0).addScaledVector(leanDir, P.lean).normalize(), trunkLen + 0.3, P.trunkR, 0);
  const nl = Math.round(P.limbs), az0 = rr(0, 6.28), whorl = P.whorl || 0;
  for (let i = 0; i < nl; i++) {
    const f = nl > 1 ? i / (nl - 1) : 0, fw = whorl ? Math.floor(i / whorl) * whorl / Math.max(nl - 1, 1) : f;
    const t = Math.min(0.97, (P.trunkH + 0.3 + fw * (trunkLen - P.trunkH) * 0.92) / (trunkLen + 0.3));
    const [p, rad] = sample(trunk, t);
    const tilt = P.limbAngle * DEG * (1 - 0.35 * f) * rr(0.85, 1.15), az = whorl ? az0 + (i % whorl) / whorl * 6.283 + Math.floor(i / whorl) * 0.9 + rr(-0.35, 0.35) : az0 + i * 2.39996 + rr(-0.3, 0.3);
    const dir = new V3(Math.sin(tilt) * Math.cos(az), Math.cos(tilt), Math.sin(tilt) * Math.sin(az));
    children(grow(p, dir, P.limbLen * H * (1 - P.crownTaper * f) * rr(0.82, 1.15), rad * P.childRad, 1));
  }
  if (P.leader > 0.25 || nl === 0) addClumps(trunk, 0.85);

  // crown extents and the leaf cards. Clumps are ellipsoid pads: `flatten` squashes them, `stretch` draws them out
  // along their twig. Shading normals: part the whole crown's dome (softness), part the pad's own cushion, tipped up
  // a little so tops catch the sun and undersides fall into shade. ao: 0 at the crown's heart, 1 at its surface.
  const flat = 1 - 0.8 * (P.flatten ?? 0), stretch = 1 + (P.stretch ?? 0);
  let top = 0, crownR = 0, lo = Infinity;
  const cc = new V3();
  for (const { c, r: cr } of clumps) { cc.add(c); top = Math.max(top, c.y + cr * flat); lo = Math.min(lo, c.y - cr * flat); crownR = Math.max(crownR, Math.hypot(c.x, c.z) + cr * stretch); }
  cc.divideScalar(Math.max(clumps.length, 1));
  const CP = [], CN = [], CC = [], CU = [], CL = [], CI = [], d = new V3(), side = new V3(), on = new V3(), shell = P.shell ?? 0;
  const mid = new V3(cc.x, (top + lo) / 2, cc.z), rx = Math.max(crownR, 0.5), ry = Math.max((top - lo) / 2, 0.5), heart = new V3(cc.x, lo + (top - lo) * 0.3, cc.z);
  let q = 0;
  for (const { c, r: cr, t } of clumps) {
    side.set(-t.z, 0, t.x);
    const n = Math.max(3, Math.round((10 * P.density * cr * cr + 4) * cardK));
    for (let j = 0; j < n; j++) {
      do d.set(rr(-1, 1), rr(-1, 1), rr(-1, 1)); while (d.lengthSq() > 1 || d.lengthSq() < 0.03);
      d.normalize(); if (d.y < 0) d.y *= 0.55; // rounder on top, flatter underneath
      const f = rr(0.5 + 0.38 * shell, 1 + 0.06 * shell), k = cr * f, p = c.clone().addScaledVector(t, d.x * stretch * k).addScaledVector(side, d.z * k); p.y += d.y * flat * k;
      on.copy(t).multiplyScalar(d.x / stretch).addScaledVector(side, d.z); on.y = d.y / flat; on.normalize();
      const nrm = p.clone().sub(heart).normalize().multiplyScalar(P.softness).addScaledVector(on, 1 - P.softness); nrm.y += 0.18; nrm.normalize();
      const rel = Math.min(1, Math.hypot((p.x - mid.x) / rx, (p.y - mid.y) / ry, (p.z - mid.z) / rx)), ao = Math.min(1, (0.3 + 0.9 * rel * rel) * (0.72 + 0.28 * f));
      const ra = r(), tag = pickR() < keep ? 1 : 2;
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { CP.push(p.x, p.y, p.z); CN.push(nrm.x, nrm.y, nrm.z); CC.push(x, y); CU.push((x + 1) / 2, (y + 1) / 2); CL.push(tag, ao, ra); }
      CI.push(q, q + 1, q + 2, q, q + 2, q + 3); q += 4;
    }
  }

  // Cards drawn outermost first (by ao): with alpha-tested leaves the depth test can only reject what lies behind
  // cards already drawn, so a crown's surface goes down first and the cards inside it are mostly skipped.
  // The mid-distance level of detail is a prefix of the index buffer: trunk and limbs, then the subset cards (aLeaf.x 1,
  // `keep` of them, each grown by the material's uLodGrow past the morph band), then the twigs and the other cards
  // (aLeaf.x 2, shrunk to nothing across the band). lodCount = that prefix's index count.
  const CS = [], CR = [];
  {
    const nc = CI.length / 6, order = [...Array(nc).keys()].sort((a, b) => CL[b * 12 + 1] - CL[a * 12 + 1]);
    for (const c of order) { const v = c * 4; (CL[c * 12] < 1.5 ? CS : CR).push(v, v + 1, v + 2, v, v + 2, v + 3); }
  }
  // one geometry: wood first (it fills depth before the cards over it), then the cards
  const nw = wood.P.length / 3, nt = twig.P.length / 3, nv = nw + nt + CP.length / 3, P3 = new Float32Array(nv * 3);
  P3.set(wood.P); P3.set(twig.P, nw * 3); P3.set(CP, (nw + nt) * 3);
  const N3 = new Float32Array(P3.length); N3.set(wood.N); N3.set(twig.N, nw * 3); N3.set(CN, (nw + nt) * 3);
  const UV = new Float32Array(nv * 2); UV.set(wood.UV); UV.set(twig.UV, nw * 2); UV.set(CU, (nw + nt) * 2);
  const AC = new Float32Array(nv * 2); AC.set(CC, (nw + nt) * 2);
  const AL = new Float32Array(nv * 3); AL.set(CL, (nw + nt) * 3);
  const idx = new Uint32Array(wood.I.length + twig.I.length + CS.length + CR.length);
  let o = 0; const put = (list, off) => { for (const i of list) idx[o++] = i + off; };
  put(wood.I, 0); put(CS, nw + nt); const lodCount = o; put(twig.I, nw); put(CR, nw + nt);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P3, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N3, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); geo.setAttribute('aCorner', new THREE.BufferAttribute(AC, 2));
  geo.setAttribute('aLeaf', new THREE.BufferAttribute(AL, 3));
  geo.setIndex(new THREE.BufferAttribute(P3.length / 3 < 65536 ? new Uint16Array(idx) : idx, 1));
  geo.boundingSphere = new THREE.Sphere(new V3(0, top / 2, 0), Math.hypot(top / 2, crownR) + 2);
  return { geo, top, lo: clumps.length ? lo : top, crownR: Math.max(crownR, 0.5), cards: CI.length / 6, woodTris: (wood.I.length + twig.I.length) / 3, lodCount, lodCards: CS.length / 6 };
}

// ---------------------------------------------------------------- the light model
// foliageDab (Stanford FOLIAGE_GLSL) on this world's sun: uSunDir, uSunTint (warm amber), uShadeMul (cool violet).
//   albedo -> three mixes as a painter lays them (cool dark shade, half-tone, light: the species' leaf colours),
//   stepped, each card (jit) falling into one a little differently from its neighbours; darker toward the crown's
//   heart (ao) and in cast shade (sh); a few warmer, lighter dabs where the sun lands squarely; undersides in the
//   crown's own shade; and where the foliage is thin, light comes through it against the sun: a gold rim.
export const FOLIAGE = /* glsl */`
vec3 foliageDab(vec3 alb, vec3 kS, vec3 kL, vec3 n, float sh, float ao, vec3 V, float jit, float thin) {
  const vec3 Y = vec3(0.2126, 0.7152, 0.0722);
  float w = (dot(n, uSunDir) * 0.5 + 0.5) * mix(0.45, 1.0, sh) * mix(0.55, 1.0, ao) + jit * 0.14;
  vec3 sun = mix(vec3(dot(uSunTint, Y)), uSunTint, 0.6); // leaves take the sun's colour only part-way: gold, never orange
  vec3 cool = uShadeMul / dot(uShadeMul, Y);
  vec3 shade = alb * kS * mix(vec3(1.0), cool, 0.12) * (dot(uShadeMul, Y) / 0.4645), // (dims with the light: 1 at the golden hour)
       midT = alb * mix(vec3(1.0), sun, 0.55) * 0.92 * clamp(dot(uSunTint, Y) / 0.97, 0.0, 1.15), lit = alb * kL * sun;
  vec3 c = mix(shade, midT, smoothstep(0.34, 0.42, w));
  c = mix(c, lit, smoothstep(0.58, 0.66, w));
  c = mix(c, lit * vec3(1.16, 1.1, 0.92), smoothstep(0.8, 0.88, w + jit * 0.2) * sh); // the sun side's few lighter, warmer dabs
  float back = max(dot(V, uSunDir), 0.0); back *= back; back *= back * back;
  float rim = 1.0 - smoothstep(0.25, 0.6, abs(dot(n, V)));
  float under = max(smoothstep(0.1, 0.7, -n.y), smoothstep(0.3, 0.8, V.y) * (1.0 - rim));
  c = mix(c, shade * 0.82, under * 0.8);
  return mix(c, lit * vec3(1.4, 1.15, 0.6), back * thin * rim * smoothstep(0.3, 0.9, sh));
}
vec3 foliageLight(vec3 alb, vec3 kS, vec3 kL, vec3 n, float sh, float ao, vec3 V) { return foliageDab(alb, kS, kL, n, sh, ao, V, 0.0, 0.25 * ao); }`;

// The card expansion, shared by the colour and the depth pass (in the depth pass viewMatrix is the sun camera's,
// so the cards turn to the sun and the crown's shadow is its leaves).
// Level of detail (trees.js): past uLodBand (metres from uLodEye, the view camera, in the sun's pass too) the cards
// tagged 2 shrink away and the subset tagged 1 grows by uLodGrow, so a mid-distance crown keeps its coverage with a
// fraction of the cards; past the band trees.js draws only the index prefix that holds them (no pop: same picture).
const CARD_VS = /* glsl */`
  uniform float uLeaf, uAspect, uSpin, uPuff, uLodGrow; uniform vec3 uLodEye; uniform vec2 uLodBand;
  attribute vec2 aCorner; attribute vec3 aLeaf;
  #ifndef CARD_GROW
  #define CARD_GROW 1.0
  #endif
  vec3 cardBulge;
  vec4 cardPos(mat4 M, out vec3 wc) {
    vec4 w = M * vec4(position, 1.0); wc = w.xyz;
    vec4 mv = viewMatrix * w;
    cardBulge = vec3(0.0);
    if (aLeaf.x > 0.5) {
      float a = (aLeaf.z - 0.5) * 6.2831 * uSpin;
      float fade = smoothstep(0.8, 2.6, distance(w.xyz, cameraPosition)); // boughs at the lens shrink away
      float lf = smoothstep(uLodBand.x, uLodBand.y, distance(M[3].xyz, uLodEye));
      fade *= aLeaf.x > 1.5 ? 1.0 - lf : mix(1.0, uLodGrow, lf);
      vec2 c = mat2(cos(a), -sin(a), sin(a), cos(a)) * (aCorner * vec2(sqrt(uAspect), 1.0 / sqrt(uAspect)));
      mv.xy += c * uLeaf * CARD_GROW * length(M[0].xyz) * fade * (0.8 + 0.4 * fract(aLeaf.z * 7.0));
      cardBulge = (vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * c.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * c.y) * uPuff;
    }
    return projectionMatrix * mv;
  }`;

// One species' material (wood + leaves). The instance colour is the tree's own leaf colour; ks / kl make the shade and
// sunlit mixes from it (linear multipliers). bark = [dark, light] (sRGB).
// lod: shared { eye, band, grow } uniforms (trees.js sets them; default: no morph).
const NO_LOD = { eye: { value: new V3(0, -1e6, 0) }, band: { value: new THREE.Vector2(1e6, 2e6) }, grow: { value: 1 } };
export function treeMaterial({ tex = 'oak', ks, kl, bark, leafSize, aspect = 1, spin = 1, puff = 0.55, topY, crownY, baseY, lod = NO_LOD }) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      ...U, uMap: { value: crownTexture(tex) }, uLeaf: { value: leafSize }, uKS: { value: new V3(...ks) }, uKL: { value: new V3(...kl) },
      uAspect: { value: aspect }, uSpin: { value: spin }, uPuff: { value: puff },
      uLodEye: lod.eye, uLodBand: lod.band, uLodGrow: lod.grow,
      uBark0: { value: new THREE.Color(bark[0]) }, uBark1: { value: new THREE.Color(bark[1]) }, uTopY: { value: topY }, uCrownY: { value: crownY }, uBaseY: { value: baseY },
    },
    // Per vertex (a card is small and its four corners share one centre; a trunk ring is a metre or less): the sun
    // shadow, the leaf albedo, and the fog (fog() is affine in the colour: fog(c) = k * desat(c) + haze, so two calls give k and haze).
    vertexShader: /* glsl */`${LIGHT}${FOG}${CARD_VS}
      uniform float uTopY, uBaseY;
      varying vec3 vWorld, vN, vOrigin, vBulge, vAlb, vLeaf, vHaze; varying vec2 vUv; varying float vLY, vSh, vFogK;
      void main() {
        mat4 M = modelMatrix;
        #ifdef USE_INSTANCING
        M = modelMatrix * instanceMatrix;
        #endif
        vec3 wc; gl_Position = cardPos(M, wc);
        vWorld = wc; vOrigin = M[3].xyz; vN = normalize(mat3(M) * normal); vBulge = cardBulge; vUv = uv; vLeaf = aLeaf; vLY = position.y;
        vAlb = vec3(0.6, 0.4, 0.2);
        #ifdef USE_INSTANCING_COLOR
        vAlb = instanceColor;
        #endif
        vHaze = fog(vec3(0.0), wc); vFogK = fog(vec3(1.0), wc).x - vHaze.x;
        vSh = sunShadow(wc + (uSunDir * 1.6 + vN * 0.8) * aLeaf.x, vN); // (cards: stepped out toward the sun, so a crown's own sun side is lit)
        if (aLeaf.x > 0.5) {
          vAlb *= mix(0.92, 1.06, clamp((position.y - uBaseY) / max(uTopY - uBaseY, 0.1), 0.0, 1.0)) // lighter toward the top
            * mix(vec3(1.06, 1.02, 0.88), vec3(0.94, 1.0, 1.06), fract(aLeaf.z * 13.7)); // bough to bough
        }
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOLIAGE}
      uniform sampler2D uMap; uniform vec3 uKS, uKL, uBark0, uBark1; uniform float uTopY, uCrownY, uFogDesat;
      varying vec3 vWorld, vN, vOrigin, vBulge, vAlb, vLeaf, vHaze; varying vec2 vUv; varying float vLY, vSh, vFogK;
      float fHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec3 col, V = normalize(vWorld - cameraPosition);
        if (vLeaf.x > 0.5) {
          vec4 tx = texture2D(uMap, vUv);
          if (tx.a < mix(0.5, 0.3, smoothstep(30.0, 150.0, distance(vWorld, cameraPosition)))) discard; // far cards keep their coverage as the mips blur
          vec3 n = normalize(vN + vBulge);
          float ao = clamp(vLeaf.y * (0.5 + 0.62 * tx.r), 0.0, 1.0);
          vec3 alb = vAlb * (0.8 + 0.3 * tx.r) * mix(0.84, 1.0, ao);
          col = foliageDab(alb, uKS, uKL, n, vSh, ao, V, fract(vLeaf.z * 7.7) - 0.5, smoothstep(0.45, 0.95, vLeaf.y) * smoothstep(0.55, 0.9, tx.r));
        } else {
          vec3 n = normalize(gl_FrontFacing ? vN : -vN);
          col = mix(uBark0, uBark1, smoothstep(0.0, 0.5, vLY / uTopY));
          col *= 0.88 + 0.2 * smoothstep(0.3, 0.7, fract(vUv.x * 4.0 + sin(vUv.y * 1.9) * 0.3)); // bark plates
          col *= mix(0.5, 1.0, smoothstep(0.15, 1.5, vLY)); // the foot stands in contact shade
          col *= mix(1.0, 0.6, smoothstep(uCrownY - 0.8, uCrownY + 1.6, vLY)); // limbs go dark inside the crown
          col *= 0.86 + 0.26 * fHash(vOrigin.xz + 1.3);
          col = twoTone(col, n, vSh);
        }
        col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), uFogDesat * (1.0 - vFogK)); // look.js fog(), applied
        gl_FragColor = vec4(col * vFogK + vHaze, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// The same trees in the sun's depth pass: cards turned to the sun, cut by the leaf alpha (dappled crown shadows).
export function treeDepthMaterial(mat) {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: mat.uniforms.uMap, uLeaf: mat.uniforms.uLeaf, uAspect: mat.uniforms.uAspect, uSpin: mat.uniforms.uSpin, uPuff: mat.uniforms.uPuff,
      uLodEye: mat.uniforms.uLodEye, uLodBand: mat.uniforms.uLodBand, uLodGrow: mat.uniforms.uLodGrow },
    colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2.2, polygonOffsetUnits: 2, defines: { CARD_GROW: 1.2 },
    vertexShader: /* glsl */`${CARD_VS}
      varying vec2 vUv; varying float vIsLeaf;
      void main() {
        mat4 M = modelMatrix;
        #ifdef USE_INSTANCING
        M = modelMatrix * instanceMatrix;
        #endif
        vec3 wc; gl_Position = cardPos(M, wc); vUv = uv; vIsLeaf = aLeaf.x;
        if (aLeaf.x > 0.5 && fract(aLeaf.z * 3.1) < 0.4) gl_Position = vec4(0.0, 0.0, -2.0, 1.0); // the sun sees 60% of the cards (each a little larger)
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; varying vec2 vUv; varying float vIsLeaf;
      void main() { if (vIsLeaf > 0.5 && texture2D(uMap, vUv).a < 0.5) discard; gl_FragColor = vec4(1.0); }`,
  });
}
