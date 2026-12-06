// landmarks/town-elmwood-shops.js: the commercial buildings of Elmwood center on New Britain Ave (town route), from
// 1145 (Quaker Ln S side, west) to 1072 (east of St. Brigid): the CVS, Jerry's Artorama, the Webster Bank branch,
// the Pepe's / Hungry Crab / Zaytoon plaza, the Dollar Tree block on Quaker Lane South, and the smaller shops.
//
// Sources: OSM (names and address points: CVS w186051130 1099; Jerry's Artorama 1107-1109; WebsterBank node by 1119;
// Frank Pepe 1148, The Hungry Crab and Subway 1144, Zaytoon 1126; Dollar Tree 940 Quaker Ln S; Domino's 1143);
// CT 3D Buildings 2023 roof meshes (heights above the record's ground, per 3 m cell, in each comment); CT ECO
// Ortho_2023 (roof plans, colours, which side the lots and doors are on); CT CAMA assessor (year, walls). No ground
// photos of these: the walls, signs and colours are a best guess from the type, the year and the roofs.
import { makeSM, SM } from './town-smain-kit.js';

const NB_N = [-0.43, 0.9], NB_S = [0.43, -0.9];       // New Britain Ave here runs ~ESE: north-side fronts face SSW, south-side NNE

// CVS Pharmacy, 1099 New Britain Ave (ct23/729659/0; 1948, remodelled). CT 3D: flat 4.6-4.9, a front parapet to
// ~5.4 on the west / Newington Rd corner. Big pink-beige box (it shows behind the Elmwood Community Church in the
// Commons photo), red letters, the entrance on the corner by the lot.
export function cvsElmwood(ctx) {
  const K = makeSM(ctx);
  K.store(K.ring, { h: 4.9, front: NB_S, parapet: 6.0, wall: '#d7b8a0', trim: '#e9dccb', shop: 3.0, sideShop: true, rtu: 4, seed: 3,
    signs: [[0.5, 'CVS PHARMACY', null, SM.cvsRed, 9]], signH: 1.1, signY: 3.9 });
  return K.mesh();
}

// Jerry's Artorama, 1107-1109 New Britain Ave (ct23/729673/0; 1940). CT 3D: the front range 4.4-4.7, an east block
// 8.0, a tall brick box 11.2-12.2 inside it (a stage house: this reads as the old Elmwood theatre), a rear 3.5.
export function jerrys(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([2160, 3350], [0.9, 0.43]);
  const tE = R.tAt(2189, 3366), sT0 = R.sAt(2186, 3381), sT1 = R.sAt(2196, 3369);
  const west = R.part(-1e4, tE), east = R.part(tE, 1e4, R.sAt(2200, 3382), 1e4), rear = R.part(tE, 1e4, -1e4, R.sAt(2200, 3382));
  const tower = K.rect(R.F, R.tAt(2186, 3372), R.tAt(2196, 3375), sT0, sT1);
  const parts = [west, east, rear].filter(Boolean);
  K.store(west, { h: 4.7, front: NB_S, parapet: 5.8, wall: '#e2dccf', trim: '#f1ede4', others: parts.filter(p => p !== west), rtu: 3, seed: 7,
    signs: [[0.4, "JERRY'S ARTORAMA", '#1f3e6e', SM.white, 12]], awning: '#2f5d8a' });
  K.store(east, { h: 8.0, front: NB_S, wall: SM.brickBrown, trim: SM.lime, others: parts.filter(p => p !== east), signs: [], dress: (E, k) => { if (k === 'front') K.winRows(E, 1, E.len - 1, [[5.0, 6.8]], { bay: 3, w: 1.2 }); } });
  K.store(rear, { h: 3.5, front: [0, -1], wall: SM.block, others: parts.filter(p => p !== rear), signs: [] });
  K.flat(tower, 11.8, SM.brickBrown, { cap: SM.roofDark, coping: SM.lime });
  return K.mesh();
}

// Webster Bank, New Britain Ave at Quaker Lane South (ct23/730274/0; 1949, stone walls). CT 3D: flat 4.5-4.8 with
// small raised parts to 6.0 (a clerestory / sign box). Fieldstone walls, a drive-through on the side.
export function websterBank(ctx) {
  const K = makeSM(ctx);
  K.store(K.ring, { h: 4.8, front: [-0.17, 0.98], parapet: 5.6, wall: '#9d958b', trim: '#e6e1d6', shop: 2.9, bay: 2.4, rtu: 1, seed: 2,
    signs: [[0.5, 'WEBSTER BANK', null, '#1d4f91', 8]], signH: 0.75, backCol: '#9d958b',
    dress: (E, k) => { if (k === 'back' && E.len > 3) E.bays(0.6, E.len - 0.6, 1.4, (c, bw, i) => E.box(c - bw / 2 + 0.05, c + bw / 2 - 0.05, 0.6 + (i % 2) * 0.2, 4.4, -0.05, 0.05, i % 3 ? '#a69d92' : '#8f877d')); } });
  return K.mesh();
}

// 1100 New Britain Ave (ct23/730299/0; 1966 office): hipped roof 7.7 over ~5 eaves, an L plan. Brick, a brown roof.
export function nb1100(ctx) {
  const K = makeSM(ctx);
  K.prism(K.ring, K.foot, 4.9, '#b77a5a');
  K.hip(K.insetRing(K.ring, -0.5), 4.7, 7.8, 5.2, '#7a5f52');
  for (const E of K.edges()) {
    if (E.len < 1) continue;
    E.box(-0.05, E.len + 0.05, K.foot, 0.6, -0.2, 0.05, SM.concrete);
    if (E.len > 3) K.winRows(E, 0.8, E.len - 0.8, [[1.2, 3.6]], { bay: 2.8, w: 1.6, muntin: false });
    if (K.facing(E, NB_N) > 0.7 && E.len > 8) { E.plane(E.len / 2 - 0.9, E.len / 2 + 0.9, 0, 2.6, 0.06, SM.glassDark); E.box(E.len / 2 - 1.5, E.len / 2 + 1.5, 2.7, 2.9, 0, 1.4, SM.white); }
  }
  return K.mesh();
}

// The plaza at 1126-1148 New Britain Ave (ct23/857559/0; 1946, brick): Frank Pepe Pizzeria Napoletana and The Hungry
// Crab / Subway on the west wing, Zaytoon at the east end, shops between round the court. CT 3D: the west wing 5.0-
// 5.2 with fronts raised to 6.4-7.1; the back range 4.1-4.3; the east wing 5.1 with an 8.8-9.7 block at its back.
export function pepesPlaza(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([1950, 3270], [1, 0.01]);
  const tW = R.tAt(1996, 3250), tE = R.tAt(2035, 3250), sCourt = R.sAt(2000, 3251.5);
  const west = R.part(-1e4, tW), east = R.part(tE, 1e4, sCourt - 0.01, 1e4), back = R.part(tW, tE, sCourt, 1e4);
  const eastS = R.part(tE, 1e4, -1e4, sCourt);
  const tall = K.rect(R.F, R.tAt(2079, 3228), R.tAt(2090, 3228), R.sAt(2079, 3237), R.sAt(2079, 3228.5));
  const parts = [west, east, back, eastS].filter(Boolean), oth = p => parts.filter(q => q !== p);
  const names = (x) => x < 1972 ? ['FRANK PEPE', '#f3efe6', '#b3262b'] : x < 1996 ? ['THE HUNGRY CRAB', '#1f4f7a', SM.white] : x < 2060 ? ['', '#6a4a3a', SM.white] : ['ZAYTOON', '#2e5d47', '#f2e6c8'];
  const signs = E => {
    const out = [];
    E.bays(0.6, E.len - 0.6, 11, (c) => { const [x] = E.at(c); const [str, board, col] = names(x); out.push([1 - c / E.len, str, board, col, Math.min(9, E.len * 0.8)]); });
    return out;
  };
  K.store(west, { h: 5.2, front: [0, 1], parapet: 6.8, wall: SM.brick, trim: SM.lime, others: oth(west), signs, sideShop: true, rtu: 3, seed: 11, awning: '#3c3a36' });
  K.store(eastS, { h: 5.1, front: [0, 1], parapet: 6.4, wall: SM.brick, trim: SM.lime, others: oth(eastS), signs, sideShop: true, rtu: 2, seed: 12 });
  K.store(back, { h: 4.3, front: [0, 1], parapet: 6.5, wall: SM.brick, trim: SM.lime, others: oth(back), signs: [[0.3, 'SUBWAY', '#1f5c35', '#f6d23a', 4], [0.7, '', '#5b4636', SM.white, 6]], rtu: 2, seed: 13 });
  K.store(east, { h: 5.1, front: [-1, 0], parapet: 6.3, wall: SM.brick, trim: SM.lime, others: oth(east), signs, sideShop: true });
  K.flat(tall, 9.2, SM.brickBrown, { cap: SM.roofDark, coping: SM.lime });
  return K.mesh();
}

// 940 Quaker Lane South / 1110 New Britain Ave (ct23/856420/0; 1949, brick): a two-storey block, flat 10.7-11.8,
// with one-storey wings 4.7-5.2 north and south; the Dollar Tree in the ground floor, front to Quaker Lane (west).
export function quakerBlock(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([2200, 3260], [1, 0]);
  const sN = R.sAt(2200, 3237), sS = R.sAt(2200, 3263.5);
  const main = R.part(-1e4, 1e4, sS, sN), north = R.part(-1e4, 1e4, sN, 1e4), south = R.part(-1e4, 1e4, -1e4, sS);
  const parts = [main, north, south].filter(Boolean), oth = p => parts.filter(q => q !== p);
  K.store(main, { h: 11.0, front: [-1, 0], parapet: 11.8, wall: SM.brick, trim: SM.lime, others: oth(main), shop: 3.6, signY: 4.0,
    signs: [[0.5, 'DOLLAR TREE', '#2c7a3a', SM.white, 9]], rtu: 3, seed: 21,
    dress: (E, k) => { if (k !== 'back' || E.len > 8) K.winRows(E, 1.2, E.len - 1.2, [[6.0, 8.6]], { bay: 3.2, w: 1.4 }); E.band(5.2, 5.45, 0.12, SM.lime); } });
  K.store(north, { h: 5.2, front: [-1, 0], parapet: 6.6, wall: SM.brick, trim: SM.lime, others: oth(north), signs: [[0.5, '', SM.navy, SM.white, 6]] });
  K.store(south, { h: 4.8, front: [-1, 0], wall: SM.block, others: oth(south), signs: [[0.5, '', '#6b2d2a', SM.white, 5]] });
  return K.mesh();
}

// 1084 New Britain Ave (w186069310; 1941, brick): a pitched front part to 8.8 over the street, a flat one-storey
// back 5.1. White roof in the ortho.
export function nb1084(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([2376.3, 3393.9], [13.3, 6.7]);
  const sCut = R.sAt(2384, 3409);
  const front = R.part(-1e4, 1e4, sCut, 1e4), back = R.part(-1e4, 1e4, -1e4, sCut);
  if (front) {
    const P = K.frameOf(front, R.F.u);
    K.prism(front, K.foot, 5.4, SM.brick);
    K.hipRect(P.F, P.t0, P.t1, P.s0, P.s1, 5.4, 8.8, '#d9d4cc', 0.35);
    for (const E of K.edges(front)) {
      if (E.len < 2) continue;
      if (K.facing(E, NB_N) > 0.6) { K.shopfront(E, 0.8, E.len - 0.8, { h: 3.3 }); K.sign(E, E.len / 2, 3.7, 4.6, '', { board: '#2d3b55', w: E.len * 0.5 }); }
      else if (K.facing(E, R.F.v) < 0.5) K.winRows(E, 0.8, E.len - 0.8, [[1.3, 3.6]], { bay: 3, w: 1.3 });
    }
  }
  K.store(back, { h: 5.1, front: NB_N, wall: SM.brickBrown, others: [front].filter(Boolean), signs: [] });
  return K.mesh();
}

// 1072 New Britain Ave (ct23/729496/0; 1966): a two-storey hipped office 10.0 (eaves ~6.3) with a flat one-storey
// wing 4.9 on the west.
export function nb1072(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([2472.9, 3428.0], [25.9, 13.4]);
  const tW = R.tAt(2478, 3450);
  const main = R.part(-1e4, 1e4, R.sAt(2478, 3449.5), 1e4), wing = R.part(-1e4, 1e4, -1e4, R.sAt(2478, 3449.5));
  if (main) {
    const P = K.frameOf(main, R.F.u);
    K.prism(main, K.foot, 6.2, '#c9bfae');
    K.hipRect(P.F, P.t0, P.t1, P.s0, P.s1, 6.2, 10.0, '#6d5f5c', 0.45);
    for (const E of K.edges(main)) if (E.len > 3) { K.winRows(E, 0.8, E.len - 0.8, [[0.9, 2.5], [3.6, 5.3]], { bay: 2.8, w: 1.5, muntin: false }); E.band(3.0, 3.2, 0.1, SM.white); }
  }
  K.store(wing, { h: 4.9, front: NB_N, wall: '#c9bfae', others: [main].filter(Boolean), signs: [[0.5, '', '#3b4a63', SM.white, 6]] });
  return K.mesh();
}

// 1121-1123 New Britain Ave (ct23/789547/0; 1939, brick): a two-storey west half 7.4-7.7, a one-storey east half 4.1-
// 4.4 (white roof), shops to the avenue (north).
export function nb1121(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([2085.7, 3329.1], [30.6, 11.1]);
  const tC = R.tAt(2104, 3326);
  const w = R.part(-1e4, tC), e = R.part(tC, 1e4);
  K.store(w, { h: 7.6, front: NB_S, wall: SM.brickBrown, trim: SM.lime, others: [e].filter(Boolean), signs: [[0.5, '', '#6b2d2a', SM.white, 6]],
    dress: (E, k) => { if (k === 'front') K.winRows(E, 0.8, E.len - 0.8, [[5.0, 6.6]], { bay: 2.6, w: 1.1 }); } });
  K.store(e, { h: 4.4, front: NB_S, parapet: 5.0, wall: '#e3ddd1', others: [w].filter(Boolean), signs: [[0.5, '', '#2d4a6b', SM.white, 7]] });
  return K.mesh();
}

// 1141-1143 New Britain Ave (ct23/732619/0; 1951): one-storey shops 4.3-4.9 with a front parapet 5.8-6.1 (Domino's).
export function nb1141(ctx) {
  const K = makeSM(ctx);
  K.store(K.ring, { h: 4.8, front: NB_S, parapet: 6.0, wall: '#dcd3c3', signs: [[0.3, "DOMINO'S", '#1c5ea8', SM.white, 5], [0.75, '', '#7a3b2b', SM.white, 5]], rtu: 1 });
  return K.mesh();
}

// 1145 New Britain Ave (w186070794; 1932, brick): a three-storey block 10.2-10.9 with a one-storey front 7.0.
export function nb1145(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([1926.5, 3325.9], [12.3, -1.8]);
  const s1 = R.sAt(1930, 3328);
  const front = R.part(-1e4, 1e4, s1, 1e4), main = R.part(-1e4, 1e4, -1e4, s1);
  K.store(main, { h: 10.6, front: NB_S, wall: SM.brickOrange, trim: SM.lime, others: [front].filter(Boolean), signs: [],
    dress: (E) => { if (E.len > 3) K.winRows(E, 0.7, E.len - 0.7, [[4.0, 5.8], [7.3, 9.1]], { bay: 2.4, w: 1.0 }); } });
  K.store(front, { h: 4.2, front: NB_S, parapet: 7.0, wall: SM.brickOrange, trim: SM.lime, others: [main].filter(Boolean), signs: [[0.5, '', '#2b2b2f', '#f0d27a', 7]] });
  return K.mesh();
}

// 1077 New Britain Ave (ct23/856389/0; 1950): one-storey shops 4.7-4.9, small rear 4.0; fronts to the avenue (north).
export function nb1077(ctx) {
  const K = makeSM(ctx);
  K.store(K.ring, { h: 4.8, front: NB_S, parapet: 5.6, wall: '#cfc4b0', signs: [[0.3, '', '#8a2f2a', SM.white, 6], [0.75, '', '#304a6a', SM.white, 6]], rtu: 1, seed: 4 });
  return K.mesh();
}
