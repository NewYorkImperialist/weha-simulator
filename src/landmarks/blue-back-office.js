// landmarks/blue-back-office.js: the maroon-brick office and retail block of Blue Back Square (OSM w88854463), south of
// Memorial Road between Isham Road and Raymond Road, in front of the Memorial Road garage.
//
// From photos (Wikimedia Commons 2008 garage views, Flickr 2011): five levels. A cream cast-stone shop storey with
// green-striped awnings; three storeys of dark maroon brick with close-set windows in a near-continuous band; a top
// floor of taller windows in light frames; a thin cream cornice and a cast-stone band under the top floor.
//
// Shops along Memorial Rd (west to east) from Google Street View, Sep 2024 (visual reference only, never a texture),
// the Blue Back Square directory (bluebacksquare.com/directory, /office-directory) and we-ha.com news: the white-awning
// corner of a food hall that wraps onto Isham Rd, Chip City, the 65 Rutherford Building lobby, Fat Duck Tavern (63 Memorial, ex-Vinted; its sign
// colours are a guess), blo blow dry bar, CycleBar, Playa Bowls, a service door, then Lockton's dark-glass corner.
import { BB, makeKit, storefront, windows, cornice } from './blue-back-kit.js';
import { shopKit, JC } from './center-j-kit.js';

// Isham Rd, s from the south end: a green-tiled unit, then white awnings (BAKERY / SWEETS / SNACKS) over a new food
// hall's papered-over windows ("A brand new Blue Back coming soon", Sep 2024; its name is not known)
const ISHAM = [
  { a: 0.4, b: 6.4, name: null, face: '#7f8f78', fr: '#f1eee6', door: 'r' },
  { a: 6.4, b: 13.2, name: null, awn: '#f1eee6', awnName: 'SNACKS', awnNameCol: '#2a3550', face: '#ece8de', glass: '#33427a', door: 'c' },
  { a: 13.2, b: 20.6, name: null, awn: '#f1eee6', awnName: 'SWEETS', awnNameCol: '#2a3550', face: '#ece8de', glass: '#33427a', door: 'l' },
  { a: 20.6, b: 28.6, name: null, awn: '#f1eee6', awnName: 'BAKERY', awnNameCol: '#2a3550', face: '#ece8de', glass: '#33427a' },
];
const MEMORIAL = [                    // s from the Isham Rd (west) corner
  { a: 0.4, b: 9.6, name: null, awn: '#f1eee6', face: '#ece8de', glass: '#33427a', door: 'r' },
  { a: 9.6, b: 14.0, name: null },
  { a: 14.0, b: 17.8, name: 'CHIP CITY', sign: 'letters', col: '#f4f1ea', halo: '#2f6a9a', face: '#8cc4dc', fr: '#f4f1ea', door: 'c', textH: 0.4 },
  { a: 17.8, b: 22.4, name: null, glazing: true, door: 'c', dw: 1.8, fr: '#3a3026' },     // the 65 lobby (drawn below)
  { a: 22.4, b: 29.0, name: 'FAT DUCK TAVERN', board: '#1d2433', col: '#f1eee6', door: 'r', fr: '#1f1f22' },
  { a: 29.0, b: 34.0, name: 'BLO', sign: 'letters', col: '#c8102e', textH: 0.5, door: 'c', awn: '#2b2b2f', sub: 'BLOW DRY BAR', subCol: '#2b2b2f' },
  { a: 34.0, b: 44.0, name: 'CYCLEBAR', board: '#f1eee6', col: '#4a4a50', face: '#6d6a66', door: 'l', glass: '#4a4c52' },
  { a: 44.0, b: 53.0, name: 'PLAYA BOWLS', sign: 'letters', col: '#f4f1ea', face: '#4fb3d4', fr: '#2f8fb8', door: 'c', textH: 0.55 },
  { a: 53.0, b: 57.0, name: null, glazing: false, face: '#8a8780' },                    // the grey service doors
  { a: 57.0, b: 68.6, name: null, glass: '#2a2d33', fr: '#2b2b2f' },
  { a: 68.6, b: 78.9, name: null, glass: '#2a2d33', fr: '#2b2b2f', door: 'l' },          // Lockton (name on the corner)
];

export default function blueBackOffice(ctx) {
  const kit = makeKit(ctx), { ring, foot } = kit;
  const J = shopKit(kit, ctx);
  const SH = 4.8, FL = 3.4, H = SH + 4 * FL + 0.1;   // ~18.5 m
  const near = (x, z) => ring.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(ring[b][0] - x, ring[b][1] - z) ? i : b), 0);
  const iMem = near(142, 205), iIsham = near(149, 233), iCorner = near(219.5, 186.3);
  kit.prism(ring, foot, H, BB.brickDark);
  kit.cap(ring, H + 0.05, BB.roof, 0.4);
  const E = kit.edges();
  E.forEach((e, i) => {
    if (e.len < 3) { e.box(0, e.len, foot, SH, -0.3, 0.1, BB.stone); return; }
    const front = i === iMem || i === iIsham || e.len > 25;
    // cream shop storey (cast stone) wraps the whole block; storefronts on the street faces
    if (!front) e.box(-0.12, e.len + 0.12, foot, SH, -0.3, 0.06, BB.stone);
    else if (i !== iMem && i !== iIsham) e.box(-0.12, e.len + 0.12, SH - 1.3, SH, -0.3, 0.06, BB.stone);   // (the rows draw their own faces)
    if (i === iMem) shops(e);
    else if (i === iIsham) J.row(e, 0.4, e.len - 0.4, ISHAM.map(t => ({ face: '#e9e3d4', ...t })), { h: SH, foot, pier: '#e9e3d4', plinth: '#cfc3aa' });
    else if (front) storefront(e, 0.4, e.len - 0.4, { h: SH, bay: 6, awning: '#3d5b49', awnEvery: 1, signEvery: 2, foot, plinth: '#cfc3aa' });
    if (i === iCorner) J.letters(e, e.len / 2, SH - 1.15, 'LOCKTON', { h: 0.55, col: '#1d3a6b', w: e.len - 1.2, d: 0.14 });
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
  // Memorial Rd: the shop row, the 65 Rutherford Building lobby, and Fat Duck's patio
  function shops(e) {
    J.row(e, 0.4, e.len - 0.4, MEMORIAL.map(t => ({ face: '#d9cdb2', ...t })), { h: SH, foot, pier: '#d9cdb2', plinth: '#cfc3aa' });
    const c = 20.1;
    e.box(c - 2.9, c + 2.9, SH - 1.25, SH - 0.2, 0, 1.4, '#cdbb98');                        // the lobby canopy
    J.text(e, c, SH - 0.95, 'THE RUTHERFORD BUILDING', { h: 0.26, col: '#7a5a30', d: 1.46, w: 5.4 });
    J.text(e, c, SH + 0.55, '65', { h: 1.1, col: '#9a6a34', d: 0.24, bold: 0.3 });
    J.planter(...e.at(c - 2.4, 1.0), { r: 0.45, h: 0.55, col: '#d8d4ca', plant: '#3f5f35' });
    J.bench(...e.at(c + 3.6, 1.6), Math.atan2(e.ux, e.uz));
    J.patio(e, 22.8, 34.2, { out: 1.6, step: 2.6, rows: 2, rowStep: 1.8, chairs: 4, umbrella: ['#1f2d5c', '#1f2d5c'], fence: true, fenceCol: JC.black });
    J.planter(...e.at(44.6, 1.0), { r: 0.4, h: 0.5, col: '#e8e4da', plant: '#3f5f35' });
  }
  return kit.mesh();
}
