// trees.js: instanced trees for a New England town in late October.
//
// Species (tree-presets.js), each one branching tree built by tree-kit.js (ported from Stanford Simulator):
//   0 maple   sugar and red maples: round dense crowns on a forked trunk: orange, scarlet, gold
//   1 oak     broad, flatter crown on wide crooked limbs: bronze, russet, olive
//   2 street  small upright ovals in the downtown tree pits (Callery pear, small maples): maroon, orange
//   3 pine    eastern white pine: level whorls of soft flat pads, gaps between them
//   4 sparse  a maple that has dropped most of its leaves: limbs and twigs show
//   5 locust  honey locust: a wide vase, fine leaflets, airy and yellow
//   6 spruce  Norway / blue spruce: a dark cone to the ground
// A tree is a real skeleton (trunk, limbs, twigs) with leaf clumps of camera-facing painted leaf cards at the twig
// ends, so crowns are uneven clustered masses with gaps and limbs showing through. Every tree gets its own leaf
// colour (instanceColor) from its species' list, jittered in hue, value and saturation.
//
// Where they come from: OSM natural=tree points; parks and woods (clustered scatter); street trees down both sides of
// every road in the tree lawn (10-16 m apart with gaps, one species per street most of the way; small, regular and
// sparser in the dense downtown blocks, pears or honey locusts); and big old yard trees behind the houses. Nothing lands
// on roads, paths, water, pitches, running tracks or in buildings, and nothing within a few metres of the spawn point
// (see "sports fields" below: real trees only leave pitch and paving interiors).
// The streamed town instead plants its tiles' 2023 LiDAR tree tops (data.lidar; see "measured trees" below).
//
// Drawing: two tiers. Near (within R of the camera): one InstancedMesh per species (wood + leaf cards in one mesh,
// one draw): candidates picked every ~20 m of travel, then culled each frame to the view and to the trees whose
// shadow can reach it; they cast dappled shadows (tree-kit.js treeDepthMaterial). Far: one cheap lumpy blob (or a cone) per tree in the same light model, in 400 m cells (one
// InstancedMesh per far prototype per cell, frustum-culled, switched off past FAR); its vertex shader collapses the
// trees the near tier is drawing, so nothing is drawn twice. Each tree also paints a shade pool and leaf litter into
// the ground canvas. Phones: fewer leaf cards per clump (each a little larger), fewer tube sides, a shorter near tier.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, LIGHT, FOG } from './look.js';
import { toPts, inside, rng, area } from './geom.js';
import { branchTree, treeMaterial, treeDepthMaterial, FOLIAGE } from './tree-kit.js';
import { SPECIES } from './tree-presets.js';

const FAR_CELL = 400, FAR = 1600;
// far blob levels by a cell's nearest distance (m): 5 lumps (desktop), 3 lumps past [0], 1 lump past [1]. ?farlod=0: off
const FAR_LOD = new URLSearchParams(globalThis.location?.search || '').get('farlod') === '0' ? [1e9, 1e9] : [300, 700];
const MAPLE = 0, OAK = 1, STREET = 2, PINE = 3, SPARSE = 4, LOCUST = 5, SPRUCE = 6;
const KINDS = ['maple', 'oak', 'street', 'pine', 'sparse', 'locust', 'spruce'];
const CONIFER = k => k === PINE || k === SPRUCE;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const mobile = () => !!(globalThis.matchMedia?.('(pointer: coarse)').matches && navigator.maxTouchPoints > 0) ||
  /Android|iPhone|iPad|iPod|Mobile/i.test(globalThis.navigator?.userAgent || '');

// ---------------------------------------------------------------- near prototypes (built once per page and tier)
// Near-tier level of detail (tree-kit.js CARD_VS): across band [a, b] m from the camera a crown morphs from all its
// cards to a subset (keep) grown by `grow`; past b only that subset (and the trunk and limbs) is drawn: 1/3 or so of
// the vertices and far less overdraw for the many trees between ~50 m and the far tier. Opt-in (?treelod=1): it saved
// under 1 ms in the town woods and visibly changed mid-distance crowns on the default route, so it is off by default.
const LOD_TIERS = { desk: { band: [34, 52], keep: 0.4, grow: 1.42 }, phone: { band: [24, 38], keep: 0.5, grow: 1.3 } };
const lodOff = () => new URLSearchParams(globalThis.location?.search || '').get('treelod') !== '1';
const protoCache = new Map();
function nearPrototypes(phone) {
  if (protoCache.has(phone)) return protoCache.get(phone);
  const L = LOD_TIERS[phone ? 'phone' : 'desk'], off = lodOff();
  const lod = { eye: { value: V(0, -1e6, 0) }, band: { value: new THREE.Vector2(...(off ? [1e6, 2e6] : L.band)) }, grow: { value: L.grow }, far: off ? 1e6 : L.band[1] };
  const list = KINDS.map(k => {
    const P = SPECIES[k], t = branchTree(P.seed, P, phone ? { cards: 0.5, radial: 5, lodKeep: L.keep } : { lodKeep: L.keep });
    const mat = treeMaterial({ tex: P.tex, ks: P.ks, kl: P.kl, bark: P.bark, leafSize: P.leafSize * (phone ? 1.2 : 1), aspect: P.aspect, spin: P.spin, puff: P.puff,
      topY: t.top, crownY: t.lo + (t.top - t.lo) * 0.25, baseY: t.lo, lod });
    // the mid-distance geometry: the same buffers, drawn up to the LOD prefix
    const lodGeo = new THREE.BufferGeometry();
    for (const [n, a] of Object.entries(t.geo.attributes)) lodGeo.setAttribute(n, a);
    lodGeo.setIndex(t.geo.index); lodGeo.setDrawRange(0, t.lodCount); lodGeo.boundingSphere = t.geo.boundingSphere;
    t.lodGeo = lodGeo; t.lod = lod;
    return { ...t, mat, depth: treeDepthMaterial(mat), colors: P.colors.map(h => new THREE.Color(h)) };
  });
  protoCache.set(phone, list);
  return list;
}

// ---------------------------------------------------------------- far prototypes
// Every part: position, normal, color (per-vertex value), aTint (1 leaves, 0 wood), aAO (0 crown heart .. 1 surface).
function finish(geo, colorAt, tint, normalAt = null, aoAt = null) {
  if (geo.index) geo = geo.toNonIndexed();
  const p = geo.attributes.position, n = p.count, c = new Float32Array(n * 3), ao = new Float32Array(n).fill(1), v = new THREE.Vector3(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(p, i);
    colorAt(v, col); c.set([col.r, col.g, col.b], i * 3);
    if (normalAt) { const nv = normalAt(v); geo.attributes.normal.setXYZ(i, nv.x, nv.y, nv.z); }
    if (aoAt) ao[i] = aoAt(v);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  geo.setAttribute('aTint', new THREE.BufferAttribute(new Float32Array(n).fill(tint), 1));
  geo.setAttribute('aAO', new THREE.BufferAttribute(ao, 1));
  geo.deleteAttribute('uv');
  return geo;
}
function limb(a, b, ra, rb, sides = 5, bark = new THREE.Color('#5e4a3c')) {
  const d = b.clone().sub(a), L = d.length();
  const g = new THREE.CylinderGeometry(rb, ra, L, sides, 1, true).translate(0, L / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z);
  return finish(g, (p, c) => c.copy(bark).multiplyScalar(0.6 + 0.4 * Math.min(1, p.y / 3)), 0);
}
// lumps [x, y, z, r] round a crown centre C, unit-ish crown (height 1): value lighter toward the top, soft normals
function lumps(list, C, lo, hi, detail, squash) {
  return list.map(([x, y, z, r, val = 1]) => {
    const c = V(x, y, z), g = new THREE.IcosahedronGeometry(r, detail).scale(1, squash, 1).translate(x, y, z);
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    return finish(g, (p, col) => { const k = (0.88 + 0.2 * (p.y - lo) / (hi - lo)) * val; col.setRGB(k, k, k); }, 1,
      p => a.subVectors(p, c).normalize().multiplyScalar(0.5).add(b.subVectors(p, C).normalize().multiplyScalar(0.5)).add(V(0, 0.15, 0)).normalize(),
      p => Math.min(1, 0.35 + 0.65 * Math.max(0, (p.y - lo) / (hi - lo)) + 0.4 * a.subVectors(p, C).setY(0).length() / r));
  });
}
const indexed = parts => mergeVertices(mergeGeometries(parts), 1e-4);
// Far blob: five low-poly lumps, crown from y = 0.36 to 1 and radius 1 (scaled per tree to its near crown), on a stick;
// far cone the same for the conifers, from y = 0.06. Phones: three lumps. On desktop the shader breaks both outlines
// into leaf clumps. Level 2 (the far cells past FAR_LOD[1], a few pixels a tree): one lump, two cones, no stem.
function farPrototypes(level) {
  const stem = limb(V(0, -0.03, 0), V(0, 0.5, 0), 0.03, 0.02, 4);
  const C = V(0, 0.68, 0);
  if (level === true) level = 1; else if (level === false) level = 0;
  const L = [[[0, 0.66, 0, 0.66, 0.96], [0.48, 0.6, 0.25, 0.44, 0.92], [-0.42, 0.76, -0.3, 0.42, 1.03], [0.02, 0.6, -0.52, 0.4, 0.94], [-0.25, 0.58, 0.48, 0.38, 0.9]],
    [[0.08, 0.68, 0.05, 0.72, 0.97], [0.42, 0.6, -0.4, 0.5, 0.92], [-0.45, 0.62, 0.3, 0.48, 1.02]], [[0, 0.67, 0, 0.84, 0.96]]][level];
  const blob = indexed([...(level < 2 ? [stem] : []), ...lumps(L, C, 0.36, 1, 0, level < 2 ? 0.66 : 0.6)]);
  const cones = level < 2 ? [[0.95, 0.5, 0.3, 0.85, 7], [0.65, 0.45, 0.6, 0.97, 7], [0.36, 0.35, 0.86, 1.05, 7]] : [[0.9, 0.62, 0.36, 0.88, 6], [0.5, 0.5, 0.75, 1.0, 6]];
  const cone = indexed([...(level < 2 ? [limb(V(0, -0.03, 0), V(0, 0.2, 0), 0.03, 0.02, 4)] : []),
    ...cones.map(([rad, h, y, k, n]) => finish(new THREE.ConeGeometry(rad, h, n).translate(0, y, 0), (p, c) => c.setRGB(k, k, k), 1, null,
      p => Math.min(1, 0.3 + 0.7 * Math.hypot(p.x, p.z) / rad)))]);
  return [blob, cone];
}

// The far tier's material: the same foliage light model as the near crowns (no cards), plus a cut-out
// (uNear: xyz = where the near tier was filled, w = its radius).
// uFade: (start, end) m from the camera over which far crowns shrink to nothing (default: never)
function farMaterial(uNear, phone, fade = [1e6, 2e6]) {
  const v = a => new THREE.Vector3(...a);
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uNear, uFade: { value: new THREE.Vector2(...fade) }, uKS: { value: [v(SPECIES.maple.ks), v(SPECIES.pine.ks)] }, uKL: { value: [v(SPECIES.maple.kl), v(SPECIES.pine.kl)] }, uCone: { value: 0 } },
    vertexColors: true, defines: phone ? {} : { RAGGED: 1 },
    // shadow and fog per vertex (far crowns are a few pixels to a few dozen across; fog() is affine in the colour)
    vertexShader: /* glsl */`${LIGHT}${FOG}
      uniform vec4 uNear; uniform vec2 uFade;
      attribute float aTint, aAO;
      varying vec3 vCol, vN, vWorld, vOrigin, vLocal, vHaze; varying float vTint, vAO, vSh, vFogK;
      void main() {
        mat4 m = modelMatrix * instanceMatrix;
        vWorld = m[3].xyz; vOrigin = vWorld; vLocal = position; vCol = vec3(0.0); vN = vec3(0.0, 1.0, 0.0); vTint = aTint; vAO = aAO; vSh = 1.0; vHaze = vec3(0.0); vFogK = 1.0;
        if (distance(vWorld, uNear.xyz) < uNear.w) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; } // the near tier has it
        vCol = color * mix(vec3(0.42, 0.34, 0.28), mix(instanceColor, vec3(dot(instanceColor, vec3(0.2126, 0.7152, 0.0722))), 0.12), aTint); // (a little aerial greying)
        float fd = distance(vWorld, cameraPosition);
        if (fd > uFade.y) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); return; }
        vec4 wp = m * vec4(position, 1.0);
        if (fd > uFade.x) wp.xyz = mix(wp.xyz, vWorld, smoothstep(uFade.x, uFade.y, fd)); // shrink toward the root
        vWorld = wp.xyz;
        vec3 s2 = vec3(dot(m[0].xyz, m[0].xyz), dot(m[1].xyz, m[1].xyz), dot(m[2].xyz, m[2].xyz));
        vN = normalize(m[0].xyz * normal.x / s2.x + m[1].xyz * normal.y / s2.y + m[2].xyz * normal.z / s2.z); // (non-uniform scale)
        vSh = sunShadow(vWorld + (uSunDir * 1.6 + vN * 0.8) * aTint, vN);
        vHaze = fog(vec3(0.0), vWorld); vFogK = fog(vec3(1.0), vWorld).x - vHaze.x;
        gl_Position = projectionMatrix * (viewMatrix * wp);
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOLIAGE}
      uniform vec3 uKS[2], uKL[2]; uniform float uCone, uFogDesat;
      varying vec3 vCol, vN, vWorld, vOrigin, vLocal, vHaze; varying float vTint, vAO, vSh, vFogK;
      void main() {
        vec3 n = normalize(vN), col;
        if (vTint > 0.5) {
          #ifdef RAGGED
          { vec3 d = vLocal * 9.0 + vOrigin.xzx; float lf = sin(d.x + sin(d.y * 1.3)) * sin(d.y * 1.2 + 1.7) * sin(d.z * 1.1 + sin(d.x)); // the outline breaks into leaf clumps (Stanford blobMaterial)
            if (abs(dot(n, normalize(vWorld - cameraPosition))) < 0.3 + 0.28 * lf) discard; }
          #endif
          int i = int(uCone);
          vec3 q = vWorld * 0.9; float nz = sin(q.x + sin(q.y * 1.3)) * sin(q.y + sin(q.z * 1.7)) * sin(q.z + sin(q.x * 1.1)); // soft clumps
          n = normalize(n + vec3(0.0, 0.15 + 0.35 * nz, 0.0));
          col = foliageLight(vCol * (0.94 + 0.1 * nz), uKS[i], uKL[i], n, vSh, vAO, normalize(vWorld - cameraPosition));
        } else col = twoTone(vCol, n, vSh);
        col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), uFogDesat * (1.0 - vFogK)); // look.js fog(), applied
        gl_FragColor = vec4(col * vFogK + vHaze, 1.0);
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
        gl_Position = projectionMatrix * (viewMatrix * (m * vec4(position, 1.0)));
      }`,
    fragmentShader: /* glsl */`void main() { gl_FragColor = vec4(1.0); }`,
  });
}

// ---------------------------------------------------------------- the whole thing, for one map
export function buildTrees(data, heightAt, buildings, ground, spawn = { x: 0, z: 0 }, seed = 42, opts = {}) {
  const P = drain(placeTreesSteps(data, heightAt, buildings, ground, spawn, seed, opts));
  const R = createTreeRenderer({ caps: P.counts.map(c => Math.max(1, Math.min(c, P.phone ? 1500 : 3000))) });
  R.add(P);
  window.__trees = { group: R.group, near: R.near, far: R.far, stats: R.stats, list: P.trees }; // debug handle (bench with/without a tier)
  return { group: R.group, update: R.update, stats: R.stats };
}
const drain = g => { for (;;) { const r = g.next(); if (r.done) return r.value; } };

// ---------------------------------------------------------------- sports fields
// Trees stand off pitches (fields, courts, diamonds), off the running track round a stadium field, and real trees off
// pitch and paving interiors. OSM maps the track (leisure=track) but the bakes leave it out, so a field the size of an
// American football field (100-125 x 44-60 m, end zones included) gets a standard 400 m track round it: straights of
// 84.4 m, outer lane radius 46.3 m, plus 2 m. (The two high-school stadiums are exactly that: 110 x 49 m inside a track.)
// A practice field of that size gets the same clear oval: open grass, which is what is there.
// Along the straights the clear band runs on to `stands` m from the axis: the bleachers and press box beside the track.
const TRACK = { half: 42.2, R: 48.3, stands: 64 };
function orientedRect(ring) { // the smallest box along one of the ring's edges: [cx, cz, ux, uz, L, W] (u along L)
  let best = null;
  for (let i = 0; i + 1 < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[i + 1], L = Math.hypot(bx - ax, bz - az);
    if (L < 1) continue;
    const ux = (bx - ax) / L, uz = (bz - az) / L;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of ring) { const u = x * ux + z * uz, v = -x * uz + z * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const A = (u1 - u0) * (v1 - v0);
    if (!best || A < best.A) best = { A, ux, uz, u: (u0 + u1) / 2, v: (v0 + v1) / 2, du: u1 - u0, dv: v1 - v0 };
  }
  if (!best) return null;
  const { ux, uz, u, v, du, dv } = best, cx = u * ux - v * uz, cz = u * uz + v * ux;
  return du >= dv ? [cx, cz, ux, uz, du, dv] : [cx, cz, -uz, ux, dv, du];
}
const segDist2 = (x, z, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)) : 0;
  return (ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2;
};
const ringDist2 = (ring, x, z) => { let d = Infinity; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) d = Math.min(d, segDist2(x, z, ...ring[j], ...ring[i])); return d; };
const flatBoxPts = r => { const b = [Infinity, Infinity, -Infinity, -Infinity]; for (const [x, z] of r) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], z); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], z); } return b; };
function fieldsOf(areas) {
  const pitches = [], paving = [], ovals = [], wet = [], islands = []; // wet: swimming pools and hard courts (pools-courts.js)
  for (const a of areas) {
    if (a.k === 'island') { const rings = a.rings.map(toPts), box = flatBoxPts(rings[0]); islands.push({ rings, box }); continue; } // (a planted island in a lot: its tree stays)
    if (a.k !== 'pitch' && a.k !== 'paving' && a.k !== 'pool' && a.k !== 'court') continue;
    const rings = a.rings.map(toPts), box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, z] of rings[0]) { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], z); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], z); }
    if (a.k === 'pool' || a.k === 'court') { wet.push({ rings, box }); continue; }
    (a.k === 'pitch' ? pitches : paving).push({ rings, box });
    if (a.k !== 'pitch') continue;
    const o = orientedRect(rings[0]);
    if (o && o[4] >= 100 && o[4] <= 125 && o[5] >= 44 && o[5] <= 60) ovals.push(o);
  }
  const near = (list, x, z, pad) => list.some(p => x > p.box[0] - pad && x < p.box[2] + pad && z > p.box[1] - pad && z < p.box[3] + pad &&
    (inside(p.rings, x, z) || ringDist2(p.rings[0], x, z) < pad * pad));
  const deep = (list, x, z, d) => list.some(p => x > p.box[0] && x < p.box[2] && z > p.box[1] && z < p.box[3] && inside(p.rings, x, z) && ringDist2(p.rings[0], x, z) > d * d);
  const onTrack = (x, z) => ovals.some(([cx, cz, ux, uz]) => {
    const u = (x - cx) * ux + (z - cz) * uz, v = -(x - cx) * uz + (z - cz) * ux, a = Math.max(Math.abs(u) - TRACK.half, 0);
    return a * a + v * v < TRACK.R * TRACK.R || (Math.abs(u) < TRACK.half + 6 && Math.abs(v) < TRACK.stands);
  });
  return {
    ovals,
    // a planted tree: its trunk at least pad m from any pitch (0.6 pad from a pool or court), and not on a track
    planted: (x, z, pad) => onTrack(x, z) || near(pitches, x, z, pad) || near(wet, x, z, pad * 0.6),
    // a real (mapped or measured) tree: dropped only well inside a pitch or a paved area, in or at a pool or court, or on a track
    real: (x, z) => onTrack(x, z) || deep(pitches, x, z, 1) || (deep(paving, x, z, 1.5) && !near(islands, x, z, 0.8)) || near(wet, x, z, 0.6),
  };
}

// ---------------------------------------------------------------- measured trees (the streamed town)
// data.lidar: the tiles' trees_lidar records ({ stride, fields [x, z, h, r, conifer], d }), the tile's own first, then
// its neighbours' (only for matching OSM trees across a seam; a tree is placed by the tile that holds its top).
// Every tree stands where the 2023 LiDAR saw its top, at its height (h above bare earth) and crown radius (r). Poles,
// wires and roof edges were dropped when the tops were picked (tools/town_trees.py: crown solidity). A top over a road,
// water or a building (crowns overhang them) moves to the nearest clear spot within 3 m, else it is left out; tops
// well inside pitches, paved lots or on a running track go (fieldsOf().real, as for OSM trees).
// OSM natural=tree points do not add trees here: one within 3 m of a top marks that tree as a planted street tree (the
// LiDAR position wins); the others are not in the 2023 canopy (gone, or saplings under 4 m) and are dropped.
// Species from the conifer flag (white pine or spruce) and the crown's shape (broad and low: oak; small: pear, locust or a
// half-bare maple; tall and narrow: maple); each prototype is scaled to the measured height and crown, the crown kept
// within 0.65-1.4 of the height's scale so a skeleton never looks squashed.
const NUDGE = [];
for (const d of [0.75, 1.5, 2.25, 3]) for (let k = 0; k < 12; k++) NUDGE.push([d * Math.cos(k * Math.PI / 6), d * Math.sin(k * Math.PI / 6)]);
function* lidarTrees(data, { own, inBuilding, clear, maskAt, spawnZone, denseAt, add, r, protos }) {
  const stat = { tops: 0, placed: 0, moved: 0, blocked: 0, osmMatched: 0, osmDropped: 0 };
  // the tops near this tile in a 6 m hash (for the OSM match)
  const H = 6, hash = new Map(), hk = (i, k) => i * 100003 + k, tops = [];
  for (let li = 0; li < data.lidar.length; li++) { // (a tile's tops a step)
    const L = data.lidar[li], st = L.stride || 5, d = L.d || [];
    for (let i = 0; i + st <= d.length; i += st) {
      const t = { x: d[i], z: d[i + 1], h: d[i + 2], r: d[i + 3], con: d[i + 4] === 1, own: li === 0 && own(d[i], d[i + 1]), osm: false };
      const k = hk(Math.floor(t.x / H), Math.floor(t.z / H));
      (hash.get(k) || hash.set(k, []).get(k)).push(t);
      if (t.own) tops.push(t);
    }
    yield;
  }
  for (let i = 0; i + 1 < data.trees.length; i += 2) {
    const x = data.trees[i], z = data.trees[i + 1];
    if (!own(x, z)) continue;
    let best = null, bd = 9; // within 3 m
    const i0 = Math.floor(x / H), k0 = Math.floor(z / H);
    for (let a = i0 - 1; a <= i0 + 1; a++) for (let b = k0 - 1; b <= k0 + 1; b++) for (const t of hash.get(hk(a, b)) || []) { const dd = (t.x - x) ** 2 + (t.z - z) ** 2; if (dd < bd) { bd = dd; best = t; } }
    if (best) { best.osm = true; stat.osmMatched++; } else stat.osmDropped++;
  }
  yield;
  const pick = mix => { let u = r() * mix.reduce((s, m) => s + m[1], 0); for (const [k, w] of mix) if ((u -= w) <= 0) return k; return mix[0][0]; };
  const bad = (x, z) => (maskAt(x, z) & 5) !== 0 || !clear(x, z, 0.8); // road or pitch/water bits; in or against a building
  let n = 0;
  for (const t of tops) {
    if ((++n & 255) === 0) yield;
    stat.tops++;
    let { x, z } = t;
    if (spawnZone(x, z)) continue;
    if (bad(x, z)) {
      const ok = NUDGE.find(([a, b]) => !bad(x + a, z + b));
      if (!ok) { stat.blocked++; continue; }
      x += ok[0]; z += ok[1]; stat.moved++;
    }
    const h = Math.max(t.h, 4), cr = Math.max(t.r, 1.5), q = cr / h, dense = denseAt(x, z);
    const kind = t.con ? (h >= 17 ? pick([[PINE, 0.75], [SPRUCE, 0.25]]) : pick([[SPRUCE, 0.7], [PINE, 0.3]]))
      : (dense || t.osm) && h < 14 ? pick([[STREET, 0.55], [LOCUST, 0.45]])
      : h < 9 ? pick([[STREET, 0.3], [MAPLE, 0.3], [SPARSE, 0.2], [LOCUST, 0.2]])
      : q > 0.42 ? pick([[OAK, 0.5], [MAPLE, 0.35], [LOCUST, 0.15]])
      : pick([[MAPLE, 0.55], [OAK, 0.25], [SPARSE, 0.12], [LOCUST, 0.08]]);
    const P = protos[kind], sy = h / P.top;
    // leaf-off crowns read a little narrow (the watershed stops at the bare twigs): +10 %
    const s = Math.min(1.4 * sy, Math.max(0.65 * sy, cr * 1.1 / P.crownR));
    add({ x, z, kind, s, sy, ci: -1 }, true);
    stat.placed++;
  }
  return stat;
}

// ---------------------------------------------------------------- placement
// A generator (yields between passes) so the streamed town can spread a tile over frames. opts.rect [x0, z0, x1, z1]:
// keep only trees standing inside it (a streamed tile; the data handed in runs on past it into the neighbours).
// opts.clearTrees: rings [[x, z], ...] where no tree stands (landmark keep-outs, landmarks/index.js clearTreesOf).
export function* placeTreesSteps(data, heightAt, buildings, ground, spawn = { x: 0, z: 0 }, seed = 42, opts = {}) {
  const phone = mobile(), trees = [], rect = opts.rect;
  // Random numbers come from a stream re-seeded from each candidate's position (and the pass), not one stream for the
  // whole map: a data edit (new paving, a moved road) then changes only the trees where it lands.
  let r = rng(seed);
  const at = (x, z, salt) => { r = rng(Math.imul(Math.round(x * 4) | 0, 73856093) ^ Math.imul(Math.round(z * 4) | 0, 19349663) ^ Math.imul(salt + 1, 83492791) ^ seed); };
  const own = rect ? (x, z) => x >= rect[0] && x < rect[2] && z >= rect[1] && z < rect[3] : () => true;
  const protos = nearPrototypes(phone);
  const CROWN_R = protos.map(p => p.crownR * 0.85); // crown radius at scale 1 (litter, spacing)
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
  // A tree on a field is kept as a ghost: it still spaces its neighbours and draws its random numbers, so every other
  // tree comes out exactly as before; it is dropped after the per-tree pass (no mesh, no shade, no litter).
  const fields = fieldsOf(data.fields || data.areas || []); // (data.fields: the streamed town adds its neighbours' pitches)
  const keepOut = (opts.clearTrees || []).map(ring => ({ rings: [ring], box: [Math.min(...ring.map(p => p[0])), Math.min(...ring.map(p => p[1])), Math.max(...ring.map(p => p[0])), Math.max(...ring.map(p => p[1]))] }));
  const kept = (x, z) => keepOut.some(k => x > k.box[0] && x < k.box[2] && z > k.box[1] && z < k.box[3] && inside(k.rings, x, z));
  const onField = (t, real) => kept(t.x, t.z) || (real ? fields.real(t.x, t.z) : fields.planted(t.x, t.z, 2.5 + 0.6 * CROWN_R[t.kind] * t.s));
  const add = (t, real = false) => {
    if (!own(t.x, t.z)) return t;
    if (onField(t, real)) t.ghost = true;
    trees.push(t); const k = hk(Math.floor(t.x / HC), Math.floor(t.z / HC)); (hash.get(k) || hash.set(k, []).get(k)).push(t); return t;
  };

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
  const MIXED = [[MAPLE, 0.5], [OAK, 0.19], [PINE, 0.07], [SPRUCE, 0.04], [SPARSE, 0.11], [LOCUST, 0.09]];
  const WOODS = [[MAPLE, 0.3], [OAK, 0.4], [PINE, 0.2], [SPRUCE, 0.1]];
  const YARD = [[MAPLE, 0.42], [OAK, 0.28], [PINE, 0.08], [SPRUCE, 0.07], [SPARSE, 0.1], [LOCUST, 0.05]];
  const tree = (x, z, kind, s, colorIndex = -1) => ({ x, z, kind, s, ci: colorIndex });

  // Measured trees (the streamed town: tile trees_lidar, the 2023 LiDAR tree tops) replace all four passes below.
  let measured = null;
  if (data.lidar?.length) measured = yield* lidarTrees(data, { own, inBuilding, clear, maskAt, spawnZone, denseAt, add, r, protos });
  else {
  // 1. OSM trees
  for (let i = 0; i < data.trees.length; i += 2) {
    const x = data.trees[i], z = data.trees[i + 1];
    if (inBuilding(x, z) || spawnZone(x, z)) continue;
    at(x, z, 1);
    add(tree(x, z, pick(MIXED), 0.9 + r() * 0.45), true);
  }
  yield;
  // 2. parks and woods: jittered grid kept where a low-frequency noise field is high (groves and clearings)
  at(0, 0, 0);
  const ph = [r() * 6.3, r() * 6.3, r() * 6.3, r() * 6.3];
  const grove = (x, z) => (Math.sin(x / 37 + ph[0]) + Math.sin(z / 29 + ph[1]) + Math.sin((x + z) / 53 + ph[2])) / 3;
  const scatter = function* (ring, step, keep, mix) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of ring[0]) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    if (rect) { x0 = Math.max(x0, rect[0] - step); z0 = Math.max(z0, rect[1] - step); x1 = Math.min(x1, rect[2]); z1 = Math.min(z1, rect[3]); }
    for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
      if (rect && z === z0) yield;
      at(x, z, 2);
      const px = x + r() * step, pz = z + r() * step;
      if (grove(px, pz) + r() * 0.5 < keep || !inside(ring, px, pz) || maskAt(px, pz) || spawnZone(px, pz) || !clear(px, pz, 3) || crowded(px, pz, step * 0.6)) continue;
      add(tree(px, pz, pick(mix), 0.85 + r() * 0.5));
    }
  };
  for (const a of data.areas) {
    if (a.k === 'wood') yield* scatter(a.rings.map(toPts), 6.5, -0.35, WOODS);
    else if (a.k === 'park' || (a.k === 'grass' && data.trees.length === 0)) yield* scatter(a.rings.map(toPts), 13, 0.25, MIXED);
  }

  yield;
  // 3. street trees: both sides of every road, in the tree lawn between kerb and sidewalk (or just behind it)
  const gapNoise = (x, z) => Math.sin(x / 41 + ph[3]) * Math.sin(z / 47 + ph[0]) + Math.sin((x - z) / 23 + ph[1]) * 0.4;
  let np = 0;
  for (const p of data.paths) {
    if (p.k !== 'road' || p.w < 6 || p.m || p.b) continue; // (no street trees on motorways, ramps, the busway or a bridge deck)
    if ((++np & 63) === 0) yield;
    const pts = toPts(p.p), w = p.w;
    at(pts[0][0] + pts[pts.length - 1][0], pts[0][1] + pts[pts.length - 1][1], 3);
    // one species (and mostly one colour) down most of a street, as towns plant them
    const u0 = r(), main = u0 < 0.64 ? MAPLE : u0 < 0.88 ? OAK : LOCUST, mainCi = Math.floor(r() * protos[main].colors.length);
    const downtown = r() < 0.45 ? LOCUST : STREET, downCi = Math.floor(r() * protos[downtown].colors.length);
    for (const side of [-1, 1]) {
      let carry = r() * 10;
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az);
        if (L < 0.01) continue;
        const tx = (bx - ax) / L, tz = (bz - az) / L, nx = -tz * side, nz = tx * side;
        let d = carry;
        while (d < L) {
          const cx = ax + tx * d, cz = az + tz * d, dense = denseAt(cx, cz);
          at(cx, cz, side > 0 ? 6 : 7);
          d += dense ? 12 : 10 + r() * 6;
          if (dense ? r() < 0.25 : (gapNoise(cx, cz) < -0.75 || r() < 0.12)) continue; // gaps: missing trees, bare blocks
          for (const o of dense ? [w / 2 + 1.7, w / 2 + 2.6] : [w / 2 + 2.0 + r() * 0.6, w / 2 + 3.4, w / 2 + 5.5]) {
            const along = dense ? 0 : (r() - 0.5) * 1.5;
            const x = cx + nx * o + tx * along, z = cz + nz * o + tz * along, m = maskAt(x, z);
            if (dense ? (m & 13) : m) continue;
            if (spawnZone(x, z) || crowded(x, z, dense ? 7 : 6.5) || !clear(x, z, dense ? 1.6 : 2.6)) continue;
            if (dense) add(tree(x, z, downtown, downtown === LOCUST ? 0.62 + r() * 0.2 : 0.85 + r() * 0.25, r() < 0.7 ? downCi : -1));
            else {
              const u = r(), kind = u < 0.74 ? main : u < 0.85 ? SPARSE : u < 0.88 ? (r() < 0.6 ? PINE : SPRUCE) : main === MAPLE ? OAK : MAPLE;
              add(tree(x, z, kind, 0.95 + r() * 0.45, kind === main && r() < 0.6 ? mainCi : -1));
            }
            break;
          }
        }
        carry = d - L;
      }
    }
  }

  yield;
  // 4. big old yard trees behind and between the houses (never in the dense blocks, never on open fields far from houses)
  const ystep = phone ? 17 : 14, nearHouse = (x, z) => [[0, 0], [22, 0], [-22, 0], [0, 22], [0, -22]].some(([a, b]) => buildings.grid.at(x + a, z + b).length);
  {
    const { x0, z0, W, D } = { x0: data.terrain.x0, z0: data.terrain.z0, W: data.terrain.dx * (data.terrain.nx - 1), D: data.terrain.dz * (data.terrain.nz - 1) };
    for (let x = x0; x < x0 + W; x += ystep) for (let z = z0; z < z0 + D; z += ystep) {
      if (opts.rect && z === z0 && ((x - x0) / ystep & 7) === 7) yield;
      at(x, z, 4);
      const px = x + r() * ystep, pz = z + r() * ystep;
      if (grove(px * 0.8, pz * 0.8) + r() * 0.7 < 0.0) continue;
      if (maskAt(px, pz) || spawnZone(px, pz) || !nearHouse(px, pz) || denseAt(px, pz) || crowded(px, pz, 8)) continue;
      const kind = pick(YARD), s = 1.05 + r() * 0.6;
      if (!clear(px, pz, Math.max(4, CROWN_R[kind] * s * 0.55))) continue;
      add(tree(px, pz, kind, s));
    }
  }
  }

  // ---------------------------------------------------------------- per-tree matrix and colour, once
  const N = trees.length, mats = new Float32Array(N * 16), cols = new Float32Array(N * 3), farMats = new Float32Array(N * 16);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), up = V(0, 1, 0), pos = V(0, 0, 0), sc = V(1, 1, 1);
  const litter = [], counts = new Array(KINDS.length).fill(0), bare = new THREE.Color('#5e4a3c');
  for (let i = 0; i < N; i++) {
    const t = trees[i];
    if (rect && (i & 511) === 511) yield;
    at(t.x, t.z, 5);
    const s = t.s, sy = t.sy ?? s * (0.9 + r() * 0.22), P = protos[t.kind]; // (a measured tree brings its own height)
    pos.set(t.x, heightAt(t.x, t.z) - 0.15, t.z);
    q.setFromAxisAngle(up, r() * Math.PI * 2);
    m4.compose(pos, q, sc.set(s, sy, s)).toArray(mats, i * 16);
    // the far blob spans the near crown: its unit crown (radius 1, top at 1) scaled to this tree's
    const k = CONIFER(t.kind) ? 0.92 : 0.9;
    m4.compose(pos, q, sc.set(s * P.crownR * k, sy * P.top, s * P.crownR * k)).toArray(farMats, i * 16);
    const list = P.colors;
    col.copy(list[t.ci >= 0 ? t.ci : Math.floor(r() * list.length)]);
    if (CONIFER(t.kind)) col.offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.06, (r() - 0.5) * 0.04);
    else col.offsetHSL((r() - 0.5) * 0.035, (r() - 0.5) * 0.1, (r() - 0.5) * 0.07);
    if (t.kind === SPARSE) col.lerp(bare, 0.08);
    col.toArray(cols, i * 3);
    counts[t.kind]++;
    litter.push({ x: t.x, z: t.z, r: CROWN_R[t.kind] * s, c: col.clone(), conifer: CONIFER(t.kind), ...(t.ghost ? { ghost: true } : {}) }); // (a ghost paints nothing but keeps the litter's random stream in step)
  }
  // drop the ghosts (trees on fields), keeping the others' matrices and colours as drawn above
  let n = 0;
  for (let i = 0; i < N; i++) {
    const t = trees[i];
    if (t.ghost) { counts[t.kind]--; continue; }
    if (n !== i) { trees[n] = t; mats.copyWithin(n * 16, i * 16, i * 16 + 16); farMats.copyWithin(n * 16, i * 16, i * 16 + 16); cols.copyWithin(n * 3, i * 3, i * 3 + 3); }
    n++;
  }
  const ghosts = N - n; trees.length = n;
  if (ground.litterSteps) yield* ground.litterSteps(litter); else ground.litter?.(litter);
  const sphY = new Float32Array(n), sphR = new Float32Array(n), kinds = new Uint8Array(n);
  trees.forEach((t, i) => { const g = protos[t.kind].geo.boundingSphere, sy = new THREE.Vector3().setFromMatrixColumn(m4.fromArray(mats, i * 16), 1).length(); sphY[i] = g.center.y * sy; sphR[i] = g.radius * Math.max(t.s, sy); kinds[i] = t.kind; });
  return { N: n, trees, mats: mats.subarray(0, n * 16), cols: cols.subarray(0, n * 3), farMats: farMats.subarray(0, n * 16), sphY, sphR, kinds, counts, phone, litter, offFields: ghosts, tracks: fields.ovals.length,
    ...(data.lidar?.length ? { tall: true, lidar: measured } : {}) };
}


// ---------------------------------------------------------------- drawing
// The two tiers over any number of placements (the streamed town adds one per tile and removes it when the tile goes):
// one near InstancedMesh per species for all of them, far cells per placement. caps: near instances per species;
// farCell: the far tier's cell size (m).
// near: the near tier's radius (m); lod: true turns the near-tier card LOD on whatever ?treelod says (false: off,
// undefined: ?treelod); farLod: the far-blob level distances (FAR_LOD) for this renderer.
export function createTreeRenderer({ caps = null, farCell = FAR_CELL, far: FAR_D = FAR, near: nearR = null, lod: lodOn, farLod = FAR_LOD } = {}) {
  const phone = mobile(), protos = nearPrototypes(phone);
  const NEAR = nearR ?? (phone ? 115 : 150), REFILL = 20, DENSE = 150; // DENSE: near crowns in view past which they draw first
  if (lodOn !== undefined) { // (the prototypes and their lod uniforms are shared: one tree renderer per page)
    const L = LOD_TIERS[phone ? 'phone' : 'desk'], l = protos[0].lod;
    l.band.value.set(...(lodOn ? L.band : [1e6, 2e6])); l.far = lodOn ? L.band[1] : 1e6;
  }
  const group = new THREE.Group();
  group.name = 'trees';
  // two meshes per species: [0] the full trees (morphing across the LOD band), [1] past the band, the LOD prefix only
  const lod = protos[0].lod, NK = KINDS.length;
  const nearMesh = (p, k, tier) => {
    const cap = caps ? caps[k] : phone ? 1500 : 3000;
    const m = new THREE.InstancedMesh(tier ? p.lodGeo : p.geo, p.mat, cap);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage);
    m.count = 0; m.frustumCulled = false; m.name = `trees-near${tier ? '-lod' : ''}-${KINDS[k]}`; m.castShadow = true;
    m.userData.shadowMaterial = p.depth; // shadows.js: leaf cards turned to the sun, cut by their alpha
    m.renderOrder = 2; // alpha-tested: after the opaque world, so what stands in front of a crown rejects its cards (cull(): before it in the woods)
    group.add(m);
    return m;
  };
  const near = [...protos.map((p, k) => nearMesh(p, k, 0)), ...protos.map((p, k) => nearMesh(p, k, 1))];
  // ---------------------------------------------------------------- far tier
  const uNear = { value: new THREE.Vector4(0, -1e5, 0, 0) }, farProtos = farPrototypes(phone), farLow = [farPrototypes(1), farPrototypes(2)], farDepth = farDepthMaterial(uNear);
  const farMat = farMaterial(uNear, phone, FAR_D < FAR ? [FAR_D * 0.8, FAR_D] : undefined), farMatCone = farMat.clone(); // (same program; uCone picks the conifer leaf ratios)
  farMatCone.uniforms = { ...farMat.uniforms, uCone: { value: 1 } };
  const far = [], col = new THREE.Color();
  const stats = { trees: 0, offFields: 0, ...Object.fromEntries(KINDS.map(k => [k, 0])), phone, nearRadius: NEAR, nearCandidates: 0, nearDrawn: 0,
    nearTrisPerTree: protos.map(p => Math.round(p.geo.index.count / 3)), cardsPerTree: protos.map(p => p.cards), farCells: 0, farTriangles: 0 };
  const sources = []; // slots (null when removed); a candidate is slot << 22 | tree index
  const at = V(0, -1e5, 0), fill = new Int32Array(2 * KINDS.length);
  let cand = new Int32Array(0), shown = new Int32Array(0), viewCam = null, dirty = true;
  const seen = (r, s, camera) => { if (camera.isPerspectiveCamera && viewCam !== camera) { viewCam = camera; dirty = true; } };
  for (const m of near) m.onBeforeRender = seen;

  const add = P => {
    const { N, mats, cols, farMats } = P, cells = new Map(), mine = [];
    for (let i = 0; i < N; i++) {
      const t = P.trees[i], k = `${Math.floor(t.x / farCell)},${Math.floor(t.z / farCell)}`;
      if (!cells.has(k)) cells.set(k, [[], []]);
      cells.get(k)[CONIFER(t.kind) ? 1 : 0].push(i);
    }
    let farTris = 0;
    for (const lists of cells.values()) lists.forEach((list, kind) => {
      if (!list.length) return;
      const m = new THREE.InstancedMesh(farProtos[kind], kind ? farMatCone : farMat, list.length);
      list.forEach((i, j) => { m.instanceMatrix.array.set(farMats.subarray(i * 16, i * 16 + 16), j * 16); m.instanceColor || m.setColorAt(0, col); m.instanceColor.array.set(cols.subarray(i * 3, i * 3 + 3), j * 3); });
      m.computeBoundingSphere(); m.name = 'trees-far'; m.renderOrder = 3; // after the near crowns: what they cover fails the depth test // (desktop: alpha-cut outline) m.castShadow = true; m.userData.shadowMaterial = farDepth; // shadows.js: past the near tier, the blobs cast
      m.onBeforeRender = seen; m.userData.kind = kind;
      farTris += list.length * farProtos[kind].index.count / 3;
      far.push(m); mine.push(m); group.add(m);
    });
    let slot = sources.indexOf(null); if (slot < 0) slot = sources.push(null) - 1;
    const src = { P, far: mine, farTris };
    sources[slot] = src;
    stats.trees += N; stats.offFields += P.offFields || 0; KINDS.forEach((k, i) => { stats[k] += P.counts[i]; }); stats.farCells = far.length; stats.farTriangles = Math.round(stats.farTriangles + farTris);
    at.set(0, -1e5, 0); // refill on the next update
    return { remove() {
      if (sources[slot] !== src) return;
      sources[slot] = null;
      for (const m of mine) { group.remove(m); m.dispose(); far.splice(far.indexOf(m), 1); } // (prototypes and materials are shared)
      stats.trees -= N; stats.offFields -= P.offFields || 0; KINDS.forEach((k, i) => { stats[k] -= P.counts[i]; }); stats.farCells = far.length; stats.farTriangles = Math.round(stats.farTriangles - farTris);
      at.set(0, -1e5, 0); cand = new Int32Array(0); dirty = true;
    } };
  };

  // Each frame the near tier keeps only the candidates (trees within NEAR, picked every REFILL m) that are in the view,
  // or whose shadow can reach it: a sphere round the tree and three along its golden-hour shadow (a 15 m tree casts
  // ~70 m). The view camera is the perspective camera the near meshes were last drawn with (onBeforeRender); until
  // there is one, nothing is culled.
  const refill = cam => {
    at.copy(cam); uNear.value.set(cam.x, cam.y, cam.z, NEAR);
    const R2 = NEAR * NEAR, list = [];
    sources.forEach((src, s) => {
      if (!src) return;
      const { N, mats } = src.P;
      for (let i = 0; i < N; i++) {
        const dx = mats[i * 16 + 12] - cam.x, dy = mats[i * 16 + 13] - cam.y, dz = mats[i * 16 + 14] - cam.z;
        if (dx * dx + dy * dy + dz * dz < R2) list.push(s << 22 | i);
      }
    });
    // nearest first: each crown's cards then fail the depth test behind the crowns drawn before it
    const d2 = c => { const m = sources[c >> 22].P.mats, i = (c & 4194303) * 16; return (m[i + 12] - cam.x) ** 2 + (m[i + 14] - cam.z) ** 2; };
    cand = Int32Array.from(list.map(c => [d2(c), c]).sort((a, b) => a[0] - b[0]), e => e[1]); stats.nearCandidates = cand.length; dirty = true;
  };
  const frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), sph = new THREE.Sphere(), sd = new THREE.Vector3();
  let vis = new Int32Array(0);
  const cull = () => {
    if (vis.length < cand.length) vis = new Int32Array(cand.length);
    let n = 0;
    if (!viewCam) { vis.set(cand); n = cand.length; }
    else {
      viewCam.updateMatrixWorld();
      frustum.setFromProjectionMatrix(pv.multiplyMatrices(viewCam.projectionMatrix, viewCam.matrixWorldInverse));
      sd.set(-U.uSunDir.value.x, 0, -U.uSunDir.value.z).normalize();
      for (const c of cand) {
        const P = sources[c >> 22].P, i = c & 4194303, mats = P.mats;
        sph.center.set(mats[i * 16 + 12], mats[i * 16 + 13] + P.sphY[i], mats[i * 16 + 14]); sph.radius = P.sphR[i];
        let ok = frustum.intersectsSphere(sph);
        sph.radius += 11;
        const step = P.tall ? Math.max(22, P.sphY[i] * 3) : 22; // (measured trees run to 30 m: their golden-hour shadows reach ~4.5 h)
        for (let k = 1; k <= 3 && !ok; k++) { sph.center.addScaledVector(sd, step); ok = frustum.intersectsSphere(sph); }
        if (ok) vis[n++] = c;
      }
    }
    if (!dirty && n === shown.length && vis.subarray(0, n).every((v, k) => v === shown[k])) return; // same set as last frame
    shown = vis.slice(0, n); dirty = false;
    fill.fill(0);
    const e = lod.eye.value, F2 = lod.far * lod.far;
    for (const c of shown) {
      const P = sources[c >> 22].P, i = c & 4194303, mt = P.mats, q = i * 16;
      const kind = P.kinds[i] + ((mt[q + 12] - e.x) ** 2 + (mt[q + 13] - e.y) ** 2 + (mt[q + 14] - e.z) ** 2 > F2 ? NK : 0), m = near[kind], j = fill[kind];
      if (j >= m.instanceMatrix.count) continue;
      m.instanceMatrix.array.set(P.mats.subarray(i * 16, i * 16 + 16), j * 16);
      m.instanceColor.array.set(P.cols.subarray(i * 3, i * 3 + 3), j * 3);
      fill[kind]++;
    }
    let drawn = 0;
    for (const f of fill) drawn += f;
    // Draw order only (the frame is the same either way: everything is opaque and depth-tested). With a few crowns in
    // view they go after the world, so walls and ground in front reject their cards; in the woods (hundreds of crowns
    // filling the view) they go first and hide the ground and far blobs behind them from those shaders instead
    // (M1 GPU time in the town woods: -0.6 ms; on the default route's streets the other order wins by ~0.25 ms).
    const order = drawn > DENSE ? -2 : 2;
    near.forEach((m, k) => {
      m.count = fill[k]; m.visible = fill[k] > 0; m.renderOrder = order;
      m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, fill[k] * 16); m.instanceMatrix.needsUpdate = true;
      m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, fill[k] * 3); m.instanceColor.needsUpdate = true;
    });
    stats.nearDrawn = drawn; stats.nearFirst = order < 0;
  };
  const update = cam => {
    if (at.distanceToSquared(cam) > REFILL * REFILL) refill(cam);
    if (lod.eye.value.distanceToSquared(cam) > 0.25) { lod.eye.value.copy(cam); dirty = true; } // (re-split the two levels every half metre)
    cull();
    // far cells: off past FAR_D; past FAR_LOD the cheaper blobs (a tree there is a few pixels)
    for (const m of far) {
      const d = m.boundingSphere.center.distanceTo(cam) - m.boundingSphere.radius;
      m.visible = d < FAR_D;
      const g = d > farLod[1] ? farLow[1][m.userData.kind] : d > farLod[0] && !phone ? farLow[0][m.userData.kind] : farProtos[m.userData.kind];
      if (m.geometry !== g) m.geometry = g;
    }
  };
  return { group, near, far, add, update, stats };
}
