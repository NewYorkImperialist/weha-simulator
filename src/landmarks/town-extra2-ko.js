// landmarks/town-extra2-ko.js: the Kingswood Oxford School campus on Kingswood Rd (OSM: Kingswood Oxford School, 170
// Kingswood Rd, grades 6-12; CAMA lists the parcel as 125 Kingswood Rd), eight school buildings the Center and town
// routes still drew as plain extrusions (ranking in town-extra-index.js). The campus lies inside the Center bbox: the
// keys are Center OSM ids (data/weha.json), built on both routes, and every coordinate here is in the Center frame
// (x = town x - 1273.194, z = town z - 119.973).
//
// Sources: OSM (the school, its fields; building outlines and Center heights); CT CAMA 2026 (2003 and earlier, brick,
// school / civic); CT 3D Buildings 2023 (hipped 38 deg on w157108776) and the CT ECO 2023 DSM / DEM per 3 m cell
// (part heights as roof minus the median ground around each footprint: numbers per builder); CT ECO 2023
// orthoimagery (the white field house roof, the skylight grid, the gabled halls and the cupola). Building names are
// not tagged and not guessed here. No ground photos: red brick with white trim and sash windows is the campus look
// from the aerial colours and era; window rhythm, doors and the fly tower's finish are guesses.
import { makeX2, X2 } from './town-extra2-kit.js';

const BR = X2.koBrick, TR = X2.koTrim;
const brick = (K, r, h, o = {}) => r && K.block(r, h, { wall: BR, coping: TR, cap: X2.roofDark, base: 0.6, trim: X2.lime, bay: 3.2, w: 1.3, ...o });

// w157108690: the dark-roofed wrap around the field house: a one-storey north wing over the tennis courts (~6.2,
// town x < 1748), a one-storey strip along the field house's east side (~5.8) and a three-storey block east of it
// (~13.6, west wall on the line town (1801, 466)-(1809, 512); a grid of skylights in the ortho).
export function ko690(ctx) {
  const K = makeX2(ctx);
  const F = K.axes([527.806, 346.027], [0.171, 0.985]);
  const blockE = K.band(F, null, null, 0, null), rest = K.band(F, null, null, null, 0);
  const wing = rest && K.wbox(null, null, 474.8, null, rest), strip = rest && K.wbox(474.8, null, null, null, rest);
  const H = [[wing, 6.2, 1], [strip, 5.8, 1], [blockE, 13.6, 3]].filter(p => p[0] && p[0].length >= 3);
  for (const [r, h, n] of H) brick(K, r, h, { n, others: H.filter(p => p[0] !== r && p[1] >= h).map(p => p[0]) });
  if (blockE && blockE.length >= 3) K.skylights(blockE, 13.6, 5.0, { inset: 3.5, w: 1.6, d: 1.6, ang: -0.17 });
  return K.mesh();
}

// w157108688: the field house, one tall hall under a white gable (DSM eaves ~7, ridge ~12.6), the ridge along its long
// axis. Guesses: a brick base, tan metal above with a clerestory band on the long sides.
export function ko688(ctx) {
  const K = makeX2(ctx), f = K.fit(K.ring), { F } = f;
  const E = K.gableOn(K.ring, F, 7.0, 12.6, { wall: X2.fieldTan, roof: X2.roofWhite, trim: TR });
  for (const e of E) {
    if (e.len < 5) continue;
    e.box(0, e.len, 0.5, 3.2, -0.1, 0.06, BR);
    e.box(-0.05, e.len + 0.05, 3.2, 3.45, -0.15, 0.12, TR);
    const side = Math.abs(e.nx * F.u[0] + e.nz * F.u[1]) < 0.5;
    if (side) K.ribbon(e, 2, e.len - 2, 4.6, 6.2, { step: 2.4, glass: X2.glassBlue });
  }
  return K.mesh();
}

// w156260862: the theatre / arts block: a 13.2 m core (town x 1786-1818, z 412-443) with a fly tower over its west part
// (~19.8, town z > 423.5), wrapped by ~10.2 m parts (10.6 on the east).
export function ko862(ctx) {
  const K = makeX2(ctx);
  const x0 = 512.806, xm = 523.806, x1 = 544.806, z0 = 292.027, zf = 303.527, z1 = 323.027;
  const P = [
    [K.wbox(null, null, null, z0), 10.2, 2], [K.wbox(null, z1, null, null), 10.2, 2], [K.wbox(null, z0, x0, z1), 10.2, 2], [K.wbox(x1, z0, null, z1), 10.6, 2],
    [K.wbox(x0, z0, xm, zf), 13.2, 3], [K.wbox(xm, z0, x1, z1), 13.2, 3], [K.wbox(x0, zf, xm, z1), 19.8, 0],
  ].filter(p => p[0] && p[0].length >= 3);
  for (const [r, h, n] of P) {
    const others = P.filter(p => p[0] !== r && p[1] >= h).map(p => p[0]);
    if (n) brick(K, r, h, { n, others });
    else { const E = brick(K, r, h, { windows: false, others }); for (const e of E) if (e.len > 4) e.bays(1, e.len - 1, 4.5, c => e.box(c - 0.3, c + 0.3, 13.4, h - 0.5, -0.05, 0.12, X2.brickDark)); }
  }
  return K.mesh();
}

// w157108689: a two-storey hall under a grey gable running east-west (DSM eaves ~7.4, ridge ~12.2, town x < 1830) and a
// one-storey flat part at its east end (~5.0).
export function ko689(ctx) {
  const K = makeX2(ctx);
  const W = K.wbox(null, null, 556.806, null), Ea = K.wbox(556.806, null, null, null);
  if (W) {
    const E = K.gableOn(W, K.tfr([1, 0]), 7.4, 12.2, { wall: BR, roof: X2.slateRoof, trim: TR });
    for (const e of E) if (e.len > 5 && Math.abs(e.nz) > 0.7) K.winRows(e, 1.2, e.len - 1.2, K.storeys(2, 6.9, 0.4), { bay: 3.2, w: 1.3, frame: TR, sill: true });
  }
  brick(K, Ea, 5.0, { n: 1, others: [W].filter(Boolean) });
  return K.mesh();
}

// w156262433: a tall gabled hall running north-south (town x 1878.5-1897.5; DSM eaves ~9.4, ridge ~13.2) with a white
// cupola at its north end, a two-storey wing on the east (~9.0), and on the west a ~8.4 m bay and a low one-storey
// part (~3.0).
export function ko433(ctx) {
  const K = makeX2(ctx);
  const hall = K.wbox(605.306, null, 624.306, null), east = K.wbox(624.306, null, null, null);
  const westHi = K.wbox(596.806, null, 605.306, null), westLo = K.wbox(null, null, 596.806, null);
  if (hall) {
    const E = K.gableOn(hall, K.axes([0, 0], [0, 1]), 9.4, 13.2, { wall: BR, roof: X2.slateRoof, trim: TR });
    for (const e of E) if (e.len > 4) K.winRows(e, 1.0, e.len - 1.0, K.storeys(2, 8.9, 0.4), { bay: 3.4, w: 1.4, frame: TR, sill: true });
    K.cupola(614.8, 366.4, 12.8, 2.4, { base: 2.0, belfry: 2.6, dome: X2.copperGreen, finial: 1.6, col: TR });
  }
  const P = [[east, 9.0, 2], [westHi, 8.4, 2], [westLo, 3.0, 1]].filter(p => p[0]);
  for (const [r, h, n] of P) brick(K, r, h, { n, others: [hall, ...P.filter(p => p[0] !== r && p[1] >= h).map(p => p[0])].filter(Boolean) });
  return K.mesh();
}

// w157108687: an L of three storeys under a white flat roof (~10.6) with a glazed roof light where the arms meet.
export function ko687(ctx) {
  const K = makeX2(ctx);
  brick(K, K.ring, 10.6, { n: 3, cap: X2.roofWhite });
  K.box(559.5, 10.65, 370.0, 6.0, 0.6, 4.0, X2.glassBlue, 0.6);
  return K.mesh();
}

// w156261823: a one-storey block (~4.2 west of town x 1929, ~5.0 east of 1942) with a square entrance pavilion under a
// red hipped roof on its north side (town x 1929-1942, z < 478).
export function ko823(ctx) {
  const K = makeX2(ctx);
  const W = K.wbox(null, null, 655.806, null), Ea = K.wbox(668.806, null, null, null);
  const mid = K.wbox(655.806, 358.027, 668.806, null), pav = K.wbox(655.806, null, 668.806, 358.027);
  const P = [[W, 4.2], [mid, 4.6], [Ea, 5.0]].filter(p => p[0]);
  for (const [r, h] of P) brick(K, r, h, { n: 1, others: [pav, ...P.filter(p => p[0] !== r && p[1] >= h).map(p => p[0])].filter(Boolean) });
  if (pav) K.hall(pav, { eave: 6.4, ridge: 10.0, roof: 'hip', n: 1, wall: BR, roofCol: X2.terracotta, trim: X2.lime, cornice: TR, quoins: false, base: 0.6, bay: 2.8, w: 1.2 });
  return K.mesh();
}

// w157108776: the hipped brick hall at the north of the campus (CT 3D hipped 38 deg; DSM a wide flat top at ~11.6 over
// eaves ~8) and its two-storey wing to the south (~6 / 9.6, town z > 364).
export function ko776(ctx) {
  const K = makeX2(ctx);
  const main = K.wbox(null, null, null, 244.027), wing = K.wbox(null, 244.027, null, null);
  if (main) K.hall(main, { eave: 8.0, ridge: 11.6, roof: 'hip', n: 2, wall: BR, roofCol: X2.slateRoof, trim: X2.lime, cornice: TR, quoins: true, base: 0.6, bay: 3.2, w: 1.3, inset: 4.0 });
  if (wing) K.hall(wing, { eave: 6.0, ridge: 9.6, roof: 'hip', n: 2, wall: BR, roofCol: X2.slateRoof, trim: X2.lime, cornice: TR, quoins: false, base: 0.6, bay: 3.0, w: 1.2, others: [main].filter(Boolean) });
  return K.mesh();
}
