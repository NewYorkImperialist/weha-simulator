// landmarks/center-d-strip.js: the one-storey shop row at 13-17 South Main Street (OSM w59608436), west side of South
// Main between The Landmark apartments (11 S Main) and the lane to the Town Center.
//
// Shops (OSM POIs, north to south): Nero Kitchen and The Next Chapter books (13), Citizens Bank and Homewatch
// CareGivers (15), SIGHT and Kaoud Rugs (17).
// From photos (Bing image results of listing / shop photos, 15 S Main retail listing and Kaoud Rugs' own page) and the
// project's partial 2024 Street View capture at 24 S Main (pano b8Sed2mE2DJc_I41BiryZw): red-brick
// piers between big shop windows, a sign board over each shop (green Citizens, white Play It Again Sports at the time,
// black Kaoud Rugs), and above them a sloped false-mansard of grey horizontal siding, with a small white gable holding
// a round clock. LiDAR (2016): flat roof 4.9 m, the street front rises to 6.4 m (the mansard), rooftop units ~6 m.
import { makeCD } from './center-d-kit.js';

const BRICK = '#8f4a3a', SIDING = '#9a9a9a', TRIM = '#ece6da', GLASS = '#3b4552', DARK = '#2c2a2b', ROOF = '#6d6a6c', BASE = '#a68e78';
// sign boards along the front, north to south: [s0, s1, colour]
const SIGNS = [[1.5, 10, '#2e3138'], [10.5, 21, '#1f3550'], [21.5, 30.5, '#2f6b45'], [31, 38.5, '#efe9dc'], [39, 45, '#5a2f38'], [45.5, 51, '#1d1c1e']];

export default function strip(ctx) {
  const K = makeCD(ctx), { Y, foot, ring } = K;
  const g = 0.3, yR = Y(4.9), yM0 = Y(g + 3.95), yM1 = Y(6.4), SH = Y(g + 3.6);
  K.prism(ring, foot, yR, BRICK); K.cap(ring, yR + 0.02, ROOF, 0.2);
  const E = K.edges(ring);
  const front = E.reduce((a, e) => (e.len > a.len ? e : a)), south = E.find(e => e.nz > 0.9 && e.len > 20);
  for (const e of E) {
    if (e.len < 1) continue;
    e.band(foot, Y(g + 0.35), 0.06, BASE, 0.06);
    if (e !== front && e !== south) { e.box(-0.1, e.len + 0.1, yR - 0.3, yR + 0.25, -0.2, 0.15, '#7a6e66'); continue; }
    // shopfronts: brick piers, big glass, transom, sign board
    const signs = e === front ? SIGNS : [[1, 9, '#1d1c1e'], [9.5, e.len - 6, '#7b2f2c']];
    const piersAt = [0.0, ...signs.map(s => s[1] + 0.25), e.len];
    for (let i = 0; i + 1 < piersAt.length; i++) {
      const a = piersAt[i] + 0.45, b = piersAt[i + 1] - 0.45; if (b - a < 1) continue;
      e.plane(a, b, Y(g + 0.6), SH - 0.9, 0.03, GLASS);
      e.box(a, b, Y(g + 0.35), Y(g + 0.6), -0.1, 0.12, BRICK);                 // brick sill wall
      e.box(a, b, SH - 0.95, SH - 0.85, 0, 0.08, DARK);
      // The captured South Main frontage reads as separated display bays behind the sign band. Fine mullions and a
      // transom rail break each broad pane into storefront-scale glazing, matching the visible shop windows.
      for (const f of [0.25, 0.5, 0.75]) {
        const x = a + (b - a) * f;
        e.box(x - 0.035, x + 0.035, Y(g + 0.6), SH - 0.9, 0, 0.07, DARK);
      }
      e.box(a, b, SH - 1.45, SH - 1.37, 0, 0.08, DARK);
    }
    for (const s of piersAt) e.box(s - 0.45, s + 0.45, Y(g + 0.35), SH, -0.1, 0.22, BRICK);
    for (const [a, b, col] of signs) e.box(a, b, SH - 0.8, SH - 0.05, 0, 0.16, col);
    e.box(-0.2, e.len + 0.2, SH - 0.05, SH + 0.3, -0.2, 0.3, TRIM);              // trim over the sign band
    // the grey-sided false mansard, sloping back from the trim to the 6.4 m line
    const T = (s, y, d) => { const [x, z] = e.at(s, d); return [x, y, z]; };
    const over = 0.35;
    K.quad(T(-over, yM0, 0.3), T(e.len + over, yM0, 0.3), T(e.len + over, yM1, -0.7), T(-over, yM1, -0.7), SIDING, [e.nx, 1, e.nz]);
    K.quad(T(-over, yM1, -0.7), T(e.len + over, yM1, -0.7), T(e.len + over, yM1, -1.4), T(-over, yM1, -1.4), TRIM, [0, 1, 0]);
    for (let y = yM0 + 0.3; y < yM1 - 0.1; y += 0.45) {                         // siding courses (thin shadow lines)
      const t = (y - yM0) / (yM1 - yM0), d = 0.3 - t * 1.0;
      e.box(-over, e.len + over, y, y + 0.05, d - 0.06, d + 0.03, '#808082');
    }
    // the back of the mansard (seen from the roof side) and its end returns
    K.quad(T(-over, yR, -1.4), T(e.len + over, yR, -1.4), T(e.len + over, yM1, -1.4), T(-over, yM1, -1.4), SIDING, [-e.nx, 0, -e.nz]);
    if (e === front) {
      // the clock gable over the middle shop (15 S Main)
      const c = 26, w = 3.4, yb = yM0 + 0.6, yt = yM1 + 1.1;
      e.box(c - w / 2, c + w / 2, yb - 0.4, yM1, -0.8, 0.55, SIDING);
      for (const sd of [-1, 1]) e.box(c + sd * w / 2 - 0.12, c + sd * w / 2 + 0.12, yb - 0.4, yM1, -0.8, 0.6, TRIM);
      K.tri(T(c - w / 2 - 0.15, yM1, 0.58), T(c + w / 2 + 0.15, yM1, 0.58), T(c, yt, 0.58), SIDING, [e.nx, 0, e.nz]);
      for (const sd of [-1, 1]) K.quad(T(c, yt + 0.05, 0.7), T(c + sd * (w / 2 + 0.3), yM1 - 0.05, 0.7), T(c + sd * (w / 2 + 0.3), yM1 - 0.05, -1.2), T(c, yt + 0.05, -1.2), SIDING, [sd * e.ux, 1, sd * e.uz]);
      const [cx, cz] = e.at(c, 0.6);
      K.add(new K.THREE.CircleGeometry(0.75, 16).rotateY(Math.atan2(e.nx, e.nz)).translate(cx, yM0 + 1.35, cz), '#2f4a3a');
      const [ix, iz] = e.at(c, 0.63);
      K.add(new K.THREE.CircleGeometry(0.6, 16).rotateY(Math.atan2(e.nx, e.nz)).translate(ix, yM0 + 1.35, iz), '#f3efe4');
    }
  }
  // rooftop units
  for (const [x, z] of [[-45, 55], [-40, 66], [-43, 80], [-37, 90]]) K.box(x, yR, z, 2.2, 1.1, 2.2, '#a19f9a');
  return K.mesh();
}
