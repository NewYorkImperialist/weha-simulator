// landmarks/center-b-central.js: The Central, 970-972 Farmington Avenue (OSM w88236361), north side of Farmington
// between Main Street and LaSalle Road.
//
// The Central Theater (1927-28), West Hartford's first movie house, closed 1977; Leonard Udolf rebuilt it in the 1980s
// as shops and offices (we-ha.com "From the West Hartford Archives: Central Theater"). Today (Google Street View
// reproduced there, Flickr 16427162176): two storeys of red brick with a grey slate mansard and big dormers on top, the
// old electric marquee over the entrance near the east end (black, "THE CENTRAL" in gilt, white trim), a fan-lit
// round-arched shopfront and arched French windows with iron balconies.
// Tenants and signs from Google Street View (Sep 2024, visual reference only): THE CENTRAL in gilt on the marquee,
// WeHa Candle Co., Aroma, Berkshire Hathaway HomeServices, Liberty Bank and El Santo (two arched bays).
// LiDAR (USGS CT 2016): the front block is a flat-topped mansard at 12-13 m; behind it the old auditorium has a low
// gabled roof, eaves ~8 m, ridge ~11 m, ridge running north-south along the middle.
import { CB, centerKit, frontEdge, plainFace } from './center-b-kit.js';
import { makeDress } from './sign-text.js';

export default function centerBCentral(ctx) {
  const kit = centerKit(ctx), { ring, foot } = kit, D = makeDress(ctx, kit);
  const E = kit.edges(), eF = frontEdge(E, 'farmington') || E.reduce((a, b) => (b.len > a.len ? b : a));
  const L = eF.len, GF = 4.4, H = 7.8, MT = 12.6, DEEP = 20;   // shop storey, brick top, mansard top, mansard depth

  kit.prism(ring, foot, H, CB.brick);
  kit.cap(ring, H + 0.02, CB.roof);

  // ---- the mansard block over the street front -----------------------------------------------------------------
  const blk = [eF.at(-0.15, 0.15), eF.at(L + 0.15, 0.15), eF.at(L + 0.15, -DEEP), eF.at(-0.15, -DEEP)];
  kit.prism(blk, H - 0.2, H + 0.25, CB.dark);                       // the dark cornice under the slate
  kit.hip(kit.insetRing(blk, -0.25), H + 0.25, MT, 1.4, CB.slate, CB.roof);
  // dormers along the front slope; their faces stand just proud of the slope's foot
  eF.bays(1.5, L - 1.5, 5.4, (c) => kit.dormer(eF, c, 2.7, H + 0.7, 2.9, -2.8, 0.05, { wall: CB.slate }));

  // ---- the old auditorium roof behind --------------------------------------------------------------------------
  kit.gableBlock(eF, 1.2, L - 1.2, -43, -DEEP + 0.2, H + 0.1, 11.0, CB.roof, CB.brick);

  // ---- the street face ---------------------------------------------------------------------------------------------
  const M0 = 2.6, M1 = 9.4;                                       // marquee span (s from the east end)
  eF.box(-0.2, L + 0.2, foot, 0.4, -0.3, 0.1, '#8d8378');          // granite base course
  eF.box(-0.2, L + 0.2, GF, GF + 0.35, -0.3, 0.12, '#c8b9a0');      // cast-stone sill band over the shops
  // shopfronts west of the marquee, east to west (Street View, Sep 2024): WeHa Candle Co. (arched), Aroma Body & Foot
  // Massage (black awning), Berkshire Hathaway HomeServices (burgundy awning), Liberty Bank (blue awning), then El
  // Santo's two arched bays (EL SANTO / TEQUILA & MEZCAL boards in the fanlights, blue-and-white umbrellas outside).
  const SHOPS = [
    { arch: true, board: '#f4f1ea', name: 'WEHA CANDLE CO.', col: '#2a2a2c' },
    { awn: '#1f1f22', name: 'AROMA', sub: 'BODY & FOOT MASSAGE' },
    { awn: '#6a2232', name: 'BERKSHIRE HATHAWAY', sub: 'HOMESERVICES' },
    { awn: '#22357a', name: 'LIBERTY' },
    { arch: true, board: '#1f1f22', name: 'TEQUILA & MEZCAL', col: '#f4f1ea' },
    { arch: true, board: '#1f1f22', name: 'EL SANTO', col: '#f4f1ea' },
  ];
  const nB = SHOPS.length, bw0 = (L - 0.4 - (M1 + 0.6)) / nB;
  SHOPS.forEach((sh, i) => {
    const c = M1 + 0.6 + bw0 * (i + 0.5), bw = bw0;
    const w = Math.min(4.2, bw - 1.4);
    if (!sh.arch) {                                                       // square-headed shopfront with a transom
      eF.plane(c - w / 2, c + w / 2, 0.35, GF - 0.5, 0.04, CB.glass);
      eF.box(c - w / 2, c + w / 2, GF - 1.35, GF - 1.22, 0, 0.1, CB.dark);
      eF.box(c - w / 2 - 0.15, c + w / 2 + 0.15, GF - 0.5, GF - 0.1, -0.1, 0.16, '#c8b9a0');
      for (const k of [-1, 1]) eF.box(c + k * w / 2 - 0.08, c + k * w / 2 + 0.08, 0.3, GF - 0.5, 0, 0.12, CB.dark);
      eF.box(c - w / 2 + 0.3, c - w / 2 + 1.3, 0.05, 2.4, 0.0, 0.14, CB.dark);
      // box awning with the name on its deep valance (yLow = GF - 1.5)
      D.awning(eF, c - w / 2 - 0.1, c + w / 2 + 0.1, GF - 0.6, { proj: 1.2, fall: 0.9, val: 0.5, color: sh.awn });
      const yv = GF - 1.5 - 0.5, dv = 1.2 + 0.08;
      if (sh.sub) {
        D.text(eF, c, yv + 0.22, sh.name, { h: 0.22, col: '#f4f1ea', d: dv, w: w - 0.2 });
        D.text(eF, c, yv + 0.06, sh.sub, { h: 0.11, col: '#f4f1ea', d: dv, w: w - 0.4 });
      } else D.text(eF, c, yv + 0.1, sh.name, { h: 0.3, col: '#f4f1ea', d: dv, w: w - 0.2 });
      return;
    }
    eF.plane(c - w / 2, c + w / 2, 0.35, GF - 1.6, 0.04, CB.glass);
    eF.box(c - w / 2, c + w / 2, GF - 1.6, GF - 1.45, 0, 0.1, CB.dark);
    eF.arch(c, w, GF - 1.45, GF - 1.45, 0.03, CB.glass, 10);
    // fanlight muntins and the brick arch ring
    for (const k of [-1, 0, 1]) eF.box(c + k * w * 0.22 - 0.04, c + k * w * 0.22 + 0.04, GF - 1.45, GF - 1.45 + (w / 2) * Math.cos(k * 0.45) * 0.95, 0.03, 0.08, CB.white);
    eF.arch(c, w + 0.7, GF - 1.45, GF - 1.45, 0.02, '#7e3a2c', 10);
    eF.box(c - w / 2 - 0.1, c - w / 2 + 0.08, 0.3, GF - 1.45, 0, 0.12, CB.dark);
    eF.box(c + w / 2 - 0.08, c + w / 2 + 0.1, 0.3, GF - 1.45, 0, 0.12, CB.dark);
    eF.box(c - 0.55, c + 0.55, 0.05, 2.4, 0.0, 0.14, CB.dark);
    // the name board across the foot of the fanlight
    D.nameBoard(eF, c, GF - 1.45, GF - 0.95, sh.name, { board: sh.board, col: sh.col, w: w - 0.1, h: 0.26, d0: 0.1 });
  });
  { // El Santo's sidewalk tables (blue-and-white striped umbrellas) and planters
    const cA = M1 + 0.6 + bw0 * 4, cB = L - 0.6;
    for (let s2 = cA + 1.2; s2 < cB - 0.5; s2 += 2.6) { const [x, z] = eF.at(s2, 2.3); D.cafe(x, z, { chairs: 2, umbrella: '#f2f2f0', umb2: '#24336a' }); }
    for (const s2 of [cA + 0.3, cB - 0.2]) { const [x, z] = eF.at(s2, 0.7); D.planter(x, z, { w: 0.7, h: 0.6, box: '#2a2a2c', green: '#4b6a3a', tall: 0.5 }); }
  }
  // the entrance under the marquee: recessed doors, a dark lobby, then the brick panel above
  eF.plane(M0 + 0.6, M1 - 0.6, 0.0, 3.4, -0.25, '#2e2c30');
  eF.box(M0 + 0.2, M0 + 0.6, 0, 3.5, -0.3, 0.05, '#7e3a2c');
  eF.box(M1 - 0.6, M1 - 0.2, 0, 3.5, -0.3, 0.05, '#7e3a2c');
  eF.bays(M0 + 1.0, M1 - 1.0, 1.4, (c) => { eF.plane(c - 0.55, c + 0.55, 0.05, 2.5, -0.22, CB.glassUp); eF.box(c - 0.62, c + 0.62, 2.5, 2.62, -0.25, -0.18, CB.white); });
  // east end: one plain shop window between brick piers
  eF.plane(0.4, M0 - 0.1, 0.35, GF - 0.9, 0.04, CB.glass);
  // the marquee: a canted box, black face, gilt band where the lettering is, white trim top and bottom
  {
    const y0 = 3.45, y1 = 4.85, P = 2.0, cut = 0.9;
    eF.box(M0 + cut, M1 - cut, y0, y1, 0, P, CB.dark);
    for (const [a, b] of [[M0, M0 + cut], [M1 - cut, M1]]) eF.box(a, b, y0, y1, 0, P - cut, CB.dark);
    D.text(eF, (M0 + M1) / 2, y0 + 0.35, 'THE CENTRAL', { h: 0.62, col: CB.gold, d: P + 0.06, w: M1 - M0 - 2 * cut - 0.4 });
    eF.box(M0 - 0.1, M1 + 0.1, y1, y1 + 0.22, 0, P + 0.15, CB.white);
    eF.box(M0 - 0.1, M1 + 0.1, y0 - 0.2, y0, 0, P + 0.12, CB.white);
    eF.box(M0, M1, y1 + 0.22, y1 + 0.5, 0, P - 0.1, CB.white);             // the raised crown
    eF.box(M0 + 0.5, M1 - 0.5, y0 - 0.24, y0 - 0.2, 0, P - 0.1, '#f6e7b8');  // soffit lights
  }
  // second floor: arched French windows with iron balconies, plain brick over the marquee
  eF.bays(M1 + 0.6, L - 0.4, 6.2, (c, bw, i) => {
    const y0 = GF + 0.9, ys = GF + 2.5, w = 1.6;
    eF.plane(c - w / 2, c + w / 2, y0, ys, 0.04, CB.glassUp);
    eF.arch(c, w, ys, ys, 0.04, CB.glassUp, 8);
    eF.box(c - 0.04, c + 0.04, y0, ys + w / 2, 0.04, 0.1, CB.white);
    eF.box(c - w / 2, c + w / 2, ys - 0.06, ys + 0.04, 0.04, 0.1, CB.white);
    eF.arch(c, w + 0.5, ys, ys, 0.02, '#c8b9a0', 8);                       // cast-stone arch surround
    eF.box(c - w / 2 - 0.25, c + w / 2 + 0.25, y0 - 0.2, y0, -0.1, 0.18, '#c8b9a0');
    if (i % 2 === 0) {                                                       // iron balcony rail
      eF.box(c - w / 2 - 0.3, c + w / 2 + 0.3, y0 - 0.12, y0, 0, 0.55, CB.dark);
      eF.box(c - w / 2 - 0.3, c + w / 2 + 0.3, y0 + 0.88, y0 + 0.95, 0.47, 0.55, CB.dark);
      for (let s = c - w / 2 - 0.25; s <= c + w / 2 + 0.26; s += 0.28) eF.box(s - 0.02, s + 0.02, y0, y0 + 0.9, 0.49, 0.53, CB.dark);
    }
  });
  // two lamps on the brick panel over the marquee
  for (const s of [M0 + 1.6, M1 - 1.6]) eF.box(s - 0.12, s + 0.12, 6.0, 6.5, 0, 0.3, '#e9d9a6');
  // brick piers at the ends of the face
  eF.box(-0.2, 0.4, 0.3, H - 0.2, -0.2, 0.18, CB.brick);
  eF.box(L - 0.4, L + 0.2, 0.3, H - 0.2, -0.2, 0.18, CB.brick);

  // ---- the other faces: brick with a coping; the west face shows above the one-storey neighbour --------------------
  for (const e of E) {
    if (e === eF || e.len < 3) continue;
    plainFace(e, H, { coping: '#b9ab94', foot, doors: e.len > 12 });
    if (e.len > 14) e.bays(2, e.len - 2, 4.5, (c, bw, i) => { if (i % 2 === 0) e.plane(c - 0.6, c + 0.6, 5.0, 6.6, 0.03, CB.glassUp); });
  }
  return kit.mesh();
}
