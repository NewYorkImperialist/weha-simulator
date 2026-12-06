// landmarks/town-farm-east.js: Farmington Ave east of Trout Brook to the Hartford line at Prospect Ave (town route):
// St. John's Episcopal Church (679), Congregation Beth Israel (701), the Sunoco on the Prospect corner (669) and the
// Delicacy shop row (766-774).
//
// Sources: OSM (r12455460 St John's, r12455458 Beth Israel, w224706868 Delicacy 774 Farmington, Farmington Ave
// house numbers); CT 3D Buildings 2023 roof meshes, read per 3-4 m cell (numbers in each builder's comment, metres
// above the mesh's own foot); CT ECO 2023 orthoimagery (roof plans and colours: Beth Israel's terracotta dome and
// white flat wings, St John's slate cross plan and crossing tower, the striped canopy at the corner).
// Ground photos: Wikimedia Commons "Temple Beth Israel in West Hartford, August 21, 2008" (limestone octagonal drum
// with paired round-headed windows, terracotta tile dome, entrance pavilion with arched portal and steps on the west,
// a wing with two arched doors on the east); Commons "St. Johns BW" and historicbuildingsct.com (2023 photo) of St
// John's (warm brown rubble stone, cast-stone trim, slate roof, north gable with a tall pointed recess, square
// crossing tower with louvred belfry, a pointed-arch cloister on the west); historicbuildingsct.com text (Goodhue
// 1909, nave lengthened north to Farmington Ave in 1928). GasBuddy / assessor listing: 669 Farmington Ave is a Sunoco.
// No ground photo of the Sunoco or the Delicacy row: those walls are a best guess from the roofs and the type.
import { makeFA, FA } from './town-farm-kit.js';

// St. John's Episcopal Church (r12455460), 679 Farmington Ave. CT 3D: nave ridge 13.8 (x 3319-3335, z -290..-244,
// eaves ~7), crossing tower 21.0 (x 3324-3336, z -263..-252), west aisle rising 6 -> 9 against the nave, a low cloister
// strip 4.2-4.9 (x ~3309), a west range with a 10.1 ridge (x 3296-3307), the parish wing 7.8 ridge / 4.1 eave
// (x 3279-3304, z -254..-238), a rear block ~10-11.7 (z -243..-226).
export function stJohns(ctx) {
  const K = makeFA(ctx);
  const F = K.axes([3307, -258], [1, -0.06]);                     // t ~ east, s ~ north
  const R = (x0, x1, z0, z1) => { const a = F.ts([x0, z1]), b = F.ts([x1, z0]); return [a[0], b[0], a[1], b[1]]; };
  const Fs = { xz: (a, b) => F.xz(b, a), u: F.v, v: F.u };          // the same frame with t and s swapped (lean-tos)
  const stone = FA.stoneTan, trim = FA.castStone, roof = FA.slateGreen;

  // nave + chancel: ridge north-south, the north gable on Farmington Ave
  const [n0, n1, ns0, ns1] = R(3319, 3335, -290, -244);
  const nave = K.gableBlock(F, n0, n1, ns0, ns1, 7.0, 13.8, { along: 's', wall: stone, roof, ov: 0.45 });
  for (const E of nave.ends) {
    const c = E.len / 2, north = E.nz < 0;
    E.box(-0.3, 0.9, K.foot, 7.6, -0.2, 0.9, stone); E.box(E.len - 0.9, E.len + 0.3, K.foot, 7.6, -0.2, 0.9, stone); // corner buttresses
    if (north) {
      K.lancet(E, c, 7.6, -0.2, 7.2, 0.05, trim);                                // the deep pointed recess
      K.lancet(E, c, 6.8, 0.2, 7.3, 0.12, stone);
      K.gothic(E, c, 4.6, 3.6, 7.6, { d: 0.14, surround: 0 });
      K.portal(E, c, 2.4, 3.3, { col: FA.door, d: 0.14 });
      K.steps(E, c - 2.5, c + 2.5, 0.5, 2.0);
      E.box(c - 0.4, c + 0.4, 12.8, 14.2, -0.1, 0.25, trim);                       // gable cross base
      E.box(c - 0.08, c + 0.08, 14.2, 15.3, 0, 0.2, trim); E.box(c - 0.4, c + 0.4, 14.8, 14.95, 0, 0.2, trim);
    } else K.gothic(E, c, 3.0, 3.0, 6.5, { d: 0.02 });
  }
  for (const E of nave.sides) {
    E.bays(1.5, E.len - 1.5, 4.6, (c, bw, i) => { K.buttress(E, c - bw / 2, 4.6, { col: stone, d: 0.6 }); K.gothic(E, c - 0.45, 0.7, 2.6, 5.2); K.gothic(E, c + 0.45, 0.7, 2.6, 5.2); });
  }

  // crossing tower: louvred belfry, cast-stone bands, a parapet with corner pinnacles
  const [w0, w1, ws0, ws1] = R(3324, 3336, -263.5, -252);
  const tower = K.rect(F, w0, w1, ws0, ws1);
  K.prism(tower, 6, 21.0, stone);
  K.cap(tower, 20.9, FA.roofDark);
  for (const E of K.edges(tower)) {
    const c = E.len / 2;
    E.band(14.0, 14.3, 0.08, trim); E.band(19.6, 19.9, 0.1, trim);
    for (const sd of [-1, 1]) {
      const cc = c + sd * 2.6;
      K.lancet(E, cc, 1.5, 15.0, 18.0, 0.03, trim); K.lancet(E, cc, 1.1, 15.2, 18.0, 0.06, FA.charcoal);
      for (let y = 15.4; y < 18.4; y += 0.45) E.box(cc - 0.55, cc + 0.55, y, y + 0.08, 0.02, 0.1, FA.stoneBrown);
    }
    K.crenels(E, 21.0, { h: 0.7, m: 0.9, gap: 0.6, col: stone });
    E.box(-0.4, 0.4, 6, 21.6, -0.3, 0.5, stone); E.box(E.len - 0.4, E.len + 0.4, 6, 21.6, -0.3, 0.5, stone); // corner piers
  }
  for (const [t, s] of [[w0, ws0], [w1, ws0], [w1, ws1], [w0, ws1]]) { const [x, z] = F.xz(t, s); K.pinnacle(x, z, 21.4, 2.2, trim, 0.7); }

  // west aisle: wall to 4.6, lean-to up to the nave eave
  const [a0, a1, as0, as1] = R(3313, 3319, -281, -253);
  const aisle = K.rect(F, a0, a1, as0, as1);
  K.prism(aisle, K.foot, 4.6, stone);
  K.leanTo(Fs, as0, as1, a0, a1, 4.6, 6.9, roof);
  for (const E of K.edges(aisle)) if (E.nx < -0.7) E.bays(1, E.len - 1, 3.2, c => K.gothic(E, c, 0.8, 1.6, 3.4));
  // cloister: a pointed arcade on the west of the aisle with a low lean-to roof
  const [c0, c1, cs0, cs1] = R(3308, 3313, -278, -256);
  const cl = K.rect(F, c0, c1, cs0, cs1);
  K.cap(cl, 3.4, FA.trim);
  K.leanTo(Fs, cs0, cs1, c0, c1, 3.6, 4.6, roof);
  for (const E of K.edges(cl)) {
    if (E.nx > -0.7 && Math.abs(E.nz) < 0.7) continue;
    E.box(-0.2, E.len + 0.2, 2.7, 3.6, -0.3, 0.1, stone);
    E.bays(0, E.len, 2.6, (c, bw) => { K.lancet(E, c, bw - 0.7, K.foot, 2.75, 0.11, FA.charcoal); E.box(c - bw / 2 - 0.35, c - bw / 2 + 0.35, K.foot, 2.7, -0.3, 0.12, stone); });
    E.box(E.len - 0.35, E.len + 0.35, K.foot, 2.7, -0.3, 0.12, stone);
  }

  // west range (parish house): ridge north-south, mullioned windows
  const [r0, r1, rs0, rs1] = R(3296, 3307.5, -281, -253);
  const range = K.gableBlock(F, r0, r1, rs0, rs1, 7.0, 10.1, { along: 's', wall: stone, roof });
  for (const E of [...range.sides, ...range.ends]) {
    if (E.nx > 0.7) continue;                                                        // against the cloister
    E.bays(1.5, E.len - 1.5, 4.2, c => { for (const [y0, y1] of [[1.1, 2.9], [4.0, 5.9]]) { E.plane(c - 1.0, c + 1.0, y0, y1, 0.05, FA.glass); E.box(c - 0.05, c + 0.05, y0, y1, 0, 0.1, trim); E.box(c - 1.15, c + 1.15, y1, y1 + 0.25, -0.1, 0.12, trim); E.box(c - 1.15, c + 1.15, y0 - 0.2, y0, -0.1, 0.14, trim); } });
  }
  // parish wing (west, low): ridge east-west
  const [p0, p1, ps0, ps1] = R(3279, 3296, -254, -238);
  const wing = K.gableBlock(F, p0, p1, ps0, ps1, 4.1, 7.8, { along: 't', wall: stone, roof });
  for (const E of wing.sides) E.bays(1, E.len - 1, 3.4, c => { E.plane(c - 0.8, c + 0.8, 1.0, 2.8, 0.05, FA.glass); E.box(c - 0.95, c + 0.95, 0.8, 1.0, -0.1, 0.12, trim); });
  for (const E of wing.ends) if (E.nx < 0) K.gothic(E, E.len / 2, 1.4, 1.2, 3.4);
  // rear block behind the chancel
  const [b0, b1, bs0, bs1] = R(3302, 3331, -243, -226);
  const rear = K.gableBlock(F, b0, b1, bs0, bs1, 7.5, 10.8, { along: 't', wall: stone, roof });
  for (const E of rear.sides) E.bays(1.5, E.len - 1.5, 3.6, c => { E.plane(c - 0.8, c + 0.8, 1.2, 3.0, 0.05, FA.glass); E.plane(c - 0.8, c + 0.8, 4.2, 6.0, 0.05, FA.glass); });
  return K.mesh();
}

// Congregation Beth Israel (ct23/976699/0), 701 Farmington Ave (1936). CT 3D: the dome over the north-middle (x 3155-
// 3183, z -292..-264) peaks at 26.4 with the drum's top at ~19-20; the west entrance pavilion 9.7-11.6; the east wing
// 11.6; the rear (south) school / hall wings 12.1 (x > 3147) and 8.8 (west strip).
export function bethIsrael(ctx) {
  const K = makeFA(ctx), { ring } = K;
  const F = K.axes([3160, -250], [1, -0.073]);                    // t ~ east, s ~ north
  const tAt = (x, z) => F.ts([x, z])[0], sAt = (x, z) => F.ts([x, z])[1];
  const lime = FA.lime, trim = FA.castStone;
  const sN = sAt(3160, -251.5), tW = tAt(3154.5, -260), tE = tAt(3181.5, -260), tR = tAt(3147, -230);
  const south = K.clip(ring, F, tR, 1e4, -1e4, sN), southW = K.clip(ring, F, -1e4, tR, -1e4, sN);
  const west = K.clip(ring, F, -1e4, tW, sN, 1e4), east = K.clip(ring, F, tE, 1e4, sN, 1e4), mid = K.clip(ring, F, tW, tE, sN, 1e4);
  const parts = [south, southW, west, east, mid].filter(Boolean), oth = r => parts.filter(p => p !== r);
  const windowsFlat = (h, bay = 4) => E => { if (E.len < 3) return; E.bays(1, E.len - 1, bay, c => { E.arch(c, 1.2, 2.0, h - 3.4, 0.05, FA.glass, 6); E.arch(c, 1.6, 1.8, h - 3.4, 0.02, trim, 6); }); E.band(h - 1.0, h - 0.8, 0.1, trim); };
  K.flatPart(south, 12.1, lime, windowsFlat(12.1, 4.5), { cap: FA.roofLight, coping: trim, others: oth(south) });
  K.flatPart(southW, 8.8, lime, windowsFlat(8.8), { cap: FA.roofLight, coping: trim, others: oth(southW) });
  // west pavilion: a round-arched portal facing the street, steps
  K.flatPart(west, 10.6, lime, E => {
    if (E.nz < -0.7 && E.len > 6) {
      const c = E.len / 2;
      E.box(c - 3.4, c + 3.4, K.foot, 10.6, -0.1, 0.35, FA.limeShade);
      E.arch(c, 4.2, -0.1, 5.2, 0.4, trim, 10); E.arch(c, 3.4, 0.3, 5.0, 0.45, '#7d7466', 10);
      E.plane(c - 1.5, c - 0.1, 0.4, 3.6, 0.5, FA.door); E.plane(c + 0.1, c + 1.5, 0.4, 3.6, 0.5, FA.door);
      K.steps(E, c - 5, c + 5, 1.3, 4.5, FA.lime);
    } else windowsFlat(10.6, 4)(E);
  }, { cap: FA.roofLight, coping: trim, others: oth(west) });
  // east wing: two arched doors on the street side, a row of tall slit windows above
  K.flatPart(east, 11.6, lime, E => {
    if (E.nz < -0.7 && E.len > 6) {
      const L = E.len;
      for (const c of [L * 0.3, L * 0.7]) { E.arch(c, 2.6, -0.1, 3.2, 0.03, trim, 8); E.arch(c, 2.0, 0, 3.1, 0.06, FA.door, 8); }
      E.bays(1, L - 1, 1.6, c => E.arch(c, 0.7, 6.8, 9.2, 0.05, FA.glass, 6));
    } else windowsFlat(11.6)(E);
  }, { cap: FA.roofLight, coping: trim, others: oth(east) });
  if (mid) K.flatPart(mid, 5.0, lime, E => E.band(4.2, 4.4, 0.1, trim), { cap: FA.roofLight, coping: trim, others: oth(mid) });

  // the octagonal drum and the terracotta dome
  const [cx, cz] = F.xz(tAt(3168.5, -277), sAt(3168.5, -277)), R = 12.6, Rd = R * Math.cos(Math.PI / 8);
  const ang = Math.atan2(-F.u[1], F.u[0]);
  K.add(new ctx.THREE.CylinderGeometry(R, R, 19.2 - K.foot, 8, 1).rotateY(Math.PI / 8 + ang).translate(cx, (19.2 + K.foot) / 2, cz), lime);
  for (let i = 0; i < 8; i++) {
    const a0 = ang + Math.PI / 8 + i * Math.PI / 4 - Math.PI / 2, a1 = a0 + Math.PI / 4;
    // CylinderGeometry vertex k sits at angle k*2pi/seg from +z toward +x; rebuild the face corners the same way
    const p = a => [cx + R * Math.sin(a), cz + R * Math.cos(a)];
    const A = p(a0 + Math.PI / 2), Bp = p(a1 + Math.PI / 2);
    let E = K.frame(A[0], A[1], Bp[0], Bp[1]);
    const mx = (A[0] + Bp[0]) / 2 - cx, mz = (A[1] + Bp[1]) / 2 - cz;
    if (E.nx * mx + E.nz * mz < 0) E = K.frame(Bp[0], Bp[1], A[0], A[1]);
    const c = E.len / 2;
    for (const sd of [-1, 1]) { E.arch(c + sd * 1.1, 1.05, 12.6, 16.6, 0.06, FA.glass, 6); E.arch(c + sd * 1.1, 1.45, 12.4, 16.6, 0.03, trim, 6); }
    E.box(-0.3, E.len + 0.3, 18.5, 19.2, -0.3, 0.45, trim);                          // cornice
    E.box(-0.15, 0.6, 11.0, 18.5, -0.3, 0.2, FA.limeShade);                           // corner pilaster
    E.box(-0.1, E.len + 0.1, 11.4, 11.7, -0.3, 0.15, trim);
  }
  K.cyl(cx, cz, Rd - 0.2, Rd - 0.6, 19.2, 19.8, FA.terraDark, 16);
  K.dome(cx, cz, 19.7, Rd - 0.6, 6.7, FA.terracotta, 24, 7);
  for (let i = 0; i < 12; i++) {                                                     // tile ribs
    const a = i * Math.PI / 6, g = new ctx.THREE.TorusGeometry(Rd - 0.55, 0.07, 3, 10, Math.PI / 2).rotateY(a);
    K.add(g.scale(1, 6.7 / (Rd - 0.55), 1).rotateZ(0).translate(cx, 19.7, cz).rotateY(0), FA.terraDark);
  }
  K.cyl(cx, cz, 0.7, 0.5, 26.3, 26.9, FA.terraDark, 8);
  return K.mesh();
}

// Sunoco, 669 Farmington Ave at Prospect Ave (ct23/976672/0). CT 3D: canopy 4.9 over the east part (x 3390-3401,
// z -312..-286), the kiosk 3.4-4.0 on the west (x 3385-3392, z -293..-284).
export function sunoco(ctx) {
  const K = makeFA(ctx), { ring } = K;
  const { F, t0, t1, s0, s1, sAt } = K.frameOf(ring, [0, 1]);                    // t runs south, s east
  const sK = sAt(3391, -290);
  const shop = K.clip(ring, F, t0, t1, s0, sK), can = K.clip(ring, F, t0, t1, sK, s1);
  if (shop) for (const E of K.flat(shop, 3.9, FA.white, { cap: FA.roofLight, coping: FA.white, others: [can].filter(Boolean) })) {
    E.box(0, E.len, -0.6, 0.5, -0.2, 0.06, FA.concrete);
    if (E.len > 3) { K.shopfront(E, 0.6, Math.min(E.len - 0.6, 6), { h: 2.6 }); E.box(0, E.len, 2.9, 3.6, -0.1, 0.12, FA.navy); E.box(0, E.len, 3.6, 3.75, -0.1, 0.13, '#f2c230'); }
  }
  if (can) {
    const C = K.frameOf(can, [0, 1]), sm = (C.s0 + C.s1) / 2, ry = Math.atan2(-C.F.u[1], C.F.u[0]);
    const posts = [], islands = [];
    for (const f of [0.25, 0.5, 0.75]) { const [x, z] = C.F.xz(C.t0 + (C.t1 - C.t0) * f, sm); posts.push([x, z]); islands.push([x, z, ry, 5.5]); }
    K.canopy(can, 5.0, { fh: 0.9, fascia: FA.navy, stripes: [['#f2c230', 0.16], [FA.red, 0.12]], posts, islands });
  }
  const [px, pz] = F.xz(t0 - 2, s1 + 1);
  K.pylon(px, pz, 0.1, { w: 2.0, legs: 1.6, frame: FA.navy, cap: '#f2c230', panels: [['SUNOCO', FA.navy, '#f2c230', 0.8], ['3.29', FA.charcoal, '#f4e9a0', 0.55]] });
  return K.mesh();
}

// Delicacy row, 766-774 Farmington Ave (ct23/722180/0), facing south onto the avenue. CT 3D across the row (west ->
// east): a three-storey block 12.0 (x 2581-2599) over a one-storey rear 3-6; a two-storey middle 7.0 (x 2599-2613);
// a flat-topped three-storey 12.2-13.2 (x 2613-2626); a hipped three-storey 14.6 with ~9.5 eaves (x 2626-2644);
// one-storey shopfronts 6.7-8.2 along the street side of the eastern two-thirds.
export function delicacy(ctx) {
  const K = makeFA(ctx), { ring } = K;
  const F = K.axes([2610, -300], [1, -0.098]);                    // t ~ east, s ~ north
  const tAt = (x, z) => F.ts([x, z])[0], sAt = (x, z) => F.ts([x, z])[1];
  const ta = tAt(2599, -300), tb = tAt(2613, -300), tc = tAt(2626, -300), sF = sAt(2610, -291), sR = sAt(2590, -302);
  const westF = K.clip(ring, F, -1e4, ta, -1e4, sR), westR = K.clip(ring, F, -1e4, ta, sR, 1e4);
  const shops = K.clip(ring, F, ta, 1e4, -1e4, sF);
  const midP = K.clip(ring, F, ta, tb, sF, 1e4), flatP = K.clip(ring, F, tb, tc, sF, 1e4), hipP = K.clip(ring, F, tc, 1e4, sF, 1e4);
  const parts = [westF, westR, shops, midP, flatP, hipP].filter(Boolean), oth = r => parts.filter(p => p !== r && p !== shops); // walls over the shop roofs still show
  const south = [0.1, 1];
  const upper = (y0, n) => E => { if (E.len > 3) K.rows(E, 0.6, E.len - 0.6, Array.from({ length: n }, (_, k) => [y0 + k * 3.2, y0 + k * 3.2 + 1.6]), { bay: 3.0, w: 1.2 }); };
  K.flatPart(westF, 12.0, FA.brick, E => {
    if (K.facing(E, south) > 0.7) { K.shopfront(E, 0.5, E.len - 0.5, { h: 3.4 }); K.sign(E, E.len / 2, 3.7, 4.6, 'DELICACY', { board: FA.green, col: FA.white }); upper(5.6, 2)(E); }
    else upper(1.4, 3)(E);
  }, { cap: FA.roofDark, coping: FA.castStone, others: oth(westF) });
  K.flatPart(westR, 4.4, FA.brickDark, E => K.backWall(E, 4.4, { col: FA.brickDark }), { others: oth(westR) });
  K.flatPart(shops, 4.6, FA.offwhite, E => {
    if (K.facing(E, south) > 0.7 && E.len > 5) {
      K.shopfront(E, 0.5, E.len - 0.5, { h: 3.2, bay: 3.4 });
      E.bays(0.5, E.len - 0.5, 9, (c, bw, i) => K.sign(E, c, 3.5, 4.4, '', { board: [FA.navy, FA.redDark, FA.green][i % 3], w: bw - 1.4 }));
    } else K.backWall(E, 4.6, { col: FA.offwhite });
  }, { cap: FA.roofLight, coping: FA.white, others: oth(shops) });
  K.flatPart(midP, 7.0, FA.stucco, E => { if (K.facing(E, south) > 0.7) E.bays(1, E.len - 1, 3, c => E.plane(c - 0.7, c + 0.7, 5.2, 6.4, 0.05, FA.glass)); else upper(1.4, 2)(E); }, { cap: FA.roofLight, coping: FA.white, others: oth(midP) });
  K.flatPart(flatP, 12.2, FA.brickWarm, E => upper(K.facing(E, south) > 0.7 ? 5.6 : 1.6, K.facing(E, south) > 0.7 ? 2 : 3)(E), { cap: FA.roofDark, coping: FA.castStone, others: oth(flatP) });
  if (hipP) {
    const H = K.frameOf(hipP, [1, -0.1]);
    K.prism(hipP, K.foot, 9.5, FA.buff);
    K.hip(K.rect(H.F, H.t0, H.t1, H.s0, H.s1), 9.5, 14.6, Math.min(H.t1 - H.t0, H.s1 - H.s0) / 2 - 0.4, FA.shingle);
    for (const E of K.edges(hipP)) if (E.len > 3 && !oth(hipP).some(o => K.inside(...E.at(E.len / 2, 0.6), o))) { upper(K.facing(E, south) > 0.7 ? 5.0 : 1.5, K.facing(E, south) > 0.7 ? 2 : 3)(E); E.band(9.2, 9.5, 0.25, FA.trim); }
  }
  K.rtus(westF, 12.0, 2, { seed: 31, inset: 2 });
  return K.mesh();
}
