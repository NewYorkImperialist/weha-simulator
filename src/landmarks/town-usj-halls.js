// landmarks/town-usj-halls.js: University of Saint Joseph, the north half of the campus (town route): Mercy Hall
// (admissions and the president's office), Lourdes Hall, McGovern Hall (the student centre and dining commons), the
// O'Connell Athletic Center with its 2020-21 addition, and the Gengras Center + CARE building on the east side.
//
// Sources: OSM ways (w31705872 Sisters of Mercy Hall, r14023609 Lourdes Hall, w31705665 Patrick McGovern Hall,
// w31705666 O'Connell Athletic Center, w31705747 Gengras Center, w846778449 CARE), the USJ campus map (July 2026),
// CT 3D Buildings 2023 roof meshes (heights below), CT ECO Ortho_2023. O'Connell addition: JCJ Architecture project
// page photos (a glazed upper storey in a white wrap-around frame that cantilevers over the entrance, slim white
// columns, yellow entrance panels, a brick ground storey and beige metal panels on the older gym). No ground photos of
// Mercy, Lourdes, McGovern or Gengras: walls follow the campus style; the roofs follow the ortho and the mesh.
import { makeUJ, UJ } from './town-usj-kit.js';

// Sisters of Mercy Hall (ct23/722496/0, OSM w31705872). CT 3D: an H-ish plan of slate hip roofs, ridges 16.4, eaves
// ~14.3 (four storeys): a north wing, a west spine, the south range facing the main lawn with a projecting entrance
// pavilion (x 2287-2298), and a one-storey wing (7.0) in the east angle.
export function mercy(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2275, -2112);
  const north = fr.box(2250, -2145, 2278, -2132.8), spine = fr.box(2250, -2132.8, 2269, -2100), south = fr.box(2248, -2100, 2308, -2088.4);
  const pav = fr.box(2286, -2088.4, 2300, -2081), low = fr.box(2269, -2114, 2302, -2100);
  const H = { eave: 14.3, ridge: 16.4, n: 4 };
  K.hall(north, { ...H, others: [spine] });
  K.hall(spine, { ...H, others: [north, south] });
  K.hall(south, { ...H, others: [spine, pav, low] });
  K.hall(pav, { ...H, ridge: 17.0, others: [south], dress: e => {
    if (e.nz > 0.7) {                                                            // the entrance on the lawn side
      const c = e.len / 2;
      K.pediment(e, 0.2, e.len - 0.2, 14.3, 2.4, { d: 0.1, tymp: UJ.brick, oculus: 0.6 });
      e.box(c - 2.2, c + 2.2, K.foot, 4.0, -0.1, 0.35, UJ.lime);
      e.box(c - 1.1, c + 1.1, 0, 3.0, 0.35, 0.42, UJ.door);
      K.steps(e, c - 2.4, c + 2.4, 0.6, 2.2, UJ.lime);
      K.text(e, c, 3.25, 'MERCY HALL', { h: 0.32, col: UJ.charcoal, d: 0.44, w: 4 });
    }
  } });
  K.block(low, 7.0, { n: 2, others: [south, spine] });
  K.chimney(...fr.P(2262, -2138), 15.5, 18.2, 1.0, 1.6);
  return K.mesh();
}

// Lourdes Hall (ct23/856218/0, OSM r14023609): labs and offices. CT 3D: a three-storey west range with a gable
// along z (ridge 13.0, eaves ~10.3), a low flat link (4.0) and a two-storey east range (ridge 8.2, eaves ~5.2) with a
// cross gable at its middle (9.1).
export function lourdes(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2272, -2189);
  const west = K.gableHall(fr, 2256.5, -2210.6, 2268.2, -2167.2, { along: 'z', eave: 10.3, ridge: 13.0, n: 3 });
  const east = K.gableHall(fr, 2277.6, -2209.4, 2289.6, -2169.0, { along: 'z', eave: 5.4, ridge: 8.2, n: 2, bay: 3.0, others: [] });
  const link = fr.box(2268.2, -2211, 2277.6, -2166);
  K.block(link, 4.0, { n: 1, others: [west.r, east.r], bay: 3.0, w: 2.2, dress: e => {
    if (e.nz > 0.7 || e.nz < -0.7) { const c = e.len / 2; e.box(c - 1.6, c + 1.6, 0, 2.8, 0, 0.06, UJ.glassDark); e.box(c - 2.4, c + 2.4, 2.8, 3.2, -0.1, 1.6, UJ.white); }
  } });
  K.gable(fr.P(2277.3, -2192.4), [1, 0], [0, 1], 12.6, 5.2, 5.4, 9.1, UJ.slate, UJ.brick, 0.3, [true, true]);
  return K.mesh();
}

// Patrick McGovern Hall (OSM w31705665): the student centre (campus store, dining commons, Jay's Nest cafe). CT 3D:
// the main range along the south with a slate roof (ridge 13.5 along x, eaves ~9.6), flat one-storey dining wings
// to the north and west (6.3-6.4) with low clerestory bumps (7.8). The entrance and the circular drive face south.
export function mcgovern(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2232, -2262);
  const main = fr.box(2203.6, -2262.2, 2253.4, -2240);
  const north = fr.box(2196, -2290, 2270, -2262.2), west = fr.box(2196, -2262.2, 2203.6, -2240);
  K.hall(main, { eave: 9.6, ridge: 13.5, n: 2, bay: 3.4, w: 1.6, others: [north, west].filter(Boolean), dress: e => {
    if (e.nz > 0.7 && e.len > 30) {
      const c = e.len / 2;
      K.portico(e, c - 5.5, c + 5.5, 3.2, 0.5, 8.6, { n: 4, rise: 2.0, r: 0.36 });
      e.box(c - 3.8, c + 3.8, 0, 3.2, 0.02, 0.06, UJ.glassDark);
      K.text(e, c, 8.75, 'MCGOVERN HALL', { h: 0.32, col: UJ.charcoal, d: 3.35, w: 7 });
    }
  } });
  const dining = e => { if (e.len > 6) K.winRows(e, 1.2, e.len - 1.2, [[1.0, 4.8]], { bay: 3.6, w: 2.6, muntin: false }); };
  K.block(north, 6.3, { windows: false, others: [main, west].filter(Boolean), dress: dining });
  K.block(west, 6.4, { windows: false, others: [main, north].filter(Boolean), dress: dining });
  for (const [x0, z0, x1, z1] of [[2227, -2283, 2234, -2266], [2244, -2279, 2253, -2271]]) {   // clerestory bumps
    const r = fr.box(x0, z0, x1, z1); if (r) { K.prism(r, 6.3, 7.8, UJ.white); K.cap(r, 7.8, UJ.glassBlue); }
  }
  return K.mesh();
}

// O'Connell Athletic Center (ct23/856221/0, OSM w31705666). CT 3D: the 2020-21 addition (white roof in the 2023
// ortho, 10.5) along the south; behind it the older gym and natatorium (9.8), a west wing (8.2) and low links (4.4).
// The addition's glazed upper storey in a white frame cantilevers over the south entrance (JCJ photos).
export function oconnell(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2295, -2375);
  const beige = '#cbbd9f', brick = '#a35a43';
  // the whole footprint as a low base a few cm inside the taller parts (no coincident walls)
  K.prism(K.ring, K.foot, 4.4, beige, 0.06); K.cap(K.ring, 4.42, UJ.membraneDark, 0.06);
  const add = fr.box(2271, -2373, 2334, -2326), nat = fr.box(2291, -2423, 2328, -2385.5), west = fr.box(2258, -2425, 2282.5, -2388.5);
  const panels = e => { e.bays(0, e.len, 5.5, (c, bw) => e.box(c + bw / 2 - 0.18, c + bw / 2 + 0.18, 0.6, 9.4, -0.1, 0.16, UJ.navy)); };
  // brick ground storeys 10 cm proud of the panel walls (clear of the 6 cm base trim), windows on the brick (a 3 cm skin z-fought with the wall and the
  // window surrounds)
  K.block(nat, 9.8, { wall: beige, coping: UJ.metal, cap: UJ.membraneDark, windows: false, others: [], dress: e => { e.box(-0.05, e.len + 0.05, K.foot, 3.2, -0.1, 0.1, brick); panels(e); } });
  K.block(west, 8.2, { wall: beige, coping: UJ.metal, cap: UJ.membraneDark, windows: false, dress: e => { e.box(-0.05, e.len + 0.05, K.foot, 3.2, -0.1, 0.1, brick); } });
  K.block(add, 10.5, { wall: UJ.panel, coping: UJ.white, cap: UJ.membrane, windows: false, dress: e => {
    e.box(-0.05, e.len + 0.05, K.foot, 4.4, -0.1, 0.1, brick);                    // brick ground storey
    if (e.len > 8 && !(e.nz > 0.7)) {
      e.bays(1, e.len - 1, 6, (c) => { K.win(e, c, 1.6, 1.0, 3.2, { muntin: false, d: 0.1 }); K.win(e, c, 2.4, 5.6, 8.6, { muntin: false, frame: UJ.panelGrey }); });
    }
    if (e.nz > 0.7) {                                                             // the south front: the cantilevered glass box
      const s0 = e.len * 0.18, s1 = e.len * 0.92, dp = 3.2;
      e.box(s0, s1, 4.4, 4.9, 0, dp, UJ.white);                                   // soffit / floor slab
      e.box(s0, s1, 4.9, 9.8, dp - 0.25, dp - 0.1, UJ.glassBlue);                 // curtain wall
      e.bays(s0, s1, 2.6, (c, bw) => e.box(c + bw / 2 - 0.08, c + bw / 2 + 0.08, 4.9, 9.8, dp - 0.1, dp + 0.35, UJ.cream));
      for (let y = 5.9; y < 9.8; y += 0.95) e.box(s0, s1, y - 0.06, y + 0.06, dp - 0.1, dp + 0.35, UJ.cream);
      e.box(s0 - 0.4, s1 + 0.4, 9.8, 10.9, -0.1, dp + 0.5, UJ.white);              // roof frame
      for (const s of [s0 - 0.2, s1 + 0.2]) e.box(s - 0.2, s + 0.2, 4.4, 10.9, 0, dp + 0.5, UJ.white);
      e.bays(s0 + 1, s1 - 1, 7, (c) => { const [x, z] = e.at(c, dp - 0.8); K.cyl(x, z, 0.32, 0.32, 0, 4.4, UJ.white, 10); });
      const c = s0 + (s1 - s0) * 0.3;
      e.plane(c - 4, c + 4, 0.1, 3.6, 0.04, UJ.glass);
      for (const s of [c - 4.6, c + 4.6]) e.box(s - 0.6, s + 0.6, 0, 4.4, -0.1, 0.4, UJ.yellow);
      K.text(e, c + 7.5, 2.4, "O'CONNELL", { h: 0.45, col: UJ.white, d: 0.1, w: 4.5 });
    }
  } });
  K.rtus(nat, 9.8, 3, { seed: 7, inset: 4 });
  return K.mesh();
}

// E. Clayton Gengras Center (school) + the Center for Applied Research and Education (ct23/856239/0, OSM
// w31705747 / w846778449). CT 3D: Gengras is a one-storey X of wings at 45 degrees (4.0-4.1; the east arms 5.4)
// with a pyramid skylight (6.9) at the elbow; CARE to the north is two storeys (8.4) with a glazed gabled spine (13.1).
export function gengras(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2395, -2060);
  K.prism(K.ring, K.foot, 4.1, UJ.brick, 0.06); K.cap(K.ring, 4.12, UJ.membraneDark, 0.06);
  for (const e of K.edges(K.ring)) {
    if (e.len < 3) continue;
    e.box(-0.05, e.len + 0.05, 3.6, 4.2, -0.2, 0.0, UJ.lime);
    K.winRows(e, 0.8, e.len - 0.8, [[0.9, 2.8]], { bay: 3.4, w: 2.0, muntin: false, d: -0.06 });
  }
  const care = fr.box(2368, -2126, 2413, -2082.5);
  K.block(care, 8.4, { n: 2, bay: 3.4, w: 1.8, cap: UJ.membrane });
  const sp = fr.rect(2386.2, -2112, 2394.6, -2086.5);
  K.prism(sp, 8.4, 11.4, UJ.glassBlue);
  const [ox, oz] = fr.P(2390.4, -2112);
  K.gable([ox, oz], [0, 1], [1, 0], 25.5, 8.4, 11.4, 13.1, '#8fa3b5', UJ.glassBlue, 0.2);
  const [px, pz] = fr.P(2377, -2035);
  K.prism(fr.rect(2373.5, -2039, 2380.5, -2031), 4.1, 5.0, UJ.white);
  K.pyramid(px, pz, 3.6, 5.0, 6.9, '#8fa3b5', Math.PI / 4);
  return K.mesh();
}
