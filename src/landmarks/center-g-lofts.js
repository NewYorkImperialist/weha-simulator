// landmarks/center-g-lofts.js: The Lofts at Blue Back Square, 15 Dinah Road (OSM w138368402, tagged 15 New Street;
// apartments.com / Elliman listings give 15 Dinah Rd), Blue Back's 2007 rental lofts: 48 units over garage parking,
// between the Isham Road Garage and the Cheesecake Factory block.
//
// No usable ground-level photo was reachable (listing sites refused automated fetches), so the facade follows the
// Blue Back Square family it was built with (Wikimedia Commons 2008 / 2012 photos of the square: orange-red brick,
// cast-stone bands and cornices, paired punched windows with white frames, black juliet balconies, shopfronts on Isham
// Rd) and the measured massing.
// LiDAR (2016; ground -6.8 to -5): flat roof 7.5 inside a parapet at 8.8 (four storeys, about 14-15.5 m), a raised
// block at 9.6 on the south side, and two 11.4 corner towers (NE on Dinah Rd, NW by Isham Rd). Esri: dark membrane roof.
import { makeCG, CG } from './center-g-kit.js';
// Store pass (2026-12): Google Street View, Sep 2024 (user-approved visual reference; scratch only, never committed or
// used as a texture) at 38 Isham Rd and 57-63 Raymond Rd, plus news listings: Frisbie's Dairy Barn opened at 38 Isham
// Rd (the Dinah Rd corner) and Coracora's flagship at 51 Isham Rd (the old Rosa Mexicano, with its railed patio by the
// plaza); black awnings over both. On Raymond Rd the east end carries SOLA SALONS in white letters on the brick and
// THE LOFTS RESIDENCES sign. Frisbie's colours are a guess.
import { windows, storefront, cornice } from './blue-back-kit.js';
import { shopKit, JC } from './center-j-kit.js';

const BRICK = '#a9553c', STONE = '#e3d8c0', BUFF = '#d8c9ab', GLASS = '#56657a', DARK = '#2f2d31';

export default function lofts(ctx) {
  const G = makeCG(ctx), { ring, Y, foot } = G;
  const J = shopKit(G, ctx);
  const roof = Y(7.5), par = Y(8.8), GF = 4.4, FL = (roof - GF) / 3;
  G.prism(ring, foot, roof, BRICK);
  G.cap(ring, roof + 0.02, CG.roof, 0.3);
  const F = G.axes([114.5, 87.6], [86.4, -20.1]);           // t east along Dinah Rd, s north (the building is at s < 0)
  const floors = [0, 1, 2].map(k => [GF + k * FL + 0.85, GF + k * FL + 0.85 + Math.min(2.0, FL - 1.2)]);
  for (const e of G.edges(ring)) {
    e.box(-0.05, e.len + 0.05, roof - 0.1, par, -0.35, 0, BRICK);   // parapet wall (the roof stays visible inside it)
    if (e.len < 2.5) { e.box(-0.1, e.len + 0.1, foot, par, -0.3, 0.12, BUFF); continue; }
    const isham = e.nx < -0.7;                              // the short west end on Isham Rd
    if (isham) {
      J.row(e, 0.4, e.len - 0.4, [
        { a: 0.4, b: 11.2, name: 'CORACORA', board: DARK, col: '#e9dcc0', awn: DARK, door: 'c', sub: 'PERUVIAN CUISINE', subCol: '#e9dcc0' },
        { a: 11.2, b: e.len - 0.4, name: "FRISBIE'S DAIRY BARN", board: '#f1eee6', col: '#1f1f22', textH: 0.34, awn: DARK, door: 'l' },
      ], { h: GF, pier: STONE, plinth: STONE, foot });
      // Coracora's patio at the south corner, behind a black iron rail; a menu board and planters by Frisbie's door
      J.patio(e, 0.9, 9.6, { out: 2.3, step: 2.9, chairs: 4, top: JC.black, chair: JC.black, umbrella: '#2b2b2f', fence: true, fenceCol: DARK, fenceH: 0.95, gaps: [[5.0, 6.4]] });
      J.menuBoard(...e.at(13.2, 1.3), Math.atan2(e.nx, e.nz));
      J.planter(...e.at(17.6, 0.9), { r: 0.45, h: 0.6, col: '#8d8a84' });
    } else if (e.nx > 0.7 && e.len > 10) {
      // the Raymond Rd end: Sola Salons, black-framed windows on the brick, the residences' sign
      e.box(-0.1, e.len + 0.1, foot, 0.5, -0.3, 0.08, STONE);
      e.bays(0.6, e.len - 0.6, 3.4, (c, bw, i, n) => J.glazing(e, c - bw / 2 + 0.4, c + bw / 2 - 0.4, 0.55, 3.3, { bay: 0.9, fr: '#1f2430', door: i === n - 1 ? c : null }));
      e.box(-0.1, e.len + 0.1, GF - 0.25, GF + 0.2, -0.3, 0.2, STONE);
      J.letters(e, e.len * 0.42, 3.55, 'SOLA SALONS', { h: 0.42, col: '#f4f1ea', w: e.len * 0.7 });
      e.box(e.len - 3.2, e.len - 0.2, GF + 0.6, GF + 2.0, -0.1, 0.18, '#3a3a3e');
      J.text(e, e.len - 1.7, GF + 1.45, 'THE LOFTS', { h: 0.36, col: '#f4f1ea', d: 0.24, w: 2.7 });
      J.text(e, e.len - 1.7, GF + 0.85, 'RESIDENCES', { h: 0.26, col: '#f4f1ea', d: 0.24, w: 2.7 });
    } else {
      e.box(-0.1, e.len + 0.1, foot, 0.5, -0.3, 0.08, STONE);
      // ground floor: brick with garage-level openings (dark) every other bay, entrance canopies on the long faces
      e.bays(0.6, e.len - 0.6, 6.4, (c, bw, i) => {
        if (i % 2) e.plane(c - 1.6, c + 1.6, 0.5, 2.9, 0.03, '#2a2a2e');
        else { e.plane(c - 1.2, c + 1.2, 1.0, 3.2, 0.03, GLASS); e.box(c - 1.32, c + 1.32, 3.2, 3.45, -0.1, 0.12, STONE); }
      });
      e.box(-0.1, e.len + 0.1, GF - 0.25, GF + 0.2, -0.3, 0.2, STONE);
    }
    windows(e, 0.8, e.len - 0.8, floors, { bay: 3.3, w: 1.55, glass: GLASS, sill: STONE, head: STONE });
    // black juliet balconies on alternate bays of the long faces
    if (e.len > 12) e.bays(0.8, e.len - 0.8, 6.6, c => { for (const [y0] of floors) { e.box(c - 1.05, c + 1.05, y0, y0 + 0.08, 0, 0.35, DARK); e.box(c - 1.05, c + 1.05, y0 + 0.95, y0 + 1.02, 0.27, 0.35, DARK); e.plane(c - 1.0, c + 1.0, y0 + 0.08, y0 + 0.95, 0.33, '#3a383c'); } });
    // a cast-stone band under the top floor and the cornice at the parapet
    e.box(-0.1, e.len + 0.1, GF + 2 * FL - 0.15, GF + 2 * FL + 0.15, -0.3, 0.12, STONE);
    cornice(e, par - 0.6, { col: STONE, proj: 0.55, frieze: 0.6 });
  }
  // the raised block on the south side (LiDAR 9.6): an extra storey in buff brick, set back from the face
  const S = G.clip(ring, F, 35, 52, -40, -16);
  if (S) {
    const r = G.insetRing(S, 0.8), y = Y(9.6);
    G.prism(r, par - 0.1, y + 0.2, BUFF); G.cap(r, y + 0.22, CG.roof);
    for (const e of G.outerEdges(r)) { e.bays(0.4, e.len - 0.4, 2.6, c => e.plane(c - 0.8, c + 0.8, par + 0.2, y - 0.3, 0.03, GLASS)); e.box(-0.1, e.len + 0.1, y - 0.1, y + 0.3, -0.2, 0.25, STONE); }
  }
  // the two corner towers (LiDAR 11.4): buff brick, tall windows, a cast-stone cornice and a low slate hip
  for (const [t0, t1, s0, s1] of [[73, 82, -6, 2], [11, 21, -6, 2]]) {
    const T = G.clip(ring, F, t0, t1, s0, s1); if (!T) continue;
    const y = Y(11.4);
    G.prism(T, foot, y, BUFF);
    for (const e of G.outerEdges(T)) {
      if (e.len < 2) continue;
      e.bays(0.6, e.len - 0.6, 2.6, c => { for (const [y0, y1] of floors) { e.plane(c - 0.7, c + 0.7, y0, y1 + 0.3, 0.04, GLASS); e.box(c - 0.82, c + 0.82, y0 - 0.2, y0, -0.1, 0.14, STONE); } e.plane(c - 0.7, c + 0.7, par + 0.3, y - 1.0, 0.04, GLASS); });
      e.box(-0.1, e.len + 0.1, GF - 0.25, GF + 0.2, -0.3, 0.2, STONE);
      cornice(e, y - 0.5, { col: STONE, proj: 0.5, frieze: 0.5 });
    }
    G.hip(G.insetRing(T, -0.2), y + 0.1, y + 1.6, 2.2, CG.slate);
  }
  return G.mesh();
}
