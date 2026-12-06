// landmarks/town-east-prospect.js: Prospect Ave, the town's east edge with Hartford (town route; only the West
// Hartford side is in the tiles): three of the large 1930s-40s houses of the Prospect Avenue Historic District north
// of Asylum Ave; Prospect Plaza on Kane St (Floor & Decor in the old ShopRite, the strip with Planet Fitness), its
// pads (Bank of America, Starbucks, IHOP) and the Shell at Kane St; and the small commercial buildings and Greater
// Faith church on the run south to New Britain Ave.
//
// Sources: OSM (Bank of America w918084410, Starbucks w918085047, IHOP w918083735, Shell w918083854, addresses on
// Prospect Ave); we-ha.com / press (Floor & Decor opened 2022 at 46 Kane St, the former ShopRite); listings for
// Prospect Plaza (tenants Planet Fitness, Rainbow, Prospect Pizza, New England City Sports); a church directory
// (31 Prospect Ave, Greater Faith Deliverance); CT 3D Buildings 2023 meshes (heights and raised entrance parapets per
// comment); CT ECO Ortho_2023 (roof plans, lot sides, canopy); CT CAMA (year, storeys, wall). No ground photos: which
// tenant sits in which bay of the strip, facade colours and windows are a best guess.
import { makeEA, EA } from './town-east-kit.js';

const KANE_S = [0.31, 0.95], KANE_N = [-0.31, -0.95], EAST = [1, 0];

// a world box as a part of rotated frame R (the box's corners measured in R)
function partOf(R, x0, z0, x1, z1) {
  const T = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => [R.tAt(x, z), R.sAt(x, z)]);
  return { t0: Math.min(...T.map(p => p[0])), t1: Math.max(...T.map(p => p[0])), s0: Math.min(...T.map(p => p[1])), s1: Math.max(...T.map(p => p[1])) };
}

// ---- Prospect Avenue Historic District (west side, Albany Ave to Asylum Ave) -----------------------------------------

// stone house (w913690062; 1931, stone, 2 storeys). CT 3D: steep hipped roof (pitch 50), ridge 11.7, chimneys 12.9.
// A long main block on the street with a rear service wing.
export function prospectStone1931(ctx) {
  const K = makeEA(ctx), R = K.rot([3484.3, -2170.3], [0.1, 0.995]);
  K.houseParts(R.F, [
    { ...partOf(R, 3474.5, -2168.0, 3490.0, -2134.5), eave: 6.0, ridge: 11.7, roof: 'hip' },
    { ...partOf(R, 3478.0, -2136.0, 3497.0, -2131.0), eave: 5.6, ridge: 8.6, roof: 'hip' },
  ], { wall: EA.stoneWarm, roofCol: '#5d4f52', trim: '#e8e1d2', storeys: 2, front: EAST, bay: 3.4, base: EA.stone, shutter: null,
    chimneys: [[3482.5, -2160, 9, 12.9], [3482, -2140, 9, 12.6]] });
  return K.mesh();
}
// stone colonial (ct23/988201/0; 1930, stone, 2.5 storeys). CT 3D gabled, ridge 11.3 (pitch 43); the ridge runs
// with the street.
export function prospectStone1930(ctx) {
  const K = makeEA(ctx), R = K.rot([3488.4, -2236.6], [0.1, 0.995]);
  K.houseParts(R.F, [
    { ...partOf(R, 3484.0, -2236.0, 3494.6, -2195.5), eave: 6.2, ridge: 11.3, roof: 'gable-t' },
    { ...partOf(R, 3482.4, -2205.6, 3485.0, -2198.2), eave: 3.4, ridge: 3.6, roof: 'flat', storeys: 1 },
  ], { wall: EA.stone, roofCol: '#55575f', trim: '#ebe5d8', storeys: 2, front: EAST, bay: 3.2, shutter: '#2c3a34',
    chimneys: [[3489, -2234.5, 8, 12.4]] });
  for (const e of K.edges(K.rect(R.F, ...Object.values(partOf(R, 3484.0, -2236.0, 3494.6, -2195.5))))) if (K.facing(e, EAST) > 0.9) K.dormers(e, 4, e.len - 4, 6.2, 5.2, 5.0, { n: 3, w: 1.5, h: 1.4, col: '#ebe5d8', roof: '#55575f' });
  return K.mesh();
}
// brick colonial (ct23/974906/0; 1948, brick, 2 storeys). CT 3D gabled, ridge 10.0 (pitch 27): a long main block on
// the street, a hyphen and a garage wing to the north, a short wing to the east.
export function prospectBrick1948(ctx) {
  const K = makeEA(ctx), R = K.rot([3492.1, -2357.6], [0.1, 0.995]);
  K.houseParts(R.F, [
    { ...partOf(R, 3479.0, -2346.5, 3495.4, -2321.8), eave: 5.6, ridge: 10.0, roof: 'gable-t' },
    { ...partOf(R, 3480.0, -2356.6, 3493.4, -2346.4), eave: 3.6, ridge: 6.4, roof: 'gable-t', storeys: 1 },
    { ...partOf(R, 3474.5, -2322.0, 3494.8, -2311.0), eave: 3.4, ridge: 6.6, roof: 'gable-s', storeys: 1 },
    { ...partOf(R, 3495.0, -2329.5, 3506.5, -2323.8), eave: 3.4, ridge: 6.0, roof: 'gable-s', storeys: 1 },
  ], { wall: EA.brick, roofCol: '#5d6a72', trim: EA.white, storeys: 2, front: EAST, bay: 3.0, shutter: '#283632',
    chimneys: [[3487, -2340, 8, 11.0]] });
  return K.mesh();
}

// ---- Prospect Plaza, Kane St --------------------------------------------------------------------------------------

// Floor & Decor, 46 Kane St (ct23/978775/0; 1971 ShopRite, reopened 2022). CT 3D: flat 5.7-6.0, rooftop units to
// 7.3, the entrance parapet on the south (lot) front to 10.9 between x 3452 and 3476.
export function floorDecor(ctx) {
  const K = makeEA(ctx);
  const E = K.store(K.ring, { h: 6.0, front: [0, 1], parapet: 6.8, wall: '#d8d0c2', trim: '#8d8f93', shop: 3.0, bay: 4.0, rtu: 10, seed: 21,
    signs: [], minFront: 30, backCol: '#cfc6b6' });
  for (const e of E) if (K.facing(e, [0, 1]) > 0.9 && e.len > 30) {
    const s0 = e.len - (3476 - Math.min(e.ax, e.bx)), w = 24;
    const sa = Math.max(1, Math.min(e.len - w - 1, s0));
    K.entry(e, sa, sa + w, 10.9, { d: 1.4, col: '#ece8df', band: '#2b2d31', name: 'FLOOR & DECOR', textCol: EA.floorDecor, textH: 1.6, glassH: 3.4 });
  }
  K.pylon(3492, 1050, 0, { w: 4.2, legs: 2.4, frame: '#d8d0c2', cap: '#3a3c40', panels: [['PROSPECT PLAZA', EA.navy, EA.white, 0.8], ['FLOOR & DECOR', EA.white, EA.floorDecor, 0.9], ['PLANET FITNESS', EA.white, EA.planetPurple, 0.8], ['RAINBOW', EA.white, '#d1167a', 0.8]] });
  return K.mesh();
}

// Prospect Plaza strip (ct23/988372/0; 1971). CT 3D: the west half flat 6.0-6.2, the east half 4.7-5.0, raised
// entrance parapets to 9.2 at the east end, at the jog and at the west end. Tenants (listings): Planet Fitness,
// Rainbow, Prospect Pizza, New England City Sports; which bay is which is a guess.
export function prospectStrip(ctx) {
  const K = makeEA(ctx);
  const west = K.wbox(null, null, 3333, null), east = K.wbox(3333, null, null, null);
  const signsE = E => E.len > 60 ? [[0.12, 'PROSPECT PIZZA', '#2b2a2c', '#f2d27a'], [0.42, 'RAINBOW', EA.white, '#d1167a'], [0.68, 'NAILS', '#2b2a2c', EA.white]] : [];
  const EE = K.store(east, { h: 4.9, front: KANE_S, parapet: 5.8, wall: '#d6cbb8', trim: '#6a5546', shop: 3.0, bay: 3.0, rtu: 6, seed: 5, minFront: 20,
    awning: '#6a5546', signs: signsE, signY: 3.7, signH: 0.9, others: [west] });
  const EW = K.store(west, { h: 6.1, front: KANE_S, parapet: 6.8, wall: '#d6cbb8', trim: '#6a5546', shop: 3.2, bay: 3.0, rtu: 6, seed: 7, minFront: 20,
    awning: '#6a5546', signs: [], signY: 4.0, signH: 1.0 });
  for (const e of EE) if (K.facing(e, KANE_S) > 0.9 && e.len > 60) K.entry(e, 0.5, 12.5, 9.2, { d: 1.0, col: '#e7dfd0', band: '#6a5546', name: 'CITY SPORTS', textCol: '#1d3d7a', textH: 1.0 });
  for (const e of EW) if (K.facing(e, KANE_S) > 0.9 && e.len > 40) {
    K.entry(e, 0.5, 12, 9.2, { d: 1.0, col: '#e7dfd0', band: '#6a5546', name: 'RAINBOW', textCol: '#d1167a', textH: 1.1 });
    K.entry(e, e.len - 12.5, e.len - 0.3, 9.2, { d: 1.0, col: '#e7dfd0', band: EA.planetPurple, name: 'PLANET FITNESS', textCol: EA.planetPurple, textH: 0.9 });
  }
  return K.mesh();
}

// Bank of America, 18 Kane St (ct23/978769/0; 1971 pad). CT 3D flat 4.8, parapet 6.3. Brick-red base, white band.
export function kaneBofA(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 4.8, front: KANE_S, parapet: 6.0, wall: '#a5674f', trim: EA.white, shop: 2.9, bay: 2.6, rtu: 2, seed: 3, minFront: 6, sideShop: true,
    signs: E => E.len > 12 ? [[0.5, 'BANK OF AMERICA', EA.white, EA.bofaNavy, 8]] : [], signY: 3.5, signH: 0.8 });
  return K.mesh();
}

// Starbucks, 25 Kane St (ct23/978764/0; 1985, with drive-through). CT 3D flat 6.3, front parapet 7.3. Faces Kane St
// (north); the drive-through window on the east side.
export function kaneStarbucks(ctx) {
  const K = makeEA(ctx);
  const E = K.store(K.ring, { h: 6.0, front: KANE_N, parapet: 7.2, wall: '#cfc3ad', trim: '#3c3a37', shop: 3.0, bay: 2.4, rtu: 2, seed: 9, minFront: 6, sideShop: true,
    awning: EA.starbucks, signs: E => E.len > 10 ? [[0.5, 'STARBUCKS', null, EA.starbucks, 6]] : [], signY: 4.4, signH: 1.0 });
  for (const e of E) if (K.facing(e, [0.95, -0.31]) > 0.8 && e.len > 10) { e.plane(e.len * 0.4 - 0.8, e.len * 0.4 + 0.8, 1.0, 2.2, 0.05, EA.glassDark); e.box(e.len * 0.4 - 1.4, e.len * 0.4 + 1.4, 2.6, 2.85, 0, 1.2, EA.starbucks); }
  return K.mesh();
}

// IHOP, 61 Kane St (ct23/978803/0; 1979). CT 3D flat 5.6, front parapet 7.4: the blue mansard band of the chain's
// 1970s-80s buildings, cream stucco walls.
export function kaneIhop(ctx) {
  const K = makeEA(ctx);
  const E = K.store(K.ring, { h: 5.0, front: KANE_N, wall: '#e6dcc4', trim: EA.white, shop: 2.6, bay: 2.2, rtu: 2, seed: 4, minFront: 5, sideShop: true, signs: [] });
  K.hip(K.insetRing(K.ring, -0.6), 4.6, 6.6, 1.0, EA.ihopBlue, EA.membraneDark);
  for (const e of E) if (K.facing(e, KANE_N) > 0.7 && e.len > 12) K.text(e, e.len / 2, 3.0, 'IHOP', { h: 1.0, col: EA.ihopBlue, d: 0.15 });
  K.pylon(3283, 1282, 1.25, { w: 2.6, legs: 3.0, frame: EA.white, cap: EA.ihopBlue, panels: [['IHOP', EA.ihopBlue, EA.white, 1.1]] });
  return K.mesh();
}

// 110 Kane St (w918085079; 1989, one storey). CT 3D flat 5.0. A small office / shop pad.
export function kane110(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 4.6, front: KANE_N, parapet: 5.3, wall: '#c9b9a3', trim: '#6b6258', shop: 2.8, bay: 2.8, rtu: 2, seed: 2, minFront: 6, awning: '#3d5468', signs: [] });
  return K.mesh();
}

// Shell, 195 Prospect Ave (ct23/978765/0 is the canopy: 5.4 m, 13 x 33 m over three pump islands; ct23/988379/0 the
// food mart, 4.3 m). White canopy with the red and yellow band, the pylon on Prospect Ave.
export function shellCanopy(ctx) {
  const K = makeEA(ctx);
  const posts = [], islands = [];
  for (const z of [1221, 1232, 1243]) { posts.push([3472.5, z], [3479.5, z]); islands.push([3476, z, Math.PI / 2, 5]); }
  K.canopy(K.ring, 5.4, { fh: 0.9, fascia: EA.white, stripes: [[EA.shellYellow, 0.28], [EA.shellRed, 0.16]], posts, islands });
  K.pylon(3492, 1222, Math.PI / 2, { w: 2.2, legs: 1.5, frame: EA.white, cap: EA.shellRed, panels: [['SHELL', EA.shellYellow, EA.shellRed, 0.9], ['3.29', EA.charcoal, '#f6e9a0', 0.6], ['3.79', EA.charcoal, '#f6e9a0', 0.6]] });
  return K.mesh();
}
export function shellMart(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 3.9, front: [0, -1], parapet: 4.4, wall: '#e4ded2', trim: EA.shellRed, shop: 2.7, bay: 2.4, rtu: 1, seed: 6, minFront: 5,
    signs: E => E.len > 10 ? [[0.5, 'SHELL SELECT', EA.shellYellow, EA.shellRed, 5]] : [], signY: 2.95, signH: 0.75 });
  return K.mesh();
}

// ---- Prospect Ave south of I-84 ----------------------------------------------------------------------------------

// 67 Prospect Ave (ct23/988378/0; 1989, three-storey office). CT 3D flat 12.3, stair head 13.9. Buff panels and
// ribbon windows, entrance on Prospect Ave.
export function prospect67(ctx) {
  const K = makeEA(ctx);
  const E = K.block(K.ring, 12.0, { wall: '#d4c7ae', coping: '#8f8576', cap: EA.membrane, n: 3, bay: 2.4, w: 1.9, base: 0.6, trim: '#8f8576' });
  for (const e of E) if (K.facing(e, EAST) > 0.9 && e.len > 6) { e.plane(e.len / 2 - 1.6, e.len / 2 + 1.6, 0.05, 2.7, 0.1, EA.glassDark); e.box(e.len / 2 - 2.2, e.len / 2 + 2.2, 2.8, 3.1, 0, 1.6, '#8f8576'); K.text(e, e.len / 2, 3.3, '67', { h: 0.6, col: EA.white, d: 0.12 }); }
  return K.mesh();
}
// Greater Faith Deliverance church, 31 Prospect Ave (ct23/978835/0; 1970, two storeys, exempt). CT 3D flat 7.2,
// front parapet 8.5. A plain block with a cross and the name on the Prospect Ave front.
export function greaterFaith(ctx) {
  const K = makeEA(ctx);
  const E = K.block(K.ring, 7.2, { wall: '#d9d2c3', coping: '#6d5a4a', cap: EA.membraneDark, n: 2, bay: 3.0, w: 1.2, base: 0.6, trim: '#9a8d7c' });
  for (const e of E) if (K.facing(e, EAST) > 0.9 && e.len > 10) {
    const c = e.len / 2;
    e.box(c - 3.5, c + 3.5, K.foot, 8.5, -0.2, 0.4, '#9a4a36');
    e.plane(c - 1.0, c + 1.0, 0.05, 2.6, 0.42, '#4a3226');
    K.text(e, c, 6.1, 'GREATER FAITH', { h: 0.5, col: EA.white, d: 0.43, w: 6.2 });
    const [x, z] = e.at(c, 0.5); K.cross(x, z, 3.1, 2.5, Math.atan2(-e.uz, e.ux), EA.white);
  }
  return K.mesh();
}
// 1955 two-storey brick office (ct23/978787/0). CT 3D flat 8.6.
export function prospect1955(ctx) {
  const K = makeEA(ctx);
  K.block(K.ring, 8.4, { wall: EA.brick, coping: EA.lime, cap: EA.membraneDark, n: 2, bay: 2.8, w: 1.4, base: 0.6 });
  for (const e of K.edges()) if (K.facing(e, EAST) > 0.9 && e.len > 6) { e.plane(e.len / 2 - 0.8, e.len / 2 + 0.8, 0.05, 2.5, 0.1, EA.glassDark); e.box(e.len / 2 - 1.3, e.len / 2 + 1.3, 2.55, 2.8, 0, 1.0, EA.lime); }
  return K.mesh();
}
// 2007 one-storey shop (w918083390). CT 3D flat 6.6, front parapet 7.5.
export function prospect2007(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 6.0, front: EAST, parapet: 7.2, wall: '#c9b38f', trim: '#5a4a3c', shop: 3.0, bay: 2.8, rtu: 1, seed: 8, minFront: 6, awning: '#7a2e2a', signs: [] });
  return K.mesh();
}
// 1926 one-storey brick shop (ct23/978815/0). CT 3D 8.5 (tall single storey, parapet front).
export function prospect1926(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 7.2, front: EAST, parapet: 8.5, wall: EA.brick, trim: '#e4d8c4', shop: 3.6, bay: 3.0, rtu: 1, seed: 3, minFront: 6, awning: '#2f4a3c', signs: [] });
  return K.mesh();
}
// 1928 three-storey brick block (w918094698), shops under apartments, at the south end by New Britain Ave. CT 3D
// flat 10.7.
export function prospect1928(ctx) {
  const K = makeEA(ctx);
  const E = K.store(K.ring, { h: 10.5, front: [0.97, -0.26], parapet: 11.0, wall: EA.brickBrown, trim: '#e2d6c0', shop: 3.4, bay: 3.0, minFront: 6, sideShop: true, awning: '#5a2e2a', signs: [] });
  for (const e of E) if (e.len > 5) K.winRows(e, 0.8, e.len - 0.8, K.storeys(2, 10.0, 4.2), { bay: 2.6, w: 1.1, sill: true });
  return K.mesh();
}
// 1929 one-storey commercial (ct23/981777/0). CT 3D flat 5.1.
export function prospect1929(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 4.8, front: [0.87, 0.49], parapet: 5.5, wall: '#cfc5b3', trim: '#4a4a4f', shop: 3.0, bay: 3.0, rtu: 1, seed: 4, minFront: 6, sideShop: true, signs: [] });
  return K.mesh();
}
// 1941 one-storey office / shop (ct23/981632/0). CT 3D flat 4.1, parapet 5.9.
export function prospect1941(ctx) {
  const K = makeEA(ctx);
  K.store(K.ring, { h: 4.1, front: [0.87, 0.49], parapet: 5.0, wall: '#d2c8b4', trim: '#4a4a4f', shop: 2.8, bay: 3.0, rtu: 2, seed: 5, minFront: 6, sideShop: true, signs: [] });
  return K.mesh();
}
