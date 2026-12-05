// terrain.js: the ground mesh and heightAt(x, z), which must agree exactly.
//
// The baked grid (data.terrain) is coarse (~10-30 m). The mesh subdivides each data cell into a finer lattice whose
// vertex heights are bilinear samples of the grid, and splits every lattice quad along the same diagonal. heightAt()
// repeats exactly that: bilinear at the four lattice corners, then the triangle the point falls in. So the player,
// trees and building pads sit on the drawn surface, never floating or sinking.
import * as THREE from 'three';
import { U, LIGHT, FOG, palette } from './look.js';

// hard surfaces (sRGB): fresh dark asphalt on the main streets, older paler asphalt elsewhere, warm grey lots, concrete
// walks, West Hartford Center's red brick paver bands, granite curbs
const SURF = { asphalt: '#58585d', asphaltRes: '#68676a', lot: '#706d68', concrete: '#bdb7aa', brick: '#73453b', mortar: '#968b7d', curb: '#b6b1a8' };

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
export function buildTerrainMaterial(groundTex, field) {
  const { x0, z0, W, D } = field;
  const sf = groundTex.userData.surface;
  const C = h => new THREE.Color(h);
  return new THREE.ShaderMaterial({
    uniforms: {
      ...U, uMap: { value: groundTex }, uRect: { value: new THREE.Vector4(x0, z0, W, D) }, uEdge: { value: C(palette.ground) },
      uField: { value: sf.tex }, uFRect: { value: sf.rect }, uRef: { value: C(palette.ground) },
      uAsphalt: { value: C(SURF.asphalt) }, uAsphaltRes: { value: C(SURF.asphaltRes) }, uLot: { value: C(SURF.lot) },
      uConcrete: { value: C(SURF.concrete) }, uBrick: { value: C(SURF.brick) }, uMortar: { value: C(SURF.mortar) }, uCurb: { value: C(SURF.curb) },
    },
    vertexShader: /* glsl */`
      varying vec3 vWorld, vN;
      void main() { vWorld = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform sampler2D uMap, uField; uniform vec4 uRect, uFRect; uniform vec3 uEdge, uRef;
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
        bool off = any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)));
        vec3 albedo = uEdge;
        if (!off) {
          vec3 soft = texture2D(uMap, vec2(uv.x, 1.0 - uv.y)).rgb;
          vec2 p = vWorld.xz;
          float px = length(fwidth(p));                 // metres per pixel
          float fine = 1.0 - smoothstep(0.03, 0.16, px); // close-up detail, gone before it can shimmer
          float n1 = vn(p * 3.1), n2 = vn(p * 0.55 + 7.1), n3 = vn(p * 11.0 + 2.3), n4 = vn(p * 0.09 + 1.7);
          // lawns: break the paint up near the eye (tufts, then clumps) so it never reads as a smeared texel
          albedo = soft * (1.0 + (n2 - 0.5) * 0.1 + ((n1 - 0.5) * 0.2 + (n3 - 0.5) * 0.16) * fine);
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
  const base = pos.length / 3, mx = x0 + W / 2, mz = z0 + D / 2;
  ring.forEach(v => {
    const x = pos[v * 3], z = pos[v * 3 + 2];
    const ox = Math.abs(x - mx) > W / 2 - 0.01 ? Math.sign(x - mx) : 0, oz = Math.abs(z - mz) > D / 2 - 0.01 ? Math.sign(z - mz) : 0;
    pos.push(x + ox * 8000, pos[v * 3 + 1], z + oz * 8000);
  });
  ring.forEach((v, k) => { const w = ring[(k + 1) % ring.length], s0 = base + k, s1 = base + (k + 1) % ring.length; idx.push(v, w, s0, w, s1, s0); });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = buildTerrainMaterial(groundTex, field);
  const mesh = new THREE.Mesh(geo, mat);
  const group = new THREE.Group();
  group.add(mesh);
  return group;
}
