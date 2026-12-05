// landmarks/center-e-kit.js: helpers for the stage-2 west blocks (center-e-*.js): the LaSalle Road back lots, west
// Farmington Avenue, Dale Street and the South Main / Ellsworth edge.
//
// Built on center-a-kit (which wraps blue-back-kit: edge frames, prisms, pitched roofs, one merged mesh on the shared
// material). Adds: shopfront runs with name boards, ribbon windows for the 1950s-80s office blocks, rooftop units,
// back doors, a flagpole. Colours are researched per building and noted in each builder file.
import { makeCenterKit, CA, board, letters } from './center-a-kit.js';
export { CA, board, letters };
export { windows } from './blue-back-kit.js';

export const CE = {
  brick: '#9a4e3c', brickDark: '#6e3a30', brickBrown: '#5a3a30', brickBuff: '#c9a878',
  stucco: '#d9c9a8', stuccoBand: '#5b4636', paintGrey: '#c9cbc8', paintWhite: '#e9e6de', clap: '#ebe7dc',
  stone: '#d6ccb6', coping: '#cfc6b4', roof: '#6c686b', roofLight: '#b7b3ab', roofDark: '#4e4b4f', shingle: '#56535a',
  glass: '#3a4352', glassUp: '#52607a', curtain: '#2f3d52', mullion: '#c8ccd0',
  dark: '#2c2b2f', frame: '#e9e4da', canopy: '#3a3b3f', unit: '#9c9a96', door: '#4a4f55',
};

// The minimum-area rectangle round a ring of [x, z] (tried along every edge direction), shrunk by `shrink` m, as
// [A, B, C, D] with A-B along the long side. Houses with small jogs get their walls and roof from this.
export function obb(ring, shrink = 0) {
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 1e-6) continue;
    const ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l;
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const r of ring) { const a = r[0] * ux + r[1] * uz, b = -r[0] * uz + r[1] * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
    const A = (a1 - a0) * (b1 - b0);
    if (!best || A < best.A) best = { A, ux, uz, a0: a0 + shrink, a1: a1 - shrink, b0: b0 + shrink, b1: b1 - shrink };
  }
  const { ux, uz, a0, a1, b0, b1 } = best, P = (a, b) => [a * ux - b * uz, a * uz + b * ux];
  return (a1 - a0) >= (b1 - b0) ? [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)] : [P(a1, b0), P(a1, b1), P(a0, b1), P(a0, b0)];
}

// A run of shopfronts on edge frame e between s0 and s1: piers, glass with a transom, a name board per shop (painted
// panel + a lettering impression), optional fabric awning or a flat metal canopy. list = [{sign, text, awn, door}].
export function shopRun(e, s0, s1, list, { SH = 4.0, pier = CA.white, frame = CE.dark, foot = -0.6, canopy = null,
  base = CE.stone, boardH = 0.7 } = {}) {
  e.box(s0 - 0.1, s1 + 0.1, foot, 0.4, -0.3, 0.12, base);
  const w = (s1 - s0) / list.length;
  list.forEach((sh, i) => {
    const a = s0 + i * w + 0.35, b = s0 + (i + 1) * w - 0.35;
    e.plane(a, b, 0.4, SH - 1.2, 0.05, CE.glass);
    e.box(a, b, SH - 1.2, SH - 1.06, 0, 0.11, frame);
    e.plane(a, b, SH - 1.06, SH - boardH - 0.15, 0.05, CE.glassUp);
    const n = Math.max(2, Math.round((b - a) / 1.7));
    for (let k = 1; k < n; k++) { const s = a + (b - a) * k / n; e.box(s - 0.05, s + 0.05, 0.4, SH - boardH - 0.15, 0, 0.09, frame); }
    const dl = sh.door === 'r' ? b - 1.25 : a + 0.15;
    e.plane(dl, dl + 1.1, 0.0, 2.4, 0.07, sh.doorCol || '#3c4048');
    if (sh.sign !== null) {
      board(e, a + 0.15, b - 0.15, SH - boardH - 0.05, SH - 0.08, 0.1, sh.sign || CA.signDark, sh.border ?? frame);
      letters(e, a + 0.5, b - 0.5, SH - boardH + 0.12, SH - 0.28, 0.16, sh.text || CA.cream);
    }
    if (sh.awn) {
      e.box(a, b, SH - boardH - 0.35, SH - boardH - 0.2, 0, 1.3, sh.awn, 0.45);
      e.box(a, b, SH - boardH - 0.85, SH - boardH - 0.35, 1.18, 1.26, sh.awn);
    }
  });
  for (let i = 0; i <= list.length; i++) { const s = s0 + i * w; e.box(s - 0.35, s + 0.35, 0, SH, -0.2, 0.18, pier); }
  if (canopy) { e.box(s0 - 0.1, s1 + 0.1, SH + 0.05, SH + 0.25, 0, 1.7, canopy); e.box(s0 - 0.1, s1 + 0.1, SH - 0.15, SH + 0.05, 1.55, 1.7, canopy); }
}

// A continuous ribbon window from s0 to s1, y0..y1, with mullions every `bay` m.
export function ribbon(e, s0, s1, y0, y1, { bay = 1.6, glass = CE.glassUp, frame = CE.dark, d = 0.05, sill = null } = {}) {
  e.plane(s0, s1, y0, y1, d, glass);
  const n = Math.max(1, Math.round((s1 - s0) / bay));
  for (let k = 0; k <= n; k++) { const s = s0 + (s1 - s0) * k / n; e.box(s - 0.05, s + 0.05, y0, y1, 0, d + 0.06, frame); }
  e.box(s0, s1, y0 - 0.06, y0, 0, d + 0.06, frame); e.box(s0, s1, y1, y1 + 0.06, 0, d + 0.06, frame);
  if (sill) e.box(s0 - 0.1, s1 + 0.1, y0 - 0.2, y0 - 0.06, -0.1, d + 0.16, sill);
}

// Plain service side: coping + a back door or two + a few small windows.
export function backFace(e, H, { coping = CE.coping, doors = 1, win = null, y0 = 1.2, y1 = 2.4 } = {}) {
  e.box(-0.15, e.len + 0.15, H - 0.3, H + 0.12, -0.3, 0.2, coping);
  if (e.len < 4) return;
  for (let i = 0; i < doors; i++) { const s = e.len * (i + 1) / (doors + 1); e.plane(s - 0.5, s + 0.5, 0, 2.2, 0.05, CE.door); e.box(s - 0.6, s + 0.6, 2.2, 2.32, 0, 0.12, CE.dark); }
  if (win) for (let s = 2.5; s < e.len - 2; s += win) { if (doors && Math.abs(s - e.len / 2) < 1.2) continue; e.plane(s - 0.5, s + 0.5, y0, y1, 0.04, CE.glassUp); }
}

// Rooftop units at local fractions of a quad [A, B, C, D] (A-B along one side), sitting on y.
export function units(kit, Q, y, list, col = CE.unit) {
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const ang = Math.atan2(Q[1][1] - Q[0][1], Q[1][0] - Q[0][0]);
  for (const [u, v, w = 2, d = 1.4, h = 1.2] of list) {
    const p = lerp(lerp(Q[0], Q[1], u), lerp(Q[3], Q[2], u), v);
    kit.box(p[0], y, p[1], w, h, d, col, -ang);
  }
}

// A flagpole with a flag (flat colour panel) at world x, z standing on y.
export function flagpole(kit, x, z, y, H = 9, flag = '#2f4a7a') {
  kit.cyl(x, z, 0.09, 0.05, y, y + H, '#d9d9d4', 6);
  kit.box(x + 0.85, y + H - 1.2, z, 1.6, 1.0, 0.04, flag);
}
