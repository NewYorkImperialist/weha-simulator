// landmarks/town-nmain-churches.js: the two churches by North Main St and Fern St, inside the Center's bbox (so they
// are keyed by the Center's OSM ids in data/weha.json and built on both routes, like FARM_CENTER): the First Baptist
// Church of West Hartford (90 North Main St, 1938, also home to the German School of Connecticut) and the
// Universalist Church of West Hartford (433 Fern St).
//
// These rings arrive in the Center's frame (town-world.js moves the group), so each builder anchors its town-metre
// numbers to the ring's bbox centre (kit anchor(); the centres below are the rings' bbox centres in town metres).
//
// Sources: OSM (w156040988 First Baptist, 90 North Main St; w919292416 Universalist Church, 433 Fern St), CT 3D
// Buildings 2023 roof meshes (record ct23/727331/0: nave ridge 14.9, eaves ~10.5, the steeple's base at 16.7, a
// south wing ridge 12.5, an east wing ridge 11.1; ct23/856330/0: nave ridge 15.7, eaves ~11, flat wings 9.9 and
// 5.9), CT ECO Ortho_2023. Photos: historicbuildingsct.com "First Baptist Church, West Hartford" (white clapboard
// Greek Revival front: a full pediment over two Ionic columns between broad corner pilasters, three doors with the
// middle one green, a square tower, louvred belfry and a tall white spire; a white two-storey wing beside it; the
// 1938 church copies the 1858 one, per the page); Wikimedia Commons "Universalist Church, West Hartford CT" (2023:
// red brick, a tetrastyle white portico with a lunette in its pediment, a brick tower rising behind it to a white
// belfry, balustrade, octagonal lantern and a dark spire with a cross). The meshes stop at the ridges, so both
// steeple heights are read off the photos against the measured ridges (~33-35 m, guessed within a few metres).
import { makeUJ, UJ } from './town-usj-kit.js';

// A white steeple on frame F centred at (t, s): square stages [[half, y0, y1], ...], a lantern (octagon) and a spire.
function steeple(K, F, t, s, stages, { lantern = null, spire = null, spireCol = UJ.white, louvre = true } = {}) {
  const { THREE } = K;
  const ang = Math.atan2(-F.u[1], F.u[0]);
  for (const [i, [h, y0, y1, col = UJ.white]] of stages.entries()) {
    const r = K.rect(F, t - h, t + h, s - h, s + h);
    K.prism(r, y0, y1, col);
    K.prism(r, y1 - 0.35, y1, UJ.white, -0.18);
    for (const e of K.edges(r)) {
      e.box(-0.08, 0.35, y0, y1, -0.05, 0.12, UJ.white); e.box(e.len - 0.35, e.len + 0.08, y0, y1, -0.05, 0.12, UJ.white);
      if (louvre && i > 0) { e.arch(e.len / 2, h * 0.9, y0 + 0.6, y1 - 0.6 - h * 0.45, 0.02, '#3d3f44', 8); for (let y = y0 + 0.9; y < y1 - 1.2; y += 0.35) e.box(e.len / 2 - h * 0.45, e.len / 2 + h * 0.45, y, y + 0.06, 0.03, 0.1, UJ.white); }
    }
  }
  const [x, z] = F.xz(t, s);
  if (lantern) { const [r, y0, y1] = lantern; K.add(new THREE.CylinderGeometry(r, r, y1 - y0, 8).rotateY(Math.PI / 8 + ang).translate(x, (y0 + y1) / 2, z), UJ.white);
    K.add(new THREE.CylinderGeometry(r + 0.2, r + 0.2, 0.3, 8).rotateY(Math.PI / 8 + ang).translate(x, y1, z), UJ.white); }
  if (spire) { const [r, y0, y1] = spire; K.add(new THREE.CylinderGeometry(0.04, r, y1 - y0, 8).rotateY(Math.PI / 8 + ang).translate(x, (y0 + y1) / 2, z), spireCol);
    K.box(x, y1, z, 0.1, 1.6, 0.1, UJ.gold); K.box(x, y1 + 0.9, z, 0.8, 0.08, 0.08, UJ.gold, ang); }
}

// First Baptist Church (w156040988), 90 North Main St. The nave runs east from the front on North Main (axis ~10
// degrees south of east), ridge 14.9, eaves 10.5; tower over the front; wings to the south (ridge 12.5) and east
// (ridge 11.1, eaves 7.0) linked by a flat 7.0 block.
export function firstBaptist(ctx) {
  const K = makeUJ(ctx), W = K.anchor([1251.07, -634.83]);
  const F = K.axes(W(1238.6, -635), [0.986, -0.169]);              // t east along the nave, s north
  const ts = (x, z) => F.ts(W(x, z));
  const [tF, sM] = ts(1223.7, -631.5), [tB] = ts(1257.2, -640.5);
  const white = UJ.clap, sh = UJ.green;
  const halfW = 7.7, s0 = sM - halfW, s1 = sM + halfW;
  const nave = K.gableBlock(F, tF, tB, s0, s1, 10.5, 14.9, { along: 't', wall: white, roof: UJ.slate, ends: [false, true] });
  for (const E of nave.sides) {
    E.bays(2, E.len - 2, 4.2, c => { K.win(E, c, 1.6, 2.2, 8.2, { frame: white }); E.box(c - 1.3, c - 0.85, 2.0, 8.4, 0, 0.08, sh); E.box(c + 0.85, c + 1.3, 2.0, 8.4, 0, 0.08, sh); });
    E.band(10.0, 10.5, 0.3, UJ.white); E.box(-0.2, 0.6, K.foot, 10.0, -0.1, 0.2, UJ.white); E.box(E.len - 0.6, E.len + 0.2, K.foot, 10.0, -0.1, 0.2, UJ.white);
  }
  for (const E of nave.ends) {
    const front = E.nx * F.u[0] + E.nz * F.u[1] < -0.7, c = E.len / 2;
    if (!front) continue;
    // the front: broad corner pilasters, a recessed porch with two Ionic columns, three doors, the pediment pushed
    // forward over the porch on a full entablature
    const dp = 2.0;
    for (const s of [0.9, E.len - 0.9]) E.box(s - 0.9, s + 0.9, K.foot, 9.6, -0.1, dp, white);
    E.box(-0.2, E.len + 0.2, 9.6, 10.7, -0.1, dp + 0.15, UJ.white);
    E.box(1.8, E.len - 1.8, K.foot, 0.9, 0, dp + 0.3, '#b9b2a6');                 // porch floor (stone, from 1858)
    K.steps(E, 2.6, E.len - 2.6, 0.9, dp + 2.2, '#b9b2a6');
    for (const sd of [-1, 1]) { const [x, z] = E.at(c + sd * 2.7, dp - 0.45); K.cyl(x, z, 0.42, 0.36, 0.9, 9.2, UJ.white, 10); K.box(x, 9.15, z, 1.2, 0.4, 1.2, UJ.white); }
    const [ox, oz] = E.at(c, 0);
    K.gable([ox, oz], [E.nx, E.nz], [E.ux, E.uz], dp + 0.15, E.len + 0.4, 10.7, 14.9, UJ.slate, white, 0.35, [false, true]);
    K.pediment(E, -0.2, E.len + 0.2, 10.7, 4.2, { d: dp + 0.16, col: UJ.white, tymp: white });
    E.box(c - 0.9, c + 0.9, 0.9, 3.7, 0, 0.06, UJ.green); E.box(c - 1.2, c + 1.2, 3.7, 4.4, -0.05, 0.12, UJ.white);
    E.box(c - 1.15, c + 1.15, 4.2, 4.45, -0.05, 0.5, UJ.green);                    // the little green hood over it
    for (const sd of [-1, 1]) { E.box(c + sd * 4.6 - 0.6, c + sd * 4.6 + 0.6, 0.9, 3.4, 0, 0.06, UJ.green); K.win(E, c + sd * 4.6, 1.2, 5.2, 7.8, { frame: white }); }
    K.win(E, c, 1.4, 5.2, 7.8, { frame: white });
  }
  steeple(K, F, tF + 2.8, sM, [[2.8, 14.0, 17.4], [2.1, 17.4, 21.8]], { lantern: [1.5, 21.8, 23.9], spire: [1.35, 23.9, 33.5] });
  // the south wing (two storeys and an attic) and the east wing (two storeys), white clapboard with green shutters
  const [ta] = ts(1245.6, -627), [tb] = ts(1259.2, -622), [, sS] = ts(1252, -611.5);
  const south = K.gableBlock(F, ta, tb, sS, s0, 9.6, 12.5, { along: 's', wall: white, roof: UJ.slate, ends: [true, false] });
  const [te0] = ts(1257.5, -640), [te1, se0] = ts(1279.5, -625.5), [, se1] = ts(1274.4, -658.2);
  const east = K.gableBlock(F, te0 + 1.5, te1, Math.min(se0, se1), Math.max(se0, se1), 7.0, 11.1, { along: 's', wall: white, roof: UJ.slate });
  const link = K.rect(F, tB - 0.5, te0 + 1.6, s0 + 1, s1 - 3);
  K.prism(link, K.foot, 7.0, white); K.cap(link, 7.05, UJ.roofDark);
  for (const E of [...south.sides, ...south.ends, ...east.sides, ...east.ends]) {
    if (E.len < 3) continue;
    const top = south.sides.includes(E) || south.ends.includes(E) ? 9.6 : 7.0;
    K.winRows(E, 1.2, E.len - 1.2, top > 8 ? [[1.1, 3.0], [4.6, 6.5]] : [[1.0, 2.8], [4.0, 5.8]], { bay: 3.0, w: 1.0, frame: white });
    E.box(-0.15, 0.35, K.foot, top, -0.1, 0.12, UJ.white); E.box(E.len - 0.35, E.len + 0.15, K.foot, top, -0.1, 0.12, UJ.white);
    E.band(top - 0.35, top, 0.15, UJ.white);
  }
  return K.mesh();
}

// Universalist Church of West Hartford (w919292416), 433 Fern St. Front to the north on Fern St: a tetrastyle white
// portico (x 1391-1401, z -721..-717), the brick nave behind (ridge 15.7 along z, eaves 11.0), the tower over the
// front; flat brick school/hall wings to the south (9.9, then 5.9).
export function universalist(ctx) {
  const K = makeUJ(ctx), W = K.anchor([1400.77, -677.68]);
  const F = K.axes(W(1397.5, -705), [-0.069, -0.998]);               // t north along the nave, s west
  const ts = (x, z) => F.ts(W(x, z));
  const [tFr, sM] = ts(1396.4, -717.3), [tBk] = ts(1397.2, -689.8), [tPo] = ts(1396.2, -720.7);
  const brick = '#9a4532', halfW = 7.6;
  const nave = K.gableBlock(F, tBk, tFr, sM - halfW, sM + halfW, 11.0, 15.7, { along: 't', wall: brick, roof: UJ.slate, ends: [true, false] });
  for (const E of nave.sides) {
    E.bays(2.2, E.len - 2.2, 4.4, c => K.win(E, c, 1.8, 2.4, 8.6, { sill: true }));
    E.box(-0.25, E.len + 0.25, 10.4, 11.05, -0.3, 0.4, UJ.white);
    for (const s of [0.3, E.len - 0.3]) E.box(s - 0.55, s + 0.55, K.foot, 10.4, -0.1, 0.15, UJ.white);
  }
  for (const E of nave.ends) {
    const c = E.len / 2, front = E.nx * F.u[0] + E.nz * F.u[1] > 0.7;
    if (!front) continue;
    const dp = tPo - tFr;
    for (const s of [0.6, E.len - 0.6]) E.box(s - 0.7, s + 0.7, K.foot, 10.4, -0.1, 0.2, UJ.white);
    E.box(c - 5.3, c + 5.3, K.foot, 1.3, 0, dp + 0.2, '#c9c2b6');                    // porch floor
    K.steps(E, c - 4.2, c + 4.2, 1.3, dp + 3.0, '#c9c2b6');
    for (let i = 0; i < 4; i++) { const [x, z] = E.at(c - 3.9 + i * 2.6, dp - 0.5); K.cyl(x, z, 0.4, 0.34, 1.3, 9.6, UJ.white, 10); K.box(x, 9.55, z, 1.1, 0.35, 1.1, UJ.white); }
    for (const s of [c - 4.8, c + 4.8]) E.box(s - 0.45, s + 0.45, 1.3, 9.6, 0, 0.18, UJ.white);
    E.box(c - 5.3, c + 5.3, 9.9, 11.0, -0.1, dp + 0.1, UJ.white);
    const [ox, oz] = E.at(c, 0);
    K.gable([ox, oz], [E.nx, E.nz], [E.ux, E.uz], dp + 0.1, 10.6, 11.0, 13.6, UJ.slate, UJ.white, 0.3, [false, true]);
    K.pediment(E, c - 5.3, c + 5.3, 11.0, 2.6, { d: dp + 0.12, col: UJ.white });
    E.arch(c, 1.4, 11.6, 11.6, dp + 0.2, UJ.glass, 8);                               // the lunette
    for (const s of [c - 2.6, c, c + 2.6]) { E.box(s - 0.8, s + 0.8, 1.3, 4.3, 0, 0.06, '#e8e4da'); K.win(E, s, 1.2, 5.6, 7.9); }
    E.arch(c, 1.6, 4.3, 4.3, 0.05, UJ.white, 8);
  }
  // the tower: brick to above the pediment, a white belfry, a balustrade, the octagonal lantern, the dark spire
  steeple(K, F, tFr - 3.2, sM, [[2.7, 11.0, 17.0, brick], [2.3, 17.0, 21.6]], { lantern: [1.7, 22.2, 25.2], spire: [1.5, 25.2, 33.8], spireCol: '#3b3f4a' });
  const [bx, bz] = F.xz(tFr - 3.2, sM);
  K.box(bx, 21.6, bz, 4.8, 0.7, 4.8, UJ.white, Math.atan2(-F.u[1], F.u[0]));
  // the hall / school wings behind (flat, brick, two storeys then one)
  const fr = K.frame(1400, -660, W);
  const w1 = fr.box(1383, -690.3, 1416, -653.5), w2 = fr.box(1383, -653.5, 1418, -630);
  K.block(w1, 9.9, { wall: brick, n: 2, bay: 3.4, w: 1.4, others: [nave.r, w2].filter(Boolean), cap: UJ.membraneDark });
  K.block(w2, 5.9, { wall: brick, n: 1, bay: 3.4, w: 1.6, others: [w1].filter(Boolean), cap: UJ.membraneDark });
  return K.mesh();
}
