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
// Google Street View (Sep 2024, visual reference only): the upper storey is red brick with buff-brick arches and a flat
// buff fascia (no roof visible from the street); the shop band reads WB / WESTFIELD BANK and sparrow over orange awnings.
import { CB, centerKit, frontEdge, nearVertex, plainFace } from './center-b-kit.js';
import { makeDress, text, textWidth } from './sign-text.js';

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
  // shop storey (Street View Sep 2024): a cream sign band over buff piers. Westfield Bank by the glass corner (red WB tile,
  // black letters, orange awnings lettered WESTFIELD BANK), then Sparrow (black frames, black letters, orange awnings,
  // a patio of tables, heaters and tall planters).
  const D = makeDress(ctx, kit), OR = '#e0612f', BK = '#1e1e20';
  D.shopRow(eF, 0.3, s1 - 0.3, [
    { w: 1.1, name: 'WESTFIELD BANK', board: null, col: BK, h: 0.36, awn: OR, awnName: 'WESTFIELD BANK', door: 'c', bulk: CB.brickRed },
    { w: 1.0, name: 'SPARROW', board: null, col: BK, h: 0.46, awn: OR, frame: BK, door: 'l', bulk: BK },
  ], { SH: GF, foot, B0: GF - 0.85, B1: GF - 0.15, band: CB.cream, pier: null, piers: 0.8 });
  {
    const hi = s1 - 0.3, wLo = hi - (s1 - 0.6) * 1.1 / 2.1;          // the bank's share, as shopRow splits it
    for (const s of [0.3, wLo, hi]) eF.box(s - 0.4, s + 0.4, 0.3, GF - 0.95, -0.2, 0.2, CB.buffBrick);
    const sW = (wLo + hi) / 2 + textWidth('WESTFIELD BANK', 0.36) / 2 + 0.55;   // the WB tile left of the bank's name
    eF.box(sW - 0.3, sW + 0.3, GF - 0.78, GF - 0.18, 0.14, 0.24, '#b3262b');
    text(eF, sW, GF - 0.66, 'WB', { h: 0.32, col: '#f4f1ea', d: 0.3, w: 0.46 });
    // Sparrow's patio on the west part: tables, three heaters, planters
    D.cafeRow(eF, 1.6, wLo - 1.2, 2.3, { chairs: 2, top: '#3a3a3e', step: 2.6 });
    for (const sh of [2.6, wLo * 0.5, wLo - 2.4]) { const [x, z] = eF.at(sh, 3.6), y = D.gy(x, z); kit.cyl(x, z, 0.06, 0.06, y, y + 2.1, '#6a6b6e', 6); kit.cyl(x, z, 0.38, 0.05, y + 2.1, y + 2.4, '#6a6b6e', 8); }
    for (let sh = 1.0; sh < wLo; sh += 2.2) { const [x, z] = eF.at(sh, 4.3); D.planter(x, z, { w: 0.7, h: 0.8, box: BK, green: '#4f6b3a', flower: '#d0569a', tall: 0.5 }); }
  }
  // upper storey: red brick, a buff band of recessed panels, then tall round-arched windows between buff piers
  const yA = GF + 0.7, yS = H - 0.9;
  eF.box(-0.1, s1, GF + 0.35, GF + 1.05, -0.3, 0.08, CB.buffBrick);
  // Street View: a close row of narrow round-arched windows, one per ~2.5 m, each in a buff-brick arch
  eF.bays(0.3, s1 - 0.3, 2.5, (c, bw, _i) => {
    const ww = Math.min(1.7, bw * 0.66);
    eF.box(c - 0.45, c + 0.45, GF + 0.45, GF + 0.95, 0.08, 0.1, CB.brickRed);  // red panels in the buff band
    eF.plane(c - ww / 2, c + ww / 2, yA, yS, 0.09, CB.glassUp);
    eF.arch(c, ww, yS, yS, 0.09, CB.glassUp, 10);
    eF.arch(c, ww + 0.4, yS, yS, 0.03, CB.buffBrick, 10);                      // buff-brick arch
    eF.box(c - ww / 2 - 0.1, c + ww / 2 + 0.1, yA - 0.15, yA, -0.1, 0.14, CB.cream); // sill
    eF.box(c + bw / 2 - 0.2, c + bw / 2 + 0.2, GF + 1.05, H - 0.3, -0.2, 0.12, CB.buffBrick); // pier
  });
  eF.box(-0.1, s1, H - 0.3, H + 0.15, -0.3, 0.25, CB.cream);         // coping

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
