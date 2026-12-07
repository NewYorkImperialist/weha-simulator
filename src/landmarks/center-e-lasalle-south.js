// landmarks/center-e-lasalle-south.js: the bigger blocks down LaSalle Road toward Arapahoe and Ellsworth.
//
//   w59608442  65 LaSalle Rd, the Webster Bank building (1978, four storeys, ~51,700 sf office; listings + we-ha.com Sept
//              2025). Photos: dark brown brick ground floor, three floors of glass curtain wall above (dark blue-black
//              glass on a light mullion grid), the glass box standing proud over the brick. LiDAR roof 13.7-13.8 m, rooftop
//              plant to 15 m; the roof is white membrane covered in units (Esri aerial).
//   w59651263  102 LaSalle Rd: the 1952 Center post office (assessor: "Post Office" style, brick), USPS + PeoplesBank
//              (2021 branch "between Max Burger and Restaurant Bricco"). One storey, LiDAR 4.2-4.5 m. Street View (Sep 2024): white
//              limestone, PeoplesBank in blue letters, UNITED STATES POST OFFICE on the frieze by the entrance.
//   w447116226 124 LaSalle Rd: Max Burger (+ Verogy offices). LiDAR: a 6.3-7.0 m two-storey core with a one-storey
//              (3.4-3.8 m) glazed front along LaSalle and the north side.
//   w447116220 125 LaSalle Rd: 1963 office block (assessor year; ~17,500 sf). LiDAR 10.4 m flat (three storeys), a 13 m
//              stair/plant box. Street View (Sep 2024): light grey panels with window bands, William Raveis on the ground floor.
import { makeCenterKit } from './center-a-kit.js';
import { CE, shopRun, ribbon, backFace, units, flagpole, windows, board, letters } from './center-e-kit.js';
import { text } from './sign-text.js';

// ---- 65 LaSalle: Webster Bank building ---------------------------------------------------------------------------------
export function eWebster65(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const G = 4.3, H = 13.8, BRICK = '#4f3a33', FLOORS = [G, 7.5, 10.7];
  kit.prism(ring, foot, G, BRICK, 0.7);                                                   // brick base, set back under the glass
  kit.prism(ring, G, H, CE.curtain);                                                       // the glass box
  kit.cap(ring, H + 0.3, '#d8d4cb', 0.3);
  const E = kit.edges(), eF = kit.edgeNear(-215.5, 182.1, E);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.05, e.len + 0.05, G - 0.05, G + 0.55, 0, 0.08, '#cfcfca');                  // light concrete band at the soffit
    e.box(-0.1, e.len + 0.1, H - 0.1, H + 0.45, -0.3, 0.12, '#c9ccce');                   // metal coping
    for (const y of FLOORS.slice(1)) e.box(-0.02, e.len + 0.02, y - 0.45, y + 0.35, 0, 0.05, '#3a4a60'); // spandrel glass
    for (const y of FLOORS.slice(1)) e.box(-0.02, e.len + 0.02, y + 0.35, y + 0.42, 0, 0.09, CE.mullion);
    const n = Math.max(1, Math.round(e.len / 1.55));
    for (let k = 0; k <= n; k++) { const s = e.len * k / n; e.box(s - 0.05, s + 0.05, G + 0.55, H - 0.1, 0, 0.1, CE.mullion); }
    // the brick base, 0.7 m in: windows and doors on the street and lot sides
    const b = kit.frame(...e.at(0, -0.7), ...e.at(e.len, -0.7));
    if (b.nx * e.nx + b.nz * e.nz < 0) continue;                                          // keep the frame's normal outward
    if (e === eF) {
      b.bays(1.5, e.len - 1.5, 5.0, (c, bw, i, nb) => {
        if (i === Math.floor(nb / 2)) { b.plane(c - 1.6, c + 1.6, 0, 3.0, 0.05, CE.glass); b.box(c - 1.8, c + 1.8, 3.0, 3.15, 0, 0.1, CE.dark); return; }
        b.plane(c - 1.7, c + 1.7, 0.7, 3.2, 0.05, CE.glass); b.box(c - 1.8, c + 1.8, 0.55, 0.7, -0.1, 0.12, '#bdb5a8');
      });
      // Webster Bank's navy name board on the base and a projecting blade at the corner
      text(b, e.len * 0.18 + 2.75, 3.4, 'WEBSTER BANK', { h: 0.42, col: '#f1efe8', d: 0.14, w: 5.0 });
    } else if (e.len > 8) {
      b.bays(1.5, e.len - 1.5, 4.0, c => { b.plane(c - 1.3, c + 1.3, 0.9, 3.0, 0.05, CE.glass); });
      if (e.len > 15) { b.plane(e.len / 2 - 0.9, e.len / 2 + 0.9, 0, 2.6, 0.06, CE.door); }
    }
  }
  // rooftop plant (white roof full of units in the aerial)
  units(kit, [ring[0], ring[1], ring[2], ring[5]], H + 0.3, [
    [0.25, 0.3, 3, 2, 1.4], [0.5, 0.3, 3, 2, 1.4], [0.75, 0.35, 3, 2, 1.4], [0.3, 0.65, 2.2, 1.6, 1.1], [0.6, 0.7, 2.2, 1.6, 1.1], [0.45, 0.5, 5, 4, 1.6],
  ]);
  return kit.mesh();
}

// ---- 102 LaSalle: post office + PeoplesBank ----------------------------------------------------------------------------
export function ePostOffice(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 4.4, BRICK = '#e4dfd3', PB = '#1f4e9a';
  kit.prism(ring, foot, H, BRICK);
  kit.cap(ring, H + 0.01, CE.roof, 0.25);
  const E = kit.edges(), eL = kit.edgeNear(-185.2, 276.0, E), eV = kit.edgeNear(-165.5, 259.1, E), eN = kit.edgeNear(-176.6, 263.7, E);
  for (const e of E) {
    if (e.len < 0.8) continue;
    e.box(-0.2, e.len + 0.2, H - 0.45, H + 0.12, -0.3, 0.22, '#e2dccd');                // limestone coping
    e.box(-0.1, e.len + 0.1, foot, 0.5, -0.3, 0.08, '#c9c0ae');                          // granite base
    if (e === eL) {
      // PeoplesBank on LaSalle: glass front in a limestone surround, green board
      e.box(0.8, e.len - 0.8, 0.5, 3.4, 0, 0.12, '#e2dccd');
      e.plane(1.2, e.len - 1.2, 0.5, 3.1, 0.15, CE.glass);
      for (let s = 1.2 + 1.6; s < e.len - 1.6; s += 1.6) e.box(s - 0.05, s + 0.05, 0.5, 3.1, 0, 0.19, CE.dark);
      text(e, e.len / 2, 3.5, 'PEOPLESBANK', { h: 0.42, col: PB, d: 0.2, w: e.len - 3.0 });
    } else if (e === eV) {
      // the post office entrance vestibule: double doors, navy USPS board
      e.plane(0.6, e.len - 0.6, 0, 2.7, 0.05, CE.glass);
      e.box(e.len / 2 - 0.05, e.len / 2 + 0.05, 0, 2.7, 0, 0.1, CE.dark);
      text(e, e.len / 2, 3.15, 'UNITED STATES POST OFFICE', { h: 0.22, col: '#2a2a2e', d: 0.14, w: e.len - 0.8 });
    } else if (e.len > 6 && e.nz < -0.5) {
      // north side on the lot: tall steel windows in limestone frames
      e.bays(1.0, e.len - 1.0, 3.4, c => { e.box(c - 0.85, c + 0.85, 0.8, 3.3, 0, 0.06, '#e2dccd'); e.plane(c - 0.7, c + 0.7, 0.95, 3.15, 0.08, CE.glassUp); e.box(c - 0.03, c + 0.03, 0.95, 3.15, 0, 0.11, CE.dark); });
    } else if (e.len > 6) backFace(e, H, { doors: 1 });
  }
  flagpole(kit, -159.0, 256.6, 0, 9.5, '#2f4a7a');
  kit.box(-159.0, 0, 256.6, 0.6, 0.5, 0.6, '#c9c0ae');
  // a pair of blue collection boxes by the vestibule
  kit.box(-170.0, 0, 257.6, 0.55, 1.2, 0.5, '#2a4c8e');
  kit.box(-171.0, 0, 257.6, 0.55, 1.2, 0.5, '#2a4c8e');
  units(kit, [ring[13], ring[0], ring[5], ring[6]], H, [[0.3, 0.5, 1.8, 1.4, 1.0], [0.6, 0.4, 1.8, 1.4, 1.0]]);
  return kit.mesh();
}

// ---- 124 LaSalle: Max Burger ----------------------------------------------------------------------------------------
export function eMaxBurger(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H1 = 3.7, H2 = 6.9, BRICK = '#8a4535';
  kit.prism(ring, foot, H1, '#2e2e31');
  kit.cap(ring, H1 + 0.01, CE.roofDark, 0.2);
  for (const e of kit.edges()) {
    if (e.len < 0.8) continue;
    e.box(-0.15, e.len + 0.15, H1 - 0.35, H1 + 0.1, -0.3, 0.2, '#1f1f22');
    if ((e.nx < -0.5 || e.nz < -0.5) && e.len > 2.5) {
      // the glazed front: black frames, a red name board over the LaSalle side
      e.plane(0.3, e.len - 0.3, 0.45, H1 - 0.6, 0.05, CE.glass);
      for (let s = 0.3; s <= e.len - 0.3 + 1e-3; s += Math.max(1.2, (e.len - 0.6) / Math.round((e.len - 0.6) / 1.5))) e.box(s - 0.06, s + 0.06, 0.45, H1 - 0.6, 0, 0.1, '#151517');
      e.box(0.2, e.len - 0.2, 0, 0.45, 0, 0.1, BRICK);
      if (e.nx < -0.5 && e.len > 8) { board(e, 0.6, e.len - 0.6, H1 - 0.55, H1 + 0.45, 0.16, '#a3221f', '#151517'); text(e, e.len / 2, H1 - 0.33, 'MAX BURGER', { h: 0.5, col: '#f4efe4', d: 0.24, w: e.len - 2.0 }); }
    } else if (e.len > 4) backFace(e, H1, { doors: 1, coping: '#1f1f22' });
  }
  const C = [[-185.6, 321.0], [-161.0, 319.5], [-159.6, 332.5], [-187.5, 333.5]];
  kit.prism(C, foot, H2, BRICK);
  kit.cap(C, H2 + 0.01, CE.roofDark, 0.2);
  for (const e of kit.edges(C)) {
    e.box(-0.15, e.len + 0.15, H2 - 0.35, H2 + 0.12, -0.3, 0.24, '#d9d2c2');
    windows(e, 1.2, e.len - 1.2, [[4.5, 6.0]], { bay: 2.6, w: 1.2, frame: CE.paintWhite, sill: '#d9d2c2', head: null, glass: CE.glassUp, mullion: false });
  }
  units(kit, C, H2, [[0.4, 0.5], [0.7, 0.5, 1.6, 1.2, 1.0]]);
  return kit.mesh();
}

// ---- 125 LaSalle: 1963 office --------------------------------------------------------------------------------------
export function eLaSalle125(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 10.4, BRICK = '#d6d5d0';
  kit.prism(ring, foot, H, BRICK);
  kit.cap(ring, H + 0.01, CE.roofDark, 0.3);
  const E = kit.edges(), eF = kit.edgeNear(-224.6, 327.1, E);
  for (const e of E) {
    e.box(-0.2, e.len + 0.2, H - 0.5, H + 0.15, -0.3, 0.25, '#d8d0bf');                // precast fascia
    e.box(-0.1, e.len + 0.1, foot, 0.5, -0.3, 0.08, '#bdb5a8');
    for (const [y0, y1] of [[0.9, 2.4], [4.2, 5.8], [7.4, 9.0]]) ribbon(e, 1.0, e.len - 1.0, y0, y1, { bay: 1.5, glass: CE.glassUp, frame: '#d8d0bf', sill: '#d8d0bf' });
    if (e === eF) {
      const c = e.len / 2;
      e.box(c - 2.0, c + 2.0, 0, 3.0, 0, 0.35, '#d8d0bf');
      e.plane(c - 1.6, c + 1.6, 0, 2.7, 0.38, CE.glass);
      e.box(c - 2.4, c + 2.4, 3.0, 3.25, 0, 1.6, '#d8d0bf');                             // entrance canopy
      // William Raveis Real Estate: the navy band with white letters over the ground-floor glass (Street View Sep 2024)
      e.box(1.0, e.len - 1.0, 2.55, 3.15, 0.05, 0.3, '#1f2d52');
      text(e, e.len * 0.25, 2.66, 'WILLIAM RAVEIS', { h: 0.36, col: '#f4f1ea', d: 0.36, w: Math.min(e.len * 0.3, 7) });
    }
  }
  kit.box(-238.5, H, 326.5, 6.5, 2.6, 5.0, '#9a9a96', -0.13);                           // stair / plant box (LiDAR 13 m)
  return kit.mesh();
}
