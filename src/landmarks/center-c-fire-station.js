// landmarks/center-c-fire-station.js: West Hartford Fire Department Station No. 2, 20 Brace Road (OSM w156026096),
// built 1991 across the street from the 1925 Brace Road firehouse (now Firehouse Square, 21 Brace Rd).
//
// From the photo in we-ha.com's 2024 open-house story (the station from Brace Road) and the 2016 LiDAR: a Colonial
// Revival station: red brick ground storey, white clapboard above, grey asphalt-shingle gables. In the middle a
// front-gabled two-storey block (ridge ~8.5 m over the street, a lunette vent in the gable) with a white columned entry
// porch carrying the FIRE STATION NO. 2 sign board; east of it the apparatus room under an east-west gable with three
// white glass-panelled overhead doors; west of it a lower two-storey wing. Six-over-six windows with black shutters.
import { CC, makeCC } from './center-c-kit.js';

export default function fireStation(ctx) {
  const { heightAt } = ctx;
  const C = makeCC(ctx), { kit, Y, disc } = C, foot = kit.foot;
  const BRICK = '#9c4a38', WHITE = CC.white, ROOF = '#5e5c60', SHUT = '#222428';
  // the building is turned ~14.5 degrees: a runs east along Brace Road, b runs south toward the street
  const L = C.local(-93.0, -165.0, -0.253);
  const g = heightAt(...L.W(-6, 14)) ;            // ground at the porch
  const r = v => Y(g) + v;                        // heights above the ground in front
  const BR = r(3.4);                              // top of the brick storey

  // west wing, centre block, apparatus wing (+ its narrow east end)
  const parts = [
    { a0: -14.6, a1: -9.4, b0: -10.9, b1: 10.5, e: r(5.9), k: r(8.3), along: 'b' },
    { a0: -9.4, a1: -3.0, b0: -10.9, b1: 12.1, e: r(6.3), k: r(8.6), along: 'b' },
    { a0: -3.0, a1: 12.1, b0: -10.9, b1: 9.6, e: r(6.1), k: r(8.5), along: 'a' },
    { a0: 12.1, a1: 14.8, b0: -10.9, b1: 5.1, e: r(5.4), k: r(7.2), along: 'a' },
  ];
  for (const p of parts) {
    L.box(p.a0, p.a1, foot, BR, p.b0, p.b1, BRICK);
    L.box(p.a0 + 0.02, p.a1 - 0.02, BR, p.e, p.b0 + 0.02, p.b1 - 0.02, WHITE);
    L.box(p.a0 - 0.06, p.a1 + 0.06, BR - 0.05, BR + 0.22, p.b0 - 0.06, p.b1 + 0.06, WHITE);        // band at the brick top
    L.gable(p.a0, p.a1, p.b0, p.b1, p.e, p.k, ROOF, WHITE, { along: p.along, trimCol: WHITE, ob: 0.4, oa: 0.4 });
    // clapboard lines on the white storey
    for (let y = BR + 0.5; y < p.e - 0.2; y += 0.5) L.box(p.a0 - 0.03, p.a1 + 0.03, y, y + 0.05, p.b0 - 0.03, p.b1 + 0.03, '#dedad0');
  }
  // the centre block's gable: a half-round lunette vent
  { const E = L.faceA(-9.4, -3.0, 12.1, 1); const s = E.S(-6.2); disc(E, s, r(7.2), 0.55, 0.06, '#d8d3c8', 10); }

  // windows: six-over-six sash with black shutters, both storeys, on the street side and the west end
  const sash = (E, s, y0, y1, w = 0.95) => {
    E.box(s - w / 2 - 0.1, s + w / 2 + 0.1, y0 - 0.15, y1 + 0.12, -0.05, 0.08, WHITE);
    E.plane(s - w / 2, s + w / 2, y0, y1, 0.1, CC.glassUp);
    E.box(s - w / 2, s + w / 2, (y0 + y1) / 2 - 0.04, (y0 + y1) / 2 + 0.04, 0.1, 0.14, WHITE);
    for (const o of [-1, 1]) E.box(s + o * (w / 2 + 0.14) - (o < 0 ? 0.42 : 0), s + o * (w / 2 + 0.14) + (o > 0 ? 0.42 : 0), y0, y1, 0.02, 0.09, SHUT);
  };
  {
    const E = L.faceA(-14.6, -9.4, 10.5, 1);
    for (const a of [-13.2, -10.8]) { sash(E, E.S(a), r(1.0), r(2.7)); sash(E, E.S(a), r(4.0), r(5.5)); }
  }
  {
    const E = L.faceA(-9.4, -3.0, 12.1, 1);
    for (const a of [-8.3, -4.1]) sash(E, E.S(a), r(4.0), r(5.6));
    for (const a of [-8.4, -4.0]) sash(E, E.S(a), r(1.0), r(2.7));
  }
  {
    const E = L.faceB(-10.9, 10.5, -14.6, -1);
    for (const b of [-7.5, -3, 1.5, 6]) { sash(E, E.S(b), r(1.0), r(2.7)); sash(E, E.S(b), r(4.0), r(5.4)); }
  }
  for (const [a0, a1, bl, dir] of [[-14.6, 14.8, -10.9, -1]]) {
    const E = L.faceA(a0, a1, bl, dir);
    for (let a = a0 + 2; a < a1 - 1; a += 4.2) sash(E, E.S(a), r(4.0), r(5.3));
  }
  // the entry porch: four white columns, an entablature carrying the sign board, a low hipped roof
  {
    const A0 = -8.8, A1 = -3.3, P0 = 12.1, P1 = 14.6, top = r(3.6);
    L.box(A0 - 0.2, A1 + 0.2, foot, r(0.25), P0 - 0.1, P1 + 0.3, CC.concrete);
    for (const a of [A0 + 0.25, A0 + 2.1, A1 - 2.1, A1 - 0.25]) L.cyl(a, P1 - 0.2, 0.17, 0.15, r(0.25), top, WHITE, 8);
    L.box(A0 - 0.1, A1 + 0.1, top, top + 0.75, P0, P1 + 0.1, WHITE);
    L.box(A0 + 0.6, A1 - 0.6, top + 0.12, top + 0.62, P1 + 0.1, P1 + 0.16, '#f7f5ef');                     // sign board
    L.box(A0 + 1.2, A1 - 1.2, top + 0.3, top + 0.44, P1 + 0.16, P1 + 0.19, '#2a2a2e');                     // the lettering, as a band
    L.hip(A0 - 0.1, A1 + 0.1, P0, P1 + 0.1, top + 0.75, top + 1.5, ROOF, 0.25);
    const E = L.faceA(A0, A1, P0, 1);
    E.box(E.S(-6.6), E.S(-5.4), r(0.25), r(2.6), 0, 0.08, WHITE);
    E.plane(Math.min(E.S(-6.45), E.S(-5.55)), Math.max(E.S(-6.45), E.S(-5.55)), r(0.25), r(2.45), 0.1, CC.glassUp);
  }
  // the apparatus room: three overhead doors with glass panel grids, white piers
  {
    const E = L.faceA(-3.0, 12.1, 9.6, 1);
    for (const a of [-0.2, 4.6, 9.4]) {
      const s = E.S(a), w = 3.9, h = r(4.3);
      E.box(s - w / 2 - 0.35, s + w / 2 + 0.35, foot, h + 0.35, -0.05, 0.12, WHITE);
      E.plane(s - w / 2, s + w / 2, r(0), h, 0.13, '#e9e6df');
      E.plane(s - w / 2 + 0.12, s + w / 2 - 0.12, r(0.7), h - 0.25, 0.15, '#6f7f92');           // full-view glass
      for (let k = 1; k < 4; k++) E.box(s - w / 2 + k * w / 4 - 0.05, s - w / 2 + k * w / 4 + 0.05, r(0), h, 0.13, 0.19, '#ebe8e1');
      for (let k = 1; k < 5; k++) { const y = r(0.7) + (h - 0.25 - r(0.7)) * k / 5; E.box(s - w / 2, s + w / 2, y - 0.05, y + 0.05, 0.13, 0.19, '#ebe8e1'); }
    }
    // a small cross gable over the doors (photo: the bay wing carries a gable facing the street)
  }
  return kit.mesh();
}
