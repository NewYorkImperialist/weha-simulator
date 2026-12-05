// trees.js: instanced trees for a New England town in late October.
//
// Kinds (near prototypes, each one merged, indexed geometry):
//   0 maple   round crown of seven lumpy leaf clusters on three limbs: orange, scarlet, gold
//   1 oak     broad, flatter crown on wide limbs: still green-bronze to russet
//   2 street  small compact crown for the dense downtown blocks (pear, honeylocust)
//   3 conifer tiered white pine / spruce
//   4 sparse  a maple that has dropped most of its leaves: bare limbs and twigs, three small clusters left
// Crowns are several overlapping clusters, each shaded with a normal halfway between its own centre and the crown's,
// so the crown reads as a few rounded painterly masses, not one ball. Each cluster carries its own value and a slight
// hue shift in the vertex colour; each tree its own hue, value and saturation (instanceColor).
//
// Where they come from: OSM natural=tree points; parks and woods (clustered scatter); street trees down both sides of
// every road in the tree lawn (10-16 m apart with gaps, one species per street most of the way; small, regular and
// sparser in the dense downtown blocks); and big old yard trees behind the houses. Nothing lands on roads, paths,
// water, pitches or in buildings, and nothing within a few metres of the spawn point.
//
// Drawing: two tiers. Near (within R of the camera): one InstancedMesh per kind, refilled from precomputed matrices
// every ~20 m of travel. Far: one cheap lumpy blob (or a cone) per tree, in 400 m cells (one InstancedMesh per far
// prototype per cell, frustum-culled, switched off past FAR); its vertex shader collapses the trees the near tier
// is drawing, so nothing is drawn twice. Each tree also paints a shade pool and leaf litter into the ground canvas.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial, U, LIGHT, FOG } from './look.js';
import { toPts, inside, rng, area } from './geom.js';

const FAR_CELL = 400, FAR = 1600;
const MAPLE = 0, OAK = 1, STREET = 2, CONIFER = 3, SPARSE = 4;
const CROWN_R = [3.4, 4.0, 1.9, 2.2, 2.6]; // crown radius at scale 1 (litter, spacing)
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const mobile = () => !!(globalThis.matchMedia?.('(pointer: coarse)').matches && navigator.maxTouchPoints > 0) ||
  /Android|iPhone|iPad|iPod|Mobile/i.test(globalThis.navigator?.userAgent || '');

// ---------------------------------------------------------------- prototypes
// Every part: position, normal, color (per-vertex shade), aTint (how much the per-tree colour applies).
function finish(geo, colorAt, tint, normalAt = null) {
  if (geo.index) geo = geo.toNonIndexed();
  const p = geo.attributes.position, n = p.count, c = new Float32Array(n * 3), v = new THREE.Vector3(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(p, i);
    colorAt(v, col); c.set([col.r, col.g, col.b], i * 3);
    if (normalAt) { const nv = normalAt(v); geo.attributes.normal.setXYZ(i, nv.x, nv.y, nv.z); }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  geo.setAttribute('aTint', new THREE.BufferAttribute(new Float32Array(n).fill(tint), 1));
  geo.deleteAttribute('uv');
  return geo;
}
const barkCol = () => new THREE.Color(palette.trunk);
// a tapered wooden limb from a to b (radii ra, rb)
function limb(a, b, ra, rb, sides = 5) {
  const d = b.clone().sub(a), L = d.length();
  const g = new THREE.CylinderGeometry(rb, ra, L, sides, 1, true).translate(0, L / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z);
  const bark = barkCol();
  return finish(g, (p, c) => c.copy(bark).multiplyScalar(0.7 + 0.3 * Math.min(1, p.y / 3)), 0); // the foot sits in contact shade
}
// a crown from clusters [x, y, z, r, value, hue]; C = crown centre (soft normals lean out from it)
function crown(clusters, C, detail, squash = 0.88) {
  let lo = Infinity, hi = -Infinity;
  for (const [, y, , r] of clusters) { lo = Math.min(lo, y - r * squash); hi = Math.max(hi, y + r * squash); }
  return clusters.map(([x, y, z, r, val = 1, hue = 0]) => {
    const c = V(x, y, z), g = new THREE.IcosahedronGeometry(r, detail).scale(1, squash, 1).translate(x, y, z);
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    return finish(g,
      (p, col) => { const k = (0.7 + 0.42 * (p.y - lo) / (hi - lo)) * val; col.setRGB(k, k * (1 + hue * 0.07), k * (1 - hue * 0.1)); },
      1,
      p => a.subVectors(p, c).normalize().multiplyScalar(0.55).add(b.subVectors(p, C).normalize().multiplyScalar(0.45)).normalize());
  });
}
const indexed = parts => mergeVertices(mergeGeometries(parts), 1e-4);

function nearPrototypes() {
  const r = rng(11), j = (a = 1) => (r() - 0.5) * a;
  const stem = (h, r0, r1) => limb(V(0, -0.3, 0), V(0, h, 0), r0, r1, 7);
  // maple: trunk forks into three limbs; seven clusters round a big heart
  const mC = V(0, 6.3, 0), mapleCl = [[0, 6.2, 0, 2.6, 0.96, 0]];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + j(0.5), d = 1.9 + j(0.4);
    mapleCl.push([Math.cos(a) * d, 6.2 + [-0.9, 0.5, -0.3, 0.9, -0.6, 0.2][i], Math.sin(a) * d, 1.55 + r() * 0.4, 0.9 + r() * 0.2, j(2)]);
  }
  mapleCl.push([0.3, 8.1, -0.2, 1.5, 1.06, 0.6]);
  const maple = indexed([stem(3.6, 0.24, 0.16), ...[0, 2.1, 4.2].map(a => limb(V(0, 3.3, 0), V(Math.cos(a) * 1.5, 5.4, Math.sin(a) * 1.5), 0.17, 0.08)), ...crown(mapleCl, mC, 1)]);

  // oak: short thick trunk, wide limbs, a broad flat-topped crown
  const oC = V(0, 6.0, 0), oakCl = [[0, 6.3, 0, 2.7, 0.95, 0]];
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2 + j(0.4), d = 2.7 + j(0.6);
    oakCl.push([Math.cos(a) * d, 5.6 + j(1.2), Math.sin(a) * d, 1.6 + r() * 0.5, 0.86 + r() * 0.24, j(2)]);
  }
  const oak = indexed([stem(3.4, 0.34, 0.24), ...[0.4, 1.9, 3.5, 5.0].map(a => limb(V(0, 3.0, 0), V(Math.cos(a) * 2.6, 5.0, Math.sin(a) * 2.6), 0.2, 0.09)), ...crown(oakCl, oC, 1, 0.78)]);

  // street: small upright oval for tree pits downtown
  const sC = V(0, 4.8, 0);
  const street = indexed([stem(2.8, 0.16, 0.11), ...crown([[0, 4.6, 0, 1.75, 0.95, 0], [0.5, 5.9, -0.3, 1.35, 1.05, 0.5], [-0.8, 4.3, 0.6, 1.25, 0.9, -0.6], [0.8, 4.0, 0.6, 1.2, 0.92, 0.4], [-0.3, 6.6, 0.2, 1.0, 1.08, 0.2], [0.1, 4.1, -1.0, 1.2, 0.88, -0.3]], sC, 1)]);

  // conifer: four irregular tiers, darker toward the bottom
  const tiers = [[2.4, 3.6, 3.0], [2.0, 3.2, 4.7], [1.5, 2.8, 6.3], [1.0, 2.4, 7.7], [0.55, 1.6, 8.9]];
  const conifer = indexed([stem(2.4, 0.22, 0.15), ...tiers.map(([rad, h, y], i) => {
    const g = new THREE.ConeGeometry(rad, h, 9, 1, false).translate(j(0.25), y, j(0.25));
    const k = 0.78 + i * 0.08 + j(0.06);
    return finish(g, (p, c) => { const t = k * (0.85 + 0.15 * Math.min(1, Math.max(0, (p.y - y + h / 2) / h))); c.setRGB(t, t, t); }, 1);
  })]);

  // sparse: a maple that has dropped most of its leaves: limbs and twigs show, three small clusters hang on
  const parts = [stem(3.8, 0.28, 0.18)];
  const tips = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + j(0.5), top = V(Math.cos(a) * 2.3, 6.8 + j(1.2), Math.sin(a) * 2.3), mid = V(Math.cos(a) * 0.9, 4.8, Math.sin(a) * 0.9);
    parts.push(limb(V(0, 3.5, 0), mid, 0.15, 0.1), limb(mid, top, 0.1, 0.04));
    for (let t = 0; t < 2; t++) parts.push(limb(top, top.clone().add(V(j(1.6), 0.6 + r() * 0.8, j(1.6))), 0.04, 0.015, 3));
    tips.push(top);
  }
  parts.push(limb(V(0, 3.8, 0), V(j(0.4), 8.4, j(0.4)), 0.12, 0.04));
  parts.push(...crown([[tips[0].x, tips[0].y, tips[0].z, 1.3, 1, 0.3], [tips[2].x, tips[2].y + 0.3, tips[2].z, 1.1, 0.92, -0.5], [0.2, 7.0, 0.3, 1.4, 1.04, 0.5]], V(0, 6.5, 0), 1, 0.8));
  const sparse = indexed(parts);
  return [maple, oak, street, conifer, sparse];
}

// far: a lumpy blob (one smooth heart and two lumps) on a stick, or a two-tier cone
function farPrototypes(phone) {
  const stem = limb(V(0, -0.3, 0), V(0, 3.6, 0), 0.3, 0.22, 4);
  const C = V(0, 6.3, 0), blob = indexed([stem, ...crown([[0, 6.3, 0, phone ? 3.3 : 3.0, 0.96, 0]], C, 1, 0.86), ...(phone ? [] : crown([[1.4, 5.6, 1.0, 1.9, 0.9, -0.5], [-1.1, 7.2, -0.8, 1.8, 1.05, 0.5]], C, 0, 0.86))]);
  const cone = indexed([limb(V(0, -0.3, 0), V(0, 2.4, 0), 0.22, 0.15, 4),
    ...[[2.3, 5.0, 3.6, 0.82], [1.4, 4.4, 6.9, 0.95]].map(([rad, h, y, k]) => finish(new THREE.ConeGeometry(rad, h, 7).translate(0, y, 0), (p, c) => c.setRGB(k, k, k), 1))]);
  return [blob, cone];
}

// The far tier's material: solidMaterial plus a cut-out (uNear: xyz = where the near tier was filled, w = its radius).
function farMaterial(uNear) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uNear },
    vertexColors: true,
    vertexShader: /* glsl */`
      uniform vec4 uNear;
      attribute float aTint;
      varying vec3 vCol, vN, vWorld;
      void main() {
        mat4 m = modelMatrix * instanceMatrix;
        vWorld = m[3].xyz; vCol = vec3(0.0); vN = vec3(0.0, 1.0, 0.0);
        if (distance(vWorld, uNear.xyz) < uNear.w) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; } // the near tier has it
        vCol = color * mix(vec3(1.0), instanceColor, aTint);
        vec4 wp = m * vec4(position, 1.0); vWorld = wp.xyz;
        vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      varying vec3 vCol, vN, vWorld;
      void main() {
        vec3 n = normalize(vN);
        gl_FragColor = vec4(fog(twoTone(vCol, n, sunShadow(vWorld, n)), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// The far tier in the sun's depth pass (shadows.js): the same cut-out, no colour.
function farDepthMaterial(uNear) {
  return new THREE.ShaderMaterial({
    uniforms: { uNear }, colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2.2, polygonOffsetUnits: 2,
    vertexShader: /* glsl */`
      uniform vec4 uNear;
      void main() {
        mat4 m = modelMatrix * instanceMatrix;
        if (distance(m[3].xyz, uNear.xyz) < uNear.w) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; }
        gl_Position = projectionMatrix * viewMatrix * m * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`void main() { gl_FragColor = vec4(1.0); }`,
  });
}

// ---------------------------------------------------------------- placement
export function buildTrees(data, heightAt, buildings, ground, spawn = { x: 0, z: 0 }, seed = 42) {
  const phone = mobile(), r = rng(seed), trees = [];
  const maskAt = ground.maskAt || ((x, z) => ground.blocked(x, z) ? 1 : 0);
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  const clear = (x, z, c) => !inBuilding(x, z) && ![[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].some(([a, b]) => inBuilding(x + a * c, z + b * c));
  const spawnZone = (x, z) => (x - spawn.x) ** 2 + (z - spawn.z) ** 2 < 25 || (Math.abs(x - spawn.x) < 4 && z - spawn.z > -3 && z - spawn.z < 14); // the player and the camera behind them

  // spacing: a hash of 6 m cells
  const hash = new Map(), HC = 6, hk = (i, k) => i * 100003 + k;
  const crowded = (x, z, d) => {
    const i0 = Math.floor(x / HC), k0 = Math.floor(z / HC);
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let k = k0 - 1; k <= k0 + 1; k++) for (const t of hash.get(hk(i, k)) || []) if ((t.x - x) ** 2 + (t.z - z) ** 2 < d * d) return true;
    return false;
  };
  const add = t => { trees.push(t); const k = hk(Math.floor(t.x / HC), Math.floor(t.z / HC)); (hash.get(k) || hash.set(k, []).get(k)).push(t); return t; };

  // dense downtown blocks: building cover over a 120 m window above ~28%
  const CC = 40, cover = new Map();
  for (const b of buildings.records) {
    const [x0, z0, x1, z1] = b.box, k = hk(Math.floor((x0 + x1) / 2 / CC), Math.floor((z0 + z1) / 2 / CC));
    cover.set(k, (cover.get(k) || 0) + Math.abs(area(b.rings[0])));
  }
  const denseAt = (x, z) => {
    const i0 = Math.floor(x / CC), k0 = Math.floor(z / CC); let s = 0;
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let k = k0 - 1; k <= k0 + 1; k++) s += cover.get(hk(i, k)) || 0;
    return s / (9 * CC * CC) > 0.28;
  };

  // species mixes: [kind, weight]
  const pick = mix => { let u = r() * mix.reduce((s, m) => s + m[1], 0); for (const [k, w] of mix) if ((u -= w) <= 0) return k; return mix[0][0]; };
  const MIXED = [[MAPLE, 0.58], [OAK, 0.19], [CONIFER, 0.11], [SPARSE, 0.12]];
  const WOODS = [[MAPLE, 0.3], [OAK, 0.4], [CONIFER, 0.3]];
  const YARD = [[MAPLE, 0.44], [OAK, 0.3], [CONIFER, 0.15], [SPARSE, 0.11]];
  const colorsOf = { [MAPLE]: palette.maples || palette.crowns, [OAK]: palette.oaks || palette.crowns, [STREET]: palette.streetCrowns || palette.crowns, [CONIFER]: palette.conifers || [palette.conifer], [SPARSE]: palette.maples || palette.crowns };
  const tree = (x, z, kind, s, colorIndex = -1) => ({ x, z, kind, s, ci: colorIndex });

  // 1. OSM trees
  for (let i = 0; i < data.trees.length; i += 2) {
    const x = data.trees[i], z = data.trees[i + 1];
    if (inBuilding(x, z) || spawnZone(x, z)) continue;
    add(tree(x, z, pick(MIXED), 0.9 + r() * 0.5));
  }
  // 2. parks and woods: jittered grid kept where a low-frequency noise field is high (groves and clearings)
  const ph = [r() * 6.3, r() * 6.3, r() * 6.3, r() * 6.3];
  const grove = (x, z) => (Math.sin(x / 37 + ph[0]) + Math.sin(z / 29 + ph[1]) + Math.sin((x + z) / 53 + ph[2])) / 3;
  const scatter = (ring, step, keep, mix) => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of ring[0]) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
      const px = x + r() * step, pz = z + r() * step;
      if (grove(px, pz) + r() * 0.5 < keep || !inside(ring, px, pz) || maskAt(px, pz) || spawnZone(px, pz) || !clear(px, pz, 3) || crowded(px, pz, step * 0.6)) continue;
      add(tree(px, pz, pick(mix), 0.85 + r() * 0.55));
    }
  };
  for (const a of data.areas) {
    if (a.k === 'wood') scatter(a.rings.map(toPts), 6.5, -0.35, WOODS);
    else if (a.k === 'park' || (a.k === 'grass' && data.trees.length === 0)) scatter(a.rings.map(toPts), 13, 0.25, MIXED);
  }

  // 3. street trees: both sides of every road, in the tree lawn between kerb and sidewalk (or just behind it)
  const gapNoise = (x, z) => Math.sin(x / 41 + ph[3]) * Math.sin(z / 47 + ph[0]) + Math.sin((x - z) / 23 + ph[1]) * 0.4;
  for (const p of data.paths) {
    if (p.k !== 'road' || p.w < 6) continue;
    const pts = toPts(p.p), w = p.w;
    // one species (and mostly one colour) down most of a street, as towns plant them
    const main = r() < 0.7 ? MAPLE : OAK, mainCi = Math.floor(r() * colorsOf[main].length);
    for (const side of [-1, 1]) {
      let carry = r() * 10;
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az);
        if (L < 0.01) continue;
        const tx = (bx - ax) / L, tz = (bz - az) / L, nx = -tz * side, nz = tx * side;
        let d = carry;
        while (d < L) {
          const cx = ax + tx * d, cz = az + tz * d, dense = denseAt(cx, cz);
          d += dense ? 12 : 10 + r() * 6;
          if (dense ? r() < 0.25 : (gapNoise(cx, cz) < -0.75 || r() < 0.12)) continue; // gaps: missing trees, bare blocks
          for (const o of dense ? [w / 2 + 1.7, w / 2 + 2.6] : [w / 2 + 2.0 + r() * 0.6, w / 2 + 3.4, w / 2 + 5.5]) {
            const along = dense ? 0 : (r() - 0.5) * 1.5;
            const x = cx + nx * o + tx * along, z = cz + nz * o + tz * along, m = maskAt(x, z);
            if (dense ? (m & 13) : m) continue;
            if (spawnZone(x, z) || crowded(x, z, dense ? 7 : 6.5) || !clear(x, z, dense ? 1.6 : 2.6)) continue;
            if (dense) add(tree(x, z, STREET, 0.72 + r() * 0.22));
            else {
              const u = r(), kind = u < 0.74 ? main : u < 0.85 ? SPARSE : u < 0.88 ? CONIFER : main === MAPLE ? OAK : MAPLE;
              add(tree(x, z, kind, 0.95 + r() * 0.5, kind === main && r() < 0.6 ? mainCi : -1));
            }
            break;
          }
        }
        carry = d - L;
      }
    }
  }

  // 4. big old yard trees behind and between the houses (never in the dense blocks, never on open fields far from houses)
  const ystep = phone ? 17 : 14, nearHouse = (x, z) => [[0, 0], [22, 0], [-22, 0], [0, 22], [0, -22]].some(([a, b]) => buildings.grid.at(x + a, z + b).length);
  {
    const { x0, z0, W, D } = { x0: data.terrain.x0, z0: data.terrain.z0, W: data.terrain.dx * (data.terrain.nx - 1), D: data.terrain.dz * (data.terrain.nz - 1) };
    for (let x = x0; x < x0 + W; x += ystep) for (let z = z0; z < z0 + D; z += ystep) {
      const px = x + r() * ystep, pz = z + r() * ystep;
      if (grove(px * 0.8, pz * 0.8) + r() * 0.7 < 0.0) continue;
      if (maskAt(px, pz) || spawnZone(px, pz) || !nearHouse(px, pz) || denseAt(px, pz) || crowded(px, pz, 8)) continue;
      const kind = pick(YARD), s = 1.05 + r() * 0.75;
      if (!clear(px, pz, Math.max(4, CROWN_R[kind] * s * 0.55))) continue;
      add(tree(px, pz, kind, s));
    }
  }

  // ---------------------------------------------------------------- per-tree matrix and colour, once
  const N = trees.length, mats = new Float32Array(N * 16), cols = new Float32Array(N * 3), farMats = new Float32Array(N * 16);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), up = V(0, 1, 0), pos = V(0, 0, 0), sc = V(1, 1, 1);
  const palettes = Object.fromEntries(Object.entries(colorsOf).map(([k, list]) => [k, list.map(h => new THREE.Color(h))]));
  const litter = [], counts = [0, 0, 0, 0, 0];
  trees.forEach((t, i) => {
    const s = t.s, sy = s * (0.9 + r() * 0.25);
    pos.set(t.x, heightAt(t.x, t.z) - 0.15, t.z);
    q.setFromAxisAngle(up, r() * Math.PI * 2);
    m4.compose(pos, q, sc.set(s, sy, s)).toArray(mats, i * 16);
    // the far blob roughly matches each near shape
    const f = [[1, 1], [1.2, 0.92], [0.6, 0.78], [1, 1], [0.75, 0.95]][t.kind];
    m4.compose(pos, q, sc.set(s * f[0], sy * f[1], s * f[0])).toArray(farMats, i * 16);
    const list = palettes[t.kind];
    col.copy(list[t.ci >= 0 ? t.ci : Math.floor(r() * list.length)]);
    if (t.kind === CONIFER) col.offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.06, (r() - 0.5) * 0.05);
    else col.offsetHSL((r() - 0.5) * 0.045, (r() - 0.5) * 0.12, (r() - 0.5) * 0.09);
    if (t.kind === SPARSE) col.lerp(new THREE.Color(palette.trunk), 0.1);
    col.toArray(cols, i * 3);
    counts[t.kind]++;
    litter.push({ x: t.x, z: t.z, r: CROWN_R[t.kind] * s, c: col.clone(), conifer: t.kind === CONIFER });
  });
  ground.litter?.(litter);

  // ---------------------------------------------------------------- near tier
  const NEAR = phone ? 110 : 150, REFILL = 20;
  const protos = nearPrototypes(), nearMat = solidMaterial(), group = new THREE.Group();
  group.name = 'trees';
  const near = protos.map((g, k) => {
    const cap = Math.max(1, Math.min(counts[k], phone ? 1500 : 3000));
    const m = new THREE.InstancedMesh(g, nearMat, cap);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage);
    m.count = 0; m.frustumCulled = false; m.name = `trees-near-${k}`; m.castShadow = true;
    group.add(m);
    return m;
  });
  // ---------------------------------------------------------------- far tier
  const uNear = { value: new THREE.Vector4(0, -1e5, 0, 0) }, farProtos = farPrototypes(phone), farMat = farMaterial(uNear), farDepth = farDepthMaterial(uNear), cells = new Map();
  trees.forEach((t, i) => {
    const k = `${Math.floor(t.x / FAR_CELL)},${Math.floor(t.z / FAR_CELL)}`;
    if (!cells.has(k)) cells.set(k, [[], []]);
    cells.get(k)[t.kind === CONIFER ? 1 : 0].push(i);
  });
  const far = [];
  let farTris = 0;
  for (const lists of cells.values()) lists.forEach((list, kind) => {
    if (!list.length) return;
    const m = new THREE.InstancedMesh(farProtos[kind], farMat, list.length);
    list.forEach((i, j) => { m.instanceMatrix.array.set(farMats.subarray(i * 16, i * 16 + 16), j * 16); m.instanceColor || m.setColorAt(0, col); m.instanceColor.array.set(cols.subarray(i * 3, i * 3 + 3), j * 3); });
    m.computeBoundingSphere(); m.name = 'trees-far'; m.castShadow = true; m.userData.shadowMaterial = farDepth; // shadows.js: past the near tier, the blobs cast
    farTris += list.length * farProtos[kind].index.count / 3;
    far.push(m); group.add(m);
  });

  const at = V(0, -1e5, 0), fill = new Int32Array(5);
  const refill = cam => {
    at.copy(cam); uNear.value.set(cam.x, cam.y, cam.z, NEAR);
    fill.fill(0);
    const R2 = NEAR * NEAR;
    for (let i = 0; i < N; i++) {
      const t = trees[i], dx = mats[i * 16 + 12] - cam.x, dy = mats[i * 16 + 13] - cam.y, dz = mats[i * 16 + 14] - cam.z;
      if (dx * dx + dy * dy + dz * dz >= R2) continue;
      const m = near[t.kind], j = fill[t.kind];
      if (j >= m.instanceMatrix.count) { continue; }
      m.instanceMatrix.array.set(mats.subarray(i * 16, i * 16 + 16), j * 16);
      m.instanceColor.array.set(cols.subarray(i * 3, i * 3 + 3), j * 3);
      fill[t.kind]++;
    }
    near.forEach((m, k) => {
      m.count = fill[k];
      m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, fill[k] * 16); m.instanceMatrix.needsUpdate = true;
      m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, fill[k] * 3); m.instanceColor.needsUpdate = true;
    });
  };
  const update = cam => {
    if (at.distanceToSquared(cam) > REFILL * REFILL) refill(cam);
    for (const m of far) m.visible = m.boundingSphere.center.distanceTo(cam) - m.boundingSphere.radius < FAR;
  };
  const nearTris = protos.map(g => g.index.count / 3);
  return {
    group, update,
    stats: { trees: N, maple: counts[0], oak: counts[1], street: counts[2], conifer: counts[3], sparse: counts[4], phone,
      nearRadius: NEAR, nearTrisPerTree: nearTris.map(Math.round), farCells: far.length, farTriangles: Math.round(farTris) },
  };
}
