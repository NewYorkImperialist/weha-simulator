// landmarks/center-a-landmark.js: The Landmark, 11 South Main Street (OSM w1224654329), apartments over Charles Schwab,
// built 2015-16 by the Kaoud family on the site of the old Masonic Temple.
//
// From the We-Ha photos (May 2016: front on South Main, rear from the parking lot) and the 2019 drone photo: orange-red
// brick, a cream cast-stone shop storey with square piers and a stone cornice, two floors of white-trimmed sash windows
// (French doors with black Juliet balconies on the middle bays), a white frieze, then a dark slate mansard storey with
// recessed loggias framed in white and white corner bays that rise through the mansard. The long south side over the
// garage ramp has a cast-stone base, three brick floors with recessed balconies, and the same mansard edge.
// Store pass (2026-12): CHARLES SCHWAB in grey letters on the cast stone and the white planters at the door, from
// Google Street View, Sep 2024 (user-approved visual reference; scratch only, never committed or used as a texture).
// LiDAR (USGS 2016): the South Main block (about 14 m deep) tops out at 15.8 m, the rear wing at 12.4 m.
import { shopKit } from './center-j-kit.js';
import { makeCenterKit, CA, board, letters } from './center-a-kit.js';
import { windows } from './blue-back-kit.js';

export default function landmark(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const J = shopKit(kit, ctx);
  const E = kit.edges();
  const eMain = kit.edgeNear(-31.2, 32.8, E), eSouth = kit.edgeNear(-50.1, 46.9, E), eWest = kit.edgeNear(-73.6, 39.4, E);
  const eNorthW = kit.edgeNear(-74.8, 27.2, E), eNorthM = kit.edgeNear(-64.9, 25.9, E), eNorthE = kit.edgeNear(-44.9, 23.2, E);
  const FRONT = 14.5;                              // depth of the tall South Main block
  const SH = 4.6, F1 = 5.0, FL = 3.0;              // shop storey, first brick floor, floor height
  const HF = 11.6, MF = 15.4;                      // front: frieze top / mansard top
  const HR = 11.2, MR = 12.4;                      // rear: cornice / mansard edge top

  // split the footprint at FRONT m back from South Main: a line parallel to the South Main face
  const ux = eMain.ux, uz = eMain.uz, nx = eMain.nx, nz = eMain.nz;
  const depth = p => (p[0] - eMain.ax) * nx + (p[1] - eMain.az) * nz;   // 0 on the S Main face, negative inside
  const clip = (keepFront) => {
    const out = [], f = p => depth(p) + FRONT;   // >= 0 in the front block
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i], q = ring[(i + 1) % ring.length], fp = f(p), fq = f(q);
      const inP = keepFront ? fp >= 0 : fp <= 0, inQ = keepFront ? fq >= 0 : fq <= 0;
      if (inP) out.push(p);
      if (inP !== inQ) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    return out;
  };
  const front = clip(true), rear = clip(false);

  // ---- masses ----------------------------------------------------------------------------------------------------
  kit.prism(ring, foot, HR, CA.brickNew);
  kit.prism(front, HR - 0.1, HF, CA.brickNew);
  kit.hip(kit.insetRing(rear, 0.05), HR + 0.35, MR, 0.9, CA.slate, CA.roof);
  kit.hip(kit.insetRing(front, 0.05), HF + 0.35, MF, 1.3, CA.slate, CA.roof);
  // the white cornices that the mansards sit on
  for (const e of kit.edges(rear)) e.box(-0.2, e.len + 0.2, HR, HR + 0.38, -0.3, 0.32, CA.white);
  for (const e of kit.edges(front)) e.box(-0.25, e.len + 0.25, HF - 0.9, HF + 0.38, -0.3, 0.3, CA.white);

  const sashes = (e, s0, s1, ys, bay, opts = {}) => windows(e, s0, s1, ys, { bay, w: 1.25, frame: CA.white, sill: CA.castStone, head: CA.castStone, glass: CA.glassUp, ...opts });
  const floors = [0, 1, 2].map(k => [F1 + 0.55 + k * FL, F1 + 0.55 + k * FL + 2.0]);

  // ---- South Main front ------------------------------------------------------------------------------------------
  {
    const e = eMain, L = e.len;
    e.box(-0.15, L + 0.15, foot, SH, -0.3, 0.18, CA.castStone);             // cast-stone shop storey
    e.box(-0.25, L + 0.25, SH, SH + 0.45, -0.3, 0.38, CA.castStone);         // stone cornice over the shops
    e.box(-0.15, L + 0.15, foot, 0.5, -0.3, 0.24, '#9d968b');                 // granite base
    const piers = [0.3, 4.4, 7.6, 12.6, 15.8, L - 0.9];
    piers.forEach(s => e.box(s - 0.45, s + 0.45, 0.5, SH, -0.2, 0.32, CA.castStone));
    for (let i = 0; i < piers.length - 1; i++) {
      const a = piers[i] + 0.5, b = piers[i + 1] - 0.5;
      if (i === piers.length - 2) {                                        // the residents' door, round-headed, dark
        kit.archSolid(e, (a + b) / 2, 1.2, 0.5, 2.4, 0.2, 0.26, '#3b2a22');
        continue;
      }
      e.plane(a, b, 0.6, SH - 1.4, 0.22, CA.shopGlass);
      e.box(a, b, SH - 1.4, SH - 1.28, 0, 0.26, CA.dark);
      e.plane(a, b, SH - 1.28, SH - 0.95, 0.22, CA.glassUp);
    }
    // Charles Schwab name band (painted, no logo)
    J.text(e, 10.1, SH - 0.92, 'CHARLES SCHWAB', { h: 0.5, col: '#5f5c58', d: 0.4, w: 8.6 });
    for (const sp of [3.4, 16.6]) J.planter(...e.at(sp, 0.9), { r: 0.35, h: 0.5, col: '#e8e4da', square: true, plant: '#5b7a3a' });
    e.box(2.0, 2.4, SH - 1.0, SH - 0.4, 0, 0.28, '#2f6fb0');                // the small blue blade sign
    // brick floors: six windows a row; French doors with Juliet balconies on the middle pairs
    const cols = [2.6, 5.6, 8.6, 11.7, 14.7, 17.6].map(c => c * L / 20.3);
    cols.forEach((c, i) => {
      for (let k = 0; k < 2; k++) {
        const [y0, y1] = floors[k], fr = (i === 1 || i === 3) || (k === 0 && i === 5);
        const w = fr ? 1.5 : 1.15, yy0 = fr ? y0 - 0.55 : y0;
        e.plane(c - w / 2, c + w / 2, yy0, y1, 0.04, CA.glassUp);
        e.box(c - w / 2 - 0.15, c + w / 2 + 0.15, yy0 - 0.2, yy0, -0.1, 0.16, CA.castStone);
        e.box(c - w / 2 - 0.15, c + w / 2 + 0.15, y1, y1 + 0.28, -0.1, 0.14, CA.castStone);
        e.box(c - 0.04, c + 0.04, yy0, y1, 0, 0.08, CA.white);
        e.box(c - w / 2, c + w / 2, y1 - 0.55, y1 - 0.48, 0, 0.08, CA.white);
        if (fr) {                                                            // Juliet balcony: slab + black rail
          e.box(c - w / 2 - 0.45, c + w / 2 + 0.45, yy0 - 0.25, yy0 - 0.05, 0, 0.75, CA.castStone);
          e.box(c - w / 2 - 0.4, c + w / 2 + 0.4, yy0 + 0.9, yy0 + 0.96, 0.6, 0.7, CA.dark);
          for (let t = 0; t <= 6; t++) { const s = c - w / 2 - 0.4 + (w + 0.8) * t / 6; e.box(s - 0.025, s + 0.025, yy0 - 0.05, yy0 + 0.92, 0.62, 0.68, CA.dark); }
        }
      }
    });
    // the white corner bays: from the second brick floor up through the mansard
    for (const [s0, s1] of [[-0.1, 2.3], [L - 2.3, L + 0.1]]) {
      e.box(s0, s1, F1 + FL - 0.2, MF + 0.4, -0.3, 0.35, CA.white);
      e.box(s0 - 0.12, s1 + 0.12, MF + 0.4, MF + 0.7, -0.3, 0.5, CA.white);
      const c = (s0 + s1) / 2;
      for (const [y0, y1] of [floors[1], [HF + 0.7, HF + 2.6]]) e.plane(c - 0.55, c + 0.55, y0, y1, 0.37, CA.glassUp);
    }
    // loggias in the mansard: four white-framed openings standing out of the slope
    for (const c of [4.9, 8.85, 12.0, 15.6].map(c => c * L / 20.3)) {
      const w = 3.0;
      e.box(c - w / 2, c + w / 2, HF + 0.4, HF + 3.25, -1.2, 0.05, CA.white);
      e.plane(c - w / 2 + 0.2, c + w / 2 - 0.2, HF + 0.45, HF + 2.95, 0.07, '#4a4540');
      e.box(c - w / 2 + 0.2, c + w / 2 - 0.2, HF + 0.45, HF + 1.45, 0.06, 0.12, CA.dark);
      e.box(c - w / 2 - 0.1, c + w / 2 + 0.1, HF + 3.25, HF + 3.45, -1.25, 0.15, CA.white);
    }
  }

  // ---- the long south side (garage ramp) and the other faces -----------------------------------------------------
  for (const e of E) {
    if (e === eMain || e.len < 1.5) continue;
    const L = e.len;
    if (e === eNorthE) {                                                    // party wall with 7 S Main: plain
      continue;
    }
    e.box(-0.1, L + 0.1, foot, 3.4, -0.3, 0.16, CA.castStone);             // cast-stone base storey
    e.box(-0.2, L + 0.2, 3.4, 3.75, -0.3, 0.3, CA.castStone);
    e.box(-0.1, L + 0.1, foot, 0.45, -0.3, 0.22, '#8f8a82');                 // fieldstone plinth
    const floorsR = [0, 1, 2].map(k => [4.3 + k * 2.3, 4.3 + k * 2.3 + 1.6]);
    if (e === eSouth) {
      // garage door near the west end, residents' entry next to it
      e.plane(L - 15, L - 10, 0, 2.6, 0.18, '#a1896a');
      e.box(L - 15.3, L - 9.7, 2.6, 2.85, 0, 0.3, CA.castStone);
      e.plane(L - 8.5, L - 6.8, 0, 2.4, 0.18, '#5c7f86');
      e.plane(L - 6.4, L - 4.9, 0, 2.4, 0.18, '#5c7f86');
      // bays of windows with recessed balconies every third bay
      e.bays(0.8, L - 0.8, 3.5, (c, bw, i) => {
        const balcony = i % 3 === 1;
        for (const [y0, y1] of floorsR) {
          if (balcony) {
            e.plane(c - 1.1, c + 1.1, y0 - 0.5, y1 + 0.2, 0.02, '#3e3936');
            e.box(c - 1.1, c + 1.1, y0 - 0.5, y0 + 0.45, 0.02, 0.08, CA.dark);
            e.box(c - 1.3, c + 1.3, y0 - 0.7, y0 - 0.5, -0.1, 0.18, CA.castStone);
          } else {
            e.plane(c - 0.7, c + 0.7, y0, y1, 0.04, CA.glassUp);
            e.box(c - 0.85, c + 0.85, y0 - 0.18, y0, -0.1, 0.15, CA.castStone);
            e.box(c - 0.85, c + 0.85, y1, y1 + 0.22, -0.1, 0.13, CA.castStone);
            e.box(c - 0.04, c + 0.04, y0, y1, 0, 0.08, CA.white);
          }
        }
      });
      // name panel on the base (painted, no text)
      board(e, L - 3.8, L - 1.0, 1.9, 2.6, 0.2, CA.white, null);
    } else {
      e.bays(0.8, L - 0.8, 3.6, (c) => {
        for (const [y0, y1] of floorsR) {
          e.plane(c - 0.65, c + 0.65, y0, y1, 0.04, CA.glassUp);
          e.box(c - 0.8, c + 0.8, y0 - 0.18, y0, -0.1, 0.15, CA.castStone);
          e.box(c - 0.8, c + 0.8, y1, y1 + 0.22, -0.1, 0.13, CA.castStone);
        }
      });
    }
  }
  return kit.mesh();
}
