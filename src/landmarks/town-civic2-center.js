// landmarks/town-civic2-center.js: the Center-bbox gaps of the 2026-12-07 survey (docs/TOWN-EXPANSION-PLAN.md):
// Church of Saint Peter Claver (47 Pleasant St), Luna Pizza (999 Farmington Ave), One West Hartford (Trout Brook Dr),
// the American School for the Deaf's Cogswell Building (151 North Main St); then the Camelot, 45 South Main St, the
// North Main St office houses and the Loomis Dr care residence. Center OSM ids (data/weha.json), so
// the rings come in the Center frame on both routes: positions are written in town metres and mapped through
// K.at([ring bbox centre in town metres]) (anchor()).
//
// Sources: Google Street View (2017-2024 panoramas, viewed as reference only), OSM names, CT ECO 2023 orthoimagery and
// DSM minus DEM per 2-4 m cell (heights quoted per builder, metres above the ground around the footprint), CT CAMA
// 2026, we-ha.com (One West Hartford, 2025). Guesses are marked as such.
import { makeC2, C2 } from './town-civic2-kit.js';

// Church of Saint Peter Claver (w417923421), 47 Pleasant St, a 1960s modern parish. Street View: east, the church: a
// big low hipped roof of brown shingles with a flared eave (~3.4 m) over fieldstone walls, three stepped roof
// lanterns near the peak (DSM peak ~11 m at x 247, z 42), deep dark-brown entry recesses; west, the parish hall /
// school wing: one storey of vertical brown boards over a stone base with ribbon windows, flat white roofs (ortho)
// with a low gable over the middle entrance. The free-standing slab bell tower (DSM 13 m at x 227, z 67) stands on
// the lawn south of the entrance court. Guesses: the lantern sizes, the hall's door positions.
export function claver(ctx) {
  const K = makeC2(ctx), { W, fr } = K.at([220.55, 45.5]);
  const church = fr.box(229.0, 15, 270, 75), hall = fr.box(170, 15, 229.0, 65);
  if (hall) {
    const E = K.flat(hall, 4.3, C2.woodBrown, { cap: C2.roofWhite, coping: C2.woodDark, others: [church].filter(Boolean) });
    for (const e of E) {
      if (e.len < 1) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.9, -0.2, 0.08, C2.fieldstone);
      for (let s = 0.6; s < e.len - 0.3; s += 0.45) e.box(s - 0.02, s + 0.02, 0.9, 3.9, 0.0, 0.05, C2.woodDark);   // board battens
      if (e.len > 6) K.ribbon(e, 1.2, e.len - 1.2, 1.3, 2.6, { step: 1.1, glass: C2.glassDark, mull: C2.woodDark, frame: null });
    }
    K.fascia(E, 4.3, { out: 0.8, fh: 0.45, col: C2.woodDark, soffit: C2.woodBrown });
    // the low gable over the hall's south entrance (Street View: a front gable with dark glass doors under it)
    const F = K.axes(W(212, 54), [0, -1]);
    K.gable(F.o, F.u, F.v, 16, 12, 4.3, 7.0, C2.shingleBrown, C2.woodBrown, 0.6, [true, false]);
  }
  if (church) {
    const E = K.outerEdges(church, [hall].filter(Boolean));
    K.prism(church, K.foot, 3.5, C2.fieldstone);
    for (const e of E) {
      if (e.len < 2) continue;
      for (let s = 1.5; s < e.len - 1; s += 2.6) e.box(s - 0.6, s + 0.6, 0.3, 3.1, 0, 0.05, '#7b7369');            // stone coursing
      if (e.len > 8) { const c = e.len * 0.5; e.box(c - 2.2, c + 2.2, 0, 2.9, -0.05, 0.08, C2.woodDark); e.plane(c - 1.6, c + 1.6, 0.05, 2.6, 0.13, '#3e2219'); }
    }
    // the roof: a hip from just outside the walls at the eave up to a small flat top, then three lanterns
    K.hip(K.insetRing(church, -1.6), 3.1, 9.6, 12.5, C2.shingleBrown);
    K.cap(K.insetRing(church, -1.6), 3.0, C2.woodBrown);                                                             // the soffit
    for (const e of K.edges(K.insetRing(church, -1.6))) if (e.len > 1) e.box(0, e.len, 2.8, 3.25, -0.2, 0.08, C2.white); // the eave band
    const lan = [[249, 36, 3.4, 11.4], [245, 42, 3.0, 11.0], [253, 46, 3.0, 10.6]];
    for (const [x, z, s, top] of lan) {
      const [px, pz] = W(x, z);
      K.box(px, 9.0, pz, s, top - 9.6, s, C2.woodBrown, 0.22);
      K.add(new ctx.THREE.CylinderGeometry(0.05, s * 0.82, 0.9, 4, 1).rotateY(Math.PI / 4 + 0.22).translate(px, top - 0.15, pz), C2.shingleBrown);
      for (const sd of [-1, 1]) K.box(px + sd * (s / 2 + 0.03) * Math.cos(0.22), 9.9, pz - sd * (s / 2 + 0.03) * Math.sin(0.22), 0.04, 1.0, s * 0.7, C2.glassDark, 0.22);
    }
  }
  const [tx, tz] = W(227, 67);
  K.campanile(tx, tz, 13, { w: 2.4, dp: 1.0, ang: 0.25 });
  return K.mesh();
}

// Luna Pizza (w59665214), 999 Farmington Ave: a narrow one-storey shop (~6 x 39 m) running south from Farmington Ave.
// Street View (2024): a white-painted front with a raised square parapet, LUNA PIZZA in black capitals over a wide
// black-framed shop window, a patio of planters; the long side walls are old red brick. Center LiDAR 4.6 m.
export function luna(ctx) {
  const K = makeC2(ctx);
  K.store(K.ring, { h: 4.6, front: [-0.23, -0.97], parapet: 6.4, wall: C2.brickOld, trim: C2.white, cap: C2.roofDark, shop: 3.0, bay: 1.6,
    signs: [],
    dress: (e, kind) => {
      if (kind !== 'front') return;
      e.box(-0.2, e.len + 0.2, 0.35, 6.15, -0.1, 0.24, C2.white);                                  // the white-painted front
      e.plane(0.6, e.len - 0.6, 0.4, 3.0, 0.3, C2.glassDark);
      e.bays(0.6, e.len - 0.6, 1.6, (c, bw) => e.box(c + bw / 2 - 0.06, c + bw / 2 + 0.06, 0.4, 3.0, 0.2, 0.36, '#1c1c1c'));
      e.box(0.4, e.len - 0.4, 3.0, 3.18, 0.2, 0.4, '#1c1c1c');
      K.text(e, e.len / 2, 4.0, 'LUNA PIZZA', { h: 0.85, col: '#1c1c1c', d: 0.3, w: e.len - 0.8 });
      for (const f of [0.18, 0.82]) { const [x, z] = e.at(e.len * f, 2.2); K.box(x, K.gy(x, z), z, 1.8, 0.7, 0.6, '#7a5a3f'); }   // planters
    } });
  return K.mesh();
}

// American School for the Deaf, Cogswell Building (r12813805), 151 North Main St (now also the Montessori School of
// Greater Hartford). Street View (2017): 1960s red brick, one storey under a flat roof with a deep dark-green fascia,
// horizontal windows over green panels; on the north front a taller brick entrance block (name sign) over a glass
// lobby. DSM: the roof ~4.5 m above the ground on the high (east) side. Guesses: the lobby block's width and height.
export function cogswell(ctx) {
  const K = makeC2(ctx);
  const E = K.flat(K.ring, 4.5, C2.brickSchool, { cap: C2.roofDark, coping: C2.fasciaGreen });
  for (const e of E) {
    if (e.len < 4) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, C2.concrete);
    K.bandWin(e, 1.5, e.len - 1.5, [[1.5, 2.8]], { step: 1.25, panel: C2.fasciaGreen, panelH: 0.8 });
  }
  K.fascia(E, 4.5, { out: 1.0, fh: 0.55, col: C2.fasciaGreen, soffit: C2.white });
  const fE = K.facingEdge(E, [-0.16, -0.99], 0.8, 20);
  if (fE) {
    const c = fE.len * 0.62;
    fE.box(c - 7, c + 7, K.foot, 7.2, 0.0, 1.2, C2.brickSchool);                                 // the entrance block
    fE.box(c - 7.1, c + 7.1, 7.0, 7.4, -0.05, 1.3, C2.fasciaGreen);
    fE.plane(c - 2.6, c + 2.6, 0.1, 3.0, 1.26, C2.glassTeal);
    fE.box(c - 3.6, c + 3.6, 3.1, 3.35, 1.2, 3.4, C2.fasciaGreen);                              // the canopy
    fE.box(c - 6.5, c - 3.4, 4.5, 6.4, 1.2, 1.28, C2.glassDark);
    K.text(fE, c + 1.2, 5.3, 'MONTESSORI SCHOOL', { h: 0.42, col: C2.white, d: 1.3, w: 5.6 });
    K.text(fE, c + 1.2, 4.6, 'OF GREATER HARTFORD', { h: 0.36, col: C2.white, d: 1.3, w: 5.6 });
  }
  K.rtus(K.ring, 4.5, 6, { seed: 211 });
  return K.mesh();
}

// One West Hartford (w1452908808), Trout Brook Dr: 172 apartments in an S-shaped five-storey building (we-ha.com,
// 2025; Continental Properties, Lessard Design), on the old Science Center / Children's Museum site, parking behind,
// every unit with a balcony. No ground photos of the finished building were found (Street View on Trout Brook Dr is
// 2022, before demolition): the facade is a GUESS in the firm's usual idiom: a dark brick ground floor, four floors of
// white and grey fibre-cement panels with charcoal bays, black-railed balconies, a flat roof with a parapet (OSM 19 m).
export function oneWestHartford(ctx) {
  const K = makeC2(ctx);
  const h = 17.6, E = K.flat(K.ring, h, C2.panelWhite, { cap: C2.roofLight, coping: C2.panelCharcoal });
  for (const e of E) {
    if (e.len < 3) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 3.6, -0.2, 0.06, C2.brickBrown);                        // the brick ground floor
    e.box(-0.08, e.len + 0.08, 3.6, 3.85, -0.2, 0.1, C2.panelCharcoal);
    const n = Math.max(1, Math.round(e.len / 9));
    for (let i = 0; i < n; i++) {                                                                // alternating grey / charcoal bays
      const s0 = e.len * i / n + 0.4, s1 = e.len * (i + 1) / n - 0.4;
      if (i % 2) e.box(s0, s1, 3.85, h - 0.6, -0.1, 0.12, C2.panelCharcoal); else if (i % 4 === 0) e.box(s0, s1, 3.85, h - 0.6, -0.1, 0.08, C2.panelGrey);
    }
    K.winRows(e, 0.9, e.len - 0.9, [[0.9, 2.9], [4.8, 6.6], [8.1, 9.9], [11.4, 13.2], [14.7, 16.5]], { bay: 3.0, w: 1.4, muntin: false, d: 0.16 });
    if (e.len > 14) K.balconies(e, 2, e.len - 2, 6.0, 4.7, 3.3, 4, { w: 3.0, dp: 1.4, every: 2 });
  }
  const fE = K.facingEdge(E, [-0.98, -0.18], 0.85, 15);
  if (fE) {
    const c = fE.len * 0.5;
    fE.box(c - 4, c + 4, 3.4, 3.7, 0, 3.0, C2.panelCharcoal);
    fE.plane(c - 3, c + 3, 0.1, 3.2, 0.13, C2.glassTeal);
    K.text(fE, c, 4.3, 'ONE WEST HARTFORD', { h: 0.5, col: C2.white, d: 0.2, w: 7.5 });
  }
  K.rtus(K.ring, h, 10, { seed: 223 });
  return K.mesh();
}

// The Camelot (w183728306), Farmington Ave at Arnold Way: 44 affordable apartments (opened May 2025, we-ha.com / Hartford
// Business): the 1960s West Hartford Inn, five storeys (DSM 17 m, east of x ~1645), re-clad, plus a new five-storey
// building on the old restaurant site (DSM 2023: the one-storey restaurant, ~5 m, before demolition). A mural of
// "Tetris" blocks on the east (Arnold Way) side (we-ha.com). Street View 2024 shows both under wrap: the finished
// cladding is a GUESS (white / grey panels on the old inn, warm tan panels on the new block); the mural colours too.
export function camelot(ctx) {
  const K = makeC2(ctx), { fr } = K.at([1650.55, -100.65]);
  const inn = fr.box(1645.2, -130, 1680, -70), nw = fr.box(1620, -130, 1645.2, -70);
  const floors = (e, h, col) => {
    for (let k = 1; k < 5; k++) e.box(-0.05, e.len + 0.05, 3.3 * k + 0.2, 3.3 * k + 0.45, -0.1, 0.1, col);
    K.winRows(e, 0.9, e.len - 0.9, [[0.9, 2.7], [4.4, 6.0], [7.7, 9.3], [11.0, 12.6], [14.3, 15.9]].filter(r => r[1] < h - 0.5), { bay: 3.2, w: 1.5, muntin: false, d: 0.1 });
  };
  if (inn) {
    const E = K.flat(inn, 17.4, C2.panelWhite, { cap: C2.roofLight, coping: C2.panelGrey, others: [nw].filter(Boolean) });
    for (const e of E) {
      if (e.len < 4) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.2, 0.06, C2.concrete);
      if (K.facing(e, [0.97, -0.24]) > 0.8 || (K.facing(e, [0.24, 0.97]) > 0.8 && e.len < 22)) {      // the mural on the east end
        const cols = ['#e2563b', '#f2b134', '#3f8fc4', '#5aa66a', '#8a5aa8', '#e98c3a', '#2f6f9e', '#d64c6a'];
        let k = 0;
        for (let y = 1.2; y < 15.6; y += 2.4) for (let s = 0.6 + (k % 2) * 1.2; s < e.len - 1.8; s += 3.2) { e.plane(s, s + 2.6, y, y + 2.0, 0.06, cols[k % cols.length]); k++; }
      } else floors(e, 17.4, C2.panelGrey);
    }
    const fE = K.facingEdge(E, [-0.24, 0.97], 0.8, 15);
    if (fE) { const c = fE.len * 0.5; fE.box(c - 3.5, c + 3.5, 3.0, 3.3, 0, 2.4, C2.panelCharcoal); K.text(fE, c, 16.0, 'THE CAMELOT', { h: 0.7, col: C2.panelCharcoal, d: 0.12, w: 9 }); }
    K.rtus(inn, 17.4, 4, { seed: 307 });
  }
  if (nw) {
    const E = K.flat(nw, 16.4, C2.stuccoCream, { cap: C2.roofLight, coping: C2.panelCharcoal, others: [inn].filter(Boolean) });
    for (const e of E) { if (e.len < 4) continue; e.box(-0.05, e.len + 0.05, K.foot, 3.3, -0.2, 0.06, C2.brickBrown); floors(e, 16.4, C2.panelCharcoal); }
    K.rtus(nw, 16.4, 3, { seed: 311 });
  }
  return K.mesh();
}

// 45 South Main St (w60417456), a 1967 three-storey office (CAMA; DSM 11 m; Mia's Medical Spa, a massage studio):
// Street View (2022): cream brick, punched windows with small brick vent grilles, a half basement storey on the
// sloping lot, a curved white canopy over a glass entrance at the north-east corner, a glazed stair at the west end.
export function sm45(ctx) {
  const K = makeC2(ctx);
  const h = 11.2, E = K.flat(K.ring, h, C2.brickBuff, { cap: C2.roofDark, coping: C2.precast });
  for (const e of E) {
    if (e.len < 4) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, C2.concrete);
    K.winRows(e, 1.0, e.len - 1.0, [[0.6, 1.4], [3.0, 4.8], [6.0, 7.8], [9.0, 10.5]], { bay: 3.0, w: 1.3, muntin: false, d: 0.02 });
    e.bays(1.0, e.len - 1.0, 3.0, (c) => { for (const y of [2.4, 5.4, 8.4]) e.box(c + 0.9, c + 1.4, y, y + 0.35, -0.05, 0.08, '#b9a98a'); });
  }
  const fE = K.facingEdge(E, [0.025, -1], 0.85, 20);
  if (fE) {
    const s = fE.len * 0.12;                                                     // the east end, as seen from the lot
    fE.box(s - 4, s + 4, 3.0, 3.5, 0, 3.0, C2.white);
    K.cyl(...fE.at(s, 3.0), 0.6, 0.6, 3.0, 3.5, C2.white, 10);
    fE.plane(s - 3, s + 3, 0.1, 2.9, 0.12, C2.glassTeal);
    const w = fE.len - 2.2; fE.plane(w - 0.9, w + 0.9, 0.5, 10.4, 0.1, C2.glassDark);
  }
  return K.mesh();
}

// North Main St office houses (w166379415, w166379411, w166379412, w166379413, w919292735): 1894-1920 frame houses
// on the west side of North Main north of the Center, now offices (CAMA commercial, two storeys). Street View (2024):
// white clapboard, dark shutters, hipped and cross-gabled roofs, front porches. Eave / ridge from CT 3D Buildings 2023.
const nmHouse = (eave, ridge, roof, porch) => ctx => {
  const K = makeC2(ctx);
  K.shopHouse({ eave, ridge, roof, front: [1, 0], wall: C2.panelWhite, roofCol: C2.shingle, porch, shutter: '#2b2f33', storeys: 2 });
  return K.mesh();
};
export const nmain41a = nmHouse(6.8, 9.6, 'hip', 1);
export const nmain41b = nmHouse(7.5, 10.9, 'hip', 1);
export const nmain41c = nmHouse(5.7, 10.7, 'gable', 1);
export const nmain41d = nmHouse(5.6, 9.5, 'hip', 1);
export const nmain41e = nmHouse(6.9, 11.9, 'hip', 1);

// Loomis Dr care residence (w155556504), 1977 (CAMA: two storeys, concrete; a care / senior residence): Street View (2020-24):
// red brick end walls and piers, long bands of windows on both floors between tan stucco spandrels, a blue entrance
// canopy at the inside corner facing the drive. DSM 7 m.
export function loomis(ctx) {
  const K = makeC2(ctx);
  const h = 7.2, E = K.flat(K.ring, h, C2.brickBrown, { cap: C2.roofDark, coping: C2.stuccoCream });
  for (const e of E) {
    if (e.len < 3) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, C2.concrete);
    if (e.len < 9) continue;
    e.box(1.0, e.len - 1.0, 2.6, 3.8, -0.1, 0.18, C2.stuccoCream);
    e.box(1.0, e.len - 1.0, 6.0, 7.0, -0.1, 0.18, C2.stuccoCream);
    K.ribbon(e, 1.4, e.len - 1.4, 1.0, 2.55, { step: 1.8, glass: C2.glassDark, mull: '#3d3b38' });
    K.ribbon(e, 1.4, e.len - 1.4, 4.2, 5.95, { step: 1.8, glass: C2.glassDark, mull: '#3d3b38' });
  }
  const fE = K.facingEdge(E, [-0.99, 0.17], 0.85, 15);
  if (fE) { const c = fE.len * 0.5; fE.box(c - 2.2, c + 2.2, 2.7, 3.0, 0, 4.0, '#2f5d9e'); fE.plane(c - 1.5, c + 1.5, 0.05, 2.6, 0.24, C2.glassTeal); }
  K.rtus(K.ring, h, 6, { seed: 313 });
  return K.mesh();
}
