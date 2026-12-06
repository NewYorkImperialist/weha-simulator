// landmarks/town-usj-kit.js: helpers shared by the town-usj-*.js and town-nmain-*.js builders (University of Saint
// Joseph on Asylum Ave, the American School for the Deaf and the churches on North Main St). Builds on
// town-farm-kit.js (makeFA: gable / hip blocks, Gothic and classical bits) and through it town-bishops-kit.js (makeBC).
//
// The campus halls are 1930s-60s Colonial Revival: red brick, limestone (cast-stone) trim, slate hipped roofs, white
// sash windows. What this kit adds:
// - frame(cx, cz): a world-aligned frame at (cx, cz) (t = east, s = north) so parts are given as world boxes
//   (box()/rect() take x0, z0, x1, z1 in town metres, z0 the north edge). Center-bbox builders pass W (anchor()).
// - win() / winRows(): light sash windows (a white surround, glass, a muntin cross: 8 triangles each), so a long
//   four-storey hall stays within budget.
// - hall(): a walled part with a slate hip (or flat) roof, limestone base and cornice, quoin strips, window rows.
// - pediment(), portico(), cupola(), dormers(), chimney(): the Colonial Revival vocabulary.
import { makeFA, FA } from './town-farm-kit.js';

export const UJ = {
  ...FA,
  brick: '#9b4c39', brickDark: '#7e3b2e', brickRose: '#a65a44', brickPale: '#b8705a',
  lime: '#d8cfbc', limeShade: '#c6bca7', white: '#efede6', cream: '#e6dcc6',
  slate: '#4f5258', slateLight: '#6a6c71', slateWarm: '#5a5658', copperGreen: '#6f9a86', gold: '#c9a443',
  glass: '#39434f', glassDark: '#2a313a', glassBlue: '#56697d', door: '#4a3226', green: '#2f5b48',
  panel: '#cfc8b8', panelGrey: '#a9aaa8', metal: '#d9dbd9', yellow: '#e2b326', navy: '#26385a',
  membrane: '#d9d9d6', membraneDark: '#7c7c80', clap: '#f2f0ea', shingleRose: '#a8888c',
};

export function makeUJ(ctx) {
  const K = makeFA(ctx), { THREE } = ctx;
  const up = [0, 1, 0];

  // world-aligned frame at (cx, cz) through map W (identity on the town route; anchor() for Center-bbox rings)
  function frame(cx, cz, W = (x, z) => [x, z]) {
    const o = W(cx, cz), F = K.axes(o, [1, 0]);           // t = east (x - cx), s = north (cz - z)
    const box = (x0, z0, x1, z1, r = K.ring) => K.clip(r, F, x0 - cx, x1 - cx, cz - z1, cz - z0);
    const rect = (x0, z0, x1, z1) => K.rect(F, x0 - cx, x1 - cx, cz - z1, cz - z0);
    const P = (x, z) => W(x, z);
    return { F, box, rect, P };
  }

  // ---- windows. E edge frame, centre s = c, width w, glass y0..y1, d = wall offset
  function win(E, c, w, y0, y1, { d = 0, frame = UJ.white, glass = UJ.glass, muntin = true, sill = false } = {}) {
    // layers >= 5 cm apart (surround 5 cm off the wall, glass 6 cm off the surround, muntins 5 cm off the glass): at town
    // coordinates 1.5-2 cm layers fought from ~30 m (the glass 2 cm off the surround, then the surround 2 cm off the brick)
    E.plane(c - w / 2 - 0.14, c + w / 2 + 0.14, y0 - 0.16, y1 + 0.16, d + 0.05, frame);
    E.plane(c - w / 2, c + w / 2, y0, y1, d + 0.11, glass);
    if (muntin) { E.plane(c - 0.04, c + 0.04, y0, y1, d + 0.16, frame); const ym = y0 + (y1 - y0) * 0.55; E.plane(c - w / 2, c + w / 2, ym - 0.04, ym + 0.04, d + 0.16, frame); }
    if (sill) E.box(c - w / 2 - 0.2, c + w / 2 + 0.2, y0 - 0.3, y0 - 0.12, -0.1, d + 0.14, UJ.lime);
  }
  // rows of windows: storeys [[y0, y1], ...]; skip(i, k, n) -> true leaves a bay blank
  function winRows(E, s0, s1, storeys, { bay = 3.2, w = 1.3, skip = null, ...o } = {}) {
    if (s1 - s0 < bay * 0.6) return;
    E.bays(s0, s1, bay, (c, bw, i, n) => storeys.forEach(([y0, y1], k) => { if (!(skip && skip(i, k, n))) win(E, c, w, y0, y1, o); }));
  }
  // storey bands for n storeys between y = base and y = top: glass from 0.9 m above each floor, 1.0 m below the next
  const storeys = (n, top, base = 0, { sill = 0.85, head = 0.75 } = {}) => {
    const fh = (top - base) / n, out = [];
    for (let k = 0; k < n; k++) out.push([base + k * fh + sill, base + (k + 1) * fh - head]);
    return out;
  };

  // A walled part on ring r: brick (or other) walls from foot to eave, a limestone water table and cornice, quoin
  // strips at the corners, window rows, and a roof: 'hip' (slate, to ridge), 'flat' (membrane cap + coping) or
  // 'gable-t' / 'gable-s' are not handled here (use gableBlock). dress(E, info) runs per visible wall.
  function hall(r, { eave, ridge = eave, roof = 'hip', n = 3, wall = UJ.brick, roofCol = UJ.slate, trim = UJ.lime, cornice = UJ.white,
    others = [], quoins = true, base = 0.9, bay = 3.2, w = 1.3, windows = true, dress = null, skip = null, inset = null, cap = UJ.membraneDark } = {}) {
    if (!r) return [];
    K.prism(r, K.foot, eave, wall);
    const E = K.outerEdges(r, others);
    for (const e of E) {
      if (e.len < 0.6) continue;
      if (base) e.box(-0.05, e.len + 0.05, K.foot, base, -0.2, 0.08, trim);
      if (roof === 'hip') { e.box(-0.25, e.len + 0.25, eave - 0.45, eave + 0.05, -0.3, 0.32, cornice); e.box(-0.1, e.len + 0.1, eave - 0.75, eave - 0.45, -0.3, 0.12, cornice); }
      else e.box(-0.15, e.len + 0.15, eave - 0.6, eave + 0.35, -0.3, 0.15, trim);
      if (quoins && e.len > 5) for (const s of [0.35, e.len - 0.35]) e.box(s - 0.35, s + 0.35, base, eave - (roof === 'hip' ? 0.75 : 0.6), -0.1, 0.06, trim);
      if (windows && e.len > 2.5) winRows(e, quoins ? 1.0 : 0.4, e.len - (quoins ? 1.0 : 0.4), storeys(n, eave - (roof === 'hip' ? 0.6 : 0.5), base * 0.5), { bay, w, sill: true, skip: skip ? (i, k, nn) => skip(e, i, k, nn) : null });
      if (dress) dress(e);
    }
    if (roof === 'hip') {
      let minW = 1e9;
      for (const e of K.edges(r)) if (e.len > 1.5) minW = Math.min(minW, e.len);
      const run = inset ?? Math.max(0.5, Math.min((ridge - eave) / 0.62, minW / 2 - 0.15));
      K.hip(K.insetRing(r, -0.3), eave - 0.18, ridge, run + 0.3, roofCol);
    } else {
      K.cap(r, eave + 0.3, cap, 0.2);
    }
    return E;
  }

  // a triangular pediment on edge frame E from s0..s1, base y, rise, proud by d (white, with a raking cornice)
  function pediment(E, s0, s1, y, rise, { d = 0.3, col = UJ.white, tymp = UJ.white, oculus = null } = {}) {
    const [ax, az] = E.at(s0, d), [bx, bz] = E.at(s1, d), [mx, mz] = E.at((s0 + s1) / 2, d), n = [E.nx, 0, E.nz];
    E.box(s0 - 0.25, s1 + 0.25, y - 0.5, y + 0.1, -0.1, d + 0.25, col);
    K.tri([ax, y, az], [bx, y, bz], [mx, y + rise, mz], tymp, n);
    const L = Math.hypot((s1 - s0) / 2, rise), ang = Math.atan2(rise, (s1 - s0) / 2);
    for (const sd of [-1, 1]) {
      const [cx, cz] = E.at((s0 + s1) / 2 + sd * (s1 - s0) / 4, d + 0.1);
      const g = new THREE.BoxGeometry(L + 0.5, 0.35, 0.4).rotateZ(sd * ang);
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(cx, y + rise / 2 + 0.1, cz);
      K.add(g.applyMatrix4(m), col);
    }
    if (oculus) { const M = new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(mx, y + rise * 0.42, mz);
      K.add(new THREE.CircleGeometry(oculus + 0.18, 12).translate(0, 0, d + 0.05).applyMatrix4(M), UJ.lime);
      K.add(new THREE.CircleGeometry(oculus, 12).translate(0, 0, d + 0.1).applyMatrix4(M), UJ.glass); }
  }
  // a portico in front of edge frame E: n columns across s0..s1, depth dp, columns from y0 to yt, entablature,
  // a pediment (rise) and a roof back to the wall
  function portico(E, s0, s1, dp, y0, yt, { n = 4, rise = 2.2, col = UJ.white, r = 0.36, plinth = UJ.lime, steps = true, oculus = null } = {}) {
    E.box(s0 - 0.6, s1 + 0.6, K.foot, y0, 0, dp + 0.6, plinth);
    if (steps && y0 > 0.4) K.steps(E, s0 + 0.4, s1 - 0.4, y0, dp + 2.6, plinth);
    for (let i = 0; i < n; i++) {
      const s = s0 + 0.5 + (s1 - s0 - 1) * i / (n - 1), [x, z] = E.at(s, dp - 0.4);
      K.box(x, y0, z, r * 2.4, 0.35, r * 2.4, col);
      K.cyl(x, z, r, r * 0.86, y0 + 0.35, yt - 0.4, col, 10);
      K.box(x, yt - 0.45, z, r * 2.5, 0.45, r * 2.5, col);
    }
    E.box(s0 - 0.3, s1 + 0.3, yt, yt + 1.1, 0, dp + 0.1, col);
    const [ox, oz] = E.at((s0 + s1) / 2, 0);
    K.gable([ox, oz], [E.nx, E.nz], [E.ux, E.uz], dp + 0.1, s1 - s0 + 0.6, yt + 1.1, yt + 1.1 + rise, UJ.slateLight, col, 0.25, [false, true]);
    pediment(E, s0 - 0.3, s1 + 0.3, yt + 1.1, rise, { d: dp + 0.1, col, oculus });
  }
  // a Colonial Revival cupola at (x, z) from y: square base, balustrade, an open belfry (arched openings), a dome
  // (green or gold) and a finial. s = half width of the base; ang = rotation.
  function cupola(x, z, y, s, { ang = 0, base = 2.6, belfry = 3.4, dome = UJ.copperGreen, octagon = true, clock = false, finial = 2.2, col = UJ.white } = {}) {
    K.box(x, y, z, s * 2, base, s * 2, col, ang);
    K.box(x, y + base, z, s * 2 + 0.3, 0.35, s * 2 + 0.3, col, ang);
    for (const sd of [-1, 1]) for (const ax of [0, 1]) {                       // balustrade posts on each side
      const c = Math.cos(ang), sn = Math.sin(ang), off = (s + 0.05) * sd;
      const [dx, dz] = ax ? [c * off, -sn * off] : [sn * off, c * off];
      K.box(x + dx, y + base + 0.35, z + dz, ax ? 0.12 : s * 2, 0.75, ax ? s * 2 : 0.12, col, ang);
    }
    if (clock) for (let k = 0; k < 4; k++) {
      const a = ang + k * Math.PI / 2, nx = Math.sin(a), nz = Math.cos(a);
      K.add(new THREE.CircleGeometry(s * 0.62, 14).rotateY(a).translate(x + nx * (s + 0.09), y + base * 0.5, z + nz * (s + 0.09)), '#f4f2ea');
      K.add(new THREE.CircleGeometry(s * 0.66, 14).rotateY(a).translate(x + nx * (s + 0.04), y + base * 0.5, z + nz * (s + 0.04)), UJ.charcoal);
      K.add(new THREE.PlaneGeometry(0.08, s * 0.5).translate(0, s * 0.2, 0).rotateY(a).translate(x + nx * (s + 0.13), y + base * 0.5, z + nz * (s + 0.13)), UJ.charcoal);
    }
    const yb = y + base + 0.35, rb = s * 0.78, seg = octagon ? 8 : 4;
    K.cyl(x, z, rb, rb, yb, yb + belfry, col, seg);
    for (let k = 0; k < seg; k++) {                                              // dark arched openings
      const a = ang + (k + 0.5) * Math.PI * 2 / seg + (octagon ? 0 : Math.PI / 4), rr = rb * Math.cos(Math.PI / seg) + 0.02;
      const w = 2 * rb * Math.sin(Math.PI / seg) * 0.55;
      const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, belfry * 0.62);
      for (let i = 1; i < 6; i++) { const t = i / 6 * Math.PI; sh.lineTo(Math.cos(t) * w / 2, belfry * 0.62 + Math.sin(t) * w / 2); }
      sh.lineTo(-w / 2, belfry * 0.62);
      K.add(new THREE.ShapeGeometry(sh, 1).rotateY(a).translate(x + Math.sin(a) * rr, yb + 0.45, z + Math.cos(a) * rr), UJ.glassDark);
    }
    K.cyl(x, z, rb + 0.15, rb + 0.15, yb + belfry, yb + belfry + 0.35, col, seg);
    K.add(new THREE.SphereGeometry(rb, seg * 2, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.1, 1).translate(x, yb + belfry + 0.35, z), dome);
    const yt = yb + belfry + 0.35 + rb * 1.1;
    K.cyl(x, z, 0.12, 0.05, yt, yt + finial, UJ.gold, 6);
    K.add(new THREE.SphereGeometry(0.22, 6, 4).translate(x, yt + 0.35, z), UJ.gold);
    return yt + finial;
  }
  // gabled dormers along edge frame E on a roof slope (eave y, slope run, rise): count n between s0..s1
  function dormers(E, s0, s1, eave, run, rise, { n = 4, w = 1.5, h = 1.6, col = UJ.white, roof = UJ.slate } = {}) {
    const dIn = run * 0.35, y = eave + rise * 0.35 - 0.2;
    E.bays(s0, s1, (s1 - s0) / n, c => {
      E.box(c - w / 2, c + w / 2, y - 0.6, y + h, -dIn - 1.0, -dIn + 0.1, col);
      E.plane(c - w / 2 + 0.25, c + w / 2 - 0.25, y, y + h - 0.35, -dIn + 0.16, UJ.glass); // 6 cm off the dormer face (2 cm fought)
      const [ox, oz] = E.at(c, -dIn - 1.0);
      K.gable([ox, oz], [E.nx, E.nz], [E.ux, E.uz], 1.15, w, y + h, y + h + 0.7, roof, col, 0.12, [false, true]);
    });
  }
  // A gabled hall on the world box x0..x1, z0..z1 of frame fr, ridge along 'x' or 'z'. Sides get the cornice and
  // windows, each gable end a white raking pediment (oculus optional). Ends covered by `others` get no pediment.
  // skin: [y, col] = a ground storey in another material (stone) up to y: the wall itself changes colour there (a skin
  // box a centimetre or two off the brick z-fought from ~30 m)
  function gableHall(fr, x0, z0, x1, z1, { along = 'x', eave, ridge, n = 3, wall = UJ.brick, roofCol = UJ.slate, trim = UJ.lime, base = 0.9,
    bay = 3.2, w = 1.3, oculus = 0.6, quoins = true, dress = null, others = [], ov = 0.35, endWindows = true, skin = null } = {}) {
    const r = fr.rect(x0, z0, x1, z1);
    if (skin) { K.prism(r, K.foot, skin[0], skin[1]); K.prism(r, skin[0], eave, wall); } else K.prism(r, K.foot, eave, wall);
    const ax = along === 'x', o = fr.P(ax ? x0 : (x0 + x1) / 2, ax ? (z0 + z1) / 2 : z0);
    const u = ax ? [1, 0] : [0, 1], v = ax ? [0, 1] : [1, 0], L = ax ? x1 - x0 : z1 - z0, Wd = ax ? z1 - z0 : x1 - x0;
    K.gable(o, u, v, L, Wd, eave, ridge, roofCol, wall, ov, [false, false]);
    const E = K.outerEdges(r, others);
    for (const e of E) {
      const isEnd = Math.abs(e.nx * u[0] + e.nz * u[1]) > 0.7;
      if (base) e.box(-0.05, e.len + 0.05, K.foot, base, -0.2, 0.08, trim);
      if (quoins && e.len > 5) for (const s of [0.35, e.len - 0.35]) e.box(s - 0.35, s + 0.35, base, eave - 0.6, -0.1, 0.06, trim);
      if (!isEnd) { e.box(-0.25, e.len + 0.25, eave - 0.45, eave + 0.05, -0.3, 0.32, UJ.white); }
      else pediment(e, -0.1, e.len + 0.1, eave, ridge - eave, { d: 0.06, tymp: wall, oculus: e.len > 8 ? oculus : null });
      if ((!isEnd || endWindows) && e.len > 2.5) winRows(e, quoins ? 1.0 : 0.4, e.len - (quoins ? 1.0 : 0.4), storeys(n, eave - 0.6, base * 0.5), { bay, w, sill: true });
      if (dress) dress(e, isEnd);
    }
    return { r, E };
  }
  const chimney = (x, z, y0, y1, w = 1.0, d = 1.6, col = UJ.brickDark, ang = 0) => { K.box(x, y0, z, w, y1 - y0, d, col, ang); K.box(x, y1, z, w + 0.2, 0.25, d + 0.2, UJ.lime, ang); };

  // a flat-roofed part with a light parapet and simple strip windows (gyms, service wings, modern additions)
  function block(r, h, { wall = UJ.brick, coping = UJ.lime, cap = UJ.membrane, others = [], n = 1, bay = 3.6, w = 1.6, windows = true, dress = null, base = 0.5, trim = UJ.lime } = {}) {
    if (!r) return [];
    const E = K.flat(r, h, wall, { cap, coping, others });
    for (const e of E) {
      if (e.len < 0.6) continue;
      if (base) e.box(-0.05, e.len + 0.05, K.foot, base, -0.2, 0.06, trim);
      if (windows && e.len > 3) winRows(e, 0.8, e.len - 0.8, storeys(n, h - 0.6, base * 0.5), { bay, w, muntin: false });
      if (dress) dress(e);
    }
    return E;
  }
  return { ...K, K, UJ, up, frame, win, winRows, storeys, hall, gableHall, pediment, portico, cupola, dormers, chimney, block };
}
