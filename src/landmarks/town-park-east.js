// landmarks/town-park-east.js: Park Rd at the Hartford line (town route): One Park (the former motherhouse of the
// Sisters of St. Joseph of Chambery, 27 Park Rd, renovated with a four-storey addition and opened October 2023), its
// courtyard and pool house, and the Igreja Evangelica Assembleia de Deus Emmanuel (119 Park Rd, a 1926 wood church).
//
// Sources: OSM (r11613405 "Sisters of Saint Joseph Church", 27 Park Rd; w918084533 the Igreja, 119 Park Rd); CT 3D
// Buildings 2023 (the CT footprints ct23/988327/0-2 and their heights); CT ECO 2023 lidar DSM minus DEM, read per 1-3 m
// in the complex's own frame (north range ridge ~18.5 / eaves ~14.5, west arm the same, centre arm ridge 20, the stone
// chapel ridge 19 / eaves ~11.5 with a transept at 17.5, the new south and east wings flat at 17-19, the boiler chimney
// 21); CT ECO Ortho_2023 (grey slate hips and red brick of the motherhouse, white membrane roofs of the new wings, the
// pool, the drop-off circle on Park Rd); text: Architect magazine "One Park" (Colonial Revival convent; the addition
// "resembles an intimate New England residential brownstone street", punched windows, a 4th level stepped back with a
// horizontal eyebrow echoing the old cornice, balconies set back in bays, a two-storey glass curtain-wall entry,
// louvred parking-deck screens; the stone chapel kept as an amenity; the old boiler chimney over the courtyard fire
// pit), Amenta Emma project page, Hartford Business Journal and we-ha.com (unit counts, dates). No ground photo was
// fetched: window rhythms, trim and colours of the addition are best guesses; the Igreja's walls are a guess (assessor:
// wood, 1926, two storeys).
import { makePK, PK } from './town-park-kit.js';

// the complex frame: origin at the north-west corner of the north range, t east-north-east along Park Rd, DSM s south
const O = [3359.8, 673.5], U = [121.9, 33.0];

// ct23/988327/1: the whole complex outline (one CT footprint): motherhouse, chapel and the 2023 addition
export function* onePark(ctx) {   // (a generator: ~35 ms in one step before)
  const K = makePK(ctx);
  const F = K.axes(O, U), R = (t0, t1, s0, s1) => K.part(F, t0, t1, s0, s1);
  const north = [-F.v[0], -F.v[1]], south = F.v.slice(), east = F.u.slice();
  const brick = '#9a4c38', slate = PK.slate, lime = PK.lime, stone = '#9d9688', stoneDark = '#857f73';

  // ---- the motherhouse (Colonial Revival, red brick, limestone trim, slate hips)
  const nr = R(0, 100.5, 0, 12.5), wa = R(13, 26.7, 12.5, 42.7), ca = R(47, 62, 12.5, 61), stub = R(-7, 13, 12.3, 17.4);
  const pav = R(44, 58, -2.2, 0.2);
  const southBar = R(-8.5, 168, 61, 83);
  const dressOld = e => { if (K.facing(e, north) > 0.8 && e.len > 30) K.dormers(e, 3, e.len - 3, 14.6, 3.2, 4.0, { n: 14, w: 1.4, h: 1.5, col: PK.white, roof: slate }); };
  K.hall(nr, { eave: 14.6, ridge: 18.6, n: 4, wall: brick, roofCol: slate, trim: lime, others: [wa, ca, pav], bay: 3.3, w: 1.25, dress: dressOld, skip: (e, i, k, n) => K.facing(e, north) > 0.8 && k === 0 && Math.abs(i - n * 0.505) < 2 });
  yield 'lm-part';
  K.hall(wa, { eave: 14.6, ridge: 18.2, n: 4, wall: brick, roofCol: slate, trim: lime, others: [nr], bay: 3.3, w: 1.25 });
  K.hall(ca, { eave: 15.4, ridge: 20.0, n: 4, wall: brick, roofCol: slate, trim: lime, others: [nr, southBar], bay: 3.3, w: 1.25 });
  K.block(stub, 6.8, { wall: brick, coping: lime, cap: PK.membraneDark, others: [nr, wa], n: 2, bay: 3.2, w: 1.2 });
  // the centre pavilion on Park Rd: limestone-trimmed frontispiece with a pediment, a columned porch, a cupola above
  const pe = K.hall(pav, { eave: 15.6, roof: 'flat', n: 4, wall: brick, trim: lime, others: [nr], quoins: true, bay: 3.0, w: 1.2, skip: (e, i, k, n) => k === 0 && i === Math.floor(n / 2), cap: slate });
  for (const e of pe) if (K.facing(e, north) > 0.8) {
    K.pediment(e, -0.2, e.len + 0.2, 15.6, 3.0, { d: 0.25, col: PK.white, tymp: brick, oculus: 0.7 });
    K.portico(e, e.len / 2 - 4.2, e.len / 2 + 4.2, 3.2, 0.9, 5.2, { n: 4, rise: 1.6, col: PK.white, steps: true });
    e.plane(e.len / 2 - 0.9, e.len / 2 + 0.9, 0.9, 3.6, 0.06, PK.door);
    K.text(e, e.len / 2, 7.0, 'ONE PARK', { h: 0.55, col: PK.white, d: 0.12 });
  }
  { const [x, z] = F.xz(51, -6.3); K.cupola(x, z, 18.3, 1.6, { ang: Math.atan2(-F.u[1], F.u[0]), base: 1.8, belfry: 2.6, dome: PK.copperGreen }); }
  // chimneys on the ridges
  for (const [t, s] of [[8, 6.3], [30, 6.3], [78, 6.3], [19.8, 30]]) { const [x, z] = F.xz(t, -s); K.chimney(x, z, 16.5, 19.6, 1.0, 1.8, PK.brickDark); }

  yield 'lm-part';
  // ---- the stone chapel: nave north-south with its gable on Park Rd, a transept at the south end
  const nave = K.gableBlock(F, 111, 124.5, -46, 0.5, 11.5, 19.2, { along: 's', wall: stone, roof: slate, ov: 0.4 });
  for (const E of nave.ends) {
    if (K.facing(E, north) < 0.5) continue;
    const c = E.len / 2;
    E.box(-0.4, 0.8, K.foot, 12.0, -0.2, 0.9, stoneDark); E.box(E.len - 0.8, E.len + 0.4, K.foot, 12.0, -0.2, 0.9, stoneDark);
    K.rose(E, c, 13.4, 1.9, { glass: PK.stained, frame: PK.castStone, d: 0.05 });
    K.archWindow(E, c, 2.4, 5.0, 9.6, { glass: PK.stained, frame: PK.castStone, d: 0.04 });
    K.portal(E, c, 2.6, 4.2, { col: PK.door, frame: PK.castStone, pointed: false, d: 0.05 });
    K.steps(E, c - 2.6, c + 2.6, 0.7, 2.4, PK.castStone);
    E.box(c - 0.1, c + 0.1, 19.3, 21.0, -0.1, 0.12, PK.castStone); E.box(c - 0.55, c + 0.55, 20.3, 20.5, -0.1, 0.12, PK.castStone);
  }
  for (const E of nave.sides) E.bays(2, E.len - 2, 5.2, (c, bw) => { K.buttress(E, c - bw / 2, 8.5, { col: stoneDark, d: 0.7 }); K.archWindow(E, c, 1.8, 3.2, 8.6, { glass: PK.stained, frame: PK.castStone, d: 0.04, bars: false }); });
  const tr = K.gableBlock(F, 105.5, 133.5, -45.5, -28, 10.5, 17.2, { along: 't', wall: stone, roof: slate, ov: 0.4 });
  for (const E of tr.ends) K.archWindow(E, E.len / 2, 2.6, 3.5, 9.0, { glass: PK.stained, frame: PK.castStone, d: 0.04 });

  yield 'lm-part';
  // ---- the 2023 addition: brownstone-coloured brick over a louvred parking level, a stepped-back grey 4th level
  const newWing = (r, others) => {
    const E = K.flat(r, 18.2, PK.brownstone, { cap: PK.membrane, coping: PK.panelGrey, others });
    for (const e of E) {
      if (e.len < 2) continue;
      const street = K.facing(e, south) > 0.6 || K.facing(e, east) > 0.6;
      if (street) K.louvres(e, 0.3, e.len - 0.3, 0.2, 3.3);                         // the parking deck screen
      else e.box(-0.05, e.len + 0.05, K.foot, 3.4, -0.2, 0.08, PK.panelBeige);
      e.box(-0.1, e.len + 0.1, 3.3, 3.7, -0.2, 0.25, PK.panelBeige);                 // a band over the deck
      e.box(-0.1, e.len + 0.1, 14.2, 14.6, -0.2, 0.9, PK.panelBeige);                // the eyebrow under the 4th level
      e.box(-0.05, e.len + 0.05, 14.6, 18.0, -0.2, -0.05, PK.panelGrey);             // 4th level stepped back (shadowed)
      e.bays(0.8, e.len - 0.8, 3.4, (c, bw, i) => {
        const deep = i % 5 === 2;                                                     // balconies set back in every fifth bay
        for (const [y0, y1] of [[4.6, 6.6], [7.8, 9.8], [11.0, 13.0]]) {
          if (deep) { e.plane(c - 1.5, c + 1.5, y0 - 0.7, y1 + 0.5, -0.4, '#3b3735'); e.box(c - 1.5, c + 1.5, y0 - 0.75, y0 - 0.65, 0, 0.4, PK.charcoal); e.box(c - 1.5, c + 1.5, y0 + 0.25, y0 + 0.3, 0.3, 0.38, PK.charcoal); }
          else { e.plane(c - 0.7, c + 0.7, y0, y1, 0.04, PK.glass); e.box(c - 0.8, c + 0.8, y0 - 0.2, y0, -0.1, 0.14, PK.panelBeige); e.box(c - 0.02, c + 0.02, y0, y1, 0, 0.07, PK.charcoal); }
        }
        e.plane(c - 0.75, c + 0.75, 15.5, 17.4, -0.02, PK.glassUp);
      });
    }
    return E;
  };
  const eastBlock = R(146, 168, 23.5, 61), white = R(88.5, 101.5, 12.5, 61);
  newWing(southBar, [eastBlock, ca, wa]); yield 'lm-part';
  newWing(eastBlock, [southBar]);
  newWing(white, [nr, southBar]); yield 'lm-part';
  // the main entry: a two-storey glass curtain wall on the east end of the north range, toward the drop-off circle
  const entry = R(100.5, 106.5, 0.5, 11);
  K.prism(entry, K.foot, 7.6, PK.glassBlue);
  K.cap(entry, 7.62, PK.membraneDark);
  for (const e of K.outerEdges(entry, [nr])) {
    e.bays(0, e.len, 1.5, (c, bw) => e.box(c + bw / 2 - 0.05, c + bw / 2 + 0.05, 0, 7.6, -0.05, 0.12, PK.charcoal));
    e.box(-0.1, e.len + 0.1, 3.7, 3.85, -0.05, 0.14, PK.charcoal); e.box(-0.2, e.len + 0.2, 7.4, 7.9, -0.1, 0.3, PK.panelGrey);
  }
  // the drop-off circle in front: a planted island with a low curb
  { const [x, z] = F.xz(118.8, 16.3), y = K.gy(x, z); K.cyl(x, z, 5.6, 5.6, y - 0.4, y + 0.15, PK.curb, 20); K.cyl(x, z, 5.3, 5.3, y + 0.15, y + 0.2, '#5d7a3e', 20);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; K.add(new ctx.THREE.IcosahedronGeometry(0.6, 0).scale(1, 0.7, 1).translate(x + Math.cos(a) * 3.6, y + 0.55, z + Math.sin(a) * 3.6), PK.leafDark); }
    K.pylon(...F.xz(108, 19.5), Math.atan2(-F.u[1], F.u[0]), { w: 3.0, legs: 0.5, panels: [['ONE PARK', PK.navy, PK.white, 0.8]], frame: PK.panelBeige, cap: PK.charcoal, depth: 0.5 }); }
  return K.mesh();
}

// ct23/988327/2: the courtyard between the centre arm and the new east wing (paved, with the outdoor saltwater pool)
export function oneParkCourt(ctx) {
  const K = makePK(ctx), { ring } = K;
  const F = K.axes(O, U), R = (t0, t1, s0, s1) => K.part(F, t0, t1, s0, s1);
  K.prism(ring, K.foot, 0.25, PK.deck);
  const pool = R(73.5, 79.5, 18, 33), coping = R(72.7, 80.3, 17.2, 33.8);
  K.prism(coping, 0.2, 0.32, PK.castStone);
  K.cap(pool, 0.34, PK.pool);
  for (let i = 0; i < 5; i++) {                                                     // loungers along the pool
    const [x, z] = F.xz(70.2, -(19.5 + i * 2.8)), y = K.gy(x, z);
    K.box(x, y + 0.2, z, 0.75, 0.2, 1.9, PK.white, Math.atan2(-F.u[1], F.u[0]) + Math.PI / 2);
  }
  for (const [t, s] of [[66, 16], [66, 36], [85.5, 16], [85.5, 36]]) {             // planters
    const [x, z] = F.xz(t, -s), y = K.gy(x, z);
    K.box(x, y, z, 1.6, 0.7, 1.6, PK.panelGrey); K.add(new ctx.THREE.IcosahedronGeometry(0.9, 0).translate(x, y + 1.4, z), PK.leaf);
  }
  return K.mesh();
}

// ct23/988327/0: the pool house (the old boiler house) and the boiler chimney kept over the fire pit. Its duplicate
// CT record ct23/977458/0 (same ring) gets an empty stand-in so the generic box is not drawn twice.
export function oneParkPoolHouse(ctx) {
  const K = makePK(ctx), { ring } = K;
  const F = K.axes(O, U);
  K.block(ring, 4.3, { wall: '#93493a', coping: PK.lime, cap: PK.membraneDark, n: 1, bay: 3.0, w: 1.6 });
  const [x, z] = F.xz(76.2, -52.4);
  K.box(x, 0, z, 2.6, 21.0, 2.6, PK.brickDark, Math.atan2(-F.u[1], F.u[0]));
  K.box(x, 20.6, z, 3.0, 0.5, 3.0, PK.lime, Math.atan2(-F.u[1], F.u[0]));
  K.box(x, 0, z, 3.2, 1.0, 3.2, PK.castStone, Math.atan2(-F.u[1], F.u[0]));            // the fire pit's seat wall
  return K.mesh();
}
export function emptyStandIn({ THREE }) { return new THREE.Group(); }

// w918083599 (ct23/977941/0): Igreja Evangelica Assembleia de Deus Emmanuel, 119 Park Rd. CT 3D: gabled, ridge 9.6,
// eaves 4.6, pitch 26; the nave (x 3084-3097) runs north-south with its gable on Park Rd; a lower rear wing west.
export function igreja(ctx) {
  const K = makePK(ctx), { ring } = K;
  const { F } = K.frameOf(ring, [0, -1]);                                            // t north, s west
  const sW = F.ts([3084.2, 590])[1];
  const ext = r => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of r) { const [t, s] = F.ts(p); a = Math.min(a, t); b = Math.max(b, t); c = Math.min(c, s); d = Math.max(d, s); } return [a, b, c, d]; };
  const naveR = K.clip(ring, F, -1e4, 1e4, -1e4, sW), wing = K.clip(ring, F, -1e4, 1e4, sW, 1e4);
  const [t0, t1, s0, s1] = ext(naveR);
  const wall = '#eceae2', trim = PK.white, roof = '#5a5d63';
  const nave = K.gableBlock(F, t0, t1, s0, s1, 4.6, 9.6, { along: 't', wall, roof, ov: 0.4 });
  for (const E of nave.sides) {
    E.box(-0.05, E.len + 0.05, K.foot, 0.6, -0.2, 0.06, PK.concrete);
    E.bays(1.5, E.len - 1.5, 3.6, c => K.archWindow(E, c, 1.1, 1.3, 3.2, { glass: PK.stained, frame: trim, d: 0.02, key: false }));
  }
  for (const E of nave.ends) {
    E.box(-0.05, E.len + 0.05, K.foot, 0.6, -0.2, 0.06, PK.concrete);
    if (K.facing(E, [0, -1]) < 0.5) continue;
    const c = E.len / 2;
    // entry porch with its own gable, double doors, the name board, a cross on the gable
    const [ox, oz] = E.at(c, 0);
    K.gable([ox, oz], [E.nx, E.nz], [E.ux, E.uz], 2.6, 4.4, 3.2, 4.8, roof, wall, 0.25, [false, true]);
    E.box(c - 2.2, c + 2.2, K.foot, 3.2, 0, 2.6, wall);
    E.plane(c - 0.9, c + 0.9, 0.3, 2.6, 2.63, PK.door); E.box(c - 0.03, c + 0.03, 0.3, 2.6, 2.6, 2.68, trim);
    K.steps(E, c - 1.6, c + 1.6, 0.3, 4.0, PK.concrete);
    K.archWindow(E, c, 1.6, 4.2, 6.4, { glass: PK.stained, frame: trim, d: 0.03 });
    E.box(c - 0.1, c + 0.1, 9.4, 11.2, -0.1, 0.12, trim); E.box(c - 0.6, c + 0.6, 10.3, 10.5, -0.1, 0.12, trim);
    K.sign(E, c, 3.3, 3.95, 'ASSEMBLEIA DE DEUS', { board: '#24406e', col: PK.white, w: 5.6, d: 2.95 });   // clear of the porch gable's barge (d 2.75 was cut by it)
  }
  if (wing) K.hall(wing, { eave: 4.2, ridge: 6.6, roof: 'hip', n: 1, wall, roofCol: roof, trim: PK.concrete, cornice: trim, others: [naveR], quoins: false, base: 0.5, bay: 3.0, w: 1.0 });
  return K.mesh();
}
