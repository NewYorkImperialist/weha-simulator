// landmarks/center-a-farmington-row.js: the small shop buildings on the first block of Farmington Avenue west of Main.
//
//   south side, east to west (between 1 South Main and the Barcelona / Bartaco block):
//     w88236356  953 Farmington   Arugula Bistro; two storeys, cream painted brick, flat roof with a front parapet (8.8 m)
//     w88236374  959 Farmington   a front-gabled two-storey shop building, beige stucco over ledgestone, ridge 9.4 m
//     w62371720  965 Farmington   Hartford Baking Co.: one tall storey + mezzanine, white painted brick (6.9 m)
//     w62371721  967 Farmington   Milkcraft, Robeks, Ten Thousand Villages (Les Cheveux behind): red brick on Farmington,
//                                 a long two-storey red-brick back wing with white cornices on the parking lot (6.6 m)
//   north side:
//     w59652347  968 Farmington   a two-storey shop-and-office block, front painted cream (8.4 m): Kimberly Boutique,
//                                 Kimberly Gift, Bohdii, Center Framing & Art (Google Street View, Sep 2024)
//
// Sources: the 2019 drone photo of the Center (Flickr, looking east over this row), Esri aerial, the We-Ha 2021 street
// photo next door, the Commons night photo of the white pier arcade further along Farmington; heights from USGS 2016
// LiDAR. Shop names, signs, colours and upper-floor details: Google Street View (Sep 2024; visual reference only).
import { makeCenterKit, CA } from './center-a-kit.js';
import { windows } from './blue-back-kit.js';
import { makeDress, text } from './sign-text.js';

// ---- 953 Farmington (Arugula) ---------------------------------------------------------------------------------------
export function centerA953(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 8.0, P = 8.8, COL = '#ecebe6', D = makeDress(ctx, kit), BK = '#1e1e20';
  const E = kit.edges(), eF = kit.edgeNear(-67.2, -13.4, E);
  kit.prism(ring, foot, H, COL);
  kit.cap(ring, H + 0.01, CA.roof, 0.25);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.1, e.len + 0.1, H - 0.2, H + 0.1, -0.3, 0.14, CA.white);
    if (e === eF) {
      e.box(-0.05, e.len + 0.05, H, P, -0.3, 0.06, COL);                     // front parapet
      e.box(-0.25, e.len + 0.25, P - 0.25, P + 0.05, -0.3, 0.3, CA.white);
      // Street View (Sep 2024): white with black trim; a lavender awning, then ARUGULA on a white board; lavender
      // umbrellas over the sidewalk patio
      D.shopRow(e, 0.3, e.len - 0.3, [
        { w: 1.0, name: '', awn: '#7f76c8', frame: BK, door: 'c', bulk: BK },
        { w: 1.2, name: 'ARUGULA', board: '#f4f2ec', col: '#2a2a2e', h: 0.34, border: BK, frame: BK, door: 'r', bulk: BK },
      ], { SH: 3.9, foot, pier: BK, piers: 0.3 });
      windows(e, 0.8, e.len - 0.8, [[4.8, 6.7]], { bay: 2.5, w: 1.15, frame: BK, sill: CA.white, head: BK, glass: CA.glassUp });
      for (const f of [0.25, 0.5, 0.75]) { const [x, z] = e.at(e.len * f, 2.4); D.cafe(x, z, { chairs: 2, umbrella: '#7f76c8' }); }
    } else {
      windows(e, 1.2, e.len - 1.2, [[4.8, 6.6]], { bay: 3.6, w: 1.0, frame: CA.white, sill: CA.white, head: null, glass: CA.glassUp, mullion: false });
    }
  }
  return kit.mesh();
}

// ---- 959 Farmington: front-gabled ------------------------------------------------------------------------------------
export function centerA959(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  kit.fascia = CA.white;
  const EAVE = 6.4, RIDGE = 9.4, COL = '#ddd3c2', DR = makeDress(ctx, kit), BK = '#1e1e20';
  const E = kit.edges(), eF = kit.edgeNear(-77.4, -9.2, E);
  // the gabled main house: a rectangle from the Farmington face back 13 m
  const A = eF.at(eF.len, 0), B = eF.at(eF.len, -13.6), C = eF.at(0, -13.6), D = eF.at(0, 0);
  kit.prism(ring, foot, 4.2, COL);                                           // the full footprint at one storey
  kit.cap(ring, 4.21, CA.roof, 0.2);
  kit.prism([D, A, B, C], foot, EAVE, COL);
  // ridge runs back from the street: A-B is one eave line, D-C the other
  kit.pitched(A, B, C, D, EAVE, RIDGE, CA.slate, { wallCol: COL, over: 0.35, gableOver: 0.35 });
  // Street View (Sep 2024): beige stucco over a ledgestone shop storey, a balustraded balcony band, a black awning and a
  // black name board (its name is not legible in any capture: it ends "-WANI", so the board is left blank)
  eF.box(-0.05, eF.len + 0.05, foot, 3.9, -0.3, 0.06, '#a89379');
  DR.shopRow(eF, 0.3, eF.len - 0.3, [{ w: 1, name: '', awn: BK, frame: BK, door: 'r', bulk: '#a89379' }], { SH: 3.8, foot, pier: null });
  eF.box(eF.len / 2 - 1.5, eF.len / 2 + 1.5, 3.25, 3.7, 0.1, 0.2, BK);
  eF.box(-0.15, eF.len + 0.15, 3.9, 4.1, -0.3, 0.3, CA.white);
  eF.box(0.2, eF.len - 0.2, 4.1, 4.2, 0, 0.3, CA.white);
  for (let s2 = 0.5; s2 < eF.len - 0.3; s2 += 0.32) eF.box(s2 - 0.06, s2 + 0.06, 4.2, 4.85, 0.12, 0.24, CA.white);
  eF.box(0.2, eF.len - 0.2, 4.85, 4.97, 0, 0.3, CA.white);
  // corner boards and the gable window pair
  for (const s of [0.05, eF.len - 0.05]) eF.box(s - 0.12, s + 0.12, 0, EAVE, -0.1, 0.08, CA.white);
  windows(eF, eF.len / 2 - 1.6, eF.len / 2 + 1.6, [[5.05, 6.2]], { bay: 1.6, w: 0.95, frame: BK, sill: CA.white, head: CA.white, glass: CA.glassUp });
  eF.box(eF.len / 2 - 0.45, eF.len / 2 + 0.45, 7.1, 7.9, 0, 0.05, CA.glassUp);
  return kit.mesh();
}

// ---- 965 Farmington -------------------------------------------------------------------------------------------------
export function centerA965(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 6.9, D = makeDress(ctx, kit), OR = '#d4532a';
  const E = kit.edges(), eF = kit.edgeNear(-87.8, -5.6, E);
  kit.prism(ring, foot, H, CA.paintWhite);
  kit.cap(ring, H + 0.01, CA.roof, 0.25);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.15, e.len + 0.15, H - 0.3, H + 0.08, -0.3, 0.2, CA.white);
    if (e === eF) {
      // Hartford Baking Co. (Street View Sep 2024): white-painted brick, orange window frames, "hartford" in big orange
      // letters (script on the real wall) with BAKING CO under it, black gooseneck lamps, white bistro chairs
      D.shopRow(e, 0.3, e.len - 0.3, [{ w: 1, name: '', frame: OR, door: 'l', bulk: OR, mull: 1.2 }], { SH: 3.6, foot, pier: null });
      text(e, e.len * 0.42, 3.95, 'HARTFORD', { h: 0.6, col: OR, d: 0.1, w: e.len * 0.6 });
      text(e, e.len * 0.42 + e.len * 0.15, 3.68, 'BAKING CO', { h: 0.17, col: '#8a8a8a', d: 0.1 });
      windows(e, 1.0, e.len - 1.0, [[5.2, 6.3]], { bay: 2.3, w: 1.6, frame: OR, sill: CA.white, head: null, glass: CA.glassUp });
      for (let k = 1; k <= 4; k++) { const s2 = e.len * k / 5; e.box(s2 - 0.04, s2 + 0.04, 6.4, 6.55, 0, 0.5, '#1e1e20'); e.box(s2 - 0.1, s2 + 0.1, 6.3, 6.4, 0.42, 0.6, '#1e1e20'); }
      for (const f of [0.35, 0.65]) { const [x, z] = e.at(e.len * f, 1.8); D.cafe(x, z, { chairs: 2, chair: '#f1efe9', top: '#f1efe9' }); }
    }
  }
  return kit.mesh();
}

// ---- 967 Farmington --------------------------------------------------------------------------------------------------
export function centerA967(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 6.7, FRONT = 9.5, D = makeDress(ctx, kit);
  const E = kit.edges(), eF = kit.edgeNear(-98.9, -0.8, E), eLot = kit.edgeNear(-85, 14, E);
  kit.prism(ring, foot, H, CA.brick);
  kit.cap(ring, H + 0.01, CA.roof, 0.25);
  // the white front part on Farmington
  const F = [eF.at(0, 0.02), eF.at(eF.len, 0.02), eF.at(eF.len, -FRONT), eF.at(0, -FRONT)];
  kit.prism(F, foot, H + 0.25, CA.brick);
  kit.cap(F, H + 0.26, CA.roof, 0.2);
  const fe = kit.edges(F);
  for (const e of fe) e.box(-0.15, e.len + 0.15, H - 0.1, H + 0.45, -0.3, 0.26, CA.white);
  // Street View (Sep 2024): red brick, three wide upper windows in white pedimented frames with black Juliet balconies;
  // Milkcraft (timber board, black-and-white striped awning), Robeks Juice, Ten Thousand Villages (OSM still lists
  // The Toy Shop at 967C; it is not on this front)
  const e0 = fe[0];
  D.shopRow(e0, 0.3, e0.len - 0.3, [
    { w: 1, name: 'MILKCRAFT', board: '#6b5a44', col: '#f1ede4', h: 0.3, awn: '#1e1e20', stripe: '#f4f2ec', frame: '#1e1e20', door: 'r', bulk: '#1e1e20' },
    { w: 1, name: 'ROBEKS JUICE', board: '#f4f2ec', col: '#2f8a3a', h: 0.26, frame: '#1e1e20', door: 'l', bulk: CA.brick },
    { w: 1, name: 'TEN THOUSAND VILLAGES', board: '#f4f2ec', col: '#7a2a2a', h: 0.16, frame: '#1e1e20', door: 'c', bulk: CA.brick },
  ], { SH: 3.9, foot, pier: null });
  e0.bays(0.3, e0.len - 0.3, e0.len / 3, c => {
    e0.box(c - 1.6, c + 1.6, 4.4, 6.1, 0, 0.1, CA.white);
    e0.plane(c - 1.4, c + 1.4, 4.55, 5.95, 0.16, CA.glassUp);
    for (const k of [-0.47, 0.47]) e0.box(c + k - 0.04, c + k + 0.04, 4.55, 5.95, 0.1, 0.2, CA.white);
    kit.pediment(e0, c - 1.75, c + 1.75, 6.1, 0.35, 0.0, 0.2, CA.white);
    e0.box(c - 0.6, c + 0.6, 4.55, 4.6, 0.3, 0.6, '#1e1e20');                  // Juliet balcony
    e0.box(c - 0.6, c + 0.6, 5.05, 5.1, 0.3, 0.6, '#1e1e20');
    for (const k of [-0.55, 0, 0.55]) e0.box(c + k - 0.025, c + k + 0.025, 4.6, 5.05, 0.5, 0.55, '#1e1e20');
  });
  // the brick back wing: white cornices, two floors of windows facing the lot, a bay at the south end
  for (const e of E) {
    if (e.len < 2 || e === eF) continue;
    e.box(-0.15, e.len + 0.15, H - 0.35, H + 0.08, -0.3, 0.28, CA.white);
    e.box(-0.1, e.len + 0.1, foot, 0.35, -0.3, 0.1, CA.castStone);
    if (e === eLot) {
      windows(e, FRONT + 1, e.len - 1.0, [[1.0, 2.6], [3.9, 5.6]], { bay: 3.0, w: 1.1, frame: CA.white, sill: CA.castStone, head: CA.castStone, glass: CA.glassUp });
      e.box(FRONT + 0.5, FRONT + 1.6, 0, 2.4, 0, 0.05, '#3d4b45');           // back door (salon)
    } else if (e.len > 6) {
      windows(e, 1.0, e.len - 1.0, [[3.9, 5.6]], { bay: 3.2, w: 1.0, frame: CA.white, sill: CA.castStone, head: null, glass: CA.glassUp, mullion: false });
    }
  }
  return kit.mesh();
}

// ---- 968 Farmington (north side) ------------------------------------------------------------------------------------
export function centerA968(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 8.4;
  const E = kit.edges(), eF = kit.edgeNear(-104.1, -26.7, E), eE = kit.edgeNear(-96.8, -40, E);
  kit.prism(ring, foot, H, '#8e4a3a');
  kit.cap(ring, H + 0.01, CA.roofLight, 0.3);
  for (const e of E) {
    e.box(-0.2, e.len + 0.2, H - 0.25, H + 0.12, -0.3, 0.28, CA.castStone);
    e.box(-0.1, e.len + 0.1, H - 1.05, H - 0.85, -0.3, 0.12, CA.castStone);
    if (e === eF) {
      // Street View (Sep 2024): the front is painted cream over brick, pilasters between four shops with brick
      // bulkheads, white or black name boards, white flower boxes and sandwich boards; wide upper windows.
      const D = makeDress(ctx, kit), L = e.len, CR = '#e3d6b8';
      e.box(-0.12, L + 0.12, foot, H - 0.25, -0.3, 0.05, CR);
      D.shopRow(e, 0.4, L - 0.4, [
        { name: 'KIMBERLY BOUTIQUE', board: '#f4f1ea', col: '#b08a3c', bulk: '#8e4a3a', door: 'r' },
        { name: 'KIMBERLY GIFT', board: '#f4f1ea', col: '#b08a3c', bulk: '#8e4a3a', door: 'r' },
        { name: 'BOHDII', board: '#1f1f22', col: '#f4f1ea', bulk: '#8e4a3a', door: 'r' },
        { name: 'CENTER FRAMING & ART', board: '#f4f1ea', col: '#1f1f22', h: 0.24, bulk: '#8e4a3a', door: 'r' },
      ], { SH: 4.0, B0: 3.35, B1: 3.95, pier: '#d8caa8', piers: 0.6, frame: '#2b2b2e', foot });
      windows(e, 0.8, L - 0.8, [[4.9, 6.9]], { bay: 3.4, w: 2.5, frame: '#2b2b2e', sill: '#d8caa8', head: null, glass: CA.glassUp, off: 0.05 });
      e.box(-0.15, L + 0.15, 4.0, 4.3, -0.3, 0.14, '#d8caa8');                     // the band over the shops
      for (let i = 0; i < 4; i++) {                                                // flower boxes and sandwich boards
        const s = 0.4 + (L - 0.8) * (i + 0.3) / 4, [x, z] = e.at(s, 0.6);
        D.planter(x, z, { w: 0.75, h: 0.45, box: '#f0ece4', flower: i % 2 ? '#c8405a' : '#d77a2a' });
        if (i % 2 === 0) { const [ax, az] = e.at(s + 2.1, 1.0); D.aframe(ax, az, Math.atan2(e.ux, e.uz)); }
      }
    } else if (e === eE) {
      windows(e, 1.2, e.len - 1.2, [[1.2, 3.0], [4.9, 6.9]], { bay: 3.4, w: 1.1, frame: CA.white, sill: CA.castStone, head: CA.castStone, glass: CA.glassUp });
    } else {
      windows(e, 1.5, e.len - 1.5, [[4.9, 6.9]], { bay: 3.6, w: 1.0, frame: CA.white, sill: CA.castStone, head: null, glass: CA.glassUp, mullion: false });
    }
  }
  return kit.mesh();
}
