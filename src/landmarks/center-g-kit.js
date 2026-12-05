// landmarks/center-g-kit.js: helpers shared by the center-g-*.js builders (stage 2 east and south: Raymond Rd,
// Isham Rd, Memorial Rd, the police HQ, South Main south of Blue Back). Builds on center-d-kit.js (makeCD: absolute
// LiDAR heights via Y(), outerEdges, gable, sash) and blue-back-kit.js (facade vocabulary).
//
// What it adds:
// - clip(): cut a footprint into massing parts along the building's own axes (LiDAR roof steps run across the long
//   axis, so a part is "the footprint between t0 and t1 along the axis, s0..s1 across it").
// - flat(): a flat-roofed part with a coping and a dark membrane cap.
// - house(): a painted clapboard house (side or front gable) at LiDAR eave / ridge heights.
import { makeCD } from './center-d-kit.js';

export const CG = {
  brick: '#a24a37', brickDark: '#7e3b30', brickOrange: '#b0583c',
  stone: '#e4d9c3', white: '#eee8dc', trim: '#f2eee6',
  glass: '#3b4656', glassUp: '#4f5e72', glassTint: '#3e4a4a',
  roof: '#4c4b51', roofLight: '#8d8b88', slate: '#5d5f66', shingle: '#4a4847',
  dark: '#2e2d31', door: '#5a3a2c', sign: '#2d3b58', concrete: '#bdb6aa', deck: '#a59f95',
};

export function makeCG(ctx) {
  const K = makeCD(ctx), { THREE } = ctx;

  // Axis frame from point o along direction a (unit-normalised); s is across (a rotated -90 deg: right of a, looking
  // along a with +z south... whichever: it is consistent, callers measure s with the same frame).
  function axes(o, a) {
    const l = Math.hypot(a[0], a[1]), u = [a[0] / l, a[1] / l], v = [u[1], -u[0]];
    const ts = p => [(p[0] - o[0]) * u[0] + (p[1] - o[1]) * u[1], (p[0] - o[0]) * v[0] + (p[1] - o[1]) * v[1]];
    const xz = (t, s) => [o[0] + u[0] * t + v[0] * s, o[1] + u[1] * t + v[1] * s];
    return { o, u, v, ts, xz };
  }
  // Sutherland-Hodgman: the part of ring r with t0 <= t <= t1 and s0 <= s <= s1 in frame F
  function clip(r, F, t0 = -1e4, t1 = 1e4, s0 = -1e4, s1 = 1e4) {
    let P = r.map(p => F.ts(p));
    const cut = (P, k, lim, keepAbove) => {
      const out = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length], ina = keepAbove ? a[k] >= lim : a[k] <= lim, inb = keepAbove ? b[k] >= lim : b[k] <= lim;
        if (ina) out.push(a);
        if (ina !== inb) { const f = (lim - a[k]) / (b[k] - a[k]); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
      }
      return out;
    };
    P = cut(P, 0, t0, true); if (P.length) P = cut(P, 0, t1, false); if (P.length) P = cut(P, 1, s0, true); if (P.length) P = cut(P, 1, s1, false);
    // drop near-duplicate points
    const Q = [];
    for (const p of P) { const q = Q[Q.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05) Q.push(p); }
    if (Q.length > 2 && Math.hypot(Q[0][0] - Q[Q.length - 1][0], Q[0][1] - Q[Q.length - 1][1]) < 0.05) Q.pop();
    return Q.length > 2 ? pos(Q.map(([t, s]) => F.xz(t, s))) : null;
  }
  // a rectangle in frame F
  // rings must have positive signed area (the footprints' convention): edge frames then face outward and their flat
  // panels (glass, signs) are front-facing; a ring wound the other way would mirror every frame
  const area2 = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a; };
  const pos = r => (r && area2(r) < 0 ? r.slice().reverse() : r);
  const rect = (F, t0, t1, s0, s1) => pos([F.xz(t0, s0), F.xz(t1, s0), F.xz(t1, s1), F.xz(t0, s1)]);

  // A flat-roofed part: walls from foot to y (kit y), a coping band, a dark cap just under the coping top.
  function flat(r, y, wall, { cap = CG.roof, coping = CG.stone, cop = 0.35, proj = 0.12, others = [] } = {}) {
    K.prism(r, K.foot, y, wall);
    K.cap(r, y + 0.02, cap, 0.25);
    const E = K.outerEdges(r, others);
    for (const e of E) e.box(-proj, e.len + proj, y - cop, y + 0.12, -0.3, proj, coping);
    return E;
  }

  // A painted clapboard house on ring r (4+ points, roughly a rectangle): eave and ridge are kit y.
  // ridgeDir: [x, z] the ridge runs closest to; frontDir: [x, z] the street side (outward normal) for door and porch.
  function house(r, { eave, ridge, wall = '#e8e3d6', roof = CG.shingle, trim = CG.trim, shutter = '#25302a', ridgeDir = null, frontDir = [1, 0],
    storeys = 2, door = '#3a2e2a', porch = true, chimney = true, ov = 0.45 } = {}) {
    // fit a rectangle: the longest edge gives the axis
    let best = 0, bi = 0;
    for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > best) { best = l; bi = i; } }
    const p0 = r[bi], p1 = r[(bi + 1) % r.length];
    const F = axes(p0, [p1[0] - p0[0], p1[1] - p0[1]]);
    let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
    for (const p of r) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
    const box = rect(F, t0, t1, s0, s1);
    K.prism(box, K.foot, eave, wall);
    const L = t1 - t0, W = s1 - s0;
    const along = !ridgeDir || Math.abs(ridgeDir[0] * F.u[0] + ridgeDir[1] * F.u[1]) >= Math.abs(ridgeDir[0] * F.v[0] + ridgeDir[1] * F.v[1]);
    const o = along ? F.xz(t0, (s0 + s1) / 2) : F.xz((t0 + t1) / 2, s0);
    const u = along ? F.u : F.v, v = along ? F.v : F.u;
    const RL = along ? L : W, RW = along ? W : L;
    K.gable(o, u, v, RL, RW, eave, ridge, roof, wall, ov);
    const E = K.edges(box);
    const front = E.reduce((b, e, i) => (e.nx * frontDir[0] + e.nz * frontDir[1] > E[b].nx * frontDir[0] + E[b].nz * frontDir[1] ? i : b), 0);
    E.forEach((e, i) => {
      // foundation, corner boards, frieze under the eave
      e.box(-0.05, e.len + 0.05, K.foot, 0.55, -0.2, 0.06, '#8f857a');
      e.box(-0.08, 0.14, 0.5, eave, -0.2, 0.06, trim); e.box(e.len - 0.14, e.len + 0.08, 0.5, eave, -0.2, 0.06, trim);
      e.box(0, e.len, eave - 0.35, eave, -0.2, 0.05, trim);
      const isFront = i === front, sh = (eave - 0.6) / storeys;
      const n = Math.max(1, Math.round(e.len / 3.2));
      for (let k = 0; k < storeys; k++) {
        const y0 = 0.6 + k * sh + 0.75, y1 = y0 + Math.min(1.5, sh - 1.1);
        for (let j = 0; j < n; j++) {
          const c = e.len * (j + 0.5) / n;
          if (isFront && k === 0 && j === Math.floor(n / 2)) continue; // the door goes here
          K.sash(e, c, 0.85, y0, y1, { frame: trim, d: 0.02, head: false });
          if (shutter && (isFront || e.len > 6)) for (const sd of [-1, 1]) e.box(c + sd * 0.72 - 0.2, c + sd * 0.72 + 0.2, y0 - 0.05, y1 + 0.05, 0, 0.07, shutter);
        }
      }
      if (isFront) {
        const c = e.len * (Math.floor(n / 2) + 0.5) / n;
        e.box(c - 0.75, c + 0.75, 0.5, 2.85, -0.1, 0.06, trim);
        e.plane(c - 0.5, c + 0.5, 0.55, 2.6, 0.08, door);
        if (porch) {          // small entry portico: slab, two posts, a little gable-front roof
          e.box(c - 1.3, c + 1.3, K.foot, 0.5, 0, 1.6, '#b9b1a5');
          for (const sd of [-1, 1]) e.box(c + sd * 1.05 - 0.09, c + sd * 1.05 + 0.09, 0.5, 2.9, 1.3, 1.48, trim);
          e.box(c - 1.3, c + 1.3, 2.9, 3.15, 0, 1.6, trim);
          e.box(c - 1.4, c + 1.4, 3.15, 3.3, -0.05, 1.7, roof, -0.25);
        }
      }
    });
    if (chimney) { const [cx, cz] = F.xz(t0 + L * 0.82, s0 + W * 0.5); K.box(cx, eave, cz, 0.7, ridge - eave + 0.9, 0.9, '#8a4a3a'); }
    return { F, t0, t1, s0, s1, E, box };
  }

  // An X brace (two crossed thin bars) in edge frame E filling s0..s1, y0..y1 at depth d: 4 triangles.
  function xbrace(E, s0, s1, y0, y1, d, col, t = 0.09) {
    const w = s1 - s0, h = y1 - y0, L = Math.hypot(w, h), a = Math.atan2(h, w), cs = (s0 + s1) / 2, cy = (y0 + y1) / 2;
    for (const sg of [1, -1]) {
      const g = new THREE.PlaneGeometry(L, t).rotateZ(sg * a);
      // edge-frame place(): local x runs against s, so mirror the angle by building it at -s
      K.add(g.translate(-cs, cy, d + (sg > 0 ? 0 : 0.01)).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az)), col);
    }
  }

  return { ...K, K, CG, axes, clip, rect, pos, flat, house, xbrace };
}
