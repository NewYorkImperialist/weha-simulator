// landmarks/center-c-north-main.js: the office blocks on North Main Street north of Farmington Avenue.
//
// - w1575775862, 8-12 North Main (Sally & Bob's, Mike's Barber Shop, Naturally Hair, the West Hartford YMCA office,
//   Thornton Tomasetti upstairs): an L of red-brown brick, three storeys over shops on the North Main sidewalk. LiDAR:
//   the North Main wing ~14.5 m, the wing behind ~12.3 m (the ground falls ~4 m to the east). The aerial shows brick
//   piers in a steady rhythm down the North Main front and a white membrane roof.
// - w155557734, 15 North Main (Family Cleaners, Regus offices), west side of the street at Brace Road: three storeys,
//   ~13.3 m (LiDAR), dark roof with plant. No ground photo found: a 1970s brown-brick office with window bands is a guess.
// - w155557438, 18 North Main, east side: a 1973 three-storey office (~11.5-12.5 m, LiDAR). The aerial shows a sawtooth
//   of angled bays down the North Main front. Street View pano odKLULTzJC50P-7r3DasuA shows dark, reflective glazing
//   in broad horizontal bands, with narrow brown-brick piers and charcoal mullions.
import { CC, makeCC, flatBlock, shopfront, punched, ribbon } from './center-c-kit.js';

const WEST = [-1, 0], EAST = [1, 0];

// 8-12 North Main
export function northMain10(ctx) {
  const C = makeCC(ctx), { kit, Y } = C;
  const BRICK = '#8f4a3a', TRIM = '#e4dccd';
  const low = flatBlock(C, Y(12.4), BRICK, { coping: TRIM, heightAt: ctx.heightAt, dir: WEST, roof: '#c9c5bd' });
  // the North Main wing stands higher: (27.9,-120.3) (26.4,-146) (47.2,-145.1) (48.6,-121.6)
  const wing = [[27.9, -120.3], [26.4, -146.0], [47.6, -145.1], [48.6, -121.6]];
  const hi = flatBlock(C, Y(14.6), BRICK, { coping: TRIM, ring: wing, heightAt: ctx.heightAt, dir: WEST, roof: '#c9c5bd' });
  const dress = (e, H) => {
    const g = e.g, shop = e.street > 0.8;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.4, -0.2, 0.08, '#b8ad9c');
    if (shop) shopfront(e, 0.5, e.len - 0.5, g, { h: 4.3, bay: 5.0, pier: '#7c3f31', sign: ['#2d3b58', '#3d5a44', '#5a2c2a', '#2d3b58'], awning: ['#3f5a4a', null, '#8a3a32', null, '#2d3b58'], foot: kit.foot });
    else if (e.len > 6) punched(e, 1, e.len - 1, [[g + 1.2, g + 3.2]], { bay: 4.2, w: 1.6 });
    const rows = [];
    for (let y = g + 5.4; y + 1.9 < H - 1.0; y += 3.6) rows.push([y, y + 1.9]);
    if (e.len > 4) punched(e, 0.8, e.len - 0.8, rows, { bay: shop ? 2.5 : 3.0, w: 1.3, sill: TRIM });
    if (shop) { // brick piers proud of the wall between window pairs, up through the parapet
      const n = Math.max(1, Math.round(e.len / 5)), bw = e.len / n;
      for (let i = 0; i <= n; i++) e.box(bw * i - 0.45, bw * i + 0.45, g + 4.4, H + 0.3, -0.2, 0.35, '#844334');
    }
    e.box(-0.3, e.len + 0.3, H - 1.0, H - 0.7, -0.2, 0.3, TRIM);   // cornice band
  };
  for (const e of hi) dress(e, Y(14.6));
  for (const e of low) {
    // skip the low block's edges that sit inside the high wing
    const m = e.at(e.len / 2, 0);
    if (m[0] < 47 && m[1] > -146.5 || e.len < 1) continue;
    dress(e, Y(12.4));
  }
  return kit.mesh();
}

// 15 North Main
export function northMain15(ctx) {
  const C = makeCC(ctx), { kit, Y } = C;
  const H = Y(13.9);
  const E = flatBlock(C, H, '#7a4a3a', { coping: '#cbc2b3', heightAt: ctx.heightAt, dir: EAST, roof: '#5d5a5e' });
  for (const e of E) {
    if (e.len < 3) continue;
    const g = e.g;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.5, -0.2, 0.08, '#a89c8b');
    ribbon(e, 1.0, e.len - 1.0, [[g + 1.0, g + 3.2], [g + 5.1, g + 7.1], [g + 9.0, g + 11.0]], { glass: '#3c3a37', mull: '#6c5a4c', step: 1.5 });
    for (const y of [g + 3.6, g + 7.5, g + 11.4]) e.box(0.6, e.len - 0.6, y - 0.4, y, -0.1, 0.12, '#cbc2b3');   // precast sills
    // brick piers every ~6 m break the bands
    const n = Math.max(1, Math.round(e.len / 6)), bw = e.len / n;
    for (let i = 0; i <= n; i++) e.box(bw * i - 0.5, bw * i + 0.5, g + 0.5, H - 0.3, -0.2, 0.2, '#7a4a3a');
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
  return kit.mesh();
}
