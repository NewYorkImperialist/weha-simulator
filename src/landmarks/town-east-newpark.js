// landmarks/town-east-newpark.js: New Park Ave, the industrial and big-box strip along the railroad on the
// Elmwood / Parkville side of the Hartford line (town route): Colt's Manufacturing (545 New Park Ave), The Home Depot,
// BJ's Wholesale Club and its gas canopy, Aldi, Raymour & Flanigan with Dollar General, the 1900 brick mill, the
// Cumberland Farms, the two new apartment blocks (2017, 2022), and the old commercial corner by Elmwood station
// (GastroPark and La Pausa, The Corner Pug, Butler Equipment, Kellie Burke Interiors).
//
// Sources: OSM (names, brands and addresses of Colt's w919622482, The Home Depot w186187247, BJ's w186187248 and its
// gas w186187249, Aldi w186187246, Raymour & Flanigan and Dollar General nodes, Cumberland Farms, BiCi Co, GastroPark,
// La Pausa, Small State Provisions, The Corner Pug, Butler Equipment, Kellie Burke Interiors); CT 3D Buildings 2023
// meshes (heights per comment; the Colt plant's bay heights and roof monitors, entrance parapets from the mesh grid);
// CT ECO Ortho_2023 (roof plans, solar arrays, which sides the lots and loading docks are on); CT CAMA (year, storeys,
// wall). No ground photos: wall colours, signs and windows are a best guess.
import { makeEA, EA } from './town-east-kit.js';

const NP_E = [0.86, 0.52], NP_W = [-0.86, -0.52];   // New Park Ave runs SW-NE: its east / west side fronts
const NB_N = [0.45, -0.89], NB_S = [-0.45, 0.89];   // New Britain Ave by Elmwood station runs WNW-ESE

// Colt's Manufacturing Company, 545 New Park Ave (ct23/988446/0; 1969 plant). CT 3D mesh grid: a west range of
// sawtooth / gabled bays (walls ~8.4, ridges 9.4), a high bay to 12.2-13.1 in the middle, a 9.6 strip, a second high
// bay (12.4), an east range of gabled bays on New Park Ave, a 7.3 m south wing and a low west annex.
export function colt(ctx) {
  const K = makeEA(ctx), F = K.axes([0, 0], [1, 0]);
  const wall = '#cbbfa9', z1 = 2655;
  const annex = K.wbox(null, null, 2718, z1), west = K.wbox(2718, null, 2808, z1), hi1 = K.wbox(2808, null, 2880, z1);
  const mid = K.wbox(2880, null, 2898, z1), hi2 = K.wbox(2898, null, 2918, z1), east = K.wbox(2918, null, null, z1), south = K.wbox(null, z1, null, null);
  const all = [annex, west, hi1, mid, hi2, east, south].filter(Boolean);
  const dress = (h, strips) => e => {
    if (e.len < 2) return;
    e.box(-0.05, e.len + 0.05, K.foot, 0.8, -0.2, 0.06, EA.concrete);
    if (e.len > 6) e.bays(0, e.len, 6.0, c => e.box(c - 0.25, c + 0.25, 0.8, h - 0.5, -0.1, 0.12, '#bcae96'));
    for (const [y0, y1] of strips) if (e.len > 6) e.bays(0.8, e.len - 0.8, 6.0, c => e.plane(c - 2.2, c + 2.2, y0, y1, 0.04, EA.glassBlue));
  };
  const part = (r, h, strips, others) => r && K.flatPart(r, h, wall, dress(h, strips), { cap: '#55595f', coping: '#9d9384', others: all.filter(o => o !== r && others.includes(o)) });
  part(annex, 5.0, [[2.6, 3.8]], [west, south]);
  part(west, 8.4, [[4.8, 6.6]], [hi1, south]);
  part(hi1, 12.2, [[5.0, 7.0], [9.0, 11.0]], []);
  part(mid, 9.6, [[5.0, 7.0]], [hi1, hi2]);
  part(hi2, 12.4, [[5.0, 7.0], [9.0, 11.0]], []);
  part(east, 8.4, [[4.8, 6.6]], [hi2]);
  part(south, 7.3, [[3.4, 5.2]], [west, hi1, mid, hi2, east]);
  K.monitors(F, 2719, 2807, -2654, -2561, 8.4, 9.5, 12, { gap: 0.3 });
  K.monitors(F, 2919, 2957, -2654, -2572, 8.4, 9.5, 5, { gap: 0.3 });
  K.rtus(hi1, 12.2, 5, { seed: 31, inset: 4 }); K.rtus(south, 7.3, 4, { seed: 33, inset: 4 });
  // the name on the New Park Ave front of the east range, an office door, loading docks on the south wing
  for (const e of K.edges(east)) if (K.facing(e, [1, 0]) > 0.9 && e.len > 30) {
    // a 1.5 m band with 1.05 m letters (was 0.72 m: broke up past ~35 m from New Park Ave)
    K.sign(e, e.len * 0.5, 6.75, 8.25, "COLT'S MANUFACTURING", { board: '#1d2a44', col: '#e9d9a6', w: 22, textH: 1.05 });
    e.plane(e.len * 0.5 - 2, e.len * 0.5 + 2, 0.05, 2.8, 0.06, EA.glassDark); e.box(e.len * 0.5 - 3, e.len * 0.5 + 3, 2.9, 3.2, 0, 2.0, '#1d2a44');
  }
  for (const e of K.edges(south)) if (K.facing(e, [0, 1]) > 0.9 && e.len > 30) e.bays(4, e.len - 4, 8, c => { e.box(c - 1.6, c + 1.6, 0, 3.4, -0.1, 0.08, '#5d646b'); e.box(c - 2, c + 2, 3.5, 3.7, 0, 1.5, '#5d646b'); });
  K.pylon(2972, 2600, Math.PI / 2, { w: 3.0, legs: 1.6, frame: '#cbbfa9', cap: '#1d2a44', panels: [['COLT', '#1d2a44', '#e9d9a6', 1.0], ['545', EA.white, '#1d2a44', 0.6]] });
  return K.mesh();
}

// The Home Depot, 503 New Park Ave (ct23/856375/0; 1996). CT 3D: flat 8.2-8.5, entrance parapets to 10.3 on the east
// (lot) front, the garden centre at the south end at 5.5-7.5. Concrete block, the orange band and name.
export function homeDepot(ctx) {
  const K = makeEA(ctx);
  const main = K.wbox(null, null, null, 2386), garden = K.wbox(null, 2386, null, null);
  const E = K.store(main, { h: 8.4, front: [1, 0], parapet: 8.9, wall: '#d4cdbf', trim: '#8a8580', shop: 3.0, bay: 4.0, rtu: 10, seed: 41, minFront: 40, signs: [], backCol: '#cfc7b8' });
  for (const e of E) if (K.facing(e, [1, 0]) > 0.9) e.box(-0.1, e.len + 0.1, 6.8, 7.4, -0.2, 0.15, EA.hdOrange);
  K.entryAt(E, 2846, 2363, 18, 10.4, { d: 1.6, col: '#d4cdbf', band: EA.hdOrange, glassH: 3.6 });
  K.entryAt(E, 2862, 2288, 16, 10.0, { d: 1.6, col: '#d4cdbf', band: EA.hdOrange, name: 'PRO', textCol: EA.hdOrange, textH: 1.4, glassH: 3.6 });
  for (const e of E) { const w = K.wallAt([e], 2846, 2363); if (w) K.sign(e, w.s, 6.9, 8.1, 'THE HOME DEPOT', { board: EA.hdOrange, col: EA.white, w: 12, d: 1.8 }); }
  if (garden) {
    K.store(garden, { h: 5.8, front: [1, 0], wall: '#dcd8cf', trim: EA.hdOrange, shop: 4.6, bay: 3.0, rtu: 0, minFront: 8, sideShop: true, glass: '#7c8a86', mullion: '#cfd3cf',
      signs: E2 => E2.len > 15 ? [[0.5, 'GARDEN CENTER', EA.hdOrange, EA.white, 7]] : [], signY: 4.75, signH: 0.8, others: [main] });
  }
  return K.mesh();
}

// BJ's Wholesale Club, 507 New Park Ave (ct23/988411/0; 1996). CT 3D flat 8.3-8.4, the entrance parapet to 10.1 at
// the north-west corner; solar arrays over most of the roof (2023 ortho).
export function bjs(ctx) {
  const K = makeEA(ctx), F = K.axes([0, 0], [1, 0]);
  const E = K.store(K.ring, { h: 8.3, front: [0, -1], parapet: 8.8, wall: '#c9c2b5', trim: '#5b5d61', shop: 3.0, bay: 4.0, rtu: 6, seed: 43, minFront: 25, signs: [], backCol: '#c3bcae' });
  K.entryAt(E, 2810, 2443.2, 20, 10.1, { d: 1.6, col: '#d9d3c7', band: EA.bjRed, name: "BJ'S", textCol: EA.bjRed, textH: 1.6, glassH: 3.6 });
  for (const e of E) if (K.facing(e, [0, -1]) > 0.9 && e.len > 80) K.sign(e, e.len * 0.5, 5.4, 6.8, "BJ'S WHOLESALE CLUB", { board: null, col: EA.bjRed, w: 22, d: 0.2 });
  for (const e of E) if (K.facing(e, [1, 0]) > 0.9 && e.len > 40) K.sign(e, e.len * 0.5, 5.4, 6.8, "BJ'S", { board: null, col: EA.bjRed, w: 6, d: 0.2 });
  // solar rows: dark panels tilted south, between the rooftop units
  for (let x = 2812; x < 2922; x += 22) for (let z = 2466; z < 2526; z += 6.5) {
    const [px, pz] = [x + 9, z]; if (!K.inside(px, pz, K.ring)) continue;
    K.box(px, 8.75, pz, 18, 0.12, 3.6, '#2b3445', 0); K.box(px, 8.35, pz + 1.4, 18, 0.4, 0.2, '#6c7078', 0);
  }
  return K.mesh();
}
// BJ's gas (ct23/980368/0): a diamond canopy at 4.7 over four pump islands.
export function bjsGas(ctx) {
  const K = makeEA(ctx);
  const posts = [], islands = [];
  for (const [x, z] of [[3013, 2565], [3019, 2571], [3025, 2577], [3015, 2575], [3009, 2569], [3021, 2559]]) posts.push([x, z]);
  for (const [x, z] of [[3011, 2567], [3017, 2573], [3023, 2567], [3017, 2561]]) islands.push([x, z, Math.PI / 4, 4]);
  K.canopy(K.ring, 4.7, { fh: 0.9, fascia: EA.white, stripes: [[EA.bjRed, 0.3]], posts: [], islands });
  for (const [x, z] of [[3012, 2566], [3022, 2566], [3017, 2571], [3017, 2561]]) { const g = K.gy(x, z); K.box(x, g - 0.3, z, 0.5, 4.7 - 0.9 - g + 0.3, 0.5, EA.white); }
  for (const e of K.edges()) if (e.len > 12) K.text(e, e.len / 2, 4.0, "BJ'S GAS", { h: 0.5, col: EA.bjRed, d: 0.06 });
  return K.mesh();
}

// Aldi, 511 New Park Ave (ct23/980369/0; 1996 building). CT 3D flat 5.6, front parapet 7.2 on the lot side (east).
export function aldi(ctx) {
  const K = makeEA(ctx);
  const E = K.store(K.ring, { h: 5.6, front: NP_E, parapet: 7.0, wall: '#d7d0c3', trim: '#6c6a66', shop: 3.2, bay: 3.0, rtu: 4, seed: 45, minFront: 12, sideShop: true, signs: [] });
  for (const e of E) if (K.facing(e, NP_E) > 0.9 && e.len > 20) {
    e.box(e.len * 0.5 - 3.4, e.len * 0.5 + 3.4, 4.3, 6.6, 0, 0.3, EA.aldiBlue);
    K.text(e, e.len * 0.5, 4.75, 'ALDI', { h: 1.3, col: EA.white, d: 0.32 });
    for (const [k, col] of [[0, EA.aldiOrange], [1, '#e3241b'], [2, '#5fb3e3']]) e.box(e.len * 0.5 - 3.4, e.len * 0.5 + 3.4, 4.3 + k * 0.12, 4.38 + k * 0.12, 0.3, 0.33, col);
  }
  return K.mesh();
}

// Raymour & Flanigan and Dollar General, 490 New Park Ave (ct23/980398/0; 1998). CT 3D: flat 4.6-4.7 with an
// entrance tower to 10.9 on the New Park Ave (west) front; the south bay (Dollar General) at 7.5.
export function raymour(ctx) {
  const K = makeEA(ctx);
  const dg = K.wbox(null, 2526, 3268, null), north = K.wbox(null, null, null, 2526), se = K.wbox(3268, 2526, null, null);
  const parts = [dg, north, se].filter(Boolean);
  const E = K.store(north, { h: 4.8, front: NP_W, parapet: 5.6, wall: '#d6ccba', trim: EA.raymour, shop: 3.0, bay: 3.2, rtu: 8, seed: 47, minFront: 25, signs: [], others: parts.filter(p => p !== north) });
  K.entryAt(E, 3280, 2459, 16, 10.9, { d: 1.2, col: '#e2dacb', band: EA.raymour, name: 'RAYMOUR & FLANIGAN', textCol: EA.raymour, textH: 0.75, glassH: 3.6 });
  K.store(se, { h: 4.6, front: NP_W, wall: '#d6ccba', trim: '#8a8580', shop: 3.0, minFront: 30, signs: [], others: [dg] });
  K.store(dg, { h: 7.5, front: NP_W, parapet: 8.0, wall: '#d6ccba', trim: '#2a2a2a', shop: 3.0, bay: 3.0, rtu: 2, seed: 49, minFront: 8, sideShop: true,
    signs: E2 => E2.len > 12 ? [[0.5, 'DOLLAR GENERAL', EA.dgYellow, '#1b1b1b', 9]] : [], signY: 4.6, signH: 1.1 });
  return K.mesh();
}

// 1968 two-storey commercial building north of Raymour & Flanigan (ct23/980397/0; concrete). CT 3D flat 6.5, a
// raised strip to 8.1 on the New Park Ave front. White roof, stepped back wall (a row of loading bays).
export function np1968(ctx) {
  const K = makeEA(ctx);
  const E = K.store(K.ring, { h: 6.5, front: NP_W, parapet: 7.6, wall: '#d9d4c8', trim: '#3f5a74', shop: 3.0, bay: 3.4, rtu: 5, seed: 51, minFront: 25, signs: [] });
  for (const e of E) if (K.facing(e, NP_W) > 0.9 && e.len > 25) K.winRows(e, 1, e.len - 1, [[4.0, 5.8]], { bay: 3.4, w: 2.4, muntin: false });
  return K.mesh();
}

// brick mill building on New Park Ave by Flatbush Ave (ct23/980417/0; 1900, brick, 2 storeys). CT 3D flat 7.2,
// monitors / stair heads to 10.4. Red brick, tall segmental windows, a corbelled cornice.
export function mill1900(ctx) {
  const K = makeEA(ctx);
  const E = K.block(K.ring, 7.2, { wall: EA.brickDark, coping: '#6c3328', cap: '#4a4a50', n: 2, bay: 3.4, w: 1.5, base: 0.6, trim: '#8f8a80' });
  for (const e of E) if (e.len > 4) { e.box(-0.1, e.len + 0.1, 6.5, 6.75, -0.2, 0.22, '#8a3e30'); e.box(-0.05, e.len + 0.05, 3.5, 3.65, -0.1, 0.1, '#8a3e30'); }
  K.rtus(K.ring, 7.2, 3, { seed: 53, inset: 4, size: [3, 3], col: '#7a3b2e' });
  return K.mesh();
}

// Cumberland Farms, 471 New Park Ave (ct23/980415/0). CT 3D 6.3, a mixed roof: a convenience store with a hipped
// front. Red and white.
export function cumberland(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 4.4, front: NP_E, wall: '#ece7de', trim: EA.cumbRed, shop: 2.8, bay: 2.6, minFront: 8, sideShop: true, signs: [] });
  K.hip(K.insetRing(K.ring, -0.5), 4.2, 6.3, 2.0, '#7d7f86', EA.membraneDark);
  for (const e of K.edges()) if (K.facing(e, NP_E) > 0.5 && e.len > 20) K.sign(e, e.len / 2, 3.1, 3.9, 'CUMBERLAND FARMS', { board: EA.cumbRed, col: EA.white, w: 9 });
  return K.mesh();
}

// 616 New Park Ave apartments (ct23/856379/0; 2017, four storeys) with BiCi Co. on the ground floor. CT 3D flat 15.6.
export function np616(ctx) {
  const K = makeEA(ctx);
  const E = K.block(K.ring, 15.4, { wall: '#9aa0a3', coping: '#3c4045', cap: EA.membraneDark, windows: false, base: 0.6, trim: '#3c4045' });
  const rows = K.storeys(4, 14.8, 0.3);
  for (const e of E) {
    if (e.len < 3) continue;
    // brick ground floor above the base band, its windows and the shopfront on the brick face (the brick box stood
    // 0-3 cm from the base band, the window surrounds and the shop glass, and z-fought)
    e.box(-0.04, e.len + 0.04, 0.6, 4.0, -0.2, 0.08, EA.brickBrown);
    e.box(-0.1, e.len + 0.1, 4.0, 4.25, -0.2, 0.18, '#3c4045');
    const shop = K.facing(e, NP_W) > 0.8 && e.len > 20;
    if (shop) { K.shopfront(e, 2, e.len * 0.45, { h: 3.4, bay: 3, d: 0.11 }); K.sign(e, e.len * 0.3, 3.45, 4.0, 'BICI CO', { board: '#3c4045', col: '#f0c64a', w: 4 }); }
    K.winRows(e, shop ? e.len * 0.45 + 0.6 : 0.8, e.len - 0.8, rows.slice(0, 1), { bay: 3.0, w: 1.5, muntin: false, d: 0.08 });
    K.winRows(e, 0.8, e.len - 0.8, rows.slice(1), { bay: 3.0, w: 1.5, muntin: false });
  }
  return K.mesh();
}
// 2022 apartments on New Park Ave (ct23/980495/0; four storeys). CT 3D flat 15.3, stair heads 16.6. Light grey and
// white panels, dark window bands.
export function np2022(ctx) {
  const K = makeEA(ctx);
  const E = K.block(K.ring, 15.2, { wall: '#e2e0da', coping: '#5a5f66', cap: EA.membrane, n: 4, bay: 2.8, w: 1.6, base: 0.6, trim: '#5a5f66' });
  for (const e of E) if (e.len > 6) e.bays(0, e.len, 9, (c, bw, i) => { if (i % 2) e.box(c - bw / 2, c + bw / 2, 0.6, 15.2, -0.1, 0.17, '#7c8691'); });   // (6 cm clear of the window glass behind)
  for (const e of E) if (K.facing(e, NP_W) > 0.8 && e.len > 30) { e.plane(e.len / 2 - 2, e.len / 2 + 2, 0.05, 3.0, 0.23, EA.glassDark); e.box(e.len / 2 - 3, e.len / 2 + 3, 3.1, 3.4, 0, 2.0, '#5a5f66'); }
  return K.mesh();
}

// ---- the old commercial corner by Elmwood station (New Park Ave at New Britain Ave) --------------------------------

// GastroPark / La Pausa Coffee / Small State Provisions, 637 New Park Ave (ct23/729477/0; 1940, 1 storey). CT 3D
// gabled, eave 3.6, ridge 7.2, the gable end on New Park Ave. A food-truck park's indoor hall.
export function gastroPark(ctx) {
  const K = makeEA(ctx);
  const R = K.rot([2606.3, 3386.3], [0.9, 0.44]);
  K.houseParts(R.F, [{ t0: R.t0, t1: R.t1, s0: R.s0, s1: R.s1, eave: 3.8, ridge: 7.2, roof: 'gable-t' }],
    { wall: '#2f3438', roofCol: '#4d5560', trim: '#d9c9a2', storeys: 1, front: [0.9, 0.44], bay: 3.4, winW: 1.6, base: EA.concrete, portico: false });
  for (const e of K.edges(K.rect(R.F, R.t0, R.t1, R.s0, R.s1))) if (K.facing(e, [0.9, 0.44]) > 0.9) {
    K.sign(e, e.len / 2, 3.95, 4.8, 'GASTROPARK', { board: '#d9c9a2', col: '#2f3438', w: 6 });
    e.plane(e.len / 2 - 1.5, e.len / 2 + 1.5, 0.05, 3.0, 0.1, EA.glass);
  } else if (K.facing(e, [-0.44, 0.9]) > 0.9 && e.len > 20) K.sign(e, e.len * 0.7, 2.2, 2.9, 'LA PAUSA COFFEE', { board: '#d9c9a2', col: '#5a3a28', w: 6 });
  return K.mesh();
}
// 641 New Park Ave (ct23/729476/0; 1940, wood, 1 storey): salons and a hookah shop. CT 3D gabled, eave 4.4, ridge 7.1.
export function np641(ctx) {
  const K = makeEA(ctx);
  const R = K.rot([2671.5, 3411.3], [0.9, 0.44]);
  K.houseParts(R.F, [{ t0: R.t0, t1: R.t1, s0: R.s0, s1: R.s1, eave: 4.2, ridge: 7.1, roof: 'gable-s' }],
    { wall: '#d8cdb5', roofCol: '#5f6670', trim: EA.white, storeys: 1, front: [0.9, 0.44], bay: 3.0, winW: 1.4, base: EA.concrete, portico: false });
  for (const e of K.edges(K.rect(R.F, R.t0, R.t1, R.s0, R.s1))) if (K.facing(e, [0.9, 0.44]) > 0.9) K.shopfront(e, 1.0, e.len - 1.0, { h: 2.8, bay: 3 });
  return K.mesh();
}
// Butler Equipment, 631 New Park Ave (ct23/730235/0; 1937). CT 3D flat 5.0, white roof; a yard of mowers around it.
export function butler(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 5.0, front: NP_E, parapet: 5.6, wall: '#d7d2c6', trim: '#2f5b38', shop: 3.0, bay: 3.2, rtu: 2, seed: 55, minFront: 8, sideShop: true,
    signs: E => E.len > 15 ? [[0.5, 'BUTLER EQUIPMENT', '#2f5b38', EA.white, 9]] : [], signY: 3.6, signH: 0.9 });
  return K.mesh();
}
// The Corner Pug (ct23/856386/0; 1925, brick, a tall single storey). CT 3D flat 8.0. Shopfronts on New Britain Ave
// and on the New Park Ave corner.
export function cornerPug(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 7.4, front: NB_S, parapet: 8.0, wall: EA.brick, trim: '#e6d9c2', shop: 3.4, bay: 3.0, rtu: 2, seed: 57, minFront: 8, sideShop: true, awning: '#2a3a2e',
    signs: E => E.len > 15 ? [[0.35, 'THE CORNER PUG', '#1f2a22', '#e8c36a', 7]] : [], signY: 4.4, signH: 0.9 });
  return K.mesh();
}
// Kellie Burke Interiors (ct23/729635/0; 1885, brick, 1 storey, an old industrial building). CT 3D 6.0, a mixed roof
// (sawtooth / gabled bays to 7.7).
export function kellieBurke(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 6.0, front: NB_N, parapet: 6.6, wall: '#8f4a38', trim: '#e4d8c4', shop: 3.2, bay: 3.0, rtu: 1, seed: 59, minFront: 10, glass: '#3f4a52',
    signs: E => E.len > 20 ? [[0.5, 'KELLIE BURKE INTERIORS', EA.white, '#2d2d33', 11]] : [], signY: 4.0, signH: 0.9 });
  return K.mesh();
}
// two-storey gabled commercial building on New Britain Ave by the station (ct23/729636/0; 1946). CT 3D gabled, eave
// 6.5, ridge 9.4 (pitch 34), the ridge along the street.
export function np1946(ctx) {
  const K = makeEA(ctx);
  const R = K.rot([2569.0, 3505.6], [0.89, 0.45]);
  K.houseParts(R.F, [{ t0: R.t0, t1: R.t1, s0: R.s0, s1: R.s1, eave: 6.3, ridge: 9.4, roof: 'gable-t' }],
    { wall: '#e3ddd0', roofCol: '#9da1a8', trim: '#5a5f66', storeys: 2, front: NB_S, bay: 3.0, winW: 1.2, base: EA.concrete, portico: false });
  for (const e of K.edges(K.rect(R.F, R.t0, R.t1, R.s0, R.s1))) if (K.facing(e, NB_S) > 0.9) K.shopfront(e, 1.5, e.len - 1.5, { h: 2.8, bay: 3 });
  return K.mesh();
}
