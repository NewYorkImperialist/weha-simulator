// landmarks/center-j-kit.js: shop dressing for the stores south of Farmington Ave (Blue Back Square, South Main,
// Memorial / Isham / Raymond Rd). It works on any landmark kit built on blue-back-kit.js (makeKit / makeCD / makeCG):
// it only needs the kit's edge frames (E.box / E.plane / E.at), K.box, K.cyl, K.add and K.frame, so a builder adds
// tenants to its own merged mesh with no extra draw calls.
//
// What it gives (J = shopKit(K, ctx)):
// - J.text(): painted names in 5x7 block capitals (the town-bishops-kit.js font with the stems it uses, plus a few
//   punctuation glyphs these signs need: [ ] / ! : + , ° and the accented E as E).
// - J.fascia(): a sign board with a name; J.letters(): channel letters straight on a wall (optional halo).
// - J.awning(): a sloped fabric awning with valance (plain or striped, optional name on the valance).
// - J.blade(): a projecting blade sign, name on both faces.
// - J.glazing(): a shop window run with mullions, transom and a door (glass door in a frame).
// - J.tenant(): one shop on a wall: glazing + door + sign + awning + blade, from a plain description.
// - J.patio(), J.planter(), J.menuBoard(), J.bench(), J.rail(): outdoor pieces on the ground in front of a wall.
//
// Layers: glass 5 cm proud of the wall line, frames and boards 10-16 cm, letters 6 cm in front of their board, so no
// two coplanar layers are closer than 5 cm.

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
  '[': ['.###.', '.#...', '.#...', '.#...', '.#...', '.#...', '.###.'], ']': ['.###.', '...#.', '...#.', '...#.', '...#.', '...#.', '.###.'],
  '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'], '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'], '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '..#..', '.#...'], '°': ['.##..', '#..#.', '.##..', '.....', '.....', '.....', '.....'],
};
G['É'] = G.E; G['’'] = G["'"];
const RUNS = {};
for (const [ch, rows] of Object.entries(G)) {
  const runs = [];
  rows.forEach((row, r) => { let c = 0; while (c < 5) { if (row[c] !== '#') { c++; continue; } let e = c; while (e < 5 && row[e] === '#') e++; runs.push([r, c, e]); c = e; } });
  RUNS[ch] = runs;
}
const GAP = 1.6, ADV = 5 + GAP;
// width in metres of a string at letter height h (before any squeeze)
export const textWidth = (str, h) => [...str].length * h / 7 * ADV - GAP * h / 7;
// every character the font draws (a sign with any other character would lose it: J.text warns)
export const hasGlyph = ch => ch === ' ' || !!RUNS[ch.toUpperCase()];

export const JC = {
  black: '#1f1f22', charcoal: '#2e2e33', white: '#f1eee6', cream: '#e8dfc9', glass: '#38424f', glassLit: '#55606c',
  frame: '#2b2b2f', steel: '#3a3b40', wood: '#8a6446', teak: '#9c7a55', terracotta: '#a35a3d', planter: '#8d8a84',
  green: '#3b5e3a', leaf: '#4d6b3a', red: '#a8312d', navy: '#24324d', canvas: '#ece6d6',
};

export function shopKit(K, ctx) {
  const { THREE, heightAt } = ctx, base = K.base;
  const gy = (x, z) => heightAt(x, z) - base;

  // Name in block capitals on edge frame E centred at s = sc, bottom at y, letter height h, depth d. +s runs to the
  // viewer's left, so letters are laid out towards -s. w squeezes long names (stems keep their weight).
  function text(E, sc, y, str, { h = 0.6, col = JC.white, d = 0.2, w = null, bold = 0.2, gap = GAP, halo = null, haloGrow = 0.55 } = {}) {
    const px = h / 7, adv = px * (5 + gap), chars = [...str.toUpperCase()];
    let width = chars.length * adv - gap * px, k = 1;
    if (w && width > w) { k = w / width; width = w; }
    const pw = px * k, aw = adv * k, g = bold * px, hg = g + haloGrow * px;
    chars.forEach((ch, i) => {
      const runs = RUNS[ch];
      if (!runs) { if (ch !== ' ') console.warn(`center-j-kit: no glyph for "${ch}" in "${str}"`); return; }
      const left = sc + width / 2 - i * aw;
      for (const [r, c0, c1] of runs) {
        E.plane(left - c1 * pw - g, left - c0 * pw + g, y + (6 - r) * px - g, y + (7 - r) * px + g, d, col);
        if (halo) E.plane(left - c1 * pw - hg, left - c0 * pw + hg, y + (6 - r) * px - hg, y + (7 - r) * px + hg, d - 0.05, halo);
      }
    });
    return width;
  }
  // stacked words (a two-line sign): lines from the top, each [text, h, col?]
  function lines(E, sc, yTop, rows, { col = JC.white, d = 0.2, w = null, lead = 0.35 } = {}) {
    let y = yTop;
    for (const [str, h, c] of rows) { y -= h; text(E, sc, y, str, { h, col: c ?? col, d, w }); y -= h * lead; }
  }
  // a sign board s0..s1, y0..y1, standing out to d, with a name centred on it
  function fascia(E, s0, s1, y0, y1, str, { board = JC.black, col = JC.white, d = 0.16, textH = null, pad = 0.3, edge = null } = {}) {
    if (board) E.box(s0, s1, y0, y1, -0.1, d, board);
    if (edge) { E.box(s0 - 0.05, s1 + 0.05, y0 - 0.05, y0 + 0.04, -0.1, d + 0.05, edge); E.box(s0 - 0.05, s1 + 0.05, y1 - 0.04, y1 + 0.05, -0.1, d + 0.05, edge); }
    if (str) { const th = textH ?? Math.min((y1 - y0) * 0.62, 0.9); text(E, (s0 + s1) / 2, (y0 + y1) / 2 - th / 2, str, { h: th, col, d: d + 0.06, w: s1 - s0 - 2 * pad }); }
  }
  // channel letters straight on the wall face (wall at d = 0)
  function letters(E, sc, y, str, { h = 0.6, col = JC.white, d = 0.1, w = null, halo = null } = {}) {
    return text(E, sc, y, str, { h, col, d: halo ? d + 0.06 : d, w, halo });
  }
  // A sloped awning over s0..s1 hanging from y (its top at the wall), out by `out`, dropping `drop`; valance below the
  // front edge. stripes: [colA, colB, width] for a striped canvas. name: lettering on the valance.
  function awning(E, s0, s1, y, { col = JC.black, out = 1.3, drop = 0.55, val = 0.32, stripes = null, name = null, nameCol = JC.white, frame = false } = {}) {
    const tilt = Math.atan2(drop, out), L = Math.hypot(out, drop);
    const strip = (a, b, c) => {
      E.box(a, b, y - 0.06, y + 0.02, 0.08, 0.08 + L, c, tilt);
      E.box(a, b, y - drop - val, y - drop + 0.02, out + 0.02, out + 0.07, c);           // valance
    };
    if (stripes) { const [ca, cb, sw] = stripes, n = Math.max(1, Math.round((s1 - s0) / sw)), w = (s1 - s0) / n; for (let i = 0; i < n; i++) strip(s0 + i * w, s0 + (i + 1) * w, i % 2 ? cb : ca); }
    else strip(s0, s1, col);
    // closed ends (the sloped side cheeks), as thin boxes
    for (const s of [s0, s1]) {
      E.box(s - 0.02, s + 0.02, y - drop - val, y - drop + 0.02, 0.1, out + 0.05, stripes ? stripes[0] : col);
    }
    if (frame) for (const s of [s0 + 0.05, s1 - 0.05]) E.box(s - 0.03, s + 0.03, y - drop - 0.05, y, out - 0.05, out, JC.steel);
    if (name) text(E, (s0 + s1) / 2, y - drop - val + 0.06, name, { h: Math.min(0.24, val - 0.1), col: nameCol, d: out + 0.13, w: s1 - s0 - 0.6, bold: 0.25 });
  }
  // A flat metal canopy (shelf) on tie rods: s0..s1 at y, out `out`
  function canopy(E, s0, s1, y, { out = 1.4, col = JC.charcoal, th = 0.18, rods = true } = {}) {
    E.box(s0, s1, y, y + th, 0.05, out, col);
    if (rods) for (const s of [s0 + 0.4, s1 - 0.4]) {
      const a = E.at(s, 0.1), b = E.at(s, out - 0.1), len = out - 0.2, rise = 1.1;
      const g = new THREE.CylinderGeometry(0.025, 0.025, Math.hypot(len, rise), 4);
      g.rotateX(Math.PI / 2 - Math.atan2(rise, len)).rotateY(Math.atan2(E.nx, E.nz));
      g.translate((a[0] + b[0]) / 2, y + th + rise / 2, (a[1] + b[1]) / 2);
      K.add(g, col);
    }
  }
  // A blade sign at s on wall E: bracket out from the wall, board w x h whose centre is `out` m from the wall face,
  // name on both faces. vertical: letters stacked down the board.
  function blade(E, s, y, str, { w = 1.0, h = 0.6, out = 0.9, board = JC.black, col = JC.white, vertical = false, th = 0.08, bracket = JC.steel } = {}) {
    E.box(s - 0.03, s + 0.03, y + h + 0.02, y + h + 0.08, 0, out + w / 2, bracket);
    E.box(s - 0.06, s + 0.06, y, y + h, -0.05, 0.08, bracket);
    const [ax, az] = E.at(s, out - w / 2), [bx, bz] = E.at(s, out + w / 2);
    for (const flip of [false, true]) {
      // a frame along the board (perpendicular to the wall); flipped for the other face
      const F = flip ? K.frame(bx, bz, ax, az) : K.frame(ax, az, bx, bz);
      if (!flip) F.box(-0.0, w, y, y + h, -th / 2, th / 2, board);
      // keep the faces of this frame looking the way the frame thinks is out: the two frames face opposite ways
      if (!str) continue;
      if (vertical) {
        const chars = [...str], lh = Math.min(w * 0.62, (h - 0.1) / chars.length / 1.25);
        chars.forEach((ch, i) => text(F, w / 2, y + h - 0.06 - (i + 1) * lh * 1.25 + lh * 0.2, ch, { h: lh, col, d: th / 2 + 0.05 }));
      } else text(F, w / 2, y + h * 0.25, str, { h: Math.min(h * 0.45, 0.45), col, d: th / 2 + 0.05, w: w - 0.16 });
    }
  }
  // A shop window run s0..s1 from y0 (sill) to y1 (head): glass, mullions every `bay`, a transom rail at `tr` (if any),
  // and a door (glass in a frame) centred at `door` (s) of width dw; frame colour fr.
  function glazing(E, s0, s1, y0, y1, { bay = 1.6, fr = JC.frame, glass = JC.glass, door = null, dw = 1.0, dh = 2.3, tr = null, sill = null, d = 0 } = {}) {
    E.plane(s0, s1, y0, y1, d + 0.05, glass);
    E.box(s0, s1, y0 - 0.12, y0, d - 0.05, d + 0.12, sill ?? fr);
    E.box(s0, s1, y1 - 0.06, y1 + 0.06, d - 0.05, d + 0.12, fr);
    for (const s of [s0, s1]) E.box(s - 0.06, s + 0.06, y0, y1, d - 0.05, d + 0.12, fr);
    const n = Math.max(1, Math.round((s1 - s0) / bay));
    for (let i = 1; i < n; i++) { const s = s0 + (s1 - s0) * i / n; if (door != null && Math.abs(s - door) < dw / 2 + 0.1) continue; E.box(s - 0.04, s + 0.04, y0, y1, d - 0.05, d + 0.11, fr); }
    if (tr != null) E.box(s0, s1, tr - 0.04, tr + 0.04, d - 0.05, d + 0.11, fr);
    if (door != null) {
      const a = door - dw / 2, b = door + dw / 2, yb = Math.min(y0, 0.05);
      E.box(a - 0.08, b + 0.08, yb, yb + dh + 0.08, d - 0.05, d + 0.15, fr);              // frame
      E.plane(a + 0.06, b - 0.06, yb + 0.12, yb + dh - 0.04, d + 0.21, glass);           // door glass (6 cm out of the frame)
      E.box(door + (dw > 1.4 ? -0.03 : dw / 2 - 0.2), door + (dw > 1.4 ? 0.03 : dw / 2 - 0.16), yb + 0.9, yb + 1.5, d + 0.15, d + 0.27, '#c9c6bf'); // pull
      if (dw > 1.4) E.box(door - 0.04, door + 0.04, yb, yb + dh, d - 0.05, d + 0.17, fr);  // pair: meeting stile
    }
  }

  // One shop on wall E, s0..s1 (s grows to the viewer's LEFT; t.door etc. are measured the same way).
  // t = { name, h: shop height to the sign band top, sign: { y0, y1, board, col, textH, letters?: bool, halo },
  //       glass: { y0, y1, bay, fr }, door (s), dw, awning: { col, stripes, out, drop, name }, blade: { s, y, ... } }
  function tenant(E, s0, s1, t) {
    const gl = t.glass ?? {}, H = t.h ?? 4.2;
    const y0 = gl.y0 ?? 0.45, y1 = gl.y1 ?? H - 1.15;
    if (t.wall) E.box(s0, s1, -0.6, H, -0.2, 0.04, t.wall);
    if (t.piers) for (const s of [s0, s1]) E.box(s - 0.3, s + 0.3, -0.6, H, -0.2, 0.2, t.piers);
    if (t.glazing !== false) glazing(E, s0 + (t.piers ? 0.35 : 0.1), s1 - (t.piers ? 0.35 : 0.1), y0, y1, { bay: gl.bay ?? 1.6, fr: gl.fr ?? JC.frame, door: t.door ?? null, dw: t.dw ?? 1.0, tr: gl.tr ?? null, sill: gl.sill, glass: gl.glass });
    const sg = t.sign;
    if (sg) {
      const sy0 = sg.y0 ?? y1 + 0.2, sy1 = sg.y1 ?? Math.min(H - 0.1, sy0 + 0.75), sc = sg.s ?? (s0 + s1) / 2, sw = sg.w ?? (s1 - s0 - 0.8);
      if (sg.letters) letters(E, sc, sy0 + 0.05, sg.text ?? t.name, { h: sg.textH ?? (sy1 - sy0) * 0.7, col: sg.col ?? JC.white, w: sw, halo: sg.halo, d: sg.d ?? 0.1 });
      else fascia(E, sc - sw / 2, sc + sw / 2, sy0, sy1, sg.text ?? t.name, { board: sg.board ?? JC.black, col: sg.col ?? JC.white, textH: sg.textH, d: sg.d ?? 0.16, edge: sg.edge });
    }
    const aw = t.awning;
    if (aw) for (const [a, b] of aw.runs ?? [[s0 + 0.2, s1 - 0.2]]) awning(E, a, b, aw.y ?? y1 + 0.1, aw);
    const bl = t.blade;
    if (bl) blade(E, bl.s ?? s1 - 0.4, bl.y ?? H + 0.2, bl.text ?? t.name, bl);
  }

  // A shop row on wall E from s0 to s1 in the blue-back-kit storefront() rhythm (base course, a pier at every shop
  // line, a string course over the shop storey at h), with one tenant per entry: { a, b, name, ... }.
  //   sign: 'board' (default) | 'letters' (channel letters on the fascia, no board) | 'none'; board, col, textH, halo
  //   awn: colour | [colA, colB] (striped) | null; awnName (on the valance); door: 'l' | 'r' | 'c' | s; dw
  //   face: a facing colour over the shop's whole storey (painted / panelled shopfronts); fr: frame colour
  //   blade: { text, board, col, w, h, vertical } (hung at the shop's left end as seen from outside, s = b)
  // Spans not covered by an entry get plain glass (an unlet unit).
  function row(E, s0, s1, list, { h = 5, pier = '#e8dcc2', plinth = '#e8dcc2', foot = -0.6, pw = 0.9, string = true, signY = null } = {}) {
    E.box(s0, s1, foot, 0.45, -0.3, 0.1, plinth);
    const cuts = new Set([s0, s1]);
    for (const t of list) { cuts.add(t.a); cuts.add(t.b); }
    const xs = [...cuts].sort((p, q) => p - q);
    for (const c of xs) E.box(c - pw / 2, c + pw / 2, 0.45, h, -0.2, 0.28, pier);
    const y1 = h - 1.3, sy0 = signY ? signY[0] : h - 1.1, sy1 = signY ? signY[1] : h - 0.38;
    for (let i = 0; i + 1 < xs.length; i++) {
      const a = xs[i], b = xs[i + 1], t = list.find(q => q.a <= a + 1e-6 && q.b >= b - 1e-6);
      if (b - a < 1.2) continue;
      if (!t) { glazing(E, a + pw / 2 + 0.05, b - pw / 2 - 0.05, 0.45, y1, { bay: 2.0, fr: '#2b2b2f' }); continue; }
      if (t.a !== a) continue;                                   // a multi-cut tenant is drawn once from its first cut
      const A = t.a + pw / 2 + 0.05, B = t.b - pw / 2 - 0.05;
      if (t.face) E.box(A - 0.05, B + 0.05, 0.45, h - 0.15, -0.2, 0.06, t.face);
      const door = t.door === 'l' ? B - (t.dw ?? 1.0) / 2 - 0.4 : t.door === 'r' ? A + (t.dw ?? 1.0) / 2 + 0.4 : t.door === 'c' ? (A + B) / 2 : t.door ?? null;
      if (t.glazing !== false) glazing(E, A, B, 0.45, t.y1 ?? y1, { bay: t.bay ?? 1.6, fr: t.fr ?? '#2b2b2f', door, dw: t.dw ?? 1.0, tr: t.tr ?? null, glass: t.glass, d: t.face ? 0.07 : 0 });
      const sgn = t.sign ?? 'board', name = t.name, sc = t.sc ?? (A + B) / 2, sw = t.sw ?? (B - A - 0.3);
      const fy0 = t.sy0 ?? sy0, fy1 = t.sy1 ?? sy1, dB = t.face ? 0.22 : 0.16;
      // with a second line (sub), the name takes the upper part of the band and the sub line the bottom 0.2 m
      const ny0 = t.sub ? fy0 + 0.25 : null, nh = t.sub ? Math.min(t.textH ?? 0.42, fy1 - fy0 - 0.33) : null;
      if (name && sgn === 'board') {
        fascia(E, sc - sw / 2, sc + sw / 2, fy0, fy1, t.sub ? null : name, { board: t.board ?? '#1f1f22', col: t.col ?? '#f1eee6', textH: t.textH, d: dB, edge: t.edge });
        if (t.sub) text(E, sc, ny0, name, { h: nh, col: t.col ?? '#f1eee6', d: dB + 0.06, w: sw - 0.5 });
      } else if (name && sgn === 'letters') {
        const th = nh ?? t.textH ?? Math.min(0.62, (fy1 - fy0) * 0.85);
        letters(E, sc, t.ly ?? ny0 ?? ((fy0 + fy1) / 2 - th / 2), name, { h: th, col: t.col ?? '#f1eee6', w: t.sw ?? B - A - 0.4, halo: t.halo, d: t.face ? 0.2 : 0.1 });
      }
      if (t.sub) text(E, sc, fy0 + 0.04, t.sub, { h: 0.17, col: t.subCol ?? t.col ?? '#f1eee6', d: sgn === 'board' ? dB + 0.06 : (t.face ? 0.2 : 0.1), w: sw - 0.5, bold: 0.28 });
      if (t.awn) {
        const st = Array.isArray(t.awn) ? { stripes: [t.awn[0], t.awn[1], 0.45] } : { col: t.awn };
        awning(E, A + 0.1, B - 0.1, y1 + 0.02, { ...st, out: t.awnOut ?? 1.35, drop: 0.5, val: 0.34, name: t.awnName, nameCol: t.awnNameCol ?? '#f1eee6' });
      }
      if (t.blade) blade(E, B - 0.2, t.blade.y ?? h + 0.3, t.blade.text ?? name, t.blade);
    }
    if (string) E.box(s0 - 0.1, s1 + 0.1, h - 0.15, h + 0.45, -0.3, 0.32, pier);
  }

  // ---- outdoor pieces (world x/z, standing on the ground) ----------------------------------------------------------
  const C = (x, z, r0, r1, y0, y1, col, seg = 8, a0 = 0, al = Math.PI * 2) => K.cyl(x, z, r0, r1, y0, y1, col, seg, false, a0, al);
  // a bistro table with chairs round it; umbrella: null | colour | [colA, colB] (alternate panels)
  function table(x, z, { chairs = 2, ry = 0, top = JC.black, chair = JC.black, umbrella = null, round = true, r = 0.38, pole = JC.white } = {}) {
    const y = gy(x, z);
    C(x, z, 0.03, 0.03, y, y + 0.72, chair, 5);
    if (round) C(x, z, r, r, y + 0.72, y + 0.76, top, 10); else K.box(x, y + 0.72, z, r * 2, 0.04, r * 2, top, ry);
    C(x, z, 0.22, 0.22, y, y + 0.03, chair, 6);
    for (let i = 0; i < chairs; i++) {
      const a = ry + i * Math.PI * 2 / chairs + (chairs === 2 ? Math.PI / 2 : 0), cx = x + Math.cos(a) * (r + 0.32), cz = z + Math.sin(a) * (r + 0.32);
      K.box(cx, y + 0.44, cz, 0.42, 0.05, 0.42, chair, -a);
      for (const [dx, dz] of [[0.17, 0.17], [-0.17, 0.17], [0.17, -0.17], [-0.17, -0.17]]) {
        const ca = Math.cos(-a), sa = Math.sin(-a);
        K.box(cx + dx * ca - dz * sa, y, cz + dx * sa + dz * ca, 0.035, 0.44, 0.035, chair, -a);
      }
      const bx = cx + Math.cos(a) * 0.2, bz = cz + Math.sin(a) * 0.2;
      K.box(bx, y + 0.49, bz, 0.42, 0.42, 0.04, chair, Math.PI / 2 - a);         // back
    }
    if (umbrella) {
      C(x, z, 0.025, 0.025, y + 0.76, y + 2.45, pole, 4);
      const cols = Array.isArray(umbrella) ? umbrella : [umbrella, umbrella], n = 8;
      for (let i = 0; i < n; i++) C(x, z, 1.25, 0.05, y + 2.1, y + 2.55, cols[i % 2], 1, i * Math.PI * 2 / n, Math.PI * 2 / n);
    }
  }
  // a row of tables in front of wall E between s0 and s1, `out` m from the wall, every `step` m
  function patio(E, s0, s1, { out = 2.2, step = 2.4, rows = 1, rowStep = 1.9, fence = null, fenceOut = null, fenceH = 0.95, fenceCol = JC.black, gaps = [], ...o } = {}) {
    for (let k = 0; k < rows; k++) {
      const n = Math.max(1, Math.floor((s1 - s0) / step));
      for (let i = 0; i < n; i++) {
        const s = s0 + (s1 - s0) * (i + 0.5) / n, [x, z] = E.at(s, out + k * rowStep);
        table(x, z, { ry: Math.atan2(E.uz, E.ux), ...o });
      }
    }
    if (fence) {
      const fo = fenceOut ?? out + (rows - 1) * rowStep + 1.1;
      rail(E, s0 - 0.3, s1 + 0.3, fo, { h: fenceH, col: fenceCol, gaps, panel: fence === 'panel' ? fenceCol : null });
      for (const s of [s0 - 0.3, s1 + 0.3]) railSeg(E.at(s, 0.15), E.at(s, fo), fenceH, fenceCol);
    }
  }
  // a run of railing parallel to wall E at `out`, s0..s1, with optional gaps [[a, b]...]
  function rail(E, s0, s1, out, { h = 0.95, col = JC.black, gaps = [], panel = null } = {}) {
    let runs = [[s0, s1]];
    for (const [a, b] of gaps) runs = runs.flatMap(([p, q]) => (b <= p || a >= q) ? [[p, q]] : [[p, a], [b, q]].filter(([u, v]) => v - u > 0.2));
    for (const [a, b] of runs) railSeg(E.at(a, out), E.at(b, out), h, col, panel);
  }
  function railSeg(A, B, h, col, panel = null) {
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]); if (len < 0.1) return;
    const ry = -Math.atan2(B[1] - A[1], B[0] - A[0]), mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2;
    const y0 = Math.min(gy(A[0], A[1]), gy(B[0], B[1]), gy(mx, mz));
    K.box(mx, y0 + h - 0.05, mz, len, 0.05, 0.05, col, ry);
    K.box(mx, y0 + 0.12, mz, len, 0.04, 0.04, col, ry);
    if (panel) K.box(mx, y0 + 0.16, mz, len, h - 0.26, 0.02, panel, ry);
    else { const n = Math.max(1, Math.round(len / 0.14)); for (let i = 0; i <= n; i++) { const f = i / n, x = A[0] + (B[0] - A[0]) * f, z = A[1] + (B[1] - A[1]) * f; K.box(x, y0, z, i % 12 ? 0.02 : 0.05, h, i % 12 ? 0.02 : 0.05, col, ry); } }
  }
  // a planter (round bowl or square box) with a shrub; at (x, z)
  function planter(x, z, { r = 0.45, h = 0.6, col = JC.planter, square = false, plant = JC.leaf, tall = 0.6, ry = 0 } = {}) {
    const y = gy(x, z);
    if (square) K.box(x, y - 0.05, z, r * 2, h + 0.05, r * 2, col, ry); else C(x, z, r * 0.75, r, y - 0.05, y + h, col, 10);
    K.add(new THREE.IcosahedronGeometry(r * 0.95, 0).scale(1, tall / (r * 0.95), 1).translate(x, y + h + tall * 0.55, z), plant);
  }
  // an A-frame menu board facing along ry (its faces look +/- [sin ry, cos ry])
  function menuBoard(x, z, ry, { col = JC.black, face = '#f2efe6', h = 1.0 } = {}) {
    const y = gy(x, z);
    for (const sd of [-1, 1]) {
      const g = new THREE.BoxGeometry(0.62, h, 0.04).translate(0, h / 2, 0).rotateX(sd * 0.2).translate(0, 0, sd * 0.02);
      K.add(g.rotateY(ry).translate(x, y, z), col);
      const f = new THREE.PlaneGeometry(0.48, h * 0.7).translate(0, h * 0.5, 0.03).rotateX(sd * 0.2);
      if (sd < 0) f.rotateY(Math.PI);
      K.add(f.translate(0, 0, sd * 0.02).rotateY(ry).translate(x, y, z), face);
    }
  }
  // a backed bench along ry
  function bench(x, z, ry, { len = 1.8, col = JC.black, seat = JC.black } = {}) {
    const y = gy(x, z), c = Math.cos(ry), s = Math.sin(ry);
    K.box(x, y + 0.42, z, len, 0.05, 0.45, seat, ry);
    K.box(x + s * 0.22, y + 0.47, z + c * 0.22, len, 0.4, 0.04, seat, ry);
    for (const sd of [-1, 1]) K.box(x + c * sd * (len / 2 - 0.1), y, z - s * sd * (len / 2 - 0.1), 0.06, 0.44, 0.45, col, ry);
  }
  // free-standing umbrella over ground at (x, z) (a market umbrella with no table under it)
  function parasol(x, z, cols, { r = 1.4, h = 2.5, open = true } = {}) {
    const y = gy(x, z), cc = Array.isArray(cols) ? cols : [cols, cols];
    C(x, z, 0.03, 0.03, y, y + h, JC.white, 4);
    C(x, z, 0.25, 0.25, y, y + 0.1, JC.charcoal, 6);
    if (!open) { C(x, z, 0.14, 0.05, y + h - 1.5, y + h, cc[0], 6); return; }
    for (let i = 0; i < 8; i++) C(x, z, r, 0.05, y + h - 0.45, y + h, cc[i % 2], 1, i * Math.PI / 4, Math.PI / 4);
  }
  return { text, lines, fascia, letters, awning, canopy, blade, glazing, tenant, row, table, patio, rail, railSeg, planter, menuBoard, bench, parasol, gy };
}
