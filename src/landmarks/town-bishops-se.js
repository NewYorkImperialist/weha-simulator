// landmarks/town-bishops-se.js: Bishops Corner, south-east corner ("Bishops Corner East", 316-344 N Main St): the
// Whole Foods / Lox Stock & Bagels / Ocho / Five Guys / Walgreens row facing North Main, the three-storey office
// building with CVS and Santander at 342-344 N Main, the Crown Market / Starbucks block on Albany Ave, the red-roofed
// building on the corner and its car wash.
//
// Sources: OSM (Whole Foods 340, Anytime Fitness 340, clinic 336, Lox Stock & Bagels 332, Ocho Cafe 330, Walgreens 324,
// Five Guys 316 N Main; CVS and Santander nodes; Crown Super Market 2471, Starbucks 2475 Albany Ave; Mobil / Mobil
// Mart / car wash ways); CT 3D Buildings 2023 roof meshes; CT ECO 2023 orthoimagery and four Esri World Imagery tiles
// over the corner; ground photos: Wikimedia Commons "Bishop's Corner 1" (2021: the whole North Main row: brick Whole
// Foods with a green standing-seam awning and a cream gabled entrance, the cream Hartford HealthCare front, Lox Stock's
// white pediment, Ocho's yellow tower, yellow stucco with red awnings, Five Guys' brick tower, the double-globe lamp
// posts and tall dark light poles), Flickr "Whole Foods Market (West Hartford, Connecticut)". No ground photo of the
// office building, Crown or the corner building: guessed from roofs and type. The corner building's red roof shows in
// both aerials with no pumps or canopy visible, so it is modelled as a plain red-roofed one-storey building, not a
// gas station (OSM still tags Mobil here).
import { makeBC, BC } from './town-bishops-kit.js';

const LOT = [[881, -2499], [962, -2499], [968, -2400], [968, -2330], [881, -2310]];     // r14990906 (simplified)

// The North Main row (w696038068). CT 3D h 7.1 (cells read 4.5-4.6 higher): Whole Foods 7.0 with a plant room at
// 11.8 at the back; the middle shops 6.0; Walgreens 6.9. Tenants along the front by OSM address order.
export function northMainRow(ctx) {
  const B = makeBC(ctx), { ring, THREE } = B;
  const { F, t0, t1, tAt } = B.frameOf(ring, [0, -1]);
  const tA = tAt(990, -2409), tB = tAt(990, -2369);
  const wf = B.clip(ring, F, tA, t1), mid = B.clip(ring, F, tB, tA), wal = B.clip(ring, F, t0, tB);
  const parts = [wf, mid, wal].filter(Boolean), others = r => parts.filter(p => p !== r);
  const west = [-1, 0.06];
  // tenant bands by world z along the front (north to south)
  const T = [
    { z0: -2486, z1: -2470, k: 'wfgable' }, { z0: -2470, z1: -2425, k: 'wf' }, { z0: -2425, z1: -2410, k: 'hhc' },
    { z0: -2410, z1: -2396, k: 'lox' }, { z0: -2396, z1: -2386, k: 'ocho' }, { z0: -2386, z1: -2378, k: 'yellow' },
    { z0: -2378, z1: -2369, k: 'five' }, { z0: -2369, z1: -2330, k: 'walg' },
  ];
  const awning = (E, a, b, y, col) => { E.box(a, b, y, y + 0.12, 0, 1.6, col, 0.45); E.box(a, b, y - 0.5, y - 0.05, 1.42, 1.5, col); };
  const dress = (E, h) => {
    if (B.facing(E, west) < 0.7 || E.len < 2) { B.backWall(E, h, { col: E.wallCol }); return; }
    const sOf = z => (z - E.az) / E.uz;
    for (const t of T) {
      let a = sOf(t.z0), b = sOf(t.z1); if (a > b) [a, b] = [b, a];
      a = Math.max(a, 0); b = Math.min(b, E.len); if (b - a < 1) continue;
      const c = (a + b) / 2, w = b - a;
      if (t.k !== 'wfgable') B.shopfront(E, a + 0.3, b - 0.3, { h: 3.3, bay: 3 });
      if (t.k === 'wf') {
        E.box(a, b, 3.5, 3.62, 0, 2.2, BC.greenRoof, 0.5);                       // green standing-seam awning roof
        for (let s = a + 0.4; s < b; s += 0.8) E.box(s - 0.03, s + 0.03, 3.62, 3.68, 0.2, 2.0, '#285a44', 0.5);
        E.box(a, b, h - 0.5, h, -0.1, 0.25, BC.green);                             // dark green coping band
        B.text(E, c, 4.9, 'WHOLE FOODS MARKET', { h: 0.85, col: BC.white, d: 0.08, w: w - 2 });
      } else if (t.k === 'wfgable') {
        const [ox, oz] = E.at(c, 0), u = [E.nx, E.nz], v = [E.ux, E.uz];
        B.prism(B.pos([E.at(a, 2.2), E.at(b, 2.2), E.at(b, -0.5), E.at(a, -0.5)]), B.foot, 6.0, BC.cream);
        B.gable([ox - u[0] * 0.5, oz - u[1] * 0.5], u, v, 2.7, w, 6.0, 8.6, BC.greenRoof, BC.cream, 0.4);
        const G = B.frame(...E.at(b, 2.2), ...E.at(a, 2.2));
        const Gf = B.facing(G, [E.nx, E.nz]) > 0 ? G : B.frame(...E.at(a, 2.2), ...E.at(b, 2.2));
        B.shopfront(Gf, 1.5, Gf.len - 1.5, { h: 3.3 });
        B.cyl(...(() => { const [x, z] = E.at(c, 2.25); return [x, z]; })(), 0.6, 0.6, 6.9, 6.95, BC.white, 10);
      } else if (t.k === 'hhc') {
        E.box(a, b, 0, 8.0, -0.1, 0.3, BC.cream); B.shopfront(E, a + 0.5, b - 0.5, { h: 3.3, d: 0.32 });
        B.sign(E, c, 4.3, 5.3, 'HARTFORD HEALTHCARE', { board: null, col: BC.navy, textH: 0.42, w: w - 1, d: 0.34 });
      } else if (t.k === 'lox') {
        E.box(a, b, 0, 7.4, -0.1, 0.4, BC.white); B.shopfront(E, a + 0.5, b - 0.5, { h: 3.3, d: 0.42 });
        const [ox, oz] = E.at(c, -0.3);
        B.gable([ox, oz], [E.nx, E.nz], [E.ux, E.uz], 0.7, w, 7.4, 9.6, BC.white, BC.white, 0.25);
        B.text(E, c, 4.4, 'LOX STOCK & BAGELS', { h: 0.5, col: BC.red, d: 0.44, w: w - 1 });
        E.box(c - 0.7, c + 0.7, 7.6, 9.0, 0.4, 0.5, BC.blue);                     // the round badge, as a plain disc stand-in
      } else if (t.k === 'ocho') {
        E.box(a, b, 0, 9.8, -0.1, 0.5, BC.yellow); B.shopfront(E, a + 0.5, b - 0.5, { h: 3.3, d: 0.52 });
        B.sign(E, c, 7.6, 8.8, 'OCHO CAFE', { board: BC.charcoal, col: BC.white, w: w - 1.5, d: 0.6 });
        E.box(a - 0.2, b + 0.2, 9.8, 10.1, 0, 0.7, BC.cream);
      } else if (t.k === 'yellow') {
        E.box(a, b, 0, 7.4, -0.1, 0.25, BC.yellow); B.shopfront(E, a + 0.3, b - 0.3, { h: 3.3, d: 0.27 });
        E.bays(a, b, 3, (cc, bw) => awning(E, cc - bw / 2 + 0.2, cc + bw / 2 - 0.2, 3.8, BC.red));
      } else if (t.k === 'five') {
        E.box(a, b, 0, 9.8, -0.1, 0.5, BC.brick); B.shopfront(E, a + 0.4, b - 0.4, { h: 3.3, d: 0.52 });
        B.sign(E, c, 7.3, 8.6, 'FIVE GUYS', { board: BC.charcoal, col: BC.white, w: w - 1.2, d: 0.6 });
        E.box(a - 0.2, b + 0.2, 9.8, 10.1, 0, 0.7, BC.cream);
        E.bays(a + 0.3, b - 0.3, 3, (cc, bw) => awning(E, cc - bw / 2 + 0.2, cc + bw / 2 - 0.2, 3.8, BC.red));
      } else if (t.k === 'walg') {
        E.box(a, b, 3.5, h - 0.3, -0.1, 0.2, BC.cream);
        B.text(E, c, 4.4, 'WALGREENS', { h: 1.0, col: BC.red, d: 0.22, w: w - 4 });
      }
    }
  };
  for (const [r, h, col] of [[wf, 7.0, BC.brick], [mid, 6.0, BC.stucco], [wal, 6.9, BC.brick]]) {
    if (!r) continue;
    for (const E of B.flat(r, h, col, { cap: r === wal ? BC.roofDark : BC.roofLight, coping: BC.cream, others: others(r) })) { E.wallCol = col; dress(E, h); }
    B.rtus(r, h, r === wf ? 10 : 4, { seed: Math.round(h * 10) });
  }
  if (wf) B.box(1009, 7.0, -2449, 9, 4.8, 15, BC.roofLight, 0.06);                  // Whole Foods' plant room
  // the lot: tall dark poles and the plaza's double-globe lamps along the front walk
  B.poleGrid(LOT, 30, { avoid: [ring], ry: 0.06, h: 10.5, heads: 1 });
  for (let z = -2475; z <= -2345; z += 26) B.globeLamp(958 - (z + 2400) * 0.04, z, { ry: 0.06 });
  B.pylon(888, -2445, Math.PI / 2, { w: 3.4, legs: 2.2, panels: [['WHOLE FOODS', BC.green, BC.white, 0.9], ['WALGREENS', BC.white, BC.red, 0.7], ['FIVE GUYS', BC.red, BC.white, 0.7]] });
  return B.mesh();
}

// 342-344 N Main St (ct23/856299/0): a three-storey office building (CT 3D h 13.0) over CVS and Santander, with a
// one-storey shop strip along its south (lot) side (5.5). Facades guessed: cream panels and ribbon windows.
export function cvsBuilding(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, tAt } = B.frameOf(ring, [0, -1]);
  const tc = tAt(930, -2503), hi = B.clip(ring, F, tc, t1), lo = B.clip(ring, F, t0, tc);
  for (const E of B.flat(hi, 13.0, BC.cream, { coping: BC.white, others: [lo].filter(Boolean) })) {
    E.box(0, E.len, -0.6, 0.6, -0.2, 0.06, BC.concrete);
    for (const [ya, yb] of [[5.2, 7.2], [8.8, 10.8]]) { E.plane(0.8, E.len - 0.8, ya, yb, 0.03, BC.glassUp); for (let s = 0.8; s <= E.len - 0.8; s += 1.5) E.box(s - 0.05, s + 0.05, ya, yb, 0, 0.07, BC.greyDark); }
    if (B.facing(E, [0, -1]) > 0.7 || B.facing(E, [1, 0]) > 0.7) B.shopfront(E, 1, E.len - 1, { h: 3.4 });
  }
  B.rtus(hi, 13.0, 4, { seed: 41 });
  if (lo) for (const E of B.flat(lo, 5.5, BC.cream, { coping: BC.white, others: [hi] })) {
    if (E.len < 3) continue;
    B.shopfront(E, 0.5, E.len - 0.5, { h: 3.3 });
    E.box(0, E.len, 3.6, 5.2, -0.1, 0.12, BC.white);
    if (B.facing(E, [0, 1]) > 0.7) { B.sign(E, E.len * 0.7, 3.8, 5.0, 'CVS PHARMACY', { board: null, col: BC.red, textH: 0.7, w: E.len * 0.46 }); B.sign(E, E.len * 0.2, 3.8, 5.0, 'SANTANDER', { board: null, col: BC.red, textH: 0.6, w: E.len * 0.46 }); }   // w: keep a gap between the two names
  }
  return B.mesh();
}

// Crown Market + the Starbucks / dry-cleaner end (ct23/856298/0), 2471-2475 Albany Ave: brick one-storey, the
// west end higher (CT 3D 7.8; Crown 4.7), shops facing west onto the lot. Walls guessed.
export function crownBlock(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, s0, s1, tAt, sAt } = B.frameOf(ring, [0, -1]);
  const tc = tAt(1000, -2537), sc = sAt(1006, -2550);
  const hiW = B.clip(ring, F, t0, tc, sc, s1), rest = [B.clip(ring, F, tc, t1), B.clip(ring, F, t0, tc, s0, sc)].filter(Boolean);
  const west = [-1, 0.15];
  if (hiW) for (const E of B.flat(hiW, 7.8, BC.brick, { coping: BC.cream, others: rest })) {
    if (B.facing(E, west) > 0.7 || B.facing(E, [0.15, 1]) > 0.7) {
      B.shopfront(E, 0.5, E.len - 0.5, { h: 3.3 }); E.box(0, E.len, 4.0, 6.0, -0.1, 0.15, BC.cream);
      if (B.facing(E, west) > 0.7) { B.sign(E, E.len * 0.7, 4.3, 5.7, 'STARBUCKS', { board: '#1f5f43', col: BC.white, w: 7 }); B.sign(E, E.len * 0.2, 4.4, 5.6, 'DRY CLEANING', { board: BC.navy, col: BC.white, w: 6 }); }
    } else B.backWall(E, 7.8, { col: BC.brick, band: BC.brickDark });
  }
  for (const r of rest) for (const E of B.flat(r, 4.7, BC.brick, { coping: BC.cream, others: [hiW, ...rest.filter(q => q !== r)].filter(Boolean) })) {
    if (B.facing(E, west) > 0.7 && E.len > 4) { B.shopfront(E, 0.5, E.len - 0.5, { h: 3.0 }); E.box(0, E.len, 3.2, 4.5, -0.1, 0.15, BC.cream); B.sign(E, E.len / 2, 3.3, 4.4, 'CROWN MARKET', { board: null, col: BC.redDark, textH: 0.7 }); }
    else B.backWall(E, 4.7, { col: BC.brick, band: BC.brickDark });
  }
  for (const r of rest) B.rtus(r, 4.7, 3, { seed: 51 });
  return B.mesh();
}

// The red-roofed one-storey building on the SE corner (w696038079, OSM "Mobil Mart"; CT 3D 5.2, a 3.4 m wing on
// the south side). Both aerials show a red roof and a drive lane around it, no pumps: plain white walls, red roof
// fascia. Tenant unknown.
export function cornerRed(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, s0, s1 } = B.frameOf(ring, [1, 0]);
  const main = B.clip(ring, F, t0, t1, s0 + (s1 - s0) * 0.34, s1) || ring;      // (+s is north: the low wing is the south third)
  B.prism(ring, B.foot, 3.4, BC.offwhite); B.cap(ring, 3.42, BC.roof, 0);
  for (const E of B.flat(main, 4.2, BC.offwhite, { coping: BC.offwhite })) {
    if (E.len < 3) continue;
    E.bays(1, E.len - 1, 4, c => E.plane(c - 1.4, c + 1.4, 0.8, 2.7, 0.03, BC.glass));
  }
  B.hip(main, 4.2, 5.3, 1.4, '#a8443a');
  return B.mesh();
}

// The car wash bay east of it (w59573689): 4.0 m grey block with a roll-up door at each end.
export function carWash(ctx) {
  const B = makeBC(ctx), { ring } = B;
  for (const E of B.flat(ring, 4.0, BC.grey, { coping: BC.offwhite })) if (E.len < 7) { E.box(0.8, E.len - 0.8, 0, 3.2, -0.05, 0.06, '#c9ccd0'); for (let y = 0.4; y < 3.2; y += 0.4) E.box(0.8, E.len - 0.8, y, y + 0.04, 0, 0.08, '#a7acb2'); }
  return B.mesh();
}
