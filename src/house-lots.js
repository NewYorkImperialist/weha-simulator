// house-lots.js: a town house's lot (the streamed town only: footprints with assessor fields, house-style.js).
//
// planFor() decides, once per house, what buildings.js and the street dressing need to agree on:
// - the street it faces (nearest road at least 6 m wide, within 45 m) and the wall that gets the front door;
// - the roof parts: the minimum-area rectangle, or for an L / T footprint a main block plus a wing (footprint.js);
// - an attached garage: a garage door on the street side of a wing (post-war L-shaped houses), or at one end of the
//   front wall (ranches, raised ranches, split levels, later capes), unless the lot has a detached garage;
// - a one-storey wing on two-storey L / T houses (always when it is the garage), and the half-level step of a split
//   level;
// - the driveway: to the detached garage on the lot (beside the house when the house is in the way), to the attached
//   garage door, or along the side of the house, the side taken from the garage, the 2023 aerial's paved patch next
//   to the house, or the id hash; straight to the street, dropped if it would run through another building;
// - the front walk (to the street, or to the driveway on post-war lots), a mailbox at the curb (most post-war lots,
//   some older ones), foundation shrubs along the front wall, and on some lots a front hedge or a post-and-rail fence.
// Plans are cached per raw tile record, so the tiles on both sides of a seam paint the same driveway.
//
// lotPlansSteps() plans every house a tile's surface can see and returns the driveways as paving areas (painted into
// the surface field like the aerial's paved patches, roads.js) and the walks as areas the grass keeps off.
// lotDressingSteps() builds the walks, mailboxes, shrubs and fences of a tile's own houses as merged geometry, one
// mesh per 500 m chunk on one material, hidden past a few hundred metres.
import * as THREE from 'three';
import { solidMaterial } from './look.js';
import { hash, inside, Grid, area, toPts } from './geom.js';
import { outward, obb, rectParts } from './footprint.js';
import { townRecord, townStyle, houseTraits } from './house-style.js';

const PLANS = new WeakMap();
export const LOT_STATS = { houses: 0, drives: 0, walks: 0, garages: 0, wings: 0, splits: 0, lowWings: 0, mail: 0, shrubs: 0, edges: 0, noDrive: {} }; // (debug: toolkit / probes)
const END_GARAGE = new Set(['ranch', 'raised_ranch', 'split_level', 'contemporary', 'cape']);

// whole window bays on a house wall of length L (as buildings.js: colonial symmetry, door in the middle bay)
const bayCount = (L, bay, sym) => { const c = Math.max(0, Math.floor((L - 1) / bay)); return sym && c >= 4 && c % 2 === 0 ? c - 1 : c; };

// The context plans are made in: streets, footprints (all the tile can see), main houses and footprints by lot, and
// the aerial's small paved patches.
export const lotContext = (...a) => { const g = lotContextSteps(...a); for (;;) { const r = g.next(); if (r.done) return r.value; } };
export function* lotContextSteps(buildings, paths, areas = []) {
  const streets = new Grid(32), foot = new Grid(16), mains = new Map(), lots = new Map(), patches = new Grid(32);
  for (const p of paths) if (p.k === 'road' && p.w >= 6) for (let i = 0; i + 3 < p.p.length; i += 2) {
    const ax = p.p[i], az = p.p[i + 1], bx = p.p[i + 2], bz = p.p[i + 3];
    streets.add([ax, az, bx, bz, p.w / 2], Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
  }
  yield 'l-streets';
  let n = 0;
  for (const b of buildings) {
    if ((++n & 255) === 0) yield 'l-foot';
    const ring = toPts(b.rings[0]); let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of ring) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    const a = townRecord(b), r = { b, a, rings: [ring], box: [x0, z0, x1, z1] };
    foot.add(r, x0, z0, x1, z1);
    if (a?.lot) {
      let l = lots.get(a.lot); if (!l) lots.set(a.lot, l = []); l.push(r);
      if (a.parcel_bldg === 'main') mains.set(a.lot, a);
    }
  }
  yield 'l-foot';
  for (const ar of areas) if (ar.k === 'paving' && ar.src === 'ortho-2023') {
    if ((++n & 255) === 0) yield 'l-patches';
    const ring = toPts(ar.rings[0]), A = Math.abs(area(ring));
    if (A < 15 || A > 400) continue;
    let x = 0, z = 0; for (const p of ring) { x += p[0]; z += p[1]; } x /= ring.length; z /= ring.length;
    patches.add([x, z], x, z, x, z);
  }
  return { streets, foot, mains, lots, patches };
}

// nearest street (centre-line point, half width, unit direction from the point to it, distance to its edge)
function nearRoad(ctx, x, z, max = 45) {
  let best = null, bd = max * max;
  for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) for (const s of ctx.streets.at(x + i * 32, z + k * 32)) {
    const [ax, az, bx, bz, hw] = s, dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const px = ax + dx * t, pz = az + dz * t, d2 = (px - x) ** 2 + (pz - z) ** 2;
    if (d2 < bd) { bd = d2; best = [px, pz, hw, dx, dz]; }
  }
  if (!best) return null;
  const d = Math.sqrt(bd) || 1, L = Math.hypot(best[3], best[4]) || 1;
  return { px: best[0], pz: best[1], hw: best[2], dx: (best[0] - x) / d, dz: (best[1] - z) / d, dist: d - best[2], tx: best[3] / L, tz: best[4] / L };
}

// does a strip a -> b (half width hw) run through a footprint other than those in `skip`?
function blocked(ctx, ax, az, bx, bz, hw, skip) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 1.2)), nx = -(bz - az) / (L || 1), nz = (bx - ax) / (L || 1);
  for (let k = 0; k <= n; k++) for (const o of [-hw, 0, hw]) {
    const x = ax + (bx - ax) * k / n + nx * o, z = az + (bz - az) * k / n + nz * o;
    for (const r of ctx.foot.at(x, z)) {
      if (skip.includes(r.b) || x < r.box[0] || x > r.box[2] || z < r.box[1] || z > r.box[3]) continue;
      if (inside(r.rings, x, z)) return true;
    }
  }
  return false;
}

// the plan of one footprint (cached per raw tile record); null for footprints without town fields
export function planFor(b, ctx) {
  const raw = b.ct ?? b;
  let P = PLANS.get(raw);
  if (P === undefined) { P = makePlan(b, ctx); PLANS.set(raw, P); }
  return P;
}

function makePlan(b, ctx) {
  const a = townRecord(b); if (!a) return null;
  const outer = toPts(b.rings[0]);
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of outer) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  const A = Math.abs(area(outer)), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const toStreet = nearRoad(ctx, cx, cz);
  const S = townStyle(a, b, A, { mains: ctx.mains, front: toStreet && toStreet.dist < 22 - Math.min(x1 - x0, z1 - z0) / 2 });
  const P = { S, toStreet };
  if (!S || S.type !== 'house' || S.variant === 8 || b.rings.length !== 1) return P;
  const j = k => hash(b.id + k), H = houseTraits(S.style) || {}, yr = S.yr || 1950;

  // roof parts (as buildings.js did): the minimum-area rectangle, or a main block plus a wing for an L / T
  let box = S.shape ? obb(outer) : null, pitched = !!box && A / box[6] > 0.72, parts = null;
  if (box && !pitched && A < 900) {
    parts = rectParts(outer, box, Math.max(20, A * 0.12));
    if (parts.length && parts[0][6] > A * 0.4) { box = parts[0]; pitched = true; } else parts = null;
  }
  Object.assign(P, { box, pitched, parts });
  if (!toStreet) return P;

  // the front wall: faces the street, longer walls preferred a little
  let front = -1, bestS = -Infinity;
  for (let i = 0; i < outer.length; i++) {
    const p = outer[i], q = outer[(i + 1) % outer.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 2.5) continue;
    const n = outward(p, q), sc = n[0] * toStreet.dx + n[2] * toStreet.dz + 0.02 * Math.min(L, 12);
    if (sc > bestS) { bestS = sc; front = i; }
  }
  if (front < 0) return P;
  const fp = outer[front], fq = outer[(front + 1) % outer.length], fL = Math.hypot(fq[0] - fp[0], fq[1] - fp[1]);
  const ex = (fq[0] - fp[0]) / fL, ez = (fq[1] - fp[1]) / fL, nn = outward(fp, fq), nx = nn[0], nz = nn[2];
  const nb = bayCount(fL, S.bay, S.sym), uDoor = (fL - nb * S.bay) / 2 + (Math.floor(nb / 2) + 0.5) * S.bay;
  Object.assign(P, { front, fp, fq, fL, ex, ez, nx, nz, uDoor });
  // the house's extent along the front wall (e) and toward the street (n), from its centre
  let e0 = Infinity, e1 = -Infinity, f0 = Infinity, f1 = -Infinity;
  for (const [x, z] of outer) { const e = (x - cx) * ex + (z - cz) * ez, f = (x - cx) * nx + (z - cz) * nz; e0 = Math.min(e0, e); e1 = Math.max(e1, e); f0 = Math.min(f0, f); f1 = Math.max(f1, f); }
  const at = (e, f) => [cx + ex * e + nx * f, cz + ez * e + nz * f];
  const side = (x, z) => ((x - cx) * ex + (z - cz) * ez >= 0 ? 1 : -1);

  // the lot's detached garage, and the aerial's paved patch beside the house (which side the driveway is on)
  const mates = a.lot ? ctx.lots.get(a.lot) || [] : [];
  let gar = null;
  for (const r of mates) if (r.a?.parcel_bldg === 'garage' && r.b !== b) {
    const gx = (r.box[0] + r.box[2]) / 2, gz = (r.box[1] + r.box[3]) / 2, d = Math.hypot(gx - cx, gz - cz);
    if (d < 60 && (!gar || d < gar.d)) gar = { r, x: gx, z: gz, d };
  }
  let patch = null;
  for (const [px, pz] of ctx.patches.at(cx, cz).concat(ctx.patches.at(cx + 20, cz), ctx.patches.at(cx - 20, cz), ctx.patches.at(cx, cz + 20), ctx.patches.at(cx, cz - 20))) {
    const e = (px - cx) * ex + (pz - cz) * ez, f = (px - cx) * nx + (pz - cz) * nz;
    if (e < e0 - 7 || e > e1 + 7 || f < f0 - 7 || f > f1 + 9) continue;
    const d = Math.hypot(px - cx, pz - cz);
    if (!patch || d < patch.d) patch = { x: px, z: pz, d, e, f };
  }
  let sd = gar ? side(gar.x, gar.z) : patch ? (patch.e >= 0 ? 1 : -1) : j('sd') < 0.5 ? 1 : -1;

  // attached garage
  let garage = null;
  if (!gar && yr >= 1945 && H.gar && (S.full || 1) <= 2) {
    const odds = Math.min(0.9, H.gar * (yr >= 1950 ? 1.25 : 0.8));
    if (parts && parts[1] && parts[1][6] > 20 && parts[1][6] < 85 && j('gw') < odds + 0.15) { // the wing, on its street side
      const [wx, wz, ux, uz, wL, wW] = parts[1];
      let bestN = null;
      for (const [sx, sz, half, len] of [[ux, uz, wL / 2, wW], [-ux, -uz, wL / 2, wW], [-uz, ux, wW / 2, wL], [uz, -ux, wW / 2, wL]]) {
        const c = sx * toStreet.dx + sz * toStreet.dz;
        if (c > 0.55 && (!bestN || c > bestN.c)) bestN = { c, sx, sz, half, len };
      }
      if (bestN && bestN.len >= 3.1) {
        let mx = wx + bestN.sx * bestN.half, mz = wz + bestN.sz * bestN.half;
        const onEdge = !inside([outer], mx + bestN.sx * 0.5, mz + bestN.sz * 0.5) && inside([outer], mx - bestN.sx * 0.5, mz - bestN.sz * 0.5);
        if (onEdge) {
          let k = 0; while (k < 16 && inside([outer], mx + bestN.sx * (k + 1) * 0.05, mz + bestN.sz * (k + 1) * 0.05)) k++; // snap to the real wall
          mx += bestN.sx * k * 0.05; mz += bestN.sz * k * 0.05;
          const w = bestN.len >= 6.2 && j('g2') < 0.6 ? 4.9 : 2.6, tx = -bestN.sz, tz = bestN.sx; // tx, tz: along the wall (outward(p, q) = n)
          const p = [mx - tx * bestN.len / 2, mz - tz * bestN.len / 2], q = [mx + tx * bestN.len / 2, mz + tz * bestN.len / 2];
          garage = { kind: 'wing', p, q, L: bestN.len, u0: (bestN.len - w) / 2, u1: (bestN.len + w) / 2, w, nx: bestN.sx, nz: bestN.sz, col: j('gc') };
          sd = side(wx, wz);
        }
      }
    } else if (!parts && pitched && END_GARAGE.has(S.style) && (S.style !== 'cape' || yr >= 1950) && fL >= 12
      && j('ge') < (patch && patch.f > f1 - 3 ? 0.9 : odds)) { // one end of the front wall
      const w = fL >= 16 && yr >= 1958 && j('g2') < 0.5 ? 4.9 : 2.6;
      for (const s of [sd, -sd]) {
        const u1 = s > 0 ? fL - 0.45 : 0.45 + w, u0 = u1 - w;
        if (Math.abs(uDoor - (u0 + u1) / 2) < w / 2 + 1.4) continue;
        garage = { kind: 'end', p: fp, q: fq, L: fL, u0, u1, w, nx, nz, col: j('gc') }; sd = s; break;
      }
    }
  }
  P.garage = garage;
  // a one-storey wing on a two-storey L / T (always when it holds the garage); a split level's half-level step
  if (parts && parts[1] && (S.full || 1) >= 2 && (garage?.kind === 'wing' || j('lw') < 0.55)) P.lowWing = true;
  if (S.style === 'split_level' && pitched && !parts && box[4] >= 9) {
    const g = garage ? (garage.u0 + garage.u1) / 2 : 0; // the two-storey half holds the garage
    const gs = garage ? ((fp[0] + ex * g - box[0]) * box[2] + (fp[1] + ez * g - box[1]) * box[3] >= 0 ? 1 : -1) : (j('sp') < 0.5 ? 1 : -1);
    P.split = { s: gs, f: 0.4 + j('sf') * 0.08 };
  }

  // ---- the driveway
  const dw = garage ? Math.max(3.0, garage.w + 0.5) : 2.9 + j('dw') * 0.5;
  const toCurb = (x, z) => { const R = nearRoad(ctx, x, z, 70); if (!R) return null; return [R.px - R.dx * (R.hw - 0.3), R.pz - R.dz * (R.hw - 0.3), R]; };
  const route = pts => { // pts: from the garage / start to the turn (if any); returns the whole line to the curb or null
    const last = pts[pts.length - 1], E = toCurb(last[0], last[1]); if (!E) return null;
    const line = [...pts, [E[0], E[1]]];
    let len = 0;
    for (let k = 0; k + 1 < line.length; k++) {
      const [ax, az] = line[k], [bx, bz] = line[k + 1]; len += Math.hypot(bx - ax, bz - az);
      const skip = k === 0 && gar ? [gar.r.b] : [];
      if (blocked(ctx, ax, az, bx, bz, dw / 2, skip)) return null;
    }
    return len < 75 ? { pts: line, w: dw, R: E[2] } : null;
  };
  let drive = null;
  if (garage) {
    const u = (garage.u0 + garage.u1) / 2, gx = garage.p[0] + (garage.q[0] - garage.p[0]) / garage.L * u, gz = garage.p[1] + (garage.q[1] - garage.p[1]) / garage.L * u;
    drive = route([[gx + garage.nx * 0.3, gz + garage.nz * 0.3]]);
  } else if (gar) {
    const g0 = [gar.x, gar.z], beside = at(sd > 0 ? e1 + dw / 2 + 0.9 : e0 - dw / 2 - 0.9, Math.max(f0 + 2, Math.min(0, (gar.x - cx) * nx + (gar.z - cz) * nz)));
    drive = route([g0]) || route([g0, beside]);
  }
  if (!drive && !gar) for (const s of [sd, -sd]) { // along the side of the house
    drive = route([at(s > 0 ? e1 + dw / 2 + 0.8 : e0 - dw / 2 - 0.8, f0 * 0.35)]);
    if (drive) { sd = s; break; }
  }
  P.drive = drive; P.sd = sd;

  // ---- the front walk, the mailbox, shrubs and fences
  const stoopD = S.porch ? 2.5 : S.portico ? 1.4 : S.stoop ? 1.3 : 0.3;
  const door = [fp[0] + ex * uDoor + nx * stoopD, fp[1] + ez * uDoor + nz * stoopD];
  let walk = null;
  if (drive && j('wk') < (yr >= 1950 ? 0.65 : 0.25)) { // to the driveway
    let best = null;
    for (let k = 0; k + 1 < drive.pts.length; k++) {
      const [ax, az] = drive.pts[k], [bx, bz] = drive.pts[k + 1], dx = bx - ax, dz = bz - az;
      const t = Math.max(0, Math.min(1, ((door[0] - ax) * dx + (door[1] - az) * dz) / (dx * dx + dz * dz || 1))), x = ax + dx * t, z = az + dz * t, d = Math.hypot(x - door[0], z - door[1]);
      if (!best || d < best.d) best = { x, z, d };
    }
    if (best && best.d > dw / 2 + 0.5 && best.d < 10) {
      const k = (best.d - dw / 2) / best.d, end = [door[0] + (best.x - door[0]) * k, door[1] + (best.z - door[1]) * k];
      if (!blocked(ctx, door[0], door[1], end[0], end[1], 0.5, [])) walk = [door, end];
    }
  }
  if (!walk) {
    const R = nearRoad(ctx, door[0], door[1], 40);
    if (R && R.dist > 1.5) {
      const end = [R.px - R.dx * (R.hw + 0.35), R.pz - R.dz * (R.hw + 0.35)];
      if (!blocked(ctx, door[0], door[1], end[0], end[1], 0.5, [])) walk = [door, end];
    }
  }
  P.walk = walk;
  // mailbox: at the curb beside the driveway (or the walk), on the house side of the road
  const mailOdds = yr >= 1940 ? 0.85 : 0.35;
  if (j('mb') < mailOdds && (drive || walk)) {
    const R = drive ? drive.R : nearRoad(ctx, walk[1][0], walk[1][1], 10);
    const end = drive ? drive.pts[drive.pts.length - 1] : walk[1];
    if (R) {
      const s = j('ms') < 0.5 ? 1 : -1, off = (drive ? dw / 2 : 0.55) + 0.7;
      const x = end[0] + R.tx * off * s - R.dx * 0.45, z = end[1] + R.tz * off * s - R.dz * 0.45;
      if (!blocked(ctx, x, z, x, z, 0.3, [])) P.mail = [x, z, R.dx, R.dz];
    }
  }
  // foundation shrubs along the front wall, round the door, the porch and the garage door
  if (j('sh') < (H.shrub ?? 0.5)) {
    const gaps = [];
    if (S.porch > 1) gaps.push([0, fL]);
    else if (S.porch) gaps.push([fL / 2 - Math.max(3.5, fL * 0.7) / 2 - 0.3, fL / 2 + Math.max(3.5, fL * 0.7) / 2 + 0.3]);
    else gaps.push([uDoor - 1.2, uDoor + 1.2]);
    if (garage?.kind === 'end') gaps.push([garage.u0 - 0.4, garage.u1 + 0.4]);
    if (drive) { const d0 = drive.pts[0]; const u = (d0[0] - fp[0]) * ex + (d0[1] - fp[1]) * ez; if (Math.abs((d0[0] - fp[0]) * nx + (d0[1] - fp[1]) * nz) < dw) gaps.push([u - dw / 2 - 0.3, u + dw / 2 + 0.3]); }
    const segs = []; let u = 0.4;
    for (const [g0, g1] of gaps.sort((p, q) => p[0] - q[0])) { if (g0 - u > 1.0) segs.push([u, g0]); u = Math.max(u, g1); }
    if (fL - 0.4 - u > 1.0) segs.push([u, fL - 0.4]);
    const h = 0.55 + j('sH') * 0.45 + (yr < 1950 ? 0.15 : 0), dpt = 0.75 + j('sD') * 0.3;
    P.shrubs = segs.map(([u0, u1]) => [fp[0] + ex * u0 + nx * (dpt / 2 + 0.15), fp[1] + ez * u0 + nz * (dpt / 2 + 0.15), fp[0] + ex * u1 + nx * (dpt / 2 + 0.15), fp[1] + ez * u1 + nz * (dpt / 2 + 0.15), h, dpt]);
  }
  // a front hedge or post-and-rail fence along the lot's frontage (older streets more often), gaps for drive and walk
  const fr = j('fr'), odds = yr < 1940 ? [0.1, 0.14] : yr < 1970 ? [0.06, 0.09] : [0.03, 0.05]; // [hedge, hedge + fence]
  if (fr < odds[1] && toStreet.dist - f1 > 7.5) {
    const R = toStreet, fd = Math.min(toStreet.dist - f1 - 2.2, 4.9 + j('fd') * 1.5); // m from the road edge
    const ox = R.px - R.dx * (R.hw + fd) - cx, oz = R.pz - R.dz * (R.hw + fd) - cz; // line point, relative to the house centre
    const tx = R.tx, tz = R.tz;
    const t0 = Math.min(e0 * (ex * tx + ez * tz), e1 * (ex * tx + ez * tz)) - 2.5, t1 = Math.max(e0 * (ex * tx + ez * tz), e1 * (ex * tx + ez * tz)) + 2.5;
    const base = [cx + ox - tx * (ox * tx + oz * tz), cz + oz - tz * (ox * tx + oz * tz)]; // the line's point level with the house centre
    const tOf = (x, z) => (x - base[0]) * tx + (z - base[1]) * tz;
    const gaps = [];
    if (drive) { const c = drive.pts[drive.pts.length - 1]; gaps.push([tOf(...c) - dw / 2 - 0.4, tOf(...c) + dw / 2 + 0.4]); if (drive.pts.length > 1) { const c2 = drive.pts[drive.pts.length - 2]; gaps.push([tOf(...c2) - dw / 2 - 0.4, tOf(...c2) + dw / 2 + 0.4]); } }
    if (walk) gaps.push([tOf(...walk[1]) - 0.9, tOf(...walk[1]) + 0.9]);
    const segs = []; let t = t0;
    for (const [g0, g1] of gaps.sort((p, q) => p[0] - q[0])) { if (g0 - t > 1.5) segs.push([t, Math.min(g0, t1)]); t = Math.max(t, g1); }
    if (t1 - t > 1.5) segs.push([t, t1]);
    const out = [];
    for (const [s0, s1] of segs) {
      if (s1 - s0 < 1.5) continue;
      const a0 = [base[0] + tx * s0, base[1] + tz * s0], a1 = [base[0] + tx * s1, base[1] + tz * s1];
      if (!blocked(ctx, a0[0], a0[1], a1[0], a1[1], 0.4, [])) out.push([...a0, ...a1]);
    }
    if (out.length) P.edge = { kind: fr < odds[0] ? 'hedge' : j('fw') < (yr < 1950 ? 0.6 : 0.35) ? 'white' : 'wood', segs: out };
  }
  const st = LOT_STATS; st.houses++; if (drive) st.drives++; if (walk) st.walks++; if (garage) st[garage.kind === 'wing' ? 'wings' : 'garages']++;
  if (P.split) st.splits++; if (P.lowWing) st.lowWings++; if (P.mail) st.mail++; if (P.shrubs) st.shrubs++; if (P.edge) st.edges++;
  if (!drive) { const k = garage ? 'garage' : gar ? 'detached' : 'side'; st.noDrive[k] = (st.noDrive[k] || 0) + 1; }
  return P;
}

// A miter-joined strip polygon (flat ring) round a polyline, half width hw.
function stripRing(pts, hw) {
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const d0 = i > 0 ? norm(p[0] - a[0], p[1] - a[1]) : null, d1 = i + 1 < pts.length ? norm(b[0] - p[0], b[1] - p[1]) : null;
    const t = d0 && d1 ? norm(d0[0] + d1[0], d0[1] + d1[1]) : d0 || d1, ref = d0 || d1;
    const k = hw / Math.max(0.4, t[0] * ref[0] + t[1] * ref[1]), nx = -t[1] * k, nz = t[0] * k;
    left.push([p[0] + nx, p[1] + nz]); right.push([p[0] - nx, p[1] - nz]);
  }
  return [...left, ...right.reverse()].flat().map(v => Math.round(v * 100) / 100);
}
const norm = (x, z) => { const L = Math.hypot(x, z) || 1; return [x / L, z / L]; };

const hits = (bx, r) => bx[0] <= r[2] && bx[2] >= r[0] && bx[1] <= r[3] && bx[3] >= r[1];

// Plan every house the tile's surface sees (own and the neighbours' within the margin; skip(b): landmarks) and
// collect the driveways (paving areas for the surface field and the grass) and the walks (areas the grass keeps off).
// rect: the surface field's extent [x0, z0, x1, z1].
export function* lotPlansSteps(buildings, paths, areas, rect, skip = () => false) {
  const ctx = yield* lotContextSteps(buildings, paths, areas);
  yield 'l-context';
  const drives = [], walks = [];
  let n = 0;
  for (const b of buildings) {
    if (!b.ct || skip(b)) continue;
    if ((++n & 7) === 0) yield 'l-plan';
    const P = planFor(b, ctx); if (!P) continue;
    if (P.drive) {
      const ring = stripRing(P.drive.pts, P.drive.w / 2), bx = [Infinity, Infinity, -Infinity, -Infinity];
      for (let i = 0; i < ring.length; i += 2) { bx[0] = Math.min(bx[0], ring[i]); bx[1] = Math.min(bx[1], ring[i + 1]); bx[2] = Math.max(bx[2], ring[i]); bx[3] = Math.max(bx[3], ring[i + 1]); }
      if (hits(bx, rect)) drives.push({ k: 'paving', src: 'lot', rings: [ring], box: bx });
    }
    if (P.walk) walks.push({ k: 'paving', rings: [stripRing(P.walk, 0.6)] });
  }
  return { ctx, drives, walks };
}

// ---- the dressing: walks, mailboxes, shrubs, fences ---------------------------------------------------------------
let MAT = null;
const lin = hex => new THREE.Color(hex).toArray();
const C = {
  walk: lin('#bdb7aa'), brickWalk: lin('#9a6556'), post: lin('#ece8df'), wood: lin('#7d6650'), black: lin('#26262a'),
  shrubs: ['#2f4a2a', '#36522c', '#2b4430', '#3d5a30', '#455f35'].map(lin), white: lin('#ece8df'), rail: lin('#8f7a62'),
};
class Bag {
  constructor() { this.P = []; this.N = []; this.C = []; }
  tri(a, b, c, n, col) { this.P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { this.N.push(...n); this.C.push(...col); } }
  quad(a, b, c, d, n, col) { this.tri(a, b, c, n, col); this.tri(a, c, d, n, col); }
  // an upright box: centre (x, z), along unit (ux, uz) half length hl, across half width hw, from y0 to y1 (no bottom)
  box(x, z, ux, uz, hl, hw, y0, y1, col, top = col) {
    const vx = -uz, vz = ux, P = (s, t, y) => [x + ux * s + vx * t, y, z + uz * s + vz * t];
    const sides = [[[-hl, -hw], [hl, -hw], [-vx, 0, -vz]], [[hl, -hw], [hl, hw], [ux, 0, uz]], [[hl, hw], [-hl, hw], [vx, 0, vz]], [[-hl, hw], [-hl, -hw], [-ux, 0, -uz]]];
    for (const [[s0, t0], [s1, t1], n] of sides) this.quad(P(s0, t0, y0), P(s1, t1, y0), P(s1, t1, y1), P(s0, t0, y1), n, col);
    this.quad(P(-hl, -hw, y1), P(hl, -hw, y1), P(hl, hw, y1), P(-hl, hw, y1), [0, 1, 0], top);
  }
  mesh(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material); m.matrixAutoUpdate = false;
    return m;
  }
}

// a hedge from a to b (centre line), h tall, d deep: a box with chamfered top edges, darker at the foot
function hedge(B, ax, az, bx, bz, y0, y1, d, col) {
  const L = Math.hypot(bx - ax, bz - az); if (L < 0.3) return;
  const ux = (bx - ax) / L, uz = (bz - az) / L, vx = -uz, vz = ux, h = y1 - y0, w = d / 2;
  const prof = [[-w, 0], [-w, h * 0.72], [-w * 0.55, h], [w * 0.55, h], [w, h * 0.72], [w, 0]];
  const dark = col.map(c => c * 0.75);
  const P = (s, t, y) => [ax + ux * s + vx * t, y0 + y, az + uz * s + vz * t];
  for (let i = 0; i + 1 < prof.length; i++) {
    const [t0, y0p] = prof[i], [t1, y1p] = prof[i + 1], nt = -(y1p - y0p), ny = t1 - t0, nl = Math.hypot(nt, ny) || 1; // outward
    B.quad(P(0, t0, y0p), P(L, t0, y0p), P(L, t1, y1p), P(0, t1, y1p), [vx * nt / nl, ny / nl, vz * nt / nl], i === 0 || i === 4 ? dark : col);
  }
  for (const [s, sg] of [[0, -1], [L, 1]]) { // ends
    const c = P(s, 0, h * 0.5);
    for (let i = 0; i + 1 < prof.length; i++) B.tri(c, P(s, prof[i][0], prof[i][1]), P(s, prof[i + 1][0], prof[i + 1][1]), [ux * sg, 0, uz * sg], col);
  }
}

// The dressing of a tile's own houses (plans already made). opts: { mobile }. Returns { group, update, stats }.
export function* lotDressingSteps(buildings, heightAt, opts = {}) {
  MAT ??= Object.assign(solidMaterial(), { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
  const chunks = new Map(), CH = 500, stats = { walks: 0, mailboxes: 0, shrubs: 0, hedges: 0, fences: 0 };
  const bag = (x, z) => { const k = `${Math.floor(x / CH)},${Math.floor(z / CH)}`; let B = chunks.get(k); if (!B) chunks.set(k, B = new Bag()); return B; };
  let n = 0;
  for (const b of buildings) {
    if ((++n & 31) === 0) yield 'd-lots';
    const P = PLANS.get(b.ct ?? b); if (!P || P.front == null) continue;
    const B = bag(P.fp[0], P.fp[1]), j = k => hash(b.id + k);
    if (P.walk) { // concrete (older houses: some brick) laid on the ground, a piece every ~1.5 m
      const [[ax, az], [bx, bz]] = P.walk, L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 1.5)), ux = (bx - ax) / L, uz = (bz - az) / L, hw = 0.55;
      const col = (P.S.yr || 1950) < 1940 && j('wb') < 0.25 ? C.brickWalk : C.walk;
      for (let k = 0; k < m; k++) {
        const s0 = L * k / m, s1 = L * (k + 1) / m, p0 = [ax + ux * s0, az + uz * s0], p1 = [ax + ux * s1, az + uz * s1];
        const y0 = heightAt(...p0) + 0.04, y1 = heightAt(...p1) + 0.04;
        B.quad([p0[0] + uz * hw, y0, p0[1] - ux * hw], [p1[0] + uz * hw, y1, p1[1] - ux * hw], [p1[0] - uz * hw, y1, p1[1] + ux * hw], [p0[0] - uz * hw, y0, p0[1] + ux * hw], [0, 1, 0], col);
      }
      stats.walks++;
    }
    if (P.mail) { // post and box, the box's door to the road
      const [x, z, dx, dz] = P.mail, y = heightAt(x, z), postCol = j('mp') < 0.6 ? C.post : j('mp') < 0.85 ? C.wood : C.black;
      B.box(x, z, dx, dz, 0.05, 0.05, y - 0.1, y + 1.0, postCol);
      B.box(x + dx * 0.1, z + dz * 0.1, dx, dz, 0.25, 0.1, y + 1.0, y + 1.24, j('mc') < 0.75 ? C.black : lin('#4a5a4a'));
      stats.mailboxes++;
    }
    if (P.shrubs) for (const [ax, az, bx, bz, h, d] of P.shrubs) {
      const y = Math.min(heightAt(ax, az), heightAt(bx, bz)) - 0.1;
      hedge(B, ax, az, bx, bz, y, y + 0.1 + h, d, C.shrubs[Math.floor(j('sc') * C.shrubs.length)]);
      stats.shrubs++;
    }
    if (P.edge) for (const [ax, az, bx, bz] of P.edge.segs) {
      const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      if (P.edge.kind === 'hedge') {
        const m = Math.max(1, Math.ceil(L / 6)), h = 0.9 + j('eh') * 0.6;
        for (let k = 0; k < m; k++) { const p0 = [ax + ux * L * k / m, az + uz * L * k / m], p1 = [ax + ux * L * (k + 1) / m, az + uz * L * (k + 1) / m], y = Math.min(heightAt(...p0), heightAt(...p1)) - 0.1;
          hedge(B, ...p0, ...p1, y, y + h, 0.9, C.shrubs[Math.floor(j('ec') * C.shrubs.length)]); }
        stats.hedges++;
      } else { // posts every ~2.4 m, two rails
        const col = P.edge.kind === 'white' ? C.white : C.rail, m = Math.max(1, Math.round(L / 2.4));
        let prev = null;
        for (let k = 0; k <= m; k++) {
          const x = ax + ux * L * k / m, z = az + uz * L * k / m, y = heightAt(x, z);
          B.box(x, z, ux, uz, 0.06, 0.06, y - 0.1, y + 1.05, col);
          if (prev) for (const r of [0.45, 0.9]) {
            const [px, pz, py] = prev, v = [-uz * 0.03, 0, ux * 0.03];
            B.quad([px + v[0], py + r - 0.06, pz + v[2]], [x + v[0], y + r - 0.06, z + v[2]], [x + v[0], y + r + 0.06, z + v[2]], [px + v[0], py + r + 0.06, pz + v[2]], [-uz, 0, ux], col);
            B.quad([x - v[0], y + r - 0.06, z - v[2]], [px - v[0], py + r - 0.06, pz - v[2]], [px - v[0], py + r + 0.06, pz - v[2]], [x - v[0], y + r + 0.06, z - v[2]], [uz, 0, -ux], col);
            B.quad([px + v[0], py + r + 0.06, pz + v[2]], [x + v[0], y + r + 0.06, z + v[2]], [x - v[0], y + r + 0.06, z - v[2]], [px - v[0], py + r + 0.06, pz - v[2]], [0, 1, 0], col);
          }
          prev = [x, z, y];
        }
        stats.fences++;
      }
    }
  }
  yield 'd-lots';
  const group = new THREE.Group(); group.name = 'lots';
  let triangles = 0;
  for (const B of chunks.values()) { if (!B.P.length) continue; const m = B.mesh(MAT); triangles += B.P.length / 9; group.add(m); }
  const far = opts.mobile ? 220 : 340;
  const update = cam => { for (const m of group.children) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(cam) - s.radius < far; } };
  return { group, update, stats: { ...stats, meshes: group.children.length, triangles: Math.round(triangles) } };
}
