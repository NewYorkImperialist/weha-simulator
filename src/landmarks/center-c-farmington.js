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
// North side:
// - Stores pass 2026-12-06 (Google Street View / Maps (Sep 2024 and 2025 captures, viewed 2026-12-06; visual reference only, not textures)): 928's "928" numerals, tenant boards, hedge and glass entrance bay.
// - w156131756, 928 Farmington (dentists: Comprehensive Dental Care, Jawfixers): a white two-storey modernist box with
//   ribbon windows (seen beside the old 920-924 buildings in a Hartford Courant photo, and beside The Byline in its
//   entrance photo). LiDAR ~9 m.
import { CC, makeCC, makeShop, flatBlock, shopfront, punched, ribbon } from './center-c-kit.js';

const FARM_N = [-0.33, -0.94];   // outward direction toward Farmington for the south-side buildings (north, a little west)
const FARM_S = [0.33, 0.94];     // ... and for the north side

// 939-945 Farmington: stucco, cream pilasters, frieze and cornice
function stucco(ctx, top) {
  const C = makeCC(ctx), { kit, Y } = C, H = Y(top);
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
    for (let i = 0; i <= n; i++) { const s = bw * i; e.box(s - 0.4, s + 0.4, g + 0.45, H - 1.5, -0.2, 0.22, TRIM); }
    if (!show) continue;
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
export const farm945 = ctx => stucco(ctx, 1.8);     // w155546768
export const farm941 = ctx => stucco(ctx, -0.5);    // w155546778

// w1577436955: one storey, a two-storey front block on Farmington
export function farm955(ctx) {
  const C = makeCC(ctx), { kit, Y } = C;
  const TAN = '#b98f6a', TRIM = '#e6dccb';
  const E = flatBlock(C, Y(-1.0), TAN, { coping: TRIM, heightAt: ctx.heightAt, dir: FARM_N });
  // the front block: the first ~10 m back from Farmington rises to two storeys
  const f = kit.ring;  // (152.8,-41.3) (140.6,-38.3) (130.9,-81.2) (142.2,-85.5)
  const near = (x, z) => f.reduce((b, p, i) => Math.hypot(p[0] - x, p[1] - z) < Math.hypot(f[b][0] - x, f[b][1] - z) ? i : b, 0);
  const A = f[near(130.9, -81.2)], B = f[near(142.2, -85.5)], Bk = f[near(152.8, -41.3)], Ak = f[near(140.6, -38.3)];
  const t = 10 / Math.hypot(Ak[0] - A[0], Ak[1] - A[1]);
  const front = [A, B, [B[0] + (Bk[0] - B[0]) * t, B[1] + (Bk[1] - B[1]) * t], [A[0] + (Ak[0] - A[0]) * t, A[1] + (Ak[1] - A[1]) * t]];
  const F = flatBlock(C, Y(2.9), TAN, { coping: TRIM, ring: front, heightAt: ctx.heightAt, dir: FARM_N });
  for (const e of F) {
    if (e.len < 3 || e.street < -0.5) continue;
    if (e.street > 0.6) {
      shopfront(e, 0.6, e.len - 0.6, e.g, { h: 4.4, bay: 5.4, pier: TRIM, sign: ['#3a4a3c', '#5a2f2a'], awning: null, foot: kit.foot });
      punched(e, 0.8, e.len - 0.8, [[e.g + 5.6, e.g + 7.6]], { bay: 2.8, w: 1.6 });
    } else punched(e, 1, e.len - 1, [[e.g + 5.6, e.g + 7.6]], { bay: 3.4, w: 1.3 });
  }
  for (const e of E) {
    if (e.len < 12) continue;
    e.box(-0.1, e.len + 0.1, kit.foot, e.g + 0.5, -0.2, 0.08, '#9d7c5e');
    punched(e, 12, e.len - 2, [[e.g + 1.2, e.g + 3.4]], { bay: 6.5, w: 2.2, mullion: false });
  }
  return kit.mesh();
}

// w155557897: two storeys of brick behind Farmington, by the Isham Road garage
export function farmIsham(ctx) {
  const C = makeCC(ctx), { kit, Y } = C;
  const E = flatBlock(C, Y(-1.8), '#94604b', { heightAt: ctx.heightAt, dir: FARM_N });
  for (const e of E) {
    if (e.len < 3) continue;
    e.box(-0.1, e.len + 0.1, kit.foot, e.g + 0.5, -0.2, 0.08, '#b9ab98');
    punched(e, 0.8, e.len - 0.8, [[e.g + 1.0, e.g + 2.6], [e.g + 4.0, e.g + 5.6]], { bay: 3.4, w: 1.5 });
    e.box(-0.2, e.len + 0.2, e.g + 3.25, e.g + 3.5, -0.2, 0.12, '#e2d8c8');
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
