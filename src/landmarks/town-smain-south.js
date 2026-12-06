// landmarks/town-smain-south.js: South Main St from Corporate Center West to New Britain Ave, and New Britain Ave
// west of South Main (town route): 433 South Main (Corporate Center West), 445 South Main (Hartford HealthCare), the
// 450 South Main corner block (Dunkin', Bombay Olive), American Eagle Financial Credit Union (1245 NB Ave), 1253 NB
// Ave, and West Hartford United Methodist Church (1358 New Britain Ave).
//
// Sources: OSM (w919737386 American Eagle FCU; w919932535 West Hartford United Methodist Church; the Dunkin' and
// Bombay Olive nodes; the 433 / 445 South Main address points); CT 3D Buildings 2023 roof meshes per 2-3 m cell
// (heights above the record's ground, in each comment); CT ECO Ortho_2023 (roof plans and colours, which side the lots
// and entrances are on); CT CAMA assessor (year built, storeys, walls). No ground photos: the walls, windows and
// signs are a best guess from the year, the wall material and the roofs. The use of 1253 NB Ave is unknown.
import { makeSM, SM } from './town-smain-kit.js';

// Corporate Center West, 433 South Main St (ct23/856477/0; 1983, 3 storeys, concrete). CT 3D: a long flat roof
// 15.1-15.4 bent around the lot, mechanical penthouses 17.6-17.9 and a stair / elevator tower 18.9-19.4 at the west
// knee, a one-storey entry 7.3-7.4 tucked into the inside corner (x 1037-1052, z 3231-3244).
export function corpWest(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([1047.2, 3189.7], [0.997, 0.078]);              // t east along the north range, s north (v)
  const A = K.axes([1045.1, 3231.5], [-0.771, 0.636]);           // the entry lies on +s (south-east) of this line, t -6..16
  const entry = K.clip(K.ring, A, -6, 16, 0, 1e4);
  const tall = [K.clip(K.ring, A, -1e4, -6), K.clip(K.ring, A, 16, 1e4), K.clip(K.ring, A, -6, 16, -1e4, 0)].filter(r => r && r.length > 2);
  const E = tall.flatMap(r => K.flat(r, 15.3, '#c9c2b4', { cap: SM.roofLight, coping: '#d9d3c6', others: [...tall.filter(o => o !== r), entry].filter(Boolean) }));
  for (const e of E) {
    if (e.len < 3) continue;
    for (const [y0, y1] of [[1.2, 3.6], [5.9, 8.4], [10.6, 13.1]]) { e.plane(0.4, e.len - 0.4, y0, y1, 0.04, '#33404c'); }
    e.bays(0.4, e.len - 0.4, 1.5, (c, bw) => e.box(c - bw / 2 - 0.03, c - bw / 2 + 0.03, 1.2, 13.1, 0, 0.06, '#6b6f70'));
    for (const y of [3.6, 8.4, 13.1]) e.box(-0.05, e.len + 0.05, y, y + 0.12, -0.05, 0.1, '#d9d3c6');
  }
  if (entry && entry.length > 2) {
    K.prism(entry, K.foot, 7.3, '#c9c2b4'); K.cap(entry, 7.32, SM.roofLight, 0.2);
    for (const e of K.edges(entry)) if (e.len > 2) { e.plane(0.3, e.len - 0.3, 0, 6.6, 0.12, '#3a4753'); e.bays(0.3, e.len - 0.3, 1.8, (c, bw) => e.box(c - bw / 2 - 0.04, c - bw / 2 + 0.04, 0, 6.6, 0.1, 0.18, '#d9d3c6')); }
  }
  // penthouses
  const ang = Math.atan2(-R.F.u[1], R.F.u[0]);
  for (const [x, z, w, d] of [[1067, 3200, 6, 13], [1093, 3204, 4, 7], [1035, 3209, 8, 6], [1005, 3253, 13, 5], [1005, 3280, 12, 4], [1029, 3216, 5, 5]]) {
    const g = 15.3; K.box(x, g, z, w, 2.4, d, '#b9b3a6', ang);
  }
  K.box(1036, 15.3, 3229, 7, 3.8, 7, '#b9b3a6', ang);
  K.box(1081, 15.3, 3199, 4, 4.0, 4, '#b9b3a6', ang);
  return K.mesh();
}

// 445 South Main St (ct23/732979/0; 1977, brick, 1 storey; Hartford HealthCare offices). CT 3D: flat 4.1, raised
// clerestory / mechanical parts 5.0-5.7 and a 6.3-6.6 box near the south-east. White roof. Front east to South Main.
export function smain445(ctx) {
  const K = makeSM(ctx);
  K.store(K.ring, { h: 4.1, front: [0.996, 0.095], parapet: 5.0, wall: SM.brickBrown, trim: '#e5ddcf', shop: 2.6, bay: 2.2, cap: '#e8e7e4',
    signs: [[0.5, 'HARTFORD HEALTHCARE', '#2a3d6a', SM.white, 12]], signY: 3.0, signH: 0.75, backCol: SM.brickBrown,
    dress: (E, k) => { if (k === 'back' && E.len > 4) K.winRows(E, 0.8, E.len - 0.8, [[1.0, 2.6]], { bay: 2.6, w: 1.4, muntin: false }); } });
  const R = K.rot([1099, 3340], [0.995, 0.095]);
  const ang = Math.atan2(-R.F.u[1], R.F.u[0]);
  for (const [x, z, w, d, h] of [[1117, 3368, 7, 5, 2.4], [1112, 3345, 9, 4, 1.3], [1101, 3361, 3, 6, 1.4], [1095, 3351, 5, 4, 1.4]]) K.box(x, 4.1, z, w, h, d, '#9a8f82', ang);
  return K.mesh();
}

// 450 South Main St (ct23/732970/0; 1966, 3 shops): Dunkin' on the South Main / New Britain Ave corner, Bombay Olive.
// CT 3D: flat 4.4-4.6 with a mansard band to 5.7-6.0, a pitched east strip to 8.7 (x 1207-1213). Fronts west (the
// lot on South Main) and south (New Britain Ave).
export function smain450(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([1183.5, 3384.6], [0.1, -0.995]);              // t north along the west front, s east... (v = [-0.995, -0.1] west)
  const tE = R.sAt(1207, 3370);
  const main = R.part(-1e4, 1e4, tE, 1e4), east = R.part(-1e4, 1e4, -1e4, tE);
  const parts = [main, east].filter(Boolean);
  K.store(main, { h: 4.6, front: [-0.995, -0.1], parapet: 5.9, wall: '#c7b49a', trim: '#efe7d8', shop: 3.0, bay: 2.8, sideShop: true, others: parts, rtu: 2, seed: 5,
    awning: '#6b2e2a',
    signs: [[0.25, "DUNKIN'", '#f4efe6', '#e2691f', 4.5], [0.72, 'BOMBAY OLIVE', '#2d4a2f', '#f0e5c0', 6]], signY: 3.9, signH: 0.8 });
  if (east) {
    const P = K.frameOf(east, R.F.u);
    K.prism(east, K.foot, 4.6, '#c7b49a');
    K.gable(P.F.xz(P.t0, (P.s0 + P.s1) / 2), P.F.u, P.F.v, P.t1 - P.t0, (P.s1 - P.s0) / 2, 4.6, 8.7, '#5b5554', '#c7b49a', 0.4, [true, true]);
    for (const e of K.edges(east)) if (K.facing(e, [0.1, 0.995]) > 0.7) K.shopfront(e, 0.4, e.len - 0.4, { h: 3.0, bay: 2.4 });
  }
  // the south (New Britain Ave) wall of the main range: a second sign
  for (const e of K.edges(main)) if (K.facing(e, [0.1, 0.995]) > 0.7 && e.len > 5) K.sign(e, e.len * 0.5, 3.9, 4.7, "DUNKIN'", { board: '#f4efe6', col: '#d6248b', w: 4.5 });
  return K.mesh();
}

// American Eagle Financial Credit Union, 1245 New Britain Ave (w919737386; 2011, metal and glass). CT 3D: flat 4.6-
// 5.1, a raised glass lantern 6.2-6.4 over the banking hall, a drive-through canopy 3.6 on the east. Front north to
// New Britain Ave.
export function aeFcu(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([1183.3, 3452.3], [0.996, -0.086]);            // t east along the north front, s north (v)
  const tD = R.tAt(1230, 3455);
  const body = R.part(-1e4, tD), drive = R.part(tD, 1e4);
  const parts = [body, drive].filter(Boolean);
  K.store(body, { h: 5.0, front: R.F.v, parapet: 5.6, wall: '#c9c5bd', trim: '#7c8289', shop: 3.6, bay: 2.0, sideShop: true, others: parts, cap: SM.roofLight,
    signs: [[0.4, 'AMERICAN EAGLE', '#123b6d', SM.white, 12]], signY: 3.85, signH: 1.05, glass: '#3e5260', mullion: '#a8adb2' });
  // the glass lantern
  for (const [a, b] of [[R.tAt(1189, 3452), R.tAt(1196, 3452)], [R.tAt(1207, 3452), R.tAt(1216, 3452)]]) {
    const r = K.rect(R.F, a, b, -7, -0.5);
    K.prism(r, 5.0, 6.3, '#3e5260'); K.cap(r, 6.32, '#7c8289');
    for (const e of K.edges(r)) e.bays(0, e.len, 1.2, (c, bw) => e.box(c - bw / 2 - 0.03, c - bw / 2 + 0.03, 5.0, 6.3, 0, 0.06, '#a8adb2'));
  }
  if (drive) {
    const P = K.frameOf(drive, R.F.u);
    K.cap(drive, 3.6, '#7c8289'); K.prism(drive, 2.9, 3.6, '#c9c5bd');
    for (const [t, s] of [[P.t1 - 0.4, P.s0 + 0.4], [P.t1 - 0.4, P.s1 - 0.4]]) { const [x, z] = P.F.xz(t, s); K.box(x, K.gy(x, z), z, 0.4, 3.0 - K.gy(x, z), 0.4, '#a8adb2', 0); }
  }
  return K.mesh();
}

// 1253 New Britain Ave (ct23/856456/0; 1991, brick, 1 storey; use unknown). CT 3D: hipped, eaves ~5.5, ridges 9.8
// along the east and west wings with a lower hipped middle, a 3.7 flat ell to the south-east. Front north.
export function nb1253(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([1099.3, 3457.9], [0.994, -0.11]);             // t east along the north front, s north (v)
  const tS = R.tAt(1133.8, 3478.8), sS = R.sAt(1133.8, 3478.8);
  const main = R.part(-1e4, 1e4, sS, 1e4), ell = R.part(tS - 2, 1e4, -1e4, sS);
  K.prism(main, K.foot, 5.5, '#a35a42');
  const P = K.frameOf(main, R.F.u);
  K.hipRect(P.F, P.t0, P.t1, P.s0, P.s1, 5.5, 9.8, '#8f7c76', 0.5);
  for (const t of [P.t0 + 3.2, P.t1 - 3.2]) { const [x, z] = P.F.xz(t, (P.s0 + P.s1) / 2); K.chimney(x, z, 8.6, 10.6, 1.0, 1.0, '#8b4a3a', Math.atan2(-R.F.u[1], R.F.u[0])); }
  for (const E of K.edges(main)) {
    if (E.len < 2) continue;
    E.box(-0.05, E.len + 0.05, K.foot, 0.5, -0.2, 0.06, SM.concrete);
    if (E.len > 4) E.bays(1, E.len - 1, 3.0, c => K.colonialWin(E, c, 1.1, 1.0, 3.6, { frame: SM.white, casing: '#2f3a33' }));
    if (K.facing(E, R.F.v) > 0.7) { const c = E.len / 2; E.box(c - 2.2, c + 2.2, 3.9, 4.2, 0, 1.8, SM.white); E.plane(c - 1.1, c + 1.1, 0, 2.6, 0.1, SM.glassDark) }
  }
  if (ell) { K.prism(ell, K.foot, 3.7, '#a35a42'); K.cap(ell, 3.72, SM.roofDark); }
  return K.mesh();
}

// West Hartford United Methodist Church, 1358 New Britain Ave (ct23/734494/0; 1970, brick). CT 3D (2-4 m cells):
// the sanctuary a north-south block x 373-389, z 3576-3609, its roof 10.7-11.6 (a low gable over tall walls); a
// low flat education wing 3.4 to the west and north with a few raised parts 4.5-4.9; a square tower-like block 6.5-
// 7.9 at x 364-370, z 3571-3584 (the narthex / bell tower). Front south toward New Britain Ave. Walls red brick,
// tall slit windows, a white cross: all a best guess for a 1970 Methodist church.
export function whumc(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([373.6, 3607.9], [-0.206, -0.979]);            // t north along the sanctuary, s west... v = [-0.979, 0.206]
  const brick = '#9c5a45', roof = '#4f5361';
  const tW = R.tAt(383, 3578.1);
  const sE = R.sAt(389.1, 3607.1), sW = R.sAt(373.6, 3607.9);
  const sanct = K.gableBlock(R.F, -1.4, tW, Math.min(sE, sW), Math.max(sE, sW), 10.4, 11.9, { along: 't', wall: brick, roof, ov: 0.5 });
  const wing = R.part(-1e4, 1e4, Math.max(sE, sW) - 0.2, 1e4), nwing = R.part(tW - 0.2, 1e4, -1e4, Math.max(sE, sW));
  for (const r of [wing, nwing]) if (r) {
    K.prism(r, K.foot, 3.4, brick); K.cap(r, 3.42, SM.roofDark);
    for (const e of K.edges(r)) if (e.len > 3) { e.box(-0.05, e.len + 0.05, 3.0, 3.45, -0.05, 0.12, '#e2ddd2'); e.bays(0.8, e.len - 0.8, 2.6, c => e.plane(c - 0.8, c + 0.8, 0.9, 2.4, 0.05, SM.glass)); }
  }
  // tall slit windows down the sanctuary sides, a brick front with a big cross
  for (const E of sanct.sides) E.bays(1.2, E.len - 1.2, 3.0, c => { E.plane(c - 0.35, c + 0.35, 1.0, 9.4, 0.05, '#4a506b'); E.box(c - 0.45, c + 0.45, 0.9, 1.0, 0, 0.12, '#e2ddd2'); });
  const front = sanct.ends.find(e => K.facing(e, [0.206, 0.979]) > 0.7);
  if (front) {
    const c = front.len / 2;
    front.box(c - 0.3, c + 0.3, 3.8, 9.6, 0, 0.18, '#f1eee6'); front.box(c - 1.6, c + 1.6, 7.5, 8.1, 0, 0.18, '#f1eee6');
    front.plane(c - 2.0, c + 2.0, 0, 3.0, 0.08, SM.glassDark); front.box(c - 3.0, c + 3.0, 3.0, 3.4, 0, 3.0, '#e2ddd2');
    for (const s of [c - 2.6, c + 2.6]) { const [x, z] = front.at(s, 2.8); K.box(x, K.gy(x, z), z, 0.35, 3.0 - K.gy(x, z), 0.35, '#e2ddd2', 0); }
  }
  // the tower block by the west side of the sanctuary
  const tw = K.rect(R.F, R.tAt(366, 3575), R.tAt(366, 3583), R.sAt(370, 3579), R.sAt(364, 3579));
  K.prism(tw, K.foot, 7.9, brick); K.cap(tw, 7.92, SM.roofDark);
  for (const e of K.edges(tw)) { e.box(-0.1, e.len + 0.1, 7.5, 8.0, -0.1, 0.15, '#e2ddd2'); e.plane(e.len / 2 - 0.4, e.len / 2 + 0.4, 5.0, 7.2, 0.06, '#3b3d42'); }
  return K.mesh();
}
