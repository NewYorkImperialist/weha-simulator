// landmarks/center-a-max-block.js: 962-966 Farmington Avenue (OSM w59651244), the one-storey block on the northwest
// corner of Farmington and North Main, behind the Veterans Memorial green: M&T Bank on the green, then Max's Oyster Bar
// (964) and Chipotle (966).
//
// From photos (Max's Oyster Bar exterior, ctvisit.com / Max Restaurant Group) and the Esri aerial: a long single storey
// of brown-red brick with a flat white roof, a smooth cream stucco sign band over the shopfronts (Max's has a gently
// arched one with its name in red letters over a long red awning), dark green steel shopfronts with French doors on a
// granite sill, and a plain brick parapet. LiDAR (USGS 2016): roof 5.5 m, parapets and plant to 6.3 m.
import { makeCenterKit, CA, board, letters } from './center-a-kit.js';

export default function maxBlock(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 5.9, SB0 = 3.35, SB1 = 4.55;           // parapet top, stucco sign band
  const E = kit.edges();
  const eFarm = kit.edgeNear(-66.2, -42.2, E), eEast = kit.edgeNear(-48.1, -65.5, E), eWest = kit.edgeNear(-95.6, -46.8, E);

  kit.prism(ring, foot, H, CA.brick);
  kit.cap(ring, H + 0.01, CA.roofLight, 0.3);     // white membrane roof (aerial)
  for (const e of E) e.box(-0.15, e.len + 0.15, H - 0.05, H + 0.18, -0.35, 0.12, CA.castStone); // coping

  const front = (e, s0, s1, { frame = CA.green, band = CA.cream, text = CA.awnRed, awn = null, arched = false, doors = [] } = {}) => {
    e.box(s0, s1, foot, 0.35, -0.3, 0.16, '#a8a29a');                        // granite sill
    e.plane(s0 + 0.1, s1 - 0.1, 0.35, SB0 - 0.15, 0.06, CA.shopGlass);
    const n = Math.max(2, Math.round((s1 - s0) / 1.5));
    for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; e.box(s - 0.07, s + 0.07, 0.35, SB0, 0, 0.12, frame); }
    e.box(s0, s1, SB0 - 0.9, SB0 - 0.78, 0, 0.12, frame);                    // transom bar
    e.box(s0, s1, SB0 - 0.15, SB0, 0, 0.14, frame);
    doors.forEach(d => e.plane(d - 0.55, d + 0.55, 0.35, 2.5, 0.13, '#33463c'));
    // the stucco sign band (Max's: arched)
    if (arched) kit.onWall(e, [[s0, SB0], [s1, SB0], [s1, SB1 - 0.2], [(s0 + s1) / 2, SB1 + 0.25], [s0, SB1 - 0.2]], 0, 0.1, band);
    else e.box(s0, s1, SB0, SB1, -0.2, 0.1, band);
    letters(e, s0 + (s1 - s0) * 0.18, s1 - (s1 - s0) * 0.18, SB0 + 0.35, SB0 + 0.8, 0.14, text);
    if (awn) {
      e.box(s0 + 0.1, s1 - 0.1, SB0 - 0.2, SB0 - 0.05, 0, 1.6, awn, 0.3);
      e.box(s0 + 0.1, s1 - 0.1, SB0 - 0.75, SB0 - 0.25, 1.5, 1.58, awn);
    }
  };

  for (const e of E) {
    const L = e.len;
    if (e === eFarm) {
      // east to west: M&T Bank, a small shop, Max's Oyster Bar, Chipotle
      front(e, 0.9, 12.6, { frame: CA.dark, band: '#e8e2d2', text: '#2f6a3e', doors: [10.8] });
      front(e, 13.6, 24.6, { frame: CA.dark, band: CA.cream, text: CA.signDark, awn: CA.awnTan, doors: [14.6] });
      front(e, 25.6, 39.8, { frame: CA.green, band: CA.cream, text: '#c8342a', awn: CA.awnRed, arched: true, doors: [28.5, 35.8] });
      front(e, 40.8, L - 0.9, { frame: CA.dark, band: '#d9cdb6', text: '#6b2a1e', doors: [L - 2.4] });
      // brick piers between shops
      for (const s of [0.4, 13.1, 25.1, 40.3, L - 0.4]) e.box(s - 0.5, s + 0.5, 0, H - 0.4, -0.2, 0.22, CA.brick);
      e.box(-0.1, L + 0.1, SB1 + 0.3, SB1 + 0.45, -0.2, 0.16, CA.castStone);  // a thin stone string course

      // The 966 Farmington Street View shows Max's outdoor dining set between its red awning and the curb. Model a
      // compact row of cafe tables and two-tone low umbrellas on the frontage apron, leaving the restaurant doors clear.
      for (const s of [28.0, 33.0, 38.0]) {
        const [x, z] = e.at(s, 3.15);
        kit.cyl(x, z, 0.045, 0.045, 0.05, 0.72, '#343438', 8); // table pedestal
        kit.cyl(x, z, 0.58, 0.58, 0.68, 0.78, '#554a40', 12); // round cafe table
        kit.cyl(x, z, 0.035, 0.035, 0.76, 2.35, '#343438', 8); // umbrella pole
        for (let k = 0; k < 6; k++) {
          const a = k * Math.PI / 3, col = k % 2 ? '#3d3432' : '#672e2b';
          kit.cyl(x, z, 1.02, 0.16, 2.28, 2.66, col, 3, false, a, Math.PI / 3);
        }
        for (const ds of [-0.9, 0.9]) {
          const [cx, cz] = e.at(s + ds, 3.35);
          kit.box(cx, 0.05, cz, 0.46, 0.08, 0.46, '#37383b'); // chair seat
          kit.box(cx, 0.13, cz - 0.2, 0.46, 0.58, 0.08, '#37383b'); // chair back
          for (const dx of [-0.17, 0.17]) kit.box(cx + dx, 0.13, cz, 0.045, 0.4, 0.045, '#37383b');
        }
      }
    } else if (e === eEast) {
      // the bank's face on the Veterans Memorial green: entrance, ATM, three tall windows
      front(e, 1.2, L - 1.2, { frame: CA.dark, band: '#e8e2d2', text: '#2f6a3e', doors: [L - 4] });
      for (const s of [0.6, L / 3, (2 * L) / 3, L - 0.6]) e.box(s - 0.5, s + 0.5, 0, H - 0.4, -0.2, 0.22, CA.brick);
      e.box(L - 6.2, L - 5.4, 1.0, 2.0, 0, 0.32, '#3a3f45');                    // ATM
      board(e, L - 7.2, L - 4.4, 2.15, 2.5, 0.3, '#2f6a3e');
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
