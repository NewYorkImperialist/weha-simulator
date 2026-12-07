// landmarks/center-c-farmington.js: the low commercial buildings on Farmington Avenue east of Main Street.
//
// South side, between First Church's parking lot and the Isham Road garage (fronts face north onto Farmington, set
// back behind a lawn and parking):
// - w155546768, 945 Farmington (Sanditz Travel) and w155546778, 939-941 Farmington (Jefferson Radiology / Jefferson
//   X-Ray Group): one tall storey of pinkish-beige stucco with cream pilasters, a cream frieze and a heavy projecting
//   cornice, large dark windows between the pilasters (Hartford Business Journal / CoStar photo of 939 Farmington,
//   with First Church's steeple behind). LiDAR: ~6.3 m and ~4.9 m above the Farmington sidewalk.
// - w1577436955: a long one-storey commercial building with a taller two-storey front block on Farmington (LiDAR:
//   front ~10 m, the rest ~6 m, a lower rear). No ground photo found: tan brick and a glazed shop front are a guess.
// - w155557897: a two-storey flat-roofed building behind them by the Isham Road garage (LiDAR ~7 m, lower north
//   part). No ground photo found: brick with punched windows is a guess.
// Center S stores pass 2026-12-06, Google Street View (Sep 2024; visual reference only, never a texture): 945 is Sanditz
// Travel (green and red name over white multi-pane windows, a white French door with steps and a rail); 939-941 is
// Jefferson Radiology (a cream pediment with "941" over a red door, its blue and white sign in the lawn); w1577436955 is
// 931-933 Farmington, The French Cleaners (tan stucco, a scalloped parapet, a glass vestibule at the west corner under a
// steel-and-glass canopy, a flower box, the white CLEANERS billboard on the roof); w155557897 on Isham Rd is Prime
// HealthCare (tan stucco, dark ribbon windows on two floors, its name board on the west wing, a taller east block).
// North side:
// - Stores pass 2026-12-06 (Google Street View / Maps (Sep 2024 and 2025 captures, viewed 2026-12-06; visual reference only, not textures)): 928's "928" numerals, tenant boards, hedge and glass entrance bay.
// - w156131756, 928 Farmington (dentists: Comprehensive Dental Care, Jawfixers): a white two-storey modernist box with
//   ribbon windows (seen beside the old 920-924 buildings in a Hartford Courant photo, and beside The Byline in its
//   entrance photo). LiDAR ~9 m.
import { CC, makeCC, makeShop, flatBlock, shopfront, punched, ribbon } from './center-c-kit.js';
import { shopKit } from './center-j-kit.js';

const FARM_N = [-0.33, -0.94];   // outward direction toward Farmington for the south-side buildings (north, a little west)
const FARM_S = [0.33, 0.94];     // ... and for the north side

// 939-945 Farmington: stucco, cream pilasters, frieze and cornice
function stucco(ctx, top, dress = null, { pilasters = true } = {}) {
  const C = makeCC(ctx), { kit, Y } = C, H = Y(top), J = shopKit(kit, ctx);
  const WALL = CC.stucco, TRIM = CC.stuccoTrim;
  const E = flatBlock(C, H + 0.6, WALL, { coping: TRIM, heightAt: ctx.heightAt, dir: FARM_N, roof: '#b7b2aa' });
  for (const e of E) {
    if (e.len < 2.5) continue;
    const g = e.g;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.45, -0.2, 0.1, '#cdbfae');                 // base course
    e.box(-0.25, e.len + 0.25, H - 1.5, H - 0.75, -0.2, 0.14, TRIM);                     // frieze
    e.box(-0.6, e.len + 0.6, H - 0.75, H - 0.35, -0.2, 0.6, TRIM);                       // cornice
    e.box(-0.45, e.len + 0.45, H - 0.35, H - 0.2, -0.2, 0.42, TRIM);
    const show = e.street > 0.6 || (e.street > -0.5 && e.len > 12);                     // the street front and the long sides
    const n = Math.max(1, Math.round(e.len / 5.2)), bw = e.len / n;
    if (pilasters || !(dress && e.street > 0.6)) for (let i = 0; i <= n; i++) { const s = bw * i; e.box(s - 0.4, s + 0.4, g + 0.45, H - 1.5, -0.2, 0.22, TRIM); }
    if (!show) continue;
    if (dress && e.street > 0.6 && dress(e, g, H, J, kit, makeShop(ctx, C))) continue;
    e.bays(0, e.len, 5.2, (c, w, i) => {
      if (e.street < 0.6 && i % 2) return;
      const gw = w - 1.6;
      e.box(c - gw / 2 - 0.12, c + gw / 2 + 0.12, g + 0.8, H - 2.0, -0.1, 0.06, TRIM);
      e.plane(c - gw / 2, c + gw / 2, g + 0.95, H - 2.15, 0.08, '#2f3743');
      e.box(c - 0.05, c + 0.05, g + 0.95, H - 2.15, 0.08, 0.13, '#cfc6b8');
    });
  }
  return kit.mesh();
}
// 945 (s from the west corner): three white multi-pane windows each side of the white French door, the name above
export const farm945 = ctx => stucco(ctx, 1.8, (e, g, H, J, kit) => {
  const c = e.len / 2, y0 = g + 1.2, y1 = g + 2.9;
  for (const k of [-3, -2, -1, 1, 2, 3]) {
    const wc = c + k * 1.9 - Math.sign(k) * 0.4;
    e.box(wc - 0.8, wc + 0.8, y0 - 0.12, y1 + 0.12, -0.1, 0.1, '#f4f1ea');
    e.plane(wc - 0.68, wc + 0.68, y0, y1, 0.15, '#2f3743');
    for (const t of [-0.23, 0.23]) e.box(wc + t - 0.03, wc + t + 0.03, y0, y1, 0.15, 0.2, '#f4f1ea');
    e.box(wc - 0.68, wc + 0.68, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03, 0.15, 0.2, '#f4f1ea');
    e.box(wc - 0.9, wc + 0.9, y0 - 0.55, y0 - 0.12, -0.1, 0.14, '#f4f1ea');                    // the white panel under it
  }
  e.box(c - 1.0, c + 1.0, g + 0.45, g + 3.3, -0.1, 0.1, '#f4f1ea');                             // the French door
  e.plane(c - 0.8, c + 0.8, g + 0.5, g + 2.9, 0.15, '#3a4250');
  e.box(c - 0.04, c + 0.04, g + 0.5, g + 2.9, 0.15, 0.2, '#f4f1ea');
  J.text(e, c, g + 3.0, '945', { h: 0.14, col: '#3a3a3e', d: 0.16 });
  for (let k = 0; k < 3; k++) e.box(c - 1.3 - k * 0.3, c + 1.3 + k * 0.3, g + 0.45 - (k + 1) * 0.15, g + 0.45 - k * 0.15, 0, 0.5 + k * 0.32, '#c9c1b4');   // steps
  J.rail(e, c - 1.4, c - 3.2, 1.3, { h: 0.95, col: '#f4f1ea' }); J.rail(e, c + 1.4, c + 3.2, 1.3, { h: 0.95, col: '#f4f1ea' });
  const tw = J.text(e, c - 1.95, H - 1.42, 'TRAVEL', { h: 0.56, col: '#c8302a', d: 0.22 });
  J.text(e, c - 1.95 + tw / 2 + 0.35 + 1.8, H - 1.42, 'SANDITZ', { h: 0.56, col: '#1f6a5a', d: 0.22 });
  return true;
}, { pilasters: false });
// 939-941 (s from the west corner): the pediment entrance with the red door, dark windows either side, the lawn sign
export const farm941 = ctx => stucco(ctx, -0.5, (e, g, H, J, kit, S) => {
  if (e.len < 15) return false;
  const c = 7.6;
  e.bays(0, e.len, 5.2, (bc, w) => {
    if (Math.abs(bc - c) < 2.6) return;
    const gw = w - 1.6;
    e.box(bc - gw / 2 - 0.12, bc + gw / 2 + 0.12, g + 0.8, H - 2.0, -0.1, 0.06, CC.stuccoTrim);
    e.plane(bc - gw / 2, bc + gw / 2, g + 0.95, H - 2.15, 0.08, '#2f3743');
  });
  e.box(c - 1.9, c + 1.9, g + 0.45, H - 1.5, -0.1, 0.5, '#e9e1cf');                             // the entrance bay
  e.plane(c - 0.85, c + 0.85, g + 0.5, g + 2.7, 0.55, '#8e2a26');                               // red doors
  e.box(c - 0.03, c + 0.03, g + 0.5, g + 2.7, 0.55, 0.6, '#5e1a18');
  for (let k = 0; k < 5; k++) e.box(c - 2.1 + k * 0.42, c + 2.1 - k * 0.42, H - 1.5 + k * 0.2, H - 1.3 + k * 0.2, -0.1, 0.62, '#efe9da');   // the pediment
  J.text(e, c, g + 3.05, '941', { h: 0.3, col: '#7a2a24', d: 0.56 });
  // the lawn sign, turned to Farmington, west of the walk
  const [mx, mz] = e.at(2.6, 4.2), mg = S.gy(mx, mz), ry = Math.atan2(e.nx, e.nz);
  for (const F of S.monument(mx, mz, mg, ry, 1.5, 0.9, { col: '#f1efe9', base: '#9a9a96' })) {
    F.box(0.05, 1.45, mg + 0.62, mg + 0.92, 0, 0.04, '#2f5d9e');
    J.text(F, 0.75, mg + 0.45, 'JEFFERSON', { h: 0.12, col: '#2f5d9e', d: 0.06, w: 1.3 });
    J.text(F, 0.75, mg + 0.28, 'RADIOLOGY', { h: 0.12, col: '#2f5d9e', d: 0.06, w: 1.3 });
  }
  return true;
});

// w1577436955: one storey, a two-storey front block on Farmington
export function farm955(ctx) {
  const C = makeCC(ctx), { kit, Y } = C, J = shopKit(kit, ctx);
  const TAN = '#b98f6a', TRIM = '#e6dccb';
  const E = flatBlock(C, Y(-1.0), TAN, { coping: TRIM, heightAt: ctx.heightAt, dir: FARM_N });
  // the front block: the first ~10 m back from Farmington rises to two storeys
  const f = kit.ring;  // (152.8,-41.3) (140.6,-38.3) (130.9,-81.2) (142.2,-85.5)
  const near = (x, z) => f.reduce((b, p, i) => Math.hypot(p[0] - x, p[1] - z) < Math.hypot(f[b][0] - x, f[b][1] - z) ? i : b, 0);
  const A = f[near(130.9, -81.2)], B = f[near(142.2, -85.5)], Bk = f[near(152.8, -41.3)], Ak = f[near(140.6, -38.3)];
  const t = 10 / Math.hypot(Ak[0] - A[0], Ak[1] - A[1]);
  const front = [A, B, [B[0] + (Bk[0] - B[0]) * t, B[1] + (Bk[1] - B[1]) * t], [A[0] + (Ak[0] - A[0]) * t, A[1] + (Ak[1] - A[1]) * t]];
  // one tall storey with a parapet on the street (Street View), not the LiDAR's 10 m (that is the billboard)
  const fm = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], FT = Math.max(Y(-1.0) + 0.6, ctx.heightAt(fm[0], fm[1]) - kit.base + 6.2);
  const F = flatBlock(C, FT, TAN, { coping: TRIM, ring: front, heightAt: ctx.heightAt, dir: FARM_N });
  for (const e of F) {
    if (e.len < 3 || e.street < -0.5) continue;
    if (e.street > 0.6) { cleaners(e); continue; }
    else punched(e, 1, e.len - 1, [[e.g + 2.6, e.g + 4.4]], { bay: 3.4, w: 1.3 });
  }
  for (const e of E) {
    if (e.len < 12) continue;
    e.box(-0.1, e.len + 0.1, kit.foot, e.g + 0.5, -0.2, 0.08, '#9d7c5e');
    punched(e, 12, e.len - 2, [[e.g + 1.2, e.g + 3.4]], { bay: 6.5, w: 2.2, mullion: false });
  }
  // The French Cleaners' Farmington front (s from the west corner): the glass vestibule under its steel-and-glass
  // canopy, one big window, the scalloped parapet, a flower box, and the billboard on the roof
  function cleaners(e) {
    const g = e.g, top = FT, L = e.len;
    e.box(-0.1, L + 0.1, kit.foot, g + 0.45, -0.2, 0.08, '#9d8a70');
    e.box(0.3, 4.2, g + 0.45, g + 3.3, 0, 1.6, '#3b4048');                                   // the vestibule
    e.plane(0.45, 4.05, g + 0.5, g + 3.1, 1.65, '#4a5866');
    for (const t of [0.45, 1.65, 2.85, 4.05]) e.box(t - 0.05, t + 0.05, g + 0.5, g + 3.3, 1.6, 1.72, '#2b2e33');
    e.box(0.2, 4.3, g + 3.3, g + 3.42, 0, 2.3, '#2b2e33', -0.35);                            // the sloped glass canopy
    e.box(0.25, 4.25, g + 3.0, g + 3.08, 2.0, 2.3, '#2b2e33');
    e.box(5.0, 10.4, g + 1.0, g + 3.4, -0.1, 0.08, '#2b2e33');                               // the big window
    e.plane(5.15, 10.25, g + 1.15, g + 3.25, 0.13, '#3a4654');
    e.box(4.0, 10.6, g + 0.45, g + 0.95, 0.1, 0.9, '#7a6a58');                               // the flower box
    for (let s2 = 4.4; s2 < 10.4; s2 += 0.7) { const [x, z] = e.at(s2, 0.5); kit.box(x, g + 0.95, z, 0.5, 0.3, 0.5, s2 % 1.4 < 0.7 ? '#d6a43a' : '#a8486a'); }
    // scalloped parapet: a low rise in the middle stepped up in a curve
    for (let k = 0; k < 5; k++) { const hw = 3.0 - k * 0.55; e.box(L / 2 - hw, L / 2 + hw, top - 0.1 + k * 0.18, top + 0.08 + k * 0.18, -0.2, 0.12, '#cdb99c'); }
    // the billboard on two steel posts on the roof, facing the avenue
    const [bx, bz] = e.at(L / 2, -5), y0 = top + 2.6;
    for (const k of [-2, 2]) { const [px, pz] = [bx + e.ux * k, bz + e.uz * k]; kit.box(px, top, pz, 0.25, y0 - top + 0.1, 0.25, '#55585e'); }
    const P = kit.frame(...e.at(L / 2 - 3.6, -5 + 0.1), ...e.at(L / 2 + 3.6, -5 + 0.1));
    const Q = (P.nx * e.nx + P.nz * e.nz) > 0 ? P : kit.frame(...e.at(L / 2 + 3.6, -5 + 0.1), ...e.at(L / 2 - 3.6, -5 + 0.1));
    Q.box(0, 7.2, y0, y0 + 3.2, -0.3, 0, '#f4f2ec');
    Q.box(0, 7.2, y0 + 2.2, y0 + 2.4, 0, 0.04, '#2a4c8a');
    J.text(Q, 3.6, y0 + 2.6, 'THE FRENCH', { h: 0.45, col: '#2a4c8a', d: 0.06, w: 6.4 });
    J.text(Q, 3.6, y0 + 1.4, 'CLEANERS', { h: 0.62, col: '#2a4c8a', d: 0.06, w: 6.4 });
    J.text(Q, 3.6, y0 + 0.55, 'DRYCLEANING  BRIDAL  ALTERATIONS', { h: 0.2, col: '#2a4c8a', d: 0.06, w: 6.4 });
  }
  return kit.mesh();
}

// w155557897: two storeys of brick behind Farmington, by the Isham Road garage
// Prime HealthCare (Street View, Sep 2024): tan stucco; the long west wing on Isham Rd has dark ribbon windows on both
// floors and the name board, the east block has punched windows and the entrance
export function farmIsham(ctx) {
  const C = makeCC(ctx), { kit, Y } = C, J = shopKit(kit, ctx);
  const E = flatBlock(C, Y(-1.8), '#d2bd98', { heightAt: ctx.heightAt, dir: [0.23, 0.97], coping: '#c8b28c' });
  for (const e of E) {
    if (e.len < 3) continue;
    e.box(-0.1, e.len + 0.1, kit.foot, e.g + 0.5, -0.2, 0.08, '#b3a283');
    if (e.len > 12) {
      ribbon(e, 0.8, e.len - 0.8, [[e.g + 1.0, e.g + 2.6], [e.g + 4.0, e.g + 5.6]], { glass: '#2e333b', mull: '#24272c', step: 1.5 });
      for (const y of [e.g + 0.85, e.g + 3.85]) e.box(0.7, e.len - 0.7, y, y + 0.15, -0.1, 0.12, '#c8b28c');
    } else punched(e, 0.8, e.len - 0.8, [[e.g + 1.0, e.g + 2.6], [e.g + 4.0, e.g + 5.6]], { bay: 3.4, w: 1.5, frame: '#2b2b2f', sill: '#c8b28c' });
    if (e.street > 0.9 && e.len > 20) {                                          // the west wing's Isham Rd face
      e.box(11.3, 16.7, e.g + 2.75, e.g + 3.7, -0.1, 0.14, '#f1efe9');
      J.text(e, 14, e.g + 3.25, 'PRIME', { h: 0.34, col: '#2a3a6a', d: 0.2, w: 5 });
      J.text(e, 14, e.g + 2.9, 'HEALTHCARE', { h: 0.18, col: '#2a3a6a', d: 0.2, w: 5 });
    }
  }
  return kit.mesh();
}

// w156131756, 928 Farmington: white two-storey box, ribbon windows
export function farm928(ctx) {
  // Street View (Sep 2024 / 2025): the Farmington end is a blank white panel with big dark "928" numerals and two
  // dark tenant boards over a clipped hedge, and a full-height dark glass entrance bay at its east end; ribbon windows
  // down the long sides. Tenant names from OSM (Comprehensive Dental Care, Jawfixers); the boards' small print is unread.
  const C = makeCC(ctx), { kit, Y } = C, SH = makeShop(ctx, C);
  const top = Y(-0.6);
  const E = flatBlock(C, top, '#ece8df', { coping: '#f6f3ec', heightAt: ctx.heightAt, dir: FARM_S, roof: '#a8a196' });
  for (const e of E) {
    if (e.len < 3) continue;
    const g = e.g;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.4, -0.2, 0.06, '#c9c4ba');
    if (e.street > 0.8) {
      const w = e.at(0, 0)[0] < e.at(e.len, 0)[0] ? s => e.len - s : s => s;    // w(t): s at t metres from the west corner
      const sp = (t0, t1, y0, y1, d0, d1, col) => e.box(Math.min(w(t0), w(t1)), Math.max(w(t0), w(t1)), y0, y1, d0, d1, col);
      SH.text(e, w(4.2), g + 3.3, '928', { h: 0.95, col: '#3b3b3f', d: 0.08, bold: 0.22 });
      SH.board(e, w(3.0), g + 1.15, g + 2.15, 1.7, [['COMPREHENSIVE', 0.15, '#f1efe9'], ['DENTAL CARE', 0.15, '#f1efe9']], { col: '#2e3036', d: 0.1, pad: 0.1 });
      SH.board(e, w(5.3), g + 1.15, g + 2.15, 1.7, [['JAWFIXERS', 0.17, '#f1efe9'], ['ORAL SURGERY', 0.15, '#f1efe9']], { col: '#2e3036', d: 0.1, pad: 0.1 });
      sp(0.6, 7.2, g + 0.0, g + 0.75, 0.15, 1.1, '#3f5a35');                      // the clipped hedge
      // the glass entrance bay up the east part of the end
      sp(8.2, e.len - 0.6, g + 0.4, top - 0.6, 0.04, 0.07, '#2c333c');
      for (let t = 8.2; t <= e.len - 0.55; t += (e.len - 8.8) / 4) sp(t - 0.05, t + 0.05, g + 0.4, top - 0.6, 0.07, 0.14, '#1f2328');
      for (const y of [g + 0.4, g + 4.6, top - 0.7]) sp(8.2, e.len - 0.6, y, y + 0.12, 0.07, 0.14, '#1f2328');
      sp(8.3, 8.3 + 1.8 > e.len - 0.6 ? e.len - 0.6 : 10.1, g, g + 2.4, 0.14, 0.18, '#22272d');   // doors
      continue;
    }
    const shows = e.street > -0.3;
    ribbon(e, 0.9, e.len - 0.9, shows ? [[g + 1.0, g + 2.9], [g + 4.9, g + 6.9]] : [[g + 4.9, g + 6.4]], { step: 1.5 });
    e.box(0.7, e.len - 0.7, g + 4.65, g + 4.9, -0.1, 0.14, '#f6f3ec');
  }
  // the PARKING FOR 928 ONLY post by the drive on the west side
  { const [x, z] = [169.5, -133.5], gg = SH.gy(x, z);
    kit.box(x, gg, z, 0.06, 1.6, 0.06, '#7d7f82');
    const [Fs] = SH.monument(x, z, gg + 1.0, -0.33, 0.55, 0.55, { col: '#f4f3ef', base: '#7d7f82' });
    SH.text(Fs, 0.275, gg + 1.42, '928', { h: 0.2, col: '#2b2b2e', d: 0.06, bold: 0.2 }); }
  return kit.mesh();
}
