// landmarks/center-g-isham-garage.js: the Isham Road Garage (OSM w56819449; Town of West Hartford), the Blue Back
// Square public garage on the corner of Isham Road, across from Whole Foods.
//
// From the we-ha.com photo of the Isham Rd entry (Ronni Newton, March 2026, "Garage and Elevator Modernization in
// Blue Back Garages Underway"): red brick piers trimmed in buff cast stone; buff precast spandrels at every deck, each
// topped by a buff lattice rail of X braces; slate-blue steel panels with X braces over the entry bays, one carrying
// the white "P" roundel and the ISHAM / ENTRY sign (text-free board here); tall dark steel posts with lantern lamps.
// Esri imagery: a pale concrete top deck split along its length by the ramp; stair / elevator towers at the corners.
// LiDAR (2016): ground -9 on Isham Rd (north) rising to -6 on Dinah Rd; the top deck ramps between 2.1 and 5.7 (two
// half-decks sloping against each other, the east bay flat at 5.5); towers at the NW (10.0), NE (9.3) and SE (9.2).
//
// Shops (Google Street View, Sep 2024, visual reference only, never a texture): Maruichi Japanese Food & Deli in the
// glass bays at the Raymond Rd end (41 Raymond Rd): dark steel frames, black canopies, its round logo and name on the
// glass. The Isham Rd entry board reads ISHAM / ENTRY.
import { makeCG, CG } from './center-g-kit.js';
import { shopKit } from './center-j-kit.js';

const BRICK = '#9e4a38', BUFF = '#d7c8a8', SLATE = '#4f5e70', DARK = '#2c2c30', DECK = '#b5aea2', GLASS = '#4a5a6a';

export default function ishamGarage(ctx) {
  const G = makeCG(ctx), { ring, Y, foot } = G;
  const J = shopKit(G, ctx);
  const F = G.axes([105.5, 34.8], [84, -20.8]);            // t east along Isham Rd, s across (positive = south)
  const levels = [-9.0, -5.6, -2.3, 1.0].map(Y), top = Y(4.4), par = Y(5.6);
  // core (set back so the open bays read dark) and the decks
  G.prism(G.insetRing(ring, 0.6), foot, Y(2.0), DARK);
  // top deck: two half-decks ramping against each other along the long axis (LiDAR), the east bay flat
  {
    const [tA, tB] = [0, 72], sMid = 19;            // s < 0 is the building (v points north)
    const P3 = (t, s, y) => { const [x, z] = F.xz(t, s); return [x, y, z]; };
    const q = (t0, t1, s0, s1, y0, y1) => G.quad(P3(t0, s0, y0), P3(t1, s0, y1), P3(t1, s1, y1), P3(t0, s1, y0), DECK, [0, 1, 0]);
    q(tA, tB, 2, -sMid, Y(4.6), Y(2.2));
    q(tA, tB, -sMid, -45, Y(4.7), Y(5.5));
    G.cap(G.clip(ring, F, tB, 200), Y(5.5), DECK);
  }
  const E = G.edges(ring);
  for (const e of E) {
    if (e.len < 3) { e.box(-0.2, e.len + 0.2, foot, par, -0.6, 0.12, BRICK); continue; }
    const street = e.len > 30 || e.nx < -0.5;               // the long faces and the Isham Rd (west) end
    const n = Math.max(1, Math.round(e.len / 8.6)), bw = e.len / n;
    // brick piers with buff edges at every bay line, buff cap at the parapet
    for (let i = 0; i <= n; i++) {
      const s = bw * i, a = Math.max(-0.15, s - 0.75), b = Math.min(e.len + 0.15, s + 0.75);
      e.box(a, b, foot, par + 0.5, -0.6, 0.15, BRICK);
      e.box(s - 0.9, s - 0.75, foot, par + 0.5, -0.4, 0.2, BUFF); e.box(s + 0.75, s + 0.9, foot, par + 0.5, -0.4, 0.2, BUFF);
      e.box(a - 0.15, b + 0.15, par + 0.5, par + 0.75, -0.6, 0.28, BUFF);
    }
    e.box(-0.1, e.len + 0.1, foot, levels[0] + 0.5, -0.6, 0.06, BUFF);    // plinth
    for (let i = 0; i < n; i++) {
      const c = bw * (i + 0.5), a = c - bw / 2 + 0.9, b = c + bw / 2 - 0.9;
      // a buff precast spandrel at each deck (and the parapet) with a lattice rail of X braces on top
      for (const y of [...levels.slice(1), top]) {
        e.box(a, b, y - 0.35, y + 0.65, -0.4, 0.05, BUFF);
        e.box(a, b, y + 1.45, y + 1.6, -0.3, 0.02, BUFF);
        if (street) { const m = Math.max(2, Math.round((b - a) / 1.25)), w = (b - a) / m; for (let k = 0; k < m; k++) G.xbrace(e, a + k * w + 0.04, a + (k + 1) * w - 0.04, y + 0.66, y + 1.44, -0.12, BUFF); }
        else e.box(a, b, y + 0.65, y + 1.45, -0.3, -0.12, BRICK);
      }
    }
  }
  // the Isham Rd entry on the north face, near the west end: slate-blue X-braced panels, the P roundel, a sign board,
  // dark steel posts with lanterns
  const north = E.reduce((a, e) => (e.nz < -0.6 && e.len > a.len ? e : a), { len: 0 });
  if (north.len) {
    const e = north, c0 = 14, w = 16;
    e.plane(c0 - w / 2, c0 + w / 2, levels[0] + 0.05, levels[1] - 0.6, 0.02, '#1d1e22');      // the dark entry opening
    for (const y of [levels[1], levels[2]]) {
      for (let k = 0; k < 3; k++) {
        const a = c0 - w / 2 + 0.3 + k * (w - 0.6) / 3, b = a + (w - 0.6) / 3 - 0.2;
        e.box(a, b, y + 0.6, y + 1.65, 0.05, 0.2, SLATE);                 // over the lattice rail, as in the photo
        G.xbrace(e, a + 0.1, b - 0.1, y + 0.68, y + 1.57, 0.21, '#3a4656', 0.08);
      }
    }
    e.box(c0 - 2.2, c0 + 2.6, levels[1] + 0.8, levels[1] + 1.45, 0.21, 0.26, '#e9e6de');   // ISHAM / ENTRY sign board
    J.text(e, c0 + 0.2, levels[1] + 0.95, 'ISHAM ENTRY', { h: 0.34, col: '#2a3550', d: 0.32, w: 4.4 });
    { const [x, z] = e.at(c0 - 5.2, 0.26); G.cyl(x, z, 0.4, 0.4, levels[1] + 0.9, levels[1] + 1.35, '#f2efe8', 12); }
    for (const s of [c0 - 3.2, c0 + 3.6]) e.box(s - 0.15, s + 0.15, levels[0], levels[2] + 1.4, 0.3, 0.6, DARK);
    for (const s of [c0 - w / 2 - 0.4, c0 + w / 2 + 0.4]) { e.box(s - 0.05, s + 0.05, levels[1] - 1.0, levels[1] - 0.9, 0.1, 0.8, DARK); const [x, z] = e.at(s, 0.8); G.cyl(x, z, 0.12, 0.3, levels[1] - 1.6, levels[1] - 1.05, DARK, 8); }
    e.box(c0 - w / 2, c0 + w / 2, levels[1] - 0.6, levels[1] - 0.4, 0, 0.3, '#e2c23a');     // clearance bar
  }
  // Maruichi Japanese Food & Deli in the Raymond Rd (east) face, s 21..35 from the north corner
  const east = E.find(e => e.nx > 0.6 && e.len > 30);
  if (east) {
    const e = east, g = J.gy(...e.at(28, 0.5)), a = 21, b = 35, y1 = g + 3.0;
    e.box(a - 0.2, b + 0.2, g - 0.6, g + 0.45, -0.3, 0.12, '#3a3a3e');
    e.box(a - 0.2, b + 0.2, g + 0.45, levels[1] - 0.4, -0.3, 0.02, '#26262a');            // fill the open bays behind
    J.glazing(e, a, 27.6, g + 0.45, y1, { bay: 1.3, fr: '#3a3d42', glass: '#2e3640', door: 25.6, dw: 1.0, d: 0.04 });
    J.glazing(e, 28.6, b, g + 0.45, y1, { bay: 1.3, fr: '#3a3d42', glass: '#2e3640', d: 0.04 });
    for (const [p, q] of [[a, 27.6], [28.6, b]]) {
      e.plane(p, q, y1 + 0.15, levels[1] - 0.5, 0.06, '#3e4a58');                         // the clerestory glass
      J.awning(e, p + 0.1, q - 0.1, y1 + 0.05, { col: '#1f1f22', out: 1.1, drop: 0.3, val: 0.2 });
    }
    e.box(27.6, 28.6, g - 0.3, levels[1] - 0.4, 0, 0.3, '#e0dccf');                      // the pale pier between
    // the logo and name on the glass at the south end
    const lc = 22.6;
    J.text(e, lc, g + 1.55, 'MARU', { h: 0.2, col: '#f1eee6', d: 0.32, w: 0.9 });
    J.text(e, lc, g + 1.3, 'ICHI', { h: 0.2, col: '#f1eee6', d: 0.32, w: 0.9 });
    J.text(e, lc, g + 1.05, 'FOOD', { h: 0.15, col: '#f1eee6', d: 0.32, w: 0.9 });
    J.text(e, lc, g + 0.85, '& DELI', { h: 0.15, col: '#f1eee6', d: 0.32, w: 0.9 });
    e.box(lc - 0.2, lc + 0.2, g + 1.85, g + 2.25, 0.26, 0.31, '#f1eee6');
    e.box(lc - 0.55, lc + 0.55, g + 0.7, g + 2.35, 0.2, 0.26, '#1f1f22');
  }
  // stair / elevator towers at three corners (LiDAR bumps): brick with a glazed front and a buff cap
  for (const [x, z, h, ang] of [[106.5, 53.5, 10.0, 0], [181.5, 17.5, 9.3, 0], [194.5, 50.5, 9.2, 0]]) {
    const T = G.rect(G.axes([x, z], F.u), -3, 3, -2.6, 2.6), y = Y(h);
    G.prism(T, foot, y, BRICK);
    G.cap(T, y + 0.25, CG.roof);
    for (const e of G.edges(T)) {
      e.box(-0.2, e.len + 0.2, y - 0.1, y + 0.25, -0.3, 0.25, BUFF);
      e.plane(1.0, e.len - 1.0, levels[0] + 0.4, y - 1.2, 0.03, GLASS);
      for (let yy = levels[1]; yy < y - 1.2; yy += 3.3) e.box(1.0, e.len - 1.0, yy - 0.1, yy + 0.1, 0, 0.08, BUFF);
      e.box(0.8, 1.0, levels[0], y - 1.0, 0, 0.1, BUFF); e.box(e.len - 1.0, e.len - 0.8, levels[0], y - 1.0, 0, 0.1, BUFF);
    }
  }
  return G.mesh();
}
