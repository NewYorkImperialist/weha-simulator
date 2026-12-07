// terrain.js: the ground mesh and heightAt(x, z), which must agree exactly.
//
// The baked grid (data.terrain) is coarse (~10-30 m). The mesh subdivides each data cell into a finer lattice whose
// vertex heights are bilinear samples of the grid, and splits every lattice quad along the same diagonal. heightAt()
// repeats exactly that: bilinear at the four lattice corners, then the triangle the point falls in. So the player,
// trees and building pads sit on the drawn surface, never floating or sinking.
import * as THREE from 'three';
import { U, LIGHT, FOG, palette } from './look.js';

// hard surfaces (sRGB): fresh dark asphalt on the main streets, older paler asphalt elsewhere, lots and driveways a lighter
// warm mid grey (the 2023 photo has them as pale as the streets or paler; warm so the violet shade keeps them grey), concrete
// walks, West Hartford Center's red brick paver bands, granite curbs
const SURF = { asphalt: '#58585d', asphaltRes: '#68676a', lot: '#8e877c', concrete: '#bdb7aa', brick: '#73453b', mortar: '#968b7d', curb: '#b6b1a8' };

// Turf: one description of the lawn, shared by the ground shader here and the grass blades (grass.js), so a blade's
// root is exactly the ground's colour under it and the ground beyond the blades is their average. Everything is
// world-pinned and soft (never per-pixel noise): broad dried-gold and greener patches, darker brushed strokes laid
// along the wind, and mowing stripes on the kept lawns (parks, greens, cemeteries, pitches). t = the turf mask
// (grass.js: r = grass may grow, g = leaf litter, b = mown, a = stripe angle / pi). detail (1 near .. 0 far) fades
// the strokes and stripes out before they can alias.
export const TURF = /* glsl */`
// Integer hash (pcg2d) of the lattice cell floor(p), plus a seed. A float sin/fract hash runs out of float32 bits a few
// km from the origin (cell * 851 passes 2^24), and the "random" leaf cells line up in rows; this one doesn't.
uint tPcg(uvec2 v) {
  v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; return v.x ^ v.y; }
float tHashS(vec2 p, uint s) { return float(tPcg(uvec2(ivec2(floor(p))) + uvec2(s * 0x9E3779B9u, s * 0x85EBCA6Bu)) >> 8u) * (1.0 / 16777216.0); }
float tHash(vec2 p) { return tHashS(p, 0u); }
float tNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(tHash(i), tHash(i + vec2(1.0, 0.0)), f.x), mix(tHash(i + vec2(0.0, 1.0)), tHash(i + 1.0), f.x), f.y); }
const vec2 TURF_WIND = vec2(0.92, 0.39); // the wind blows from the west-southwest, with the sun
vec3 turfMod(vec2 p, vec4 t, float detail) {
  float a = tNoise(p * 0.09 + 3.0), b = tNoise(p * 0.21 + 17.0), c = tNoise(p * 0.035 + 8.0);
  float keep = t.b;                                                                 // kept lawn: evener, greener
  vec3 m = vec3(1.0);
  m *= mix(vec3(1.0), vec3(1.12, 1.04, 0.78), smoothstep(0.55, 0.82, a * 0.65 + c * 0.35) * (0.85 - 0.45 * keep)); // dried, gone gold
  m *= mix(vec3(1.0), vec3(0.86, 1.0, 0.88), smoothstep(0.58, 0.86, b) * (0.55 + 0.3 * keep));                // greener, damper
  m *= 1.0 - 0.09 * smoothstep(0.45, 0.75, tNoise(p * 0.6 + 41.0)) * (1.0 - 0.5 * keep);                    // clumps a little darker
  // brushed strokes along the wind: short touches lighter or darker than the wash (none left far off: skip them)
  if (detail > 0.0) {
    vec2 q = vec2(dot(p, TURF_WIND), dot(p, vec2(-TURF_WIND.y, TURF_WIND.x)));
    q += (vec2(tNoise(p * 0.23 + 5.0), tNoise(p * 0.19 + 23.0)) - 0.5) * 3.0;
    float br = (smoothstep(0.35, 0.65, tNoise(q * vec2(0.9, 3.2) + 3.0)) - 0.5);
    m *= 1.0 + br * 0.09 * detail * (1.0 - 0.6 * keep);
  }
  // mowing stripes, ~1.8 m wide, light and dark as the blades lie toward or away from the eye
  if (keep > 0.01) {
    float an = t.a * 3.14159265; vec2 d = vec2(cos(an), sin(an));
    float s = clamp(sin(dot(p, d) * 1.745) * 2.2, -1.0, 1.0);
    m *= mix(vec3(1.0), vec3(1.0 + 0.09 * s, 1.0 + 0.075 * s, 1.0 + 0.04 * s), keep * mix(0.45, 1.0, detail));
  }
  return m;
}
// Fallen leaves on the ground near the eye: one leaf per ~0.3 m cell where the litter is thick enough, in two offset
// layers. Returns rgb = leaf colour, a = coverage. px = metres per pixel (leaves fade before they shimmer).
uniform vec3 uLeaf[5];
vec4 leafFleck(vec2 p, float litter, float px) {
  vec4 o = vec4(0.0);
  for (int k = 0; k < 2; k++) {
    vec2 q = p / 0.3 + float(k) * vec2(0.5, 0.37), c = floor(q), f = fract(q) - 0.5;
    float h = tHashS(c, uint(11 + k));
    if (h > litter * 0.8) continue;
    f -= (vec2(tHashS(c, 1u), tHashS(c, 2u)) - 0.5) * 0.45;
    float an = tHashS(c, 3u) * 6.2832, cs = cos(an), sn = sin(an);
    vec2 r = vec2(cs * f.x - sn * f.y, sn * f.x + cs * f.y);
    float big = 0.75 + 0.5 * tHashS(c, 4u), cv;
    if (tHashS(c, 5u) < 0.5) { // a maple: a rounded, softly lobed blade
      float lobe = 1.0 + 0.1 * cos(atan(r.y, r.x) * 5.0);
      float e = length(r / (vec2(0.17, 0.15) * big)) / lobe, aa = px / 0.3 * 5.0 + 0.04;
      cv = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, e);
    } else {        // an oak or a birch: a lens, pointed at both ends
      vec2 s = r / (vec2(0.22, 0.09) * big); float aa = px / 0.3 * 5.0 / 0.09 * 0.5 + 0.08;
      cv = (1.0 - smoothstep(1.0 - aa, 1.0 + aa, abs(s.y) + s.x * s.x)) * step(abs(s.x), 1.0);
    }
    if (cv <= 0.0) continue;
    int ci = int(tHashS(c, 6u) * 4.99);
    vec3 col = uLeaf[0];
    for (int j = 1; j < 5; j++) if (j == ci) col = uLeaf[j];
    col *= 0.72 + 0.34 * tHashS(c, 7u);                                              // each leaf its own value
    col = mix(col, vec3(0.32, 0.2, 0.11), 0.35 * step(0.7, tHashS(c, 8u)));          // some already browned
    o = vec4(col, max(o.a, cv));
  }
  return o;
}`;

export function makeHeightField(t) {
  const { x0, z0, dx, dz, nx, nz, h } = t;
  const grid = (x, z) => { // bilinear on the data grid, clamped at the edges
    const fx = Math.min(Math.max((x - x0) / dx, 0), nx - 1.0001), fz = Math.min(Math.max((z - z0) / dz, 0), nz - 1.0001);
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * nx + i;
    return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + nx] * (1 - u) + h[k + nx + 1] * u) * v;
  };
  // lattice: ~6 m cells, at most 256 per side
  const W = dx * (nx - 1), D = dz * (nz - 1);
  const sx = Math.min(256, Math.ceil(W / 6)), sz = Math.min(256, Math.ceil(D / 6)), cx = W / sx, cz = D / sz;
  const heightAt = (x, z) => {
    const fx = Math.min(Math.max((x - x0) / cx, 0), sx - 1e-4), fz = Math.min(Math.max((z - z0) / cz, 0), sz - 1e-4);
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j;
    const X = x0 + i * cx, Z = z0 + j * cz;
    const a = grid(X, Z), b = grid(X + cx, Z), c = grid(X, Z + cz), d = grid(X + cx, Z + cz);
    return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  };
  return { heightAt, grid, x0, z0, W, D, sx, sz, cx, cz };
}

// The terrain mesh, textured with the painted ground canvas (ground.js) in world space, plus an apron out to the
// horizon so the edge of the data never shows as a cliff against the sky.
const BLANK = new THREE.DataTexture(new Uint8Array([255, 0, 0, 0]), 1, 1);
BLANK.needsUpdate = true;
export const leafColors = () => (palette.litter || ['#d9782c']).concat(palette.litter || []).slice(0, 5).map(h => new THREE.Color(h));

export function buildTerrainMaterial(groundTex, field) {
  const { x0, z0, W, D } = field;
  const sf = groundTex.userData.surface;
  const C = h => new THREE.Color(h), rect = new THREE.Vector4(x0, z0, W, D);
  return new THREE.ShaderMaterial({
    uniforms: {
      // uMapRect: the paint canvas's world rect (a streamed tile's canvas runs a few texels past its rect: ground.js).
      // uApron 0: the mesh never leaves the rect (a streamed tile), so nothing is drawn as off the data
      ...U, uMap: { value: groundTex }, uRect: { value: rect }, uMapRect: { value: groundTex.userData.rect || rect }, uApron: { value: field.apron === false ? 0 : 1 }, uEdge: { value: C(palette.ground) },
      uField: { value: sf.tex }, uFRect: { value: sf.rect }, uRef: { value: C(palette.ground) },
      uAsphalt: { value: C(SURF.asphalt) }, uAsphaltRes: { value: C(SURF.asphaltRes) }, uLot: { value: C(SURF.lot) },
      uConcrete: { value: C(SURF.concrete) }, uBrick: { value: C(SURF.brick) }, uMortar: { value: C(SURF.mortar) }, uCurb: { value: C(SURF.curb) },
      // the turf mask (grass.js sets it, and uTurfOn = 1; without it the ground is drawn as before)
      uTurf: { value: BLANK }, uTurfOn: { value: 0 }, uLeaf: { value: leafColors() },
    },
    vertexShader: /* glsl */`
      varying vec3 vWorld, vN;
      void main() { vWorld = position; vN = normal; gl_Position = projectionMatrix * (viewMatrix * vec4(position, 1.0)); }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}${TURF}
      uniform sampler2D uMap, uField, uTurf; uniform vec4 uRect, uMapRect, uFRect; uniform vec3 uEdge, uRef; uniform float uTurfOn, uApron;
      uniform vec3 uAsphalt, uAsphaltRes, uLot, uConcrete, uBrick, uMortar, uCurb;
      varying vec3 vWorld, vN;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + 1.0), f.x), f.y); }
      // coverage of "d < 0", antialiased over about a pixel
      // (fw = fwidth of the field, taken outside any branch: derivatives inside non-uniform control flow are undefined)
      float cov(float d, float fw) { float w = max(fw, 1e-4) * 0.7; return 1.0 - smoothstep(-w, w, d); }
      // brick pavers in a basket weave (orientation-free, so it suits every street angle); px = metres per pixel
      vec3 pavers(vec2 p, float px) {
        vec2 q = p / 0.21, c = floor(q), f = fract(q);
        bool hz = mod(c.x + c.y, 2.0) < 1.0;
        float u = hz ? f.y : f.x, half_ = floor(u * 2.0), v = fract(u * 2.0);
        vec2 id = c * 2.0 + (hz ? vec2(0.0, half_) : vec2(half_, 0.0));
        float m = min(min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)), min(v, 1.0 - v) * 0.5);
        float detail = 1.0 - smoothstep(0.012, 0.035, px);
        vec3 b = uBrick * mix(1.0, 0.82 + 0.34 * h21(id + 3.1), detail);
        return mix(b, uMortar, (1.0 - smoothstep(0.02, 0.02 + px * 4.8, m)) * detail * 0.8);
      }
      void main() {
        vec2 uv = (vWorld.xz - uRect.xy) / uRect.zw;
        // (a tile: never off. The 2x2 pixel quads on its edge have helper lanes just past it, and a branch they skip leaves
        // the lookups' mip level and fwidth undefined there: a hairline of a wrong mip, and the odd off pixel, on every seam)
        bool off = uApron > 0.5 && (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0))));
        vec3 albedo = uEdge;
        if (!off) {
          vec2 p = vWorld.xz, mv = (p - uMapRect.xy) / uMapRect.zw;
          vec3 soft = texture2D(uMap, vec2(mv.x, 1.0 - mv.y)).rgb;
          float px = length(fwidth(p));                 // metres per pixel
          float fine = 1.0 - smoothstep(0.03, 0.16, px); // close-up detail, gone before it can shimmer
          float n1 = vn(p * 3.1), n2 = vn(p * 0.55 + 7.1), n3 = fine > 0.0 ? vn(p * 11.0 + 2.3) : 0.5, n4 = vn(p * 0.09 + 1.7); // (n3 only ever counts times fine)
          // lawns: break the paint up near the eye (tufts, then clumps) so it never reads as a smeared texel
          albedo = soft * (1.0 + (n2 - 0.5) * 0.1 + ((n1 - 0.5) * 0.2 + (n3 - 0.5) * 0.16) * fine);
          vec4 T = vec4(0.0);
          if (uTurfOn > 0.5) {
            T = texture2D(uTurf, uv);
            ivec2 tn = textureSize(uTurf, 0);
            T.a = texelFetch(uTurf, min(ivec2(uv * vec2(tn)), tn - 1), 0).a; // the stripe angle: never blended (uv 1, a tile's far edge: its last texel)
            if (T.r > 0.0) albedo *= mix(vec3(1.0), turfMod(p, T, 1.0 - smoothstep(0.05, 0.4, px)), T.r);
          }
          vec4 F = texture2D(uField, (p - uFRect.xy) / uFRect.zw);
          float dR = F.r * 16.0 - 6.0, dW = F.g * 16.0 - 6.0, dP = F.b * 16.0 - 6.0, cls = F.a * 3.0;
          float fR = fwidth(dR), fW = fwidth(dW), fP = fwidth(dP);
          if (min(min(dR - 5.0, dW), dP) < 0.5) {
            // tree shade and leaf litter painted on the canvas, carried across the hard surfaces as a tint
            vec3 tint = mix(vec3(1.0), clamp(mix(vec3(luma(soft) / luma(uRef)), soft / uRef, 0.35), 0.45, 1.2), 0.7);
            float grain = (n3 - 0.5) * 0.07 * fine + (n1 - 0.5) * 0.04;
            vec3 lot = uLot * (0.93 + 0.12 * n2 + grain);
            albedo = mix(albedo, lot * tint, cov(dP, fP));
            vec3 conc = uConcrete * (0.95 + 0.07 * n2 + grain);
            albedo = mix(albedo, conc * tint, cov(dW, fW));
            float curbed = step(0.5, cls), down = step(1.5, cls), mainSt = step(2.5, cls);
            albedo = mix(albedo, conc * tint, cov(dR - mix(2.6, 4.4, mainSt), fR) * down);       // downtown sidewalk
            // residential streets: a 1.4 m concrete walk behind a 2 m grass tree lawn, unless OSM maps a sidewalk nearby
            float resi = curbed * (1.0 - down) * smoothstep(3.0, 4.5, dW);
            albedo = mix(albedo, conc * tint, cov(abs(dR - 2.75) - 0.7, fR) * resi);
            albedo = mix(albedo, pavers(p, px) * tint, cov(dR - 1.25, fR) * mainSt);            // brick band at the curb
            albedo = mix(albedo, uCurb * tint * (0.96 + 0.06 * n1), cov(dR - 0.2, fR) * curbed); // curb top (geometry close up)
            vec3 asph = mix(uAsphaltRes, uAsphalt, down) * (0.9 + 0.12 * n2 + 0.1 * (n4 - 0.5) + (n3 - 0.5) * 0.12 * fine + (h21(floor(p * 18.0)) - 0.5) * 0.08 * fine);
            asph *= 1.0 - 0.16 * curbed * smoothstep(-0.7, 0.0, dR);                     // gutter grime
            albedo = mix(albedo, asph * tint, cov(dR, fR));
          }
          if (T.g > 0.03 && px < 0.05) { // fallen leaves, crisp near the eye (the canvas carries their colour beyond)
            vec4 lf = leafFleck(p, T.g * (1.0 - 0.75 * cov(dR, fR)), px);
            albedo = mix(albedo, lf.rgb, lf.a * (1.0 - smoothstep(0.025, 0.05, px)));
          }
        }
        vec3 n = normalize(vN);
        gl_FragColor = vec4(fog(twoTone(albedo, n, sunShadow(vWorld, n)), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

export function buildTerrain(field, groundTex) {
  const { grid, x0, z0, W, D, sx, sz, cx, cz } = field;
  const pos = [], idx = [];
  for (let j = 0; j <= sz; j++) for (let i = 0; i <= sx; i++) {
    const x = x0 + i * cx, z = z0 + j * cz;
    pos.push(x, grid(x, z), z);
  }
  const row = sx + 1;
  for (let j = 0; j < sz; j++) for (let i = 0; i < sx; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, c, b, c, d, b); // diagonal c-b: heightAt() splits the same way
  }
  // apron: every border vertex is pushed 8 km straight out at its own height, so the ground runs on to the horizon
  // with no seam or gap (outside the data it takes the plain ground colour)
  const ring = [];
  for (let i = 0; i <= sx; i++) ring.push(i);
  for (let j = 1; j <= sz; j++) ring.push(j * row + sx);
  for (let i = sx - 1; i >= 0; i--) ring.push(sz * row + i);
  for (let j = sz - 1; j >= 1; j--) ring.push(j * row);
  // Lit as it was, the low sun drew dark rays across the plain: every 8 km strip tilted with its own rim segment, carried
  // its rim vertex's normal all the way out, and ran each bump on the rim on as a straight ridge. So the apron has its
  // own copy of the rim (same heights: no gap) with the rim's normals blurred over ~B vertices each way, and its far edge
  // takes the rim's heights blurred the same way, normals straight up.
  const base = pos.length / 3, mx = x0 + W / 2, mz = z0 + D / 2, R = ring.length, B = 60;
  const blur = f => { const out = []; for (let k = 0; k < R; k++) { let a = 0; for (let q = -B; q <= B; q++) a += f(ring[(k + q + R) % R]); out.push(a / (2 * B + 1)); } return out; };
  const farY = blur(v => pos[v * 3 + 1]);
  ring.forEach(v => pos.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]));
  ring.forEach((v, k) => {
    const x = pos[v * 3], z = pos[v * 3 + 2];
    const ox = Math.abs(x - mx) > W / 2 - 0.01 ? Math.sign(x - mx) : 0, oz = Math.abs(z - mz) > D / 2 - 0.01 ? Math.sign(z - mz) : 0;
    pos.push(x + ox * 8000, farY[k], z + oz * 8000);
  });
  const nGrid = idx.length;
  for (let k = 0; k < R; k++) {
    const k1 = (k + 1) % R, v = base + k, w = base + k1, s0 = base + R + k, s1 = base + R + k1;
    idx.push(v, w, s0, w, s1, s0);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx.slice(0, nGrid)); // normals from the grid alone
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal, n = new THREE.Vector3();
  const [bx, by, bz] = [nrm.getX, nrm.getY, nrm.getZ].map(g => blur(v => g.call(nrm, v)));
  for (let k = 0; k < R; k++) {
    n.set(bx[k], by[k], bz[k]).normalize();
    nrm.setXYZ(base + k, n.x, n.y, n.z);
    nrm.setXYZ(base + R + k, 0, 1, 0);
  }
  geo.setIndex(idx);
  const mat = buildTerrainMaterial(groundTex, field);
  groundTex.userData.terrainMaterial = mat; // grass.js hands it the turf mask
  const mesh = new THREE.Mesh(geo, mat);
  const group = new THREE.Group();
  group.add(mesh);
  return group;
}

// ---- the streamed town (town-world.js) ---------------------------------------------------------------------------
// The town's regional grid sampled on ONE world-aligned lattice of `cell` metres (tile edges are multiples of it), so
// every tile's mesh is built from exactly the heightAt() samples its neighbours use: shared edges are bit-identical
// and nothing floats or sinks. Same bilinear-then-triangle rule as makeHeightField (diagonal c-b).
//
// Detail patches (t.detail, tools/town_terrain_detail.py): bare-earth DEM boxes round hand-built landmarks whose ground
// the lattice smooths away (a retaining wall, a terrace; 1 m cells) and round the I-84 cuts under the overpasses (2 m
// cells). Every lattice cell touching a box is meshed at the patch's cell instead (the nearest step that divides the
// lattice cell: 2 m on a 20 m lattice, 25/13 m on 25 m); a fine node takes lattice + w * (patch - lattice), with w rising
// from 0 at the box edge to 1 `taper` m inside, so the refined cells meet the plain lattice exactly (w = 0 there) and
// heightAt() follows the same fine triangles.
export function makeLatticeField(t, cell = 10, { coarseMin = 0 } = {}) { // coarseMin: mesh patches coarser than 1 m at no finer than this (phones)
  const { x0, z0, dx, dz, nx, nz, h } = t;
  const inner = (x, z) => {
    const fx = Math.min(Math.max((x - x0) / dx, 0), nx - 1.0001), fz = Math.min(Math.max((z - z0) / dz, 0), nz - 1.0001);
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * nx + i;
    return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + nx] * (1 - u) + h[k + nx + 1] * u) * v;
  };
  // past the lattice (the outer tiles reach a few hundred metres beyond it) the clamped edge row would run on as
  // straight ridges to the horizon; there the edge is blurred along itself, wider the further out
  const xMax = x0 + dx * (nx - 1), zMax = z0 + dz * (nz - 1);
  const grid = (x, z) => {
    const ox = Math.max(x0 - x, 0, x - xMax), oz = Math.max(z0 - z, 0, z - zMax);
    if (ox === 0 && oz === 0) return inner(x, z);
    const d = Math.hypot(ox, oz), s = dx + d * 0.4, w = Math.min(d / 300, 1), ax = oz > 0 ? 1 : 0, az = ox > 0 ? 1 : 0;
    let sum = 0;
    for (let k = -6; k <= 6; k++) sum += inner(x + k * s * ax, z + k * s * az);
    return inner(x, z) + (sum / 13 - inner(x, z)) * w * w * (3 - 2 * w);
  };
  const tri = (fx, fz, a, b, c, d) => { const u = fx - Math.floor(fx), v = fz - Math.floor(fz); return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); };
  const coarseAt = (x, z) => {
    const fx = x / cell, fz = z / cell, X = Math.floor(fx) * cell, Z = Math.floor(fz) * cell;
    return tri(fx, fz, grid(X, Z), grid(X + cell, Z), grid(X, Z + cell), grid(X + cell, Z + cell));
  };
  // ---- detail patches: refined lattice cells, and the 1 m node heights in them
  for (const p of t.detail || []) if (!p.h && p.hd) { // (packed: q cm steps, each minus the value a row above)
    const h = new Int32Array(p.hd.length), q = p.q || 1;
    for (let i = 0; i < h.length; i++) h[i] = p.hd[i] + (i >= p.nx ? h[i - p.nx] : 0);
    p.h = Array.from(h, v => v * q);
  }
  const patches = (t.detail || []).filter(p => p.cell >= 1 && Number.isInteger(p.cell) && cell % 1 === 0 && p.h?.length === p.nx * p.nz).map(p => ({
    ...p, x1: p.x0 + (p.nx - 1) * p.cell, z1: p.z0 + (p.nz - 1) * p.cell, f: cell / Math.max(1, Math.round(cell / (p.cell > 1 ? Math.max(p.cell, coarseMin) : p.cell))),
    ci0: Math.floor(p.x0 / cell), ci1: Math.ceil((p.x0 + (p.nx - 1) * p.cell) / cell) - 1, cj0: Math.floor(p.z0 / cell), cj1: Math.ceil((p.z0 + (p.nz - 1) * p.cell) / cell) - 1 }));
  // the fine step of a refined lattice cell (0: not refined)
  const refined = (i, j) => { for (const p of patches) if (i >= p.ci0 && i <= p.ci1 && j >= p.cj0 && j <= p.cj1) return p.f; return 0; };
  const smooth = e => { const q = Math.min(Math.max(e, 0), 1); return q * q * (3 - 2 * q); };
  // a fine node: the lattice plus the patch's pull (bilinear in the patch's grid; exact at its own nodes); its weight w
  const nodeW = (x, z) => {
    for (const p of patches) if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1) {
      const e = Math.min(x - p.x0, p.x1 - x, z - p.z0, p.z1 - z), w = smooth(e / p.taper);
      if (w <= 0) continue;
      if (p.cell === 1 && x % 1 === 0 && z % 1 === 0) return [w, p.h[(z - p.z0) * p.nx + (x - p.x0)] / 100];
      const fx = Math.min((x - p.x0) / p.cell, p.nx - 1.0001), fz = Math.min((z - p.z0) / p.cell, p.nz - 1.0001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * p.nx + i;
      return [w, ((p.h[k] * (1 - u) + p.h[k + 1] * u) * (1 - v) + (p.h[k + p.nx] * (1 - u) + p.h[k + p.nx + 1] * u) * v) / 100];
    }
    return null;
  };
  const node = (x, z) => { const c = coarseAt(x, z), q = nodeW(x, z); return q ? c + q[0] * (q[1] - c) : c; };
  let bx0 = Infinity, bz0 = Infinity, bx1 = -Infinity, bz1 = -Infinity; // the refined cells' bounds (a cheap first test)
  for (const p of patches) { bx0 = Math.min(bx0, p.ci0 * cell); bz0 = Math.min(bz0, p.cj0 * cell); bx1 = Math.max(bx1, (p.ci1 + 1) * cell); bz1 = Math.max(bz1, (p.cj1 + 1) * cell); }
  const heightAt = (x, z) => {
    const ci = Math.floor(x / cell), cj = Math.floor(z / cell), f = x >= bx0 && x < bx1 && z >= bz0 && z < bz1 ? refined(ci, cj) : 0;
    if (f === 1) { const X = Math.floor(x), Z = Math.floor(z); return tri(x, z, node(X, Z), node(X + 1, Z), node(X, Z + 1), node(X + 1, Z + 1)); }
    if (f) {
      const n = Math.round(cell / f), a = Math.min(n - 1, Math.floor((x - ci * cell) / f)), b = Math.min(n - 1, Math.floor((z - cj * cell) / f));
      const X = ci * cell + a * f, Z = cj * cell + b * f, X1 = ci * cell + (a + 1) * f, Z1 = cj * cell + (b + 1) * f; // (the mesh's own node positions)
      return tri(a + (x - X) / f, b + (z - Z) / f, node(X, Z), node(X1, Z), node(X, Z1), node(X1, Z1));
    }
    return coarseAt(x, z);
  };
  return { heightAt, grid, cell, x0, z0, W: dx * (nx - 1), D: dz * (nz - 1), detail: patches.length ? { refined, node, nodeW } : null };
}

// One tile of ground on the lattice: rect [x0, z0, x1, z1] (multiples of the cell), the terrain shader over the
// tile's own painted canvas and surface field, and a 3 m skirt round the rim (hides any hairline crack where a
// detailed tile meets the coarse far ground). Lattice cells under a detail patch are meshed at its step (makeLatticeField).
export function buildTerrainTile(field, rect, groundTex, step = field.cell) {
  const [rx0, rz0, rx1, rz1] = rect, n = Math.round((rx1 - rx0) / step), m = Math.round((rz1 - rz0) / step), { grid } = field;
  const D = step === field.cell ? field.detail : null, fine = [];
  if (D) for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const f = D.refined(Math.round(rx0 / step) + i, Math.round(rz0 / step) + j); if (f) fine.push([i, j, f]); }
  const fineV = fine.reduce((s, q) => s + (Math.round(step / q[2]) + 1) ** 2, 0);
  const row = n + 1, pos = new Float32Array((row * (m + 1) + 2 * (n + m) * 2 + fineV) * 3), idx = [];
  let v = 0;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = rx0 + i * step, z = rz0 + j * step; pos[v++] = x; pos[v++] = grid(x, z); pos[v++] = z; }
  const skip = new Set(fine.map(([i, j]) => j * n + i));
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (skip.has(j * n + i)) continue; const a = j * row + i, b = a + 1, c = a + row, d = c + 1; idx.push(a, c, b, c, d, b); }
  const ring = [];
  for (let i = 0; i <= n; i++) ring.push(i);
  for (let j = 1; j <= m; j++) ring.push(j * row + n);
  for (let i = n - 1; i >= 0; i--) ring.push(m * row + i);
  for (let j = m - 1; j >= 1; j--) ring.push(j * row);
  const base = v / 3;
  ring.forEach(k => { pos[v++] = pos[k * 3]; pos[v++] = pos[k * 3 + 1] - 3; pos[v++] = pos[k * 3 + 2]; });
  ring.forEach((k, q) => { const w = ring[(q + 1) % ring.length], s0 = base + q, s1 = base + (q + 1) % ring.length; idx.push(k, w, s0, w, s1, s0, k, s0, w, w, s0, s1); });
  // refined cells: (k + 1)^2 nodes each at the fine step f = step / k (the shared edges are duplicated: same positions,
  // same heights)
  const fineStart = v / 3, fineF = [];
  for (const [ci, cj, f] of fine) {
    const k = Math.round(step / f), b0 = v / 3, X0 = rx0 + ci * step, Z0 = rz0 + cj * step, r = k + 1;
    for (let j = 0; j <= k; j++) for (let i = 0; i <= k; i++) { const x = X0 + i * f, z = Z0 + j * f; pos[v++] = x; pos[v++] = D.node(x, z); pos[v++] = z; fineF.push(f); }
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const a = b0 + j * r + i, b = a + 1, c = a + r, d = c + 1; idx.push(a, c, b, c, d, b); }
  }
  // normals from the height field itself (not from this tile's triangles), so both sides of a seam light alike; under a
  // patch, from the 1 m nodes, blended by the patch weight (plain lattice normals where it fades out)
  const nrm = new Float32Array(v), e = step;
  for (let k = 0; k < v; k += 3) {
    const x = pos[k], z = pos[k + 2];
    let gx = (grid(x + e, z) - grid(x - e, z)) / (2 * e), gz = (grid(x, z + e) - grid(x, z - e)) / (2 * e);
    if (k >= fineStart * 3) {
      const q = D.nodeW(x, z), f = fineF[k / 3 - fineStart];
      if (q) { const fx = (D.node(x + f, z) - D.node(x - f, z)) / (2 * f), fz = (D.node(x, z + f) - D.node(x, z - f)) / (2 * f); gx += (fx - gx) * q[0]; gz += (fz - gz) * q[0]; }
    }
    const L = Math.hypot(gx, 1, gz);
    nrm[k] = -gx / L; nrm[k + 1] = 1 / L; nrm[k + 2] = -gz / L;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, v), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setIndex(idx); geo.computeBoundingSphere();
  const mat = buildTerrainMaterial(groundTex, { x0: rx0, z0: rz0, W: rx1 - rx0, D: rz1 - rz0, apron: false });
  groundTex.userData.terrainMaterial = mat; // grass.js hands it the turf mask
  const mesh = new THREE.Mesh(geo, mat);
  mesh.matrixAutoUpdate = false;
  return mesh;
}

// The ground past the streamed tiles: the regional grid on a coarse lattice (aligned to the tiles), plus an apron to
// the horizon, in the plain ground colour with the same light and fog. setHoles(rects) collapses the tiles a
// detailed tile is drawing (one draw call; the vertex shader drops triangles whose tile is set in a one-texel-a-tile mask).
// the far ground's colour: a tile's painted lawn (patches, shade, litter, turf) reads about half as bright and less blue than
// the plain ground colour, so the edge of the loaded tiles showed as a pale band; this matches it
const FAR_GROUND = () => new THREE.Color(palette.ground).multiply(new THREE.Color(0.5, 0.47, 0.24));
export function buildFarTerrain(field, tile = 1000, step = 50) {
  const { grid } = field, x0 = Math.floor(field.x0 / tile) * tile, z0 = Math.floor(field.z0 / tile) * tile;
  const x1 = Math.ceil((field.x0 + field.W) / tile) * tile, z1 = Math.ceil((field.z0 + field.D) / tile) * tile;
  const n = (x1 - x0) / step, m = (z1 - z0) / step, P = [], T = [];
  const vtx = (x, z, tx, tz) => { P.push(x, grid(x, z), z); T.push(tx, tz); };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const ax = x0 + i * step, az = z0 + j * step, bx = ax + step, bz = az + step;
    const tx = Math.floor((ax + step / 2) / tile) * tile + tile / 2, tz = Math.floor((az + step / 2) / tile) * tile + tile / 2;
    vtx(ax, az, tx, tz); vtx(ax, bz, tx, tz); vtx(bx, az, tx, tz); vtx(ax, bz, tx, tz); vtx(bx, bz, tx, tz); vtx(bx, az, tx, tz);
  }
  // apron: each rim edge pushed 8 km out at its own height (never collapsed)
  const rim = [];
  for (let i = 0; i <= n; i++) rim.push([x0 + i * step, z0]);
  for (let j = 1; j <= m; j++) rim.push([x1, z0 + j * step]);
  for (let i = n - 1; i >= 0; i--) rim.push([x0 + i * step, z1]);
  for (let j = m - 1; j >= 0; j--) rim.push([x0, z0 + j * step]);
  const out = ([x, z]) => [x + (x <= x0 ? -8000 : x >= x1 ? 8000 : 0), z + (z <= z0 ? -8000 : z >= z1 ? 8000 : 0)];
  for (let k = 0; k + 1 < rim.length; k++) {
    const a = rim[k], b = rim[k + 1], A = out(a), B = out(b), ha = grid(...a), hb = grid(...b);
    for (const [x, y, z] of [[...a, ha], [...A, ha], [...b, hb], [...b, hb], [...A, ha], [...B, hb]].map(([x, z, y]) => [x, y, z])) { P.push(x, y, z); T.push(1e7, 1e7); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('aTile', new THREE.Float32BufferAttribute(T, 2));
  geo.computeVertexNormals();
  // flat-shaded triangles from the soup: smooth the normals by welding on position
  // (the apron's long thin strips are left out of the weld: each tilts with its rim edge's height step, which drew
  // light and dark stripes out to the horizon; an apron vertex takes the welded normal of its rim point instead)
  { const p = geo.attributes.position, nrm = geo.attributes.normal, acc = new Map(), nGrid = n * m * 6;
    for (let i = 0; i < nGrid; i++) { const k = `${p.getX(i)},${p.getZ(i)}`; const a = acc.get(k) || [0, 0, 0]; a[0] += nrm.getX(i); a[1] += nrm.getY(i); a[2] += nrm.getZ(i); acc.set(k, a); }
    const set = (i, k) => { const a = acc.get(k) || [0, 1, 0], L = Math.hypot(...a) || 1; nrm.setXYZ(i, a[0] / L, a[1] / L, a[2] / L); };
    for (let i = 0; i < nGrid; i++) set(i, `${p.getX(i)},${p.getZ(i)}`);
    for (let k = 0, i = nGrid; k + 1 < rim.length; k++, i += 6) {
      const ka = `${rim[k][0]},${rim[k][1]}`, kb = `${rim[k + 1][0]},${rim[k + 1][1]}`;
      [ka, ka, kb, kb, ka, kb].forEach((key, q) => set(i + q, key));
    } }
  // the holes: one texel per tile of the mesh (1 = a detailed tile is drawn there), one lookup a vertex
  const ntx = (x1 - x0) / tile, ntz = (z1 - z0) / tile, holeBits = new Uint8Array(ntx * ntz);
  const holeTex = new THREE.DataTexture(holeBits, ntx, ntz, THREE.RedFormat, THREE.UnsignedByteType); holeTex.needsUpdate = true;
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...U, uHoleTex: { value: holeTex }, uHoleRect: { value: new THREE.Vector3(x0, z0, tile) }, uCol: { value: FAR_GROUND() } },
    vertexShader: /* glsl */`
      attribute vec2 aTile; uniform sampler2D uHoleTex; uniform vec3 uHoleRect;
      varying vec3 vWorld, vN;
      void main() {
        if (aTile.x < 1e6) {
          ivec2 c = ivec2(floor((aTile - uHoleRect.xy) / uHoleRect.z));
          if (texelFetch(uHoleTex, c, 0).r > 0.5) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; }
        }
        vWorld = position; vN = normal; gl_Position = projectionMatrix * (viewMatrix * vec4(position, 1.0));
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform vec3 uCol; varying vec3 vWorld, vN;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + 1.0), f.x), f.y); }
      void main() {
        vec3 n = normalize(vN), c = uCol * (0.9 + 0.16 * vn(vWorld.xz * 0.011) + 0.06 * vn(vWorld.xz * 0.05));
        gl_FragColor = vec4(fog(twoTone(c, n, sunShadow(vWorld, n)), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.name = 'far-terrain';
  const setHoles = rects => {
    holeBits.fill(0);
    for (const [a, b, c, d] of rects) { const i = Math.floor(((a + c) / 2 - x0) / tile), j = Math.floor(((b + d) / 2 - z0) / tile); if (i >= 0 && j >= 0 && i < ntx && j < ntz) holeBits[j * ntx + i] = 255; }
    holeTex.needsUpdate = true;
  };
  return { mesh, setHoles };
}
