// landmarks/town-smain-kit.js: helpers shared by the town-smain-*.js (South Main St, Center to New Britain Ave) and
// town-elmwood-*.js (Elmwood center on New Britain Ave, the New Britain Ave run west to Corbins Corner) builders.
// Builds on town-usj-kit.js (makeUJ: world frames, sash windows, halls, pediments, porticos, cupolas) and through it
// town-farm-kit.js / town-bishops-kit.js (gable / hip blocks, shopfronts, sign boards with painted names, pylons,
// rooftop units, flat parts).
//
// What it adds:
// - rot(o, dir): a frame along a building's own axis whose parts are given by world cut points (tAt / sAt), so a
//   rotated footprint is split into parts the same way a world-aligned one is (part(t0, t1, s0, s1) clips the ring).
// - store(): a flat-roofed commercial building in one call: walls to h, a raised front parapet, shopfronts on the
//   walls that face the street, painted sign boards, back walls with doors, rooftop units. Most of the strip
//   centres, pads and plazas on New Britain Ave and South Main are this plus a few extras.
// - steeple(): the Colonial Revival church steeple (square base, louvred belfry, a lantern, a spire).
// - clapboard(): painted siding lines on a wall (the Noah Webster House), colonialWin(): small-paned sash.
import { makeUJ, UJ } from './town-usj-kit.js';

export const SM = {
  ...UJ,
  brick: '#9a4a36', brickBrown: '#8a4a34', brickTan: '#b98a64', brickOrange: '#b4643f', brickPink: '#c79a86',
  clapRed: '#93392c', clapRedDark: '#7a2f25', shingleBrown: '#5a4a42', shingleGrey: '#66666a', tileGrey: '#8f9096',
  tudorTrim: '#5b4535', stucco: '#d9cdb5', block: '#d6d0c4', blockTan: '#cbb89a', eifs: '#e3dccd', eifsTan: '#d2bd98',
  metalRoof: '#5c3a35', standing: '#7b5a52', red: '#b7262b', redDoor: '#b0272b', glassTeal: '#3b4d55',
  cvsRed: '#c3262e', navy: '#22324d', green: '#2f5a46', olive: '#6a7046', mustard: '#d4a73a', white: '#efece4',
};

export function makeSM(ctx) {
  const K = makeUJ(ctx), { THREE } = ctx;

  // A frame on the building's own axis: origin o (world [x, z]), t along dir ([x, z]), s 90 deg to its left.
  // tAt / sAt give a world point's t / s, part() clips the footprint (or ring r) to a t/s box (open ends: +-1e4).
  function rot(o, dir) {
    const F = K.axes(o, dir);
    const tAt = (x, z) => F.ts([x, z])[0], sAt = (x, z) => F.ts([x, z])[1];
    const part = (t0 = -1e4, t1 = 1e4, s0 = -1e4, s1 = 1e4, r = K.ring) => K.clip(r, F, t0, t1, s0, s1);
    let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
    for (const p of K.ring) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
    return { F, tAt, sAt, part, t0, t1, s0, s1 };
  }

  // A flat-roofed commercial part on ring r (default: the footprint), walls to h. front: the street's direction
  // as an outward normal [x, z] (walls facing it within ~45 deg get shopfronts; others get back walls).
  // parapet: front parapet top (above h) on the street walls; shop: glass height; signs: per street wall, a list of
  // [fraction along the wall (0..1, as seen from the street, left to right), text, board, textCol, width] or a
  // function (E, i) -> list; awning: colour of a fabric awning band over the glass; sideShop: also glaze walls
  // facing up to ~70 deg from the street; dress(E, kind) runs last per visible wall (kind 'front' | 'side' | 'back').
  function store(r = K.ring, { h, front = [0, 1], parapet = null, wall = SM.block, trim = SM.white, cap = SM.roofLight,
    shop = 3.4, bay = 3.2, signs = [], signY = null, signH = 1.0, awning = null, sideShop = false, rtu = 0, seed = 1, others = [],
    backCol = null, glass = SM.glass, mullion = SM.charcoal, dress = null, minFront = 4, coping = null } = {}) {
    if (!r) return [];
    const E = K.flat(r, h, wall, { cap, coping: coping ?? trim, others });
    let fi = 0;
    for (const e of E) {
      if (e.len < 0.8) continue;
      const f = K.facing(e, front);
      const kind = f > 0.7 && e.len >= minFront ? 'front' : (sideShop && f > 0.34 && e.len >= minFront ? 'side' : 'back');
      if (kind !== 'back') {
        const pad = Math.min(0.8, e.len * 0.08);
        K.shopfront(e, pad, e.len - pad, { h: shop, bay, glass, mullion });
        if (awning) e.box(pad, e.len - pad, shop + 0.05, shop + 0.25, 0, 1.3, awning, 0.42);
        if (kind === 'front') {
          const top = parapet ?? h;
          if (parapet && parapet > h + 0.1) { e.box(-0.15, e.len + 0.15, h - 0.2, parapet, -0.3, 0.2, wall); e.box(-0.25, e.len + 0.25, parapet - 0.25, parapet + 0.1, -0.35, 0.3, trim); }
          const list = typeof signs === 'function' ? signs(e, fi) : signs;
          const y0 = signY ?? Math.min(shop + 0.45, top - signH - 0.3);
          for (const [fr, str, board = SM.navy, col = SM.white, w = null] of list) {
            // fraction as seen from the street, left to right: the frame's s runs right-to-left seen from outside
            const sc = e.len * (1 - fr);
            K.sign(e, sc, y0, y0 + signH, str, { board, col, w: w ?? Math.min(e.len * 0.6, Math.max(2.5, [...str].length * signH * 0.55 + 0.8)) });
          }
          fi++;
        }
      } else {
        K.backWall(e, h, { col: backCol ?? wall });
        if (e.len > 6) K.door(e, e.len * 0.3);
      }
      if (dress) dress(e, kind);
    }
    if (rtu) K.rtus(r, h, rtu, { seed, inset: 2.5 });
    return E;
  }

  // painted siding: thin shadow lines every `gap` m between y0 and y1 on edge frame E (s0..s1), proud by d
  function clapboard(E, y0, y1, { s0 = 0, s1 = E.len, gap = 0.36, col = SM.clapRedDark, d = 0.035 } = {}) {
    for (let y = y0 + gap; y < y1 - 0.05; y += gap) E.plane(s0, s1, y - 0.03, y, d, col);
  }
  // a small-paned colonial sash (12-over-12 look): white frame, glass, two muntins each way, a slim head casing
  function colonialWin(E, c, w, y0, y1, { d = 0, frame = SM.white, glass = '#2f3946', casing = null } = {}) {
    E.box(c - w / 2 - 0.12, c + w / 2 + 0.12, y0 - 0.1, y1 + 0.16, -0.08, d + 0.05, casing ?? frame);
    E.plane(c - w / 2, c + w / 2, y0, y1, d + 0.1, glass);   // (5 cm clear of the casing, muntins 5 cm off the glass)
    for (const f of [1 / 3, 2 / 3]) E.plane(c - w / 2 + w * f - 0.025, c - w / 2 + w * f + 0.025, y0, y1, d + 0.15, frame);
    for (const f of [0.25, 0.5, 0.75]) E.plane(c - w / 2, c + w / 2, y0 + (y1 - y0) * f - (f === 0.5 ? 0.04 : 0.02), y0 + (y1 - y0) * f + (f === 0.5 ? 0.04 : 0.02), d + 0.15, frame);
  }

  // A Colonial Revival steeple standing at (x, z), its square base from y0 to y1 (half width a), rotated by ang (the
  // frame's angle). A louvred belfry stage, a smaller lantern and a spire to `tip`. Returns the tip height.
  function steeple(x, z, y0, y1, a, { ang = 0, belfry = 3.2, lantern = 2.2, tip = null, col = SM.white, louvre = '#3b3d42', spire = SM.white, oculus = true, urns = true } = {}) {
    K.box(x, y0, z, a * 2, y1 - y0, a * 2, col, ang);
    K.box(x, y1 - 0.5, z, a * 2 + 0.4, 0.5, a * 2 + 0.4, col, ang);           // cornice
    const c = Math.cos(ang), s = Math.sin(ang);
    const face = (k, dist) => { const t = ang + k * Math.PI / 2; return [Math.sin(t), Math.cos(t), t, dist]; };
    for (let k = 0; k < 4; k++) {
      const [nx, nz, t] = face(k);
      if (oculus) {
        K.add(new THREE.CircleGeometry(0.62, 14).rotateY(t).translate(x + nx * (a + 0.02), (y0 + y1) / 2 + 0.6, z + nz * (a + 0.02)), SM.white);
        K.add(new THREE.CircleGeometry(0.45, 14).rotateY(t).translate(x + nx * (a + 0.04), (y0 + y1) / 2 + 0.6, z + nz * (a + 0.04)), SM.glass);
      }
    }
    // belfry: square, a bit narrower, with an arched louvred opening per face and corner pilasters
    const b = a * 0.8, yb = y1, ye = yb + belfry;
    K.box(x, yb, z, b * 2, belfry, b * 2, col, ang);
    for (let k = 0; k < 4; k++) {
      const [nx, nz, t] = face(k), w = b * 1.0, sh = new THREE.Shape();
      sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, belfry * 0.55);
      for (let i = 1; i < 6; i++) { const q = i / 6 * Math.PI; sh.lineTo(Math.cos(q) * w / 2, belfry * 0.55 + Math.sin(q) * w / 2); }
      sh.lineTo(-w / 2, belfry * 0.55);
      K.add(new THREE.ShapeGeometry(sh, 1).rotateY(t).translate(x + nx * (b + 0.02), yb + 0.4, z + nz * (b + 0.02)), louvre);
      for (let y = yb + 0.7; y < yb + 0.4 + belfry * 0.55; y += 0.35) K.box(x + nx * (b + 0.06), y, z + nz * (b + 0.06), Math.abs(nx) > 0.5 ? 0.04 : w * 0.95, 0.06, Math.abs(nx) > 0.5 ? w * 0.95 : 0.04, col, ang);
    }
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const px = x + (c * sx + s * sz) * b, pz = z + (-s * sx + c * sz) * b;
      K.box(px, yb, pz, 0.35, belfry, 0.35, col, ang);
      if (urns) { K.box(px, ye + 0.45, pz, 0.32, 0.3, 0.32, col, ang); K.cyl(px, pz, 0.12, 0.03, ye + 0.75, ye + 1.2, col, 6); }
    }
    K.box(x, ye, z, b * 2 + 0.5, 0.45, b * 2 + 0.5, col, ang);
    // lantern: octagonal, then the spire
    const l = b * 0.72, yl = ye + 0.45;
    K.cyl(x, z, l, l, yl, yl + lantern, col, 8);
    for (let k = 0; k < 8; k++) {
      const t = (k + 0.5) * Math.PI / 4, rr = l * Math.cos(Math.PI / 8) + 0.02;
      K.add(new THREE.PlaneGeometry(l * 0.45, lantern * 0.55).rotateY(t).translate(x + Math.sin(t) * rr, yl + lantern * 0.5, z + Math.cos(t) * rr), louvre);
    }
    K.cyl(x, z, l + 0.15, l + 0.15, yl + lantern, yl + lantern + 0.3, col, 8);
    const top = tip ?? yl + lantern + 0.3 + l * 5;
    K.cyl(x, z, l * 0.92, 0.04, yl + lantern + 0.3, top, spire, 8);
    K.cyl(x, z, 0.05, 0.05, top - 0.2, top + 0.6, SM.gold, 4);
    return top;
  }

  // a hipped or gabled pavilion roof over rect (t0..t1, s0..s1) of frame F at eave y0 to ridge y1 (pitched outside)
  const hipRect = (F, t0, t1, s0, s1, y0, y1, col, ov = 0.4) => {
    const run = Math.min(t1 - t0, s1 - s0) / 2 + ov;
    K.hip(K.rect(F, t0 - ov, t1 + ov, s0 - ov, s1 + ov), y0 - ov * (y1 - y0) / run, y1, run, col);
  };

  const eframe = K.K.frame;                                   // the edge frame (makeUJ's frame() is the world one)
  return { ...K, K, SM, eframe, rot, store, clapboard, colonialWin, steeple, hipRect };
}
