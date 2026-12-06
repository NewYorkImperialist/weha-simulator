// landmarks/town-park-west.js: Park Rd from Oakwood Ave west to Trout Brook (town route): the A.C. Petersen /
// Playhouse on Park building (1929 dairy, 240-244 Park Rd), Mr. Sparkle car wash, the Quaker Diner (1931, 319 Park
// Rd), Hall's Market and its neighbour at Quaker Lane, the gas station canopy on the Quaker Lane corner, Knight Hall
// School (411 Park Rd, 1880 brick) and Butler Florist & Garden Center's greenhouse (416 Park Rd).
//
// Sources: OSM (names, house numbers and points: Quaker Diner n1306161079, Hall's Market n1668159389, A.C. Petersen
// n13295840525, Mr. Sparkle n1709370489, Knight Hall School n1668157904, Butler Florist n1709369696, fuel w730053971);
// CT 3D Buildings 2023 heights and roof shapes per footprint; CT ECO 2023 lidar DSM minus DEM per 2 m for the Petersen
// block (two storeys at 7-8 m along Park Rd and to the east, a one-storey garage at 4-5 m behind, rooftop units to
// 10-11); CT ECO Ortho_2023 (roof plans and colours); assessor fields (year built, storeys, walls: concrete diner,
// brick market, brick school, wood greenhouse building); news text: Hartford Courant via Yahoo (the "art deco AC
// Petersen restaurant" with the ice-cream factory upstairs and the dairy-truck garage now the 163-seat Playhouse on
// Park), we-ha.com (the 1929 industrial building), roadfood.com / ctmq.org (the Quaker Diner, 1931, brick-clad). No
// ground photo was fetched: every facade here is a best guess from type, era and roof plan.
import { makePK, PK } from './town-park-kit.js';

// ct23/856258/0: A.C. Petersen Farms restaurant + Playhouse on Park + the other dairy condos, 240-244 Park Rd.
// Frame along the Park Rd face (south-east); K.axes s runs into the building (north-west), 0 at the street wall.
export function petersen(ctx) {
  const K = makePK(ctx), { ring } = K;
  const F = K.axes([2619.2, 579.3], [42.4, -22.3]);
  const street = [-F.v[0], -F.v[1]];
  const buff = '#d9c9a3', buffDark = '#bda77c', brick = '#93503b', trim = PK.deco;
  const front = K.clip(ring, F, -1e4, 49.5, -1e4, 30.5), garage = K.clip(ring, F, -1e4, 37, 30.5, 1e4);
  const eastA = K.clip(ring, F, 37, 1e4, 30.5, 1e4), eastB = K.clip(ring, F, 49.5, 1e4, -1e4, 30.5);
  const parts = [front, garage, eastA, eastB].filter(Boolean), oth = r => parts.filter(p => p !== r);
  // the art deco front: buff brick, piers rising through a stepped parapet, a dark band between the storeys
  const deco = e => {
    if (e.len < 1) return;
    const st = K.facing(e, street) > 0.8;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.08, buffDark);
    if (st) {
      e.bays(0, e.len, 4.0, (c, bw) => {
        e.box(c - bw / 2 - 0.3, c - bw / 2 + 0.3, 0, 8.2, -0.2, 0.28, trim);                                // piers
        e.plane(c - bw / 2 + 0.4, c + bw / 2 - 0.4, 4.6, 6.6, 0.05, PK.glassUp);                           // factory windows
        e.box(c - bw / 2 + 0.4, c + bw / 2 - 0.4, 5.55, 5.65, 0, 0.09, PK.charcoal);
      });
      e.box(e.len - 0.3, e.len + 0.3, 0, 8.2, -0.2, 0.28, trim);
      e.box(-0.1, e.len + 0.1, 3.9, 4.3, -0.2, 0.25, '#2f4f4a');                                            // the band over the shops
      e.box(-0.15, e.len + 0.15, 7.6, 7.9, -0.2, 0.32, trim);
      if (e.len > 15) { const c = e.len / 2; e.box(c - 3.2, c + 3.2, 7.6, 8.8, -0.2, 0.2, buff); e.box(c - 2.0, c + 2.0, 8.8, 9.4, -0.2, 0.2, trim); e.box(c - 0.8, c + 0.8, 9.4, 9.8, -0.2, 0.2, trim); }
    } else K.winRows(e, 1.0, e.len - 1.0, [[1.2, 2.8], [4.7, 6.3]], { bay: 3.6, w: 1.5, muntin: false });
  };
  K.flatPart(front, 7.6, buff, deco, { cap: PK.roofDark, coping: trim, others: oth(front) });
  // the street-level fronts on the Park Rd wall (edge of `front` facing the street): theatre, then the restaurant
  for (const e of K.outerEdges(front, oth(front))) {
    if (K.facing(e, street) < 0.8 || e.len < 10) continue;
    const t0 = F.ts([e.ax, e.az])[0], sOf = t => (e.ux * F.u[0] + e.uz * F.u[1] > 0 ? t - t0 : t0 - t);   // t -> edge s
    const a = sOf(1), b = sOf(22), c = sOf(25), d = sOf(48);
    K.shopfront(e, Math.min(a, b), Math.max(a, b), { h: 3.6, bay: 3.4, glass: PK.glass, mullion: PK.charcoal });
    K.shopfront(e, Math.min(c, d), Math.max(c, d), { h: 3.6, bay: 2.6, glass: '#46525d', mullion: PK.charcoal });
    K.marquee(e, (a + b) / 2, 9.0, 4.4, 5.6, 'PLAYHOUSE ON PARK', { d: 1.4 });
    K.sign(e, (c + d) / 2, 4.45, 5.35, 'A.C. PETERSEN', { board: '#f1e9d6', col: PK.neonRed, w: 10.5, d: 0.3 });
    const awn = (c + d) / 2; e.box(awn - 9, awn + 9, 3.3, 3.45, 0, 1.4, '#8a2b2c', 0.3);                     // the restaurant's awning
  }
  K.flatPart(garage, 4.6, brick, e => { if (e.len > 3) e.bays(1, e.len - 1, 5, (c, bw, i) => { if (i % 2 === 0) { e.plane(c - 1.7, c + 1.7, 0, 3.4, 0.05, '#55575a'); for (let y = 0.4; y < 3.4; y += 0.45) e.box(c - 1.7, c + 1.7, y - 0.03, y + 0.03, 0.05, 0.08, '#6f7174'); } else e.plane(c - 0.8, c + 0.8, 1.4, 2.6, 0.05, PK.glass); }); }, { cap: PK.roofDark, coping: PK.concrete, others: oth(garage) });
  for (const r of [eastA, eastB]) K.flatPart(r, 7.6, brick, e => { if (e.len > 3) K.winRows(e, 1, e.len - 1, [[1.2, 2.8], [4.7, 6.3]], { bay: 3.4, w: 1.5, muntin: false }); }, { cap: PK.roofDark, coping: PK.concrete, others: oth(r) });
  K.rtus(front, 7.62, 7, { seed: 4, inset: 3 });
  return K.mesh();
}

// w918084420 (ct23/722975/0): Mr. Sparkle car wash (2005). CT 3D: hipped, ridge 9.1 (10.4 max), eaves 5.3. The tunnel
// runs north-south (x 2807-2820) and opens on Park Rd's side (south); a lower office / equipment wing to the east.
export function carWash(ctx) {
  const K = makePK(ctx), { ring } = K;
  const fr = K.frame(2820, 540);
  const tunnel = fr.box(2805, 524, 2820.1, 555), wing = fr.box(2820.1, 524, 2836, 547);
  const wall = '#dfe3e6', blue = '#2c5aa8', roof = '#5d6268';
  K.hall(tunnel, { eave: 5.3, ridge: 9.1, roof: 'hip', n: 1, wall, roofCol: roof, trim: blue, cornice: PK.white, others: [wing].filter(Boolean), quoins: false, windows: false, base: 0.9,
    dress: e => {
      if (Math.abs(e.nz) > 0.7) {                                                         // the tunnel mouths
        const c = e.len / 2;
        e.plane(c - 2.0, c + 2.0, 0, 4.0, 0.05, '#2b3036'); e.box(c - 2.3, c + 2.3, 4.0, 4.4, -0.1, 0.2, blue);
        for (let y = 0.6; y < 4; y += 0.7) e.box(c - 1.9, c + 1.9, y, y + 0.06, 0.04, 0.08, '#8fb8e6');             // the lit brush arches
        if (e.nz > 0) K.sign(e, c, 4.55, 5.2, 'MR. SPARKLE', { board: blue, col: PK.white, w: 6.6, d: 0.25 });
      } else e.bays(1.5, e.len - 1.5, 3.2, c => { e.plane(c - 1.2, c + 1.2, 2.6, 4.2, 0.05, '#9bb4c8'); e.box(c - 1.3, c + 1.3, 2.5, 2.6, -0.1, 0.1, PK.white); });
    } });
  if (wing) K.hall(wing, { eave: 4.2, ridge: 7.6, roof: 'hip', n: 1, wall, roofCol: roof, trim: blue, cornice: PK.white, others: [tunnel], quoins: false, base: 0.9, bay: 3.0, w: 1.6 });
  void ring;
  return K.mesh();
}

// ct23/723108/0: Quaker Diner (1931, 319 Park Rd). CT 3D: flat, 3.7 m. A brick-clad diner car end-on to Park Rd: ribbon
// windows down both long sides, a vestibule door at the street end, a roof sign facing the street.
export function quakerDiner(ctx) {
  const K = makePK(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [0, -1]);                              // t north (to Park Rd)
  const brick = '#9a4532', trim = '#efe8d8';
  const box = K.rect(F, t0, t1, s0, s1);
  K.prism(box, K.foot, 3.3, brick);
  const Fs = { xz: (a, b) => F.xz(b, a), u: F.v, v: F.u };                            // t and s swapped: the curve runs across
  K.barrel(Fs, s0 - 0.25, s1 + 0.25, t0 - 0.2, t1 + 0.2, 3.3, 4.0, '#d9d6cf', brick, 8);  // a shallow barrel roof
  for (const e of K.edges(box)) {
    e.box(-0.05, e.len + 0.05, K.foot, 0.8, -0.2, 0.08, '#6b6460');
    e.box(-0.1, e.len + 0.1, 3.0, 3.35, -0.2, 0.18, trim);
    if (e.len > 10) {                                                                     // the long sides: a ribbon of windows
      e.bays(0.8, e.len - 0.8, 1.6, c => { e.plane(c - 0.65, c + 0.65, 1.0, 2.35, 0.05, PK.glass); e.box(c - 0.8, c + 0.8, 0.85, 1.0, -0.1, 0.12, trim); });
      e.box(-0.05, e.len + 0.05, 2.35, 2.5, -0.1, 0.1, trim);
    } else if (K.facing(e, [0, -1]) > 0.5) {                                              // the street end
      const c = e.len / 2;
      e.box(c - 1.3, c + 1.3, K.foot, 3.0, 0, 1.8, brick);                                // vestibule
      e.plane(c - 0.5, c + 0.5, 0.2, 2.3, 1.83, PK.door); e.plane(c - 0.32, c + 0.32, 1.3, 2.1, 1.86, PK.glass);
      e.box(c - 1.4, c + 1.4, 3.0, 3.2, -0.1, 1.9, trim);
      e.plane(0.5, c - 1.5, 1.0, 2.35, 0.05, PK.glass); e.plane(c + 1.5, e.len - 0.5, 1.0, 2.35, 0.05, PK.glass);
      // the roof sign: red letters on cream, on two posts
      e.box(c - 0.06 - 2.3, c + 0.06 - 2.3, 3.3, 4.4, 0.4, 0.55, PK.charcoal); e.box(c - 0.06 + 2.3, c + 0.06 + 2.3, 3.3, 4.4, 0.4, 0.55, PK.charcoal);
      K.sign(e, c, 4.4, 5.4, 'QUAKER DINER', { board: '#f2ead3', col: '#b52a2a', w: 6.0, d: 0.6 });
    } else e.plane(e.len / 2 - 0.5, e.len / 2 + 0.5, 0, 2.2, 0.05, '#6b6460');
  }
  return K.mesh();
}

// ct23/730107/0: Hall's Market (331 Park Rd), a 1928 two-storey brick store block, flat 7.8 m, front on Park Rd (north)
export function hallsMarket(ctx) {
  const K = makePK(ctx), { ring } = K;
  const brick = '#8e4a37', north = [0, -1];
  K.flatPart(ring, 7.8, brick, e => {
    e.box(-0.05, e.len + 0.05, K.foot, 0.45, -0.2, 0.08, PK.concrete);
    if (K.facing(e, north) > 0.8 && e.len > 8) {
      K.shopfront(e, 0.6, e.len - 0.6, { h: 3.6, bay: 3.3 });
      K.sign(e, e.len / 2, 3.9, 4.8, "HALL'S MARKET", { board: '#1f4d32', col: PK.white, w: Math.min(e.len - 2, 10), d: 0.25 });
      e.box(1, e.len - 1, 3.6, 3.75, 0, 1.3, '#1f4d32', 0.3);
      K.winRows(e, 1.2, e.len - 1.2, [[5.2, 6.8]], { bay: 2.8, w: 1.2, sill: true });
      e.box(-0.15, e.len + 0.15, 7.2, 7.5, -0.2, 0.3, PK.castStone);
    } else if (e.len > 4) K.winRows(e, 1, e.len - 1, [[5.2, 6.8]], { bay: 3.2, w: 1.1 });
  }, { cap: PK.roofDark, coping: PK.castStone });
  K.rtus(ring, 7.82, 3, { seed: 9, inset: 2.5 });
  return K.mesh();
}

// ct23/730106/0: the 1918 three-storey brick block next to Hall's Market (shops under two floors of flats), flat 10.0
export function hallsNeighbour(ctx) {
  const K = makePK(ctx), { ring } = K;
  K.flatPart(ring, 10.0, '#a0533c', e => {
    e.box(-0.05, e.len + 0.05, K.foot, 0.45, -0.2, 0.08, PK.concrete);
    if (K.facing(e, [0, -1]) > 0.8 && e.len > 6) {
      K.shopfront(e, 0.5, e.len - 0.5, { h: 3.5, bay: 3.0 });
      K.sign(e, e.len / 2, 3.75, 4.5, 'PIZZA', { board: '#7a1f22', col: PK.white, w: e.len - 2, d: 0.25 });
      K.winRows(e, 1.0, e.len - 1.0, [[5.0, 6.6], [7.6, 9.1]], { bay: 2.4, w: 1.0, sill: true });
      e.box(-0.2, e.len + 0.2, 9.5, 9.9, -0.2, 0.45, PK.castStone);
    } else if (e.len > 4) K.winRows(e, 1, e.len - 1, [[5.0, 6.6], [7.6, 9.1]], { bay: 3.0, w: 1.0 });
  }, { cap: PK.roofDark, coping: PK.castStone });
  return K.mesh();
}

// w730053972: the convenience store at the Park Rd / Quaker Lane South corner, with the gas station canopy in front
// of it (OSM w730053971 amenity=fuel, CT 3D 4.7 m, 5.2 at the fascia; the canopy has no footprint record of its own).
// Inside the Center bbox: built in the Center's frame on both routes, so town positions go through anchor().
export function quakerGas(ctx) {
  const K = makePK(ctx), W = K.anchor([2294.36, 707.97]);
  K.block(K.ring, 4.0, { wall: '#d8d2c6', coping: '#c8302c', cap: PK.membrane, n: 1, windows: false, base: 0.4,
    dress: e => { if (e.len > 6 && K.facing(e, [0.94, 0.33]) > 0.5) { K.shopfront(e, 0.6, e.len - 0.6, { h: 2.9, bay: 2.4 }); K.sign(e, e.len / 2, 3.05, 3.75, 'FOOD MART', { board: '#c8302c', col: PK.white, w: Math.min(6, e.len - 1), d: 0.2 }); } } });
  const canopy = [[2323.1, 707.3], [2312.7, 736.5], [2304.1, 733.5], [2314.5, 704.3]].map(([x, z]) => W(x, z));
  const m1 = W((2323.1 + 2314.5) / 2, (707.3 + 704.3) / 2), m2 = W((2312.7 + 2304.1) / 2, (736.5 + 733.5) / 2);
  const at = f => [m1[0] + (m2[0] - m1[0]) * f, m1[1] + (m2[1] - m1[1]) * f];
  const ry = Math.atan2(-0.33, 0.94), posts = [], islands = [];
  for (const f of [0.2, 0.5, 0.8]) { const [x, z] = at(f); posts.push([x, z]); islands.push([x, z, ry, 5.2]); }
  K.canopy(canopy, 5.0, { fh: 1.0, fascia: PK.white, stripes: [['#c8302c', 0.28]], top: PK.roofLight, posts, islands });
  return K.mesh();
}

// w919403521: Knight Hall School (411 Park Rd), an 1880 brick building. CT 3D: mixed roof, 8.2 m (9.0 max); ortho: a
// grey hip over the north-west block on Park Rd, a dark flat-roofed rear. Inside the Center bbox (Center OSM id;
// built in the Center's frame on both routes): town positions go through anchor().
export function knightHall(ctx) {
  const K = makePK(ctx);
  const fr = K.frame(2080, 868, K.anchor([2080.31, 869.87]));
  const main = fr.box(2066, 857, 2084, 873), rear = [fr.box(2084, 857, 2095, 882), fr.box(2066, 873, 2084, 882)].filter(Boolean);
  const brick = '#8f4535', trim = PK.lime;
  K.hall(main, { eave: 6.3, ridge: 9.0, roof: 'hip', n: 2, wall: brick, roofCol: '#7d7f82', trim, cornice: PK.white, others: rear, quoins: false, bay: 2.9, w: 1.1,
    dress: e => { if (K.facing(e, [0, -1]) > 0.8) { const c = e.len / 2; e.plane(c - 0.8, c + 0.8, 0.5, 2.9, 0.06, PK.door); e.box(c - 1.6, c + 1.6, 2.9, 3.1, 0, 1.6, PK.white); for (const sd of [-1, 1]) e.box(c + sd * 1.4 - 0.08, c + sd * 1.4 + 0.08, 0.5, 2.9, 1.4, 1.55, PK.white); K.steps(e, c - 1.4, c + 1.4, 0.5, 1.6, PK.concrete); K.sign(e, c, 3.3, 3.9, 'KNIGHT HALL', { board: '#253b5e', col: PK.white, w: 4.6, d: 0.2 }); } },
    skip: (e, i, k, n) => K.facing(e, [0, -1]) > 0.8 && k === 0 && i === Math.floor(n / 2) });
  for (const r of rear) K.block(r, 6.6, { wall: brick, coping: trim, cap: PK.membraneDark, others: [main, ...rear.filter(q => q !== r)], n: 2, bay: 3.0, w: 1.1 });
  K.chimney(...fr.P(2072, 866), 7.8, 10.2, 0.8, 1.0, PK.brickDark);
  return K.mesh();
}

// w919402847: Butler Florist & Garden Center (416 Park Rd): a 1973 wood shop range (dark shingle roof, north half)
// with a whitewashed glass growing range on its south side. CT 3D: 5.8 m (8.7 max). Inside the Center bbox (Center
// OSM id; built in the Center's frame on both routes): town positions go through anchor().
export function butler(ctx) {
  const K = makePK(ctx), { ring } = K, W = K.anchor([2010.96, 738.87]);
  const { F, t0, t1, s0, s1, tAt } = K.frameOf(ring, [1, 0]);                         // t east; K.axes s positive = north
  const mid = (s0 + s1) / 2 + 0.3, tG = tAt(...W(2024.6, 740));
  const shop = K.gableBlock(F, t0, t1, mid, s1, 3.0, 5.9, { along: 't', wall: '#7b6a55', roof: '#4c4a48', ov: 0.35 });
  for (const e of [...shop.sides, ...shop.ends]) {
    e.box(-0.05, e.len + 0.05, K.foot, 0.45, -0.2, 0.06, PK.concrete);
    for (let s = 0.2; s < e.len; s += 0.45) e.box(s - 0.02, s + 0.02, 0.45, 3.0, 0, 0.04, '#6a5a47');
    if (e.len > 8) e.bays(1, e.len - 1, 4.5, (c, bw, i) => { e.plane(c - 1.1, c + 1.1, 1.0, 2.4, 0.05, PK.glass); e.box(c - 1.2, c + 1.2, 2.4, 2.55, -0.1, 0.1, PK.white); });
    else { e.plane(e.len / 2 - 0.9, e.len / 2 + 0.9, 0, 2.4, 0.05, PK.glass); }
  }
  K.glassHouse(F, t0 + 0.2, tG, s0, mid, { knee: 0.7, eave: 2.4, ridge: 4.4, along: 't', bar: 0.8, glass: '#d9dcd7', roof: '#cfd3ce' });
  const ends = K.edges(K.rect(F, t0, t1, s0, s1)).filter(e => K.facing(e, [1, 0]) > 0.8);
  for (const e of ends) K.sign(e, e.len * 0.7, 3.4, 4.1, 'BUTLER', { board: '#2f5a37', col: PK.white, w: 4.2, d: 0.2 });
  return K.mesh();
}
