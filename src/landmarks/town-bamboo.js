// landmarks/town-bamboo.js: Black Bamboo (Chinese restaurant) on Farmington Ave at the Vanderbilt Rd corner, north
// side of the avenue (town route only: the site lies east of the Center bbox). The restaurant is a one-storey,
// flat-roofed black box built (2024) across the front of an older two-and-a-half-storey hipped-roof frame house; the
// house is the CT 2023 / OSM footprint (keyed on w294435583, = ct23/722123/0), the box stands in front of it on the
// former front porch and yard. Both are drawn here as one landmark, with the lot around them.
//
// Sources: restaurant listings (ctvisit.com, NBC Connecticut 2024: the corner of Vanderbilt Rd and Farmington Ave);
// CT 3D Buildings 2023 + CT ECO 2023 DSM / DEM read per 1 m cell (house: walls t 0-10.1 x s 0-19.4, eaves ~7.2,
// hip ridge 11.1 running front to back, a 3.6 m front porch where the box now stands); CT ECO 2023 orthoimagery
// (brown roof, the paved yard, the west driveway, the Vanderbilt Rd lawn); CAMA (1920, vinyl siding, asphalt
// shingles). Facade reference (artistic only, nothing traced or used as a texture): user-supplied photos of the front
// (day, dusk and night) and of the Vanderbilt Rd side, and the listing photo. From them: the black box with its row of
// tall black-framed bi-fold windows in three groups and the glass door at the east end under a recessed head with a
// number plaque; downlight pucks in the soffit; the projecting black "CHINESE RESTAURANT" box with white condensed
// lettering; a mint LED line along the fascia, wrapping the corners; big raised condensed-serif "BLACK BAMBOO"
// letters, dark, with a warm halo glow on the wall behind; wooden slatted planters on black frames along a grey paver
// apron; on the Vanderbilt Rd side a lower black bump-out with a square window and a wood-clad section with a white
// door; the new asphalt lot with white stalls, wheel stops, a hatched aisle and arrows; a black picket railing along
// the drive by the neighbouring shop row; the black pylon with the angled green sign at the corner; the house above
// and behind (cream vinyl siding, the front storey stripped to sheathing with blue tape and foam board, hip-roofed
// dormers, a brick chimney on the west slope).
// Guessed: the interior (tables, banquette, pendants), the west wall, the house's rear and west side, stall count.
import { makeFA } from './town-farm-kit.js';

const C = {
  black: '#232426', blackSoft: '#2d2e31', blackTrim: '#18191b', letter: '#3b342c', halo: '#e2c890', glow: '#54452f', led: '#6fe3c4',
  white: '#f4f1e8', panelGreen: '#2f6b57', pylonBlack: '#1e1f21',
  sheen: '#5b5f66', puck: '#ffe7b0',
  floor: '#a3724a', ceiling: '#f8e2b2', wallIn: '#e0ae74', slat: '#b07a4a', table: '#c08a52', chair: '#3a2a22',
  bench: '#5a3b2a', pendant: '#ffd889', person: '#2b2a2c', personHead: '#3a302b',
  wood: '#c99a62', woodDark: '#a8784a', woodSlat: '#c59660', soil: '#3d2f25', shrub: ['#3f6236', '#4a6e3c', '#577a43'],
  paver: '#a9a8a3', paverJoint: '#8f8e8a', asphalt: '#3b3c3f', stripe: '#eeeeea', stop: '#e4e2dc',
  siding: '#e5e0cf', sidingLine: '#d3cdba', sheath: '#d9d6cc', tape: '#6f93c4', foam: '#86a2c6', trim: '#f3f1ea',
  roof: '#5e4b43', roofEdge: '#4f3f38', chimney: '#8f4a3a', chimCap: '#6e3a2f', glass: '#3a4250', found: '#a5a196',
  stair: '#8b4a3a', meter: '#9fa3a6', door: '#f2f0ea', blueSign: '#2456a6',
};

// House frame: t runs east along the house front (and the avenue), s runs north (back); origin the front-west
// corner of the 2023 footprint. The box is s -6..0, the lot reaches the sidewalk at s ~ -11.7 (west) .. -12.8 (east).
const ORIGIN = [2650.4, -291.1], ALONG = [9.3, -1.6];
const BX0 = -0.55, BX1 = 10.9, BS0 = -6.0, BS1 = 0.0;   // the box, t and s extents
const SW = t => -11.67 + (t + 4.24) * (-1.12 / 20.71);    // the sidewalk's back edge (s) along t
const tW = -5.3, tE = 16.8;                               // the lot's west (drive) and east (Vanderbilt Rd) ends

// No trees on the 2024 lot and apron, nor on the strip out to the kerb in front of it (the 2023 LiDAR still has a
// tree by the corner pylon; it is gone in the 2024 photos). World-frame ring for trees.js (landmarks/index.js).
blackBamboo.clearTrees = (() => {
  const l = Math.hypot(...ALONG), u = [ALONG[0] / l, ALONG[1] / l], v = [u[1], -u[0]];
  const xz = ([t, s]) => [ORIGIN[0] + u[0] * t + v[0] * s, ORIGIN[1] + u[1] * t + v[1] * s];
  return [[[tW, 1.2], [BX0 - 0.6, 1.2], [BX0 - 0.6, BS0], [BX1 + 0.8, BS0], [BX1 + 0.8, -1.3], [tE, -1.3], [tE, SW(tE) - 3], [tW, SW(tW) - 3]].map(xz)];
})();

export default function* blackBamboo(ctx) {
  const K = makeFA(ctx), { THREE } = ctx;
  const F = K.axes(ORIGIN, ALONG);
  const W = (t, s) => F.xz(t, s);
  const gyTS = (t, s) => { const [x, z] = W(t, s); return K.gy(x, z); };
  const RY = Math.atan2(-F.u[1], F.u[0]);                      // a box's local x along t
  // a box aligned with the frame: t0..t1, s0..s1, y0..y1 (kit y)
  const tsBox = (t0, t1, s0, s1, y0, y1, col) => { const [x, z] = W((t0 + t1) / 2, (s0 + s1) / 2); return K.box(x, y0, z, Math.abs(t1 - t0), y1 - y0, Math.abs(s1 - s0), col, RY); };
  // an edge frame on the wall line (t0, s0) -> (t1, s1), facing away from (tc, sc); E.S(t, s) -> its s coordinate
  function wallE(t0, s0, t1, s1, tc, sc) {
    let [x0, z0] = W(t0, s0), [x1, z1] = W(t1, s1);
    const [xc, zc] = W(tc, sc);
    let E = K.frame(x0, z0, x1, z1, 1);
    if (E.nx * ((x0 + x1) / 2 - xc) + E.nz * ((z0 + z1) / 2 - zc) < 0) { [x0, z0, x1, z1] = [x1, z1, x0, z0]; E = K.frame(x0, z0, x1, z1, 1); }
    E.S = (t, s) => { const [x, z] = W(t, s); return (x - E.ax) * E.ux + (z - E.az) * E.uz; };
    return E;
  }
  // the edge frame's own basis (local x = viewer's right = -s, y up, z out of the wall), for shapes built in 2D
  const basisOf = E => new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az);
  // a thin board from point a to point b in (t, s), y0..y1, thickness th (rotated boxes: open window leaves, rails)
  function board(a, b, y0, y1, th, col) {
    const [xa, za] = W(...a), [xb, zb] = W(...b), dx = xb - xa, dz = zb - za, L = Math.hypot(dx, dz);
    return K.box((xa + xb) / 2, y0, (za + zb) / 2, L, y1 - y0, th, col, Math.atan2(-dz, dx));
  }

  // ---- ground: a flat polygon (t, s) draped on the terrain, clipped to a grid ------------------------------------------
  const clipHalf = (poly, k, lim, keepAbove) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = keepAbove ? a[k] >= lim : a[k] <= lim, ib = keepAbove ? b[k] >= lim : b[k] <= lim; if (ia) out.push(a); if (ia !== ib) { const f = (lim - a[k]) / (b[k] - a[k]); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } } return out; };
  const clipRect = (poly, t0, t1, s0, s1) => { let q = clipHalf(poly, 0, t0, true); if (q.length > 2) q = clipHalf(q, 0, t1, false); if (q.length > 2) q = clipHalf(q, 1, s0, true); if (q.length > 2) q = clipHalf(q, 1, s1, false); return q.length > 2 ? q : null; };
  function drape(polyTS, col, lift = 0.05, cell = 2.0) {
    let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
    for (const [t, s] of polyTS) { t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
    const P = [];
    for (let t = t0; t < t1 - 1e-6; t += cell) for (let s = s0; s < s1 - 1e-6; s += cell) {
      const q = clipRect(polyTS, t, Math.min(t + cell, t1), s, Math.min(s + cell, s1)); if (!q) continue;
      const v = q.map(([a, b]) => { const [x, z] = W(a, b); return [x, K.gy(x, z) + lift, z]; });
      for (let i = 1; i < v.length - 1; i++) P.push(...v[0], ...v[i], ...v[i + 1]);
    }
    if (!P.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    if (g.attributes.normal.getY(0) < 0) { for (let k = 0; k < P.length; k += 9) for (let c = 0; c < 3; c++) { const tmp = P[k + 3 + c]; P[k + 3 + c] = P[k + 6 + c]; P[k + 6 + c] = tmp; } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); }
    K.add(g, col);
  }
  const stripe = (a, b, w, col, lift = 0.075) => {        // a painted line from a to b (t, s), w wide
    const dt = b[0] - a[0], ds = b[1] - a[1], L = Math.hypot(dt, ds), nt = -ds / L * w / 2, ns = dt / L * w / 2;
    drape([[a[0] + nt, a[1] + ns], [b[0] + nt, b[1] + ns], [b[0] - nt, b[1] - ns], [a[0] - nt, a[1] - ns]], col, lift, 3);
  };

  // ---- lettering: glyphs as 2D outlines (em units, cap height 1), extruded as raised letters ---------------------------
  // primitives: r = rect [x0, y0, x1, y1]; q = polygon [[x, y], ...]; a = elliptic ring sector [cx, cy, rxo, ryo, rxi, ryi, a0, a1] (deg)
  const SERIF = {   // a condensed high-contrast serif (BLACK BAMBOO): stems 0.16, hairlines 0.10 so the thin strokes hold at
    // 30-40 m (a 0.64 m cap: a hairline is ~6 cm); closed A apex, solid serifs
    B: { w: 0.54, p: [{ r: [0.05, 0, 0.21, 1] }, { r: [0, 0.93, 0.32, 1] }, { r: [0, 0, 0.33, 0.07] }, { r: [0.18, 0.46, 0.32, 0.54] },
      { a: [0.30, 0.735, 0.18, 0.265, 0.075, 0.19, -90, 90] }, { a: [0.31, 0.265, 0.215, 0.265, 0.09, 0.19, -90, 90] }] },
    L: { w: 0.48, p: [{ r: [0.05, 0, 0.21, 1] }, { r: [0, 0.93, 0.28, 1] }, { r: [0, 0, 0.46, 0.08] }, { r: [0.39, 0, 0.47, 0.24] }] },
    A: { w: 0.62, p: [{ q: [[0.03, 0], [0.14, 0], [0.34, 1], [0.23, 1]] }, { q: [[0.40, 0], [0.58, 0], [0.37, 1], [0.23, 1]] }, { r: [0.13, 0.25, 0.47, 0.35] },
      { r: [0, 0, 0.21, 0.07] }, { r: [0.36, 0, 0.62, 0.07] }] },
    C: { w: 0.55, p: [{ a: [0.29, 0.5, 0.28, 0.5, 0.135, 0.415, 40, 320] }, { r: [0.47, 0.63, 0.54, 0.93] }, { r: [0.47, 0.07, 0.54, 0.34] }] },
    K: { w: 0.62, p: [{ r: [0.05, 0, 0.21, 1] }, { r: [0, 0.93, 0.28, 1] }, { r: [0, 0, 0.28, 0.07] }, { q: [[0.21, 0.37], [0.21, 0.52], [0.48, 1], [0.59, 1]] },
      { q: [[0.27, 0.58], [0.39, 0.65], [0.62, 0], [0.45, 0]] }, { r: [0.42, 0.93, 0.62, 1] }, { r: [0.40, 0, 0.64, 0.07] }] },
    M: { w: 0.88, p: [{ r: [0.05, 0, 0.16, 1] }, { r: [0.66, 0, 0.82, 1] }, { q: [[0.05, 1], [0.23, 1], [0.49, 0], [0.37, 0]] }, { q: [[0.37, 0], [0.49, 0], [0.82, 1], [0.71, 1]] },
      { r: [0, 0, 0.23, 0.07] }, { r: [0.60, 0, 0.88, 0.07] }, { r: [0, 0.93, 0.16, 1] }, { r: [0.71, 0.93, 0.88, 1] }] },
    O: { w: 0.60, p: [{ a: [0.30, 0.5, 0.30, 0.5, 0.155, 0.415, 0, 360] }] },
    ' ': { w: 0.30, p: [] },
  };
  const COND = {   // a condensed monoline caps face with a few swash ends (CHINESE RESTAURANT)
    C: { w: 0.44, p: [{ a: [0.23, 0.5, 0.23, 0.5, 0.12, 0.39, 40, 320] }, { q: [[0.36, 0.83], [0.44, 0.83], [0.52, 1.02], [0.46, 1.04]] }] },
    H: { w: 0.43, p: [{ r: [0, 0, 0.11, 1] }, { r: [0.32, 0, 0.43, 1] }, { r: [0, 0.45, 0.43, 0.56] }] },
    I: { w: 0.11, p: [{ r: [0, 0, 0.11, 1] }] },
    N: { w: 0.44, p: [{ r: [0, 0, 0.11, 1] }, { r: [0.33, 0, 0.44, 1] }, { q: [[0, 1], [0.12, 1], [0.44, 0], [0.32, 0]] }] },
    E: { w: 0.38, p: [{ r: [0, 0, 0.11, 1] }, { r: [0, 0, 0.38, 0.11] }, { r: [0, 0.89, 0.38, 1] }, { r: [0, 0.45, 0.31, 0.55] }] },
    S: { w: 0.42, p: [{ a: [0.21, 0.745, 0.2, 0.255, 0.09, 0.145, 20, 270] }, { a: [0.21, 0.255, 0.21, 0.255, 0.1, 0.145, -160, 90] }] },
    R: { w: 0.44, p: [{ r: [0, 0, 0.11, 1] }, { r: [0, 0.89, 0.22, 1] }, { r: [0, 0.45, 0.22, 0.56] }, { a: [0.22, 0.725, 0.19, 0.275, 0.08, 0.165, -90, 90] },
      { q: [[0.17, 0.5], [0.29, 0.5], [0.48, -0.04], [0.37, -0.04]] }] },
    T: { w: 0.42, p: [{ r: [0, 0.89, 0.42, 1] }, { r: [0.155, 0, 0.265, 1] }] },
    A: { w: 0.46, p: [{ q: [[0, 0], [0.12, 0], [0.28, 1], [0.18, 1]] }, { q: [[0.34, 0], [0.46, 0], [0.28, 1], [0.18, 1]] }, { r: [0.08, 0.28, 0.38, 0.38] }] },
    U: { w: 0.43, p: [{ r: [0, 0.25, 0.11, 1] }, { r: [0.32, 0.25, 0.43, 1] }, { a: [0.215, 0.25, 0.215, 0.25, 0.105, 0.14, 180, 360] }] },
    ' ': { w: 0.22, p: [] },
  };
  const ARC_SEG = 14;
  function primPts(p, grow = 0) {   // outline(s) of a primitive in em, grown by `grow` (halo)
    if (p.r) { const [x0, y0, x1, y1] = p.r; return { pts: [[x0 - grow, y0 - grow], [x1 + grow, y0 - grow], [x1 + grow, y1 + grow], [x0 - grow, y1 + grow]] }; }
    if (p.q) {
      if (!grow) return { pts: p.q };
      const cx = p.q.reduce((a, v) => a + v[0], 0) / p.q.length, cy = p.q.reduce((a, v) => a + v[1], 0) / p.q.length;
      return { pts: p.q.map(([x, y]) => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; return [x + dx / l * grow * 1.4, y + dy / l * grow * 1.4]; }) };
    }
    const [cx, cy, rxo0, ryo0, rxi0, ryi0, a0d, a1d] = p.a, rxo = rxo0 + grow, ryo = ryo0 + grow, rxi = Math.max(0.01, rxi0 - grow), ryi = Math.max(0.01, ryi0 - grow);
    const full = a1d - a0d >= 359.9, ext = full ? 0 : grow * 60, a0 = (a0d - ext) * Math.PI / 180, a1 = (a1d + ext) * Math.PI / 180;
    const n = Math.max(4, Math.round(ARC_SEG * (a1 - a0) / Math.PI));
    const ell = (rx, ry, k) => { const a = a0 + (a1 - a0) * k / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; };
    const outer = [], inner = [];
    for (let k = 0; k <= n; k++) { outer.push(ell(rxo, ryo, k)); inner.push(ell(rxi, ryi, k)); }
    if (full) { outer.pop(); inner.pop(); return { pts: outer, hole: inner.reverse() }; }
    return { pts: [...outer, ...inner.reverse()] };
  }
  const shapeOf = ({ pts, hole }) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); if (hole) sh.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y)))); return sh; };
  const textWidth = (font, str, track) => [...str].reduce((a, ch) => a + (font[ch]?.w ?? 0.3) + track, 0) - track;
  // str in `font`, cap height h, centred at local x = 0, baseline y = 0, letters from z = 0 out to z = depth; `halo`:
  // a flat glow shape just behind each letter (at z = -depth... the wall). Calls put(geo, col) with each geometry in the
  // 2D sign plane; returns the text width.
  function lettering(font, str, h, { depth = 0.06, track = 0.08, col, halo = null, haloGrow = 0.045, haloZ = -0.05, glow = null, width = null, put }) {
    let k = h; const w0 = textWidth(font, str, track);
    const sx = width ? width / (w0 * h) : 1;                   // squeeze / stretch horizontally to a width
    let x = -w0 * h * sx / 2;
    for (const ch of str) {
      const g = font[ch] ?? font[' '];
      for (const p of g.p) {
        const geo = depth > 0.012 ? new THREE.ExtrudeGeometry(shapeOf(primPts(p)), { depth, bevelEnabled: false, curveSegments: 1 }) : new THREE.ShapeGeometry(shapeOf(primPts(p)));
        geo.scale(k * sx, k, 1).translate(x, 0, depth > 0.012 ? 0 : depth);
        put(geo, col);
        if (halo) { const hg = new THREE.ShapeGeometry(shapeOf(primPts(p, haloGrow))); hg.scale(k * sx, k, 1).translate(x, 0, haloZ); put(hg, halo); }
        if (glow) { const gg = new THREE.ShapeGeometry(shapeOf(primPts(p, haloGrow * 1.7))); gg.scale(k * sx, k, 1).translate(x, 0, haloZ - 0.006); put(gg, glow); }   // the glow's dimmer outer fall-off
      }
      x += (g.w + track) * k * sx;
    }
    return w0 * h * sx;
  }
  // put lettering on edge frame E: centre at frame s = sc, baseline y, letter faces from d0
  const onWall = (E, sc, y, d0, extra = null) => { const B = basisOf(E); return (geo, col) => { geo.translate(-sc, y, d0); if (extra) geo.applyMatrix4(extra); K.add(geo.applyMatrix4(B), col); }; };

  // ---- levels -----------------------------------------------------------------------------------------------------------
  const yG = gyTS(5.2, -6.6);                 // ground at the middle of the box front
  const yH = gyTS(5.0, 3.0);                  // ground at the house front
  const TOP = yG + 4.45, LED = yG + 3.55, HEAD = yG + 2.8, SILL = yG + 0.7, FL = yG + 0.12;
  const WALL = 0.38;                                      // front wall thickness: windows sit back in it

  yield 'lm-part';
  // ---- the house: walls, hipped roof, dormers, chimney -------------------------------------------------------------------
  const HT0 = 0, HT1 = 10.1, HS0 = 0, HS1 = 19.35, EAVE = yH + 7.15, RIDGE = yH + 11.05, OV = 0.45;
  K.prism(K.rect(F, HT0, HT1, HS0, HS1), K.foot, EAVE, C.siding);
  {   // hip roof, ridge along s; the hips run in at 45 deg in plan
    const P = (t, s, y) => { const [x, z] = W(t, s); return [x, y, z]; };
    const half = (HT1 - HT0) / 2, tm = (HT0 + HT1) / 2, slope = (RIDGE - EAVE) / half, ye = EAVE - slope * OV;
    const a = [HT0 - OV, HS0 - OV], b = [HT1 + OV, HS0 - OV], c = [HT1 + OV, HS1 + OV], d = [HT0 - OV, HS1 + OV];
    const r0 = [tm, HS0 + half], r1 = [tm, HS1 - half];
    const up = [0, 1, 0];
    K.quad(P(...a, ye), P(...d, ye), P(...r1, RIDGE), P(...r0, RIDGE), C.roof, [-F.u[0], 1, -F.u[1]]);   // west slope
    K.quad(P(...b, ye), P(...c, ye), P(...r1, RIDGE), P(...r0, RIDGE), C.roof, [F.u[0], 1, F.u[1]]);     // east slope
    K.tri(P(...a, ye), P(...b, ye), P(...r0, RIDGE), C.roof, [-F.v[0], 1, -F.v[1]]);                       // front hip
    K.tri(P(...d, ye), P(...c, ye), P(...r1, RIDGE), C.roof, [F.v[0], 1, F.v[1]]);                         // back hip
    // soffit and a fascia board all round so the eaves read from the street
    K.quad(P(...a, ye - 0.05), P(...b, ye - 0.05), P(...c, ye - 0.05), P(...d, ye - 0.05), C.trim, [0, -1, 0]);
    for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) {
      const n = [(p[1] === q[1] ? 0 : (p[0] > tm ? 1 : -1)), (p[1] === q[1] ? (p[1] > HS0 ? 1 : -1) : 0)];
      const dir = [F.u[0] * n[0] + F.v[0] * n[1], 0, F.u[1] * n[0] + F.v[1] * n[1]];
      K.quad(P(...p, ye + 0.02), P(...q, ye + 0.02), P(...q, ye - 0.2), P(...p, ye - 0.2), C.trim, dir);
    }
    for (const [p, q] of [[a, r0], [b, r0], [d, r1], [c, r1], [r0, r1]]) {      // hip and ridge caps
      const [x0, z0] = W(...p), [x1, z1] = W(...q), y0 = p === r0 || p === r1 ? RIDGE : ye, y1 = RIDGE;
      const L = Math.hypot(x1 - x0, z1 - z0), mid = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
      const g = new THREE.BoxGeometry(Math.hypot(L, y1 - y0), 0.09, 0.22);
      g.rotateZ(Math.atan2(y1 - y0, L)).rotateY(Math.atan2(-(z1 - z0), x1 - x0)).translate(mid[0], mid[1] + 0.03, mid[2]);
      K.add(g, C.roofEdge);
    }
    void up;
  }
  // hip-roofed dormers: (tc, sc) the front wall's centre on the roof, `dir` the way it faces ('S' front, 'E' east, 'W'
  // west), w wide; two sashes
  function dormer(tc, sc, dir, w, nWin = 2) {
    const n = dir === 'S' ? [0, -1] : dir === 'E' ? [1, 0] : [-1, 0], tg = dir === 'S' ? [1, 0] : [0, 1];
    const at = (along, out) => [tc + tg[0] * along + n[0] * out, sc + tg[1] * along + n[1] * out];
    const y0 = EAVE + 0.55, y1 = EAVE + 2.25, deep = 2.6, ov = 0.25, ridgeY = y1 + 0.85;
    // cheeks + face: a box from the face back into the roof
    const p0 = at(-w / 2, 0), p1 = at(w / 2, -deep);
    tsBox(Math.min(p0[0], p1[0]), Math.max(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.max(p0[1], p1[1]), y0 - 1.2, y1, C.siding);
    const Eo = wallE(...at(w / 2, 0), ...at(-w / 2, 0), ...at(0, -deep));
    const sA = al => Eo.S(...at(al, 0)), sLo = Math.min(sA(-w / 2), sA(w / 2));
    const ww = (w - 0.5 - 0.15 * (nWin - 1)) / nWin;
    for (let i = 0; i < nWin; i++) { const c = sLo + 0.25 + ww / 2 + i * (ww + 0.15); win(Eo, c, ww, y0 + 0.2, y1 - 0.2, { shutters: false }); }
    Eo.box(sLo - 0.05, sLo + w + 0.05, y1 - 0.12, y1 + 0.02, -0.05, 0.12, C.trim);
    for (const s of [sLo + 0.04, sLo + w - 0.04]) Eo.box(s - 0.07, s + 0.07, y0 - 0.2, y1, -0.03, 0.06, C.trim);
    // little hip roof
    const P = (al, out, y) => { const [t, s] = at(al, out); const [x, z] = W(t, s); return [x, y, z]; };
    const fA = P(-w / 2 - ov, ov, y1 - 0.12), fB = P(w / 2 + ov, ov, y1 - 0.12), bA = P(-w / 2 - ov, -deep - 0.5, y1 - 0.12), bB = P(w / 2 + ov, -deep - 0.5, y1 - 0.12);
    const rF = P(0, ov - w / 2 - ov, ridgeY), rB = P(0, -deep - 0.5, ridgeY);
    const nd = [F.u[0] * n[0] + F.v[0] * n[1], 0, F.u[1] * n[0] + F.v[1] * n[1]];
    K.tri(fA, fB, rF, C.roof, [nd[0], 1, nd[2]]);
    K.quad(fA, bA, rB, rF, C.roof, [0, 1, 0]); K.quad(fB, bB, rB, rF, C.roof, [0, 1, 0]);
    K.quad(fA, fB, P(w / 2 + ov, ov, y1 - 0.3), P(-w / 2 - ov, ov, y1 - 0.3), C.trim, nd);
  }
  // a one-over-one sash with white casing, sill and head (and optional shutters, none here)
  function win(E, c, w, y0, y1, { d = 0, glass = C.glass, shutters = false } = {}) {
    E.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y0 - 0.08, y1 + 0.1, -0.06, d + 0.05, C.trim);
    E.plane(c - w / 2, c + w / 2, y0, y1, d + 0.06, glass);
    const ym = (y0 + y1) / 2;
    E.box(c - w / 2, c + w / 2, ym - 0.035, ym + 0.035, d + 0.03, d + 0.085, C.trim);
    E.box(c - w / 2 - 0.15, c + w / 2 + 0.15, y0 - 0.16, y0 - 0.07, -0.06, d + 0.11, C.trim);
    E.box(c - w / 2 - 0.13, c + w / 2 + 0.13, y1 + 0.1, y1 + 0.2, -0.06, d + 0.08, C.trim);
    void shutters;
  }
  const UP0 = yH + 4.45, UP1 = yH + 5.95, GR0 = yH + 1.35, GR1 = yH + 2.95;
  {
    // front wall above the box: the siding stripped to grey sheathing with blue tape seams and patches
    const Ef = wallE(HT1 - 0.66, HS0, HT0, HS0, 5, 9), sF = t => Ef.S(t, HS0);
    Ef.plane(sF(9.44), sF(0), TOP - 0.3, EAVE - 0.05, 0.02, C.sheath);
    for (let k = 1; k < 8; k++) { const s = sF(9.44 * k / 8); Ef.plane(s - 0.03, s + 0.03, TOP, EAVE - 0.1, 0.03, C.tape); }
    for (const y of [yH + 6.1, yH + 6.75]) Ef.plane(sF(9.44), sF(0), y - 0.03, y + 0.03, 0.03, C.tape);
    for (const [t, y, w, h] of [[1.0, yH + 6.2, 0.6, 0.5], [3.1, yH + 5.4, 0.5, 0.4], [6.9, yH + 6.25, 0.7, 0.45], [8.6, yH + 5.2, 0.4, 0.5], [5.0, yH + 5.0, 0.5, 0.35]])
      Ef.plane(sF(t) - w / 2, sF(t) + w / 2, y, y + h, 0.035, C.foam);
    for (const t of [1.35, 3.75, 6.15, 8.45]) win(Ef, sF(t), 0.85, UP0, UP1);
    Ef.box(-0.06, Ef.len + 0.06, EAVE - 0.35, EAVE - 0.05, -0.05, 0.06, C.trim);
    // the jog at the east corner (t 9.44 -> 10.1 at s 2.1)
    const Ej = wallE(HT1 - 0.66, HS0, HT1 - 0.66, 2.12, 5, 9);
    Ej.plane(0, Ej.len, TOP - 0.3, EAVE - 0.05, 0.02, C.sheath);
    const Ej2 = wallE(HT1 - 0.66, 2.12, HT1, 2.12, 5, 9);
    Ej2.plane(0, Ej2.len, TOP - 0.3, EAVE - 0.05, 0.02, C.sheath);
    // east wall (Vanderbilt Rd): cream vinyl, the front part's upper storey in blue foam board, two storeys of sash
    const Ee = wallE(HT1, 2.12, HT1, HS1, 5, 9), sE = s => Ee.S(HT1, s);
    Ee.box(-0.05, Ee.len + 0.05, K.foot, yH + 0.5, -0.1, 0.05, C.found);
    for (let y = yH + 0.8; y < EAVE - 0.4; y += 0.3) Ee.plane(sE(HS1), sE(2.12), y - 0.025, y, 0.02, C.sidingLine);
    Ee.plane(sE(5.2), sE(2.12), UP0 - 0.35, EAVE - 0.3, 0.03, C.foam);
    for (const s of [3.0, 4.1]) Ee.plane(sE(s) - 0.02, sE(s) + 0.02, UP0 - 0.35, EAVE - 0.3, 0.035, C.tape);
    win(Ee, sE(3.6), 0.6, UP0 + 0.4, UP1 - 0.25);
    for (const s of [6.4, 7.4, 10.2, 13.4, 16.6]) win(Ee, sE(s), 0.8, UP0, UP1);
    for (const s of [6.4, 7.4, 10.2, 13.4, 16.6]) win(Ee, sE(s), 0.85, GR0, GR1);
    for (const s of [5.6, 8.2, 11.6]) Ee.box(sE(s) - 0.09, sE(s) + 0.09, yH + 0.5, EAVE - 0.3, -0.05, 0.07, C.trim);   // corner boards of the side bay
    Ee.box(sE(HS1) - 0.04, sE(HS1) + 0.16, yH + 0.5, EAVE - 0.3, -0.05, 0.07, C.trim);
    for (let i = 0; i < 3; i++) Ee.box(sE(14.8 + i * 0.5) - 0.18, sE(14.8 + i * 0.5) + 0.18, yH + 1.1, yH + 1.6, 0, 0.18, C.meter);   // meter bank
    Ee.box(-0.06, Ee.len + 0.06, EAVE - 0.35, EAVE - 0.05, -0.05, 0.06, C.trim);
    // west wall (by the drive) and the back: plain cream with sash (guessed layout)
    const Ew = wallE(HT0, HS0, HT0, HS1, 5, 9), sW = s => Ew.S(HT0, s);
    Ew.box(-0.05, Ew.len + 0.05, K.foot, yH + 0.5, -0.1, 0.05, C.found);
    for (let y = yH + 0.8; y < EAVE - 0.4; y += 0.3) Ew.plane(sW(HS1), sW(0), y - 0.025, y, 0.02, C.sidingLine);
    for (const s of [3.4, 7.0, 11.2, 15.6]) win(Ew, sW(s), 0.8, UP0, UP1);
    for (const s of [7.0, 9.6, 13.4, 16.4]) win(Ew, sW(s), 0.85, GR0, GR1);
    Ew.box(-0.06, Ew.len + 0.06, EAVE - 0.35, EAVE - 0.05, -0.05, 0.06, C.trim);
    const Eb = wallE(HT0, HS1, HT1, HS1, 5, 9), sB = t => Eb.S(t, HS1);
    Eb.box(-0.05, Eb.len + 0.05, K.foot, yH + 0.5, -0.1, 0.05, C.found);
    for (let y = yH + 0.8; y < EAVE - 0.4; y += 0.3) Eb.plane(0, Eb.len, y - 0.025, y, 0.02, C.sidingLine);
    for (const t of [2.0, 5.0, 8.0]) win(Eb, sB(t), 0.8, UP0, UP1);
    for (const t of [2.0, 5.0]) win(Eb, sB(t), 0.8, GR0, GR1);
    Eb.box(sB(8.4) - 0.5, sB(8.4) + 0.5, yH + 1.1, yH + 3.2, -0.05, 0.06, C.trim);
    Eb.plane(sB(8.4) - 0.42, sB(8.4) + 0.42, yH + 1.15, yH + 3.1, 0.07, C.door);
    Eb.box(-0.06, Eb.len + 0.06, EAVE - 0.35, EAVE - 0.05, -0.05, 0.06, C.trim);
    // the back stair (red-brown painted wood) up to the rear door
    const yb = gyTS(8.4, HS1 + 1);
    for (let i = 0; i < 6; i++) tsBox(7.7, 9.1, HS1 + 0.15 + i * 0.28, HS1 + 0.15 + (i + 1) * 0.28, K.foot, yH + 1.1 - i * (yH + 1.1 - yb) / 6, C.stair);
    tsBox(7.6, 9.2, HS1, HS1 + 1.0, yH + 0.95, yH + 1.1, C.stair);
    for (const t of [7.65, 9.15]) board([t, HS1], [t, HS1 + 1.85], yb + 0.9, yb + 0.98, 0.07, C.stair);
  }
  dormer(5.05, 0.55, 'S', 2.7, 2);
  dormer(9.55, 7.2, 'E', 2.6, 2);
  dormer(9.55, 13.4, 'E', 2.6, 2);
  dormer(0.55, 10.2, 'W', 2.6, 2);
  {   // brick chimney rising through the west slope near the front
    const [x, z] = W(1.25, 4.4);
    K.box(x, EAVE - 0.5, z, 0.75, RIDGE + 0.75 - (EAVE - 0.5), 0.6, C.chimney, RY);
    K.box(x, RIDGE + 0.6, z, 0.88, 0.16, 0.72, C.chimCap, RY);
  }

  yield 'lm-part';
  // ---- the restaurant box -----------------------------------------------------------------------------------------------
  // walls: west, east (black front part + wood-clad back part), roof slab, parapet; the front is built piece by piece so
  // the window bays open into a lit dining room
  const ctr = [5, -3];
  const Ef = wallE(BX1, BS0, BX0, BS0, ...ctr), sf = t => Ef.S(t, BS0);
  const Ew = wallE(BX0, BS1, BX0, BS0, ...ctr), sw = s => Ew.S(BX0, s);
  const Ee = wallE(BX1, BS0, BX1, BS1, ...ctr), se = s => Ee.S(BX1, s);
  const WOOD_S = -2.55;                                    // east wall: black from the front to here, wood-clad behind
  tsBox(BX0, BX0 + 0.3, BS0, BS1, K.foot, TOP, C.black);   // west wall
  tsBox(BX1 - 0.3, BX1, BS0, WOOD_S, K.foot, TOP, C.black); // east wall, black part
  tsBox(BX1 - 0.3, BX1, WOOD_S, BS1, K.foot, TOP, C.wood);
  tsBox(BX0, BX1, BS0, BS1, TOP - 0.55, TOP - 0.25, C.blackSoft);              // roof slab
  K.cap(K.rect(F, BX0 + 0.3, BX1 - 0.3, BS0 + 0.35, BS1 - 0.05), TOP - 0.24, '#3e3f43');   // membrane
  for (const [t0, t1, s0, s1] of [[BX0, BX0 + 0.3, BS0, BS1], [BX1 - 0.3, BX1, BS0, WOOD_S], [BX0, BX1, BS0, BS0 + 0.35]]) tsBox(t0, t1, s0, s1, TOP - 0.25, TOP, C.black);
  tsBox(BX0 - 0.03, BX1 + 0.03, BS0 - 0.19, BS0 + 0.4, TOP, TOP + 0.06, C.blackTrim);   // coping
  {   // kitchen exhaust fan and a small unit on the roof
    const [x, z] = W(7.6, -2.0); K.box(x, TOP - 0.25, z, 1.2, 0.5, 1.2, '#8d8f92', RY); K.cyl(x, z, 0.42, 0.5, TOP + 0.25, TOP + 0.75, '#a3a5a8', 10);
    const [x2, z2] = W(2.4, -1.6); K.box(x2, TOP - 0.25, z2, 1.6, 0.9, 1.0, '#b3b4b2', RY);
  }

  yield 'lm-part';
  // -- front facade (south) --
  // pieces: base wall under the sills, piers, the head over the openings, the fascia above
  const BAYS = [[0.12, 3.02], [3.38, 6.28], [6.64, 9.2]], DOOR = [9.58, 10.52];
  Ef.box(sf(BX1), sf(BX0), K.foot, SILL, -WALL, 0, C.black);                     // base wall
  Ef.box(sf(BX1), sf(BX0), K.foot, yG + 0.06, 0, 0.05, C.blackTrim);
  const piers = [[BX0, BAYS[0][0]], [BAYS[0][1], BAYS[1][0]], [BAYS[1][1], BAYS[2][0]], [BAYS[2][1], DOOR[0]], [DOOR[1], BX1]];
  for (const [t0, t1] of piers) Ef.box(sf(t1), sf(t0), SILL, HEAD, -WALL, 0, C.black);
  Ef.box(sf(BX1), sf(BX0), HEAD, TOP - 0.25, -WALL, 0, C.black);                 // head + fascia wall
  // the fascia: a projecting upper band from the LED line up (carries the big letters), stepped up over them
  Ef.box(sf(BX1) - 0.02, sf(BX0) + 0.02, LED, TOP, 0, 0.16, C.black);
  Ef.box(sf(8.55), sf(1.8), TOP, TOP + 0.24, -0.1, 0.16, C.black);                // the step in the parapet
  Ef.box(sf(8.6), sf(1.75), TOP + 0.24, TOP + 0.3, -0.12, 0.19, C.blackTrim);
  Ef.box(sf(BX1) - 0.03, sf(BX0) + 0.03, LED - 0.045, LED + 0.012, 0.03, 0.172, C.led);   // the mint LED line
  // the "CHINESE RESTAURANT" box: black, projecting, white condensed letters
  const crC = sf(5.2), crW = 4.4, crY0 = HEAD + 0.2, crY1 = HEAD + 0.64;
  Ef.box(crC - crW / 2, crC + crW / 2, crY0, crY1, 0, 0.3, C.blackTrim);
  Ef.box(crC - crW / 2 + 0.03, crC + crW / 2 - 0.03, crY0 + 0.03, crY1 - 0.03, 0.3, 0.315, '#202123');
  lettering(COND, 'CHINESE RESTAURANT', 0.25, { depth: 0.008, track: 0.12, col: C.white, width: crW - 0.5, put: onWall(Ef, crC, crY0 + 0.095, 0.318) });
  // BLACK BAMBOO: raised letters off the fascia with a warm halo on the wall behind
  const bbC = sf(5.2);
  lettering(SERIF, 'BLACK BAMBOO', 0.66, { depth: 0.06, track: 0.06, col: C.letter, halo: C.halo, glow: C.glow, haloGrow: 0.045, haloZ: -0.034, width: 6.1,
    put: onWall(Ef, bbC, LED + 0.1, 0.2) });
  // soffit pucks on the underside of the opening heads, and a light over the door
  for (const [t0, t1] of [...BAYS, DOOR]) {
    const n = Math.max(1, Math.round((t1 - t0) / 1.45));
    for (let i = 0; i < n; i++) { const t = t0 + (t1 - t0) * (i + 0.5) / n, [x, z] = W(t, BS0 + WALL * 0.45); K.cyl(x, z, 0.09, 0.09, HEAD - 0.03, HEAD + 0.005, C.puck, 8); }
    Ef.box(sf(t1), sf(t0), HEAD - 0.06, HEAD, -WALL, -0.02, C.blackSoft);           // the head's soffit
  }
  yield 'lm-part';
  // window bays: sill, frame, bi-fold leaves; open leaves zig-zag out of the wall
  const LEAF = 3, yW0 = SILL + 0.03, yW1 = HEAD - 0.08, sPlane = BS0 + WALL - 0.06;   // s of the glass line
  BAYS.forEach(([t0, t1], bi) => {
    Ef.box(sf(t1), sf(t0), SILL - 0.04, SILL + 0.03, -WALL, 0.03, C.blackTrim);    // sill
    Ef.box(sf(t1), sf(t0), yW1, HEAD, -WALL + 0.02, -WALL + 0.1, C.blackTrim);     // head track
    for (const t of [t0, t1]) Ef.box(sf(t) - 0.05, sf(t) + 0.05, SILL, HEAD, -WALL + 0.02, -WALL + 0.12, C.blackTrim);
    const lw = (t1 - t0) / LEAF;
    const open = bi < 2;                                 // the two western bays folded open, the one by the door shut
    for (let i = 0; i < LEAF; i++) {
      if (!open || (bi === 1 && i === 2)) {
        // a closed leaf: a slim black frame round clear glass (no pane drawn: the lit room shows straight through, as
        // clear glass does at dusk), a faint sheen strip along the top rail where the sky catches it
        const a = t0 + i * lw, b = a + lw, s = BS0 + WALL - 0.06, d = -(s - BS0);
        Ef.box(sf(b), sf(a), yW0, yW0 + 0.06, d - 0.02, d + 0.025, C.blackTrim);
        Ef.box(sf(b), sf(a), yW1 - 0.05, yW1, d - 0.02, d + 0.025, C.blackTrim);
        for (const t of [a + 0.025, b - 0.025]) Ef.box(sf(t) - 0.025, sf(t) + 0.025, yW0, yW1, d - 0.02, d + 0.025, C.blackTrim);
        Ef.plane(sf(b) + 0.05, sf(a) - 0.05, yW1 - 0.09, yW1 - 0.05, d + 0.005, C.sheen);
      } else {
        // open: leaves fold out in pairs; leaf i swings about its edge, alternate leaves point the other way
        const hinge = i % 2 === 0 ? t0 + i * lw : t0 + (i + 1) * lw, sgn = i % 2 === 0 ? 1 : -1;
        const ang = 62 * Math.PI / 180, far = [hinge + sgn * Math.cos(ang) * lw, sPlane - Math.sin(ang) * lw];
        const near = [hinge, sPlane];
        // a slim frame round clear glass, seen nearly edge-on
        for (const yy of [[yW0, yW0 + 0.06], [yW1 - 0.05, yW1]]) board(near, far, yy[0], yy[1], 0.04, C.blackTrim);
        for (const p of [near, far]) { const [x, z] = W(...p); K.box(x, yW0, z, 0.045, yW1 - yW0, 0.045, C.blackTrim, RY); }
      }
    }
  });
  // the door: a recessed bay, full-glass door in a black frame, a pull, the number plaque over it
  {
    const dc = sf((DOOR[0] + DOOR[1]) / 2), dw = DOOR[1] - DOOR[0], rec = 0.85;
    Ef.box(sf(DOOR[1]), sf(DOOR[0]), K.foot, FL, -rec, 0.02, '#8f8d88');                 // threshold slab
    for (const sd of [-1, 1]) Ef.box(dc + sd * dw / 2 - 0.02, dc + sd * dw / 2 + 0.02, FL, HEAD, -rec, -0.02, C.blackSoft);   // reveal
    for (const [a, b, y0, y1] of [[-0.5, -0.42, FL, FL + 2.4], [0.42, 0.5, FL, FL + 2.4], [-0.5, 0.5, FL, FL + 0.18], [-0.5, 0.5, FL + 2.32, FL + 2.4], [-0.5, 0.5, FL + 1.0, FL + 1.06]])
      Ef.box(dc + a, dc + b, y0, y1, -rec, -rec + 0.06, C.blackTrim);
    Ef.box(dc + 0.3, dc + 0.34, FL + 0.8, FL + 1.5, -rec + 0.06, -rec + 0.12, '#9a9a9a');   // pull
    Ef.box(dc - 0.5, dc + 0.5, HEAD - 0.14, HEAD - 0.08, -rec, -rec + 0.06, C.blackTrim);   // transom frame (clear glass)
    // number plaque on the pier over the door, white figures (left illegible at this size)
    Ef.box(dc - 0.24, dc + 0.24, HEAD + 0.08, HEAD + 0.3, 0, 0.03, '#1a1a1c');
    for (let i = 0; i < 3; i++) Ef.plane(dc + 0.12 - i * 0.12 - 0.04, dc + 0.12 - i * 0.12 + 0.04, HEAD + 0.12, HEAD + 0.26, 0.032, C.white);
  }
  // corner light / camera on the parapet ends
  for (const s of [sf(BX1) + 0.15, sf(BX0) - 0.15]) { Ef.box(s - 0.08, s + 0.08, TOP - 0.55, TOP - 0.38, 0.16, 0.3, '#d9d9d6'); }

  yield 'lm-part';
  // -- the dining room behind the glass (lit warm) --
  {
    const s0 = BS0 + WALL, s1 = BS1 - 0.35, t0 = BX0 + 0.3, t1 = BX1 - 0.3;
    tsBox(t0, t1, s0, s1, K.foot, FL, C.floor);
    tsBox(t0, t1, s0, s1, HEAD + 0.15, HEAD + 0.25, C.ceiling);
    const Eb = wallE(t1, s1, t0, s1, 5, 9);            // the back wall, seen from the street (faces south)
    const sb = t => Eb.S(t, s1);
    Eb.plane(sb(t1), sb(t0), FL, HEAD + 0.15, 0.0, C.wallIn);
    for (let t = t0 + 0.2; t < t1; t += 0.22) Eb.plane(sb(t) - 0.05, sb(t) + 0.05, FL + 1.1, HEAD + 0.1, 0.02, C.slat);   // slatted feature wall
    Eb.box(sb(t1), sb(t0), FL, FL + 0.95, 0, 0.6, C.bench);                         // banquette
    Eb.box(sb(t1), sb(t0), FL + 0.45, FL + 1.05, 0, 0.12, '#6b4631');
    for (const tx of [t0, t1]) { const Es = wallE(tx, s0, tx, s1, tx === t0 ? tx - 5 : tx + 5, -3); Es.plane(0, Es.len, FL, HEAD + 0.15, 0.0, C.wallIn); }   // faces in
    // a partition behind the host stand by the door
    tsBox(9.3, 9.45, s0 + 1.6, s1, FL, HEAD + 0.15, C.wallIn);
    tsBox(9.7, 10.3, -4.4, -3.9, FL, FL + 1.1, C.bench); tsBox(9.65, 10.35, -4.45, -3.85, FL + 1.1, FL + 1.15, C.table);
    // tables (two rows) with chairs; pendants over the window row
    for (const [tc, sc] of [[1.0, -4.4], [2.5, -4.4], [4.0, -4.4], [5.5, -4.4], [7.0, -4.4], [8.4, -4.4], [1.7, -1.5], [3.6, -1.5], [5.5, -1.5], [7.4, -1.5]]) {
      const [x, z] = W(tc, sc);
      K.box(x, FL + 0.72, z, 0.8, 0.05, 0.75, C.table, RY);
      K.cyl(x, z, 0.05, 0.05, FL, FL + 0.72, '#2a2a2a', 6);
      for (const sd of [-1, 1]) { const [cx, cz] = W(tc, sc + sd * 0.6); K.box(cx, FL, cz, 0.42, 0.45, 0.42, C.chair, RY); K.box(...W(tc, sc + sd * 0.82).flatMap((v, i) => i === 0 ? [v, FL + 0.45] : [v]), 0.42, 0.45, 0.06, C.chair, RY); }
      if (sc < -3) { K.cyl(x, z, 0.012, 0.012, FL + 1.75, HEAD + 0.15, '#222', 4); K.cyl(x, z, 0.18, 0.06, FL + 1.55, FL + 1.75, C.pendant, 10); }
    }
    for (const [tc, sc] of [[2.5, -3.85], [5.5, -4.95], [7.4, -0.95]]) {          // a few diners
      const [x, z] = W(tc, sc); K.box(x, FL + 0.45, z, 0.42, 0.62, 0.26, C.person, RY);
      const g = new THREE.IcosahedronGeometry(0.12, 1); K.add(g.translate(x, FL + 1.2, z), C.personHead);
    }
  }

  yield 'lm-part';
  // -- west wall: plain black, the LED wrapping round, a service door; a black board fence off the corner --
  Ew.box(sw(BS1), sw(BS0) + 0.02, LED - 0.045, LED + 0.012, 0, 0.05, C.led);
  Ew.box(sw(BS1), sw(BS0) + 0.02, LED, TOP, 0, 0.04, C.black);
  Ew.box(sw(-2.2) - 0.5, sw(-2.2) + 0.5, FL, FL + 2.2, 0, 0.04, C.blackSoft);
  Ew.box(sw(-2.2) - 0.58, sw(-2.2) + 0.58, FL + 2.2, FL + 2.3, 0, 0.06, C.blackTrim);
  for (let t = -3.3; t < BX0 - 0.02; t += 0.16) tsBox(t, t + 0.13, -2.1, -2.0, gyTS(t, -2) - 0.2, gyTS(t, -2) + 1.95, '#252628');
  tsBox(-3.35, BX0, -2.16, -1.94, gyTS(-2, -2) + 1.9, gyTS(-2, -2) + 2.0, C.blackTrim);
  tsBox(-3.4, -3.25, -2.15, -1.95, gyTS(-3.3, -2) - 0.2, gyTS(-3.3, -2) + 2.05, C.blackTrim);

  // -- east wall (Vanderbilt Rd) --
  {
    Ee.box(se(BS0) - 0.02, se(WOOD_S), LED - 0.045, LED + 0.012, 0, 0.05, C.led);
    Ee.box(se(BS0) - 0.02, se(WOOD_S), LED, TOP, 0, 0.04, C.black);
    // the bump-out: a lower black box with a square window
    const b0 = -5.35, b1 = -2.85, out = 0.75, yb = yG + 3.3;
    tsBox(BX1 - 0.05, BX1 + out, b0, b1, K.foot, yb, C.black);
    tsBox(BX1 - 0.05, BX1 + out + 0.04, b0 - 0.04, b1 + 0.04, yb, yb + 0.1, C.blackTrim);
    tsBox(BX1 - 0.05, BX1 + out + 0.02, b0, b1, yb - 0.75, yb - 0.45, C.blackSoft);
    const Eb = wallE(BX1 + out, b0, BX1 + out, b1, ...ctr), sb = s => Eb.S(BX1 + out, s), bc = sb((b0 + b1) / 2);
    Eb.box(bc - 0.72, bc + 0.72, yG + 1.25, yG + 2.69, -0.05, 0.04, C.blackTrim);
    Eb.plane(bc - 0.62, bc + 0.62, yG + 1.35, yG + 2.59, 0.045, '#3b3532');
    Eb.plane(bc - 0.56, bc + 0.56, yG + 2.1, yG + 2.53, 0.05, '#6d5a44');
    Eb.box(bc - 0.8, bc + 0.8, yG + 1.17, yG + 1.25, -0.05, 0.1, C.blackTrim);
    // the camera / light at the front corner, high up
    Ee.box(se(BS0) + 0.15, se(BS0) + 0.35, TOP - 0.6, TOP - 0.42, 0.04, 0.22, '#dcdcd8');
    // wood-clad section: plywood sheets with darker battens, a top band, the white side door and its frame
    const yw = TOP, dS = -1.2;
    for (let s = WOOD_S + 0.6; s < BS1; s += 1.22) Ee.box(se(s) - 0.035, se(s) + 0.035, K.foot, yw, 0, 0.03, C.woodDark);
    Ee.box(se(BS1), se(WOOD_S), yw - 1.0, yw - 0.75, 0, 0.12, C.woodDark);
    Ee.box(se(BS1) + 0.02, se(WOOD_S) - 0.02, yw - 0.75, yw, 0, 0.06, C.wood);
    Ee.box(se(dS) - 0.55, se(dS) + 0.55, K.foot, yG + 2.35, 0, 0.06, C.trim);
    Ee.plane(se(dS) - 0.45, se(dS) + 0.45, yG + 0.2, yG + 2.25, 0.07, C.door);
    Ee.plane(se(dS) - 0.3, se(dS) + 0.3, yG + 1.75, yG + 2.1, 0.075, '#3d4652');
    Ee.box(se(dS) - 0.75, se(dS) + 0.75, yG, yG + 0.18, 0, 0.9, '#a09d96');               // stoop
    for (const s of [-0.1, -0.45]) Ee.box(se(s) - 0.09, se(s) + 0.09, K.foot, yw - 0.75, 0.05, 0.3, C.woodDark);   // posts
    Ee.box(se(-0.3) - 0.15, se(-0.3) + 0.15, yG + 1.2, yG + 1.65, 0.07, 0.17, '#4b4e52');   // mailbox
  }

  yield 'lm-part';
  // ---- outside: pavers, planters, the lot, railing, pylon --------------------------------------------------------------
  // paver apron along the front and down the east side to the wood section, with joints
  const PV = BS0 - 1.45;
  drape([[BX0 - 0.6, PV], [BX1 + 1.35, PV], [BX1 + 1.35, BS0], [BX0 - 0.6, BS0]], C.paver, 0.06, 2);   // (convex pieces: drape fans each cell)
  drape([[BX1 + 0.8, BS0], [BX1 + 1.35, BS0], [BX1 + 1.35, -1.6], [BX1 + 0.8, -1.6]], C.paver, 0.06, 2);
  for (let t = BX0 - 0.6 + 0.6; t < BX1 + 1.35; t += 0.6) stripe([t, PV], [t, BS0 - 0.01], 0.025, C.paverJoint, 0.068);
  for (let s = PV + 0.6; s < BS0; s += 0.6) stripe([BX0 - 0.6, s], [BX1 + 1.35, s], 0.025, C.paverJoint, 0.068);
  for (let s = BS0 + 0.6; s < -1.6; s += 0.6) stripe([BX1 + 0.8, s], [BX1 + 1.35, s], 0.025, C.paverJoint, 0.068);
  // planters: slatted wood on black frames, a shrub in each
  function planter(tc, sc, L = 1.3, D = 0.55, H = 0.62, alongT = true) {
    const y0 = gyTS(tc, sc) + 0.06, hl = alongT ? L / 2 : D / 2, hd = alongT ? D / 2 : L / 2;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) tsBox(tc + a * hl - 0.03 * a - 0.04, tc + a * hl - 0.03 * a + 0.04, sc + b * hd - 0.03 * b - 0.04, sc + b * hd - 0.03 * b + 0.04, y0, y0 + H + 0.02, C.blackTrim);
    for (let k = 0; k < 5; k++) {
      const ya = y0 + 0.08 + k * (H - 0.08) / 5, yb = ya + (H - 0.08) / 5 - 0.022;
      tsBox(tc - hl, tc + hl, sc - hd, sc - hd + 0.035, ya, yb, k % 2 ? C.woodSlat : C.wood);
      tsBox(tc - hl, tc + hl, sc + hd - 0.035, sc + hd, ya, yb, k % 2 ? C.woodSlat : C.wood);
      tsBox(tc - hl, tc - hl + 0.035, sc - hd, sc + hd, ya, yb, C.woodSlat);
      tsBox(tc + hl - 0.035, tc + hl, sc - hd, sc + hd, ya, yb, C.woodSlat);
    }
    tsBox(tc - hl + 0.04, tc + hl - 0.04, sc - hd + 0.04, sc + hd - 0.04, y0 + 0.08, y0 + H - 0.06, C.soil);
    const [x, z] = W(tc, sc), g = new THREE.IcosahedronGeometry(1, 1);
    g.scale(Math.min(hl, hd) * 0.75, 0.22, Math.min(hl, hd) * 0.75); K.add(g.translate(x, y0 + H + 0.06, z), C.shrub[Math.round(tc * 7) % 3]);
  }
  for (const t of [0.55, 2.95, 5.6, 8.1]) planter(t, BS0 - 0.42);
  planter(BX1 + 0.42 + 0.75, -5.85, 1.1, 0.5, 0.62, false);
  yield 'lm-part';
  // the lot: new asphalt from the drive by the shop row round the front to Vanderbilt Rd
  drape([[tW, 1.2], [BX0 - 0.6, 1.2], [BX0 - 0.6, PV], [tW, PV]], C.asphalt, 0.045, 2);
  drape([[tW, PV], [tE, PV], [tE, SW(tE)], [tW, SW(tW)]], C.asphalt, 0.045, 2);
  drape([[BX1 + 1.35, -1.3], [tE, -1.3], [tE, PV], [BX1 + 1.35, PV]], C.asphalt, 0.045, 2);
  // stalls: perpendicular to the building, wheel stops at the sidewalk end; the access aisle hatched at the west end
  const st0 = PV - 0.15, stL = (t) => SW(t) + 0.55;
  const lines = [1.9, 4.6, 7.3, 10.0, 12.7];
  for (const t of lines) stripe([t, st0], [t, stL(t)], 0.15, C.stripe);
  for (let i = 0; i < lines.length - 1; i++) { const t = (lines[i] + lines[i + 1]) / 2; tsBox(t - 0.85, t + 0.85, stL(t) + 0.35, stL(t) + 0.55, gyTS(t, stL(t) + 0.45) - 0.05, gyTS(t, stL(t) + 0.45) + 0.13, C.stop); }
  {   // hatched aisle t -0.4..1.9
    const a0 = -0.4, a1 = 1.9, s1 = st0, s0 = stL(0.75);
    for (const [p, q] of [[[a0, s0], [a0, s1]], [[a0, s1], [a1, s1]], [[a0, s0], [a1, s0]]]) stripe(p, q, 0.1, C.stripe);
    for (let k = -3; k < 6; k++) { const ta = a0 + k * 0.75; const poly = [[ta, s0], [ta + 0.12, s0], [ta + 0.12 + (s1 - s0) * 0.55, s1], [ta + (s1 - s0) * 0.55, s1]]; const q = clipRect(poly, a0, a1, s0, s1); if (q) drape(q, C.stripe, 0.075, 3); }
  }
  // arrows: on the drive (pointing west, out to the avenue) and on the Vanderbilt side aisle (toward the street)
  function arrow(tc, sc, dir, len = 2.6) {
    const d = [Math.cos(dir), Math.sin(dir)], n = [-d[1], d[0]], P = (a, b) => [tc + d[0] * a + n[0] * b, sc + d[1] * a + n[1] * b];
    drape([P(-len / 2, -0.11), P(len / 2 - 0.7, -0.11), P(len / 2 - 0.7, 0.11), P(-len / 2, 0.11)], C.stripe, 0.075, 3);
    drape([P(len / 2 - 0.75, -0.42), P(len / 2, 0), P(len / 2 - 0.75, 0.42)], C.stripe, 0.075, 3);
  }
  arrow(-2.7, -9.0, Math.PI * 0.62);
  arrow(14.4, -4.3, -Math.PI * 0.62);
  // black picket railing along the drive by the shop row, stepping down toward the avenue
  {
    const rt = -5.15, rs0 = 0.4, rs1 = -10.6;
    for (let s = rs0; s > rs1; s -= 0.13) { const y = gyTS(rt, s); tsBox(rt - 0.015, rt + 0.015, s - 0.015, s + 0.015, y, y + 1.05, C.blackTrim); }
    for (let s = rs0; s > rs1 - 0.01; s -= 1.8) { const y = gyTS(rt, s); tsBox(rt - 0.04, rt + 0.04, s - 0.04, s + 0.04, y - 0.1, y + 1.12, C.blackTrim); }
    const n = 8;
    for (let i = 0; i < n; i++) {
      const sa = rs0 + (rs1 - rs0) * i / n, sb = rs0 + (rs1 - rs0) * (i + 1) / n, ya = gyTS(rt, sa), yb = gyTS(rt, sb);
      for (const h of [1.02, 0.12]) {
        const [xa, za] = W(rt, sa), [xb, zb] = W(rt, sb), L = Math.hypot(xb - xa, zb - za);
        const g = new THREE.BoxGeometry(L, 0.04, 0.04); g.rotateZ(Math.atan2(yb - ya, L)).rotateY(Math.atan2(-(zb - za), xb - xa)).translate((xa + xb) / 2, (ya + yb) / 2 + h, (za + zb) / 2);
        K.add(g, C.blackTrim);
      }
    }
    tsBox(rt - 0.25, rt + 0.15, rs1 - 0.2, rs0 + 0.2, gyTS(rt, -5) - 0.3, gyTS(rt, -5) + 0.0, '#9d9a94');   // curb under it
  }
  yield 'lm-part';
  // the pylon at the corner: a tall black post, the angled green sign box on top with the name both sides
  {
    const pt = 14.6, ps = SW(14.6) + 0.9, y0 = gyTS(pt, ps), [px, pz] = W(pt, ps);
    K.box(px, y0 - 0.2, pz, 0.62, 0.45, 0.62, '#8e8c88', RY);
    K.box(px, y0, pz, 0.2, 3.55, 0.2, C.pylonBlack, RY);
    // the sign faces the corner (south-east), tilted 24 deg in its own plane
    const face = [F.u[0] * 0.55 - F.v[0] * 0.83, F.u[1] * 0.55 - F.v[1] * 0.83], fl = Math.hypot(...face), fx = face[0] / fl, fz = face[1] / fl;
    const tilt = 24 * Math.PI / 180, cy = y0 + 4.0, pw = 1.7, ph = 0.62, pd = 0.22;
    const B = new THREE.Matrix4().makeBasis(new THREE.Vector3(fz, 0, -fx), new THREE.Vector3(0, 1, 0), new THREE.Vector3(fx, 0, fz)).setPosition(px, cy, pz);
    const R = new THREE.Matrix4().makeRotationZ(tilt);
    const put = (geo, col) => K.add(geo.applyMatrix4(R).applyMatrix4(B), col);
    put(new THREE.BoxGeometry(pw + 0.1, ph + 0.1, pd - 0.04), C.pylonBlack);
    put(new THREE.BoxGeometry(pw, ph, pd), C.panelGreen);
    const g1 = new THREE.BoxGeometry(0.06, ph + 0.5, 0.06); put(g1.translate(-pw / 2 + 0.2, -0.05, pd / 2 + 0.01), '#d7ccb0');   // a bamboo-stalk mark
    for (const k of [-0.2, 0.05, 0.25]) { const gk = new THREE.BoxGeometry(0.1, 0.02, 0.07); put(gk.translate(-pw / 2 + 0.2, k, pd / 2 + 0.012), '#d7ccb0'); }
    for (const side of [1, -1]) {
      const M = new THREE.Matrix4().makeRotationY(side > 0 ? 0 : Math.PI);
      lettering(SERIF, 'BLACK BAMBOO', 0.2, { depth: 0.008, track: 0.06, col: C.white, width: pw - 0.55, put: (geo, col) => { geo.translate(0.12 * side, -0.1, pd / 2 + 0.004); put(geo.applyMatrix4(M), col); } });
    }
    // the post rises into the sign's lower corner
    K.box(px, y0 + 3.5, pz, 0.14, 0.4, 0.14, C.pylonBlack, RY);
  }
  // the A-frame chalkboard on the sidewalk by the lot
  {
    const t = 3.2, s = SW(3.2) - 0.7, y = gyTS(t, s);
    for (const sd of [-1, 1]) {
      const [xa, za] = W(t, s + sd * 0.05), [xb, zb] = W(t, s + sd * 0.38);
      const g = new THREE.BoxGeometry(0.62, 1.0, 0.04); g.rotateX(sd * 0.32).rotateY(RY).translate((xa + xb) / 2, y + 0.48, (za + zb) / 2);
      K.add(g, '#6b4a33');
      const g2 = new THREE.BoxGeometry(0.5, 0.82, 0.02); g2.rotateX(sd * 0.32).translate(0, 0, sd * 0.02).rotateY(RY).translate((xa + xb) / 2, y + 0.5, (za + zb) / 2);
      K.add(g2, '#26302c');
    }
  }
  // accessible-parking sign post at the head of the first stall
  {
    const t = 3.25, s = st0 - 0.1, y = gyTS(t, s), [x, z] = W(t, s);
    K.cyl(x, z, 0.035, 0.035, y, y + 2.2, '#8c8f92', 6);
    K.box(x, y + 1.7, z, 0.32, 0.42, 0.02, C.blueSign, RY);
    K.box(x, y + 1.78, z + 0.0, 0.18, 0.22, 0.03, C.white, RY);
  }
  // the concrete walk from the Vanderbilt Rd sidewalk to the side door, and its lawn edge
  drape([[BX1 + 0.85, -1.3], [tE, -0.3], [tE, 0.9], [BX1 + 0.85, -0.2]], '#bdb8ad', 0.05, 2);
  yield 'lm-part';
  return K.mesh();
}
