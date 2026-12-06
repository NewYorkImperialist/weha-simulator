// landmarks/town-home2.js: a 1966 two-storey colonial with an attached one-storey two-car garage wing whose front roof
// slope runs on as the shed roof of an arched front porch, and its lot (driveway, front walk, beds, foundation
// planting, two small ornamental trees, the side path, the back-yard garden beds); plus the back-yard shed
// (residence2Shed). Town route only (keyed on the footprint ids in index.js).
//
// Measured (CT 2023 3D Buildings roof mesh, CT ECO 2023 DSM/DEM and 3-inch orthoimagery, in town metres; heights above
// the front lawn, ~35.8 m NAVD88). The street is to the south; the house frame's a runs along the front (east), b back.
// - main block: walls ~12.55 x 7.55 m, gabled, ridge parallel to the street, eave 5.4 m at the roof edge, ridge 7.94 m,
//   pitch 32 deg; exterior chimney on the back wall (DSM), a little east of centre.
// - garage wing to the west, its front 2.25 m ahead of the main front: ridge 4.97 m parallel to the street, front eave
//   2.55 m (26 deg), back eave 3.0 m (21 deg). The wing's front slope runs on east across half the main front as the
//   porch roof (mesh: same plane, ends 6.3 m along the main front).
// - lot (ortho): asphalt driveway from the garage to the curb, a curved concrete walk from the driveway to the
//   porch, mulch beds, a concrete strip along the wing's west wall, raised garden beds and a fenced plot out back.
// Owner-provided reference (front, artistic use only): tan horizontal wood siding, dark plum shutters, three paired
// windows upstairs, arched porch openings with a window and the front door behind, a wide shuttered window right of
// the porch, two single garage doors (window row), a small window and a lamp post between garage and porch, hostas and
// shrubs along the front, a small red-leaved tree before the wide window and
// an ornamental tree at the right corner. The front was matched to that reference.
// Guessed: exact window sizes, the door, colours under shade, the sides, the back, the shed's walls and doors.
import { makeBC } from './town-bishops-kit.js';

const C = {
  siding: '#c0b29f', sidingLine: '#ad9f8c', trim: '#e6ddcc', shutter: '#3e2836', shutterLine: '#2f1e29',
  roof: '#6c625d', roofEdge: '#5c534f', found: '#9e978c', glass: '#39424f', door: '#6a4330', garageDoor: '#ece6dc',
  garageLine: '#d4cdc2', brick: '#8e4e3c', brickCap: '#77412f', post: '#5b4a3c', lampBlack: '#25262a', lampGlass: '#f0d79a',
  asphalt: '#6a686a', concrete: '#c4bcae', slab: '#b5ad9f', mulch: '#5a3d2e', hosta: ['#6f8f4a', '#7c9a52', '#5f7f40'],
  shrub: ['#3f5a32', '#4a6438', '#36512e', '#557040'], arbor: '#2f4a2c', trunk: '#5a4636', leaf: ['#7a3d35', '#6b3a33', '#87493b'],
  bedWood: '#8b7355', bedWhite: '#e3e0d8', soil: '#4a3a2e', fence: '#7d6a55', shedWall: '#b8a88f', shedRoof: '#4f4a48',
};
// heights above the front lawn: main block, garage wing, porch (all from the CT 2023 roof mesh)
const MA0 = 6.6, MA1 = 19.15, MB0 = 2.25, MB1 = 9.8, MOV = 0.31, MWALL = 5.55, MRIDGE = 7.94;
const GA0 = 0.2, GA1 = MA0, GB0 = 0.3, GB1 = 9.8, GRB = 4.98, GRIDGE = 4.97, GFRONT = 2.55, GBACK = 3.0, GEDGE = 10.08;
const PA1 = 12.75, PFRONT_A = 7.15;
const gFrontY = b => GFRONT + (GRIDGE - GFRONT) * (b / GRB);                   // wing front slope (and porch) height at b
const gBackY = b => GRIDGE - (GRIDGE - GBACK) * ((b - GRB) / (GEDGE - GRB));    // wing back slope height at b

export default function residence2(ctx) {
  const K = makeBC(ctx), { THREE } = ctx;
  // house frame: origin at the wing's south-west roof corner, a east along the front, b back (north)
  const F = K.axes([2074.58, -3116.13], [0.99399, -0.10948]);
  const W = (a, b) => F.xz(a, b);
  const rect = (a0, a1, b0, b1) => K.rect(F, a0, a1, b0, b1);
  const G0 = K.gy(...W(10, 1.0));                         // front lawn, kit y
  const P = (a, b, y) => { const [x, z] = W(a, b); return [x, G0 + y, z]; };
  const up = [0, 1, 0], dn = [0, -1, 0], fw = [-F.v[0], 0, -F.v[1]], bk = [F.v[0], 0, F.v[1]], we = [-F.u[0], 0, -F.u[1]], ea = [F.u[0], 0, F.u[1]];
  function wallE(a0, b0, a1, b1, ac, bc) {
    let [x0, z0] = W(a0, b0), [x1, z1] = W(a1, b1);
    const [xc, zc] = W(ac, bc);
    let E = K.frame(x0, z0, x1, z1, 1);
    if (E.nx * ((x0 + x1) / 2 - xc) + E.nz * ((z0 + z1) / 2 - zc) < 0) { [x0, z0, x1, z1] = [x1, z1, x0, z0]; E = K.frame(x0, z0, x1, z1, 1); }
    E.sA = (a, b) => { const [x, z] = W(a, b); return (x - E.ax) * E.ux + (z - E.az) * E.uz; };
    // boxes and planes at heights above the front lawn
    E.bx = (s0, s1, y0, y1, d0, d1, col) => E.box(s0, s1, G0 + y0, G0 + y1, d0, d1, col);
    E.pl = (s0, s1, y0, y1, d, col) => E.plane(s0, s1, G0 + y0, G0 + y1, d, col);
    return E;
  }
  // a flat shape in an edge frame: pts are [s, y above the lawn]
  function shapeE(E, pts, d, col) {
    const sh = new THREE.Shape(pts.map(([s, y]) => new THREE.Vector2(-s, G0 + y)));
    const B = new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az);
    K.add(new THREE.ShapeGeometry(sh, 1).translate(0, 0, d).applyMatrix4(B), col);
  }
  const foot = K.foot;

  // ---- massing ------------------------------------------------------------------------------------------------------
  K.prism(rect(MA0, MA1, MB0, MB1), foot, G0 + MWALL, C.siding);
  K.gable(W(MA0, (MB0 + MB1) / 2), F.u, F.v, MA1 - MA0, MB1 - MB0, G0 + MWALL, G0 + MRIDGE, C.roof, C.siding, MOV);
  // garage wing: walls to the front eave line, the gable ends and the taller back wall filled to the roof
  const gWallF = gFrontY(GB0), gWallB = gBackY(GB1);
  K.prism(rect(GA0, PFRONT_A, GB0, MB0), foot, G0 + gWallF, C.siding);   // the front strip reaches past the main corner
  K.prism(rect(GA0, GA1, MB0, GB1), foot, G0 + gWallF, C.siding);
  for (const a of [GA0, GA1 - 0.02]) K.tris([...P(a, GB0, gWallF), ...P(a, GRB, GRIDGE), ...P(a, GB1, gWallB), ...P(a, GB0, gWallF), ...P(a, GB1, gWallB), ...P(a, GB1, gWallF)], C.siding);
  K.quad(P(GA0, GB1, gWallF), P(GA1, GB1, gWallF), P(GA1, GB1, gWallB), P(GA0, GB1, gWallB), C.siding, bk);
  // wing roof: front slope (running on as the porch roof), back slope, eave undersides, fascia and verges
  const RA0 = GA0 - 0.3;
  K.quad(P(RA0, 0, GFRONT), P(GA1, 0, GFRONT), P(GA1, GRB, GRIDGE), P(RA0, GRB, GRIDGE), C.roof, up);
  K.quad(P(GA1, 0, GFRONT), P(PA1, 0, GFRONT), P(PA1, MB0, gFrontY(MB0)), P(GA1, MB0, gFrontY(MB0)), C.roof, up);
  K.quad(P(RA0, GRB, GRIDGE), P(GA1, GRB, GRIDGE), P(GA1, GEDGE, GBACK), P(RA0, GEDGE, GBACK), C.roof, up);
  K.quad(P(RA0, 0, GFRONT - 0.12), P(PA1, 0, GFRONT - 0.12), P(PA1, GB0, GFRONT - 0.12), P(RA0, GB0, GFRONT - 0.12), C.trim, dn);
  K.quad(P(RA0, GEDGE, GBACK - 0.12), P(GA1, GEDGE, GBACK - 0.12), P(GA1, GB1, GBACK - 0.12), P(RA0, GB1, GBACK - 0.12), C.trim, dn);
  K.quad(P(RA0, 0, GFRONT - 0.2), P(PA1, 0, GFRONT - 0.2), P(PA1, 0, GFRONT + 0.02), P(RA0, 0, GFRONT + 0.02), C.trim, fw);
  K.quad(P(RA0, GEDGE, GBACK - 0.2), P(GA1, GEDGE, GBACK - 0.2), P(GA1, GEDGE, GBACK + 0.02), P(RA0, GEDGE, GBACK + 0.02), C.trim, bk);
  for (const [b0, b1, y0, y1] of [[0, GRB, GFRONT, GRIDGE], [GRB, GEDGE, GRIDGE, GBACK]])
    K.quad(P(RA0, b0, y0 - 0.2), P(RA0, b1, y1 - 0.2), P(RA0, b1, y1 + 0.02), P(RA0, b0, y0 + 0.02), C.trim, we);
  K.quad(P(PA1, 0, GFRONT - 0.2), P(PA1, MB0, gFrontY(MB0) - 0.2), P(PA1, MB0, gFrontY(MB0) + 0.02), P(PA1, 0, GFRONT + 0.02), C.trim, ea);

  // ---- wall dressing --------------------------------------------------------------------------------------------------
  function dress(E, top, { corners = true, lines = true, s0 = 0, s1 = E.len } = {}) {
    E.box(s0 - 0.06, s1 + 0.06, foot, G0 + 0.4, -0.15, 0.05, C.found);
    if (lines) for (let y = 0.7; y < top - 0.25; y += 0.28) E.bx(s0, s1, y - 0.02, y, -0.05, 0.018, C.sidingLine);
    if (corners) { E.bx(s0 - 0.04, s0 + 0.16, 0.4, top - 0.1, -0.1, 0.05, C.trim); E.bx(s1 - 0.16, s1 + 0.04, 0.4, top - 0.1, -0.1, 0.05, C.trim); }
    E.bx(s0, s1, top - 0.32, top - 0.08, -0.1, 0.045, C.trim);
  }
  const mid = [12.9, 6.0];
  const front = wallE(MA0, MB0, MA1, MB0, ...mid), back = wallE(MA0, MB1, MA1, MB1, ...mid);
  const east = wallE(MA1, MB0, MA1, MB1, ...mid), westUp = wallE(MA0, MB0, MA0, MB1, ...mid);
  const gFront = wallE(GA0, GB0, PFRONT_A, GB0, 3, 5), gWest = wallE(GA0, GB0, GA0, GB1, 3, 5), gBack = wallE(GA0, GB1, GA1, GB1, 3, 5);
  const pReturn = wallE(PFRONT_A, GB0, PFRONT_A, MB0, 3, 1.2);
  dress(front, MWALL); dress(back, MWALL); dress(east, MWALL);
  dress(gFront, gWallF); dress(gWest, gWallF); dress(gBack, gWallB); dress(pReturn, gWallF, { corners: false });

  // ---- windows, shutters, doors -------------------------------------------------------------------------------------
  // a double-hung sash with a 3-across grid (6-over-6), frame, sill and head casing; y above the lawn
  function sash(E, c, w, y0, y1, panes = 3) {
    E.pl(c - w / 2, c + w / 2, y0, y1, 0.065, C.glass);
    for (let k = 1; k < panes; k++) { const s = c - w / 2 + (w * k) / panes; E.bx(s - 0.022, s + 0.022, y0, y1, 0.03, 0.085, C.trim); }
    const ym = (y0 + y1) / 2;
    E.bx(c - w / 2, c + w / 2, ym - 0.04, ym + 0.04, 0.03, 0.09, C.trim);
    for (const yy of [(y0 + ym) / 2, (ym + y1) / 2]) E.bx(c - w / 2, c + w / 2, yy - 0.018, yy + 0.018, 0.03, 0.085, C.trim);
  }
  // a window unit of n sashes side by side (paired / triple), trim surround, sill, head, optional shutters
  function unit(E, c, ws, y0, y1, { shutters = true, panes = 3 } = {}) {
    const tot = ws.reduce((s, w) => s + w, 0) + 0.1 * (ws.length - 1), l = c - tot / 2, r = c + tot / 2;
    E.bx(l - 0.1, r + 0.1, y0 - 0.1, y1 + 0.1, -0.08, 0.05, C.trim);
    let s = l; for (const w of ws) { sash(E, s + w / 2, w, y0, y1, w > 1.1 ? 4 : panes); s += w + 0.1; }
    for (let i = 1; i < ws.length; i++) { const m = l + ws.slice(0, i).reduce((q, w) => q + w + 0.1, 0) - 0.05; E.bx(m - 0.06, m + 0.06, y0, y1, -0.02, 0.09, C.trim); }
    E.bx(l - 0.16, r + 0.16, y0 - 0.17, y0 - 0.08, -0.08, 0.12, C.trim);
    E.bx(l - 0.14, r + 0.14, y1 + 0.1, y1 + 0.2, -0.08, 0.08, C.trim);
    if (shutters) for (const sd of [-1, 1]) {
      const s0 = sd < 0 ? l - 0.14 : r + 0.14, s1 = s0 + sd * 0.4, lo = Math.min(s0, s1), hi = Math.max(s0, s1);
      E.bx(lo, hi, y0 - 0.08, y1 + 0.08, 0.02, 0.07, C.shutter);
      for (let y = y0 + 0.12; y < y1; y += 0.15) E.bx(lo + 0.05, hi - 0.05, y - 0.012, y + 0.012, 0.07, 0.083, C.shutterLine);
    }
  }
  function coachLamp(E, s, y) {
    E.bx(s - 0.05, s + 0.05, y - 0.1, y + 0.1, 0, 0.12, C.lampBlack);
    E.bx(s - 0.1, s + 0.1, y - 0.05, y + 0.28, 0.12, 0.32, C.lampGlass);
    E.bx(s - 0.13, s + 0.13, y + 0.28, y + 0.35, 0.1, 0.34, C.lampBlack);
  }
  const UP0 = 3.95, UP1 = 5.1, GR0 = 1.0, GR1 = 2.35, PAIR = [0.7, 0.7];
  const sF = a => front.sA(a, MB0);
  // upstairs: three paired windows with shutters (owner's reference view)
  for (const a of [8.65, 12.9, 17.1]) unit(front, sF(a), PAIR, UP0, UP1);
  // ground floor right of the porch: a wide triple window with shutters
  unit(front, sF(15.7), [0.75, 1.35, 0.75], GR0, GR1);
  // behind the porch: a paired window, then a diamond-paned sidelight and the front door
  unit(front, sF(8.55), PAIR, GR0, GR1, { shutters: false });
  { const d = sF(11.2), sl = sF(10.35);
    front.bx(d - 0.6, d + 0.6, 0.15, 2.35, -0.08, 0.06, C.trim);
    front.pl(d - 0.47, d + 0.47, 0.18, 2.22, 0.07, C.door);
    front.pl(d - 0.3, d + 0.3, 1.3, 2.0, 0.08, C.glass);
    for (const [y0, y1] of [[0.3, 0.75], [0.85, 1.2]]) for (const sd of [-1, 1]) front.bx(d + sd * 0.2 - 0.14, d + sd * 0.2 + 0.14, y0, y1, 0.07, 0.095, '#5c3a2a');
    front.bx(sl - 0.25, sl + 0.25, 0.15, 2.35, -0.08, 0.06, C.trim);
    front.pl(sl - 0.18, sl + 0.18, 0.5, 2.15, 0.07, C.glass);
    for (let k = 0; k < 4; k++) K.xbrace(front, sl - 0.18, sl + 0.18, G0 + 0.5 + k * 0.41, G0 + 0.91 + k * 0.41, 0.08, C.trim, 0.03);
    // stoop: the porch floor, one step down at the walk
  }
  // porch: slab, front beam on posts, two arched openings, the shed roof's end
  const pF = wallE(PFRONT_A, GB0, PA1 - 0.15, GB0, 10, 1.2);
  K.prism(rect(PFRONT_A, PA1 - 0.1, GB0 - 0.05, MB0), foot, G0 + 0.18, C.slab);
  K.prism(rect(10.9, 12.5, -0.45, GB0 - 0.05), foot, G0 + 0.09, C.slab);
  const posts = [0.1, pF.len / 2, pF.len - 0.1], beamTop = gFrontY(GB0) - 0.05, spring = 1.95;
  for (const s of posts) { pF.bx(s - 0.1, s + 0.1, 0.18, beamTop, -0.2, 0.0, C.post); pF.bx(s - 0.14, s + 0.14, 0.18, 0.4, -0.24, 0.04, C.post); }
  for (let i = 0; i < 2; i++) {
    const s0 = posts[i] + 0.1, s1 = posts[i + 1] - 0.1, pts = [[s0, beamTop], [s0, spring]];
    for (let k = 1; k < 10; k++) { const t = k / 10; pts.push([s0 + (s1 - s0) * t, spring + 0.38 * Math.sin(Math.PI * t)]); }
    pts.push([s1, spring], [s1, beamTop]);
    shapeE(pF, pts.slice().reverse(), -0.02, C.trim);
    shapeE(pF, pts, -0.18, C.trim);
  }
  pF.bx(-0.05, pF.len + 0.05, beamTop - 0.22, beamTop + 0.02, -0.2, 0.0, C.trim);
  { const E = wallE(PA1 - 0.15, GB0, PA1 - 0.15, MB0, 10, 1.2);   // shed end: a triangle of siding over the beam
    shapeE(E, [[E.sA(PA1 - 0.15, GB0), beamTop], [E.sA(PA1 - 0.15, MB0), gFrontY(MB0) - 0.1], [E.sA(PA1 - 0.15, MB0), beamTop]], 0.0, C.trim);
    E.bx(Math.min(E.sA(PA1 - 0.15, GB0), E.sA(PA1 - 0.15, MB0)), Math.max(E.sA(PA1 - 0.15, GB0), E.sA(PA1 - 0.15, MB0)), beamTop - 0.22, beamTop + 0.02, -0.2, 0.0, C.trim); }

  // garage front: two single doors with a window row, a lamp on the pier, the small window by the porch
  const sG = a => gFront.sA(a, GB0);
  function garageDoor(c, w, h) {
    gFront.bx(c - w / 2 - 0.12, c + w / 2 + 0.12, 0, h + 0.12, -0.06, 0.04, C.trim);
    gFront.pl(c - w / 2, c + w / 2, 0.02, h, 0.05, C.garageDoor);
    for (let k = 1; k <= 3; k++) gFront.bx(c - w / 2 + 0.03, c + w / 2 - 0.03, k * h / 4 - 0.012, k * h / 4 + 0.012, 0.05, 0.065, C.garageLine);
    for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) {
      const s = c - w / 2 + (w * (i + 0.5)) / 4, y0 = k * h / 4 + 0.08, y1 = (k + 1) * h / 4 - 0.08;
      if (k === 2) gFront.pl(s - w / 8 + 0.07, s + w / 8 - 0.07, y0 + 0.03, y1 - 0.03, 0.075, C.glass);   // the window row
      else gFront.bx(s - w / 8 + 0.07, s + w / 8 - 0.07, y0, y1, 0.05, 0.08, '#f4f0e8');
    }
  }
  garageDoor(sG(1.75), 2.45, 2.1); garageDoor(sG(4.65), 2.45, 2.1);
  coachLamp(gFront, sG(3.2), 1.95);
  unit(gFront, sG(6.55), [0.45], 1.2, 1.95, { shutters: false, panes: 2 });

  // east gable end (guessed): two windows per floor, an attic louvre
  const sE = b => east.sA(MA1, b);
  for (const b of [3.9, 8.0]) { unit(east, sE(b), [0.8], UP0, UP1, { shutters: false }); unit(east, sE(b), [0.8], GR0 + 0.1, GR1, { shutters: false }); }
  east.bx(sE(6.02) - 0.35, sE(6.02) + 0.35, 6.2, 6.85, -0.06, 0.05, C.trim);
  // main west gable above the wing roof: an attic louvre
  { const s = westUp.sA(MA0, 6.02); westUp.bx(s - 0.3, s + 0.3, 6.15, 6.75, -0.06, 0.05, C.trim); }
  // back (guessed): three upstairs windows, a kitchen window, a back door with a small stoop, the chimney
  const sB = a => back.sA(a, MB1);
  for (const a of [8.4, 11.6, 17.4]) unit(back, sB(a), [0.8], UP0, UP1, { shutters: false });
  unit(back, sB(8.6), PAIR, GR0 + 0.3, GR1, { shutters: false });
  { const d = sB(11.8); back.bx(d - 0.55, d + 0.55, 0.3, 2.45, -0.08, 0.06, C.trim); back.pl(d - 0.45, d + 0.45, 0.32, 2.35, 0.07, '#8d8a82');
    back.bx(d - 0.8, d + 0.8, -0.3, 0.28, 0, 1.1, C.slab); }
  unit(back, sB(17.4), [0.8], GR0, GR1, { shutters: false });
  { const ch = sB(15.0);   // exterior brick chimney on the back wall (DSM peak), top ~8.1 m
    back.bx(ch - 0.8, ch + 0.8, -0.4, 4.9, 0, 0.75, C.brick);
    back.bx(ch - 0.88, ch + 0.88, 4.9, 5.05, -0.04, 0.8, C.brickCap);
    back.bx(ch - 0.48, ch + 0.48, 5.05, 8.1, 0.08, 0.7, C.brick);
    back.bx(ch - 0.55, ch + 0.55, 7.95, 8.12, 0.03, 0.75, C.brickCap); }
  // garage wing west side (guessed): a man door onto the side path, a window; back: a window
  const sW = b => gWest.sA(GA0, b);
  { const d = sW(7.6); gWest.bx(d - 0.5, d + 0.5, 0.15, 2.25, -0.08, 0.06, C.trim); gWest.pl(d - 0.42, d + 0.42, 0.17, 2.15, 0.07, C.garageDoor); gWest.pl(d - 0.3, d + 0.3, 1.35, 1.95, 0.08, C.glass); }
  unit(gWest, sW(3.5), [0.8], 1.0, 1.9, { shutters: false });
  unit(gBack, gBack.sA(3.4, GB1), [0.8], 1.0, 2.0, { shutters: false });
  // plumbing vent and the small bright roof fixture on the back slope (ortho)
  for (const a of [10.5, 13.4]) { const [x, z] = W(a, 7.9); K.cyl(x, z, 0.06, 0.06, G0 + MRIDGE - 1.4, G0 + MRIDGE - 0.9, '#3c3a3a', 6); }

  // ---- lot ------------------------------------------------------------------------------------------------------------
  // a flat polygon draped on the ground: clip a 1 m grid to the ring, lift every vertex above the terrain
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
  // a band of width w along a polyline, draped
  function strip(pts, w, col, lift) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L * w / 2, nz = (bx - ax) / L * w / 2;
      const ex = i < pts.length - 2 ? (bx - ax) / L * 0.3 : 0, ez = i < pts.length - 2 ? (bz - az) / L * 0.3 : 0;
      drape([[ax + nx, az + nz], [bx + ex + nx, bz + ez + nz], [bx + ex - nx, bz + ez - nz], [ax - nx, az - nz]], col, lift, 1.0);
    }
  }
  // driveway from the garage to the sidewalk (the renderer draws the sidewalk itself), then its apron to the curb
  const swZ = x => -3103.2 - (x - 2066) * 0.043;    // sidewalk centre line (ortho)
  drape([W(GA0 - 0.1, GB0 - 0.02), W(PFRONT_A + 0.2, GB0 - 0.02), [2081.7, -3112.5], [2081.7, swZ(2081.7) - 0.6], [2075.2, swZ(2075.2) - 0.6], [2075.2, -3113.0]], C.asphalt, 0.05);
  drape([[2075.4, swZ(2075.4) + 0.6], [2081.5, swZ(2081.5) + 0.6], [2081.9, -3099.8], [2074.9, -3099.6]], C.asphalt, 0.05);
  // side path along the wing's west wall
  drape([W(-1.45, 0.4), W(GA0 - 0.05, 0.4), W(GA0 - 0.05, 9.9), W(-1.45, 9.9)], C.concrete, 0.05);
  // mulch beds: across the porch front, along the main block right of the porch, the corner by the drive
  drape([W(PFRONT_A + 0.2, -2.3), W(PA1 + 0.3, -2.0), W(PA1 + 0.3, GB0 - 0.05), W(PFRONT_A + 0.2, GB0 - 0.05)], C.mulch, 0.035);
  drape([W(PA1 + 0.3, -1.3), W(MA1 + 0.6, -0.9), W(MA1 + 0.6, MB0 - 0.05), W(PA1 + 0.3, MB0 - 0.05)], C.mulch, 0.035);
  // the curved concrete walk from the driveway to the porch step (ortho)
  strip([[2081.4, -3110.9], [2082.7, -3112.4], [2084.4, -3114.2], [2085.8, -3115.8], W(11.7, -0.4)], 1.25, C.concrete, 0.065);

  const blob = (x, z, r, h, col, y0 = null) => { const g = new THREE.IcosahedronGeometry(1, 1); g.scale(r, h / 2, r); K.add(g.translate(x, (y0 ?? K.gy(x, z)) + h / 2 - 0.08, z), col); };
  // hostas (low, broad) and shrubs along the porch front and the main front (owner's reference view)
  { let k = 0;
    for (const a of [7.6, 8.4, 9.3, 10.1, 12.4, 13.2]) { const [x, z] = W(a, -1.4 + (k % 2) * 0.5); blob(x, z, 0.6, 0.55, C.hosta[k++ % 3]); }
    for (const a of [8.0, 9.6]) { const [x, z] = W(a, -0.4); blob(x, z, 0.65, 1.0, C.shrub[k++ % 4]); }
    for (const a of [13.8, 14.8, 16.0, 17.2, 18.4]) { const [x, z] = W(a, 1.2); blob(x, z, 0.55, 0.95, C.shrub[k++ % 4]); }
    for (const a of [14.2, 15.6, 17.0]) { const [x, z] = W(a, 0.1); blob(x, z, 0.55, 0.5, C.hosta[k++ % 3]); } }
  // narrow upright evergreens by the porch posts
  for (const [a, b, h] of [[8.9, 0.0, 2.7], [10.0, 0.1, 2.3], [13.4, 1.4, 2.0]]) { const [x, z] = W(a, b), y = K.gy(x, z); K.cyl(x, z, 0.35, 0.04, y - 0.1, y + h, C.arbor, 7); }
  // a small red-leaved maple in the bed before the triple window, a green ornamental tree at the right corner (owner's
  // reference view; both under the LiDAR tree cut-off)
  { const [x, z] = W(16.4, -0.3), y = K.gy(x, z);
    for (const [dx, dz] of [[0, 0], [0.15, 0.1], [-0.12, 0.12]]) K.cyl(x + dx, z + dz, 0.05, 0.035, y - 0.1, y + 1.0, C.trunk, 5);
    blob(x, z, 1.1, 1.0, C.leaf[0], y + 0.7); blob(x + 0.5, z - 0.3, 0.8, 0.9, C.leaf[1], y + 1.1); blob(x - 0.45, z + 0.2, 0.75, 0.8, C.leaf[2], y + 1.3); blob(x, z, 0.7, 0.7, C.leaf[1], y + 1.8); }
  { const [x, z] = W(MA1 + 1.3, 1.2), y = K.gy(x, z);
    K.cyl(x, z, 0.08, 0.06, y - 0.1, y + 1.3, C.trunk, 6);
    blob(x, z, 1.6, 1.9, C.shrub[3], y + 0.9); blob(x + 0.6, z - 0.5, 1.1, 1.4, C.shrub[1], y + 1.8); blob(x - 0.5, z + 0.4, 1.0, 1.3, C.shrub[0], y + 2.1); blob(x, z, 0.8, 1.0, C.shrub[3], y + 2.9); }
  // lamp post between the garage and the porch, and a garden lantern on the right
  for (const [a, b, h] of [[PFRONT_A + 0.35, -0.9, 1.9], [17.6, -2.2, 1.5]]) {
    const [x, z] = W(a, b), y = K.gy(x, z);
    K.cyl(x, z, 0.04, 0.04, y - 0.1, y + h, C.lampBlack, 6);
    K.box(x, y + h, z, 0.2, 0.3, 0.2, C.lampGlass); K.box(x, y + h + 0.3, z, 0.26, 0.06, 0.26, C.lampBlack);
  }
  // back yard (ortho): a white-framed raised bed, a fenced vegetable plot of wood-framed beds, the wood bed grid
  const bed = (x0, z0, x1, z1, frame, h = 0.3) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y = K.gy(cx, cz);
    K.box(cx, y - 0.1, cz, x1 - x0, h + 0.1, z1 - z0, frame); K.box(cx, y + h - 0.04, cz, x1 - x0 - 0.12, 0.06, z1 - z0 - 0.12, C.soil); };
  bed(2083.2, -3148.2, 2087.0, -3146.0, C.bedWhite);
  for (const [x0, x1] of [[2081.3, 2083.3], [2084.0, 2086.0], [2086.7, 2088.7]]) bed(x0, -3145.2, x1, -3143.0, C.bedWood, 0.25);
  { const R = [[2080.7, -3145.8], [2089.3, -3145.8], [2089.3, -3142.3], [2080.7, -3142.3]];   // the plot's low fence
    for (let i = 0; i < 4; i++) { const [ax, az] = R[i], [bx, bz] = R[(i + 1) % 4], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 2.2);
      for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; K.box(x, K.gy(x, z) - 0.1, z, 0.08, 1.3, 0.08, C.fence); }
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, ry = -Math.atan2(bz - az, bx - ax);
      K.box(mx, K.gy(mx, mz) + 1.1, mz, L, 0.05, 0.04, C.fence, ry); K.box(mx, K.gy(mx, mz) + 0.5, mz, L, 0.04, 0.03, C.fence, ry); } }
  for (const [x0, z0] of [[2072.6, -3144.0], [2074.7, -3144.0], [2072.6, -3141.3], [2074.7, -3141.3]]) bed(x0, z0, x0 + 1.8, z0 + 2.3, C.bedWood, 0.25);
  return K.mesh();
}

// The back-yard shed: ring ~4.75 x 2.5 m, gabled, ridge along its length (mesh: eaves ~2.8 m, ridge 3.25 m above the
// ground). Walls, colour and doors guessed (ortho shows only its dark roof): tan to match the house, double
// doors on the side facing the house.
export function residence2Shed(ctx) {
  const K = makeBC(ctx);
  const F = K.axes([2068.71, -3148.79], [2073.4 - 2068.71, -3149.47 + 3148.79]);   // a east along the south side, b north
  const L = 4.74, D = 2.58, y0 = K.gy(...F.xz(L / 2, D / 2));
  K.prism(K.rect(F, 0.1, L - 0.1, 0.1, D - 0.1), K.foot, y0 + 2.75, C.shedWall);
  K.gable(F.xz(0.1, D / 2), F.u, F.v, L - 0.2, D - 0.2, y0 + 2.75, y0 + 3.2, C.shedRoof, C.shedWall, 0.15);
  const E = K.frame(...F.xz(L - 0.1, 0.1), ...F.xz(0.1, 0.1), 1);   // south side, facing the house
  const out = E.nx * (F.v[0]) + E.nz * (F.v[1]) < 0 ? E : K.frame(...F.xz(0.1, 0.1), ...F.xz(L - 0.1, 0.1), 1);
  const c = out.len / 2;
  out.box(c - 0.85, c + 0.85, y0, y0 + 2.0, -0.05, 0.05, C.trim);
  out.plane(c - 0.78, c + 0.78, y0 + 0.02, y0 + 1.95, 0.06, '#a8977d');
  out.box(c - 0.02, c + 0.02, y0 + 0.02, y0 + 1.95, 0.05, 0.08, C.trim);
  for (const sd of [-1, 1]) out.box(c + sd * 0.39 - 0.35, c + sd * 0.39 + 0.35, y0 + 0.9, y0 + 1.0, 0.05, 0.08, C.trim);
  for (const s of [0.05, out.len - 0.05]) out.box(s - 0.08, s + 0.08, y0, y0 + 2.3, -0.06, 0.05, C.trim);
  return K.mesh();
}
