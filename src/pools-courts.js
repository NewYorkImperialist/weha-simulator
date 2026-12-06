// pools-courts.js: backyard and public swimming pools, and tennis, basketball and pickleball courts.
//
// Data (tools/town_pools_courts.py): areas {k: 'pool', shape, rings[, ag]} from OSM and the 2023 orthoimagery, and
// {k: 'court', sport, rings, c, c2, f, fence} from OSM with colours sampled from the imagery. Everything is merged into
// at most four meshes per call (one call per streamed tile, one for the whole Center):
//   courts  the hard court surface draped on the ground, in the court shader: the imagery's playing colour and its
//           surround, pushed toward a painted acrylic, with the white lines drawn procedurally per frame (f: one frame
//           per court, the standard layout scaled down if the frame is small, along the frame's long axis). Lines stay
//           crisp near and fade to their average far away, so nothing shimmers.
//   water   one flat sheet per pool, a little below the coping: turquoise, lighter over the shallow band by the walls,
//           with slow caustics near the eye, the sky's colour at grazing angles and the low sun's glints.
//   solid   coping (0.35 m, raised 0.15 m) with its inner wall and an outer skirt down to the ground, above-ground pool
//           walls, fence posts and rails, net posts and tapes, basketball poles, backboards and rims (vertex colours on
//           the shared solidMaterial).
//   mesh    chain-link fences round tennis courts and the nets, in one see-through shader (diamond mesh near, an even
//           veil far). Each fence has one gate, a 1.5 m gap in the middle of its longest side.
// It also hands back `colliders`, a Grid of what the walking player and the bike can't pass (player.js obstacles):
// each pool's coping ring ({rings, top, base}, pushed out like a building footprint) and each fence panel run as a
// thin wall ({wall: [ax, az, bx, bz], top, base}). The gate is a gap between walls, so it stays open.
// The concrete deck round an in-ground pool is the terrain shader's footway paint (roads.js stamps pools into the
// surface field), grass keeps off both (grass.js), and trees stand clear (trees.js fieldsOf).
import * as THREE from 'three';
import { U, LIGHT, FOG, solidMaterial } from './look.js';
import { toPts, Grid } from './geom.js';

export const poolClock = { value: 0 }; // seconds; main.js / town-world.js advance it (water caustics)
const SPORT = { tennis: 0, basketball: 1, pickleball: 2 };
// defaults when the imagery gave no colour (sRGB): playing area, surround
const DEFAULT_COL = { tennis: ['#4a74a8', '#4d7d5c'], basketball: ['#6a696c', '#6a696c'], pickleball: ['#3f68a0', '#4d7d5c'] };
const COPING = '#e4dccb', TILE = '#5f94a8', AG_WALL = '#a9bcc4', POST = '#2b3530', WHITE = '#eeeeea', RIM = '#d4632a';

// ---- colours: the imagery's hazy medians pushed toward painted acrylic (more saturation, a mid value)
const tmpC = new THREE.Color(), hsl = {};
function courtColour(rgb, fallback) {
  if (!rgb) return new THREE.Color(fallback);
  tmpC.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace).getHSL(hsl, THREE.SRGBColorSpace);
  if (hsl.s < 0.07) return new THREE.Color().setHSL(hsl.h, hsl.s, Math.min(0.5, Math.max(0.28, hsl.l * 0.92)), THREE.SRGBColorSpace); // asphalt
  return new THREE.Color().setHSL(hsl.h, Math.min(0.55, hsl.s * 1.8 + 0.05), Math.min(0.56, Math.max(0.3, hsl.l * 0.98)), THREE.SRGBColorSpace);
}

// ---- small geometry helpers
const signedArea = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
// offset a closed ring by d (> 0 outward), mitred, the mitre clamped so sharp corners stay sane
function offsetRing(p, d) {
  const s = signedArea(p) > 0 ? 1 : -1, n = p.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
    let e1x = b[0] - a[0], e1z = b[1] - a[1], e2x = c[0] - b[0], e2z = c[1] - b[1];
    const l1 = Math.hypot(e1x, e1z) || 1, l2 = Math.hypot(e2x, e2z) || 1; e1x /= l1; e1z /= l1; e2x /= l2; e2z /= l2;
    // outward normals (x, z) of each edge for a ring of sign s (positive area: counter-clockwise in x, z)
    const n1x = e1z * s, n1z = -e1x * s, n2x = e2z * s, n2z = -e2x * s;
    let mx = n1x + n2x, mz = n1z + n2z; const ml = Math.hypot(mx, mz);
    if (ml < 1e-6) { mx = n1x; mz = n1z; } else { mx /= ml; mz /= ml; }
    const k = Math.min(2.5, 1 / Math.max(0.2, mx * n1x + mz * n1z));
    out.push([b[0] + mx * d * k, b[1] + mz * d * k]);
  }
  return out;
}
const dedupe = p => { const o = []; for (const q of p) if (!o.length || Math.hypot(q[0] - o[o.length - 1][0], q[1] - o[o.length - 1][1]) > 0.05) o.push(q); if (o.length > 2 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < 0.05) o.pop(); return o; };

// a growing non-indexed triangle soup with per-vertex extras
function soup(extra = {}) {
  const S = { pos: [], nrm: [], col: [], ex: Object.fromEntries(Object.entries(extra).map(([k, n]) => [k, { n, a: [] }])) };
  // ext values: one shared value (a number, or an array of n numbers) or one per corner (an array of those)
  const perCorner = (k, v, cnt) => {
    const n = S.ex[k].n, each = n === 1 ? Array.isArray(v) : Array.isArray(v[0]);
    return each ? v : Array(cnt).fill(v);
  };
  S.tri = (a, b, c, ext = {}) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1;
    nx /= L; ny /= L; nz /= L;
    const E = Object.fromEntries(Object.keys(S.ex).map(k => [k, perCorner(k, ext[k] ?? 0, 3)]));
    [a, b, c].forEach((v, j) => {
      S.pos.push(v[0], v[1], v[2]); S.nrm.push(nx, ny, nz);
      for (const [k, e] of Object.entries(S.ex)) { const val = E[k][j]; if (e.n === 1) e.a.push(val); else e.a.push(...val.slice(0, e.n)); }
    });
  };
  S.quad = (a, b, c, d, ext = {}) => { // a b c d around
    const E = Object.fromEntries(Object.keys(S.ex).map(k => [k, perCorner(k, ext[k] ?? 0, 4)]));
    const pick = idx => Object.fromEntries(Object.entries(E).map(([k, v]) => [k, idx.map(i => v[i])]));
    S.tri(a, b, c, pick([0, 1, 2])); S.tri(a, c, d, pick([0, 2, 3]));
  };
  S.geometry = () => {
    if (!S.pos.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(S.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(S.nrm, 3));
    for (const [k, e] of Object.entries(S.ex)) g.setAttribute(k, new THREE.Float32BufferAttribute(e.a, e.n));
    g.computeBoundingSphere();
    return g;
  };
  return S;
}
// a box from its centre (x, y, z), axis u (unit, in x z), half sizes along u, up, and across, coloured
function box(S, c, x, y, z, ux, uz, hu, hy, hv) {
  const vx = -uz, vz = ux, P = (a, b, h) => [x + ux * a + vx * b, y + h, z + uz * a + vz * b];
  const C = { color: c };
  for (const [a0, b0, a1, b1] of [[-hu, -hv, hu, -hv], [hu, -hv, hu, hv], [hu, hv, -hu, hv], [-hu, hv, -hu, -hv]])
    S.quad(P(a0, b0, -hy), P(a1, b1, -hy), P(a1, b1, hy), P(a0, b0, hy), C);
  S.quad(P(-hu, -hv, hy), P(hu, -hv, hy), P(hu, hv, hy), P(-hu, hv, hy), C);
}

// ---- shaders
let MATS = null;
function materials() {
  if (MATS) return MATS;
  const court = new THREE.ShaderMaterial({
    uniforms: { ...U, uLine: { value: new THREE.Color(WHITE) } },
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: /* glsl */`
      attribute vec2 aUV; attribute vec4 aCourt; attribute vec3 aCol, aCol2;
      varying vec3 vWorld, vN, vCol, vCol2; varying vec2 vUV; varying vec4 vCourt;
      void main() { vWorld = position; vN = normal; vUV = aUV; vCourt = aCourt; vCol = aCol; vCol2 = aCol2;
        gl_Position = projectionMatrix * (viewMatrix * vec4(position, 1.0)); }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform vec3 uLine;
      varying vec3 vWorld, vN, vCol, vCol2; varying vec2 vUV; varying vec4 vCourt;
      float hh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + 1.0), f.x), f.y); }
      // distance from a (folded to the first quadrant or not) to an axis-aligned segment
      float sV(vec2 a, float x, float y0, float y1) { return length(vec2(a.x - x, max(max(y0 - a.y, a.y - y1), 0.0))); }
      float sH(vec2 a, float y, float x0, float x1) { return length(vec2(max(max(x0 - a.x, a.x - x1), 0.0), a.y - y)); }
      void main() {
        float L = vCourt.x, W = vCourt.y; int sport = int(vCourt.z + 0.5); bool halfC = vCourt.w > 0.5;
        vec2 P = sport == 0 ? vec2(23.77, 10.97) : sport == 1 ? vec2(28.0, 15.0) : vec2(13.41, 6.10);
        float s = halfC ? min(1.0, min(W / (P.y * 1.06), L / 15.2)) : min(1.0, min(L / (P.x * 1.06), W / (P.y * 1.06)));
        vec2 q = vUV / s, a = abs(q);
        float px = max(length(fwidth(vUV)) / s, 1e-4);     // court metres per pixel
        vec2 hP = P * 0.5;
        bool inPlay = a.x <= hP.x && a.y <= hP.y;
        float d = 1e3, paint = 0.0;
        if (sport == 0) {                                   // tennis
          d = min(min(sV(a, 11.885, 0.0, 5.485), sH(a, 5.485, 0.0, 11.885)), min(sH(a, 4.115, 0.0, 11.885), sV(a, 6.40, 0.0, 4.115)));
          d = min(d, min(sH(a, 0.0, 0.0, 6.40), sH(a, 0.0, 11.785, 11.885)));
        } else if (sport == 2) {                            // pickleball: the kitchen a shade lighter
          d = min(min(sV(a, 6.705, 0.0, 3.05), sH(a, 3.05, 0.0, 6.705)), min(sV(a, 2.13, 0.0, 3.05), sH(a, 0.0, 2.13, 6.705)));
          paint = inPlay && a.x < 2.13 ? 0.5 : 0.0;
        } else {                                            // basketball: full court, or a half court at the frame's -u end
          vec2 b = halfC ? vec2(14.0 - (vUV.x + L * 0.5 - 0.4) / s, a.y) : a;
          inPlay = b.x >= 0.0 && b.x <= 14.0 && b.y <= 7.5;
          float bx = 14.0 - 1.575;
          d = min(min(sV(b, 14.0, 0.0, 7.5), sH(b, 7.5, 0.0, 14.0)), sV(b, 0.0, 0.0, 7.5));
          d = min(d, abs(length(b) - 1.8));
          d = min(d, min(sV(b, 14.0 - 5.8, 0.0, 2.45), sH(b, 2.45, 14.0 - 5.8, 14.0)));
          d = min(d, abs(length(b - vec2(14.0 - 5.8, 0.0)) - 1.8));
          d = min(d, sH(b, 6.6, 14.0 - 2.99, 14.0));
          if (b.x < 14.0 - 2.99) d = min(d, abs(length(b - vec2(bx, 0.0)) - 6.75));
          if (halfC && b.x < -0.05) d = 1e3;
          paint = (b.x >= 14.0 - 5.8 && b.y <= 2.45) || length(b) < 1.8 ? 1.0 : 0.0;
          if (halfC && b.x < 0.0) paint = 0.0;
        }
        vec3 col = inPlay ? vCol : vCol2;
        col = mix(col, paint > 0.75 ? vCol2 : col * 1.12, paint);
        // acrylic: a faint grain and wear near the eye, broad unevenness everywhere
        float fine = 1.0 - smoothstep(0.02, 0.1, px * s);
        col *= 0.95 + 0.08 * nz(vWorld.xz * 0.35) + (hh(floor(vWorld.xz * 40.0)) - 0.5) * 0.05 * fine;
        // lines (5 cm, drawn at least ~1 px wide, faded by how much of the pixel they cover)
        float lw = 0.035, w = max(lw, px * 0.6), cov = (1.0 - smoothstep(w - px * 0.5, w + px * 0.5, d)) * min(1.0, lw / w * 1.6);
        col = mix(col, uLine, cov);
        vec3 n = normalize(vN);
        gl_FragColor = vec4(fog(twoTone(col, n, sunShadow(vWorld, n)), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const water = new THREE.ShaderMaterial({
    uniforms: { ...U, uTime: poolClock, uShallow: { value: new THREE.Color('#7fe3dc') }, uDeep: { value: new THREE.Color('#1fa3bd') }, uSkyTop: U.uSkyTop },
    vertexShader: /* glsl */`
      attribute float aEdge; varying vec3 vWorld; varying float vEdge;
      void main() { vWorld = position; vEdge = aEdge; gl_Position = projectionMatrix * (viewMatrix * vec4(position, 1.0)); }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform float uTime; uniform vec3 uShallow, uDeep, uSkyTop;
      varying vec3 vWorld; varying float vEdge;
      float hh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + 1.0), f.x), f.y); }
      void main() {
        vec2 p = vWorld.xz; float t = uTime;
        float px = length(fwidth(p)), near = 1.0 - smoothstep(0.02, 0.12, px);
        vec3 col = mix(uShallow, uDeep, smoothstep(0.0, 1.0, vEdge));
        col *= mix(0.9, 1.0, smoothstep(0.0, 0.25, vEdge)); // the wall's own shade just under the coping
        // caustics: two drifting cell webs, bright where they cross (near the eye only)
        if (near > 0.0) {
          vec2 q = p * 1.7 + vec2(t * 0.11, t * 0.07);
          float c1 = abs(nz(q) - nz(q + vec2(4.7, 1.3) + t * 0.05)), c2 = abs(nz(q * 1.6 + 9.0) - nz(q * 1.6 + vec2(2.0, 7.0) - t * 0.06));
          float c = pow(1.0 - min(c1, c2) * 3.0, 6.0);
          col += vec3(0.16, 0.24, 0.22) * clamp(c, 0.0, 1.0) * near * (0.4 + 0.6 * vEdge);
        }
        // a rippled surface: the sky at grazing angles, the sun's glints
        vec2 g = vec2(nz(p * 2.3 + t * 0.4) - 0.5, nz(p * 2.1 + 31.0 - t * 0.35) - 0.5) * 0.18 * (0.3 + 0.7 * near);
        vec3 n = normalize(vec3(g.x, 1.0, g.y)), v = normalize(cameraPosition - vWorld);
        float fr = pow(1.0 - max(dot(v, n), 0.0), 4.0);
        vec3 r = reflect(-v, n), sky = mix(horizonColor(r), uSkyTop, smoothstep(0.05, 0.6, r.y));
        float sh = sunShadow(vWorld, vec3(0.0, 1.0, 0.0));
        vec3 lit = col * mix(uShadeMul * 1.15, mix(vec3(1.0), uSunTint, 0.55), sh);
        lit = mix(lit, sky, 0.06 + 0.38 * fr);
        lit += uSunColor * pow(max(dot(r, uSunDir), 0.0), 220.0) * 6.0 * sh;
        gl_FragColor = vec4(fog(lit, vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.ShaderMaterial({
    uniforms: { ...U }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      attribute vec3 aMesh; attribute vec3 aCol; varying vec3 vWorld, vCol, vMesh;
      void main() { vWorld = position; vMesh = aMesh; vCol = aCol; gl_Position = projectionMatrix * (viewMatrix * vec4(position, 1.0)); }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      varying vec3 vWorld, vCol, vMesh;
      void main() {
        // aMesh: (metres along, metres up, kind: 0 chain link, 1 net). A diamond web of wires near, its average far.
        float cell = vMesh.z > 0.5 ? 0.045 : 0.06, wire = vMesh.z > 0.5 ? 0.18 : 0.12, avg = vMesh.z > 0.5 ? 0.55 : 0.3;
        vec2 q = vec2(vMesh.x + vMesh.y, vMesh.x - vMesh.y) / cell;
        float px = length(fwidth(q));
        vec2 f = abs(fract(q) - 0.5);
        float web = 1.0 - smoothstep(wire - px * 0.5, wire + px * 0.5, 0.5 - max(f.x, f.y));
        float a = mix(web, avg, smoothstep(0.25, 0.8, px));
        vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld))); if (dot(n, cameraPosition - vWorld) < 0.0) n = -n;
        gl_FragColor = vec4(fog(twoTone(vCol, n, 1.0), vWorld), a * 0.9);
        #include <colorspace_fragment>
      }`,
  });
  MATS = { court, water, mesh };
  return MATS;
}
let SOLID = null;

// ---- the build
// areas: the areas to draw (each drawn once: the streamed town passes a tile's own); heightAt(x, z): the ground.
// opts.material: a shared solidMaterial (else one made here, shared by every call).
export function buildPoolsCourts(areas, heightAt, opts = {}) {
  const M = materials(), solidMat = opts.material || (SOLID ||= solidMaterial());
  const C = soup({ aUV: 2, aCourt: 4, aCol: 3, aCol2: 3 }), Wt = soup({ aEdge: 1 }), S = soup({ color: 3 }), F = soup({ aMesh: 3, aCol: 3 });
  const stats = { pools: 0, courts: 0, frames: 0 };
  const colliders = new Grid(16);
  const col = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const cCoping = col(COPING), cTile = col(TILE), cWall = col(AG_WALL), cPost = col(POST), cWhite = col(WHITE), cRim = col(RIM);
  const cFence = col('#26332b'), cNet = col('#1d201f');

  for (const a of areas) {
    if (a.k === 'court') { court(a); stats.courts++; } else if (a.k === 'pool') { if (pool(a)) stats.pools++; }
  }

  function court(a) {
    const sp = SPORT[a.sport] ?? 0, def = DEFAULT_COL[a.sport] || DEFAULT_COL.tennis;
    const c1 = courtColour(a.c, def[0]), c2 = courtColour(a.c2 || a.c, def[1]);
    const in1 = [c1.r, c1.g, c1.b], in2 = [c2.r, c2.g, c2.b];
    const f = a.f || [];
    for (let k = 0; k + 5 < f.length; k += 6) {
      const [cx, cz, ang, L, W, half] = f.slice(k, k + 6), ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz, vz = ux;
      const nu = Math.max(1, Math.ceil(L / 3)), nv = Math.max(1, Math.ceil(W / 3));
      const V = (i, j) => { const u = -L / 2 + L * i / nu, v = -W / 2 + W * j / nv, x = cx + ux * u + vx * v, z = cz + uz * u + vz * v; return [[x, heightAt(x, z) + 0.05, z], [u, v]]; };
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const [p00, t00] = V(i, j), [p10, t10] = V(i + 1, j), [p11, t11] = V(i + 1, j + 1), [p01, t01] = V(i, j + 1);
        // wound so the face looks up (+y): a, d, c, b in (u, v) order
        C.quad(p00, p01, p11, p10, { aUV: [t00, t01, t11, t10], aCourt: [L, W, sp, half], aCol: in1, aCol2: in2 });
      }
      stats.frames++;
      furniture(a.sport, cx, cz, ux, uz, L, W, half);
    }
    if (a.fence) fence(toPts(a.fence));
  }

  // nets, posts and hoops of one court frame
  function furniture(sport, cx, cz, ux, uz, L, W, half) {
    const vx = -uz, vz = ux, at = (u, v) => [cx + ux * u + vx * v, cz + uz * u + vz * v];
    const P = sport === 'basketball' ? [28, 15] : sport === 'pickleball' ? [13.41, 6.1] : [23.77, 10.97];
    const s = half ? Math.min(1, W / (P[1] * 1.06), L / 15.2) : Math.min(1, L / (P[0] * 1.06), W / (P[1] * 1.06));
    if (sport === 'tennis' || sport === 'pickleball') {
      const hw = (sport === 'tennis' ? 6.4 : 3.35) * s + 0.0, top = sport === 'tennis' ? 1.07 : 0.91, mid = sport === 'tennis' ? 0.914 : 0.86;
      const n = 6;
      for (let i = 0; i < n; i++) {
        const v0 = -hw + 2 * hw * i / n, v1 = -hw + 2 * hw * (i + 1) / n, h0 = mid + (top - mid) * Math.pow(Math.abs(v0) / hw, 2), h1 = mid + (top - mid) * Math.pow(Math.abs(v1) / hw, 2);
        const [x0, z0] = at(0, v0), [x1, z1] = at(0, v1), g0 = heightAt(x0, z0), g1 = heightAt(x1, z1);
        F.quad([x0, g0 + 0.05, z0], [x1, g1 + 0.05, z1], [x1, g1 + h1 - 0.06, z1], [x0, g0 + h0 - 0.06, z0],
          { aMesh: [[v0, 0.05, 1], [v1, 0.05, 1], [v1, h1, 1], [v0, h0, 1]], aCol: cNet });
        // the white tape along the top
        const [mx, mz] = at(0, (v0 + v1) / 2), gm = heightAt(mx, mz);
        box(S, cWhite, mx, gm + (h0 + h1) / 2 - 0.03, mz, vx, vz, (v1 - v0) / 2, 0.035, 0.012);
      }
      for (const v of [-hw, hw]) { const [x, z] = at(0, v); box(S, cPost, x, heightAt(x, z) + top / 2 + 0.02, z, ux, uz, 0.04, top / 2 + 0.02, 0.04); }
    } else if (sport === 'basketball') {
      const ends = half ? [-1] : [-1, 1];
      for (const e of ends) {
        const base = half ? -L / 2 + 0.4 : e * 14 * s, dir = half ? 1 : -e; // dir: from the baseline into the court
        const uPole = base - dir * 0.9, uBoard = base + dir * 1.2, uRim = base + dir * 1.575 * Math.max(s, 0.85);
        const [px, pz] = at(uPole, 0), g = heightAt(px, pz);
        box(S, cPost, px, g + 1.6, pz, ux, uz, 0.07, 1.6, 0.07);                          // pole
        const [ax, az] = at((uPole + uBoard) / 2, 0);
        box(S, cPost, ax, g + 3.05, az, ux, uz, Math.abs(uBoard - uPole) / 2, 0.05, 0.05); // arm
        const [bx, bz] = at(uBoard, 0);
        box(S, cWhite, bx, g + 3.4, bz, ux, uz, 0.025, 0.53, 0.9);                         // backboard
        const [rx, rz] = at(uRim, 0), r = 0.23;
        for (const [du, dv, hu, hv] of [[r, 0, 0.012, r], [-r, 0, 0.012, r], [0, r, r, 0.012], [0, -r, r, 0.012]]) {
          const [x, z] = at(uRim + du, dv); box(S, cRim, x, g + 3.05, z, ux, uz, hu, 0.012, hv);
        }
      }
    }
  }

  // chain-link fence: 3 m, posts every ~3 m, a top rail; a gate (a gap) in the middle of the longest side. The ring
  // becomes one open run from the gate's far post round to its near one.
  function fence(ring) {
    const H = 3.0, GATE = 1.5;
    ring = dedupe(ring);
    if (ring.length < 2) return;
    let gi = 0, gl = 0;
    for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > gl) { gl = L; gi = i; } }
    let run = ring.slice(gi + 1).concat(ring.slice(0, gi + 1)); // starts at the longest side's end, ends at its start
    if (gl > GATE + 2) {
      const a = ring[gi], b = ring[(gi + 1) % ring.length], t0 = (gl - GATE) / 2 / gl, t1 = (gl + GATE) / 2 / gl;
      const lerp = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      run = [lerp(t1), ...run, lerp(t0)];
    } else run.push(run[0]); // too short a side for a gate: closed
    const gated = run[0] !== run[run.length - 1];
    const n = run.length - 1;
    let along = 0;
    for (let i = 0; i < n; i++) {
      const a = run[i], b = run[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.2) continue;
      wall(a, b, H);
      const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, k = Math.max(1, Math.ceil(L / 3));
      for (let j = 0; j < k; j++) {
        const x0 = a[0] + ux * L * j / k, z0 = a[1] + uz * L * j / k, x1 = a[0] + ux * L * (j + 1) / k, z1 = a[1] + uz * L * (j + 1) / k;
        const g0 = heightAt(x0, z0), g1 = heightAt(x1, z1), s0 = along + L * j / k, s1 = along + L * (j + 1) / k;
        F.quad([x0, g0, z0], [x1, g1, z1], [x1, g1 + H, z1], [x0, g0 + H, z0], { aMesh: [[s0, 0, 0], [s1, 0, 0], [s1, H, 0], [s0, H, 0]], aCol: cFence });
        box(S, cPost, x0, g0 + H / 2, z0, ux, uz, 0.035, H / 2 + 0.03, 0.035);
        box(S, cPost, (x0 + x1) / 2, (g0 + g1) / 2 + H, (z0 + z1) / 2, ux, uz, L / k / 2, 0.025, 0.025);
      }
      along += L;
    }
    const [ex, ez] = run[n]; if (gated) box(S, cPost, ex, heightAt(ex, ez) + H / 2, ez, 1, 0, 0.035, H / 2 + 0.03, 0.035); // the run's last post
  }
  // a thin wall for the player (one record per straight run, in every grid cell its box touches)
  function wall(a, b, H) {
    const g0 = heightAt(a[0], a[1]), g1 = heightAt(b[0], b[1]);
    const r = { wall: [a[0], a[1], b[0], b[1]], top: Math.max(g0, g1) + H, base: Math.min(g0, g1) };
    colliders.add(r, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]));
  }

  function pool(a) {
    let p = dedupe(toPts(a.rings[0]));
    if (p.length < 3) return false;
    if (signedArea(p) < 0) p = p.reverse(); // counter-clockwise in (x, z)
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of p) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    // the water and coping lie on a plane fitted to the ground under the pool (a hillside pool tilts with the slope
    // instead of standing on a wall), lifted so the ground never shows through it
    const smp = offsetRing(p, 0.4).slice();
    for (let x = x0; x <= x1; x += 1.5) for (let z = z0; z <= z1; z += 1.5) smp.push([x, z]);
    const mx = smp.reduce((s, q) => s + q[0], 0) / smp.length, mz = smp.reduce((s, q) => s + q[1], 0) / smp.length;
    const hs = smp.map(([x, z]) => heightAt(x, z)), my = hs.reduce((s, h) => s + h, 0) / hs.length;
    let sxx = 0, sxz = 0, szz = 0, sxy = 0, szy = 0;
    smp.forEach(([x, z], i) => { const dx = x - mx, dz = z - mz, dy = hs[i] - my; sxx += dx * dx; sxz += dx * dz; szz += dz * dz; sxy += dx * dy; szy += dz * dy; });
    const det = sxx * szz - sxz * sxz || 1, gx = (sxy * szz - szy * sxz) / det, gz = (szy * sxx - sxy * sxz) / det;
    const plane = (x, z) => my + gx * (x - mx) + gz * (z - mz);
    let lift = -Infinity; smp.forEach(([x, z], i) => { lift = Math.max(lift, hs[i] - plane(x, z)); });
    const ag = a.ag || 0, cw = ag ? 0.12 : 0.35;
    const yW = (x, z) => plane(x, z) + lift + (ag ? ag - 0.12 : 0.03), yC = (x, z) => yW(x, z) + 0.12;
    // water: a band from the wall (aEdge 0) to an inset ring (aEdge 1), then the inner polygon
    const minW = Math.min(x1 - x0, z1 - z0), d = Math.min(0.8, minW * 0.18);
    const inner = offsetRing(p, -d), n = p.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, P = p[i], Q = p[j], I = inner[i], J = inner[j];
      Wt.quad([P[0], yW(...P), P[1]], [I[0], yW(...I), I[1]], [J[0], yW(...J), J[1]], [Q[0], yW(...Q), Q[1]], { aEdge: [0, 1, 1, 0] });
    }
    const tris = THREE.ShapeUtils.triangulateShape(inner.map(([x, z]) => new THREE.Vector2(x, z)), []);
    const V = q => [q[0], yW(...q), q[1]];
    for (const [i, j, k] of tris) Wt.tri(V(inner[i]), V(inner[k]), V(inner[j]), { aEdge: 1 }); // (y up: a counter-clockwise (x, z) triangle faces down, so swap)
    // coping: top, inner wall down to the water, outer skirt down to the ground
    const out = offsetRing(p, cw);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, P0 = p[i], P1 = p[j], O0 = out[i], O1 = out[j];
      S.quad([P0[0], yC(...P0), P0[1]], [O0[0], yC(...O0), O0[1]], [O1[0], yC(...O1), O1[1]], [P1[0], yC(...P1), P1[1]], { color: cCoping });
      S.quad([P1[0], yW(...P1) - 0.03, P1[1]], [P1[0], yC(...P1), P1[1]], [P0[0], yC(...P0), P0[1]], [P0[0], yW(...P0) - 0.03, P0[1]], { color: cTile });
      const g0 = heightAt(O0[0], O0[1]) - 0.08, g1 = heightAt(O1[0], O1[1]) - 0.08;
      S.quad([O0[0], g0, O0[1]], [O1[0], g1, O1[1]], [O1[0], yC(...O1), O1[1]], [O0[0], yC(...O0), O0[1]], { color: ag ? cWall : cCoping });
    }
    // collision: the coping's outer edge, like a footprint, high enough (0.9 m over the coping) that a jump can't
    // clear it, so you stop at the pool's edge
    let top = -Infinity, base = Infinity, bx0 = Infinity, bz0 = Infinity, bx1 = -Infinity, bz1 = -Infinity;
    for (const [x, z] of out) { top = Math.max(top, yC(x, z)); base = Math.min(base, heightAt(x, z)); bx0 = Math.min(bx0, x); bz0 = Math.min(bz0, z); bx1 = Math.max(bx1, x); bz1 = Math.max(bz1, z); }
    colliders.add({ rings: [out], top: top + 0.9, base: base - 1 }, bx0, bz0, bx1, bz1);
    return true;
  }

  const group = new THREE.Group(); group.name = 'pools-courts';
  const add = (g, m, name) => { if (!g) return; const o = new THREE.Mesh(g, m); o.name = name; o.matrixAutoUpdate = false; o.receiveShadow = true; group.add(o); return o; };
  add(C.geometry(), M.court, 'courts'); add(Wt.geometry(), M.water, 'pool-water');
  const solid = add(S.geometry(), solidMat, 'pools-courts-solid');
  if (solid) solid.castShadow = true;
  const fm = add(F.geometry(), M.mesh, 'fences'); if (fm) fm.renderOrder = 2;
  return { group, stats, colliders };
}
