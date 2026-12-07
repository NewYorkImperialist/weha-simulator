// landmarks/center-c-byline.js: The Byline, 920 Farmington Avenue (OSM w1381991551): 48 apartments over ~10,000 sq ft
// of ground-floor commercial space, built 2021-23 on the site of 920-924 Farmington (a one-storey brick office and a
// Tudor-trimmed mansard block, both seen in a Hartford Courant photo before demolition). The 2016 LiDAR shows the old
// buildings, so the massing comes from the photos.
//
// From the building's own exterior photo (thebylineweha.com, 2025) and the 920 entrance photo: five storeys, about
// 19 m: a tall glazed shop storey with white piers under a white fascia band, then four apartment floors in bays of
// charcoal brick, wood-look cladding and big white-framed windows; a slim charcoal-brick corner tower on the west end
// (with its circular B mark), and a flat roof whose east half cantilevers out as a thin white canopy with a
// wood soffit. Flat dark membrane roof (2023+ aerial). Stores pass 2026-12-06 (Google Street View / Maps (Sep 2024 and 2025 captures, viewed 2026-12-06; visual reference only, not textures)): THE BYLINE stacked down the
// corner tower, the B mark set on its disc; the shops listed for lease (commercialsearch.com), no tenant found.
import { CC, makeCC, makeShop } from './center-c-kit.js';

export default function byline(ctx) {
  const C = makeCC(ctx), { kit } = C, foot = kit.foot;
  const WHITE = '#eeeae2', GREY = CC.greyBrick, WOOD = CC.wood, GLASS = '#3a4658', FRAME = '#25252a';
  const GF = 4.3, FL = 3.15, TOP = GF + 4 * FL + 0.6, PAR = TOP + 0.9;   // ~18.7 m to the parapet
  const ang = Math.atan2(-152.0 + 143.1, 232.8 - 201.6);
  const L = C.local(201.6, -143.1, ang);  // a along the Farmington front (west -> east), b out toward the street

  kit.prism(kit.ring, foot, TOP, WHITE);
  kit.cap(kit.ring, TOP + 0.02, '#4e4d52', 0.3);
  // parapet coping all round
  for (const E of kit.edges()) {
    if (E.len < 1) continue;
    E.box(-0.2, E.len + 0.2, TOP, PAR, -0.3, 0.12, WHITE);
  }
  // rooftop plant
  for (const [a, b] of [[12, -14], [18, -20], [24, -12], [16, -34]]) L.box(a - 1.4, a + 1.4, PAR - 0.6, PAR + 0.7, b - 1, b + 1, '#9a9893');

  // ---- the Farmington front (b = 0 line, footprint front is ~1.5 m proud between a 8.6 and 19.4: keep one plane)
  const FB = 1.75;  // front plane
  const E = L.faceA(-0.2, 32.6, FB, 1), S = v => E.S(v);
  const span = (a0, a1, y0, y1, d0, d1, col) => { const s0 = S(a0), s1 = S(a1); E.box(Math.min(s0, s1), Math.max(s0, s1), y0, y1, d0, d1, col); };
  const pane = (a0, a1, y0, y1, d, col) => { const s0 = S(a0), s1 = S(a1); E.plane(Math.min(s0, s1), Math.max(s0, s1), y0, y1, d, col); };
  L.box(0, 32.4, foot, TOP, -2, FB, WHITE);                       // bring the front out to one plane
  // ground floor: storefront glass between white piers, charcoal brick under the corner tower
  pane(3.4, 32.2, 0.15, GF - 1.0, 0.05, GLASS);
  for (const a of [3.3, 7.6, 14.8, 19.9, 26.2, 32.2]) span(a - 0.35, a + 0.35, foot, GF - 0.9, -0.1, 0.25, WHITE);
  for (const a of [4.4, 16.8, 27.0]) { span(a, a + 2.0, 0.0, 2.7, 0.06, 0.1, '#2d3440'); span(a + 0.98, a + 1.02, 0.0, 2.7, 0.06, 0.14, FRAME); span(a - 0.1, a + 2.1, 2.7, 2.82, 0.0, 0.16, FRAME); }
  for (let a = 4.2; a < 32; a += 1.6) span(a - 0.03, a + 0.03, 0.15, GF - 1.0, 0.05, 0.1, FRAME);
  span(3.3, 32.4, GF - 1.0, GF + 0.15, -0.1, 0.5, WHITE);          // the white fascia band over the shops
  // corner tower (west end): charcoal brick from the ground to ~16.4 m, a white cap that juts out
  span(-0.25, 3.3, foot, 16.4, -0.2, 0.32, GREY);
  L.box(-0.25, 0.2, foot, 16.4, -6, FB, GREY);
  span(-0.7, 3.5, 16.4, 17.2, -0.2, 0.6, WHITE);
  // upper floors: bays
  const floors = [0, 1, 2, 3].map(k => GF + 0.15 + k * FL);
  const bigWin = (a0, a1) => {
    for (const y of floors) {
      pane(a0, a1, y + 0.35, y + FL - 0.25, 0.06, GLASS);
      for (let k = 1; k < 3; k++) { const a = a0 + (a1 - a0) * k / 3; span(a - 0.05, a + 0.05, y + 0.35, y + FL - 0.25, 0.06, 0.13, FRAME); }
      span(a0, a1, y + 0.35 + (FL - 0.6) * 0.68, y + 0.43 + (FL - 0.6) * 0.68, 0.06, 0.13, FRAME);
      span(a0 - 0.05, a1 + 0.05, y + 0.25, y + 0.35, 0.0, 0.14, FRAME);
    }
  };
  const punched = (a0, a1, col, centres) => {
    span(a0, a1, GF + 0.15, TOP - 0.4, -0.1, 0.2, col);
    for (const y of floors) for (const c of centres) { pane(c - 1.0, c + 1.0, y + 0.8, y + 2.45, 0.22, GLASS); span(c - 1.05, c + 1.05, y + 0.75, y + 2.5, 0.2, 0.24, FRAME); span(c - 0.04, c + 0.04, y + 0.8, y + 2.45, 0.22, 0.27, FRAME); span(c - 1.0, c + 1.0, y + 1.85, y + 1.92, 0.22, 0.27, FRAME); }
  };
  bigWin(3.6, 7.3);
  span(7.3, 8.05, GF + 0.15, TOP + 0.3, -0.1, 0.3, WHITE);
  punched(8.05, 14.65, WOOD, [9.9, 12.8]);
  span(14.65, 15.3, GF + 0.15, TOP + 0.3, -0.1, 0.3, WHITE);
  bigWin(15.5, 19.8);
  span(19.85, 20.95, GF + 0.15, TOP + 1.2, -0.1, 0.55, WHITE);      // the tall pier that carries the canopy
  punched(20.95, 25.7, GREY, [23.3]);
  span(25.7, 26.3, GF + 0.15, TOP + 0.3, -0.1, 0.3, WHITE);
  bigWin(26.5, 32.0);
  // white spandrel bands between floors on the glazed bays
  for (const y of floors.slice(1)) for (const [a0, a1] of [[3.3, 7.3], [15.3, 19.85], [26.3, 32.4]]) span(a0, a1, y - 0.05, y + 0.35, -0.1, 0.18, WHITE);
  // Street View at 924 Farmington clearly shows the adjacent 920 Byline tower, its round B logo, and the 920
  // address on the shop fascia. Keep these as a handful of merged, low-poly sign pieces rather than photo texture.
  const logoS = S(1.48), logoY = 10.4;   // under the stacked name (metres above base; the tower top is at 16.4)
  C.disc(E, logoS, logoY, 0.59, 0.35, '#eeeae2', 16);
  C.disc(E, logoS, logoY, 0.50, 0.39, '#20262c', 16);
  // compact block B inside the circular mark (relative to the disc centre: the strokes used to be absolute heights)
  const Ly = v => logoY + (v - 11.9);
  span(1.39, 1.51, Ly(11.48), Ly(12.32), 0.44, 0.49, WHITE);
  for (const [y0, y1] of [[12.20, 12.32], [11.85, 11.97], [11.48, 11.60]]) span(1.46, 1.79, Ly(y0), Ly(y1), 0.44, 0.49, WHITE);
  span(1.70, 1.82, Ly(12.02), Ly(12.20), 0.44, 0.49, WHITE);
  span(1.70, 1.82, Ly(11.60), Ly(11.85), 0.44, 0.49, WHITE);
  // Street View (Sep 2024 / 2025): THE BYLINE in white, stacked down the charcoal corner tower above the B mark, and a
  // wood sign over the entrance walk on the west side. The shops: ~10,000 sq ft listed for lease (commercialsearch.com);
  // no tenant found by Dec 2026, so the glass stays empty with a FOR LEASE board (a guess).
  const SH = makeShop(ctx, C);
  [...'BYLINE'].forEach((ch, i) => SH.text(E, S(1.48), 14.9 - i * 0.62, ch, { h: 0.5, col: '#f4f2ec', d: 0.38 }));
  SH.text(E, S(1.48), 15.55, 'THE', { h: 0.3, col: '#f4f2ec', d: 0.38, w: 1.6 });
  SH.board(E, S(10.5), 0.9, 2.1, 1.6, [['FOR LEASE', 0.2, '#f4f2ec'], ['RETAIL', 0.2, '#f4f2ec']], { col: '#b8322c', d: 0.12, pad: 0.1 });
  // address in small raised strokes on the white fascia, centered over the west storefront
  const segs = {
    top: [0.10, 0.28, 0.45, 0.34], mid: [0.10, 0.00, 0.45, 0.06], bot: [0.10, -0.27, 0.45, -0.21],
    ul: [0.06, 0.07, 0.12, 0.27], ur: [0.43, 0.07, 0.49, 0.27],
    ll: [0.06, -0.20, 0.12, -0.01], lr: [0.43, -0.20, 0.49, -0.01],
  };
  const digits = { '9': ['top', 'ul', 'ur', 'mid', 'lr', 'bot'], '2': ['top', 'ur', 'mid', 'll', 'bot'], '0': ['top', 'ul', 'ur', 'll', 'lr', 'bot'] };
  const addressX = 5.0, addressY = GF - 0.38;
  [...'920'].forEach((digit, i) => {
    const x = addressX + i * 0.55;
    for (const key of digits[digit]) {
      const [x0, y0, x1, y1] = segs[key];
      span(x + x0, x + x1, addressY + y0, addressY + y1, 0.53, 0.57, '#424148');
    }
  });
  // the roof edge: a white fascia over the west half, the cantilevered canopy over the east half
  span(3.3, 20.0, TOP - 0.2, PAR + 0.2, -0.2, 0.75, WHITE);
  L.box(20.0, 35.2, PAR, PAR + 0.45, -9, FB + 1.6, WHITE);
  L.box(20.1, 35.1, PAR - 0.25, PAR, -8.9, FB + 1.5, '#a56c43');     // wood soffit
  L.box(20.4, 32.4, TOP - 1.4, TOP - 0.2, FB, FB + 0.25, WOOD);    // wood band under the soffit

  // ---- the other walls: charcoal brick piers between white-framed windows, a white ground-floor band
  for (const e of kit.edges()) {
    if (e.len < 4) continue;
    if (L.inv(e.ax, e.az)[1] > -1 && L.inv(e.bx, e.bz)[1] > -1) continue;   // the Farmington front, done above
    e.box(-0.1, e.len + 0.1, foot, 0.6, -0.2, 0.08, '#d9d4ca');
    e.box(-0.1, e.len + 0.1, GF - 0.9, GF + 0.15, -0.2, 0.2, WHITE);
    e.bays(0.6, e.len - 0.6, 6.4, (c, bw, i) => {
      if (i % 2 === 0) {
        e.box(c - bw / 2 + 0.3, c + bw / 2 - 0.3, GF + 0.15, TOP - 0.3, -0.1, 0.16, GREY);
        for (const y of floors) { e.plane(c - 0.95, c + 0.95, y + 0.8, y + 2.45, 0.18, GLASS); e.box(c - 1.0, c + 1.0, y + 0.72, y + 0.8, 0.1, 0.22, FRAME); }
      } else {
        for (const y of floors) { e.plane(c - bw / 2 + 0.6, c + bw / 2 - 0.6, y + 0.35, y + FL - 0.3, 0.05, GLASS); e.box(c - 0.05, c + 0.05, y + 0.35, y + FL - 0.3, 0.05, 0.12, FRAME); }
      }
      if (i % 3 === 1) e.plane(c - bw / 2 + 0.5, c + bw / 2 - 0.5, 0.3, GF - 1.1, 0.05, GLASS);
    });
  }
  return kit.mesh();
}
