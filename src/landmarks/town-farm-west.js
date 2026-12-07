// landmarks/town-farm-west.js: Farmington Ave at Mountain Rd (town route, the west end of the corridor): Stop & Shop
// (1235), the Farmington Avenue Baptist Church (149 Mountain Rd), the CVS / Dunkin' plaza (1234-1240), the John Boyle
// paint store row (1228-1230), the two-storey 1245-1249 block (Valvoline, PakMail, Town Dry Cleaners) and 1224.
//
// Sources: OSM (w42431658 Stop & Shop 1235 Farmington Ave; w156649907 Farmington Avenue Baptist Church, 149 Mountain
// Rd; CVS Pharmacy 1240, Dunkin' / Pizza House / Pick & Mix / Tasty Chinese / Fine Fettle / WeHa Nails at 1232-1234,
// John Boyle Decorating Centers 1230, London Shop 1228, Valvoline / PakMail / Richard Paul Salon / Town Dry Cleaners
// at 1245-1249, building:levels); CT 3D Buildings 2023 roof meshes per 3-5 m cell (numbers in each builder); CT ECO
// 2023 orthoimagery (roof plans and colours: Stop & Shop's raised west front and canopy, the CVS white roof, the
// church's broad gable, front tower base and rear cross wing). No ground photos found for any of these: the facades,
// the church's steeple and the sign colours are a best guess from the roofs and the building types.
import { makeFA, FA } from './town-farm-kit.js';

// Stop & Shop (ct23/856610/0), 1235 Farmington Ave: a long box (x -672..-627, z 861..953) facing west onto its lot.
// CT 3D: body 6.6; a raised front 9.0 along the west side (z 866..921) peaking 10.3 at the entrance (z ~890); a
// sidewalk canopy 4.1 outside the west wall; the south (back) end 5.3-8.6.
export function stopShop(ctx) {
  const K = makeFA(ctx), { ring } = K;
  const { F, t0, t1, s0, s1, tAt, sAt } = K.frameOf(ring, [0, 1]);                // t runs south, s runs east
  const tA = tAt(-660, 866), tB = tAt(-660, 921), sF = sAt(-663, 890);
  const front = K.clip(ring, F, tA, tB, s0, sF), body = K.clip(ring, F, t0, t1, sF, s1);
  const north = K.clip(ring, F, t0, tA, s0, sF), south = K.clip(ring, F, tB, t1, s0, sF);
  const parts = [front, body, north, south].filter(Boolean), oth = r => parts.filter(p => p !== r);
  const wall = FA.tan, west = [-1, 0];
  for (const r of [body, north, south]) K.flatPart(r, r === south ? 6.0 : 6.6, wall, E => K.backWall(E, 6.6, { col: FA.beige }), { cap: FA.roofDark, coping: FA.cream, others: oth(r) });
  K.flatPart(front, 9.0, FA.beige, E => {
    if (K.facing(E, west) < 0.7 || E.len < 20) { K.backWall(E, 9.0, { col: FA.beige }); return; }
    const L = E.len, c = L * 0.55;
    E.box(0, L, -0.6, 1.0, -0.2, 0.08, FA.brickDark);
    K.shopfront(E, c - 9, c + 9, { h: 3.3, bay: 3 });                              // the entrance glass
    K.shopfront(E, 3, 9, { h: 3.0 });
    E.box(-0.2, L + 0.2, 3.5, 3.8, -0.1, 3.4, FA.white);                             // sidewalk canopy
    E.bays(1, L - 1, 6, cc => E.box(cc - 0.15, cc + 0.15, 0, 3.5, 3.0, 3.3, FA.white));
    // the entrance gable over the doors
    K.gable(E.at(c, -2), [E.nx, E.nz], [E.ux, E.uz], 3.0, 14, 9.0, 10.8, FA.redDark, FA.beige, 0.25);
    E.box(c - 7, c + 7, 4.2, 9.0, 0, 0.9, FA.beige);
    K.text(E, c, 5.6, 'STOP & SHOP', { h: 1.4, col: '#7a1f2b', d: 0.95 });
    E.box(c - 9, c + 9, 8.6, 9.2, -0.1, 0.3, FA.cream);
  }, { cap: FA.roofDark, coping: FA.cream, others: oth(front) });
  K.rtus(body, 6.6, 8, { seed: 11 });
  const [px, pz] = F.xz(t0 - 4, s0 - 22);
  K.pylon(px, pz, 0.35, { w: 3.6, legs: 2.0, panels: [['STOP & SHOP', FA.white, '#7a1f2b', 1.0], ['PHARMACY', FA.white, FA.green, 0.7]] });
  return K.mesh();
}

// Farmington Avenue Baptist Church (ct23/740140/0), 149 Mountain Rd, west of the Mountain Rd corner. CT 3D: a broad
// nave gable (ridge 14.4 running north-south, eaves ~7.5, x -615..-585, z 841..867), a front block at the north end
// (z 835..841, ~10.4) with a raised square base in the middle (16.6) under the steeple, and a rear cross wing
// (ridge 9.0 east-west, eaves 6.3, z 867..891).
export function baptist(ctx) {
  const K = makeFA(ctx), { ring } = K;
  const { F, t0, t1, s0, s1, tAt, sAt } = K.frameOf(ring, [0, -1]);              // t runs north, s runs west
  const tN = tAt(-600, 841), tR = tAt(-600, 867.5);
  const wall = FA.brick, trim = FA.white, roof = FA.slate;
  // nave: ridge north-south, round-headed windows between brick pilasters
  const nave = K.gableBlock(F, tR, tN, s0, s1, 7.5, 14.4, { along: 't', wall, roof, ends: [false, false] });
  for (const E of nave.sides) {
    E.band(7.1, 7.5, 0.3, trim);
    E.bays(1, E.len - 1, 4.5, (c, bw, i) => { K.archWindow(E, c, 1.5, 2.2, 5.3, { frame: trim, key: false }); E.box(c - bw / 2 - 0.3, c - bw / 2 + 0.3, K.foot, 7.1, -0.1, 0.15, wall); });
  }
  // rear cross wing (ridge east-west)
  const wing = K.gableBlock(F, t0, tR, s0, s1, 6.3, 9.0, { along: 's', wall, roof });
  for (const E of [...wing.sides, ...wing.ends]) if (E.len > 4 && K.facing(E, [0, -1]) < 0.7) { E.band(6.0, 6.3, 0.25, trim); E.bays(1, E.len - 1, 3.4, c => K.sash(E, c, 1.2, 1.4, 3.6, { frame: trim })); }
  // front block on Farmington Ave: a pedimented front with three doors, the steeple rising from its middle
  const front = K.gableBlock(F, tN, t1, s0, s1, 7.0, 10.4, { along: 's', wall, roof });
  const fE = front.sides.filter(E => K.facing(E, [0, -1]) > 0.7)[0];
  const tc = (tN + t1) / 2 + 0.5, sc = sAt(-601.5, 838), out = tc + 2.8 - t1;   // the tower's face stands `out` proud
  if (fE) {
    const [tx, tz] = F.xz(tc, sc), c = (tx - fE.ax) * fE.ux + (tz - fE.az) * fE.uz;
    fE.band(6.7, 7.0, 0.35, trim);
    for (const dc of [-6, 0, 6]) {
      const d = dc ? 0 : Math.max(0, out);
      fE.box(c + dc - 1.1, c + dc + 1.1, 0, 3.4, d - 0.1, d + 0.12, trim); fE.plane(c + dc - 0.8, c + dc + 0.8, 0, 3.0, d + 0.14, FA.door);
      K.archWindow(fE, c + dc, 1.3, 4.3, 5.8, { frame: trim, bars: false, key: false, d });
    }
    K.steps(fE, c - 9, c + 9, 0.6, 1.6);
    for (const sd of [-1, 1]) fE.box(c + sd * 9.5 - 0.35, c + sd * 9.5 + 0.35, K.foot, 6.7, -0.1, 0.25, trim);
  }
  for (const E of front.ends) E.bays(1, E.len - 1, 3, c => K.sash(E, c, 1.0, 1.4, 3.4, { frame: trim }));
  // steeple: brick base to the measured 16.6, a white belfry, a lantern and a spire (the spire height is a guess)
  const [x, z] = F.xz(tc, sc), ry = Math.atan2(-F.u[1], F.u[0]);
  const sq = (y0, y1, w, col) => K.add(new ctx.THREE.BoxGeometry(w, y1 - y0, w).rotateY(ry).translate(x, (y0 + y1) / 2, z), col);
  sq(K.foot, 16.6, 5.6, wall);
  sq(16.4, 16.9, 6.0, trim);
  sq(16.9, 20.6, 4.6, trim);
  for (let i = 0; i < 4; i++) {                                                     // belfry openings
    const a = ry + i * Math.PI / 2, ux = Math.cos(a), uz = -Math.sin(a);
    K.add(new ctx.THREE.BoxGeometry(0.06, 2.4, 1.6).rotateY(a).translate(x + ux * 2.31, 18.7, z + uz * 2.31), FA.charcoal);
  }
  sq(20.6, 21.0, 5.0, trim);
  K.cyl(x, z, 1.7, 1.7, 21.0, 23.4, trim, 8);
  K.cyl(x, z, 1.9, 1.9, 23.4, 23.7, trim, 8);
  K.spire(x, z, 1.6, 23.7, 33.5, trim, 8);
  K.cyl(x, z, 0.06, 0.06, 33.5, 34.6, FA.charcoal, 4);
  return K.mesh();
}

// A one-storey shop row: flat roof at h, glass on the street side (facing `dir`), sign boards (names in `signs`,
// [fraction along, text, board, text colour, width]).
function shopRow(ctx, dir, h, signs, { wall = FA.beige, tAxis = null, parts = null, coping = FA.cream } = {}) {
  const K = makeFA(ctx), { ring } = K;
  const r = parts ? parts(K) : [ring], fronts = [];
  for (const p of r) K.flatPart(p, h, wall, E => {
    if (K.facing(E, dir) > 0.7 && E.len > 4) {
      K.shopfront(E, 0.4, E.len - 0.4, { h: 3.0, bay: 3.2 });
      E.box(0, E.len, 3.2, h - 0.4, -0.1, 0.12, wall);
      fronts.push(E);
    } else K.backWall(E, h, { col: wall });
  }, { cap: FA.roofLight, coping, others: r.filter(q => q !== p) });
  // The signs go once along the whole street front, which the footprint may split into several collinear edges:
  // fraction f is of the full front, measured the way the longest edge runs, and each board sits on the edge under it.
  if (fronts.length) {
    const tx = -dir[1], tz = dir[0], L0 = fronts.reduce((a, E) => (E.len > a.len ? E : a));
    const sg = Math.sign(L0.ux * tx + L0.uz * tz) || 1, span = E => {
      const a = (E.ax * tx + E.az * tz) * sg, b = a + E.len * (E.ux * tx + E.uz * tz) * sg; return [Math.min(a, b), Math.max(a, b), a];
    };
    const g0 = Math.min(...fronts.map(E => span(E)[0])), g1 = Math.max(...fronts.map(E => span(E)[1]));
    for (const [f, str, board, col, w] of signs) {
      if (f < 0) continue;
      const g = g0 + (g1 - g0) * f;
      const E = fronts.reduce((best, E) => { const [lo, hi] = span(E), d = Math.max(lo - g, g - hi, 0); return d < best.d ? { E, d } : best; }, { E: null, d: Infinity }).E;
      const k = (E.ux * tx + E.uz * tz) * sg, ww = Math.min(w, E.len - 0.8);
      const c = Math.min(Math.max((g - span(E)[2]) / k, ww / 2 + 0.4), E.len - ww / 2 - 0.4);
      K.sign(E, c, 3.5, Math.min(h - 0.6, 4.6), str, { board, col, w: ww });
    }
  }
  return K;
}

// CVS + the Dunkin' strip, 1234-1240 Farmington Ave (ct23/740018/0), facing south-south-west onto the lot and the
// avenue. CT 3D: CVS (west) 5.8 with a raised entrance block 8.6-9.7 at its south-east corner; the strip (east) 4.5.
export function cvsPlaza(ctx) {
  const K = makeFA(ctx), { ring } = K;
  const { F, t0, t1, s0, s1, tAt } = K.frameOf(ring, [0.93, -0.37]);          // t runs east-north-east
  const tC = tAt(-750, 815);
  const cvs = K.clip(ring, F, t0, tC, s0, s1), strip = K.clip(ring, F, tC, t1, s0, s1);
  const dir = [0.37, 0.93];
  K.flatPart(cvs, 5.8, FA.brickBuff, E => {
    if (K.facing(E, dir) > 0.7 && E.len > 10) {
      const L = E.len;
      K.shopfront(E, L - 12, L - 2, { h: 3.2 });
      E.box(L - 13, L - 1, 3.4, 8.8, 0, 0.6, FA.white);                            // the raised entrance block
      E.box(L - 13.2, L - 0.8, 8.8, 9.2, -0.1, 0.8, FA.red);
      K.text(E, L - 7, 5.4, 'CVS', { h: 1.6, col: FA.red, d: 0.62 });
      K.text(E, L - 7, 4.0, 'PHARMACY', { h: 0.6, col: FA.red, d: 0.62 });
      E.box(0, L - 13, -0.6, 0.8, -0.2, 0.06, FA.brickDark);
    } else K.backWall(E, 5.8, { col: FA.brickBuff });
  }, { cap: FA.roofLight, coping: FA.cream, others: [strip].filter(Boolean) });
  const names = [['DUNKIN\'', '#e8762b', FA.white], ['FINE FETTLE', FA.green, FA.white], ['TASTY CHINESE', FA.redDark, FA.white], ['PICK & MIX', FA.navy, FA.white], ['PIZZA HOUSE', FA.red, FA.white], ['NAILS & SPA', FA.white, '#b24a7a']];
  K.flatPart(strip, 4.5, FA.cream, E => {
    if (K.facing(E, dir) > 0.7 && E.len > 6) {
      K.shopfront(E, 0.4, E.len - 0.4, { h: 2.9, bay: 3.0 });
      E.box(0, E.len, 3.1, 4.2, -0.1, 0.18, FA.brickDark);
      E.bays(0.4, E.len - 0.4, 6.5, (c, bw, i, n) => { const [str, board, col] = names[(n - 1 - i) % names.length]; K.sign(E, c, 3.2, 4.1, str, { board, col, w: bw - 0.8 }); });
    } else K.backWall(E, 4.5, { col: FA.cream });
  }, { cap: FA.roofLight, coping: FA.cream, others: [cvs].filter(Boolean) });
  K.rtus(cvs, 5.8, 4, { seed: 21 });
  return K.mesh();
}

// John Boyle Decorating Centers + London Shop package store, 1228-1230 (ct23/740019/0). CT 3D 5.9 flat.
export function boyleRow(ctx) {
  const K = shopRow(ctx, [0.37, 0.93], 5.9, [[0.68, 'JOHN BOYLE', FA.white, FA.blue, 9], [0.22, 'LONDON SHOP', FA.navy, FA.white, 8]], { wall: FA.brick });
  K.rtus(K.ring, 5.9, 3, { seed: 23 });
  return K.mesh();
}

// 1224 Farmington Ave (ct23/740023/0): small one-storey shop (thebborganics, Cardon's Hair Designs). CT 3D 5.2 flat.
export function farm1224(ctx) {
  return shopRow(ctx, [0.37, 0.93], 5.2, [[0.3, 'CARDON\'S', FA.white, FA.charcoal, 5], [0.75, '', FA.green, FA.white, 4]], { wall: FA.stucco }).mesh();
}

// 1245-1249 Farmington Ave (ct23/856607/0): two storeys (OSM levels 2, CT 3D 7.5, a 9.1 parapet block at the east end),
// shops along the north side facing the avenue; Valvoline's service bays at the west end.
export function farm1245(ctx) {
  const K = makeFA(ctx), { ring } = K;
  const { F, t0, t1, s0, s1, tAt } = K.frameOf(ring, [1, 0]);                    // t runs east
  const tV = tAt(-780, 920), tE = tAt(-760, 920);
  const val = K.clip(ring, F, t0, tV, s0, s1), mid = K.clip(ring, F, tV, tE, s0, s1), east = K.clip(ring, F, tE, t1, s0, s1);
  const parts = [val, mid, east].filter(Boolean), oth = r => parts.filter(p => p !== r), north = [0, -1];
  K.flatPart(val, 5.6, FA.white, E => {
    if (K.facing(E, north) > 0.7 || K.facing(E, [-1, 0]) > 0.7) {
      E.bays(0.5, E.len - 0.5, 4.2, c => { E.box(c - 1.7, c + 1.7, 0, 3.4, -0.05, 0.05, FA.greyDark); for (let y = 0.4; y < 3.3; y += 0.55) E.box(c - 1.6, c + 1.6, y, y + 0.04, 0.05, 0.08, FA.grey); });
      E.box(0, E.len, 3.8, 5.0, -0.1, 0.2, FA.navy); K.text(E, E.len / 2, 4.05, 'VALVOLINE', { h: 0.75, col: FA.white, d: 0.22, w: E.len - 1 });
      E.box(0, E.len, 4.85, 5.05, -0.1, 0.24, FA.red);
    } else K.backWall(E, 5.6, { col: FA.white });
  }, { cap: FA.roofLight, coping: FA.white, others: oth(val) });
  const twoStorey = (h, signs) => E => {
    E.box(0, E.len, -0.6, 0.4, -0.2, 0.06, FA.concrete);
    if (K.facing(E, north) > 0.7 && E.len > 4) {
      K.shopfront(E, 0.4, E.len - 0.4, { h: 3.0, bay: 3.2 });
      signs.forEach(([f, str, board, col]) => K.sign(E, E.len * f, 3.2, 3.9, str, { board, col, w: Math.min(7, E.len / signs.length - 0.6) }));
      K.rows(E, 0.8, E.len - 0.8, [[4.6, 6.2]], { bay: 3.2, w: 1.3 });
    } else K.rows(E, 0.8, E.len - 0.8, [[1.2, 2.6], [4.6, 6.2]], { bay: 3.6, w: 1.2 });
  };
  K.flatPart(mid, 7.5, FA.brick, twoStorey(7.5, [[0.2, 'PAKMAIL', FA.white, FA.red], [0.5, 'SALON', FA.charcoal, FA.white], [0.8, 'DRY CLEANERS', FA.navy, FA.white]]), { cap: FA.roofDark, coping: FA.castStone, others: oth(mid) });
  K.flatPart(east, 8.6, FA.brickWarm, twoStorey(8.6, [[0.5, 'DENTAL', FA.white, FA.teal]]), { cap: FA.roofDark, coping: FA.castStone, others: oth(east) });
  return K.mesh();
}
