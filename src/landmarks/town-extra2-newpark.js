// landmarks/town-extra2-newpark.js: commercial and industrial buildings on and behind New Park Ave (Talcott Rd,
// Oakwood Ave, Jefferson Ave) that the town route still drew as plain extrusions (ranking in town-extra-index.js):
// 625, 603, 591 and 545 New Park Ave, 697 Oakwood Ave, 121 and 109 Talcott Rd and 20 Jefferson Ave.
//
// Sources: CT CAMA 2026 (years, walls, land use, street numbers from the parcel layer); CT 3D Buildings 2023
// (heights; roof shape and pitch at 625) and the CT ECO 2023 DSM / DEM per 3 m cell (part heights as roof minus the
// median ground around the footprint, roof monitors and barrel roofs: numbers in each builder); CT ECO 2023
// orthoimagery (roof plans, colours, the solar array at 697 Oakwood). No tenants found in OSM or listings: sign
// boards are blank. No ground photos: facades, doors and glass are guesses from era and type.
import { makeX2, X2 } from './town-extra2-kit.js';

const NPA = [0.9, 0.43];     // New Park Ave lies east-north-east of the buildings on its west side

// 625 New Park Ave (ct23/730310/0), 1948 (CAMA: commercial, vinyl / aluminium siding; CT 3D hipped 34 deg, eave
// 5.1, 9.9 m): a long narrow two-storey building under one hipped roof (DSM ridge ~10, eaves ~5.4), its end on New
// Park Ave. Guesses: grey vinyl siding, sash windows, a blank tenant panel by the street end.
export function npa625(ctx) {
  const K = makeX2(ctx);
  const E = K.hall(K.ring, { eave: 5.4, ridge: 10.0, roof: 'hip', n: 2, wall: X2.vGrey, roofCol: X2.shingleGrey, trim: X2.white, cornice: X2.white,
    quoins: false, base: 0.5, bay: 3.0, w: 1.0 });
  for (const e of E) if (e.len > 3) K.clapboard(e, 0.55, 4.7, { col: '#a4a7a3', gap: 0.5 });
  const fE = K.facingEdge(E, NPA, 0.6, 4);
  if (fE) {
    const c = fE.len / 2;
    fE.box(c - 1.0, c + 1.0, 0.45, 2.75, -0.1, 0.12, X2.white);
    fE.plane(c - 0.75, c + 0.75, 0.5, 2.6, 0.17, X2.glassTeal);
    fE.box(c - 1.6, c + 1.6, 2.85, 3.05, 0, 1.4, X2.white);
  }
  const lE = K.facingEdge(E, [0.43, -0.9], 0.7, 20);
  if (lE) K.sign(lE, lE.len * 0.85, 2.9, 3.7, '', { board: X2.navy, w: 3.4 });
  return K.mesh();
}

// 697 Oakwood Ave (ct23/988419/0), 1947 (CAMA, industrial, concrete), between Oakwood Ave and Brixton St. DSM: the
// west bay ~8.8 (a solar array on it in the ortho), a middle bay ~10, the east bay ~11.2, a low annex at the
// south-east ~4.6. Guesses: concrete block and steel sash, docks to the yard on the south.
export function oakwood697(ctx) {
  const K = makeX2(ctx);
  const W = K.wbox(null, null, 3052, null), M = K.wbox(3052, null, 3061, null), Ea = K.wbox(3061, null, 3089, null), SE = K.wbox(3089, null, null, null);
  const all = [W, M, Ea, SE].filter(Boolean), oth = (r, h, H) => all.filter(o => o !== r && H.get(o) >= h);
  const H = new Map([[W, 8.8], [M, 10.0], [Ea, 11.2], [SE, 4.6]]);
  if (W) { K.shed(W, 8.8, { wall: X2.blockGrey, cap: X2.roofDark, others: oth(W, 8.8, H), docks: [{ dir: [0.28, 0.96], n: 4, frac: [0.15, 0.85] }] }); K.solar(W, K.tfr([0.96, -0.28]), 8.8); }
  if (M) K.shed(M, 10.0, { wall: X2.blockGrey, cap: X2.roofDark, others: oth(M, 10.0, H), doors: false });
  if (Ea) {
    const E = K.shed(Ea, 11.2, { wall: X2.blockGrey, cap: X2.roofDark, others: oth(Ea, 11.2, H), office: { dir: [0.96, -0.28], frac: [0.2, 0.8], rows: [[1.0, 3.0], [4.6, 6.6]] }, sign: { text: '' }, rtu: 4, seed: 61 });
    for (const e of E) if (e.len > 10 && Math.abs(e.nz) > 0.8) K.winRows(e, 2, e.len - 2, [[7.4, 9.6]], { bay: 3.6, w: 2.4, muntin: false, frame: X2.charcoal, glass: X2.glassBlue });
  }
  if (SE) K.shed(SE, 4.6, { wall: X2.block, cap: X2.roofLight, others: oth(SE, 4.6, H), docks: [{ dir: [0.96, -0.28], n: 1, sill: 0.05, h: 3.2, canopy: false }] });
  return K.mesh();
}

// 603 New Park Ave (ct23/856418/0), 1964 (CAMA: industrial, concrete), an irregular plan of one-storey parts behind a
// lot on New Park Ave. DSM: the north wing and north strip ~4.2 (z < 3134), a taller middle ~7.0 (lots of rooftop
// equipment, half white membrane), the east part ~5.0. Guesses: block walls, the office glass toward the lot (north-
// east), docks on the south side.
export function npa603(ctx) {
  const K = makeX2(ctx);
  const N = K.wbox(null, null, null, 3134), M = K.wbox(null, 3134, 2778, null), Ea = K.wbox(2778, 3134, null, null);
  const all = [N, M, Ea].filter(Boolean);
  if (N) K.shed(N, 4.2, { wall: X2.block, cap: X2.roofDark, others: [M, Ea].filter(Boolean), office: { dir: [0.45, -0.89], frac: [0.1, 0.9], rows: [[1.0, 2.9]] }, sign: { text: '' } });
  if (M) K.shed(M, 7.0, { wall: X2.blockTan, cap: X2.roofWhite, others: [], docks: [{ dir: [-0.45, 0.89], n: 2, frac: [0.3, 0.7] }], rtu: 8, seed: 67 });
  if (Ea) K.shed(Ea, 5.0, { wall: X2.block, cap: X2.roofDark, others: [M].filter(Boolean), office: { dir: NPA, frac: [0.15, 0.85], rows: [[1.0, 3.0]] }, rtu: 2, seed: 71 });
  void all;
  return K.mesh();
}

// 591 New Park Ave (w186184628), 1942 (CAMA: industrial, concrete): a one-storey shop (~4.2) behind a two-storey
// block on New Park Ave (~8.2, east of x 2840). Guesses: a glass front with a blank sign band on the avenue, overhead
// doors on the lot side.
export function npa591(ctx) {
  const K = makeX2(ctx);
  const back = K.wbox(null, null, 2840, null), front = K.wbox(2840, null, null, null);
  if (back) K.shed(back, 4.2, { wall: X2.block, cap: X2.roofDark, others: [front].filter(Boolean), docks: [{ dir: [-0.43, 0.9], n: 2, sill: 0.05, h: 3.0, canopy: false }] });
  if (front) {
    K.store(front, { h: 8.2, front: NPA, parapet: 8.7, wall: X2.blockTan, trim: X2.white, shop: 3.4, bay: 3.0, signs: [[0.5, '', X2.charcoal, X2.white]], signY: 3.8, signH: 0.9, rtu: 2, seed: 73, others: [] });
    const fE = K.facingEdge(K.edges(front), NPA, 0.7, 5);
    if (fE) K.winRows(fE, 1, fE.len - 1, [[5.4, 7.2]], { bay: 3.0, w: 1.6, muntin: false });
  }
  return K.mesh();
}

// 545 New Park Ave (ct23/981742/0), 1969 (CAMA: industrial, concrete), a square one-storey block (~4.4, dark roof, a
// few rooftop units). Guesses: block walls, office glass and the entrance on the east (the walk from the street),
// docks on the north.
export function npa545(ctx) {
  const K = makeX2(ctx);
  K.shed(K.ring, 4.4, { wall: X2.blockTan, cap: X2.roofDark, office: { dir: [1, 0], frac: [0.15, 0.6], rows: [[1.0, 2.8]] }, sign: { text: '' },
    docks: [{ dir: [0, -1], n: 4, frac: [0.2, 0.8], sill: 0.05, h: 2.9, canopy: false }], rtu: 5, seed: 79 });
  return K.mesh();
}

// 121 Talcott Rd (ct23/728620/0), 1980 (CAMA: office, concrete). DSM: a two-storey bar along Talcott Rd (~8.2, z <
// 2844.5) and a taller wing behind it on the west (~10.2). Guesses: precast with ribbon windows per floor, the
// entrance on Talcott Rd.
export function talcott121(ctx) {
  const K = makeX2(ctx);
  const N = K.wbox(null, null, null, 2844.5), S = K.wbox(null, 2844.5, null, null);
  const band = (e, h, n) => { for (let k = 0; k < n; k++) { const y0 = 1.0 + k * (h - 1.0) / n; K.ribbon(e, 1, e.len - 1, y0, y0 + 1.7, { step: 1.6, frame: X2.white }); } };
  if (S) { const E = K.block(S, 10.2, { wall: X2.precast, coping: X2.white, cap: X2.roofDark, windows: false, base: 0.5 }); for (const e of E) if (e.len > 5) band(e, 10.2, 3); }
  if (N) {
    const E = K.block(N, 8.2, { wall: X2.precast, coping: X2.white, cap: X2.roofDark, windows: false, base: 0.5, others: [S].filter(Boolean) });
    for (const e of E) if (e.len > 5) band(e, 8.2, 2);
    const fE = K.facingEdge(E, [0, -1], 0.8, 10);
    if (fE) { const c = fE.len / 2; fE.box(c - 2.2, c + 2.2, 3.0, 3.25, 0, 2.0, X2.white); fE.plane(c - 1.2, c + 1.2, 0.05, 2.7, 0.25, X2.glassTeal); K.sign(fE, c, 3.6, 4.4, '', { board: X2.charcoal, w: 4.6 }); }
  }
  K.rtus(N ?? K.ring, 8.2, 3, { seed: 83 });
  return K.mesh();
}

// 109 Talcott Rd (ct23/859004/0), 1949 (CAMA: industrial, vinyl / aluminium): a barrel-roofed shop (DSM rising 4.6 at
// its sides to ~7.6 along its middle, x 2588-2602, tan roof), a flat strip on its west (~4.4) and a flat block behind
// it (~4.4, z > 2850.5). Guesses: metal siding, an overhead door and an office door on Talcott Rd.
export function talcott109(ctx) {
  const K = makeX2(ctx);
  const W = K.wbox(null, null, 2588, 2850.5), B = K.wbox(2588, null, null, 2850.5), S = K.wbox(null, 2850.5, null, null);
  if (W) K.shed(W, 4.4, { wall: X2.metalBeige, cap: X2.roofDark, others: [B].filter(Boolean), office: { dir: [0, -1], frac: [0.15, 0.85], rows: [[1.0, 2.6]] }, sign: { text: '' } });
  if (S) K.shed(S, 4.4, { wall: X2.metalBeige, cap: X2.roofDark, others: [], doors: true });
  if (B) {
    const F = K.tfr([1, 0]);
    let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
    for (const p of B) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
    const E = K.block(B, 4.6, { wall: X2.metalBeige, coping: X2.metalBeige, cap: X2.roofDark, windows: false, base: 0.4, others: [W, S].filter(Boolean) });
    K.barrel(F, t0, t1, s0, s1, 4.6, 7.6, X2.tan, X2.metalBeige, 12);
    const fE = K.facingEdge(E, [0, -1], 0.8, 5);
    if (fE) K.docks(fE, fE.len * 0.25, fE.len * 0.75, 1, { sill: 0.05, h: 3.6, w: 3.6, canopy: false });
  }
  return K.mesh();
}

// 20 Jefferson Ave (ct23/980370/0), 1938 (CAMA: commercial, brick), one storey (~5.6) filling most of its block, the
// long front on Jefferson Ave (west). Guesses: brick with a limestone-coloured coping, high windows, two entrances
// with blank sign boards, a loading door on the lot (east).
export function jefferson20(ctx) {
  const K = makeX2(ctx);
  const E = K.block(K.ring, 5.6, { wall: X2.brickRed, coping: X2.lime, cap: X2.roofDark, windows: false, base: 0.5 });
  const fE = K.facingEdge(E, [-1, 0.1], 0.85, 20), bE = K.facingEdge(E, [1, 0], 0.85, 8);
  for (const e of E) {
    if (e.len < 6) continue;
    // high windows in bays; on the front, none over the two entrances (at 0.3 and 0.7 of the wall)
    e.bays(1.5, e.len - 1.5, 4.0, c => { if (e === fE && [0.3, 0.7].some(f => Math.abs(c - e.len * f) < 2.6)) return; K.win(e, c, 2.2, 2.4, 4.2, { frame: X2.white, sill: true }); });
  }
  if (fE) for (const f of [0.3, 0.7]) {
    const c = fE.len * f;
    fE.box(c - 1.3, c + 1.3, 0.45, 3.0, -0.1, 0.15, X2.lime);
    fE.plane(c - 0.9, c + 0.9, 0.5, 2.8, 0.2, X2.glassTeal);
    K.sign(fE, c, 4.3, 5.1, '', { board: X2.navy, w: 3.2 });
  }
  if (bE) K.docks(bE, bE.len * 0.3, bE.len * 0.7, 2, { sill: 0.05, h: 3.2, canopy: false });
  K.rtus(K.ring, 5.6, 5, { seed: 89 });
  return K.mesh();
}
