// landmarks/town-bishops-kit.js: helpers shared by the town-bishops-*.js builders (Bishops Corner, North Main St x
// Albany Ave, on the town route). Builds on center-g-kit.js (makeCG: clip / axes / flat / outerEdges / gable) and
// blue-back-kit.js (edge frames, prism, cap, box, cyl).
//
// Heights: every builder gets building.base (the town ground under it) and works in metres above it. Part heights
// come from the CT 3D Buildings 2023 roof meshes (tools/town_heights.py source), read per 4 m cell and expressed
// relative to the record's measured h (see each builder's comment).
//
// What it adds:
// - frameOf(): the footprint's own axes (longest edge, pointed along a chosen compass direction) + t/s extents, so
//   parts are "the footprint between two cut lines" (cut(): world points give the lines).
// - storefronts, sign boards with simple painted names (a 5x7 block font: flat planes, no logos), rooftop units,
//   gas-station canopies, pylon signs, parking-lot light poles, the double-globe lamp posts on the plaza walks.
import { makeCG } from './center-g-kit.js';
import { addLamp } from '../lamp-pools.js';

export const BC = {
  white: '#ece8df', offwhite: '#e2ddd2', cream: '#e6d6b4', tan: '#cdb48e', beige: '#d8c7a6', stucco: '#e9dcc0',
  peach: '#e9a072', peachLight: '#efbf8e', orange: '#e0874f', yellow: '#e9c766',
  brick: '#9c4f3a', brickDark: '#7a3d31', brickRed: '#a8513b',
  grey: '#8a8a8c', greyDark: '#4b4c50', charcoal: '#36373b', slateBlue: '#4b5563',
  glass: '#38424f', glassUp: '#4d5b6d', glassDark: '#2c333d',
  green: '#2f5a46', greenRoof: '#2f6a52', teal: '#3d7d78',
  red: '#b8262b', redDark: '#8f2a28', blue: '#2a4f8f', navy: '#25324a',
  roof: '#6e6c70', roofLight: '#a9a7a3', roofDark: '#46454a', rtu: '#b5b3ae', rtuDark: '#8e8c88',
  coping: '#d9d4c8', concrete: '#bab3a6', curb: '#c9c3b8', mulch: '#7a3f2c', pole: '#3a3a3e', lamp: '#f4efdf',
};

// 5x7 block letters, top row first ('#' = lit). Enough for the shop names on this corner.
const G = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'], D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'], F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'], J: ['..###', '...#.', '...#.', '...#.', '#..#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'], L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'], N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'], T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'], X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'], Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], 1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'], 3: ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], 5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'], 7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], 9: ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'], "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'], '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
};
// each glyph as horizontal runs [row, c0, c1) so a letter is a handful of quads
const RUNS = {};
for (const [ch, rows] of Object.entries(G)) {
  const runs = [];
  rows.forEach((row, r) => { let c = 0; while (c < 5) { if (row[c] !== '#') { c++; continue; } let e = c; while (e < 5 && row[e] === '#') e++; runs.push([r, c, e]); c = e; } });
  RUNS[ch] = runs;
}

export function makeBC(ctx) {
  const K = makeCG(ctx), { THREE, heightAt } = ctx, base = K.base;
  const gy = (x, z) => heightAt(x, z) - base;          // ground at (x, z) in kit y
  // CT rings repeat their first point at the end: drop the zero-length closing edge (its frame would be NaN)
  const edges = (r = K.ring) => K.edges(r).filter(e => e.len > 0.05);

  // The footprint's own frame: the longest edge's direction, turned to point along `dir` ([x, z]); origin at the
  // ring's first point. Returns F (axes) and the ring's extents in t (along) and s (across).
  function frameOf(r, dir = [0, -1]) {
    let best = 0, bi = 0;
    for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > best) { best = l; bi = i; } }
    const p = r[bi], q = r[(bi + 1) % r.length];
    let a = [q[0] - p[0], q[1] - p[1]];
    // the longest edge may run across the wanted direction: then use its perpendicular
    const l = Math.hypot(a[0], a[1]); a = [a[0] / l, a[1] / l];
    const along = a[0] * dir[0] + a[1] * dir[1], across = -a[1] * dir[0] + a[0] * dir[1];
    if (Math.abs(across) > Math.abs(along)) a = across > 0 ? [-a[1], a[0]] : [a[1], -a[0]];
    else if (along < 0) a = [-a[0], -a[1]];
    const F = K.axes(r[0], a);
    let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
    for (const pt of r) { const [t, s] = F.ts(pt); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
    const tAt = (x, z) => F.ts([x, z])[0], sAt = (x, z) => F.ts([x, z])[1];
    return { F, t0, t1, s0, s1, tAt, sAt };
  }
  const facing = (E, dir) => E.nx * dir[0] + E.nz * dir[1];

  // Name in block letters on edge frame E, centred at s = sc, letters of height h from y (bottom) at depth d.
  // (In an edge frame +s runs to the viewer's left, so the string is laid out towards -s.)
  // Legibility at distance: every pixel run is grown by `bold` px on all sides (stems 1.36 px = 0.19 of the letter
  // height; the growth is not squeezed with `w`, so a long name keeps its stroke weight), and letters sit `gap` px
  // apart (1.6: 1.24 px clear after the growth). halo: a contrasting outline `haloGrow` px wide just behind the
  // letters, for letters painted straight on a wall or glass of a similar tone.
  const GAP = 1.6, ADV = 5 + GAP;
  function text(E, sc, y, str, { h = 0.8, col = BC.white, d = 0.2, w = null, bold = 0.18, gap = GAP, halo = null, haloGrow = 0.55 } = {}) {
    const px = h / 7, adv = px * (5 + gap), chars = [...str.toUpperCase()];
    let width = chars.length * adv - gap * px, k = 1;
    if (w && width > w) { k = w / width; width = w; }
    const pw = px * k, aw = adv * k, g = bold * px, hg = g + haloGrow * px;
    chars.forEach((ch, i) => {
      const runs = RUNS[ch]; if (!runs) return;
      const left = sc + width / 2 - i * aw;           // the letter's left edge as seen from outside (largest s)
      for (const [r, c0, c1] of runs) {
        E.plane(left - c1 * pw - g, left - c0 * pw + g, y + (6 - r) * px - g, y + (7 - r) * px + g, d, col);
        if (halo) E.plane(left - c1 * pw - hg, left - c0 * pw + hg, y + (6 - r) * px - hg, y + (7 - r) * px + hg, d - 0.05, halo);
      }
    });
    return width;
  }
  // A sign board (box proud of the wall) with a name on it.
  function sign(E, sc, y0, y1, str, { board = BC.navy, col = BC.white, w = null, d = 0.18, pad = 0.35, textH = null } = {}) {
    const th = textH ?? (y1 - y0) * 0.6;
    const tw = Math.min(w ? w - 2 * pad : 1e9, [...str].length * th / 7 * ADV);
    const bw = w ?? tw + 2 * pad;
    if (board) E.box(sc - bw / 2, sc + bw / 2, y0, y1, -0.1, d, board);
    if (str) text(E, sc, (y0 + y1) / 2 - th / 2, str, { h: th, col, d: d + 0.06, w: bw - 2 * pad });   // (2 cm off the board z-fought)
  }

  // A storefront run between s0 and s1 on edge frame E: base course, glass bays with dark mullions, a transom, and a
  // fascia band (y0f..y1f). signs: [[s centre, text, board, textCol, width]] placed on the fascia.
  function shopfront(E, s0, s1, { h = 3.6, bay = 3, glass = BC.glass, mullion = BC.charcoal, plinth = BC.concrete, d = 0.03 } = {}) {
    if (s1 - s0 < 1) return;
    E.box(s0, s1, -0.6, 0.35, -0.2, 0.08, plinth);
    E.plane(s0 + 0.1, s1 - 0.1, 0.35, h, d + 0.02, glass);
    E.bays(s0, s1, bay, (c, bw) => { E.box(c + bw / 2 - 0.06, c + bw / 2 + 0.06, 0.35, h, -0.1, d + 0.1, mullion); });
    E.box(s0, s1, h, h + 0.15, -0.1, d + 0.12, mullion);
  }
  // A plain back wall: a darker base band and shallow pilasters (reads as tilt-up / block panels)
  function backWall(E, h, { pil = 9, col = BC.offwhite, band = BC.concrete, s0 = 0, s1 = E.len } = {}) {
    E.box(s0, s1, -0.6, 0.6, -0.2, 0.06, band);
    if (pil) { const n = Math.max(1, Math.round((s1 - s0) / pil)); for (let i = 1; i < n; i++) { const s = s0 + (s1 - s0) * i / n; E.box(s - 0.25, s + 0.25, 0.6, h - 0.6, -0.1, 0.08, col); } }
  }
  // a door in a back wall (service / exit)
  function door(E, s, w = 1.1, h = 2.2, col = BC.greyDark) { E.box(s - w / 2, s + w / 2, 0, h, -0.1, 0.05, col); }

  // rooftop units scattered inside ring r (deterministic), on a roof at kit y; `inset` keeps them off the parapet
  function rtus(r, y, n, { seed = 1, inset = 3, size = [2.4, 1.6], col = BC.rtu } = {}) {
    let s = seed * 9301 + 49297; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const inner = K.insetRing(r, inset);
    let placed = 0;
    for (let tries = 0; tries < n * 12 && placed < n; tries++) {
      const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd();
      if (!K.inside(x, z, inner)) continue;
      const w = size[0] * (0.7 + rnd() * 0.8), d = size[1] * (0.7 + rnd() * 0.8);
      K.box(x, y, z, w, 1.0 + rnd() * 0.6, d, rnd() < 0.3 ? BC.rtuDark : col, rnd() * 0.3);
      placed++;
    }
  }

  // Parking-lot light pole on the ground at (x, z): square pole, 1-4 shoebox heads on short arms.
  function pole(x, z, { h = 9.5, heads = 2, ry = 0, col = BC.pole } = {}) {
    const y = gy(x, z);
    K.box(x, y - 0.3, z, 0.7, 0.9, 0.7, BC.concrete);          // concrete pier
    addLamp(ctx, x, z, 'pole', Math.min(1, 0.6 + 0.2 * heads));  // its pool of light at night (lamp-pools.js)
    K.box(x, y + 0.6, z, 0.18, h - 0.6, 0.18, col);
    const c = Math.cos(ry), s = Math.sin(ry);
    for (let i = 0; i < heads; i++) {
      const a = ry + i * Math.PI * 2 / Math.max(heads, 2), ca = Math.cos(a), sa = Math.sin(a);
      if (heads === 1 && i) break;
      K.box(x + ca * 0.5, y + h - 0.15, z + sa * 0.5, 1.0, 0.1, 0.1, col, -a);
      K.box(x + ca * 1.05, y + h - 0.3, z + sa * 1.05, 0.75, 0.22, 0.45, col, -a);
      K.box(x + ca * 1.05, y + h - 0.33, z + sa * 1.05, 0.6, 0.04, 0.35, BC.lamp, -a);
    }
    return [c, s];
  }
  // The plaza's ornamental lamp post: black post, cross-arm, two white globes (Whole Foods / Bishops Corner walks)
  function globeLamp(x, z, { ry = 0 } = {}) {
    const y = gy(x, z);
    K.cyl(x, z, 0.16, 0.12, y - 0.2, y + 0.6, BC.charcoal, 6);
    addLamp(ctx, x, z, 'globe');
    K.cyl(x, z, 0.07, 0.06, y + 0.6, y + 3.9, BC.charcoal, 6);
    const c = Math.cos(ry), s = Math.sin(ry);
    K.box(x, y + 3.85, z, 1.3, 0.08, 0.08, BC.charcoal, -ry);
    for (const sd of [-1, 1]) {
      const gx = x + c * 0.62 * sd, gz = z + s * 0.62 * sd;
      K.cyl(gx, gz, 0.05, 0.05, y + 3.85, y + 4.1, BC.charcoal, 5);
      K.add(new THREE.IcosahedronGeometry(0.28, 0).translate(gx, y + 4.35, gz), BC.lamp);
      K.cyl(gx, gz, 0.1, 0.02, y + 4.62, y + 4.75, BC.charcoal, 5);
    }
  }
  // A free-standing pylon sign at (x, z), facing `ry` (its faces look along +/-[sin ry, cos ry]... i.e. the panel
  // runs along [cos ry, -sin ry]); panels: [[text, board, textCol, height]] from the top down under a cap.
  function pylon(x, z, ry, { w = 3.2, legs = 2.2, panels = [], frame = BC.beige, cap = BC.greyDark, depth = 0.6 } = {}) {
    const y = gy(x, z), ux = Math.cos(ry), uz = -Math.sin(ry);
    const ph = panels.reduce((a, p) => a + (p[3] ?? 0.9), 0) + 0.15 * (panels.length + 1);
    const top = legs + ph;
    // the body: two side posts and a back plate, cap on top, plinth at the foot
    K.box(x, y - 0.4, z, w + 0.8, 0.8, depth + 0.4, BC.concrete, ry);
    for (const sd of [-1, 1]) K.box(x + ux * sd * (w / 2 + 0.2), y, z + uz * sd * (w / 2 + 0.2), 0.4, top + 0.3, depth, frame, ry);
    K.box(x, y, z, w, legs, depth * 0.7, frame, ry);
    K.box(x, y + top, z, w + 1.0, 0.35, depth + 0.2, cap, ry);
    K.box(x, y + legs, z, w, ph, depth * 0.5, BC.charcoal, ry);
    // the panels on both faces: edge frames through the panel plane, one per side
    for (const side of [1, -1]) {
      const nx = -uz * side, nz = ux * side, off = depth * 0.25;
      const ax = x - ux * w / 2 * side + nx * off, az = z - uz * w / 2 * side + nz * off;
      const E = K.frame(ax, az, ax + ux * w * side, az + uz * w * side);
      // make sure this frame's outward normal is (nx, nz)
      const Eo = (E.nx * nx + E.nz * nz > 0) ? E : K.frame(ax + ux * w * side, az + uz * w * side, ax, az);
      let yy = y + top - 0.15;
      for (const [str, board, col, hh = 0.9] of panels) {
        yy -= hh;
        Eo.box(0.12, w - 0.12, yy, yy + hh, 0, 0.05, board);
        if (str) text(Eo, w / 2, yy + hh * 0.2, str, { h: hh * 0.6, col, d: 0.07, w: w - 0.5 });
        yy -= 0.15;
      }
    }
  }
  // Gas-station canopy over ring r (or a rectangle): fascia from h - fh to h, posts at `posts`, pump islands under.
  function canopy(r, h, { fh = 1.1, fascia = BC.white, stripes = [], top = BC.roofLight, posts = [], islands = [], under = '#d8d6d0' } = {}) {
    K.prism(r, h - fh, h, fascia);
    K.cap(r, h + 0.01, top, 0.3);
    K.prism(r, h - fh - 0.04, h - fh + 0.04, under, 0.15);  // the lit ceiling: its underside is what you see
    for (const E of edges(r)) {
      let y = h - fh + 0.12;
      for (const [col, hh] of stripes) { E.box(-0.02, E.len + 0.02, y, y + hh, -0.05, 0.04, col); y += hh + 0.05; }
    }
    for (const [x, z] of posts) { const g = gy(x, z); K.box(x, g - 0.3, z, 0.5, h - fh - g + 0.3, 0.5, BC.white); K.box(x, g - 0.3, z, 0.8, 0.9, 0.8, BC.concrete); }
    for (const [x, z, ry, len = 5] of islands) {
      const g = gy(x, z), ux = Math.cos(ry), uz = -Math.sin(ry);
      K.box(x, g - 0.3, z, len, 0.5, 1.1, BC.concrete, ry);                 // island curb
      for (const sd of [-1, 1]) K.box(x + ux * sd * len * 0.22, g + 0.2, z + uz * sd * len * 0.22, 0.8, 1.7, 0.5, '#e5e3de', ry); // dispensers
      K.box(x - ux * len * 0.47, g + 0.2, z - uz * len * 0.47, 0.25, 0.9, 0.25, '#e0c040', ry);                                   // bollard
      K.box(x + ux * len * 0.47, g + 0.2, z + uz * len * 0.47, 0.25, 0.9, 0.25, '#e0c040', ry);
    }
  }
  // a planted island / strip: a low curb box with a mulch top (x, z centre, length along ry, width)
  function island(x, z, ry, len, wid, { top = BC.mulch, shrubs = 0, seed = 3 } = {}) {
    const y = gy(x, z), ux = Math.cos(ry), uz = -Math.sin(ry);
    K.box(x, y - 0.35, z, len, 0.5, wid, BC.curb, ry);
    K.box(x, y + 0.14, z, len - 0.3, 0.03, wid - 0.3, top, ry);
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < shrubs; i++) {
      const f = (i + 0.5) / shrubs - 0.5, sx = x + ux * f * (len - 1), sz = z + uz * f * (len - 1);
      K.add(new THREE.IcosahedronGeometry(0.45 + rnd() * 0.25, 0).scale(1, 0.75, 1).translate(sx, y + 0.45, sz), rnd() < 0.5 ? '#3f5a35' : '#4d6838');
    }
  }
  // poles on a grid inside polygon P ([[x, z]...]), skipping points near `avoid` rings; spacing in metres
  function poleGrid(P, spacing, { avoid = [], margin = 6, h = 9.5, heads = 2, ry = 0, offset = [0, 0] } = {}) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const c = Math.cos(ry), s = Math.sin(ry), out = [];
    // a grid rotated by ry about the polygon's box centre
    const cx = (x0 + x1) / 2 + offset[0], cz = (z0 + z1) / 2 + offset[1], R = Math.hypot(x1 - x0, z1 - z0) / 2;
    for (let i = -Math.ceil(R / spacing); i <= Math.ceil(R / spacing); i++) for (let j = -Math.ceil(R / spacing); j <= Math.ceil(R / spacing); j++) {
      const a = i * spacing, b = j * spacing, x = cx + a * c - b * s, z = cz + a * s + b * c;
      if (!K.inside(x, z, P)) continue;
      if (avoid.some(r => K.inside(x, z, K.insetRing(r, -margin)))) continue;
      // keep off the polygon edge
      let near = false; for (let k = 0; k < P.length && !near; k++) { const p = P[k], q = P[(k + 1) % P.length]; if (segDist(x, z, p, q) < 3) near = true; }
      if (near) continue;
      pole(x, z, { h, heads, ry }); out.push([x, z]);
    }
    return out;
  }
  const segDist = (x, z, p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], l2 = dx * dx + dz * dz || 1; const t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / l2)); return Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); };

  // A barrel-vault roof over a rectangle in frame F: t0..t1 is the arch's span (the curve runs along t), s0..s1 the
  // vault's length; springs at y0, crown at y1; seg segments; end walls (col wall) under the arch at s0 and s1.
  function barrel(F, t0, t1, s0, s1, y0, y1, roofCol, wallCol, seg = 12) {
    const L = t1 - t0, hh = y1 - y0, R = (L * L / 4 + hh * hh) / (2 * hh), half = Math.asin(Math.min(1, L / 2 / R));
    const tc = (t0 + t1) / 2, yc = y1 - R, P = [];
    const at = (t, s, y) => { const [x, z] = F.xz(t, s); return [x, y, z]; };
    for (let i = 0; i < seg; i++) {
      const a0 = -half + 2 * half * i / seg, a1 = -half + 2 * half * (i + 1) / seg;
      const ta = tc + R * Math.sin(a0), ya = yc + R * Math.cos(a0), tb = tc + R * Math.sin(a1), yb = yc + R * Math.cos(a1);
      K.quad(at(ta, s0, ya), at(tb, s0, yb), at(tb, s1, yb), at(ta, s1, ya), roofCol, [0, 1, 0]);
      for (const [s, sg] of [[s0, -1], [s1, 1]]) {
        const v = [F.v[0] * sg, 0, F.v[1] * sg];
        K.tri(at(ta, s, ya), at(tb, s, yb), at(tc, s, y0), wallCol, v);
      }
    }
    // the roof's edge (a thin fascia under the curve's ends)
    return P;
  }

  return { ...K, K, BC, gy, edges, frameOf, facing, text, sign, shopfront, backWall, door, rtus, pole, globeLamp, pylon, canopy, island, poleGrid, barrel };
}
