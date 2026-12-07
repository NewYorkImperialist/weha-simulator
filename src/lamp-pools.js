// lamp-pools.js: warm pools of light on the ground under the street lamps and lot poles at night.
//
// No lights in the shaders: each pool is an instance of one small grid, draped on the ground and drawn additively over
// what is already there (depth test on, depth write off, pulled toward the camera by a polygon offset so it never
// fights the road paint or the ground). Its brightness falls off from the lamp's foot and fades with fog and with
// uNight (look.js), and the shared material hides itself while uNight is 0, so by day the pools cost nothing.
//
// Builders collect pools as flat [x, z, r, k, ...] (r: radius in m, k: strength) and hand them to lampPools(), which
// returns one mesh (one draw call) for the lot: streets.js for its acorn lamps, landmarks/index.js for the kits'
// lot poles and lamp posts (ctx.lamps: see addLamp below).
import * as THREE from 'three';
import { U } from './look.js';

// The kinds of lamp: radius (m) of the pool and its strength at the centre (linear, added to the lit ground)
export const POOL = {
  acorn: [8, 0.30],      // the Center's black acorn lamps (streets/props.js), ~4.4 m globe
  globe: [7, 0.28],      // double-globe plaza posts, pedestrian lamp posts
  pole: [14, 0.36],        // parking-lot shoebox poles, ~9.5 m
  wall: [3.5, 0.26],       // a lantern by a door
};
// a builder's ctx.lamps (landmarks/index.js hands every builder one): push a pool of the given kind at (x, z)
export const addLamp = (ctx, x, z, kind = 'globe', k = 1) => { const [r, s] = POOL[kind]; ctx?.lamps?.push(x, z, r, s * k); };

let MAT = null;
function material() {
  if (MAT) return MAT;
  MAT = new THREE.ShaderMaterial({
    uniforms: { ...U },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6,
    vertexShader: /* glsl */`
      attribute vec4 aPool;              // x, z, radius, strength
      attribute vec3 aH0, aH1, aH2;      // ground y at the 3 x 3 points (rows: -r, 0, +r in z; columns: in x)
      varying vec2 vD; varying float vK; varying vec3 vWorld;
      vec3 lag(float t) { return vec3(0.5 * t * (t - 1.0), 1.0 - t * t, 0.5 * t * (t + 1.0)); }
      void main() {
        vec2 g = position.xz; vec3 a = lag(g.x), b = lag(g.y);
        float y = b.x * dot(a, aH0) + b.y * dot(a, aH1) + b.z * dot(a, aH2) + 0.12;
        vWorld = (modelMatrix * vec4(aPool.x + g.x * aPool.z, y, aPool.y + g.y * aPool.z, 1.0)).xyz;
        vD = g; vK = aPool.w;
        gl_Position = projectionMatrix * (viewMatrix * vec4(vWorld, 1.0));
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight; uniform vec4 uFog; uniform float uFogDesat;
      varying vec2 vD; varying float vK; varying vec3 vWorld;
      void main() {
        // a lamp over flat ground lights it as (h^2 / (h^2 + d^2))^1.5 (inverse square times the slant); h ~ 0.6 r here,
        // windowed to 0 at the rim
        float d2 = min(dot(vD, vD), 1.0), q = 0.36 / (0.36 + d2), f = q * sqrt(q) * (1.0 - d2) * (1.0 - d2);
        vec3 c = vec3(1.0, 0.68, 0.38) * (vK * f * uNight);
        // the pool as look.js fog() leaves it (only its amount: what is added here is light, not the haze colour)
        vec3 v = vWorld - cameraPosition; float d = length(v), k = uFog.z;
        float fd = 1.0 - exp(-uFog.x * uFog.x * d * d);
        float hi = abs(v.y) > 0.01 ? (exp(-k * cameraPosition.y) - exp(-k * vWorld.y)) / (k * v.y) * d : exp(-k * cameraPosition.y) * d;
        float fo = min(1.0 - (1.0 - fd) * exp(-uFog.y * max(hi, 0.0)), uFog.w);
        c = mix(c, vec3(dot(c, vec3(0.299, 0.587, 0.114))), uFogDesat * fo) * (1.0 - fo);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  // drawn only at night: the renderer skips a mesh whose material is not visible
  Object.defineProperty(MAT, 'visible', { get: () => U.uNight.value > 0, set() {} });
  return MAT;
}

let GRID = null;
function grid() {
  if (GRID) return GRID;
  // a disc of 3 rings x 16 spokes out to 0.85 of the radius (the light there is ~1.5 % of the centre's: the rest of the
  // square would only cost fill), wound to face up
  const P = [0, 0, 0], I = [], R = 3, S = 16;
  for (let i = 1; i <= R; i++) for (let k = 0; k < S; k++) { const a = k / S * Math.PI * 2, r = 0.85 * i / R; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
  const at = (i, k) => i ? 1 + (i - 1) * S + (k % S) : 0;
  for (let k = 0; k < S; k++) I.push(0, at(1, k + 1), at(1, k));
  for (let i = 1; i < R; i++) for (let k = 0; k < S; k++) I.push(at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i, k), at(i + 1, k + 1), at(i + 1, k));
  GRID = new THREE.BufferGeometry(); GRID.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); GRID.setIndex(I);
  return GRID;
}

// pools: flat [x, z, r, k, ...] in the frame heightAt works in. Returns a Mesh (or null when there are none).
export function lampPools(pools, heightAt) {
  const n = Math.floor(pools.length / 4);
  if (!n) return null;
  const G = grid(), geo = new THREE.InstancedBufferGeometry();
  geo.setIndex(G.index.clone()); geo.setAttribute('position', G.attributes.position.clone());
  const P = new Float32Array(n * 4), H = [new Float32Array(n * 3), new Float32Array(n * 3), new Float32Array(n * 3)];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity, rMax = 0;
  for (let i = 0; i < n; i++) {
    const x = pools[i * 4], z = pools[i * 4 + 1], r = pools[i * 4 + 2];
    P.set([x, z, r, pools[i * 4 + 3]], i * 4);
    for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
      const y = heightAt(x + (k - 1) * r, z + (j - 1) * r);
      H[j][i * 3 + k] = y; y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); rMax = Math.max(rMax, r);
  }
  geo.setAttribute('aPool', new THREE.InstancedBufferAttribute(P, 4));
  H.forEach((h, j) => geo.setAttribute(`aH${j}`, new THREE.InstancedBufferAttribute(h, 3)));
  geo.instanceCount = n;
  const c = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  geo.boundingSphere = new THREE.Sphere(c, Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + rMax);
  geo.boundingBox = new THREE.Box3(new THREE.Vector3(x0 - rMax, y0, z0 - rMax), new THREE.Vector3(x1 + rMax, y1 + 0.5, z1 + rMax));
  const mesh = new THREE.Mesh(geo, material());
  mesh.name = 'lamp-pools'; mesh.matrixAutoUpdate = false; mesh.userData.noBatch = true;
  // never a shadow caster (town-world.js and main.js turn castShadow on for everything in the landmarks group)
  Object.defineProperty(mesh, 'castShadow', { get: () => false, set() {} });
  return mesh;
}
