// landmarks/town-east-kit.js: helpers shared by the town-east-*.js builders (Albany Ave east of Bishops Corner,
// Prospect Ave and Kane St, New Park Ave, the Boulevard east of the Center). Builds on town-smain-kit.js (makeSM:
// rotated part frames, store(), steeple(), clapboard(), colonialWin()) and through it the USJ / Farmington / Bishops
// kits (halls, gables, hips, shopfronts, sign boards, pylons, gas canopies, rooftop units).
//
// What it adds:
// - box(x0, z0, x1, z1, r): the part of ring r inside a world box (town metres, z0 the north edge), so a footprint
//   can be cut into world-aligned parts without a frame.
// - monitors(): a row of gabled roof monitors / sawtooth bays over a flat part (the Colt plant).
// - houseParts(): a pitched residence or church hall from a few rectangles on its own axis (main block + wings),
//   each with walls, a gabled or hipped roof, sash windows and trim. For the large Prospect Ave houses.
// - entry(): a raised entrance parapet block (big-box stores) with a name on it.
import { makeSM, SM } from './town-smain-kit.js';

export const EA = {
  ...SM,
  stone: '#8d8478', stoneLight: '#a89e90', stoneWarm: '#9b8b77', slateRoof: '#4d4f56', shingleDark: '#4a4a50',
  tilt: '#cfc9bd', tiltDark: '#a7a196', blockGrey: '#bdb8ae', corrugated: '#8b9096', industrial: '#7d6f62',
  floorDecor: '#c62b33', hdOrange: '#f26a1b', bjRed: '#cf2030', aldiBlue: '#1f3b8c', aldiOrange: '#f39c1d',
  raymour: '#203a6a', dgYellow: '#f5d211', shellYellow: '#f7cf1b', shellRed: '#d4202a', starbucks: '#1e6b46',
  bofaRed: '#c41230', bofaNavy: '#012169', ihopBlue: '#1f4e9c', cumbRed: '#d7282f', planetPurple: '#5c2e91',
};

export function makeEA(ctx) {
  const K = makeSM(ctx), { THREE } = ctx;

  // the part of ring r inside the world box x0..x1, z0..z1 (open sides: +-1e5); null when empty
  const wbox = (x0, z0, x1, z1, r = K.ring) => K.clip(r, K.axes([0, 0], [1, 0]), x0 ?? -1e5, x1 ?? 1e5, -(z1 ?? 1e5), -(z0 ?? -1e5));

  // n gabled monitors over the rect (t0..t1, s0..s1) of frame F: ridges along s, from eave y0 to ridge y1, each with
  // a band of clerestory glass on its two end walls (seen from the front and back). Sits on a flat roof at y0.
  function monitors(F, t0, t1, s0, s1, y0, y1, n, { roof = EA.shingleDark, wall = EA.corrugated, glass = EA.glassBlue, gap = 0.6 } = {}) {
    const w = (t1 - t0) / n;
    for (let i = 0; i < n; i++) {
      const a = t0 + i * w + gap / 2, b = t0 + (i + 1) * w - gap / 2;
      const o = F.xz((a + b) / 2, s0);
      K.gable(o, F.v, F.u, s1 - s0, b - a, y0, y1, roof, wall, 0.15, [true, true]);
      for (const e of K.edges(K.rect(F, a, b, s0, s1))) if (e.len < (b - a) + 0.1 && e.len > 0.5) e.plane(e.len * 0.15, e.len * 0.85, y0 + 0.15, y0 + (y1 - y0) * 0.55, 0.03, glass);
    }
  }

  // A pitched building from parts [{ t0, t1, s0, s1, eave, ridge, roof: 'gable-t' | 'gable-s' | 'hip', wall, roofCol }]
  // on frame F. Walls get a water table, eave trim, corner boards and sash windows in `storeys` rows. front: outward
  // direction of the street side; the widest wall facing it gets a door and a small portico.
  function houseParts(F, parts, { wall = EA.white, roofCol = EA.slateRoof, trim = EA.white, storeys = 2, shutter = null, front = [1, 0],
    winW = 0.9, bay = 3.0, base = EA.stone, door = '#3b2b22', portico = true, chimneys = [] } = {}) {
    const rings = parts.map(p => K.rect(F, p.t0, p.t1, p.s0, p.s1));
    let best = null;
    parts.forEach((p, i) => {
      const r = rings[i], w = p.wall ?? wall, rc = p.roofCol ?? roofCol, eave = p.eave, ridge = p.ridge;
      K.prism(r, K.foot, eave, w);
      if (p.roof === 'hip') {
        const run = Math.min(p.t1 - p.t0, p.s1 - p.s0) / 2 + 0.4;
        K.hip(K.insetRing(r, -0.4), eave - 0.25, ridge, Math.min(run - 0.05, (ridge - eave) / Math.tan(0.6) + 0.4), rc);
      } else if (p.roof !== 'flat') {
        const alongT = p.roof === 'gable-t';
        const o = alongT ? F.xz(p.t0, (p.s0 + p.s1) / 2) : F.xz((p.t0 + p.t1) / 2, p.s0);
        K.gable(o, alongT ? F.u : F.v, alongT ? F.v : F.u, alongT ? p.t1 - p.t0 : p.s1 - p.s0, alongT ? p.s1 - p.s0 : p.t1 - p.t0, eave, ridge, rc, w, 0.4, [true, true]);
      } else K.cap(r, eave + 0.02, EA.membraneDark, 0.1);
      const others = rings.filter((q, j) => j !== i && parts[j].eave >= eave - 0.2);
      for (const e of K.outerEdges(r, others)) {
        if (e.len < 1.2) continue;
        e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.2, 0.07, p.base ?? base);
        e.box(-0.1, e.len + 0.1, eave - 0.3, eave, -0.2, 0.12, trim);
        if (e.len > 3) for (const s of [0.1, e.len - 0.1]) e.box(s - 0.12, s + 0.12, 0.6, eave - 0.3, -0.1, 0.05, trim);
        const n = p.storeys ?? storeys, fh = (eave - 0.6) / n;
        if (e.len > 2.2) e.bays(0.8, e.len - 0.8, bay, c => {
          for (let k = 0; k < n; k++) {
            const y0 = 0.6 + k * fh + 0.7, y1 = Math.min(y0 + 1.45, 0.6 + (k + 1) * fh - 0.35);
            if (y1 - y0 < 0.6) continue;
            K.colonialWin(e, c, winW, y0, y1, { casing: trim });
            if (shutter) for (const sd of [-1, 1]) e.box(c + sd * (winW / 2 + 0.3) - 0.2, c + sd * (winW / 2 + 0.3) + 0.2, y0 - 0.05, y1 + 0.05, 0, 0.07, shutter);
          }
        });
        const f = K.facing(e, front);
        if (f > 0.7 && (!best || e.len > best.len)) best = e;
      }
    });
    if (best) {
      const c = best.len / 2;
      best.box(c - 0.75, c + 0.75, 0.3, 2.75, -0.1, 0.12, trim);
      best.plane(c - 0.55, c + 0.55, 0.35, 2.55, 0.14, door);
      if (portico) {
        best.box(c - 1.4, c + 1.4, K.foot, 0.35, 0, 1.8, EA.concrete);
        for (const sd of [-1, 1]) best.box(c + sd * 1.15 - 0.11, c + sd * 1.15 + 0.11, 0.35, 2.95, 1.45, 1.67, trim);
        best.box(c - 1.4, c + 1.4, 2.95, 3.3, -0.05, 1.8, trim);
        const [ox, oz] = best.at(c, 0);
        K.gable([ox, oz], [best.nx, best.nz], [best.ux, best.uz], 1.8, 2.9, 3.3, 4.1, roofCol, trim, 0.1, [false, true]);
      }
    }
    for (const [x, z, y0, y1] of chimneys) K.chimney(x, z, y0, y1, 1.0, 1.4);
    return rings;
  }

  // a raised entrance block on edge frame E (s0..s1) standing proud by d, to height y, with a name and a dark glass
  // vestibule under it
  function entry(E, s0, s1, y, { d = 1.2, col = EA.white, name = '', textCol = EA.red, textH = 1.3, glassH = 3.2, band = null } = {}) {
    E.box(s0, s1, K.foot, y, -0.3, d, col);
    E.box(s0 - 0.15, s1 + 0.15, y - 0.35, y + 0.1, -0.3, d + 0.15, band ?? col);
    E.plane(s0 + 0.8, s1 - 0.8, 0.05, glassH, d + 0.06, EA.glassDark);   // (6 cm off the block: 2 cm z-fought)
    E.box(s0 + 0.6, s1 - 0.6, glassH, glassH + 0.25, d - 0.1, d + 0.6, EA.charcoal);
    if (name) K.text(E, (s0 + s1) / 2, glassH + 0.9, name, { h: textH, col: textCol, d: d + 0.06, w: s1 - s0 - 1.2 });
  }

  // the wall in list E nearest the world point (x, z) (within `reach` m of it) and the point's s along that wall
  function wallAt(E, x, z, reach = 6) {
    let best = null;
    for (const e of E) {
      const s = (x - e.ax) * e.ux + (z - e.az) * e.uz, d = Math.abs((x - e.ax) * e.nx + (z - e.az) * e.nz);
      if (s < -1 || s > e.len + 1 || d > reach) continue;
      if (!best || d < best.d) best = { e, s, d };
    }
    return best;
  }
  // entry() centred on the wall of E nearest (x, z), w wide (clamped to the wall)
  function entryAt(E, x, z, w, y, o = {}) {
    const hit = wallAt(E, x, z);
    if (!hit) return null;
    const s0 = Math.max(0.3, hit.s - w / 2), s1 = Math.min(hit.e.len - 0.3, hit.s + w / 2);
    if (s1 - s0 > 2) entry(hit.e, s0, s1, y, o);
    return hit;
  }

  // a cross on top of a gable or a wall (centred at x, z, from y), across direction ang
  const cross = (x, z, y, h = 2.2, ang = 0, col = EA.white) => { K.box(x, y, z, 0.18, h, 0.18, col, ang); K.box(x, y + h * 0.62, z, h * 0.55, 0.16, 0.16, col, ang); };

  return { ...K, K, EA, wbox, monitors, houseParts, entry, wallAt, entryAt, cross };
}
