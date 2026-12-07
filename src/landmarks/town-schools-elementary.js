// landmarks/town-schools-elementary.js: West Hartford's public elementary schools (town route, plus Morley inside
// the Center bbox, which is built on both routes). Massing from town-schools-massing.js (CT 3D Buildings 2023 roof
// levels over each CT 2023 footprint); doors, signs, flagpoles, playgrounds and solar rows placed from the CT ECO 2023
// orthophoto and OSM (school areas, flagpoles, playgrounds, pitches, street names). Dates and wall materials: CT CAMA
// 2026 (CC0) and the West Hartford Public Library's school history page. No street-level photo was used: window
// rhythm, door details, sign design and wall colours (beyond CAMA's brick / concrete) are a best guess per era.
import { makeSchool, SC } from './town-schools-kit.js';
import { MASSING } from './town-schools-massing.js';

const school = (tag, spec) => ctx => makeSchool(ctx, { ...MASSING[tag], name: tag, ...spec });

// Mary Louise Aiken, 212 King Philip Dr (1964, one storey, CAMA concrete; dark roof with solar rows)
export const aiken = school('aiken', {
  style: 'ribbon', seed: 21, look: { wall: SC.blockWarm, roof: SC.roofDark, spandrel: SC.panelTeal, canopy: SC.teal },
  doors: [[80, 110, { w: 3.6, cw: 7, label: 'AIKEN SCHOOL' }], [45, 85, { w: 3 }], [0, 12, { w: 2.4 }]],
  sign: { t: 60, s: 134, face: [0, 1], lines: ['MARY LOUISE AIKEN', 'ELEMENTARY SCHOOL'], panel: SC.teal, brick: SC.brick },
  flag: [66, 122], play: [[125, 120, 78, 1.1]],
  solar: [[6, 58, 4, 18], [32, 58, 26, 80], [68, 100, 56, 104], [66, 100, 4, 24]],
});

// Braeburn, 45 Braeburn Rd (1956, one storey, CAMA concrete with a shingle roof; low tan roofs over skewed wings)
export const braeburn = school('braeburn', { smooth: 1.2,
  style: 'ribbon', seed: 22, look: { wall: SC.blockWarm, roof: SC.roofTan, coping: '#8c7a66', spandrel: SC.panelBlue, canopy: SC.navy },
  doors: [[56, 28, { w: 3.6, cw: 7, label: 'BRAEBURN SCHOOL' }], [104, 98, { w: 2.4 }]],
  sign: { t: 70, s: 8, face: [0.3, -1], lines: ['BRAEBURN', 'ELEMENTARY SCHOOL'], panel: SC.navy },
  flag: [66, 18], play: [[117, 139, 0, 1.0]],
});

// Lloyd H. Bugbee, 1943 Asylum Ave (1950; brick, one storey round a two-storey gym / multipurpose block). The white
// roof of the entrance pavilion faces the north loop; the flagpole stands in the loop (OSM).
export const bugbee = school('bugbee', {
  style: 'ribbon', seed: 23, look: { wall: SC.brick, roof: SC.roofGrey, spandrel: SC.panelGrey, canopy: SC.navy },
  kinds: [[44, 44, 'gym']],
  doors: [[42, 16, { w: 4, cw: 7, label: 'BUGBEE SCHOOL' }], [0, 40, { w: 2.4 }], [98, 50, { w: 2.4 }]],
  sign: { t: 70, s: -10, face: [0, -1], lines: ['LLOYD H. BUGBEE', 'ELEMENTARY SCHOOL'], panel: SC.navy },
  flag: [58, 1], play: [[-9, 71, 15, 1.1]],
});

// Charter Oak International Academy, 425 Oakwood Ave (2016 rebuild of the 1927 school): a round two-storey building
// with radial wings round a courtyard (the courtyard's low roofs are left out), white roofs with solar rows.
export const charterOak = school('charteroak', { smooth: 1.2,
  style: 'modern', seed: 24, skipBelow: 3, look: { wall: SC.brick, roof: SC.roofWhite, base: SC.stone, canopy: SC.aluDark },
  doors: [[50, 0, { w: 5, depth: 4, cw: 11.4, label: 'CHARTER OAK INTERNATIONAL ACADEMY' }]],
  sign: { t: 48, s: 116, face: [0, 1], lines: ['CHARTER OAK', 'INTERNATIONAL ACADEMY'], panel: '#2f5d3a' },
  flag: [64, -14],
  solar: [[30, 50, 8, 24], [62, 80, 10, 26], [24, 40, 54, 66], [64, 82, 56, 70]],
});

// Louise Duffy, 95 Westminster Dr (1952; brick, one-storey west wings, two-storey east block; flagpole by the
// south entrance, OSM)
export const duffy = school('duffy', {
  style: 'ribbon', seed: 25, look: { wall: SC.brick, roof: SC.roofGrey, spandrel: SC.panelGrey, canopy: SC.navy },
  kinds: [[80, 78, 'plain']],
  doors: [[73, 98, { w: 4, cw: 7, label: 'DUFFY SCHOOL' }], [0, 50, { w: 2.4 }], [110, 12, { w: 3 }]],
  sign: { t: 78, s: 122, face: [0, 1], lines: ['LOUISE DUFFY', 'ELEMENTARY SCHOOL'], panel: SC.navy },
  flag: [73, 105], play: [[-1, 19, 9, 0.9], [32, 9, 18, 1.0]],
});

// Edward W. Morley, off Fern St (1926-27 as the Fern Street School): a three-storey brick block (10.6 m) with a
// lower north wing, Fern St front. Inside the Center bbox: keyed by the Center OSM id, built in the Center frame.
const toCenter = ([x, z]) => [1.0000169090553184 * x - 1273.1944730060666, z - 119.97279000036858];
export const morley = school('morley', {
  toWorld: toCenter, style: 'colonial', seed: 26, look: { wall: SC.brick, roof: SC.roofDark },
  doors: [[33, 0, { w: 2.8, style: 'classic', lantern: true }], [53, 50, { w: 2.4, style: 'classic' }], [33, 75, { w: 2.6 }]],
  texts: [[33, 0, ['MORLEY SCHOOL'], { h: 0.5, y: 8.5, col: SC.cast }]],
  sign: { t: 50, s: -26, face: [0, -1], lines: ['EDWARD W. MORLEY', 'ELEMENTARY SCHOOL'], panel: SC.green },
  flag: [64, 8], play: [[21, -19, 81, 1.0]],
});

// Norfeldt Elementary School (1957; CAMA concrete, two storeys in the east wing, one storey west)
export const norfeldt = school('norfeldt', {
  style: 'ribbon', seed: 27, look: { wall: SC.block, roof: SC.roofDark, spandrel: SC.panelBlue, canopy: SC.navy },
  doors: [[62, 62, { w: 3.6, cw: 7, label: 'NORFELDT SCHOOL' }], [88, 128, { w: 2.4 }], [10, 45, { w: 2.4 }]],
  sign: { t: -18, s: 48, face: [-1, 0], lines: ['NORFELDT', 'ELEMENTARY SCHOOL'], panel: SC.navy, brick: SC.brick },
  flag: [44, 74],
});

// Florence E. Smith STEM School, 64 St James St (1915 as the Seymour School, renamed 1948; large later additions).
// Brick, a raised central auditorium block (7.3 m); front to the south.
export const smith = school('smith', {
  style: 'colonial', seed: 28, look: { wall: SC.brickRed, roof: SC.roofGrey, fh: 3.7, winH: 2.3, sill: 0.9 },
  kinds: [[66, 32, 'gym']],
  doors: [[30, 62, { w: 2.8, style: 'classic' }], [75, 62, { w: 3.2 }], [0, 40, { w: 2.4 }]],
  texts: [[36.4, 62, ['SMITH STEM SCHOOL'], { h: 0.4, y: 4.2, col: SC.cast }]],   // east of the door: centred on it, the pediment hid the middle
  sign: { t: 52, s: 72, face: [0, 1], lines: ['FLORENCE E. SMITH', 'STEM SCHOOL'], panel: SC.navy },
  flag: [52, 67], play: [[-12, 37, 93, 1.0]],
});

// Webster Hill, 125 Webster Hill Blvd (1949; brick, two storeys at the north end, one-storey wings south round a
// courtyard)
export const websterHill = school('websterhill', {
  style: 'ribbon', seed: 29, look: { wall: SC.brick, roof: SC.roofGrey, spandrel: SC.panelGrey, canopy: SC.navy },
  doors: [[40, 8, { w: 4, cw: 7.2, label: 'WEBSTER HILL SCHOOL' }], [83, 80, { w: 3 }], [10, 175, { w: 2.4 }]],
  sign: { t: 104, s: 70, face: [1, 0], lines: ['WEBSTER HILL', 'ELEMENTARY SCHOOL'], panel: SC.navy },
  flag: [40, -7], play: [[54, 148, 21, 1.0], [-39, 201, 0, 1.1]],
});

// Whiting Lane, 47 Whiting Lane (1954, stepping down its slope in half levels; 1997 L-shaped addition round a
// courtyard by C.J. Lawler Associates). The CT footprint also takes in 759 Farmington Ave, the tall office block at
// the north end (s < 88): built here as a plain brick office with punched windows.
export const whiting = school('whiting', {
  style: 'ribbon', seed: 30, look: { wall: SC.brickTan, roof: SC.roofGrey, spandrel: SC.panelTeal, canopy: SC.teal, officeWall: SC.brickBrown },
  kinds: [[105, 10, 'office'], [90, 45, 'office'], [60, 40, 'office'], [110, 60, 'office'], [84, 57, 'plain'], [78, 100, 'gym'], [115, 150, 'plain']],
  doors: [[97, 178, { w: 3.6, cw: 7.2, label: 'WHITING LANE SCHOOL' }], [90, 260, { w: 3 }], [14, 150, { w: 2.4 }], [70, 0, { w: 3, canopy: false }]],
  sign: { t: 141, s: 200, face: [1, 0], lines: ['WHITING LANE', 'ELEMENTARY SCHOOL'], panel: SC.teal, brick: SC.brick },
  flag: [103, 179], play: [[-28, 243, 168, 1.0]], rtuEvery: 1500,
});

// Henry A. Wolcott, off Wolcott Rd (1957; brick, one storey, a taller gym / multipurpose block in the middle, the
// skewed north-east wing)
export const wolcott = school('wolcott', { smooth: 1.2,
  style: 'ribbon', seed: 31, look: { wall: SC.brick, roof: SC.roofGrey, spandrel: SC.panelBlue, canopy: SC.navy },
  kinds: [[55, 50, 'gym']],
  doors: [[72, 132, { w: 3.6, cw: 7, label: 'WOLCOTT SCHOOL' }], [0, 75, { w: 2.4 }], [82, 10, { w: 2.4 }]],
  sign: { t: 104, s: 148, face: [1, 1], lines: ['HENRY A. WOLCOTT', 'ELEMENTARY SCHOOL'], panel: SC.navy },
  flag: [86, 140],
});
