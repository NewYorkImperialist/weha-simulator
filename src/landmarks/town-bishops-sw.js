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
// grey metal canopy, glass doors). Tenant names from the Patch sale article (Mattress Firm, Orangetheory, AT&T,
// Noodles, GNC, Massage Envy...). Which shop sits behind which bay is a guess.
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
  const names = ['KOMA', 'THE PAPER STORE', 'BANK OF AMERICA', 'ORANGETHEORY', 'MATTRESS FIRM', 'AT&T', 'GNC', 'MASSAGE ENVY', 'SUBWAY', 'NOODLES'];
  let ni = 0;
  const shops = (E, y = 4.6) => {
    B.shopfront(E, 0.6, E.len - 0.6, { h: 3.6, bay: 3.2 });
    E.box(0, E.len, 3.75, y, -0.1, 0.1, BC.charcoal);                             // dark storefront fascia
    E.bays(0.6, E.len - 0.6, 11, c => { const n = names[ni++ % names.length]; B.sign(E, c, 3.9, y - 0.1, n, { board: null, col: BC.white, textH: 0.42, w: 9 }); });
  };
  for (const r of [north, armHi]) {
    if (!r) continue;
    for (const E of B.flat(r, 16.8, BC.white, { cap: BC.roofLight, coping: BC.offwhite, others: others(r) })) {
      const back = B.facing(E, [-1, 0.2]) > 0.7;
      if (!back && E.len > 5) shops(E); else B.backWall(E, 5, { col: BC.white, pil: 12 });
      // two continuous glass bands with mullions on the upper floors
      for (const [ya, yb] of [[6.6, 8.9], [11.0, 13.3]]) {
        E.plane(0.6, E.len - 0.6, ya, yb, 0.03, BC.glassUp);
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
// Target 2019. CT 3D h 10.3 (cells 11.9): the store box 10.3; a white three-storey mass along the east front and
// across the south end 14.4 (cells 16.0); loading bits at 4-6 m on the west.
export function target(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, s0, s1, tAt, sAt } = B.frameOf(ring, [0, -1]);
  const tS1 = tAt(790, -2363), tS2 = tAt(790, -2347), sBand = sAt(788, -2390);
  const band = B.clip(ring, F, tS1, t1, s0, sBand), cross = B.clip(ring, F, tS2, tS1), main = B.clip(ring, F, tS1, t1, sBand, s1), tail = B.clip(ring, F, t0, tS2);
  const parts = [band, cross, main, tail].filter(Boolean), others = r => parts.filter(p => p !== r);
  const east = [1, -0.2];
  for (const r of [main, tail]) if (r) {
    for (const E of B.flat(r, 10.3, BC.offwhite, { cap: BC.roofLight, coping: BC.white, others: others(r) })) {
      B.backWall(E, 10.3, { col: BC.white });
      if (B.facing(E, [-1, 0.3]) > 0.6) E.bays(4, E.len - 4, 16, c => { E.box(c - 1.6, c + 1.6, 0.0, 3.5, -0.05, 0.06, BC.grey); E.box(c - 2, c + 2, 0, 1.2, 0, 0.8, BC.greyDark); });
    }
    B.rtus(r, 10.3, r === main ? 14 : 4, { seed: r === main ? 31 : 32 });
  }
  if (cross) { B.flat(cross, 14.4, BC.white, { cap: BC.roofLight, coping: BC.offwhite, others: others(cross) }).forEach(E => { B.backWall(E, 14.4, { col: BC.white }); E.plane(1, E.len - 1, 11.2, 12.6, 0.03, BC.glassUp); }); }
  if (band) {
    const BE = B.flat(band, 14.4, BC.white, { cap: BC.roofLight, coping: BC.offwhite, others: others(band) });
    const front = BE.filter(E => B.facing(E, east) > 0.6).sort((a, b) => b.len - a.len)[0];
    for (const E of BE) {
      if (B.facing(E, east) <= 0.6) { B.backWall(E, 14.4, { col: BC.white }); continue; }
      E.plane(1, E.len - 1, 11.2, 12.6, 0.03, BC.glassUp);                          // clerestory band on the white mass
      for (let s = 1; s < E.len - 1; s += 1.8) E.box(s - 0.05, s + 0.05, 11.2, 12.6, 0, 0.07, BC.white);
      if (E !== front) { B.shopfront(E, 1, E.len - 1, { h: 3.4 }); continue; }
      const L = E.len;
      // from the south end (s high = viewer's left) to the north: white clapboard + order pickup, grey tower,
      // the red Target box, the grey storefront run, the tan Marshalls & HomeGoods tower at the north end.
      const tgt = L * 0.42, tow = tgt + 13.5, mar = 9;
      for (let y = 0.8; y < 9.6; y += 0.45) E.box(tow + 5, L, y, y + 0.05, 0, 0.05, '#d2cfc8');   // clapboard seams
      B.shopfront(E, tow + 6, L - 1, { h: 3.0, bay: 3 });
      B.sign(E, (tow + 6 + L) / 2, 3.7, 4.4, 'ORDER PICKUP', { board: null, col: BC.red, textH: 0.45 });
      // grey-clad stair tower (taller than the white mass), a window stack
      E.box(tow - 4.5, tow + 4.5, B.foot, 15.6, 0, 1.2, '#5a5651');
      for (let y = 1; y < 15.4; y += 0.5) E.box(tow - 4.5, tow + 4.5, y, y + 0.06, 1.2, 1.24, '#6c6862');
      E.plane(tow + 0.5, tow + 3, 5.5, 13.5, 1.26, BC.glassUp);
      B.sign(E, tow - 1.5, 10.5, 11.6, 'SALONS', { board: null, col: BC.white, textH: 0.5, d: 1.26 });
      // the red Target box: proud of the front, glass doors under a grey canopy, red ball bollards
      E.box(tgt - 9, tgt + 9, 5.0, 10.0, 0, 2.2, BC.red);
      for (let y = 5.4; y < 10; y += 0.6) E.box(tgt - 9, tgt + 9, y, y + 0.06, 2.2, 2.24, BC.redDark);
      B.text(E, tgt, 5.9, 'TARGET', { h: 1.3, col: BC.white, d: 2.26 });
      E.box(tgt - 7, tgt + 7, 0, 4.4, 0, 0.3, BC.greyDark);
      E.plane(tgt - 6.5, tgt + 6.5, 0.1, 3.6, 0.32, BC.glass);
      for (let s = tgt - 6.5; s <= tgt + 6.5; s += 2.6) E.box(s - 0.05, s + 0.05, 0.1, 3.6, 0.3, 0.38, '#9da2a8');
      E.box(tgt - 7.5, tgt + 7.5, 4.0, 4.5, 0, 2.4, '#7d8086');                      // metal canopy
      B.text(E, tgt, 4.55, '333', { h: 0.5, col: BC.white, d: 0.34 });
      for (let k = -3; k <= 3; k++) { const [x, z] = E.at(tgt + k * 2.2, 4.2); B.add(new ctx.THREE.IcosahedronGeometry(0.55, 1).translate(x, B.gy(x, z) + 0.5, z), BC.red); }
      // grey storefront run, then the Marshalls & HomeGoods tower
      B.shopfront(E, mar + 6, tgt - 9.5, { h: 3.4 });
      E.box(mar + 6, tgt - 9.5, 3.6, 6.6, 0, 0.6, BC.charcoal);
      B.sign(E, (mar + 6 + tgt - 9.5) / 2, 4.6, 5.8, 'MATTRESS FIRM', { board: null, col: BC.white, textH: 0.5 });
      E.box(mar - 6, mar + 6, B.foot, 12.6, 0, 1.6, '#d9c6a0');
      for (let y = 1; y < 12.5; y += 0.4) E.box(mar - 6, mar + 6, y, y + 0.05, 1.6, 1.64, '#cbb68e');
      E.box(mar - 4.5, mar + 4.5, 3.6, 3.9, 1.6, 3.4, BC.navy);                      // entrance canopy
      E.plane(mar - 3.5, mar + 3.5, 0.1, 3.5, 1.65, BC.glass);
      B.text(E, mar, 8.4, 'MARSHALLS &', { h: 0.85, col: BC.blue, d: 1.66 });
      B.text(E, mar, 6.9, 'HOMEGOODS', { h: 0.85, col: BC.red, d: 1.66 });
    }
    B.rtus(band, 14.4, 3, { seed: 33 });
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
