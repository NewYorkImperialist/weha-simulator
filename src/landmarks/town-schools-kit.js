// landmarks/town-schools-kit.js: a builder for West Hartford's public elementary and middle schools (town-schools-*.js).
// Builds on town-hs-kit.js (makeHS: rotated site frame, flat-roofed blocks that know which walls are open, coping,
// ribbon windows, flagpole, rooftop units) and adds what a whole campus of these needs from one short spec:
//
// - massing from town-schools-massing.js: terraced roof levels measured from the CT 3D Buildings 2023 mesh; every
//   level is a block, taller blocks stand on lower ones, and a wall is dressed only where it is really outside.
// - facade styles: 'colonial' (1910s-30s brick, tall white-framed window banks, cast-stone bands and cornice),
//   'ribbon' (1950s-60s one/two storeys, long aluminium window bands over coloured spandrels), 'modern' (2000s+:
//   larger glazing, metal panel bands, a stone base). Window rows follow the ground along each wall, so a school that
//   steps down a slope gets its lower storeys on the downhill side.
// - kinds by point: 'gym' (blank brick with pilasters and a high clerestory), 'office' (punched windows), 'glass'
//   (glazed lobby / link), 'plain' (no windows).
// - entrances (glass doors, canopy or a classical surround, steps), lettering on the wall, a brick monument sign by the
//   street, a flagpole, rooftop units, solar rows, playground sets, soccer goals, a backstop.
// Everything is merged into one mesh on the shared material (kit space: y from building.base). Cheap pieces only:
// window banks are a few planes, so a 250 m school stays under ~15k triangles.
import { makeHS, HS } from './town-hs-kit.js';

export const SC = {
  brick: '#a4553f', brickRed: '#9a4636', brickBrown: '#8a5a44', brickBuff: '#c9a77f', brickTan: '#b98d6a',
  block: '#cfc6b4', blockWarm: '#d8c9ad', stone: '#ddd3bd', cast: '#e6dfcd', white: '#f0ede4', trim: '#ece8dd',
  glass: '#2e3644', glassUp: '#3d4a5b', alu: '#b9bcbd', aluDark: '#6b6e70', bronze: '#4b4038', green: '#3f6a4c',
  blue: '#2c5b94', teal: '#3f8a8c', red: '#b5392f', yellow: '#e0b33a', orange: '#d9782f', navy: '#25385e',
  roofGrey: '#8f8b86', roofDark: '#4c4c51', roofWhite: '#e4e3de', roofTan: '#a79784', shingle: '#5d5754',
  conc: '#c4beb2', mulch: '#6d5442', asphalt: '#4a4a4c', panelGrey: '#b7b4ab', panelBlue: '#5a7896', panelTeal: '#5f9390',
};

export const STYLES = {
  colonial: { wall: SC.brick, trim: SC.trim, band: SC.cast, roof: SC.roofGrey, frame: SC.white, glass: SC.glassUp, win: 'bank', fh: 4.0, winH: 2.6, sill: 1.0, bay: 7.2, gap: 1.6, mull: 0.9, cornice: true },
  ribbon: { wall: SC.brick, trim: SC.alu, band: SC.cast, roof: SC.roofGrey, frame: SC.aluDark, glass: SC.glass, win: 'ribbon', fh: 3.8, winH: 1.8, sill: 1.0, bay: 8.0, gap: 1.1, mull: 1.3, spandrel: SC.panelGrey },
  modern: { wall: SC.brick, trim: SC.alu, band: SC.stone, roof: SC.roofWhite, frame: SC.aluDark, glass: SC.glass, win: 'ribbon', fh: 4.2, winH: 2.3, sill: 0.8, bay: 9.0, gap: 1.2, mull: 1.5, spandrel: null, base: SC.stone },
};

// a stroke font on a 4 x 6 grid (capitals, digits, a few marks)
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
  J: [[[4, 6], [4, 0], [0, 0], [0, 2]]],
  K: [[[0, 0], [0, 6]], [[4, 6], [0, 2.5]], [[1.4, 3.6], [4, 0]]],
  L: [[[0, 6], [0, 0], [4, 0]]],
  M: [[[0, 0], [0, 6], [2, 3], [4, 6], [4, 0]]],
  N: [[[0, 0], [0, 6], [4, 0], [4, 6]]],
  O: [[[0, 0], [0, 6], [4, 6], [4, 0], [0, 0]]],
  P: [[[0, 0], [0, 6], [4, 6], [4, 3], [0, 3]]],
  R: [[[0, 0], [0, 6], [4, 6], [4, 3], [0, 3]], [[1.5, 3], [4, 0]]],
  S: [[[4, 6], [0, 6], [0, 3], [4, 3], [4, 0], [0, 0]]],
  T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]],
  U: [[[0, 6], [0, 0], [4, 0], [4, 6]]],
  V: [[[0, 6], [2, 0], [4, 6]]],
  W: [[[0, 6], [0, 0], [2, 3], [4, 0], [4, 6]]],
  X: [[[0, 0], [4, 6]], [[0, 6], [4, 0]]],
  Y: [[[0, 6], [2, 3], [4, 6]], [[2, 3], [2, 0]]],
  Z: [[[0, 6], [4, 6], [0, 0], [4, 0]]],
  '0': [[[0, 0], [0, 6], [4, 6], [4, 0], [0, 0]]], '1': [[[2, 0], [2, 6], [1, 5]]], '2': [[[0, 6], [4, 6], [4, 3], [0, 3], [0, 0], [4, 0]]],
  '9': [[[4, 3], [0, 3], [0, 6], [4, 6], [4, 0], [0, 0]]], '5': [[[4, 6], [0, 6], [0, 3], [4, 3], [4, 0], [0, 0]]],
  '.': [[[1.6, 0.3], [2.4, 0.3]]], '-': [[[1, 3], [3, 3]]], "'": [[[2, 6], [2, 4.6]]], '&': [[[4, 0], [0, 5], [1, 6], [2, 5], [0, 2], [0, 0], [3, 0], [4, 2]]],
};

// Douglas-Peucker on a closed ring of [t, s]: split at vertex 0 and the vertex farthest from it, simplify each chain
function simplifyRing(r, eps) {
  if (r.length < 5) return r;
  const n = r.length, d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  let far = 1; for (let i = 2; i < n; i++) if (d2(r[i], r[0]) > d2(r[far], r[0])) far = i;
  const chain = pts => {
    const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
    const st = [[0, pts.length - 1]];
    while (st.length) {
      const [i, j] = st.pop(), a = pts[i], b = pts[j], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez) || 1e-9;
      let best = -1, bd = eps;
      for (let k = i + 1; k < j; k++) { const d = Math.abs((pts[k][0] - a[0]) * ez - (pts[k][1] - a[1]) * ex) / L; if (d > bd) { bd = d; best = k; } }
      if (best >= 0) { keep[best] = 1; st.push([i, best], [best, j]); }
    }
    return pts.filter((_, k) => keep[k]);
  };
  const A = chain(r.slice(0, far + 1)), B = chain(r.slice(far).concat([r[0]]));
  const out = A.concat(B.slice(1, -1));
  return out.length >= 3 ? out : r;
}

export function* makeSchool(ctx, spec) {
  const K = makeHS(ctx), { THREE } = ctx;
  const toW = spec.toWorld || (p => p);   // (Center route) town metres -> the record's frame
  const O = toW(spec.O), F = K.frame(O, spec.deg), at = F.xz, ry = -spec.deg * Math.PI / 180;
  const S = { ...STYLES[spec.style || 'ribbon'], ...(spec.look || {}) };
  const gy = K.gy, own = K.ring;
  const rng = (() => { let s = spec.seed ?? 7; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296); })();

  // ---- massing (parts outside this record's own footprint belong to a neighbour's record: skipped)
  // spec.smooth (m): a Douglas-Peucker pass over each part's outline first. The CT footprints are traced from a raster,
  // so a diagonal wall arrives as a staircase of ~1 m steps and its parapet read stair-stepped (Charter Oak, Wolcott)
  const ringOf = flat => { let p = []; for (let i = 0; i + 1 < flat.length; i += 2) p.push([flat[i], flat[i + 1]]); if (spec.smooth) p = simplifyRing(p, spec.smooth); return p.map(q => at(q[0], q[1])); };
  const parts = spec.parts.filter(([h]) => h >= (spec.skipBelow ?? -99));
  for (const [h0, flat] of parts) {
    const r = ringOf(flat);
    if (spec.clipOwn !== false) { let cx = 0, cz = 0; for (const p of r) { cx += p[0]; cz += p[1]; } cx /= r.length; cz /= r.length;
      if (!K.inside(cx, cz, own) && !r.some(p => K.inside(p[0], p[1], own))) continue; }
    const h = h0 + (spec.dh || 0);
    const b = K.block(r, h, { wall: S.wall, roof: S.roof, coping: S.coping || S.trim, copH: S.copH ?? 0.6, ribs: 0 });
    b.kind = 'class';
  }
  for (const [t, s, kind, opt] of spec.kinds || []) {
    const [x, z] = at(t, s); let best = null;
    for (const b of K.blocks) if (K.inBlock(x, z, b) && (!best || b.h > best.h)) best = b;
    if (best) { best.kind = kind; if (opt) Object.assign(best.opts, opt); }
  }
  for (const b of K.blocks) {   // per-kind colours
    if (b.kind === 'gym' && S.gymWall) b.opts.wall = S.gymWall;
    if (b.kind === 'office' && S.officeWall) b.opts.wall = S.officeWall;
  }
  const topAt = (x, z) => { let h = null; for (const b of K.blocks) if (K.inBlock(x, z, b) && (h === null || b.h > h)) h = b.h; return h; };

  // ---- entrances, wall lettering (found by the wall that passes within reach of their point)
  const doors = (spec.doors || []).map(([t, s, o = {}]) => ({ p: at(t, s), w: 3.2, ...o, done: false }));
  const texts = (spec.texts || []).map(([t, s, lines, o = {}]) => ({ p: at(t, s), lines, h: 0.55, ...o, done: false }));
  // snap each door / text point onto the nearest wall line of any block (they are given roughly, from the orthophoto)
  for (const d of [...doors, ...texts]) {
    let best = null;
    for (const b of K.blocks) for (let i = 0; i < b.ring.length; i++) {
      const a = b.ring[i], c = b.ring[(i + 1) % b.ring.length], ex = c[0] - a[0], ez = c[1] - a[1], L2 = ex * ex + ez * ez;
      if (L2 < 1) continue;
      const u = Math.max(0.05, Math.min(0.95, ((d.p[0] - a[0]) * ex + (d.p[1] - a[1]) * ez) / L2)), q = [a[0] + ex * u, a[1] + ez * u];
      const dist = Math.hypot(q[0] - d.p[0], q[1] - d.p[1]);
      if (!best || dist < best[0] - 0.01 || (Math.abs(dist - best[0]) < 0.01 && b.h > best[2])) best = [dist, q, b.h, ex, ez, b];
    }
    if (!best || best[0] > (d.reach ?? 14)) continue;
    // then out along the wall normal to the outermost face (a taller level's wall can stand a little proud)
    const [, q, , ex, ez, ob] = best, l = Math.hypot(ex, ez); let nx = ez / l, nz = -ex / l;
    const cov = (x, z) => K.blocks.some(b => K.inBlock(x, z, b));
    if (K.inside(q[0] + nx * 0.15, q[1] + nz * 0.15, ob.ring)) { nx = -nx; nz = -nz; }
    let k = 0; while (k < 12 && cov(q[0] + nx * 0.1 * (k + 1), q[1] + nz * 0.1 * (k + 1))) k++;
    d.p = [q[0] + nx * 0.1 * k, q[1] + nz * 0.1 * k];
  }
  const onEdge = (E, p, reach = 0.35) => {
    const dx = p[0] - E.ax, dz = p[1] - E.az, s = dx * E.ux + dz * E.uz, d = dx * E.nx + dz * E.nz;
    if (!(s > 0.5 && s < E.len - 0.5 && Math.abs(d) < reach)) return null;
    const [ox, oz] = E.at(s, 0.25); return K.blocks.some(b => K.inBlock(ox, oz, b)) ? null : s;
  };
  const gAt = (E, s) => { const [x, z] = E.at(s, 1.2); return gy(x, z); };

  // a bank of windows: frame, glass, mullions, a transom, sill (a few planes; reads as a 1920s classroom bank or a
  // 1950s aluminium band depending on colours). Layers 5-6 cm apart (frame 5 cm off the wall, glass 11, bars 16): the
  // old 1.5 cm steps z-fought from ~30 m at town coordinates.
  function bank(E, a, c, y0, y1, o = {}) {
    if (c - a < 0.8) return;
    const fr = o.frame ?? S.frame, gl = o.glass ?? S.glass, step = o.mull ?? S.mull;
    E.plane(a - 0.12, c + 0.12, y0 - 0.1, y1 + 0.12, 0.05, fr);
    E.plane(a, c, y0, y1, 0.11, gl);
    const n = Math.max(1, Math.round((c - a) / step));
    for (let i = 1; i < n; i++) { const s = a + (c - a) * i / n; E.plane(s - 0.05, s + 0.05, y0, y1, 0.16, fr); }
    if (y1 - y0 > 1.5) { const yt = y0 + (y1 - y0) * (o.transom ?? 0.72); E.plane(a, c, yt - 0.05, yt + 0.05, 0.16, fr); }
    E.box(a - 0.15, c + 0.15, y0 - 0.2, y0 - 0.04, -0.05, 0.14, o.sill ?? S.band);
  }
  // window groups along a free stretch: groups of ~bay metres between piers
  function groups(E, a, c, y0, y1, o = {}) {
    const bay = o.bay ?? S.bay, gap = o.gap ?? S.gap;
    if (c - a < 2.2) return;
    const n = Math.max(1, Math.round((c - a - gap) / (bay + gap))), w = (c - a - gap) / n;
    for (let i = 0; i < n; i++) {
      const g0 = a + gap + i * w, g1 = a + (i + 1) * w;
      if (S.spandrel && !o.noSpandrel) E.plane(g0 - 0.12, g1 + 0.12, y0 - 0.95, y0 - 0.12, 0.05, S.spandrel);
      bank(E, g0, g1, y0, y1, o);
    }
  }
  const minus = (runs, cuts) => {   // runs minus cut intervals
    let out = runs.map(r => r.slice());
    for (const [c0, c1] of cuts) out = out.flatMap(([a, b]) => (c1 <= a || c0 >= b) ? [[a, b]] : [[a, c0], [c1, b]].filter(([p, q]) => q - p > 0.6));
    return out;
  };

  function entrance(E, s, d, g) {
    const w = d.w, s0 = s - w / 2, s1 = s + w / 2, H = d.h ?? 2.9;
    E.box(s0 - 0.35, s1 + 0.35, g - 0.6, g + 0.15, -0.1, 1.6, SC.conc);            // landing / steps
    E.plane(s0 - 0.25, s1 + 0.25, g + 0.15, g + H + 0.25, 0.05, d.frameCol ?? SC.aluDark);
    E.plane(s0, s1, g + 0.15, g + H, 0.11, SC.glass);
    const n = Math.max(2, Math.round(w / 0.95));
    for (let i = 1; i < n; i++) { const c = s0 + w * i / n; E.plane(c - 0.05, c + 0.05, g + 0.15, g + H, 0.16, d.frameCol ?? SC.aluDark); }
    E.plane(s0, s1, g + 2.25, g + 2.33, 0.16, d.frameCol ?? SC.aluDark);
    if (d.style === 'classic') {
      // cast-stone surround: pilasters, entablature, a pediment
      const tc = SC.cast, yt = g + H + 0.3;
      for (const sd of [s0 - 0.75, s1 + 0.25]) E.box(sd, sd + 0.5, g + 0.15, yt, -0.1, 0.32, tc);
      E.box(s0 - 1.0, s1 + 1.0, yt, yt + 0.7, -0.1, 0.42, tc);
      const [ax, az] = E.at(s0 - 1.05, 0.44), [bx, bz] = E.at(s1 + 1.05, 0.44), [mx, mz] = E.at(s, 0.44);
      K.tri([ax, yt + 0.7, az], [bx, yt + 0.7, bz], [mx, yt + 0.7 + (w + 2) * 0.22, mz], tc, [E.nx, 0, E.nz]);
      if (d.lantern) E.box(s - 0.2, s + 0.2, yt + 0.1, yt + 0.55, 0.42, 0.6, '#d9c98f');
    } else if (d.canopy !== false) {
      const cw = d.cw ?? w + 2.4, dep = d.depth ?? 3.0, yc = g + H + 0.5, col = d.canopyCol ?? S.canopy ?? SC.aluDark;
      E.box(s - cw / 2, s + cw / 2, yc, yc + 0.45, -0.1, dep, col);
      E.plane(s - cw / 2 + 0.1, s + cw / 2 - 0.1, yc - 0.01, yc + 0.01, 0.2, SC.white);
      for (const sd of [-1, 1]) E.box(s + sd * (cw / 2 - 0.35) - 0.11, s + sd * (cw / 2 - 0.35) + 0.11, g - 0.3, yc, dep - 0.45, dep - 0.23, col);
      if (d.label) letters(E, d.label, s, yc + 0.09, Math.min(0.28, (cw - 0.6) / d.label.length / 0.9), d.labelCol ?? SC.white, dep + 0.05, 0.045);
    }
  }

  // ---- dress every open wall
  yield* K.buildBlocksSteps((E, b, runsAt) => {
    if (E.len < 1.2 || b.kind === 'plain') return;
    const top = runsAt(b.h - 0.4);
    if (!top.length) return;
    // entrances and lettering on this wall
    const myDoors = [], cuts = [];
    for (const d of doors) { if (d.done) continue; const s = onEdge(E, d.p); if (s !== null && top.some(([a, c]) => s > a - 0.5 && s < c + 0.5)) { d.done = true; myDoors.push([s, d]); cuts.push([s - d.w / 2 - (d.style === 'classic' ? 1.6 : 1.2), s + d.w / 2 + (d.style === 'classic' ? 1.6 : 1.2)]); } }
    for (const tx of texts) { if (tx.done) continue; const s = onEdge(E, tx.p); if (s !== null) { tx.done = true; const g = gAt(E, s); tx.lines.forEach((ln, i) => letters(E, ln, s, g + (tx.y ?? b.h - 1.1 - (S.copH ?? 0.6)) - i * tx.h * 1.45, tx.h, tx.col ?? SC.white, tx.d ?? 0.03)); if (tx.board) E.plane(s - tx.board / 2, s + tx.board / 2, g + (tx.y ?? b.h - 1.7) - (tx.lines.length - 1) * tx.h * 1.45 - 0.3, g + (tx.y ?? b.h - 1.7) + tx.h + 0.3, (tx.d ?? 0.03) - 0.05, tx.board_col ?? SC.navy); } }
    for (const [r0, r1] of top) {
      if (r1 - r0 < 1.5) continue;
      const mid = (r0 + r1) / 2, g = Math.min(gAt(E, mid), b.h - 2.6), vh = b.h - g;
      if (S.base) E.box(r0, r1, g - 0.6, g + 0.8, -0.1, 0.06, S.base);
      if (b.kind === 'gym') {
        // pilasters every ~6 m, a high clerestory band if tall enough
        const n = Math.max(1, Math.round((r1 - r0) / 6.5));
        for (let i = 1; i < n; i++) { const s = r0 + (r1 - r0) * i / n; E.box(s - 0.35, s + 0.35, g - 0.4, b.h - 0.6, -0.1, 0.22, b.opts.wall === S.wall ? S.pier ?? S.wall : b.opts.wall); }
        if (vh > 6.5 && r1 - r0 > 5) for (const [a, c] of minus([[r0 + 1, r1 - 1]], cuts)) groups(E, a, c, b.h - 2.6, b.h - 1.2, { bay: 5.5, gap: 1.2, noSpandrel: true, mull: 1.1 });
        if (S.gymBand) E.box(r0, r1, g + 3.0, g + 3.4, -0.1, 0.05, S.gymBand);
        continue;
      }
      if (b.kind === 'glass') { for (const [a, c] of minus([[r0 + 0.4, r1 - 0.4]], cuts)) bank(E, a, c, g + 0.2, b.h - 0.9, { mull: 1.4, sill: SC.conc }); continue; }
      if (vh < 2.9) continue;
      const fh = S.fh, n = Math.max(1, Math.min(4, Math.floor((vh - 0.9) / fh + 0.25)));
      let lastTop = g;
      for (let k = 0; k < n; k++) {
        const y0 = g + S.sill + k * fh, y1 = y0 + S.winH;
        if (y1 > b.h - 0.7) break;
        lastTop = y1;
        let runs = runsAt(y1 + 0.2).map(([a, c]) => [Math.max(a, r0) + 0.6, Math.min(c, r1) - 0.6]).filter(([a, c]) => c - a > 1.5);
        if (k === 0) runs = minus(runs, cuts);
        for (const [a, c] of runs) {
          if (b.kind === 'office') E.bays(a, c, 3.4, cc => {   // punched windows, three planes each
            E.plane(cc - 0.85, cc + 0.85, y0 - 0.22, y1 + 0.1, 0.05, S.band); E.plane(cc - 0.72, cc + 0.72, y0, y1, 0.11, S.glass); E.plane(cc - 0.05, cc + 0.05, y0, y1, 0.16, S.frame); });
          else groups(E, a, c, y0, y1);
        }
        if (S.cornice && k > 0) for (const [a, c] of runsAt(y0 - 0.4)) if (c > r0 && a < r1) E.box(Math.max(a, r0), Math.min(c, r1), y0 - 0.75, y0 - 0.5, -0.1, 0.07, S.band);
      }
      // a tall single storey (gym-height classrooms, a library): a band of clerestory windows above the main row
      if (b.kind === 'class' && b.h - 1.0 - (lastTop + 0.8) > 1.0) for (const [a, c] of runsAt(b.h - 1.0).map(([a, c]) => [Math.max(a, r0) + 0.6, Math.min(c, r1) - 0.6]).filter(([a, c]) => c - a > 1.5))
        groups(E, a, c, lastTop + 0.8, Math.min(b.h - 1.0, lastTop + 2.4), { noSpandrel: true });
      if (S.cornice && vh > 6) E.box(r0, r1, b.h - (S.copH ?? 0.6) - 0.9, b.h - (S.copH ?? 0.6) - 0.6, -0.1, 0.1, S.band);
    }
    for (const [s, d] of myDoors) entrance(E, s, d, gAt(E, s));
  });

  // ---- lettering: strokes as thin panels on an edge frame E, centred at s = sc, baseline y
  function letters(E, text, sc, y, hgt, col = SC.white, d = 0.04, stroke = null) {
    const k = hgt / 6, w = stroke ?? Math.max(0.05, hgt * 0.14), adv = 5.3 * k, total = text.length * adv - 1.3 * k;
    let sx = sc + total / 2;
    const B = new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az);
    for (const ch of text) {
      for (const pl of FONT[ch] || []) for (let i = 0; i + 1 < pl.length; i++) {
        const [ax, ay] = pl[i], [bx, by] = pl[i + 1];
        const sA = sx - ax * k, sB = sx - bx * k, yA = y + ay * k, yB = y + by * k;
        const L = Math.hypot(sB - sA, yB - yA) + w, ang = Math.atan2(yB - yA, -(sB - sA));
        K.add(new THREE.PlaneGeometry(L, w).rotateZ(ang).translate(-(sA + sB) / 2, (yA + yB) / 2, d + 0.01).applyMatrix4(B), col);
      }
      sx -= adv;
    }
  }
  // an edge frame through world point (x, z) whose outward normal points along `dir` ([dx, dz])
  const faceFrame = (x, z, dir, half) => { const l = Math.hypot(dir[0], dir[1]), nx = dir[0] / l, nz = dir[1] / l, ux = -nz, uz = nx;
    // makeKit frame(ax, az, bx, bz, side): normal = side * (uz, -ux); pick side so it points along dir
    const ax = x - ux * half, az = z - uz * half, bx = x + ux * half, bz = z + uz * half, side = (uz * nx - ux * nz) >= 0 ? 1 : -1;
    return K.K.frame(ax, az, bx, bz, side); };
  const dirTS = (dt, ds) => [F.u[0] * dt + F.v[0] * ds, F.u[1] * dt + F.v[1] * ds];

  // ---- the monument sign by the street: brick body, cast-stone cap, a dark panel lettered on both faces
  function sign({ t, s, face = [0, 1], lines, W = 6.0, panel = SC.navy, txt = SC.white, brick = S.wall, hgt = 0.34 }) {
    const [x, z] = at(t, s), dir = dirTS(face[0], face[1]), g = gy(x, z);
    const yaw = Math.atan2(dir[0], dir[1]);
    K.box(x, g - 0.4, z, W + 0.4, 0.55, 1.1, SC.conc, yaw);
    K.box(x, g + 0.15, z, W, 1.55, 0.7, brick, yaw);
    K.box(x, g + 1.7, z, W + 0.25, 0.18, 0.85, SC.cast, yaw);
    const lh = Math.min(hgt, 1.0 / lines.length / 1.5);
    for (const sd of [1, -1]) {
      const E = faceFrame(x + dir[0] / Math.hypot(...dir) * 0.35 * sd, z + dir[1] / Math.hypot(...dir) * 0.35 * sd, [dir[0] * sd, dir[1] * sd], W / 2);
      E.plane(0.35, W - 0.35, g + 0.35, g + 1.55, 0.05, panel);   // 5 cm off the brick (0.5 cm z-fought), letters on it
      lines.forEach((ln, i) => { const hh = Math.min(lh * (i === 0 ? 1.15 : 0.85), (W - 1.1) / (ln.length * 0.9)); letters(E, ln, W / 2, g + 1.55 - 0.32 - (i + 1) * lh * 1.25 + 0.1, hh, txt, 0.1, Math.max(0.035, hh * 0.13)); });
    }
    // a low planting bed in front of the sign
    { const l = Math.hypot(dir[0], dir[1]); K.box(x + dir[0] / l * 1.3, g - 0.3, z + dir[1] / l * 1.3, W + 1, 0.42, 1.4, SC.mulch, yaw); }
  }

  // ---- site furniture (world positions from (t, s))
  function playground(t, s, deg = 0, scale = 1) {
    const [x, z] = at(t, s), a = ry - deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
    const P = (dx, dz) => [x + c * dx * scale + sn * dz * scale, z - sn * dx * scale + c * dz * scale];
    const g = gy(x, z);
    { const [px, pz] = P(0, 0); K.box(px, g - 0.25, pz, 16 * scale, 0.3, 11 * scale, SC.mulch, a); }   // safety surface
    // two decks on posts, a pitched roof over one, a slide and a climbing wall, a swing frame
    for (const [dx, dz, hh] of [[-3, -1, 1.5], [1, -1, 1.2]]) {
      for (const [ex, ez] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [px, pz] = P(dx + ex * 1.1, dz + ez * 1.1); K.box(px, g, pz, 0.14, hh + 1.6, 0.14, SC.green, a); }
      const [px, pz] = P(dx, dz); K.box(px, g + hh, pz, 2.4, 0.12, 2.4, SC.aluDark, a);
      K.box(px, g + hh + 0.12, pz, 2.4, 0.7, 0.06, SC.yellow, a);
    }
    { const [px, pz] = P(-3, -1); K.hip([P(-4.4, -2.4), P(-1.6, -2.4), P(-1.6, 0.4), P(-4.4, 0.4)], g + 3.1, g + 3.9, 1.3, SC.red); void px; void pz; }
    { const [px, pz] = P(4.2, -1); K.add(new THREE.BoxGeometry(4.2 * scale, 0.1, 0.8).rotateZ(-0.33).rotateY(a).translate(px, g + 0.75, pz), SC.yellow); }
    { const [px, pz] = P(-1, 0.6); K.box(px, g + 0.6, pz, 1.5, 0.7, 0.4, SC.blue, a); }
    // swings: an A-frame bar with three seats
    for (const ex of [-3.5, 3.5]) { const [px, pz] = P(ex, 3.8); K.box(px, g, pz, 0.12, 2.6, 0.12, SC.blue, a); }
    { const [px, pz] = P(0, 3.8); K.box(px, g + 2.5, pz, 7.2, 0.12, 0.12, SC.blue, a); for (const ex of [-2, 0, 2]) { const [qx, qz] = P(ex, 3.8); K.box(qx, g + 0.5, qz, 0.5, 0.06, 0.25, '#2b2b2b', a); K.box(qx, g + 0.55, qz, 0.03, 1.95, 0.03, '#9a9a9a', a); } }
  }
  function goal(t, s, deg = 0) {   // a soccer goal, its crossbar along (t, s) direction deg
    const [x, z] = at(t, s), a = ry - deg * Math.PI / 180, g = gy(x, z), c = Math.cos(a), sn = Math.sin(a);
    for (const sd of [-1, 1]) K.box(x + c * sd * 3.6, g, z - sn * sd * 3.6, 0.12, 2.44, 0.12, SC.white, a);
    K.box(x, g + 2.38, z, 7.3, 0.12, 0.12, SC.white, a);
    K.box(x + sn * 1.6, g + 0.02, z + c * 1.6, 7.3, 0.08, 0.08, SC.white, a);
  }
  function backstop(t, s, deg = 0) {
    const [x, z] = at(t, s), a = ry - deg * Math.PI / 180, g = gy(x, z), c = Math.cos(a), sn = Math.sin(a);
    for (const dx of [-5, -2.5, 0, 2.5, 5]) { const px = x + c * dx, pz = z - sn * dx; K.box(px, g, pz, 0.12, 5.5, 0.12, SC.aluDark, a); }
    for (const yy of [1.2, 5.4]) K.box(x, g + yy, z, 10.2, 0.08, 0.08, SC.aluDark, a);
    K.box(x, g, z, 10, 1.2, 0.04, '#5d6064', a);
  }
  function rtus() {
    for (const b of K.blocks) {
      if (b.kind === 'plain') continue;
      let A = 0; const r = b.ring; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; A += p[0] * q[1] - q[0] * p[1]; } A = Math.abs(A / 2);
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const [x, z] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const n = Math.min(10, Math.floor(A / (spec.rtuEvery ?? 420)));
      for (let i = 0, tries = 0; i < n && tries < 40; tries++) {
        const x = x0 + (x1 - x0) * rng(), z = z0 + (z1 - z0) * rng();
        if (!K.inside(x, z, r) || topAt(x, z) !== b.h) continue;
        let near = false; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (topAt(x + Math.cos(a) * 2.5, z + Math.sin(a) * 2.5) !== b.h) near = true; }
        if (near) continue;
        K.rtu(x, z, b.h + 0.05, 2.4 + rng(), 1.6, 1.1, ry); i++;
      }
    }
  }
  function solar(t0, t1, s0, s1) {
    const [cx, cz] = at((t0 + t1) / 2, (s0 + s1) / 2), y = topAt(cx, cz) ?? 0;
    for (let s = s0; s < s1 - 1.6; s += 2.6) { const [x, z] = at((t0 + t1) / 2, s + 0.8); K.add(new THREE.BoxGeometry(t1 - t0, 0.08, 1.7).rotateX(-0.18).rotateY(ry).translate(x, y + 0.45, z), HS.solar); }
  }

  yield 'lm-part';
  if (spec.sign) sign(spec.sign);
  if (spec.flag) { const [x, z] = at(...spec.flag); K.flagpole(x, z, spec.flagH ?? 10.5); }
  for (const p of spec.play || []) playground(...p);
  for (const p of spec.goals || []) goal(...p);
  for (const p of spec.backstops || []) backstop(...p);
  for (const r of spec.solar || []) solar(...r);
  if (spec.rtu !== false) rtus();
  if (spec.extra) spec.extra({ K, F, at, ry, S, gy, topAt, letters, faceFrame, dirTS, bank, THREE });
  // a door whose wall had no open run (a corner, a wall shared at its top) still goes on its outermost face
  for (const d of doors) if (!d.done) for (const b of [...K.blocks].sort((p, q) => q.h - p.h)) {
    for (const E of K.edges(b.ring)) { const s = E.len > 2 ? onEdge(E, d.p) : null; if (s !== null) { entrance(E, s, d, gAt(E, s)); d.done = true; break; } }
    if (d.done) break;
  }
  for (const d of doors) if (!d.done && (spec.debug || globalThis.__schoolDebug)) console.warn('school: door not placed', spec.name, d.p);
  return K.mesh();
}
