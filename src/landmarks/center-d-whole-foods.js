// landmarks/center-d-whole-foods.js: Whole Foods Market, 50 Raymond Road (OSM w56819447), Blue Back Square's
// supermarket. Its front faces north onto its own parking lot; Raymond Road runs down the west side.
//
// From photos (we-ha.com 2021 "Whole Foods building in West Hartford sells", two views over the lot; TripAdvisor and
// Patch photos of the entrance, via Bing): a broad dark-grey shingle roof sweeping down to low eaves over the shop
// front, broken by gables: a big one over the entrance (beige panelled siding, white trim, green WHOLE FOODS MARKET
// letters, a white cupola with a fish weathervane on its ridge) and smaller white-trimmed gables either side. Below,
// a porch on brick piers with cream stone caps, glass shopfronts, brick walls.
// (A widely shared Flickr "Whole Foods Market (West Hartford)" photo with a big surface lot and a cream gabled pavilion
// shows a different store and was not used.)
// LiDAR (2016): flat roof behind at -0.6 m (lot -8.6, ~8 m up), brick parapets 1.9 m along the west and south sides,
// the cupola ~5.0 m over the entrance projection at x ~237.
import { makeCD } from './center-d-kit.js';

const BRICK = '#8a4535', SHINGLE = '#4d4b52', SIDING = '#c9bfa8', TRIM = '#f1ede4', GREEN = '#2e6a4f', GLASS = '#333b45',
  ROOF = '#d6d3cc', STONE = '#d9cdb3';

export default function wholeFoods(ctx) {
  const K = makeCD(ctx), { Y, foot, ring } = K;
  const g = -8.65, yR = Y(-0.6), yF = Y(1.9), ye = Y(g + 4.6), yG = Y(g);
  K.prism(ring, foot, yR, BRICK); K.cap(ring, yR + 0.02, ROOF, 0.3);
  const E = K.edges(ring);
  const T = (e, s, y, d) => { const [x, z] = e.at(s, d); return [x, y, z]; };

  // a gable on the front: siding triangle, white rakes, shingle slopes running back into the main roof
  function gable(e, c, w, yp, dd, back, sign = false) {
    const h = w / 2, ov = 0.5;
    e.box(c - h, c + h, ye - 0.1, ye + 0.35, -back, dd + 0.15, TRIM);                 // the eave beam across
    K.tri(T(e, c - h, ye + 0.35, dd), T(e, c + h, ye + 0.35, dd), T(e, c, yp, dd), SIDING, [e.nx, 0, e.nz]);
    for (let y = ye + 0.8; y < yp - 0.6; y += 0.55) {                                  // siding courses
      const k = 1 - (y - ye - 0.35) / (yp - ye - 0.35);
      e.box(c - h * k + 0.1, c + h * k - 0.1, y, y + 0.05, dd - 0.05, dd + 0.04, '#b2a890');
    }
    for (const sd of [-1, 1]) {
      K.quad(T(e, c, yp + 0.3, dd + ov), T(e, c + sd * (h + ov), ye + 0.1, dd + ov), T(e, c + sd * (h + ov), ye + 0.1, -back), T(e, c, yp + 0.3, -back), SHINGLE, [sd * e.ux, 1, sd * e.uz]);
      K.quad(T(e, c, yp + 0.3, dd + ov + 0.02), T(e, c + sd * (h + ov), ye + 0.1, dd + ov + 0.02), T(e, c + sd * (h + ov), ye - 0.25, dd + ov + 0.02), T(e, c, yp - 0.05, dd + ov + 0.02), TRIM, [e.nx, 0, e.nz]);
    }
    if (sign) {                                                                         // WHOLE / FOODS / MARKET
      const y0 = ye + (yp - ye) * 0.25;
      e.box(c - 2.4, c + 2.4, y0, y0 + 0.45, dd, dd + 0.1, GREEN);
      for (const [row, n, wl] of [[1, 5, 0.62], [2, 5, 0.62]]) for (let i = 0; i < n; i++) {
        const s = c - (n * (wl + 0.12)) / 2 + i * (wl + 0.12);
        e.box(s, s + wl, y0 + 0.6 + (2 - row) * 0.95, y0 + 1.4 + (2 - row) * 0.95, dd, dd + 0.12, GREEN);
      }
    }
  }

  for (const e of E) {
    if (e.len < 1) continue;
    const gl = Math.min(ctx.heightAt(e.ax, e.az), ctx.heightAt(e.bx, e.bz));
    e.band(foot, Y(gl + 0.5), 0.06, STONE, 0.06);
    if (e.nz < -0.85) {
      // the shop front under the sweeping roof
      e.box(-0.1, e.len + 0.1, yG + 3.6, ye, -0.3, 0.05, BRICK);
      if (e.len > 6) {
        e.plane(0.8, e.len - 0.8, yG + 0.5, yG + 3.3, 0.03, GLASS);
        e.bays(0.5, e.len - 0.5, 5.2, c => e.box(c - 0.06, c + 0.06, yG + 0.5, yG + 3.3, 0, 0.08, '#4a4440'));
        const n = Math.max(1, Math.round(e.len / 7.5)), bw = e.len / n;
        for (let i = 0; i <= n; i++) {                                                   // brick porch piers, stone caps
          const s = Math.min(e.len - 0.5, Math.max(0.5, bw * i));
          e.box(s - 0.5, s + 0.5, yG, yG + 2.5, 1.6, 2.6, BRICK);
          e.box(s - 0.45, s + 0.45, yG + 2.5, ye - 0.2, 1.65, 2.55, STONE);
          e.box(s - 0.6, s + 0.6, yG + 2.3, yG + 2.55, 1.5, 2.7, STONE);
        }
      }
      // the roof: from low eaves 2.8 m out over the porch up to the flat roof line
      const over = e.len > 6 ? 0.4 : 0.05;
      K.quad(T(e, -over, ye, 3.0), T(e, e.len + over, ye, 3.0), T(e, e.len + over, yR + 0.4, -5.5), T(e, -over, yR + 0.4, -5.5), SHINGLE, [e.nx, 1, e.nz]);
      K.quad(T(e, -over, ye - 0.3, 3.0), T(e, e.len + over, ye - 0.3, 3.0), T(e, e.len + over, ye, 3.0), T(e, -over, ye, 3.0), TRIM, [e.nx, 0, e.nz]);
      K.quad(T(e, -over, ye - 0.3, 3.0), T(e, e.len + over, ye - 0.3, 3.0), T(e, e.len + over, ye - 0.3, 0), T(e, -over, ye - 0.3, 0), '#6a645e', [0, -1, 0]);
    } else {
      // brick parapet walls on Raymond Road (west) and the south, cream coping, blind panels and a few windows
      const top = (e.nx < -0.7 || e.nz > 0.7) ? yF : yR;
      if (top > yR) e.box(-0.1, e.len + 0.1, yR, top, -0.3, 0.02, BRICK);
      e.box(-0.2, e.len + 0.2, top - 0.1, top + 0.25, -0.3, 0.25, STONE);
      e.box(-0.1, e.len + 0.1, Y(gl + 3.9), Y(gl + 4.2), -0.2, 0.08, STONE);
      if (e.len > 8) {
        const n = Math.max(1, Math.round(e.len / 7)), bw = e.len / n;
        for (let i = 0; i <= n; i++) e.box(bw * i - 0.45, bw * i + 0.45, Y(gl), top - 0.1, -0.2, 0.2, BRICK);
        e.bays(0, e.len, 7, c => { e.plane(c - 1.8, c + 1.8, Y(gl + 1.0), Y(gl + 3.4), 0.03, GLASS); e.box(c - 2.0, c + 2.0, Y(gl + 4.6), top - 0.8, -0.1, 0.06, '#7d3d30'); });
      }
    }
  }
  // The Raymond Road Street View capture shows a fenced outdoor seating strip along the long west
  // storefront: three muted teal umbrellas over dark cafe tables, with a black metal rail by the walk.
  // Keep the furniture simple and low-poly; it is a streetscape detail rather than an image texture.
  const westFront = E.find(e => e.nx < -0.85 && e.len > 50);
  if (westFront) {
    const patioY = yG + 0.08;
    westFront.box(11, westFront.len - 10, patioY, patioY + 0.08, 5.0, 5.12, '#24272a'); // low rail sill
    for (let s = 11; s <= westFront.len - 10; s += 1.8) {
      westFront.box(s - 0.035, s + 0.035, patioY, patioY + 1.05, 4.96, 5.12, '#24272a');
    }
    westFront.box(11, westFront.len - 10, patioY + 0.98, patioY + 1.06, 4.96, 5.12, '#24272a'); // top rail
    for (const s of [19, 29, 39]) {
      const [x, z] = westFront.at(s, 3.0);
      K.cyl(x, z, 0.045, 0.045, patioY, patioY + 0.7, '#343438', 8); // table pedestal
      K.cyl(x, z, 0.56, 0.56, patioY + 0.66, patioY + 0.76, '#554a40', 12); // round table
      K.cyl(x, z, 0.035, 0.035, patioY + 0.74, patioY + 2.45, '#343438', 8); // umbrella pole
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3, col = k % 2 ? '#4c817c' : '#598f89';
        K.cyl(x, z, 1.02, 0.16, patioY + 2.3, patioY + 2.62, col, 3, false, a, Math.PI / 3);
      }
      for (const ds of [-0.9, 0.9]) {
        const [cx, cz] = westFront.at(s + ds, 3.1);
        K.box(cx, patioY + 0.03, cz, 0.46, 0.08, 0.46, '#37383b'); // chair seat
        K.box(cx, patioY + 0.12, cz - 0.2, 0.46, 0.58, 0.08, '#37383b'); // chair back
        for (const dx of [-0.17, 0.17]) K.box(cx + dx, patioY + 0.12, cz, 0.045, 0.4, 0.045, '#37383b');
      }
    }
  }
  // the gables over the front: big one over the entrance projection, smaller ones along the roof
  const north = E.filter(e => e.nz < -0.85 && e.len > 6);
  const entr = north.reduce((a, e) => (Math.abs(e.ax - 235) < Math.abs(a.ax - 235) ? e : a));
  for (const e of north) {
    if (e === entr) gable(e, e.len / 2, 12.5, Y(g + 11.6), 3.05, 9, true);
    else if (e.len > 25) { gable(e, e.len * 0.32, 7, Y(g + 8.4), 3.05, 6); gable(e, e.len * 0.78, 7, Y(g + 8.4), 3.05, 6); }
    else gable(e, e.len * 0.45, 6.5, Y(g + 8.2), 3.05, 6);
  }
  // cupola with the fish weathervane on the big gable's ridge
  {
    const [x, z] = entr.at(entr.len / 2, -4.5), ry = Math.atan2(entr.ux, entr.uz), y0 = Y(g + 10.2);
    K.box(x, y0, z, 2.2, 1.8, 2.2, TRIM, ry);
    for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) K.box(x + a * 1.11, y0 + 0.5, z + b * 1.11, a ? 0.04 : 1.2, 0.8, b ? 0.04 : 1.2, '#59636b', ry);
    K.add(new K.THREE.ConeGeometry(1.75, 1.3, 4).rotateY(Math.PI / 4 + ry).translate(x, y0 + 2.45, z), SHINGLE);
    K.box(x, y0 + 3.1, z, 0.06, 0.9, 0.06, '#3a3a3a');
    K.box(x, y0 + 3.85, z, 1.1, 0.28, 0.06, '#9aa3a6', ry);
  }
  // rooftop units on the flat roof
  for (const [x, z] of [[250, 75], [262, 62], [270, 85], [244, 95], [256, 100]]) K.box(x, yR, z, 3, 1.4, 2.4, '#a9a6a0');
  return K.mesh();
}
