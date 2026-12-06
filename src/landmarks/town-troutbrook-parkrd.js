// landmarks/town-troutbrook-parkrd.js: the Park Rd commercial buildings inside the Center bbox, from Butler's (east
// of Trout Brook Dr) to Quaker Lane South, that town-park-west.js (Knight Hall, Butler's, the Quaker Lane gas station)
// does not already build. Keyed by Center OSM ids; rings in the Center frame on both routes. Every builder here
// works from its own ring (fitted frames, edges), so none needs anchor().
//
// Sources: data/weha.json footprints; CT 3D Buildings 2023 (heights, eaves, roof shape); CT CAMA (year, storeys,
// walls, use; parcel numbers give the Park Rd addresses); BrightPath's own site (389 Park Rd). Tenants of 337, 352,
// 356 and 361 Park Rd and of the Quaker Lane South takeout are not confirmed: no names; facades and colours are
// guesses from era, wall material and use.
import { makeTB, TB } from './town-troutbrook-kit.js';

const PARK_N = [-0.24, -0.97], PARK_S = [0.24, 0.97];   // out of a south-side / north-side building towards Park Rd

// w919403051 (= ct23/730099/0): 361 Park Rd, a 1915 three-storey brick office building ("brick w/ frame", 9 suites),
// CT 3D 10.4 m (11.3 max), a low hip over an irregular plan. Front door on Park Rd with a number board.
export function office361(ctx) {
  const K = makeTB(ctx);
  K.shopHouse({ eave: 9.4, ridge: 11.0, roof: 'hip', front: PARK_N, wall: TB.brickOld, roofCol: '#6b6c6f', trim: '#e9e3d4', storeys: 3,
    siding: false, chimney: false, sign: { text: '361', board: '#28384f', w: 1.6 } });
  return K.mesh();
}

// w919403077 (= ct23/730149/0): BrightPath West Hartford on Park (child care), 389 Park Rd at Walter Ave: CAMA a 1961
// two-storey brick day-care building; CT 3D gabled, eave 5.7, ridge 7.3 (a low 18 deg pitch), ridge running back
// from Park Rd. Guesses: the window layout, the sign board colours.
export function brightPath389(ctx) {
  const K = makeTB(ctx);
  const { front } = K.shopHouse({ eave: 5.7, ridge: 7.3, roof: 'gable', gableToStreet: true, front: PARK_N, wall: '#94523f', roofCol: '#5e5f63', trim: '#ece8df', storeys: 2,
    siding: false, chimney: false });
  if (front) K.sign(front, front.len / 2, 3.0, 3.7, 'BRIGHTPATH', { board: '#1f6f8b', col: TB.white, w: 3.8, d: 0.14 });   // over the door
  return K.mesh();
}

// w730053975 (= ct23/730327/0): 356 Park Rd, a 1912 three-storey frame building, CAMA "multi use apartment"
// (aluminium / vinyl siding), CT 3D hipped, eave 9.3, top 11.0: a shop let into the ground floor on Park Rd, flats
// over. Guesses: siding colour, the shopfront (no tenant name).
export function mixed356(ctx) {
  const K = makeTB(ctx);
  K.shopHouse({ eave: 9.3, ridge: 11.0, roof: 'hip', front: PARK_S, wall: TB.vBeige, roofCol: TB.shingleGrey, trim: TB.white, storeys: 3,
    shop: { text: '', board: '#3a3d42', awning: TB.awnGreen } });
  return K.mesh();
}

// w730053974 (= ct23/856423/0): 352 Park Rd, a 1965 one-storey brick shop (CAMA "retail area"), CT 3D flat 3.6
// (5.0 at the front parapet), long and narrow between 356 and the Quaker Lane gas station. Guesses: the shopfront.
export function shop352(ctx) {
  const K = makeTB(ctx);
  K.store(K.ring, { h: 3.6, front: PARK_S, parapet: 4.8, wall: TB.brickRed, trim: '#d9cfbb', shop: 2.8, bay: 2.4, minFront: 4, sideShop: false,
    rtu: 1, seed: 31, signY: 3.25, signH: 0.85, signs: e => [[0.5, '', '#2b2b2e', TB.white, e.len * 0.75]] });
  return K.mesh();
}

// w919402555 (= ct23/730102/0): the takeout on Quaker Lane South just south of Park Rd (CAMA "fast food", 1958,
// concrete block, one storey), CT 3D gabled, eave 3.9, ridge 6.5, ridge along Park Rd. Guesses: name (unknown),
// shopfront on the Park Rd side, red awning.
export function takeout(ctx) {
  const K = makeTB(ctx);
  K.shopHouse({ eave: 3.9, ridge: 6.5, roof: 'gable', gableToStreet: false, front: PARK_N, wall: TB.block, roofCol: '#5d5e62', trim: '#eeeae2', storeys: 1,
    siding: false, chimney: false, shop: { text: '', board: TB.awnRed, awning: TB.awnRed, h: 2.6 } });
  return K.mesh();
}

// w919403132 (= ct23/730103/0): 337 Park Rd, SE corner of Quaker Lane South: a 1921 two-storey frame building with a
// gambrel roof (CAMA gambrel, "multi use apartment", 2 units; OSM retail), CT 3D eave 4.7, top 9.2, front gambrel to
// Park Rd. A shop on the ground floor, a flat in the gambrel. Guesses: siding colour, window layout, the shopfront.
export function gambrel337(ctx) {
  const K = makeTB(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, PARK_S);                  // t south along the long side (from Park Rd)
  const r = K.rect(F, t0, t1, s0, s1), wall = TB.vWhite, trim = TB.white;
  K.prism(r, K.foot, 4.7, wall);
  K.gambrel(F, t0, t1, s0, s1, 4.7, 7.6, 9.2, { roof: '#5b5c61', wall, kin: (s1 - s0) * 0.17 });
  for (const e of K.edges(r)) {
    if (e.len < 2) continue;
    const front = K.facing(e, PARK_N) > 0.8, back = K.facing(e, PARK_S) > 0.8;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, '#8d857a');
    e.box(-0.08, e.len + 0.08, 4.4, 4.7, -0.2, 0.08, trim);
    K.clapboard(e, 0.5, 4.4, { s0: 0.2, s1: e.len - 0.2, gap: 0.5, col: '#cdc9be', d: 0.025 });
    if (front) {
      K.shopfront(e, 0.4, e.len - 0.4, { h: 3.0, bay: 2.3, glass: TB.glass, mullion: TB.charcoal });
      e.box(0.35, e.len - 0.35, 3.05, 3.85, -0.1, 0.12, '#2f4a3f');
      e.box(0.35, e.len - 0.35, 3.0, 3.15, 0, 1.0, '#2f4a3f', 0.4);
      for (const c of [e.len * 0.3, e.len * 0.7]) K.win(e, c, 0.9, 5.0, 6.6, { frame: trim, glass: '#323b46', d: 0.03 });
      K.win(e, e.len / 2, 0.7, 7.5, 8.3, { frame: trim, glass: '#323b46', d: 0.03 });
    } else if (back) {
      K.win(e, e.len / 2, 0.9, 5.0, 6.6, { frame: trim, glass: '#323b46', d: 0.03 });
      e.plane(e.len / 2 - 0.5, e.len / 2 + 0.5, 0.5, 2.6, 0.06, '#3b2f2a');
    } else {
      e.bays(0.8, e.len - 0.8, 3.0, (c, bw, i) => { if (i > 0) K.win(e, c, 0.85, 1.3, 2.8, { frame: trim, glass: '#323b46', d: 0.03 }); });
    }
  }
  return K.mesh();
}

// w919403091 (= ct23/730183/0): Butler Florist & Garden Center's second building (416 Park Rd, CAMA "green house -
// retail", 1973, wood), CT 3D gabled, eave 3.8, ridge 5.9, south of the main shop. Stained board walls to match
// town-park-west.js's Butler range. Guesses: the glazing, the doors.
export function butlerRetail(ctx) {
  const K = makeTB(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [1, 0]);
  const b = K.gableBlock(F, t0, t1, s0, s1, 3.8, 5.9, { along: 't', wall: TB.butlerBrown, roof: '#4c4a48', ov: 0.35 });
  for (const e of [...b.sides, ...b.ends]) {
    e.box(-0.05, e.len + 0.05, K.foot, 0.45, -0.2, 0.06, TB.concrete);
    for (let s = 0.2; s < e.len; s += 0.45) e.box(s - 0.02, s + 0.02, 0.45, 3.8, 0, 0.04, '#6a5a47');
    const street = K.facing(e, PARK_S) > 0.7;
    if (e.len > 8) e.bays(1, e.len - 1, 4.0, (c, bw, i, n) => {
      if (street && i === Math.floor(n / 2)) { e.plane(c - 1.0, c + 1.0, 0.45, 2.7, 0.05, TB.glass); e.box(c - 1.2, c + 1.2, 2.7, 2.85, -0.1, 0.9, TB.white); }
      else { e.plane(c - 1.0, c + 1.0, 1.0, 2.6, 0.05, TB.glass); e.box(c - 1.1, c + 1.1, 2.6, 2.72, -0.1, 0.1, TB.white); }
    });
    else e.plane(e.len / 2 - 0.9, e.len / 2 + 0.9, 0.45, 2.5, 0.05, '#4a3e33');
  }
  return K.mesh();
}

// w919403498 (= ct23/730185/0): Butler's garage (416 Park Rd parcel), CT 3D gabled, eave 2.6, ridge 3.6. Two overhead
// doors facing Park Rd (a guess).
export function butlerGarage(ctx) {
  const K = makeTB(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [1, 0]);
  const b = K.gableBlock(F, t0, t1, s0, s1, 2.6, 3.6, { along: 't', wall: '#8a7860', roof: '#4c4a48', ov: 0.3 });
  for (const e of [...b.sides, ...b.ends]) {
    e.box(-0.05, e.len + 0.05, K.foot, 0.3, -0.2, 0.06, TB.concrete);
    if (K.facing(e, PARK_S) > 0.7 && e.len > 8) for (const f of [0.28, 0.72]) {
      const c = e.len * f;
      e.plane(c - 1.4, c + 1.4, 0.3, 2.3, 0.05, '#e4e0d6');
      for (let y = 0.8; y < 2.3; y += 0.5) e.box(c - 1.4, c + 1.4, y - 0.02, y + 0.02, 0.05, 0.07, '#c9c4b8');
      e.box(c - 1.55, c + 1.55, 2.3, 2.42, -0.05, 0.1, TB.white);
    }
  }
  return K.mesh();
}
