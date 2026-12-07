// landmarks/town-elmwood2-kit.js: helpers for the town-elmwood2-*.js builders, the second Elmwood / New Britain Ave
// pass (the shops, gas stations and auto-parts stores east of South St, the Stop & Shop plaza on Newington Rd, the
// Elmwood shop row by Pepe's, and the South Main / New Britain Ave west fringe). Builds on town-extra2-kit.js (makeX2:
// band, shed, gableOn, monitor) and through it the extra / Trout Brook / Park Rd / South Main / USJ / Bishops kits
// (store, block, flat, shopfront, sign, text, canopy, pylon, docks, ribbon, winRows, gable, hip, rot, wbox).
//
// What this adds:
// - parts(): a footprint cut into pieces along a frame's t (world cut points), each with its own height.
// - ribs(): a corrugated metal panel (a flat sheet with thin standing ribs 5 cm proud of it).
// - mansardFront(): a sloped metal mansard band on one wall (Goodyear, Hertz), its ends closed.
// - mansard(): a mansard band all round a ring (sloped faces from the wall line out, a flat roof inside).
// - sheds(): one generic flat-roofed shop / garage per call from a row of a table (the C-grade fill builders).
// Layers stay >= 5 cm apart; signs use the shared 5x7 block font (A-Z, 0-9, & ' . - only).
import { makeX2, X2 } from './town-extra2-kit.js';

export const E2 = {
  ...X2,
  dunkinOrange: '#ef6a2e', dunkinPink: '#d9438a', woodPlank: '#b98a5c', greyClad: '#6e7379', charcoalClad: '#4f5358',
  corrugBeige: '#d6d0ba', corrugRib: '#bdb69e', tanFascia: '#b59a74', gulfOrange: '#ef6a1f', gulfBlue: '#1f3f8f',
  oaklandRed: '#c8262e', stoneVeneer: '#7d7a76', woodPanel: '#8a5a3a', autozoneRed: '#d52b1e', autozoneOrange: '#f26a21',
  napaBlue: '#1f4fa0', napaYellow: '#f4c21b', goodyearBlue: '#203f86', goodyearYellow: '#f2c230', hertzYellow: '#f7d117',
  meinekeYellow: '#f2c200', automaxRed: '#c8202a', fdRed: '#c8202a', buffBrick: '#cfb88f', eifsBuff: '#e3d9c3',
  redBlock: '#a8372f', metalSilver: '#bfc2c3', hfRed: '#c4161c', priceRiteBlue: '#1d4f9c', ssGreen: '#2f7d3a',
  ssRed: '#c8202a', dtGreen: '#3c8a3b', brickRed: '#9a4a36', vinylCream: '#e6dfcc', vinylGrey: '#b7b9b4', vinylBlue: '#9eb0bd',
  clapWhite: '#eeebe2', shingleDark: '#4a4a4e', shingleBrown: '#5b4a40', rockGrey: '#7c8186', rockOrange: '#e5762c',
};

export function makeE2(ctx) {
  const K = makeX2(ctx);

  // the footprint (or ring r) split along t of the frame on o / dir at world cut points cuts ([[x, z]...], in order
  // along dir); returns the pieces (null where a piece is empty) and the frame
  function parts(o, dir, cuts, r = K.ring) {
    const F = K.axes(o, dir), ts = cuts.map(p => F.ts(p)[0]);
    const out = [];
    for (let i = 0; i <= ts.length; i++) out.push(K.clip(r, F, i ? ts[i - 1] : -1e4, i < ts.length ? ts[i] : 1e4));
    return { F, P: out };
  }

  // corrugated metal panel on edge frame E: a sheet at d, ribs every `step` standing 5 cm proud of it
  function ribs(E, s0, s1, y0, y1, { d = 0.06, col = E2.corrugBeige, rib = E2.corrugRib, step = 0.7 } = {}) {
    if (s1 - s0 < 0.5) return;
    E.plane(s0, s1, y0, y1, d, col);
    const n = Math.max(1, Math.round((s1 - s0) / step));
    for (let i = 0; i < n; i++) { const s = s0 + (s1 - s0) * (i + 0.5) / n; E.box(s - 0.05, s + 0.05, y0, y1, d - 0.03, d + 0.05, rib); }
  }

  // a mansard band on edge frame E from s0 to s1: its foot at y0 standing `out` m proud of the wall, its top at y1
  // against the wall; end triangles close it. col: the metal; a fascia strip under the foot.
  function mansardFront(E, s0, s1, y0, y1, out, col, { fascia = null } = {}) {
    const P = (s, y, d) => { const [x, z] = E.at(s, d); return [x, y, z]; };
    const up = [E.nx * (y1 - y0), out, E.nz * (y1 - y0)];
    K.quad(P(s0, y0, out), P(s1, y0, out), P(s1, y1, 0.02), P(s0, y1, 0.02), col, up);
    for (const [s, sd] of [[s0, -1], [s1, 1]]) K.tri(P(s, y0, out), P(s, y1, 0.02), P(s, y0, 0.02), col, [E.ux * sd, 0, E.uz * sd]);
    K.quad(P(s0, y0 - 0.02, 0.02), P(s1, y0 - 0.02, 0.02), P(s1, y0 - 0.02, out), P(s0, y0 - 0.02, out), col, [0, -1, 0]);
    if (fascia) E.box(s0 - 0.02, s1 + 0.02, y0 - 0.3, y0, 0.02, out + 0.06, fascia);
  }

  // a mansard band all round ring r: walls run to y1 - 0.1 inside it; the band slopes from the ring grown by `out` at
  // y0 up to the ring at y1, the flat roof (cap colour) inside
  // ring r without repeated points (tile rings repeat the first point at the end; insetRing on a zero-length edge
  // throws that corner out by inset / 0.35)
  const dedup = r => r.filter((p, i) => { const q = r[(i + r.length - 1) % r.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05; });

  function mansard(r, y0, y1, out, col, cap = E2.roofLight) {
    K.hip(K.insetRing(dedup(r), -out), y0, y1, out, col, cap);
  }

  // store() signs for a multi-tenant strip: tenants [[t0, t1, name, board, text colour]] along t of frame F; each
  // front wall gets the tenants whose middle falls on it (fraction from the street, left to right, as store() wants)
  const tenantSigns = (F, list, { h = 1.0, maxW = 12 } = {}) => e => {
    const out = [];
    for (const [t0, t1, name, board, col] of list) {
      if (!name) continue;
      const [x, z] = F.xz((t0 + t1) / 2, F.ts(e.at(e.len / 2))[1]), s = (x - e.ax) * e.ux + (z - e.az) * e.uz;
      if (s < 1 || s > e.len - 1) continue;
      out.push([1 - s / e.len, name, board, col, Math.min(maxW, (t1 - t0) - 1, Math.max(3, name.length * h * 0.62 + 0.8))]);
    }
    return out;
  };

  // one-call massing for the C-grade fill (town-elmwood2-fill.js): a row { h, front, shape, eave, wall, roof, kind, ... }
  // on ring r. shape 'flat' | 'gabled' | 'hipped' (pitched roofs over the ring's fitted rectangle, ridge along its long
  // side, eave clamped to h - 1); kind 'shop' (a shopfront and a blank board on the street wall, window rows above),
  // 'apts' / 'office' (window rows on every wall, a door on the street wall), 'garage' (overhead doors on the street
  // wall), 'shed' (pilastered block walls, dock doors on the street wall).
  function sheds(r, o) {
    const { h, front = [0, 1], wall = E2.block, trim = E2.white, roof = E2.roofLight, roofCol = E2.shingleDark, kind = 'shop', sign = '',
      board = E2.navy, col = E2.white, eave = null, shape = 'flat', rtu = 1, seed = 1, others = [], storeys = null, winW = 1.1 } = o;
    if (!r) return [];
    const pitched = shape === 'gabled' || shape === 'hipped';
    const ev = pitched ? Math.max(2.8, Math.min(eave ?? h - 2.5, h - 1.0)) : h;
    const n = storeys ?? Math.max(1, Math.min(4, Math.round((ev - 0.4) / 2.9)));
    let E;
    if (pitched) {
      const f = K.fit(r);
      if (shape === 'hipped') {
        K.prism(r, K.foot, ev, wall);
        // hip: 'ring' slopes in from the outline itself (L / U plans: a fitted rectangle would roof the courtyard)
        if (o.hip === 'ring') K.hip(K.insetRing(dedup(r), -0.4), ev - 0.15, h, Math.min(3.2, (h - ev) * 1.3), roofCol, roofCol);
        else K.hipRect(f.F, f.t0, f.t1, f.s0, f.s1, ev, h, roofCol, 0.45);
        E = K.edges(r).filter(e => e.len > 0.5);
        for (const e of E) { e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, E2.concrete); e.box(-0.08, e.len + 0.08, ev - 0.3, ev - 0.05, -0.2, 0.08, trim); }
      } else E = K.gableOn(r, f.F, ev, h, { wall, roof: roofCol, trim });
    } else E = K.block(r, h, { wall, coping: trim, cap: roof, windows: false, base: 0, others });
    const fE = K.facingEdge(E, front, 0.6, 3);
    const rows = (e, from) => { const k = Math.max(0, n - from); if (k && e.len > 3) K.winRows(e, 0.8, e.len - 0.8, K.storeys(k, ev - 0.3, from ? 3.6 : 0.3, { sill: 0.9, head: 0.6 }), { bay: 3.0, w: winW, frame: E2.white, sill: true, muntin: false }); };
    for (const e of E) {
      if (e.len < 2.5) { if (!pitched) e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete); continue; }
      const st = e === fE;
      if (!pitched && (kind === 'shed' || kind === 'garage' || (kind === 'shop' && !st))) K.backWall(e, h, { col: wall, pil: kind === 'shed' ? 7 : 0 });
      else if (!pitched) e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete);
      if (kind === 'shop') {
        if (st) {
          const sh = Math.min(3.2, ev - 0.7);
          K.shopfront(e, 0.6, e.len - 0.6, { h: sh, bay: 2.8 });
          if (ev - sh > 1.3) K.sign(e, e.len / 2, sh + 0.3, sh + 1.0, sign, { board, col, w: Math.min(e.len - 1.2, Math.max(3, sign.length * 0.45 + 1)) });
          rows(e, 1);
        } else if (pitched || n > 1) rows(e, 0);
      } else if (kind === 'apts' || kind === 'office') {
        rows(e, 0);
        if (st) { K.door(e, e.len / 2, 1.6, 2.4, '#3a2f2a'); e.box(e.len / 2 - 1.2, e.len / 2 + 1.2, 2.55, 2.75, 0, 1.1, trim); }
      } else if (st && (kind === 'garage' || kind === 'shed')) {
        const k = Math.max(1, Math.min(4, Math.floor((e.len - 3) / 5)));
        K.docks(e, 0.8, e.len - 3.5, k, { sill: kind === 'shed' ? 1.0 : 0.05, canopy: false, h: Math.min(3.4, ev - 1.2) });
        K.door(e, e.len - 1.8);
      } else if (kind === 'shed' && e.len > 10) K.door(e, e.len * 0.4);
    }
    if (rtu && !pitched) K.rtus(r, h, rtu, { seed, inset: 1.5 });
    return E;
  }

  return { ...K, K, E2, dedup, parts, ribs, mansardFront, mansard, tenantSigns, sheds };
}
