// landmarks/blue-back-residences.js: the residences over shops on the west side of Isham Road's south end, at
// Memorial Road (OSM w146536151).
//
// From photos (Wikimedia Commons 2008 garage views, Flickr 2011): orange-red brick apartments, four storeys over the
// shops, with black steel balconies stacked in bays, a grey slate mansard with dormers on top, and a pale blue
// clapboard and white-column shopfront storey along Isham Road. A white-trimmed corner bay stands at the Memorial Road
// corner.
import { BB, makeKit, storefront, windows, cornice } from './blue-back-kit.js';

export default function blueBackResidences(ctx) {
  const kit = makeKit(ctx), { ring, foot } = kit;
  const SH = 4.4, FL = 3.1, H = SH + 3 * FL + 0.2;    // brick to ~13.9 m, mansard above to ~17.3
  const near = (x, z) => ring.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(ring[b][0] - x, ring[b][1] - z) ? i : b), 0);
  const iIsham = near(124, 214), iMem = near(63, 226);
  kit.prism(ring, foot, H, BB.brick);
  kit.hip(ring, H + 0.3, H + 3.2, 1.6, BB.slate, BB.roof);
  const E = kit.edges();
  const floors = [0, 1, 2].map(k => [SH + 0.6 + k * FL, SH + 0.6 + k * FL + 2.0]);
  E.forEach((e, i) => {
    if (e.len < 3) { e.box(0, e.len, foot, SH, -0.3, 0.1, BB.stone); return; }
    const street = i === iIsham || i === iMem || i === (iIsham + 1) % E.length || e.len > 20;
    const isI = i === iIsham || i === (iIsham + 1) % E.length;
    if (street) {
      // shopfronts: pale blue clapboard with white columns on Isham Road, cast stone elsewhere
      if (isI) e.box(-0.1, e.len + 0.1, foot, SH, -0.3, 0.05, BB.clap);
      storefront(e, 0.5, e.len - 0.5, { h: SH, bay: 5.5, pier: isI ? '#f4f1ea' : BB.stone, awning: '#4a4440', awnEvery: 1, signEvery: 2, foot });
    } else {
      e.box(-0.1, e.len + 0.1, foot, SH, -0.3, 0.06, BB.stone);
    }
    // upper storeys: tall windows; on the street faces every other bay is a French door onto a black steel balcony
    e.bays(0.8, e.len - 0.8, 3.3, (c, bw, j) => {
      const bal = street && j % 3 !== 0;
      floors.forEach(([y0, y1]) => {
        if (bal) {
          e.box(c - 0.95, c + 0.95, y0 - 0.6, y1 + 0.1, 0, 0.05, BB.frame);
          e.plane(c - 0.8, c + 0.8, y0 - 0.5, y1, 0.07, BB.glassUp);
          e.box(c - 0.04, c + 0.04, y0 - 0.5, y1, 0, 0.1, BB.frame);
          e.box(c - 0.9, c + 0.9, y1, y1 + 0.3, -0.1, 0.1, BB.stone);
          e.box(c - 1.2, c + 1.2, y0 - 0.75, y0 - 0.6, 0, 1.1, BB.dark);              // balcony slab
          e.box(c - 1.2, c + 1.2, y0 + 0.35, y0 + 0.45, 1.02, 1.1, BB.dark);          // top rail
          for (let r = -1.1; r <= 1.1; r += 0.55) e.box(c + r - 0.03, c + r + 0.03, y0 - 0.6, y0 + 0.35, 1.03, 1.09, BB.dark); // posts
                  } else {
          e.plane(c - 0.65, c + 0.65, y0, y1, 0.03, BB.glassUp);
          e.box(c - 0.8, c + 0.8, y0 - 0.2, y0, -0.1, 0.14, BB.stone);
          e.box(c - 0.8, c + 0.8, y1, y1 + 0.3, -0.1, 0.1, BB.stone);
          e.box(c - 0.04, c + 0.04, y0, y1, 0, 0.07, BB.frame);
        }
      });
      // a dormer in the mansard over every other bay
      if (j % 2 === 0) {
        const y = H + 0.9;
        e.box(c - 0.85, c + 0.85, y - 0.6, y + 1.9, -1.6, -0.2, BB.frame);       // dormer cheeks and face
        e.plane(c - 0.55, c + 0.55, y, y + 1.5, -0.17, BB.glassUp);
        e.box(c - 1.0, c + 1.0, y + 1.9, y + 2.2, -1.7, -0.05, BB.slate);
      }
    });
    e.box(-0.2, e.len + 0.2, SH - 0.1, SH + 0.35, -0.3, 0.3, BB.stone);
    cornice(e, H - 0.3, { proj: 0.45, frieze: 0.3, col: BB.stone });
  });

  // the white corner bay at Isham / Memorial: a slightly taller, light-rendered bay with big windows
  {
    const eI = E[iIsham], eM = E[iMem], w = 7, L = eM.len;
    // outer corner: the footprint vertex furthest out between the two faces, pushed 0.4 m proud
    const oc = eM.at(L, 0.4), oc2 = eI.at(0, 0.4), cx = Math.max(oc[0], oc2[0]) , cz = Math.min(oc[1], oc2[1]);
    const a = eM.at(L - w, 0.4), b = [cx, cz], c = eI.at(w, 0.4), d = eI.at(w, -6), f = eM.at(L - w, -6);
    const bay = [a, b, c, d, f];
    const top = H + 3.6;
    kit.prism(bay, SH, top, BB.stucco);
    kit.cap(bay, top + 0.05, BB.roof, 0.3);
    for (const e of kit.edges(bay)) {
      if (e.len < 3) continue;
      for (let k = 0; k < 4; k++) {
        const y0 = SH + 0.6 + k * FL, y1 = y0 + 2.2;
        e.plane(1, e.len - 1, y0, y1, 0.04, BB.glassUp);
        e.box(e.len / 2 - 0.05, e.len / 2 + 0.05, y0, y1, 0, 0.1, BB.frame);
        e.box(0.8, e.len - 0.8, y0 - 0.25, y0, -0.1, 0.16, BB.frame);
      }
      e.box(-0.4, e.len + 0.4, top - 0.4, top + 0.1, -0.3, 0.45, BB.frame);
    }
  }
  return kit.mesh();
}
