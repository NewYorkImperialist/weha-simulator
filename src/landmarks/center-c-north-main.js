// landmarks/center-c-north-main.js: the office blocks on North Main Street north of Farmington Avenue.
//
// Stores pass 2026-12-06: shop names, storefronts and street furniture from Google Street View / Maps (Sep 2024 and 2025 captures, viewed 2026-12-06; visual reference only, not textures).
// - w1575775862, 8-12 North Main. Ground floor (Street View, north to south): Rich Rochlin family law, the 12 North Main
//   door, West Hartford Dental Group, Sally & Bob's (sidewalk patio), the 10 North Main door, an unread black chevron
//   sign, RIZE Mortgage, Christian Science Reading Room. (OSM's Mike's Barber Shop / Naturally Hair / YMCA office are
//   not on the street front in Street View.) Thornton Tomasetti upstairs. An L of red-brown brick, three storeys over shops on the North Main sidewalk. LiDAR:
//   the North Main wing ~14.5 m, the wing behind ~12.3 m (the ground falls ~4 m to the east). The aerial shows brick
//   piers in a steady rhythm down the North Main front and a white membrane roof.
// - w155557734, 15 North Main (Regus offices; OSM also lists Family Cleaners, not seen from the street), west side at
//   Brace Road: three storeys, ~13.3 m (LiDAR). Street View: red brick piers banded in cream cast stone, glass bays,
//   REGUS over the corner door. 18 North Main: the EDWARD JONES monument sign on the lawn and the "18" (Street View).
// - w155557438, 18 North Main, east side: a 1973 three-storey office (~11.5-12.5 m, LiDAR). The aerial shows a sawtooth
//   of angled bays down the North Main front. Street View pano odKLULTzJC50P-7r3DasuA shows dark, reflective glazing
//   in broad horizontal bands, with narrow brown-brick piers and charcoal mullions.
import { CC, makeCC, makeShop, angOf, flatBlock, shopfront, punched, ribbon } from './center-c-kit.js';

const WEST = [-1, 0], EAST = [1, 0];

// 8-12 North Main
export function northMain10(ctx) {
  const C = makeCC(ctx), { kit, Y } = C, SH = makeShop(ctx, C);
  const BRICK = '#8f4a3a', TRIM = '#e4dccd';
  const low = flatBlock(C, Y(12.4), BRICK, { coping: TRIM, heightAt: ctx.heightAt, dir: WEST, roof: '#c9c5bd' });
  // the North Main wing stands higher: (27.9,-120.3) (26.4,-146) (47.2,-145.1) (48.6,-121.6)
  const wing = [[27.9, -120.3], [26.4, -146.0], [47.6, -145.1], [48.6, -121.6]];
  const hi = flatBlock(C, Y(14.6), BRICK, { coping: TRIM, heightAt: ctx.heightAt, dir: WEST, roof: '#c9c5bd' , ring: wing });
  const upper = (e, H, s0, s1, shop) => {
    const g = e.g, rows = [];
    for (let y = g + 5.4; y + 1.9 < H - 1.0; y += 3.6) rows.push([y, y + 1.9]);
    if (s1 - s0 > 4) punched(e, s0 + 0.8, s1 - 0.8, rows, { bay: shop ? 2.5 : 3.0, w: 1.3, sill: TRIM });
    if (shop) { // brick piers proud of the wall between window pairs, up through the parapet
      const n = Math.max(1, Math.round((s1 - s0) / 5)), bw = (s1 - s0) / n;
      for (let i = 0; i <= n; i++) e.box(s0 + bw * i - 0.45, s0 + bw * i + 0.45, g + 4.4, H + 0.3, -0.2, 0.35, '#844334');
    }
    e.box(s0 - 0.3, s1 + 0.3, H - 1.0, H - 0.7, -0.2, 0.3, TRIM);   // cornice band
  };
  const dress = (e, H) => {
    const g = e.g, shop = e.street > 0.8;
    if (shop) { upper(e, H, 0, e.len, true); return; }     // the North Main shops: storefronts() below
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.4, -0.2, 0.08, '#b8ad9c');
    if (e.len > 6) punched(e, 1, e.len - 1, [[g + 1.2, g + 3.2]], { bay: 4.2, w: 1.6 });
    upper(e, H, 0, e.len, false);
  };
  for (const e of hi) dress(e, Y(14.6));
  for (const e of low) {
    // the low block's edges inside the high wing are skipped; its North Main edge gets uppers on the north part only
    const m = e.at(e.len / 2, 0);
    if (e.len < 1) continue;
    if (e.street > 0.8 && e.len > 30) {
      const sN = e.at(0, 0)[1] < -150 ? [0, 14.5] : [e.len - 14.5, e.len];
      upper(e, Y(12.4), sN[0], sN[1], true);
      continue;
    }
    if (m[0] < 47 && m[1] > -146.5) continue;
    dress(e, Y(12.4));
  }
  storefronts(C, SH, ctx);
  return kit.mesh();
}

// The North Main shops of 8-12, from Street View (Sep 2024 / 2025) north to south: Rich Rochlin (family law, a navy
// awning), the 12 North Main door, West Hartford Dental Group (white board, dentists' names on the glass), Sally & Bob's
// (cream board; a sidewalk patio of teal umbrellas and red chairs inside a black rail), the 10 North Main door under a
// navy dome awning with white planters, a black square sign with a white chevron (name unread), RIZE Mortgage, and the
// Christian Science Reading Room. Cream cast-stone piers between dark bronze storefronts, the name boards on the brick
// band above. Local frame: a from the north corner (25.5, -160.5) south to (27.9, -120.3), +b out to the street.
function storefronts(C, SH, ctx) {
  const L = C.local(25.5, -160.5, angOf([25.5, -160.5], [27.9, -120.3]));
  const LEN = 40.27, foot = C.kit.foot;
  const STONE = '#e2d8c4', BRONZE = '#2b2825', GLASS = '#34404d', NAVY = '#22305a', BRICK = '#8f4a3a';
  const g = a => SH.gy(...L.W(a, 1.5));
  const F = L.faceA(0, LEN, 0, 1), s = a => F.S(a);
  const span = (a0, a1, y0, y1, d0, d1, col) => F.box(Math.min(s(a0), s(a1)), Math.max(s(a0), s(a1)), y0, y1, d0, d1, col);
  const pane = (a0, a1, y0, y1, d, col) => F.plane(Math.min(s(a0), s(a1)), Math.max(s(a0), s(a1)), y0, y1, d, col);
  // the shops: [a0, a1, kind]; ground per shop from the sidewalk under its middle
  const shops = [[0.3, 4.2, 'law'], [4.2, 7.0, 'door12'], [7.0, 12.2, 'dental'], [12.2, 19.0, 'sally'], [19.0, 21.6, 'door10'],
    [21.6, 25.0, 'chevron'], [25.0, 32.4, 'rize'], [32.4, 40.0, 'csrr']];
  for (const [a0, a1, kind] of shops) {
    const gg = g((a0 + a1) / 2), top = gg + 3.2;          // glass head; the sign band runs top .. top + 1.1
    span(a0, a1, foot, gg + 0.35, -0.2, 0.12, '#b3a998');  // granite-tone base course
    const door = kind.startsWith('door');
    if (door) {   // a cream stucco entrance bay with a dark glass door and its number plaque
      span(a0 + 0.2, a1 - 0.2, gg + 0.35, top + 1.1, -0.1, 0.18, '#e9dfcc');
      span((a0 + a1) / 2 - 0.55, (a0 + a1) / 2 + 0.55, gg, gg + 2.5, 0.18, 0.24, '#30363d');
      span((a0 + a1) / 2 - 0.62, (a0 + a1) / 2 + 0.62, gg + 2.5, gg + 2.62, 0.18, 0.28, BRONZE);
      const pa = kind === 'door12' ? a0 + 0.45 : a1 - 0.4;
      SH.board(F, s(pa), gg + 1.55, gg + 2.15, 0.48, [[kind === 'door12' ? '12' : '10', 0.32, '#f2ecd8']], { col: NAVY, d: 0.25, pad: 0.06 });
      continue;
    }
    pane(a0 + 0.4, a1 - 0.4, gg + 0.35, top, 0.06, GLASS);
    span(a0 + 0.4, a1 - 0.4, top - 0.08, top + 0.04, 0.06, 0.14, BRONZE);           // head
    for (let a = a0 + 0.4; a <= a1 - 0.39; a += (a1 - a0 - 0.8) / Math.max(1, Math.round((a1 - a0 - 0.8) / 1.7))) span(a - 0.04, a + 0.04, gg + 0.35, top, 0.06, 0.13, BRONZE);
    span(a0 + 0.4, a1 - 0.4, gg + 0.35, gg + 0.75, 0.06, 0.16, '#5b5146');            // low panel under the glass
  }
  // cream cast-stone piers between the shops, up to the top of the sign band
  for (const a of [0.15, 4.2, 7.0, 12.2, 19.0, 21.6, 25.0, 32.4, 40.1]) { const gg = g(a); span(a - 0.32, a + 0.32, gg + 0.35, gg + 4.35, -0.1, 0.3, STONE); }
  // the brick sign band and a cream string course over it
  span(0, LEN, g(20) + 3.2, g(20) + 4.3, -0.1, 0.05, BRICK);
  span(-0.1, LEN + 0.1, g(20) + 4.3, g(20) + 4.5, -0.1, 0.22, STONE);

  const yb = a => g(a) + 3.3;   // bottom of the sign band at a
  // Rich Rochlin: a navy shed awning over the shop with the name on its valance
  { const a0 = 0.6, a1 = 3.9, y = g(2) + 3.2;
    L.prismB([[0, y + 0.55], [0, y + 0.45], [1.35, y - 0.25], [1.35, y - 0.15]], a0, a1, NAVY);
    L.box(a0, a1, y - 0.6, y - 0.15, 1.3, 1.36, NAVY);
    const V = L.faceA(a0, a1, 1.36, 1);
    SH.text(V, V.S((a0 + a1) / 2), y - 0.52, 'RICH ROCHLIN', { h: 0.28, col: '#f4f1e8', d: 0.06, w: a1 - a0 - 0.3 });
    SH.board(F, s(2.25), yb(2) + 0.25, yb(2) + 0.8, 3.0, [['FAMILY LAW', 0.3, '#f4f1e8']], { col: NAVY, d: 0.12 }); }
  // West Hartford Dental Group: white board, navy letters
  SH.board(F, s(9.6), yb(9.6) + 0.1, yb(9.6) + 0.95, 4.4, [['WEST HARTFORD', 0.3, '#24406e'], ['DENTAL GROUP', 0.26, '#24406e']], { col: '#f3f1ec', d: 0.14 });
  // Sally & Bob's: cream board with dark letters
  SH.board(F, s(15.6), yb(15.6) + 0.12, yb(15.6) + 0.86, 5.6, [["SALLY & BOB'S", 0.46, '#2e2a26']], { col: '#ece3cf', d: 0.14 });
  // the 10 North Main door: a navy dome awning, white planters either side
  { const a0 = 19.25, a1 = 21.35, y = g(20.3) + 2.7, R = 0.85, P = [];
    for (let k = 0; k <= 6; k++) { const t = k / 6 * Math.PI / 2; P.push([Math.sin(t) * R, y + Math.cos(t) * 0.9]); }
    for (let k = 6; k >= 0; k--) { const t = k / 6 * Math.PI / 2; P.push([Math.sin(t) * (R - 0.06), y + Math.cos(t) * 0.84]); }
    L.prismB(P, a0, a1, NAVY);
    for (const a of [18.7, 21.9]) SH.planter(...L.W(a, 0.75), g(a), { w: 0.7, h: 0.55 }); }
  // the black square with a white chevron
  { const ac = 23.3, y0 = yb(ac) + 0.05, h = 0.95;
    span(ac - h / 2, ac + h / 2, y0, y0 + h, -0.05, 0.14, '#1d1d20');
    const yc = y0 + h / 2, k = 0.2;
    L.prismA([[ac - 0.3, yc - 0.18], [ac, yc + 0.14], [ac + 0.3, yc - 0.18], [ac + 0.3 - k * 0.6, yc - 0.18], [ac, yc + 0.14 - k * 0.8], [ac - 0.3 + k * 0.6, yc - 0.18]], 0.2, 0.24, '#f2f2ee'); }
  // RIZE Mortgage: charcoal board, white letters
  SH.board(F, s(28.7), yb(28.7) + 0.02, yb(28.7) + 1.0, 2.6, [['RIZE', 0.48, '#f2efe6'], ['MORTGAGE', 0.22, '#f2efe6']], { col: '#3a3836', d: 0.14 });
  // Christian Science Reading Room: a cream board, dark letters in two lines
  SH.board(F, s(36.2), yb(36.2) + 0.1, yb(36.2) + 0.95, 4.2, [['CHRISTIAN SCIENCE', 0.28, '#3b3a3a'], ['READING ROOM', 0.28, '#3b3a3a']], { col: '#ece6d8', d: 0.14 });
  // flower boxes under the reading room and RIZE glass
  for (const a of [29.5, 35.0, 38.5]) SH.planter(...L.W(a, 0.55), g(a), { w: 0.6, h: 0.45, col: '#efece4', bloom: '#b8323a' });

  // Sally & Bob's patio on the sidewalk: a black rail, four tables under teal umbrellas, red chairs
  { const a0 = 12.4, a1 = 18.8, b1 = 3.7, gg = g(15.6), RAIL = '#1f1f22';
    for (const [p, q] of [[[a0, 0.3], [a0, b1]], [[a0, b1], [a1, b1]], [[a1, b1], [a1, 0.3]]]) {
      const [x0, z0] = L.W(...p), [x1, z1] = L.W(...q), len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0);
      C.kit.box((x0 + x1) / 2, gg + 0.85, (z0 + z1) / 2, 0.05, 0.05, len, RAIL, ry);
      for (let t = 0; t <= len + 0.01; t += len / Math.max(1, Math.round(len / 1.6))) C.kit.box(x0 + (x1 - x0) * t / len, gg, z0 + (z1 - z0) * t / len, 0.05, 0.88, 0.05, RAIL);
    }
    for (const [a, b] of [[13.9, 1.3], [17.3, 1.3], [13.9, 2.8], [17.3, 2.8]]) {
      const [x, z] = L.W(a, b);
      SH.set(x, z, gg, 3, { chair: '#c0392b', ry: L.ang });
      SH.umbrella(x, z, gg, { r: 1.15, h: 2.45, col: '#36a3b4' });
    } }
}

// 15 North Main: from Street View (Sep 2024) at the Brace Road corner: red brick piers banded with cream cast stone
// (cream to the first-floor head, then stripes up to a striped parapet), dark-framed glass between them on every
// storey over beige spandrels, and the Regus entrance (REGUS in white over the glass door) at the south-east corner.
export function northMain15(ctx) {
  const C = makeCC(ctx), { kit, Y } = C, SH = makeShop(ctx, C);
  const H = Y(13.9), BR = '#a0503d', ST = '#e6dcc8', GL = '#2f3742', FR = '#2a2a2d';
  const E = flatBlock(C, H, BR, { coping: ST, heightAt: ctx.heightAt, dir: EAST, roof: '#5d5a5e' });
  for (const e of E) {
    if (e.len < 3) continue;
    const g = e.g, n = Math.max(1, Math.round(e.len / 4.6)), bw = e.len / n;
    const floors = [g + 0.4, g + 4.3, g + 7.9];
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.4, -0.2, 0.1, '#c9bfae');
    for (let i = 0; i < n; i++) {
      const s0 = bw * i + 0.6, s1 = bw * (i + 1) - 0.6;
      floors.forEach((y, k) => {
        const y1 = k === 0 ? g + 3.6 : y + 2.7;
        e.plane(s0, s1, y, y1, 0.05, GL);
        for (const s of [s0, (s0 + s1) / 2, s1]) e.box(s - 0.05, s + 0.05, y, y1, 0.05, 0.12, FR);
        e.box(s0, s1, y1 - 0.06, y1 + 0.06, 0.05, 0.12, FR);
        if (k > 0) e.box(s0, s1, y - 0.75, y, -0.05, 0.08, '#cdbfa8');   // spandrel
      });
    }
    // piers: cream stone to the first-floor head, then brick with stone stripes, the stripes carried through the parapet
    for (let i = 0; i <= n; i++) {
      const s = bw * i;
      e.box(s - 0.6, s + 0.6, g + 0.4, g + 3.9, -0.1, 0.3, ST);
      e.box(s - 0.6, s + 0.6, g + 3.9, H + 0.3, -0.1, 0.28, BR);
      for (let y = g + 4.6; y < H; y += 0.75) e.box(s - 0.62, s + 0.62, y, y + 0.22, -0.1, 0.33, ST);
    }
    e.box(-0.2, e.len + 0.2, g + 3.6, g + 3.9, -0.1, 0.3, ST);              // the cream band over the ground floor
    for (let y = H - 1.2; y < H - 0.1; y += 0.5) e.box(-0.2, e.len + 0.2, y, y + 0.2, -0.1, 0.38, ST);   // striped parapet
    // the Regus door: the bay at the south end of the North Main front
    if (e.street > 0.8) {
      // door and name sit in the north half of the corner bay, so the street lamp at the corner does not cut the
      // letters from across North Main (it split the G in the 2026-12-06 sheet)
      const sN = e.at(0, 0)[1] > e.at(e.len, 0)[1] ? 1 : -1, south = sN > 0 ? bw * 0.5 : e.len - bw * 0.5;
      const cd = south + sN * 0.6, ct = south + sN * 1.0;
      e.box(cd - 1.0, cd + 1.0, g + 0.4, g + 2.6, 0.12, 0.17, '#262a30');
      SH.text(e, ct, g + 2.85, 'REGUS', { h: 0.32, col: '#f6f6f2', d: 0.2 });
    }
  }
  for (const [x, z] of [[-17, -165], [-12, -175], [-22, -172]]) kit.box(x, H, z, 2.4, 1.4, 2.0, '#a3a19c');
  return kit.mesh();
}

// 18 North Main
export function northMain18(ctx) {
  const C = makeCC(ctx), { kit, Y } = C;
  const H = Y(11.6);
  const E = flatBlock(C, H, '#7d4d3b', { coping: '#c8bfb0', heightAt: ctx.heightAt, dir: WEST, roof: '#8f8475' });
  for (const e of E) {
    if (e.len < 3) continue;
    const g = e.g;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.5, -0.2, 0.08, '#a89c8b');
    if (e.street > 0.8 && e.len > 15) {
      // the sawtooth front: angled bays, one glazed facet and one brick facet each
      e.bays(0.6, e.len - 0.6, 3.2, c => {
        for (const [y0, y1] of [[g + 0.9, g + 3.0], [g + 4.4, g + 6.5], [g + 7.9, g + 10.0]]) {
          const a = e.at(c - 1.5, 0), b = e.at(c + 1.5, 0), tip = e.at(c + 0.9, 1.1);
          // A shallow sawtooth bay: one dark reflective glass facet and one brick return.
          const P = [[a, tip], [tip, b]];
          P.forEach(([p, q], k) => {
            const f = kit.frame(p[0], p[1], q[0], q[1], 1);
            f.box(0, f.len, y0 - 0.9, y1 + 0.5, -0.05, 0.05, '#7d4d3b');
            if (k === 0) {
              f.plane(0.15, f.len - 0.15, y0, y1, 0.07, '#30343b');
              // The captured frontage reads as broad dark window panels. Slim mullions and a strong floor rail
              // preserve that glassy appearance at street height while keeping the original angled bay rhythm.
              for (const x of [0.12, f.len / 2, f.len - 0.12]) {
                f.box(x - 0.045, x + 0.045, y0, y1, 0.08, 0.16, '#20252a');
              }
              f.box(0.12, f.len - 0.12, y0 + (y1 - y0) * 0.58, y0 + (y1 - y0) * 0.58 + 0.11,
                0.08, 0.17, '#20252a');
              f.box(0.12, f.len - 0.12, y0 - 0.12, y0, -0.02, 0.16, '#a99d8e');
              f.box(0.12, f.len - 0.12, y1, y1 + 0.12, -0.02, 0.16, '#a99d8e');
            }
          });
        }
      });
      continue;
    }
    punched(e, 0.8, e.len - 0.8, [[g + 0.9, g + 2.8], [g + 4.4, g + 6.3], [g + 7.9, g + 9.8]], { bay: 3.4, w: 1.5, glass: '#3d3f44' });
  }
  for (const [x, z] of [[52, -200], [57, -198], [47, -197], [60, -195]]) kit.box(x, H, z, 2.4, 1.6, 2.0, '#a3a19c');
  // Street View (Sep 2024): EDWARD JONES on a black monument sign in a flower bed on the North Main lawn, and "18"
  // in white on the brick by the entrance.
  const SH = makeShop(ctx, C);
  { const x = 22.6, z = -193.5, g = SH.gy(x, z);
    kit.box(x, g - 0.2, z, 1.8, 0.35, 3.6, '#5a3b2a');                                         // the bed
    for (const [dz, col] of [[-1.2, '#d8487c'], [-0.4, '#f2f0f2'], [0.4, '#d8487c'], [1.2, '#f2f0f2']]) kit.box(x - 0.68, g + 0.15, z + dz, 0.4, 0.22, 0.55, col);
    for (const F of SH.monument(x - 0.15, z, g, -Math.PI / 2 + 0.24, 2.3, 1.0, { col: '#1d1e22', base: '#8d8478' })) {
      SH.board(F, 1.15, g + 0.35, g + 1.15, 2.2, [['EDWARD JONES', 0.3, '#f3f1ec'], ['FINANCIAL ADVISOR', 0.18, '#cfcac0']], { col: null, d: 0.0 });
    } }
  { const e = C.edgeNear(30.7, -194); const s = e.at(0, 0)[1] < e.at(e.len, 0)[1] ? 0.45 : e.len - 0.45;   // the brick pier at the north end
    SH.text(e, s, SH.gy(...e.at(s, 1)) + 2.2, '18', { h: 0.4, col: '#f2efe8', d: 0.15 }); }
  return kit.mesh();
}
