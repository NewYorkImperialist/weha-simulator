// landmarks/town-home4.js: residence 4, a 1963 split-level: a two-storey gable-front section (west) beside a
// one-storey side-gabled wing (east), white clapboard, a dark grey shingle roof, teal shutters, two brick chimneys
// (an exterior one at the junction of the two sections, one at the wing's east end), a long front lawn and a driveway
// up the west side. Town route only (keyed on the footprint id in index.js); the backyard shed stays generic.
//
// Measured (CT 2023 3D Buildings footprint and roof record: top 6.9 m, eave 3.6 m, pitch ~27 deg; assessor: split
// level, 1963, vinyl / aluminium siding). House frame: a runs east along the front (north) wall, b back (south).
// - west section: a 0..7.15, b 0..11.38, gable to the street (ridge along b), eave 5.3, ridge 7.0.
// - east wing: a 7.15..16.6, b 0..9.04, ridge along a, eave 3.3, ridge 5.6 (its floor half a level up).
// Street-level reference (artistic only, never used as a texture): the front as seen from the street, Aug 2022.
// Guessed: the garage door under the west section (the drive leads there; hidden by a tree and bins), the door
// position, the sides and the back, the chimney heights.
import { makeBC } from './town-bishops-kit.js';

const C = {
  siding: '#eceae4', sidingLine: '#d2cfc8', trim: '#f6f5f1', roof: '#75716c', roofEdge: '#625e5a', glass: '#38414c',
  shutter: '#2e6b68', brick: '#86503f', brickCap: '#6e6a66', garage: '#e4e2dc', garageLine: '#c9c6bf', door: '#3f4a52',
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
  const EW = 5.3, RW = 7.0, EE = 3.3, RE = 5.6;
  K.prism(rect(0, AW, 0, BW), G0 + foot, G0 + EW, C.siding);
  K.gable(W(AW / 2, 0), [-UA[1], UA[0]], UA, BW, AW, G0 + EW, G0 + RW, C.roof, C.siding, 0.35);
  K.prism(rect(AW - 0.05, AE, 0, BE), G0 + foot, G0 + EE, C.siding);
  K.gable(W(AW - 0.3, BE / 2), UA, [-UA[1], UA[0]], AE - AW + 0.3, BE, G0 + EE, G0 + RE, C.roof, C.siding, 0.35); // (its west end is inside the west section)
  fbox(-0.05, AE + 0.05, -0.05, Math.max(BW, BE) + 0.05, foot, 0.35, C.found);

  // ---- front (north) wall: the west section's garage below and two windows above, a gable window; the wing's door,
  // its three-window bank with shutters and a pair to the east
  const Fw = wallE(0, 0, AW, 0, AW / 2, 5), sW = a => Fw.sA(a, 0);
  const gL = Math.min(sW(1.3), sW(5.2)), gR = Math.max(sW(1.3), sW(5.2));
  Fw.pl(gL, gR, 0.0, 2.2, 0.04, C.garage);
  for (let y = 0.55; y < 2.2; y += 0.55) Fw.bx(gL, gR, y - 0.03, y, 0.04, 0.07, C.garageLine);
  Fw.bx(gL - 0.12, gL, 0, 2.32, -0.02, 0.1, C.trim); Fw.bx(gR, gR + 0.12, 0, 2.32, -0.02, 0.1, C.trim); Fw.bx(gL - 0.12, gR + 0.12, 2.2, 2.32, -0.02, 0.1, C.trim);
  const upper = [sW(1.9), sW(5.25)];
  for (const c of upper) win(Fw, c, 1.1, 3.3, 4.6);
  win(Fw, sW(AW / 2), 0.7, 5.6, 6.3);
  clap(Fw, Math.min(sW(0), sW(AW)), Math.max(sW(0), sW(AW)), 0.4, EW, [[gL - 0.2, gR + 0.2, 0, 2.5], ...upper.map(c => [c - 0.7, c + 0.7, 3.1, 4.8])]);

  const Fe = wallE(AW, 0, AE, 0, (AW + AE) / 2, 5), sE = a => Fe.sA(a, 0), FL = 0.6;   // the wing's floor, half a level up
  const dC = sE(9.3), dL = dC - 0.48, dR = dC + 0.48;
  Fe.pl(dL, dR, FL, FL + 2.05, 0.05, C.door);
  Fe.bx(dL - 0.12, dL, FL, FL + 2.17, -0.02, 0.1, C.trim); Fe.bx(dR, dR + 0.12, FL, FL + 2.17, -0.02, 0.1, C.trim); Fe.bx(dL - 0.12, dR + 0.12, FL + 2.05, FL + 2.2, -0.02, 0.12, C.trim);
  fbox(8.4, 10.2, -1.3, 0, 0, FL - 0.02, C.concrete);                                    // the stoop
  fbox(8.6, 10.0, -2.0, -1.3, 0, FL * 0.5, C.concrete);
  win(Fe, sE(12.0), 2.6, FL + 0.8, FL + 2.2, { shut: true, mull: 3 });
  win(Fe, sE(15.0), 1.0, FL + 0.9, FL + 2.2, { shut: true });
  clap(Fe, Math.min(sE(AW), sE(AE)), Math.max(sE(AW), sE(AE)), 0.4, EE, [[dL - 0.2, dR + 0.2, 0, 3], [sE(12) - 2, sE(12) + 2, 0, 3.2], [sE(15) - 1.2, sE(15) + 1.2, 0, 3.2]]);

  // ---- sides and back: plain windows (guessed)
  const Sw = wallE(0, 0, 0, BW, 5, 5);
  for (const b of [3, 8]) win(Sw, Sw.sA(0, b), 1.0, 3.3, 4.5);
  win(Sw, Sw.sA(0, 6), 0.9, 0.9, 1.9);
  const Se = wallE(AE, 0, AE, BE, 10, 4);
  win(Se, Se.sA(AE, 3), 1.0, FL + 0.9, FL + 2.1); win(Se, Se.sA(AE, 6.5), 1.0, FL + 0.9, FL + 2.1);
  const Bw = wallE(0, BW, AW, BW, 3, 5), Be = wallE(AW, BE, AE, BE, 10, 4);
  for (const a of [2, 5]) win(Bw, Bw.sA(a, BW), 1.0, 3.3, 4.5);
  win(Bw, Bw.sA(3.5, BW), 1.6, 0.7, 2.6);
  for (const a of [9.5, 12.5, 15]) win(Be, Be.sA(a, BE), 1.0, FL + 0.9, FL + 2.1);

  // ---- chimneys: exterior brick at the junction (in front of the wing's west end), and the wing's east-end stack
  fbox(7.3, 8.2, -0.55, 0.0, foot, 7.2, C.brick); fbox(7.2, 8.3, -0.65, 0.1, 7.2, 7.32, C.brickCap);
  fbox(7.35, 8.15, -0.5, -0.1, 4.6, 4.75, C.brickCap);                                    // the shoulder
  fbox(15.1, 16.0, 3.9, 5.0, RE - 1.2, RE + 1.0, C.brick); fbox(15.0, 16.1, 3.8, 5.1, RE + 1.0, RE + 1.12, C.brickCap);

  // ---- the lot: driveway up the west side from the street to the garage, the front walk, foundation shrubs
  fbox(0.9, 5.6, -31, -0.05, -0.05, 0.04, C.asphalt);
  fbox(9.0, 9.9, -6, -2.0, -0.05, 0.035, C.concrete);
  fbox(5.6, 9.9, -6.6, -6, -0.05, 0.035, C.concrete);
  let k = 0;
  for (const a of [10.6, 11.3, 12.1, 12.9, 13.6, 14.4, 15.3, 16.1]) { const [x, z] = W(a, -0.7); K.box(x, G0 + 0.32, z, 0.7, 0.64 + (k % 3) * 0.1, 0.65, C.shrub[k++ % 3], ry + (k % 2) * 0.4); }
  for (const b of [-0.6, 1.2, 3.0, 4.8, 6.6]) { const [x, z] = W(-0.5, b); K.box(x, G0 + 0.9, z, 0.7, 1.8, 0.8, C.arbor, ry); } // arborvitae on the west side
  return K.mesh();
}
