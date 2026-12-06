// landmarks/town-extra-elmwood.js: the big commercial and industrial buildings along New Britain Ave and South St in
// Elmwood that the town route still drew as plain extrusions (ranking in town-extra-index.js): Ashley HomeStore
// (1061), the self-storage mill at 1031 (the old New Departure plant), the shop building at 1030, Pep Boys (1000),
// Town Fair Tire (980) and the warehouse at 141 South St.
//
// Sources: OSM (Ashley HomeStore; Pep Boys; Town Fair Tire / AutoMax at 980; Cricket Wireless at 1022 and Atlas
// Driving School at 1030 New Britain Ave); connecticutmills.org (1031 New Britain Ave: the New Departure Mfg. Co.
// complex) and a broker listing (self storage there); CT CAMA 2026 (years, walls, use); CT 3D Buildings 2023 and the CT
// ECO 2023 DSM / DEM per 3-4 m cell (part heights: numbers in each builder; the ground falls several metres across
// 1031 and 1061, so heights are taken as roof minus the median ground around the footprint); CT ECO 2023 orthoimagery
// (roof plans, skylights, colours). No ground photos: shopfronts, signs, dock doors and wall finishes are guesses.
import { makeEX, EX } from './town-extra-kit.js';

// Ashley HomeStore (ct23/859083/0), 1061 New Britain Ave (south side, facing north-east onto the avenue), 1955 with
// later fronts (CAMA). DSM (roof minus median ground): a tall entrance block in the middle of the front (x 2486-2507,
// ~13, white roof), a one-storey sales floor east of it (~5.8, skylights in rows), a lower front wing to the west
// (~5.6), a two-storey block behind that (x 2450-2490, ~12.4) and a lower back strip (~8.2). Guesses: the entrance
// glazing and name board, dock doors on the west wall, wall colours.
export function ashley(ctx) {
  const K = makeEX(ctx), front = [0.33, -0.94], wall = EX.tilt, trim = EX.white;
  const nwFront = K.wbox(null, null, 2488, 3536.5), west = K.wbox(null, 3536.5, 2490, 3603), east = K.wbox(2490, null, null, 3603);
  const south = K.wbox(null, 3603, null, null), entrance = K.wbox(2486, 3527, 2507.5, 3553);
  if (east) { K.store(east, { h: 5.8, front, parapet: 6.8, wall, trim, shop: 3.2, bay: 3.4, rtu: 4, seed: 3 }); K.skylights(east, 5.8, 9, { inset: 5, ang: 0.34 }); }
  if (nwFront) K.store(nwFront, { h: 5.6, front, parapet: 6.4, wall, trim, shop: 3.0, bay: 3.4 });
  if (west) {
    const E = K.block(west, 12.4, { wall: EX.tiltDark, coping: trim, cap: EX.roofDark, windows: false, base: 0.6 });
    const wE = K.facingEdge(E, [-1, 0], 0.8, 10);
    if (wE) K.docks(wE, 4, wE.len - 8, 5);
    for (const e of E) if (e !== wE && e.len > 8) K.backWall(e, 12.4, { col: EX.tiltDark, pil: 8 });
  }
  if (south) K.block(south, 8.2, { wall: EX.tiltDark, coping: trim, cap: EX.roofDark, windows: false, dress: e => { if (e.len > 8) K.backWall(e, 8.2, { col: EX.tiltDark }); } });
  if (entrance) {
    const E = K.flat(entrance, 13.0, EX.panelWhite, { cap: EX.roofWhite, coping: trim });
    const fE = K.facingEdge(E, front, 0.8, 6);
    if (fE) {
      const c = fE.len / 2;
      K.entry(fE, c - 7, c + 7, 12.4, { d: 1.6, col: EX.panelWhite, name: '', glassH: 6.5, band: EX.charcoal });
      fE.box(c - 6.2, c + 6.2, 7.6, 10.4, 1.62, 1.8, EX.charcoal);
      K.text(fE, c, 8.3, 'ASHLEY', { h: 1.6, col: EX.ashleyOrange, d: 1.82, w: 11 });
    }
  }
  return K.mesh();
}

// Self storage in the old New Departure Mfg. Co. complex (ct23/856396/0), 1031 New Britain Ave, 1920 (CAMA). DSM: the
// three-storey mill ranges ~10.3 (two light courts: the footprint's inner rings), the south-west wing ~7.3, two
// stair towers ~13. Guesses: brick with rows of large mill windows, the roll-up doors, the sign.
export function storage1031(ctx) {
  const K = makeEX(ctx), { building } = ctx, wall = EX.brickMill, trim = EX.lime;
  const holes = (building.rings || []).slice(1).filter(h => h.reduce((a, p) => a + p[1], 0) / h.length < 3763);
  const north = K.wbox(null, null, null, 3763), se = K.wbox(2652, 3763, null, null), sw = K.wbox(null, 3763, 2652, null);
  const mill = (E, h) => { for (const e of E) { if (e.len < 3) continue; e.box(-0.12, e.len + 0.12, h - 0.45, h + 0.1, -0.3, 0.12, trim);
    e.box(-0.05, e.len + 0.05, K.foot, 0.8, -0.2, 0.06, EX.concrete); if (e.len > 5) K.winRows(e, 1, e.len - 1, K.storeys(Math.round(h / 3.4), h - 0.6, 0.5), { bay: 3.4, w: 2.0, sill: true, frame: EX.charcoal }); } };
  if (north) {
    const courts = K.prismH(north, holes, K.foot, 10.3, wall, { cap: EX.roofDark });
    mill(K.edges(north), 10.3);
    for (const list of courts) mill(list, 10.3);
  }
  if (se) mill(K.flat(se, 10.3, wall, { cap: EX.roofDark, coping: trim }), 10.3);
  if (sw) mill(K.flat(sw, 7.3, wall, { cap: EX.roofDark, coping: trim }), 7.3);
  K.box(2603, K.foot, 3779, 6, 12.8 - K.foot, 6.5, wall, 0.55);
  K.box(2609.5, K.foot, 3810, 6, 13.0 - K.foot, 6.5, wall, 0.55);
  const E = K.edges(K.ring), nE = K.facingEdge(E, [0.5, -0.87], 0.6, 8);
  if (nE) { K.sign(nE, nE.len / 2, 6.2, 7.6, 'SELF STORAGE', { board: EX.white, col: EX.red, w: Math.min(9, nE.len - 1) }); K.docks(nE, 1, nE.len - 1, Math.max(1, Math.min(3, Math.floor(nE.len / 5))), { sill: 0.2, canopy: false }); }
  return K.mesh();
}

// 1022-1030 New Britain Ave (ct23/729482/0), 1957 (CAMA), facing south onto the avenue. DSM: the main floor ~5.4, a
// raised two-storey strip along the front (~9.2), a low east wing (~4.2) and a one-storey block at the south-east
// (~5.6). Tenants from OSM (Cricket Wireless, Atlas Driving School). Guesses: everything visible.
export function nb1030(ctx) {
  const K = makeEX(ctx), front = [0, 1], wall = EX.block, trim = EX.white;
  const main = K.wbox(null, null, 2788.4, 3558.6), raised = K.wbox(null, 3558.6, 2791.5, null);
  const east = K.wbox(2788.4, null, null, 3552), se = K.wbox(2791.5, 3561, null, null);
  if (main) K.block(main, 5.4, { wall, coping: trim, cap: EX.roofLight, windows: false, dress: e => { if (e.len > 8 && K.facing(e, front) < 0.5) K.backWall(e, 5.4, { col: wall }); } });
  // one tenant sign per long front wall (both on each wall ran into each other)
  const tenants = [['CRICKET WIRELESS', '#1b7f3b', EX.white], ['ATLAS DRIVING SCHOOL', EX.navy, EX.white]];
  let tn = 0;
  if (raised) K.store(raised, { h: 9.2, front, wall: EX.blockTan, trim, shop: 3.4, bay: 3.2, sideShop: true, upper: true,
    signs: e => e.len > 12 && tn < tenants.length ? [[0.5, ...tenants[tn++]]] : [] });
  if (east) K.block(east, 4.2, { wall, coping: trim, cap: EX.roofLight, n: 1, bay: 3.2 });
  if (se) K.store(se, { h: 5.6, front, wall: EX.blockTan, trim, shop: 3.0, signs: [[0.5, '1030', EX.charcoal, EX.white]] });
  const rE = raised && K.facingEdge(K.edges(raised), front, 0.8, 8);
  if (rE) K.winRows(rE, 1, rE.len - 1, [[5.6, 7.6]], { bay: 3.2, w: 1.5, muntin: false });
  K.rtus(main ?? K.ring, 5.4, 5, { seed: 7 });
  return K.mesh();
}

// Pep Boys (ct23/981220/0), 1000 New Britain Ave, 1997 (CAMA), flat ~6.6, the store front on the avenue (south) and
// service bays along the east side. Guesses: the bays, the sign, the colours.
export function pepBoys(ctx) {
  const K = makeEX(ctx), front = [0.15, 0.99];
  const E = K.store(K.ring, { h: 6.6, front, parapet: 7.8, wall: EX.eifs, trim: EX.pepRed, shop: 3.4, bay: 3.2, rtu: 3, seed: 4,
    signs: [[0.32, 'PEP BOYS', EX.pepRed, EX.white, 7]], signY: 4.95, signH: 1.2, dress: (e, kind) => { if (kind === 'back' && K.facing(e, [1, -0.15]) > 0.8) K.docks(e, 2, e.len - 2, 6, { sill: 0.05, canopy: false, h: 3.6 }); } });
  const fE = K.facingEdge(E, front);
  if (fE) fE.box(-0.2, fE.len + 0.2, 4.4, 4.75, -0.05, 0.2, EX.tftBlue);
  return K.mesh();
}

// Town Fair Tire (ct23/981227/0), 980 New Britain Ave (AutoMax in part), 1961 (CAMA), flat ~9.2, facing south onto
// the avenue. Guesses: the service bays on the front, the office glass, the sign.
export function townFair(ctx) {
  const K = makeEX(ctx), front = [0.27, 0.96];
  const E = K.block(K.ring, 9.2, { wall: EX.eifs, coping: EX.white, cap: EX.roofLight, windows: false, base: 0.4 });
  const fE = K.facingEdge(E, front, 0.8, 10);
  if (fE) {
    K.docks(fE, 1, fE.len * 0.62, 5, { sill: 0.05, canopy: false, h: 3.8, w: 3.4 });
    K.shopfront(fE, fE.len * 0.66, fE.len - 1, { h: 3.4 });
    fE.box(-0.2, fE.len + 0.2, 5.4, 7.6, -0.05, 0.25, EX.tftBlue);
    K.text(fE, fE.len * 0.5, 5.9, 'TOWN FAIR TIRE', { h: 1.1, col: EX.white, d: 0.27, w: fE.len - 3 });
  }
  for (const e of E) if (e !== fE && e.len > 6) K.backWall(e, 9.2, { col: EX.eifs });
  return K.mesh();
}

// Warehouse, 141 South St (ct23/856398/0), 1989 (CAMA, industrial), one flat roof ~8.3 over the whole footprint
// (white membrane in the ortho). Guesses: tilt-up panels, the dock doors on the north side, office glass at the
// south-east corner facing the lot.
export function warehouse141(ctx) {
  const K = makeEX(ctx);
  const E = K.block(K.ring, 8.3, { wall: EX.tilt, coping: EX.white, cap: EX.roofWhite, windows: false, base: 0.5 });
  const nE = K.facingEdge(E, [0, -1], 0.85, 30), sE = K.facingEdge(E, [0.14, 0.99], 0.85, 30);
  for (const e of E) if (e.len > 8 && e !== nE && e !== sE) K.backWall(e, 8.3, { col: EX.tilt, pil: 7 });
  if (nE) { K.backWall(nE, 8.3, { col: EX.tilt, pil: 7 }); K.docks(nE, 4, Math.min(nE.len - 4, 60), 10); }
  if (sE) { K.backWall(sE, 8.3, { col: EX.tilt, pil: 7 }); K.ribbon(sE, 4, 34, 1.0, 3.2, { step: 1.8, frame: EX.white }); K.ribbon(sE, 4, 34, 4.6, 6.8, { step: 1.8, frame: EX.white }); }
  K.rtus(K.ring, 8.3, 6, { seed: 29 });
  return K.mesh();
}
