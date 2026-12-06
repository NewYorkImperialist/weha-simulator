// landmarks/town-extra2-kit.js: helpers for the town-extra2-*.js builders, the second "largest remaining generic
// non-residential buildings" pass (ranking in town-extra-index.js). Builds on town-extra-kit.js (makeEX) and through it
// the Trout Brook / Park Rd / East / South Main / USJ / Farmington / Bishops kits. What this adds:
// - band(): the part of a ring between two lines of a frame (frames from tfr(): origin 0, so t / s are plain linear
//   coordinates, easy to read off a rotated DSM grid).
// - shed(): a flat-roofed industrial / warehouse part: block walls with pilasters, overhead dock doors on the walls
//   facing given directions, an office band of glass on another, man doors, rooftop units.
// - gableOn(): walls on a ring under a gable over the ring's bounding rectangle in a frame (ridge along t).
// - monitor(): a raised roof monitor along t (clerestory glass on both long sides under a shallow gable).
// - solar(): rows of dark panels on a flat roof.
// Layered planes stay >= 5 cm apart (the shared helpers already keep to this).
import { makeEX, EX } from './town-extra-kit.js';

export const X2 = { ...EX, solarBlue: '#27344a', koBrick: '#8f4a38', koTrim: '#ece8de', fieldTan: '#cdbf9f', greenDoor: '#3d5a4a' };

export function makeX2(ctx) {
  const K = makeEX(ctx);

  // a frame through the origin with u along dir: t = p . u, s = p . v (v = [u.z, -u.x])
  const tfr = dir => K.axes([0, 0], dir);
  const band = (F, t0, t1, s0 = -1e5, s1 = 1e5, r = K.ring) => {
    const p = K.clip(r, F, t0 ?? -1e5, t1 ?? 1e5, s0 ?? -1e5, s1 ?? 1e5);
    return p && p.length >= 3 ? p : null;
  };

  // A flat industrial part on ring r, walls to h. docks: [{ dir, n, w, h, frac: [a, b], canopy, sill }] puts n overhead
  // doors on the longest outer wall facing dir (within ~40 deg); office: { dir, frac: [a, b], rows: [[y0, y1]...],
  // glass } a band of office glass on the wall facing dir; every other outer wall a pilastered back wall and a door.
  function shed(r, h, { wall = EX.tilt, cap = EX.roofLight, coping = EX.white, others = [], pil = 7.5, docks = [], office = null, rtu = 0,
    seed = 1, doors = true, sign = null } = {}) {
    if (!r) return [];
    // no base course from block(): backWall() lays its own band on every wall it dresses (both at the same depth fought);
    // the short walls it skips get one below
    const E = K.block(r, h, { wall, coping, cap, others, windows: false, base: 0 });
    const used = new Set();
    const pick = dir => { const e = K.facingEdge(E, dir, 0.76, 5); return e; };
    for (const d of docks) {
      const e = pick(d.dir); if (!e) continue;
      used.add(e);
      const [a, b] = d.frac ?? [0.1, 0.9];
      K.backWall(e, h, { col: wall, pil });
      K.docks(e, e.len * a, e.len * b, d.n ?? Math.max(1, Math.floor(e.len * (b - a) / 6)), { w: d.w ?? 3.0, h: Math.min(d.h ?? 3.2, h - 1.6), sill: d.sill ?? 1.2, canopy: d.canopy ?? true });
    }
    if (office) {
      const e = pick(office.dir);
      if (e) {
        if (!used.has(e)) K.backWall(e, h, { col: wall, pil: 0 });
        used.add(e);
        const [a, b] = office.frac ?? [0.15, 0.85];
        const rows = office.rows ?? [[1.0, Math.min(3.0, h - 1.2)]];
        for (const [y0, y1] of rows) K.ribbon(e, e.len * a, e.len * b, y0, y1, { step: 1.6, glass: office.glass ?? EX.glassDark, frame: EX.white });
        const c = e.len * (office.door ?? (a + b) / 2);
        e.box(c - 1.6, c + 1.6, 2.7, 2.95, 0, 1.6, EX.white);                       // a small canopy over the door
        e.plane(c - 0.9, c + 0.9, 0.05, 2.5, 0.25, EX.glassTeal);
        // the sign board just over the first row of glass (clear of it), under the coping
        const sy0 = rows[0][1] + 0.3, sy1 = Math.min(h - 0.4, sy0 + 0.85);
        if (sign != null && sy1 - sy0 > 0.45) K.sign(e, c, sy0, sy1, sign.text ?? '', { board: sign.board ?? EX.navy, col: sign.col ?? EX.white, w: sign.w ?? 5, d: 0.2 });
      }
    }
    for (const e of E) {
      if (used.has(e)) continue;
      if (e.len < 4) { e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, EX.concrete); continue; }
      K.backWall(e, h, { col: wall, pil });
      if (doors && e.len > 9) K.door(e, e.len * 0.35);
    }
    if (rtu) K.rtus(r, h, rtu, { seed, inset: 2.5 });
    return E;
  }

  // walls on ring r (to the eave) under a gable over the ring's bounding rectangle in frame F (ridge along t).
  // Returns the walls' edge frames.
  function gableOn(r, F, eave, ridge, { wall = EX.brick, roof = EX.shingleGrey, ov = 0.4, trim = EX.white } = {}) {
    if (!r) return [];
    let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
    for (const p of r) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
    K.prism(r, K.foot, eave, wall);
    K.gable(F.xz(t0, (s0 + s1) / 2), F.u, F.v, t1 - t0, s1 - s0, eave, ridge, roof, wall, ov, [true, true]);
    const E = K.edges(r).filter(e => e.len > 0.5);
    for (const e of E) {
      e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, EX.concrete);
      e.box(-0.08, e.len + 0.08, eave - 0.35, eave - 0.05, -0.2, 0.08, trim);
    }
    return E;
  }

  // a roof monitor along t over t0..t1, centred on s = c, w wide: low clerestory walls of glass from y0 (the roof) to
  // yw, a shallow gable to y1
  function monitor(F, t0, t1, c, w, y0, yw, y1, { wall = EX.metalGrey, roof = EX.roofDark, glass = EX.glassBlue } = {}) {
    const r = K.rect(F, t0, t1, c - w / 2, c + w / 2);
    K.prism(r, y0 - 0.1, yw, wall);
    K.gable(F.xz(t0, c), F.u, F.v, t1 - t0, w, yw, y1, roof, wall, 0.25, [true, true]);
    for (const e of K.edges(r)) if (e.len > w + 0.5) K.ribbon(e, 0.6, e.len - 0.6, y0 + 0.25, yw - 0.2, { step: 1.2, glass, mull: EX.charcoal });
  }

  // rows of solar panels (tilted slabs) on a flat roof at kit y inside ring r: rows along t of frame F, `pitch` apart
  function solar(r, F, y, { pitch = 2.4, inset = 2.5, col = X2.solarBlue } = {}) {
    const inner = K.insetRing(r, inset);
    let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
    for (const p of inner) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
    const ang = Math.atan2(-F.u[1], F.u[0]);
    for (let s = s0 + pitch / 2; s < s1; s += pitch) {
      // runs of panels along t, broken where the row leaves the roof
      let a = null;
      for (let t = t0; t <= t1 + 0.01; t += 1.0) {
        const [x, z] = F.xz(t, s), inn = K.inside(x, z, inner);
        if (inn && a === null) a = t;
        if ((!inn || t + 1.0 > t1) && a !== null) {
          const b = inn ? t : t - 1.0;
          if (b - a > 1.5) { const [cx, cz] = F.xz((a + b) / 2, s); K.box(cx, y + 0.15, cz, b - a, 0.12, 1.7, col, ang); }
          a = null;
        }
      }
    }
  }

  return { ...K, K, X2, tfr, band, shed, gableOn, monitor, solar };
}
