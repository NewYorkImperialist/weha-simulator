// landmarks/center-a-farmington-row.js: the small shop buildings on the first block of Farmington Avenue west of Main.
//
//   south side, east to west (between 1 South Main and the Barcelona / Bartaco block):
//     w88236356  953 Farmington   Arugula Bistro; two storeys, cream painted brick, flat roof with a front parapet (8.8 m)
//     w88236374  959 Farmington   a front-gabled two-storey house turned shops, white clapboard, ridge 9.4 m
//     w62371720  965 Farmington   one tall storey + mezzanine, white painted brick, dark canopy (6.9 m)
//     w62371721  967 Farmington   Milkcraft, Robeks, The Toy Shop, Les Cheveux: white shopfront arcade on Farmington,
//                                 a long two-storey red-brick back wing with white cornices on the parking lot (6.6 m)
//   north side:
//     w59652347  968 Farmington   a two-storey shop-and-office block, front painted cream (8.4 m): Kimberly Boutique,
//                                 Kimberly Gift, Bohdii, Center Framing & Art (Google Street View, Sep 2024)
//
// Sources: the 2019 drone photo of the Center (Flickr, looking east over this row), Esri aerial, the We-Ha 2021 street
// photo next door, the Commons night photo of the white pier arcade further along Farmington; heights from USGS 2016
// LiDAR. No close street-level photo of 953-968 was found: facade detail here is the street's common vocabulary.
import { makeCenterKit, CA, board, letters } from './center-a-kit.js';
import { windows } from './blue-back-kit.js';
import { makeDress } from './sign-text.js';

// a run of shopfronts on an edge frame: piers, glass, transom, sign board with lettering, optional awning
function shops(kit, e, s0, s1, list, { SH = 3.9, pier = CA.white, frame = CA.dark, foot = -0.6 } = {}) {
  e.box(s0 - 0.1, s1 + 0.1, foot, 0.35, -0.3, 0.14, CA.castStone);
  const w = (s1 - s0) / list.length;
  list.forEach((sh, i) => {
    const a = s0 + i * w + 0.35, b = s0 + (i + 1) * w - 0.35;
    e.plane(a, b, 0.35, SH - 1.15, 0.06, CA.shopGlass);
    e.box(a, b, SH - 1.15, SH - 1.0, 0, 0.12, frame);
    const n = Math.max(2, Math.round((b - a) / 1.6));
    for (let k = 1; k < n; k++) { const s = a + (b - a) * k / n; e.box(s - 0.05, s + 0.05, 0.35, SH - 1.0, 0, 0.1, frame); }
    e.plane(sh.door === 'r' ? b - 1.2 : a + 0.2, sh.door === 'r' ? b - 0.2 : a + 1.2, 0.0, 2.35, 0.08, '#454a52');
    board(e, a + 0.1, b - 0.1, SH - 0.85, SH - 0.2, 0.1, sh.sign || CA.signDark, frame);
    letters(e, a + 0.5, b - 0.5, SH - 0.66, SH - 0.38, 0.16, sh.text || CA.cream);
    if (sh.awn) {
      e.box(a, b, SH - 1.2, SH - 1.05, 0, 1.25, sh.awn, 0.45);
      e.box(a, b, SH - 1.75, SH - 1.25, 1.12, 1.2, sh.awn);
    }
  });
  for (let i = 0; i <= list.length; i++) { const s = s0 + i * w; e.box(s - 0.35, s + 0.35, 0, SH, -0.2, 0.18, pier); }
  e.box(s0 - 0.15, s1 + 0.15, SH - 0.05, SH + 0.3, -0.3, 0.24, pier);
}

// ---- 953 Farmington (Arugula) ---------------------------------------------------------------------------------------
export function centerA953(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 8.0, P = 8.8, COL = '#e4d6b8';
  const E = kit.edges(), eF = kit.edgeNear(-67.2, -13.4, E);
  kit.prism(ring, foot, H, COL);
  kit.cap(ring, H + 0.01, CA.roof, 0.25);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.1, e.len + 0.1, H - 0.2, H + 0.1, -0.3, 0.14, CA.white);
    if (e === eF) {
      e.box(-0.05, e.len + 0.05, H, P, -0.3, 0.06, COL);                     // front parapet
      e.box(-0.25, e.len + 0.25, P - 0.25, P + 0.05, -0.3, 0.3, CA.white);
      shops(kit, e, 0.3, e.len - 0.3, [{ sign: '#3f4f36', text: '#e8dcb4', awn: '#4a5b3e' }, { sign: CA.cream, text: '#7d2f3a', door: 'r' }], { foot });
      windows(e, 0.8, e.len - 0.8, [[4.8, 6.7]], { bay: 2.5, w: 1.15, frame: CA.white, sill: CA.white, head: CA.white, glass: CA.glassUp });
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
  const EAVE = 6.4, RIDGE = 9.4, COL = '#ebe7dd';
  const E = kit.edges(), eF = kit.edgeNear(-77.4, -9.2, E);
  // the gabled main house: a rectangle from the Farmington face back 13 m
  const A = eF.at(eF.len, 0), B = eF.at(eF.len, -13.6), C = eF.at(0, -13.6), D = eF.at(0, 0);
  kit.prism(ring, foot, 4.2, COL);                                           // the full footprint at one storey
  kit.cap(ring, 4.21, CA.roof, 0.2);
  kit.prism([D, A, B, C], foot, EAVE, COL);
  // ridge runs back from the street: A-B is one eave line, D-C the other
  kit.pitched(A, B, C, D, EAVE, RIDGE, CA.slate, { wallCol: COL, over: 0.35, gableOver: 0.35 });
  // clapboard lines on the front and the house sides
  for (const e of kit.edges([D, A, B, C])) for (let y = 0.6; y < EAVE - 0.2; y += 0.42) e.box(-0.02, e.len + 0.02, y, y + 0.05, -0.1, 0.04, '#d9d4c8');
  shops(kit, eF, 0.3, eF.len - 0.3, [{ sign: '#6d2b2b', text: CA.cream, awn: '#7a2e2a' }], { foot, SH: 3.8 });
  // corner boards and the gable window pair
  for (const s of [0.05, eF.len - 0.05]) eF.box(s - 0.12, s + 0.12, 0, EAVE, -0.1, 0.08, CA.white);
  windows(eF, eF.len / 2 - 1.6, eF.len / 2 + 1.6, [[4.6, 6.2]], { bay: 1.6, w: 0.95, frame: CA.white, sill: CA.white, head: CA.white, glass: CA.glassUp });
  eF.box(eF.len / 2 - 0.45, eF.len / 2 + 0.45, 7.1, 7.9, 0, 0.05, CA.glassUp);
  return kit.mesh();
}

// ---- 965 Farmington -------------------------------------------------------------------------------------------------
export function centerA965(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 6.9;
  const E = kit.edges(), eF = kit.edgeNear(-87.8, -5.6, E);
  kit.prism(ring, foot, H, CA.paintWhite);
  kit.cap(ring, H + 0.01, CA.roof, 0.25);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.15, e.len + 0.15, H - 0.3, H + 0.08, -0.3, 0.2, CA.white);
    if (e === eF) {
      shops(kit, e, 0.3, e.len - 0.3, [{ sign: '#1f2a3d', text: '#e9e2cf' }], { foot, SH: 4.1, pier: CA.paintWhite });
      // the dark standing-seam canopy over the shop (the row's shared vocabulary)
      e.box(-0.1, e.len + 0.1, 4.25, 4.4, 0, 1.6, CA.slate, 0.55);
      windows(e, 1.0, e.len - 1.0, [[5.0, 6.2]], { bay: 2.3, w: 1.2, frame: CA.white, sill: CA.white, head: null, glass: CA.glassUp });
    }
  }
  return kit.mesh();
}

// ---- 967 Farmington --------------------------------------------------------------------------------------------------
export function centerA967(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 6.7, FRONT = 9.5;
  const E = kit.edges(), eF = kit.edgeNear(-98.9, -0.8, E), eLot = kit.edgeNear(-85, 14, E);
  kit.prism(ring, foot, H, CA.brick);
  kit.cap(ring, H + 0.01, CA.roof, 0.25);
  // the white front part on Farmington
  const F = [eF.at(0, 0.02), eF.at(eF.len, 0.02), eF.at(eF.len, -FRONT), eF.at(0, -FRONT)];
  kit.prism(F, foot, H + 0.25, CA.paintWhite);
  kit.cap(F, H + 0.26, CA.roof, 0.2);
  const fe = kit.edges(F);
  for (const e of fe) e.box(-0.15, e.len + 0.15, H - 0.1, H + 0.45, -0.3, 0.26, CA.white);
  shops(kit, fe[0], 0.3, fe[0].len - 0.3, [
    { sign: '#f3e6ef', text: '#9a4a78' },                 // Milkcraft
    { sign: '#2f6b3a', text: '#f1ead8', door: 'r' },      // Robeks
    { sign: '#24406a', text: '#f0c94a', awn: '#b83a2e' }, // The Toy Shop
  ], { foot, SH: 3.9, pier: CA.white });
  fe[0].box(-0.1, fe[0].len + 0.1, 4.25, 4.4, 0, 1.6, CA.slate, 0.55);       // dark canopy over the walk
  windows(fe[0], 0.8, fe[0].len - 0.8, [[4.8, 6.1]], { bay: 2.5, w: 1.2, frame: CA.white, sill: CA.white, head: null, glass: CA.glassUp });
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
