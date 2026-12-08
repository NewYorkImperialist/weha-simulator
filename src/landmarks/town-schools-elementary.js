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
// The grounds (morleyGrounds, Center-frame metres read off the CT ECO 2023 orthophoto, 3 inch, leaf-off spring 2023,
// https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer, and OSM's two
// leisure=pitch basketball courts, which pools-courts.js already draws with their hoops):
// - north-west of the school, between Fern St and the field: one big blacktop. The two full basketball courts take its
//   west half; east of them it carries a painted kickball diamond, a small court with a centre circle and keys, two
//   four-square grids and a hopscotch, an octagonal timber sandbox, and a short lane north to the Fern St sidewalk.
//   A row of five raised timber garden beds stands where the blacktop meets the playground.
// - north of the school, along Fern St: the wood-chip playground, a long swing frame (west) and a big composite play
//   structure with towers, roofs, bridges and slides (east), picnic tables on the grass east of it.
// - west of the parking lot: the big field, two small-sided soccer pitches across it, goals at both ends.
// - south-east, by the rear entrance: a small fenced kindergarten playground with its own structure.
// - the 1926 front block (the north wing on Fern St) has a grey hipped roof, not a flat one (the orthophoto shows the
//   hips); the later wings behind it are flat.
// No street-level photo was used here either: equipment colours and the structure's exact parts are a best guess.
const toCenter = ([x, z]) => [1.0000169090553184 * x - 1273.1944730060666, z - 119.97279000036858];
const MORLEY_KPLAY = [[830.6, -804.4], [847.5, -804.4], [847.5, -789.4], [830.6, -789.4]];   // the kindergarten yard's fence line
const MORLEY_KGATE = [-797.9, -796.1];                                                          // its gate: the west side, z range
function morleyGrounds({ K, at, gy, THREE }) {
  const ASPH = '#45464a', LINE = '#e9e7df', MULCH = '#9c7550', SAND = '#d5c39a', WOOD = '#7b5a3c', SOIL = '#4f3b2c',
    GREEN = '#2f6b45', BLUE = '#2c5d9a', YEL = '#e0b33a', RED = '#b5392f', POST = '#6b6e70', GREY = '#5f6064';
  // a surface draped on the ground over the quad a-b-c-d (Center x, z), lifted dy, in n x m cells
  const drape = (a, b, c, d, dy, col, n = 12, m = 12) => {
    const P = [], pt = (u, v) => { const x = (a[0] * (1 - u) + b[0] * u) * (1 - v) + (d[0] * (1 - u) + c[0] * u) * v, z = (a[1] * (1 - u) + b[1] * u) * (1 - v) + (d[1] * (1 - u) + c[1] * u) * v; return [x, gy(x, z) + dy, z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const p = pt(i / n, j / m), q = pt((i + 1) / n, j / m), r = pt((i + 1) / n, (j + 1) / m), s = pt(i / n, (j + 1) / m);
      P.push(...p, ...r, ...q, ...p, ...s, ...r);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    if (g.attributes.normal.getY(0) < 0) { for (let k = 0; k < P.length; k += 9) for (let e = 0; e < 3; e++) { const t = P[k + 3 + e]; P[k + 3 + e] = P[k + 6 + e]; P[k + 6 + e] = t; }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); }
    K.add(g, col);
  };
  // a painted line (0.08 m) from (x0, z0) to (x1, z1): one strip of quads draped over the ground like the blacktop
  const line = (x0, z0, x1, z1, w = 0.08) => {
    const L = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / L * w / 2, nz = (x1 - x0) / L * w / 2, e = w / 2 / L;
    const a = [x0 - (x1 - x0) * e, z0 - (z1 - z0) * e], b = [x1 + (x1 - x0) * e, z1 + (z1 - z0) * e];
    drape([a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz], 0.06, LINE, Math.max(1, Math.ceil(L / 2)), 1);
  };
  const poly = (pts, closed = true) => { for (let i = 0; i + (closed ? 0 : 1) < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; line(p[0], p[1], q[0], q[1]); } };
  const arc = (cx, cz, r, a0, a1, n = 10) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } poly(p, false); };
  const post = (x, z, h, col = POST, w = 0.1) => K.box(x, gy(x, z) - 0.2, z, w, h + 0.2, w, col);

  // ---- the blacktop east of the two OSM courts (its west edge is the east court's edge), the strip along the school,
  // the bulge round the sandbox and the four-squares, the lane to Fern St
  drape([751.88, -878.6], [783.3, -878.6], [783.3, -851.5], [753.3, -851.5], 0.035, ASPH, 16, 14);
  drape([783.3, -868.6], [787.8, -868.6], [787.8, -848.6], [783.3, -848.6], 0.035, ASPH, 2, 10);
  drape([765.0, -851.5], [783.3, -851.5], [783.3, -848.6], [765.0, -848.6], 0.035, ASPH, 9, 2);
  drape([777.5, -887.6], [781.7, -887.6], [781.7, -878.6], [777.5, -878.6], 0.035, ASPH, 2, 5);
  // kickball diamond (elongated east-west), the small court, two four-squares, a hopscotch
  poly([[759.6, -871.0], [769.6, -877.3], [780.4, -872.3], [770.0, -866.0]]);
  poly([[759.6, -864.0], [774.3, -864.0], [774.3, -855.7], [759.6, -855.7]]);
  line(766.95, -864.0, 766.95, -855.7); arc(766.95, -859.85, 1.25, 0, Math.PI * 2, 12);
  for (const [ex, sg] of [[759.6, 1], [774.3, -1]]) { poly([[ex, -861.6], [ex + sg * 3.0, -861.6], [ex + sg * 3.0, -858.1], [ex, -858.1]], false); const a0 = sg > 0 ? -Math.PI / 2 : Math.PI / 2; arc(ex + sg * 3.0, -859.85, 1.75, a0, a0 + Math.PI, 8); }
  for (const [x0, z0] of [[777.9, -862.7], [778.5, -855.8]]) { poly([[x0, z0], [x0 + 5, z0], [x0 + 5, z0 + 5], [x0, z0 + 5]]); line(x0 + 2.5, z0, x0 + 2.5, z0 + 5); line(x0, z0 + 2.5, x0 + 5, z0 + 2.5); }
  for (let i = 0; i < 6; i++) { const z = -870 + i * 0.7; poly([[778.6, z], [780.4, z], [780.4, z + 0.7], [778.6, z + 0.7]]); }
  // the octagonal sandbox: a timber kerb round a bed of sand
  { const cx = 772.5, cz = -852.5, R = 3.2;
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, b = (i + 1.5) * Math.PI / 4, x0 = cx + Math.cos(a) * R, z0 = cz + Math.sin(a) * R, x1 = cx + Math.cos(b) * R, z1 = cz + Math.sin(b) * R;
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; K.box(mx, gy(mx, mz) - 0.2, mz, Math.hypot(x1 - x0, z1 - z0) + 0.25, 0.5, 0.28, WOOD, -Math.atan2(z1 - z0, x1 - x0)); }
    K.cyl(cx, cz, R - 0.1, R - 0.1, gy(cx, cz) - 0.2, gy(cx, cz) + 0.18, SAND, 8); }
  // five raised garden beds between the blacktop and the playground
  for (let i = 0; i < 5; i++) { const z = -877.3 + i * 1.9, x = 786.0; K.box(x, gy(x, z) - 0.1, z, 2.6, 0.55, 1.3, WOOD); K.box(x, gy(x, z) + 0.42, z, 2.35, 0.06, 1.05, SOIL); }

  // ---- the wood-chip playground along Fern St
  drape([790.0, -886.6], [831.3, -886.6], [831.3, -867.6], [784.2, -867.6], 0.045, MULCH, 14, 7);
  drape([784.2, -880.0], [790.0, -886.6], [790.0, -867.6], [784.2, -867.6], 0.045, MULCH, 2, 6);
  // a long swing frame: three A-frames, one beam, six seats
  { const z = -880.4, y0 = gy(798.8, z);
    for (const x of [790.9, 798.8, 806.7]) for (const s of [-1, 1]) K.add(new THREE.BoxGeometry(0.11, 3.0, 0.11).rotateX(s * 0.32).translate(x, y0 + 1.25, z - s * 0.48), BLUE);
    K.box(798.8, y0 + 2.6, z, 16.2, 0.13, 0.13, BLUE);
    for (const x of [792.6, 794.6, 796.6, 800.9, 802.9, 804.9]) { K.box(x, y0 + 0.45, z, 0.55, 0.06, 0.25, '#2b2b2b'); for (const d of [-0.22, 0.22]) K.box(x + d, y0 + 0.5, z, 0.03, 2.1, 0.03, '#9a9a9a'); } }
  // the composite structure: decks on posts at three heights, two roofed towers, a bridge, slides, a climber
  { const decks = [[816.5, -880.5, 1.5], [821.0, -880.5, 1.9], [825.3, -878.0, 1.5], [821.0, -875.8, 1.2], [816.5, -873.0, 0.9]];
    for (const [x, z, h] of decks) { const g = gy(x, z);
      for (const [ex, ez] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.box(x + ex * 1.05, g - 0.1, z + ez * 1.05, 0.13, h + 1.7, 0.13, GREEN);
      K.box(x, g + h, z, 2.3, 0.12, 2.3, GREY);
      K.box(x, g + h + 0.12, z - 1.12, 2.3, 0.75, 0.05, YEL); K.box(x, g + h + 0.12, z + 1.12, 2.3, 0.75, 0.05, YEL); }
    for (const [x, z, h] of [decks[1], decks[2]]) { const g = gy(x, z); K.hip([[x - 1.3, z - 1.3], [x + 1.3, z - 1.3], [x + 1.3, z + 1.3], [x - 1.3, z + 1.3]], g + h + 1.8, g + h + 2.8, 1.25, h > 1.6 ? BLUE : RED); }
    { const g = gy(818.7, -880.5); K.box(818.75, g + 1.6, -880.5, 2.2, 0.1, 1.1, GREY); K.box(818.75, g + 1.7, -881.05, 2.2, 0.6, 0.05, BLUE); K.box(818.75, g + 1.7, -879.95, 2.2, 0.6, 0.05, BLUE); }
    { const g = gy(813.8, -881); K.add(new THREE.CylinderGeometry(0.45, 0.45, 3.6, 10, 1, true).rotateZ(0.45 - Math.PI / 2).translate(813.9, g + 0.85, -881.0), GREEN); }   // the tube slide off the west deck
    { const g = gy(822.6, -884); K.add(new THREE.BoxGeometry(0.9, 0.08, 3.4).rotateX(-0.5).translate(821.0, g + 1.0, -883.2), YEL); }        // a straight slide off the north side
    { const g = gy(828.5, -878); K.add(new THREE.BoxGeometry(2.6, 0.08, 0.9).rotateZ(-0.5).translate(828.0, g + 0.75, -878.0), GREEN); }    // a short slide off the east deck
    { const g = gy(816.5, -870.6); for (let i = 0; i < 4; i++) K.box(816.5, g + 0.2 + i * 0.3, -871.4 + i * 0.12, 1.6, 0.06, 0.06, RED); }    // climber up to the low deck
    { const g = gy(830.4, -882.0); K.box(830.4, g, -882.0, 0.15, 0.6, 0.15, POST); K.add(new THREE.SphereGeometry(0.4, 8, 4).scale(1.3, 0.8, 0.7).translate(830.4, g + 0.85, -882.0), BLUE); } }  // a spring rider
  // picnic tables on the grass east of the playground
  for (const [x, z] of [[835.5, -880.0], [835.0, -875.5], [838.5, -878.0]]) { const g = gy(x, z);
    K.box(x, g + 0.72, z, 1.8, 0.06, 0.75, WOOD); for (const d of [-0.6, 0.6]) K.box(x, g + 0.42, z + d, 1.8, 0.05, 0.28, WOOD);
    for (const e of [-0.7, 0.7]) K.box(x + e, g - 0.1, z, 0.08, 0.82, 1.4, WOOD); }

  // ---- soccer goals across the field (two small-sided pitches, goals facing each other east-west)
  const goal = (x, z, back) => { const g = gy(x, z);   // posts and crossbar along z, the net frame back toward `back` (x)
    for (const s of [-1, 1]) { K.box(x, g - 0.1, z + s * 3.0, 0.1, 2.1, 0.1, LINE); K.box(x + back * 0.7, g, z + s * 3.0, 1.4, 0.05, 0.05, LINE); }
    K.box(x, g + 1.95, z, 0.1, 0.1, 6.1, LINE); K.box(x + back * 1.4, g, z, 0.06, 0.06, 6.1, LINE); };
  goal(729.6, -830.0, -1); goal(781.6, -835.0, 1); goal(731.9, -803.2, -1); goal(785.0, -808.1, 1);

  // ---- the fenced kindergarten playground by the south-east entrance
  drape(...MORLEY_KPLAY, 0.045, MULCH, 6, 6);
  { const F = MORLEY_KPLAY;
    for (let i = 0; i < 4; i++) { const [x0, z0] = F[i], [x1, z1] = F[(i + 1) % 4], L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 2.5);
      for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; if (i === 3 && z > MORLEY_KGATE[0] && z < MORLEY_KGATE[1]) continue; post(x, z, 1.25, '#3a3d3f', 0.06); }
      const seg = (a, b) => { const xa = x0 + (x1 - x0) * a, za = z0 + (z1 - z0) * a, xb = x0 + (x1 - x0) * b, zb = z0 + (z1 - z0) * b, mx = (xa + xb) / 2, mz = (za + zb) / 2, ang = -Math.atan2(zb - za, xb - xa), l = Math.hypot(xb - xa, zb - za);
        for (const y of [0.12, 0.65, 1.18]) K.box(mx, gy(mx, mz) + y, mz, l, 0.045, 0.045, '#3a3d3f', ang); };   // rails (chain link: open, so no panel)
      if (i === 3) { const g0 = (z0 - MORLEY_KGATE[1]) / (z0 - z1), g1 = (z0 - MORLEY_KGATE[0]) / (z0 - z1); seg(0, g0); seg(g1, 1); } else seg(0, 1); }
    const x = 834.7, z = -797.5, g = gy(x, z);
    for (const [ex, ez] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) K.box(x + ex, g - 0.1, z + ez, 0.12, 2.3, 0.12, BLUE);
    K.box(x, g + 0.9, z, 1.9, 0.1, 1.9, GREY); K.hip([[x - 1.1, z - 1.1], [x + 1.1, z - 1.1], [x + 1.1, z + 1.1], [x - 1.1, z + 1.1]], g + 2.2, g + 2.8, 1.05, GREEN);
    K.add(new THREE.BoxGeometry(0.8, 0.07, 2.2).rotateX(0.42).translate(x, g + 0.5, z + 1.9), YEL);
    { const xs = 843.8, zs = -797.5, gs = gy(xs, zs); K.box(xs, gs, zs, 0.15, 0.5, 0.15, POST); K.add(new THREE.SphereGeometry(0.35, 8, 4).scale(1.3, 0.8, 0.7).translate(xs, gs + 0.75, zs), RED); } }

  // ---- the 1926 front block's hipped roof over its flat roof (massing part 10.6 m, t 13.2..41.5, s -0.3..15.2)
  { const r = [at(13.0, -0.5), at(41.7, -0.5), at(41.7, 15.4), at(13.0, 15.4)];
    K.hip(r, 10.55, 13.7, 7.6, '#6e6c6b'); }
}
export const morley = school('morley', {
  toWorld: toCenter, style: 'colonial', seed: 26, look: { wall: SC.brick, roof: SC.roofDark },
  doors: [[33, 0, { w: 2.8, style: 'classic', lantern: true }], [53, 50, { w: 2.4, style: 'classic' }], [33, 75, { w: 2.6 }]],
  texts: [[33, 0, ['MORLEY SCHOOL'], { h: 0.5, y: 8.5, col: SC.cast }]],
  sign: { t: 50, s: -26, face: [0, -1], lines: ['EDWARD W. MORLEY', 'ELEMENTARY SCHOOL'], panel: SC.green },
  flag: [64, 8], extra: morleyGrounds,
});
// the kindergarten yard's fence blocks the walker (landmarks/index.js blocksOf): thin rings round each run, the gate open
morley.blocks = (() => { const F = MORLEY_KPLAY, out = [], [ga, gb] = MORLEY_KGATE;
  const run = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L * 0.12, nz = dx / L * 0.12;
    out.push([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]]); };
  run(F[0], F[1]); run(F[1], F[2]); run(F[2], F[3]); run(F[3], [F[3][0], gb]); run([F[0][0], ga], F[0]);
  return out; })();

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
