// landmarks/center-b-kit.js: shared pieces for the West Hartford Center block B builders (center-b-*.js): Farmington
// Avenue from The Central west to LaSalle Road, the LaSalle Road shops and the Farmington x LaSalle corner.
//
// Builds on blue-back-kit.js (edge frames, storefronts, window rows, cornices, one merged mesh). Adds:
// - street lookup: which footprint edges face Farmington Avenue or LaSalle Road (from the OSM centre lines), so each
//   builder dresses its street faces and leaves the parking-lot sides plain;
// - shapes the Center needs: front gables (the Tudor row at LaSalle), sloped pent roofs and canopies (the standing-
//   seam arcade on the north side), gabled blocks, dormers, balustrades.
import { BB, makeKit, storefront, windows, piers, cornice } from './blue-back-kit.js';
export { BB, makeKit, storefront, windows, piers, cornice };

// Colours read from the photos (sRGB; the sun tint warms them, shade cools them).
export const CB = {
  brick: '#9b4c3a',      // The Central's red brick
  brickRed: '#a3503b',   // 977's red brick panels
  buffBrick: '#c9a57a',  // 977's buff / tan brick piers and spandrels
  brickDark: '#7a3f33',  // older brown-red brick (LaSalle side streets)
  slate: '#76716f',      // slate mansards and Tudor gables
  seam: '#3a3a40',       // dark standing-seam metal roofs (north-side arcade)
  white: '#f0ebe1',      // painted trim, columns, parapets
  cream: '#e4d7bd',      // cream stucco / cast stone
  panel: '#e9e5dc',      // Treva's white panel facade
  stucco: '#e2d3b2',     // Tudor half-timber infill
  timber: '#4a3529',     // half-timber and dark wood
  glass: '#38404d',
  glassUp: '#526174',
  frame: '#ebe6dc',
  dark: '#29282c',       // black storefront frames, awnings, railings
  sign: '#2a2d36',       // dark sign boards (text-free)
  gold: '#c9a54a',       // the gilt band on The Central's marquee (stands in for its lettering)
  awnRed: '#a63a30', awnBurg: '#76262f', awnGreen: '#3e5a48', awnBlack: '#26262a', awnTan: '#9d8a6c',
  roof: '#6c676b', roofLight: '#b9b4ad', mural: '#7fa8d6', muralWhite: '#eef0f2',
};

// Street centre lines (local metres, from the OSM ways 511017731 + 657717098 and 17184262).
export const STREETS = {
  farmington: [[-397, 107], [-381, 101], [-325, 79], [-309, 72], [-270, 56], [-248, 46], [-233, 40], [-221, 35], [-154, 9], [-147, 6], [-111, -9], [-87, -18], [-64, -27], [-42, -36]],
  lasalle: [[-233, 40], [-229, 53], [-219, 95], [-217, 103], [-211, 129], [-205, 155], [-203, 161], [-201, 176], [-198, 221], [-199, 245]],
};

function nearestOn(line, x, z) {
  let best = null;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const px = ax + dx * t, pz = az + dz * t, d = Math.hypot(px - x, pz - z);
    if (!best || d < best.d) best = { d, px, pz };
  }
  return best;
}

// Which street an edge frame faces: 'farmington' | 'lasalle' | null (needs to look at the street within `range` m).
export function facing(E, range = 26) {
  if (E.len < 2.5) return null;
  const [mx, mz] = E.at(E.len / 2);
  let out = null, bestD = Infinity;
  for (const [name, line] of Object.entries(STREETS)) {
    const p = nearestOn(line, mx, mz);
    if (p.d > range || p.d < 0.5) continue;
    const vx = (p.px - mx) / p.d, vz = (p.pz - mz) / p.d;
    if (vx * E.nx + vz * E.nz > 0.75 && p.d < bestD) { bestD = p.d; out = name; }
  }
  return out;
}

// The longest edge of a kit's footprint that faces the named street (or null).
export function frontEdge(edges, street) {
  let best = null;
  for (const e of edges) if (facing(e) === street && (!best || e.len > best.len)) best = e;
  return best;
}

export function centerKit(ctx) {
  const kit = makeKit(ctx), { THREE } = ctx;
  const basis = E => new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az);
  // place any geometry built in an edge frame's local axes (x = -s, y up, z = out) at (s, y, d)
  const placeIn = (E, geo, s, y, d, col) => kit.add(geo.translate(-s, y, d).applyMatrix4(basis(E)), col);

  // A sloped strip along the face: from (yLow, dLow) at its outer edge up to (yHigh, dHigh) further in (dHigh < dLow).
  function slope(E, s0, s1, yLow, dLow, yHigh, dHigh, col, thick = 0.14) {
    const a = yHigh - yLow, b = dLow - dHigh, L = Math.hypot(a, b);
    const g = new THREE.BoxGeometry(Math.abs(s1 - s0), thick, L).rotateX(Math.atan2(a, b));
    return placeIn(E, g, (s0 + s1) / 2, (yLow + yHigh) / 2, (dLow + dHigh) / 2, col);
  }
  // A triangular gable wall on the face: base width w centred at s = c, from y0 up to the apex y1, d0..d1 out.
  function gableWall(E, c, w, y0, y1, d0, d1, col) {
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, y1 - y0); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: d1 - d0, bevelEnabled: false, curveSegments: 1 });
    return placeIn(E, g, c, y0, d0, col);
  }
  // The two roof slopes over a front gable, running back from the face (d1) into the roof (d0), with an overhang.
  function gableRoof(E, c, w, y0, y1, d0, d1, col, over = 0.35, thick = 0.16) {
    const h = y1 - y0, half = w / 2, L = Math.hypot(half, h) + over, ang = Math.atan2(h, half);
    // side -1: the slope on the low-s half (rises toward c); +1: the high-s half. Local x = -s, so the signs flip.
    for (const side of [-1, 1]) {
      const g = new THREE.BoxGeometry(L, thick, d1 - d0).rotateZ(side * ang);
      const sc = c + side * (half + over * Math.cos(ang)) / 2;                  // centre of the rake, eave overhang included
      const yc = (y0 - over * Math.sin(ang) + y1) / 2 + thick / 2 / Math.cos(ang); // lifted so the wall top hides under it
      placeIn(E, g, sc, yc, (d0 + d1) / 2, col);
    }
  }
  // A full front gable: wall (stucco with half timbers if asked), roof slopes, a barge board edge.
  function frontGable(E, c, w, y0, y1, d1, { wall = CB.stucco, roof = CB.slate, back = -3, timber = CB.timber, half = true } = {}) {
    gableWall(E, c, w, y0, y1, back, d1 - 0.06, roof);               // the body, slate where it shows from behind
    gableWall(E, c, w, y0, y1, d1 - 0.08, d1, wall);                  // the stucco face
    if (half) {
      // half-timbering: a king post, two braces, and a collar line, a few cm proud of the gable face
      const h = y1 - y0;
      E.box(c - 0.1, c + 0.1, y0, y0 + h * 0.82, d1 - 0.05, d1 + 0.05, timber);
      E.box(c - w * 0.32, c + w * 0.32, y0 + h * 0.34, y0 + h * 0.34 + 0.18, d1 - 0.05, d1 + 0.05, timber);
      for (const k of [-1, 1]) E.box(c + k * w * 0.2 - 0.09, c + k * w * 0.2 + 0.09, y0, y0 + h * 0.36, d1 - 0.05, d1 + 0.05, timber);
    }
    gableRoof(E, c, w, y0, y1, back, d1 + 0.3, roof);
  }
  // A box dormer in a mansard: cheeks + face with a window, a shallow hipped cap. Sits at s = c on the slope.
  function dormer(E, c, w, y0, h, d0, d1, { wall = CB.dark, glass = CB.glassUp, frame = CB.white, roof = CB.slate } = {}) {
    E.box(c - w / 2, c + w / 2, y0, y0 + h, d0, d1, wall);
    E.plane(c - w / 2 + 0.25, c + w / 2 - 0.25, y0 + 0.25, y0 + h - 0.3, d1 + 0.02, glass);
    E.box(c - 0.05, c + 0.05, y0 + 0.25, y0 + h - 0.3, d1, d1 + 0.06, frame);
    E.box(c - w / 2 + 0.25, c + w / 2 - 0.25, y0 + h * 0.55, y0 + h * 0.55 + 0.08, d1, d1 + 0.06, frame);
    E.box(c - w / 2 - 0.15, c + w / 2 + 0.15, y0 + h, y0 + h + 0.18, d0, d1 + 0.2, roof);
  }
  // A gabled block (ridge running away from the face, along d): s0..s1 wide, d0..d1 deep (d < 0 is inside), walls
  // to yEave, ridge at yRidge. Used for the theatre's auditorium roof.
  function gableBlock(E, s0, s1, d0, d1, yEave, yRidge, roofCol, wallCol, over = 0.4) {
    const c = (s0 + s1) / 2, w = Math.abs(s1 - s0);
    gableWall(E, c, w, yEave, yRidge, d0, d1, wallCol);
    gableRoof(E, c, w, yEave, yRidge, d0 - over, d1 + over, roofCol, over);
  }
  // A run of turned balusters between a bottom and a top rail (the arcade's parapet balustrade).
  function balustrade(E, s0, s1, y, h, d, col, step = 0.42) {
    E.box(s0, s1, y, y + 0.14, d - 0.12, d + 0.12, col);
    E.box(s0, s1, y + h - 0.16, y + h, d - 0.16, d + 0.16, col);
    for (let s = s0 + step / 2; s < s1; s += step) E.box(s - 0.07, s + 0.07, y + 0.14, y + h - 0.16, d - 0.06, d + 0.06, col);
  }
  // Rail with posts (rooftop decks).
  function railing(E, s0, s1, y, h, d, col) {
    E.box(s0, s1, y + h - 0.06, y + h, d - 0.04, d + 0.04, col);
    for (let s = s0; s <= s1 + 0.01; s += 1.6) E.box(s - 0.04, s + 0.04, y, y + h, d - 0.04, d + 0.04, col);
  }
  return { ...kit, THREE, placeIn, slope, gableWall, gableRoof, frontGable, dormer, gableBlock, balustrade, railing };
}

// Index of the ring vertex nearest (x, z): handy to pin a builder to a known corner.
export function nearVertex(ring, x, z) {
  return ring.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(ring[b][0] - x, ring[b][1] - z) ? i : b), 0);
}

// Plain parking-lot / alley face: a base course, a coping band, the odd service door.
export function plainFace(E, h, { col = null, foot = -0.6, coping = CB.white, doors = true } = {}) {
  if (col) E.box(-0.05, E.len + 0.05, foot, h, -0.3, 0.04, col);
  E.box(-0.1, E.len + 0.1, foot, 0.35, -0.3, 0.08, '#8f8478');
  E.box(-0.1, E.len + 0.1, h - 0.3, h + 0.05, -0.3, 0.12, coping);
  if (doors && E.len > 8) E.box(E.len / 2 - 0.5, E.len / 2 + 0.5, 0, 2.2, -0.1, 0.06, '#4a4a50');
}
