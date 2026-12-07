// landmarks/town-home3.js: residence 3, a two-storey centre-hall colonial (brick front on the ground floor, white
// clapboard above and on the sides, red board shutters, side-gabled roof in faded red-brown shingles, an exterior
// chimney on the north gable and an interior one at the south end), its rear ell with a shed dormer, the one-storey
// flat-roofed back porch and wraparound deck, and its lot (driveway along the north side to a paved pad behind the
// house, the front walk and brick steps, the clipped hedge on the north lot line, foundation shrubs, a parked car);
// plus the detached garage behind (residence3Garage). Town route only (keyed on the footprint ids in index.js).
//
// Measured (CT 2023 3D Buildings roof mesh, CT ECO 2023 DSM/DEM and 3-inch orthoimagery, in town metres; heights above
// the front lawn, ~34.7 m NAVD88). The street is to the east; the house frame's a runs north along the front, b back
// (west); the house sits ~3.5 deg off the town grid, like the street.
// - main block: walls ~11.15 x 8.9 m, side-gabled, eave 5.7 m at the roof edge, ridge 10.4 m, pitch 45 deg. The lawn
//   falls ~1.3 m from the front to the back yard and ~0.9 m to the driveway.
// - rear ell on the north half of the back wall: ~5.5 m wide, 2.65 m deep, ridge 8.7 m running back into the main roof,
//   its north half a shed dormer (roof ~8.4 m) above a short low slope.
// - north chimney: exterior, centred on the gable, top ~11.4 m (DSM). South chimney: interior, behind the ridge near
//   the south gable (street view); the DSM there is under a tree.
// - back: a flat-roofed one-storey porch (top ~2.6 m) behind the south half, a wood deck around the south-west corner
//   with white railings (ortho), a small stoop at the ell's back door.
// - lot (ortho): asphalt drive along the north side widening to a pad before the garage, concrete walk from the
//   sidewalk to the steps, a hedge on the north lot line (DSM ~2.3 m).
// Street-level reference (artistic only, never used as a texture): the front as built here, five upstairs bays, two
// windows either side of the door with sidelights, coach lamps, a flag bracket, iron rails at the brick steps.
// Guessed: the sides beyond what the oblique view shows, the back, the porch and deck details, the garage walls and
// doors, colours under shade.
import { makeBC } from './town-bishops-kit.js';
import { addLamp } from '../lamp-pools.js';

const C = {
  siding: '#ebe8e1', sidingLine: '#d3cfc6', trim: '#f5f3ee', brick: '#b06f58', brickDark: '#94563f', mortarCap: '#b9aea0',
  shutter: '#bd6253', shutterLine: '#9a4639', roof: '#977068', roofLine: '#86615a', glass: '#37404c', door: '#8a2e24',
  doorPanel: '#7a271f', found: '#a39d93', chimney: '#a5644f', chimneyCap: '#5d5b5a', flue: '#8b7d6f', step: '#9a5a47',
  tread: '#8f897f', iron: '#202124', lampGlass: '#f0d79a', concrete: '#b5afa4', asphalt: '#5f5e61', mulch: '#4e3a2c',
  hedge: ['#4c6636', '#536d3a', '#475f32'], shrub: ['#466438', '#52703e', '#3e5a33', '#5c7944'], spruce: '#4f6a4a',
  rhodo: '#3d5c34', bloom: '#d6a0a6', hosta: ['#6f8f4a', '#7c9a52'], porchRoof: '#d5d2cc', deck: '#8a6a50',
  deckEdge: '#77593f', lattice: '#ece9e2', shade: '#3a3631', car: '#ecebe6', carGlass: '#2a3038', tire: '#1d1e21',
  flagRed: '#b0303a', flagBlue: '#2d3a66', garageRoof: '#56575c',
};

// house frame: origin at the main block's south-east wall corner (upper storey face), a north along the front, b back
const O = [2419.56, -1426.14], U = [0.06105, -0.99813];
const MA1 = 11.15, MB1 = 8.9, WALL = 6.0, RIDGE = 10.4, OV = 0.3, SLOPE = (RIDGE - WALL) / (MB1 / 2);
const EA0 = 5.85, EA1 = 11.4, EB0 = 8.6, EB1 = 11.55, ERIDGE_A = 8.6, ERIDGE = 8.7, DFACE = 10.7, DTOP = 8.45;
const PA0 = 0.35, PA1 = 4.6, PB1 = 12.4, PTOP = 2.6, DECK = 0.4;
const xzOf = (a, b) => [O[0] + U[0] * a + U[1] * b, O[1] + U[1] * a - U[0] * b];

// No trees through the house, porch, deck, drive and pad (world rings for trees.js).
residence3.clearTrees = [
  [[-4.3, -2.2], [12.3, -2.2], [12.3, 13.6], [-4.3, 13.6]].map(([a, b]) => xzOf(a, b)),
  [[2398.0, -1441.3], [2436.0, -1441.3], [2436.0, -1437.4], [2407.4, -1437.4], [2407.4, -1429.8], [2398.0, -1429.8]],
];

export default function* residence3(ctx) {
  const K = makeBC(ctx), { THREE } = ctx;
  const F = K.axes(O, U);
  const W = (a, b) => F.xz(a, b);
  const rect = (a0, a1, b0, b1) => K.rect(F, a0, a1, b0, b1);
  const G0 = K.gy(...W(5.6, -3.0));                       // front lawn, kit y
  const P = (a, b, y) => { const [x, z] = W(a, b); return [x, G0 + y, z]; };
  const RY = Math.atan2(-F.u[1], F.u[0]);
  // a box aligned with the house: a0..a1, b0..b1, y above the lawn
  const fbox = (a0, a1, b0, b1, y0, y1, col) => { const [x, z] = W((a0 + a1) / 2, (b0 + b1) / 2); return K.box(x, G0 + y0, z, Math.abs(a1 - a0), y1 - y0, Math.abs(b1 - b0), col, RY); };
  const up = [0, 1, 0], dn = [0, -1, 0], ea = [-F.v[0], 0, -F.v[1]], we = [F.v[0], 0, F.v[1]], no = [F.u[0], 0, F.u[1]], so = [-F.u[0], 0, -F.u[1]];
  // an edge frame on the wall line (a0, b0) -> (a1, b1) facing away from (ac, bc); E.sA(a, b) -> s; heights above the lawn
  function wallE(a0, b0, a1, b1, ac, bc) {
    let [x0, z0] = W(a0, b0), [x1, z1] = W(a1, b1);
    const [xc, zc] = W(ac, bc);
    let E = K.frame(x0, z0, x1, z1, 1);
    if (E.nx * ((x0 + x1) / 2 - xc) + E.nz * ((z0 + z1) / 2 - zc) < 0) { [x0, z0, x1, z1] = [x1, z1, x0, z0]; E = K.frame(x0, z0, x1, z1, 1); }
    E.sA = (a, b) => { const [x, z] = W(a, b); return (x - E.ax) * E.ux + (z - E.az) * E.uz; };
    E.bx = (s0, s1, y0, y1, d0, d1, col) => E.box(Math.min(s0, s1), Math.max(s0, s1), G0 + y0, G0 + y1, d0, d1, col);
    E.pl = (s0, s1, y0, y1, d, col) => E.plane(Math.min(s0, s1), Math.max(s0, s1), G0 + y0, G0 + y1, d, col);
    E.pt = (s, y, d) => { const [x, z] = E.at(s, d); return [x, G0 + y, z]; };
    return E;
  }
  // raw triangles per colour (thin strips are cheaper as quads than as boxes); flushed into the kit at the end
  const RAW = new Map();
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  function rq(col, a, b, c, d, dir) {
    const u1 = sub(b, a), u2 = sub(c, a), n = [u1[1] * u2[2] - u1[2] * u2[1], u1[2] * u2[0] - u1[0] * u2[2], u1[0] * u2[1] - u1[1] * u2[0]];
    const flip = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0;
    if (!RAW.has(col)) RAW.set(col, []);
    RAW.get(col).push(...(flip ? [...a, ...c, ...b, ...a, ...d, ...c] : [...a, ...b, ...c, ...a, ...c, ...d]));
  }
  function rt(col, a, b, c, dir) {
    const u1 = sub(b, a), u2 = sub(c, a), n = [u1[1] * u2[2] - u1[2] * u2[1], u1[2] * u2[0] - u1[0] * u2[2], u1[0] * u2[1] - u1[1] * u2[0]];
    if (!RAW.has(col)) RAW.set(col, []);
    RAW.get(col).push(...(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...a, ...c, ...b] : [...a, ...b, ...c]));
  }
  // a horizontal strip on a wall: its face d out, plus its underside (a clapboard's shadow line)
  function strip(E, s0, s1, y, h, d, col) {
    const out = [E.nx, 0, E.nz];
    rq(col, E.pt(s0, y, d), E.pt(s1, y, d), E.pt(s1, y + h, d), E.pt(s0, y + h, d), out);
    rq(col, E.pt(s0, y, 0), E.pt(s1, y, 0), E.pt(s1, y, d), E.pt(s0, y, d), dn);
  }
  // clapboard lines from y0 to y1 between s0 and s1, broken around holes [s0, s1, y0, y1]; clip(y) -> [lo, hi] limits
  // the run (gables)
  function clap(E, s0, s1, y0, y1, holes = [], clip = null, step = 0.15) {
    for (let y = y0 + step; y < y1 - 0.04; y += step) {
      let lo = Math.min(s0, s1), hi = Math.max(s0, s1);
      if (clip) { const c = clip(y); if (!c) continue; lo = Math.max(lo, c[0]); hi = Math.min(hi, c[1]); }
      if (hi - lo < 0.1) continue;
      let segs = [[lo, hi]];
      for (const [h0, h1, hy0, hy1] of holes) {
        if (y < hy0 || y > hy1) continue;
        const a = Math.min(h0, h1), b = Math.max(h0, h1);
        segs = segs.flatMap(([p, q]) => (b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]].filter(([m, n]) => n - m > 0.05)));
      }
      for (const [p, q] of segs) strip(E, p, q, y - 0.022, 0.022, 0.05, C.sidingLine);
    }
  }
  // brick veneer (face 0.10 out) on rect s0..s1, y0..y1 with openings cut out: boxes over a sweep of the x intervals
  function brickWall(E, s0, s1, y0, y1, holes) {
    const xs = [s0, s1];
    for (const [a, b] of holes) xs.push(Math.max(s0, Math.min(a, b)), Math.min(s1, Math.max(a, b)));
    xs.sort((p, q) => p - q);
    for (let i = 0; i < xs.length - 1; i++) {
      const p = xs[i], q = xs[i + 1];
      if (q - p < 0.01) continue;
      const m = (p + q) / 2, cut = holes.filter(([a, b]) => m > Math.min(a, b) && m < Math.max(a, b)).map(h => [h[2], h[3]]).sort((u, v) => u[0] - v[0]);
      let y = y0;
      for (const [hy0, hy1] of cut) { if (hy0 > y) E.bx(p, q, y, hy0, -0.05, 0.1, C.brick); y = Math.max(y, hy1); }
      if (y < y1) E.bx(p, q, y, y1, -0.05, 0.1, C.brick);
    }
  }
  // a double-hung window, glass at d0 + 0.05: sash frames and muntins (across x down panes per sash), a casing frame
  // around it, the sill and a capped head; shutters (board-and-batten, a pine cut-out) either side. Returns the hole
  // [s0, s1, y0, y1] that clapboard lines must skip.
  function win(E, c, w, y0, y1, { d0 = 0, face = d0, shut = true, across = 3, down = 2, cw = 0.11 } = {}) {
    const l = c - w / 2, r = c + w / 2, ym = (y0 + y1) / 2, f0 = d0 + 0.05, f1 = d0 + 0.1;
    E.pl(l, r, y0, y1, f0, C.glass);
    E.bx(l, l + 0.06, y0, y1, f0, f1, C.trim); E.bx(r - 0.06, r, y0, y1, f0, f1, C.trim);
    E.bx(l + 0.06, r - 0.06, y1 - 0.06, y1, f0, f1, C.trim); E.bx(l + 0.06, r - 0.06, y0, y0 + 0.08, f0, f1, C.trim);
    E.bx(l + 0.06, r - 0.06, ym - 0.035, ym + 0.035, f0, f1 + 0.01, C.trim);
    for (let k = 1; k < across; k++) { const s = l + 0.06 + ((w - 0.12) * k) / across; E.bx(s - 0.016, s + 0.016, y0 + 0.08, y1 - 0.06, f0, f1 - 0.01, C.trim); }
    for (const [p, q] of [[y0 + 0.08, ym - 0.035], [ym + 0.035, y1 - 0.06]]) for (let k = 1; k < down; k++) { const yy = p + ((q - p) * k) / down; E.bx(l + 0.06, r - 0.06, yy - 0.016, yy + 0.016, f0, f1 - 0.01, C.trim); }
    E.bx(l - cw, l, y0 - 0.02, y1, d0 - 0.03, d0 + 0.09, C.trim); E.bx(r, r + cw, y0 - 0.02, y1, d0 - 0.03, d0 + 0.09, C.trim);
    E.bx(l - cw, r + cw, y1, y1 + cw, d0 - 0.03, d0 + 0.09, C.trim);
    E.bx(l - cw - 0.04, r + cw + 0.04, y1 + cw, y1 + cw + 0.05, d0 - 0.03, Math.max(d0 + 0.14, face + 0.06), C.trim);
    E.bx(l - cw - 0.05, r + cw + 0.05, y0 - 0.08, y0 - 0.02, d0 - 0.03, Math.max(d0 + 0.17, face + 0.07), C.trim);
    if (shut) for (const sd of [-1, 1]) {
      const s0 = sd < 0 ? l - cw - 0.03 : r + cw + 0.03, s1 = s0 + sd * 0.42, lo = Math.min(s0, s1), hi = Math.max(s0, s1);
      const sb = face;
      E.bx(lo, hi, y0 - 0.04, y1 + cw - 0.02, sb - 0.02, sb + 0.06, C.shutter);
      for (const t of [1 / 3, 2 / 3]) E.bx(lo + (hi - lo) * t - 0.008, lo + (hi - lo) * t + 0.008, y0 - 0.02, y1 + cw - 0.04, sb + 0.06, sb + 0.11, C.shutterLine);
      const pc = (lo + hi) / 2, py = y1 - 0.12;   // the pine cut-out near the top
      E.bx(pc - 0.025, pc + 0.025, py - 0.11, py + 0.03, sb + 0.06, sb + 0.11, C.shade);
      E.bx(pc - 0.06, pc + 0.06, py - 0.07, py - 0.03, sb + 0.06, sb + 0.11, C.shade);
    }
    return shut ? [l - cw - 0.5, r + cw + 0.5, y0 - 0.12, y1 + cw + 0.1] : [l - cw - 0.05, r + cw + 0.05, y0 - 0.12, y1 + cw + 0.1];
  }
  function lamp(E, s, y, d0) {
    E.bx(s - 0.05, s + 0.05, y - 0.1, y + 0.1, d0 - 0.02, d0 + 0.1, C.iron);
    addLamp(ctx, ...E.at(s, d0 + 1.2), 'wall', 0.7);           // a small pool on the steps at night (lamp-pools.js)
    E.bx(s - 0.03, s + 0.03, y + 0.02, y + 0.06, d0 + 0.1, d0 + 0.2, C.iron);
    E.bx(s - 0.1, s + 0.1, y - 0.04, y + 0.28, d0 + 0.18, d0 + 0.38, C.lampGlass);
    E.bx(s - 0.13, s + 0.13, y + 0.28, y + 0.35, d0 + 0.16, d0 + 0.4, C.iron);
    E.bx(s - 0.11, s + 0.11, y - 0.09, y - 0.04, d0 + 0.17, d0 + 0.39, C.iron);
  }
  // a thin round bar between two points (rails, posts, the flag pole)
  function bar(p, q, r, col, seg = 5) {
    const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = d.length();
    const g = new THREE.CylinderGeometry(r, r, L, seg, 1);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    K.add(g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), col);
  }
  const foot = K.foot;

  // ---- massing ------------------------------------------------------------------------------------------------------
  K.prism(rect(0, MA1, 0, MB1), foot, G0 + WALL, C.siding);
  K.gable(W(0, MB1 / 2), F.u, F.v, MA1, MB1, G0 + WALL, G0 + RIDGE, C.roof, C.siding, OV);
  // rear ell: walls to the eave, the south slope (valley into the main roof), the shed dormer and its low front slope
  K.prism(rect(EA0, EA1, EB0, EB1), foot, G0 + WALL, C.siding);
  const ES = (ERIDGE - WALL) / (ERIDGE_A - EA0), eEdge = WALL - ES * OV;
  const mainY = b => RIDGE - SLOPE * (b - MB1 / 2);                 // the main rear slope's height at b
  const mainB = y => MB1 / 2 + (RIDGE - y) / SLOPE;                  // ... and where it reaches height y
  const RB = EB1 + OV;
  rq(C.roof, P(EA0 - OV, mainB(eEdge), eEdge), P(EA0 - OV, RB, eEdge), P(ERIDGE_A, RB, ERIDGE), P(ERIDGE_A, mainB(ERIDGE), ERIDGE), [-F.u[0], 1, -F.u[1]]);
  rq(C.roof, P(EA0 - OV, MB1, eEdge - 0.12), P(EA0 - OV, RB, eEdge - 0.12), P(EA0, RB, WALL - 0.12), P(EA0, MB1, WALL - 0.12), dn);
  const dEdgeA = DFACE + 0.2, dEdgeY = DTOP - (ERIDGE - DTOP) / (DFACE - ERIDGE_A) * 0.2;
  rq(C.roof, P(ERIDGE_A, mainB(ERIDGE), ERIDGE), P(ERIDGE_A, RB, ERIDGE), P(dEdgeA, RB, dEdgeY), P(dEdgeA, mainB(dEdgeY), dEdgeY), up);
  rq(C.roof, P(DFACE, mainB(DTOP), DTOP - 0.1), P(DFACE, RB, DTOP - 0.1), P(dEdgeA, RB, dEdgeY - 0.1), P(dEdgeA, mainB(dEdgeY), dEdgeY - 0.1), dn);
  const LOWY = WALL + (EA1 - DFACE) * 0.95, lowEdgeA = EA1 + OV, lowEdgeY = WALL - 0.95 * OV;
  rq(C.roof, P(DFACE, MB1, LOWY), P(DFACE, RB, LOWY), P(lowEdgeA, RB, lowEdgeY), P(lowEdgeA, MB1, lowEdgeY), [F.u[0], 1, F.u[1]]);
  rq(C.roof, P(EA1, MB1, WALL - 0.12), P(EA1, RB, WALL - 0.12), P(lowEdgeA, RB, lowEdgeY - 0.12), P(lowEdgeA, MB1, lowEdgeY - 0.12), dn);
  // dormer face (a = DFACE) above the low slope, and its triangle above the main roof's back slope
  rq(C.siding, P(DFACE, MB1, WALL), P(DFACE, EB1, WALL), P(DFACE, EB1, DTOP), P(DFACE, MB1, DTOP), no);
  rt(C.siding, P(DFACE, mainB(DTOP), DTOP), P(DFACE, MB1, DTOP), P(DFACE, MB1, mainY(MB1)), no);
  rt(C.siding, P(DFACE, MB1, WALL), P(DFACE, MB1, LOWY), P(EA1, MB1, WALL), ea);
  // the ell's west gable end above the eave (pentagon), with its rake fascias
  { const A = P(EA0, EB1, WALL), B = P(ERIDGE_A, EB1, ERIDGE - 0.03), Cc = P(DFACE, EB1, DTOP), D = P(DFACE, EB1, LOWY), E5 = P(EA1, EB1, WALL);
    rt(C.siding, A, B, Cc, we); rt(C.siding, A, Cc, D, we); rt(C.siding, A, D, E5, we);
    const f = (a, y) => P(a, RB, y);
    rq(C.trim, f(EA0 - OV, eEdge - 0.2), f(ERIDGE_A, ERIDGE - 0.2), f(ERIDGE_A, ERIDGE + 0.02), f(EA0 - OV, eEdge + 0.02), we);
    rq(C.trim, f(ERIDGE_A, ERIDGE - 0.2), f(dEdgeA, dEdgeY - 0.2), f(dEdgeA, dEdgeY + 0.02), f(ERIDGE_A, ERIDGE + 0.02), we);
    rq(C.trim, f(DFACE, LOWY - 0.2), f(lowEdgeA, lowEdgeY - 0.2), f(lowEdgeA, lowEdgeY + 0.02), f(DFACE, LOWY + 0.02), we);
    rq(C.trim, P(dEdgeA, mainB(dEdgeY), dEdgeY - 0.18), P(dEdgeA, RB, dEdgeY - 0.18), P(dEdgeA, RB, dEdgeY + 0.02), P(dEdgeA, mainB(dEdgeY), dEdgeY + 0.02), no); }
  // back porch: one storey, flat roof with a white railing round it
  K.prism(rect(PA0, PA1, MB1 - 0.05, PB1), foot, G0 + PTOP, C.siding);
  fbox(PA0 - 0.12, PA1 + 0.12, MB1 - 0.05, PB1 + 0.12, PTOP - 0.25, PTOP + 0.06, C.trim);
  fbox(PA0 - 0.06, PA1 + 0.06, MB1 - 0.05, PB1 + 0.06, PTOP + 0.06, PTOP + 0.12, C.porchRoof);
  { const y0 = PTOP + 0.12, pts = [[PA0, PB1], [PA1, PB1], [PA1, MB1 + 0.1], [PA0, MB1 + 0.1]];
    for (let i = 0; i < 3; i++) { const [a0, b0] = pts[i], [a1, b1] = pts[i + 1], L = Math.hypot(a1 - a0, b1 - b0), n = Math.max(2, Math.round(L / 0.16));
      for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n, b = b0 + (b1 - b0) * k / n, post = k === 0 || k === n || k % 8 === 0;
        fbox(a - (post ? 0.05 : 0.018), a + (post ? 0.05 : 0.018), b - (post ? 0.05 : 0.018), b + (post ? 0.05 : 0.018), y0, y0 + (post ? 0.98 : 0.86), C.trim); }
      fbox(Math.min(a0, a1) - 0.05, Math.max(a0, a1) + 0.05, Math.min(b0, b1) - 0.05, Math.max(b0, b1) + 0.05, y0 + 0.86, y0 + 0.93, C.trim);
      fbox(Math.min(a0, a1) - 0.03, Math.max(a0, a1) + 0.03, Math.min(b0, b1) - 0.03, Math.max(b0, b1) + 0.03, y0 + 0.08, y0 + 0.13, C.trim); } }

  yield 'lm-part';
  // ---- walls: foundation, corner boards, clapboards, cornice --------------------------------------------------------
  const mid = [MA1 / 2, MB1 / 2];
  const front = wallE(0, 0, MA1, 0, ...mid), back = wallE(0, MB1, EA0, MB1, ...mid);
  const south = wallE(0, 0, 0, MB1, ...mid), north = wallE(MA1, 0, MA1, MB1, ...mid);
  const eMid = [8.6, 10];
  const eWest = wallE(EA0, EB1, EA1, EB1, ...eMid), eNorth = wallE(EA1, EB0, EA1, EB1, ...eMid), eSouth = wallE(EA0, MB1, EA0, EB1, ...eMid);
  const eJog = wallE(MA1, EB0, EA1, EB0, ...eMid);
  const pMid = [2.5, 10.6];
  const pWest = wallE(PA0, PB1, PA1, PB1, ...pMid), pSouth = wallE(PA0, MB1, PA0, PB1, ...pMid), pNorth = wallE(PA1, MB1, PA1, PB1, ...pMid);
  function found(E, s0 = 0, s1 = E.len, top = 0.55) { E.box(Math.min(s0, s1) - 0.07, Math.max(s0, s1) + 0.07, foot, G0 + top, -0.15, 0.08, C.found); }
  function corners(E, top, { s0 = 0, s1 = E.len, y0 = 0.55 } = {}) {
    E.bx(s0 - 0.05, s0 + 0.16, y0, top, -0.1, 0.13, C.trim); E.bx(s1 - 0.16, s1 + 0.05, y0, top, -0.1, 0.13, C.trim);
  }
  // the eave cornice on a long wall: frieze board, dentil course, bed moulding (all under the roof's soffit)
  function cornice(E, s0 = 0, s1 = E.len, dentils = true) {
    E.bx(s0 - 0.05, s1 + 0.05, WALL - 0.46, WALL - 0.13, -0.05, 0.08, C.trim);
    E.bx(s0 - 0.08, s1 + 0.08, WALL - 0.2, WALL - 0.13, 0.08, 0.24, C.trim);
    if (dentils) for (let s = s0 + 0.1; s < s1 - 0.06; s += 0.16) E.bx(s - 0.035, s + 0.035, WALL - 0.32, WALL - 0.2, 0.08, 0.16, C.trim);
  }
  // gutter on the eave edge (b = edge) and downspouts at given s
  function gutter(E, s0, s1, yEdge, out, spouts = []) {
    E.bx(s0 - 0.05, s1 + 0.05, yEdge - 0.16, yEdge + 0.03, out - 0.02, out + 0.13, C.trim);
    for (const s of spouts) { E.bx(s - 0.045, s + 0.045, foot - G0 + 0.2, yEdge - 0.1, 0.16, 0.25, C.trim); E.bx(s - 0.045, s + 0.045, yEdge - 0.16, yEdge - 0.05, 0.16, out + 0.1, C.trim); }
  }

  yield 'lm-part';
  // front: brick ground floor, white clapboard above; five bays; door with sidelights
  const sF = a => front.sA(a, 0);
  const BAYS = [1.45, 3.25, 7.9, 9.7], DOORA = MA1 / 2, UP0 = 4.25, UP1 = 5.33, LO0 = 1.42, LO1 = 2.95, WW = 0.82;
  const BTOP = 3.2;
  const dS = sF(DOORA);
  { const holes = [];
    for (const a of BAYS) holes.push([sF(a) - WW / 2 - 0.11, sF(a) + WW / 2 + 0.11, LO0 - 0.02, LO1 + 0.11]);
    holes.push([dS - 0.95, dS + 0.95, 0.72, 3.05]);
    brickWall(front, Math.min(sF(0.16), sF(MA1 - 0.16)), Math.max(sF(0.16), sF(MA1 - 0.16)), foot - G0, BTOP, holes);
  }
  front.bx(0.0, front.len, BTOP, BTOP + 0.14, -0.05, 0.19, C.trim);            // the band between the floors
  front.bx(-0.05, front.len + 0.05, BTOP + 0.14, BTOP + 0.19, -0.05, 0.25, C.trim);
  const fHoles = [];
  for (const a of [...BAYS, DOORA]) fHoles.push(win(front, sF(a), WW, UP0, UP1));
  for (const a of BAYS) win(front, sF(a), WW, LO0, LO1, { face: 0.1 });
  clap(front, 0, front.len, BTOP + 0.19, WALL - 0.46, fHoles);
  corners(front, WALL - 0.46, { y0: foot - G0 + 0.3 });
  cornice(front);
  gutter(front, -OV, front.len + OV, WALL - SLOPE * OV, OV, [0.3, front.len - 0.3]);
  // door: six-panel red door, sidelights over panels, pilasters and a flat entablature, lamps, the flag bracket
  { const d = dS, sill = 0.75, top = 2.85;
    front.bx(d - 0.95, d + 0.95, sill - 0.03, sill, -0.05, 0.22, C.tread);
    front.pl(d - 0.43, d + 0.43, sill, top, 0.05, C.door);
    for (const [y0, y1] of [[sill + 0.12, sill + 0.62], [sill + 0.74, sill + 1.24], [sill + 1.36, top - 0.12]]) for (const sd of [-1, 1])
      front.bx(d + sd * 0.19 - 0.13, d + sd * 0.19 + 0.13, y0, y1, 0.05, 0.1, C.doorPanel);
    front.bx(d - 0.04, d + 0.04, sill + 0.85, sill + 0.95, 0.1, 0.15, '#c9b16a');   // knob / mail slot
    front.bx(d - 0.5, d - 0.43, sill, top, -0.02, 0.1, C.trim); front.bx(d + 0.43, d + 0.5, sill, top, -0.02, 0.1, C.trim);
    for (const sd of [-1, 1]) {
      const a0 = d + sd * 0.5, a1 = d + sd * 0.8, lo = Math.min(a0, a1), hi = Math.max(a0, a1);
      front.bx(lo, hi, sill, sill + 0.62, -0.02, 0.07, C.trim);
      front.pl(lo, hi, sill + 0.68, top - 0.05, 0.05, C.glass);
      for (let k = 1; k < 4; k++) { const y = sill + 0.68 + (top - 0.05 - sill - 0.68) * k / 4; front.bx(lo, hi, y - 0.015, y + 0.015, 0.05, 0.1, C.trim); }
      front.bx(lo - 0.02, lo + 0.04, sill + 0.62, top, -0.02, 0.09, C.trim); front.bx(hi - 0.04, hi + 0.02, sill + 0.62, top, -0.02, 0.09, C.trim);
      front.bx(d + sd * 0.95 - 0.08, d + sd * 0.95 + 0.08, sill, top + 0.05, -0.02, 0.18, C.trim);   // pilasters
      front.bx(d + sd * 0.95 - 0.11, d + sd * 0.95 + 0.11, sill - 0.03, sill + 0.15, -0.02, 0.21, C.trim);
    }
    front.bx(d - 1.0, d + 1.0, top - 0.02, top + 0.17, -0.02, 0.2, C.trim);
    front.bx(d - 1.06, d + 1.06, top + 0.17, top + 0.23, -0.02, 0.26, C.trim);
    lamp(front, d - 1.28, 2.05, 0.1); lamp(front, d + 1.28, 2.05, 0.1);
    // flag bracket on the right (north) pilaster, a pole slanting to the street, the flag hanging from it
    const sN = sF(DOORA + 1.0) > d ? 1 : -1, p0 = front.pt(d + sN * 1.02, 2.6, 0.22), p1 = front.pt(d + sN * 1.12, 3.45, 1.2);
    bar(p0, p1, 0.016, '#c9c4b8');
    { const s = d + sN * 1.08, yAt = dd => 2.6 + (3.45 - 2.6) * (dd - 0.22) / (1.2 - 0.22), dA = 0.5, dB = 1.12, bh = 0.78 / 7, n1 = [front.ux, 0, front.uz], n2 = [-front.ux, 0, -front.uz];
      const band = (d0, d1, k0, k1, col) => { const q = [front.pt(s, yAt(d0) - k0 * bh, d0), front.pt(s, yAt(d1) - k0 * bh, d1), front.pt(s, yAt(d1) - k1 * bh, d1), front.pt(s, yAt(d0) - k1 * bh, d0)]; rq(col, ...q, n1); rq(col, ...q, n2); };
      for (let k = 0; k < 7; k++) band(k < 4 ? dA + 0.26 : dA, dB, k, k + 1, k % 2 ? '#f0ede6' : C.flagRed);
      band(dA, dA + 0.26, 0, 4, C.flagBlue); }
  }
  yield 'lm-part';
  // south and north gable ends: two windows per floor, attic windows; the north chimney (exterior) in the middle
  const gableClip = E => (y => { const h = (RIDGE - y) / SLOPE - 0.36; if (h <= 0) return null; const s0 = E.sA(E === south ? 0 : MA1, MB1 / 2 - h + 0.06), s1 = E.sA(E === south ? 0 : MA1, MB1 / 2 + h - 0.06); return [Math.min(s0, s1), Math.max(s0, s1)]; });
  for (const E of [south, north]) {
    const a = E === south ? 0 : MA1, sB = b => E.sA(a, b), holes = [];
    found(E);
    for (const b of [2.0, 6.9]) { holes.push(win(E, sB(b), WW, UP0, UP1)); holes.push(win(E, sB(b), WW, LO0, LO1)); }
    for (const b of [2.75, 6.15]) holes.push(win(E, sB(b), 0.55, 7.25, 8.05, { shut: false, across: 2, down: 2, cw: 0.09 }));
    if (E === north) holes.push([sB(3.45), sB(5.45), 0, 99]);
    clap(E, 0, E.len, 0.55, WALL - 0.05, holes);
    clap(E, 0, E.len, WALL - 0.05, RIDGE, holes, gableClip(E));
    corners(E, WALL - 0.46);
    // cornice returns at the eave corners and the rake board up both slopes
    for (const b of [0, MB1]) { const s = sB(b), i = b ? -1 : 1; E.bx(s - i * 0.1, s + i * 0.55, WALL - 0.46, WALL - 0.13, -0.05, 0.12, C.trim); E.bx(s - i * 0.14, s + i * 0.6, WALL - 0.13, WALL - 0.02, -0.05, 0.22, C.trim); }
    const dir = E === south ? so : no, ao = E === south ? -0.07 : MA1 + 0.07;
    for (const [b0, b1] of [[-OV, MB1 / 2], [MB1 + OV, MB1 / 2]]) {
      const y0 = WALL - SLOPE * OV, y1 = RIDGE;
      rq(C.trim, P(ao, b0, y0 - 0.24), P(ao, b1, y1 - 0.24), P(ao, b1, y1 - 0.03), P(ao, b0, y0 - 0.03), dir);
    }
  }
  // north chimney: a wide base with stepped shoulders, the stack through the rake, cap and flues
  { const c = MB1 / 2, a0 = MA1;
    fbox(a0, a0 + 0.72, c - 0.9, c + 0.9, foot - G0, 6.2, C.chimney);
    fbox(a0, a0 + 0.68, c - 0.7, c + 0.7, 6.2, 6.75, C.chimney);
    fbox(a0, a0 + 0.62, c - 0.48, c + 0.48, 6.75, 11.25, C.chimney);
    fbox(a0 - 0.06, a0 + 0.7, c - 0.56, c + 0.56, 11.25, 11.4, C.mortarCap);
    fbox(a0 + 0.06, a0 + 0.56, c - 0.38, c + 0.38, 11.4, 11.62, C.chimneyCap);
    fbox(a0 + 0.02, a0 + 0.6, c - 0.44, c + 0.44, 11.62, 11.67, C.chimneyCap);
    for (const y of [6.2, 6.75]) fbox(a0, a0 + 0.76 - (y > 6.5 ? 0.06 : 0), c - (y > 6.5 ? 0.74 : 0.94), c + (y > 6.5 ? 0.74 : 0.94), y - 0.05, y + 0.02, C.mortarCap); }
  // south chimney: interior, through the back slope just behind the ridge
  { fbox(0.55, 1.35, 4.65, 5.4, 8.6, 11.15, C.chimney);
    fbox(0.5, 1.4, 4.6, 5.45, 11.15, 11.28, C.mortarCap);
    fbox(0.62, 1.28, 4.72, 5.33, 11.28, 11.5, C.chimneyCap);
    fbox(0.58, 1.32, 4.68, 5.37, 11.5, 11.55, C.chimneyCap); }
  yield 'lm-part';
  // back wall: windows above the porch roof, a small window by the ell, the foundation
  { const sB = a => back.sA(a, MB1), holes = [];
    found(back);
    for (const a of [1.45, 3.45]) holes.push(win(back, sB(a), WW, UP0, UP1, { shut: false }));
    holes.push(win(back, sB(5.2), 0.55, 1.6, 2.6, { shut: false, across: 2 }));
    holes.push([sB(PA0) , sB(PA1), -9, PTOP + 1.2]);
    clap(back, 0, back.len, 0.55, WALL - 0.46, holes);
    cornice(back, 0, back.len, true);
    { const s = sB(0), i = s < back.len / 2 ? 1 : -1; back.bx(s - i * 0.05, s + i * 0.16, 0.55, WALL - 0.46, -0.1, 0.13, C.trim); }
    gutter(back, Math.min(sB(-OV), sB(EA0 - OV)), Math.max(sB(-OV), sB(EA0 - OV)), WALL - SLOPE * OV, OV, [sB(0.3)]); }
  yield 'lm-part';
  // ell: west wall (back door, windows, basement window), north wall, south wall, the dormer windows
  { const sW = a => eWest.sA(a, EB1), holes = [];
    found(eWest);
    holes.push(win(eWest, sW(10.0), WW, LO0, LO1, { shut: false }));
    for (const a of [7.35, 10.0]) holes.push(win(eWest, sW(a), WW, UP0, UP1, { shut: false }));
    holes.push(win(eWest, sW(ERIDGE_A), 0.55, 6.5, 7.45, { shut: false, across: 2, cw: 0.09 }));
    win(eWest, sW(10.0), 0.7, -0.75, -0.3, { d0: 0.08, shut: false, across: 3, down: 1, cw: 0.07 });
    const d = sW(7.35);   // back door: half-glass, onto the stoop
    eWest.bx(d - 0.56, d + 0.56, 0.72, 2.95, -0.05, 0.09, C.trim); eWest.pl(d - 0.44, d + 0.44, 0.75, 2.85, 0.14, '#d9d5cc');
    eWest.pl(d - 0.3, d + 0.3, 1.75, 2.65, 0.19, C.glass);
    holes.push([d - 0.62, d + 0.62, 0, 3.0]);
    clap(eWest, 0, eWest.len, 0.55, WALL - 0.05, holes);
    clap(eWest, 0, eWest.len, WALL - 0.05, ERIDGE, holes, y => { const lo = sW(EA0 + (y - WALL) / ES + 0.08), hi = sW(y > DTOP ? ERIDGE_A + (ERIDGE - y) / ((ERIDGE - DTOP) / (DFACE - ERIDGE_A)) - 0.08 : (y > LOWY ? DFACE - 0.06 : EA1 - (y - WALL) / 0.95 - 0.08)); return [Math.min(lo, hi), Math.max(lo, hi)]; });
    corners(eWest, WALL - 0.1);
    gutter(eSouth, Math.min(eSouth.sA(EA0, MB1 + 0.3), eSouth.sA(EA0, RB)), Math.max(eSouth.sA(EA0, MB1 + 0.3), eSouth.sA(EA0, RB)), eEdge, OV, [eSouth.sA(EA0, EB1 - 0.15)]);
    const sN = b => eNorth.sA(EA1, b), nh = [];
    found(eNorth);
    nh.push(win(eNorth, sN(10.2), WW, LO0, LO1, { shut: false }));
    nh.push(win(eNorth, sN(10.2), 1.5, UP0, UP1, { shut: false, across: 4 }));
    clap(eNorth, 0, eNorth.len, 0.55, WALL - 0.05, nh);
    corners(eNorth, WALL - 0.1);
    gutter(eNorth, Math.min(sN(MB1), sN(RB)), Math.max(sN(MB1), sN(RB)), lowEdgeY, OV, [sN(EB1 - 0.15)]);
    const sS = b => eSouth.sA(EA0, b), sh = [];
    found(eSouth);
    for (const [y0, y1] of [[UP0, UP1], [LO0, LO1]]) sh.push(win(eSouth, sS(10.2), WW, y0, y1, { shut: false }));
    clap(eSouth, Math.min(sS(MB1), sS(EB1)), Math.max(sS(MB1), sS(EB1)), 0.55, WALL - 0.3, sh);
    found(eJog); corners(eJog, WALL - 0.1);
    // the dormer's paired windows
    const Dn = wallE(DFACE, MB1, DFACE, EB1, ...eMid), sD = b => Dn.sA(DFACE, b);
    const dh = [win(Dn, sD(9.75), 0.68, 6.95, 7.95, { shut: false, cw: 0.08 }), win(Dn, sD(10.65), 0.68, 6.95, 7.95, { shut: false, cw: 0.08 })];
    clap(Dn, Math.min(sD(MB1), sD(EB1)), Math.max(sD(MB1), sD(EB1)), LOWY, DTOP - 0.05, dh);
    Dn.bx(Math.min(sD(MB1), sD(EB1)) - 0.05, Math.max(sD(MB1), sD(EB1)) + 0.05, DTOP - 0.28, DTOP - 0.06, -0.04, 0.08, C.trim); }
  yield 'lm-part';
  // porch walls: windows on the west and south, a door to the deck walk, a band under the roof
  { for (const E of [pWest, pSouth, pNorth]) { found(E, 0, E.len, -0.3); corners(E, PTOP - 0.25, { y0: -0.3 }); }
    const sw = a => pWest.sA(a, PB1), ss = b => pSouth.sA(PA0, b), hw = [], hs = [];
    hw.push(win(pWest, sw(3.6), 1.3, 0.75, 2.05, { shut: false, across: 4, down: 1 }));
    const d = sw(1.5); pWest.bx(d - 0.52, d + 0.52, DECK, 2.25, -0.05, 0.09, C.trim); pWest.pl(d - 0.42, d + 0.42, DECK + 0.02, 2.15, 0.14, '#dad6cd'); pWest.pl(d - 0.3, d + 0.3, 1.0, 2.0, 0.19, C.glass);
    hw.push([d - 0.58, d + 0.58, 0, 2.3]);
    for (const b of [9.9, 11.4]) hs.push(win(pSouth, ss(b), 0.8, 0.75, 2.05, { shut: false, across: 3, down: 1 }));
    clap(pWest, 0, pWest.len, -0.25, PTOP - 0.25, hw);
    clap(pSouth, 0, pSouth.len, -0.25, PTOP - 0.25, hs);
    clap(pNorth, 0, pNorth.len, -0.25, PTOP - 0.25, []); }

  yield 'lm-part';
  // ---- the roofs' extras: gutters on the main front done above; plumbing vent, skylights on the back slope ---------
  { const [x, z] = W(3.0, 6.6); K.cyl(x, z, 0.05, 0.05, G0 + mainY(6.6) - 0.2, G0 + mainY(6.6) + 0.45, '#3c3a3a', 6);
    for (const a of [2.3, 4.0]) { const b0 = 5.6, b1 = 6.5, y0 = mainY(b0) + 0.17, y1 = mainY(b1) + 0.17;
      rq('#2f343b', P(a - 0.35, b0, y0), P(a + 0.35, b0, y0), P(a + 0.35, b1, y1), P(a - 0.35, b1, y1), [F.v[0], 1, F.v[1]]); } }
  // shingle courses on both main slopes and the ell's south slope (darker lines 6 cm proud of the roof)
  { const n = Math.floor((RIDGE - WALL + SLOPE * OV) / 0.36);
    for (let k = 1; k < n; k++) {
      const y = WALL - SLOPE * OV + k * 0.36, bF = MB1 / 2 - (RIDGE - y) / SLOPE, bB = MB1 / 2 + (RIDGE - y) / SLOPE, o = 0.06 / Math.SQRT2;
      rq(C.roofLine, P(-OV, bF - 0.04 - o, y + o), P(MA1 + OV, bF - 0.04 - o, y + o), P(MA1 + OV, bF + 0.07 - o, y + o + 0.07 * SLOPE), P(-OV, bF + 0.07 - o, y + o + 0.07 * SLOPE), [-F.v[0], 1, -F.v[1]]);
      const segs = y < ERIDGE ? [[-OV, EA0 - OV + (y - eEdge) / ES - 0.1], [dEdgeA + 0.05, MA1 + OV]] : [[-OV, MA1 + OV]];
      for (const [a0, a1] of segs) if (a1 - a0 > 0.2) rq(C.roofLine, P(a0, bB + 0.04 + o, y + o), P(a1, bB + 0.04 + o, y + o), P(a1, bB - 0.07 + o, y + o + 0.07 * SLOPE), P(a0, bB - 0.07 + o, y + o + 0.07 * SLOPE), [F.v[0], 1, F.v[1]]);
    } }

  yield 'lm-part';
  // ---- front steps, walk, lot --------------------------------------------------------------------------------------
  // brick steps: a landing at the sill and three treads down to the walk, bluestone caps, iron rails either side
  { const a0 = DOORA - 1.2, a1 = DOORA + 1.2;
    const treads = [[-1.05, 0.72], [-1.38, 0.48], [-1.7, 0.24]];
    let bPrev = 0.1;
    for (const [b, y] of treads) { fbox(a0, a1, b, bPrev, foot - G0, y - 0.05, C.step); fbox(a0 - 0.03, a1 + 0.03, b - 0.04, bPrev, y - 0.05, y, C.tread); bPrev = b; }
    for (const a of [a0 + 0.08, a1 - 0.08]) {
      const top = P(a, -0.35, 0.72 + 0.9), bot = P(a, -1.62, 0.24 + 0.9);
      bar(P(a, -0.35, 0.72), top, 0.022, C.iron); bar(P(a, -1.62, 0.24), bot, 0.022, C.iron); bar(top, bot, 0.024, C.iron);
      bar(P(a, -0.35, 0.72 + 0.12), P(a, -1.62, 0.24 + 0.12), 0.015, C.iron);
      for (let k = 1; k < 6; k++) { const t = k / 6, b = -0.35 - 1.27 * t, y = 0.72 - 0.48 * t; bar(P(a, b, y + 0.12), P(a, b, y + 0.9), 0.01, C.iron, 4); }
      bar(P(a, -0.35, 0.72 + 0.9), P(a, -0.02, 0.72 + 0.9), 0.022, C.iron);
    } }
  // a flat polygon draped on the ground: clip a grid to the ring, lift every vertex above the terrain
  function drape(ring, col, lift = 0.05, cell = 1.0) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const Pt = [];
    const clipHalf = (poly, k, lim, keepAbove) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = keepAbove ? a[k] >= lim : a[k] <= lim, ib = keepAbove ? b[k] >= lim : b[k] <= lim; if (ia) out.push(a); if (ia !== ib) { const f = (lim - a[k]) / (b[k] - a[k]); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } } return out; };
    for (let x = x0; x < x1; x += cell) for (let z = z0; z < z1; z += cell) {
      let q = ring;
      q = clipHalf(q, 0, x, true); if (q.length < 3) continue; q = clipHalf(q, 0, x + cell, false); if (q.length < 3) continue;
      q = clipHalf(q, 1, z, true); if (q.length < 3) continue; q = clipHalf(q, 1, z + cell, false); if (q.length < 3) continue;
      const v = q.map(([px, pz]) => [px, K.gy(px, pz) + lift, pz]);
      for (let i = 1; i < v.length - 1; i++) Pt.push(...v[0], ...v[i + 1], ...v[i]);
    }
    if (!Pt.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Pt, 3)); g.computeVertexNormals();
    if (g.attributes.normal.getY(0) < 0) { for (let k = 0; k < Pt.length; k += 9) for (let c = 0; c < 3; c++) { const t = Pt[k + 3 + c]; Pt[k + 3 + c] = Pt[k + 6 + c]; Pt[k + 6 + c] = t; } g.setAttribute('position', new THREE.Float32BufferAttribute(Pt, 3)); g.computeVertexNormals(); }
    K.add(g, col);
  }
  // driveway: from the sidewalk along the north side to the pad before the garage; its apron to the kerb
  drape([[2398.2, -1441.15], [2435.6, -1441.15], [2435.6, -1437.55], [2421.2, -1437.55], [2420.6, -1438.35], [2407.6, -1438.35], [2407.6, -1430.0], [2398.2, -1430.0]], C.asphalt, 0.05);
  drape([[2437.3, -1441.4], [2438.9, -1441.6], [2438.9, -1437.2], [2437.3, -1437.4]], C.asphalt, 0.05);
  // the front walk from the steps to the sidewalk (ortho), and a mulch bed along the front
  { const [sx, sz] = W(DOORA, -1.72); drape([[sx, sz - 0.55], [2435.7, -1431.15], [2435.7, -1430.05], [sx, sz + 0.55]], C.concrete, 0.065, 0.8); }
  drape([W(-0.5, -1.55), W(DOORA - 1.25, -1.55), W(DOORA - 1.25, 0), W(-0.5, 0)], C.mulch, 0.035);
  drape([W(DOORA + 1.25, -1.55), W(MA1 + 0.4, -1.55), W(MA1 + 0.4, 0), W(DOORA + 1.25, 0)], C.mulch, 0.035);
  // the clipped hedge on the north lot line (DSM ~2.3 m), a few runs at slightly different heights
  { const runs = [[2398.6, 2404.5, 2.5], [2404.5, 2411.0, 2.35], [2411.0, 2418.0, 2.3], [2418.0, 2425.5, 2.2], [2425.5, 2431.0, 2.15], [2431.0, 2435.3, 2.0]];
    runs.forEach(([x0, x1, h], i) => { const xm = (x0 + x1) / 2, y = K.gy(xm, -1442.0); K.box(xm, y - 0.2, -1442.0, x1 - x0 + 0.02, h + 0.2, 1.35, C.hedge[i % 3]);
      K.box(xm, y + h - 0.05, -1442.0, x1 - x0 - 0.1, 0.12, 1.2, C.hedge[(i + 1) % 3]); }); }
  const blob = (x, z, r, h, col, y0 = null, rz = r) => { const g = new THREE.IcosahedronGeometry(1, 1); g.scale(r, h / 2, rz); K.add(g.translate(x, (y0 ?? K.gy(x, z)) + h / 2 - 0.08, z), col); };
  // foundation planting (street view): a tall juniper at the south corner, a big rhododendron and a hydrangea left of
  // the steps, hostas by the steps, a round shrub and a flowering one to the right, a blue spruce at the north corner
  { const at = (a, b) => W(a, b);
    { const [x, z] = at(-0.35, -0.75); K.cyl(x, z, 0.75, 0.12, K.gy(x, z) - 0.1, K.gy(x, z) + 2.7, C.shrub[2], 8); blob(x, z, 0.72, 1.6, C.shrub[2]); }
    { const [x, z] = at(2.6, -0.8); blob(x, z, 1.15, 1.6, C.rhodo); blob(x + 0.3, z - 0.4, 0.8, 1.3, C.shrub[0]); for (const [dx, dz, dy] of [[0.4, 0.2, 1.1], [-0.3, -0.5, 1.25], [0.1, 0.6, 1.0]]) blob(x + dx, z + dz, 0.22, 0.25, C.bloom, K.gy(x, z) + dy); }
    { const [x, z] = at(0.95, -0.9); blob(x, z, 0.65, 0.95, C.shrub[3]); blob(x, z, 0.35, 0.3, '#c7c9a8', K.gy(x, z) + 0.7); }
    for (const [a, b] of [[DOORA - 1.75, -1.6], [DOORA + 1.7, -1.6], [4.0, -1.5]]) { const [x, z] = at(a, b); blob(x, z, 0.55, 0.45, C.hosta[(a > DOORA) | 0]); }
    { const [x, z] = at(7.9, -0.85); blob(x, z, 0.95, 1.5, C.shrub[1]); }
    { const [x, z] = at(9.3, -0.8); blob(x, z, 0.7, 1.05, C.shrub[3]); blob(x, z - 0.1, 0.35, 0.3, C.bloom, K.gy(x, z) + 0.75); }
    { const [x, z] = at(10.75, -0.8), y = K.gy(x, z); K.cyl(x, z, 0.68, 0.05, y - 0.05, y + 2.9, C.spruce, 9); K.cyl(x, z, 0.08, 0.08, y - 0.1, y + 0.3, '#5a4636', 5); } }
  // the north side strip between the house and the drive: gravel, a couple of shrubs by the chimney
  drape([W(MA1, -0.4), W(MA1 + 0.95, -0.4), W(MA1 + 0.95, EB1), W(MA1, EB1)], '#8f887c', 0.04);
  for (const b of [2.6, 6.3]) { const [x, z] = W(MA1 + 0.55, b); blob(x, z, 0.5, 0.9, C.shrub[b > 4 ? 0 : 3]); }

  yield 'lm-part';
  // ---- back: the deck around the south-west corner and the walk past the porch to the ell's back door ------------
  { const parts = [[-3.9, 0.0, 7.0, 13.1], [0.0, PA0, MB1, 13.1], [PA0, 8.1, PB1, 13.1], [PA1, EA0, MB1, PB1], [EA0, 8.1, EB1, PB1]];
    for (const [a0, a1, b0, b1] of parts) fbox(a0, a1, b0, b1, DECK - 0.1, DECK, C.deck);
    // skirt: lattice panels from the ground to the deck on the outer sides
    const sk = (a0, b0, a1, b1, ac, bc) => { const E = wallE(a0, b0, a1, b1, ac, bc); E.box(0, E.len, foot, G0 + DECK - 0.1, -0.08, 0.0, C.shade);
      const n = Math.max(1, Math.round(E.len / 0.6)); for (let k = 0; k < n; k++) K.xbrace(E, E.len * k / n, E.len * (k + 1) / n, G0 - 1.5, G0 + DECK - 0.25, 0.05, C.lattice, 0.035);
      E.box(0, E.len, G0 + DECK - 0.24, G0 + DECK - 0.08, 0.0, 0.09, C.trim); return E; };
    sk(-3.9, 7.0, -3.9, 13.1, 0, 10); sk(-3.9, 13.1, 8.1, 13.1, 2, 10); sk(0, 7.0, -3.9, 7.0, -2, 10);
    // railings: posts, a top and bottom rail, balusters
    const rail = (pts) => { for (let i = 0; i < pts.length - 1; i++) { const [a0, b0] = pts[i], [a1, b1] = pts[i + 1], L = Math.hypot(a1 - a0, b1 - b0), n = Math.max(1, Math.round(L / 0.13));
      for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n, b = b0 + (b1 - b0) * k / n, post = k === 0 || k === n || k % 12 === 0, r = post ? 0.05 : 0.017;
        fbox(a - r, a + r, b - r, b + r, DECK, DECK + (post ? 1.02 : 0.9), C.trim); }
      fbox(Math.min(a0, a1) - 0.045, Math.max(a0, a1) + 0.045, Math.min(b0, b1) - 0.045, Math.max(b0, b1) + 0.045, DECK + 0.9, DECK + 0.96, C.trim);
      fbox(Math.min(a0, a1) - 0.025, Math.max(a0, a1) + 0.025, Math.min(b0, b1) - 0.025, Math.max(b0, b1) + 0.025, DECK + 0.08, DECK + 0.13, C.trim); } };
    rail([[0, 7.05], [-3.85, 7.05], [-3.85, 13.05]]); rail([[-2.6, 13.05], [8.05, 13.05]]);
    // stairs from the deck's west side down to the yard
    const gY = K.gy(...W(-3.25, 14.5)) - G0, nS = Math.max(2, Math.round((DECK - gY) / 0.19));
    for (let k = 0; k < nS; k++) { const y = DECK - (k + 1) * (DECK - gY) / nS, b = 13.1 + k * 0.27; fbox(-3.85, -2.65, b, b + 0.29, y - 0.05, y + 0.02, C.deck); fbox(-3.85, -3.8, b, b + 0.29, foot - G0, y, C.deckEdge); fbox(-2.7, -2.65, b, b + 0.29, foot - G0, y, C.deckEdge); }
    // the ell door's stoop is the walk's north end; a step down to the pad on its west
    const gP = K.gy(...W(7.2, 14.4)) - G0, nP = Math.max(2, Math.round((DECK - gP) / 0.19));
    for (let k = 0; k < nP; k++) { const y = DECK - (k + 1) * (DECK - gP) / nP, a = 8.1 + k * 0.27; fbox(a, a + 0.29, 12.0, 13.1, y - 0.05, y + 0.02, C.deck); } }

  yield 'lm-part';
  // ---- a white car on the pad (ortho / aerial) -------------------------------------------------------------------------
  { const cx = 2404.6, cz = -1433.4, y = K.gy(cx, cz) + 0.05;
    K.box(cx, y + 0.32, cz, 1.78, 0.62, 4.7, C.car);
    K.box(cx, y + 0.5, cz + 0.05, 1.8, 0.12, 4.74, '#d8d7d2');
    K.box(cx, y + 0.94, cz + 0.1, 1.52, 0.46, 2.3, C.carGlass);
    K.box(cx, y + 1.4, cz + 0.15, 1.42, 0.08, 1.75, C.car);
    for (const sx of [-1, 1]) for (const dz of [-0.95, 0.12, 1.2]) K.box(cx + sx * 0.77, y + 0.94, cz + dz, 0.06, 0.46, 0.12, C.car);
    for (const [dx, dz] of [[-0.8, -1.45], [0.8, -1.45], [-0.8, 1.5], [0.8, 1.5]]) {
      const g = new THREE.CylinderGeometry(0.33, 0.33, 0.22, 10).rotateZ(Math.PI / 2); K.add(g.translate(cx + dx, y + 0.33, cz + dz), C.tire); }
    for (const sx of [-0.6, 0.6]) { K.box(cx + sx, y + 0.62, cz - 2.36, 0.32, 0.1, 0.04, '#f1eddc'); K.box(cx + sx, y + 0.65, cz + 2.36, 0.3, 0.1, 0.04, '#a8282c'); } }

  yield 'lm-part';
  for (const [col, Pt] of RAW) K.tris(Pt, col);
  return K.mesh();
}

// The detached two-car garage at the back of the drive: gable front to the east (CT 2023 mesh: ridge east-west, eave
// ~2.8 m, ridge ~5.6 m above its pad, pitch ~37 deg; dark grey roof in the ortho). Walls, doors and colour guessed:
// white clapboard to match the house, two white panelled doors, a window and a side door on the yard side.
export function residence3Garage(ctx) {
  const K = makeBC(ctx);
  const F = K.axes([2397.55, -1434.75], [0, -1]);           // a north along the east (door) wall, b west
  const L = 7.2, D = 6.95, EAVE = 2.95, RID = 5.62;
  const G = K.gy(2398.2, -1438.4);
  K.prism(K.rect(F, 0, L, 0, D), K.foot, G + EAVE, C.siding);
  K.gable(F.xz(L / 2, 0), F.v, F.u, D, L, G + EAVE, G + RID, C.garageRoof, C.siding, 0.25);
  const edges = K.edges(K.rect(F, 0, L, 0, D));
  const mid = F.xz(L / 2, D / 2);
  for (const E of edges) {
    const cx = (E.ax + E.bx) / 2 - mid[0], cz = (E.az + E.bz) / 2 - mid[1], out = E.nx * cx + E.nz * cz > 0 ? 1 : -1;
    if (out < 0) continue;   // (edges() faces outward for a positive ring; skip anything odd)
    E.box(-0.05, E.len + 0.05, K.foot, G + 0.25, -0.12, 0.07, C.found);
    for (let y = 0.4; y < EAVE - 0.2; y += 0.15) E.box(0.12, E.len - 0.12, G + y - 0.022, G + y, -0.03, 0.05, C.sidingLine);
    E.box(-0.05, 0.14, G + 0.2, G + EAVE - 0.05, -0.1, 0.12, C.trim); E.box(E.len - 0.14, E.len + 0.05, G + 0.2, G + EAVE - 0.05, -0.1, 0.12, C.trim);
    E.box(0, E.len, G + EAVE - 0.3, G + EAVE - 0.08, -0.05, 0.1, C.trim);
    const facing = [E.nx, E.nz];
    if (facing[0] > 0.7) {         // east: the doors
      for (const c of [E.len * 0.27, E.len * 0.73]) {
        E.box(c - 1.32, c + 1.32, G + 0.02, G + 2.28, -0.05, 0.12, C.trim);
        E.box(c - 1.2, c + 1.2, G + 0.02, G + 2.15, -0.05, 0.17, '#f0eee8');
        for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) { const s = c - 1.2 + 2.4 * (i + 0.5) / 4, y0 = 0.05 + k * 0.52; E.box(s - 0.24, s + 0.24, G + y0 + 0.08, G + y0 + 0.44, 0.17, 0.22, k === 3 ? C.glass : '#e3e0d8'); }
      }
      // the gable above the doors: siding lines inside the triangle and a louvre
      for (let y = EAVE + 0.15; y < RID - 0.3; y += 0.15) { const h = (RID - y) / ((RID - EAVE) / (L / 2)) - 0.1; E.box(E.len / 2 - h, E.len / 2 + h, G + y - 0.022, G + y, -0.03, 0.05, C.sidingLine); }
      E.box(E.len / 2 - 0.3, E.len / 2 + 0.3, G + 3.6, G + 4.4, -0.03, 0.1, C.trim);
    } else if (facing[1] > 0.7) {  // south (yard) side: a window and a door
      E.box(E.len * 0.3 - 0.5, E.len * 0.3 + 0.5, G + 1.05, G + 2.0, -0.05, 0.1, C.trim); E.plane(E.len * 0.3 - 0.4, E.len * 0.3 + 0.4, G + 1.12, G + 1.93, 0.15, C.glass);
      E.box(E.len * 0.3 - 0.02, E.len * 0.3 + 0.02, G + 1.12, G + 1.93, 0.15, 0.2, C.trim);
      E.box(E.len * 0.72 - 0.5, E.len * 0.72 + 0.5, G + 0.0, G + 2.15, -0.05, 0.1, C.trim); E.plane(E.len * 0.72 - 0.42, E.len * 0.72 + 0.42, G + 0.02, G + 2.05, 0.15, '#dcd8cf');
      E.plane(E.len * 0.72 - 0.28, E.len * 0.72 + 0.28, G + 1.25, G + 1.9, 0.2, C.glass);
    }
  }
  // gutters on both eaves
  for (const a of [-0.25, L + 0.25]) { const [x0, z0] = F.xz(a, -0.25), [x1, z1] = F.xz(a, D + 0.25), y = G + EAVE - 0.75 * 0.25;
    K.box((x0 + x1) / 2, y - 0.15, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.1, 0.16, 0.14, C.trim); }
  return K.mesh();
}
