// landmarks/town-farm-kit.js: helpers shared by the town-farm-*.js builders (Farmington Ave from Mountain Rd to
// Prospect Ave: churches, a synagogue dome, the armory, shop rows). Builds on town-bishops-kit.js (makeBC: edge
// frames, flat parts, shopfronts, signs, pylons, canopies, rooftop units) and through it center-g-kit / center-d-kit
// (axes, clip, rect, gable, archWindow, sash, column).
//
// What it adds:
// - gableBlock() / hipBlock(): a walled part on a rectangle of a frame with a pitched roof, returning its edge frames
//   split into gable ends and eave sides so the caller dresses each.
// - lancet() / gothic(): pointed-arch panels and windows (glass, a stone surround, a mullion), rose windows.
// - buttress(), crenels(), pinnacle(), spire(), pyramid(), dome(), tent(): the church and synagogue vocabulary.
// - leanTo(): a single-pitch aisle roof against a taller wall.
// - steps(): a flight of steps out from a wall.
//
// Builders whose footprint lies inside the Center's bbox are built in the Center's frame and datum (town-world.js
// moves them), so they must take positions from their own ring (frameOf + fractions), never town coordinates.
import { makeBC, BC } from './town-bishops-kit.js';
import { windows } from './blue-back-kit.js';

export const FA = {
  ...BC,
  brick: '#9e4a36', brickDark: '#7f3c2e', brickWarm: '#a8583e', brickBuff: '#c9a77e',
  stoneBrown: '#86694f', stoneTan: '#a48b70', fieldstone: '#837e7d', buff: '#d6c6a4', castStone: '#ddd3bf',
  lime: '#d3cbbb', limeShade: '#c4bba9', terracotta: '#b0573a', terraDark: '#8e4430',
  trim: '#ece6d9', white: '#f1eee7', slate: '#56575d', slateGreen: '#5e6560', copper: '#a6967b', verdigris: '#7d9c8c',
  glass: '#353f4c', stained: '#4a506b', door: '#5b3727', redDoor: '#a3262a', roofGrey: '#6c6d71', shingle: '#4f4d4c',
};

export function makeFA(ctx) {
  const B = makeBC(ctx), { THREE } = ctx;
  const up = [0, 1, 0];

  // world <-> frame helpers on a frame F from B.axes (t along F.u, s along F.v)
  const P3 = (F, t, s, y) => { const [x, z] = F.xz(t, s); return [x, y, z]; };

  // A walled part on rect (t0..t1, s0..s1) of F with a gabled roof: ridge along t (along = 't') or s.
  // Returns { r, E (all edges), ends (gable-end edges), sides (eave edges) }.
  function gableBlock(F, t0, t1, s0, s1, eave, ridge, { along = 't', wall = FA.brick, roof = FA.slate, ov = 0.35, ends = [true, true], foot = B.foot } = {}) {
    const r = B.rect(F, t0, t1, s0, s1);
    B.prism(r, foot, eave, wall);
    const alongT = along === 't';
    const o = alongT ? F.xz(t0, (s0 + s1) / 2) : F.xz((t0 + t1) / 2, s0);
    const u = alongT ? F.u : F.v, v = alongT ? F.v : F.u;
    B.gable(o, u, v, alongT ? t1 - t0 : s1 - s0, alongT ? s1 - s0 : t1 - t0, eave, ridge, roof, wall, ov, ends);
    const E = B.edges(r), dir = alongT ? F.u : F.v;
    const isEnd = e => Math.abs(e.nx * dir[0] + e.nz * dir[1]) > 0.7;
    return { r, E, ends: E.filter(isEnd), sides: E.filter(e => !isEnd(e)) };
  }
  // A walled part with a hipped roof (eave -> ridge, inset = run of the slope)
  function hipBlock(F, t0, t1, s0, s1, eave, ridge, { wall = FA.brick, roof = FA.slate, inset = null, foot = B.foot } = {}) {
    const r = B.rect(F, t0, t1, s0, s1);
    B.prism(r, foot, eave, wall);
    const run = inset ?? Math.min(t1 - t0, s1 - s0) / 2 - 0.3;
    B.hip(r, eave, ridge, run, roof);
    return { r, E: B.edges(r) };
  }
  // single-pitch roof over rect from its low outer edge (s = sOut at yLow) up to the wall (s = sIn at yHigh)
  function leanTo(F, t0, t1, sOut, sIn, yLow, yHigh, col = FA.slate, ov = 0.3) {
    const d = Math.sign(sOut - sIn), so = sOut + d * ov, yo = yLow - (yHigh - yLow) / Math.abs(sOut - sIn) * ov;
    const a = P3(F, t0 - ov, so, yo), b = P3(F, t1 + ov, so, yo), c = P3(F, t1 + ov, sIn, yHigh), e = P3(F, t0 - ov, sIn, yHigh);
    B.quad(a, b, c, e, col, up);
    B.quad(P3(F, t0 - ov, so, yo - 0.12), P3(F, t1 + ov, so, yo - 0.12), P3(F, t1 + ov, sIn, yHigh - 0.12), P3(F, t0 - ov, sIn, yHigh - 0.12), col, [0, -1, 0]);
    // the two triangular end walls under it
    for (const t of [t0, t1]) B.tri(P3(F, t, sOut, yLow), P3(F, t, sIn, yLow), P3(F, t, sIn, yHigh), FA.trim, [F.u[0] * (t === t0 ? -1 : 1), 0, F.u[1] * (t === t0 ? -1 : 1)]);
  }

  // ---- pointed arches. A panel in edge frame E: centre s = c, width w, from y0, springing at ys, pointed top.
  function lancetGeo(w, h, seg = 5) {
    const r = w / 2, sh = new THREE.Shape();
    sh.moveTo(-r, 0); sh.lineTo(r, 0); sh.lineTo(r, h);
    for (let i = 1; i <= seg; i++) { const a = (i / seg) * Math.PI / 3; sh.lineTo(-r + 2 * r * Math.cos(a), h + 2 * r * Math.sin(a)); }
    for (let i = seg - 1; i >= 0; i--) { const a = (i / seg) * Math.PI / 3; sh.lineTo(r - 2 * r * Math.cos(a), h + 2 * r * Math.sin(a)); }
    sh.closePath();
    return new THREE.ShapeGeometry(sh, 1);
  }
  const basis = E => new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az);
  function lancet(E, c, w, y0, ys, d, col) { return B.add(lancetGeo(w, ys - y0).translate(-c, y0, d).applyMatrix4(basis(E)), col); }
  // a Gothic window: stone surround, glass, a mullion (and transom bars for tall ones), a sill
  function gothic(E, c, w, y0, ys, { glass = FA.stained, frame = FA.castStone, d = 0, mull = true, surround = 0.3 } = {}) {
    // (surround 5 cm off the wall, glass 5 cm off the surround, bars 5 cm off the glass: 2-3 cm steps z-fought)
    if (surround) lancet(E, c, w + surround * 2, y0 - surround * 0.5, ys, d + 0.05, frame);
    lancet(E, c, w, y0, ys, d + 0.1, glass);
    if (mull && w > 0.9) E.box(c - 0.05, c + 0.05, y0, ys + w * 0.75, d, d + 0.15, frame);
    if (ys - y0 > 3) for (let y = y0 + 1.6; y < ys - 0.3; y += 1.6) E.box(c - w / 2, c + w / 2, y - 0.04, y + 0.04, d, d + 0.15, frame);
    E.box(c - w / 2 - surround - 0.1, c + w / 2 + surround + 0.1, y0 - 0.3, y0 - 0.05, -0.1, d + 0.18, frame);
  }
  // a rose window: stone ring, glass disc, spokes
  function rose(E, c, y, r, { glass = FA.stained, frame = FA.castStone, d = 0, spokes = 8 } = {}) {
    const M = basis(E);
    B.add(new THREE.CircleGeometry(r + 0.35, 16).translate(-c, y, d + 0.05).applyMatrix4(M), frame);
    B.add(new THREE.CircleGeometry(r, 16).translate(-c, y, d + 0.1).applyMatrix4(M), glass);
    for (let i = 0; i < spokes / 2; i++) B.add(new THREE.PlaneGeometry(2 * r, 0.09).rotateZ(i * Math.PI * 2 / spokes).translate(-c, y, d + 0.15).applyMatrix4(M), frame);
    B.add(new THREE.CircleGeometry(r * 0.3, 8).translate(-c, y, d + 0.2).applyMatrix4(M), frame);
  }
  // a door in a pointed or flat-headed opening, with a stone surround
  function portal(E, c, w, h, { col = FA.door, frame = FA.castStone, pointed = true, d = 0 } = {}) {
    if (pointed) { lancet(E, c, w + 0.8, -0.1, h - w * 0.5, d + 0.05, frame); lancet(E, c, w, 0, h - w * 0.5 - 0.1, d + 0.1, col); }
    else { E.box(c - w / 2 - 0.4, c + w / 2 + 0.4, -0.1, h + 0.45, -0.1, d + 0.12, frame); E.plane(c - w / 2, c + w / 2, 0, h, d + 0.17, col); }
  }

  // ---- masonry
  function buttress(E, s, y1, { w = 0.7, d = 0.75, col = FA.castStone } = {}) {
    E.box(s - w / 2, s + w / 2, B.foot, y1 * 0.55, -0.1, d, col);
    E.box(s - w / 2, s + w / 2, y1 * 0.55, y1, -0.1, d * 0.65, col);
    E.box(s - w / 2, s + w / 2, y1, y1 + 0.3, -0.1, d * 0.35, col, 0.6);
  }
  function crenels(E, y, { h = 0.8, m = 0.8, gap = 0.6, col = FA.castStone, d = 0.1 } = {}) {
    E.box(-0.1, E.len + 0.1, y - 0.25, y, -0.4, d + 0.05, col);
    E.bays(0, E.len, m + gap, (c, bw, i, n) => E.box(c - m / 2, c + m / 2, y, y + h, -0.45, d, col));
  }
  const pyramid = (x, z, r, y0, y1, col, ang = 0) => B.add(new THREE.CylinderGeometry(0.02, r * Math.SQRT2, y1 - y0, 4, 1).rotateY(Math.PI / 4 + ang).translate(x, (y0 + y1) / 2, z), col);
  const spire = (x, z, r, y0, y1, col, seg = 8) => B.cyl(x, z, r, 0.03, y0, y1, col, seg);
  function pinnacle(x, z, y, h, col = FA.castStone, w = 0.55) { B.box(x, y, z, w, h * 0.45, w, col); spire(x, z, w * 0.55, y + h * 0.45, y + h, col, 4); }
  function dome(x, z, y, r, rise, col, seg = 20, rings = 6) {
    return B.add(new THREE.SphereGeometry(r, seg, rings, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, rise / r, 1).translate(x, y, z), col);
  }
  // a roof of triangles from every edge of ring r (at kit y0) to one apex [x, y, z]
  function tent(r, y0, apex, col) {
    for (let i = 0; i < r.length; i++) {
      const p = r[i], q = r[(i + 1) % r.length];
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.05) continue;
      B.tri([p[0], y0, p[1]], [q[0], y0, q[1]], apex, col, up);
    }
  }
  // steps out from edge frame E between s0 and s1: n treads of rise 0.17 up to y (kit y), going out d0 -> d1
  function steps(E, s0, s1, y, d1 = 2.4, col = FA.concrete) {
    const n = Math.max(1, Math.round((y - B.foot) / 0.17)), run = d1 / n;
    for (let i = 0; i < n; i++) E.box(s0, s1, B.foot, y - i * (y - B.foot) / n, run * i, run * (i + 1), col);
  }
  // punched window rows (blue-back-kit windows()) with the usual sills and heads
  const rows = (E, s0, s1, storeys, o = {}) => windows(E, s0, s1, storeys, { glass: FA.glass, frame: FA.trim, sill: FA.castStone, head: FA.castStone, ...o });

  // flat part on a clipped ring, dressed by fn(E) on each visible wall (BC flat() + outerEdges)
  function flatPart(r, h, wall, fn, { cap = FA.roofDark, coping = FA.castStone, others = [] } = {}) {
    if (!r) return [];
    const E = B.flat(r, h, wall, { cap, coping, others });
    if (fn) for (const e of E) if (e.len > 1) fn(e);
    return E;
  }

  // Center-bbox builders get their ring in the Center's frame (a pure shift of the town frame, to 2e-5): anchor
  // town coordinates to the ring's bbox centre, given that centre in town metres (from data/weha.json), so a builder
  // can still be written in town metres. W(x, z) -> the same point in whatever frame the ring came in.
  function anchor(townC) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of B.ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const dx = (x0 + x1) / 2 - townC[0], dz = (z0 + z1) / 2 - townC[1];
    return (x, z) => [x + dx, z + dz];
  }

  return { ...B, B, FA, P3, anchor, gableBlock, hipBlock, leanTo, lancet, gothic, rose, portal, buttress, crenels, pyramid, spire, pinnacle, dome, tent, steps, rows, flatPart };
}
