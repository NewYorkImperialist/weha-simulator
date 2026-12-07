// landmarks/center-e-farmington-west.js: Farmington Avenue west of LaSalle and Dale Street, plus two small Farmington
// shopfronts east of 976-978 and the garages behind the north-side row.
//
//   w59665210  1001 Farmington Ave (1985, three storeys, Lexham; Ernst & Young moving in 2027). we-ha.com Sept 2025 photo:
//              tan stucco with dark brown bands under two ribbon-window floors, a stucco sign band over shopfronts with
//              a red-brick base (Medi Weightloss, Century 21, Party City-pink party shop), a red-brick entrance tower with
//              the "1001" stucco panel at the east end. LiDAR roof 12.0 m (11-13 with plant).
//   w59665212  the long low garage / storage block behind Luna Pizza (999 Farmington). LiDAR 3.0 m.
//   w155526576 1010 Farmington Ave (1957 office, two floors, a bank branch on the first floor; Colliers / LoopNet listings).
//              LiDAR: two-storey west wing 8.6-8.9 m, one-storey east wing 4.4-4.8 m running back from the street, a
//              raised box ~11.5 m. Dark flat roofs (Esri). Walls: red brick with light trim (uncertain: no close photo).
//   w919302728 the big hip-roofed house on the south side of Farmington by Walden St (OSM addr 1130 sic; 1017 next door).
//              LiDAR: eaves ~8 m, a flat-topped hip to 12.5 m running north-south; light ridge deck in the aerial.
//   w155525716 9 Dale St and w155512924 10 Dale St (office): two-storey hipped houses, LiDAR ridges 9.1-9.5 m.
//   w59652307, w59652311  one-storey Farmington shopfronts east of 976-978, LiDAR 5.0-5.5 m. Google Street View (Sep 2024):
//              w59652307 empty under a red awning like 976-978; w59652311 Max Zeller Furs (green awnings, carved door).
//   w59652319  the flat-roofed garage behind 986-990 Farmington, LiDAR 2.7 m.
import { makeCenterKit } from './center-a-kit.js';
import { CE, CA, shopRun, ribbon, backFace, units, obb, windows, board, letters } from './center-e-kit.js';
import { makeDress, text } from './sign-text.js';

// ---- 1001 Farmington ---------------------------------------------------------------------------------------------------
export function e1001Farmington(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 12.0, ST = CE.stucco, BR = '#9a4a3a', BAND = '#5b4636';
  kit.prism(ring, foot, H, ST);
  kit.cap(ring, H + 0.01, CE.roofDark, 0.3);
  const E = kit.edges(), eF = kit.edgeNear(-330.0, 103.9, E), eT = kit.edgeNear(-318.7, 100.9, E), eE = kit.edgeNear(-313.3, 111.4, E);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.12, e.len + 0.12, H - 0.25, H + 0.15, -0.3, 0.16, '#cbbb98');                // metal coping
    if (e === eT) continue;
    // the two dark bands and the ribbon windows above them, on every face
    for (const y of [4.75, 7.85]) {
      e.box(e === eE ? 7.2 : -0.06, e.len + 0.06, y, y + 0.45, -0.3, 0.06, BAND);
      if (e.len > 4) ribbon(e, e === eE ? 7.6 : 0.6, e.len - 0.6, y + 0.55, y + 1.95, { bay: 1.75, frame: '#e4dcc8', glass: '#4a5a74' });
    }
    if (e === eF) {
      e.box(e.len - 0.9, e.len + 0.05, foot, H, -0.2, 0.2, BR);                          // brick end pier
      e.box(-0.05, 0.9, foot, 4.0, -0.2, 0.2, BR);
      shopRun(e, 0.9, e.len - 0.9, [
        { sign: null }, { sign: null, door: 'r' }, { sign: null }, { sign: null, door: 'r' },
      ], { SH: 3.5, pier: BR, frame: '#2a2a2e', foot, base: BR });
      e.box(0.9, e.len - 0.9, 0, 0.75, 0, 0.12, BR);                                       // brick under the shop glass
      // stucco sign band with the tenants' boards
      e.box(-0.05, e.len + 0.05, 3.5, 4.75, -0.3, 0.12, '#d1c09d');
      board(e, 1.6, 6.4, 3.75, 4.5, 0.16, '#d1c09d', null); letters(e, 2.0, 6.0, 3.85, 4.4, 0.24, '#2e3c4c', 7);   // Medi
      e.box(2.0, 2.6, 3.8, 4.45, 0.15, 0.22, '#2aa3b8');
      board(e, 8.2, 11.4, 3.8, 4.45, 0.16, '#2b2b2e', null); letters(e, 8.5, 11.1, 3.95, 4.3, 0.24, '#e8e4da', 6);  // Century 21
      board(e, 13.0, 16.5, 3.8, 4.45, 0.16, '#d1c09d', null); letters(e, 13.2, 16.3, 3.9, 4.35, 0.24, '#e64c8c', 6); // party shop
    } else if (e.len > 6) e.box(-0.05, e.len + 0.05, foot, 0.8, -0.3, 0.08, BR);
  }
  // the brick entrance tower at the east end with the "1001" stucco panel
  // its east wall runs 0.1 m proud of the main block's east face (so the two never share a plane)
  const v = [eE.ux, eE.uz], o = [eE.nx * 0.1, eE.nz * 0.1], P0 = eT.at(0, 0.02), P1 = [eE.ax + o[0], eE.az + o[1]];
  const T = [P0, P1, [P1[0] + v[0] * 7, P1[1] + v[1] * 7], [P0[0] + v[0] * 7, P0[1] + v[1] * 7]];
  kit.prism(T, foot, H + 0.4, BR);
  kit.cap(T, H + 0.41, CE.roofDark);
  const tf = kit.edges(T)[0];
  tf.box(0.3, tf.len - 0.3, 3.0, 4.4, 0, 0.18, '#d1c09d');
  letters(tf, 1.2, tf.len - 1.2, 3.45, 3.95, 0.22, '#3b2f28', 4);
  tf.plane(0.8, tf.len - 0.8, 0, 2.7, 0.04, CE.glass);
  tf.box(tf.len / 2 - 0.04, tf.len / 2 + 0.04, 0, 2.7, 0, 0.08, CE.dark);
  tf.box(-0.1, tf.len + 0.1, H + 0.1, H + 0.5, -0.3, 0.16, '#cbbb98');
  units(kit, [ring[0], ring[3], ring[4], ring[5]], H, [[0.3, 0.4, 2.4, 1.6, 1.3], [0.6, 0.5, 2.4, 1.6, 1.3], [0.45, 0.75, 1.6, 1.2, 1.0]]);
  return kit.mesh();
}

// ---- the garage block behind Luna Pizza ------------------------------------------------------------------------------
export function eLunaGarage(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 3.0;
  kit.prism(ring, foot, H, '#b9b1a3');
  kit.cap(ring, H + 0.01, CE.roof, 0.15);
  const E = kit.edges(), eN = kit.edgeNear(-276.7, 119.7, E);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.1, e.len + 0.1, H - 0.2, H + 0.08, -0.3, 0.14, '#8e877b');
    if (e === eN) e.bays(1.0, e.len - 1.0, 3.6, (c, bw, i) => { if (i % 2) e.plane(c - 1.2, c + 1.2, 0, 2.3, 0.05, '#d8d3c8'); else e.plane(c - 0.45, c + 0.45, 0, 2.1, 0.05, CE.door); });
  }
  return kit.mesh();
}

// ---- 1010 Farmington -------------------------------------------------------------------------------------------------
export function e1010Farmington(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H1 = 4.6, H2 = 8.7, BRICK = '#8e4a3a', TRIM = '#e6e0d2';
  kit.prism(ring, foot, H1, BRICK);
  kit.cap(ring, H1 + 0.01, CE.roofDark, 0.25);
  for (const e of kit.edges()) {
    if (e.len < 1) continue;
    e.box(-0.2, e.len + 0.2, H1 - 0.35, H1 + 0.12, -0.3, 0.24, TRIM);
    e.box(-0.1, e.len + 0.1, foot, 0.45, -0.3, 0.08, '#c9c0ae');
    if (e.len > 6) windows(e, 1.0, e.len - 1.0, [[1.0, 3.0]], { bay: 3.0, w: 1.8, frame: TRIM, sill: TRIM, head: null, glass: CE.glassUp, mullion: true });
  }
  const W = [[-364.2, 71.6], [-363.5, 73.1], [-379.6, 79.3], [-381.1, 78.1], [-385.1, 79.7], [-386.1, 77.3], [-389.4, 78.4],
    [-393.8, 66.6], [-390.8, 65.3], [-391.4, 63.6], [-376.8, 58.1]];
  kit.prism(W, foot, H2, BRICK);
  kit.cap(W, H2 + 0.01, CE.roofDark, 0.25);
  const we = kit.edges(W), eF = kit.edgeNear(-371.6, 76.2, we);
  for (const e of we) {
    if (e.len < 1) continue;
    e.box(-0.2, e.len + 0.2, H2 - 0.4, H2 + 0.12, -0.3, 0.26, TRIM);
    if (e.len < 4) continue;
    for (const [y0, y1] of [[1.0, 3.0], [5.1, 7.3]]) ribbon(e, 0.8, e.len - 0.8, y0, y1, { bay: 1.4, frame: TRIM, glass: CE.glassUp, sill: TRIM });
    e.box(-0.05, e.len + 0.05, 4.0, 4.6, -0.3, 0.1, TRIM);                                 // floor band
    if (e === eF) {
      const c = e.len / 2;                                                                // the bank entrance under a flat canopy
      e.box(c - 2.4, c + 2.4, 0, 3.5, 0, 0.2, TRIM);
      e.plane(c - 1.8, c + 1.8, 0, 3.0, 0.24, CE.glass);
      e.box(c - 3.0, c + 3.0, 3.5, 3.8, 0, 2.0, TRIM);
      board(e, c - 2.2, c + 2.2, 3.85, 4.5, 2.0, '#b0262d', null);                        // bank name board (text-free)
    }
  }
  kit.box(-378.5, H2, 64.5, 6.0, 2.8, 4.5, '#a8a39a', 0.36);                              // stair / plant box (LiDAR ~11.5 m)
  units(kit, [[-364.2, 71.6], [-348.5, 32.7], [-354.8, 35.3], [-362.0, 60.0]], H1, [[0.4, 0.5, 2, 1.5, 1.2]]);
  return kit.mesh();
}

// a two-storey hipped house on its footprint's bounding rectangle (walls on the true footprint)
function hipHouse(ctx, { eave, ridge, wall, roof = CE.shingle, trim = CE.paintWhite, shutters = '#2a3330', front, porch = true }) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  kit.fascia = trim;
  kit.prism(ring, foot, eave, wall);
  const R = obb(ring, 0);
  const short = Math.hypot(R[3][0] - R[0][0], R[3][1] - R[0][1]), long = Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]);
  kit.pitched(R[0], R[1], R[2], R[3], eave, ridge, roof, { hip: Math.min(short / 2, long / 2 - 0.5), over: 0.45 });
  kit.cap(ring, eave - 0.02, roof);
  const E = kit.edges(), eF = front ? kit.edgeNear(front[0], front[1], E) : null;
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.1, e.len + 0.1, eave - 0.35, eave, -0.3, 0.12, trim);                        // frieze board
    e.box(-0.1, e.len + 0.1, foot, 0.5, -0.3, 0.06, '#9a8f80');                           // foundation
    for (const s of [0.08, e.len - 0.08]) e.box(s - 0.1, s + 0.1, 0.5, eave - 0.3, -0.1, 0.07, trim);
    if (e.len < 3) continue;
    for (let y = 0.9; y < eave - 0.4; y += 0.38) e.box(0.1, e.len - 0.1, y, y + 0.04, -0.1, 0.03, '#d6d0c2');                    // clapboard lines
    e.bays(0.9, e.len - 0.9, 2.8, (c, bw, i, n) => {
      for (const [y0, y1] of [[1.1, 2.6], [3.6, 5.0]]) {
        if (eF === e && porch && i === Math.floor(n / 2) && y0 < 2) continue;
        e.plane(c - 0.5, c + 0.5, y0, y1, 0.05, CE.glassUp);
        e.box(c - 0.6, c + 0.6, y0 - 0.1, y0, 0, 0.1, trim); e.box(c - 0.6, c + 0.6, y1, y1 + 0.12, 0, 0.1, trim);
        if (shutters) for (const k of [-1, 1]) e.box(c + k * 0.75 - 0.2, c + k * 0.75 + 0.2, y0, y1, 0, 0.08, shutters);
      }
    });
    if (e === eF && porch) {
      const c = e.len / 2;
      e.plane(c - 0.5, c + 0.5, 0.5, 2.6, 0.06, '#3c3f36');
      e.box(c - 1.6, c + 1.6, 2.9, 3.1, 0, 1.8, trim);                                     // porch roof
      for (const k of [-1, 1]) e.box(c + k * 1.45 - 0.09, c + k * 1.45 + 0.09, 0.5, 2.9, 1.55, 1.73, trim);
      e.box(c - 1.6, c + 1.6, 0, 0.5, 0, 1.8, '#b5aa98');                                   // stoop
    }
  }
  return kit;
}

export function eDale9(ctx) {
  const kit = hipHouse(ctx, { eave: 6.0, ridge: 9.2, wall: CE.clap, front: [-305.4, -10.9], shutters: '#2a3330' });
  kit.box(-317.0, 6.6, -9.0, 0.7, 2.8, 0.7, '#8a4a3c');                                    // chimney
  return kit.mesh();
}

export function eDale10(ctx) {
  const kit = hipHouse(ctx, { eave: 6.0, ridge: 9.4, wall: '#e2d4a6', front: [-271.0, -16.4], shutters: '#2f3a4a' });
  kit.box(-262.0, 6.6, -22.5, 0.7, 2.9, 0.7, '#8a4a3c');
  return kit.mesh();
}

// ---- the hip-roofed house by Walden St -------------------------------------------------------------------------------
export function eWaldenHouse(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const EAVE = 8.0, TOP = 12.3, WALL = '#e4dcc4', TRIM = CE.paintWhite;
  kit.prism(ring, foot, EAVE, WALL);
  kit.hip(ring, EAVE, TOP, 6.2, '#5a575e', '#9d9a94');
  const E = kit.edges(), eF = kit.edgeNear(-410.4, 138.6, E);
  for (const e of E) {
    e.box(-0.35, e.len + 0.35, EAVE - 0.4, EAVE + 0.05, -0.3, 0.45, TRIM);                 // deep eave board
    e.box(-0.1, e.len + 0.1, foot, 0.6, -0.3, 0.06, '#9a8f80');
    for (const s of [0.1, e.len - 0.1]) e.box(s - 0.13, s + 0.13, 0.6, EAVE - 0.4, -0.1, 0.08, TRIM);
    for (let y = 1.0; y < EAVE - 0.5; y += 0.4) e.box(0.2, e.len - 0.2, y, y + 0.04, -0.1, 0.03, '#d3cab2');
    windows(e, 1.0, e.len - 1.0, [[1.3, 3.0], [4.6, 6.4]], { bay: 2.9, w: 1.05, frame: TRIM, sill: TRIM, head: TRIM, glass: CE.glassUp,
      skip: (i, k, n) => e === eF && k === 0 && i === Math.floor(n / 2) });
    if (e === eF) {
      const c = e.len / 2;
      e.plane(c - 0.65, c + 0.65, 0.6, 3.0, 0.06, '#3c3f36');
      e.box(c - 2.4, c + 2.4, 3.3, 3.55, 0, 2.4, TRIM);
      for (const k of [-1, 1]) e.box(c + k * 2.2 - 0.12, c + k * 2.2 + 0.12, 0.6, 3.3, 2.1, 2.34, TRIM);
      e.box(c - 2.4, c + 2.4, 0, 0.6, 0, 2.4, '#b5aa98');
    }
  }
  return kit.mesh();
}

// ---- the one-storey Farmington shopfronts east of 976-978 ------------------------------------------------------------
// Street View (Sep 2024): w59652307 continues 976-978's cream front, papered (empty) windows under a red awning;
// w59652311 is Max Zeller Furs: pale stone piers and band, two dark green awnings lettered MAX ZELLER / FURRIERS in
// gold, the old carved wooden door with an arched fanlight under a green board (the furrier was closing in 2024).
export function eFarm974(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit, H = 5.4, WALL = '#e8e1d0';
  kit.prism(ring, foot, H, WALL);
  kit.cap(ring, H + 0.01, CE.roof, 0.2);
  const E = kit.edges(), eF = kit.edgeNear(-167.0, -1.8, E), D = makeDress(ctx, kit);
  for (const e of E) {
    if (e.len < 1) continue;
    if (e === eF) {
      const L = e.len;
      e.box(-0.1, L + 0.1, foot, 0.4, -0.3, 0.12, '#bcb2a0');
      e.plane(0.5, L - 0.5, 0.4, 3.0, 0.06, '#d9d6cf');
      e.bays(0.5, L - 0.5, 1.4, (m, mw) => e.box(m + mw / 2 - 0.03, m + mw / 2 + 0.03, 0.4, 3.0, 0.06, 0.12, '#bdb8ae'));
      D.awning(e, 0.5, L - 0.5, 3.3, { proj: 1.3, fall: 0.6, val: 0.3, color: CB_RED });
      e.box(-0.1, L + 0.1, 3.5, 4.5, -0.3, 0.1, CE.paintWhite);
      for (const s2 of [0, L]) e.box(s2 - 0.35, s2 + 0.35, 0.3, H, -0.2, 0.15, '#d8c9a8');
      e.box(-0.2, L + 0.2, H - 0.35, H + 0.15, -0.3, 0.3, CE.paintWhite);
    } else if (e.len > 8 && e.nz < -0.5) backFace(e, H, { doors: 1 });
    else e.box(-0.1, e.len + 0.1, H - 0.25, H + 0.1, -0.3, 0.12, CE.coping);
  }
  return kit.mesh();
}
const CB_RED = '#a63a30';
export function eFarm972(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit, H = 5.2, STONE = '#d6ccb6', GRN = '#1f4a38', GOLD = '#c9a54a';
  kit.prism(ring, foot, H, STONE);
  kit.cap(ring, H + 0.01, CE.roof, 0.2);
  const E = kit.edges(), eF = kit.edgeNear(-158.7, -5.2, E), D = makeDress(ctx, kit);
  for (const e of E) {
    if (e.len < 1) continue;
    if (e === eF) {
      const L = e.len, c = L / 2;
      e.box(-0.1, L + 0.1, foot, 0.4, -0.3, 0.12, '#a99f8c');
      e.box(-0.1, L + 0.1, 3.7, 4.6, -0.3, 0.08, '#9aa59c');             // the grey-green panel band
      // the shop windows either side under green awnings
      for (const [a, b, nm] of [[L - 0.4, c + 1.0, 'MAX ZELLER'], [c - 1.0, 0.4, '']]) {
        const lo = Math.min(a, b), hi = Math.max(a, b);
        e.plane(lo, hi, 0.5, 3.0, 0.06, CE.glass);
        e.box(lo, hi, 0.0, 0.5, -0.1, 0.14, GRN);
        D.awning(e, lo, hi, 3.6, { proj: 1.1, fall: 0.6, val: 0.45, color: GRN });
        if (nm) { text(e, (lo + hi) / 2, 2.72, nm, { h: 0.2, col: GOLD, d: 1.18, w: hi - lo - 0.4 }); text(e, (lo + hi) / 2, 2.6, 'FURRIERS', { h: 0.09, col: GOLD, d: 1.18, w: 1.4 }); }
      }
      // the carved wooden doorway: brown frame, arched fanlight, a pair of glazed doors, the green name board over it
      e.box(c - 1.0, c + 1.0, 0, 3.5, -0.05, 0.16, '#6a4a32');
      e.plane(c - 0.75, c + 0.75, 0.1, 2.5, 0.22, '#4d4a44');
      e.arch(c, 1.5, 2.55, 2.55, 0.22, CE.glassUp, 10);
      e.box(c - 0.03, c + 0.03, 0.1, 2.5, 0.22, 0.28, '#6a4a32');
      D.nameBoard(e, c, 3.7, 4.05, 'MAX ZELLER FURS', { board: GRN, col: GOLD, w: 2.6, h: 0.2, d0: 0.18 });
      for (const s2 of [0, c - 1.05, c + 1.05, L]) e.box(s2 - 0.3, s2 + 0.3, 0.3, H, -0.2, 0.16, '#e4dccb');
      e.box(-0.2, L + 0.2, H - 0.35, H + 0.15, -0.3, 0.3, '#e4dccb');
      for (const s2 of [0.9, L - 0.9]) { const [x, z] = e.at(s2, 0.5); D.planter(x, z, { w: 0.8, h: 0.4, box: '#1f2a24', flower: '#c8323a' }); }
    } else if (e.len > 8 && e.nz < -0.5) backFace(e, H, { doors: 1 });
    else e.box(-0.1, e.len + 0.1, H - 0.25, H + 0.1, -0.3, 0.12, CE.coping);
  }
  return kit.mesh();
}

// ---- the garage behind 986-990 Farmington ----------------------------------------------------------------------------
export function eFarmGarage(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 2.8;
  kit.prism(ring, foot, H, '#a99f91');
  kit.cap(ring, H + 0.01, CE.roofDark, 0.1);
  const E = kit.edges(), eS = kit.edgeNear(-215.9, -36.2, E);
  for (const e of E) {
    e.box(-0.1, e.len + 0.1, H - 0.2, H + 0.06, -0.3, 0.12, '#7d756a');
    if (e === eS) e.bays(0.6, e.len - 0.6, 3.2, c => { e.plane(c - 1.25, c + 1.25, 0, 2.2, 0.05, '#e3ded3'); for (let y = 0.5; y < 2.2; y += 0.5) e.box(c - 1.25, c + 1.25, y - 0.02, y + 0.02, 0, 0.08, '#c9c3b6'); });
  }
  return kit.mesh();
}
