// landmarks/town-usj-dorms.js: University of Saint Joseph residence halls west of the main quad (town route):
// Madonna, Assumption, McAuley and Rosary Halls, and the two newer halls the campus map calls Genovese and North
// (OSM "Residence Hall North / South").
//
// Sources: OSM ways (w31705659 Madonna, w31705664 Assumption, w156737840 Catherine McAuley, w31731301 Rosary,
// w156737841 / w156737837 Residence Hall North / South), the USJ campus map (July 2026), CT 3D Buildings 2023 (heights
// below), CT ECO Ortho_2023 (slate-grey roofs; Assumption's white flat wings). No ground photos: red brick, white sash
// windows, limestone trim and slate roofs as on the rest of the campus (guessed), entrances placed on the quad side.
import { makeUJ, UJ } from './town-usj-kit.js';

// a small entrance: limestone surround, door, a flat hood on brackets, two steps
function entry(K, e, c) {
  e.box(c - 1.2, c + 1.2, K.foot, 3.2, -0.1, 0.16, UJ.lime);
  e.box(c - 0.75, c + 0.75, 0, 2.5, 0.16, 0.22, UJ.door);
  e.box(c - 1.5, c + 1.5, 2.9, 3.15, -0.1, 1.3, UJ.white);
  K.steps(e, c - 1.4, c + 1.4, 0.35, 1.2, UJ.lime);
}

// Madonna Hall (OSM w31705659). CT 3D: a U open to the south, slate hips, ridge 12.6, eaves ~8.8 (three storeys).
export function madonna(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2160, -2200);
  const base = fr.box(2126, -2217, 2194, -2201.5), wW = fr.box(2126, -2201.5, 2143.5, -2180), wE = fr.box(2177.5, -2201.5, 2194, -2180);
  const H = { eave: 8.8, ridge: 12.6, n: 3 };
  K.hall(base, { ...H, others: [wW, wE], dress: e => { if (e.nz > 0.7 && e.len > 20) entry(K, e, e.len / 2); } });
  K.hall(wW, { ...H, others: [base] });
  K.hall(wE, { ...H, others: [base] });
  return K.mesh();
}

// Assumption Hall (ct23/721763/0, OSM w31705664). CT 3D: a three-storey range with a gable along z (ridge 12.3,
// eaves ~9.0) and two flat one-storey wings to the west (5.8; white roofs in the ortho).
export function assumption(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2158, -2160);
  const main = K.gableHall(fr, 2158.2, -2181.2, 2170.8, -2143.3, { along: 'z', eave: 9.0, ridge: 12.3, n: 3, dress: (e, isEnd) => { if (!isEnd && e.nx > 0.7) entry(K, e, e.len / 2); } });
  for (const b of [fr.box(2140, -2185, 2158.2, -2168.6), fr.box(2140, -2153.5, 2158.2, -2135)]) K.block(b, 5.8, { n: 1, others: [main.r], cap: UJ.membrane, bay: 3.2, w: 1.4 });
  return K.mesh();
}

// Residence Hall North / Genovese Hall (OSM w156737841) and Residence Hall South / North Hall (ct23/722492/0): two
// newer three-storey halls, slate hips (ridge ~10.5, eaves ~7.5), a small entrance bay on the long side.
export function resNorth(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2100, -2147);
  const main = fr.box(2077, -2157, 2126, -2137.5), bay = fr.box(2096.5, -2137.5, 2107, -2130);
  K.hall(main, { eave: 7.6, ridge: 10.5, n: 3, bay: 3.0, others: [bay].filter(Boolean), dress: e => { if (e.nz > 0.7 && e.len > 20) entry(K, e, e.len * 0.75); } });
  if (bay) K.hall(bay, { eave: 7.6, ridge: 10.2, n: 3, others: [main] });
  return K.mesh();
}
export function resSouth(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2100, -2099);
  K.hall(K.ring, { eave: 7.4, ridge: 10.4, n: 3, bay: 3.0, dress: e => { if (e.nz < -0.7 && e.len > 8 && e.len < 10) entry(K, e, e.len / 2); else if (e.nz > 0.7 && e.len > 30) entry(K, e, e.len / 2); } });
  void fr;
  return K.mesh();
}

// Catherine McAuley Hall (ct23/722494/0, OSM w156737840): a gable along z, ridge 11.9, eaves 8.9.
export function mcauley(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2182, -2119);
  K.gableHall(fr, 2176.2, -2135.2, 2188.2, -2103.9, { along: 'z', eave: 8.9, ridge: 11.9, n: 3, dress: (e, isEnd) => { if (isEnd && e.nz > 0.7) entry(K, e, e.len / 2); } });
  return K.mesh();
}
// Rosary Hall (ct23/722519/0, OSM w31731301): a gable along x, ridge 12.0, eaves 8.9.
export function rosary(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2157, -2098);
  K.gableHall(fr, 2141.2, -2104.3, 2172.6, -2092.5, { along: 'x', eave: 8.9, ridge: 12.0, n: 3, dress: (e, isEnd) => { if (!isEnd && e.nz > 0.7) entry(K, e, e.len / 2); } });
  return K.mesh();
}
