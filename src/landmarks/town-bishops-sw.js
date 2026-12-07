// landmarks/town-bishops-sw.js: Bishops Corner, south-west corner: the Bishops Corner shopping center at 333 N Main
// St (Target + Marshalls & HomeGoods, and the three-storey office / retail building on the Albany Ave side), TD Bank
// and the small kiosk on the North Main frontage.
//
// Sources: OSM (Target 333 N Main, Koma 345 N Main, The Paper Store 6 Sims Rd, Bank of America and TD Bank nodes,
// parking ways); CT 3D Buildings 2023 roof meshes (heights per 4 m cell); CT ECO 2023 orthoimagery; ground photos:
// Patch.com (Newmark, 2022) aerial and Target-entrance photos (red Target entrance box under a white three-storey mass,
// grey-clad stair tower, white clapboard wall, red ball bollards, the office building's glass bands and grey-clad
// pavilion), Wikimedia Commons "Bishop's Corner 2" (2021: the tan Marshalls & HomeGoods tower, dark grey storefronts,
// the white three-storey office with shops beyond), we-ha.com Target ribbon-cutting gallery (2019: red panel,
// grey metal canopy, glass doors). Office tenants from Google Street View (Sep 2022, scratch reference only): Blue Plate
// Kitchen, Salsa Fresca, Orangetheory, AT&T, Restore, GNC, Koma; which shop sits behind which bay is a guess.
import { makeBC, BC } from './town-bishops-kit.js';

const LOT_E = [[815, -2410], [868, -2410], [868, -2333], [815, -2333]];          // 167056687
const LOT_N = [[803, -2492], [861, -2492], [861, -2425], [803, -2425]];          // 738117072
const LOT_W = [[672, -2474], [712, -2474], [712, -2300], [760, -2252], [672, -2252]]; // 739712322 (part)

// The office / retail building (ct23/857588/0), on the Albany Ave side of 333 N Main: an L of three storeys
// (CT 3D h 16.8; cells 17.3), a two-storey pavilion on the corner end toward the intersection (9.4), a lower shop
// wing along the inside of the west arm (9.5), plant rooms at ~20 m and a cell antenna mast.
export function officeRetail(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, s0, s1, tAt, sAt } = B.frameOf(ring, [0, -1]);            // t north, s west
  const sPav = sAt(776, -2505), tArm = tAt(740, -2488), sIn = sAt(751, -2460);
  const pav = B.clip(ring, F, t0, t1, s0, sPav);
  const north = B.clip(ring, F, tArm, t1, sPav, s1);
  const armHi = B.clip(ring, F, t0, tArm, sIn, s1), armLo = B.clip(ring, F, t0, tArm, sPav, sIn);
  const parts = [pav, north, armHi, armLo].filter(Boolean), others = r => parts.filter(p => p !== r);
  const names = ['KOMA', 'GNC', 'RESTORE', 'AT&T', 'ORANGETHEORY', 'SALSA FRESCA', 'BLUE PLATE KITCHEN', 'THE PAPER STORE', 'BANK OF AMERICA'];
  let ni = 0;
  const shops = (E, y = 4.6) => {
    B.shopfront(E, 0.6, E.len - 0.6, { h: 3.6, bay: 3.2 });
    E.box(0, E.len, 3.75, y, -0.1, 0.1, BC.charcoal);                             // dark storefront fascia
    E.bays(0.6, E.len - 0.6, 11, c => { const n = names[ni++ % names.length]; B.sign(E, c, 3.95, y - 0.1, n, { board: '#1b1c1f', col: BC.white, textH: 0.38, w: Math.min(9, n.length * 0.42 + 1.2), d: 0.24 }); });
  };
  for (const r of [north, armHi]) {
    if (!r) continue;
    for (const E of B.flat(r, 16.8, BC.white, { cap: BC.roofLight, coping: BC.offwhite, others: others(r) })) {
      const back = B.facing(E, [-1, 0.2]) > 0.7;
      if (!back && E.len > 5) shops(E); else B.backWall(E, 5, { col: BC.white, pil: 12 });
      // two continuous glass bands with mullions on the upper floors
      for (const [ya, yb] of [[6.6, 8.9], [11.0, 13.3]]) {
        E.plane(0.6, E.len - 0.6, ya, yb, 0.03, '#4f7f7c');
        for (let s = 0.6; s <= E.len - 0.6; s += 1.6) E.box(s - 0.05, s + 0.05, ya, yb, 0, 0.07, BC.greyDark);
        E.box(0.4, E.len - 0.4, ya - 0.2, ya, -0.1, 0.12, BC.offwhite);
      }
    }
  }
  B.rtus(north || ring, 16.8, 5, { seed: 21 });
  // plant rooms and the antenna mast (cells 20.3-21.8)
  for (const [x, z, w, d] of [[742, -2506, 12, 9], [735, -2468, 7, 7]]) B.box(x, 16.8, z, w, 3.4, d, BC.offwhite, 0.19);
  B.box(737, 16.8, -2450, 0.5, 9, 0.5, BC.grey);
  for (const k of [0, 1]) B.box(737, 23.5 + k * 1.6, -2450, 2.2, 1.2, 0.3, BC.greyDark, 0.19 + k * 1.57);
  // the corner pavilion: grey-clad, glass at the foot
  if (pav) for (const E of B.flat(pav, 9.4, BC.charcoal, { cap: BC.roofLight, coping: BC.greyDark, others: others(pav) })) {
    if (E.len < 2) continue;
    shops(E, 5.0);
    for (let y = 5.6; y < 9; y += 0.5) E.box(0, E.len, y, y + 0.06, 0, 0.04, '#55565b');      // horizontal cladding seams
  }
  if (armLo) for (const E of B.flat(armLo, 9.5, BC.offwhite, { cap: BC.roofLight, coping: BC.white, others: others(armLo) })) {
    if (E.len < 3) continue;
    if (B.facing(E, [1, -0.2]) > 0.5 || B.facing(E, [0.2, 1]) > 0.7) shops(E); else B.backWall(E, 9.5, { col: BC.white });
  }
  B.poleGrid(LOT_N, 26, { avoid: [ring], ry: 0.19 });
  B.pylon(864, -2448, Math.PI / 2 + 0.1, { w: 3.6, legs: 2.2, panels: [['BISHOPS CORNER', BC.navy, BC.white, 0.8], ['TARGET', BC.white, BC.red, 1.0], ['MARSHALLS', BC.white, BC.red, 0.7], ['HOMEGOODS', BC.white, '#c1272d', 0.7]] });
  return B.mesh();
}

// Target + Marshalls & HomeGoods (w245686418), 333 N Main St, the former Lord & Taylor / Caldor site, rebuilt for
// Target 2019. CT 3D h 10.3 (cells 11.9): the store box 10.3; a white mass along the east front and across the south
// end 14.4 (cells 16.0). Frontages from Google Street View (Jun/Sep 2024, scratch reference only) and the Patch photos:
// - west, on the big Sims Rd lot: Target's own entrance. North to south: white clapboard with an embossed bullseye
//   and ORDER PICKUP over a taupe base, the grey-brown stair tower (Salons by JC), the red Target box (bullseye,
//   "target", 333, glass doors, red ball bollards), then the drive-up canopy;
// - south-east corner: the white mass with a second bullseye sign over the loading yard;
// - east, on the North Main lot (south to north): the plain Target wall with a tall taupe bullseye panel, the cream
//   sided Marshalls & HomeGoods tower (dark canopy, glass entry), then a white run with Poke City and the long dark
//   Massage Envy / Noodles & Company box, which wraps the north-east corner (the big red Noodles oval, a patio of red
//   umbrellas);
// - north: Chopt in a lower cream-sided bay.
// Block letters only (no lowercase glyphs): the brand marks are approximated.
const TG = { taupe: '#7a7066', taupeDark: '#6a6158', panel: '#3f3b39', panelSeam: '#4f4a47', siding: '#e4dccb', sidingSeam: '#cdc4b0',
  block: '#b5ab9b', mNavy: '#24356e', mRed: '#c8343f', canopy: '#5a5e65', nRed: '#c62f35', chopt: '#2e6466', umb: '#c8393a' };
export function target(ctx) {
  const B = makeBC(ctx), { ring } = B, T = ctx.THREE;
  const { F, t0, t1, s0, s1, tAt, sAt } = B.frameOf(ring, [0, -1]);
  const tS1 = tAt(790, -2363), tS2 = tAt(790, -2347), sBand = sAt(788, -2390);
  const band = B.clip(ring, F, tS1, t1, s0, sBand), cross = B.clip(ring, F, tS2, tS1), main = B.clip(ring, F, tS1, t1, sBand, s1), tail = B.clip(ring, F, t0, tS2);
  const parts = [band, cross, main, tail].filter(Boolean), others = r => parts.filter(p => p !== r);
  const all = [];
  for (const [r, h] of [[band, 14.4], [cross, 14.4], [main, 10.3], [tail, 10.3]]) if (r) {
    for (const E of B.flat(r, h, BC.offwhite, { cap: BC.roofLight, coping: BC.white, others: others(r) })) { E.h = h; all.push(E); }
    B.rtus(r, h, r === main ? 14 : r === band ? 3 : 4, { seed: r === main ? 31 : r === band ? 33 : 32 });
  }
  // where a ring point falls: the outer edge nearest (x, z) and the s of the point on it
  const sOn = (E, x, z) => (x - E.ax) * E.ux + (z - E.az) * E.uz;
  const near = (x, z) => {
    let best = null, bd = 1e9;
    for (const E of all) {
      if (E.len < 1) continue;
      const s = Math.max(0, Math.min(E.len, sOn(E, x, z))), [px, pz] = E.at(s), d = Math.hypot(px - x, pz - z);
      if (d < bd) { bd = d; best = E; }
    }
    return best;
  };
  // the s range on E between two ring points, clamped
  const span = (E, p, q) => { const a = sOn(E, ...p), b = sOn(E, ...q); return [Math.max(0, Math.min(a, b)), Math.min(E.len, Math.max(a, b))]; };
  const dressed = new Set();
  // flat round marks on an edge frame (local x = -u, y up, z = n, as blue-back-kit places its planes)
  const disc = (E, sc, yc, r0, r1, d, col, sx = 1, sy = 1) => {
    const g = r0 > 0 ? new T.RingGeometry(r0, r1, 32) : new T.CircleGeometry(r1, 32);
    g.scale(sx, sy, 1).translate(-sc, yc, d);
    g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(-E.ux, 0, -E.uz), new T.Vector3(0, 1, 0), new T.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az));
    B.add(g, col);
  };
  const bullseye = (E, sc, yc, R, d, col, bg = null) => {     // white ring, gap, dot (the gap shows the board behind)
    if (bg) disc(E, sc, yc, 0, R * 1.08, d - 0.03, bg);
    disc(E, sc, yc, R * 0.66, R, d, col); disc(E, sc, yc, 0, R * 0.36, d, col);
  };
  const seams = (E, a, b, y0, y1, d, col, step = 0.45) => { for (let y = y0; y < y1; y += step) E.box(a, b, y, y + 0.05, d - 0.02, d + 0.02, col); };

  // ---- east front, North Main lot ----
  {  // the Target wall: split-face base, the tall taupe bullseye panel near its north end
    const E = near(819, -2358); dressed.add(E);
    const [a, b] = span(E, [822.1, -2350.7], [815.7, -2366.4]);
    E.box(a, b, 0, 1.5, -0.1, 0.12, TG.block);
    const c = sOn(E, 817.4, -2362.2);
    E.box(c - 2.6, c + 2.6, 6.0, 13.6, 0, 0.3, TG.taupe);
    bullseye(E, c, 11.2, 1.75, 0.33, BC.white);
    B.text(E, c, 7.3, 'TARGET', { h: 0.95, col: BC.white, d: 0.33, w: 4.4 });
  }
  {  // Marshalls & HomeGoods: the cream-sided tower on the bump in the front, taller than the white wall
    const E = near(814.4, -2377); dressed.add(E);
    const L = E.len;
    E.box(-0.3, L + 0.3, B.foot, 15.4, -0.4, 0.25, TG.siding);
    seams(E, -0.3, L + 0.3, 1.6, 15.2, 0.27, TG.sidingSeam);
    E.box(-0.4, L + 0.4, 15.2, 15.6, -0.4, 0.4, BC.white);
    E.box(-0.3, L + 0.3, 0, 1.5, -0.4, 0.32, TG.block);
    E.box(L * 0.15, L * 0.85, 0.4, 5.0, 0.26, 0.32, '#ebe5d8');                     // the recessed entry wall
    E.box(L * 0.13, L * 0.87, 5.0, 5.55, 0, 2.6, TG.canopy);                       // dark canopy
    B.shopfront(E, L * 0.3, L * 0.7, { h: 3.5, bay: 1.6, d: 0.33, mullion: '#9aa0a6' });
    B.text(E, L / 2, 10.6, 'MARSHALLS &', { h: 1.15, col: TG.mNavy, d: 0.34, w: L * 0.62 });
    B.text(E, L / 2, 8.9, 'HOMEGOODS', { h: 1.15, col: TG.mRed, d: 0.34, w: L * 0.62 });
  }
  {  // the white run north of Marshalls: Poke City, then the Massage Envy / Noodles box to the corner
    const E = near(800, -2402); dressed.add(E);
    const [a, b] = span(E, [807, -2385.3], [793.7, -2417.9]);                      // a = north end (s small), b = south
    const at = u => b - u;                                                         // u: metres north of the south end
    E.box(a, b, 0, 1.0, -0.1, 0.1, TG.block);
    // Poke City: a narrow dark box with a glass front
    E.box(at(12.5), at(6.2), 0, 8.0, 0, 0.6, TG.panel);
    seams(E, at(12.5), at(6.2), 4.2, 7.9, 0.62, TG.panelSeam);
    B.shopfront(E, at(12), at(6.7), { h: 3.4, bay: 1.6, d: 0.62, mullion: '#a7acb2' });
    B.sign(E, (at(12.5) + at(6.2)) / 2, 5.6, 6.6, 'POKE CITY', { board: '#1e1d1f', col: BC.white, d: 0.7, textH: 0.42 });
    // Massage Envy + Noodles: one long dark box running round the corner
    E.box(a - 0.6, at(14.5), 0, 8.0, 0, 0.6, TG.panel);
    seams(E, a - 0.6, at(14.5), 4.2, 7.9, 0.62, TG.panelSeam);
    B.shopfront(E, a + 0.4, at(15), { h: 3.5, bay: 1.7, d: 0.62, mullion: '#e5e5e2' });
    E.box(a, at(15), 3.7, 3.95, 0, 1.4, '#e8e8e4');                                // thin white canopy
    B.text(E, at(19.5), 5.4, 'MASSAGE ENVY', { h: 0.42, col: BC.white, d: 0.72, w: 7 });
    B.text(E, at(28.5), 5.4, 'NOODLES & COMPANY', { h: 0.42, col: BC.white, d: 0.72, w: 8 });
  }
  {  // the north face: the big Noodles oval over a glass corner, and its patio
    const E = near(787.6, -2415.5); dressed.add(E);
    const L = E.len;
    E.box(-0.2, L + 0.6, 0, 8.03, 0, 0.6, TG.panel);
    seams(E, -0.2, L + 0.6, 4.2, 7.9, 0.62, TG.panelSeam);
    B.shopfront(E, 0.6, L - 0.2, { h: 3.5, bay: 1.7, d: 0.62, mullion: '#e5e5e2' });
    E.box(0, L + 0.6, 3.8, 4.02, 0, 1.6, '#e8e8e4');
    const c = L * 0.45;
    disc(E, c, 6.0, 0, 1.0, 0.7, BC.white, 2.15, 1.05);
    disc(E, c, 6.0, 0, 1.0, 0.75, TG.nRed, 1.95, 0.88);
    B.text(E, c, 5.75, 'NOODLES', { h: 0.55, col: BC.white, d: 0.8, w: 3.0 });
    // the patio: a rail on posts and three red umbrellas over tables
    const g0 = B.gy(...E.at(L / 2, 4));
    E.box(-0.5, L - 0.5, g0 + 0.95, g0 + 1.02, 4.4, 4.48, '#d6d6d3');
    for (let s = -0.5; s <= L - 0.5; s += 2.2) E.box(s - 0.04, s + 0.04, g0, g0 + 1.0, 4.4, 4.48, '#d6d6d3');
    for (const f of [0.2, 0.5, 0.8]) {
      const [x, z] = E.at(L * f, 2.6), y = B.gy(x, z);
      B.box(x, y, z, 0.07, 2.4, 0.07, '#e4e4e0');
      B.add(new T.ConeGeometry(1.35, 0.55, 8).translate(x, y + 2.55, z), TG.umb);
      B.add(new T.CylinderGeometry(0.45, 0.45, 0.05, 10).translate(x, y + 0.75, z), '#3c3c3e');
    }
  }
  {  // Chopt: the low cream-sided bay at the east end of the north wall
    const E = near(752, -2421); dressed.add(E);
    const [a, b] = span(E, [762.4, -2425.1], [749.4, -2419.8]);
    E.box(a, b, 0, 6.3, 0, 0.35, TG.siding);
    seams(E, a, b, 0.8, 6.2, 0.37, TG.sidingSeam);
    E.box(a - 0.2, b + 0.2, 6.2, 6.5, 0, 0.45, BC.white);
    E.box(a + 0.3, b - 0.3, 3.5, 3.75, 0, 1.2, '#3a4a4c');
    B.shopfront(E, a + 1, b - 1, { h: 3.4, bay: 1.6, d: 0.37, mullion: '#c9ccce' });
    B.sign(E, a + (b - a) * 0.3, 4.4, 5.6, 'CHOPT', { board: TG.chopt, col: BC.white, d: 0.45, textH: 0.6 });
  }
  if (cross) {  // south-east: the white mass's second bullseye, on the part of its south face that clears the 10.3 roof
    const pts = cross.filter(p => Math.abs(F.ts(p)[0] - tS2) < 0.5).sort((p, q) => F.ts(p)[1] - F.ts(q)[1]);
    if (pts.length > 1) {
      const p = pts[0], q = pts[pts.length - 1];                                   // east end, west end
      let E = B.frame(q[0], q[1], p[0], p[1]);
      if (B.facing(E, [0.38, 0.92]) < 0) E = B.frame(p[0], p[1], q[0], q[1]);
      const c = Math.min(sOn(E, ...p) + (sOn(E, ...p) > E.len / 2 ? -3.4 : 3.4), E.len);
      E.box(c - 2.2, c + 2.2, 10.6, 14.1, 0, 0.2, TG.taupe);
      bullseye(E, c, 12.9, 1.0, 0.23, BC.white);
      B.text(E, c, 10.95, 'TARGET', { h: 0.55, col: BC.white, d: 0.23, w: 3.6 });
    }
  }

  // ---- west front, Sims Rd lot: Target's entrance ----
  {
    const E = near(745, -2374); dressed.add(E);
    const [a, b] = span(E, [736.4, -2394.4], [753.1, -2353.5]);                      // a = south (s small), b = north
    const at = u => b - u;                                                         // u: metres south of the north end
    // white clapboard (north), its embossed bullseye and ORDER PICKUP, over a taupe base with windows
    E.box(at(10), b, 3.8, 10.0, 0, 0.2, '#efede8');
    seams(E, at(10), b, 4.1, 9.9, 0.22, '#d8d5ce');
    bullseye(E, at(4.5), 7.0, 1.7, 0.29, '#dcd9d2');
    E.box(at(10), b, 0, 3.8, 0, 0.35, TG.taupe);
    B.shopfront(E, at(9.5), b - 0.5, { h: 3.0, bay: 1.8, d: 0.36, mullion: '#2f3033' });
    B.text(E, at(5.5), 4.25, 'ORDER PICKUP', { h: 0.42, col: TG.mRed, d: 0.29, w: 6 });
    // the grey-brown stair tower, above the roof, with a window stack
    E.box(at(17.5), at(10), B.foot, 15.6, 0, 1.0, '#5c5650');
    seams(E, at(17.5), at(10), 0.6, 15.5, 1.02, '#6d6761', 0.5);
    for (const [ya, yb] of [[5.8, 8.6], [9.6, 12.4]]) E.plane(at(15.8), at(13.6), ya, yb, 1.1, BC.glassUp);
    B.text(E, at(13.75), 13.2, 'SALONS BY JC', { h: 0.42, col: BC.white, d: 1.1, w: 3.6 });
    B.text(E, at(13.75), 3.9, 'MARSHALLS & HOMEGOODS', { h: 0.22, col: BC.white, d: 1.1, w: 4.4 });
    B.shopfront(E, at(16.8), at(10.8), { h: 3.0, bay: 1.5, d: 1.05, mullion: '#2f3033' });
    // the red box: bullseye and name over a taupe entrance with glass doors, a grey canopy, 333
    const r0 = at(37), r1 = at(19), rc = (r0 + r1) / 2;
    E.box(r0, r1, 4.6, 11.4, 0, 2.2, BC.red);
    seams(E, r0, r1, 4.9, 11.3, 2.22, BC.redDark, 0.6);
    bullseye(E, rc, 8.9, 1.75, 2.3, BC.white);
    B.text(E, rc, 5.55, 'TARGET', { h: 0.95, col: BC.white, d: 2.3, w: 5 });
    E.box(r0, r1, 0, 4.6, 0, 1.6, TG.taupe);
    E.box(rc - 6.5, rc + 6.5, 0, 3.6, 1.6, 1.65, BC.glass);
    for (let s = rc - 6.5; s <= rc + 6.5; s += 2.6) E.box(s - 0.06, s + 0.06, 0.1, 3.6, 1.6, 1.72, '#9da2a8');
    E.box(rc - 7.2, rc + 7.2, 3.6, 4.1, 0, 3.0, TG.canopy);
    B.text(E, rc, 4.15, '333', { h: 0.42, col: BC.white, d: 3.02 });
    for (let k = -3; k <= 3; k++) { const [x, z] = E.at(rc + k * 2.2, 4.6); B.add(new T.IcosahedronGeometry(0.55, 1).translate(x, B.gy(x, z) + 0.5, z), BC.red); }
    // south of the red box: the drive-up canopy on posts in front of a taupe wall
    E.box(a, r0, 0, 4.2, 0, 0.3, TG.taupeDark);
    E.box(a, r0 - 0.5, 4.2, 4.8, 0, 6.5, '#efefec');
    for (let s = a + 1; s < r0 - 1; s += 5.5) E.box(s - 0.2, s + 0.2, 0, 4.2, 6.0, 6.4, '#6a6763');
  }
  // the rest: plain walls (block base, shallow pilasters), service doors on the loading side
  for (const E of all) {
    if (dressed.has(E) || E.len < 1) continue;
    B.backWall(E, E.h, { col: BC.white, pil: 12 });
    if (B.facing(E, [-1, 0.3]) > 0.6 && E.len > 12) E.bays(4, E.len - 4, 16, c => { E.box(c - 1.6, c + 1.6, 0.0, 3.5, -0.05, 0.06, BC.grey); });
  }
  B.poleGrid(LOT_E, 28, { avoid: [ring], ry: 0.38 });
  B.poleGrid(LOT_W, 30, { avoid: [ring], ry: 0.38 });
  return B.mesh();
}

// TD Bank (ct23/725150/0) on the North Main frontage: one storey (4.9 m) with a raised entrance block (7.0), white
// with TD's green fascia. Walls guessed.
export function tdBank(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, s0, s1 } = B.frameOf(ring, [0, -1]);
  for (const E of B.flat(ring, 4.9, BC.offwhite, { cap: BC.roofLight, coping: BC.white })) {
    if (E.len < 2) continue;
    E.box(0, E.len, 3.6, 4.6, -0.1, 0.15, '#2f8a3a');
    if (B.facing(E, [1, -0.1]) > 0.6) { B.shopfront(E, 1, E.len - 1, { h: 3.2 }); B.sign(E, E.len / 2, 3.7, 4.5, 'TD BANK', { board: null, col: BC.white, textH: 0.55, d: 0.17 }); }
    else E.bays(1, E.len - 1, 3.5, c => E.plane(c - 1, c + 1, 0.9, 3.0, 0.03, BC.glass));
  }
  const mid = B.rect(F, t0 + (t1 - t0) * 0.35, t0 + (t1 - t0) * 0.55, s0 + 2, s1 - 2);
  B.prism(mid, 4.5, 7.0, '#2f8a3a'); B.cap(mid, 7.02, BC.roof, 0.2);
  return B.mesh();
}

// The small flat-roofed kiosk on the North Main frontage (ct23/734552/0, 5.4 m, solar panels on the roof in the 2023
// imagery). Use unknown: a plain tan box with glass, guessed.
export function kiosk(ctx) {
  const B = makeBC(ctx), { ring } = B;
  for (const E of B.flat(ring, 5.4, BC.tan, { cap: BC.roofLight, coping: BC.cream })) if (E.len > 3) { B.shopfront(E, 1, E.len - 1, { h: 3.0 }); E.box(0, E.len, 3.4, 4.6, -0.1, 0.1, BC.charcoal); }
  B.cap(ring, 5.6, '#2d3550', 1.2);
  return B.mesh();
}
