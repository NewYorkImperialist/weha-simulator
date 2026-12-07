// landmarks/center-d-delamar.js: the Delamar West Hartford hotel, 1 Memorial Road (OSM w556534659; 114 rooms, opened
// 2018, Smith Buckley Architects), at the east end of Blue Back Square.
//
// From photos (Smith Buckley Architects project page, Condé Nast Traveler review, Delamar's own site, via Bing): six
// storeys in two wings round an entrance court. A rusticated tan sandstone ground floor; four storeys of peach-tan
// render with darker tan pilaster strips and thin bands at each floor; dark bronze windows with muntins, some with
// Juliet balconies; a slate-grey metal mansard holding the sixth floor, with gabled dormers; over the entrance a flat
// glazed attic in place of the mansard and the name DELAMAR in dark letters; a steel-and-glass canopy at the door.
// Height: 24.8 m (6 storeys). The 2016 LiDAR predates it (it caught construction), so the heights are from the
// storey count and the photos.
// Center S stores pass 2026-12-06, Google Street View (May 2018, Aug 2022, Sep 2024; visual reference only, never a
// texture): DELAMAR in dark letters over the entrance; the entrance canopy is dark green steel and glass; Artisan, the
// hotel restaurant, holds the ground floor at the Memorial Rd corner behind black awnings (its name on the valances is
// placed from the hotel's site, not read off Street View).
import { makeCD } from './center-d-kit.js';
import { shopKit } from './center-j-kit.js';

const STUC = '#dbbc9a', PIL = '#c39e78', STONE = '#c7a77b', STONE2 = '#b38f63', BRONZE = '#3a3431', GLASS = '#3d4653',
  SLATE = '#55545d', TRIM = '#e9e0cf', ROOF = '#76727a';

export default function delamar(ctx) {
  const K = makeCD(ctx), { foot, ring } = K, J = shopKit(K, ctx);
  const GF = 5.0, FL = 3.3, yC = GF + 4 * FL + 0.5, yM = 24.0, yT = 25.0;     // cornice 18.7, mansard top 24.0
  K.prism(ring, foot, yC, STUC);
  K.hip(ring, yC + 0.45, yM, 2.6, SLATE, ROOF);
  const E = K.edges(ring);
  const court = E.find(e => Math.abs(e.ax - 250.6) < 1 && e.len > 15);          // (250.6,203.7)->(272.5,200.7), faces the court
  const floors = [0, 1, 2, 3].map(k => GF + k * FL);
  for (const e of E) {
    if (e.len < 1) continue;
    // ground floor: rusticated stone with course lines, tall windows and doors
    e.box(-0.15, e.len + 0.15, foot, GF, -0.3, 0.18, STONE);
    for (let y = 0.6; y < GF - 0.3; y += 0.62) e.box(-0.16, e.len + 0.16, y, y + 0.05, -0.3, 0.2, STONE2);
    e.box(-0.25, e.len + 0.25, GF - 0.35, GF + 0.1, -0.3, 0.32, TRIM);
    e.bays(0.8, e.len - 0.8, 4.4, c => { e.box(c - 1.45, c + 1.45, 0.3, 4.15, 0, 0.23, STONE2); e.plane(c - 1.3, c + 1.3, 0.4, 3.9, 0.24, GLASS); e.box(c - 1.45, c + 1.45, 3.9, 4.15, 0, 0.27, BRONZE); });
    // upper floors: windows, floor bands, pilaster strips every third bay
    const n = Math.max(1, Math.round((e.len - 0.6) / 3.6)), bw = (e.len - 0.6) / n;
    for (let i = 0; i < n; i++) {
      const c = 0.3 + bw * (i + 0.5);
      floors.forEach((y0, k) => {
        e.plane(c - 0.75, c + 0.75, y0 + 0.75, y0 + 2.65, 0.03, GLASS);
        e.box(c - 0.85, c + 0.85, y0 + 0.65, y0 + 0.75, -0.1, 0.1, BRONZE);
        e.box(c - 0.04, c + 0.04, y0 + 0.75, y0 + 2.65, 0, 0.07, BRONZE);
        e.box(c - 0.75, c + 0.75, y0 + 1.95, y0 + 2.0, 0, 0.07, BRONZE);
        if ((i + k) % 3 === 1) e.box(c - 0.9, c + 0.9, y0 + 0.75, y0 + 1.7, 0.1, 0.35, BRONZE);   // Juliet balcony rail
      });
    }
    for (let i = 0; i <= n; i += 3) { const s = 0.3 + bw * i; e.box(s - 0.45, s + 0.45, GF, yC - 0.6, -0.2, 0.14, PIL); }
    for (const y of floors.slice(1)) e.box(-0.05, e.len + 0.05, y - 0.08, y + 0.05, -0.2, 0.06, PIL);
    // cornice under the mansard
    e.box(-0.2, e.len + 0.2, yC - 0.6, yC, -0.3, 0.2, PIL);
    e.box(-0.45, e.len + 0.45, yC, yC + 0.45, -0.3, 0.5, TRIM);
    // dormers in the mansard (none where the glazed attic stands over the entrance)
    const skip = e === court ? [e.len / 2 - 7, e.len / 2 + 7] : null;
    for (let i = 0; i < n; i++) {
      const c = 0.3 + bw * (i + 0.5);
      if (c < 2.5 || c > e.len - 2.5 || (skip && c > skip[0] && c < skip[1])) continue;
      const y0 = yC + 0.5, y1 = y0 + 2.5, d0 = -0.55;
      e.box(c - 0.95, c + 0.95, y0, y1, -2.6, d0, STUC);
      e.plane(c - 0.6, c + 0.6, y0 + 0.3, y1 - 0.3, d0 + 0.02, GLASS);
      const T = (s, y, d) => { const [x, z] = e.at(s, d); return [x, y, z]; };
      K.tri(T(c - 1.1, y1, d0 + 0.08), T(c + 1.1, y1, d0 + 0.08), T(c, y1 + 1.0, d0 + 0.08), STUC, [e.nx, 0, e.nz]);
      for (const sd of [-1, 1]) K.quad(T(c, y1 + 1.1, d0 + 0.2), T(c + sd * 1.2, y1 - 0.05, d0 + 0.2), T(c + sd * 1.2, y1 - 0.05, -2.8), T(c, y1 + 1.1, -2.8), SLATE, [sd * e.ux, 1, sd * e.uz]);
    }
  }
  // the glazed attic and DELAMAR over the entrance (court side)
  {
    const e = court, c = e.len / 2, w = 13;
    e.box(c - w / 2, c + w / 2, yC - 0.6, yC + 1.6, -0.3, 0.4, STUC);                 // the parapet front rises
    e.box(c - w / 2 - 0.2, c + w / 2 + 0.2, yC + 1.6, yC + 1.9, -0.3, 0.55, TRIM);
    e.box(c - w / 2 + 0.6, c + w / 2 - 0.6, yC + 1.9, yT, -6, -1.2, GLASS);           // glass attic set back
    e.box(c - w / 2 + 0.3, c + w / 2 - 0.3, yT, yT + 0.35, -6.3, -0.9, BRONZE);
    for (let s = c - w / 2 + 1.6; s < c + w / 2 - 0.8; s += 1.6) e.box(s - 0.05, s + 0.05, yC + 1.9, yT, -1.25, -1.15, BRONZE);
    // the name: dark letter blocks on the parapet front
    J.text(e, c, yC + 0.55, 'DELAMAR', { h: 0.9, col: '#2c2a3a', d: 0.46, bold: 0.25 });
    // the entrance canopy: dark steel with glass, on two posts
    e.box(c - 4, c + 4, 4.0, 4.3, 0, 4.5, '#2f4a3c');
    e.box(c - 3.6, c + 3.6, 4.3, 4.35, 0.3, 4.2, '#7d8f9c');
    for (const sd of [-1, 1]) e.box(c + sd * 3.6 - 0.12, c + sd * 3.6 + 0.12, 0, 4.0, 4.1, 4.35, '#2f4a3c');
  }
  // Artisan at the Memorial Rd corner: black awnings over the ground-floor bays either side of the corner
  for (const e of E) {
    const west = Math.abs(e.ax - 272.5) < 1 && e.len > 30, north = Math.abs(e.ax - 268.0) < 1 && e.len > 15;
    if (!west && !north) continue;
    e.bays(0.8, e.len - 0.8, 4.4, (c, bw, i, n) => {
      if (west ? c < e.len - 14 : c > 13) return;
      J.awning(e, c - 1.45, c + 1.45, 4.17, { col: '#1f1f22', out: 1.1, drop: 0.45, val: 0.3, name: (west ? i === n - 2 : i === 1) ? 'ARTISAN' : null, nameCol: '#efe7d4' });
    });
  }
  return K.mesh();
}
