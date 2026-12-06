// landmarks/town-parkrd-west.js: Park Rd from Hall's Market / Quaker Lane South east to the A.C. Petersen block
// (town route; x 2355-2720): the shop rows and brick blocks of the 250-330 block (Sweet Chilli Thai, Toro and I Love
// Sushi, Wings Over, Hot Oven Pizza), the frame houses between them, and the one-storey rows on the south side.
// Hall's Market, the Quaker Diner, the Petersen block and the car wash are town-park-west.js (PARK).
//
// Sources: CT 3D Buildings 2023 (heights, roof shape and pitch per footprint); CT CAMA (year built, storeys, walls,
// land use) and the CT parcel layer (street numbers of the commercial parcels); directory listings for the tenants
// (Sweet Chilli Thai 312, I Love Sushi 278, Toro Mexican Street Food 280, Wings Over 278 / 285, Hot Oven Pizza 264
// Park Rd; aggregator pages, may be out of date). No ground photos: facades, colours, which bay holds which tenant and
// every sign without a name are best guesses from type and era; unnamed fascias are left blank.
import { makePR, PR } from './town-parkrd-kit.js';

const N1 = [0.51, 0.86], S1 = [-0.51, -0.86], N2 = [0.53, 0.85], S2 = [-0.53, -0.85], S3 = [-0.47, -0.88];
const board = (str, b = PR.charcoal, c = PR.white) => [str, b, c];

// ct23/857560/0, 326 Park Rd: 1928, one tall storey of concrete block (CT 3D flat 10.7, 11.6 max), a stepped front.
// Shown as a buff two-level commercial front: tall shop windows and a band of upper windows (guess).
export function park326(ctx) {
  const K = makePR(ctx);
  K.shopBlock(K.ring, { h: 10.2, n: 2, front: N1, wall: '#cdbb98', trim: '#ece3cf', shop: 4.2, parapet: 10.8, bay: 3.4, winW: 2.2, rtu: 3, seed: 11,
    awning: PR.awnGreen, signs: E => E.len > 10 ? [[0.5, '', '#2d4a3e', PR.white, Math.min(9, E.len * 0.6)]] : [] });
  return K.mesh();
}

// ct23/788522/0, 312 Park Rd: 1967, two storeys of concrete (CT 3D 13.4 m, 14.4 max: a tall second floor or a
// raised parapet). Sweet Chilli Thai on the ground floor; office windows above.
export function sweetChilli(ctx) {
  const K = makePR(ctx);
  K.shopBlock(K.ring, { h: 12.6, n: 3, front: N1, wall: '#cac2b2', trim: '#8d8577', shop: 3.8, parapet: 13.4, bay: 2.6, winW: 1.8, rtu: 3, seed: 5,
    awning: '#7a1f22', signs: E => E.len > 12 ? [[0.35, 'SWEET CHILLI THAI', '#2a2a2d', '#e7b54a']] : [] });
  return K.mesh();
}

// ct23/723109/0: 1958 frame building (vinyl, CT 3D gabled 36 deg, eave 7.0, ridge 9.9), north side.
export const park723109 = ctx => { const K = makePR(ctx); K.shopHouse({ eave: 7.0, ridge: 9.9, roof: 'gable', front: N1, wall: PR.vGrey, roofCol: PR.shingleBlack, storeys: 2, porch: 1 }); return K.mesh(); };

// ct23/723116/0, 307 Park Rd: 1935 one-storey row of shops (concrete; CT 3D flat 4.8, 5.1 max), stepped along the
// street, south side. Tenants unknown: blank fascias.
export function row307(ctx) {
  const K = makePR(ctx);
  const cols = ['#2d3b58', '#6b2a2a', '#2f5243', '#3a3a3e'];
  K.store(K.ring, { h: 4.5, front: S1, parapet: 5.1, wall: '#d9d0bd', trim: '#5c4c40', shop: 3.0, bay: 2.8, rtu: 2, seed: 7, minFront: 3.5,
    awning: '#5c4c40', signY: 3.55, signH: 0.8, signs: (E, i) => E.len > 5 ? [[0.5, '', cols[i % 4], PR.white, E.len * 0.7]] : [] });
  return K.mesh();
}

// ct23/723113/0, 293 Park Rd: 1957 one-storey steel-and-glass pavilion (CT 3D flat 4.7). Glass on the street sides.
export function pavilion293(ctx) {
  const K = makePR(ctx);
  K.store(K.ring, { h: 4.2, front: S1, parapet: 4.7, wall: '#cfd2d0', trim: '#4a4d52', shop: 3.3, bay: 2.0, sideShop: true, rtu: 1, seed: 3, minFront: 3, signs: [] });
  return K.mesh();
}

// ct23/723189/0: 1925 frame house (CT 3D gabled 30 deg, eave 7.1, ridge 9.0), north side, front porch.
export const park723189 = ctx => { const K = makePR(ctx); K.shopHouse({ eave: 7.0, ridge: 9.0, roof: 'gable', front: N2, wall: PR.vCream, roofCol: PR.shingleGrey, storeys: 2, porch: 1 }); return K.mesh(); };

// ct23/723085/0, 282 Park Rd: 1927 one-storey shop (concrete, CT 3D 3.9, 4.5 max).
export function shop282(ctx) {
  const K = makePR(ctx);
  K.store(K.ring, { h: 3.9, front: N2, parapet: 4.5, wall: '#d6ccb9', trim: '#4a4a4f', shop: 2.8, bay: 2.6, rtu: 1, seed: 2, minFront: 3,
    awning: PR.awnRed, signY: 3.0, signH: 0.7, signs: E => E.len > 5 ? [[0.5, '', '#3a3a3e', PR.white, E.len * 0.7]] : [] });
  return K.mesh();
}

// ct23/723091/0, 274-280 Park Rd: 1927 three-storey block (concrete / stucco, CT 3D flat 10.5), shops under two
// floors. Toro Mexican Street Food and I Love Sushi by their listed numbers; which bay is which is a guess.
export function block274(ctx) {
  const K = makePR(ctx);
  K.shopBlock(K.ring, { h: 10.3, n: 3, front: N2, wall: '#cdb999', trim: '#efe6d2', shop: 3.6, bay: 2.9, rtu: 2, seed: 4, awning: null,
    signs: E => E.len > 14 ? [[0.25, 'TORO', '#c2462b', PR.white, 4.5], [0.72, 'I LOVE SUSHI', '#1f1f22', '#f0d9a8', 7]] : [] });
  return K.mesh();
}

// ct23/723180/0, 281-285 Park Rd: 1927 one-storey brick row (CT 3D flat 7.0, 8.1 at the parapets), the fronts stepped
// back one by one along the street, south side. Wings Over and Quick Bites by their listed number (guess which bay).
export function row281(ctx) {
  const K = makePR(ctx);
  const names = [['WINGS OVER', '#1d1d20', '#f2c230'], ['QUICK BITES', '#7a1f22', PR.white]];
  K.store(K.ring, { h: 6.4, front: S2, parapet: 7.2, wall: PR.brickRed, trim: '#e2d6bf', shop: 3.4, bay: 2.6, rtu: 3, seed: 9, minFront: 3,
    signY: 3.9, signH: 0.9, awning: null,
    signs: (E, i) => E.len < 3 ? [] : i < 2 ? [[0.5, names[i][0], names[i][1], names[i][2], Math.min(E.len * 0.85, 7)]] : [[0.5, '', i % 2 ? '#2d3b58' : '#3a3a3e', PR.white, E.len * 0.75]] });
  return K.mesh();
}

// ct23/723087/0: 1929 three-storey brick block (CT 3D flat 10.8, 13.3 at a stair head).
export function block723087(ctx) {
  const K = makePR(ctx);
  K.shopBlock(K.ring, { h: 10.6, n: 3, front: N2, wall: PR.brickBrown, trim: '#e5dac4', shop: 3.5, bay: 2.8, rtu: 1, seed: 6, awning: PR.awnGreen,
    signs: E => E.len > 6 ? [[0.5, '', '#2f2f33', PR.white, E.len * 0.7]] : [] });
  return K.mesh();
}

// ct23/723092/0, 262-264 Park Rd: 1930 one-storey brick row (CT 3D flat 5.1, 5.9 at the parapet). Hot Oven Pizza &
// Panini at 264 (listing); the other bays blank.
export function hotOven(ctx) {
  const K = makePR(ctx);
  K.store(K.ring, { h: 5.0, front: N1, parapet: 5.9, wall: '#a5563f', trim: '#e6dbc6', shop: 3.2, bay: 2.8, rtu: 2, seed: 8, minFront: 4,
    awning: '#7a1f22', signY: 3.75, signH: 0.85,
    signs: E => E.len > 12 ? [[0.28, 'HOT OVEN PIZZA', '#1f1f22', '#f2a23a'], [0.75, '', '#2d3b58', PR.white, E.len * 0.3]] : [] });
  return K.mesh();
}

// w918084381: 1925 three-storey brick building with a low gable (CT 3D eave 9.7, ridge 11.3), a shop
// in the ground floor (guess).
export const brick084381 = ctx => { const K = makePR(ctx); K.shopHouse({ eave: 9.7, ridge: 11.3, roof: 'gable', front: N1, wall: PR.brickRed, roofCol: PR.shingleBlack, trim: '#e5dac4', storeys: 3, siding: false, shop: { board: '#2d3b58', awning: PR.awnBlue }, chimney: false }); return K.mesh(); };

// ct23/723144/0, 252 Park Rd: 1926 one-storey row (concrete, CT 3D flat 4.7), next to the Petersen block.
export function row252(ctx) {
  const K = makePR(ctx);
  K.store(K.ring, { h: 4.4, front: N1, parapet: 5.0, wall: '#d7cfbf', trim: '#3e3e42', shop: 3.0, bay: 2.8, rtu: 2, seed: 12, minFront: 3.5, awning: PR.awnBlack,
    signY: 3.45, signH: 0.8, signs: E => E.len > 6 ? [[0.5, '', '#3e3e42', PR.white, E.len * 0.65]] : [] });
  return K.mesh();
}

// ct23/723191/0: 1920 three-storey brick block (CT 3D flat 11.2), shop under flats, south side.
export function block723191(ctx) {
  const K = makePR(ctx);
  K.shopBlock(K.ring, { h: 11.0, n: 3, front: S1, wall: PR.brickRed, trim: '#e5dac4', shop: 3.6, bay: 2.8, rtu: 1, seed: 14, awning: PR.awnRed,
    signs: E => E.len > 6 ? [[0.5, '', '#2f2f33', PR.white, E.len * 0.7]] : [] });
  return K.mesh();
}

// w918084398, 247 Park Rd: 1942 one-storey shop (concrete, CT 3D 4.4, 5.0 parapet).
export function shop247(ctx) {
  const K = makePR(ctx);
  K.store(K.ring, { h: 4.2, front: S1, parapet: 5.0, wall: '#e2ddd2', trim: '#3d5468', shop: 2.9, bay: 2.6, rtu: 1, seed: 5, minFront: 3, sideShop: true,
    signY: 3.25, signH: 0.75, signs: E => E.len > 5 ? [[0.5, '', '#3d5468', PR.white, E.len * 0.7]] : [] });
  return K.mesh();
}

// w918083581: 1956 two-storey brick office / shop (CT 3D flat 6.6), south side.
export function office2672(ctx) {
  const K = makePR(ctx);
  K.shopBlock(K.ring, { h: 6.4, n: 2, front: S3, wall: PR.brickBrown, trim: '#d8cfbd', shop: 3.0, bay: 2.6, winW: 1.4, rtu: 1, seed: 3, parapet: 6.7, signs: [] });
  return K.mesh();
}

// ct23/722977/0: 1925 three-storey frame house (CT 3D gabled 29 deg, eave 9.9, ridge 11.7), the
// Hartford three-decker with stacked porches on the street front.
export const frame722977 = ctx => { const K = makePR(ctx); K.shopHouse({ eave: 9.9, ridge: 11.7, roof: 'gable', front: S3, wall: PR.vBeige, roofCol: PR.shingleGrey, storeys: 3, porch: 3 }); return K.mesh(); };

// w918085091, 227 Park Rd: 1942 one-storey brick row (CT 3D flat 5.7, 7.1 at the parapets), stepped fronts.
export function row227(ctx) {
  const K = makePR(ctx);
  const cols = ['#3a3a3e', '#2d3b58', '#6b2a2a'];
  K.store(K.ring, { h: 5.4, front: S3, parapet: 6.5, wall: '#b06048', trim: '#e2d8c4', shop: 3.2, bay: 2.8, rtu: 3, seed: 10, minFront: 3.5, awning: null,
    signY: 3.7, signH: 0.85, signs: (E, i) => E.len > 4 ? [[0.5, '', cols[i % 3], PR.white, E.len * 0.7]] : [] });
  return K.mesh();
}
