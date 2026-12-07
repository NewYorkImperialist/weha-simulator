// landmarks/town-home4.js: residence 4, a 1963 split-level: a two-storey side-gabled section (west) beside a
// one-storey side-gabled wing (east), white clapboard, a grey shingle roof, teal shutters, a four-light bay window,
// an exterior brick chimney on the wing's east end, the door at the junction, a long front lawn and a driveway
// up the west side. Town route only (keyed on the footprint id in index.js); the backyard shed stays generic.
//
// Measured (CT 2023 3D Buildings footprint and roof record: top 6.9 m, eave 3.6 m, pitch ~27 deg; assessor: split
// level, 1963, vinyl / aluminium siding). House frame: a runs east along the front (north) wall, b back (south).
// - west section: a 0..7.15, b 0..11.38, ridge along a (parallel to the street), eave 4.7, ridge 7.0.
// - east wing: a 7.15..16.6, b 0..9.04, ridge along a, eave 3.1, ridge 5.1 (its floor half a level up).
// Street-level reference (artistic only, never used as a texture): the front as seen from the street, Aug 2022.
// Corrected 2026-12-07 from a street-level photo the user supplied. Guessed: the garage door on the west side (the
// drive leads there), the window hidden by the front tree, the sides and the back.
import { makeBC } from './town-bishops-kit.js';

const C = {
  siding: '#eceae4', sidingLine: '#d2cfc8', trim: '#f6f5f1', roof: '#75716c', roofEdge: '#625e5a', glass: '#38414c',
  shutter: '#2e6b68', brick: '#86503f', iron: '#2a2b2e', brickCap: '#6e6a66', garage: '#e4e2dc', garageLine: '#c9c6bf', door: '#3f4a52',
  found: '#a49e94', concrete: '#b8b2a7', asphalt: '#59585b', shrub: ['#3f5e34', '#4a6a3a', '#3a5530'], arbor: '#3d5a36',
};

// house frame: origin at the front (north) wall's west corner; a east along the front, b back (south)
const O = [204.2, -2930.3], UA = [0.98551, -0.16946];
const W = (a, b) => [O[0] + UA[0] * a - UA[1] * b, O[1] + UA[1] * a + UA[0] * b];
const AW = 7.15, BW = 11.38, AE = 16.6, BE = 9.04;

residence4.clearTrees = [
  [[-1.5, -1.5], [18, -1.5], [18, 13], [-1.5, 13]].map(([a, b]) => W(a, b)),
  [[0.6, -31], [5.6, -31], [5.6, -1], [0.6, -1]].map(([a, b]) => W(a, b)),
];

export default function residence4(ctx) {
  const K = makeBC(ctx);
  const G0 = K.gy(...W(8, -2));
  const ry = Math.atan2(-UA[1], UA[0]);
  const rect = (a0, a1, b0, b1) => { const r = [W(a0, b0), W(a1, b0), W(a1, b1), W(a0, b1)]; let s = 0; for (let i = 0; i < 4; i++) { const p = r[i], q = r[(i + 1) % 4]; s += p[0] * q[1] - q[0] * p[1]; } return s < 0 ? r.reverse() : r; };
  const fbox = (a0, a1, b0, b1, y0, y1, col) => { const [x, z] = W((a0 + a1) / 2, (b0 + b1) / 2); return K.box(x, G0 + y0, z, Math.abs(a1 - a0), y1 - y0, Math.abs(b1 - b0), col, ry); };
  // a wall frame on the line (a0, b0) -> (a1, b1), facing away from (ac, bc); heights above the front lawn
  function wallE(a0, b0, a1, b1, ac, bc) {
    let [x0, z0] = W(a0, b0), [x1, z1] = W(a1, b1);
    const [xc, zc] = W(ac, bc);
    let E = K.frame(x0, z0, x1, z1, 1);
    if (E.nx * ((x0 + x1) / 2 - xc) + E.nz * ((z0 + z1) / 2 - zc) < 0) { [x0, z0, x1, z1] = [x1, z1, x0, z0]; E = K.frame(x0, z0, x1, z1, 1); }
    E.sA = (a, b) => { const [x, z] = W(a, b); return (x - E.ax) * E.ux + (z - E.az) * E.uz; };
    E.bx = (s0, s1, y0, y1, d0, d1, col) => E.box(Math.min(s0, s1), Math.max(s0, s1), G0 + y0, G0 + y1, d0, d1, col);
    E.pl = (s0, s1, y0, y1, d, col) => E.plane(Math.min(s0, s1), Math.max(s0, s1), G0 + y0, G0 + y1, d, col);
    return E;
  }
  function win(E, c, w, y0, y1, { shut = false, mull = 0 } = {}) {
    const l = c - w / 2, r = c + w / 2;
    E.pl(l, r, y0, y1, 0.05, C.glass);
    E.bx(l - 0.1, l, y0 - 0.05, y1 + 0.1, -0.02, 0.1, C.trim); E.bx(r, r + 0.1, y0 - 0.05, y1 + 0.1, -0.02, 0.1, C.trim);
    E.bx(l - 0.1, r + 0.1, y1, y1 + 0.12, -0.02, 0.12, C.trim); E.bx(l - 0.14, r + 0.14, y0 - 0.1, y0, -0.02, 0.16, C.trim);
    E.bx(l, r, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03, 0.05, 0.09, C.trim);
    for (let k = 1; k < mull; k++) { const s = l + (w * k) / mull; E.bx(s - 0.05, s + 0.05, y0, y1, 0.05, 0.1, C.trim); }
    if (shut) for (const s of [l - 0.62, r + 0.12]) E.bx(s, s + 0.5, y0 - 0.02, y1 + 0.05, 0.06, 0.12, C.shutter);
  }
  // clapboard shadow lines on a wall face from y0 to y1 (skipping [s0, s1, y0, y1] holes)
  function clap(E, s0, s1, y0, y1, holes = [], step = 0.22) {
    for (let y = y0 + step; y < y1 - 0.05; y += step) {
      let segs = [[s0, s1]];
      for (const [h0, h1, hy0, hy1] of holes) if (y > hy0 && y < hy1) segs = segs.flatMap(([p, q]) => (h1 <= p || h0 >= q ? [[p, q]] : [[p, h0], [h1, q]].filter(([m, n]) => n - m > 0.1)));
      for (const [p, q] of segs) E.bx(p, q, y - 0.025, y, 0.0, 0.05, C.sidingLine);
    }
  }
  const foot = K.foot - G0;

  // ---- massing: the west section (gable to the street) and the east wing (side gable)
  const EW = 4.7, RW = 7.0, EE = 3.1, RE = 5.1, FL = 0.6;                          // FL: the wing's floor, half a level up
  // both sections side-gabled (ridges parallel to the street); the west section's east gable shows above the wing
  K.prism(rect(0, AW, 0, BW), G0 + foot, G0 + EW, C.siding);
  K.gable(W(0, BW / 2), UA, [-UA[1], UA[0]], AW, BW, G0 + EW, G0 + RW, C.roof, C.siding, 0.35);
  K.prism(rect(AW - 0.05, AE, 0, BE), G0 + foot, G0 + EE, C.siding);
  K.gable(W(AW - 0.3, BE / 2), UA, [-UA[1], UA[0]], AE - AW + 0.3, BE, G0 + EE, G0 + RE, C.roof, C.siding, 0.35); // (its west end is inside the west section)
  fbox(-0.05, AE + 0.05, -0.05, Math.max(BW, BE) + 0.05, foot, 0.3, C.found);
  { const Ge = wallE(AW, 0, AW, BW, 0, BW / 2), c = Ge.sA(AW, BW / 2);                  // louvred vent in that east gable
    Ge.bx(c - 0.32, c + 0.32, 5.55, 6.45, 0, 0.06, C.trim); for (let y = 5.65; y < 6.4; y += 0.12) Ge.bx(c - 0.26, c + 0.26, y, y + 0.05, 0.06, 0.1, C.sidingLine); }

  // ---- front (north) wall, west section: a small lower-level window and a shuttered double window upstairs, the
  // upper storey's slight overhang between them
  const Fw = wallE(0, 0, AW, 0, AW / 2, 5), sW = a => Fw.sA(a, 0);
  const wC = sW(4.4), w2 = sW(1.6);
  win(Fw, wC, 1.55, 2.85, 4.05, { shut: true, mull: 2 });
  win(Fw, wC, 0.75, 0.75, 1.45, { shut: true });
  win(Fw, w2, 0.75, 0.75, 1.45, { shut: true });                                        // (hidden by the tree: a guess)
  Fw.bx(Math.min(sW(0), sW(AW)), Math.max(sW(0), sW(AW)), 2.3, 2.42, -0.02, 0.14, C.trim);
  const hw = [[wC - 1.45, wC + 1.45, 2.6, 4.3], [wC - 1.0, wC + 1.0, 0.5, 1.7], [w2 - 1.0, w2 + 1.0, 0.5, 1.7]];
  clap(Fw, Math.min(sW(0), sW(AW)), Math.max(sW(0), sW(AW)), 0.35, EW, hw);

  // ---- front wall, east wing: the door at the junction with steps and rails, and a four-light bay window with shutters
  const Fe = wallE(AW, 0, AE, 0, (AW + AE) / 2, 5), sE = a => Fe.sA(a, 0);
  const dC = sE(8.05), dL = dC - 0.45, dR = dC + 0.45;
  Fe.pl(dL, dR, FL, FL + 2.05, 0.05, C.door);
  Fe.bx(dL - 0.12, dL, FL, FL + 2.17, -0.02, 0.1, C.trim); Fe.bx(dR, dR + 0.12, FL, FL + 2.17, -0.02, 0.1, C.trim); Fe.bx(dL - 0.12, dR + 0.12, FL + 2.05, FL + 2.2, -0.02, 0.12, C.trim);
  fbox(7.35, 8.75, -1.0, 0, 0, FL - 0.02, C.concrete); fbox(7.35, 8.75, -1.5, -1.0, 0, FL * 0.5, C.concrete);
  for (const a of [7.4, 8.7]) { fbox(a - 0.02, a + 0.02, -1.5, -0.05, FL + 0.85, FL + 0.9, C.iron); for (const b of [-1.45, -0.1]) fbox(a - 0.02, a + 0.02, b - 0.02, b + 0.02, 0, FL + 0.9, C.iron); }
  const bC = sE(12.0), bw = 3.1, bl = bC - bw / 2, br = bC + bw / 2, BD = 0.42, y0 = FL + 0.75, y1 = FL + 2.2;
  Fe.bx(bl - 0.08, br + 0.08, y0 - 0.25, y0, -0.02, BD + 0.06, C.trim);                 // the bay: seat board, head, cheeks
  Fe.bx(bl - 0.08, br + 0.08, y1, y1 + 0.22, -0.02, BD + 0.08, C.trim);
  Fe.bx(bl - 0.12, br + 0.12, y1 + 0.22, y1 + 0.3, -0.02, BD + 0.14, C.roof);
  for (const s of [bl - 0.08, br]) Fe.bx(s, s + 0.08, y0, y1, 0, BD, C.trim);
  Fe.pl(bl, br, y0, y1, BD - 0.04, C.glass);
  for (let q = 0; q <= 4; q++) { const s = bl + (bw * q) / 4; Fe.bx(s - 0.05, s + 0.05, y0, y1, BD - 0.04, BD + 0.02, C.trim); }
  for (const s of [bl - 0.75, br + 0.17]) Fe.bx(s, s + 0.58, y0 - 0.05, y1 + 0.05, 0.04, 0.11, C.shutter);
  clap(Fe, Math.min(sE(AW), sE(AE)), Math.max(sE(AW), sE(AE)), 0.35, EE, [[dL - 0.2, dR + 0.2, 0, 3], [bl - 0.85, br + 0.85, 0, 3]]);

  // ---- sides and back (guessed): the garage under the west section's west side, where the drive ends
  const Sw = wallE(0, 0, 0, BW, 5, 5);
  { const g0 = Sw.sA(0, 5.6), g1 = Sw.sA(0, 8.6), l = Math.min(g0, g1), r = Math.max(g0, g1);
    Sw.pl(l, r, 0, 2.15, 0.04, C.garage); for (let y = 0.54; y < 2.15; y += 0.54) Sw.bx(l, r, y - 0.03, y, 0.04, 0.07, C.garageLine);
    Sw.bx(l - 0.12, l, 0, 2.27, -0.02, 0.1, C.trim); Sw.bx(r, r + 0.12, 0, 2.27, -0.02, 0.1, C.trim); Sw.bx(l - 0.12, r + 0.12, 2.15, 2.27, -0.02, 0.1, C.trim); }
  win(Sw, Sw.sA(0, 3), 1.0, 2.85, 4.0);
  const Se = wallE(AE, 0, AE, BE, 10, 4);
  win(Se, Se.sA(AE, 2.2), 0.9, FL + 0.9, FL + 2.0); win(Se, Se.sA(AE, 7.0), 0.9, FL + 0.9, FL + 2.0);
  const Bw = wallE(0, BW, AW, BW, 3, 5), Be = wallE(AW, BE, AE, BE, 10, 4);
  for (const a of [2, 5]) win(Bw, Bw.sA(a, BW), 1.0, 2.85, 4.0);
  win(Bw, Bw.sA(3.5, BW), 1.6, 0.6, 2.4);
  for (const a of [9.5, 12.5, 15]) win(Be, Be.sA(a, BE), 1.0, FL + 0.9, FL + 2.1);

  // ---- the chimney: exterior brick on the wing's east gable end, a little above the ridge
  fbox(AE + 0.02, AE + 0.62, 3.9, 5.1, foot, RE + 0.9, C.brick); fbox(AE - 0.05, AE + 0.7, 3.8, 5.2, RE + 0.9, RE + 1.02, C.brickCap);

  // ---- the lot: driveway up the west side to the garage, the walk to the steps, a hedge along the west section's front,
  // a cone spruce and a round shrub before the wing
  fbox(-4.6, -0.6, -31, 9.0, -0.05, 0.04, C.asphalt);
  fbox(7.6, 8.5, -6, -1.5, -0.05, 0.035, C.concrete); fbox(-0.6, 8.5, -6.7, -6, -0.05, 0.035, C.concrete);
  let k = 0;
  for (let a = 0.2; a < 7.0; a += 0.8) { const [x, z] = W(a, -0.75); K.box(x, G0 + 0.6, z, 0.9, 1.2 + (k % 3) * 0.08, 0.9, C.shrub[k++ % 3], ry); }
  { const [x, z] = W(10.0, -0.8); K.cyl(x, z, 0.55, 0.02, G0, G0 + 1.9, C.arbor, 8); }
  { const [x, z] = W(12.4, -0.85); K.box(x, G0 + 0.65, z, 1.2, 1.3, 1.0, C.shrub[1], ry + 0.4); K.box(x, G0 + 0.7, z, 1.0, 1.1, 1.2, C.shrub[0], ry + 1.1); }
  for (const b of [1.2, 3.0, 4.8]) { const [x, z] = W(-0.4, b); K.box(x, G0 + 0.9, z, 0.6, 1.8, 0.7, C.arbor, ry); }
  return K.mesh();
}
