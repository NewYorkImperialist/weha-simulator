// landmarks/center-a-kit.js: helpers for the Farmington Ave x Main St corner blocks (center-a-*.js).
//
// Built on the Blue Back kit (blue-back-kit.js: edge frames, storefronts, punched windows, cornices; one merged mesh on
// the shared material). This file adds what the older, smaller Center buildings need: pitched roofs (gables and hips
// over any quad), flat polygons with their winding fixed to face outward, shapes extruded off a wall (pediments, arched
// heads), and a few colours researched from the photos of the corner.
import { makeKit } from './blue-back-kit.js';

// Colours of the corner, from the photos (painterly flat colour; the sun tint warms them, shade cools them).
export const CA = {
  buff: '#cdae74',      // yellow-buff brick, 1 South Main (Bruegger's corner)
  buffDark: '#b8924f',
  terra: '#efe9dc',     // white glazed terra cotta / porcelain panels of the shopfronts
  brick: '#8b4a3b',     // ordinary red-brown brick (7 S Main, Max's, the firehouse)
  brickNew: '#b4503a',  // brighter new brick (The Landmark, 2016)
  brickDark: '#7a3a2e', // dark red-brown brick of the 1926 bank and the 1917 library
  castStone: '#d8ccb4', // cast stone / limestone bases and sills
  white: '#f1ede4',     // white painted trim, cornices, columns
  cream: '#e9dfc9',     // stucco sign bands
  paintWhite: '#e8e4da',// white-painted brick and clapboard (the small Farmington shops)
  slate: '#5e5c66', slateLight: '#8a8a92', roof: '#77727a', roofLight: '#9a979c',
  glass: '#3a4352', glassUp: '#52607a', shopGlass: '#465163',
  dark: '#2e2c2f', green: '#2f4a3c', awnRed: '#9b2f2a', awnTan: '#b39a73', awnBlue: '#2c4f8a', awnGreen: '#3d5a46',
  sign: '#2d3b58', signDark: '#24262b', door: '#4a3a30',
};

export function makeCenterKit(ctx) {
  const { THREE } = ctx;
  // the shared kit wants [[x, z], ...]; accept a flat [x, z, x, z, ...] ring too
  const r0 = ctx.building.rings[0];
  if (!Array.isArray(r0[0])) {
    const r = []; for (let i = 0; i < r0.length; i += 2) r.push([r0[i], r0[i + 1]]);
    ctx = { ...ctx, building: { ...ctx.building, rings: [r] } };
  }
  const kit = makeKit(ctx);
  const { add, ring } = kit;

  // the footprint edge whose midpoint is nearest (x, z)
  kit.edgeNear = (x, z, edges = kit.E || (kit.E = kit.edges())) => {
    let best = null, bd = Infinity;
    for (const e of edges) { const d = Math.hypot((e.ax + e.bx) / 2 - x, (e.az + e.bz) / 2 - z); if (d < bd) { bd = d; best = e; } }
    return best;
  };
  kit.vertNear = (x, z) => ring.reduce((b, p) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? p : b), ring[0]);

  // A flat polygon [[x, y, z], ...] (convex, in order), fan-triangulated, its normal turned away from `inside` [x, y, z].
  kit.poly = (pts, col, inside) => {
    const P = [];
    for (let i = 1; i < pts.length - 1; i++) P.push(...pts[0], ...pts[i], ...pts[i + 1]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    if (inside) {
      const a = new THREE.Vector3(...pts[0]), b = new THREE.Vector3(...pts[1]), c = new THREE.Vector3(...pts[2]);
      const n = b.clone().sub(a).cross(c.clone().sub(a));
      const cen = pts.reduce((s, p) => s.add(new THREE.Vector3(...p)), new THREE.Vector3()).multiplyScalar(1 / pts.length);
      if (n.dot(cen.sub(new THREE.Vector3(...inside))) < 0) {
        for (let k = 0; k < P.length; k += 9) for (let j = 0; j < 3; j++) { const t = P[k + 3 + j]; P[k + 3 + j] = P[k + 6 + j]; P[k + 6 + j] = t; }
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      }
    }
    g.computeVertexNormals();
    return add(g, col);
  };

  // A pitched roof over the quad A B C D ([x, z] in order): eaves at y0, ridge at y1 halfway between edge A-B and edge
  // D-C (so the ridge runs parallel to A-B). hip = how far the ridge stops short of each end (0 = gable ends, walled in
  // wallCol). over = eave overhang (m). Returns the ridge ends.
  kit.pitched = (A, B, C, D, y0, y1, col, { hip = 0, wallCol = null, over = 0.4, gableOver = 0.25 } = {}) => {
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const r0 = mid(A, D), r1 = mid(B, C), th = hip / L;
    const R0 = lerp(r0, r1, th), R1 = lerp(r0, r1, 1 - th);
    const cen = [(A[0] + B[0] + C[0] + D[0]) / 4, y0 - 2, (A[1] + B[1] + C[1] + D[1]) / 4];
    // push the eaves out by `over` (away from the ridge line) and drop them so the slope continues
    const run = Math.hypot(A[0] - r0[0], A[1] - r0[1]) || 1, drop = (y1 - y0) * over / run;
    const out = (p, r, o) => { const dx = p[0] - r[0], dz = p[1] - r[1], l = Math.hypot(dx, dz) || 1; return [p[0] + dx / l * o, p[1] + dz / l * o]; };
    const ax = (p, q, o) => { const dx = p[0] - q[0], dz = p[1] - q[1], l = Math.hypot(dx, dz) || 1; return [p[0] + dx / l * o, p[1] + dz / l * o]; };
    // gable overhang: stretch along the ridge direction
    const go = hip ? 0 : gableOver;
    const A2 = ax(out(A, r0, over), B, go), B2 = ax(out(B, r1, over), A, go), C2 = ax(out(C, r1, over), D, go), D2 = ax(out(D, r0, over), C, go);
    const R0e = hip ? R0 : ax(R0, R1, go), R1e = hip ? R1 : ax(R1, R0, go);
    const ye = y0 - drop;
    kit.poly([[A2[0], ye, A2[1]], [B2[0], ye, B2[1]], [R1e[0], y1, R1e[1]], [R0e[0], y1, R0e[1]]], col, cen);
    kit.poly([[C2[0], ye, C2[1]], [D2[0], ye, D2[1]], [R0e[0], y1, R0e[1]], [R1e[0], y1, R1e[1]]], col, cen);
    if (hip) {
      kit.poly([[D2[0], ye, D2[1]], [A2[0], ye, A2[1]], [R0[0], y1, R0[1]]], col, cen);
      kit.poly([[B2[0], ye, B2[1]], [C2[0], ye, C2[1]], [R1[0], y1, R1[1]]], col, cen);
    } else {
      // undersides of the overhang are not modelled; gable walls fill the triangles
      if (wallCol) {
        kit.poly([[D[0], y0, D[1]], [A[0], y0, A[1]], [r0[0], y1 - 0.05, r0[1]]], wallCol, cen);
        kit.poly([[B[0], y0, B[1]], [C[0], y0, C[1]], [r1[0], y1 - 0.05, r1[1]]], wallCol, cen);
      }
      // thickness for the roof edge so the gable reads from below: a thin fascia under each rake
      const rake = (p, q) => {
        const g = new THREE.BoxGeometry(0.22, 0.22, 1); const dx = q[0] - p[0], dy = q[2] - p[2], dz = q[1] - p[1];
        const l = Math.hypot(dx, dy, dz); g.scale(1, 1, l);
        const m = new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), new THREE.Vector3(dx, dz, dy), new THREE.Vector3(0, 1, 0));
        g.applyMatrix4(m).translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.1, (p[2] + q[2]) / 2);
        add(g, kit.fascia || '#e9e4da');
      };
      rake([A2[0], ye, A2[1]], [R0e[0], y1, R0e[1]]); rake([D2[0], ye, D2[1]], [R0e[0], y1, R0e[1]]);
      rake([B2[0], ye, B2[1]], [R1e[0], y1, R1e[1]]); rake([C2[0], ye, C2[1]], [R1e[0], y1, R1e[1]]);
    }
    return [R0, R1];
  };

  // A 2D shape drawn on an edge frame in (s, y), extruded outward from d0 to d1 (pediments, arched heads, scrolls).
  kit.onWall = (E, pts, d0, d1, col) => {
    const sh = new THREE.Shape(pts.map(([s, y]) => new THREE.Vector2(-s, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: d1 - d0, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, d0);
    const B = new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az);
    return add(g.applyMatrix4(B), col);
  };
  // a triangular pediment on a wall: base s0..s1 at y, apex height h, depth d
  kit.pediment = (E, s0, s1, y, h, d0, d1, col) => kit.onWall(E, [[s0, y], [s1, y], [(s0 + s1) / 2, y + h]], d0, d1, col);
  // an arch-headed solid (window surround / opening) from y0 to the springing ys, round top, extruded d0..d1
  kit.archSolid = (E, c, w, y0, ys, d0, d1, col, seg = 8) => {
    const r = w / 2, pts = [[c - r, y0], [c + r, y0], [c + r, ys]];
    for (let i = 1; i < seg; i++) { const a = (i / seg) * Math.PI; pts.push([c + Math.cos(a) * r, ys + Math.sin(a) * r]); }
    pts.push([c - r, ys]);
    return kit.onWall(E, pts, d0, d1, col);
  };
  // a column (round shaft with square base and cap) standing at world (x, z)
  kit.column = (x, z, r, y0, y1, col, seg = 10) => {
    kit.box(x, y0, z, r * 2.6, 0.35, r * 2.6, col);
    kit.cyl(x, z, r, r * 0.88, y0 + 0.35, y1 - 0.4, col, seg);
    kit.box(x, y1 - 0.4, z, r * 2.5, 0.4, r * 2.5, col);
  };
  return kit;
}

// A simple text-free hanging sign / blade or a painted name board on a wall (flat colour panel with a border).
export function board(E, s0, s1, y0, y1, d, col, border = null) {
  if (border) E.box(s0 - 0.08, s1 + 0.08, y0 - 0.08, y1 + 0.08, 0, d, border);
  E.box(s0, s1, y0, y1, 0, d + 0.03, col);
}
// "Lettering" impression: a row of small light blocks on a sign board (reads as a name at a distance, no real text).
export function letters(E, s0, s1, y0, y1, d, col, n = null) {
  const L = s1 - s0, k = n ?? Math.max(3, Math.round(L / 0.42));
  const w = L / k;
  for (let i = 0; i < k; i++) { if ((i * 7) % 5 === 3) continue; E.box(s0 + i * w + w * 0.15, s0 + (i + 1) * w - w * 0.15, y0, y1, 0, d, col); }
}
