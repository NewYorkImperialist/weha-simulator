// landmarks/center-g-raymond.js: the small buildings along Raymond Road (OSM ways listed per builder), from
// Farmington Ave south past Blue Back to the houses opposite the police station.
//
// Sources: OSM tags and address nodes (7, 10, 18 Raymond Rd; 112 and 118 Raymond Rd houses), Esri World Imagery for
// roof colour and layout, USGS 2016 LiDAR for eave / ridge heights and ridge directions. No ground-level photo was
// found for these, so walls follow what the roofs and the street's type say (painted clapboard on the houses and the
// old house-office at 7 Raymond, brick on the one-storey commercial block at 10 Raymond); flagged in the report.
// 2026-12 store pass: Google Street View (Sep 2024, user-approved visual reference, never committed or used as a
// texture) shows what stands at 7, 10 and 18 Raymond today: Modern Tire Auto Center (tan stucco house-office with its
// service bays on the north wing), Tilted Bottles (wine, beer & more: grey stone piers, dark glass, a black sign band)
// and the grey gabled shed with the WEST HARTFORD graffiti mural on its west wall.
import { makeCG, CG } from './center-g-kit.js';
import { shopKit, JC } from './center-j-kit.js';

const TAN = '#d6c2a0', RED = '#9e2a2a', MT_GREEN = '#2f7a3c';

// 7 Raymond Rd, front block (w155557898): a two-storey front-gabled house turned office, gable end to the street
// (east). LiDAR: ground -9.8, eaves -2.3, ridge -0.7 running east-west.
export function raymond7(ctx) {
  const G = makeCG(ctx), { ring, Y } = G;
  G.house(ring, { eave: Y(-2.4), ridge: Y(-0.7), wall: TAN, ridgeDir: [1, -0.2], frontDir: [1, 0.2], shutter: null, chimney: false, porch: false });
  // Modern Tire's pylon on the Raymond Rd verge (red over green panels), south of the lot entrance
  const J = shopKit(G, ctx), x = 182.6, z = -24.5, y = J.gy(x, z);
  for (const sd of [-1, 1]) G.box(x, y, z + sd * 1.15, 0.22, 5.2, 0.22, JC.steel);
  const P = G.frame(x, z + 1.3, x, z - 1.3);                       // faces east (toward the road)
  const Q = G.frame(x, z - 1.3, x, z + 1.3);                       // faces west
  for (const F of [P, Q]) {
    F.box(0, 2.6, 3.4, 5.0, -0.12, 0.12, RED);
    F.box(0, 2.6, 2.5, 3.35, -0.12, 0.12, MT_GREEN);
    J.text(F, 1.3, 4.25, 'MODERN', { h: 0.42, col: JC.white, d: 0.18, w: 2.2 });
    J.text(F, 1.3, 3.6, 'TIRE', { h: 0.48, col: JC.white, d: 0.18, w: 2.2 });
    J.text(F, 1.3, 2.75, 'AUTO CENTER', { h: 0.3, col: JC.white, d: 0.18, w: 2.2 });
  }
  return G.mesh();
}

// 7 Raymond Rd, rear wing (w155557896): one storey, flat roof with rooftop units (LiDAR -5.7, ground -9.5).
export function raymond7Rear(ctx) {
  const G = makeCG(ctx), { ring, Y } = G, y = Y(-5.6);
  const E = G.flat(ring, y, TAN, { coping: CG.trim, cap: '#8f8c88' });
  const J = shopKit(G, ctx);
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, G.foot, 0.45, -0.2, 0.06, '#8f857a');
    if (e.nx > 0.6 && e.len > 15) {
      // the service bays facing the lot and Raymond Rd: five roll-up doors under a red band, the name on a raised panel
      e.bays(0.5, e.len - 0.5, 4.0, (c, bw, i) => {
        e.plane(c - bw / 2 + 0.45, c + bw / 2 - 0.45, 0.0, 2.6, 0.05, '#2b2b2e');
        for (let k = 1; k < 4; k++) e.box(c - bw / 2 + 0.45, c + bw / 2 - 0.45, k * 0.65, k * 0.65 + 0.05, 0.05, 0.1, '#55555a');
        e.box(c + bw / 2 - 0.3, c + bw / 2 + 0.3, 0, 2.75, -0.1, 0.18, '#e8e1d2');
      });
      e.box(-0.1, e.len + 0.1, 2.6, 2.75, -0.1, 0.2, '#e8e1d2');
      e.box(-0.1, e.len + 0.1, 2.75, 3.4, -0.1, 0.2, RED);
      J.text(e, e.len * 0.75, 2.86, 'SERVICE', { h: 0.42, col: JC.white, d: 0.27, w: 7 });
      J.text(e, e.len * 0.3, 2.92, 'TUNE-UPS BRAKES BATTERIES', { h: 0.3, col: JC.white, d: 0.27, w: 9 });
      e.box(e.len * 0.28 - 4.2, e.len * 0.28 + 4.2, y - 0.2, y + 1.1, -0.1, 0.22, '#e2d3b4');   // raised name panel
      J.text(e, e.len * 0.28, y + 0.02, 'MODERN TIRE', { h: 0.82, col: '#2e4f86', d: 0.29, w: 7.8 });
    } else if (e.len > 5) e.bays(0.8, e.len - 0.8, 3.2, c => G.sash(e, c, 1.1, 1.0, 2.6, { frame: CG.trim, head: false }));
  }
  for (const [t, s] of [[0.35, 0.4], [0.6, 0.6]]) { const p = ring[0], q = ring[2]; G.box(p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * s, 1.6, 1.0, 1.2, '#9a9893'); }
  return G.mesh();
}

// 10 Raymond Rd (w155558226): one-storey commercial block, flat dark roof (LiDAR -5.7, ground -10.1), shop glass and
// a sign band on the Raymond Rd (west) side.
export function raymond10(ctx) {
  const G = makeCG(ctx), { ring, Y } = G, y = Y(-5.6);
  // Tilted Bottles: grey stacked-stone piers between dark storefront glass, a black band with the name in white
  const STONE_G = '#8d8984', BAND = '#232326';
  const E = G.flat(ring, y, '#b9b4aa', { coping: '#4a4a4e' });
  const J = shopKit(G, ctx);
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, G.foot, 0.4, -0.2, 0.07, '#6f6c68');
    if (e.nx < -0.6 && e.len > 6) {
      e.bays(0.6, e.len - 0.6, 5.2, (c, bw) => {
        J.glazing(e, c - bw / 2 + 0.55, c + bw / 2 - 0.55, 0.45, 3.0, { bay: 1.3, fr: JC.black, glass: '#2f343b', door: bw > 5.6 ? null : c });
      });
      e.bays(0.6, e.len - 0.6, 5.2, (c, bw, i, n) => { if (!i) e.box(c - bw / 2 - 0.5, c - bw / 2 + 0.5, G.foot, 3.3, -0.1, 0.3, STONE_G); e.box(c + bw / 2 - 0.5, c + bw / 2 + 0.5, G.foot, 3.3, -0.1, 0.3, STONE_G); });
      e.box(-0.1, e.len + 0.1, 3.3, y - 0.2, -0.1, 0.24, BAND);
      J.text(e, e.len * 0.55, 3.62, 'TILTED BOTTLES', { h: 0.62, col: JC.white, d: 0.31, w: 11 });
      J.text(e, e.len * 0.55 - 8.0, 3.7, 'WINE BEER & MORE', { h: 0.28, col: '#c9c4ba', d: 0.31, w: 4.0 });
      // the stacked blade sign by the street and two planters at the door
      const [bx, bz] = e.at(e.len * 0.2, 13), by = J.gy(bx, bz);
      G.box(bx, by, bz, 0.14, 2.6, 0.14, JC.steel);
      const pa = e.at(e.len * 0.2 + 0.7, 13), pb = e.at(e.len * 0.2 - 0.7, 13);
      for (const B of [G.frame(...pa, ...pb), G.frame(...pb, ...pa)]) {
        B.box(0, 1.4, by + 2.4, by + 4.0, 0, 0.1, BAND);
        J.text(B, 0.7, by + 3.3, 'TILTED', { h: 0.32, col: JC.white, d: 0.16, w: 1.2 });
        J.text(B, 0.7, by + 2.75, 'BOTTLES', { h: 0.32, col: JC.white, d: 0.16, w: 1.2 });
      }
      for (const f of [0.38, 0.72]) J.planter(...e.at(e.len * f, 0.9), { r: 0.4, h: 0.55, col: '#3a3a3e' });
    } else if (e.len > 6) e.bays(1, e.len - 1, 5, c => e.plane(c - 0.8, c + 0.8, 1.2, 2.6, 0.05, CG.glass));
  }
  return G.mesh();
}

// 18 Raymond Rd (w919292622): a low one-storey gabled building with a pale metal roof, its ridge pushed toward the west
// side (LiDAR: ridge -5.4 about 4.5 m in from the west wall, eaves -7.3 on the east, ground -10.6).
export function raymond18(ctx) {
  const G = makeCG(ctx), { ring, Y } = G;
  const F = G.axes([225.5, -57.1], [4.4, 19.3]);             // t north along the ridge, s east
  let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
  for (const p of ring) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
  const box = G.rect(F, t0, t1, s0, s1), eW = Y(-6.4), eE = Y(-7.4), rid = Y(-5.3), sR = s0 + 4.5, ov = 0.4;
  G.prism(box, G.foot, Math.min(eW, eE), '#d9d4c8');
  const P3 = (t, s, y) => { const [x, z] = F.xz(t, s); return [x, y, z]; };
  const ROOF = '#c9cbc8', WALL = '#d9d4c8';
  // walls up to each eave and the two gable ends
  for (const [s, y] of [[s0, eW], [s1, eE]]) G.quad(P3(t0, s, Math.min(eW, eE)), P3(t1, s, Math.min(eW, eE)), P3(t1, s, y), P3(t0, s, y), WALL, [s === s0 ? -F.v[0] : F.v[0], 0, s === s0 ? -F.v[1] : F.v[1]]);
  for (const t of [t0, t1]) {
    const d = t === t0 ? [-F.u[0], 0, -F.u[1]] : [F.u[0], 0, F.u[1]], lo = Math.min(eW, eE);
    G.quad(P3(t, s0, lo), P3(t, s1, lo), P3(t, s1, eE), P3(t, s0, eW), WALL, d);
    G.tri(P3(t, s0, eW), P3(t, s1, eE), P3(t, sR, rid), WALL, d);
  }
  const kW = (rid - eW) / (sR - s0), kE = (rid - eE) / (s1 - sR);
  G.quad(P3(t0 - ov, s0 - ov, eW - kW * ov), P3(t1 + ov, s0 - ov, eW - kW * ov), P3(t1 + ov, sR, rid), P3(t0 - ov, sR, rid), ROOF, [-F.v[0], 1, -F.v[1]]);
  G.quad(P3(t0 - ov, s1 + ov, eE - kE * ov), P3(t1 + ov, s1 + ov, eE - kE * ov), P3(t1 + ov, sR, rid), P3(t0 - ov, sR, rid), ROOF, [F.v[0], 1, F.v[1]]);
  const J = shopKit(G, ctx);
  for (const e of G.edges(box)) {
    e.box(-0.05, e.len + 0.05, G.foot, 0.35, -0.2, 0.06, '#8f857a');
    if (e.nx < -0.6 && e.len > 12) {
      // the WEST HARTFORD graffiti mural over the whole west wall (red letters with a white outline on a blue ground)
      e.box(0.4, e.len - 0.4, 0.4, Math.min(eW, eE) - 0.3, -0.1, 0.06, '#3a5f9a');
      J.text(e, e.len / 2, 0.9, 'WEST HARTFORD', { h: 1.3, col: '#c8312e', d: 0.17, w: e.len - 2, halo: '#f2efe6', haloGrow: 0.7 });
      continue;
    }
    if (e.len > 12) e.bays(1, e.len - 1, 3.6, c => G.sash(e, c, 1.0, 1.0, 2.2, { frame: CG.trim, head: false }));
    else { e.plane(e.len / 2 - 1.4, e.len / 2 + 1.4, 0.3, 2.6, 0.04, '#bdb8ad'); for (let y = 0.8; y < 2.6; y += 0.6) e.box(e.len / 2 - 1.4, e.len / 2 + 1.4, y, y + 0.04, 0.02, 0.06, '#a9a59c'); }
  }
  return G.mesh();
}

// w677621101, beside Whole Foods off Raymond Rd: a one-and-a-half-storey gabled house (LiDAR: ridge 1.3 running
// north-south, eaves about -2.5, ground -7.5), grey shingle roof in the Esri imagery.
export function raymondCottage(ctx) {
  const G = makeCG(ctx), { ring, Y } = G;
  G.house(ring, { eave: Y(-2.6), ridge: Y(1.3), wall: '#b9c2c4', ridgeDir: [0.25, 1], frontDir: [-1, 0], shutter: '#2b3238', storeys: 1 });
  return G.mesh();
}

// 112 Raymond Rd (w556534658): a side-gabled two-storey colonial facing the road (west); LiDAR ridge 0.5 running
// north-south, ground -7.8.
export function raymond112(ctx) {
  const G = makeCG(ctx), { ring, Y } = G;
  G.house(ring, { eave: Y(-2.0), ridge: Y(0.4), wall: '#ece7dc', ridgeDir: [0.1, 1], frontDir: [-1, 0.1], shutter: '#24302a' });
  return G.mesh();
}

// 118 Raymond Rd (w556534657): a two-storey house, ridge north-south at 0.8 (ground -7.4).
export function raymond118(ctx) {
  const G = makeCG(ctx), { ring, Y } = G;
  G.house(ring, { eave: Y(-1.6), ridge: Y(0.8), wall: '#dccfa0', ridgeDir: [0.1, 1], frontDir: [-1, 0.1], shutter: '#2a2424' });
  return G.mesh();
}
