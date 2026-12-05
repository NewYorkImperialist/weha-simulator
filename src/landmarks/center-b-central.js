// landmarks/center-b-central.js: The Central, 970-972 Farmington Avenue (OSM w88236361), north side of Farmington
// between Main Street and LaSalle Road.
//
// The Central Theater (1927-28), West Hartford's first movie house, closed 1977; Leonard Udolf rebuilt it in the 1980s
// as shops and offices (we-ha.com "From the West Hartford Archives: Central Theater"). Today (Google Street View
// reproduced there, Flickr 16427162176): two storeys of red brick with a grey slate mansard and big dormers on top, the
// old electric marquee over the entrance near the east end (black, "THE CENTRAL" in gilt, white trim), a fan-lit
// round-arched shopfront and arched French windows with iron balconies.
// LiDAR (USGS CT 2016): the front block is a flat-topped mansard at 12-13 m; behind it the old auditorium has a low
// gabled roof, eaves ~8 m, ridge ~11 m, ridge running north-south along the middle.
import { CB, centerKit, frontEdge, plainFace } from './center-b-kit.js';

export default function centerBCentral(ctx) {
  const kit = centerKit(ctx), { ring, foot } = kit;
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
  // shopfronts: west of the marquee, bays with round-arched fanlights in brick arches
  eF.bays(M1 + 0.6, L - 0.4, 6.2, (c, bw, i) => {
    const w = Math.min(4.2, bw - 1.4);
    if (i % 2 === 1) {                                                   // square-headed shopfront with a transom
      eF.plane(c - w / 2, c + w / 2, 0.35, GF - 0.5, 0.04, CB.glass);
      eF.box(c - w / 2, c + w / 2, GF - 1.35, GF - 1.22, 0, 0.1, CB.dark);
      eF.box(c - w / 2 - 0.15, c + w / 2 + 0.15, GF - 0.5, GF - 0.1, -0.1, 0.16, '#c8b9a0');
      for (const k of [-1, 1]) eF.box(c + k * w / 2 - 0.08, c + k * w / 2 + 0.08, 0.3, GF - 0.5, 0, 0.12, CB.dark);
      return;
    }
    eF.plane(c - w / 2, c + w / 2, 0.35, GF - 1.6, 0.04, CB.glass);
    eF.box(c - w / 2, c + w / 2, GF - 1.6, GF - 1.45, 0, 0.1, CB.dark);
    eF.arch(c, w, GF - 1.45, GF - 1.45, 0.03, i % 2 ? CB.glassUp : CB.glass, 10);
    // fanlight muntins and the brick arch ring
    for (const k of [-1, 0, 1]) eF.box(c + k * w * 0.22 - 0.04, c + k * w * 0.22 + 0.04, GF - 1.45, GF - 1.45 + (w / 2) * Math.cos(k * 0.45) * 0.95, 0.03, 0.08, CB.white);
    eF.arch(c, w + 0.7, GF - 1.45, GF - 1.45, 0.02, '#7e3a2c', 10);
    eF.box(c - w / 2 - 0.1, c - w / 2 + 0.08, 0.3, GF - 1.45, 0, 0.12, CB.dark);
    eF.box(c + w / 2 - 0.08, c + w / 2 + 0.1, 0.3, GF - 1.45, 0, 0.12, CB.dark);
    if (i % 2 === 0) eF.box(c - w * 0.3, c + w * 0.3, GF - 0.25, GF - 0.05, 0, 0.1, CB.sign); // small blade of signage
  });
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
    eF.box(M0 + cut + 0.4, M1 - cut - 0.4, y0 + 0.5, y0 + 0.82, P, P + 0.03, CB.gold);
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
