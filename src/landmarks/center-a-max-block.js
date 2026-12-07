// landmarks/center-a-max-block.js: 962-966 Farmington Avenue (OSM w59651244), the one-storey block on the northwest
// corner of Farmington and North Main, behind the Veterans Memorial green: Chase (960) on the green, then Ichiro Hibachi &
// Sushi, Max's Oyster Bar (964) and Chipotle (966).
// Tenants, signs, canopies and patios from Google Street View (Sep 2024, visual reference only; nothing used as a
// texture): Chase's green standing-seam canopy and pedimented porch, Ichiro's grey striped awning and red French doors,
// both patios with their rails, planters and umbrellas.
//
// From photos (Max's Oyster Bar exterior, ctvisit.com / Max Restaurant Group) and the Esri aerial: a long single storey
// of brown-red brick with a flat white roof, a smooth cream stucco sign band over the shopfronts (Max's has a gently
// arched one with its name in red letters over a long red awning), dark green steel shopfronts with French doors on a
// granite sill, and a plain brick parapet. LiDAR (USGS 2016): roof 5.5 m, parapets and plant to 6.3 m.
import { makeCenterKit, CA, board } from './center-a-kit.js';
import { makeDress, text } from './sign-text.js';

export default function maxBlock(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit, D = makeDress(ctx, kit);
  const H = 5.9, SB0 = 3.35, SB1 = 4.55;           // parapet top, stucco sign band
  const E = kit.edges();
  const eFarm = kit.edgeNear(-66.2, -42.2, E), eEast = kit.edgeNear(-48.1, -65.5, E), eWest = kit.edgeNear(-95.6, -46.8, E);

  kit.prism(ring, foot, H, CA.brick);
  kit.cap(ring, H + 0.01, CA.roofLight, 0.3);     // white membrane roof (aerial)
  for (const e of E) e.box(-0.15, e.len + 0.15, H - 0.05, H + 0.18, -0.35, 0.12, CA.castStone); // coping

  const front = (e, s0, s1, { frame = CA.green, band = CA.cream, name = '', col = CA.awnRed, th = 0.5, awn = null, arched = false, doors = [] } = {}) => {
    e.box(s0, s1, foot, 0.35, -0.3, 0.16, '#a8a29a');                        // granite sill
    e.plane(s0 + 0.1, s1 - 0.1, 0.35, SB0 - 0.15, 0.06, CA.shopGlass);
    const n = Math.max(2, Math.round((s1 - s0) / 1.5));
    for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; e.box(s - 0.07, s + 0.07, 0.35, SB0, 0, 0.12, frame); }
    e.box(s0, s1, SB0 - 0.9, SB0 - 0.78, 0, 0.12, frame);                    // transom bar
    e.box(s0, s1, SB0 - 0.15, SB0, 0, 0.14, frame);
    doors.forEach(d => e.plane(d - 0.55, d + 0.55, 0.35, 2.5, 0.13, '#33463c'));
    // the stucco sign band (Max's: arched)
    if (arched) kit.onWall(e, [[s0, SB0], [s1, SB0], [s1, SB1 - 0.2], [(s0 + s1) / 2, SB1 + 0.25], [s0, SB1 - 0.2]], 0, 0.1, band);
    else if (band) e.box(s0, s1, SB0, SB1, -0.2, 0.1, band);
    if (name) text(e, (s0 + s1) / 2, SB0 + 0.62 - th / 2 + 0.1, name, { h: th, col, d: 0.17, w: (s1 - s0) * 0.86 });
    if (awn) {
      e.box(s0 + 0.1, s1 - 0.1, SB0 - 0.2, SB0 - 0.05, 0, 1.6, awn, 0.3);
      e.box(s0 + 0.1, s1 - 0.1, SB0 - 0.75, SB0 - 0.25, 1.5, 1.58, awn);
    }
  };

  for (const e of E) {
    const L = e.len;
    if (e === eFarm) {
      // east to west (Street View, Sep 2024): Chase (960), Ichiro Hibachi & Sushi, Max's Oyster Bar, Chipotle (966)
      // Chase: no stucco band; white CHASE letters and the blue octagon on the brick over a green standing-seam canopy
      // with a pedimented porch over the doors (960 in the tympanum).
      front(e, 0.9, 12.6, { frame: '#d8d2c4', band: null, doors: [6.75] });
      D.slope(e, 0.9, 12.6, SB0 - 0.05, 1.15, SB0 + 0.55, 0.05, '#5f8f80', 0.1);
      for (let s2 = 1.2; s2 < 12.5; s2 += 0.5) D.slope(e, s2 - 0.025, s2 + 0.025, SB0 - 0.02, 1.15, SB0 + 0.57, 0.05, '#7aa898', 0.13);
      e.box(0.9, 12.6, SB0 - 0.3, SB0 - 0.05, 0.9, 1.2, '#d9cdb4');                      // the cornice the canopy sits on
      for (const s2 of [5.3, 8.2]) e.box(s2 - 0.18, s2 + 0.18, 0, SB0 - 0.3, 0.75, 1.1, '#d9cdb4'); // porch posts
      kit.pediment(e, 5.0, 8.5, SB0 - 0.05, 1.0, 1.0, 1.25, '#e6dcc4');
      text(e, 6.75, SB0 + 0.22, '960', { h: 0.2, col: CA.dark, d: 1.31 });
      text(e, 7.3, SB1 + 0.0, 'CHASE', { h: 0.62, col: '#f4f4f2', d: 0.08, bold: 0.22 });
      { // the octagon logo: four blue blocks round a white square
        const c0 = 4.1, y0 = SB1 + 0.31;
        for (const [ds, dy] of [[-0.17, 0.08], [0.17, -0.08], [0.08, 0.17], [-0.08, -0.17]]) e.box(c0 + ds - 0.15, c0 + ds + 0.15, y0 + dy - 0.15, y0 + dy + 0.15, 0.04, 0.1, '#1f5fae');
      }
      front(e, 13.6, 24.6, { frame: '#9a2a26', band: '#ece4cf', name: 'ICHIRO HIBACHI & SUSHI', col: '#1d1d1f', th: 0.42, doors: [16.0, 19.1, 22.2] });
      D.awning(e, 13.7, 24.5, SB0 - 0.1, { proj: 1.1, fall: 0.55, val: 0.22, color: '#9c9fa1', stripe: '#c9cbcc' });
      front(e, 25.6, 39.8, { frame: CA.green, band: CA.cream, name: "MAX'S OYSTER BAR", col: '#c8342a', th: 0.5, awn: CA.awnRed, arched: true, doors: [28.5, 35.8] });
      front(e, 40.8, L - 0.9, { frame: '#bfc2c4', band: '#e4ddcd', doors: [L - 6.5] });
      { // Chipotle: the red pepper tile and CHIPOTLE in white on a red panel, MEXICAN GRILL in brown after it
        const c = (40.8 + L - 0.9) / 2;
        e.box(c - 0.2, c + 3.4, SB0 + 0.3, SB0 + 0.95, 0.1, 0.16, '#a8231f');
        text(e, c + 1.6, SB0 + 0.45, 'CHIPOTLE', { h: 0.36, col: '#f4f1ea', d: 0.22, w: 3.1 });
        e.box(c + 3.55, c + 4.3, SB0 + 0.28, SB0 + 0.97, 0.1, 0.16, '#3a2a22');
        text(e, c - 1.6, SB0 + 0.5, 'MEXICAN GRILL', { h: 0.26, col: '#4a3526', d: 0.17, w: 2.8 });
      }
      // brick piers between shops
      for (const s of [0.4, 13.1, 25.1, 40.3, L - 0.4]) e.box(s - 0.5, s + 0.5, 0, H - 0.4, -0.2, 0.22, CA.brick);
      e.box(-0.1, L + 0.1, SB1 + 0.3, SB1 + 0.45, -0.2, 0.16, CA.castStone);  // a thin stone string course

      // Patios on the frontage apron (Street View, Sep 2024): Max's behind a low white rail with flower boxes and
      // black market umbrellas; Ichiro's behind a black rail with black, blue and yellow umbrellas.
      const pat = (sA, sB, umbs, railCol, flower) => {
        D.rail(e, sA, sB, 3.6, { col: railCol, h: 0.9 });
        if (flower) D.trough(e, sA + 0.2, sB - 0.2, 3.95, { h: 0.45, wd: 0.45, box: '#f0ece4', flower });
        let k = 0;
        for (let s2 = sA + 1.3; s2 < sB - 0.8; s2 += 2.6, k++) { const [x, z] = e.at(s2, 2.2); D.cafe(x, z, { chairs: 3, umbrella: umbs[k % umbs.length] }); }
      };
      pat(26.0, 39.6, ['#262628'], '#f0ece4', '#d9608a');
      pat(13.8, 24.4, ['#262628', '#2f55a4', '#262628', '#e4c43a'], '#2a2a2e', null);
    } else if (e === eEast) {
      // the bank's face on the Veterans Memorial green: CHASE on the brick, entrance, ATM, three tall windows
      front(e, 1.2, L - 1.2, { frame: '#d8d2c4', band: null, doors: [L - 4] });
      text(e, L / 2, SB0 + 0.4, 'CHASE', { h: 0.55, col: '#f4f4f2', d: 0.08, bold: 0.22 });
      for (const s of [0.6, L / 3, (2 * L) / 3, L - 0.6]) e.box(s - 0.5, s + 0.5, 0, H - 0.4, -0.2, 0.22, CA.brick);
      e.box(L - 6.2, L - 5.4, 1.0, 2.0, 0, 0.32, '#3a3f45');                    // ATM
      board(e, L - 7.2, L - 4.4, 2.15, 2.5, 0.3, '#1f5fae');
    } else {
      // rear / sides: service doors, a few high windows
      e.box(-0.1, L + 0.1, foot, 0.35, -0.3, 0.1, CA.castStone);
      e.bays(2, L - 2, 9, (c, bw, i) => { if (i % 2) e.plane(c - 0.55, c + 0.55, 0, 2.3, 0.04, '#4d4a48'); else e.plane(c - 0.8, c + 0.8, 2.2, 3.2, 0.04, CA.glass); });
    }
  }
  // rooftop plant (white roof with a few units, aerial)
  const c = kit.ring.reduce((a, p) => [a[0] + p[0] / kit.ring.length, a[1] + p[1] / kit.ring.length], [0, 0]);
  kit.box(c[0] - 4, H, c[1] + 2, 3.2, 1.3, 2.2, '#c9c6c0', 0.38);
  kit.box(c[0] + 6, H, c[1] - 3, 2.4, 1.1, 1.8, '#c9c6c0', 0.38);
  return kit.mesh();
}
