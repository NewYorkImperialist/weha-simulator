// landmarks/town-parks2-kit.js: helpers shared by the town-parks2-*.js builders (the town's own parks on the town
// route: Westmoor Park's farm and education centre, the pool bathhouses and clubhouse at Beachland and Fernridge,
// Wolcott Park, the Elizabeth Park service yard). Builds on town-park-kit.js (makePK: glass houses, hedges, benches)
// and through it the USJ / farm / Bishops kits (gableBlock, hipBlock, leanTo, win, xbrace, frameOf, text, sign).
//
// What it adds (all cheap: boxes and planes merged into the one landmark mesh):
// - battens(): board-and-batten strips on a wall; corners(): white corner boards and an eave fascia.
// - barnDoor(): a white-framed X-braced barn door (sliding or hinged); loft(): a small loft door near a gable peak.
// - ventCupola(): the square louvred barn cupola with a pyramid roof and a weathervane rod.
// - solar(): a strip of PV panels laid on one slope of a gable (gable given as gableBlock's frame + extents).
// - fence(): post-and-rail (or board) fence along a polyline of town points, posts on the ground.
// - pavilion(): an open picnic shelter (slab, posts, beams, gable roof) with picnic tables under it.
// - picnic(): one picnic table; cow(), sheep(), goat(): a few blocky farm animals for the pens.
// - shutters(): a pair of shutters beside a window.
import { makePK, PK } from './town-park-kit.js';

export const P2 = {
  ...PK,
  barnRed: '#8c3226', barnRedDark: '#6e271e', barnTrim: '#eeeae0', barnRoof: '#5e5652', barnRoofBrown: '#6a5a52',
  stain: '#7a5b45', stainDark: '#5a4333', woodTan: '#a88b69', block: '#d6cebf', blockTan: '#cbbb9e', blockGrey: '#b9b5ad',
  shutter: '#2b302d', greenTrim: '#3d5a46', chain: '#8e9294', post: '#6b5a48', rail: '#8a7560', pv: '#28344a', pvFrame: '#b8bcc0',
  cowBrown: '#6b4630', cowBlack: '#262422', cowWhite: '#ece8e0', wool: '#e4ddcc', goat: '#c8b9a0', hoof: '#2a2522',
  table: '#7b6146', slab: '#c3bdb1',
};

export function makeP2(ctx) {
  const K = makePK(ctx), { THREE } = ctx;

  // vertical battens every `step` metres on edge frame E between y0..y1 (s0..s1 along the edge)
  function battens(E, y0, y1, { step = 0.6, col = P2.barnRedDark, s0 = 0.15, s1 = E.len - 0.15 } = {}) {
    for (let s = s0 + step / 2; s < s1; s += step) E.box(s - 0.03, s + 0.03, y0, y1, 0, 0.035, col);
  }
  // white corner boards at both ends of E and a fascia band under the eave (y)
  function corners(E, y, { col = P2.barnTrim, base = 0, fascia = true } = {}) {
    E.box(-0.08, 0.16, base, y, -0.1, 0.07, col); E.box(E.len - 0.16, E.len + 0.08, base, y, -0.1, 0.07, col);
    if (fascia) E.box(-0.1, E.len + 0.1, y - 0.25, y, -0.1, 0.07, col);
  }
  // a barn door centred at s = c on E: dark boards, a white frame, a white X (two leaves: two Xs)
  function barnDoor(E, c, w, h, { col = P2.barnRed, trim = P2.barnTrim, leaves = w > 2.6 ? 2 : 1, d = 0.04, track = false } = {}) {
    E.plane(c - w / 2, c + w / 2, 0.02, h, d + 0.02, col);
    E.box(c - w / 2 - 0.1, c - w / 2 + 0.06, 0, h + 0.06, d, d + 0.08, trim);
    E.box(c + w / 2 - 0.06, c + w / 2 + 0.1, 0, h + 0.06, d, d + 0.08, trim);
    E.box(c - w / 2 - 0.1, c + w / 2 + 0.1, h - 0.06, h + 0.1, d, d + 0.08, trim);
    const lw = w / leaves;
    for (let i = 0; i < leaves; i++) {
      const a = c - w / 2 + i * lw;
      if (leaves > 1 && i) E.box(a - 0.05, a + 0.05, 0, h, d, d + 0.08, trim);
      E.box(a, a + lw, h / 2 - 0.05, h / 2 + 0.05, d, d + 0.07, trim);
      K.xbrace(E, a + 0.08, a + lw - 0.08, 0.1, h / 2 - 0.05, d + 0.06, trim, 0.1);
      K.xbrace(E, a + 0.08, a + lw - 0.08, h / 2 + 0.05, h - 0.08, d + 0.06, trim, 0.1);
    }
    if (track) E.box(c - w - 0.2, c + w / 2 + 0.3, h + 0.12, h + 0.25, d, d + 0.14, P2.charcoal);
  }
  // a small loft door (or window) near a gable's peak: centre s = c, bottom y
  function loft(E, c, y, w = 1.2, h = 1.3, { col = P2.barnRedDark, trim = P2.barnTrim } = {}) {
    E.plane(c - w / 2, c + w / 2, y, y + h, 0.05, col);
    E.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y - 0.1, y, 0, 0.1, trim); E.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y + h, y + h + 0.1, 0, 0.1, trim);
    E.box(c - w / 2 - 0.1, c - w / 2, y, y + h, 0, 0.1, trim); E.box(c + w / 2, c + w / 2 + 0.1, y, y + h, 0, 0.1, trim);
    K.xbrace(E, c - w / 2 + 0.05, c + w / 2 - 0.05, y + 0.05, y + h - 0.05, 0.07, trim, 0.08);
  }
  // square louvred cupola on a ridge at (x, z), base sitting at y (the ridge), half width s, turned by ang
  function ventCupola(x, z, y, s, { ang = 0, wall = P2.barnTrim, roof = P2.barnRoof, louvre = '#4a4542', h = 1.2, vane = true } = {}) {
    K.box(x, y - 0.6, z, s * 2, h + 0.6, s * 2, wall, ang);
    const c = Math.cos(ang), sn = Math.sin(ang);
    for (const [dx, dz, w, d] of [[s + 0.01, 0, 0.04, s * 1.3], [-s - 0.01, 0, 0.04, s * 1.3], [0, s + 0.01, s * 1.3, 0.04], [0, -s - 0.01, s * 1.3, 0.04]]) {
      K.box(x + dx * c + dz * sn, y + 0.2, z - dx * sn + dz * c, w, h - 0.45, d, louvre, ang);
    }
    K.box(x, y + h, z, s * 2 + 0.3, 0.12, s * 2 + 0.3, wall, ang);
    K.pyramid(x, z, s + 0.25, y + h + 0.12, y + h + 0.12 + s * 1.3, roof, ang);
    if (vane) {
      const yt = y + h + 0.12 + s * 1.3;
      K.cyl(x, z, 0.03, 0.03, yt - 0.1, yt + 1.0, P2.charcoal, 4);
      K.box(x, yt + 0.6, z, 0.7, 0.04, 0.04, P2.charcoal, ang); K.box(x, yt + 0.6, z, 0.04, 0.04, 0.7, P2.charcoal, ang);
      K.box(x, yt + 0.8, z, 0.6, 0.22, 0.03, P2.charcoal, ang + 0.6);
    }
  }
  // PV panels on one slope of a gable over rect t0..t1, s0..s1 of F (ridge along t, mid s), side sd = +1 (s1 side) or
  // -1 (s0 side), between ta..tb along the ridge, from fraction f0 to f1 of the slope (0 = eave, 1 = ridge)
  function solar(F, s0, s1, eave, ridge, sd, ta, tb, { f0 = 0.12, f1 = 0.9, rows = 2 } = {}) {
    const sm = (s0 + s1) / 2, h = (s1 - s0) / 2, up = 0.1;
    const at = (t, f) => { const s = sm + sd * h * (1 - f); const [x, z] = F.xz(t, s); return [x, eave + (ridge - eave) * f + up, z]; };
    const n = [F.v[0] * sd, 1.6, F.v[1] * sd];
    K.quad(at(ta - 0.05, f0 - 0.02), at(tb + 0.05, f0 - 0.02), at(tb + 0.05, f1 + 0.02), at(ta - 0.05, f1 + 0.02), P2.pvFrame, n);
    const lift = p => [p[0], p[1] + 0.02, p[2]];
    for (let r = 0; r < rows; r++) {
      const a = f0 + (f1 - f0) * r / rows + 0.01, b = f0 + (f1 - f0) * (r + 1) / rows - 0.01;
      const m = Math.max(1, Math.round((tb - ta) / 1.05));
      for (let i = 0; i < m; i++) {
        const t0 = ta + (tb - ta) * i / m + 0.02, t1 = ta + (tb - ta) * (i + 1) / m - 0.02;
        K.quad(lift(at(t0, a)), lift(at(t1, a)), lift(at(t1, b)), lift(at(t0, b)), P2.pv, n);
      }
    }
  }
  // post-and-rail fence along polyline P ([[x, z], ...], town metres): posts every `step`, `rails` rails up to h
  function fence(P, { h = 1.25, step = 2.5, rails = 3, post = P2.post, rail = P2.rail, board = false } = {}) {
    for (let i = 0; i + 1 < P.length; i++) {
      const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az);
      if (L < 0.2) continue;
      const n = Math.max(1, Math.round(L / step)), ry = -Math.atan2(bz - az, bx - ax);
      for (let k = 0; k <= n; k++) {
        if (k === n && i + 2 < P.length) continue;                       // the next segment draws the shared post
        const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n;
        K.box(x, K.gy(x, z) - 0.3, z, 0.13, h + 0.4, 0.13, post, ry);
      }
      for (let k = 0; k < n; k++) {                                       // rails per bay, following the ground
        const x0 = ax + (bx - ax) * k / n, z0 = az + (bz - az) * k / n, x1 = ax + (bx - ax) * (k + 1) / n, z1 = az + (bz - az) * (k + 1) / n;
        const g0 = K.gy(x0, z0), g1 = K.gy(x1, z1), bl = L / n, tilt = Math.atan2(g1 - g0, bl);
        for (let r = 0; r < rails; r++) {
          const y = h * (r + 1) / rails - 0.08, hh = board ? 0.16 : 0.08;
          const g = new THREE.BoxGeometry(bl, hh, 0.05).rotateZ(tilt).rotateY(ry).translate((x0 + x1) / 2, (g0 + g1) / 2 + y, (z0 + z1) / 2);
          K.add(g, rail);
        }
      }
    }
  }
  // one picnic table at (x, z), long axis along ang (radians, [cos, sin] in x/z)
  function picnic(x, z, ang, { col = P2.table } = {}) {
    const y = K.gy(x, z), ry = -ang, px = -Math.sin(ang), pz = Math.cos(ang);
    K.box(x, y + 0.72, z, 1.9, 0.06, 0.8, col, ry);
    for (const sd of [-1, 1]) {
      K.box(x + px * sd * 0.72, y + 0.43, z + pz * sd * 0.72, 1.9, 0.05, 0.28, col, ry);
      const cx = Math.cos(ang) * 0.7 * sd, cz = Math.sin(ang) * 0.7 * sd;
      K.box(x + cx, y - 0.1, z + cz, 0.08, 0.84, 1.7, col, ry);
    }
  }
  // an open picnic shelter on rect t0..t1, s0..s1 of F, ridge along t: slab, posts every ~3.5 m round the edge,
  // beams, gable roof (gable triangles left open over a white tie beam), picnic tables underneath
  function pavilion(F, t0, t1, s0, s1, eave, ridge, { roof = P2.barnRoof, post = P2.barnTrim, beam = P2.stain, tables = true, along = 't', slab = P2.slab } = {}) {
    const r = K.rect(F, t0, t1, s0, s1);
    K.prism(r, K.foot, 0.15, slab);
    const alongT = along === 't', L = alongT ? t1 - t0 : s1 - s0, W = alongT ? s1 - s0 : t1 - t0;
    const nL = Math.max(1, Math.round(L / 3.6)), ins = 0.35;
    for (let i = 0; i <= nL; i++) for (const sd of [0, 1]) {
      const a = (alongT ? t0 : s0) + ins + (L - 2 * ins) * i / nL, b = sd ? (alongT ? s1 : t1) - ins : (alongT ? s0 : t0) + ins;
      const [x, z] = alongT ? F.xz(a, b) : F.xz(b, a);
      K.box(x, 0.1, z, 0.25, eave - 0.1, 0.25, post, Math.atan2(-F.u[1], F.u[0]));
    }
    // beams along the eaves and tie beams across at each post line
    for (const e of K.edges(r)) e.box(-0.1, e.len + 0.1, eave - 0.35, eave, -0.45, -0.2, beam);
    const o = alongT ? F.xz(t0, (s0 + s1) / 2) : F.xz((t0 + t1) / 2, s0);
    const u = alongT ? F.u : F.v, v = alongT ? F.v : F.u;
    for (let i = 0; i <= nL; i++) {
      const a = ins + (L - 2 * ins) * i / nL, [x, z] = [o[0] + u[0] * a, o[1] + u[1] * a];
      K.box(x, eave - 0.3, z, 0.2, 0.25, W - 0.3, beam, Math.atan2(-u[1], u[0]));
    }
    K.gable(o, u, v, L, W, eave, ridge, roof, P2.stainDark, 0.45, [true, true]);
    if (tables) {
      const n = Math.max(1, Math.round((L - 1) / 3.0)), ang = Math.atan2(v[1], v[0]);
      for (let i = 0; i < n; i++) for (const k of W > 7 ? [-1, 1] : [0]) {
        const a = (i + 0.5) * L / n, b = k * W / 4, x = o[0] + u[0] * a + v[0] * b, z = o[1] + u[1] * a + v[1] * b;
        picnic(x, z, ang);
      }
    }
    return r;
  }
  // blocky animals standing at (x, z), facing ang (radians, x/z)
  function quad4(x, z, ang, { L, H, W, legH, body, head, legs = P2.hoof, headL = 0.45, headH = 0.4, neck = 0.15 }) {
    const y = K.gy(x, z), ry = -ang, ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz, vz = ux;
    K.box(x, y + legH, z, L, H, W, body, ry);
    K.box(x + ux * (L / 2 + headL * 0.35), y + legH + H - headH * 0.6 + neck, z + uz * (L / 2 + headL * 0.35), headL, headH, W * 0.55, head, ry);
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const lx = x + ux * a * (L / 2 - 0.12) + vx * b * (W / 2 - 0.08), lz = z + uz * a * (L / 2 - 0.12) + vz * b * (W / 2 - 0.08);
      K.box(lx, y - 0.05, lz, 0.1, legH + 0.08, 0.1, legs, ry);
    }
  }
  const cow = (x, z, ang, { spots = true, col = P2.cowBrown } = {}) => {
    quad4(x, z, ang, { L: 1.9, H: 0.75, W: 0.7, legH: 0.7, body: col, head: col, headL: 0.5, headH: 0.42, legs: col });
    if (spots) { const y = K.gy(x, z); K.box(x - Math.cos(ang) * 0.2, y + 1.05, z - Math.sin(ang) * 0.2, 0.7, 0.42, 0.72, P2.cowWhite, -ang); }
  };
  const sheep = (x, z, ang) => quad4(x, z, ang, { L: 1.0, H: 0.5, W: 0.55, legH: 0.38, body: P2.wool, head: P2.cowBlack, headL: 0.28, headH: 0.26, neck: 0.2 });
  const goat = (x, z, ang, col = P2.goat) => quad4(x, z, ang, { L: 0.9, H: 0.42, W: 0.35, legH: 0.5, body: col, head: col, headL: 0.26, headH: 0.24, neck: 0.3 });
  // a pair of shutters beside a window centred at c (width w, glass y0..y1) on E
  function shutters(E, c, w, y0, y1, col = P2.shutter) {
    for (const sd of [-1, 1]) E.box(c + sd * (w / 2 + 0.38) - 0.22, c + sd * (w / 2 + 0.38) + 0.22, y0 - 0.12, y1 + 0.12, 0, 0.08, col);
  }

  return { ...K, PK2: P2, battens, corners, barnDoor, loft, ventCupola, solar, fence, picnic, pavilion, cow, sheep, goat, shutters };
}
