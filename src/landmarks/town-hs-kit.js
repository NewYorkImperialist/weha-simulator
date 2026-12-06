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
  '0': [[[0, 0], [0, 6], [4, 6], [4, 0], [0, 0]]],
  '.': [[[1.6, 0.4], [2.4, 0.4]]],
};

export function makeHS(ctx) {
  const K = makeCD(ctx), { THREE, heightAt } = ctx, base = K.base;
  const gy = (x, z) => heightAt(x, z) - base;   // ground at (x, z) in kit y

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
    for (const b of blocks) { const k = inset.get(b); if (k) b.ring = K.insetRing(b.ring, k); }
  }
  // build all registered blocks; dress(E, b, runsAt(y)) is called per wall edge
  function buildBlocks(dress) {
    staggerCoplanar();
    for (const b of blocks) {
      const { wall = HS.brick, roof = HS.roofGravel, coping = HS.coping, copH = 0.75, proj = 0.12, y0 = null, ribs = 1.4, ribCol = '#c2b391' } = b.opts;
      const yb = y0 ?? K.foot;
      K.prism(b.ring, yb, b.h - 0.02, wall);
      K.cap(b.ring, b.h + 0.04, roof, 0.3);
      const E = K.edges(b.ring);
      for (const e of E) {
        if (e.len < 0.2) continue;
        for (const [r0, r1] of openRuns(e, b.h, b)) {
          e.box(r0 - (r0 < 0.01 ? proj : 0), r1 + (r1 > e.len - 0.01 ? proj : 0), b.h - copH, b.h + 0.22, -0.25, proj, coping);
          // the standing-seam battens of the metal coping (a darker line every ~1.4 m)
          if (ribs) { const n = Math.round((r1 - r0) / ribs); for (let i = 1; i < n; i++) { const s = r0 + (r1 - r0) * i / n; e.plane(s - 0.05, s + 0.05, b.h - copH, b.h + 0.22, proj + 0.05, ribCol); } }
        }
        if (dress) dress(e, b, y => openRuns(e, y, b));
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
  function letters(E, text, sc, y, hgt, col = HS.white, d = 0.04, stroke = null) {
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

  return { ...K, K, HS, gy, frame, pos, inside, inBlock, blocks, block, buildBlocks, openRuns, coverAt, ribbon, punched, letters, bleachers, lightPole, scoreboard, flagpole, dugout, rtu };
}
