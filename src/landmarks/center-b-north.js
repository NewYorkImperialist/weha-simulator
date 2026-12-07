// landmarks/center-b-north.js: the one-storey shops on the north side of Farmington Avenue between The Central and
// LaSalle Road, and 994 Farmington west of Dale Street.
//
//   w59652303  976-978 Farmington   cream stucco shopfronts under red awnings (we-ha.com 2021 Treva photo, background)
//   w138369078 980 Farmington       Treva: white panelled front, big black-framed windows, burgundy awning; the 1929
//                                   West Hartford Diner is still inside it (we-ha.com archives)
//   w59652297  982 Farmington       \
//   w59652293  982-984 Farmington    > the arcade: white square columns under a dark standing-seam pent roof, a white
//   w59652334  984 Farmington       |  (Cafe Sofia, Toast Wines)
//   w59652331  986 Farmington       /  dentilled frieze with gooseneck lamps above (Wikimedia Commons "West Hartford
//   w59652328  990 Farmington          Center, August 10, 2008", taken from this corner). 986 is The Elbow Room (1997)
//                                      with the town's only rooftop deck; 990 ends in a flat black canopy (Lil Hope,
//                                      Coldwell Banker)
//   w155525358 994 Farmington       two storeys, flat roof (LiDAR 8.4 m); no ground photo found: plain brick
//                                   commercial front in the Center's 1930s manner
// Tenants, boards, awnings and patios as of Google Street View, Sep 2024 (visual reference only): 976-978 empty, Treva,
// Grace Nail & Spa, Larsen ACE Hardware, Hope & Stetson, Martial Artz, Cafe Sofia, Sevan Jewelers, Toast, The Elbow
// Room, Tap Room, pink soda, Coldwell Banker Realty; 994: Yemerica, Lewis Real Estate, The Fix, CMG Home Loans, West
// Hartford Apothecary, Tea Break (name confirmed by Patch, "Tea Break brings bubble tea to West Hartford Center").
// LiDAR: the row is 4.4-5.6 m to the parapet; over the Elbow Room's east half the deck structures reach ~9 m.
import { CB, centerKit, facing, frontEdge, plainFace, windows } from './center-b-kit.js';
import { makeDress, text } from './sign-text.js';

function setup(ctx, H, wall) {
  const kit = centerKit(ctx), { ring, foot } = kit;
  kit.prism(ring, foot, H, wall);
  kit.cap(ring, H + 0.02, CB.roof);
  const E = kit.edges(), eF = frontEdge(E, 'farmington');
  for (const e of E) { if (e === eF || e.len < 2) continue; plainFace(e, H, { foot, coping: '#c9bea9', doors: e.len > 14 }); }
  return { kit, eF, foot };
}

// The arcade: shop glass behind white columns, the pent roof over them, a white frieze with dentils and lamps above.
// boards: [[s centre, name, board colour, letter colour, width]] stand on the pent roof just above its eave (Street View,
// Sep 2024); without them the arcade gets the older text-free hanging boards.
function arcade(kit, e, s0, s1, H, foot, { signs = [CB.sign, '#b8862f', CB.sign, '#5c2a2a'], boards = null } = {}) {
  const P = 1.45, yR = 3.05;                                         // column line out from the glass, pent eave height
  e.box(s0 - 0.1, s1 + 0.1, foot, 0.25, -0.3, P + 0.6, '#b8ab98');   // paved strip under the arcade
  e.plane(s0 + 0.2, s1 - 0.2, 0.3, yR + 0.4, 0.04, CB.glass);
  e.bays(s0, s1, 3.6, (c, bw, i) => {
    e.box(c - 0.06, c + 0.06, 0.3, yR + 0.4, 0, 0.1, CB.dark);       // mullions
    e.box(c + bw / 2 - 0.3, c + bw / 2 + 0.3, 0.2, yR + 0.4, -0.2, 0.15, CB.white);
    if (!boards && i % 2 === 0) e.box(c - 1.1, c + 1.1, yR - 0.55, yR - 0.1, P + 0.32, P + 0.4, signs[(i / 2) % signs.length]); // hanging sign boards
  });
  const n = Math.max(1, Math.round((s1 - s0) / 3.6)), bw = (s1 - s0) / n;
  for (let i = 0; i <= n; i++) {                                     // the white square columns, with base and cap
    const s = s0 + bw * i;
    e.box(s - 0.2, s + 0.2, 0.25, yR, P - 0.2, P + 0.2, CB.white);
    e.box(s - 0.28, s + 0.28, 0.25, 0.55, P - 0.28, P + 0.28, CB.white);
    e.box(s - 0.27, s + 0.27, yR - 0.25, yR, P - 0.27, P + 0.27, CB.white);
  }
  kit.slope(e, s0 - 0.3, s1 + 0.3, yR, P + 0.55, H - 1.25, -0.1, CB.seam, 0.12);   // standing-seam pent roof
  for (let s = s0; s <= s1; s += 0.55) kit.slope(e, s - 0.03, s + 0.03, yR + 0.05, P + 0.55, H - 1.2, -0.08, '#55555d', 0.16); // seams
  // frieze: white band with a dentil course and a projecting cornice; gooseneck lamps every other bay
  e.box(s0 - 0.2, s1 + 0.2, H - 1.3, H + 0.35, -0.3, 0.12, CB.white);
  for (let s = s0 + 0.2; s < s1; s += 0.5) e.box(s - 0.11, s + 0.11, H - 0.25, H - 0.05, 0.1, 0.24, CB.white);
  e.box(s0 - 0.3, s1 + 0.3, H - 0.05, H + 0.25, -0.3, 0.4, CB.white);
  e.box(s0 - 0.2, s1 + 0.2, H + 0.25, H + 0.4, -0.3, 0.3, '#ddd6c8');
  if (!boards) e.bays(s0, s1, 3.6, (c, _bw, i) => { if (i % 2 === 1) { e.box(c - 0.04, c + 0.04, H - 1.0, H - 0.6, 0.12, 0.7, CB.dark); e.box(c - 0.15, c + 0.15, H - 1.15, H - 0.95, 0.55, 0.8, '#e9d9a6'); } });
  else {
    // black gooseneck lamps, three over each board, and the boards themselves
    for (const [sc, name, board, col, w = 2.8] of boards) {
      for (const k of [-1, 0, 1]) { const ls = sc + k * w * 0.33; e.box(ls - 0.03, ls + 0.03, H - 1.0, H - 0.75, 0.12, 0.55, CB.dark); kit.cyl(...e.at(ls, 0.55), 0.17, 0.05, H - 1.2, H - 0.98, CB.dark, 8); }
      const ya = yR + 0.22, yb = yR + 0.82;
      e.box(sc - w / 2, sc + w / 2, ya, yb, P + 0.12, P + 0.2, board);
      e.box(sc - w / 2 - 0.05, sc + w / 2 + 0.05, ya - 0.05, ya, P + 0.1, P + 0.22, CB.dark);
      if (name) text(e, sc, (ya + yb) / 2 - 0.17, name, { h: 0.34, col, d: P + 0.26, w: w - 0.3 });
    }
  }
}

export function centerBNorth976(ctx) {
  const H = 5.6, { kit, eF, foot } = setup(ctx, H, CB.cream);
  if (!eF) return kit.mesh();
  eF.box(-0.1, eF.len + 0.1, foot, 0.4, -0.3, 0.1, '#8d8378');
  eF.bays(0.4, eF.len - 0.4, 5.5, (c, bw, _i) => {
    const w = bw - 1.0;
    // Street View (Sep 2024): empty, the windows papered white behind thin mullions, red awnings still up, no sign
    eF.plane(c - w / 2, c + w / 2, 0.4, 3.0, 0.04, '#d9d6cf');
    eF.bays(c - w / 2, c + w / 2, 1.3, (m, mw) => eF.box(m + mw / 2 - 0.03, m + mw / 2 + 0.03, 0.4, 3.0, 0.04, 0.1, '#bdb8ae'));
    eF.box(c - w / 2, c + w / 2, 0.95, 1.0, 0.04, 0.1, '#bdb8ae');
    kit.slope(eF, c - w / 2, c + w / 2, 2.7, 1.3, 3.4, 0.05, CB.awnRed);
    eF.box(c - w / 2, c + w / 2, 2.4, 2.7, 1.22, 1.3, CB.awnRed);
  });
  eF.box(-0.1, eF.len + 0.1, 3.5, 4.5, -0.3, 0.1, CB.white);           // white sign band (blank)
  eF.box(-0.2, eF.len + 0.2, H - 0.25, H + 0.1, -0.3, 0.3, '#d8c9a8');
  for (const s of [0, eF.len]) eF.box(s - 0.35, s + 0.35, 0.3, H, -0.2, 0.15, '#d8c9a8');
  return kit.mesh();
}

export function centerBTreva(ctx) {
  const H = 5.3, { kit, eF, foot } = setup(ctx, H, CB.panel);
  if (!eF) return kit.mesh();
  const L = eF.len;
  eF.box(-0.1, L + 0.1, foot, 0.3, -0.3, 0.12, '#b9b2a6');
  // the white panel grid (reveal lines a few cm proud)
  for (let s = 0; s <= L; s += 1.6) eF.box(s - 0.025, s + 0.025, 0.3, H, 0.02, 0.05, '#d9d4ca');
  for (const y of [1.2, 2.4, 3.6, 4.6]) eF.box(0, L, y - 0.025, y + 0.025, 0.02, 0.05, '#d9d4ca');
  // big black-framed windows with a muntin grid, and the door
  eF.bays(0.6, L - 3.0, 3.6, (c) => {
    eF.box(c - 1.25, c + 1.25, 0.6, 3.3, 0, 0.12, CB.dark);
    eF.plane(c - 1.12, c + 1.12, 0.72, 3.18, 0.13, CB.glass);
    for (const k of [-1, 0, 1]) eF.box(c + k * 0.56 - 0.03, c + k * 0.56 + 0.03, 0.72, 3.18, 0.12, 0.16, CB.dark);
    for (const y of [1.33, 1.95, 2.57]) eF.box(c - 1.12, c + 1.12, y - 0.03, y + 0.03, 0.12, 0.16, CB.dark);
    eF.box(c - 0.3, c + 0.3, 3.55, 3.75, 0, 0.35, CB.white);             // wall lamps
  });
  eF.box(L - 2.6, L - 0.8, 0, 2.6, 0, 0.1, CB.dark);
  eF.plane(L - 2.45, L - 0.95, 0.1, 2.45, 0.11, CB.glassUp);
  // the burgundy awning running the length of the front, the dark lettering panel above
  kit.slope(eF, 0.2, L - 0.2, 3.5, 1.0, 3.95, 0.05, CB.awnBurg);
  eF.box(0.2, L - 0.2, 3.32, 3.5, 0.95, 1.0, CB.awnBurg);
  // TREVA in dark letters on the white panels, RESTAURANT · BAR under it (Street View, Sep 2024)
  text(eF, L * 0.5, 4.32, 'TREVA', { h: 0.62, col: '#2a2a2e', d: 0.11, bold: 0.14 });
  text(eF, L * 0.5, 4.08, 'RESTAURANT - BAR', { h: 0.15, col: '#2a2a2e', d: 0.11, w: 2.6 });
  eF.box(-0.15, L + 0.15, H - 0.15, H + 0.12, -0.3, 0.18, CB.white);
  // the patio: tables with furled white umbrellas on the sidewalk, palms and planters, white barriers at the curb
  const D = makeDress(ctx, kit);
  for (let s2 = 1.6; s2 < L - 1.0; s2 += 2.7) { const [x, z] = eF.at(s2, 2.4); D.cafe(x, z, { chairs: 2, top: '#d9d4ca', chair: '#7a5a3a' }); const [ux, uz] = eF.at(s2 + 1.3, 3.6), y = D.gy(ux, uz); kit.cyl(ux, uz, 0.03, 0.03, y, y + 2.4, '#e8e4da', 6); kit.cyl(ux, uz, 0.16, 0.05, y + 1.2, y + 2.6, '#f2f0ea', 8); }
  for (let s2 = 0.8; s2 < L; s2 += 3.2) { const [x, z] = eF.at(s2, 4.4); D.planter(x, z, { w: 0.7, h: 0.45, box: '#2a2a2c', tall: s2 < 4 ? 1.4 : 0.3, green: '#4f7a3a' }); }
  D.trough(eF, 0.2, L - 0.2, 5.3, { h: 0.55, wd: 0.5, box: '#eeece6', green: '#4f7a3a' });
  return kit.mesh();
}

// Tenants on the arcade, east to west (Street View, Sep 2024): Grace Nail & Spa (its own white front at the east end of
// 982), Larsen ACE Hardware (three boards), Hope & Stetson, Martial Artz, Cafe Sofia, Sevan Jewelers, Toast Wines &
// Spirits, The Elbow Room, Tap Room, pink soda, then Coldwell Banker Realty in 990's west part.
const ACE = ['LARSEN ACE HARDWARE', '#f4f1ea', '#c8262b', 3.1];
export function centerBNorth982(ctx) {
  const H = 5.3, { kit, eF, foot } = setup(ctx, H, '#d6cbb6');
  if (!eF) return kit.mesh();
  const L = eF.len, G1 = 4.4;
  // Grace Nail & Spa: a flat white front, green storefront frame, name on the white band
  eF.box(-0.1, G1, foot, H + 0.3, -0.3, 0.12, CB.white);
  eF.plane(0.5, G1 - 0.5, 0.4, 3.2, 0.16, CB.glass);
  eF.box(0.4, G1 - 0.4, 3.2, 3.5, 0.1, 0.2, '#1f5a44');
  for (const s2 of [0.45, G1 / 2, G1 - 0.45]) eF.box(s2 - 0.07, s2 + 0.07, 0.3, 3.3, 0.1, 0.22, '#1f5a44');
  eF.box(G1 / 2 - 0.55, G1 / 2 + 0.55, 0.05, 2.4, 0.1, 0.24, '#1f5a44');
  text(eF, G1 / 2 - 0.25, 3.95, 'NAIL & SPA', { h: 0.3, col: '#2a2a2e', d: 0.18, w: 2.6 });
  kit.cyl(...eF.at(G1 / 2 + 1.55, 0.18), 0.24, 0.24, 4.0, 4.3, '#1f1f22', 10);   // the round black GRACE badge
  arcade(kit, eF, G1 + 0.2, L - 0.2, H, foot, { boards: [[G1 + 0.2 + (L - G1 - 0.4) * 0.2, ...ACE], [G1 + 0.2 + (L - G1 - 0.4) * 0.72, ...ACE]] });
  return kit.mesh();
}
export function centerBNorth984(ctx) {
  const H = 5.2, { kit, eF, foot } = setup(ctx, H, '#d6cbb6');
  if (!eF) return kit.mesh();
  const L = eF.len;
  arcade(kit, eF, 0.2, L - 0.2, H, foot, { boards: [[L * 0.17, ...ACE], [L * 0.5, 'HOPE & STETSON', '#c9a54a', '#2a2a2e', 3.0], [L * 0.83, 'MARTIAL ARTZ', '#1f1f22', '#e04a3a', 2.8]] });
  return kit.mesh();
}
// w59652334, 984 Farmington (Cafe Sofia, Sevan Jewelers, Toast Wines & Spirits): between 982-984 and the Elbow Room
export function centerBNorth984b(ctx) {
  const H = 5.3, { kit, eF, foot } = setup(ctx, H, '#d6cbb6');
  if (!eF) return kit.mesh();
  const L = eF.len, D = makeDress(ctx, kit);
  arcade(kit, eF, 0.2, L - 0.2, H, foot, { boards: [[L * 0.17, 'CAFE SOFIA', '#1f1f22', '#d8b25a', 2.6], [L * 0.5, 'SEVAN JEWELERS', '#8e2a2a', '#e8c873', 2.9], [L * 0.83, 'TOAST', '#1f1f22', '#f4f1ea', 2.4]] });
  // Cafe Sofia's patio: a black rail round three bistro tables at the east end
  D.rail(eF, 0.4, L * 0.36, 3.9, { h: 0.9 });
  for (const s2 of [1.2, 2.8]) { const [x, z] = eF.at(s2, 2.9); D.cafe(x, z, { chairs: 2 }); }
  { const [x, z] = eF.at(L * 0.66, 2.2); D.aframe(x, z, Math.atan2(eF.ux, eF.uz)); }
  return kit.mesh();
}

// The Elbow Room: the arcade below, a rooftop deck above with a railing, white tent canopies and a bar shed.
export function centerBElbowRoom(ctx) {
  const H = 5.6, { kit, eF, foot } = setup(ctx, H, '#d6cbb6');
  if (!eF) return kit.mesh();
  const L = eF.len, D = 15, Dr = makeDress(ctx, kit);                   // deck depth back from the front
  // Street View (Sep 2024): the cream ELBOW ROOM board (AN AMERICAN JOINT) on the pent roof; a patio fenced with
  // cedar planter boxes on the sidewalk in front of it and Tap Room next door.
  arcade(kit, eF, 0.2, L - 0.2, H, foot, { boards: [[L * 0.5, 'ELBOW ROOM', '#e6d6a8', '#26335a', 3.4]] });
  for (let s2 = 0.4; s2 < L - 0.4; s2 += 3.4) Dr.trough(eF, s2, Math.min(L - 0.3, s2 + 3.2), 4.1, { h: 0.85, wd: 0.5, box: '#9a7550', green: '#5a7a3a' });
  for (const s2 of [1.8, 5.2, 8.6]) if (s2 < L - 1) { const [x, z] = eF.at(s2, 2.7); Dr.cafe(x, z, { chairs: 2 }); }
  eF.box(0.6, L - 0.6, H + 0.4, H + 0.55, -D, -0.6, '#8a7a66');            // deck boards
  kit.railing(eF, 0.6, L - 0.6, H + 0.55, 1.05, -0.5, CB.dark);
  // two white peaked tents on the east half, a dark bar shed behind
  for (const [c, dc] of [[2.8, -3.6], [6.6, -3.6], [2.8, -8.2]]) {
    for (const [ds, dd] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) eF.box(c + ds - 0.05, c + ds + 0.05, H + 0.55, H + 2.6, dc + dd - 0.05, dc + dd + 0.05, CB.white);
    kit.gableWall(eF, c, 3.6, H + 2.6, H + 3.5, dc - 1.8, dc + 1.8, '#f4f1ea');
  }
  eF.box(L - 4.4, L - 0.8, H + 0.55, H + 3.1, -D + 0.5, -D + 5, '#59606a');
  eF.plane(L - 4.2, L - 1.0, H + 1.0, H + 2.6, -D + 5.03, CB.glassUp);
  eF.box(L - 4.6, L - 0.6, H + 3.1, H + 3.35, -D + 0.3, -D + 5.3, CB.white);
  return kit.mesh();
}

// 990: arcade on the east part, then a flat black canopy on white columns under a balustraded parapet.
export function centerBNorth990(ctx) {
  const H = 4.6, { kit, eF, foot } = setup(ctx, H, CB.brickDark);
  if (!eF) return kit.mesh();
  const L = eF.len, SPLIT = Math.min(L - 6, 10.5), Dr = makeDress(ctx, kit);
  arcade(kit, eF, 0.2, SPLIT, H, foot, { boards: [[SPLIT * 0.3, 'TAP ROOM', '#1f1f22', '#f4f1ea', 2.8], [SPLIT * 0.75, 'PINK SODA.', '#f4f1ea', '#7a3a52', 2.8]] });
  for (let s2 = 0.4; s2 < SPLIT * 0.5; s2 += 3.4) Dr.trough(eF, s2, s2 + 3.2, 4.1, { h: 0.85, wd: 0.5, box: '#9a7550', green: '#5a7a3a' });
  // west part, Coldwell Banker Realty (Street View, Sep 2024): white walls with a dentil cornice, three windows full of
  // listings under navy box awnings, the door in the middle, a navy CB tile and the name on the band, dark bulkheads,
  // white flower planters.
  eF.box(SPLIT, L + 0.1, foot, H - 0.1, -0.3, 0.06, CB.white);
  const n = 4, bw = (L - SPLIT - 0.6) / n;
  for (let i = 0; i < n; i++) {
    const c = SPLIT + 0.3 + bw * (i + 0.5), w = bw - 0.7;
    if (i === 1) { eF.box(c - 0.9, c + 0.9, 0, 2.6, 0.02, 0.12, '#8a8578'); eF.plane(c - 0.75, c + 0.75, 0.05, 2.45, 0.17, CB.glassUp); continue; }
    eF.box(c - w / 2, c + w / 2, foot, 0.7, -0.1, 0.14, '#55565a');
    eF.plane(c - w / 2, c + w / 2, 0.7, 2.9, 0.1, CB.glass);
    for (let k = 0; k < 6; k++) eF.box(c - w / 2 + 0.3 + (w - 0.6) * (k % 3) / 2 - 0.22, c - w / 2 + 0.3 + (w - 0.6) * (k % 3) / 2 + 0.22, 1.5 + (k > 2 ? 0.7 : 0), 2.0 + (k > 2 ? 0.7 : 0), 0.1, 0.16, '#eef0f2'); // listings
    Dr.awning(eF, c - w / 2 - 0.1, c + w / 2 + 0.1, 3.45, { proj: 0.9, fall: 0.5, val: 0.22, color: '#23366e' });
    { const [x, z] = eF.at(c, 0.6); Dr.planter(x, z, { w: 0.9, h: 0.4, box: '#f0ece4', flower: i % 2 ? '#d24a5a' : '#c87a2a' }); }
  }
  text(eF, SPLIT + (L - SPLIT) / 2 - 0.4, 3.65, 'COLDWELL BANKER REALTY', { h: 0.3, col: '#2a3550', d: 0.12, w: L - SPLIT - 2.6 });
  eF.box(L - 1.5, L - 0.9, 3.55, 4.15, 0.06, 0.12, '#23366e');                     // the CB tile
  eF.box(SPLIT, L + 0.25, H - 0.35, H + 0.05, -0.3, 0.2, CB.white);               // cornice
  for (let s2 = SPLIT + 0.2; s2 < L; s2 += 0.45) eF.box(s2 - 0.1, s2 + 0.1, H - 0.6, H - 0.38, 0.06, 0.16, '#3a3a40');
  // a dark-red brick pier closes the row at the west end (2008 photo)
  eF.box(L - 0.9, L + 0.1, foot, H + 0.6, -0.3, 0.3, CB.brickDark);
  return kit.mesh();
}

// 994-1000 Farmington, west corner of Dale St (Street View, Sep 2024): red brick upper storey with dark steel multi-pane
// windows, a tan cast-stone shop storey. Farmington, west to east: Yemerica (coffee, "coming soon" window graphics),
// Lewis Real Estate (blue board), The Fix (white board), the 998 door under a black awning, CMG Home Loans, and West
// Hartford Apothecary (royal blue board) on the corner, its board repeated on Dale St; then Tea Break (black awning and
// board, bistro tables with furled lilac umbrellas) on the Dale St side.
export function centerB994(ctx) {
  const H = 8.4, kit = centerKit(ctx), { ring, foot } = kit, D = makeDress(ctx, kit);
  const STONE = '#cbb89a', GF = 4.1;
  kit.prism(ring, foot, H, CB.brickDark);
  kit.cap(ring, H + 0.02, CB.roof);
  for (const e of kit.edges()) {
    const st = facing(e, 30), dale = e.nx > 0.7 && e.len > 6;
    if (!(st || dale) || e.len < 6) { if (e.len >= 2) plainFace(e, H, { foot, coping: '#c9bea9', doors: e.len > 14 }); continue; }
    const L = e.len;
    e.box(-0.1, L + 0.1, foot, GF, -0.3, 0.06, STONE);
    e.box(-0.1, L + 0.1, foot, 0.5, -0.3, 0.12, '#a99a86');
    windows(e, 0.8, L - 0.8, [[4.9, 7.2]], { bay: 2.8, w: 1.6, glass: CB.glassUp, frame: '#2b2b2e', sill: STONE, head: STONE });
    e.box(-0.2, L + 0.2, H - 0.5, H - 0.2, -0.3, 0.3, STONE);
    e.box(-0.3, L + 0.3, H - 0.2, H + 0.15, -0.3, 0.5, STONE);
    if (st) {
      D.shopRow(e, 0.4, L - 0.4, [
        { w: 1.2, name: 'YEMERICA', board: '#1f1a18', col: '#d8a85a', glass: '#2a2220', bulk: STONE },
        { w: 1.2, name: 'LEWIS REAL ESTATE', board: '#1f45a8', col: '#f4f1ea', bulk: STONE },
        { w: 1.3, name: 'THE FIX', board: '#f2f2f0', col: '#5a8fb0', glass: '#dfe4e8', bulk: STONE },
        { w: 0.55, name: '', door: 'c', awn: '#1f1f22', bulk: STONE },
        { w: 1.3, name: 'CMG HOME LOANS', board: '#f2f2f0', col: '#4f9a3a', bulk: STONE },
        { w: 1.2, name: 'WEST HARTFORD APOTHECARY', board: '#1f45c8', col: '#f4f1ea', h: 0.26, bulk: STONE, door: 'l' },
      ], { SH: GF, B0: 3.4, B1: 3.95, frame: '#2b2b2e', foot });
    } else {
      D.shopRow(e, 0.4, L - 0.4, [
        { w: 1.4, name: 'WEST HARTFORD APOTHECARY', board: '#1f45c8', col: '#f4f1ea', h: 0.26, bulk: STONE },
        { w: 1.0, name: 'TEA BREAK', board: '#1f1f22', col: '#f4f1ea', awn: '#1f1f22', bulk: STONE, door: 'l' },
        { w: 1.2, name: '', bulk: STONE, door: 'c', glass: '#4a4a4e' },
      ], { SH: GF, B0: 3.4, B1: 3.95, frame: '#2b2b2e', foot });
      const sT = 0.4 + (L - 0.8) * (1.2 + 0.5) / 3.6;
      for (const ds of [-1.4, 0.6]) { const [x, z] = e.at(sT + ds, 2.0); D.cafe(x, z, { chairs: 2 }); const y = D.gy(x, z); kit.cyl(x, z, 0.03, 0.03, y + 0.76, y + 2.3, '#e8e4da', 6); kit.cyl(x, z, 0.17, 0.05, y + 1.1, y + 2.4, '#b9a6c9', 8); }
    }
  }
  return kit.mesh();
}
