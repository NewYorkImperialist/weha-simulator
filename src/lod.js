// lod.js: far levels for big merged static meshes (the landmark cell batches), by vertex clustering within each part.
//
// A batch is many separate parts (walls, roofs, cornices, window panes, signs, railings) merged into one geometry. Its
// parts are found again as the triangles that share corners. A level snaps every vertex to the mean of the vertices of
// the SAME part in its g-metre grid cell, and drops the triangles that collapse (two corners in one cell): a part smaller
// than g disappears, a larger part loses its small steps and bevels. Vertices never merge across parts, so a pane in
// front of its wall or a roof inside its parapet keep their own places (merging them made coplanar layers fight and
// opened holes). Kept triangles keep their own normals and colours. A level is used only where g is at most about one
// pixel on screen (distance > g * pixels per radian): at 1.5 km a hand-built street is a few dozen pixels tall and most
// of its 300k triangles are sub-pixel.
//
// farLevels(meshes) -> { steps(), update(camera, viewHeightPx), dispose(), stats }: steps() is a generator that builds
// the levels (a few ms a step); update() once a frame before rendering
// (viewHeightPx 0: full meshes). Until a mesh's levels are built it draws in full.
// A mesh keeps its full geometry in userData.lodFull; rocket.js carves that one and sets userData.lodLock (full from then on).
import * as THREE from 'three';

export const LOD_GRID = [0.5, 1.2, 2.5, 5]; // metres per level
const PX = 1.0; // allowed snap (in pixels) at the distance a level switches on

// parts: union-find over triangles that share a corner (positions welded at 1 cm)
function partsOf(P, nv, box) {
  const par = new Int32Array(nv);
  for (let i = 0; i < nv; i++) par[i] = i;
  const find = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
  const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
  const weld = new Map(), x0 = box.min.x, y0 = box.min.y, z0 = box.min.z;
  for (let i = 0; i < nv; i++) {
    const k = Math.round((P[i * 3] - x0) * 100) + Math.round((P[i * 3 + 1] - y0) * 100) * 131072 + Math.round((P[i * 3 + 2] - z0) * 100) * 17179869184; // (< 2^53 for extents under 1.3 km)
    const j = weld.get(k);
    if (j === undefined) weld.set(k, i); else uni(i, j);
  }
  for (let t = 0; t < nv; t += 3) { uni(t, t + 1); uni(t, t + 2); }
  const part = new Int32Array(nv);
  for (let i = 0; i < nv; i++) part[i] = find(i);
  return part;
}

function level(src, part, box, g) {
  const P = src.attributes.position.array, nv = P.length / 3;
  const ids = new Int32Array(nv), keys = new Map(), sum = [];
  const x0 = box.min.x, y0 = box.min.y, z0 = box.min.z;
  for (let i = 0; i < nv; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    const k = part[i] * 1073741824 + Math.floor((x - x0) / g) * 1048576 + Math.floor((y - y0) / g) * 1024 + Math.floor((z - z0) / g); // (cells < 1024 a side)
    let id = keys.get(k);
    if (id === undefined) { id = keys.size; keys.set(k, id); sum.push(0, 0, 0, 0); }
    ids[i] = id; sum[id * 4] += x; sum[id * 4 + 1] += y; sum[id * 4 + 2] += z; sum[id * 4 + 3]++;
  }
  const keep = [];
  for (let t = 0; t + 2 < nv; t += 3) { const a = ids[t], b = ids[t + 1], c = ids[t + 2]; if (a !== b && b !== c && a !== c) keep.push(t); }
  const out = new THREE.BufferGeometry(), m = keep.length * 3;
  for (const [name, attr] of Object.entries(src.attributes)) {
    const s = attr.itemSize, arr = new attr.array.constructor(m * s), from = attr.array;
    for (let j = 0; j < keep.length; j++) arr.set(from.subarray(keep[j] * s, (keep[j] + 3) * s), j * 3 * s);
    out.setAttribute(name, new THREE.BufferAttribute(arr, s, attr.normalized));
  }
  const pos = out.attributes.position.array;
  for (let j = 0; j < keep.length; j++) for (let v = 0; v < 3; v++) {
    const id = ids[keep[j] + v], w = sum[id * 4 + 3], o = (j * 3 + v) * 3;
    pos[o] = sum[id * 4] / w; pos[o + 1] = sum[id * 4 + 1] / w; pos[o + 2] = sum[id * 4 + 2] / w;
  }
  return out;
}

// all levels of one geometry, as a generator (a step for the parts, then one per level); returns the levels (null where
// a level could not be made: interleaved attributes, or too big for the cell keys)
export function* clusterLevels(geo, grid = LOD_GRID) {
  const src = geo.index ? geo.toNonIndexed() : geo;
  if (Object.values(src.attributes).some(a => a.isInterleavedBufferAttribute)) return grid.map(() => null);
  if (!src.boundingBox) src.computeBoundingBox();
  const box = src.boundingBox, size = box.getSize(new THREE.Vector3()), ext = Math.max(size.x, size.y, size.z);
  if (ext > 1200) return grid.map(() => null);
  if (!geo.boundingSphere) geo.computeBoundingSphere();
  const P = src.attributes.position.array, part = partsOf(P, P.length / 3, box), out = [];
  for (const g of grid) {
    yield;
    if (ext / g >= 1023) { out.push(null); continue; }
    const l = level(src, part, box, g);
    l.boundingSphere = geo.boundingSphere.clone();
    out.push(l);
  }
  return out;
}

export function farLevels(meshes, { grid = LOD_GRID } = {}) {
  const list = meshes.filter(m => m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh).map(m => {
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    m.userData.lodFull = m.geometry;
    return { m, full: m.geometry, levels: null, cur: -1, tris: (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 };
  }).filter(e => { if (e.tris > 2000) return true; delete e.m.userData.lodFull; return false; }); // (small batches are not worth a level)
  const c = new THREE.Vector3(), stats = { meshes: list.length, built: 0, buildMs: 0, savedTris: 0 };
  function* build(e) {
    const g = clusterLevels(e.full, grid);
    let r;
    for (;;) { const b0 = performance.now(); r = g.next(); stats.buildMs += performance.now() - b0; if (r.done) break; yield; }
    // a level that keeps most of the triangles is not worth drawing instead of the one before it
    let prev = e.tris;
    e.levels = r.value.map(l => { if (!l) return null; const n = l.attributes.position.count / 3; if (n > 0.85 * prev) { l.dispose(); return null; } prev = n; return l; });
    stats.built++;
  }
  const update = (camera, viewH) => {
    const ppr = viewH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / PX; // pixels per radian (per allowed px)
    let saved = 0;
    for (const e of list) {
      let want = -1;
      if (viewH > 0 && !e.m.userData.lodLock) {
        const s = e.full.boundingSphere;
        c.copy(s.center).applyMatrix4(e.m.matrixWorld);
        const d = c.distanceTo(camera.position) - s.radius * e.m.matrixWorld.getMaxScaleOnAxis();
        for (let k = grid.length - 1; k >= 0; k--) if (d > grid[k] * ppr) { want = k; break; }
        // hysteresis: back to a finer level only 8 % inside the switch distance, so a camera bobbing (walking, the bike)
        // right at a threshold does not flip a building's windows and trim on and off every few frames
        if (e.cur > want && d > grid[e.cur] * ppr * 0.92) want = e.cur;
      }
      e.cur = want;
      let geo = e.full;
      if (e.levels) for (let k = want; k >= 0; k--) if (e.levels[k]) { geo = e.levels[k]; break; }
      if (e.m.geometry !== geo) e.m.geometry = geo;
      if (geo !== e.full) saved += e.tris - geo.attributes.position.count / 3;
    }
    stats.savedTris = Math.round(saved);
  };
  // build every mesh's levels (a generator: the streamed town spreads it over frames, a few ms a step)
  function* steps() { for (const e of list) if (!e.levels) { yield* build(e); yield; } }
  const dispose = () => { for (const e of list) { e.m.geometry = e.full; delete e.m.userData.lodFull; for (const l of e.levels || []) l?.dispose(); } };
  return { update, steps, dispose, stats };
}
