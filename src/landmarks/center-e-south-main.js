// landmarks/center-e-south-main.js: the west side of South Main Street between the Town Center garage and Ellsworth Rd.
//
//   w60417457  37-39 South Main St: a one-storey shop strip (Aerus; Harry's Pizzeria & Tavern until 2021). LiDAR 5.2 m flat,
//              ~40 m deep back to the lot.
//   w1576304518 41-49 South Main St (Loan Depot, Advanced Home Medical, Dunkin'): two storeys, LiDAR 8.2-8.4 m.
//   w702165716 55 South Main St: KeyBank with a drive-through (OSM). LiDAR: the main bank 3.4-4.0 m at the eaves rising
//              to ~5.6 m in the middle (a low hipped roof), the north wing ~3.3 m (the drive-through canopy).
// Massing is LiDAR + OSM + Esri aerial. Fronts from Google Street View (Sep 2024; visual reference only, never a
// texture): 37-39 is white clapboard with round-arched shop windows and a small gable with a round window, The Russell
// (green board, timber front), Bluemoon Smoke Shop (black board) and Aerus Electrolux (white board) from the south;
// 41-43 is red brick with "41-43" up top and white boards for Dunkin' Donuts, Advanced Home Medical Supplies and
// loanDepot; KeyBank is a white building with its red name on the wall.
import { makeCenterKit } from './center-a-kit.js';
import { CE, shopRun, ribbon, backFace, units, windows } from './center-e-kit.js';
import { shopKit } from './center-j-kit.js';

// s at t metres from the south end of edge e (the edges run either way)
const fromSouth = e => (e.az > e.bz ? t => t : t => e.len - t);

// ---- 37-39 South Main -----------------------------------------------------------------------------------------------
export function eSouthMain39(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 5.2, WALL = '#c8a77e', J = shopKit(kit, ctx), CLAP = '#eeede8';
  kit.prism(ring, foot, H, WALL);
  kit.cap(ring, H + 0.01, CE.roofDark, 0.3);
  const E = kit.edges(), eF = kit.edgeNear(-63.5, 258.7, E), eN = kit.edgeNear(-88.4, 250.6, E);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.2, e.len + 0.2, H - 0.35, H + 0.12, -0.3, 0.24, '#e4dccb');
    if (e === eF) front39(e);
    else if (e === eN) {
      // the lot side: two more shopfronts at the street end, then service doors
      shopRun(e, e.len - 14, e.len - 0.4, [{ sign: '#2d3b58', text: '#e8e0cc' }, { sign: '#3d4b3a', text: '#e8e0cc', door: 'r' }], { SH: 4.3, pier: '#e4dccb', foot });
      e.plane(4, 5.1, 0, 2.3, 0.05, CE.door); e.plane(14, 15.1, 0, 2.3, 0.05, CE.door);
    } else if (e.len > 4) backFace(e, H, { doors: 1, coping: '#e4dccb' });
  }
  units(kit, [ring[1], ring[2], ring[4], ring[0]], H, [[0.3, 0.5, 2, 1.5, 1.2], [0.6, 0.4], [0.8, 0.6, 1.4, 1.2, 1.0]]);
  // the South Main front, from the south: The Russell, Bluemoon Smoke Shop (three arches), Aerus, the "37" door
  function front39(e) {
    const w = fromSouth(e), L = e.len, sp = (t0, t1) => [Math.min(w(t0), w(t1)), Math.max(w(t0), w(t1))];
    const box = (t0, t1, y0, y1, d0, d1, col) => { const [a, b] = sp(t0, t1); e.box(a, b, y0, y1, d0, d1, col); };
    box(-0.1, L + 0.1, foot, H - 0.35, -0.3, 0.06, CLAP);                                    // the white clapboard face
    box(-0.1, L + 0.1, foot, 0.45, -0.3, 0.12, '#c9c4ba');
    // The Russell: a timber shopfront with square posts and the green board
    box(0.4, 5.6, 0.45, 3.4, 0.06, 0.12, '#8a5a36');
    J.glazing(e, ...sp(0.9, 5.1), 0.45, 3.0, { bay: 1.4, fr: '#5e3c24', glass: '#2f3640', door: w(3.0), d: 0.12 });
    for (const t of [0.6, 5.4]) box(t - 0.2, t + 0.2, 0.45, 3.6, 0.12, 0.4, '#9c6a40');
    J.fascia(e, ...sp(0.8, 5.2), 3.55, 4.5, null, { board: '#3d9a3c', d: 0.2 });
    J.text(e, w(3.0), 4.18, 'THE', { h: 0.18, col: '#f4f1ea', d: 0.26, w: 1.2 });
    J.text(e, w(3.0), 3.7, 'RUSSELL', { h: 0.42, col: '#f4f1ea', d: 0.26, w: 3.8 });
    // Bluemoon: three round-arched windows under the black board; Aerus: one arch and the door
    for (const t of [7.0, 9.6, 12.2, 14.8]) {
      const c = w(t);
      e.arch(c, 2.2, 0.45, 2.3, 0.12, CLAP);
      e.arch(c, 1.9, 0.5, 2.3, 0.17, '#2f3640');
      e.box(c - 0.04, c + 0.04, 0.5, 2.6, 0.17, 0.22, '#f4f1ea');
    }
    J.fascia(e, ...sp(6.2, 13.0), 3.45, 4.55, null, { board: '#1f1f22', d: 0.2 });
    J.text(e, w(9.6), 4.05, 'BLUEMOON', { h: 0.36, col: '#e9e1c8', d: 0.26, w: 6 });
    J.text(e, w(9.6), 3.58, 'SMOKE SHOP', { h: 0.36, col: '#e9e1c8', d: 0.26, w: 6 });
    J.fascia(e, ...sp(13.6, 16.6), 3.6, 4.4, null, { board: '#f4f1ea', d: 0.2 });
    J.text(e, w(15.4), 3.95, 'AERUS', { h: 0.3, col: '#3a3a3e', d: 0.26, w: 2.0 });
    J.text(e, w(15.4), 3.72, 'ELECTROLUX', { h: 0.13, col: '#3a3a3e', d: 0.26, w: 1.8 });
    box(13.85, 14.35, 3.8, 4.3, 0.2, 0.26, '#e2731f');                                       // the orange disc
    J.glazing(e, ...sp(16.8, L - 0.5), 0.45, 2.8, { bay: 1.2, fr: '#3a3a3e', door: w(17.6), d: 0.06 });
    J.text(e, w(17.6), 3.0, '37', { h: 0.2, col: '#3a3a3e', d: 0.12 });
    // the small gable with the round window over the Russell / Bluemoon joint, stepped up from the eaves
    const gc = 6.0;
    for (let k = 0; k < 6; k++) box(gc - 2.6 + k * 0.42, gc + 2.6 - k * 0.42, H - 0.35 + k * 0.32, H - 0.03 + k * 0.32, -0.6, 0.3, CLAP);
    e.arch(w(gc), 0.62, H + 0.15, H + 0.46, 0.36, '#2f3640');
    J.planter(...e.at(w(2.0), 1.2), { r: 0.35, h: 0.5, col: '#5a3a26', plant: '#4d6b3a' });
    J.table(...e.at(w(4.6), 1.3), { chairs: 2, top: '#6b4a30', chair: '#2b2b2f' });
  }
  return kit.mesh();
}

// ---- 41-49 South Main (Dunkin') -------------------------------------------------------------------------------------
export function eSouthMain41(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 8.3, BRICK = '#8f4b3b', J = shopKit(kit, ctx);
  kit.prism(ring, foot, H, BRICK);
  kit.cap(ring, H + 0.01, CE.roofDark, 0.25);
  const E = kit.edges(), eF = kit.edgeNear(-64.1, 275.5, E), eS = kit.edgeNear(-77.6, 282.8, E);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.2, e.len + 0.2, H - 0.4, H + 0.12, -0.3, 0.26, CE.stone);
    if (e === eF) {
      // from the south: Dunkin' Donuts, Advanced Home Medical Supplies, loanDepot (white boards on the brick)
      const w = fromSouth(e), T = (t0, t1, o) => ({ a: Math.min(w(t0), w(t1)), b: Math.max(w(t0), w(t1)), ...o });
      J.row(e, 0.3, e.len - 0.3, [
        T(0.3, 5.4, { name: "DUNKIN' DONUTS", board: '#f4f1ea', col: '#e8622c', awn: '#d8432a', door: 'c', textH: 0.3 }),
        T(5.4, 10.4, { name: 'ADVANCED', board: '#f4f1ea', col: '#1f5aa0', sub: 'HOME MEDICAL SUPPLIES', subCol: '#e2731f', door: 'c' }),
        T(10.4, 15.0, { name: 'LOANDEPOT', board: '#f4f1ea', col: '#1d2f5a', door: 'c', textH: 0.34 }),
      ], { h: 4.0, pier: CE.stone, plinth: CE.stone, foot, string: false });
      e.box(Math.min(w(10.6), w(14.2)), Math.max(w(10.6), w(14.2)), 6.95, 7.75, -0.1, 0.12, '#8d8f93');   // the "41-43" panel
      J.text(e, w(12.4), 7.1, '41-43', { h: 0.5, col: '#f4f1ea', d: 0.18, w: 3.2 });
      windows(e, 0.9, e.len - 0.9, [[4.9, 6.8]], { bay: 2.6, w: 1.3, frame: CE.paintWhite, sill: CE.stone, head: CE.stone, glass: CE.glassUp });
    } else if (e === eS) {
      J.row(e, 0.4, 9, [{ a: 0.4, b: 9, name: "DUNKIN'", board: '#f4f1ea', col: '#e8622c', awn: '#d8432a', door: 'r' }], { h: 4.0, pier: CE.stone, plinth: CE.stone, foot, string: false });
      windows(e, 10, e.len - 1.0, [[1.2, 2.8], [4.9, 6.8]], { bay: 3.0, w: 1.2, frame: CE.paintWhite, sill: CE.stone, head: null, glass: CE.glassUp, mullion: false });
      windows(e, 0.9, 9, [[4.9, 6.8]], { bay: 3.0, w: 1.2, frame: CE.paintWhite, sill: CE.stone, head: null, glass: CE.glassUp, mullion: false });
    } else if (e.len > 4) backFace(e, H, { doors: 1, win: 3.4, y0: 4.9, y1: 6.6 });
  }
  units(kit, [ring[1], ring[2], ring[3], ring[0]], H, [[0.4, 0.5], [0.7, 0.5, 1.5, 1.2, 1.0]]);
  return kit.mesh();
}

// ---- 55 South Main: KeyBank -----------------------------------------------------------------------------------------
export function eKeyBank(ctx) {
  const kit = makeCenterKit(ctx), { foot } = kit;
  const H = 3.7, BRICK = '#ecebe6', J = shopKit(kit, ctx);       // painted white (Street View), not brick
  const Q = [[-102.7, 334.4], [-82.4, 341.1], [-86.7, 354.1], [-107.1, 347.3]];
  kit.prism(Q, foot, H, BRICK);
  kit.hip(Q, H, 5.6, 4.6, CE.shingle, '#4a474d');
  const qe = kit.edges(Q);
  const eF = kit.edgeNear(-84.6, 347.6, qe), eS = kit.edgeNear(-96.9, 350.7, qe), eN = kit.edgeNear(-92.5, 337.7, qe);
  for (const e of qe) {
    e.box(-0.25, e.len + 0.25, H - 0.3, H + 0.05, -0.3, 0.32, CE.paintWhite);             // white frieze under the eaves
    e.box(-0.1, e.len + 0.1, foot, 0.45, -0.3, 0.08, '#c9c0ae');
    if (e === eF || e === eS) {
      windows(e, 1.4, e.len - 1.4, [[0.9, 2.8]], { bay: 2.8, w: 1.4, frame: CE.paintWhite, sill: CE.stone, head: CE.stone, glass: CE.glass,
        skip: (i, k, n) => e === eS && i === Math.floor(n / 2) });
      if (e === eS) { const c = e.len / 2; e.plane(c - 1.0, c + 1.0, 0, 2.6, 0.05, CE.glass); e.box(c - 1.3, c + 1.3, 2.6, 2.85, 0, 0.3, CE.paintWhite); }
      // the red name on the white wall, the key mark to its left
      const tw = J.text(e, e.len / 2 - 0.4, 2.97, 'KEYBANK', { h: 0.36, col: '#c8202f', d: 0.2, w: 4 });
      e.box(e.len / 2 - 0.4 + tw / 2 + 0.2, e.len / 2 - 0.4 + tw / 2 + 0.6, 2.97, 3.33, 0, 0.2, '#c8202f');
    } else if (e !== eN) backFace(e, H, { doors: 1, coping: CE.paintWhite });
  }
  // the drive-through on the north: a flat canopy on square posts over the lanes, a teller box
  const A = [[-100.6, 335.1], [-97.8, 326.6], [-92.9, 328.2], [-94.8, 333.8], [-89.2, 335.6], [-90.2, 338.5]];
  kit.prism(A, 2.85, 3.3, '#e6e2d8');
  kit.cap(A, 3.31, CE.roof);
  for (const [x, z] of [[-97.6, 327.2], [-93.3, 328.6], [-94.9, 333.4], [-89.6, 335.9]]) kit.box(x, 0, z, 0.35, 2.85, 0.35, '#e6e2d8');
  kit.box(-96.6, 0, 331.2, 1.0, 1.6, 1.2, '#5e5e62');
  kit.box(-96.6, 0, 331.2, 1.3, 0.12, 1.5, CE.stone);
  return kit.mesh();
}
