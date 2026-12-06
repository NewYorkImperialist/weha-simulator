// landmarks/town-east-albany.js: Albany Ave (US 44) from Bishops Corner east to Prospect Ave (town route): the
// 1957 apartments and small offices just east of the Corner, Bishops Place (2015) and the big condominium beside it,
// Chabad House and its brick neighbour, Young Israel of West Hartford, and Calvary Church at Prospect Ave.
//
// Sources: OSM (Chabad House w919006015, Young Israel w919006006, Calvary Church r11613404, addresses); listings for
// Bishops Place (2432 Albany Ave, three storeys); CT 3D Buildings 2023 roof meshes (h / eave / ridge in each comment;
// Calvary's sanctuary ridge and wing heights from the mesh grid); CT ECO Ortho_2023 (roof plans and colours, where the
// lots and doors are); CT CAMA (year, storeys, wall). No ground photos: walls, windows, doors and signs are a best
// guess from the type, year and assessor wall material.
import { makeEA, EA } from './town-east-kit.js';

const SOUTH = [0.15, 0.99], NORTH = [-0.15, -0.99];   // Albany runs a little north of east here
const W = (x0, z0, x1, z1) => ({ t0: x0, t1: x1, s0: -z1, s1: -z0 });   // a world box as a part of the world frame

// 1957 apartments on the Bishops Corner side (w167089191; brick, 2 storeys). CT 3D: gabled, eave 6.7, ridge 8.2-8.6
// (pitch 22). Two offset bars with N-S ridges.
export function albanyApts(ctx) {
  const K = makeEA(ctx), F = K.axes([0, 0], [1, 0]);
  K.houseParts(F, [
    { ...W(1096.3, -2585.6, 1106.2, -2566.0), eave: 6.7, ridge: 8.5, roof: 'gable-s' },
    { ...W(1090.4, -2567.6, 1100.2, -2548.1), eave: 6.7, ridge: 8.5, roof: 'gable-s' },
  ], { wall: EA.brick, roofCol: '#6f7078', trim: EA.white, storeys: 2, front: NORTH, portico: false, base: EA.concrete });
  return K.mesh();
}

// small 1964 office, north side by Bishops Corner (ct23/725493/0; concrete, 2 storeys). CT 3D flat 9.7 (stair head
// 11.2). White roof. Light panel walls, ribbon windows; the stepped east wall is a row of angled bays.
export function albany1964(ctx) {
  const K = makeEA(ctx);
  K.block(K.ring, 9.2, { wall: EA.eifs, coping: '#b9b3a6', cap: EA.membrane, n: 2, bay: 2.6, w: 1.9, base: 0.6, trim: EA.concrete });
  for (const E of K.edges()) if (K.facing(E, SOUTH) > 0.8 && E.len > 8) { K.door(E, E.len / 2, 1.8, 2.4, EA.glassDark); E.box(E.len / 2 - 1.6, E.len / 2 + 1.6, 2.5, 2.75, 0, 1.4, EA.charcoal); }
  return K.mesh();
}

// small gabled office on the south side by the Corner (w919005560; 1963, wood, 1 storey). CT 3D eave 5.5, ridge 7.0.
export function albany1963(ctx) {
  const K = makeEA(ctx);
  K.house(K.ring, { eave: 4.6, ridge: 7.0, wall: '#d9d2c1', roof: '#555a66', storeys: 1, frontDir: NORTH, shutter: '#2f3a33', chimney: false });
  return K.mesh();
}

// Bishops Place apartments, 2432 Albany Ave (ct23/728482/0; 2015, three storeys). CT 3D flat 10.3, stair heads to
// 11.7. Dark membrane roof. Tan siding over a brick ground floor, balconies on the street side.
export function bishopsPlace(ctx) {
  const K = makeEA(ctx);
  const E = K.block(K.ring, 10.3, { wall: '#c8b496', coping: '#7d6a58', cap: EA.membraneDark, windows: false, base: 0.6, trim: EA.concrete });
  const rows = K.storeys(3, 9.7, 0.3);
  for (const e of E) {
    if (e.len < 3) continue;
    // brick ground floor above the concrete base, its windows on the brick face (the brick box used to stand over the
    // base band and the window surrounds at 0-1 cm and z-fought)
    e.box(-0.04, e.len + 0.04, 0.6, 3.3, -0.2, 0.06, EA.brickBrown);
    K.winRows(e, 0.8, e.len - 0.8, rows.slice(0, 1), { bay: 3.0, w: 1.4, muntin: false, d: 0.06 });
    K.winRows(e, 0.8, e.len - 0.8, rows.slice(1), { bay: 3.0, w: 1.4, muntin: false });
    e.box(-0.1, e.len + 0.1, 3.3, 3.5, -0.2, 0.14, EA.white);
    for (const y of [3.5, 6.8]) e.box(-0.02, e.len + 0.02, y, y + 0.08, -0.1, 0.08, '#e9e1d1');
    if (K.facing(e, SOUTH) > 0.8 && e.len > 12) {
      e.bays(1.5, e.len - 1.5, 6.2, c => { for (const y of [3.6, 6.9]) { e.box(c - 1.3, c + 1.3, y, y + 0.15, 0, 1.4, EA.concrete); e.box(c - 1.3, c + 1.3, y + 0.15, y + 1.1, 1.35, 1.42, EA.charcoal); } });
    }
  }
  // the entrance: a canopy and the name on the south front of the east wing
  const ent = E.filter(e => K.facing(e, SOUTH) > 0.8 && e.len > 20).sort((a, b) => b.len - a.len)[0];
  if (ent) {
    ent.plane(ent.len / 2 - 1.5, ent.len / 2 + 1.5, 0.05, 2.7, 0.1, EA.glassDark);
    ent.box(ent.len / 2 - 2.4, ent.len / 2 + 2.4, 2.9, 3.2, 0, 2.2, EA.charcoal);
    K.text(ent, ent.len / 2, 7.9, 'BISHOPS PLACE', { h: 0.55, col: '#f1ece2', d: 0.12 });
  }
  return K.mesh();
}

// condominium block east of Bishops Place (ct23/724823/0). CT 3D: hipped, eave 14.1, ridge 18.5, towers 23.7. An L:
// a long bar running north from the Albany Ave frontage and a wing along the street (its front bowed). Four storeys of
// light brick with a dark shingled hip (drawn as a broad mansard so the bowed front and the courtyard notch close).
export function albanyCondo(ctx) {
  const K = makeEA(ctx);
  K.prism(K.ring, K.foot, 14.1, '#c9b59a');
  for (const e of K.edges()) {
    if (e.len < 1.0) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.9, -0.2, 0.08, EA.concrete);
    e.box(-0.25, e.len + 0.25, 13.7, 14.15, -0.3, 0.3, EA.white);
    e.box(-0.03, e.len + 0.03, 3.6, 3.75, -0.1, 0.05, '#e2d6c1');
    if (e.len > 2.4) K.winRows(e, 0.6, e.len - 0.6, K.storeys(4, 13.4, 0.6), { bay: 3.2, w: 1.3, muntin: true, frame: '#efe9dc' });
  }
  K.hip(K.insetRing(K.ring, -0.35), 13.95, 17.0, 2.9, '#5a5257', '#4f4a4f');
  // a few gabled dormers on the long street wing
  for (const e of K.edges()) if (K.facing(e, SOUTH) > 0.9 && e.len > 12) K.dormers(e, 2, e.len - 2, 14.1, 2.9, 2.9, { n: Math.round(e.len / 9), w: 1.6, h: 1.4, col: EA.white, roof: '#5a5257' });
  return K.mesh();
}

// Chabad House of Greater Hartford, 2352 Albany Ave (w919006015; 1988, 2 storeys). CT 3D gabled, eave 8.6, ridge 11.6
// (pitch 19), ridge N-S, gable end to Albany Ave. Light stucco, a central entrance with the name over it.
export function chabad(ctx) {
  const K = makeEA(ctx), F = K.axes([0, 0], [1, 0]);
  K.houseParts(F, [{ ...W(1480.5, -2696.2, 1497.0, -2673.0), eave: 8.4, ridge: 11.6, roof: 'gable-s' }],
    { wall: '#e4dccb', roofCol: '#6e5f63', trim: EA.white, storeys: 2, front: SOUTH, bay: 3.2, winW: 1.1, base: EA.concrete });
  for (const e of K.edges(K.rect(F, 1480.5, 1497.0, 2673.0, 2696.2))) if (K.facing(e, SOUTH) > 0.9) {
    K.sign(e, e.len / 2, 8.75, 9.65, 'CHABAD HOUSE', { board: EA.navy, col: '#f1e3b0', w: 7.0 });
  }
  return K.mesh();
}

// brick colonial next to Chabad House (ct23/856293/0; 1948, 2 storeys, exempt). CT 3D gabled, ridge 8.4 (pitch 35):
// a main block with an east-west ridge and a gabled wing on the west.
export function chabadHouse2(ctx) {
  const K = makeEA(ctx), F = K.axes([0, 0], [1, 0]);
  K.houseParts(F, [
    { ...W(1504.8, -2686.0, 1518.6, -2677.7), eave: 5.2, ridge: 8.4, roof: 'gable-t' },
    { ...W(1502.4, -2681.9, 1513.3, -2673.4), eave: 5.0, ridge: 7.9, roof: 'gable-s' },
  ], { wall: EA.brick, roofCol: '#5c5f69', trim: EA.white, storeys: 2, shutter: '#2b3530', front: SOUTH, chimneys: [[1517, -2682, 5, 9.4]] });
  return K.mesh();
}

// Young Israel of West Hartford, 2240 Albany Ave (w919006006; 1978, 1 storey). CT 3D gabled, eave 6.0, ridge 8.8
// (pitch 17); the ridge runs with the long axis, the south gable faces Albany Ave. Tan brick, a tall glazed gable
// with the Star of David, the name on the entrance canopy.
export function youngIsrael(ctx) {
  const K = makeEA(ctx);
  const R = K.rot([1899.0, -2721.6], [0.17, 0.985]);           // t runs south (to Albany), s to the east
  K.houseParts(R.F, [{ t0: R.t0, t1: R.t1, s0: R.s0, s1: R.s1, eave: 6.0, ridge: 8.8, roof: 'gable-t' }],
    { wall: '#c4a17c', roofCol: '#7d7f87', trim: '#e9e3d6', storeys: 1, front: SOUTH, bay: 3.6, winW: 1.2, base: EA.concrete, portico: false });
  for (const e of K.edges(K.rect(R.F, R.t0, R.t1, R.s0, R.s1))) if (K.facing(e, SOUTH) > 0.9) {
    const c = e.len / 2;
    for (const k of [-2, -1, 0, 1, 2]) e.plane(c + k * 1.6 - 0.6, c + k * 1.6 + 0.6, 3.2, 5.6 + (2 - Math.abs(k)) * 0.9, 0.05, EA.glassBlue);
    e.box(c - 3.2, c + 3.2, 2.7, 3.05, 0, 2.6, '#6b5a4b');
    for (const sd of [-1, 1]) e.box(c + sd * 3.0 - 0.15, c + sd * 3.0 + 0.15, 0, 2.7, 2.3, 2.6, '#6b5a4b');
    e.plane(c - 1.0, c + 1.0, 0.05, 2.6, 0.06, EA.glassDark);
    K.text(e, c, 2.75, 'YOUNG ISRAEL', { h: 0.28, col: '#f1ece2', d: 2.62 });
    // the star: two triangles, gold, high in the gable
    const [sx, sz] = e.at(c, 0.12), n = [e.nx, 0, e.nz], y = 7.35, r = 0.65;
    for (const a0 of [Math.PI / 2, -Math.PI / 2]) {
      const P = [0, 1, 2].map(i => { const a = a0 + i * Math.PI * 2 / 3; return [sx - e.ux * Math.cos(a) * r, y + Math.sin(a) * r, sz - e.uz * Math.cos(a) * r]; });
      K.tri(P[0], P[1], P[2], EA.gold, n);
    }
  }
  return K.mesh();
}

// Calvary Church, 1855 Albany Ave at Prospect Ave (ct23/988289/0; 1974, brick). CT 3D: the sanctuary on the west is
// a front-gabled hall (eave ~4.1, ridge 9.2, ridge N-S, its gable on Albany Ave); the rest is a flat one-storey wing
// at 3.0 with a raised two-storey block (6.4) at its east end. Dark brown shingles, red brick, white trim.
export function calvary(ctx) {
  const K = makeEA(ctx), F = K.axes([0, 0], [1, 0]);
  const sanct = K.rect(F, 3371.6, 3386.9, 2658.0, 2686.0);
  K.prism(sanct, K.foot, 4.2, EA.brick);
  K.gable(F.xz((3371.6 + 3386.9) / 2, 2658.0), F.v, F.u, 28.0, 15.3, 4.2, 9.3, '#4f3f38', EA.brick, 0.45, [true, true]);
  const wing = K.wbox(3386.9, null, null, null), low = K.wbox(null, -2658.0, 3386.9, null), high = K.rect(F, 3397, 3420, 2658, 2672);
  K.flatPart(wing, 3.0, EA.brick, e => { if (e.len > 3) K.winRows(e, 0.8, e.len - 0.8, [[1.0, 2.2]], { bay: 3.4, w: 1.6, muntin: false }); }, { cap: EA.membraneDark, coping: EA.white, others: [sanct, high] });
  K.flatPart(low, 3.1, EA.brick, null, { cap: EA.membraneDark, coping: EA.white, others: [sanct] });
  K.flatPart(high, 6.4, EA.brick, e => { if (e.len > 3) K.winRows(e, 0.8, e.len - 0.8, K.storeys(2, 6.0, 0.3), { bay: 3.4, w: 1.6, muntin: false }); }, { cap: EA.membraneDark, coping: EA.white });
  for (const e of K.outerEdges(sanct, [])) {
    if (K.facing(e, [0, -1]) > 0.9) {                                       // the gable on Albany Ave
      const c = e.len / 2;
      e.box(-0.1, e.len + 0.1, K.foot, 0.6, -0.2, 0.08, EA.concrete);
      K.pediment(e, -0.1, e.len + 0.1, 4.2, 5.1, { d: 0.06, tymp: EA.brick });
      e.plane(c - 0.8, c + 0.8, 2.4, 7.3, 0.05, EA.stained);
      e.box(c - 1.0, c + 1.0, 2.3, 2.4, -0.05, 0.1, EA.white);
      const [x, z] = e.at(c, -0.6); K.cross(x, z, 9.2, 2.4, 0);
      K.sign(e, c - 4.2, 1.2, 2.0, 'CALVARY CHURCH', { board: EA.white, col: '#3b2a22', w: 5.0 });
    } else if (Math.abs(K.facing(e, [1, 0])) > 0.9 && e.len > 10) {
      e.bays(2, e.len - 2, 4.0, c => K.gothic(e, c, 1.1, 0.9, 3.0, { frame: EA.white }));
    }
  }
  return K.mesh();
}
