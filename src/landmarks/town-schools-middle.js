// landmarks/town-schools-middle.js: West Hartford's three public middle schools (town route): King Philip, Sedgwick,
// Bristow. Massing from town-schools-massing.js (CT 3D Buildings 2023 roof levels over each CT 2023 footprint); the
// rest is placed from the CT ECO 2023 orthophoto (roof layout, solar arrays, drives, doors under canopies) and OSM
// (school areas, street names, pitches). Dates and walls: CT CAMA 2026 (CC0) and the West Hartford Public Library's
// "West Hartford Public Schools" history page. No street-level photo of these facades was used: window rhythm, door
// details, sign design and colours other than the roofs are a best guess in the style of each school's era.
import { makeSchool, SC } from './town-schools-kit.js';
import { MASSING } from './town-schools-massing.js';

// King Philip Middle School, 100 King Philip Dr (1954-55, once the town's largest school; brick, flat white roofs
// covered in solar arrays). Long one-storey wings round a courtyard, two-storey blocks over the middle, the oval
// auditorium (9.9 m) by the north entrance, the gym at the east end. North front faces the main lot.
export function kingPhilip(ctx) {
  const M = MASSING.kingphilip;
  return makeSchool(ctx, {
    ...M, name: 'King Philip', style: 'ribbon', seed: 11,
    look: { wall: SC.brick, roof: SC.roofWhite, spandrel: SC.panelBlue, canopy: SC.navy },
    kinds: [[70, 40, 'gym'], [86, 40, 'plain'], [240, 55, 'gym'], [165, 42, 'gym']],
    doors: [[101, 0, { w: 4.4, depth: 4, cw: 9.0, label: 'KING PHILIP MIDDLE SCHOOL' }], [0, 66, { w: 3 }], [256, 55, { w: 3 }]],
    sign: { t: -34, s: 52, face: [-1, 0], lines: ['KING PHILIP', 'MIDDLE SCHOOL'], panel: SC.navy },
    flag: [112, -12],
    solar: [[34, 52, 116, 196], [112, 218, 47, 56], [229, 251, 44, 66], [92, 102, 124, 162], [4, 30, 65, 74]],
    goals: [[158.6, 220.3, -10], [143.4, 133.7, -10]],
    rtuEvery: 650,
  });
}

// Sedgwick Middle School, 128 Sedgwick Rd (1931, planned as a junior high: junior high in the west wing, elementary
// in the east). A three-storey (12.3 m) block with front wings round a forecourt and the semicircular drive to
// Sedgwick Rd; two raised roof monitors (16 m) over the middle. Brick with cast-stone bands, tall window banks.
export function sedgwick(ctx) {
  const M = MASSING.sedgwick;
  return makeSchool(ctx, {
    ...M, name: 'Sedgwick', style: 'colonial', seed: 12,
    look: { wall: SC.brickRed, roof: SC.roofDark },
    kinds: [[32, 50, 'plain'], [62, 52, 'plain']],
    doors: [[47, 82, { w: 3.2, style: 'classic', lantern: true }], [0, 40, { w: 2.4, style: 'classic' }], [94, 40, { w: 2.4, style: 'classic' }]],
    texts: [[47, 82, ['SEDGWICK SCHOOL'], { h: 0.55, y: 9.6, col: SC.navy, board: 8.6, board_col: SC.cast, d: 0.16 }]],   // a cast name panel proud of the top windows (letters on the glass were lost behind the mullions)
    sign: { t: 16, s: 116, face: [0, 1], lines: ['SEDGWICK', 'MIDDLE SCHOOL'], panel: SC.green },
    flag: [47, 104],
    rtuEvery: 900,
  });
}

// Bristow Middle School, 34 Highland St (2005, the town's newest school). Flat-roofed classroom blocks (8.8 m, two
// storeys) under solar rows, a raised spine (11.2 m) across the middle, one-storey south wing; stone base, brick.
const bristowOwn = MASSING.bristow.parts.filter(([, f]) => f[0] < 52);
export function bristow(ctx) {
  const M = MASSING.bristow;
  return makeSchool(ctx, {
    ...M, parts: bristowOwn, name: 'Bristow', style: 'modern', seed: 13,
    look: { wall: SC.brickBrown, roof: SC.roofDark, base: SC.stone, spandrel: null, canopy: SC.aluDark },
    kinds: [[24, 26, 'glass']],
    doors: [[0, 26, { w: 4.5, depth: 3.5, cw: 7.8, label: 'BRISTOW MIDDLE SCHOOL' }], [24, 106, { w: 3 }]],
    sign: { t: -14, s: 12, face: [-1, 0], lines: ['BRISTOW', 'MIDDLE SCHOOL'], panel: SC.navy, brick: SC.stone },
    flag: [-9, 32],
    solar: [[3, 44, 6, 20], [3, 44, 33, 60], [3, 24, 66, 100], [28, 45, 66, 100]],
  });
}

// The gabled stone building on the Bristow campus east of the school (CT 3D: eave 8.5, ridge 12.9, 30 degrees;
// CAMA: stone). A plain stone hall under a dark roof; its use and details are not known (guessed).
export function bristowHall(ctx) {
  const M = MASSING.bristow;
  return makeSchool(ctx, {
    ...M, parts: [], name: 'Bristow hall', rtu: false,
    extra: ({ K }) => {
      const r = K.ring, eave = 8.5, ridge = 12.9;
      K.prism(r, K.foot, eave, '#a59c8c');
      for (const E of K.edges(r)) if (E.len > 3) {
        E.box(-0.1, E.len + 0.1, eave - 0.35, eave, -0.2, 0.25, SC.trim);
        E.bays(0.8, E.len - 0.8, 3.6, c => { for (const y of [1.2, 4.9]) { E.plane(c - 0.65, c + 0.65, y, y + 2.1, 0.03, SC.glassUp); E.box(c - 0.8, c + 0.8, y - 0.18, y, -0.05, 0.14, SC.cast); } });
      }
      K.hip(K.insetRing(r, -0.4), eave, ridge, 6.5, SC.shingle);
    },
  });
}
