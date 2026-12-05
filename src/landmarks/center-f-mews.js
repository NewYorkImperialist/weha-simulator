// landmarks/center-f-mews.js: the hipped-roof condominium blocks on the east side of North Main Street.
//
// - w156039539 + w156039543: The Mews, 38-42 North Main Street (condominiums, built 1978, brick; listings on Zillow /
//   Coldwell Banker / Raveis). Two U-shaped blocks with staggered fronts. LiDAR: three storeys, eaves ~8 m over the
//   base, hipped roofs ~45 degrees rising to ~12.8 m; the aerial shows brown shingle roofs.
// - w155940899 + w155941689: the next pair north (east side of North Main, ~60 North Main; no name or listing found).
//   LiDAR: the same three storeys under hipped roofs (eaves ~8 m, ridges ~13 m); the north-east block sits ~2 m lower
//   on its site, around a courtyard. Grey roofs in the aerial; the buff brick is a guess.
// The roofs are hips over overlapping rectangles (center-f-kit hipRects); the rectangles were fitted to the footprints
// offline (a greedy cover on a 0.5 m grid, in each block's own axes).
import { CF, makeCF, punched } from './center-f-kit.js';

function condo(ctx, { cx, cz, ang, rects, eave, ridge, wall, roof, trim = CF.castStone, rows, bay = 3.2, door = '#3b2e2a' }) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(cx, cz, ang);
  const yE = Y(eave), yR = Y(ridge);
  kit.prism(kit.ring, kit.foot, yE, wall);
  C.hipRects(L, rects, yE, yR, 0.95, roof, 0.5);
  C.eaves(kit.ring, yE, 0.5, '#e8e2d6', '#d8d0c2');
  const R = rows(yE);
  let k = 0;
  for (const e of kit.edges()) {
    if (e.len < 1.2) continue;
    const m = e.at(e.len / 2, 1.2), g = ctx.heightAt(m[0], m[1]) - kit.base;
    e.box(-0.1, e.len + 0.1, kit.foot, Math.max(0.5, g + 0.5), -0.2, 0.07, '#a89a86');
    if (e.len < 3) continue;
    punched(e, 0.7, e.len - 0.7, R, { bay, w: 1.25, glass: CF.glassUp, sill: trim, frame: '#ece6da' });
    // entries: a door with a small hood in the middle of each long front
    if (e.len > 9 && (k++ % 2 === 0)) {
      const n = Math.max(1, Math.round((e.len - 1.4) / bay)), c = 0.7 + (e.len - 1.4) / n * Math.round(n / 2), y = Math.max(0, g); // between two windows
      e.box(c - 0.75, c + 0.75, y, y + 2.55, -0.1, 0.1, trim);
      e.plane(c - 0.52, c + 0.52, y, y + 2.3, 0.12, door);
      e.box(c - 1.1, c + 1.1, y + 2.6, y + 2.8, -0.1, 1.1, '#e8e2d6');
      e.box(c - 1.2, c + 1.2, y - 0.5, y + 0.15, 0, 1.3, '#bdb4a6');
    }
  }
  return kit.mesh();
}

const rows3 = yE => [[yE - 7.1, yE - 5.6], [yE - 4.4, yE - 2.9], [yE - 1.8, yE - 0.4]];

export const mews42 = ctx => condo(ctx, {   // w156039539
  cx: 12.03, cz: -398.92, ang: -0.2287, eave: 7.6, ridge: 12.3, wall: CF.mews, roof: CF.roofBrown, rows: rows3,
  rects: [[-18.0, 19.0, -18.2, -8.2], [8.0, 16.5, -19.7, 17.3], [-15.0, -6.5, -19.2, 17.3], [-17.0, -13.0, -19.2, 5.3], [8.0, 18.5, -19.7, 4.8], [4.0, 17.0, 8.8, 13.3], [-15.0, -5.0, 4.8, 17.3], [-1.5, 3.5, -18.2, -5.7], [-17.0, -4.0, -3.2, 1.3], [-15.0, -2.5, 8.8, 13.3], [7.0, 17.0, 5.3, 17.3], [5.5, 9.5, -3.2, 0.8]],
});
export const mews38 = ctx => condo(ctx, {   // w156039543
  cx: 22.57, cz: -361.75, ang: -0.2409, eave: 7.6, ridge: 12.3, wall: CF.mews, roof: CF.roofBrown, rows: rows3,
  rects: [[-19.0, 18.5, 7.9, 17.9], [9.0, 17.5, -17.6, 18.4], [-17.5, -9.5, -18.1, 17.9], [-17.0, -7.5, -6.1, 18.4], [10.0, 19.5, -18.1, -5.1], [-19.5, -15.5, -18.1, -5.1], [4.5, 18.0, -2.1, 2.4], [-2.0, 2.5, 4.9, 18.4], [7.5, 11.5, -6.1, 18.4], [-17.5, -5.0, -2.1, 2.4]],
});
export const condoNorthW = ctx => condo(ctx, {   // w155940899
  cx: -15.79, cz: -520.55, ang: -0.1506, eave: 7.9, ridge: 12.8, wall: '#c4a985', roof: '#66626a', rows: rows3,
  rects: [[-11.9, -1.9, -19.8, 14.7], [-12.9, 11.6, -19.8, -9.3], [-11.9, 12.1, 5.2, 14.7], [-9.9, -0.4, 4.7, 16.7], [-11.9, 1.1, -4.8, 0.2], [-13.4, -0.9, 3.7, 12.7], [3.1, 8.1, 2.7, 14.7], [3.6, 8.1, -19.8, -6.8]],
});
export const condoNorthE = ctx => condo(ctx, {   // w155941689
  cx: 13.91, cz: -522.93, ang: -0.1525, eave: 8.3, ridge: 12.7, wall: '#c4a985', roof: '#66626a',
  rows: yE => [[yE - 8.6, yE - 7.2], [yE - 6.0, yE - 4.5], [yE - 3.4, yE - 1.9]],
  rects: [[-8.2, 15.8, -20.0, 15.5], [-12.2, -8.2, -16.5, 12.5], [3.3, 16.3, -4.0, 20.0], [-10.2, -3.7, -16.5, 20.0], [-14.7, 16.8, -16.5, -8.5], [-14.2, 17.3, 4.5, 12.5], [4.8, 13.3, -22.0, 20.5], [-14.7, -10.7, 1.5, 5.5]],
});
