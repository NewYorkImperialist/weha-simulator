// landmarks/center-b-977.js: 977 Farmington Avenue (OSM w59608439), south side of Farmington, east of the Tudor row
// at LaSalle Road. Westfield Bank's glass corner, Sparrow pizza bar and shops.
//
// Built 1935-37 as a one-storey row for Sage-Allen (Mylchreest & Reynolds), second storey added 1962, remodelled after
// 1990 (we-ha.com "From the West Hartford Archives: 977 Farmington Avenue to LaSalle Road", with a Google Street View
// of 971-977). From that view and we-ha.com's 2022 mural photo: two storeys; shopfronts with red awnings under a buff
// sign band; the upper storey is red brick with a row of tall round-arched windows between buff brick piers; the east
// corner is a two-storey glass curtain wall behind a free-standing brick column with a metal capital, a round white
// entrance canopy, and a buff-brick bay with a tall arched window; the long east wall on the driveway is white-painted
// brick carrying Corey Pane's "Greetings From West Hartford" mural (blue sky, robins, a postcard), 2022.
// LiDAR: flat roof at ~8.3 m, the corner parapet ~9.5-10 m.
import { CB, centerKit, frontEdge, nearVertex, plainFace } from './center-b-kit.js';

export default function centerB977(ctx) {
  const kit = centerKit(ctx), { ring, foot } = kit;
  const E = kit.edges(), eF = frontEdge(E, 'farmington') || E[nearVertex(ring, -178, 38)];
  const eE = E[(E.indexOf(eF) + 1) % E.length];                    // the driveway face (east), mural side
  const L = eF.len, GF = 4.3, H = 8.4, GLASS = 7.0;                 // shop storey, roof, glass corner width

  kit.prism(ring, foot, H, CB.brickRed);
  kit.cap(ring, H + 0.02, CB.roof);

  // ---- Farmington face ---------------------------------------------------------------------------------------------
  const s1 = L - GLASS;
  eF.box(-0.1, s1, foot, 0.4, -0.3, 0.1, '#8d8378');
  // shop storey: dark glass between buff piers, buff sign band, red awnings
  const shopAwning = [CB.awnBlue || '#3269a6', CB.awnBurg, CB.awnBlack, CB.awnTan];
  eF.bays(0.3, s1 - 0.3, 5.2, (c, bw, i) => {
    const w = bw - 0.9;
    eF.plane(c - w / 2, c + w / 2, 0.4, GF - 1.2, 0.04, CB.glass);
    // Shopfront mullions and door leafs keep the broad display glass from reading as one dark slab.
    for (const x of [c - w / 2 + 0.12, c + w / 2 - 0.12]) eF.box(x - 0.035, x + 0.035, 0.4, GF - 1.2, 0.08, 0.13, CB.dark);
    eF.box(c - w * 0.22, c - w * 0.03, 0.4, GF - 1.2, 0.09, 0.14, '#24272c');
    eF.box(c - w * 0.22, c - w * 0.03, 1.05, 1.12, 0.1, 0.15, CB.frame);
    eF.box(c - w / 2, c + w / 2, GF - 1.45, GF - 1.36, 0.08, 0.15, CB.dark);
    eF.box(c - w / 2, c + w / 2, GF - 1.2, GF - 1.05, 0, 0.1, CB.dark);
    kit.slope(eF, c - w / 2, c + w / 2, GF - 1.9, 1.5, GF - 1.15, 0.05, shopAwning[i % shopAwning.length]);
    eF.box(c - w / 2, c + w / 2, GF - 2.25, GF - 1.9, 1.42, 1.5, shopAwning[i % shopAwning.length]);
  });
  {
    const n = Math.max(1, Math.round((s1 - 0.6) / 5.2)), bw = (s1 - 0.6) / n;
    for (let i = 0; i <= n; i++) { const s = 0.3 + bw * i; eF.box(s - 0.4, s + 0.4, 0.3, GF, -0.2, 0.22, CB.buffBrick); }
  }
  eF.box(-0.1, s1, GF - 1.0, GF, -0.3, 0.26, CB.cream);              // buff sign band
  eF.bays(0.3, s1 - 0.3, 5.2, (c, bw, i) => { if (i % 2 === 0) eF.box(c - 1.3, c + 1.3, GF - 0.82, GF - 0.18, 0.26, 0.32, CB.sign); });
  // upper storey: red brick, a buff band of recessed panels, then tall round-arched windows between buff piers
  const yA = GF + 0.7, yS = H - 0.9;
  eF.box(-0.1, s1, GF + 0.35, GF + 1.05, -0.3, 0.08, CB.buffBrick);
  eF.bays(0.3, s1 - 0.3, 6.0, (c, bw, i) => {
    const ww = Math.min(2.55, bw * 0.54);
    eF.box(c - 0.65, c + 0.65, GF + 0.45, GF + 0.95, 0.08, 0.1, CB.brickRed);  // red panels in the buff band
    eF.plane(c - ww / 2, c + ww / 2, yA, yS, 0.04, CB.glassUp);
    eF.arch(c, ww, yS, yS, 0.04, CB.glassUp, 10);
    eF.arch(c, ww + 0.5, yS, yS, 0.02, CB.cream, 10);                          // pale stone arch surround
    // French-door glazing and a fanlight division echo the tall arched upper windows in the reference.
    eF.box(c - 0.035, c + 0.035, yA, yS + ww * 0.5, 0.07, 0.12, CB.frame);
    eF.box(c - ww * 0.42, c + ww * 0.42, yA + 1.05, yA + 1.12, 0.07, 0.12, CB.frame);
    eF.box(c - 0.62, c + 0.62, yA - 0.15, yA, -0.1, 0.14, CB.cream);          // sill
    // Shallow black Juliet rails make the upper openings read as doors, not opaque punched windows.
    const railY = yA + 0.35, railD = 0.56;
    eF.box(c - ww * 0.43, c + ww * 0.43, railY, railY + 0.07, railD, railD + 0.07, CB.dark);
    eF.box(c - ww * 0.43, c + ww * 0.43, railY + 0.62, railY + 0.7, railD, railD + 0.07, CB.dark);
    for (let k = -2; k <= 2; k++) { const rx = c + k * ww * 0.15; eF.box(rx - 0.025, rx + 0.025, railY + 0.07, railY + 0.62, railD + 0.02, railD + 0.05, CB.dark); }
    eF.box(c + bw / 2 - 0.2, c + bw / 2 + 0.2, GF + 1.05, H - 0.3, -0.2, 0.12, CB.buffBrick); // pier
  });
  eF.box(-0.1, s1, H - 0.3, H + 0.15, -0.3, 0.25, CB.cream);         // coping

  // The reference has a dark, steep mansard above the brick parapet, with three broad dormers.
  // Keep it as a handful of low-poly pieces so the long block adds little draw cost.
  kit.slope(eF, 0, s1, H + 0.12, 0.35, H + 1.95, -2.15, '#37363a', 0.22);
  eF.box(-0.1, s1, H + 0.02, H + 0.28, 0.1, 0.43, '#4b4849');         // dark eave fascia
  const dormerCount = Math.max(2, Math.round(s1 / 15));
  for (let i = 0; i < dormerCount; i++) {
    const c = (s1 * (i + 0.5)) / dormerCount, w = Math.min(3.1, s1 / dormerCount * 0.52);
    const y0 = H + 0.6, y1 = H + 1.55, d = -0.75;
    eF.box(c - w / 2, c + w / 2, y0, y1, d - 0.12, d + 0.08, '#3a393d');
    eF.box(c - w / 2 + 0.18, c + w / 2 - 0.18, y0 + 0.16, y1 - 0.12, d + 0.1, d + 0.15, CB.glassUp);
    eF.box(c - 0.04, c + 0.04, y0 + 0.16, y1 - 0.12, d + 0.16, d + 0.2, CB.frame);
    eF.box(c - w / 2 - 0.18, c + w / 2 + 0.18, y1, y1 + 0.16, d - 0.22, d + 0.24, '#4b4849');
  }

  // ---- the glass corner (Westfield Bank) -------------------------------------------------------------------------
  // The curtain wall is on the footprint line; the brick column and the deep fascia stand out in front of it (the
  // real glass is set back behind the column: same reading, without carving the footprint).
  {
    const a = s1, b = L, d = 0.04, G = '#3b4a5e', MU = '#7b8590';
    eF.plane(a + 0.3, b, 0.2, H - 0.6, d, G);
    for (let s = a + 1.4; s < b - 0.2; s += 1.25) eF.box(s - 0.05, s + 0.05, 0.2, H - 0.6, 0, 0.1, MU);
    for (const y of [2.9, GF + 0.1]) eF.box(a + 0.3, b, y, y + 0.12, 0, 0.1, MU);
    eF.box(a - 0.1, b + 0.1, H - 0.5, H + 0.8, -0.3, 1.9, CB.cream);     // the deep roof fascia over the corner
    eF.box(a - 0.1, b + 0.1, H - 0.75, H - 0.6, 0, 1.8, '#d9cdb5');       // its soffit
    eF.box(a - 0.25, a + 0.35, 0, H - 0.6, -0.3, 0.3, CB.buffBrick);      // buff jamb where the glass meets the row
    // the free-standing brick column at the corner, under the fascia, with its metal capital
    const cs = b - 0.6, cd = 1.0;
    eF.box(cs - 0.55, cs + 0.55, -0.4, H - 2.4, cd - 0.55, cd + 0.55, CB.brickRed);
    eF.box(cs - 0.68, cs + 0.68, H - 2.8, H - 2.4, cd - 0.68, cd + 0.68, CB.buffBrick);
    eF.box(cs - 0.09, cs + 0.09, H - 2.4, H - 0.75, cd - 0.09, cd + 0.09, '#6f8a86');
    eF.box(cs - 0.45, cs + 0.45, H - 1.0, H - 0.75, cd - 0.45, cd + 0.45, '#6f8a86');
  }
  // ---- the east face on the driveway: the round entrance canopy, the arched bay, then the mural wall ------------
  if (eE && eE.len > 8) {
    const e = eE;
    e.box(-0.1, e.len + 0.1, foot, 0.4, -0.3, 0.1, '#8d8378');
    // glass return for the first GLASS metres, the round white canopy over the door
    e.plane(0, GLASS - 1.4, 0.2, H - 0.6, 0.04, '#3b4a5e');
    for (let s = 1.25; s < GLASS - 1.4; s += 1.25) e.box(s - 0.05, s + 0.05, 0.2, H - 0.6, 0, 0.1, '#7b8590');
    e.box(-1.9, GLASS - 1.4, H - 0.5, H + 0.8, -0.3, 1.9, CB.cream);          // the fascia returns along the driveway
    e.box(GLASS - 1.4, GLASS + 3.5, foot, H + 0.6, -0.3, 0.12, CB.buffBrick);           // buff bay
    e.plane(GLASS - 0.2, GLASS + 2.3, GF + 0.6, H - 2.2, 0.15, CB.glassUp);
    e.arch(GLASS + 1.05, 2.5, H - 2.2, H - 2.2, 0.15, CB.glassUp, 10);
    e.box(GLASS - 0.4, GLASS + 2.5, GF + 0.3, GF + 0.6, 0, 0.3, CB.cream);
    e.plane(GLASS - 0.1, GLASS + 2.2, 0.2, 2.6, 0.15, CB.glass);
    kit.cyl(...e.at(3.4, 0.25), 1.15, 1.15, 2.7, 3.3, CB.white, 12, false, 0, Math.PI * 2);           // round white canopy
    kit.cyl(...e.at(3.4, 0.25), 1.05, 1.05, 0.05, 2.7, '#55657a', 12, true);                           // the glass vestibule
    // the mural: white-painted brick, a blue sky with drifting clouds, a postcard and two robins
    const m0 = GLASS + 3.6, m1 = e.len - 0.3;
    e.box(m0, m1, 0.4, H, -0.3, 0.04, CB.muralWhite);
    const blobs = [[0.10, 5.2, 7.6], [0.22, 1.5, 4.6], [0.33, 4.6, 7.9], [0.45, 0.8, 3.4], [0.52, 5.6, 7.4], [0.64, 2.2, 5.6], [0.78, 4.4, 7.8], [0.88, 1.0, 4.4]];
    for (const [f, y0, y1] of blobs) { const c = m0 + (m1 - m0) * f, w = 2.2 + (y1 - y0) * 0.5; e.plane(c - w / 2, c + w / 2, y0, y1, 0.06, CB.mural); }
    const pc = m0 + (m1 - m0) * 0.72;
    e.plane(pc - 1.8, pc + 1.8, 1.6, 5.4, 0.08, '#e49a4a');           // the "Greetings From" postcard
    e.plane(pc - 1.4, pc + 1.4, 2.4, 4.6, 0.1, '#c2603e');
    for (const [f, y] of [[0.4, 6.4], [0.55, 2.8]]) { const c = m0 + (m1 - m0) * f; e.plane(c - 0.5, c + 0.5, y, y + 0.8, 0.1, '#a5532e'); }
    // a few small square windows high up, as in the photo
    for (let k = 0; k < 5; k++) { const c = m0 + 1.5 + k * 2.6; if (c < m1 - 1) e.plane(c - 0.4, c + 0.4, 6.0, 7.2, 0.08, CB.glass); }
    e.box(-0.1, e.len + 0.1, H - 0.2, H + 0.15, -0.3, 0.18, '#8a8f96');  // metal coping
  }
  // ---- the other faces -------------------------------------------------------------------------------------------
  for (const e of E) { if (e === eF || e === eE || e.len < 3) continue; plainFace(e, H, { foot, coping: CB.cream }); }
  return kit.mesh();
}
