// landmarks/center-a-firehouse.js: Firehouse Square, 21 Brace Road (OSM w67688741): the Center fire station of 1925
// (McIntyre & Ahern), headquarters until 1991, now shops and offices (Pompanoosuc Mills furniture).
//
// From the 1920s photo (West Hartford Archives via We-Ha) and LiDAR: two storeys of dark red brick under a big
// side-gabled slate roof running along Brace Road, white eaves cornice, a stone-trimmed round-arched entrance at the west
// end, three wide apparatus doors (today glazed shopfronts) under a band of stone, and on the upper floor square sash
// windows, round-arched ones, and a triple arched window in a stone frame over the middle door. A small window in each
// gable. Behind it a flat-roofed rear wing with the old hose-drying tower. LiDAR (USGS 2016): eaves about 7.2 m, ridge
// 11.5 m, the tower about 12 m, the rear wing about 7.5 m.
import { makeCenterKit, CA, letters } from './center-a-kit.js';

export default function firehouse(ctx) {
  const kit = makeCenterKit(ctx), { foot, base } = kit;
  const Y = v => v - base;
  const EAVE = Y(7.3), RIDGE = Y(11.6), F2 = Y(4.3);
  const BR = '#8a3e30';
  kit.fascia = CA.white;
  // the main block (the footprint's front part along Brace Road) and the rear wing
  const M = [[-95.3, -115.0], [-77.7, -118.5], [-75.6, -108.3], [-93.0, -104.4]];
  const W2 = [[-92.6, -104.6], [-77.9, -107.6], [-77.6, -100.4], [-90.8, -97.8]];
  kit.prism(M, foot, EAVE, BR);
  kit.prism(W2, foot, Y(7.6), BR);
  kit.cap(W2, Y(7.6) + 0.01, CA.roof, 0.25);
  // hose tower at the rear west corner
  const T = [[-92.2, -103.0], [-88.4, -103.8], [-87.6, -99.6], [-91.4, -98.8]];
  kit.prism(T, foot, Y(12.0), BR);
  kit.cap(T, Y(12.0) + 0.01, CA.roof);
  for (const e of kit.edges(T)) { e.box(-0.15, e.len + 0.15, Y(12.0) - 0.45, Y(12.0) + 0.1, -0.3, 0.25, CA.white); e.box(e.len / 2 - 0.4, e.len / 2 + 0.4, Y(9.0), Y(10.6), 0, 0.05, CA.glassUp); }
  for (const e of kit.edges(W2)) {
    if (e.len < 3) continue;
    e.box(-0.1, e.len + 0.1, Y(7.6) - 0.35, Y(7.6) + 0.1, -0.3, 0.2, CA.white);
    e.bays(1, e.len - 1, 3.2, c => { e.plane(c - 0.6, c + 0.6, 1.0, 2.6, 0.04, CA.glassUp); e.plane(c - 0.6, c + 0.6, F2 + 0.6, F2 + 2.2, 0.04, CA.glassUp); });
  }

  const ME = kit.edges(M);
  const eFront = ME[0], eEast = ME[1], eBack = ME[2], eWest = ME[3];
  for (const e of ME) {
    e.box(-0.1, e.len + 0.1, foot, 0.45, -0.3, 0.12, CA.castStone);
    e.box(-0.15, e.len + 0.15, EAVE - 0.5, EAVE, -0.3, 0.3, CA.white);          // eaves cornice
  }
  // the gable walls (east and west ends) and the roof
  kit.pitched(M[0], M[1], M[2], M[3], EAVE, RIDGE, CA.slate, { wallCol: BR, over: 0.45, gableOver: 0.3 });
  // ---- Brace Road front ----
  {
    const e = eFront, L = e.len;
    const sa = (c, w, y0, y1) => { e.plane(c - w / 2, c + w / 2, y0, y1, 0.04, CA.glassUp); e.box(c - w / 2 - 0.12, c + w / 2 + 0.12, y0 - 0.2, y0, -0.1, 0.16, CA.castStone); e.box(c - 0.04, c + 0.04, y0, y1, 0, 0.08, CA.white); e.box(c - w / 2, c + w / 2, (y0 + y1) / 2 - 0.04, (y0 + y1) / 2 + 0.04, 0, 0.08, CA.white); };
    // west entrance: round-arched stone surround with a dark door
    const ce = L - 2.6;          // the entrance is at the east end (left in the photo, seen from Brace Rd)
    kit.archSolid(e, ce, 2.4, 0, 2.5, 0, 0.22, CA.castStone);
    kit.archSolid(e, ce, 1.7, 0, 2.3, 0, 0.26, '#3c2f28');
    // three former apparatus bays, now glass shopfronts under a stone lintel band
    const bays = [7.2, 11.2, 15.2].map(c => L - c * L / 17.95);
    for (const c of bays) {
      e.box(c - 1.75, c + 1.75, 3.55, 3.85, -0.1, 0.16, CA.castStone);
      e.plane(c - 1.6, c + 1.6, 0.3, 3.55, 0.05, CA.shopGlass);
      e.box(c - 1.6, c + 1.6, 2.6, 2.7, 0, 0.1, CA.dark);
      for (const f of [-0.8, 0, 0.8]) e.box(c + f - 0.05, c + f + 0.05, 0.3, 3.55, 0, 0.1, CA.dark);
      e.box(c - 1.6, c + 1.6, 0, 0.3, 0, 0.12, CA.dark);
    }
    // a painted name band between the floors (Firehouse Square), text-free impression
    e.box(1.0, L - 5.4, 3.95, 4.45, 0, 0.12, CA.castStone);
    letters(e, 3.2, L - 7.6, 4.05, 4.35, 0.15, '#4a3a32');
    // upper floor: square sash, arched, the triple arched centre window, arched, square sash
    const yU0 = F2 + 0.9, yU1 = EAVE - 0.9;
    sa(1.6, 1.1, yU0, yU1);
    for (const c of [4.4, L - 4.0]) { kit.archSolid(e, c, 1.3, yU0, yU1 - 0.65, 0, 0.06, CA.glassUp); e.box(c - 0.8, c + 0.8, yU0 - 0.2, yU0, -0.1, 0.16, CA.castStone); }
    const cm = bays[1];
    e.box(cm - 1.9, cm + 1.9, yU0 - 0.35, yU1 + 0.25, -0.1, 0.14, CA.castStone);
    for (const d of [-1.1, 0, 1.1]) kit.archSolid(e, cm + d, 0.8, yU0, yU1 - 0.4, 0.14, 0.18, CA.glassUp);
    sa(L - 1.6, 1.1, yU0, yU1);
  }
  // ---- the east side (towards North Main) and the back: plain sash windows ----
  for (const e of [eEast, eWest, eBack]) {
    if (e === eBack) continue;
    e.bays(1.2, e.len - 1.2, 3.2, c => {
      for (const [y0, y1] of [[1.0, 3.0], [F2 + 0.9, EAVE - 0.9]]) { e.plane(c - 0.55, c + 0.55, y0, y1, 0.04, CA.glassUp); e.box(c - 0.7, c + 0.7, y0 - 0.2, y0, -0.1, 0.16, CA.castStone); }
    });
    // small window in the gable
    e.box(e.len / 2 - 0.35, e.len / 2 + 0.35, EAVE + 1.6, EAVE + 2.6, 0, 0.05, CA.glassUp);
  }
  // chimney on the ridge near the west end
  { const w = [(M[0][0] + M[3][0]) / 2, (M[0][1] + M[3][1]) / 2], u = [eFront.ux, eFront.uz]; kit.box(w[0] + u[0] * 2.2, RIDGE - 1.5, w[1] + u[1] * 2.2, 1.1, 2.1, 0.7, BR); }
  return kit.mesh();
}
