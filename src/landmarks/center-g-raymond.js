// landmarks/center-g-raymond.js: the small buildings along Raymond Road (OSM ways listed per builder), from
// Farmington Ave south past Blue Back to the houses opposite the police station.
//
// Sources: OSM tags and address nodes (7, 10, 18 Raymond Rd; 112 and 118 Raymond Rd houses), Esri World Imagery for
// roof colour and layout, USGS 2016 LiDAR for eave / ridge heights and ridge directions. No ground-level photo was
// found for these, so walls follow what the roofs and the street's type say (painted clapboard on the houses and the
// old house-office at 7 Raymond, brick on the one-storey commercial block at 10 Raymond); flagged in the report.
import { makeCG, CG } from './center-g-kit.js';

// 7 Raymond Rd, front block (w155557898): a two-storey front-gabled house turned office, gable end to the street
// (east). LiDAR: ground -9.8, eaves -2.3, ridge -0.7 running east-west.
export function raymond7(ctx) {
  const G = makeCG(ctx), { ring, Y } = G;
  G.house(ring, { eave: Y(-2.4), ridge: Y(-0.7), wall: '#e6dcc0', ridgeDir: [1, -0.2], frontDir: [1, 0.2], shutter: '#2a3442', chimney: false });
  return G.mesh();
}

// 7 Raymond Rd, rear wing (w155557896): one storey, flat roof with rooftop units (LiDAR -5.7, ground -9.5).
export function raymond7Rear(ctx) {
  const G = makeCG(ctx), { ring, Y } = G, y = Y(-5.6);
  const E = G.flat(ring, y, '#ddd3bc', { coping: CG.trim, cap: '#8f8c88' });
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, G.foot, 0.45, -0.2, 0.06, '#8f857a');
    if (e.len > 5) e.bays(0.8, e.len - 0.8, 3.2, c => G.sash(e, c, 1.1, 1.0, 2.6, { frame: CG.trim, head: false }));
  }
  for (const [t, s] of [[0.35, 0.4], [0.6, 0.6]]) { const p = ring[0], q = ring[2]; G.box(p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * s, 1.6, 1.0, 1.2, '#9a9893'); }
  return G.mesh();
}

// 10 Raymond Rd (w155558226): one-storey commercial block, flat dark roof (LiDAR -5.7, ground -10.1), shop glass and
// a sign band on the Raymond Rd (west) side.
export function raymond10(ctx) {
  const G = makeCG(ctx), { ring, Y } = G, y = Y(-5.6);
  const E = G.flat(ring, y, '#9c4f3d', { coping: CG.stone });
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, G.foot, 0.4, -0.2, 0.07, CG.stone);
    if (e.nx < -0.6 && e.len > 6) {
      e.bays(0.6, e.len - 0.6, 4.2, (c, bw) => { e.plane(c - bw / 2 + 0.35, c + bw / 2 - 0.35, 0.4, 2.9, 0.03, CG.glass); e.box(c + bw / 2 - 0.3, c + bw / 2 + 0.3, 0.4, 3.0, 0, 0.12, CG.dark); });
      e.box(0.3, e.len - 0.3, 3.0, y - 0.45, 0, 0.1, '#e9e2d2');      // sign band (text-free)
      e.box(0.5, e.len - 0.5, 3.25, y - 0.7, 0.1, 0.13, CG.sign);
    } else if (e.len > 6) e.bays(1, e.len - 1, 5, c => e.plane(c - 0.8, c + 0.8, 1.2, 2.6, 0.03, CG.glass));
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
  for (const e of G.edges(box)) {
    e.box(-0.05, e.len + 0.05, G.foot, 0.35, -0.2, 0.06, '#8f857a');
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
