// landmarks/blue-back-residences.js: the residences over shops on the west side of Isham Road's south end, at
// Memorial Road (OSM w146536151).
//
// From photos (Wikimedia Commons 2008 garage views, Flickr 2011): orange-red brick apartments, four storeys over the
// shops, with black steel balconies stacked in bays, a grey slate mansard with dormers on top, and a pale blue
// clapboard and white-column shopfront storey along Isham Road. A white-trimmed corner bay stands at the Memorial Road
// corner.
//
// Shops from Google Street View, Sep 2024 (visual reference only, never a texture) and the Blue Back Square
// directory (bluebacksquare.com/directory). Memorial Rd, west to east: Gran Gusto's black-tiled front with its
// "EAT WELL, LIVE LONG" frieze and the script name on a stone entry panel (it may since have changed hands), Tempur-Pedic,
// a glass unit, a vacant black-tiled unit, Lovesac's wood-panel front, then plain glass to the white corner bay.
// The Isham Rd shops were empty dark-tile storefronts in Sep 2024.
import { BB, makeKit, storefront, windows, cornice } from './blue-back-kit.js';
import { shopKit } from './center-j-kit.js';

const TILE = '#2c2c30';
const MEMORIAL = [                    // s from the west end
  { a: 0.4, b: 14.0, name: null, face: TILE, fr: '#1f1f22', glass: '#2a2d33', door: 9.6 },
  { a: 14.0, b: 31.4, name: 'TEMPUR-PEDIC', sign: 'letters', col: '#1f3a7a', face: '#cfcfca', fr: '#2b2b2f', door: 'c', textH: 0.6 },
  { a: 31.4, b: 36.0, name: null, fr: '#3a3a3e' },
  { a: 36.0, b: 41.5, name: null, face: TILE, fr: '#1f1f22', glass: '#2a2d33' },
  { a: 41.5, b: 52.0, name: 'LOVESAC', sign: 'letters', col: '#f4f1ea', face: '#6b4a36', fr: '#3aa8a0', door: 'r', textH: 0.55 },
  { a: 52.0, b: 58.5, name: null, fr: '#3a3a3e' },
];

export default function blueBackResidences(ctx) {
  const kit = makeKit(ctx), { ring, foot } = kit;
  const J = shopKit(kit, ctx);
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
      // shopfronts: dark tile piers on Isham Road (empty in Sep 2024), the Memorial Road row, cast stone elsewhere
      if (i === iMem) memorial(e);
      else if (isI) J.row(e, 0.5, e.len - 0.5, [], { h: SH, foot, pier: TILE, plinth: TILE, pw: 1.1, string: false });
      else storefront(e, 0.5, e.len - 0.5, { h: SH, bay: 5.5, pier: BB.stone, awning: '#4a4440', awnEvery: 1, signEvery: 2, foot });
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
  function memorial(e) {
    J.row(e, 0.4, e.len - 0.4, MEMORIAL, { h: SH, foot, pier: BB.stone, string: false });
    // Gran Gusto: the repeated frieze over the black front, the stone entry panel with the name
    for (const [a, b] of [[0.9, 6.4], [6.8, 8.2], [11.2, 13.5]]) J.text(e, (a + b) / 2, SH - 0.95, 'EAT WELL, LIVE LONG.', { h: 0.13, col: '#e9e4d6', d: 0.13, w: b - a - 0.2, bold: 0.25 });
    for (const [a, b] of [[8.4, 8.9], [10.5, 11.0]]) e.box(a, b, 0.45, SH - 0.2, 0.06, 0.24, '#5d5d60');
    e.box(8.4, 11.0, SH - 1.3, SH - 0.2, 0.06, 0.24, '#5d5d60');
    J.text(e, 9.7, SH - 1.0, 'GRAN GUSTO', { h: 0.26, col: '#e9e4d6', d: 0.3, w: 2.4 });
    J.planter(...e.at(4.0, 1.6), { r: 0.42, h: 0.5, col: '#cfcac0', plant: '#3f5f35' });
    J.bench(...e.at(22.6, 2.6), Math.atan2(e.ux, e.uz));
    J.planter(...e.at(38.0, 1.6), { r: 0.42, h: 0.5, col: '#cfcac0', plant: '#3f5f35' });
  }
  return kit.mesh();
}
