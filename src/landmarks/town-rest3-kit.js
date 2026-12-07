// landmarks/town-rest3-kit.js: helpers for the town-rest3-*.js builders, the last sections of the 2026-12-07 survey
// (docs/TOWN-EXPANSION-PLAN.md, "Recognisable buildings still to hand-build"): Bishops Corner fringe, North Main north /
// Albany / Simsbury, USJ edge / Steele / Fern, Farmington Ave east and west, Highland St, Park Rd, Prospect Ave, Trout
// Brook / New Park / Flatbush, and the C entries left in the Center gaps, Civic and Campuses sections. Builds on
// town-elmwood2-kit.js (makeE2: sheds, dedup, parts, ribs, mansard) and through it every town kit.
//
// What this adds:
// - fill(): sheds() plus dressing (roll-up storage doors: doors; a contrasting base: plinth; a sign board: sign) for the parameterised C / B rows in town-rest3-fill.js: windows set 6 cm out so
//   siding panels can sit behind alternate bays (panels), a projecting cornice on flat blocks (cornice), an entry
//   canopy on posts (porch), stacked balconies on the street wall (balc), a lettered name on the street wall (name),
//   a small belfry on a gabled roof (belfry), and roof-ring hips for L / U plans (hip: 'ring').
// - balc(): balcony slabs with rails in bays on an edge frame.
// - porch(): a flat canopy on two or four posts, centred on an edge frame.
// - belfry(): a square louvred belfry with a pyramid cap.
// - wb(): the footprint clipped to a town-metre box (parts by DSM height).
// Layers stay >= 5 cm apart; signs use the shared 5x7 block font (A-Z, 0-9, & ' . - only).
import { makeE2, E2 } from './town-elmwood2-kit.js';

export const R3 = {
  ...E2, brickTan: '#b08a68', brickDeep: '#7d3f31', brickOrange: '#a65a44', limestone: '#d9d0bd', vinylTan: '#d8ccb0',
  vinylSage: '#a9b39c', vinylWhite: '#ecebe4', clapYellow: '#e4d39a', clapGrey: '#b9bcb8', greenRoof: '#5d7a6a',
  slateGrey: '#55585f', copper: '#6f9c8c', cream: '#efe7d2', railDark: '#2d2f33', awnGreen: '#2f5d43', awnRed: '#9a2f2a',
};

export function makeR3(ctx) {
  const K = makeE2(ctx);

  // A ring hip that cannot spike: sheds() slopes 'ring' hips in from the outline with insetRing(), and on a plan with
  // short jogs or narrow parts the inset ring folds over itself (a vertex thrown metres out: long slivers in the sky).
  // Drop jogs under 0.8 m first, then shrink the inset until no edge of the inset ring reverses. Installed on the
  // inner kit object, so sheds() in this builder uses it.
  const baseHip = K.K.hip;
  function simplify(r) {
    let q = K.dedup(r);
    for (let pass = 0; pass < 4 && q.length > 4; pass++) {
      const out = q.filter((p, i) => {
        const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length];
        const l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(b[0] - p[0], b[1] - p[1]);
        const cr = Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) / (l1 * l2 || 1);
        return !(Math.min(l1, l2) < 0.8 || cr < 0.05);
      });
      if (out.length < 4 || out.length === q.length) { if (out.length >= 3) q = out; break; }
      q = out;
    }
    return q;
  }
  function insetOk(q, k) {
    const p = K.K.insetRing(q, k);
    for (let i = 0; i < q.length; i++) {
      const j = (i + 1) % q.length, dx = q[j][0] - q[i][0], dz = q[j][1] - q[i][1], ex = p[j][0] - p[i][0], ez = p[j][1] - p[i][1];
      if (dx * ex + dz * ez < 0.1 * (dx * dx + dz * dz)) return false;
      if (Math.hypot(p[i][0] - q[i][0], p[i][1] - q[i][1]) > Math.abs(k) * 2.2) return false;
    }
    return true;
  }
  function safeHip(r, y0, y1, inset, col, capCol = col) {
    const q = simplify(r);
    let k = inset;
    for (let i = 0; i < 8 && k > 0.25 && !insetOk(q, k); i++) k *= 0.7;
    baseHip(q, y0, y1, k, col, capCol);
  }
  K.K.hip = safeHip;

  // balcony slabs with dark rails in bays along s0..s1 of edge frame E, one row per storey from y0 every `step`
  function balc(E, s0, s1, y0, step, n, { bay = 6, w = 2.6, dp = 1.4, slab = R3.white, rail = R3.railDark } = {}) {
    E.bays(s0, s1, bay, c => {
      for (let k = 0; k < n; k++) {
        const y = y0 + k * step;
        E.box(c - w / 2, c + w / 2, y - 0.18, y, 0.05, dp, slab);
        E.box(c - w / 2, c + w / 2, y + 0.85, y + 1.0, dp - 0.1, dp, rail);
        for (const sx of [c - w / 2 + 0.05, c + w / 2 - 0.05]) E.box(sx - 0.04, sx + 0.04, y, y + 0.85, 0.15, dp, rail);
        E.plane(c - w / 2 + 0.1, c + w / 2 - 0.1, y + 0.1, y + 0.85, dp - 0.05, rail);
      }
    });
  }

  // a flat canopy w wide, dp deep at height y, centred on s = c of edge frame E, on posts at its outer corners
  function porch(E, c, w, dp, y, { col = R3.white, post = R3.white, fascia = null, posts = 2 } = {}) {
    E.box(c - w / 2, c + w / 2, y, y + 0.3, 0.05, dp, col);
    if (fascia) E.box(c - w / 2 - 0.05, c + w / 2 + 0.05, y - 0.05, y + 0.45, dp - 0.05, dp + 0.05, fascia);
    const P = posts === 4 ? [c - w / 2 + 0.2, c - w / 6, c + w / 6, c + w / 2 - 0.2] : [c - w / 2 + 0.2, c + w / 2 - 0.2];
    for (const s of P) E.box(s - 0.13, s + 0.13, K.foot, y, dp - 0.4, dp - 0.14, post);
  }

  // a square louvred belfry of side a on a roof ridge at (x, z), from y0 (inside the roof) to y1, a pyramid cap
  function belfry(x, z, y0, y1, a, { col = R3.white, louvre = '#3b3d42', cap = R3.slateGrey, ang = 0, spire = 0 } = {}) {
    const F = K.axes([x, z], [Math.cos(ang), -Math.sin(ang)]), q = K.rect(F, -a / 2, a / 2, -a / 2, a / 2);
    K.prism(q, y0, y1, col);
    for (const e of K.edges(q)) if (e.len > 0.3) e.plane(a * 0.2, a * 0.8, y1 - 1.6, y1 - 0.35, 0.05, louvre);
    K.box(x, y1 - 0.05, z, a + 0.3, 0.2, a + 0.3, col, ang);
    K.pyramid(x, z, a * 0.62, y1 + 0.15, y1 + 0.15 + a * 0.7 + spire, cap, ang);
  }

  // one parameterised building per table row (town-rest3-fill.js): sheds() massing and its own windows, then extras
  function fill(r, o) {
    // a pitched roof over the fitted rectangle overhangs an L / T plan (the rectangle covers the yard): slope those in
    // from the outline instead
    if ((o.shape === 'gabled' || o.shape === 'hipped') && o.hip !== 'ring' && K.fit(r).fill < 0.82) o = { ...o, shape: 'hipped', hip: 'ring' };
    // a low shop / garage / shed is one storey (sheds() counts 4.4-5.8 m walls as two)
    if (o.storeys == null && o.kind !== 'apts' && o.kind !== 'office' && o.h < 6.5) o = { ...o, storeys: 1 };
    const pitched = o.shape === 'gabled' || o.shape === 'hipped';
    const ev = pitched ? Math.max(2.8, Math.min(o.eave ?? o.h - 2.5, o.h - 1.0)) : o.h;
    const custom = o.panels || o.balc || o.cornice || o.name || o.doors;
    const E = K.sheds(r, custom && (o.kind === 'apts' || o.kind === 'office') ? { ...o, kind: 'bare' } : o);
    const fE = K.facingEdge(E, o.front ?? [0, 1], 0.6, 3);
    const n = o.storeys ?? Math.max(1, Math.min(5, Math.round((ev - 0.4) / 2.9)));
    if (custom && (o.kind === 'apts' || o.kind === 'office')) {
      const bay = o.bay ?? 3.2;
      for (const e of E) {
        if (e.len < 3.5) continue;
        const ys = K.storeys(n, ev - 0.3, 0.3, { sill: 0.9, head: 0.6 });
        if (o.doors) {
          // roll-up storage doors along every long wall
          if (e.len > 6) e.bays(1.0, e.len - 1.0, 3.6, c => { e.box(c - 1.3, c + 1.3, 0, 2.6, -0.1, 0.08, o.doors); e.box(c - 1.45, c + 1.45, 2.6, 2.75, -0.1, 0.14, R3.white); });
          continue;
        }
        if (o.panels && e.len > 9) e.bays(0.8, e.len - 0.8, bay * 3, (c, bw) => e.box(c - bw / 6 - 0.15, c + bw / 6 + 0.15, 0.52, ev - 0.35, -0.1, 0.06, o.panels));
        K.winRows(e, 0.8, e.len - 0.8, ys, { bay, w: o.winW ?? 1.2, frame: o.frame ?? E2.white, sill: !o.panels && o.sill !== false, muntin: false, d: 0.06 });
        if (e === fE) {
          K.door(e, e.len / 2, 1.8, 2.4, o.doorCol ?? '#3a2f2a');
          if (!o.porch) e.box(e.len / 2 - 1.3, e.len / 2 + 1.3, 2.6, 2.8, 0, 1.2, o.trim ?? E2.white);
        }
      }
    }
    if (o.plinth) for (const e of E) if (e.len > 0.5) e.box(-0.06, e.len + 0.06, K.foot, Math.min(2.4, ev * 0.3), -0.1, 0.16, o.plinth);
    if (fE && o.sign && o.kind !== 'shop') K.sign(fE, fE.len / 2, ev - 1.3, ev - 0.35, o.sign, { board: o.board ?? E2.navy, col: o.col ?? E2.white, w: Math.min(fE.len - 1, Math.max(3, o.sign.length * 0.5 + 1)) });
    if (o.cornice && !pitched) for (const e of E) if (e.len > 0.5) e.box(-0.2, e.len + 0.2, ev - 0.6, ev - 0.25, -0.2, 0.25, o.cornice);
    if (fE && o.balc) balc(fE, 2, fE.len - 2, 3.2, (ev - 0.6) / n, n - 1, { bay: o.balc.bay ?? 6.4, slab: o.balc.slab ?? R3.white, rail: o.balc.rail ?? R3.railDark });
    if (fE && o.porch) porch(fE, fE.len / 2, o.porch.w ?? 5, o.porch.dp ?? 3, o.porch.y ?? 3.2, { col: o.porch.col ?? R3.white, fascia: o.porch.fascia ?? null, posts: o.porch.posts ?? 2 });
    if (fE && o.name) K.text(fE, fE.len / 2, o.nameY ?? Math.min(ev - 1.1, 3.3), o.name, { h: o.nameH ?? 0.45, col: o.nameCol ?? E2.white, d: 0.2, w: fE.len - 2, halo: o.nameHalo ?? null });
    if (o.belfry && pitched) {
      const f = K.fit(r), [x, z] = f.F.xz(f.t0 + (f.t1 - f.t0) * (o.belfry.at ?? 0.15), (f.s0 + f.s1) / 2);
      belfry(x, z, o.h - 1.2, o.h + (o.belfry.h ?? 2.2), o.belfry.a ?? 2.0, { ang: Math.atan2(-f.F.u[1], f.F.u[0]), spire: o.belfry.spire ?? 0 });
    }
    return { E, fE, ev };
  }

  // ring r clipped to a town-metre box (x0..x1 east, z0..z1 south; null bounds open); null if nothing is left
  const WF = K.axes([0, 0], [1, 0]);
  function wb(x0, z0, x1, z1, r = K.ring) {
    const q = K.clip(r, WF, x0 ?? -1e5, x1 ?? 1e5, z1 == null ? -1e5 : -z1, z0 == null ? 1e5 : -z0);
    return q && q.length >= 3 ? q : null;
  }

  return { ...K, K, R3, hip: safeHip, balc, porch, belfry, fill, wb };
}
