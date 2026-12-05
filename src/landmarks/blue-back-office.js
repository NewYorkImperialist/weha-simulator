// landmarks/blue-back-office.js: the maroon-brick office and retail block of Blue Back Square (OSM w88854463), south of
// Memorial Road between Isham Road and Raymond Road, in front of the Memorial Road garage.
//
// From photos (Wikimedia Commons 2008 garage views, Flickr 2011): five levels. A cream cast-stone shop storey with
// green-striped awnings; three storeys of dark maroon brick with close-set windows in a near-continuous band; a top
// floor of taller windows in light frames; a thin cream cornice and a cast-stone band under the top floor.
import { BB, makeKit, storefront, windows, cornice } from './blue-back-kit.js';

export default function blueBackOffice(ctx) {
  const kit = makeKit(ctx), { ring, foot } = kit;
  const SH = 4.8, FL = 3.4, H = SH + 4 * FL + 0.1;   // ~18.5 m
  const near = (x, z) => ring.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(ring[b][0] - x, ring[b][1] - z) ? i : b), 0);
  const iMem = near(142, 205), iIsham = near(149, 233);
  kit.prism(ring, foot, H, BB.brickDark);
  kit.cap(ring, H + 0.05, BB.roof, 0.4);
  const E = kit.edges();
  E.forEach((e, i) => {
    if (e.len < 3) { e.box(0, e.len, foot, SH, -0.3, 0.1, BB.stone); return; }
    const front = i === iMem || i === iIsham || e.len > 25;
    // cream shop storey (cast stone) wraps the whole block; storefronts on the street faces
    if (!front) e.box(-0.12, e.len + 0.12, foot, SH, -0.3, 0.06, BB.stone);
    else e.box(-0.12, e.len + 0.12, SH - 1.3, SH, -0.3, 0.06, BB.stone);
    if (front) storefront(e, 0.4, e.len - 0.4, { h: SH, bay: 6, awning: '#3d5b49', awnEvery: 1, signEvery: 2, foot, plinth: '#cfc3aa' });
    // three office storeys: close-set windows, every third pier wider
    windows(e, 0.8, e.len - 0.8, [0, 1, 2].map(k => [SH + 0.8 + k * FL, SH + 0.8 + k * FL + 2.2]), { bay: front ? 2.3 : 3.2, w: front ? 1.8 : 1.5, head: null, sill: BB.stone, glass: '#5c6a80' });
    // cast-stone band, then the top floor's tall framed windows
    e.box(-0.2, e.len + 0.2, SH + 3 * FL + 0.05, SH + 3 * FL + 0.5, -0.3, 0.2, BB.stone);
    e.bays(0.8, e.len - 0.8, front ? 3.1 : 4, (c, bw) => {
      const w = bw - 0.8, y0 = SH + 3 * FL + 0.75, y1 = H - 0.5;
      e.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y0 - 0.25, y0, -0.1, 0.14, BB.stone);
      e.plane(c - w / 2, c + w / 2, y0, y1, 0.03, '#5c6a80');
      e.box(c - 0.05, c + 0.05, y0, y1, 0, 0.12, BB.frame);
      e.box(c - w / 2, c + w / 2, y1 - 0.8, y1 - 0.7, 0, 0.12, BB.frame);
    });
    cornice(e, H - 0.4, { proj: 0.55, frieze: 0.4 });
  });
  return kit.mesh();
}
