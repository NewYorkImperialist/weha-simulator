// landmarks/town-farm-center.js: Farmington Ave landmarks that fall inside the Center's bbox (so they are keyed by the
// Center's OSM ids in data/weha.json and built on both routes): St. James's Episcopal Church (1018, west of Walden St),
// St. Thomas the Apostle Church and School (872 Farmington Ave / 25 Dover Rd), Beth David Synagogue (20 Dover Rd),
// the West Hartford Armory (836) and the one-storey shop block at 830.
//
// These rings arrive in the Center's frame (town-world.js moves the group), so each builder anchors its town-metre
// numbers to the ring's bbox centre (kit anchor(); the centres below are the rings' bbox centres in town metres).
//
// Sources: OSM (w155526773 St James, w184106396 St Thomas church, w496705062 / w915182891 St Thomas school, w184156575
// Beth David, w175956323 The Armory, w175957219 830 Farmington); CT 3D Buildings 2023 roof meshes per 3-5 m cell
// (numbers in each builder; St James from the tile record only: h 15.7, eave 6.4, pitch 49); CT ECO 2023
// orthoimagery (roof plans and colours). Ground photos (historicbuildingsct.com): St. Thomas the Apostle (red brick
// Gothic front with a tall pointed window and portal, the south-east tower with pinnacles and a copper spire);
// St. James's (1962, Jeter & Cook: grey-violet fieldstone gable with a rose window, cast-stone portal and red door,
// buff piers, lower aisles); the Armory (1913, Ellis & Waterman: red brick gable front on Farmington Ave with two
// fanlights and a white two-storey portico with a balustrade, dormers on the side roofs). Text: CHS / we-ha.com
// (St Thomas upper church 1951, school 1936 by John J. McMahon). No ground photo of Beth David, the St Thomas school or
// 830 Farmington: those walls are guessed (the synagogue's white folded roof is from the orthoimage).
import { makeFA, FA } from './town-farm-kit.js';

// St. Thomas the Apostle Church (w184106396), 872 Farmington Ave (upper church 1951). CT 3D: one steep gable, ridge
// 20.3, eaves ~8.6 (x 1881-1905, z -205..-152, front on the avenue to the south); a transept 20.2 (z -194..-182, x
// 1876-1906); the tower stands on the footprint's south-east bump (x 1903-1909, z -159..-153); the mesh has no spire,
// so its height (to ~37 m) is read off the photo against the 20 m ridge.
export function stThomas(ctx) {
  const K = makeFA(ctx), W = K.anchor([1893.06, -178.23]);
  const F = K.axes(W(1893, -178), [-0.122, -1]);                 // t runs north (back), s runs west
  const ts = (x, z) => F.ts(W(x, z));
  const brick = FA.brick, trim = FA.castStone, roof = FA.slate;
  const tF = ts(1893.5, -151.5)[0], tB = ts(1890, -205)[0], tT0 = ts(1892, -182.5)[0], tT1 = ts(1891, -194.5)[0];
  const nave = K.gableBlock(F, tF, tB, -10.6, 10.6, 8.6, 20.3, { along: 't', wall: brick, roof });
  const tr = K.gableBlock(F, tT0, tT1, -15, 15, 8.6, 20.0, { along: 's', wall: brick, roof, ends: [true, true] });
  for (const E of nave.ends) {
    const c = E.len / 2;
    if (E.nz > 0) {                                                               // the front on Farmington Ave
      E.box(c - 3.6, c + 3.6, K.foot, 19.0, -0.1, 0.35, brick);                    // the central bay stands forward
      K.gothic(E, c, 4.6, 7.0, 12.2, { d: 0.35, surround: 0.4 });
      for (let k = -2; k <= 2; k++) E.box(c + k * 0.9 - 0.06, c + k * 0.9 + 0.06, 7.0, 12.2 + 1.5 * (1 - Math.abs(k) / 3), 0.38, 0.47, trim);
      K.portal(E, c, 2.6, 4.6, { col: '#6e2a24', d: 0.35 });
      E.box(c - 3.8, c + 3.8, 5.6, 5.9, -0.1, 0.5, trim);
      K.steps(E, c - 4.5, c + 4.5, 0.9, 3.0);
      for (const sd of [-1, 1]) { K.gothic(E, c + sd * 7.2, 0.9, 1.6, 4.0); K.portal(E, c + sd * 7.6, 1.6, 3.0, { col: '#6e2a24' }); }
      E.box(c - 0.12, c + 0.12, 19.4, 21.4, 0, 0.25, trim); E.box(c - 0.6, c + 0.6, 20.5, 20.7, 0, 0.25, trim);   // cross
      E.box(c - 0.9, c + 0.9, 15.6, 16.6, -0.1, 0.45, trim);
    } else K.gothic(E, c, 3.2, 6.0, 11.0);
    for (const s of [0.4, E.len - 0.4]) K.buttress(E, s, 8.0, { col: brick, d: 0.9, w: 0.9 });
  }
  for (const E of nave.sides) E.bays(1, E.len - 1, 5.0, (c, bw, i) => {
    if (Math.abs(F.ts(E.at(c, 0))[0] - (tT0 + tT1) / 2) < 7.5) return;             // the transept stands here
    K.buttress(E, c - bw / 2, 7.0, { col: brick, d: 0.8 }); K.gothic(E, c, 1.3, 2.6, 6.0);
  });
  for (const E of tr.ends) { K.gothic(E, E.len / 2, 3.4, 5.5, 11.5, { surround: 0.35 }); for (const s of [0.4, E.len - 0.4]) K.buttress(E, s, 8.0, { col: brick, d: 0.8 }); }
  for (const E of [...nave.sides, ...nave.ends, ...tr.ends]) E.band(8.3, 8.6, 0.2, trim);

  // the tower: brick shaft, paired belfry lancets, a parapet with corner pinnacles, an octagonal copper spire
  const [tc, sc] = ts(1906, -156), hw = 3.1, ang = Math.atan2(-F.u[1], F.u[0]);
  const tw = K.rect(F, tc - hw, tc + hw, sc - hw, sc + hw);
  K.prism(tw, K.foot, 19.2, brick);
  K.cap(tw, 19.1, FA.roofDark);
  for (const E of K.edges(tw)) {
    const c = E.len / 2;
    for (const sd of [-0.75, 0.75]) { K.lancet(E, c + sd, 1.1, 14.4, 16.6, 0.03, trim); K.lancet(E, c + sd, 0.8, 14.5, 16.6, 0.06, FA.charcoal); }
    K.gothic(E, c, 0.8, 9.5, 11.6); K.gothic(E, c, 0.8, 5.0, 7.0);
    E.band(13.8, 14.05, 0.1, trim); E.band(18.6, 19.2, 0.25, trim);
    E.box(-0.3, 0.5, K.foot, 18.6, -0.3, 0.35, brick); E.box(E.len - 0.5, E.len + 0.3, K.foot, 18.6, -0.3, 0.35, brick);
    E.bays(0.6, E.len - 0.6, 0.9, (cc, bw, i) => { if (i % 2 === 0) K.lancet(E, cc, 0.55, 19.2, 19.9, 0.02, trim); });
  }
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [x, z] = F.xz(tc + a * (hw - 0.1), sc + b * (hw - 0.1)); K.pinnacle(x, z, 19.2, 3.4, FA.copper, 0.75); }
  const [x, z] = F.xz(tc, sc);
  K.add(new ctx.THREE.CylinderGeometry(0.05, hw * 0.92, 18, 8, 1).rotateY(Math.PI / 8 + ang).translate(x, 19.2 + 9, z), FA.copper);
  K.box(x, 36.8, z, 0.12, 1.6, 0.12, FA.copper); K.box(x, 37.6, z, 0.8, 0.1, 0.1, FA.copper, ang);
  return K.mesh();
}

// St. Thomas the Apostle School (w496705062), 25 Dover Rd (1936), behind the church. CT 3D: a three-storey main block
// 11.2 (east, x 1873-1899) and a two-storey west wing 7.4 (x 1856-1875); flat roofs.
export function stThomasSchool(ctx) {
  const K = makeFA(ctx), { ring } = K, W = K.anchor([1876.51, -257.78]);
  const F = K.axes(W(1876.5, -257.8), [0.993, -0.116]);           // t runs east, s north
  const tW = F.ts(W(1875.2, -255))[0];
  const main = K.clip(ring, F, tW, 1e4), wing = K.clip(ring, F, -1e4, tW);
  const trim = FA.castStone;
  K.flatPart(main, 11.2, FA.brick, E => {
    K.rows(E, 1, E.len - 1, [[1.3, 2.9], [4.7, 6.3], [8.1, 9.7]], { bay: 3.0, w: 1.6 });
    E.band(10.4, 10.7, 0.12, trim); E.box(-0.2, E.len + 0.2, -0.6, 0.9, -0.2, 0.08, trim);
    if (E.nx > 0.7 && E.len > 12) {                                               // the entrance on Dover Rd
      const c = E.len / 2;
      E.box(c - 2.6, c + 2.6, 0, 11.6, -0.1, 0.5, FA.brickDark);
      K.portal(E, c, 2.0, 3.4, { pointed: false, d: 0.5 });
      K.text(E, c, 4.0, 'ST THOMAS SCHOOL', { h: 0.42, col: trim, d: 0.52, w: 4.6 });
      K.steps(E, c - 2.4, c + 2.4, 0.7, 2.2);
    }
  }, { cap: FA.roofDark, coping: trim, others: [wing].filter(Boolean) });
  K.flatPart(wing, 7.4, FA.brick, E => { K.rows(E, 1, E.len - 1, [[1.3, 2.9], [4.4, 6.0]], { bay: 3.0, w: 1.6 }); E.band(6.7, 7.0, 0.12, trim); }, { cap: FA.roofDark, coping: trim, others: [main].filter(Boolean) });
  K.rtus(main, 11.2, 2, { seed: 41, inset: 3 });
  return K.mesh();
}

// Beth David Synagogue (w184156575), 20 Dover Rd. CT 3D: a flat rear block 6.7 (z -235..-205) and, toward the avenue,
// a many-sided front hall under a white folded roof that peaks 11.6 at its south tip and ~9 over the middle (eaves
// ~4.5). The roof is modelled as one tent from every edge to an apex; walls and glass are a guess.
export function bethDavid(ctx) {
  const K = makeFA(ctx), { ring } = K, W = K.anchor([1961.71, -197.63]);
  const F = K.axes(W(1961.7, -197.6), [0.075, 0.997]);            // t runs south (to the avenue)
  const tS = F.ts(W(1962, -205))[0];
  const rear = K.clip(ring, F, -1e4, tS), hall = K.clip(ring, F, tS, 1e4);
  const wall = '#c2a585', trim = FA.castStone;
  K.flatPart(rear, 6.7, wall, E => { K.rows(E, 1, E.len - 1, [[1.4, 3.0], [4.2, 5.6]], { bay: 3.4, w: 1.4 }); }, { cap: FA.roofLight, coping: trim, others: [hall].filter(Boolean) });
  if (hall) {
    K.prism(hall, K.foot, 4.5, wall);
    for (const E of K.edges(hall)) if (E.len > 1.2) {
      E.plane(0.25, E.len - 0.25, 2.5, 3.9, 0.04, FA.glassUp);                     // clerestory glass over a brick base
      E.box(-0.05, E.len + 0.05, 2.25, 2.45, -0.1, 0.12, trim);
      E.box(-0.15, 0.25, 0, 4.5, -0.1, 0.15, wall);
      E.box(-0.1, E.len + 0.1, 4.3, 4.6, -0.1, 0.25, FA.white);
    }
    let ax = 0, az = 0; for (const [x, z] of hall) { ax += x; az += z; } ax /= hall.length; az /= hall.length;
    const [tx, tz] = F.xz(F.ts([ax, az])[0] + 4, F.ts([ax, az])[1]);
    K.tent(hall, 4.6, [tx, 10.8, tz], '#e8e6e0');
    K.cyl(tx, tz, 0.3, 0.05, 10.6, 11.4, FA.white, 6);
  }
  return K.mesh();
}

// The Armory (w175956323), 836 Farmington Ave (1913; offices since the 1980s). CT 3D: the drill hall's gable, ridge
// 15.9 north-south, eaves ~7.3, 36 m wide (x 2122-2158, z -289..-222); the portico / vestibule 8.6 on the avenue
// (z -222..-213); a flat 10.0 block across the north end (z -306..-289).
export function armory(ctx) {
  const K = makeFA(ctx), { ring } = K, W = K.anchor([2134.61, -260.23]);
  const F = K.axes(W(2140, -255), [-0.045, -1]);                  // t runs north (from the avenue), s west
  const ts = (x, z) => F.ts(W(x, z));
  const brick = '#a4513a', white = FA.white, roof = FA.roofGrey;
  const tP = ts(2141, -221.8)[0], tN = ts(2140, -289.3)[0], sE = ts(2157.6, -255)[1], sW = ts(2122.6, -255)[1];
  const hall = K.gableBlock(F, tP, tN, Math.min(sE, sW), Math.max(sE, sW), 7.3, 15.9, { along: 't', wall: brick, roof, ov: 0.5 });
  const north = K.clip(ring, F, tN, 1e4);
  K.flatPart(north, 10.0, brick, E => { K.rows(E, 1, E.len - 1, [[1.4, 3.0], [4.8, 6.4]], { bay: 3.4, w: 1.4, frame: white }); E.band(9.3, 9.6, 0.15, white); }, { cap: FA.roofLight, coping: white });
  const two = [[1.3, 3.1], [4.5, 6.3]];
  for (const E of hall.sides) { K.rows(E, 1.5, E.len - 1.5, two, { bay: 3.6, w: 1.5, frame: white, sill: white, head: white }); E.band(7.0, 7.4, 0.3, white); }
  for (const E of hall.ends) {
    const c = E.len / 2;
    E.box(-0.2, E.len + 0.2, -0.6, 0.8, -0.2, 0.1, FA.castStone);
    if (E.nz > 0) {                                                               // the avenue front
      for (const sd of [-1, 1]) K.rows(E, c + sd * 6, c + sd * (E.len / 2 - 1), two, { bay: 3.4, w: 1.5, frame: white, sill: white, head: white });
      for (const sd of [-1, 1]) { K.archWindow(E, c + sd * 2.0, 1.9, 9.4, 10.6, { frame: white }); }
      E.box(c - 4.8, c + 4.8, 7.0, 7.3, -0.1, 0.3, white);
      K.portal(E, c, 1.8, 3.0, { pointed: false, col: FA.door });
      // the portico: four columns, entablature, a balustraded deck at the second floor
      const D = 3.0;
      for (const k of [-1.5, -0.5, 0.5, 1.5]) { const [x, z] = E.at(c + k * 2.6, D - 0.4); K.column(x, z, 0.32, K.foot + 0.6, 7.0, white); }
      E.box(c - 4.6, c + 4.6, K.foot, 0.6, -0.1, D + 0.3, FA.concrete);
      E.box(c - 4.6, c + 4.6, 7.0, 7.7, -0.1, D, white);
      E.box(c - 4.6, c + 4.6, 7.7, 7.85, -0.1, D + 0.1, white);
      E.box(c - 4.6, c + 4.6, 8.6, 8.75, D - 0.25, D + 0.05, white);
      E.bays(c - 4.5, c + 4.5, 0.4, cc => E.box(cc - 0.06, cc + 0.06, 7.85, 8.6, D - 0.2, D - 0.05, white));
      K.steps(E, c - 3.5, c + 3.5, 0.6, D + 1.2);
    } else K.rows(E, 1.5, E.len - 1.5, two, { bay: 3.6, w: 1.4, frame: white });
  }
  // dormers on both slopes
  const half = Math.abs(sE - sW) / 2, sm = (sE + sW) / 2, ry = Math.atan2(-F.u[1], F.u[0]);
  for (let t = tP + 6; t < tN - 4; t += 7.5) for (const sd of [-1, 1]) {
    const off = half - 2.2, y = 7.3 + (2.2 / half) * (15.9 - 7.3) - 0.2;
    const [x, z] = F.xz(t, sm + sd * off);
    K.add(new ctx.THREE.BoxGeometry(2.0, 1.8, 2.4).translate(0, 0.9, sd * 0.6).rotateY(ry).translate(x, y, z), roof);
    const [fx, fz] = F.xz(t, sm + sd * (off + 0.62));
    K.add(new ctx.THREE.PlaneGeometry(1.5, 1.2).rotateY(sd > 0 ? ry + Math.PI : ry).translate(fx, y + 0.95, fz), white);
  }
  return K.mesh();
}

// 830 Farmington Ave (w175957219): one-storey shop block (CT 3D 7.2, OSM building=retail) facing south onto the
// avenue across its forecourt; names unknown, so the sign boards are left blank.
export function farm830(ctx) {
  const K = makeFA(ctx), { ring } = K, dir = [0.2, 1];
  K.flatPart(ring, 7.1, FA.brick, E => {
    if (K.facing(E, dir) > 0.7 && E.len > 6) {
      K.shopfront(E, 0.5, E.len - 0.5, { h: 3.6, bay: 3.2 });
      E.box(0, E.len, 3.8, 6.6, -0.1, 0.12, FA.brick);
      E.bays(0.5, E.len - 0.5, 9, (c, bw, i) => K.sign(E, c, 4.3, 5.4, '', { board: [FA.navy, FA.green, FA.charcoal][i % 3], w: bw - 1.6 }));
      E.box(0, E.len, 3.6, 3.75, -0.1, 1.2, FA.charcoal);
    } else K.backWall(E, 7.1, { col: FA.brick });
  }, { cap: FA.roofDark, coping: FA.castStone });
  K.rtus(ring, 7.1, 3, { seed: 51 });
  return K.mesh();
}

// St. James's Episcopal Church (w155526773), 1018 Farmington Ave (1962). The footprint holds the church (running
// south-south-east to its gable on the avenue side) and the parish hall across its north end. Tile record (no mesh
// cells here): ridge 15.7, eaves 6.4, pitch 49. Hall height (7.0) and the aisle heights are a guess.
export function stJames(ctx) {
  const K = makeFA(ctx), { ring } = K, W = K.anchor([800.73, 184.97]);
  const F = K.axes(W(810, 200), [0.34, 0.94]);                    // t runs to the front (SSE), s ~ east-north-east
  const ts = (x, z) => F.ts(W(x, z));
  const stone = FA.fieldstone, buff = FA.brickBuff, trim = FA.castStone, roof = FA.slate;
  const tB = ts(806, 182)[0], tF = ts(815, 221)[0], [, sc] = ts(813, 214);
  const nave = K.gableBlock(F, tB, tF, sc - 7, sc + 7, 6.4, 15.7, { along: 't', wall: stone, roof });
  for (const E of nave.ends) {
    if (F.ts(E.at(E.len / 2, 1))[0] < tF) continue;                                // the back meets the hall
    const c = E.len / 2;
    K.rose(E, c, 10.2, 1.7);
    E.box(c - 2.6, c + 2.6, K.foot, 6.4, -0.1, 0.45, FA.castStone);                // the cast-stone portal
    K.lancet(E, c, 2.4, 0, 3.6, 0.48, FA.redDoor);
    E.box(c - 0.35, c + 0.35, 5.6, 6.2, -0.1, 0.55, trim);
    for (const sd of [-1, 1]) { K.sash(E, c + sd * 4.6, 0.7, 1.5, 2.8, { frame: trim }); E.box(c + sd * 6.6 - 0.6, c + sd * 6.6 + 0.6, K.foot, 9.6, -0.1, 0.6, buff); }
    E.box(c - 0.1, c + 0.1, 15.5, 17.3, 0, 0.2, trim); E.box(c - 0.55, c + 0.55, 16.6, 16.8, 0, 0.2, trim);   // cross
    K.steps(E, c - 3.2, c + 3.2, 0.5, 1.6);
  }
  for (const E of nave.sides) E.bays(1, E.len - 1, 4.2, c => K.gothic(E, c, 0.7, 6.9, 8.9, { surround: 0.15 }));
  // lower aisles with lean-to slate roofs
  for (const sd of [-1, 1]) {
    const sIn = sc + sd * 7, sOut = sc + sd * 10.2;
    const r = K.rect(F, tB + 2, tF - 0.6, Math.min(sIn, sOut), Math.max(sIn, sOut));
    K.prism(r, K.foot, 3.7, stone);
    K.leanTo(F, tB + 2, tF - 0.6, sOut, sIn, 3.7, 6.2, roof);
    for (const E of K.edges(r)) if (Math.abs(E.nx * F.v[0] + E.nz * F.v[1]) > 0.7 && (E.nx * F.v[0] + E.nz * F.v[1]) * sd > 0) E.bays(1, E.len - 1, 3.6, c => K.gothic(E, c, 0.6, 1.0, 2.6, { surround: 0.15 }));
    const [px, pz] = F.xz(tF - 0.3, sOut - sd * 0.3);
    K.box(px, K.foot, pz, 1.0, 4.6 - K.foot, 1.0, buff);
  }
  // the parish hall across the north end
  const hall = K.clip(ring, F, -1e4, tB);
  K.flatPart(hall, 7.0, FA.brickBuff, E => { K.rows(E, 1, E.len - 1, [[1.2, 2.8], [4.2, 5.8]], { bay: 3.4, w: 1.6 }); E.band(6.3, 6.6, 0.12, trim); }, { cap: FA.roofLight, coping: trim });
  return K.mesh();
}
