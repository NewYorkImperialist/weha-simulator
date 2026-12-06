// landmarks/town-parkrd-kit.js: helpers shared by the town-parkrd-*.js builders (the Park Rd commercial strip from
// Quaker Lane South east to Prospect Ave, and the Trout Brook Dr / Kane St blocks). Builds on town-east-kit.js
// (makeEA: entry parapets, houseParts) and through it town-smain-kit.js (store(), rot(), hipRect) and the USJ /
// Farmington / Bishops kits (gables, hips, shopfronts, sign boards, pylons, gas canopies, rooftop units).
//
// Park Rd is mostly two kinds of building: 1910s-20s two-and-a-half / three-storey frame houses (hipped or front
// gabled, many with stacked porches, some with a shop let into the ground floor) and 1920s-60s one-storey brick and
// block shop rows, a few three-storey brick blocks with shops under flats. What this adds:
// - fit(): the oriented rectangle of a footprint (its longest edge gives the axis) and how much of it the ring fills.
// - shopHouse(): a frame house on a ring: walls, a hipped or gabled roof (gable to the street by default), siding
//   lines, trim, sash windows per storey, a front porch (one or two levels) or a ground-floor shopfront with a sign.
// - shopBlock(): a flat-roofed brick / block commercial building with shops on the street walls and window rows on
//   the upper storeys, a cornice band.
// - gasCanopy(): a canopy fitted to a ring with posts and pump islands along its long axis.
import { makeEA, EA } from './town-east-kit.js';

export const PR = {
  ...EA,
  vWhite: '#e7e3d8', vCream: '#e3d6b6', vBeige: '#d3c4a6', vGrey: '#b3b5b1', vBlue: '#97a6b2', vGreen: '#a2ab93',
  vYellow: '#e2d29c', vTan: '#c9b48f', vSlate: '#7f8a90', shingleGrey: '#5f6064', shingleBrown: '#5c4d46',
  shingleRed: '#6e4a44', shingleBlack: '#3f3f44', brickRed: '#9c4a36', brickBrown: '#7e4634', brickBuff: '#c2a37c',
  block: '#d4cdbf', stuccoGrey: '#cfc9bc', awnRed: '#8e2e2c', awnGreen: '#2f5243', awnBlue: '#2c4a6b', awnBlack: '#2b2b2e',
  valeroBlue: '#1e5aa8', valeroYellow: '#f6b322', websterBlue: '#0b3c71', porch: '#ebe7dd',
};

export function makePR(ctx) {
  const K = makeEA(ctx);

  // win / winRows / block as in town-usj-kit.js (same depths: surround 5 cm off the wall, glass 6 cm off the surround,
  // muntins 5 cm off the glass): at 30-80 m 2 cm layers fought and white triangles cut through the panes (Zachs CSB,
  // every block() window row), and the surround 2 cm off the wall broke up into the brick.
  // Assigned onto K so this kit's own helpers and every builder on makePR / makeTB / makeEX get them.
  const UJ = K.UJ;
  K.win = function win(E, c, w, y0, y1, { d = 0, frame = UJ.white, glass = UJ.glass, muntin = true, sill = false } = {}) {
    E.plane(c - w / 2 - 0.14, c + w / 2 + 0.14, y0 - 0.16, y1 + 0.16, d + 0.05, frame);
    E.plane(c - w / 2, c + w / 2, y0, y1, d + 0.11, glass);
    if (muntin) { E.plane(c - 0.04, c + 0.04, y0, y1, d + 0.16, frame); const ym = y0 + (y1 - y0) * 0.55; E.plane(c - w / 2, c + w / 2, ym - 0.04, ym + 0.04, d + 0.16, frame); }
    if (sill) E.box(c - w / 2 - 0.2, c + w / 2 + 0.2, y0 - 0.3, y0 - 0.12, -0.1, d + 0.14, UJ.lime);
  };
  K.winRows = function winRows(E, s0, s1, storeys, { bay = 3.2, w = 1.3, skip = null, ...o } = {}) {
    if (s1 - s0 < bay * 0.6) return;
    E.bays(s0, s1, bay, (c, bw, i, n) => storeys.forEach(([y0, y1], k) => { if (!(skip && skip(i, k, n))) K.win(E, c, w, y0, y1, o); }));
  };
  K.block = function block(r, h, { wall = UJ.brick, coping = UJ.lime, cap = UJ.membrane, others = [], n = 1, bay = 3.6, w = 1.6, windows = true, dress = null, base = 0.5, trim = UJ.lime } = {}) {
    if (!r) return [];
    const E = K.flat(r, h, wall, { cap, coping, others });
    for (const e of E) {
      if (e.len < 0.6) continue;
      if (base) e.box(-0.05, e.len + 0.05, K.foot, base, -0.2, 0.06, trim);
      if (windows && e.len > 3) K.winRows(e, 0.8, e.len - 0.8, K.storeys(n, h - 0.6, base * 0.5), { bay, w, muntin: false });
      if (dress) dress(e);
    }
    return E;
  };

  // the footprint's oriented rectangle: u along its longest edge; fill = ring area / rectangle area
  function fit(r = K.ring) {
    let best = 0, bi = 0;
    for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > best) { best = l; bi = i; } }
    const p0 = r[bi], p1 = r[(bi + 1) % r.length];
    const F = K.axes(p0, [p1[0] - p0[0], p1[1] - p0[1]]);
    let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
    for (const p of r) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
    let a2 = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a2 += p[0] * q[1] - q[0] * p[1]; }
    return { F, t0, t1, s0, s1, fill: Math.abs(a2) / 2 / ((t1 - t0) * (s1 - s0)) };
  }

  // A frame house on ring r (default: the footprint's fitted rectangle when the footprint fills it well, else the
  // footprint itself under a low hip). eave / ridge kit y. roof 'hip' | 'gable'; gableToStreet: the ridge runs away
  // from the street (front gable), else along it. front: outward direction of the street side. shop: { text, board,
  // col, awning, h } puts a shopfront across the ground floor of the street wall; porch: 1 | 2 levels of porch on it.
  function shopHouse({ r = null, eave, ridge, roof = 'hip', front, wall = PR.vWhite, roofCol = PR.shingleGrey, trim = PR.white,
    storeys = null, gableToStreet = true, shop = null, porch = 0, porchCol = PR.porch, siding = true, shutter = null, chimney = true, sign = null } = {}) {
    const f = fit(r ?? K.ring), { F } = f;
    const rect = K.rect(F, f.t0, f.t1, f.s0, f.s1);
    const useRect = !r && f.fill > 0.78, walls = r ?? (useRect ? rect : K.ring);
    const n = storeys ?? Math.max(1, Math.min(3, Math.round((eave - 0.6) / 2.9)));
    K.prism(walls, K.foot, eave, wall);
    const L = f.t1 - f.t0, W = f.s1 - f.s0;
    if (roof === 'flat') {                                                  // flat-roofed three-decker: a deep bracketed cornice
      K.cap(walls, eave + 0.02, PR.membraneDark, 0.1);
      for (const e of K.edges(walls)) if (e.len > 1) { e.box(-0.35, e.len + 0.35, eave - 0.1, eave + 0.35, -0.2, 0.45, trim); e.box(-0.2, e.len + 0.2, eave - 0.75, eave - 0.1, -0.2, 0.2, trim); }
    } else if (roof === 'gable' && (useRect || r)) {
      const uFront = Math.abs(F.u[0] * front[0] + F.u[1] * front[1]) > 0.7;   // u points at the street
      const alongT = gableToStreet ? uFront : !uFront;
      const o = alongT ? F.xz(f.t0, (f.s0 + f.s1) / 2) : F.xz((f.t0 + f.t1) / 2, f.s0);
      K.gable(o, alongT ? F.u : F.v, alongT ? F.v : F.u, alongT ? L : W, alongT ? W : L, eave, ridge, roofCol, wall, 0.4, [true, true]);
    } else if (useRect || r) K.hipRect(F, f.t0, f.t1, f.s0, f.s1, eave, ridge, roofCol, 0.45);
    else {                                                                   // irregular outline: a low hip and a flat top
      const run = Math.min(1.6, Math.min(L, W) * 0.22);
      K.hip(K.insetRing(walls, -0.35), eave - 0.2, Math.min(ridge, eave + 1.4), run + 0.35, roofCol);
    }
    const fh = (eave - 0.6) / n;
    const WE = K.edges(walls).filter(e => e.len >= 1.0);
    let best = null;
    for (const e of WE) if (K.facing(e, front) > 0.7 && (!best || e.len > best.len)) best = e;
    for (const e of WE) {
      e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.2, 0.06, '#8d857a');                                       // foundation
      e.box(-0.08, e.len + 0.08, eave - 0.4, eave - 0.1, -0.2, 0.08, trim);                                // frieze (under the eave line, not through the slope)
      if (e.len > 2.5) for (const s of [0.1, e.len - 0.1]) e.box(s - 0.11, s + 0.11, 0.6, eave - 0.3, -0.1, 0.05, trim);
      if (siding && e.len > 2.5) K.clapboard(e, 0.6, eave - 0.35, { s0: 0.22, s1: e.len - 0.22, gap: 0.55, col: shade(wall), d: 0.025 });
      const isFront = e === best;
      if (e.len < 2.2) continue;
      e.bays(0.7, e.len - 0.7, 2.9, (c, bw, i, nb) => {
        for (let k = 0; k < n; k++) {
          if (isFront && k === 0 && (shop || (i === Math.floor(nb / 2) && nb > 1))) continue;           // shop / door
          const y0 = 0.6 + k * fh + 0.8, y1 = Math.min(y0 + 1.5, 0.6 + (k + 1) * fh - 0.45);
          if (y1 - y0 < 0.6) continue;
          K.win(e, c, 0.85, y0, y1, { frame: trim, glass: '#323b46', d: 0.03 });
          if (shutter) for (const sd of [-1, 1]) e.box(c + sd * 0.72 - 0.19, c + sd * 0.72 + 0.19, y0 - 0.05, y1 + 0.05, 0, 0.07, shutter);
        }
      });
    }
    if (best) {
      const e = best, c = e.len / 2;
      if (shop) {
        const sh = Math.min(shop.h ?? Math.min(3.2, fh + 0.2), eave - 1.25), pad = Math.min(0.5, e.len * 0.06);
        K.shopfront(e, pad, e.len - pad, { h: sh, bay: 2.4, glass: PR.glass, mullion: PR.charcoal });
        if (shop.awning) e.box(pad, e.len - pad, sh + 0.05, sh + 0.22, 0, 1.2, shop.awning, 0.4);
        e.box(pad - 0.05, e.len - pad + 0.05, sh + 0.25, sh + 1.05, -0.1, 0.12, shop.board ?? PR.charcoal);   // the fascia
        if (shop.text) K.text(e, c, sh + 0.4, shop.text, { h: 0.5, col: shop.col ?? PR.white, d: 0.15, w: e.len - 2 * pad - 0.6 });
      } else {
        e.box(c - 0.7, c + 0.7, 0.55, 2.85, -0.1, 0.08, trim);
        e.plane(c - 0.5, c + 0.5, 0.6, 2.65, 0.1, '#3b2f2a');
        if (sign) K.sign(e, c + Math.min(2.4, e.len * 0.3), 1.4, 2.2, sign.text, { board: sign.board ?? PR.navy, col: sign.col ?? PR.white, w: sign.w ?? Math.min(3, e.len * 0.35), d: 0.12 });
      }
      for (let lv = 0; lv < porch; lv++) {                                    // stacked porches: deck, posts, rail, roof
        const y = 0.6 + lv * fh, s0 = 0.3, s1 = e.len - 0.3, dp = 2.1;
        e.box(s0, s1, lv ? y - 0.2 : K.foot, y, 0, dp, lv ? porchCol : '#b8b0a3');
        const np = Math.max(2, Math.round((s1 - s0) / 2.6) + 1);
        for (let i = 0; i < np; i++) { const s = s0 + 0.12 + (s1 - s0 - 0.24) * i / (np - 1); e.box(s - 0.1, s + 0.1, y, y + fh - 0.15, dp - 0.25, dp - 0.05, porchCol); }
        if (lv) e.box(s0, s1, y + 0.85, y + 0.95, dp - 0.22, dp - 0.08, porchCol);
        e.box(s0 - 0.1, s1 + 0.1, y + fh - 0.25, y + fh - 0.05, -0.1, dp + 0.15, lv === porch - 1 ? roofCol : porchCol);
      }
    }
    if (chimney) { const [x, z] = F.xz(f.t0 + L * 0.7, f.s0 + W * 0.3); if (inRing(x, z, K.insetRing(walls, 0.6))) K.box(x, eave - 0.5, z, 0.6, ridge - eave + 1.2, 0.8, '#87503f'); }
    return { f, walls, front: best };
  }

  // A flat-roofed commercial building with shops on the street (store()) and, above the shops, n - 1 storeys of
  // windows on every wall (flats or offices). cornice: a band under the parapet on the street walls.
  function shopBlock(r = K.ring, { h, n = 3, front, wall = PR.brickRed, trim = PR.lime, shop = 3.6, signs = [], awning = null, parapet = null,
    bay = 3.0, winW = 1.1, sideShop = false, rtu = 1, seed = 1, cornice = true, upper = true, backCol = null, others = [] } = {}) {
    const E = K.store(r, { h, front, parapet: parapet ?? h + 0.5, wall, trim, shop, bay, signs, awning, sideShop, rtu, seed, minFront: 3.5,
      signY: shop + 0.25, signH: 0.85, backCol, others });
    for (const e of E) {
      if (e.len < 2.5) continue;
      const fr = K.facing(e, front) > 0.7;
      if (upper && n > 1) K.winRows(e, 0.7, e.len - 0.7, K.storeys(n - 1, h - 0.4, shop + 0.3, { sill: 0.9, head: 0.6 }), { bay, w: winW, sill: true, frame: PR.white });
      if (cornice && fr) e.box(-0.25, e.len + 0.25, h - 0.75, h - 0.45, -0.2, 0.28, trim);
    }
    return E;
  }

  // a gas canopy fitted to ring r (default footprint): posts in two rows along its long axis, islands between them
  function gasCanopy(h, { r = K.ring, fascia = PR.white, stripes = [], islands = 2 } = {}) {
    const f = fit(r), L = f.t1 - f.t0, W = f.s1 - f.s0, posts = [], isl = [];
    const ang = Math.atan2(-f.F.u[1], f.F.u[0]);
    for (let i = 0; i < islands; i++) {
      const t = f.t0 + L * (i + 0.5) / islands, s = (f.s0 + f.s1) / 2;
      posts.push(f.F.xz(t, s - W * 0.12), f.F.xz(t, s + W * 0.12));
      const [x, z] = f.F.xz(t, s); isl.push([x, z, ang + Math.PI / 2, Math.min(W * 0.55, 6)]);
    }
    K.canopy(K.rect(f.F, f.t0, f.t1, f.s0, f.s1), h, { fh: 0.9, fascia, stripes, posts, islands: isl });
    return f;
  }

  return { ...K, K, PR, fit, shopHouse, shopBlock, gasCanopy };
}

// point-in-ring test (ring of [x, z])
function inRing(x, z, r) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; }
  return c;
}
// a slightly darker shade of a hex colour (siding shadow lines)
function shade(hex, k = 0.86) {
  const n = parseInt(hex.slice(1), 16), c = x => Math.round(Math.min(255, x * k)).toString(16).padStart(2, '0');
  return `#${c(n >> 16)}${c((n >> 8) & 255)}${c(n & 255)}`;
}
