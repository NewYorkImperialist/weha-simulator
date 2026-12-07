// landmarks/town-hs-kit.js: helpers for the two public high schools on the town route (town-hs-hall.js,
// town-hs-conard.js). Builds on center-d-kit.js (makeCD: makeKit + quads, gables, outer-edge test).
//
// What it adds:
// - a rotated site frame: the schools are laid out on a grid turned a few degrees off north, so parts are given as
//   rectangles in (t, s) metres (t along the grid's "east" axis, s along its "south" axis) and placed with F.xz().
// - block(): a flat-roofed massing part at a measured height (CT 2023 3D Buildings), with coping and roof membrane on
//   the walls you can see (a wall against a taller part gets neither), and a callback per visible wall to dress it.
// - facade pieces: ribbon windows, punched windows, recessed bands, lettered signs (a small stroke font).
// - site structures: aluminium bleachers, a press box, stadium light poles, a scoreboard, a flagpole, dugouts.
// Everything is built in kit space (y from building.base) and merged into one mesh on the shared material.
import { makeCD } from './center-d-kit.js';
import { addLamp } from '../lamp-pools.js';

export const HS = {
  brick: '#a2543d', brickDark: '#8a4533', brickTan: '#b98a68', coping: '#cfc1a0', metal: '#cbc3ab', soffit: '#e2dccb',
  glass: '#2d3440', glassUp: '#3c4757', mullion: '#55524d', frame: '#2f2e2c', conc: '#c4beb2', concDark: '#9e988d',
  roofGravel: '#a29b90', roofDark: '#46464b', roofWhite: '#e6e5e0', rtu: '#b9b6ae', door: '#33373d', white: '#f1efe8',
  alu: '#c9cdd2', aluDark: '#8f949a', steel: '#6d7177', blue: '#1f4f9c', red: '#b8302c', panel: '#d9d4c6',
  green: '#3d6a4a', sign: '#26292e', solar: '#2c3650', shingle: '#54504e', brownMetal: '#6a4a3a',
};

// a stroke font on a 4 x 6 grid (enough for the school names and scoreboards)
const FONT = {
  A: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]], [[0, 3], [4, 3]]],
  B: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]], [[3, 3], [4, 2], [4, 1], [3, 0], [0, 0]]],
  C: [[[4, 6], [0, 6], [0, 0], [4, 0]]],
  D: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 1], [3, 0], [0, 0]]],
  E: [[[4, 6], [0, 6], [0, 0], [4, 0]], [[0, 3], [3, 3]]],
  F: [[[4, 6], [0, 6], [0, 0]], [[0, 3], [3, 3]]],
  G: [[[4, 6], [0, 6], [0, 0], [4, 0], [4, 3], [2, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 6]], [[1, 0], [3, 0]], [[1, 6], [3, 6]]],
  L: [[[0, 6], [0, 0], [4, 0]]],
  M: [[[0, 0], [0, 6], [2, 3], [4, 6], [4, 0]]],
  N: [[[0, 0], [0, 6], [4, 0], [4, 6]]],
  O: [[[0, 0], [0, 6], [4, 6], [4, 0], [0, 0]]],
  R: [[[0, 0], [0, 6], [4, 6], [4, 3], [0, 3]], [[1.5, 3], [4, 0]]],
  S: [[[4, 6], [0, 6], [0, 3], [4, 3], [4, 0], [0, 0]]],
  T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]],
  W: [[[0, 6], [0, 0], [2, 3], [4, 0], [4, 6]]],
  K: [[[0, 0], [0, 6]], [[4, 6], [0, 2.5]], [[1.3, 3.7], [4, 0]]],
  P: [[[0, 0], [0, 6], [4, 6], [4, 3], [0, 3]]],
  U: [[[0, 6], [0, 0], [4, 0], [4, 6]]],
  V: [[[0, 6], [2, 0], [4, 6]]],
  Y: [[[0, 6], [2, 3], [4, 6]], [[2, 3], [2, 0]]],
  '0': [[[0, 0], [0, 6], [4, 6], [4, 0], [0, 0]]],
  '1': [[[1, 5], [2, 6], [2, 0]], [[1, 0], [3, 0]]],
  '2': [[[0, 6], [4, 6], [4, 3], [0, 3], [0, 0], [4, 0]]],
  '3': [[[0, 6], [4, 6], [4, 0], [0, 0]], [[1, 3], [4, 3]]],
  '4': [[[0, 6], [0, 3], [4, 3]], [[4, 6], [4, 0]]],
  '5': [[[4, 6], [0, 6], [0, 3], [4, 3], [4, 0], [0, 0]]],
  '6': [[[4, 6], [0, 6], [0, 0], [4, 0], [4, 3], [0, 3]]],
  '7': [[[0, 6], [4, 6], [1.5, 0]]],
  '8': [[[0, 0], [0, 6], [4, 6], [4, 0], [0, 0]], [[0, 3], [4, 3]]],
  '9': [[[4, 3], [0, 3], [0, 6], [4, 6], [4, 0], [0, 0]]],
  ':': [[[2, 1.2], [2, 1.8]], [[2, 4.2], [2, 4.8]]],
  '.': [[[1.6, 0.4], [2.4, 0.4]]],
};

// fast: Hall and Conard build through the raw fast path below (the elementary/middle schools keep the original path)
export function makeHS(ctx, { fast = false } = {}) {
  const K = makeCD(ctx), { THREE, heightAt } = ctx, base = K.base;
  const gy = (x, z) => heightAt(x, z) - base;   // ground at (x, z) in kit y
  // ---- fast path: boxes, planes and triangle lists go straight into one float array per colour (thousands of tiny
  // BufferGeometries made the 100k-triangle schools take ~110 ms to build); mesh() merges them with the remaining
  // geometry parts and computes flat normals in one pass.
  const RAW = new Map();
  const rawOf = col => { let a = RAW.get(col); if (!a) RAW.set(col, a = []); return a; };
  const rawTri = (A, p, q, r) => A.push(p[0], p[1], p[2], q[0], q[1], q[2], r[0], r[1], r[2]);
  // 8 corners c[0..7] (bit 0: +x, bit 1: +y, bit 2: +z in the box's own axes); faces wound outward; skip = a face to
  // leave out ('-z': the back of a box against a wall)
  const FACES = { '+x': [1, 3, 7, 5], '-x': [0, 4, 6, 2], '+y': [2, 6, 7, 3], '-y': [0, 1, 5, 4], '+z': [4, 5, 7, 6], '-z': [0, 2, 3, 1] };
  function rawBox(c, col, skip = null) {
    const A = rawOf(col);
    for (const k in FACES) { if (k === skip) continue; const [a, b, d, e] = FACES[k]; rawTri(A, c[a], c[b], c[d]); rawTri(A, c[a], c[d], c[e]); }
  }
  function fastE(E) {
    const { ax, az, ux, uz, nx, nz } = E;
    const W = (s, y, d) => [ax + ux * s + nx * d, y, az + uz * s + nz * d];
    E.box = (s0, s1, y0, y1, d0, d1, col, tilt = 0) => {
      if (s0 > s1) [s0, s1] = [s1, s0];
      const sm = (s0 + s1) / 2, ym = (y0 + y1) / 2, hs = (s1 - s0) / 2, hy = (y1 - y0) / 2, hd = (d1 - d0) / 2, c = [];
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      // local x = -s (the kit's basis), so +x is toward s0
      for (let i = 0; i < 8; i++) {
        const lx = i & 1 ? hs : -hs, ly = i & 2 ? hy : -hy, lz = i & 4 ? hd : -hd;
        let y = ly, z = lz;
        if (tilt) { const z1 = z + hd; y = ly * ct - z1 * st; z = ly * st + z1 * ct - hd; }
        c.push(W(sm - lx, ym + y, d0 + hd + z));
      }
      rawBox(c, col, '-z');
      return null;
    };
    E.plane = (s0, s1, y0, y1, d, col) => { const A = rawOf(col), p = W(Math.min(s0, s1), y0, d), q = W(Math.max(s0, s1), y0, d), r = W(Math.max(s0, s1), y1, d), t = W(Math.min(s0, s1), y1, d); rawTri(A, q, p, t); rawTri(A, q, t, r); return null; };
    return E;
  }
  const edges0 = K.edges;
  if (fast) K.edges = r => edges0(r).map(fastE);
  // world box (w along x, h up from y, d along z) turned ry about y: the same as kit.box
  if (fast) K.box = (x, y, z, w, h, d, col, ry = 0) => {
    const c = [], cs = Math.cos(ry), sn = Math.sin(ry);
    for (let i = 0; i < 8; i++) { const lx = i & 1 ? w / 2 : -w / 2, ly = i & 2 ? h : 0, lz = i & 4 ? d / 2 : -d / 2; c.push([x + lx * cs + lz * sn, y + ly, z - lx * sn + lz * cs]); }
    rawBox(c, col);
    return null;
  };
  // any other geometry handed to K.add goes into the raw arrays too (no toNonIndexed / paint per part)
  if (fast) K.add = (geo, col) => {
    const p = geo.attributes.position.array, I = geo.index?.array, A = rawOf(col);
    if (I) for (let k = 0; k < I.length; k++) { const j = I[k] * 3; A.push(p[j], p[j + 1], p[j + 2]); }
    else for (let k = 0; k < p.length; k++) A.push(p[k]);
    return geo;
  };
  if (fast) K.mesh = () => {
    let n = 0; for (const g of K.parts) n += g.attributes.position.count; for (const a of RAW.values()) n += a.length / 3;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3); let o = 0;
    for (const g of K.parts) { const p = g.attributes.position.array, c = g.attributes.color.array; P.set(p, o); Cc.set(c, o); o += p.length; }
    const col = new THREE.Color();
    for (const [hex, a] of RAW) { P.set(a, o); col.set(hex); for (let i = o; i < o + a.length; i += 3) { Cc[i] = col.r; Cc[i + 1] = col.g; Cc[i + 2] = col.b; } o += a.length; }
    for (let i = 0; i < P.length; i += 9) {
      const e1x = P[i + 3] - P[i], e1y = P[i + 4] - P[i + 1], e1z = P[i + 5] - P[i + 2], e2x = P[i + 6] - P[i], e2y = P[i + 7] - P[i + 1], e2z = P[i + 8] - P[i + 2];
      let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
      for (let k = 0; k < 9; k += 3) { N[i + k] = nx; N[i + k + 1] = ny; N[i + k + 2] = nz; }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.BufferAttribute(Cc, 3));
    const m = new THREE.Mesh(geo, ctx.material);
    m.position.set(0, base, 0);
    return m;
  };

  // ---- the rotated site frame: angle in degrees of the t axis from +x (east) toward -z (north) is negative
  function frame(O, deg) {
    const a = deg * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]];
    const xz = (t, s) => [O[0] + u[0] * t + v[0] * s, O[1] + u[1] * t + v[1] * s];
    const ts = (x, z) => [(x - O[0]) * u[0] + (z - O[1]) * u[1], (x - O[0]) * v[0] + (z - O[1]) * v[1]];
    // rectangle ring with positive signed area (the footprints' convention: edge frames face out)
    const rect = (t0, t1, s0, s1) => pos([xz(t0, s0), xz(t1, s0), xz(t1, s1), xz(t0, s1)]);
    const poly = P => pos(P.map(([t, s]) => xz(t, s)));
    return { O, u, v, xz, ts, rect, poly, deg };
  }
  const area2 = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a; };
  const pos = r => (area2(r) < 0 ? r.slice().reverse() : r);
  const inside = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };

  // ---- massing: every block registers itself so walls know what stands against them
  const blocks = [];
  // height of the tallest other block covering (x, z) (0 if none)
  // inBlock(x, z, b) = inside(x, z, b.ring), faster: a ring's box and its edges binned by z (2 m rows), cached per ring
  // (an edge can only flip the crossing parity at z if it spans z, so testing that row's edges gives the same answer)
  const fastOf = b => {
    if (b.fastRing !== b.ring) {
      const r = b.ring, n = r.length; let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
      for (const [x, z] of r) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      const zb0 = Math.floor(z0 / 2), bins = Array.from({ length: Math.floor(z1 / 2) - zb0 + 1 }, () => []);
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const lo = Math.min(r[i][1], r[j][1]), hi = Math.max(r[i][1], r[j][1]);
        for (let k = Math.floor(lo / 2) - zb0, k1 = Math.floor(hi / 2) - zb0; k <= k1; k++) bins[k].push(i, j);
      }
      b.fast = { box: [x0, z0, x1, z1], bins, zb0 }; b.fastRing = r;
    }
    return b.fast;
  };
  const inBlock = (x, z, b) => {
    const F = fastOf(b), q = F.box;
    if (!(x >= q[0] && x <= q[2] && z >= q[1] && z <= q[3])) return false;
    const L = F.bins[Math.floor(z / 2) - F.zb0], r = b.ring; let c = false;
    for (let k = 0; k < L.length; k += 2) { const [xi, zi] = r[L[k]], [xj, zj] = r[L[k + 1]]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; }
    return c;
  };
  const coverAt = (x, z, self) => { let h = 0; for (const b of blocks) if (b !== self && b.h > h && inBlock(x, z, b)) h = b.h; return h; };
  // runs along an edge (s0..s1) where the neighbour outside is lower than y
  // the same test, with the samples' cover heights computed once per edge: runsAt(y) for any y is then a scan
  function runsOf(E, self, step = 1.5) {
    const n = Math.max(2, Math.ceil(E.len / step)), out = new Float32Array(n), inn = new Float32Array(n);
    for (let i = 0; i < n; i++) { const s = E.len * (i + 0.5) / n, [x, z] = E.at(s, 0.5), [xi, zi] = E.at(s, -0.4); out[i] = coverAt(x, z, self); inn[i] = coverAt(xi, zi, self); }
    const memo = new Map();
    return y => {
      let r = memo.get(y); if (r) return r;
      r = []; let cur = null;
      for (let i = 0; i < n; i++) {
        const open = out[i] < y - 0.05 && inn[i] <= self.h;
        if (open) { if (!cur) cur = [E.len * i / n, 0]; cur[1] = E.len * (i + 1) / n; } else if (cur) { r.push(cur); cur = null; }
      }
      if (cur) r.push(cur);
      memo.set(y, r); return r;
    };
  }
  function openRuns(E, y, self, step = 1.5) {
    const runs = []; let cur = null;
    const n = Math.max(2, Math.ceil(E.len / step));
    for (let i = 0; i < n; i++) {
      const s = E.len * (i + 0.5) / n, [x, z] = E.at(s, 0.5), [xi, zi] = E.at(s, -0.4);
      // open: the neighbour outside is lower than y, and no taller block stands over this wall (a wall inside a
      // taller block's volume is hidden by it)
      const open = coverAt(x, z, self) < y - 0.05 && coverAt(xi, zi, self) <= self.h;
      if (open) { if (!cur) cur = [E.len * i / n, 0]; cur[1] = E.len * (i + 1) / n; } else if (cur) { runs.push(cur); cur = null; }
    }
    if (cur) runs.push(cur);
    return runs;
  }
  // a flat-roofed block: walls from the ground (sunk) to h, roof membrane, coping on the open walls.
  // opts: wall, roof, coping, copH (coping depth), proj, parapet (extra wall above the roof line)
  function block(ring, h, opts = {}) {
    const b = { ring: pos(ring), h, opts }; blocks.push(b); return b;
  }
  // Stacked massing parts often share a wall line (a 13 m part over a 6 m part over a 2 m part): coplanar walls of
  // different colours z-fought over whole storeys (Whiting Lane's tan and brown parts). Each block that shares a wall
  // line with a taller one is shrunk 4 cm per level below it, so the taller wall always stands in front.
  function staggerCoplanar() {
    const shares = (r, q) => {
      for (let i = 0; i < r.length; i++) {
        const a = r[i], b = r[(i + 1) % r.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez);
        if (L < 0.5) continue;
        const ux = ex / L, uz = ez / L;
        for (let j = 0; j < q.length; j++) {
          const c = q[j], d = q[(j + 1) % q.length], fx = d[0] - c[0], fz = d[1] - c[1], M = Math.hypot(fx, fz);
          if (M < 0.5 || (fx * ux + fz * uz) / M < 0.9995) continue;                 // parallel, same outward side
          if (Math.abs((c[0] - a[0]) * uz - (c[1] - a[1]) * ux) > 0.03) continue;    // on the same line
          const t0 = (c[0] - a[0]) * ux + (c[1] - a[1]) * uz, t1 = t0 + M;
          if (Math.min(L, t1) - Math.max(0, t0) > 0.3) return true;                    // overlapping
        }
      }
      return false;
    };
    const order = blocks.slice().sort((p, q) => q.h - p.h), inset = new Map();
    for (const b of order) {
      let k = 0;
      for (const t of order) { if (t.h <= b.h + 0.01) break; if (shares(b.ring, t.ring)) k = Math.max(k, (inset.get(t) ?? 0) + 0.04); }
      inset.set(b, k);
    }
    for (const b of blocks) { const k = inset.get(b); b.inset = k || 0; if (k) b.ring = K.insetRing(b.ring, k); }
  }
  // build all registered blocks; dress(E, b, runsAt(y)) is called per wall edge
  function buildBlocks(dress) { const g = buildBlocksSteps(dress); while (!g.next().done); }
  // the same, yielding 'lm-part' after each block (a big school's walls and dressing took ~25 ms in one step)
  function* buildBlocksSteps(dress) {
    staggerCoplanar();
    for (const b of blocks) {
      yield 'lm-part';
      const { wall = HS.brick, roof = HS.roofGravel, coping = HS.coping, copH = 0.75, proj = 0.12, y0 = null, ribs = 1.4, ribCol = '#c2b391' } = b.opts;
      const yb = y0 ?? K.foot;
      // skin: the core is inset by `skin` and the dress callback wraps a brick skin with real openings (skinWall)
      K.prism(b.ring, yb, b.h - 0.02, wall, b.opts.skin ?? 0);
      K.cap(b.ring, b.h + 0.04, roof, 0.3);
      const E = K.edges(b.ring);
      for (const e of E) {
        if (e.len < 0.2) continue;
        const runsAt = runsOf(e, b);
        // the roof membrane stops 0.3 m in from the wall line; where a neighbour of the same height (or a taller one)
        // closes this wall, fill that margin (and any stagger inset) so the brick wall tops don't show as a red crack
        // across the roof where wings meet
        let sPrev = 0;
        for (const [r0, r1] of [...runsAt(b.h), [e.len, e.len]]) {
          if (r0 - sPrev > 0.2) e.box(sPrev, r0, b.h - 0.02, b.h + 0.04, -0.3, b.inset - 0.005, roof);
          sPrev = r1;
        }
        for (const [r0, r1] of runsAt(b.h)) {
          e.box(r0 - (r0 < 0.01 ? proj : 0), r1 + (r1 > e.len - 0.01 ? proj : 0), b.h - copH, b.h + 0.22, -0.25, proj, coping);
          // the standing-seam battens of the metal coping (a darker line every ~1.4 m)
          if (ribs) { const n = Math.round((r1 - r0) / ribs); for (let i = 1; i < n; i++) { const s = r0 + (r1 - r0) * i / n; e.plane(s - 0.05, s + 0.05, b.h - copH, b.h + 0.22, proj + 0.05, ribCol); } }
        }
        if (dress) dress(e, b, y => runsAt(y).map(r => r.slice()));
      }
    }
  }

  // ---- facade pieces (E = an edge frame; s along the edge, y up from base, d out from the wall)
  // a ribbon window: dark glass with mullions every `bay`, a sill and a head
  // (glass 5 cm off the wall, mullions 5 cm off the glass: 2 cm layers z-fought from ~30 m at town coordinates)
  function ribbon(E, s0, s1, y0, y1, { bay = 1.6, glass = HS.glass, mull = HS.mullion, sill = HS.conc, d = 0.05 } = {}) {
    if (s1 - s0 < 0.6) return;
    E.plane(s0, s1, y0, y1, d, glass);
    const n = Math.max(1, Math.round((s1 - s0) / bay));
    for (let i = 1; i < n; i++) { const s = s0 + (s1 - s0) * i / n; E.plane(s - 0.06, s + 0.06, y0, y1, d + 0.05, mull); }
    E.box(s0 - 0.05, s1 + 0.05, y0 - 0.18, y0, -0.1, d + 0.12, sill);
    E.box(s0 - 0.05, s1 + 0.05, y1, y1 + 0.12, -0.1, d + 0.06, mull);
  }
  // punched windows centred in bays of width `bay`
  function punched(E, s0, s1, y0, y1, { bay = 3.2, w = 1.6, glass = HS.glass, sill = HS.conc, frame = HS.mullion, mull = true } = {}) {
    E.bays(s0, s1, bay, c => {
      E.plane(c - w / 2, c + w / 2, y0, y1, 0.05, glass);
      E.box(c - w / 2 - 0.08, c + w / 2 + 0.08, y0 - 0.16, y0, -0.1, 0.14, sill);
      if (mull) E.plane(c - 0.05, c + 0.05, y0, y1, 0.1, frame);
    });
  }
  // lettered sign: text centred at s = sc, baseline y, letter height hgt, standing d out from the wall
  // serif: short bars across the free ends of vertical strokes (Hall's name is in serif capitals)
  function letters(E, text, sc, y, hgt, col = HS.white, d = 0.04, stroke = null, serif = false) {
    const k = hgt / 6, w = stroke ?? Math.max(0.05, hgt * 0.13), adv = 5.2 * k, total = text.length * adv - 1.2 * k;
    // seen from outside, s runs right-to-left: start at the high-s end
    let sx = sc + total / 2;
    const B = new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az);
    for (const ch of text) {
      const strokes = FONT[ch];
      if (strokes) for (const pl of strokes) for (let i = 0; i + 1 < pl.length; i++) {
        const [ax, ay] = pl[i], [bx, by] = pl[i + 1];
        // in letter space x grows to the reader's right = toward lower s
        const sA = sx - ax * k, sB = sx - bx * k, yA = y + ay * k, yB = y + by * k;
        const L = Math.hypot(sB - sA, yB - yA) + w, ang = Math.atan2(yB - yA, -(sB - sA));
        const g = new THREE.BoxGeometry(L, w, 0.06).rotateZ(ang).translate(-(sA + sB) / 2, (yA + yB) / 2, d + 0.03);
        K.add(g.applyMatrix4(B), col);
        if (serif && Math.abs(ax - bx) < 0.01) for (const [ex, ey, end] of [[ax, ay, i === 0], [bx, by, i + 2 === pl.length]]) {
          if (!end || (ey > 0.01 && ey < 5.99)) continue;
          K.add(new THREE.BoxGeometry(w * 2.6, w * 0.7, 0.06).translate(-(sx - ex * k), y + ey * k + (ey > 3 ? -w * 0.15 : w * 0.15), d + 0.03).applyMatrix4(B), col);
        }
      }
      sx -= adv;
    }
  }

  // ---- site structures (positions in world x/z; they stand on the local ground)
  // aluminium bleachers: rows rising away from the field. c = [x, z] centre of the front edge, dir = [x, z] unit
  // pointing from the field into the stands (the way the rows rise), L along the rows, D deep, H to the top seat
  function bleachers(c, dir, L, D, H, { rows = null, rail = true, col = HS.alu, under = HS.aluDark } = {}) {
    const n = rows ?? Math.max(4, Math.round(D / 0.72)), dd = D / n, dh = H / n;
    const ux = -dir[1], uz = dir[0];   // along the rows
    const y0 = gy(c[0], c[1]);
    // the stepped profile in (depth, y), extruded along the rows
    const sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (let i = 0; i < n; i++) { sh.lineTo(i * dd, (i + 1) * dh); sh.lineTo((i + 1) * dd, (i + 1) * dh); }
    sh.lineTo(D, 0); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -L / 2);
    // local x = depth (along dir), y up, z = along the rows
    const M = new THREE.Matrix4().makeBasis(new THREE.Vector3(dir[0], 0, dir[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(ux, 0, uz)).setPosition(c[0], y0, c[1]);
    K.add(g.applyMatrix4(M), under);
    // seat planks, lighter, a little proud of every step
    for (let i = 0; i < n; i++) {
      const p = new THREE.BoxGeometry(dd * 0.55, 0.07, L + 0.1).translate(i * dd + dd * 0.6, (i + 1) * dh + 0.03, 0);
      K.add(p.applyMatrix4(M), col);
    }
    if (rail) {   // back and end railings
      K.add(new THREE.BoxGeometry(0.08, 1.1, L).translate(D - 0.05, H + 0.55, 0).applyMatrix4(M), HS.steel);
      K.add(new THREE.BoxGeometry(0.06, 0.06, L).translate(D - 0.05, H + 1.08, 0).applyMatrix4(M), HS.steel);
      for (const sd of [-1, 1]) K.add(new THREE.BoxGeometry(D, 0.06, 0.06).rotateZ(-Math.atan2(H, D)).translate(D / 2, H / 2 + 1.05, sd * L / 2).applyMatrix4(M), HS.steel);
      K.add(new THREE.BoxGeometry(D, 0.06, 0.06).translate(D / 2, 1.0, L / 2 + 0.05).applyMatrix4(M), HS.steel);
    }
    return { M, y0 };
  }
  // a stadium light pole: steel pole to H, a rack of lamps facing `at` ([x, z])
  function lightPole(x, z, H, at, { cols = 4, rowsN = 3 } = {}) {
    const y0 = gy(x, z);
    K.cyl(x, z, 0.32, 0.2, y0 - 0.5, y0 + H, HS.steel, 8);
    K.cyl(x, z, 0.55, 0.55, y0 - 0.5, y0 + 0.6, HS.conc, 8);
    const a = Math.atan2(at[0] - x, at[1] - z);   // yaw toward the field
    const M = new THREE.Matrix4().makeRotationY(a).setPosition(x, y0 + H, z);
    const w = cols * 0.75, h = rowsN * 0.75;
    K.add(new THREE.BoxGeometry(w + 0.3, 0.12, 0.12).translate(0, -h - 0.1, 0.25).applyMatrix4(M), HS.steel);
    K.add(new THREE.BoxGeometry(w + 0.3, 0.12, 0.12).translate(0, 0.05, 0.25).applyMatrix4(M), HS.steel);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rowsN; j++) {
      const g = new THREE.BoxGeometry(0.6, 0.6, 0.35).rotateX(-0.35).translate(-w / 2 + 0.375 + i * 0.75, -0.35 - j * 0.75, 0.45);
      K.add(g.applyMatrix4(M), j === 0 && i % 2 ? '#e8e6dc' : '#3a3d42');
      K.add(new THREE.PlaneGeometry(0.46, 0.46).rotateX(-0.35).translate(-w / 2 + 0.375 + i * 0.75, -0.35 - j * 0.75 - 0.06, 0.64).applyMatrix4(M), '#f6eed2');
    }
  }
  // a scoreboard on two posts, facing `at`
  function scoreboard(x, z, at, { W = 8, H = 3.2, top = 8, head = null, headCol = HS.blue, face = '#1d1f24' } = {}) {
    const y0 = gy(x, z), a = Math.atan2(at[0] - x, at[1] - z);
    const M = new THREE.Matrix4().makeRotationY(a).setPosition(x, y0, z);
    for (const sd of [-1, 1]) K.add(new THREE.BoxGeometry(0.35, top - H * 0.2, 0.35).translate(sd * W * 0.32, (top - H * 0.2) / 2 - 0.4, -0.3).applyMatrix4(M), HS.steel);
    K.add(new THREE.BoxGeometry(W, H, 0.45).translate(0, top - H / 2, 0).applyMatrix4(M), face);
    K.add(new THREE.BoxGeometry(W + 0.2, 0.9, 0.5).translate(0, top + 0.45, 0).applyMatrix4(M), headCol);
    // digit panels (amber) and the clock box
    for (const sx of [-W * 0.3, W * 0.3]) K.add(new THREE.PlaneGeometry(W * 0.18, H * 0.32).translate(sx, top - H * 0.45, 0.24).applyMatrix4(M), '#e0a43a');
    K.add(new THREE.PlaneGeometry(W * 0.26, H * 0.26).translate(0, top - H * 0.3, 0.24).applyMatrix4(M), '#e0a43a');
    if (head) {   // the name on the header: an edge-like frame whose s runs toward the reader's left
      const r = [Math.cos(a), -Math.sin(a)], n = [Math.sin(a), Math.cos(a)];
      letters({ ux: -r[0], uz: -r[1], nx: n[0], nz: n[1], ax: x + n[0] * 0.25, az: z + n[1] * 0.25 }, head, 0, y0 + top + 0.15, 0.6, HS.white, 0.02, 0.1);
    }
  }
  function flagpole(x, z, H = 12) {
    const y0 = gy(x, z);
    K.cyl(x, z, 0.09, 0.05, y0 - 0.3, y0 + H, '#d9dade', 8);
    K.cyl(x, z, 0.13, 0.13, y0 + H, y0 + H + 0.22, '#d6b54a', 8);
    // the flag, hanging a little in the light wind (blue field + red/white stripes, painted as three bands)
    const fw = 2.4, fh = 1.5, M = new THREE.Matrix4().makeRotationY(0.6).setPosition(x, y0 + H - 0.2, z);
    for (let i = 0; i < 3; i++) K.add(new THREE.PlaneGeometry(fw, fh / 3).translate(fw / 2 + 0.1, -fh / 6 - i * fh / 3, 0).applyMatrix4(M), i === 1 ? '#f0ece4' : '#b4322f');
    K.add(new THREE.PlaneGeometry(fw * 0.42, fh * 0.55).translate(fw * 0.21 + 0.1, -fh * 0.275, 0.01).applyMatrix4(M), '#2a3a6a');
    const M2 = new THREE.Matrix4().makeRotationY(0.6 + Math.PI).setPosition(x, y0 + H - 0.2, z);
    for (let i = 0; i < 3; i++) K.add(new THREE.PlaneGeometry(fw, fh / 3).translate(-fw / 2 - 0.1, -fh / 6 - i * fh / 3, 0).applyMatrix4(M2), i === 1 ? '#f0ece4' : '#b4322f');
    K.cyl(x, z, 0.9, 1.0, y0 - 0.3, y0 + 0.25, HS.conc, 10);
  }
  // a baseball dugout: low block wall at the back, open front with a bench, a flat roof; c centre, dir = facing
  function dugout(x, z, dir, L = 9, D = 2.4, { roof = HS.green, wall = HS.conc } = {}) {
    const y0 = gy(x, z), a = Math.atan2(dir[0], dir[1]);
    const M = new THREE.Matrix4().makeRotationY(a).setPosition(x, y0, z);
    const B = (w, h, d, px, py, pz, col) => K.add(new THREE.BoxGeometry(w, h, d).translate(px, py, pz).applyMatrix4(M), col);
    B(L, 2.3, 0.25, 0, 0.95, -D / 2, wall);                     // back wall
    for (const sd of [-1, 1]) B(0.25, 2.3, D, sd * L / 2, 0.95, 0, wall);  // end walls
    B(L + 0.4, 0.18, D + 0.5, 0, 2.2, 0.1, roof);                // roof
    B(L - 0.6, 0.45, 0.4, 0, 0.25, -D / 2 + 0.45, HS.brownMetal); // bench
    B(L, 0.9, 0.08, 0, 0.0, D / 2, HS.steel);                    // front rail
    for (const sd of [-1, 0, 1]) B(0.1, 2.2, 0.1, sd * (L / 2 - 0.2), 1.0, D / 2, HS.steel);
  }
  // a rooftop unit (packaged HVAC) on a roof at kit y
  function rtu(x, z, y, w = 2.4, d = 1.6, h = 1.2, ang = 0) { K.box(x, y, z, w, h, d, HS.rtu, ang); K.box(x, y + h, z, w * 0.4, 0.15, d * 0.6, '#8d8a84', ang); }


  // ==== close-up detail (Hall and Conard; the elementary/middle schools keep the plainer pieces above) ============
  // deterministic noise from a position (so rebuilding gives the same blinds, cars and colours)
  const hash = (...v) => { let h = 2166136261; for (const x of v) { h ^= Math.round(x * 100) | 0; h = Math.imul(h, 16777619); } return ((h >>> 0) % 10007) / 10007; };
  // a colour nudged lighter/darker by f (-1..1, a few percent): brick variation between parts and panes
  const tint = (hex, f) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, f * 0.035); return '#' + c.getHexString(); };

  // A window unit set into a wall, s0..s1, glass y0..y1. Depth comes from the brick returns of the opening (wall
  // colour, `rev` proud of the face, so the glass reads set back), a precast sill and a lintel (soldier course or
  // steel) proud of the returns. Inside: an aluminium frame, mullions every ~bay, a transom at tr of the height (0: none)
  // with lighter vision panes above it, and part-drawn blinds in some panes.
  // Layers (d from the wall face): glass 0.05, mullions/frame 0.10-0.19, returns 0-rev, lintel to rev+0.06, sill to rev+0.1.
  function winUnit(E0, s0, s1, y0, y1, { bay = 1.5, tr = 0.72, wall = HS.brick, frame = HS.frame, glass = HS.glass, glassUp = HS.glassUp,
    rev = 0.3, sill = HS.conc, lintel = HS.brickDark, blinds = 0.4, jamb = 0.22, vent = 0, d0 = 0, flat = false } = {}) {
    let E = E0;
    if (s1 - s0 < 0.5) return;
    if (d0) E = { ...E, box: (a, b, c, d, p, q, col, tl) => E0.box(a, b, c, d, p + d0, q + d0, col, tl), plane: (a, b, c, d, p, col) => E0.plane(a, b, c, d, p + d0, col) };
    // flat: frame and mullions as planes 5 cm in front of the glass (deep in a recess their sides don't show)
    if (flat) { const P = E.plane; E = { ...E, box: (a, b, c, d, p, q, col, tl) => (tl ? E.box(a, b, c, d, p, q, col, tl) : P(a, b, c, d, 0.10, col)) }; E.plane = P; }
    const n = Math.max(1, Math.round((s1 - s0) / bay)), pw = (s1 - s0) / n, yt = tr ? y0 + (y1 - y0) * tr : y1;
    for (let i = 0; i < n; i++) {
      const a = s0 + i * pw, b = a + pw, r = hash(E.ax, E.az, a, y0);
      // lower pane: a blind pulled part way down in some (a light band at the top of the pane)
      if (r < blinds) { const yb = yt - (yt - y0) * (0.2 + 0.6 * hash(a, y1, E.az)); E.plane(a, b, y0, yb, 0.05, glass); E.plane(a, b, yb, yt, 0.05, r < blinds * 0.3 ? '#bfb6a2' : '#d9d1bd'); }
      else E.plane(a, b, y0, yt, 0.05, r > 0.85 ? tint(glass, 1) : glass);
      if (tr) E.plane(a, b, yt, y1, 0.05, glassUp);
      if (vent && i % vent === 1) E.plane(a + 0.08, b - 0.08, y0 + 0.08, y0 + Math.min(0.55, (yt - y0) * 0.3), 0.06, tint(glass, 2.5));   // an awning vent left open
      if (i) E.box(a - 0.035, a + 0.035, y0, y1, 0.10, 0.17, frame);
    }
    if (tr) E.box(s0, s1, yt - 0.04, yt + 0.04, 0.10, 0.17, frame);
    E.box(s0, s0 + 0.08, y0, y1, 0.10, 0.19, frame); E.box(s1 - 0.08, s1, y0, y1, 0.10, 0.19, frame);
    E.box(s0, s1, y0, y0 + 0.08, 0.10, 0.19, frame); E.box(s0, s1, y1 - 0.08, y1, 0.10, 0.19, frame);
    if (rev) { E.box(s0 - jamb, s0, y0, y1, 0, rev, wall); E.box(s1, s1 + jamb, y0, y1, 0, rev, wall); }
    if (lintel) E.box(s0 - jamb - 0.03, s1 + jamb + 0.03, y1, y1 + 0.24, 0, rev + 0.06, lintel);
    if (sill) E.box(s0 - jamb - 0.08, s1 + jamb + 0.08, y0 - 0.14, y0, -0.05, rev + 0.1, sill);
  }

  // An aluminium-and-glass entrance: a portal (brick or concrete) proud of the wall so the doors read recessed, `pairs`
  // pairs of glass doors with push bars, sidelights and a transom, a downlight in the soffit, a wall-pack light and a
  // number plate over it, a concrete landing. c = centre s, w = opening width, h = opening height.
  // portal null: no portal (the opening is a real hole in a brick skin; d0 = how deep the doors sit). solid: door
  // leaves of that colour with a small vision panel (the blue steel exit doors).
  function entrance(E0, c, w, h, { portal = HS.brick, head = HS.conc, depth = 0.9, pairs = 1, frame = HS.alu, glass = HS.glass, landing = true, lamp = true, plate = true, tr = 0.75, d0 = 0, solid = null } = {}) {
    const a = c - w / 2, b = c + w / 2, pw = 0.5, E1 = E0;
    if (portal) {
      E0.box(a - pw, a, K.foot, h, 0, depth, portal); E0.box(b, b + pw, K.foot, h, 0, depth, portal);
      E0.box(a - pw - 0.05, b + pw + 0.05, h, h + 0.55, 0, depth + 0.06, head);
      E0.box(c - 0.2, c + 0.2, h - 0.05, h, depth * 0.5 - 0.15, depth * 0.5 + 0.15, '#fff1cf');     // soffit downlight
    } else { depth = 0; if (d0) E0.box(c - 0.2, c + 0.2, h - 0.05, h, d0 / 2 - 0.12, d0 / 2 + 0.12, '#fff1cf'); }
    const E = d0 ? { ...E0, box: (p, q, r, t, u, v, col, tl) => E0.box(p, q, r, t, u + d0, v + d0, col, tl), plane: (p, q, r, t, u, col) => E0.plane(p, q, r, t, u + d0, col) } : E0;
    // the storefront in the opening
    const ht = h * tr, dw = 0.92, doors = pairs * 2, dS = c - dw * doors / 2 - 0.05 * (pairs - 1);
    E.plane(a, b, ht, h, 0.05, HS.glassUp);
    E.box(a, b, ht - 0.05, ht + 0.05, 0.10, 0.2, frame);
    let s = dS;
    for (let p = 0; p < pairs; p++) {
      for (let k = 0; k < 2; k++, s += dw) {
        if (solid) { E.plane(s + 0.1, s + dw - 0.1, 0.12, ht - 0.12, 0.05, solid); E.plane(s + 0.3, s + dw - 0.3, ht * 0.55, ht * 0.85, 0.1, glass); }
        else E.plane(s + 0.1, s + dw - 0.1, 0.12, ht - 0.12, 0.05, glass);
        E.box(s, s + 0.1, 0, ht - 0.05, 0.10, 0.2, frame); E.box(s + dw - 0.1, s + dw, 0, ht - 0.05, 0.10, 0.2, frame);
        E.box(s, s + dw, 0, 0.12, 0.10, 0.2, frame); E.box(s, s + dw, ht - 0.17, ht - 0.05, 0.10, 0.2, frame);
        E.box(s + 0.15, s + dw - 0.15, 0.95, 1.02, 0.2, 0.27, HS.steel);   // push bar
      }
      s += 0.1;
    }
    // sidelights either side of the doors
    for (const [p, q] of [[a, dS - 0.05], [s - 0.1 + 0.05, b]]) if (q - p > 0.3) {
      E.plane(p, q, 0.3, ht - 0.05, 0.05, glass);
      E.box(p, q, 0, 0.3, 0.10, 0.2, frame);
      E.box(p, p + 0.08, 0, ht, 0.10, 0.2, frame); E.box(q - 0.08, q, 0, ht, 0.10, 0.2, frame);
    }
    if (solid) E.plane(a, b, ht, h, 0.06, solid);
    if (lamp) { E1.box(c - 0.2, c + 0.2, h + 0.75, h + 1.05, 0, 0.25, HS.steel); E1.box(c - 0.15, c + 0.15, h + 0.72, h + 0.76, 0.03, 0.22, '#fff1cf'); }
    if (plate) E1.box(b + pw + 0.25, b + pw + 0.65, h - 0.6, h - 0.2, 0, 0.04 + 0.03, '#2a3f73');
    if (landing) { const [x, z] = E1.at(c, depth + 1.0), g = gy(x, z); E1.box(a - 1, b + 1, Math.min(g, 0) - 0.4, Math.max(g, 0) + 0.08, -0.1, depth + 2.4, HS.conc); }
  }

  // A brick skin `depth` thick over a wall run s0..s1, y0..y1 (the face at d = 0, back at -depth), with real openings
  // `holes` ([a, b, ya, yb], not overlapping). Cut into vertical strips at every hole edge; each strip is filled
  // between the holes it crosses. ext0/ext1 run the skin on past the ends (at an inside corner).
  function skinWall(E, s0, s1, y0, y1, depth, holes, col, ext0 = 0, ext1 = 0) {
    const H = holes.filter(h => h[1] > s0 + 0.05 && h[0] < s1 - 0.05).map(h => [Math.max(h[0], s0), Math.min(h[1], s1), h[2], h[3]]);
    const xs = [...new Set([s0, s1, ...H.flatMap(h => [h[0], h[1]])])].sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i++) {
      const a = xs[i], b = xs[i + 1]; if (b - a < 0.01) continue;
      const m = (a + b) / 2, cut = H.filter(h => h[0] <= m && h[1] >= m).sort((p, q) => p[2] - q[2]);
      const pa = a - (i === 0 ? ext0 : 0), pb = b + (i + 2 === xs.length ? ext1 : 0);
      let y = y0;
      for (const h of cut) { if (h[2] - y > 0.01) E.box(pa, pb, y, h[2], -depth, 0, col); y = Math.max(y, h[3]); }
      if (y1 - y > 0.01) E.box(pa, pb, y, y1, -depth, 0, col);
    }
  }
  // a metal louvre (air intake): frame, dark plenum, tilted blades
  function louvre(E, s0, s1, y0, y1, { col = '#9a9890', frame = HS.mullion } = {}) {
    E.plane(s0, s1, y0, y1, 0.05, '#3a3c3f');
    for (let y = y0 + 0.1; y < y1 - 0.05; y += 0.17) E.box(s0, s1, y, y + 0.13, 0.08, 0.16, col, 0.45);
    E.box(s0 - 0.08, s0, y0, y1, 0, 0.22, frame); E.box(s1, s1 + 0.08, y0, y1, 0, 0.22, frame);
    E.box(s0 - 0.08, s1 + 0.08, y0 - 0.08, y0, 0, 0.22, frame); E.box(s0 - 0.08, s1 + 0.08, y1, y1 + 0.08, 0, 0.22, frame);
  }
  // a rainwater downspout from the coping (ytop) to the ground, with a collector head and a boot
  function downspout(E, s, ytop, col = HS.metal) {
    E.box(s - 0.07, s + 0.07, 0.25, ytop - 0.55, 0.06, 0.2, col);
    E.box(s - 0.2, s + 0.2, ytop - 0.8, ytop - 0.45, 0.06, 0.34, col);
    E.box(s - 0.1, s + 0.1, K.foot, 0.3, 0.06, 0.4, '#5e5c58');
  }
  // a wall-pack light (a small box with a lit lens below)
  function wallPack(E, s, y) { E.box(s - 0.2, s + 0.2, y, y + 0.32, 0, 0.26, '#4a4a48'); E.box(s - 0.15, s + 0.15, y - 0.03, y + 0.01, 0.04, 0.22, '#fff1cf'); }
  // a horizontal band course (soldier course / cast-stone band) along a run
  function band(E, r0, r1, y, h, col, d = 0.07) { E.box(r0, r1, y, y + h, -0.1, d, col); }

  // ---- rooftop equipment (kit y; ry = the grid's yaw)
  const loc = (x, z, ry) => (a, b) => [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)];
  // a packaged rooftop unit on a curb: louvred condenser end, two fans on top, supply/return ducts dropping into the roof
  function rtu2(x, z, y, ry, { w = 3.2, d = 1.9, h = 1.3, col = HS.rtu, duct = true } = {}) {
    const L = loc(x, z, ry);
    K.box(x, y, z, w + 0.3, 0.35, d + 0.3, '#8a8780', ry);
    K.box(x, y + 0.35, z, w, h, d, col, ry);
    K.box(x, y + 0.35 + h, z, w + 0.06, 0.06, d + 0.06, tint(col, -1.5), ry);
    for (const sd of [-1, 1]) {   // condenser coil louvres on both long sides of one end
      const [px, pz] = L(-w * 0.22, sd * (d / 2 + 0.03)); K.box(px, y + 0.5, pz, w * 0.45, h - 0.35, 0.06, '#74726c', ry);
    }
    for (const a of [-w * 0.3, -w * 0.02]) { const [px, pz] = L(a, 0); K.cyl(px, pz, 0.42, 0.42, y + 0.35 + h, y + 0.5 + h, '#55534f', 10); K.cyl(px, pz, 0.12, 0.12, y + 0.5 + h, y + 0.56 + h, '#8f8c85', 6); }
    if (duct) for (const b of [-0.45, 0.45]) { const [px, pz] = L(w / 2 + 0.45, b * d * 0.6); K.box(px, y - 0.1, pz, 0.7, 0.95, 0.55, '#b4b1aa', ry); }
  }
  // a mushroom exhaust fan on a curb
  function exhaustFan(x, z, y) { K.box(x, y, z, 0.9, 0.4, 0.9, '#8f8c85'); K.cyl(x, z, 0.28, 0.3, y + 0.4, y + 0.75, '#a9a69f', 10); K.cyl(x, z, 0.55, 0.2, y + 0.75, y + 1.05, '#bdbab3', 10); }
  // a roof hatch: curb with a lid, and a few vent stacks
  function hatch(x, z, y, ry) { K.box(x, y, z, 1.0, 0.45, 0.85, '#8f8c85', ry); K.box(x, y + 0.45, z, 1.12, 0.07, 0.97, '#6f6d68', ry); }
  function ventPipe(x, z, y, h = 0.6) { K.cyl(x, z, 0.07, 0.07, y, y + h, '#77746e', 6); K.cyl(x, z, 0.11, 0.11, y + h, y + h + 0.06, '#77746e', 6); }
  // a rectangular duct run on sleepers between two points at kit height y (world x/z)
  function duct(x0, z0, x1, z1, y, { w = 0.8, h = 0.6, col = '#b8b5ae' } = {}) {
    const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0);
    K.box((x0 + x1) / 2, y + 0.3, (z0 + z1) / 2, w, h, L, col, a);
    for (let s = 1; s < L; s += 3) { const t = s / L; K.box(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, w + 0.3, 0.3, 0.25, '#77746e', a); }
  }
  // scatter roof equipment over a block's rectangle (t0..t1, s0..s1 in frame F) at roof height h: units, fans,
  // hatches and stacks, kept clear of the coping, of taller blocks and of `keep` rectangles (solar arrays, monitors)
  function roofScatter(F, b, [t0, t1, s0, s1], { units = null, keep = [], seed = 1 } = {}) {
    const ry = Math.atan2(-F.u[1], F.u[0]), A = (t1 - t0) * (s1 - s0), y = b.h + 0.04;
    const free = (t, s, m) => t > t0 + m && t < t1 - m && s > s0 + m && s < s1 - m && !keep.some(([a, c, d, e]) => t > a - m && t < c + m && s > d - m && s < e + m) && (() => { const [x, z] = F.xz(t, s); return coverAt(x, z, b) < b.h - 0.05; })();
    const placed = [], spot = (m, gap, k) => { for (let i = 0; i < 12; i++) { const t = t0 + (t1 - t0) * hash(seed, k, i, 1), s = s0 + (s1 - s0) * hash(seed, k, i, 2); if (free(t, s, m) && placed.every(([p, q]) => Math.hypot(p - t, q - s) > gap)) { placed.push([t, s]); return F.xz(t, s); } } return null; };
    const nU = units ?? Math.round(A / 700), nF = Math.round(A / 260), nV = Math.round(A / 160);
    for (let k = 0; k < nU; k++) { const p = spot(3, 6, k); if (p) rtu2(p[0], p[1], y, ry, { w: 2.8 + hash(seed, k) * 1.4 }); }
    for (let k = 0; k < nF; k++) { const p = spot(1.5, 3, 100 + k); if (p) exhaustFan(p[0], p[1], y); }
    if (A > 250) { const p = spot(2, 3, 300); if (p) hatch(p[0], p[1], y, ry); }
    for (let k = 0; k < nV; k++) { const p = spot(1, 1.5, 200 + k); if (p) ventPipe(p[0], p[1], y, 0.4 + hash(seed, k, 3) * 0.6); }
  }

  // ---- site furniture (world x/z, standing on the local ground)
  // a parking-lot light: square steel pole on a concrete base, one or two LED shoebox heads
  function lotLight(x, z, H = 9, ry = 0, heads = 2) {
    const g = gy(x, z), L = loc(x, z, ry);
    K.cyl(x, z, 0.32, 0.3, g - 0.4, g + 0.75, HS.conc, 8);
    addLamp(ctx, x, z, 'pole', Math.min(1, 0.6 + 0.2 * heads));  // its pool of light at night (lamp-pools.js)
    K.box(x, g + 0.75, z, 0.16, H - 0.75, 0.16, '#4b4e53', ry);
    for (let i = 0; i < heads; i++) {
      const sd = heads === 1 ? 1 : (i ? 1 : -1), [ax, az] = L(sd * 0.55, 0), [hx, hz] = L(sd * 1.05, 0);
      K.box(ax, g + H - 0.12, az, 1.1, 0.08, 0.08, '#4b4e53', ry);
      K.box(hx, g + H - 0.2, hz, 0.75, 0.16, 0.42, '#3f4246', ry);
      K.add(new THREE.PlaneGeometry(0.6, 0.32).rotateX(Math.PI / 2).rotateY(ry).translate(hx, g + H - 0.21, hz), '#fff3d4');
    }
  }
  // a pedestrian lamp post (the one in the Commons photo of Hall: slim pole, lantern head, concrete footing)
  function lampPost(x, z, H = 4.6) {
    const g = gy(x, z);
    K.cyl(x, z, 0.3, 0.32, g - 0.3, g + 0.45, '#b9b4a8', 10);
    addLamp(ctx, x, z, 'globe');
    K.cyl(x, z, 0.09, 0.06, g + 0.45, g + H, '#5b5e63', 8);
    K.cyl(x, z, 0.12, 0.2, g + H, g + H + 0.12, '#5b5e63', 8);
    K.cyl(x, z, 0.17, 0.17, g + H + 0.12, g + H + 0.5, '#f4ead0', 8);
    K.cyl(x, z, 0.24, 0.05, g + H + 0.5, g + H + 0.72, '#5b5e63', 8);
  }
  // a bench: three seat slats, two back slats, two cast frames
  function bench(x, z, ry, L = 1.8, col = '#6d4a32') {
    const g = gy(x, z), P = loc(x, z, ry);
    for (const [b, y] of [[-0.18, 0.45], [0, 0.45], [0.18, 0.45]]) { const [px, pz] = P(0, b); K.box(px, g + y, pz, L, 0.05, 0.12, col, ry); }
    for (const y of [0.62, 0.8]) { const [px, pz] = P(0, -0.3); K.box(px, g + y, pz, L, 0.1, 0.04, col, ry); }
    for (const sd of [-1, 1]) { const [px, pz] = P(sd * (L / 2 - 0.2), -0.05); K.box(px, g, pz, 0.06, 0.45, 0.5, '#2f3033', ry); const [qx, qz] = P(sd * (L / 2 - 0.2), -0.33); K.box(qx, g + 0.45, qz, 0.06, 0.45, 0.05, '#2f3033', ry); }
  }
  // a bike rack: a row of inverted-U hoops on a pad, with a bike or two in it
  function bikeRack(x, z, ry, n = 5, bikes = 1) {
    const g = gy(x, z), P = loc(x, z, ry), sp = 0.9;
    { const [px, pz] = P(0, 0); K.box(px, g - 0.3, pz, n * sp + 1.2, 0.36, 2.6, HS.conc, ry); }
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * sp;
      for (const b of [-0.35, 0.35]) { const [px, pz] = P(a, b); K.box(px, g + 0.06, pz, 0.05, 0.82, 0.05, '#4b4e53', ry); }
      const [px, pz] = P(a, 0); K.box(px, g + 0.84, pz, 0.05, 0.05, 0.75, '#4b4e53', ry);
    }
    for (let k = 0; k < bikes; k++) {   // a bike leaning on a hoop: two thin wheels and a frame bar
      const a = (k * 2 - (n - 1) / 2) * sp + 0.18, col = ['#2c5d8f', '#a33a2d', '#3a3d40'][k % 3];
      for (const b of [-0.52, 0.52]) { const [px, pz] = P(a, b); K.add(new THREE.CylinderGeometry(0.33, 0.33, 0.04, 12).rotateZ(Math.PI / 2).rotateY(ry).translate(px, g + 0.39, pz), '#26272a'); }
      const [px, pz] = P(a, 0); K.box(px, g + 0.6, pz, 0.05, 0.05, 1.0, col, ry); K.box(px, g + 0.4, pz, 0.05, 0.4, 0.05, col, ry);
    }
  }
  const trashCan = (x, z, col = '#3f5a45') => { const g = gy(x, z); K.cyl(x, z, 0.3, 0.3, g, g + 0.92, col, 10); K.cyl(x, z, 0.33, 0.3, g + 0.92, g + 1.02, '#2f3033', 10); };
  const bollard = (x, z, col = '#c9c4b6') => { const g = gy(x, z); K.cyl(x, z, 0.12, 0.12, g - 0.2, g + 0.85, col, 8); K.cyl(x, z, 0.13, 0.04, g + 0.85, g + 0.95, col, 8); };
  // a concrete planter with a clipped shrub
  function planter(x, z, ry, w = 1.6, d = 0.9, shrub = '#45663a') {
    const g = gy(x, z); K.box(x, g - 0.2, z, w, 0.75, d, '#bdb7aa', ry); K.box(x, g + 0.55, z, w - 0.14, 0.03, d - 0.14, '#4a3a2c', ry);
    const n = Math.max(1, Math.round(w / 0.8)), P = loc(x, z, ry);
    for (let i = 0; i < n; i++) { const [px, pz] = P((i - (n - 1) / 2) * (w / n), 0); K.add(new THREE.IcosahedronGeometry(Math.min(0.45, d * 0.45), 0).scale(1, 0.8, 1).translate(px, g + 0.85, pz), tint(shrub, hash(px, pz) * 2 - 1)); }
  }
  // a sign on a post: kind 'diamond' (yellow warning), 'rect' (white regulatory), 'blue' (wayfinding panel on two legs)
  function postSign(x, z, ry, kind = 'rect') {
    const g = gy(x, z), P = loc(x, z, ry);
    if (kind === 'blue') {
      for (const a of [-0.45, 0.45]) { const [px, pz] = P(a, 0); K.box(px, g, pz, 0.08, 1.0, 0.08, '#4b4e53', ry); }
      K.box(x, g + 0.95, z, 1.2, 1.3, 0.1, '#1f4f9c', ry);
      for (let i = 0; i < 4; i++) { const [px, pz] = P(-0.08, 0.06); K.box(px, g + 1.9 - i * 0.26, pz, 0.8, 0.06, 0.03, '#eef0f2', ry); }
      return;
    }
    K.box(x, g - 0.3, z, 0.06, 2.9, 0.06, '#8e9196', ry);
    if (kind === 'diamond') { const [px, pz] = P(0, 0.05); K.add(new THREE.BoxGeometry(0.62, 0.62, 0.03).rotateZ(Math.PI / 4).rotateY(ry).translate(px, g + 2.2, pz), '#f0c419'); }
    else { const [px, pz] = P(0, 0.05); K.box(px, g + 1.7, pz, 0.45, 0.6, 0.03, '#f2f2ee', ry); const [qx, qz] = P(0, 0.075); K.box(qx, g + 2.05, qz, 0.35, 0.08, 0.02, '#b8302c', ry); }
  }
  // a parked car: body, tapered glass cabin, roof, wheels (the long axis along local z: ry = heading)
  const CAR_COLS = ['#d8d8d4', '#2b2d31', '#8b8f95', '#5a6068', '#f0efea', '#7a1f22', '#23395b', '#4a5a48', '#b6b1a6', '#1d1e20', '#9aa3ad', '#5c3a2a'];
  function car(x, z, ry, col, len = 4.5) {
    const g = gy(x, z), wb = 1.8, P = loc(x, z, ry);
    K.box(x, g + 0.32, z, wb, 0.62, len, col, ry);
    const cab = new THREE.BoxGeometry(wb - 0.12, 0.52, len * 0.5); const p = cab.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.86); p.setZ(i, p.getZ(i) * 0.7); }
    K.add(cab.translate(0, 0.26, -len * 0.04).rotateY(ry).translate(x, g + 0.94, z), '#2a2f36');
    { const [px, pz] = P(0, -len * 0.04); K.box(px, g + 1.44, pz, (wb - 0.12) * 0.84, 0.05, len * 0.34, col, ry); }
    for (const b of [-len * 0.31, len * 0.31]) { const [px, pz] = P(0, b); K.box(px, g, pz, wb - 0.08, 0.62, 0.62, '#1c1d1f', ry); }
  }
  // a yellow school bus (conventional nose): body, window band, black rub rails, roof, wheels
  function schoolBus(x, z, ry) {
    const g = gy(x, z), P = loc(x, z, ry), L = 10.8, W = 2.4, Y = '#f2b21a';
    { const [px, pz] = P(0, -0.8); K.box(px, g + 0.45, pz, W, 2.35, L - 1.6, Y, ry); }
    { const [px, pz] = P(0, L / 2 - 0.85); K.box(px, g + 0.45, pz, W - 0.25, 1.2, 1.6, Y, ry); K.box(px, g + 0.35, pz, W - 0.15, 0.25, 1.62, '#2a2a2a', ry); }
    { const [px, pz] = P(0, -0.8); K.box(px, g + 2.8, pz, W - 0.2, 0.12, L - 1.8, '#f6efe0', ry); }
    for (const sd of [-1, 1]) {
      const [px, pz] = P(sd * (W / 2 + 0.02), -0.8);
      K.box(px, g + 1.55, pz, 0.05, 0.72, L - 2.1, '#2b3038', ry);
      for (const y of [0.85, 1.2]) K.box(px, g + y, pz, 0.06, 0.07, L - 1.7, '#1c1d1f', ry);
    }
    { const [px, pz] = P(0, L / 2 - 1.6 + 0.02); K.box(px, g + 1.55, pz, W - 0.3, 0.8, 0.05, '#2b3038', ry); }   // windscreen
    for (const b of [-L / 2 + 2.2, L / 2 - 1.5]) for (const sd of [-1, 1]) { const [px, pz] = P(sd * (W / 2 - 0.25), b); K.box(px, g, pz, 0.3, 0.95, 0.95, '#1c1d1f', ry); }
  }

  // ---- stadium furniture
  // the aisles of a bleacher (from bleachers()): stair treads between the planks and handrails up the middle
  function bleacherAisles(BL, L, D, H, n, every = 10) {
    const { M } = BL, dd = D / n, dh = H / n, na = Math.max(1, Math.round(L / every));
    for (let k = 1; k < na; k++) {
      const zc = -L / 2 + L * k / na;
      for (let i = 0; i < n - 1; i++) K.add(new THREE.BoxGeometry(dd / 2, dh / 2, 1.1).translate(i * dd + 0.75 * dd, (i + 1) * dh + dh / 4, zc).applyMatrix4(M), '#d6d8d9');   // the half-height aisle step on each row
      K.add(new THREE.BoxGeometry(D * 1.02, 0.05, 0.05).rotateZ(Math.atan2(H, D)).translate(D / 2, H / 2 + 0.95, zc).applyMatrix4(M), '#e8e8e4');
      for (let i = 0; i <= 3; i++) K.add(new THREE.BoxGeometry(0.05, 0.95, 0.05).translate(D * i / 3, H * i / 3 + 0.47, zc).applyMatrix4(M), '#e8e8e4');
    }
    // the front rail and the kickboards (dark risers)
    K.add(new THREE.BoxGeometry(0.05, 0.05, L).translate(-0.05, 1.05, 0).applyMatrix4(M), HS.steel);
    for (let i = 0; i <= Math.round(L / 2.5); i++) K.add(new THREE.BoxGeometry(0.05, 1.05, 0.05).translate(-0.05, 0.52, -L / 2 + i * L / Math.round(L / 2.5)).applyMatrix4(M), HS.steel);
    for (let i = 0; i < n; i++) K.add(new THREE.PlaneGeometry(L, dh * 0.55).rotateY(-Math.PI / 2).translate(i * dd - 0.05, i * dh + dh * 0.72, 0).applyMatrix4(M), '#6d7278');
  }
  // the open steel frame behind a bleacher (seen from the lot): raked columns and cross-bracing on its back face
  function bleacherBack(BL, L, D, H) {
    const { M } = BL, n = Math.max(2, Math.round(L / 3.2));
    for (let i = 0; i <= n; i++) { const z = -L / 2 + L * i / n; K.add(new THREE.BoxGeometry(0.14, H + 0.1, 0.14).translate(D + 0.09, H / 2, z).applyMatrix4(M), '#7b8086'); }
    for (let i = 0; i < n; i++) { const z = -L / 2 + L * (i + 0.5) / n, d = Math.hypot(L / n, H * 0.8); K.add(new THREE.BoxGeometry(0.06, d, 0.06).rotateX((i % 2 ? 1 : -1) * Math.atan2(L / n, H * 0.8)).translate(D + 0.12, H * 0.45, z).applyMatrix4(M), '#8f949a'); }
  }
  // a stadium press box on stilts at world (x, z) facing the field direction f ([x, z] unit): window band with
  // mullions, an overhanging roof, a door and stair at one end, a team-colour fascia band
  function pressBox(x, z, f, { W = 9, D = 3.6, Hb = 2.8, y0 = null, legs = true, fascia = HS.blue, name = null, nameCol = HS.white } = {}) {
    const g = gy(x, z), yb = y0 ?? g + 4.6, a = Math.atan2(f[0], f[1]);
    const M = new THREE.Matrix4().makeRotationY(a).setPosition(x, 0, z);
    const B = (w, h, d, px, py, pz, col) => K.add(new THREE.BoxGeometry(w, h, d).translate(px, py, pz).applyMatrix4(M), col);
    B(W, Hb, D, 0, yb + Hb / 2, 0, HS.panel);
    B(W + 0.8, 0.25, D + 1.0, 0, yb + Hb + 0.12, 0.25, HS.roofDark);
    B(W + 0.82, 0.45, 0.08, 0, yb + Hb + 0.05, D / 2 + 0.78, fascia);
    B(W - 0.4, 1.15, 0.04, 0, yb + 1.55, D / 2 + 0.03, HS.glass);
    for (let i = 0; i <= 6; i++) B(0.08, 1.2, 0.08, -W / 2 + 0.2 + (W - 0.4) * i / 6, yb + 1.55, D / 2 + 0.08, HS.white);
    B(W - 0.2, 0.1, 0.35, 0, yb + 0.92, D / 2 + 0.15, HS.white);
    B(W, 0.25, D, 0, yb - 0.12, 0, '#8f949a');
    if (legs) for (const sx of [-W / 2 + 0.3, W / 2 - 0.3]) for (const sz of [-D / 2 + 0.3, D / 2 - 0.3]) B(0.2, yb - g + 0.4, 0.2, sx, g - 0.4 + (yb - g + 0.4) / 2, sz, '#7b8086');
    B(0.9, 2.1, 0.06, -W / 2 - 0.0, yb + 1.05, 0, HS.door);   // door on the end
    // the stair down the back
    const n = Math.max(3, Math.round((yb - g) / 0.2));
    for (let i = 0; i < n; i++) B(1.0, 0.05, 0.28, -W / 2 + 0.6, g + (i + 1) * (yb - g) / n, -D / 2 - 0.5 - (n - i) * 0.25, '#9aa0a6');
    if (name) { const r = [Math.cos(a), -Math.sin(a)], nn = [Math.sin(a), Math.cos(a)]; letters({ ux: -r[0], uz: -r[1], nx: nn[0], nz: nn[1], ax: x + nn[0] * (D / 2 + 0.82), az: z + nn[1] * (D / 2 + 0.82) }, name, 0, yb + Hb - 0.08, 0.32, nameCol, 0.02, 0.06); }
  }
  // football goalposts (single-pole slingshot, yellow) at the back of an end zone, centred on (x, z), crossbar along `along`
  function goalpost(x, z, along, back) {
    const g = gy(x, z), Y = '#f2cf1d';
    K.cyl(x + back[0] * 1.8, z + back[1] * 1.8, 0.12, 0.12, g - 0.3, g + 3.05, Y, 8);
    K.box(x + back[0] * 0.9, g + 2.95, z + back[1] * 0.9, 0.18, 0.18, 1.8, Y, Math.atan2(back[0], back[1]));
    K.box(x, g + 3.05, z, 5.64, 0.15, 0.15, Y, Math.atan2(-along[1], along[0]));
    for (const sd of [-1, 1]) K.cyl(x + along[0] * sd * 2.82, z + along[1] * sd * 2.82, 0.06, 0.06, g + 3.05, g + 9.1, Y, 6);
  }

  // ==== painted ground: track and turf as thin draped layers (field frame: a along the field's long axis, b across)
  // Layers sit 5 cm apart: surfaces at L0, big painted areas at L1, lines and letters at L2, a logo's top at L3.
  const L0 = 0.06, L1 = 0.11, L2 = 0.16, L3 = 0.21;
  function fieldFrame(c, A) { const Bv = [A[1], -A[0]]; return { c, A, B: Bv, W: (a, b) => [c[0] + A[0] * a + Bv[0] * b, c[1] + A[1] * a + Bv[1] * b] }; }
  const clipHalf = (poly, k, lim, keepAbove) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = keepAbove ? a[k] >= lim : a[k] <= lim, ib = keepAbove ? b[k] >= lim : b[k] <= lim; if (ia) out.push(a); if (ia !== ib) { const f = (lim - a[k]) / (b[k] - a[k]); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } } return out; };
  const tri3 = (P, col) => { if (P.length) { const A = rawOf(col); for (let i = 0; i < P.length; i++) A.push(P[i]); } };
  // y on the ground at field (a, b) + lift; triangles wound to face up
  const vAt = (FF, a, b, lift) => { const [x, z] = FF.W(a, b); return [x, gy(x, z) + lift, z]; };
  const pushTri = (P, p, q, r) => { const ux = q[0] - p[0], uz = q[2] - p[2], vx = r[0] - p[0], vz = r[2] - p[2]; if (uz * vx - ux * vz >= 0) P.push(...p, ...q, ...r); else P.push(...p, ...r, ...q); };
  // a convex polygon [[a, b], ...] draped in cells
  function drapePoly(FF, poly, lift, col, cell = 4) {
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const [a, b] of poly) { a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
    const P = [];
    for (let a = a0; a < a1 - 1e-6; a += cell) for (let b = b0; b < b1 - 1e-6; b += cell) {
      let q = clipHalf(poly, 0, a, true); if (q.length > 2) q = clipHalf(q, 0, Math.min(a + cell, a1), false);
      if (q.length > 2) q = clipHalf(q, 1, b, true); if (q.length > 2) q = clipHalf(q, 1, Math.min(b + cell, b1), false);
      if (q.length < 3) continue;
      const v = q.map(([x, y]) => vAt(FF, x, y, lift));
      for (let i = 1; i < v.length - 1; i++) pushTri(P, v[0], v[i], v[i + 1]);
    }
    tri3(P, col);
  }
  const rectAB = (FF, a0, a1, b0, b1, lift, col, cell = 4) => drapePoly(FF, [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], lift, col, cell);
  // a band between two matching point lists (same count) draped as quads
  function drapeStrip(FF, Lp, Rp, lift, col, closed = false) {
    const P = [], n = Lp.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = (i + 1) % n, p = vAt(FF, ...Lp[i], lift), q = vAt(FF, ...Lp[j], lift), r = vAt(FF, ...Rp[j], lift), s = vAt(FF, ...Rp[i], lift);
      pushTri(P, p, q, r); pushTri(P, p, r, s);
    }
    tri3(P, col);
  }
  // the 400 m track's loop at radius rr (from the curve centres +-S on the long axis): closed list of [a, b]
  function loopPts(S, rr, seg = 28, step = 4) {
    const out = [], ns = Math.ceil(2 * S / step);
    for (let i = 0; i < ns; i++) out.push([-S + 2 * S * i / ns, rr]);
    for (let i = 0; i < seg; i++) { const t = Math.PI * i / seg; out.push([S + rr * Math.sin(t), rr * Math.cos(t)]); }
    for (let i = 0; i < ns; i++) out.push([S - 2 * S * i / ns, -rr]);
    for (let i = 0; i < seg; i++) { const t = Math.PI * i / seg; out.push([-S - rr * Math.sin(t), -rr * Math.cos(t)]); }
    return out;
  }
  // flat stroke text on the ground: centred at (a, b), reading along rd ([da, db]), letter tops toward up
  function flatText(FF, text, a, b, hgt, rd, up, lift, col, stroke = null) {
    const k = hgt / 6, w = stroke ?? hgt * 0.16, adv = 5.2 * k, total = text.length * adv - 1.2 * k, P = [];
    let x = -total / 2;
    for (const ch of text) {
      for (const pl of FONT[ch] ?? []) for (let i = 0; i + 1 < pl.length; i++) {
        const [ax, ay] = pl[i], [bx, by] = pl[i + 1];
        let px = x + ax * k, py = ay * k - hgt / 2, qx = x + bx * k, qy = by * k - hgt / 2;
        const L = Math.hypot(qx - px, qy - py) || 1, tx = (qx - px) / L * w / 2, ty = (qy - py) / L * w / 2;
        px -= tx; py -= ty; qx += tx; qy += ty;   // square caps that close the corners
        const C = [[px - ty, py + tx], [qx - ty, qy + tx], [qx + ty, qy - tx], [px + ty, py - tx]].map(([u, v]) => vAt(FF, a + rd[0] * u + up[0] * v, b + rd[1] * u + up[1] * v, lift));
        pushTri(P, C[0], C[1], C[2]); pushTri(P, C[0], C[2], C[3]);
      }
      x += adv;
    }
    tri3(P, col);
  }
  // A football stadium's paint: track (6 lanes, lines, stagger blocks, optional run-out straight and a solid D at
  // the +a end), turf infield, yard lines and numbers, coloured end zones with names, sideline bands, a midfield
  // letter in a ring, goal posts. o: { trackCol, lineCol, ezCol, ezText: [neg end, pos end], textCol, logo, logoCol,
  // ringCol, stagger, runout (a where the west run-out straight ends), dzone, turf }
  function stadiumPaint(FF, o) {
    const S = 42.195, R = 36.5, LW = 1.22, NL = 6, TW = LW * NL, EZ = 54.86, HW = 24.38;
    const trackCol = o.trackCol, line = o.lineCol ?? '#f4f4f0', turf = o.turf ?? '#4f8a3e';
    // track surface and lane lines
    drapeStrip(FF, loopPts(S, R), loopPts(S, R + TW), L0, trackCol, true);
    for (let k = 0; k <= NL; k++) drapeStrip(FF, loopPts(S, R + k * LW - 0.04), loopPts(S, R + k * LW + 0.04), L2, line, true);
    if (o.runout) {   // the run-out straight past the -a curve on the -b side
      rectAB(FF, o.runout, -S, -R - TW, -R, L0, trackCol, 4);
      for (let k = 0; k <= NL; k++) rectAB(FF, o.runout, -S, -R - k * LW - 0.04, -R - k * LW + 0.04, L2, line, 4);
      rectAB(FF, o.runout + 0.5, o.runout + 0.6, -R - TW, -R, L2, line, 4);
    }
    // stagger / relay blocks: a short light block per lane, stepping out lane by lane
    for (const z of o.stagger ?? []) for (let k = 0; k < NL; k++) {
      const r0 = R + k * LW + 0.06, r1 = r0 + LW - 0.12;
      if (z.curve !== undefined) {   // on a curve: angle range in radians (0 = the +b end of the -a curve...)
        const c = z.curve, th0 = z.th + k * z.dth, n = 4, Lp = [], Rp = [];
        for (let i = 0; i <= n; i++) { const t = th0 + z.len * i / n; Lp.push([c * S + c * r0 * Math.sin(t), c * r0 * Math.cos(t) * (c < 0 ? -1 : 1)]); Rp.push([c * S + c * r1 * Math.sin(t), c * r1 * Math.cos(t) * (c < 0 ? -1 : 1)]); }
        drapeStrip(FF, Lp, Rp, L1, z.col);
      } else {   // on a straight at side sd (+1: +b), from a0 + k*da, length len
        const a = z.a0 + k * z.da; rectAB(FF, a, a + z.len, z.sd * r0, z.sd * r1, L1, z.col, 6);
      }
    }
    // turf infield (inside the track) and the solid D at the +a end
    const inner = loopPts(S, R - 0.02, 28, 8);
    const half = (poly, lim, above) => clipHalf(poly, 0, lim, above);
    drapePoly(FF, o.dzone ? half(inner, EZ + 0.6, false) : inner, L0, turf, 4);
    if (o.dzone) drapePoly(FF, half(inner, EZ + 0.6, true), L0, trackCol, 4);
    // end zones, boundary, yard lines, hash marks, numbers
    for (const sd of [-1, 1]) rectAB(FF, sd < 0 ? -EZ : EZ - 9.14, sd < 0 ? -EZ + 9.14 : EZ, -HW, HW, L1, o.ezCol, 4);
    for (const sd of [-1, 1]) { rectAB(FF, -EZ, EZ, sd * HW - 0.1, sd * HW + 0.1, L2, line, 6); rectAB(FF, sd * EZ - 0.1, sd * EZ + 0.1, -HW, HW, L2, line, 6); }
    for (let y = 0; y <= 100; y += 5) {
      const a = -45.72 + y * 0.9144, w = y % 50 === 0 ? 0.12 : 0.1;
      rectAB(FF, a - w / 2, a + w / 2, -HW, HW, L2, line, 8);
      if (y > 0 && y < 100) for (let yy = 1; yy < 5; yy++) { const ah = a + yy * 0.9144; if (ah < 45.7) for (const bh of [-HW + 0.3, -2.8, 2.8, HW - 0.3]) rectAB(FF, ah - 0.05, ah + 0.05, bh - 0.3, bh + 0.3, L2, line, 2); }
      if (y % 10 === 0 && y > 0 && y < 100) { const n = String(Math.min(y, 100 - y)); for (const sd of [-1, 1]) flatText(FF, n, a, sd * 15.8, 1.8, [-sd, 0], [0, -sd], L2, line, 0.3); }
    }
    // sideline bands along the team areas
    if (o.bands) for (const sd of [-1, 1]) rectAB(FF, -22.9, 22.9, sd * (HW + 0.5), sd * (HW + 2.1), L1, line, 6);
    // the names in the end zones, reading across the field, letter tops toward the end line
    const [tN, tP] = o.ezText ?? [];
    if (tN) flatText(FF, tN, -EZ + 4.57, 0, o.ezH?.[0] ?? 5, [0, 1], [-1, 0], L2, o.textCol ?? line);
    if (tP) flatText(FF, tP, EZ - 4.57, 0, o.ezH?.[1] ?? 5, [0, -1], [1, 0], L2, o.textCol ?? line);
    // the midfield letter (outlined) in a thin ring
    if (o.ringCol) { const Lp = [], Rp = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * Math.PI * 2; Lp.push([8.6 * Math.cos(t), 8.6 * Math.sin(t)]); Rp.push([8.8 * Math.cos(t), 8.8 * Math.sin(t)]); } drapeStrip(FF, Lp, Rp, L2, o.ringCol); }
    if (o.logo) { flatText(FF, o.logo, 0, 0, 6.2, [0, 1], [-1, 0], L2, o.logoOutline ?? line, 1.55); flatText(FF, o.logo, 0, 0, 6.2, [0, 1], [-1, 0], L3, o.logoCol, 1.05); }
    // goal posts on the end lines
    for (const sd of [-1, 1]) { const [x, z] = FF.W(sd * EZ, 0), [bx, bz] = FF.W(sd * EZ + sd, 0); goalpost(x, z, FF.B, [bx - x, bz - z]); }
  }

  return { ...K, K, HS, gy, frame, pos, inside, inBlock, blocks, block, buildBlocks, buildBlocksSteps, openRuns, coverAt, ribbon, punched, letters, bleachers, lightPole, scoreboard, flagpole, dugout, rtu,
    hash, tint, winUnit, entrance, skinWall, louvre, downspout, wallPack, band, rtu2, exhaustFan, hatch, ventPipe, duct, roofScatter,
    lotLight, lampPost, bench, bikeRack, trashCan, bollard, planter, postSign, car, CAR_COLS, schoolBus, bleacherAisles, bleacherBack, pressBox, goalpost,
    L0, L1, L2, L3, fieldFrame, drapePoly, rectAB, drapeStrip, loopPts, flatText, stadiumPaint };
}
