// landmarks/blue-back-barnes.js: the Barnes & Noble / Cinépolis / Crate & Barrel block of Blue Back Square (OSM
// w138368403), between the library plaza (north), Isham Road (east), Memorial Road (south) and South Main Street (west).
//
// Sources: Google Street View (user-authorised visual reference; 2018-05 and 2024-09 panoramas on South Main, Memorial
// Rd, Isham Rd and the library plaza) and Google satellite imagery for the layout; USGS 2016 LiDAR (scratch raster of
// the cached point cloud) for heights; OSM for the footprint. Nothing from those images is used as a texture.
// - It is three buildings under one outline. LiDAR (absolute heights): the main block's flat roof ~9.5 with ~10.8
//   parapets; the south strip ~5.0 (6.2 parapets); a slate ridge ~13.3 and a 23.5 m clock tower on the South Main end.
//   Ground falls from ~+1 on South Main to ~-5.4 on Isham Rd.
// - South Main end: a two-storey red-brick building with a slate gable roof, stepped brick end walls with chimneys and
//   a white entablature; a pedimented four-column portico on the street, three arched windows over three doors behind
//   it; a white clock tower with a gold dome on the ridge behind the pediment. Fleming's (black awnings, white sign
//   on the brick) in the north half, a restaurant with white awnings in the south half; fenced brick patios either
//   side of the portico, a lawn and planting bed in front.
// - Crate & Barrel: the whole white south strip. A tall one-storey glass front on white square columns at the South
//   Main corner with CRATE&BARREL on the parapet (lawn, concrete planters and a brick walk in front); a white wall,
//   two transformer cabinets and a two-bay loading dock with a grey panel band on Memorial Rd; two storeys of glass
//   and louvres between white piers towards Isham Rd; a glazed clerestory along the roof.
// - Cinépolis (opened 2007 as Criterion Cinemas at Blue Back Square; Cinépolis from 2016, a luxury refit in 2019):
//   the entrance is on the library side, at the east end of a paved terrace that runs level from the brick court
//   off South Main (round stone planter, tree) along Fleming's north front (buff piers, white windows, dark awnings)
//   to the cinema. The doors face WEST down the terrace, in the short wall where the block steps north: a bank of
//   seven red-framed glass doors under a red transom grid, a red-framed poster case beside them on Fleming's front,
//   and a deep black marquee over them (downlit soffit; white changeable-letter boards with the Cinépolis name over
//   each, a third board on its north end) that runs on past the corner over the head of a narrow fenced passage. The
//   passage carries on east along the cinema's brick north wall to a door in the buff-brick stair tower, which has a
//   small Cinépolis blade sign; a tall vertical blade sign hangs on the Isham Rd face. North of the terrace, below
//   it, is the walk past the library's south wall: the terrace's edge is a ~3 m brick retaining wall with an iron
//   fence on stone-capped piers, painted with the alphabet in big serif letters ("a" at the stair tower ... "xyz!"
//   at the west end, white, red, blue and rust), a WEST HARTFORD tile panel past the "!", a planting bed behind a
//   low stone curb at its foot; steps climb from the walk's west end to the South Main court, and the plaza steps
//   drop from its east end. The game's ground is one smooth ramp there (terrace and walk within ~0.3 m), so the
//   terrace is paving on the ground and the wall stands about a metre high; the visitor's route is the real one
//   (from South Main along the terrace, or from the plaza up past the stair tower along the passage).
//   Sources: Google Street View, May 2018 panoramas on the terrace (pano ffOXeNqMiqWNCTXXMCc49g, t5IeRwG-svqZGmbIdNC8MA),
//   the walk below it (qawU2DTg9gzqdiC3g9V7yw) and the South Main court (Ph-dh56zGPl2Xsx88u6BUA), reference only;
//   Wikimedia Commons, "Blue Back Square in West Hartford, Connecticut, August 10, 2008.jpg" and "Outside the library
//   at Blue Back Square in West Hartford, Connecticut, August 10, 2008.jpg" (the plaza, the stair tower, the CRITERION
//   blade on Isham Rd), "2 Blue Back Square June 2012.jpg"; history from https://cinematreasures.org/theaters/22142,
//   https://we-ha.com/cinepolis-west-hartford-reopens-as-luxury-cinema-complex and
//   https://we-ha.com/cinepolis-reveals-renovation-plans-for-west-hartford-movie-theater.
// - Barnes & Noble: a tall tan drum at the plaza / Isham corner, proud of the brick, with BARNES & NOBLE /
//   BOOKSELLERS round its top, a two-storey glass bay between two broad piers, a curved canopy over the doors and the
//   name again on a panel above it; red brick with tall windows over a shop storey with black awnings either side.
// - The plaza east of the cinema steps: blue picnic tables under blue umbrellas, a timber pergola on paired white
//   columns by Isham Rd (LiDAR ~4.2 m), a blue bench, grey bowl planters, double-globe lamps, and the wide steps down
//   from the walk below the cinema terrace (level treads with risers over the game's ramp, a cheek wall and rail).
//   The library's own white colonnade on the plaza is built by center-d-library.js.
// - The old model's tall 19 m "cinema" mass over the west half is gone: LiDAR has no such thing.
import { BB } from './blue-back-kit.js';
import { makeBC } from './town-bishops-kit.js';

const BRICK = BB.brick, BRICK_C = '#8f4634', STONE = BB.stone, TRIM = '#eeeae1', TRIM_SH = '#ded8cc', SLATE = '#5c5a61',
  WHITE = '#efede7', WHITE_SH = '#dcd9d2', PANEL = '#a9adb0', GLASS = '#39414e', GLASS_UP = '#4f5d70', IRON = '#26282b',
  GOLD = '#c9a24b', BUFF = '#d5c3a1', BUFF_DK = '#c2ae8a', RED = '#8a2a2a', AWN = '#232326', AWN_W = '#dedcd6',
  PAVER = '#9b6b58', PAVE = '#bcb6aa', MULCH = '#5c3426', SHRUB = '#41623a', SHRUB2 = '#55703f', PLANTER = '#bdb8ae',
  UMB = '#a8323a', XFMR = '#3d5843', DOOR = '#2e2b2a', YELLOW = '#d6b23a', ROOF = '#67656a';

export default function blueBackBarnes(ctx) {
  const K = makeBC(ctx), { THREE } = ctx, { Y, gy, ring } = K;
  const V = (x, z) => ring.reduce((b, p) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? p : b), ring[0]);
  const lerp2 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

  // ---- the South Main frame: t south along the street face (0 at the north-west corner), s inward (east) -------------
  const NW = V(24.9, 136.4), SW = V(20.0, 175.4);
  const F = K.axes(NW, [SW[0] - NW[0], SW[1] - NW[1]]), L = Math.hypot(SW[0] - NW[0], SW[1] - NW[1]);
  const W = (t, s) => F.xz(t, s), P3 = (t, s, y) => { const [x, z] = W(t, s); return [x, y, z]; };
  const ryF = -Math.atan2(F.u[1], F.u[0]);
  const fbox = (t0, t1, s0, s1, y0, y1, col) => { const [x, z] = W((t0 + t1) / 2, (s0 + s1) / 2); K.box(x, y0, z, t1 - t0, y1 - y0, s1 - s0, col, ryF); };
  const DEP = 13;                                       // the classical building's depth (slate roof ridge at DEP / 2)

  // ---- the three parts ------------------------------------------------------------------------------------------------
  const NE = V(56.7, 139.7), north = (() => { // the main block's north edge meets the classical building's back wall
    const f = DEP / F.ts(NE)[1]; return lerp2(NW, NE, f);
  })();
  const ISH0 = V(106.3, 147.6), ISH1 = V(116.2, 188.1), isham = lerp2(ISH0, ISH1, (172.5 - ISH0[1]) / (ISH1[1] - ISH0[1]));
  const back = W(L, DEP);
  // where the main block's roof meets Crate & Barrel's (LiDAR: a shallow bow from South Main to Isham Rd), west -> east
  const seam = [[36, 178.9], [48, 181.5], [72, 181.5], [86, 178.5], [100, 175.5]];
  const C = [99.6, 146.8], R = 7.4;                     // the rotunda at the plaza / Isham corner
  const classical = K.rect(F, 0, L, 0, DEP);
  const tower = K.pos([V(70.7, 135.0), V(70.9, 132.2), V(78.8, 130.7), V(80.5, 138.3)]);
  const main = K.pos([north, NE, V(57.8, 133.3), V(70.7, 135.0), V(80.5, 138.3), V(96.6, 140.1), C, ISH0, isham, ...seam.slice().reverse(), back]);
  const cb = K.pos([isham, ISH1, V(66.3, 199.9), V(65.4, 196.5), V(16.2, 209.3), V(14.3, 199.5), V(13.4, 184.9), V(17.3, 184.9),
    V(17.3, 175.1), SW, back, ...seam]);

  const yMain = Y(10.2), yCB = Y(6.1), yCBroof = Y(5.0), yEave = Y(10.4), yRidge = Y(13.3);
  const mainE = K.flat(main, yMain, BRICK, { others: [classical, cb, tower], coping: STONE, cap: ROOF });
  const cbE = K.flat(cb, yCB, WHITE, { others: [main, classical], coping: WHITE_SH, cap: ROOF });
  K.prism(classical, K.foot, yEave, BRICK_C);
  K.rtus(K.insetRing(main, 6), yMain, 14, { seed: 7, inset: 2, size: [2.6, 1.8] });
  K.rtus(K.insetRing(cb, 4), yCB, 4, { seed: 3, inset: 2, size: [3.2, 2.2] });

  // the clerestory along Crate & Barrel's roof by the seam (LiDAR ~7.2; a long white skylight bar from the air)
  {
    const a = [40, 183.6], b = [98, 179.6], Lc = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    const m = lerp2(a, b, 0.5);
    K.box(m[0], yCB - 0.2, m[1], Lc, Y(7.0) - yCB + 0.2, 3.0, GLASS_UP, ry);
    K.box(m[0], Y(7.0), m[1], Lc + 0.3, 0.25, 3.3, WHITE, ry);
    for (let k = 0; k <= 16; k++) { const p = lerp2(a, b, k / 16); K.box(p[0], yCB - 0.1, p[1], 0.16, Y(7.0) - yCB + 0.1, 3.12, WHITE, ry); }
  }

  // ground under an edge point (0.6 m out)
  const GL = (e, s) => { const [x, z] = e.at(Math.min(e.len - 0.2, Math.max(0.2, s)), 0.6); return gy(x, z); };
  const mid = e => e.at(e.len / 2, 0);
  const isEdge = (e, x, z, r = 2.5) => { const [mx, mz] = mid(e); return Math.hypot(mx - x, mz - z) < r; };
  const sOn = (e, x, z) => (x - e.ax) * e.ux + (z - e.az) * e.uz;           // a point's s along edge e
  // distances along edge e measured from its end nearest p -> e's own s (rings may run either way round)
  const from = (e, p) => (sOn(e, ...p) < e.len / 2 ? d => d : d => e.len - d);
  const span = (e, p, d0, d1) => { const f = from(e, p), a = f(d0), b = f(d1); return [Math.min(a, b), Math.max(a, b)]; };

  // ---- shared facade pieces ---------------------------------------------------------------------------------------
  function sash(e, c, w, y0, y1, d = 0) { K.sash(e, c, w, y0, y1, { glass: GLASS_UP, frame: TRIM, d }); }
  function awning(e, c, w, y, col) {                      // a sloped fabric awning with a valance, top edge at y
    e.box(c - w / 2, c + w / 2, y - 0.12, y, 0, 1.5, col, 0.42);
    e.box(c - w / 2, c + w / 2, y - 0.78, y - 0.55, 1.32, 1.4, col);
  }
  // white square columns and glass between them (Crate & Barrel), from the local ground to a band under the parapet
  function cbGlass(e, s0, s1, { yTop = yCB, bay = 4.4, canopy = false, louvres = false, band = false } = {}) {
    if (s1 - s0 < 1.5) return;
    const n = Math.max(1, Math.round((s1 - s0) / bay)), bw = (s1 - s0) / n;
    for (let i = 0; i < n; i++) {
      const c = s0 + bw * (i + 0.5), gl = GL(e, c), yg = louvres ? gl + 4.1 : Math.min(yTop - 1.6, gl + 4.3);
      e.box(c - bw / 2, c + bw / 2, gl - 0.6, gl + 0.25, -0.2, 0.1, PANEL);
      e.plane(c - bw / 2 + 0.3, c + bw / 2 - 0.3, gl + 0.25, yg, 0.06, GLASS);
      for (const k of [1, 2]) e.box(c - bw / 2 + 0.3, c + bw / 2 - 0.3, gl + 0.25 + (yg - gl - 0.25) * k / 3 - 0.04, gl + 0.25 + (yg - gl - 0.25) * k / 3 + 0.04, 0.02, 0.12, '#c9ccce');
      e.box(c - 0.05, c + 0.05, gl + 0.25, yg, 0.02, 0.12, '#c9ccce');
      if (louvres && yTop - gl > 7.5) {                    // the upper storey: glass behind horizontal grey louvres
        e.plane(c - bw / 2 + 0.3, c + bw / 2 - 0.3, gl + 5.0, yTop - 1.2, 0.06, GLASS_UP);
        for (let y = gl + 5.2; y < yTop - 1.3; y += 0.42) e.box(c - bw / 2 + 0.3, c + bw / 2 - 0.3, y, y + 0.1, 0.1, 0.4, '#d3d5d6');
      }
    }
    for (let i = 0; i <= n; i++) { const s = s0 + bw * i; e.box(s - 0.32, s + 0.32, GL(e, s) - 0.6, band ? GL(e, s) + 4.3 : yTop - 0.6, -0.2, 0.42, WHITE); } // (under a lettered band: stop below it)
    if (canopy) e.bays(s0, s1, 12, c => { e.box(c - 5.6, c + 5.6, GL(e, c) + 4.35, GL(e, c) + 4.5, 0.42, 1.9, '#5e6164'); });
  }
  function xfmr(x, z, ry) { const y = gy(x, z); K.box(x, y - 0.2, z, 1.9, 1.75, 1.3, XFMR, ry); K.box(x, y - 0.3, z, 2.1, 0.35, 1.5, PLANTER, ry); }
  function bollard(x, z, col = YELLOW) { K.cyl(x, z, 0.13, 0.13, gy(x, z) - 0.2, gy(x, z) + 1.05, col, 8); }
  function shrub(x, z, r = 0.6, col = SHRUB) { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1, 0.75, 1); K.add(g.translate(x, gy(x, z) + r * 0.55, z), col); }

  // ---- Crate & Barrel's faces -------------------------------------------------------------------------------------
  const mem0 = V(65.4, 196.5), mem1 = V(16.2, 209.3);
  for (const e of cbE) {
    const [mx, mz] = mid(e);
    if (isEdge(e, (isham[0] + ISH1[0]) / 2, (isham[1] + ISH1[1]) / 2)) {              // Isham Rd: two storeys of glass
      cbGlass(e, 0, e.len, { canopy: true, louvres: true });
      e.box(-0.3, e.len + 0.3, Y(7.4), Y(7.8), -0.3, 0.35, WHITE_SH);                  // the raised corner parapet
      e.box(0, e.len, yCB, Y(7.4), -0.3, 0.05, WHITE);
    } else if (e.len > 40 && mz > 185 && mx > 70) {                                      // Memorial Rd east
      const [g0, g1] = span(e, ISH1, 0, e.len * 0.55), [w0, w1] = span(e, ISH1, e.len * 0.55, e.len);
      cbGlass(e, g0, g1, { canopy: true, louvres: true });
      for (let s = w0 + 4; s < w1 - 2; s += 7) e.box(s - 0.3, s + 0.3, GL(e, s) - 0.6, yCB - 0.6, -0.2, 0.3, WHITE_SH);
      e.box(w0, w1, GL(e, (w0 + w1) / 2) + 3.1, GL(e, (w0 + w1) / 2) + 3.25, -0.2, 0.08, WHITE_SH);
    } else if (e.len > 40 && mz > 195) {                                                 // Memorial Rd west
      const f = from(e, mem0), dk = f(12), dir = f(1) - f(0);                            // dk: the dock's east end
      // the loading dock: two bays under a grey metal-panel band
      const [p0, p1] = span(e, mem0, 10.5, 25), gm = GL(e, (p0 + p1) / 2);
      e.box(p0, p1, gm + 4.6, yCB - 0.6, -0.2, 0.12, PANEL);
      for (let y = gm + 4.9; y < yCB - 0.8; y += 0.5) e.box(p0, p1, y, y + 0.06, 0.12, 0.17, '#959a9e');
      for (const c of [dk + dir * 2.5, dk + dir * 9]) {
        const gl = GL(e, c);
        e.box(c - 2.1, c + 2.1, gl - 0.1, gl + 4.0, -0.2, 0.05, '#2c2c2e');
        e.box(c - 2.3, c + 2.3, gl + 4.0, gl + 4.25, -0.2, 0.14, PANEL);
        for (const sd of [-1, 1]) { const [x, z] = e.at(c + sd * 2.6, 0.5); bollard(x, z); }
      }
      { const c = dk + dir * 5.7, gl = GL(e, c); e.box(c - 0.55, c + 0.55, gl, gl + 2.2, -0.1, 0.07, '#d7d6d1'); }
      // the white wall (panel joints) with two transformer cabinets in front
      const [j0, j1] = span(e, mem0, 0, e.len - 9);
      for (let y = 2; y < 6; y += 3.2) e.box(j0, j1, GL(e, e.len / 2) + y - 0.02, GL(e, e.len / 2) + y + 0.03, 0.0, 0.04, WHITE_SH);
      for (const d of [e.len - 18.5, e.len - 14]) { const [x, z] = e.at(f(d), 1.6); xfmr(x, z, -Math.atan2(e.uz, e.ux)); }
      // the glass corner at the west end
      const [q0, q1] = span(e, mem0, e.len - 9, e.len);
      cbGlass(e, q0, q1, { bay: 4.5 });
    } else if (mx < 18.5 && e.len > 12) {                                               // the corner on South Main: CRATE&BARREL
      cbGlass(e, 0, e.len, { bay: 4.2, band: true });
      const yb = GL(e, e.len / 2) + 4.25;
      e.box(-0.3, e.len + 0.3, yb, yCB + 0.1, -0.3, 0.32, WHITE);
      K.text(e, from(e, V(13.4, 184.9))(e.len / 2 + 0.5), (yb + yCB) / 2 - 0.62, 'CRATE&BARREL', { h: 1.25, col: '#2a2a2c', d: 0.38, w: e.len - 2.8, bold: 0.12 }); // (clear of the jog's band at the north end)
    } else if (mx < 19 && e.len > 2.5) {                                                // the other short glass faces on the corner
      cbGlass(e, 0, e.len, { bay: 4.2, band: true });
      e.box(-0.3, e.len + 0.3, GL(e, e.len / 2) + 4.25, yCB + 0.1, -0.3, 0.32, WHITE);
    } else if (e.len > 1) {
      for (let s = 3; s < e.len - 1; s += 7) e.box(s - 0.3, s + 0.3, GL(e, s) - 0.6, yCB - 0.6, -0.2, 0.25, WHITE_SH);
    }
  }
  // the corner's lawn: concrete planter boxes with clipped shrubs (and no generic tree in them)
  {
    const e = cbE.find(e => K.inside(...e.at(e.len / 2, -1), cb) && e.at(e.len / 2, 0)[0] < 15 && e.len > 12);
    if (e) for (const [s, d] of [[2.5, 3.6], [5.4, 5.8], [8.3, 3.8], [10.6, 6.2], [12.8, 3.7]]) {
      const [x, z] = e.at(s, d), y = gy(x, z), ry = -Math.atan2(e.uz, e.ux);
      K.box(x, y - 0.2, z, 1.3, 0.75, 1.3, PLANTER, ry); K.box(x, y + 0.5, z, 1.45, 0.1, 1.45, '#cfcac0', ry);
      const g = new THREE.IcosahedronGeometry(0.62, 0); g.scale(1, 0.7, 1); K.add(g.translate(x, y + 0.85, z), s > 8 ? SHRUB2 : SHRUB);
    }
  }

  // ---- the classical building on South Main --------------------------------------------------------------------------
  const tc = 18.1, pt0 = 11.8, pt1 = 24.4;                  // the portico's centre and extent along t
  {
    // slate gable roof between stepped brick end walls; the slopes run 5 cm into the end walls
    const h = DEP / 2, ov = 0.4, slope = (yRidge - yEave) / h, yo = yEave - slope * ov;
    for (const sd of [-1, 1]) {
      const sE = h + sd * (h + ov);
      K.quad(P3(-0.05, sE, yo), P3(L + 0.05, sE, yo), P3(L + 0.05, h, yRidge), P3(-0.05, h, yRidge), SLATE, [F.v[0] * sd, 1, F.v[1] * sd]);
      K.quad(P3(-0.05, sE, yo - 0.12), P3(L + 0.05, sE, yo - 0.12), P3(L + 0.05, h + sd * h, yEave - 0.1), P3(-0.05, h + sd * h, yEave - 0.1), TRIM_SH, [0, -1, 0]);
    }
    for (const [a, out] of [[0, -1], [L, 1]]) {
      const af = a + out * 0.14, ab = a - out * 0.3, ytop = yRidge + 0.7;
      const pts = (aa, dy) => [P3(aa, -0.1, yEave - 0.5 + dy), P3(aa, DEP + 0.1, yEave - 0.5 + dy), P3(aa, h, ytop + dy)];
      const [f0, f1, f2] = pts(af, 0), [b0, b1, b2] = pts(ab, 0);
      K.tri(f0, f1, f2, BRICK_C, [F.u[0] * out, 0, F.u[1] * out]);
      K.tri(b0, b1, b2, BRICK_C, [-F.u[0] * out, 0, -F.u[1] * out]);
      for (const [p, q] of [[f0, f2], [f1, f2]]) {                                      // stone coping on the rakes
        const dv = [(q[0] - p[0]), (q[1] - p[1]), (q[2] - p[2])];
        const A = P3(af + out * 0.08, 0, 0), B = P3(ab - out * 0.08, 0, 0), off = [B[0] - A[0], 0, B[2] - A[2]];
        const p0 = [p[0] + F.u[0] * out * 0.08, p[1] + 0.12, p[2] + F.u[1] * out * 0.08];
        K.quad(p0, [p0[0] + dv[0], p0[1] + dv[1], p0[2] + dv[2]], [p0[0] + dv[0] + off[0], p0[1] + dv[1], p0[2] + dv[2] + off[2]], [p0[0] + off[0], p0[1], p0[2] + off[2]], STONE, [0, 1, 0]);
        K.quad(p0, [p0[0] + dv[0], p0[1] + dv[1], p0[2] + dv[2]], [p0[0] + dv[0], p0[1] + dv[1] - 0.2, p0[2] + dv[2]], [p0[0], p0[1] - 0.2, p0[2]], STONE, [F.u[0] * out, 0, F.u[1] * out]);
      }
      const ts = a + out * 0.2 - out * 1.0, sc = a === 0 ? 8.2 : 2.2;                     // the chimney stack
      fbox(ts - 0.75, ts + 0.75, sc - 1.1, sc + 1.1, yRidge - 2.2, Y(14.4), BRICK_C);
      fbox(ts - 0.9, ts + 0.9, sc - 1.25, sc + 1.25, Y(14.4), Y(14.65), STONE);
    }
  }
  const cE = K.edges(classical);
  const eW = cE.find(e => e.nx < -0.9), eN = cE.find(e => e.nz < -0.9), eS = cE.find(e => e.nz > 0.9);
  const sW = t => sOn(eW, ...W(t, 0));                       // t -> s on the street face
  {
    const e = eW, yS = Y(4.9);
    // white entablature and a stone string course right round the three visible faces
    for (const f of [eW, eN, eS]) {
      f.box(-0.4, f.len + 0.4, yEave - 0.95, yEave, -0.3, 0.3, TRIM);
      f.box(-0.55, f.len + 0.55, yEave - 0.12, yEave + 0.1, -0.3, 0.5, TRIM);
      f.box(-0.12, f.len + 0.12, yS, yS + 0.3, -0.3, 0.12, STONE);
      f.box(-0.08, f.len + 0.08, GL(f, f.len / 2) - 0.6, GL(f, f.len / 2) + 0.45, -0.3, 0.08, STONE);
    }
    // the wings: four sashes upstairs, shopfronts under awnings (black for Fleming's, white to the south)
    const wing = (ta, tb, n, awn, long) => {
      const s0 = Math.min(sW(ta), sW(tb)), s1 = Math.max(sW(ta), sW(tb)), bw = (s1 - s0) / n;
      for (let i = 0; i < n; i++) {
        const c = s0 + bw * (i + 0.5), gl = GL(e, c);
        sash(e, c, 1.45, Y(5.7), Y(8.3));
        e.plane(c - bw / 2 + 0.5, c + bw / 2 - 0.5, gl + 0.55, gl + 3.1, 0.06, GLASS);
        e.box(c - bw / 2 + 0.4, c + bw / 2 - 0.4, gl + 3.1, gl + 3.25, -0.1, 0.12, '#2d2d30');
        e.box(c - 0.05, c + 0.05, gl + 0.55, gl + 3.1, 0.02, 0.12, '#2d2d30');
        if (!long) awning(e, c, bw - 0.9, gl + 3.6, awn);
      }
      if (long) for (const [a, b] of long) { const c = s0 + (s1 - s0) * (a + b) / 2, w = (s1 - s0) * (b - a); awning(e, c, w, GL(e, c) + 3.6, awn); }
    };
    wing(0.6, pt0 - 0.4, 4, AWN, null);
    wing(pt1 + 0.4, L - 0.6, 4, AWN_W, [[0.03, 0.22], [0.27, 0.97]]);
    { const s = sW(6), gl = GL(e, s); K.text(e, s, gl + 3.95, "FLEMING'S", { h: 0.55, col: TRIM, d: 0.12, w: 5.6, bold: 0.1 }); }
    // behind the portico: three arched windows over three doors
    for (const k of [-1, 0, 1]) {
      const c = sW(tc + k * 3.5), gl = GL(e, c) + 0.55;
      K.archWindow(e, c, 1.5, Y(5.8), Y(7.9), { glass: GLASS_UP, frame: TRIM });
      e.box(c - 0.95, c + 0.95, gl, gl + 3.1, -0.1, 0.1, TRIM);
      e.box(c - 0.75, c + 0.75, gl, gl + 2.4, 0.1, 0.15, DOOR);
      e.plane(c - 0.75, c + 0.75, gl + 2.5, gl + 2.95, 0.16, GLASS);
    }
    // the north and south ends: two sashes upstairs, one down
    for (const f of [eN, eS]) for (const k of [0.3, 0.7]) { sash(f, f.len * k, 1.3, Y(5.7), Y(8.3)); if (k < 0.5) sash(f, f.len * k, 1.3, GL(f, f.len * k) + 1.2, GL(f, f.len * k) + 3.2); }
  }
  // the portico: podium and steps, four columns, entablature, pediment under a slate cross gable
  {
    const gl = gy(...W(tc, -3)), yP = gl + 0.55, yC = Y(9.3), ped = '#e5dfd3';
    fbox(pt0 - 0.2, pt1 + 0.2, -2.9, 0.1, gl - 0.6, yP, STONE);
    fbox(pt0 + 1.5, pt1 - 1.5, -3.5, -2.9, gl - 0.6, gl + 0.37, STONE);
    fbox(pt0 + 1.5, pt1 - 1.5, -4.1, -3.5, gl - 0.6, gl + 0.19, STONE);
    for (const t of [pt0 + 0.8, tc - 1.9, tc + 1.9, pt1 - 0.8]) { const [x, z] = W(t, -2.1); K.column(x, z, 0.42, yP, yC, TRIM, 12); }
    fbox(pt0 - 0.1, pt1 + 0.1, -2.65, 0.1, yC, yEave, TRIM);
    fbox(pt0 - 0.3, pt1 + 0.3, -2.9, 0.1, yEave - 0.12, yEave + 0.12, TRIM);
    const yA = Y(12.8);
    K.tri(P3(pt0 - 0.1, -2.6, yEave + 0.1), P3(pt1 + 0.1, -2.6, yEave + 0.1), P3(tc, -2.6, yA), ped, [-F.v[0], 0, -F.v[1]]);
    for (const sd of [-1, 1]) {
      const te = sd < 0 ? pt0 - 0.45 : pt1 + 0.45, ye = yEave + 0.05;
      K.quad(P3(te, -3.0, ye), P3(te, 6.4, ye), P3(tc, 6.4, yA + 0.25), P3(tc, -3.0, yA + 0.25), SLATE, [F.u[0] * sd, 1, F.u[1] * sd]);
      K.quad(P3(te, -3.0, ye), P3(tc, -3.0, yA + 0.25), P3(tc, -3.0, yA + 0.02), P3(te, -3.0, ye - 0.22), TRIM, [-F.v[0], 0, -F.v[1]]); // raking cornice
    }
    // the clock tower on the ridge: square white base with clock faces, arched belfry, octagonal lantern, gold dome
    const sc = DEP / 2, [cx, cz] = W(tc, sc);
    const sq = K.rect(F, tc - 2.1, tc + 2.1, sc - 2.1, sc + 2.1);
    K.prism(sq, Y(12.2), Y(16.4), TRIM);
    fbox(tc - 2.35, tc + 2.35, sc - 2.35, sc + 2.35, Y(16.4), Y(16.75), TRIM_SH);
    const bel = K.rect(F, tc - 1.55, tc + 1.55, sc - 1.55, sc + 1.55);
    K.prism(bel, Y(16.75), Y(19.1), TRIM);
    fbox(tc - 1.8, tc + 1.8, sc - 1.8, sc + 1.8, Y(19.1), Y(19.35), TRIM_SH);
    for (const e of K.edges(sq)) {
      const [x, z] = e.at(e.len / 2, 0.06), th = Math.atan2(e.nx, e.nz);
      K.add(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 20).rotateX(Math.PI / 2).rotateY(th).translate(x, Y(14.6), z), '#2b2b2e');
      const [x2, z2] = e.at(e.len / 2, 0.11);
      K.add(new THREE.CylinderGeometry(0.88, 0.88, 0.06, 20).rotateX(Math.PI / 2).rotateY(th).translate(x2, Y(14.6), z2), '#f4f1e8');
      e.box(e.len / 2 - 0.04, e.len / 2 + 0.04, Y(14.6), Y(15.25), 0.15, 0.19, '#2b2b2e');
      e.box(e.len / 2 - 0.04, e.len / 2 + 0.45, Y(14.56), Y(14.64), 0.15, 0.19, '#2b2b2e');
    }
    for (const e of K.edges(bel)) e.arch(e.len / 2, 1.1, Y(17.1), Y(18.3), 0.05, '#3a3d42');
    K.cyl(cx, cz, 1.25, 1.25, Y(19.35), Y(21.0), TRIM, 8);
    K.cyl(cx, cz, 1.45, 1.45, Y(21.0), Y(21.25), TRIM_SH, 8);
    K.add(new THREE.SphereGeometry(1.25, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(cx, Y(21.25), cz), GOLD);
    K.cyl(cx, cz, 0.12, 0.06, Y(22.4), Y(23.4), GOLD, 6);
    K.cyl(cx, cz, 0.03, 0.03, Y(23.4), Y(24.6), '#2b2b2e', 4);
    K.box(cx, Y(24.0), cz, 1.1, 0.06, 0.06, '#2b2b2e', ryF);
    K.box(cx, Y(24.0), cz, 0.06, 0.06, 1.1, '#2b2b2e', ryF);
    K.box(cx, Y(24.35), cz, 0.9, 0.22, 0.04, '#2b2b2e', ryF + 0.6);
  }
  // in front: fenced brick patios either side of the portico (closed red umbrellas), a planting bed under the steps
  const rail = (a, b, h = 1.0) => { // an iron fence a -> b ([t, s]) with brick piers at the ends
    const [ax, az] = W(...a), [bx, bz] = W(...b), Lr = Math.hypot(bx - ax, bz - az), ry = -Math.atan2(bz - az, bx - ax);
    for (let k = 0; k < Lr; k += 0.12 * 4) { const x = ax + (bx - ax) * k / Lr, z = az + (bz - az) * k / Lr; K.box(x, gy(x, z) + 0.15, z, 0.035, h - 0.2, 0.035, IRON); }
    const m = [(ax + bx) / 2, (az + bz) / 2], gm = gy(...m);
    K.box(m[0], gm + h - 0.1, m[1], Lr, 0.06, 0.06, IRON, ry); K.box(m[0], gm + 0.12, m[1], Lr, 0.06, 0.06, IRON, ry);
    for (const [x, z] of [[ax, az], [bx, bz]]) { K.box(x, gy(x, z) - 0.3, z, 0.55, h + 0.5, 0.55, BRICK_C, ry); K.box(x, gy(x, z) + h + 0.2, z, 0.65, 0.12, 0.65, STONE, ry); }
  };
  const drapeF = (t0, t1, s0, s1, lift, col, step = 1.5) => {          // a paved rectangle draped on the ground
    const nt = Math.max(1, Math.ceil((t1 - t0) / step)), ns = Math.max(1, Math.ceil((s1 - s0) / step)), P = [];
    const Vx = (i, j) => { const t = t0 + (t1 - t0) * i / nt, s = s0 + (s1 - s0) * j / ns, [x, z] = W(t, s); return [x, gy(x, z) + lift, z]; };
    for (let i = 0; i < nt; i++) for (let j = 0; j < ns; j++) { const a = Vx(i, j), b = Vx(i + 1, j), c = Vx(i + 1, j + 1), d = Vx(i, j + 1); P.push(...a, ...c, ...b, ...a, ...d, ...c); }
    // wind every triangle to face up
    for (let k = 0; k < P.length; k += 9) {
      const n = (P[k + 5] - P[k + 2]) * (P[k + 6] - P[k]) - (P[k + 3] - P[k]) * (P[k + 8] - P[k + 2]);
      if (n > 0) for (let c = 0; c < 3; c++) { const tmp = P[k + 3 + c]; P[k + 3 + c] = P[k + 6 + c]; P[k + 6 + c] = tmp; }
    }
    K.tris(P, col);
  };
  const umbrella = (t, s) => {                     // a table and a furled red umbrella
    const [x, z] = W(t, s), y = gy(x, z) + 0.15;
    K.cyl(x, z, 0.04, 0.04, y, y + 0.72, '#303033', 6); K.cyl(x, z, 0.45, 0.45, y + 0.7, y + 0.76, '#3a3a3c', 10);
    K.cyl(x, z, 0.03, 0.03, y + 0.76, y + 1.2, '#cfcfcf', 4); K.cyl(x, z, 0.24, 0.05, y + 1.2, y + 2.75, UMB, 8);
    for (const ds of [-0.75, 0.75]) { const [cx2, cz2] = W(t + ds, s); K.box(cx2, y, cz2, 0.45, 0.46, 0.45, '#2f3033', ryF); }
  };
  for (const [ta, tb] of [[0.4, pt0 - 0.8], [pt1 + 0.8, L - 0.4]]) {
    drapeF(ta, tb, -7.6, -0.1, 0.15, PAVER);
    rail([ta, -7.8], [tb, -7.8]); rail([ta, -7.8], [ta, -0.3]); rail([tb, -7.8], [tb, -0.3]);
    for (let t = ta + 1.8; t < tb - 1; t += 2.6) for (const s of [-2.3, -5.4]) umbrella(t, s);
  }
  drapeF(pt0 + 0.6, pt1 - 0.6, -7.6, -4.4, 0.18, MULCH, 2);
  for (let t = pt0 + 1.2; t < pt1 - 0.8; t += 1.5) { const [x, z] = W(t, -5.4 - ((t * 7) % 3) * 0.6); shrub(x, z, 0.55, (t | 0) % 2 ? SHRUB : SHRUB2); }

  // ---- the main block's faces (Cinépolis entrance, the buff stair tower, B&N's simple dressing) ----------------------
  K.flat(tower, Y(11.2), BUFF, { others: [main], coping: STONE, cap: ROOF });
  const rows = [[Y(1.5), Y(4.0)], [Y(5.7), Y(8.4)]];
  function brickFace(e, s0, s1, { bay = 4.3, shop = true } = {}) {
    if (s1 - s0 < 2) return;
    e.bays(s0, s1, bay, (c, bw) => {
      const gl = GL(e, c);
      for (const [y0, y1] of rows) if (y0 > gl + 3.4) sash(e, c, Math.min(2.0, bw - 1.6), y0, y1);
      if (shop && gl < Y(-2.8)) {                                    // a shop storey where the ground is low enough
        const top = Math.min(gl + 4.6, Y(0.6));
        e.plane(c - bw / 2 + 0.5, c + bw / 2 - 0.5, gl + 0.45, top - 1.1, 0.04, GLASS);
        e.box(c - bw / 2 + 0.4, c + bw / 2 - 0.4, top - 1.0, top - 0.3, -0.1, 0.14, BB.sign);
        awning(e, c, bw - 1.0, top - 1.1, AWN);
      }
    });
    if (shop) { const n = Math.max(1, Math.round((s1 - s0) / bay)), bw = (s1 - s0) / n;
      for (let i = 0; i <= n; i++) { const s = s0 + bw * i, gl = GL(e, s); if (gl < Y(-2.8)) e.box(s - 0.45, s + 0.45, gl - 0.6, Math.min(gl + 4.6, Y(0.6)), -0.2, 0.28, STONE); } }
    e.box(s0 - 0.05, s1 + 0.05, Y(4.75), Y(5.1), -0.3, 0.15, STONE);
    e.box(s0 - 0.05, s1 + 0.05, yMain - 1.4, yMain - 0.6, -0.3, 0.2, STONE);
  }
  const ent0 = V(57.8, 133.3);
  for (const e of mainE) {
    const [mx, mz] = mid(e);
    if (e.len < 1) continue;
    if (Math.hypot(mx - C[0], mz - C[1]) < R + 0.5) continue;                      // inside the rotunda
    if (isEdge(e, (NE[0] + ent0[0]) / 2, (NE[1] + ent0[1]) / 2, 2)) {              // Cinépolis: the doors face west, down the terrace
      // a bank of red-framed glass doors under a red transom grid, and over them the black marquee: a soffit with
      // downlights, a tall box with two white letter boards and the CINEPOLIS name over each, running on past the
      // doors' north corner over the head of the passage, with a third board on its north end
      const gl = GL(e, e.len / 2) + 0.15, f = from(e, ent0), RF = '#b3262c', BOARD = '#efece4', INK = '#222226';
      e.box(-0.05, e.len + 0.05, gl - 0.75, gl + 0.2, -0.25, 0.08, STONE);
      const [d0, d1] = span(e, ent0, 0.5, e.len - 0.5), n = 7, w = (d1 - d0) / n;
      e.box(d0 - 0.12, d1 + 0.12, gl + 0.15, gl + 3.3, -0.12, 0.04, RF);                // the red frame
      for (let i = 0; i < n; i++) {
        const c = d0 + w * (i + 0.5);
        e.plane(c - w / 2 + 0.07, c + w / 2 - 0.07, gl + 0.22, gl + 2.5, 0.06, GLASS);
        e.box(c - w / 2 + 0.15, c + w / 2 - 0.15, gl + 1.05, gl + 1.11, 0.06, 0.12, '#cfcfcf');   // push bars
      }
      e.box(d0, d1, gl + 2.5, gl + 2.68, -0.1, 0.1, RF);                                // the transom bar
      e.plane(d0 + 0.05, d1 - 0.05, gl + 2.68, gl + 3.25, 0.05, GLASS);
      for (let i = 0; i <= 2 * n; i++) { const s = d0 + w * i / 2; e.box(s - 0.035, s + 0.035, gl + 2.68, gl + 3.25, 0.04, 0.09, RF); }
      e.box(d0, d1, gl + 2.93, gl + 2.99, 0.04, 0.09, RF);
      // the marquee (black, ~3.4 m out, its top ~5.5 m up)
      const ym = gl + 3.75, [m0, m1] = span(e, ent0, -2.5, e.len + 0.35), out = 3.4;
      e.box(m0, m1, ym, ym + 0.3, -0.1, out, AWN);
      e.box(m0, m1, ym - 0.05, ym, 0.15, out - 0.12, '#f1e7c8');                        // lit soffit
      e.box(m0, m1, ym + 0.3, ym + 1.85, out - 0.45, out, AWN);                          // the sign box
      e.box(m0, m1, ym + 0.3, ym + 1.4, 0, out - 0.45, AWN);
      for (const [a, b, lines] of [[-2.3, 1.0, ['NOW', 'SHOWING']], [1.25, e.len + 0.15, ['LUXURY CINEMAS', 'CINEPOLISUSA.COM']]]) {
        const [s0, s1] = span(e, ent0, a, b), sc = (s0 + s1) / 2;
        e.plane(s0, s1, ym + 0.42, ym + 1.32, out + 0.02, BOARD);
        lines.forEach((t, k) => K.text(e, sc, ym + 0.96 - k * 0.4, t, { h: 0.24, col: INK, d: out + 0.04, w: s1 - s0 - 0.4, bold: 0.1 }));
        K.text(e, sc, ym + 1.44, 'CINEPOLIS', { h: 0.3, col: TRIM, d: out + 0.02, w: Math.min(3.2, s1 - s0), bold: 0.12 });
      }
      { // the board on the marquee's north end
        const sN = f(-2.5), dir = Math.sign(f(-1) - f(0)), [ax, az] = e.at(sN, 0.25), [bx, bz] = e.at(sN, out - 0.1);
        let B = K.frame(ax, az, bx, bz); if (B.nx * e.ux * dir + B.nz * e.uz * dir < 0) B = K.frame(bx, bz, ax, az);
        B.plane(0.3, B.len - 0.3, ym + 0.42, ym + 1.32, 0.02, BOARD);
        K.text(B, B.len / 2, ym + 0.75, 'NOW SHOWING', { h: 0.22, col: INK, d: 0.04, w: B.len - 0.8, bold: 0.1 });
      }
      for (const [y0, y1] of rows) if (y0 > ym + 2.2) e.bays(1, e.len - 1, 4.2, c => sash(e, c, 1.9, y0, y1));
      e.box(-0.05, e.len + 0.05, yMain - 1.4, yMain - 0.6, -0.3, 0.2, STONE);
    } else if (isEdge(e, (ent0[0] + 70.7) / 2, (ent0[1] + 135.0) / 2, 4)) {       // the passage east of the doors: plain brick
      brickFace(e, 0.4, e.len - 0.4, { shop: false });
      const gl = GL(e, e.len / 2);
      e.box(-0.05, e.len + 0.05, gl - 0.6, gl + 0.45, -0.25, 0.08, STONE);
      { const c = from(e, V(70.7, 135.0))(1.6); e.box(c - 0.6, c + 0.6, gl + 0.15, gl + 2.45, -0.1, 0.05, '#4a3b36'); } // an exit door
    } else if (mz < 141 && mx < 57 && e.len > 15) {                                // on the terrace, west of the entrance
      brickFace(e, 0.4, e.len - 0.4, { shop: false });
      e.bays(1.5, e.len - 1.5, 6.5, c => { const gl = GL(e, c) + 0.15;
        e.box(c - 1.1, c + 1.1, gl, gl + 2.7, -0.1, 0.08, STONE); e.plane(c - 0.9, c + 0.9, gl, gl + 2.5, 0.1, GLASS); awning(e, c, 2.4, gl + 3.2, AWN); });
      // two red-framed poster cases by the cinema's corner
      for (const d of [1.0, 2.6]) { const c = from(e, NE)(d), gl = GL(e, c);
        e.box(c - 0.62, c + 0.62, gl + 0.55, gl + 2.45, -0.1, 0.1, RED); e.plane(c - 0.48, c + 0.48, gl + 0.68, gl + 2.32, 0.11, '#3c4250'); }
    } else if (e.nz < -0.5 || e.nx > 0.5 || e.nx < -0.5) {
      brickFace(e, 0.3, e.len - 0.3);
      if (e.nx > 0.5 && e.len > 20) {                                                 // the Cinépolis blade sign on Isham Rd
        const sb = from(e, isham)(3.5), gl = GL(e, sb), y0 = gl + 5.2, word = 'CINEPOLIS', lh = 0.62, pitch = 0.82;
        e.box(sb - 0.22, sb + 0.22, y0, y0 + word.length * pitch + 0.5, 0.06, 1.75, '#1f2a44');
        e.box(sb - 0.26, sb + 0.26, y0 + word.length * pitch + 0.5, y0 + word.length * pitch + 0.7, 0.06, 1.85, TRIM);
        // the letters stacked down both faces of the blade
        for (const side of [1, -1]) {
          const [ax, az] = e.at(sb - side * 0.23, 0.3), [bx, bz] = e.at(sb - side * 0.23, 1.6);
          let B = K.frame(ax, az, bx, bz); if (B.nx * e.ux * side + B.nz * e.uz * side < 0) B = K.frame(bx, bz, ax, az);
          [...word].forEach((ch, i) => K.text(B, B.len / 2, y0 + word.length * pitch + 0.1 - (i + 1) * pitch, ch, { h: lh, col: TRIM, d: 0.03, bold: 0.12 }));
        }
      }
    }
  }
  // the buff stair tower: a tall stacked window, a cast panel, a door; the small Cinépolis blade at its corner
  for (const e of K.outerEdges(tower, [main])) {
    const gl = GL(e, e.len / 2);
    e.box(-0.1, e.len + 0.1, gl - 0.6, gl + 0.5, -0.3, 0.1, STONE);
    e.box(-0.35, e.len + 0.35, Y(10.3), Y(10.9), -0.3, 0.45, STONE);
    if (e.len > 6) {
      const c = e.len / 2;
      e.box(c - 1.3, c + 1.3, gl + 5.5, Y(9.4), -0.1, 0.06, TRIM);
      e.plane(c - 1.1, c + 1.1, gl + 5.7, Y(9.2), 0.09, GLASS_UP);
      for (let y = gl + 6.9; y < Y(9.1); y += 1.2) e.box(c - 1.1, c + 1.1, y, y + 0.08, 0.06, 0.14, TRIM);
      for (const k of [-0.37, 0.37]) e.box(c + k - 0.04, c + k + 0.04, gl + 5.7, Y(9.2), 0.06, 0.14, TRIM);
      e.box(c - 1.3, c + 1.3, gl + 3.7, gl + 5.1, -0.1, 0.08, BUFF_DK);
      e.box(c - 0.85, c + 0.85, gl, gl + 2.75, -0.1, 0.06, '#3b3d41');                   // a glazed steel door
      e.plane(c - 0.68, c + 0.68, gl + 0.1, gl + 2.55, 0.12, GLASS_UP);
      e.box(c - 0.03, c + 0.03, gl + 0.1, gl + 2.55, 0.06, 0.17, '#3b3d41');
      e.box(c - 0.9, c + 0.9, gl + 2.6, gl + 2.85, -0.1, 0.12, STONE);
      if (e.nz < -0.5) {                                        // the blade, projecting north from the tower's west end
        const sb = from(e, V(78.8, 130.7))(0.6), y0 = gl + 8.6, [ax, az] = e.at(sb, 0.2), [bx, bz] = e.at(sb, 1.9);
        e.box(sb - 0.1, sb + 0.1, y0, y0 + 1.0, 0.06, 1.95, '#1f2a44');
        for (const side of [1, -1]) {
          let B = K.frame(ax + e.ux * side * 0.11, az + e.uz * side * 0.11, bx + e.ux * side * 0.11, bz + e.uz * side * 0.11);
          if (B.nx * e.ux * side + B.nz * e.uz * side < 0) B = K.frame(bx + e.ux * side * 0.11, bz + e.uz * side * 0.11, ax + e.ux * side * 0.11, az + e.uz * side * 0.11);
          K.text(B, B.len / 2, y0 + 0.36, 'CINEPOLIS', { h: 0.28, col: TRIM, d: 0.03, w: 1.5, bold: 0.1 });
        }
      }
    }
  }

  // ---- Barnes & Noble: the tan drum at the plaza / Isham corner ---------------------------------------------------
  // a tall drum standing proud of the brick: BARNES & NOBLE / BOOKSELLERS round its top, a two-storey glass bay
  // between two broad piers facing the corner, a curved canopy over the doors with the name again on a panel above it
  const TAN = '#bcae98', TAN_DK = '#a99a83';
  {
    const [cx, cz] = C, seg = 28, cm = lerp2(V(103.5, 138.9), V(106.4, 140.8), 0.5);
    const th0 = Math.atan2(cm[0] - cx, cm[1] - cz), gl = gy(cx + Math.sin(th0) * (R + 1), cz + Math.cos(th0) * (R + 1));
    const at = (th, r) => [cx + Math.sin(th) * r, cz + Math.cos(th) * r];
    const span = 0.42, yG = Y(7.6), yTop = Y(10.5);
    K.cyl(cx, cz, R + 0.2, R + 0.2, gl - 0.6, gl + 0.6, TAN_DK, seg);
    K.cyl(cx, cz, R, R, gl + 0.6, yTop, TAN, seg);
    // the glass bay: shop windows and doors below the canopy, two storeys of glass above the name panel
    K.cyl(cx, cz, R + 0.08, R + 0.08, gl + 0.6, gl + 4.2, GLASS, seg, true, th0 - span, 2 * span);
    K.cyl(cx, cz, R + 0.08, R + 0.08, gl + 6.9, yG, GLASS_UP, seg, true, th0 - span, 2 * span);
    for (let k = -2; k <= 2; k++) {                                       // mullions
      const th = th0 + k * span / 2.5, [x, z] = at(th, R + 0.14);
      K.box(x, gl + 0.6, z, 0.12, yG - gl - 0.6, 0.1, '#55565a', th);
    }
    for (const y of [gl + 9.2, gl + 11.0]) K.cyl(cx, cz, R + 0.15, R + 0.15, y, y + 0.1, '#55565a', seg, true, th0 - span, 2 * span);
    for (const k of [-0.9, -0.3, 0.3, 0.9]) { const [x, z] = at(th0 + k * span / 2.5, R + 0.16); K.box(x, gl + 0.6, z, 1.1, 2.5, 0.06, DOOR, th0 + k * span / 2.5); }
    for (const sd of [-1, 1]) {                                            // the two broad piers
      const th = th0 + sd * (span + 0.09), [x, z] = at(th, R + 0.2);
      K.box(x, gl - 0.6, z, 1.35, yG + 0.5 - gl + 0.6, 1.0, TAN_DK, th);
      K.box(x, yG + 0.5, z, 1.6, 0.35, 1.2, TAN, th);
    }
    K.cyl(cx, cz, R + 0.25, R + 0.25, gl + 4.55, gl + 6.9, TAN_DK, seg, true, th0 - span, 2 * span);       // the name panel
    K.cyl(cx, cz, R + 2.3, R + 2.3, gl + 4.2, gl + 4.55, '#4a4c50', seg, false, th0 - span - 0.2, 2 * span + 0.4); // canopy
    K.cyl(cx, cz, R + 0.12, R + 0.12, yTop - 0.3, yTop, TAN_DK, seg);
    K.cyl(cx, cz, R + 0.12, R + 0.7, yTop, yTop + 0.35, TAN_DK, seg);
    K.cyl(cx, cz, R + 0.7, R + 0.7, yTop + 0.35, yTop + 0.75, TAN, seg);
    K.cyl(cx, cz, R + 0.4, R + 0.4, yTop + 0.75, yTop + 0.8, ROOF, seg);
    K.cyl(cx, cz, R + 0.1, R + 0.1, gl + 0.6, gl + 0.75, TAN_DK, seg);
    // letters round the drum, one flat glyph per character on a chord (centred on th0, reading left to right)
    const arcText = (str, y, h, r, col) => {
      const adv = h / 7 * 6.6, n = str.length, dth = adv / r;
      [...str].forEach((ch, i) => {
        if (ch === ' ') return;
        const th = th0 + (i - (n - 1) / 2) * dth, [ax, az] = at(th - dth / 2, r), [bx, bz] = at(th + dth / 2, r);
        let B = K.frame(ax, az, bx, bz); if (B.nx * Math.sin(th) + B.nz * Math.cos(th) < 0) B = K.frame(bx, bz, ax, az);
        K.text(B, B.len / 2, y, ch, { h, col, d: 0.05, bold: 0.14 });
      });
    };
    arcText('BARNES & NOBLE', Y(8.95), 1.15, R + 0.08, TRIM);
    arcText('BOOKSELLERS', Y(8.0), 0.62, R + 0.08, TRIM);
    arcText('BARNES&NOBLE', gl + 5.75, 0.62, R + 0.3, TRIM);
    arcText('BOOKSELLERS', gl + 4.95, 0.42, R + 0.3, TRIM);
  }

  // ---- the plaza east of the steps: blue tables and umbrellas, the timber pergola by Isham Rd, bowls, lamps ----
  {
    const BLUE = '#2f5fae', BLUE_DK = '#264d8c', ryP = -Math.atan2(140.1 - 138.3, 96.6 - 80.5);
    const Fp = K.axes([98.2, 118.8], [Math.cos(-ryP), Math.sin(-ryP)]);
    const picnic = (x, z, ry, umb = true) => {
      const y = gy(x, z), c = Math.cos(ry), sn = Math.sin(ry);
      K.box(x, y + 0.72, z, 1.8, 0.06, 0.8, BLUE, ry);
      for (const sd of [-1, 1]) {
        K.box(x - sn * sd * 0.75, y + 0.42, z - c * sd * 0.75, 1.8, 0.05, 0.3, BLUE, ry);
        for (const e of [-0.7, 0.7]) K.box(x + c * e, y, z - sn * e, 0.06, 0.74, 1.7, BLUE_DK, ry);
      }
      if (!umb) return;
      K.cyl(x, z, 0.03, 0.03, y + 0.75, y + 2.45, '#cfcfcf', 4);
      for (let k = 0; k < 8; k++) K.cyl(x, z, 1.35, 0.1, y + 2.0, y + 2.6, k % 2 ? BLUE : '#3a6cbd', 2, false, k * Math.PI / 4, Math.PI / 4);
    };
    for (const [x, z, u] of [[81.5, 120.6, 1], [86.6, 120.0, 1], [91.6, 120.8, 1], [82.2, 125.6, 1], [87.2, 125.2, 1], [92.4, 126.0, 1],
      [83.4, 130.4, 1], [88.6, 130.2, 1], [93.6, 131.0, 0]]) picnic(x, z, ryP + (x % 3) * 0.08, u);
    // the pergola: paired white columns at the corners, a timber top (LiDAR ~4.2 m)
    const P = (t, s) => Fp.xz(t, s), g0 = gy(...P(2.8, -4.2)), yb = g0 + 3.3;
    for (const t of [0.4, 1.3, 4.5, 5.4]) for (const sv of [-0.4, -8.2]) {
      const [x, z] = P(t, sv); K.box(x, gy(x, z) - 0.3, z, 0.8, 0.8, 0.8, PLANTER, ryP); K.column(x, z, 0.26, gy(x, z) + 0.5, yb, TRIM, 10);
    }
    const beam = (a, b, y, w, h, col) => { const [ax, az] = P(...a), [bx, bz] = P(...b); K.box((ax + bx) / 2, y, (az + bz) / 2, Math.hypot(bx - ax, bz - az), h, w, col, -Math.atan2(bz - az, bx - ax)); };
    for (const sv of [-0.4, -8.2]) beam([-0.4, sv], [6.2, sv], yb, 0.7, 0.35, TRIM);
    for (const t of [0.85, 4.95]) beam([t, 0.4], [t, -9.0], yb + 0.35, 0.22, 0.32, '#8a6a4c');
    for (let sv = 0.2; sv > -8.9; sv -= 0.6) beam([-0.6, sv], [6.4, sv], yb + 0.67, 0.12, 0.22, '#8a6a4c');
    // the blue bench beside it, grey bowl planters along the Isham Rd walk, double-globe lamps
    { const [x, z] = P(2.8, -9.8), [bx, bz] = P(2.8, -9.52), y = gy(x, z);
      K.box(x, y + 0.42, z, 1.8, 0.07, 0.55, BLUE, ryP); K.box(bx, y + 0.5, bz, 1.8, 0.5, 0.07, BLUE, ryP);
      for (const e of [-0.8, 0.8]) { const [lx, lz] = P(2.8 + e, -9.8); K.box(lx, y, lz, 0.07, 0.45, 0.55, BLUE_DK, ryP); } }
    for (const [x, z] of [[105.6, 127.8], [107.6, 132.6], [102.8, 131.4], [96.4, 132.6], [109.4, 137.6]]) {
      const y = gy(x, z); K.cyl(x, z, 0.22, 0.28, y - 0.1, y + 0.35, '#7d7e80', 8); K.cyl(x, z, 0.35, 0.8, y + 0.35, y + 0.9, '#8a8b8d', 12);
      const g = new THREE.IcosahedronGeometry(0.55, 0); g.scale(1, 0.6, 1); K.add(g.translate(x, y + 1.0, z), (x | 0) % 2 ? SHRUB : SHRUB2);
    }
    for (const [x, z] of [[104.4, 135.2], [77.2, 126.4]]) K.globeLamp(x, z, { ry: ryP });
    // the wide steps down from the cinema walk to the plaza: stone treads with dark risers, low cheek walls and rails
    // (each tread is level at the highest ground under it, so the ramp never shows through; a riser drops to the next)
    const n = 13, x0 = 66.8, x1 = 75.0, z0 = 125.9, z1 = 129.4, Yt = [];   // (east of the library's porch)
    for (let i = 0; i < n; i++) {
      const xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n;
      let m = -1e9; for (const x of [xa, xb]) for (let j = 0; j <= 3; j++) m = Math.max(m, gy(x, z0 + (z1 - z0) * j / 3));
      Yt.push(m + 0.16);
    }
    for (let i = 1; i < n; i++) Yt[i] = Math.min(Yt[i], Yt[i - 1]);          // never step back up
    for (let i = 0; i < n; i++) {
      const xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n, y = Yt[i], yn = i + 1 < n ? Yt[i + 1] : Math.min(gy(xb, z0), gy(xb, z1)) - 0.1;
      K.quad([xa, y, z0], [xb, y, z0], [xb, y, z1], [xa, y, z1], '#cfc8ba', [0, 1, 0]);
      K.quad([xb, y, z0], [xb, y, z1], [xb, yn, z1], [xb, yn, z0], '#8d877c', [1, 0, 0]);
      if (i === 0) K.quad([xa, y, z0], [xa, y, z1], [xa, Math.min(gy(xa, z0), gy(xa, z1)) - 0.1, z1], [xa, Math.min(gy(xa, z0), gy(xa, z1)) - 0.1, z0], '#8d877c', [-1, 0, 0]);
      K.quad([xa, y, z1], [xb, y, z1], [xb, Math.min(gy(xb, z1), yn) - 0.1, z1], [xa, Math.min(gy(xa, z1), y) - 0.1, z1], '#8d877c', [0, 0, 1]);
      K.quad([xa, y, z0], [xb, y, z0], [xb, Math.min(gy(xb, z0), yn) - 0.1, z0], [xa, Math.min(gy(xa, z0), y) - 0.1, z0], '#8d877c', [0, 0, -1]);
    }
    // the south cheek wall: one sloped run, a coping, and a handrail that follows it (the library's wall is the north side)
    {
      const zc = z1 + 0.05, th = 0.4, yTop = x => { const f = (x - x0) / (x1 - x0); return Yt[0] + (Yt[n - 1] - Yt[0]) * f + 0.55; };
      const xs = [x0 - 0.3]; for (let i = 1; i < n; i++) xs.push(x0 + (x1 - x0) * i / n); xs.push(x1 + 0.3);
      const low = x => Math.min(gy(x, zc), gy(x, zc + th)) - 0.3;
      for (let k = 0; k + 1 < xs.length; k++) {
        const a = xs[k], b = xs[k + 1], ta = yTop(a), tb = yTop(b);
        K.quad([a, low(a), zc + th], [b, low(b), zc + th], [b, tb, zc + th], [a, ta, zc + th], STONE, [0, 0, 1]);
        K.quad([a, low(a), zc], [b, low(b), zc], [b, tb, zc], [a, ta, zc], STONE, [0, 0, -1]);
        K.quad([a, ta + 0.1, zc - 0.05], [b, tb + 0.1, zc - 0.05], [b, tb + 0.1, zc + th + 0.05], [a, ta + 0.1, zc + th + 0.05], '#e9e1cf', [0, 1, 0]);
        for (const [z, dz] of [[zc - 0.05, -1], [zc + th + 0.05, 1]]) K.quad([a, ta - 0.02, z], [b, tb - 0.02, z], [b, tb + 0.1, z], [a, ta + 0.1, z], '#e9e1cf', [0, 0, dz]);
        const zr = zc + th / 2, ra = ta + 0.98, rb = tb + 0.98;              // the rail: a thin sloped bar
        K.quad([a, ra, zr - 0.03], [b, rb, zr - 0.03], [b, rb + 0.06, zr - 0.03], [a, ra + 0.06, zr - 0.03], IRON, [0, 0, -1]);
        K.quad([a, ra, zr + 0.03], [b, rb, zr + 0.03], [b, rb + 0.06, zr + 0.03], [a, ra + 0.06, zr + 0.03], IRON, [0, 0, 1]);
        K.quad([a, ra + 0.06, zr - 0.03], [b, rb + 0.06, zr - 0.03], [b, rb + 0.06, zr + 0.03], [a, ra + 0.06, zr + 0.03], IRON, [0, 1, 0]);
      }
      for (const [x, d] of [[x0 - 0.3, -1], [x1 + 0.3, 1]]) K.quad([x, low(x), zc], [x, low(x), zc + th], [x, yTop(x) + 0.1, zc + th], [x, yTop(x) + 0.1, zc], STONE, [d, 0, 0]);
      for (let k = 0; k <= 4; k++) { const x = x0 + (x1 - x0) * k / 4, y = yTop(x) + 0.1; K.box(x, y, zc + th / 2, 0.05, 0.9, 0.05, IRON); }
    }
  }

  // ---- the Cinépolis terrace on the plaza side -------------------------------------------------------------------
  // north-face frame: t east along the face from the classical building, s north (out)
  const Fn = K.axes(north, [NE[0] - north[0], NE[1] - north[1]]);       // (its s already points north, out)
  const ryN = -Math.atan2(Fn.u[1], Fn.u[0]);
  {
    const Wn = (t, s) => Fn.xz(t, s);
    const drapeN = (t0, t1, s0, s1, lift, col) => {
      const nt = Math.max(1, Math.ceil((t1 - t0) / 1.5)), ns = Math.max(1, Math.ceil((s1 - s0) / 1.5)), P = [];
      const Vx = (i, j) => { const [x, z] = Wn(t0 + (t1 - t0) * i / nt, s0 + (s1 - s0) * j / ns); return [x, gy(x, z) + lift, z]; };
      for (let i = 0; i < nt; i++) for (let j = 0; j < ns; j++) { const a = Vx(i, j), b = Vx(i + 1, j), c = Vx(i + 1, j + 1), d = Vx(i, j + 1); P.push(...a, ...b, ...c, ...a, ...c, ...d); }
      for (let k = 0; k < P.length; k += 9) {
        const n = (P[k + 5] - P[k + 2]) * (P[k + 6] - P[k]) - (P[k + 3] - P[k]) * (P[k + 8] - P[k + 2]);
        if (n > 0) for (let c = 0; c < 3; c++) { const tmp = P[k + 3 + c]; P[k + 3 + c] = P[k + 6 + c]; P[k + 6 + c] = tmp; }
      }
      K.tris(P, col);
    };
    const eT = Fn.ts(ent0)[0], sEnt = Fn.ts(ent0)[1], tW = Fn.ts(V(70.9, 132.2))[0] - 0.1; // (tW: the stair tower's corner)
    drapeN(-3, eT, 0.1, 9, 0.15, PAVE);
    drapeN(eT, tW, sEnt + 0.1, 9, 0.15, PAVE);                             // the passage on to the stair tower
    // the lettered wall along the terrace's north edge, an iron fence on top
    // (its top follows the paving a metre up, so it ramps down with the ground as the real terrace's steps do)
    const wall = (t0, t1, s, th = 0.42) => {
      const n = Math.ceil((t1 - t0) / 1.0), T = [], Bt = [], Q = [];
      for (let k = 0; k <= n; k++) {
        const t = t0 + (t1 - t0) * k / n;
        T.push(gy(...Wn(t, s - 0.4)) + 1.05); Bt.push(Math.min(gy(...Wn(t, s + th + 0.4)), gy(...Wn(t, s - 0.4))) - 0.4); Q.push(t);
      }
      const p = (t, ss, y) => { const [x, z] = Wn(t, ss); return [x, y, z]; }, nN = [Fn.v[0], 0, Fn.v[1]];
      for (let k = 0; k < n; k++) {
        const ta = Q[k], tb = Q[k + 1];
        K.quad(p(ta, s + th, Bt[k]), p(tb, s + th, Bt[k + 1]), p(tb, s + th, T[k + 1]), p(ta, s + th, T[k]), BRICK_C, nN);
        K.quad(p(ta, s, Bt[k]), p(tb, s, Bt[k + 1]), p(tb, s, T[k + 1]), p(ta, s, T[k]), BRICK_C, [-nN[0], 0, -nN[2]]);
        K.quad(p(ta, s - 0.06, T[k] + 0.12), p(tb, s - 0.06, T[k + 1] + 0.12), p(tb, s + th + 0.06, T[k + 1] + 0.12), p(ta, s + th + 0.06, T[k] + 0.12), STONE, [0, 1, 0]);
        K.quad(p(ta, s + th + 0.06, T[k] - 0.02), p(tb, s + th + 0.06, T[k + 1] - 0.02), p(tb, s + th + 0.06, T[k + 1] + 0.12), p(ta, s + th + 0.06, T[k] + 0.12), STONE, nN);
        K.quad(p(ta, s - 0.06, T[k] - 0.02), p(tb, s - 0.06, T[k + 1] - 0.02), p(tb, s - 0.06, T[k + 1] + 0.12), p(ta, s - 0.06, T[k] + 0.12), STONE, [-nN[0], 0, -nN[2]]);
        const [mx, mz] = Wn((ta + tb) / 2, s + th / 2), ym = (T[k] + T[k + 1]) / 2;
        K.box(mx, ym + 1.07, mz, tb - ta + 0.01, 0.06, 0.06, IRON, ryN);
        for (let q = 0.2; q < tb - ta; q += 0.39) { const [px, pz] = Wn(ta + q, s + th / 2), y = T[k] + (T[k + 1] - T[k]) * q / (tb - ta); K.box(px, y + 0.12, pz, 0.035, 0.98, 0.035, IRON); }
      }
      const pe = (t, k) => { K.quad(p(t, s, Bt[k]), p(t, s + th, Bt[k]), p(t, s + th, T[k]), p(t, s, T[k]), BRICK_C, [Fn.u[0] * (k ? 1 : -1), 0, Fn.u[1] * (k ? 1 : -1)]); };
      pe(t0, 0); pe(t1, n);
      return T;
    };
    wall(4, tW, 9);
    // the painted alphabet on its north face, "a" at the stair tower to "z!" at the west end (big serif letters in
    // white, red, blue and rust in the original; block capitals here), the WEST HARTFORD tile panel past the "!"
    const [ax, az] = Wn(tW, 9.42), [bx, bz] = Wn(4, 9.42);
    let B = K.frame(ax, az, bx, bz); if (B.nz > 0) B = K.frame(bx, bz, ax, az);
    const INKS = ['#e9e4d8', '#8b2f32', '#3e7fa8', '#e9e4d8', '#9a5a3c', '#3e6d8e', '#8b2f32'], abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!';
    const tA = tW - 0.7, tZ = 9.6, pitch = (tA - tZ) / (abc.length - 1);
    [...abc].forEach((ch, i) => {
      const t = tA - i * pitch, s = sOn(B, ...Wn(t, 9.42)), g = Math.max(gy(...Wn(t - 0.4, 9.8)), gy(...Wn(t + 0.4, 9.8)));
      const top = Math.min(gy(...Wn(t - 0.45, 8.6)), gy(...Wn(t + 0.45, 8.6))) + 1.05, h = Math.min(0.92, top - g - 0.1), col = ch === '!' ? '#2f5f9e' : INKS[(i * 3) % INKS.length];
      if (ch === '!') { B.plane(s - 0.09, s + 0.09, g + 0.06 + h * 0.3, g + 0.06 + h, 0.06, col); B.plane(s - 0.09, s + 0.09, g + 0.06, g + 0.06 + h * 0.16, 0.06, col); }
      else K.text(B, s, g + 0.06, ch, { h, col, d: 0.06, bold: 0.25, w: pitch * 0.85 });
    });
    { // the tile panel: a white board of coloured squares with WEST HARTFORD in blue, standing in the bed
      const t0 = 4.4, t1 = 8.9, s = sOn(B, ...Wn((t0 + t1) / 2, 9.42)), g = Math.max(gy(...Wn(t0, 9.9)), gy(...Wn(t1, 9.9)));
      B.box(s - (t1 - t0) / 2, s + (t1 - t0) / 2, g - 0.3, g + 1.0, 0.04, 0.24, '#e8e4da');
      for (let k = 0; k < 9; k++) B.plane(s - 2.0 + k * 0.5, s - 1.72 + k * 0.5, g + 0.62 + (k % 2) * 0.2, g + 0.86 + (k % 2) * 0.2, 0.25, k % 3 ? '#a8323a' : '#3e6d8e');
      K.text(B, s, g + 0.32, 'WEST HARTFORD', { h: 0.24, col: '#4a78b0', d: 0.26, w: t1 - t0 - 0.5, bold: 0.14 });
    }
    // the planting bed at the wall's foot, behind a low stone curb (up to the plaza steps' cheek wall)
    {
      const c0 = 4.2, c1 = 27.4, sc = 10.75, n = Math.ceil((c1 - c0) / 2);
      for (let k = 0; k < n; k++) { const ta = c0 + (c1 - c0) * k / n, tb = c0 + (c1 - c0) * (k + 1) / n, [x, z] = Wn((ta + tb) / 2, sc), y = Math.min(gy(...Wn(ta, sc)), gy(...Wn(tb, sc)));
        K.box(x, y - 0.25, z, tb - ta + 0.02, 0.6 + (gy(x, z) - y), 0.3, STONE, ryN); }
      drapeN(c0, c1, 9.45, sc - 0.15, 0.1, MULCH);
      for (let t = c0 + 1.2; t < c1 - 0.5; t += 1.9) { const [x, z] = Wn(t + ((t * 7) % 1.1) - 0.5, 10.0); shrub(x, z, 0.42 + ((t * 3) % 2) * 0.08, (t | 0) % 2 ? SHRUB : SHRUB2); }
    }
    for (const t of [2, 12.5]) { const [x, z] = Wn(t, 7.6); K.globeLamp(x, z, { ry: ryN }); }
  }
  return K.mesh();
}

// no generic trees on the patios, the portico steps, the Cinépolis terrace or in the planter lawn (Center frame;
// landmarks/index.js maps it onto the town route)
blueBackBarnes.clearTrees = (() => {
  const o = [24.9, 136.4], q = [20.0, 175.4], L = Math.hypot(q[0] - o[0], q[1] - o[1]), u = [(q[0] - o[0]) / L, (q[1] - o[1]) / L], v = [u[1], -u[0]];
  const xz = ([t, s]) => [o[0] + u[0] * t + v[0] * s, o[1] + u[1] * t + v[1] * s];
  return [
    [[0, -8.5], [L, -8.5], [L, 0], [0, 0]].map(xz),                    // patios and the portico
    [[36.5, 128.4], [58, 129.6], [71, 131.2], [71, 135.2], [57.8, 133.5], [57, 140], [36.5, 138]], // the terrace, passage and bed
    [[6.5, 184], [13, 184], [14, 200], [7.5, 200]],                    // the planter lawn
    [[78.5, 117.5], [105, 117.5], [105, 132.5], [78.5, 132.5]],        // the plaza tables and the pergola
    [[66.2, 125.6], [75.6, 125.6], [75.6, 130.0], [66.2, 130.0]],      // the steps
  ];
})();
