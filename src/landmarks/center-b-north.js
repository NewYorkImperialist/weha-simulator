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
// LiDAR: the row is 4.4-5.6 m to the parapet; over the Elbow Room's east half the deck structures reach ~9 m.
import { CB, centerKit, facing, frontEdge, plainFace, windows } from './center-b-kit.js';

function setup(ctx, H, wall) {
  const kit = centerKit(ctx), { ring, foot } = kit;
  kit.prism(ring, foot, H, wall);
  kit.cap(ring, H + 0.02, CB.roof);
  const E = kit.edges(), eF = frontEdge(E, 'farmington');
  for (const e of E) { if (e === eF || e.len < 2) continue; plainFace(e, H, { foot, coping: '#c9bea9', doors: e.len > 14 }); }
  return { kit, eF, foot };
}

// The arcade: shop glass behind white columns, the pent roof over them, a white frieze with dentils and lamps above.
function arcade(kit, e, s0, s1, H, foot, { signs = [CB.sign, '#b8862f', CB.sign, '#5c2a2a'] } = {}) {
  const P = 1.45, yR = 3.05;                                         // column line out from the glass, pent eave height
  e.box(s0 - 0.1, s1 + 0.1, foot, 0.25, -0.3, P + 0.6, '#b8ab98');   // paved strip under the arcade
  e.plane(s0 + 0.2, s1 - 0.2, 0.3, yR + 0.4, 0.04, CB.glass);
  e.bays(s0, s1, 3.6, (c, bw, i) => {
    e.box(c - 0.06, c + 0.06, 0.3, yR + 0.4, 0, 0.1, CB.dark);       // mullions
    e.box(c + bw / 2 - 0.3, c + bw / 2 + 0.3, 0.2, yR + 0.4, -0.2, 0.15, CB.white);
    if (i % 2 === 0) e.box(c - 1.1, c + 1.1, yR - 0.55, yR - 0.1, P + 0.32, P + 0.4, signs[(i / 2) % signs.length]); // hanging sign boards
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
  e.bays(s0, s1, 3.6, (c, bw, i) => { if (i % 2 === 1) { e.box(c - 0.04, c + 0.04, H - 1.0, H - 0.6, 0.12, 0.7, CB.dark); e.box(c - 0.15, c + 0.15, H - 1.15, H - 0.95, 0.55, 0.8, '#e9d9a6'); } });
}

export function centerBNorth976(ctx) {
  const H = 5.6, { kit, eF, foot } = setup(ctx, H, CB.cream);
  if (!eF) return kit.mesh();
  eF.box(-0.1, eF.len + 0.1, foot, 0.4, -0.3, 0.1, '#8d8378');
  eF.bays(0.4, eF.len - 0.4, 5.5, (c, bw, i) => {
    const w = bw - 1.0;
    eF.plane(c - w / 2, c + w / 2, 0.4, 3.0, 0.04, CB.glass);
    kit.slope(eF, c - w / 2, c + w / 2, 2.7, 1.3, 3.4, 0.05, CB.awnRed);
    eF.box(c - w / 2, c + w / 2, 2.4, 2.7, 1.22, 1.3, CB.awnRed);
  });
  eF.box(-0.1, eF.len + 0.1, 3.5, 4.5, -0.3, 0.1, CB.white);           // white sign band
  eF.box(1.5, 5.5, 3.65, 4.35, 0.1, 0.16, '#a3342c');                   // red lettering panel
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
  eF.box(L * 0.5 - 2.4, L * 0.5 + 2.4, 4.2, 4.95, 0.05, 0.12, CB.dark);
  eF.box(-0.15, L + 0.15, H - 0.15, H + 0.12, -0.3, 0.18, CB.white);
  return kit.mesh();
}

function arcadeBuilding(ctx, H, opts = {}) {
  const { kit, eF, foot } = setup(ctx, H, opts.wall || '#d6cbb6');
  if (!eF) return { kit, eF, foot };
  arcade(kit, eF, opts.s0 ?? 0.2, opts.s1 ?? eF.len - 0.2, H, foot, opts);
  return { kit, eF, foot };
}
export function centerBNorth982(ctx) { return arcadeBuilding(ctx, 5.3).kit.mesh(); }
export function centerBNorth984(ctx) { return arcadeBuilding(ctx, 5.2, { signs: ['#2f3a2e', CB.sign] }).kit.mesh(); }
// w59652334, 984 Farmington (Cafe Sofia, Toast Wines & Spirits): the arcade continues between 982 and the Elbow Room
export function centerBNorth984b(ctx) { return arcadeBuilding(ctx, 5.3, { signs: ['#6b2a3a', '#c9a54a'] }).kit.mesh(); }

// The Elbow Room: the arcade below, a rooftop deck above with a railing, white tent canopies and a bar shed.
export function centerBElbowRoom(ctx) {
  const H = 5.6, { kit, eF } = arcadeBuilding(ctx, H, { signs: ['#d9a032', CB.sign] });
  if (!eF) return kit.mesh();
  const L = eF.len, D = 15;                                               // deck depth back from the front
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
  const L = eF.len, SPLIT = Math.min(L - 6, 10.5);
  arcade(kit, eF, 0.2, SPLIT, H, foot);
  // west part: tall shop glass, flat black canopy, white columns, a frieze and a balustrade on top
  eF.box(SPLIT, L + 0.1, foot, 0.3, -0.3, 0.12, '#b9b2a6');
  eF.plane(SPLIT + 0.3, L - 0.3, 0.3, 3.2, 0.04, CB.glass);
  eF.bays(SPLIT, L, 3.4, (c, bw) => { eF.box(c + bw / 2 - 0.25, c + bw / 2 + 0.25, 0.2, 3.6, -0.2, 0.35, CB.white); eF.box(c - 0.05, c + 0.05, 0.3, 3.2, 0, 0.09, CB.dark); });
  eF.box(SPLIT, L, 3.2, 3.45, 0, 1.6, CB.dark);                           // flat black canopy
  eF.box(SPLIT, L, 3.45, 3.62, 1.5, 1.6, CB.dark);
  eF.box(SPLIT, L + 0.15, 3.6, H - 0.1, -0.3, 0.12, CB.white);
  eF.box(SPLIT + 1, SPLIT + 5, 3.75, 4.2, 0.12, 0.18, CB.sign);
  eF.box(SPLIT, L + 0.25, H - 0.1, H + 0.15, -0.3, 0.35, CB.white);
  kit.balustrade(eF, SPLIT + 0.1, L - 0.1, H + 0.15, 0.85, 0.1, CB.white);
  // a dark-red brick pier closes the row at the west end (2008 photo)
  eF.box(L - 0.9, L + 0.1, foot, H + 0.6, -0.3, 0.3, CB.brickDark);
  return kit.mesh();
}

// 994 Farmington: two storeys of brick, shopfronts with a sign band, paired sash windows, a cast-stone cornice.
export function centerB994(ctx) {
  const H = 8.4, { kit, eF, foot } = setup(ctx, H, CB.brickDark);
  for (const e of kit.edges()) {
    const st = facing(e, 30);
    if (!st || e.len < 6) continue;
    e.box(-0.1, e.len + 0.1, foot, 0.4, -0.3, 0.1, '#8d8378');
    e.bays(0.4, e.len - 0.4, 5.6, (c, bw, i) => {
      const w = bw - 1.0;
      e.plane(c - w / 2, c + w / 2, 0.4, 3.0, 0.04, CB.glass);
      e.box(c - w / 2, c + w / 2, 3.0, 3.12, 0, 0.1, CB.dark);
      if (i % 2 === 0) { kit.slope(e, c - w / 2, c + w / 2, 2.6, 1.2, 3.25, 0.05, CB.awnGreen); e.box(c - w / 2, c + w / 2, 2.35, 2.6, 1.12, 1.2, CB.awnGreen); }
    });
    e.box(-0.1, e.len + 0.1, 3.3, 4.1, -0.3, 0.14, '#d8ccb3');
    e.bays(0.4, e.len - 0.4, 5.6, (c) => e.box(c - 1.4, c + 1.4, 3.42, 3.98, 0.14, 0.2, CB.sign));
    windows(e, 0.8, e.len - 0.8, [[4.9, 7.0]], { bay: 2.8, w: 1.25, glass: CB.glassUp, frame: CB.white, sill: '#d8ccb3', head: '#d8ccb3' });
    e.box(-0.2, e.len + 0.2, H - 0.5, H - 0.2, -0.3, 0.3, '#d8ccb3');
    e.box(-0.3, e.len + 0.3, H - 0.2, H + 0.15, -0.3, 0.5, '#d8ccb3');
  }
  return kit.mesh();
}
