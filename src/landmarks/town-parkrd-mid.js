// landmarks/town-parkrd-mid.js: Park Rd from the A.C. Petersen block east to the I-84 bridge area (town route; x
// 2700-3010): the frame houses turned shops and offices on both sides, Europe Grocery, the brick apartment block,
// Americana and the one-storey rows by Raymond Rd, the Valero (Supreme Gas) station at 141 Park Rd.
//
// Sources: CT 3D Buildings 2023 (heights, roof shape and pitch per footprint); CT CAMA (year, storeys, walls, land
// use) and the CT parcel layer (street numbers of the commercial parcels); OSM (Europe Grocery, w343968539, three
// levels); directory listings (Americana Restaurant & Bar 179 Park Rd; Valero / Supreme Gas 141 Park Rd). No ground
// photos: siding colours, porches, which houses have a shop in the ground floor and the station's layout under the
// canopy are best guesses.
import { makePR, PR } from './town-parkrd-kit.js';

const NA = [0.45, 0.89], SA = [-0.45, -0.89], SB = [0.22, -0.98], SC = [0.19, -0.98], NB = [-0.19, 0.98];
const house = o => ctx => { const K = makePR(ctx); K.shopHouse(o); return K.mesh(); };

// w918083697: 1910 house, 2.75 storeys (CT 3D hipped 45 deg, eave 7.6, ridge 11.0).
export const frame083697 = house({ eave: 7.6, ridge: 11.0, roof: 'hip', front: NA, wall: PR.vBlue, roofCol: PR.shingleGrey, storeys: 2, porch: 1 });
// ct23/722982/0: 1910 three-storey house on an irregular plan (CT 3D hipped, 10.9 m).
export const frame722982 = house({ eave: 8.6, ridge: 10.9, roof: 'hip', front: NA, wall: PR.vCream, roofCol: PR.shingleBrown, storeys: 3 });
// ct23/722987/0: 1905 frame house, 2.5 storeys (CT 3D hipped 44 deg, eave 8.2, ridge 11.1).
export const frame722987 = house({ eave: 8.2, ridge: 11.1, roof: 'hip', front: SA, wall: PR.vYellow, roofCol: PR.shingleGrey, storeys: 2, porch: 1 });
// ct23/722988/0: 1910 three-storey frame house (CT 3D hipped, 11.2 m).
export const frame722988 = house({ eave: 8.6, ridge: 11.2, roof: 'hip', front: NA, wall: PR.vWhite, roofCol: PR.shingleBlack, storeys: 3, porch: 2 });
// ct23/722972/0: 1907 two-storey frame house (CT 3D hipped 41 deg, eave 5.8, ridge 8.8).
export const frame722972 = house({ eave: 5.8, ridge: 8.8, roof: 'hip', front: SA, wall: PR.vGreen, roofCol: PR.shingleGrey, storeys: 2, porch: 1 });
// w918084737: 1925 two-storey frame house (CT 3D hipped 40 deg, eave 6.1, ridge 8.7).
export const frame084737 = house({ eave: 6.1, ridge: 8.7, roof: 'hip', front: SA, wall: PR.vTan, roofCol: PR.shingleBrown, storeys: 2, porch: 1 });
// w918078344: 1918 frame house, 2.7 storeys (CT 3D hipped 45 deg, eave 9.0, ridge 12.1).
export const frame078344 = house({ eave: 9.0, ridge: 12.1, roof: 'hip', front: [-0.01, 1], wall: PR.vGrey, roofCol: PR.shingleBlack, storeys: 3, porch: 2 });
// ct23/977955/0: 1901 two-storey frame house (CT 3D gabled 44 deg, eave 6.7, ridge 11.1).
export const frame977955 = house({ eave: 6.7, ridge: 11.1, roof: 'gable', front: NB, wall: PR.vWhite, roofCol: PR.shingleGrey, storeys: 2, porch: 1 });
// w918083078: 1923 frame house, 2.7 storeys (CT 3D hipped 33 deg, eave 9.5, ridge 11.4).
export const frame083078 = house({ eave: 9.5, ridge: 11.4, roof: 'hip', front: SC, wall: PR.vSlate, roofCol: PR.shingleBlack, storeys: 3, porch: 2 });
// ct23/977958/0: 1902 two-storey frame house (CT 3D gabled 29 deg, 8.8 m), irregular plan.
export const frame977958 = house({ eave: 6.2, ridge: 8.8, roof: 'hip', front: NB, wall: PR.vCream, roofCol: PR.shingleGrey, storeys: 2 });
// w918084904: 1910 two-storey house under a steep hip (CT 3D 42 deg, 12.0 m).
export const frame084904 = house({ eave: 6.4, ridge: 12.0, roof: 'hip', front: SC, wall: PR.vGreen, roofCol: PR.shingleGrey, storeys: 2, porch: 1 });

// ct23/856261/0: 1920 three-storey brick apartment block (CT 3D flat 11.3), stepped back along its east side.
export function apts2765(ctx) {
  const K = makePR(ctx);
  // the Park Rd front is one straight wall set at an angle; the footprint traces it as a 3 m x 1.2 m staircase, whose
  // short steps took no windows (a blank brick wall to the street). Drop the stair corners between its two ends.
  const ring = K.ring.filter(([x, z]) => !(x > 2752.8 && x < 2776.1 && z > 497.1 && z < 507.2));
  const E = K.block(ring.length >= 4 ? ring : K.ring, 11.0, { wall: PR.brickBrown, coping: '#ddd3bf', cap: PR.membraneDark, n: 3, bay: 2.9, w: 1.1, base: 0.6, trim: '#ddd3bf' });
  for (const e of E) if (K.facing(e, NA) > 0.8 && e.len > 8) {
    const c = e.len / 2;
    // the entrance on the pier between the two middle window bays (narrow enough not to cover their frames)
    e.box(c - 0.8, c + 0.8, K.foot, 3.2, -0.1, 0.35, '#ddd3bf');
    e.plane(c - 0.5, c + 0.5, 0.3, 2.6, 0.37, '#3b2f2a');
    e.box(c - 1.1, c + 1.1, 3.2, 3.45, -0.1, 1.2, '#ddd3bf');
  }
  return K.mesh();
}

// ct23/723171/0, 198 Park Rd: Europe Grocery (OSM), a 1909 three-storey brick building with a gabled roof (CT 3D 44
// deg, eave 7.7, ridge 11.2); the shop in the ground floor, flats above.
export const europeGrocery = house({ eave: 7.7, ridge: 11.2, roof: 'gable', front: [0.21, 0.98], wall: PR.brickRed, roofCol: PR.shingleGrey, trim: '#e5dac4', storeys: 3, siding: false,
  shop: { text: 'EUROPE GROCERY', board: '#1f4b7a', col: PR.white, awning: PR.awnRed }, chimney: false });

// ct23/722970/0, 179 Park Rd: Americana Restaurant & Bar (listing), a 1930 one-storey brick building with a low
// gable (CT 3D 20 deg, eave 3.9, ridge 6.1), set back from the street.
export const americana = house({ eave: 3.9, ridge: 6.1, roof: 'gable', front: SB, wall: PR.brickRed, roofCol: PR.shingleBlack, trim: '#e5dac4', storeys: 1, siding: false,
  shop: { text: 'AMERICANA', board: '#1d2a44', col: '#e9d39a', h: 2.4 }, gableToStreet: true, chimney: false });

// ct23/723212/0, 178 Park Rd: 1962 one-storey shop (concrete, CT 3D flat 4.3, 5.8 at the front parapet).
export function shop178(ctx) {
  const K = makePR(ctx);
  K.store(K.ring, { h: 4.3, front: [-0.12, 0.99], parapet: 5.6, wall: '#ddd6c8', trim: '#5a4a3c', shop: 3.0, bay: 2.8, rtu: 1, seed: 6, minFront: 4,
    awning: PR.awnBlue, signY: 3.6, signH: 0.9, signs: E => E.len > 8 ? [[0.5, '', '#2c4a6b', PR.white, E.len * 0.6]] : [] });
  return K.mesh();
}

// ct23/856252/0, 175 Park Rd: 1950 one-storey row (concrete, CT 3D flat 4.6, 5.8 at the parapets) stepping back
// along the street, south side. Tenants unknown: blank fascias in a few colours.
export function row175(ctx) {
  const K = makePR(ctx);
  const cols = ['#2d3b58', '#3a3a3e', '#6b2a2a', '#2f5243'];
  K.store(K.ring, { h: 4.5, front: SB, parapet: 5.6, wall: '#d8cfbd', trim: '#5c4c40', shop: 3.0, bay: 2.6, rtu: 4, seed: 13, minFront: 2.6,
    signY: 3.5, signH: 0.8, signs: (E, i) => E.len > 2.6 ? [[0.5, '', cols[i % 4], PR.white, E.len * 0.75]] : [] });
  return K.mesh();
}

// w918083304: 1913 three-storey brick block (CT 3D flat 11.1, white roof), shops under flats.
export function block083304(ctx) {
  const K = makePR(ctx);
  K.shopBlock(K.ring, { h: 10.9, n: 3, front: SC, wall: PR.brickRed, trim: '#e5dac4', shop: 3.6, bay: 2.8, rtu: 1, seed: 2, awning: PR.awnGreen,
    signs: E => E.len > 12 ? [[0.3, '', '#2f2f33', PR.white, 6], [0.75, '', '#2d3b58', PR.white, 6]] : [] });
  return K.mesh();
}

// w918083900 + w918084343, 141 Park Rd: Valero (Supreme Gas) station: the 1977 brick food mart (CT 3D flat 4.3,
// 5.2 parapet) and the canopy (4.8 m) over two pump islands, the price pylon on Park Rd.
export function valeroMart(ctx) {
  const K = makePR(ctx);
  K.store(K.ring, { h: 4.2, front: SC, parapet: 5.0, wall: '#b8644a', trim: PR.white, shop: 2.8, bay: 2.4, rtu: 1, seed: 4, minFront: 6,
    signY: 3.2, signH: 0.8, signs: E => E.len > 8 ? [[0.5, 'FOOD MART', PR.valeroBlue, PR.white, 6]] : [] });
  return K.mesh();
}
export function valeroCanopy(ctx) {
  const K = makePR(ctx);
  K.gasCanopy(4.8, { stripes: [[PR.valeroBlue, 0.32], [PR.valeroYellow, 0.16]] });
  K.pylon(3016.5, 546.5, 0.2, { w: 2.2, legs: 1.6, frame: PR.white, cap: PR.valeroBlue, panels: [['VALERO', PR.valeroBlue, PR.white, 0.8], ['3.19', PR.charcoal, '#f6e9a0', 0.55], ['3.89', PR.charcoal, '#f6e9a0', 0.55]] });
  return K.mesh();
}
