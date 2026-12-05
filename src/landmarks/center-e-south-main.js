// landmarks/center-e-south-main.js: the west side of South Main Street between the Town Center garage and Ellsworth Rd.
//
//   w60417457  37-39 South Main St: a one-storey shop strip (Aerus; Harry's Pizzeria & Tavern until 2021). LiDAR 5.2 m flat,
//              ~40 m deep back to the lot.
//   w1576304518 41-49 South Main St (Loan Depot, Advanced Home Medical, Dunkin'): two storeys, LiDAR 8.2-8.4 m.
//   w702165716 55 South Main St: KeyBank with a drive-through (OSM). LiDAR: the main bank 3.4-4.0 m at the eaves rising
//              to ~5.6 m in the middle (a low hipped roof), the north wing ~3.3 m (the drive-through canopy).
// No ground photos of these were found (not on Commons, not in the we-ha.com articles); massing is LiDAR + OSM + Esri
// aerial (dark flat roofs on the strip, a darker centre square on the bank). Facades use the Center's 1950s-60s commercial
// vocabulary and are flagged as uncertain.
import { makeCenterKit } from './center-a-kit.js';
import { CE, shopRun, ribbon, backFace, units, windows, board, letters } from './center-e-kit.js';

// ---- 37-39 South Main -----------------------------------------------------------------------------------------------
export function eSouthMain39(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 5.2, WALL = '#c8a77e';
  kit.prism(ring, foot, H, WALL);
  kit.cap(ring, H + 0.01, CE.roofDark, 0.3);
  const E = kit.edges(), eF = kit.edgeNear(-63.5, 258.7, E), eN = kit.edgeNear(-88.4, 250.6, E);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.2, e.len + 0.2, H - 0.35, H + 0.12, -0.3, 0.24, '#e4dccb');
    if (e === eF) {
      shopRun(e, 0.3, e.len - 0.3, [
        { sign: '#e9e4d8', text: '#2b4a7a', awn: '#2b4a7a' },                              // Aerus
        { sign: '#6b1f1f', text: '#f0e2b8', awn: '#2a5a3a', door: 'r' },                   // the old Harry's front
      ], { SH: 4.3, pier: '#e4dccb', foot });
    } else if (e === eN) {
      // the lot side: two more shopfronts at the street end, then service doors
      shopRun(e, e.len - 14, e.len - 0.4, [{ sign: '#2d3b58', text: '#e8e0cc' }, { sign: '#3d4b3a', text: '#e8e0cc', door: 'r' }], { SH: 4.3, pier: '#e4dccb', foot });
      e.plane(4, 5.1, 0, 2.3, 0.05, CE.door); e.plane(14, 15.1, 0, 2.3, 0.05, CE.door);
    } else if (e.len > 4) backFace(e, H, { doors: 1, coping: '#e4dccb' });
  }
  units(kit, [ring[1], ring[2], ring[4], ring[0]], H, [[0.3, 0.5, 2, 1.5, 1.2], [0.6, 0.4], [0.8, 0.6, 1.4, 1.2, 1.0]]);
  return kit.mesh();
}

// ---- 41-49 South Main (Dunkin') -------------------------------------------------------------------------------------
export function eSouthMain41(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 8.3, BRICK = '#8f4b3b';
  kit.prism(ring, foot, H, BRICK);
  kit.cap(ring, H + 0.01, CE.roofDark, 0.25);
  const E = kit.edges(), eF = kit.edgeNear(-64.1, 275.5, E), eS = kit.edgeNear(-77.6, 282.8, E);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.2, e.len + 0.2, H - 0.4, H + 0.12, -0.3, 0.26, CE.stone);
    if (e === eF) {
      shopRun(e, 0.3, e.len - 0.3, [
        { sign: '#2d3b58', text: '#e8e0cc' },                                               // Loan Depot
        { sign: '#e8e4da', text: '#1f5a8a', door: 'r' },                                    // Advanced Home Medical
        { sign: '#f2e8dc', text: '#e0569a', awn: '#e2731f' },                               // Dunkin': pink + orange
      ], { SH: 4.0, pier: CE.stone, foot });
      windows(e, 0.9, e.len - 0.9, [[4.9, 6.8]], { bay: 2.6, w: 1.3, frame: CE.paintWhite, sill: CE.stone, head: CE.stone, glass: CE.glassUp });
    } else if (e === eS) {
      shopRun(e, e.len - 9, e.len - 0.4, [{ sign: '#f2e8dc', text: '#e0569a', awn: '#e2731f', door: 'r' }], { SH: 4.0, pier: CE.stone, foot });
      windows(e, 1.0, e.len - 10, [[1.2, 2.8], [4.9, 6.8]], { bay: 3.0, w: 1.2, frame: CE.paintWhite, sill: CE.stone, head: null, glass: CE.glassUp, mullion: false });
      windows(e, e.len - 9, e.len - 0.9, [[4.9, 6.8]], { bay: 3.0, w: 1.2, frame: CE.paintWhite, sill: CE.stone, head: null, glass: CE.glassUp, mullion: false });
    } else if (e.len > 4) backFace(e, H, { doors: 1, win: 3.4, y0: 4.9, y1: 6.6 });
  }
  units(kit, [ring[1], ring[2], ring[3], ring[0]], H, [[0.4, 0.5], [0.7, 0.5, 1.5, 1.2, 1.0]]);
  return kit.mesh();
}

// ---- 55 South Main: KeyBank -----------------------------------------------------------------------------------------
export function eKeyBank(ctx) {
  const kit = makeCenterKit(ctx), { foot } = kit;
  const H = 3.7, BRICK = '#93503e';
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
      board(e, e.len / 2 - 2.4, e.len / 2 + 2.4, 2.95, 3.35, 0.12, '#c8202f', null);         // KeyBank red
      letters(e, e.len / 2 - 2.0, e.len / 2 + 2.0, 3.04, 3.26, 0.2, '#f4f1ea', 7);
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
