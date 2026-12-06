// landmarks/town-parkrd-east.js: Park Rd from the I-84 underpass area east to Prospect Ave (town route; x 3010-3430):
// Portobello and Plan B, the three-deckers and frame houses of the 80-130 block, Effie's Place, the Webster Bank
// branch at 75 Park Rd, the 1969 office building and the 1951 shop row by One Park.
//
// Sources: CT 3D Buildings 2023 (heights, roof shape and pitch per footprint); CT CAMA (year, storeys, walls, land
// use) and the CT parcel layer (street numbers of the commercial parcels); directory listings (Portobello Restaurant
// 132 Park Rd, Plan B 138 Park Rd, Effie's Place 91 Park Rd, Webster Bank Park Road branch 75 Park Rd, a
// free-standing building with a drive-through); OSM (w918083399 tagged retail). No ground photos: facades, colours,
// porches and the unnamed fascias are best guesses.
import { makePR, PR } from './town-parkrd-kit.js';

const NC = [-0.21, 0.98], SD = [0.21, -0.98], NE = [-0.26, 0.96], SE = [0.26, -0.96], NF = [-0.28, 0.96];
const house = o => ctx => { const K = makePR(ctx); K.shopHouse(o); return K.mesh(); };

// w918084350, 132-138 Park Rd: 1928 one-storey row (concrete, CT 3D flat 4.9, 6.0 at the parapets), north side:
// Portobello Restaurant and Plan B (listings; which end is which is a guess).
export function portobello(ctx) {
  const K = makePR(ctx);
  K.store(K.ring, { h: 4.8, front: NC, parapet: 5.9, wall: '#d3c3a5', trim: '#4a3c32', shop: 3.1, bay: 2.8, rtu: 3, seed: 15, minFront: 5,
    signY: 3.75, signH: 0.9, signs: (E, i) => E.len < 5 ? [] : [[0.5, ...(i === 0 ? ['PORTOBELLO', '#2c4d36', '#f0e2c0'] : i === 1 ? ['PLAN B', '#1c1c1f', '#f08a24'] : ['', '#3a3a3e', PR.white]), Math.min(E.len * 0.7, 9)]] });
  return K.mesh();
}

// w918084436: 1907 flat-roofed three-decker (vinyl, CT 3D flat 10.9) with stacked porches.
export const decker084436 = house({ eave: 10.6, ridge: 10.6, roof: 'flat', front: SD, wall: PR.vBeige, trim: PR.white, storeys: 3, porch: 3, chimney: false });
// w918083322, 127 Park Rd: 1962 one-storey shop under a low hip (concrete, CT 3D 27 deg, eave 4.7, ridge 6.8).
export const shop127 = house({ eave: 4.7, ridge: 6.8, roof: 'hip', front: SD, wall: '#d8d1c2', roofCol: PR.shingleBrown, storeys: 1, siding: false, shop: { board: '#2d3b58', h: 3.0 }, chimney: false });
// w918084215: 1912 frame house, 2.7 storeys (CT 3D hipped 42 deg, eave 9.0, ridge 11.7).
export const frame084215 = house({ eave: 9.0, ridge: 11.7, roof: 'hip', front: SD, wall: PR.vWhite, roofCol: PR.shingleGrey, storeys: 3, porch: 2 });
// ct23/988345/0: 1912 flat-roofed three-decker (vinyl, CT 3D flat 11.5), irregular plan, north side.
export const decker988345 = house({ eave: 11.2, ridge: 11.2, roof: 'flat', front: NC, wall: PR.vGrey, trim: PR.white, storeys: 3, porch: 3, chimney: false });
// ct23/978054/0: 1926 three-storey frame building, low hip (CT 3D 9.3 m), irregular plan.
export const frame978054 = house({ eave: 8.3, ridge: 9.3, roof: 'hip', front: NE, wall: PR.vCream, roofCol: PR.shingleRed, storeys: 3 });
// w918084473: 1920 three-decker with a front gable (CT 3D 42 deg, eave 9.6, ridge 12.2).
export const decker084473 = house({ eave: 9.6, ridge: 12.2, roof: 'gable', front: SE, wall: PR.vBlue, roofCol: PR.shingleBlack, storeys: 3, porch: 3 });
// w918083399 (OSM retail): 1926 three-storey frame building with a gable (CT 3D 28 deg, eave 9.7,
// ridge 11.8), a shop in the ground floor.
export const shop083399 = house({ eave: 9.7, ridge: 11.8, roof: 'gable', front: NE, wall: PR.vTan, roofCol: PR.shingleGrey, storeys: 3, shop: { board: '#6b2a2a', awning: PR.awnRed } });
// w918083377: 1912 three-storey frame house (CT 3D hipped 39 deg, eave 7.5, ridge 10.9).
export const frame083377 = house({ eave: 7.5, ridge: 10.9, roof: 'hip', front: SE, wall: PR.vGreen, roofCol: PR.shingleGrey, storeys: 2, porch: 2 });
// ct23/977907/0: 1912 three-storey frame house (CT 3D hipped 45 deg, eave 8.7, ridge 11.8).
export const frame977907 = house({ eave: 8.7, ridge: 11.8, roof: 'hip', front: NE, wall: PR.vWhite, roofCol: PR.shingleBrown, storeys: 3, porch: 3 });
// ct23/979044/0: 1924 two-storey frame house (CT 3D gabled 35 deg, eave 6.4, ridge 8.5).
export const frame979044 = house({ eave: 6.4, ridge: 8.5, roof: 'gable', front: NF, wall: PR.vYellow, roofCol: PR.shingleGrey, storeys: 2, porch: 1 });
// w918083978: 1914 frame house, 2.5 storeys (CT 3D hipped 45 deg, 10.3 m).
export const frame083978 = house({ eave: 7.0, ridge: 10.3, roof: 'hip', front: NF, wall: PR.vSlate, roofCol: PR.shingleBlack, storeys: 2, porch: 1 });

// ct23/977904/0, 91 Park Rd: Effie's Place Family Restaurant (listing), a 1966 one-storey brick building with a low
// gable (CT 3D 23 deg, eave 3.2, ridge 6.2).
export const effies = house({ eave: 3.4, ridge: 6.2, roof: 'gable', front: SE, wall: PR.brickRed, roofCol: PR.shingleBlack, trim: '#efe9dc', storeys: 1, siding: false,
  shop: { text: "EFFIE'S PLACE", board: '#efe9dc', col: '#8e2e2c', h: 2.1 }, chimney: false });

// w918084958, 75 Park Rd: Webster Bank, Park Road branch (listing): a 1966 one-storey bank with a gabled roof (CT 3D
// 33 deg, eave 3.6, ridge 5.9), brick with white trim (guess), a low monument sign at the street.
export function websterBank(ctx) {
  const K = makePR(ctx);
  K.shopHouse({ eave: 3.6, ridge: 5.9, roof: 'gable', front: SE, wall: '#a4523c', roofCol: PR.shingleBlack, trim: PR.white, storeys: 1, siding: false,
    shop: { text: 'WEBSTER BANK', board: PR.white, col: PR.websterBlue, h: 2.2 }, chimney: false });
  K.pylon(3240.0, 603.0, -0.26, { w: 2.4, legs: 0.4, frame: '#a4523c', cap: PR.white, panels: [['WEBSTER BANK', PR.websterBlue, PR.white, 0.6]] });
  return K.mesh();
}

// ct23/988339/0: 1969 two-storey office building (concrete, CT 3D flat 7.1, 10.3 at a penthouse): ribbon
// windows, a stair tower over the entrance on Park Rd (guess).
export function office74(ctx) {
  const K = makePR(ctx);
  const E = K.block(K.ring, 7.0, { wall: '#c9c0ad', coping: '#8f8576', cap: PR.membrane, n: 2, bay: 2.2, w: 1.8, base: 0.6, trim: '#8f8576' });
  for (const e of E) if (K.facing(e, NF) > 0.9 && e.len > 12) {
    const c = e.len / 2;
    e.box(c - 3, c + 3, K.foot, 9.0, -0.3, 0.6, '#b9ae99');
    e.plane(c - 1.8, c + 1.8, 0.1, 2.8, 0.62, PR.glassDark);
    e.box(c - 2.6, c + 2.6, 2.9, 3.2, 0, 1.8, '#6d6559');
    K.text(e, c, 7.6, '74', { h: 0.7, col: PR.white, d: 0.62 });
  }
  return K.mesh();
}

// ct23/977810/0, 48 Park Rd: 1951 one-storey row (concrete, CT 3D flat 5.8, 7.4 at the parapets), stepped.
export function row48(ctx) {
  const K = makePR(ctx);
  const cols = ['#2d3b58', '#3a3a3e', '#2f5243'];
  K.store(K.ring, { h: 5.4, front: NF, parapet: 6.6, wall: '#d6ccb8', trim: '#5c4c40', shop: 3.2, bay: 2.8, rtu: 3, seed: 16, minFront: 2.8,
    signY: 3.8, signH: 0.85, signs: (E, i) => E.len > 2.8 ? [[0.5, '', cols[i % 3], PR.white, E.len * 0.75]] : [] });
  return K.mesh();
}

// w918084700, 101 Park Rd: 1942 one-storey row (concrete, CT 3D flat 4.2, 4.9 parapets), stepped, south side.
export function row101(ctx) {
  const K = makePR(ctx);
  K.store(K.ring, { h: 4.2, front: SE, parapet: 4.9, wall: '#dcd3c2', trim: '#4a4a4f', shop: 2.9, bay: 2.6, rtu: 1, seed: 17, minFront: 2.8, sideShop: true,
    signY: 3.25, signH: 0.75, signs: (E, i) => E.len > 2.8 ? [[0.5, '', i % 2 ? '#6b2a2a' : '#2d3b58', PR.white, E.len * 0.75]] : [] });
  return K.mesh();
}
