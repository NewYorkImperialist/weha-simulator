// landmarks/town-parkrd-fill.js: the generic commercial buildings left as plain boxes along the Park Rd strip and on
// Farmington Ave east of the Center (town x 2350-3500): the small block in front of 178 Park Rd, and the 1900s-20s
// frame and stucco houses turned offices on the 750-805 blocks of Farmington Ave, the one-storey stucco building at
// 765 and the 2015 one-storey building at 668 by Prospect Ave.
//
// Sources: CT 3D Buildings 2023 (heights, roof shape and pitch per footprint); CT CAMA (year, storeys, walls, land
// use: all commercial, state use 201) and the CT parcel layer (street numbers); OSM (Avenue Dental Arts, 799
// Farmington Ave); listings (758 Farmington Ave offices; 777 Farmington Ave retail and office). 727 and 784
// Farmington Ave are commercial parcels but listed as rental flats: left to the generic builder. No ground photos:
// colours, porches, signs and which ground floors hold a shop are best guesses; unnamed sign boards are blank.
import { makePR, PR } from './town-parkrd-kit.js';

// outward street normals on Farmington Ave (here it runs a little north of east): FN for the buildings on its south
// side (the street lies to their north, -z), FS for those on its north side
const FN = [-0.12, -0.99], FS = [0.11, 0.99];
// a frame house (town-parkrd-kit.js shopHouse); mon: a low monument sign on the lawn 5 m in front of the street wall,
// parallel to the street: { panels: [[text, board, textCol, height]] (text '' leaves a panel blank), w, slide: metres
// along the street, + to the left as seen from the street }
const house = (o, mon = null) => ctx => {
  const K = makePR(ctx);
  K.shopHouse(o);
  if (mon) {
    const [fx, fz] = o.front, r = K.ring, dot = p => p[0] * fx + p[1] * fz;
    const cx = r.reduce((a, p) => a + p[0], 0) / r.length, cz = r.reduce((a, p) => a + p[1], 0) / r.length;
    const out = Math.max(...r.map(dot)) - (cx * fx + cz * fz) + 5.0;
    const sl = mon.slide ?? 0;
    K.pylon(cx + fx * out - fz * sl, cz + fz * out + fx * sl, Math.atan2(-fx, -fz), { w: mon.w ?? 2.2, legs: 0.45, depth: 0.4, frame: '#e9e4d8', cap: '#4a4a4f', panels: mon.panels });
  }
  return K.mesh();
};

// w918078185 (CT ct23/722976/0), 178 Park Rd: a 44 m2 one-storey block (CT 3D flat 5.4) in front of the 1962 shop,
// on the same parcel (CAMA counts it a garage). A small shop on Park Rd (glass front, blank fascia), an overhead door
// on its east side, a raised parapet; concrete block painted a warmer tan than its neighbour (guess).
export function block178(ctx) {
  const K = makePR(ctx);
  const front = [-0.22, 0.98];
  K.store(K.ring, { h: 4.6, front, parapet: 5.4, wall: '#cdbb9b', trim: '#4a3c32', shop: 2.7, bay: 2.2, rtu: 0, seed: 3, minFront: 4,
    signY: 3.25, signH: 0.85, signs: E => [[0.5, '', '#6b2a2a', PR.white, E.len * 0.8]],
    dress: (e, kind) => {
      if (kind !== 'back' || e.len < 5) return;
      if (K.facing(e, [0.98, 0.22]) > 0.7) {                           // east wall: an overhead door with panel lines
        const c = e.len / 2;
        e.box(c - 1.55, c + 1.55, K.foot, 2.95, -0.1, 0.06, '#e5dccb');
        e.plane(c - 1.4, c + 1.4, 0.05, 2.8, 0.08, '#d9d4ca');
        for (let y = 0.6; y < 2.8; y += 0.55) e.plane(c - 1.4, c + 1.4, y - 0.03, y, 0.1, '#a8a297');
      }
    } });
  return K.mesh();
}

// ct23/722672/0, 805 Farmington Ave: 1919 three-storey stucco house, now offices (CT 3D hipped 38 deg, eave 7.1,
// ridge 10.1), irregular plan.
export const farm805 = house({ eave: 7.1, ridge: 10.1, roof: 'hip', front: FN, wall: PR.stuccoGrey, roofCol: PR.shingleGrey, storeys: 3, siding: false, porch: 1 }, { panels: [['', '#2d3b58', PR.white, 0.7]] });
// ct23/789768/0, 801 Farmington Ave: 1918 two-storey stucco house, offices (CT 3D gabled 35 deg, eave 6.9, ridge 10.5).
export const farm801 = house({ eave: 6.9, ridge: 10.5, roof: 'gable', front: FN, wall: '#e2dccd', roofCol: PR.shingleBrown, storeys: 2, siding: false, shutter: '#2f3b35' });
// w294434119, 799 Farmington Ave: Avenue Dental Arts (OSM), a 1923 house of 2.5 storeys (vinyl, CT 3D hipped 37
// deg, 10.4 m).
export const avenueDental = house({ eave: 6.4, ridge: 10.4, roof: 'hip', front: FN, wall: PR.vWhite, roofCol: PR.shingleBlack, storeys: 2, porch: 1, shutter: '#2c4a6b' }, { w: 3.6, panels: [['AVENUE', '#2c4a6b', PR.white, 0.55], ['DENTAL ARTS', '#2c4a6b', PR.white, 0.55]] });
// w294435192, 798 Farmington Ave: 1919 one-storey building under a tall hip (vinyl, CT 3D 33 deg, eave 4.0, 9.2 m),
// north side: a shop across its street wall (blank fascia).
export const farm798 = house({ eave: 4.3, ridge: 9.2, roof: 'hip', front: FS, wall: PR.vBeige, roofCol: PR.shingleGrey, storeys: 1, chimney: false,
  shop: { board: '#3a3a3e', h: 2.6 } });
// w294434115, 785 Farmington Ave: 1939 two-storey house with a low eave (vinyl, CT 3D gabled 35 deg, eave 4.0,
// 7.7-8.9 m), offices.
export const farm785 = house({ eave: 4.6, ridge: 8.6, roof: 'gable', front: FN, wall: PR.vGrey, roofCol: PR.shingleBlack, storeys: 1, gableToStreet: false, shutter: '#2b2b2e' });
// w294435313, 780 Farmington Ave: 1900 three-storey stucco building, long and narrow with its gable to the street
// (CT 3D 34 deg, eave 7.3, ridge 13.2), north side.
export const farm780 = house({ eave: 7.3, ridge: 13.2, roof: 'gable', front: FS, wall: '#d9cfb9', roofCol: PR.shingleGrey, storeys: 2, siding: false, porch: 1, gableToStreet: true });
// ct23/789785/0, 779 Farmington Ave: 1922 two-storey frame house, offices (CT 3D hipped 37 deg, eave 7.8, ridge 10.9).
export const farm779 = house({ eave: 7.8, ridge: 10.9, roof: 'hip', front: FN, wall: PR.vCream, roofCol: PR.shingleBrown, storeys: 2, porch: 1 });
// w294433731, 777 Farmington Ave: 1923 three-storey frame building (CT 3D hipped 37 deg, eave 8.0, ridge 11.1), let as
// retail and offices: a shop in the ground floor (blank fascia).
export const farm777 = house({ eave: 8.0, ridge: 11.1, roof: 'hip', front: FN, wall: PR.vBlue, roofCol: PR.shingleGrey, storeys: 3,
  shop: { board: '#2f2f33', awning: PR.awnGreen } });
// ct23/788530/0, 775 Farmington Ave: 1923 three-storey stone-faced building (CT 3D hipped 37 deg, eave 8.1,
// ridge 11.2), offices.
export const farm775 = house({ eave: 8.1, ridge: 11.2, roof: 'hip', front: FN, wall: '#a9a194', roofCol: PR.shingleBlack, trim: '#e6e0d2', storeys: 3, siding: false }, { slide: 3.5, panels: [['', '#3a3a3e', PR.white, 0.7]] });
// w294439217, 758 Farmington Ave: 1900 three-storey stucco house, offices (listing) (CT 3D hipped 33 deg, 10.6 m).
export const farm758 = house({ eave: 7.0, ridge: 10.6, roof: 'hip', front: FS, wall: '#e0d4bd', roofCol: PR.shingleRed, storeys: 2, siding: false, porch: 1 }, { panels: [['', '#2f5243', PR.white, 0.7]] });

// ct23/788533/0, 765 Farmington Ave: 1922 stucco commercial building (CAMA one storey; CT 3D flat 11.4) on a stepped
// plan, south side: a tall ground floor of shop windows and a row of upper windows, a cornice on the street walls.
export function farm765(ctx) {
  const K = makePR(ctx);
  K.shopBlock(K.ring, { h: 10.8, n: 2, front: FN, wall: '#ddd2bd', trim: '#8a7c68', shop: 4.0, bay: 3.0, winW: 1.4, rtu: 2, seed: 21, parapet: 11.4,
    signs: E => E.len > 9 ? [[0.5, '', '#2d3b58', PR.white, Math.min(E.len * 0.6, 9)]] : [] });
  return K.mesh();
}

// ct23/976590/0, 668 Farmington Ave: 2015 one-storey commercial building (concrete, CT 3D flat 7.1, 9.6 at a raised
// front), near Prospect Ave, north side: a glass front with a taller entry bay, blank fascia.
export function farm668(ctx) {
  const K = makePR(ctx);
  const front = [0.08, 1.0];
  const E = K.store(K.ring, { h: 7.0, front, parapet: 7.8, wall: '#c8c1b4', trim: '#5d5a55', shop: 4.2, bay: 3.4, rtu: 3, seed: 22, minFront: 6,
    glass: PR.glassDark, signY: 5.0, signH: 1.1, signs: E => E.len > 20 ? [[0.35, '', '#3a3a3e', PR.white, 9]] : [] });
  for (const e of E) if (K.facing(e, front) > 0.9 && e.len > 20) {          // the entry bay: a taller block to 9.6
    const c = e.len * 0.78;
    e.box(c - 3, c + 3, K.foot, 9.6, -0.4, 0.5, '#9e968a');
    e.box(c - 3.1, c + 3.1, 9.3, 9.7, -0.4, 0.6, '#5d5a55');
    e.plane(c - 2.2, c + 2.2, 0.1, 6.8, 0.52, PR.glassDark);
    for (const s of [-1.1, 0, 1.1]) e.box(c + s - 0.05, c + s + 0.05, 0.1, 6.8, 0.4, 0.58, '#5d5a55');
    e.box(c - 2.8, c + 2.8, 3.0, 3.25, 0, 1.6, '#5d5a55');
  }
  return K.mesh();
}
