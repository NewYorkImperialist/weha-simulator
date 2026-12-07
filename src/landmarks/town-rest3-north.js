// landmarks/town-rest3-north.js: hand-built B entries of the 2026-12-07 survey north of the Center (town route, CT 2023
// footprints): Saint Mary Home on Albany Ave, Hamilton Heights, the garden center at 2600 Albany Ave, and Congregation
// Agudas Achim's 2025 building on North Main St.
//
// Sources: Google Street View (Jun 2024 - Aug 2025, visual reference only, never textures), CT ECO 2023 orthoimagery
// and DSM minus DEM (part heights in each comment), CT 3D Buildings 2023, CT CAMA 2026, OSM names. Guesses are marked.
import { makeR3, R3 } from './town-rest3-kit.js';

// brick walls with punched windows per storey on every outer wall of ring r (h tall, n storeys)
function brickBlock(K, r, h, n, { wall = R3.brickDeep, others = [], bay = 3.2, w = 1.5, cap = R3.roofDark, coping = R3.limestone, frame = R3.white } = {}) {
  if (!r) return [];
  const E = K.block(r, h, { wall, coping, cap, windows: false, base: 0, others });
  for (const e of E) {
    if (e.len < 1.5) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.45, -0.2, 0.06, R3.concrete);
    if (e.len > 4) K.winRows(e, 1.0, e.len - 1.0, K.storeys(n, h - 0.4, 0.3, { sill: 0.9, head: 0.6 }), { bay, w, frame, muntin: false });
  }
  return E;
}

// Saint Mary Home (ct23/856237/0 + its boiler house ct23/722460/0), Albany Ave at Steele Rd (CAMA 1890 / exempt; the
// buildings today are later). Street View (Jun 2024, from Steele Rd): a red-brick block of five or six storeys under a
// flat roof, rows of windows with white frames. DSM: the north block ~20 m (z < -2407), the long middle wings ~14 m, an
// east strip ~11 m (x > 2652), the south wing ~7.5 m (z > -2342). Courtyard roofs (2-6 m in the DSM) and the window
// rhythm are simplified; the north block's colour is a guess from the ortho.
export function stMaryHome(ctx) {
  const K = makeR3(ctx);
  const N = K.wb(null, null, null, -2407), S = K.wb(null, -2342, null, null);
  const M = K.wb(null, -2407, 2652, -2342), ME = K.wb(2652, -2407, null, -2342);
  const all = [N, M, ME, S].filter(Boolean), oth = r => all.filter(q => q !== r);
  brickBlock(K, N, 20.2, 6, { others: oth(N) });
  brickBlock(K, M, 14.0, 4, { others: oth(M) });
  brickBlock(K, ME, 11.0, 3, { others: oth(ME) });
  brickBlock(K, S, 7.6, 2, { others: oth(S), wall: R3.brickOrange });
  if (N) K.rtus(N, 20.2, 4, { seed: 31 });
  if (M) K.rtus(M, 14.0, 5, { seed: 32 });
  return K.mesh();
}
export function stMaryBoiler(ctx) {
  const K = makeR3(ctx);
  brickBlock(K, K.ring, 3.7, 1, { wall: R3.brickDeep, w: 1.0 });
  return K.mesh();
}

// Hamilton Heights (ct23/856222/0), Hamilton Heights Dr off Prospect Ave: the 1906 four-storey brick building (CAMA)
// on a cross plan, now apartments for older residents. Ortho: grey slate hipped roofs on every arm, a green copper
// cupola where the arms meet, a flat-roofed later wing on the south-west. DSM: the arms' roofs 19-22 m, the cupola
// to ~27 m, the wing 8-10 m. Eave height (15 m, four storeys over a raised basement), the limestone trim and the
// dormers are guesses (no clear Street View of the main front).
export function hamiltonHeights(ctx) {
  const K = makeR3(ctx);
  const A = K.wb(2806, null, null, null), B = K.wb(null, null, 2806, -592), C = K.wb(null, -592, 2806, null);
  const cross = [A, B].filter(Boolean), all = [A, B, C].filter(Boolean), oth = r => all.filter(q => q !== r);
  for (const r of cross) {
    const E = K.block(r, 15.2, { wall: R3.brickDeep, coping: R3.limestone, cap: R3.slateGrey, windows: false, base: 0, others: oth(r) });
    for (const e of E) {
      if (e.len < 1.5) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 1.6, -0.2, 0.08, R3.limestone);
      e.box(-0.2, e.len + 0.2, 14.7, 15.2, -0.2, 0.3, R3.limestone);
      const rows = K.storeys(4, 14.4, 1.6, { sill: 0.8, head: 0.7 }), wo = { bay: 3.0, w: 1.2, frame: R3.white, sill: true, muntin: true };
      if (r === A && e.len > 15 && K.facing(e, [0, -1]) > 0.85) {         // the portico front: no windows behind the doorway
        K.winRows(e, 1.2, e.len / 2 - 1.6, rows, wo); K.winRows(e, e.len / 2 + 1.6, e.len - 1.2, rows, wo);
      } else if (e.len > 4) K.winRows(e, 1.2, e.len - 1.2, rows, wo);
    }
  }
  // hipped roofs per arm (a ring hip on the cross plan threw its re-entrant corners out by inset / 0.35)
  for (const q of [K.wb(2806, null, null, -614), K.wb(null, -614, null, -599), K.wb(2806, -599, null, null)]) {
    if (!q) continue;
    const f = K.fit(q), w = Math.min(f.t1 - f.t0, f.s1 - f.s0);
    K.hipRect(f.F, f.t0, f.t1, f.s0, f.s1, 15.0, 15.0 + Math.min(6.6, w * 0.32), R3.slateGrey, 0.5);
  }
  if (C) brickBlock(K, C, 9.0, 2, { wall: R3.brickOrange, others: oth(C) });
  // the entrance on the north arm's end (Street View Aug 2022): four tall Ionic columns to the third floor, a flat
  // entablature with a balcony rail, a curved doorway behind (drawn as a plain portico; flat top, no pediment)
  const nE = A && K.facingEdge(K.edges(A), [0, -1], 0.85, 15);
  if (nE) {
    const c = nE.len / 2;
    nE.box(c - 6.2, c + 6.2, K.foot, 1.6, 0, 4.6, R3.limestone);
    for (let i = 0; i < 6; i++) nE.box(c - 3, c + 3, K.foot, 1.6 - (i + 1) * 0.26, 4.6 + i * 0.42, 4.6 + (i + 1) * 0.42, R3.limestone);
    for (let i = 0; i < 4; i++) { const sc = c - 4.8 + i * 3.2, [x, z] = nE.at(sc, 3.8); K.box(x, 1.6, z, 1.3, 0.4, 1.3, R3.white); K.cyl(x, z, 0.5, 0.43, 2.0, 10.2, R3.white, 10); K.box(x, 10.15, z, 1.35, 0.4, 1.35, R3.white); }
    nE.box(c - 5.7, c + 5.7, 10.5, 11.6, 0, 4.5, R3.white);
    nE.box(c - 5.7, c + 5.7, 11.6, 12.4, 4.3, 4.45, R3.railDark);
    K.door(nE, c, 2.4, 4.2, '#7a5a3a');
  }
  K.belfry(2830, -606, 20.5, 25.2, 3.2, { col: R3.white, cap: R3.copper, ang: 0, spire: 0.8 });
  return K.mesh();
}

// The garden center at 2600 Albany Ave (ct23/856503/0; CAMA 1926 commercial, wood). Street View (Aug 2025): a
// brown-stained wood shop under a brown shingled roof with dormers on the west, a long glass greenhouse behind a
// white picket fence to the east. DSM: the shop roof 7-10 m, the greenhouse 5-6 m with ridges every ~5 m running
// north-south (ortho). The shop's dormers and the greenhouse ends are guesses.
export function gardenCenter(ctx) {
  const K = makeR3(ctx);
  const shop = K.wb(null, null, 152, null), gh = K.wb(152, null, null, null);
  if (shop) {
    const f = K.fit(shop);
    const E = K.gableOn(shop, f.F, 4.0, 8.8, { wall: '#6b4a36', roof: '#5b4a40', trim: R3.cream });
    for (const e of E) if (e.len > 5) K.winRows(e, 1.2, e.len - 1.2, [[1.0, 2.6]], { bay: 3.0, w: 1.6, frame: R3.cream, muntin: true });
  }
  if (gh) {
    const glass = '#c9d6d8', bar = '#e9ecea';
    K.prism(gh, K.foot, 3.4, glass);
    for (const e of K.edges(gh)) if (e.len > 1) { e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.1, 0.06, R3.concrete); e.bays(0, e.len, 2.5, (c, bw) => e.box(c + bw / 2 - 0.05, c + bw / 2 + 0.05, 0.6, 3.4, -0.05, 0.07, bar)); }
    const F = K.axes([0, 0], [0, 1]);                                    // t south (ridges run north-south), s = -x
    let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
    for (const p of gh) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
    const n = Math.max(1, Math.round((s1 - s0) / 5)), w = (s1 - s0) / n;
    for (let i = 0; i < n; i++) K.gable(F.xz(t0 + 1.0, s0 + w * (i + 0.5)), F.u, F.v, t1 - t0 - 2.0, w, 3.4, 5.6, glass, glass, 0.05, [true, true]);
  }
  return K.mesh();
}

// Congregation Agudas Achim's 2025 building (ct23/696726/0), North Main St (CAMA 2025, three storeys; CT 3D flat
// 9.1 m). Street View (Aug 2025, under construction): a pale stucco box with a tall panel of coloured glass in
// vertical strips beside the entrance on the street (west) front, a lower block to the south. Finished colours, the
// entrance canopy and the name on the front are guesses.
export function agudasAchim(ctx) {
  const K = makeR3(ctx);
  const E = K.flat(K.ring, 9.1, '#ddd2bd', { cap: R3.roofLight, coping: '#eee7d8' });
  const fE = K.facingEdge(E, [-1, 0.05], 0.7, 8);
  const cols = ['#2f5fa8', '#d9a12a', '#3f8a52', '#b2343a', '#6a4c9c', '#2f5fa8', '#e0c34a', '#3a7fa0'];
  for (const e of E) {
    if (e.len < 1.5) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, R3.concrete);
    if (e === fE) {
      const s0 = e.len * 0.62;
      e.box(s0 - 0.3, s0 + 6.3, 0.4, 8.4, -0.1, 0.08, '#c9bea9');
      cols.forEach((c, i) => e.plane(s0 + i * 0.75, s0 + i * 0.75 + 0.62, 0.8, 8.0, 0.14, c));
      K.porch(e, e.len * 0.42, 5.0, 2.6, 3.1, { col: '#eee7d8' });
      K.door(e, e.len * 0.42, 2.4, 2.6, '#3a3d42');
      K.winRows(e, 1.2, e.len * 0.34, K.storeys(3, 8.8, 0.3), { bay: 3.2, w: 1.4, frame: '#eee7d8', muntin: false, d: 0.02 });
    } else if (e.len > 5) K.winRows(e, 1.2, e.len - 1.2, K.storeys(3, 8.8, 0.3), { bay: 3.4, w: 1.4, frame: '#eee7d8', muntin: false, d: 0.02 });
  }
  K.rtus(K.ring, 9.1, 3, { seed: 41 });
  return K.mesh();
}
