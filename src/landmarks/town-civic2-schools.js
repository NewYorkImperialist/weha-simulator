// landmarks/town-civic2-schools.js: campuses and private schools of the 2026-12-07 survey (docs/TOWN-EXPANSION-PLAN.md):
// Northwest Catholic High School, the American School for the Deaf's Boatner Building, Renbrook School, Solomon
// Schechter Day School, USJ's School for Young Children, the University of Hartford's Auerbach Center and the
// Andrews / Olmsted / Barlow / Crandall halls block, Saint Mark the Evangelist school and parish building, and Conard
// High's 1957 building. Town route (CT 2023 footprints, town metres).
//
// Sources: Google Street View (2007-2024 panoramas, viewed as reference only), CT 3D Buildings 2023 (heights, roof
// shapes), CT ECO 2023 orthoimagery and DSM minus DEM per 6 m cell, CT CAMA 2026 (years, walls), OSM names.
// Guesses are marked as such.
import { makeC2, C2 } from './town-civic2-kit.js';

// a 1950s-60s school wall: brick, a concrete base, horizontal windows over coloured panels on walls long enough
function schoolWalls(K, E, h, { panel = C2.fasciaGreen, rows = [[1.3, 2.9]], minLen = 8, base = C2.concrete } = {}) {
  for (const e of E) {
    if (e.len < 2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, base);
    if (e.len >= minLen) K.bandWin(e, 1.2, e.len - 1.2, rows.filter(r => r[1] < h - 0.5), { step: 1.25, panel, panelH: 0.7 });
  }
}

// Northwest Catholic High School (ct23/856284/0; ring with two courtyards), 29 Wampanoag Dr (1961, CAMA). Street View
// (2007, 2024): long one-storey classroom wings of glass bands over brick under deep flat canopies on steel posts; the
// taller brick boxes of the gym and auditorium at the west end (DSM ~8 m; the rest 3.5-5 m); white flat roofs.
// Guesses: the canopy runs, the entrance on the north front.
export function nwc(ctx) {
  const K = makeC2(ctx), { fr } = K.at(), rings = ctx.building.rings;
  const holes = rings.slice(1).map(r => K.pos(r));
  const HE = K.prismH(K.ring, holes, K.foot, 4.4, C2.brickSchool, { cap: C2.roofDark });
  const E = K.edges(K.ring);
  schoolWalls(K, E, 4.4, { panel: '#3a5a6a', minLen: 6 });
  for (const e of E) if (e.len > 0.5) e.box(-0.25, e.len + 0.25, 4.1, 4.6, -0.2, 0.25, C2.white);
  for (const he of HE) for (const e of he) if (e.len > 4) K.ribbon(e, 0.8, e.len - 0.8, 0.9, 3.2, { step: 1.3, glass: C2.glassDark });   // the courtyards' glass walls
  // gym / auditorium block at the west end
  const gym = fr.box(296, -4090, 396, -4040);
  if (gym) {
    K.prism(gym, 4.35, 8.2, C2.brickSchool);
    K.cap(gym, 8.22, C2.roofLight);
    for (const e of K.edges(gym)) if (e.len > 0.5) { e.box(-0.1, e.len + 0.1, 7.9, 8.4, -0.2, 0.12, C2.precast); }
  }
  // canopies along the north front: a flat slab on posts 3 m out
  const fE = K.facingEdge(E, [0.17, -0.99], 0.9, 25);
  if (fE) {
    fE.box(0.5, fE.len - 0.5, 3.0, 3.25, 0, 3.2, C2.white);
    for (let s = 1; s < fE.len - 0.5; s += 4) fE.box(s - 0.08, s + 0.08, 0, 3.0, 2.95, 3.1, C2.charcoal);
    K.text(fE, fE.len / 2, 4.75, 'NORTHWEST CATHOLIC', { h: 0.55, col: C2.navy, d: 0.3, w: 12 });
  }
  K.rtus(K.ring, 4.4, 12, { seed: 501 });
  return K.mesh();
}

// Northwest Catholic: the second building (ct23/724551/0), east of the main school (1961; DSM / CT 3D 9.8 m): a tall
// brick box (GUESS: the gym) with a band of high windows.
export function nwcGym(ctx) {
  const K = makeC2(ctx);
  const E = K.flat(K.ring, 9.6, C2.brickSchool, { cap: C2.roofLight, coping: C2.precast });
  for (const e of E) { if (e.len < 3) continue; e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.2, 0.06, C2.concrete); if (e.len > 12) K.ribbon(e, 2, e.len - 2, 6.6, 8.4, { step: 2.0 }); }
  return K.mesh();
}

// American School for the Deaf, Boatner Building (ct23/856486/0), 1953 (CAMA; CT 3D flat 5.9 m). Street View (2017):
// the same 1950s idiom as the Cogswell Building: red brick, a deep dark-green fascia, horizontal windows over green
// panels, tall narrow window strips by the entrances.
export function boatner(ctx) {
  const K = makeC2(ctx);
  const E = K.flat(K.ring, 5.6, C2.brickSchool, { cap: C2.roofDark, coping: C2.fasciaGreen });
  schoolWalls(K, E, 5.6, { rows: [[1.4, 3.2]] });
  K.fascia(E.filter(e => e.len > 3), 5.6, { out: 0.9, fh: 0.5 });
  K.rtus(K.ring, 5.6, 5, { seed: 511 });
  return K.mesh();
}

// Renbrook School (ct23/739202/0 + ct23/739197/0), 2865 Albany Ave (1958, CAMA; CT 3D up to 8.9 m, mixed roofs).
// Street View (2007): red brick classroom buildings under pale teal standing-seam hipped roofs with gabled dormers, and
// flat-roofed one-storey wings. GUESS: a teal hipped roof over the whole outline at one height.
const renbrookPart = (eave, top, inset) => ctx => {
  const K = makeC2(ctx);
  const E = K.flat(K.ring, eave, C2.brickSchool, { cap: C2.roofDark, coping: C2.white });
  for (const e of E) { if (e.len < 2) continue; e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, C2.concrete); if (e.len > 6) K.winRows(e, 1, e.len - 1, [[1.0, 2.8]].concat(eave > 6 ? [[4.2, 5.8]] : []), { bay: 3.2, w: 1.6, muntin: true }); }
  K.hip(K.insetRing(K.ring, -0.4), eave, top, inset, '#86b3ad', '#86b3ad');
  return K.mesh();
};
export const renbrook = renbrookPart(6.4, 8.9, 3.2);
export const renbrook2 = renbrookPart(3.6, 5.5, 2.5);

// Solomon Schechter Day School (ct23/856608/0), 26 Buena Vista Rd (1959, CAMA; CT 3D flat 6.9 m). Street View (2016,
// 2020): one-storey red brick wings with long dark window bands, taller blank brick boxes (gym, auditorium) and
// a brick chimney. Guess: which parts are tall (the ring's west half, by the DSM's high cells).
export function schechter(ctx) {
  const K = makeC2(ctx), { fr } = K.at();
  const tall = fr.box(-775, 1195, -735, 1300), low = fr.box(-735, 1195, -650, 1300);
  if (low) { const E = K.flat(low, 4.2, C2.brickSchool, { cap: C2.roofDark, coping: C2.precast, others: [tall].filter(Boolean) }); schoolWalls(K, E, 4.2, { panel: '#4a4a44' }); }
  if (tall) {
    const E = K.flat(tall, 6.8, C2.brickSchool, { cap: C2.roofLight, coping: C2.precast, others: [low].filter(Boolean) });
    for (const e of E) { if (e.len < 2) continue; e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, C2.concrete); if (e.len > 10) K.ribbon(e, 2, e.len - 2, 1.2, 2.8, { step: 1.4 }); }
  }
  K.rtus(K.ring, 4.2, 6, { seed: 521 });
  return K.mesh();
}

// University of Saint Joseph, The School for Young Children (ct23/856194/0), 238 Steele Rd (1926; CT 3D hipped, eave
// 4.5, ridge 7.2). Street View (2022-24): one storey painted white with grey hipped roofs, rows of sash windows, a
// front gable over the entrance with the school's round emblem.
export function usjSyc(ctx) {
  const K = makeC2(ctx);
  const E = K.flat(K.ring, 4.5, C2.panelWhite, { cap: C2.shingle, coping: C2.white });
  for (const e of E) { if (e.len < 2) continue; e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, '#a39a8c'); if (e.len > 5) K.winRows(e, 0.8, e.len - 0.8, [[1.0, 3.2]], { bay: 2.2, w: 1.3, muntin: true }); }
  K.hip(K.insetRing(K.ring, -0.4), 4.4, 7.0, 4.0, C2.shingle);
  const fE = K.facingEdge(E, [-1, 0], 0.75, 8);
  if (fE) {
    const c = fE.len * 0.5, [ox, oz] = fE.at(c, 1.2);
    K.gable([ox, oz], [-fE.nx, -fE.nz], [fE.ux, fE.uz], 6, 7, 4.4, 7.2, C2.shingle, C2.panelWhite, 0.35, [true, false]);
    fE.box(c - 3.5, c + 3.5, K.foot, 4.4, 0, 1.2, C2.panelWhite);
    fE.plane(c - 1, c + 1, 0.05, 2.6, 1.25, C2.door);
    K.cyl(...fE.at(c, 1.3), 0.55, 0.55, 5.1, 5.2, '#2a6a9a', 16);
  }
  return K.mesh();
}

// University of Hartford, Beatrice Fox Auerbach Computer and Administrative Center (ct23/974492/0; OSM name), 200
// Bloomfield Ave side of the campus (CT 3D flat 12.5 m). Street View (2015): late-modern red brick, three storeys, deep
// recessed bands of windows, a corner cut away over a two-storey entrance on brick piers.
export function auerbach(ctx) {
  const K = makeC2(ctx);
  const h = 12.4, E = K.flat(K.ring, h, C2.brickBrown, { cap: C2.roofLight, coping: C2.brickBrown });
  for (const e of E) {
    if (e.len < 3) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, C2.concrete);
    if (e.len > 8) {
      // deep window bands: glass on the wall face, brick spandrels and end piers standing 0.4 m proud around them
      e.box(-0.05, 1.5, 0.5, h - 0.3, -0.1, 0.4, C2.brickBrown); e.box(e.len - 1.5, e.len + 0.05, 0.5, h - 0.3, -0.1, 0.4, C2.brickBrown);
      for (const y of [1.2, 5.2, 9.0]) {
        e.plane(1.5, e.len - 1.5, y, y + 1.7, 0.05, C2.glassDark);
        e.bays(1.5, e.len - 1.5, 2.4, c => e.box(c - 0.05, c + 0.05, y, y + 1.7, 0.0, 0.12, '#2e2c2a'));
        e.box(1.5, e.len - 1.5, y + 1.7, y + 3.9 > h - 0.3 ? h - 0.3 : y + 3.9, -0.1, 0.4, C2.brickBrown);
        e.box(1.5, e.len - 1.5, y - 0.15, y, -0.1, 0.45, C2.concrete);
      }
    }
  }
  const fE = K.facingEdge(E, [-0.29, -0.96], 0.7, 10);
  if (fE) { const c = fE.len * 0.8; fE.box(c - 3, c + 3, 8.4, 8.8, -0.1, 4, C2.brickBrown); for (const sd of [-1, 1]) fE.box(c + sd * 2.6 - 0.4, c + sd * 2.6 + 0.4, K.foot, 8.4, 3.2, 4, C2.brickBrown); fE.plane(c - 2, c + 2, 0.05, 3, 0.1, C2.glassTeal); }
  K.rtus(K.ring, h, 6, { seed: 531 });
  return K.mesh();
}

// University of Hartford: the Andrews / Olmsted / Barlow / Crandall residence halls block (ct23/974497/0), Hawk Dr
// (CT 3D flat 11.4 m). Street View (2015-20): four-storey red brick halls with projecting stair towers, rows of
// windows with dark panels, flat roofs.
export function uhHalls(ctx) {
  const K = makeC2(ctx);
  const h = 11.4, E = K.flat(K.ring, h, C2.brickBrown, { cap: C2.roofDark, coping: C2.precast });
  for (const e of E) {
    if (e.len < 2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, C2.concrete);
    if (e.len > 5) K.winRows(e, 0.8, e.len - 0.8, [[0.9, 2.2], [3.6, 4.9], [6.3, 7.6], [9.0, 10.3]], { bay: 2.6, w: 1.2, muntin: false, glass: '#3a3f47' });
  }
  return K.mesh();
}

// Saint Mark the Evangelist school / parish building (ct23/730551/0), 471 Quaker Lane South (CAMA 1945, brick; DSM
// 6.8 m). Street View (2007): a long one-storey red brick building under a low hipped shingle roof, white-framed
// window pairs. The second, two-storey brick building (ct23/730445/0; CT 3D hipped, eave 6.8, ridge 9.2) is a GUESS
// of a hip-roofed brick house with white sash windows.
export function stMarkSchool(ctx) {
  const K = makeC2(ctx);
  const E = K.flat(K.ring, 4.0, C2.brickRed, { cap: C2.shingle, coping: C2.white });
  for (const e of E) { if (e.len < 2) continue; e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, C2.concrete); if (e.len > 6) K.winRows(e, 1, e.len - 1, [[1.1, 3.0]], { bay: 3.4, w: 1.6, muntin: true }); }
  K.hip(K.insetRing(K.ring, -0.5), 3.9, 6.6, 6.0, C2.shingleBrown);
  return K.mesh();
}
export function stMarkHouse(ctx) {
  const K = makeC2(ctx);
  K.shopHouse({ eave: 6.8, ridge: 9.2, roof: 'hip', front: [1, 0], wall: C2.brickRed, roofCol: C2.shingle, porch: 0, storeys: 2, siding: false });
  return K.mesh();
}

// Conard High School's 1957 building (ct23/732555/0), 110 Beechwood Rd: CT 3D measures it as a one-storey flat block,
// 3.9 m, white roof (CAMA lists three storeys, metal and glass). No Street View reaches it: walls and windows are a
// GUESS in Conard's idiom (buff brick, glass bands). Its outbuilding (ct23/732561/0, 3.4 m, dark roof) a plain shed.
export function conard57(ctx) {
  const K = makeC2(ctx);
  const E = K.flat(K.ring, 3.9, C2.brickBuff, { cap: C2.roofWhite, coping: C2.precast });
  schoolWalls(K, E, 3.9, { panel: '#6f6a5e', rows: [[1.2, 2.8]] });
  K.rtus(K.ring, 3.9, 3, { seed: 541 });
  return K.mesh();
}
export function conardShed(ctx) {
  const K = makeC2(ctx);
  K.shed(K.ring, 3.3, { wall: C2.block, cap: C2.roofDark, docks: [{ dir: [0.27, 0.96], n: 2, w: 3.0, h: 2.4, sill: 0.05, canopy: false }], pil: 4 });
  return K.mesh();
}
