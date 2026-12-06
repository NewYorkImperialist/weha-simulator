// landmarks/town-extra-kit.js: helpers for the town-extra-*.js builders, the "most visible remaining generic
// buildings" pass: the non-residential buildings town-wide (churches, synagogues, institutions, offices, big-box and
// industrial buildings) that no corridor batch had hand-built yet. Ranked by footprint area x height, weighted by
// distance to the nearest main road (see town-extra-index.js).
//
// Builds on town-troutbrook-kit.js (makeTB: gambrel) and through it the Park Rd / East / South Main / USJ / Farmington
// / Bishops kits (fit, shopBlock, store, steeple, hall, block, gableBlock, hipBlock, portico, cupola, barrel, text,
// sign, shopfront, backWall, rtus, cross, entry, wbox). What this adds:
// - wrect(): a world-aligned rectangle (town metres, z0 the north edge); prismH(): an extrusion with courtyard holes.
// - ribbon(): a band of glass with thin mullions (1960s-2000s offices and schools).
// - docks(): loading-dock overhead doors with bumpers and a small canopy; skylights(): a grid of roof hatches.
// - star(): a folded-plate star roof over star-plan walls (the former United Synagogues building on North Main).
// - drum(): a round sanctuary (walls with slit windows, a low cone roof and a spire).
// - monument(): a low brick sign with a name on both faces, set on the ground at (x, z).
// - slits(): tall narrow windows in bays (modern churches and synagogues).
import { makeTB, TB } from './town-troutbrook-kit.js';

export const EX = {
  ...TB,
  brickTan: '#b98a64', brickBuff: '#c9a77f', brickMill: '#8d4632', concreteWarm: '#cfc6b5', concreteCool: '#c4c4bf',
  precast: '#d8d1c2', panelWhite: '#e8e6e0', metalGrey: '#9ea3a6', metalBeige: '#c9bfa8', roofBrown: '#6b4a3c',
  roofBrownLight: '#7d5a48', roofGreen: '#4f7a6a', roofTeal: '#4d8a87', roofWhite: '#e4e4e0', vinylGrey: '#b9bcb8',
  stained: '#4a4a6a', glassTeal: '#3b5258', door: '#4a3226', ashleyOrange: '#e57a2e', pepRed: '#d22630', tftBlue: '#1f4a8f',
};

export function makeEX(ctx) {
  const K = makeTB(ctx), { THREE } = ctx;

  // a world-aligned rectangle x0..x1, z0..z1 (z0 north), wound like the footprints
  const W = K.axes([0, 0], [1, 0]);                                  // t = x, s = -z
  const wrect = (x0, z0, x1, z1) => K.rect(W, x0, x1, -z1, -z0);

  // ring r extruded from y0 to y1 with holes (courtyards: rings of [x, z]); cap on top at y1
  function prismH(r, holes, y0, y1, col, { cap = null } = {}) {
    const sh = new THREE.Shape(r.map(p => new THREE.Vector2(p[0], -p[1])));
    for (const h of holes) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], -p[1]))));
    K.add(new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y0, 0), col);
    if (cap) K.add(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2).translate(0, y1 + 0.02, 0), cap);
    // the courtyard walls face inward: their own edge frames (wound the other way) for bands
    return holes.map(h => {
      const cx = h.reduce((a, p) => a + p[0], 0) / h.length, cz = h.reduce((a, p) => a + p[1], 0) / h.length;
      return h.map((p, i) => {
        const q = h[(i + 1) % h.length];
        if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.3) return null;
        const e = K.eframe(p[0], p[1], q[0], q[1], 1), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
        return (cx - mx) * e.nx + (cz - mz) * e.nz > 0 ? e : K.eframe(q[0], q[1], p[0], p[1], 1);   // normal into the court
      }).filter(Boolean);
    });
  }

  // a glass band on edge frame E (s0..s1, y0..y1) with mullions every `step` and a sill / head line
  function ribbon(E, s0, s1, y0, y1, { glass = EX.glassDark, mull = EX.charcoal, step = 1.6, d = 0.03, frame = null } = {}) {
    if (s1 - s0 < 1) return;
    E.plane(s0, s1, y0, y1, d, glass);
    const n = Math.max(1, Math.round((s1 - s0) / step));
    for (let i = 1; i < n; i++) { const s = s0 + (s1 - s0) * i / n; E.box(s - 0.05, s + 0.05, y0, y1, d - 0.02, d + 0.06, mull); }
    if (frame) { E.box(s0 - 0.1, s1 + 0.1, y0 - 0.12, y0, -0.05, d + 0.12, frame); E.box(s0 - 0.1, s1 + 0.1, y1, y1 + 0.1, -0.05, d + 0.08, frame); }
  }

  // n overhead dock doors spread over s0..s1 of E: door panels with ribs, black bumpers, a small steel canopy
  function docks(E, s0, s1, n, { w = 3.0, h = 3.2, col = EX.metalGrey, sill = 1.2, canopy = true } = {}) {
    for (let i = 0; i < n; i++) {
      const c = s0 + (s1 - s0) * (i + 0.5) / n;
      E.box(c - w / 2 - 0.15, c + w / 2 + 0.15, K.foot, sill, -0.1, 0.35, EX.concrete);
      E.plane(c - w / 2, c + w / 2, sill, sill + h, 0.04, col);
      for (let y = sill + 0.45; y < sill + h - 0.1; y += 0.5) E.box(c - w / 2, c + w / 2, y - 0.03, y + 0.03, 0.03, 0.07, '#7f8488');
      for (const sd of [-1, 1]) E.box(c + sd * (w / 2 + 0.05) - 0.12, c + sd * (w / 2 + 0.05) + 0.12, sill - 0.3, sill + 0.4, 0.3, 0.55, '#232326');
      if (canopy) E.box(c - w / 2 - 0.4, c + w / 2 + 0.4, sill + h + 0.3, sill + h + 0.45, 0, 1.4, EX.metalGrey);
    }
  }

  // roof hatches / skylights on a grid (step metres) inside ring r inset by `inset`, on a roof at kit y
  function skylights(r, y, step, { inset = 3, w = 1.4, d = 2.2, col = EX.roofWhite, ang = 0 } = {}) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const inner = K.insetRing(r, inset), c = Math.cos(ang), s = Math.sin(ang), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, R = Math.hypot(x1 - x0, z1 - z0) / 2;
    let k = 0;
    for (let i = -Math.ceil(R / step); i <= Math.ceil(R / step); i++) for (let j = -Math.ceil(R / step); j <= Math.ceil(R / step); j++) {
      const a = i * step, b = j * step, x = cx + a * c - b * s, z = cz + a * s + b * c;
      if (!K.inside(x, z, inner)) continue;
      K.box(x, y, z, w, 0.45, d, col, -ang); k++;
    }
    return k;
  }

  // tall narrow windows in bays on edge frame E (s0..s1): w wide, y0..y1, between plain piers
  // (frame 5 cm off the wall, glass 5 cm off the frame: 2-3 cm layers z-fought from ~30 m at town coordinates)
  function slits(E, s0, s1, bay, w, y0, y1, { glass = EX.stained, frame = null, d = 0.05 } = {}) {
    E.bays(s0, s1, bay, c => {
      if (frame) E.plane(c - w / 2 - 0.12, c + w / 2 + 0.12, y0 - 0.12, y1 + 0.12, d, frame);
      E.plane(c - w / 2, c + w / 2, y0, y1, d + 0.05, glass);
    });
  }

  // A folded-plate star: n points around (cx, cz), tips at radius rOut (kit y yTip), inner corners at rIn (yIn), all
  // plates rising to the apex (yApex). Walls follow the star outline from the foot to the plate edges (so each wall
  // panel slopes up towards its tip), glass in the top of the tip walls. rot: angle of the first tip (rad, from +x
  // towards +z). Returns the star outline [[x, z]...].
  function star(cx, cz, { n = 6, rIn = 12, rOut = 21, rot = -Math.PI / 2, yIn = 4.6, yTip = 8.2, yApex = 16, wall = EX.precast,
    roof = EX.roofBrown, glass = EX.glassTeal, fascia = EX.white } = {}) {
    const P = [];
    for (let i = 0; i < 2 * n; i++) {
      const a = rot + i * Math.PI / n, rr = i % 2 ? rIn : rOut;
      P.push([cx + Math.cos(a) * rr, cz + Math.sin(a) * rr, i % 2 ? yIn : yTip]);
    }
    const apex = [cx, yApex, cz], up = [0, 1, 0];
    for (let i = 0; i < 2 * n; i++) {
      const a = P[i], b = P[(i + 1) % (2 * n)];
      const A = [a[0], a[2], a[1]], B = [b[0], b[2], b[1]];
      K.tri(A, B, apex, roof, up);                                       // one plate per star edge (a fold per point)
      const nx = b[1] - a[1], nz = -(b[0] - a[0]), L = Math.hypot(nx, nz), out = [nx / L, 0, nz / L];
      const dir = (out[0] * (a[0] - cx) + out[2] * (a[1] - cz)) < 0 ? [-out[0], 0, -out[2]] : out;   // outward
      K.quad([a[0], K.foot, a[1]], [b[0], K.foot, b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]], wall, dir);
      // fascia along the plate edge, and a glazed clerestory strip in the upper part of the wall
      const o = 0.12, ox = dir[0] * o, oz = dir[2] * o;
      K.quad([a[0] + ox, a[2] - 0.35, a[1] + oz], [b[0] + ox, b[2] - 0.35, b[1] + oz], [b[0] + ox, b[2] + 0.05, b[1] + oz], [a[0] + ox, a[2] + 0.05, a[1] + oz], fascia, dir);
      const g = 0.06, gx = dir[0] * g, gz = dir[2] * g, lo = 2.9;
      K.quad([a[0] + gx, lo, a[1] + gz], [b[0] + gx, lo, b[1] + gz], [b[0] + gx, b[2] - 0.5, b[1] + gz], [a[0] + gx, a[2] - 0.5, a[1] + gz], glass, dir);
    }
    return P.map(p => [p[0], p[1]]);
  }

  // A round sanctuary at (cx, cz): walls r from the foot to y1, `n` slit windows, a cone roof to yc, a spire to ys
  function drum(cx, cz, r, y1, { yc = y1 + 3, ys = null, wall = EX.brick, roof = EX.shingleGrey, glass = EX.stained, n = 12, seg = 24, trim = EX.white } = {}) {
    K.cyl(cx, cz, r, r, K.foot, y1, wall, seg);
    K.cyl(cx, cz, r + 0.25, r + 0.25, y1 - 0.4, y1, trim, seg);
    K.cyl(cx, cz, r + 0.6, 0.35, y1, yc, roof, seg);
    K.cyl(cx, cz, r + 0.6, r + 0.6, y1 - 0.12, y1, roof, seg, true);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * Math.PI * 2, x = cx + Math.cos(a) * (r + 0.03), z = cz + Math.sin(a) * (r + 0.03);
      K.add(new THREE.PlaneGeometry(0.55, (y1 - 1.4) * 0.8).rotateY(Math.PI / 2 - a).translate(x, 1.0 + (y1 - 1.4) * 0.4, z), glass);
    }
    if (ys) { K.cyl(cx, cz, 0.5, 0.5, yc - 0.3, yc + 1.2, trim, 8); K.cyl(cx, cz, 0.45, 0.03, yc + 1.2, ys, trim, 8); }
  }

  // a low brick monument sign at (x, z) facing direction ang (rad; 0 = faces +z), w wide, names on both faces
  function monument(x, z, ang, str, { w = 3.6, h = 1.5, board = EX.white, col = EX.navy, base = EX.brick, textH = 0.32, line2 = null } = {}) {
    const ux = Math.cos(ang), uz = -Math.sin(ang), y = K.gy(x, z);
    const E = K.eframe(x - ux * w / 2, z - uz * w / 2, x + ux * w / 2, z + uz * w / 2, 1);
    E.box(-0.2, w + 0.2, y - 0.4, y + 0.45, -0.35, 0.35, base);
    E.box(0, w, y + 0.45, y + h, -0.22, 0.22, board);
    E.box(-0.25, w + 0.25, y + h, y + h + 0.15, -0.3, 0.3, base);
    for (const [F, sc] of [[E, w / 2], [K.eframe(x + ux * w / 2, z + uz * w / 2, x - ux * w / 2, z - uz * w / 2, 1), w / 2]]) {
      K.text(F, sc, y + h - 0.25 - textH, str, { h: textH, col, d: 0.24, w: w - 0.4 });
      if (line2) K.text(F, sc, y + h - 0.45 - 2 * textH, line2, { h: textH * 0.8, col, d: 0.24, w: w - 0.4 });
    }
  }

  // a flagpole with a flag at (x, z)
  function flagpole(x, z, h = 9, { flag = null } = {}) {
    const y = K.gy(x, z);
    K.cyl(x, z, 0.09, 0.05, y - 0.3, y + h, '#d9dbd9', 6);
    K.box(x + 0.75, y + h - 1.1, z, 1.5, 0.95, 0.04, flag ?? '#b3313b');
  }

  // the edge in E best facing direction dir ([x, z]) and at least minLen long (longest of the candidates)
  function facingEdge(E, dir, min = 0.7, minLen = 2) {
    let best = null;
    for (const e of E) if (e.len >= minLen && K.facing(e, dir) > min && (!best || e.len > best.len)) best = e;
    return best;
  }
  // s along edge e of the world point (x, z)
  const sOn = (e, x, z) => (x - e.ax) * e.ux + (z - e.az) * e.uz;

  return { ...K, K, EX, wrect, prismH, ribbon, docks, skylights, slits, star, drum, monument, flagpole, facingEdge, sOn };
}
