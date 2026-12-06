// landmarks/town-smain-north.js: the commercial buildings on South Main St just south of the Center (town route),
// from Sedgwick Rd to Arapahoe Rd: the 133-143 South Main restaurant strip (Taste of India, Wabi Sabi), 13 Sedgwick
// Rd, the new 136 South Main office (2022), the CVS at 150 South Main and the small 155 South Main building.
//
// Sources: OSM (names and address points of the strip's shops, CVS w167625172, the 13 Sedgwick and 155 South Main
// footprints); CT 3D Buildings 2023 roof meshes (heights above the record's ground, in each comment); CT ECO
// Ortho_2023 (roof plans, which side the lots are on); CT CAMA assessor (year, walls). No ground photos: walls, signs
// and colours are a best guess from the type, year and assessor wall material.
import { makeSM, SM } from './town-smain-kit.js';

const MAIN_W = [-0.96, -0.27], MAIN_E = [0.96, 0.27];  // South Main here runs NNW-SSE: east-side fronts face W, west-side E

// 133-143 South Main St strip (ct23/856425/0; 1981, brick). CT 3D: flat 5.4-6.2, front parapets to ~7.2 over each
// shop (the stepped rear wall is the shops' back doors). Brick, a shingled mansard band along the front.
export function smainStrip(ctx) {
  const K = makeSM(ctx);
  // OSM names only two of the shops: Wabi Sabi (135) on the north segment, Taste of India (139) on the next one
  const name = E => { const z = E.at(E.len / 2, 0)[1]; return z < 1099 ? 'WABI SABI' : z < 1116 ? 'TASTE OF INDIA' : ''; };
  K.store(K.ring, { h: 6.0, front: [0.86, 0.51], parapet: 7.2, wall: '#9a5340', trim: '#e2d6c2', shop: 3.0, bay: 2.6, rtu: 5, seed: 11,
    awning: '#4c3a33', minFront: 8,
    signs: E => [[0.5, name(E) || ' ', '#2b2422', '#efe2c4', name(E) ? Math.min(E.len - 3, 9) : 5]],
    signY: 4.4, signH: 0.9,
    dress: (E, k) => { if (k === 'front') E.bays(0, E.len, E.len / 3, (c, bw) => E.box(c - bw / 2 - 0.2, c - bw / 2 + 0.2, K.foot, 7.25, -0.1, 0.35, '#86493a')); } });
  return K.mesh();
}

// 13 Sedgwick Rd (w167625175; 1931, concrete). CT 3D flat 4.2-4.4. Stucco front to Sedgwick Rd (north).
export function sedgwick13(ctx) {
  const K = makeSM(ctx);
  K.store(K.ring, { h: 4.4, front: [-0.06, -1], parapet: 5.1, wall: SM.stucco, trim: SM.white, shop: 2.9, bay: 2.8, rtu: 2, seed: 4,
    signs: [[0.5, '', SM.navy]].filter(s => s[1]) });
  return K.mesh();
}

// 136 South Main St (ct23/730931/0; 2022, metal and glass, 2 storeys). CT 3D: flat 8.0, raised parts 9.5 (stair /
// entry towers). Dark metal panels with ribbon windows, glass corners, front to South Main (west).
export function smain136(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([1170, 1080], [0.14, -0.99]);
  const front = R.part(-1e4, 1e4, R.sAt(1160, 1080), 1e4);         // s grows to the west (South Main)
  const back = R.part(-1e4, 1e4, -1e4, R.sAt(1160, 1080));
  const parts = [front, back].filter(Boolean);
  for (const [r, h] of [[front, 9.5], [back, 8.0]]) {
    if (!r) continue;
    const E = K.flat(r, h, '#5b6168', { cap: SM.roofLight, coping: '#4a4f55', others: parts.filter(p => p !== r) });
    for (const e of E) {
      if (e.len < 1.5) continue;
      const f = K.facing(e, [-0.99, -0.14]);
      e.plane(0.5, e.len - 0.5, 0.9, 2.9, 0.04, SM.glass);
      e.plane(0.5, e.len - 0.5, 4.6, 6.8, 0.04, SM.glassUp ?? SM.glass);
      e.bays(0.5, e.len - 0.5, 1.6, (c, bw) => { e.box(c - bw / 2 - 0.04, c - bw / 2 + 0.04, 0.9, 6.8, 0, 0.1, '#3c4045'); });
      e.box(-0.05, e.len + 0.05, 3.6, 4.3, -0.05, 0.12, '#8d9298');
      if (f > 0.7 && e.len > 6) { e.plane(e.len / 2 - 1.6, e.len / 2 + 1.6, 0, 2.9, 0.07, SM.glassDark); e.box(e.len / 2 - 2.6, e.len / 2 + 2.6, 2.95, 3.25, 0, 1.6, '#c9ccd0'); }
    }
  }
  K.rtus(back ?? K.ring, 8.0, 2, { seed: 9, inset: 2.5 });
  return K.mesh();
}

// CVS Pharmacy, 150 South Main St (w167625172; 1960, concrete). CT 3D: flat 5.9, a raised entrance pavilion to 9.8 at
// the north-west corner (by the lot and South Main). Beige block, red letters.
export function cvsSmain(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([1138.1, 1149.8], [0.92, 0.39]);
  K.store(K.ring, { h: 5.9, front: MAIN_W, parapet: 6.6, wall: '#d9c3a6', trim: '#efe6d6', shop: 3.0, bay: 3.2, rtu: 4, seed: 6, sideShop: true,
    signs: [[0.55, 'CVS PHARMACY', null, SM.cvsRed, 10]], signY: 4.1, signH: 1.1 });
  // the entrance pavilion: a hipped tower over the north-west corner
  const pt0 = R.t0, pt1 = R.t0 + 8, ps0 = R.s1 - 8, ps1 = R.s1;     // s grows to the north here
  K.prism(K.rect(R.F, pt0, pt1, ps0, ps1), 5.5, 8.0, '#d9c3a6');
  K.hipRect(R.F, pt0, pt1, ps0, ps1, 8.0, 9.8, '#6f5b54', 0.5);
  for (const E of K.edges(K.rect(R.F, pt0, pt1, ps0, ps1))) if (K.facing(E, MAIN_W) > 0.5 || K.facing(E, R.F.v) > 0.5) K.text(E, E.len / 2, 6.6, 'CVS', { h: 0.9, col: SM.cvsRed, d: 0.12 });
  return K.mesh();
}

// 155 South Main St (w919402703; 1954, vinyl siding). CT 3D: hipped, eaves 4.5, top 6.3. A small office.
export function smain155(ctx) {
  const K = makeSM(ctx);
  K.prism(K.ring, K.foot, 4.5, '#d8d3c4');
  K.hip(K.insetRing(K.ring, -0.45), 4.3, 6.3, 3.6, '#5f5c5c');
  for (const E of K.edges()) {
    if (E.len < 2) continue;
    K.clapboard(E, 0.4, 4.4, { col: '#bdb8aa', gap: 0.3 });
    E.box(-0.05, E.len + 0.05, K.foot, 0.4, -0.2, 0.05, SM.concrete);
    if (E.len > 4) E.bays(0.9, E.len - 0.9, 2.6, c => K.colonialWin(E, c, 1.0, 1.0, 2.6, { casing: '#2f3a33' }));
    if (K.facing(E, MAIN_E) > 0.7) K.door(E, E.len * 0.5);
  }
  return K.mesh();
}
