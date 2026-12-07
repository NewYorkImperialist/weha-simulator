// landmarks/center-c-kit.js: a small modelling kit for the Center "C" blocks (center-c-*.js): North Main Street north
// of Farmington Avenue, Farmington Avenue east of Main, First Church.
//
// It wraps blue-back-kit's makeKit (frames, prisms, the merged mesh) and adds a LOCAL FRAME: most of these buildings are
// rectangles turned a few degrees off the grid, so each part is modelled in its own axes and placed with one rotation.
// In a local frame L, `a` runs along the frame's axis, `b` across it (to the right of a, looking down from above), y is
// height above building.base. Absolute LiDAR heights (metres above the terrain zero) go through L.Y(v) = v - base.
import { makeKit } from './blue-back-kit.js';
import { makeBC } from './town-bishops-kit.js';

export const CC = {
  brick: '#a2513b',      // red-orange brick in sun (First Church, fire station base)
  brickDark: '#7d4234',  // darker brown-red brick (office blocks on North Main)
  white: '#f2eee5',      // painted white trim, columns, clapboard, the steeple
  whiteShade: '#e3ddd0', // white surfaces set back (soffits, pediment tympanum)
  slate: '#55535b',      // slate / dark asphalt shingle roofs
  roof: '#6f6a6e',       // flat tar-and-gravel roofs
  roofLight: '#b9b4ab',  // pale membrane roofs
  glass: '#3b4454',
  glassUp: '#526174',
  dark: '#2c2b2f',       // black shutters, louvres, railings
  door: '#f0ece2',
  stucco: '#d6b9a6',     // pinkish-beige stucco (939-945 Farmington)
  stuccoTrim: '#efe4d2',
  greyBrick: '#4b4c52',  // charcoal brick (The Byline)
  wood: '#7a5236',       // wood-look panels (The Byline)
  concrete: '#c9c3b8',
  granite: '#bdb5a8',
  sign: '#2d3b58',
};

export function makeCC(ctx) {
  const { THREE } = ctx;
  const kit = makeKit(ctx), base = kit.base;
  const Y = v => v - base;

  // an edge frame from p to q whose outward normal points toward o; S maps the local coordinate v0..v1 to s
  function face(p, q, o, v0, v1) {
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let E = kit.frame(p[0], p[1], q[0], q[1], 1);
    if (E.nx * (o[0] - m[0]) + E.nz * (o[1] - m[1]) > 0) { E.S = v => v - v0; return E; }
    E = kit.frame(q[0], q[1], p[0], p[1], 1); E.S = v => v1 - v; return E;
  }
  // a round disc (oculus, clock face) on a frame: centre s, height y, radius r, d out from the wall
  function disc(E, s, y, r, d, col, seg = 12) {
    const [x, z] = E.at(s, d);
    const g = new THREE.CircleGeometry(r, seg).rotateY(Math.atan2(E.nx, E.nz)).translate(x, y, z);
    return kit.add(g, col);
  }
  // a local frame centred on (cx, cz), turned by ang radians (positive turns +x toward +z)
  function local(cx, cz, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const M = new THREE.Matrix4().makeRotationY(-ang).setPosition(cx, 0, cz);
    const W = (a, b) => [cx + a * c - b * s, cz + a * s + b * c];
    const put = (g, col) => { g.applyMatrix4(M); kit.add(g, col); return g; };
    const L = {
      W, Y, M, ang,
      inv: (x, z) => [(x - cx) * c + (z - cz) * s, -(x - cx) * s + (z - cz) * c],   // world -> [a, b]
      box(a0, a1, y0, y1, b0, b1, col) {
        return put(new THREE.BoxGeometry(Math.abs(a1 - a0), y1 - y0, Math.abs(b1 - b0)).translate((a0 + a1) / 2, (y0 + y1) / 2, (b0 + b1) / 2), col);
      },
      cyl(a, b, r0, r1, y0, y1, col, seg = 12, rot = 0) {
        return put(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg, 1, false).rotateY(rot).translate(a, (y0 + y1) / 2, b), col);
      },
      sphere(a, b, y, r, col, seg = 8) { return put(new THREE.SphereGeometry(r, seg, Math.max(4, seg >> 1)).translate(a, y, b), col); },
      // a prism from a cross-section drawn in the (b, y) plane, run along a from a0 to a1
      prismB(pts, a0, a1, col) {
        const sh = new THREE.Shape(pts.map(([b, y]) => new THREE.Vector2(-b, y)));
        const g = new THREE.ExtrudeGeometry(sh, { depth: a1 - a0, bevelEnabled: false, curveSegments: 1 });
        return put(g.rotateY(Math.PI / 2).translate(a0, 0, 0), col);
      },
      // the same, drawn in the (a, y) plane and run along b
      prismA(pts, b0, b1, col) {
        const sh = new THREE.Shape(pts.map(([a, y]) => new THREE.Vector2(a, y)));
        const g = new THREE.ExtrudeGeometry(sh, { depth: b1 - b0, bevelEnabled: false, curveSegments: 1 });
        return put(g.translate(0, 0, b0), col);
      },
      // a gable roof over the rectangle a0..a1 x b0..b1, eaves at yE, ridge at yR. along = 'a' runs the ridge along a.
      // Fills the gable-end triangles in wallCol, and adds rake / eave trim in trimCol when given.
      gable(a0, a1, b0, b1, yE, yR, roofCol, wallCol, { along = 'a', ob = 0.45, oa = 0.35, t = 0.28, trimCol = null, ends = true } = {}) {
        if (along === 'a') {
          const bm = (b0 + b1) / 2, half = (b1 - b0) / 2, k = (yR - yE) / half, d = ob * k;
          if (ends) L.prismB([[b0, yE - 0.15], [b1, yE - 0.15], [bm, yR - 0.15]], a0, a1, wallCol);
          L.prismB([[b0 - ob, yE - d], [bm, yR + t], [b1 + ob, yE - d], [b1 + ob, yE - d - t], [bm, yR], [b0 - ob, yE - d - t]], a0 - oa, a1 + oa, roofCol);
          if (trimCol) {
            for (const a of [a0 - oa - 0.02, a1 + oa - 0.16]) L.prismB([[b0 - ob - 0.05, yE - d - t - 0.05], [bm, yR - 0.08], [b1 + ob + 0.05, yE - d - t - 0.05], [b1 + ob + 0.05, yE - d - t - 0.3], [bm, yR - 0.36], [b0 - ob - 0.05, yE - d - t - 0.3]], a, a + 0.18, trimCol);
            L.box(a0 - 0.05, a1 + 0.05, yE - 0.45, yE, b0 - 0.25, b0 + 0.05, trimCol);
            L.box(a0 - 0.05, a1 + 0.05, yE - 0.45, yE, b1 - 0.05, b1 + 0.25, trimCol);
          }
        } else {
          const am = (a0 + a1) / 2, half = (a1 - a0) / 2, k = (yR - yE) / half, d = oa * k;
          if (ends) L.prismA([[a0, yE - 0.15], [a1, yE - 0.15], [am, yR - 0.15]], b0, b1, wallCol);
          L.prismA([[a0 - oa, yE - d], [a0 - oa, yE - d - t], [am, yR], [a1 + oa, yE - d - t], [a1 + oa, yE - d], [am, yR + t]], b0 - ob, b1 + ob, roofCol);
          if (trimCol) {
            for (const b of [b0 - ob - 0.02, b1 + ob - 0.16]) L.prismA([[a0 - oa - 0.05, yE - d - t - 0.05], [a0 - oa - 0.05, yE - d - t - 0.3], [am, yR - 0.36], [a1 + oa + 0.05, yE - d - t - 0.3], [a1 + oa + 0.05, yE - d - t - 0.05], [am, yR - 0.08]], b, b + 0.18, trimCol);
            L.box(a0 - 0.25, a0 + 0.05, yE - 0.45, yE, b0 - 0.05, b1 + 0.05, trimCol);
            L.box(a1 - 0.05, a1 + 0.25, yE - 0.45, yE, b0 - 0.05, b1 + 0.05, trimCol);
          }
        }
      },
      // a hipped roof over the rectangle (four slopes; the ridge runs along the longer side)
      hip(a0, a1, b0, b1, yE, yR, col, o = 0.45) {
        const r = [W(a0 - o, b0 - o), W(a1 + o, b0 - o), W(a1 + o, b1 + o), W(a0 - o, b1 + o)];
        const half = Math.min(a1 - a0, b1 - b0) / 2 + o, k = (yR - yE) / ((Math.min(a1 - a0, b1 - b0)) / 2);
        kit.hip(r, yE - o * k, yR, half - 0.05, col);
      },
      // a wall frame (blue-back-kit edge frame, always right-handed) along local a at b = bLine, facing out toward
      // sign(dir) * b. E.S(v) turns a local a coordinate into the frame's s.
      faceA(a0, a1, bLine, dir) { return face(W(a0, bLine), W(a1, bLine), W((a0 + a1) / 2, bLine + dir), a0, a1); },
      // a wall frame along local b at a = aLine, facing out toward sign(dir) * a; E.S(v) maps a local b coordinate to s
      faceB(b0, b1, aLine, dir) { return face(W(aLine, b0), W(aLine, b1), W(aLine + dir, (b0 + b1) / 2), b0, b1); },
    };
    return L;
  }

  // the frame of a footprint edge between the two vertices nearest (x0, z0) and (x1, z1), facing out of the footprint
  function edgeNear(x0, z0) {
    const r = kit.ring;
    let best = 0, bd = Infinity;
    r.forEach((p, i) => { const q = r[(i + 1) % r.length], d = Math.hypot((p[0] + q[0]) / 2 - x0, (p[1] + q[1]) / 2 - z0); if (d < bd) { bd = d; best = i; } });
    return kit.edges()[best];
  }
  return { kit, base, Y, local, edgeNear, face, disc, THREE };
}

// angle (radians) of the line from p to q, for local frames
export const angOf = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);

// ---- shared facade pieces for the plain commercial blocks -------------------------------------------------------------
// The footprint extruded to H (above base) with a parapet coping and a flat roof; returns the edge frames with the
// ground height (above base) at each edge's middle as E.g, and E.street = how squarely the edge faces dir ([x, z]).
export function flatBlock(C, H, wall, { roof = CC.roof, coping = '#e8e2d6', ring = null, heightAt = null, dir = [0, 1] } = {}) {
  const { kit } = C, r = ring || kit.ring;
  kit.prism(r, kit.foot, H, wall);
  kit.cap(r, H + 0.02, roof, 0.35);
  const E = kit.edges(r);
  for (const e of E) {
    if (e.len > 0.6) e.box(-0.15, e.len + 0.15, H - 0.35, H + 0.12, -0.3, 0.14, coping);
    const m = e.at(e.len / 2, 1.5);
    e.g = heightAt ? heightAt(m[0], m[1]) - kit.base : 0;
    e.street = e.nx * dir[0] + e.nz * dir[1];
  }
  return E;
}

// A shop storey along s0..s1 of a frame, standing on ground g (above base): piers, glass, a sign band, optional awnings.
export function shopfront(E, s0, s1, g, { h = 4.2, bay = 5.5, pier = '#d8cfbf', glass = CC.glass, sign = CC.sign, awning = null, foot = -0.6, signs = true } = {}) {
  E.box(s0, s1, foot, g + 0.4, -0.3, 0.1, pier);
  E.bays(s0, s1, bay, (c, bw, i) => {
    const gw = bw - 0.8;
    E.plane(c - gw / 2, c + gw / 2, g + 0.4, g + h - 1.2, 0.04, glass);
    E.box(c - gw / 2, c + gw / 2, g + h - 1.2, g + h - 1.08, 0, 0.12, '#2b2a2c');
    if (signs) E.box(c - gw * 0.38, c + gw * 0.38, g + h - 1.0, g + h - 0.35, 0, 0.14, Array.isArray(sign) ? sign[i % sign.length] : sign);
    const aw = Array.isArray(awning) ? awning[i % awning.length] : awning;
    if (aw) { E.box(c - gw / 2, c + gw / 2, g + h - 1.4, g + h - 1.25, 0, 1.4, aw, 0.4); E.box(c - gw / 2, c + gw / 2, g + h - 1.95, g + h - 1.5, 1.27, 1.35, aw); }
  });
  const n = Math.max(1, Math.round((s1 - s0) / bay)), bw = (s1 - s0) / n;
  for (let i = 0; i <= n; i++) { const s = s0 + bw * i; E.box(s - 0.4, s + 0.4, g + 0.4, g + h, -0.2, 0.22, pier); }
  E.box(s0 - 0.1, s1 + 0.1, g + h - 0.15, g + h + 0.35, -0.3, 0.26, pier);
}

// Punched windows on a frame: one per bay per storey (rows = [[y0, y1], ...] above base).
export function punched(E, s0, s1, rows, { bay = 3.2, w = 1.4, glass = CC.glassUp, frame = '#ece6da', sill = '#e2dacb', mullion = true } = {}) {
  E.bays(s0, s1, bay, c => {
    for (const [y0, y1] of rows) {
      E.plane(c - w / 2, c + w / 2, y0, y1, 0.03, glass);
      E.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y0 - 0.18, y0, -0.1, 0.12, sill);
      E.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y1, y1 + 0.2, -0.1, 0.08, sill);
      if (mullion) E.box(c - 0.04, c + 0.04, y0, y1, 0, 0.07, frame);
    }
  });
}

// A continuous ribbon window per storey with thin mullions (1960s-70s offices, the white box at 928 Farmington).
export function ribbon(E, s0, s1, rows, { glass = '#36404e', mull = '#cfcac0', step = 1.6, d = 0.04 } = {}) {
  for (const [y0, y1] of rows) {
    E.plane(s0, s1, y0, y1, d, glass);
    for (let s = s0 + step; s < s1 - 0.2; s += step) E.box(s - 0.04, s + 0.04, y0, y1, d, d + 0.07, mull);
  }
}

// ---- shop dressing for the stores pass (center-c/f, 2026-12-06) ------------------------------------------------------
// Names use town-bishops-kit's 5x7 block font: its text() draws on whatever edge frame it is handed, so the letters
// land in the caller's kit (makeBC's own kit stays empty). Layers stay >= 5 cm apart: a board's face at d, its letters
// at d + 0.06. Street furniture is placed in world x/z on ground g (metres above building.base).
export function makeShop(ctx, C) {
  const T = makeBC(ctx).text, { kit } = C;
  const gy = (x, z) => ctx.heightAt(x, z) - kit.base;
  const S = {
    text: T, gy,
    // a board on frame E centred at s, y0..y1 high, w wide, face d out; lines = [[str, letter height, colour], ...]
    // stacked top to bottom with even gaps. col = null: letters straight on the wall (at d + 0.06).
    board(E, s, y0, y1, w, lines, { col = CC.sign, d = 0.16, pad = 0.18 } = {}) {
      if (col) E.box(s - w / 2, s + w / 2, y0, y1, -0.05, d, col);
      const total = lines.reduce((t, l) => t + l[1], 0), gap = ((y1 - y0) - total) / (lines.length + 1);
      let y = y1 - gap;
      for (const [str, h, tc] of lines) { y -= h; T(E, s, y, str, { h, col: tc, d: d + 0.06, w: w - 2 * pad }); y -= gap; }
    },
    // a market umbrella: pole and an eight-sided canopy of radius r, top at g + h
    umbrella(x, z, g, { r = 1.2, h = 2.5, col = '#3aa6b5' } = {}) {
      kit.cyl(x, z, 0.03, 0.03, g, g + h, '#dcdad4', 5);
      kit.cyl(x, z, r, 0.07, g + h - 0.5, g + h, col, 8);
    },
    table(x, z, g, { col = '#26262a', r = 0.38 } = {}) {
      kit.cyl(x, z, 0.05, 0.05, g, g + 0.72, col, 5);
      kit.cyl(x, z, r, r, g + 0.72, g + 0.76, col, 10);
    },
    // a chair facing ry (radians; the seat's front is its local +z)
    chair(x, z, g, ry, col = '#b8302c') {
      kit.box(x, g + 0.42, z, 0.42, 0.05, 0.42, col, ry);
      kit.box(x - 0.19 * Math.sin(ry), g, z - 0.19 * Math.cos(ry), 0.42, 0.88, 0.05, col, ry);
      for (const k of [-0.18, 0.18]) kit.box(x + k * Math.cos(ry), g, z - k * Math.sin(ry), 0.035, 0.42, 0.38, col, ry);   // side frames as legs
    },
    // a table with n chairs round it
    set(x, z, g, n, { col = '#26262a', chair = '#b8302c', r = 0.38, ry = 0 } = {}) {
      S.table(x, z, g, { col, r });
      for (let i = 0; i < n; i++) { const a = ry + i * 2 * Math.PI / n; S.chair(x + Math.sin(a) * 0.62, z + Math.cos(a) * 0.62, g, a + Math.PI, chair); }
    },
    // a square planter with a mound of flowers
    planter(x, z, g, { w = 0.75, h = 0.6, col = '#efece4', bloom = '#7d4f9a', ry = 0 } = {}) {
      kit.box(x, g, z, w, h, w, col, ry);
      kit.box(x, g + h, z, w - 0.12, 0.08, w - 0.12, '#4a6b35', ry);
      kit.box(x, g + h + 0.08, z, w - 0.25, 0.2, w - 0.25, bloom, ry);
    },
    // a monument sign on a low base standing at (x, z), its faces turned to ry (radians, face normal = local +z)
    monument(x, z, g, ry, w, h, { col = '#26272b', base = '#b9b1a3' } = {}) {
      kit.box(x, g - 0.3, z, w + 0.3, 0.55, 0.55, base, ry);
      kit.box(x, g + 0.25, z, w, h, 0.3, col, ry);
      // both faces as edge frames (front = +z side first), for text: s runs right-to-left as seen from that face
      const c = Math.cos(ry), sn = Math.sin(ry), ux = c, uz = -sn;
      return [1, -1].map(k => {
        const fx = x - ux * w / 2 + k * sn * 0.15, fz = z - uz * w / 2 + k * c * 0.15;
        let E = kit.frame(fx, fz, fx + ux * w, fz + uz * w, 1);
        if ((E.nx * sn + E.nz * c) * k < 0) E = kit.frame(fx + ux * w, fz + uz * w, fx, fz, 1);
        return E;
      });
    },
  };
  return S;
}
