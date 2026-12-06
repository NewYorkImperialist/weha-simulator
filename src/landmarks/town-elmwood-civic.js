// landmarks/town-elmwood-civic.js: Elmwood center's civic buildings on New Britain Ave (town route): Elmwood
// Community Church (24-26 Newington Rd), St. Brigid Church (1088 New Britain Ave), Fire Station 3 (1068 New Britain
// Ave), the Faxon Branch Library (1073 New Britain Ave) and the Elmwood Community Center (1106 New Britain Ave, the
// old Elmwood Elementary School on the Beachland Park side).
//
// Sources: OSM (w919736871, w188207009, w186053191, w186051490, names / addresses); CT 3D Buildings 2023 roof meshes
// read per 2-4 m cell as height above the record's ground (numbers in each builder's comment); CT ECO Ortho_2023
// (roof plans and colours). Ground photos: Wikimedia Commons (John Phelan, CC BY 4.0, Jan 2024) "Elmwood Community
// Church, Elmwood CT", "West Hartford Station 3, Elmwood CT", "Elmwood Community Center, Elmwood CT";
// historicbuildingsct.com (Elmwood Community Church: Colonial Revival, built 1926-28, steeple raised 1958).
// No ground photo found of St. Brigid or the Faxon Library: their walls are a best guess from the roofs, the
// assessor (1951 / 1954, masonry) and the type.
import { makeSM, SM } from './town-smain-kit.js';

// Elmwood Community Church (w919736871 = ct23/856397/0). CT 3D: nave ridge 13.4 running ESE from the Newington Rd
// front, eaves ~8.5; the tower's square base 14.9 just behind the west gable (the spire is not in the mesh); a flat
// two-storey parish wing 9.1 at the east end, wider than the nave. Photos: red brick, white tetrastyle portico across
// the west front with a red door, brick gable with a white raking cornice, white clapboard tower base with an
// oculus, louvred belfry, a lantern and a tall white spire; tall round-headed windows down the sides.
export function elmwoodChurch(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([2216.7, 3463.4], [18.9, 7.6]);           // t = east-south-east from the nave's NW corner, s = north
  const tN = R.tAt(2235.6, 3471.0), sN = R.sAt(2216.7, 3463.4), sS = R.sAt(2211.5, 3476.4), tP = R.tAt(2209.7, 3473.4);
  const brick = SM.brick, white = SM.white, eave = 8.4, ridge = 13.4;
  // nave
  const nave = K.gableBlock(R.F, 0, tN, sS, sN, eave, ridge, { along: 't', wall: brick, roof: SM.shingleGrey, ov: 0.35, ends: [true, false] });
  for (const E of nave.sides) {
    E.box(-0.3, E.len + 0.3, eave - 0.55, eave + 0.05, -0.3, 0.35, white);           // cornice
    E.box(-0.05, E.len + 0.05, K.foot, 0.9, -0.2, 0.06, SM.lime);
    E.bays(1.6, E.len - 1.0, 4.2, c => K.archWindow(E, c, 1.4, 2.4, 6.2, { glass: '#4a5468', frame: white }));
  }
  for (const E of nave.ends) {
    if (E.nx > 0) continue;
    K.pediment(E, -0.1, E.len + 0.1, eave, ridge - eave, { d: 0.08, tymp: brick });
    K.archWindow(E, E.len * 0.22, 1.1, 2.0, 5.0, { frame: white }); K.archWindow(E, E.len * 0.78, 1.1, 2.0, 5.0, { frame: white });
    const c = E.len / 2;
    E.box(c - 1.3, c + 1.3, 1.1, 4.4, -0.1, 0.1, white);                               // door surround + hood
    E.plane(c - 0.9, c + 0.9, 1.2, 3.8, 0.12, SM.redDoor); E.box(c - 0.03, c + 0.03, 1.2, 3.8, 0.1, 0.15, '#7d1c20');
    K.pediment(E, c - 1.5, c + 1.5, 4.4, 0.8, { d: 0.25 });
  }
  // the portico across the west front: four columns, a flat entablature at the eave, steps, a raised floor
  const Ef = K.edges(K.rect(R.F, tP, 0, sS, sN)).find(e => e.nx < -0.7 && e.len > 6);
  if (Ef) {
    const s0 = 0.6, s1 = Ef.len - 0.6, dp = 0;
    Ef.box(s0 - 0.4, s1 + 0.4, K.foot, 1.2, -0.1, 0.2, brick);                      // podium
    K.steps(Ef, Ef.len * 0.3, Ef.len * 0.7, 1.2, 2.6, SM.concrete);
    for (let i = 0; i < 4; i++) {
      const s = s0 + 0.5 + (s1 - s0 - 1) * i / 3, [x, z] = Ef.at(s, dp - 0.45);
      K.column(x, z, 0.36, 1.2, eave - 0.9, white);
    }
    Ef.box(s0 - 0.3, s1 + 0.3, eave - 0.9, eave + 0.05, -0.1, 0.2, white);
    Ef.box(s0 - 0.45, s1 + 0.45, eave - 0.05, eave + 0.3, -0.1, 0.35, white);
  }
  const portico = K.rect(R.F, tP, 0, sS + 0.2, sN - 0.2);
  K.cap(portico, eave + 0.02, SM.roofLight);
  K.prism(portico, K.foot, 1.2, SM.brick);
  // tower: square white base rising out of the roof behind the gable, belfry, lantern, spire
  const [tx, tz] = R.F.xz(2.6, (sS + sN) / 2), ang = Math.atan2(-R.F.u[1], R.F.u[0]);
  K.steeple(tx, tz, ridge - 2.2, 15.4, 2.1, { ang, belfry: 3.0, lantern: 1.9, tip: 28.5 });
  // parish wing: flat two-storey brick block behind the nave
  const wing = R.part(tN - 0.2, 1e4);
  K.block(wing, 9.1, { wall: SM.brickBrown, n: 2, bay: 3.0, w: 1.1, cap: SM.membraneDark, coping: SM.lime, others: [nave.r] });
  K.chimney(...R.F.xz(tN + 6, sN - 2), 9, 10.6, 0.9, 1.2, SM.brickDark, ang);
  // flagpole on the lawn by the front
  const [fx, fz] = R.F.xz(tP - 6, sN + 2), gy = K.gy(fx, fz);
  K.cyl(fx, fz, 0.08, 0.05, gy - 0.3, gy + 10, SM.white, 6);
  K.box(fx + 0.6, gy + 8.6, fz, 1.6, 0.9, 0.04, SM.red, ang);
  return K.mesh();
}

// St. Brigid Church (ct23/729501/0), 1088 New Britain Ave (1951). CT 3D: one steep gable (45 deg) the full length,
// ridge 12.6 running SSW from the New Britain Ave front, side walls ~4.6; a low wing on the west by the front (7.7-
// 9.1) and a flat sacristy on the east at the back (~4.4). Ortho: light grey roof. Walls, windows, the front window
// and the bellcote are a best guess (no photo found).
export function stBrigid(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([2342.0, 3449.8], [8.0, 22.4]);           // t = from the front (NNW) to the back, s = east-north
  const wall = '#c9ab84', trim = SM.lime, roof = SM.tileGrey;
  const sW = R.sAt(2329.3, 3460.9), sE = R.sAt(2352.1, 3478.1), tF = R.tAt(2329.4, 3455.6), tB = R.tAt(2353.5, 3491.5);
  const nave = K.gableBlock(R.F, tF, tB, sW, sE, 4.6, 12.6, { along: 't', wall, roof, ov: 0.5 });
  for (const E of nave.sides) {
    E.box(-0.05, E.len + 0.05, K.foot, 0.7, -0.2, 0.06, trim);
    E.bays(2, E.len - 2, 3.6, (c, bw, i) => { E.box(c - bw / 2 - 0.3, c - bw / 2 + 0.3, K.foot, 4.5, -0.1, 0.55, wall); E.plane(c - 0.55, c + 0.55, 1.0, 3.9, 0.04, '#44506b'); E.box(c - 0.7, c + 0.7, 0.8, 1.0, -0.1, 0.12, trim); E.box(c - 0.7, c + 0.7, 3.9, 4.1, -0.1, 0.1, trim); });
  }
  const ang = Math.atan2(-R.F.u[1], R.F.u[0]);
  for (const E of nave.ends) {
    const c = E.len / 2, front = K.facing(E, [-R.F.u[0], -R.F.u[1]]) > 0.7;
    if (!front) { K.gothic(E, c, 1.6, 2.5, 6.5, { glass: '#44506b', frame: trim }); continue; }
    // the front: a stone frame up the middle, a tall triple window, the doors under a flat canopy, a cross at the apex
    E.box(c - 2.6, c + 2.6, K.foot, 10.4, -0.1, 0.3, SM.castStone);
    for (const dx of [-1.2, 0, 1.2]) K.lancet(E, c + dx, 0.85, 4.6, dx ? 8.0 : 8.8, 0.32, '#4a5470');
    E.plane(c - 1.6, c - 0.1, 0.4, 3.2, 0.33, SM.door); E.plane(c + 0.1, c + 1.6, 0.4, 3.2, 0.33, SM.door);
    E.box(c - 3.2, c + 3.2, 3.5, 3.75, -0.1, 1.8, SM.castStone);
    K.steps(E, c - 3, c + 3, 0.4, 2.0, SM.concrete);
    E.box(c - 0.12, c + 0.12, 12.4, 14.6, -0.1, 0.2, SM.castStone); E.box(c - 0.65, c + 0.65, 13.6, 13.85, -0.1, 0.2, SM.castStone);
  }
  // bellcote on the ridge near the front
  const [bx, bz] = R.F.xz(tF + 3, (sW + sE) / 2);
  K.box(bx, 11.2, bz, 1.4, 2.6, 1.4, SM.castStone, ang);
  K.box(bx, 12.2, bz, 1.5, 1.1, 1.0, '#3d3f44', ang);
  K.pyramid(bx, bz, 1.0, 13.8, 15.6, roof, ang);
  K.cyl(bx, bz, 0.05, 0.05, 15.5, 16.6, SM.gold, 4);
  // the west wing by the front and the east sacristy
  const westWing = R.part(-1e4, 1e4, -1e4, sW + 0.1), eastWing = R.part(-1e4, 1e4, sE - 0.1, 1e4);
  K.block(westWing, 4.4, { wall, n: 1, bay: 2.8, w: 1.0, cap: roof, coping: trim, others: [nave.r] });
  if (westWing) { const W = K.frameOf(westWing, R.F.u); K.hip(K.rect(W.F, W.t0 - 0.3, W.t1 + 0.3, W.s0 - 0.3, W.s1 + 0.3), 4.4, 7.2, Math.min(W.t1 - W.t0, W.s1 - W.s0) / 2, roof); }
  K.block(eastWing, 4.3, { wall, n: 1, bay: 2.8, w: 1.0, coping: trim, others: [nave.r] });
  return K.mesh();
}

// West Hartford Fire Station 3 (w186053191), 1068 New Britain Ave (1930). CT 3D: the main block's hip 14.5 with
// eaves ~9.5-10.5 (two tall storeys), the apparatus bay on the east 12.3 at the back, ~10 at the front. Photo: Tudor
// Revival, red-brown brick, the upper storey in brick panels between dark timbers, a front cross-gable on the west
// with the entry (red door, copper hood) and an oriel, a gabled wall dormer, red overhead doors, the east bay under
// a standing-seam roof, "1068" over the office windows.
export function fireStation3(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([2491.6, 3471.6], [0.895, 0.445]);        // t = east-south-east along the front, s = into the lot (NNE)
  const brick = '#a0573d', upper = '#b7704f', timber = SM.tudorTrim, roof = '#7a6a60', ang = Math.atan2(-R.F.u[1], R.F.u[0]);
  const eave = 9.3, ridge = 14.5;
  // main block, t 0..14, s 0..14, hipped
  const main = K.rect(R.F, 0, 14, 0.15, 14);
  K.prism(main, K.foot, eave, brick);
  K.hip(K.insetRing(main, -0.45), eave - 0.3, ridge, 6.4, roof);
  for (const E of K.edges(main)) {
    E.box(-0.05, E.len + 0.05, 5.0, 5.25, -0.1, 0.12, timber);
    E.box(-0.05, E.len + 0.05, 5.25, eave, -0.1, 0.03, upper);
    E.bays(0, E.len, 2.4, (c, bw) => { E.box(c - bw / 2 - 0.1, c - bw / 2 + 0.1, 5.25, eave, 0, 0.08, timber); K.xbrace(E, c - bw / 2 + 0.1, c + bw / 2 - 0.1, 5.3, eave - 0.1, 0.06, timber, 0.12); });
    E.box(-0.05, E.len + 0.05, eave - 0.3, eave, -0.1, 0.1, timber);
  }
  const Es = K.edges(main), front = Es.find(e => K.facing(e, [-R.F.v[0], -R.F.v[1]]) > 0.7);
  // front: (s along the edge runs right-to-left seen from the street; here t 0 is the west end = the viewer's left)
  if (front) {
    const L = front.len, at = t => L - t;                           // t (from the west end) -> edge s
    front.plane(at(8.6), at(5.4), 1.0, 3.4, 0.05, '#6a5446');        // office front: brown panels with windows
    for (const t of [5.9, 7.0, 8.1]) front.plane(at(t + 0.45), at(t - 0.45), 2.0, 3.2, 0.07, SM.glass);
    K.text(front, at(7.0), 3.65, '1068', { h: 0.42, col: '#f1ece0', d: 0.06 });
    front.plane(at(13.3), at(9.1), 0, 4.3, 0.05, SM.red);           // apparatus door
    for (let y = 0.6; y < 4.2; y += 0.6) front.box(at(13.3), at(9.1), y, y + 0.05, 0.05, 0.08, '#8f1e22');
    front.box(at(13.5), at(8.9), 4.3, 4.5, -0.1, 0.12, SM.castStone);
    for (const t of [6.0, 7.6, 11.2]) K.colonialWin(front, at(t), 1.0, 6.1, 7.9, { frame: '#efe9da' });
  }
  // wall dormer over the apparatus door
  const dEdge = front && K.eframe(...R.F.xz(13.0, 0.1), ...R.F.xz(9.4, 0.1));
  if (dEdge) {
    const D = dEdge.nx * R.F.v[0] + dEdge.nz * R.F.v[1] < 0 ? dEdge : K.eframe(...R.F.xz(9.4, 0.1), ...R.F.xz(13.0, 0.1));
    D.box(0, D.len, eave - 0.3, eave + 1.6, -1.6, 0.02, upper);
    K.colonialWin(D, D.len * 0.3, 0.9, eave - 0.1, eave + 1.3); K.colonialWin(D, D.len * 0.7, 0.9, eave - 0.1, eave + 1.3);
    const [ox, oz] = R.F.xz(11.2, 0.05);
    K.gable([ox, oz], [R.F.v[0], R.F.v[1]], [R.F.u[0], R.F.u[1]], 3.0, 4.0, eave + 1.6, eave + 3.0, roof, '#e9e3d6', 0.25, [true, false]);
  }
  // the west cross-gable: projects a little, gable to the street, entry with a copper hood, an oriel above
  const cg = K.gableBlock(R.F, 0, 5.0, -0.5, 8.0, eave, ridge - 0.4, { along: 's', wall: brick, roof, ov: 0.4, ends: [true, false] });
  for (const E of cg.ends) {
    if (K.facing(E, [-R.F.v[0], -R.F.v[1]]) < 0.7) continue;
    const c = E.len / 2;
    for (const s of [0.1, E.len - 0.1]) for (let y = 0.2; y < eave; y += 1.1) E.box(s - 0.3, s + 0.3, y, y + 0.55, -0.1, 0.06, '#a99a86'); // stone quoins
    E.plane(c - 1.6, c - 0.6, 0.2, 2.5, 0.06, SM.redDoor); E.box(c - 1.8, c - 0.4, 2.5, 2.7, -0.1, 0.1, SM.castStone);
    E.box(c - 2.1, c - 0.1, 2.9, 3.0, 0, 0.9, '#4f7d6a', -0.35);                    // copper hood
    E.plane(c + 0.4, c + 1.4, 1.0, 2.2, 0.06, '#9fb0bf');                         // leaded window
    E.box(c - 0.9, c + 0.9, 5.6, 7.4, -0.1, 0.8, SM.white);                        // oriel
    E.plane(c - 0.75, c + 0.75, 5.9, 7.1, 0.82, SM.glass); E.box(c - 1.0, c + 1.0, 7.4, 7.6, -0.1, 0.9, '#4f7d6a');
    E.box(c - 0.7, c + 0.7, 5.1, 5.6, -0.1, 0.55, SM.white);
    for (let k = 0; k < 4; k++) E.box(c - 0.1 - k * 0.0, c + 0.1, 8.4 + k * 0.9, 8.6 + k * 0.9, -0.1, 0.06, timber); // king post
  }
  // the apparatus bay to the east: t 14..21, from the recessed front back to the rear, hipped standing-seam roof
  const tE = R.tAt(2520.2, 3461.4), sB = R.sAt(2520.2, 3461.4), sF = R.sAt(2511.5, 3477.5);
  const bay = K.rect(R.F, 14, tE, sF, sB);
  K.prism(bay, K.foot, 7.6, brick);
  K.hip(K.insetRing(bay, -0.35), 7.4, 12.0, 3.7, SM.standing);
  for (const E of K.edges(bay)) {
    E.box(-0.05, E.len + 0.05, 7.1, 7.6, -0.1, 0.1, timber);
    if (K.facing(E, [-R.F.v[0], -R.F.v[1]]) > 0.7) {
      E.plane(0.7, E.len - 0.7, 0, 5.4, 0.05, SM.red);
      for (let y = 0.6; y < 5.3; y += 0.6) E.box(0.7, E.len - 0.7, y, y + 0.05, 0.05, 0.08, '#8f1e22');
      E.box(0.5, E.len - 0.5, 5.4, 5.6, -0.1, 0.12, SM.castStone);
    } else if (E.len > 8) E.bays(1, E.len - 1, 4, c => E.plane(c - 0.6, c + 0.6, 2.2, 3.6, 0.05, SM.glass));
  }
  // rear wing (t 9..14 behind the main block)
  K.block(R.part(9, 14, 14, 1e4), 5.0, { wall: brick, n: 1, bay: 3, w: 1.0, others: [main] });
  // flagpole by the front, chimney
  K.chimney(...R.F.xz(3.0, 10.5), eave, ridge + 0.6, 1.0, 1.4, '#8c4a34', ang);
  const [fx, fz] = R.F.xz(13.6, -1.3), gy = K.gy(fx, fz);
  K.cyl(fx, fz, 0.07, 0.05, gy, gy + 7.5, SM.white, 6);
  K.box(fx + 0.5, gy + 6.4, fz, 1.3, 0.75, 0.04, SM.red, ang);
  return K.mesh();
}

// Faxon Branch Library (w186051490), 1073 New Britain Ave (1954). CT 3D: flat, 6.6 over most of it, a 5.0 strip
// along the west side. Front to the avenue (north). Best guess: mid-century brick with a long window wall, a flat
// entrance canopy and the name in letters on the brick.
export function faxonLibrary(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([2426.9, 3512.3], [0.316, -0.949]);        // t = NNW along the long west wall, s = across (ENE)
  const tCut = R.tAt(2425, 3521), sCut = R.sAt(2427.5, 3519);   // the low strip: the north half of the west side
  const low = R.part(tCut, 1e4, sCut, 1e4);
  const highA = R.part(-1e4, 1e4, -1e4, sCut), highB = R.part(-1e4, tCut, sCut, 1e4);
  const brick = '#a65a40', trim = SM.lime;
  const north = [0.2, -0.98];
  const highs = [highA, highB].filter(Boolean);
  for (const high of highs) K.block(high, 6.6, { wall: brick, n: 1, bay: 3.2, w: 1.6, coping: trim, others: [low, ...highs].filter(o => o && o !== high), windows: false, dress: E => {
    if (E.len < 2) return;
    if (K.facing(E, north) > 0.7) {
      const L = E.len;
      E.plane(0.8, L * 0.62, 0.6, 4.2, 0.04, SM.glass);
      E.bays(0.8, L * 0.62, 1.8, (c, bw) => E.box(c + bw / 2 - 0.05, c + bw / 2 + 0.05, 0.6, 4.2, 0, 0.1, SM.charcoal));
      E.box(0.6, L * 0.62 + 0.2, 4.2, 4.4, -0.1, 0.12, trim);
      E.plane(L * 0.7, L * 0.84, 0, 2.6, 0.05, SM.glassDark);
      E.box(L * 0.64, L * 0.9, 2.8, 3.05, -0.1, 2.4, SM.white);
      E.box(L * 0.06, L * 0.66, 5.0, 5.1, 0, 0.1, SM.charcoal);                       // channel letters on a bar above the fascia
      K.text(E, L * 0.36, 5.1, 'FAXON BRANCH LIBRARY', { h: 0.7, col: '#efe6cf', d: 0.08, w: L * 0.6 });
    } else if (E.len > 4) K.winRows(E, 1, E.len - 1, [[1.4, 4.0]], { bay: 3.4, w: 1.8, muntin: false });
  } });
  K.block(low, 5.0, { wall: brick, n: 1, bay: 3.6, w: 1.4, coping: trim, others: highs });
  if (highA) K.rtus(highA, 6.6, 2, { seed: 5, inset: 3 });
  return K.mesh();
}

// Elmwood Community Center (ct23/730300/0), 1106 New Britain Ave: the 1928 Elmwood Elementary School. CT 3D: the
// main block flat at 10.8-11.5 (two tall storeys over a raised basement), a white entrance pavilion to 12.2, a lower
// gym / wing 6.0-6.3 to the north-east, the curved flat canopy 4.2 along the drive. Photo: red brick, buff window
// frames in pairs, white cast-stone bands and parapet coping, the white pavilion lettered ELMWOOD ELEMENTARY SCHOOL,
// a flat canopy on square brick piers.
export function elmwoodCenter(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([2295.9, 3269.5], [0.811, -0.585]);         // t = north-east along the drive front, s = back (north-west)
  const tA = R.tAt(2316.7, 3254.5), brick = '#a3573f', trim = '#ece7da';
  const mainA = R.part(-1e4, tA, -2.2, 1e4), mainB = R.part(-1e4, -16, -1e4, -2.2);
  const canopy = R.part(-16, tA, -1e4, -2.2), annex = R.part(tA, 1e4);
  const mains = [mainA, mainB].filter(Boolean), all = [...mains, annex].filter(Boolean);
  const facade = (E, h) => {
    if (E.len < 1.5) return;
    E.box(-0.05, E.len + 0.05, K.foot, 1.1, -0.2, 0.06, trim);
    E.box(-0.1, E.len + 0.1, 7.0, 7.25, -0.1, 0.1, trim);
    if (E.len < 3) return;
    E.bays(0.8, E.len - 0.8, 4.4, c => {
      for (const sd of [-0.65, 0.65]) { K.win(E, c + sd, 1.1, 1.4, 2.6, { frame: '#cdb98f' }); K.win(E, c + sd, 1.1, 3.8, 6.4, { frame: '#cdb98f' }); K.win(E, c + sd, 1.1, 7.6, 9.9, { frame: '#cdb98f' }); }
    });
  };
  for (const r of mains) K.flat(r, 11.0, brick, { cap: SM.membraneDark, coping: trim, others: all.filter(o => o !== r) }).forEach(E => facade(E, 11));
  // entrance pavilion: white, a bit taller, centred where the canopy meets the front
  const pav = K.rect(R.F, -14, -6, -2.6, 1.5);
  const Ep = K.flat(pav, 12.2, SM.white, { cap: SM.membraneDark, coping: SM.white });
  for (const E of Ep) {
    if (K.facing(E, [-R.F.v[0], -R.F.v[1]]) < 0.7) continue;
    const c = E.len / 2;
    for (const sd of [-1, 1]) E.box(c + sd * 2.6 - 0.35, c + sd * 2.6 + 0.35, 0, 11.5, -0.1, 0.25, '#f4f1ea');
    K.text(E, c, 10.6, 'ELMWOOD ELEMENTARY SCHOOL', { h: 0.36, col: '#b9b2a4', d: 0.06, w: E.len - 1.2 });
    E.plane(c - 1.6, c + 1.6, 7.6, 9.8, 0.05, SM.glass); E.box(c - 0.05, c + 0.05, 7.6, 9.8, 0.05, 0.1, '#cdb98f');
    E.plane(c - 0.9, c + 0.9, 4.2, 6.4, 0.05, SM.glass);
    E.plane(c - 1.5, c + 1.5, 0, 3.2, 0.05, SM.glassDark); E.box(c - 1.7, c + 1.7, 3.2, 3.5, -0.1, 0.15, trim);
  }
  // annex (gym wing) to the north-east
  K.block(annex, 6.2, { wall: brick, n: 1, bay: 4, w: 2.2, cap: SM.membraneDark, coping: trim, others: mains });
  // the canopy: brick piers along its two curved edges, a flat roof with a white fascia
  if (canopy) {
    K.prism(canopy, 3.3, 4.2, '#dcd7cc');
    K.cap(canopy, 4.21, SM.roofLight, 0.1);
    for (const E of K.edges(canopy)) {
      if (E.len < 2.5) continue;
      E.bays(0.4, E.len - 0.4, 6.5, c => { const [x, z] = E.at(c, -0.6); K.box(x, K.gy(x, z) - 0.3, z, 1.0, 3.6 - K.gy(x, z), 1.0, brick, Math.atan2(-E.uz, E.ux)); });
    }
  }
  // banner pole on the walk
  const [bx, bz] = R.F.xz(-22, -9), gy = K.gy(bx, bz);
  K.cyl(bx, bz, 0.08, 0.08, gy, gy + 5.5, SM.charcoal, 6);
  K.box(bx + 0.45, gy + 3.2, bz, 0.8, 1.9, 0.05, SM.navy, Math.atan2(-R.F.u[1], R.F.u[0]));
  return K.mesh();
}
