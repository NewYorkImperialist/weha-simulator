// landmarks/sign-text.js: shop names and street-front dressing for the Center storefronts (center-a/b/e/h builders).
//
// - text(): names in a 5x7 block font, drawn as flat planes on an edge frame (blue-back-kit frames: s along the wall,
//   y up, d out). Same font and weights as the town kits' text() (town-bishops-kit.js): every pixel run is grown by
//   `bold` px so stems stay ~0.19 of the letter height, letters sit 1.6 px apart, optional halo behind. In an edge
//   frame +s runs to the viewer's LEFT, so a string is laid out towards -s (the old signText drew it mirrored).
// - makeDress(ctx, kit): name boards, projecting blade signs (lettered both sides), fabric awnings with a lettered
//   valance, cafe tables with chairs and umbrellas, planters, A-frame menu boards, benches, bike racks, all added to
//   the builder's own kit so they merge into its one mesh. Furniture stands on the real sidewalk (heightAt).
// Layers: lettering 6 cm proud of its board, boards >= 5 cm off the wall face (z-fighting rule for the Center kits).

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
  ',': ['.....', '.....', '.....', '.....', '.##..', '..#..', '.#...'], '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'], '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'], '#': ['.#.#.', '#####', '.#.#.', '.#.#.', '.#.#.', '#####', '.#.#.'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '.####'], '$': ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
};
G['’'] = G["'"];
// each glyph as horizontal runs [row, c0, c1) so a letter is a handful of quads
const RUNS = {};
for (const [ch, rows] of Object.entries(G)) {
  const runs = [];
  rows.forEach((row, r) => { let c = 0; while (c < 5) { if (row[c] !== '#') { c++; continue; } let e = c; while (e < 5 && row[e] === '#') e++; runs.push([r, c, e]); c = e; } });
  RUNS[ch] = runs;
}
const GAP = 1.6, ADV = 5 + GAP;
export const hasGlyph = ch => ch === ' ' || !!RUNS[ch.toUpperCase()];
// width of a string at letter height h (before any squeeze)
export const textWidth = (str, h) => [...str].length * (h / 7) * ADV - GAP * h / 7;

// Name on edge frame E centred at s = sc, capitals h tall from y (bottom), flat planes at d. w caps the width
// (letters squeeze, strokes keep their weight). Returns the drawn width. Unknown characters throw, so a typo in a
// shop name shows up as a builder warning instead of a garbled sign.
export function text(E, sc, y, str, { h = 0.6, col = '#f0ebe1', d = 0.2, w = null, bold = 0.18, gap = GAP, halo = null, haloGrow = 0.55 } = {}) {
  const px = h / 7, adv = px * (5 + gap), chars = [...str.toUpperCase()];
  for (const ch of chars) if (ch !== ' ' && !RUNS[ch]) throw new Error(`sign-text: no glyph for "${ch}" in "${str}"`);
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

// The earlier helper's call shape (y = the line's vertical centre, width = the full run, depth = the board face).
export function signText(E, str, { center, width, y, depth, color, h = null }) {
  const hh = h ?? Math.min(0.6, width / (textWidth(str, 1) || 1));
  text(E, center, y - hh / 2, str, { h: hh, col: color, d: depth + 0.06, w: width });
}

export function makeDress(ctx, kit) {
  const { THREE, heightAt } = ctx, base = kit.base;
  const gy = (x, z) => heightAt(x, z) - base;                 // sidewalk height at (x, z) in kit y
  const basis = E => new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az);
  const placeIn = (E, geo, s, y, d, col) => kit.add(geo.translate(-s, y, d).applyMatrix4(basis(E)), col);

  // A board (box from d0 to d0 + t) with a name on it; the name fills `fill` of the board height unless h is given.
  function nameBoard(E, sc, y0, y1, str, { board = '#2a2d36', col = '#f0ebe1', w = null, d0 = 0.06, t = 0.08, pad = 0.3, h = null, fill = 0.55, halo = null, border = null } = {}) {
    const th = h ?? (y1 - y0) * fill;
    const bw = w ?? textWidth(str, th) + 2 * pad;
    if (border) E.box(sc - bw / 2 - 0.07, sc + bw / 2 + 0.07, y0 - 0.07, y1 + 0.07, d0 - 0.05, d0 + t - 0.05, border);
    if (board) E.box(sc - bw / 2, sc + bw / 2, y0, y1, d0, d0 + t, board);
    if (str) text(E, sc, (y0 + y1) / 2 - th / 2, str, { h: th, col, d: d0 + t + 0.06, w: bw - 2 * pad, halo });
    return bw;
  }
  // Letters straight on a wall / band whose face is at d (no board).
  const wallText = (E, sc, y, str, o = {}) => text(E, sc, y, str, { ...o, d: (o.d ?? 0) + 0.06 });

  // A projecting blade sign at s on E: bracket from the wall, a panel `w` wide (out from the wall) and y0..y1 tall,
  // lettered on both faces (stacked lines allowed: lines = ['A', 'B']).
  function blade(E, s, y0, y1, lines, { w = 0.9, out = 0.25, t = 0.08, board = '#2a2d36', col = '#f0ebe1', bracket = '#29282c', h = null } = {}) {
    if (typeof lines === 'string') lines = [lines];
    E.box(s - 0.03, s + 0.03, y1 + 0.02, y1 + 0.08, 0, out + w + 0.05, bracket);
    E.box(s - t / 2, s + t / 2, y0, y1, out, out + w, board);
    const A = E.at(s, out), B = E.at(s, out + w);
    const n = lines.length, lh = h ?? Math.min((y1 - y0) / n * 0.55, 0.3);
    for (const [p, q, sg] of [[A, B, 1], [B, A, -1]]) {
      // one face looks along +u of the wall, the other along -u; pick the frame side whose normal does
      const F = kit.frame(p[0], p[1], q[0], q[1], 1);
      const Fv = (F.nx * E.ux + F.nz * E.uz) * sg > 0 ? F : kit.frame(p[0], p[1], q[0], q[1], -1);
      // text on the face, centred along the panel; the face sits t/2 from the centre line along +-u
      lines.forEach((ln, i) => {
        const yc = y1 - (y1 - y0) * (i + 0.5) / n;
        text(Fv, w / 2, yc - lh / 2, ln, { h: lh, col, d: t / 2 + 0.06, w: w - 0.16 });
      });
    }
  }

  // A sloped strip from (yLow, dLow) at its outer edge up to (yHigh, dHigh) nearer the wall.
  function slope(E, s0, s1, yLow, dLow, yHigh, dHigh, col, thick = 0.08) {
    const a = yHigh - yLow, b = dLow - dHigh, L = Math.hypot(a, b);
    const g = new THREE.BoxGeometry(Math.abs(s1 - s0), thick, L).rotateX(Math.atan2(a, b));
    return placeIn(E, g, (s0 + s1) / 2, (yLow + yHigh) / 2, (dLow + dHigh) / 2, col);
  }
  // A fabric shed awning: top at yTop on the wall, projecting `proj`, dropping `fall`, with a valance `val` deep.
  // name: lettered on the valance (text colour col). stripes: [colour] alternating bands across the slope.
  function awning(E, s0, s1, yTop, { proj = 1.4, fall = 0.9, val = 0.3, color = '#a63a30', name = null, col = '#f0ebe1', stripe = null, ends = true, h = null } = {}) {
    const yLow = yTop - fall;
    if (stripe) {
      const n = Math.max(2, Math.round((s1 - s0) / 0.45));
      for (let i = 0; i < n; i++) slope(E, s0 + (s1 - s0) * i / n, s0 + (s1 - s0) * (i + 1) / n, yLow, proj, yTop, 0.06, i % 2 ? stripe : color);
    } else slope(E, s0, s1, yLow, proj, yTop, 0.06, color);
    E.box(s0, s1, yLow - val, yLow + 0.02, proj - 0.06, proj + 0.02, color);
    if (ends) for (const s of [s0, s1]) {
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(proj - 0.06, 0); sh.lineTo(0, fall); sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }).rotateY(Math.PI / 2);
      // shape x -> d (out), y -> up; extrude along s
      placeIn(E, g, s + (s === s0 ? 0.02 : -0.02) + 0.02, yLow, 0.06, color);
    }
    if (name) text(E, (s0 + s1) / 2, yLow - val + val * 0.2, name, { h: h ?? val * 0.62, col, d: proj + 0.08, w: s1 - s0 - 0.4 });
  }

  // Cafe furniture at world (x, z): a table (round or square), n chairs round it, an optional market umbrella.
  function cafe(x, z, { chairs = 2, round = true, top = '#3a3a3e', chair = '#36373b', umbrella = null, umb2 = null, rot = 0 } = {}) {
    const y = gy(x, z);
    kit.cyl(x, z, 0.05, 0.05, y, y + 0.72, '#323236', 6);
    if (round) kit.cyl(x, z, 0.4, 0.4, y + 0.72, y + 0.76, top, 10); else kit.box(x, y + 0.72, z, 0.75, 0.04, 0.75, top, rot);
    for (let k = 0; k < chairs; k++) {
      const a = rot + (k / chairs) * Math.PI * 2, cx = x + Math.cos(a) * 0.62, cz = z + Math.sin(a) * 0.62;
      kit.box(cx, y + 0.42, cz, 0.42, 0.05, 0.42, chair, -a);
      const bx = x + Math.cos(a) * 0.82, bz = z + Math.sin(a) * 0.82;
      kit.box(bx, y + 0.42, bz, 0.05, 0.45, 0.42, chair, -a);
      kit.box(cx, y, cz, 0.36, 0.42, 0.36, chair, -a);   // legs as a block (reads at 20 m)
    }
    if (umbrella) {
      kit.cyl(x, z, 0.03, 0.03, y + 0.76, y + 2.3, '#e8e4da', 6);
      const segs = 8;
      for (let k = 0; k < segs; k++) kit.cyl(x, z, 1.15, 0.08, y + 2.05, y + 2.45, (umb2 && k % 2) ? umb2 : umbrella, 1, false, k * Math.PI * 2 / segs, Math.PI * 2 / segs);
    }
  }
  // A row of cafe tables along E at distance d from the wall between s0 and s1 (step apart).
  function cafeRow(E, s0, s1, d, o = {}) {
    const step = o.step ?? 2.4;
    for (let s = s0; s <= s1 + 0.01; s += step) { const [x, z] = E.at(s, d); cafe(x, z, { rot: Math.atan2(E.uz, E.ux), ...o }); }
  }
  // A low patio rail / fence along E at distance d from s0 to s1 (posts every 1.5 m).
  function rail(E, s0, s1, d, { h = 0.95, col = '#2a2a2e' } = {}) {
    const [x, z] = E.at((s0 + s1) / 2, d), y = gy(x, z);
    E.box(s0, s1, y + h - 0.06, y + h, d - 0.03, d + 0.03, col);
    E.box(s0, s1, y + 0.12, y + 0.17, d - 0.02, d + 0.02, col);
    for (let s = s0; s <= s1 + 0.01; s += 1.5) E.box(s - 0.03, s + 0.03, y, y + h, d - 0.03, d + 0.03, col);
  }
  // A planter at world (x, z): square box (or round) with a mound of greenery / flowers.
  function planter(x, z, { w = 0.8, h = 0.6, box = '#3d3a37', green = '#4f6b3a', flower = null, round = false, tall = 0 } = {}) {
    const y = gy(x, z);
    if (round) kit.cyl(x, z, w / 2 * 0.85, w / 2, y, y + h, box, 10); else kit.box(x, y, z, w, h, w, box);
    kit.cyl(x, z, w * 0.42, w * 0.3, y + h, y + h + 0.32 + tall * 0.3, green, 8);
    if (tall) kit.cyl(x, z, w * 0.2, w * 0.05, y + h + 0.3, y + h + 0.3 + tall, green, 6);
    if (flower) kit.cyl(x, z, w * 0.36, w * 0.18, y + h + 0.25, y + h + 0.45, flower, 8);
  }
  // A long trough planter along E (d from the wall), s0..s1, optional flowers.
  function trough(E, s0, s1, d, { h = 0.6, wd = 0.6, box = '#3d3a37', green = '#4f6b3a', flower = null } = {}) {
    const [x, z] = E.at((s0 + s1) / 2, d), y = gy(x, z);
    E.box(s0, s1, y - 0.2, y + h, d - wd / 2, d + wd / 2, box);
    E.box(s0 + 0.08, s1 - 0.08, y + h, y + h + 0.28, d - wd / 2 + 0.08, d + wd / 2 - 0.08, green);
    if (flower) for (let s = s0 + 0.3; s < s1 - 0.2; s += 0.6) E.box(s - 0.16, s + 0.16, y + h + 0.26, y + h + 0.4, d - 0.14, d + 0.14, flower);
  }
  // A sidewalk A-frame board at world (x, z), turned to face along ry; board colour + a pale "menu" panel.
  function aframe(x, z, ry, { col = '#2b2b2e', panel = '#e8e2d2' } = {}) {
    const y = gy(x, z);
    for (const k of [-1, 1]) {
      const g = new THREE.BoxGeometry(0.6, 0.95, 0.04).rotateX(k * 0.2).translate(0, 0.47, k * 0.1).rotateY(ry).translate(x, y, z);
      kit.add(g, col);
      const p = new THREE.PlaneGeometry(0.46, 0.6).rotateY(k > 0 ? 0 : Math.PI).rotateX(k * 0.2).translate(0, 0.5, k * 0.125 + k * 0.01).rotateY(ry).translate(x, y, z);
      kit.add(p, panel);
    }
  }
  // A bench along E at distance d centred at s.
  function bench(E, s, d, { len = 1.6, col = '#3a3a3e', wood = '#7a5a3e' } = {}) {
    const [x, z] = E.at(s, d), y = gy(x, z);
    E.box(s - len / 2, s + len / 2, y + 0.42, y + 0.47, d - 0.22, d + 0.22, wood);
    E.box(s - len / 2, s + len / 2, y + 0.55, y + 0.85, d - 0.26, d - 0.22, wood);
    for (const k of [-1, 1]) E.box(s + k * (len / 2 - 0.1) - 0.03, s + k * (len / 2 - 0.1) + 0.03, y, y + 0.45, d - 0.22, d + 0.22, col);
  }
  // A staple bike rack (n hoops) along E at d.
  function bikeRack(E, s, d, n = 2, col = '#2b2b2e') {
    const [x, z] = E.at(s, d), y = gy(x, z);
    for (let i = 0; i < n; i++) { const c = s + (i - (n - 1) / 2) * 0.8; E.box(c - 0.35, c + 0.35, y + 0.82, y + 0.87, d - 0.025, d + 0.025, col); for (const k of [-1, 1]) E.box(c + k * 0.33 - 0.025, c + k * 0.33 + 0.025, y, y + 0.85, d - 0.025, d + 0.025, col); }
  }
  // A row of real shopfronts between s0 and s1 on E. list: tenants in the order a person on the sidewalk reads them,
  // left to right (so list[0] takes the high-s end). Each tenant:
  //   w: share of the run (default 1), name: sign text ('' = no sign), board: board colour (null = letters on the
  //   band), col: letter colour, border, h: letter height, awn: awning colour, awnName / awnCol: valance lettering,
  //   stripe: second awning colour, door: 'l' | 'r' | 'c' | 'll' (two doors), frame: storefront frame colour,
  //   glass, bulk: bulkhead colour (low wall under the glass), blade: [lines] projecting sign at the door side,
  //   bladeBoard / bladeCol, mull: mullion spacing.
// Wall skins under a shopRow may come out to d 0.08 (the glass is at 0.16).
  // opts: SH = top of the sign band, B0/B1 = the board's y range, pier colour (null = none), piers = pier width,
  //   bulkH = bulkhead height, band = sign band colour (a box behind the boards, null = none), foot.
  function shopRow(E, s0, s1, list, { SH = 4.2, B0 = null, B1 = null, pier = null, piers = 0.5, bulkH = 0.45, band = null, foot = -0.6, base = '#9a9288', frame = '#29282c', glass = '#3a4250' } = {}) {
    const b0 = B0 ?? SH - 0.85, b1 = B1 ?? SH - 0.12;
    const tot = list.reduce((a, t) => a + (t.w ?? 1), 0);
    // depths: skins on the wall may come out to d 0.08; bulkheads 0.2, glass 0.16, frames 0.23, doors 0.24-0.32
    if (band) E.box(s0 - 0.05, s1 + 0.05, b0 - 0.12, SH, -0.2, 0.14, band);
    E.box(s0 - 0.05, s1 + 0.05, foot, 0.12, -0.2, 0.14, base);
    let hi = s1;
    list.forEach((t, i) => {
      const lo = hi - (s1 - s0) * (t.w ?? 1) / tot;
      const a = lo + piers / 2 + 0.05, b = hi - piers / 2 - 0.05, c = (a + b) / 2;
      const fr = t.frame ?? frame, gTop = (t.awn ? b0 - 0.25 : b0 - 0.1);
      const bh = t.bulk === null ? 0.12 : bulkH;
      if (t.bulk !== null) E.box(a, b, 0.0, bh, -0.1, 0.2, t.bulk ?? '#6c5b50');
      E.plane(a + 0.05, b - 0.05, bh, gTop, 0.16, t.glass ?? glass);
      E.box(a, b, gTop - 0.08, gTop, -0.05, 0.23, fr);                       // head
      E.box(a, b, Math.min(2.55, gTop - 0.5), Math.min(2.55, gTop - 0.5) + 0.07, 0, 0.22, fr);  // transom bar
      for (const s of [a, b]) E.box(s - 0.06, s + 0.06, 0, gTop, -0.05, 0.23, fr);
      const m = t.mull ?? 1.5, n = Math.max(1, Math.round((b - a) / m));
      for (let k = 1; k < n; k++) { const s = a + (b - a) * k / n; E.box(s - 0.035, s + 0.035, bh, gTop, 0, 0.22, fr); }
      // doors: a dark leaf pair with a lighter glass panel, sitting on the base
      const doors = t.door === 'll' ? [b - 0.8, a + 0.8] : [t.door === 'l' ? b - 0.75 : t.door === 'r' ? a + 0.75 : c];
      for (const dc of doors) {
        E.box(dc - 0.62, dc + 0.62, 0, 2.4, -0.02, 0.24, fr);
        E.plane(dc - 0.5, dc + 0.5, 0.1, 2.25, 0.3, t.doorGlass ?? '#4a5566');
        E.box(dc - 0.02, dc + 0.02, 0.1, 2.25, 0.24, 0.36, fr);
      }
      if (t.awn) awning(E, a, b, b0 - 0.08, { proj: t.proj ?? 1.3, fall: t.fall ?? 0.75, val: 0.28, color: t.awn, name: t.awnName ?? null, col: t.awnCol ?? '#f0ebe1', stripe: t.stripe ?? null });
      if (t.name) {
        const th = t.h ?? Math.min(0.42, (b1 - b0) * 0.55);
        if (t.board === null) text(E, c, (b0 + b1) / 2 - th / 2, t.name, { h: th, col: t.col ?? '#29282c', d: 0.26, w: b - a - 0.3, halo: t.halo ?? null });
        else nameBoard(E, c, b0, b1, t.name, { board: t.board ?? '#2a2d36', col: t.col ?? '#f0ebe1', w: t.bw ?? Math.min(b - a, textWidth(t.name, th) + 0.9), h: th, border: t.border ?? null, d0: 0.2 });
      }
      if (t.blade) blade(E, t.door === 'r' ? a - 0.15 : b + 0.15, b0 - 1.2, b0 - 0.3, t.blade, { w: 0.75, board: t.bladeBoard ?? t.board ?? '#2a2d36', col: t.bladeCol ?? t.col ?? '#f0ebe1' });
      hi = lo;
    });
    if (pier) {
      let s = s1; E.box(s - piers / 2, s + piers / 2, 0, SH, -0.2, 0.28, pier);
      list.forEach(t => { s -= (s1 - s0) * (t.w ?? 1) / tot; E.box(s - piers / 2, s + piers / 2, 0, SH, -0.2, 0.28, pier); });
    }
  }
  return { gy, placeIn, nameBoard, wallText, blade, slope, awning, cafe, cafeRow, rail, planter, trough, aframe, bench, bikeRack, text, shopRow };
}
