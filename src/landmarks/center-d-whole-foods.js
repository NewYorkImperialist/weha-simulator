// landmarks/center-d-whole-foods.js: Whole Foods Market, 50 Raymond Road (OSM w56819447), Blue Back Square's
// supermarket, and its parking lot. Raymond Road runs down the west side; the lot is to the north.
//
// Sources: Google Street View (user-authorised visual reference, 2018-09, 2018-05, 2024-09 panoramas from the lot,
// Raymond Rd and Memorial Rd) and Google satellite imagery for the layout; USGS 2016 LiDAR for heights; OSM for the
// footprint and the lot's aisles. Nothing from those images is used as a texture.
// - Massing: a one-storey store under a grey shingle mansard on all four sides (satellite: a grey band all round a
//   white flat roof). LiDAR: lot -8.6, mansard top ~+0.9 (W, S) / ~0 (N), flat roof -0.7, gable peaks ~+1.9.
// - North front: brick piers with cream stone caps and black lanterns between big grey-framed windows, a taupe lap
//   siding band up to a white fascia. The entrance is a projecting gable (WHOLE FOODS MARKET in green, a white
//   cupola with a fish weathervane on the ridge). Three small gables (lap siding, a four-light window) east of it;
//   one gable and a brown timber pergola on brick piers west of it, wrapping the north-west corner.
// - Raymond Rd (west): the pergola's return, then a fenced patio with green umbrellas, two small gables, and a second
//   big signed gable with a cupola near the south end over three grey fruit panels (art panels: plain here).
// - South and east: brick with the siding band and the mansard, a loading dock in the south-east notch.
// - Lot (satellite, Street View): four aisles running north-south off the front drive, a stall row on each side of
//   every aisle, narrow planted islands between the double rows (a wider one in the east), stalls along Raymond Rd and
//   the east edge, black shoebox light poles, accessible stalls and a striped crossing at the entrance, cart corrals,
//   bike racks and a raised walk along the store front. Lines are road paint (lot-paint.js); the blue accessible
//   stalls are a fill 5 cm over the ground, inside the lines.
import { makeBC } from './town-bishops-kit.js';
import { lotPaint } from './lot-paint.js';

const BRICK = '#844334', SHINGLE = '#55535a', SIDING = '#a39e90', SIDING_DK = '#8e897c', TRIM = '#f1ede4',
  GREEN = '#2e6a4f', GLASS = '#333b45', FRAME = '#6c6b68', ROOFW = '#d6d4cf', STONE = '#d9cdb3', LANTERN = '#26272a',
  LAMPLIT = '#f3e3b0', TIMBER = '#6f5240', WALK = '#bdb7ab', CURB = '#c4beb2', BLUE = '#2f5f9e',
  MULCH = '#5c3426', YELLOW = '#c9a640', IRON = '#26282b';

export default function wholeFoods(ctx) {
  const K = makeBC(ctx), { THREE } = ctx, { Y, foot, ring, gy } = K;
  const near = (x, z) => ring.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(ring[b][0] - x, ring[b][1] - z) ? i : b), 0);
  // the store's own frame: t along the north front (west -> east), s outward (north); origin at the north-west corner
  const nw = ring[near(216.8, 52.9)], ne = ring[near(272.5, 39.6)];
  const F = K.axes(nw, [ne[0] - nw[0], ne[1] - nw[1]]);
  const TS = (x, z) => F.ts([x, z]), XZ = (t, s) => F.xz(t, s);
  const P3 = (t, s, y) => { const [x, z] = XZ(t, s); return [x, y, z]; };
  const G = (t, s) => { const [x, z] = XZ(t, s); return gy(x, z); };

  const g = -8.65, ye = Y(g + 4.5), yT = Y(0.6), yR = Y(-0.6), D = 5.0, OV = 0.45;
  const T = (e, s, y, d) => { const [x, z] = e.at(s, d); return [x, y, z]; };

  // ---- massing: brick walls to the eave, the mansard (without the entrance projection) and the white roof ----------
  K.prism(ring, foot, ye, BRICK);
  const proj = [near(230.9, 49.6), near(229.8, 45.2), near(240.1, 42.8), near(241.1, 46.9)];
  const mRing = ring.filter((p, i) => !proj.includes(i));
  K.hip(K.insetRing(mRing, -OV), ye, yT, D + OV, SHINGLE, ROOFW);
  const mE = K.edges(mRing);
  for (const e of mE) if (e.len > 0.5) e.box(-OV, e.len + OV, ye - 0.35, ye + 0.03, -0.3, OV + 0.04, TRIM); // fascia + soffit
  K.rtus(K.insetRing(mRing, D + 1.5), yT, 6, { seed: 5, inset: 1.5, size: [2.6, 1.8] });

  // ---- walls -------------------------------------------------------------------------------------------------------
  const yS = ye - 1.3;                                  // top of the brick piers / bottom of the siding band
  function siding(e, s0, s1, y0 = yS, y1 = ye - 0.3) {
    e.box(s0, s1, y0, y1, -0.3, 0.07, SIDING);
    for (let y = y0 + 0.32; y < y1 - 0.1; y += 0.32) e.box(s0, s1, y - 0.035, y, 0.07, 0.13, SIDING_DK);
  }
  function pier(e, s, gl, w = 0.9, lantern = true) {
    e.box(s - w / 2, s + w / 2, foot, yS - 0.25, -0.2, 0.24, BRICK);
    e.box(s - w / 2 - 0.08, s + w / 2 + 0.08, yS - 0.28, yS, -0.2, 0.32, STONE);
    e.box(s - w / 2 - 0.06, s + w / 2 + 0.06, gl - 0.1, gl + 0.45, -0.2, 0.31, STONE);
    if (lantern) {
      e.box(s - 0.13, s + 0.13, gl + 2.35, gl + 2.85, 0.24, 0.5, LANTERN);
      e.box(s - 0.09, s + 0.09, gl + 2.42, gl + 2.75, 0.3, 0.56, LAMPLIT);
    }
  }
  function window4(e, c, w, gl) {                       // a big shop window: grey frame, centre mullion, transom
    const y0 = gl + 0.75, y1 = yS - 0.45;
    e.box(c - w / 2 - 0.12, c + w / 2 + 0.12, y0 - 0.2, y0, -0.1, 0.2, STONE);
    e.box(c - w / 2 - 0.08, c + w / 2 + 0.08, y0, y1 + 0.1, -0.1, 0.05, FRAME);
    e.plane(c - w / 2, c + w / 2, y0 + 0.05, y1, 0.11, GLASS);
    e.box(c - 0.05, c + 0.05, y0, y1, 0.05, 0.17, FRAME);
    const ym = y0 + (y1 - y0) * 0.62;
    e.box(c - w / 2, c + w / 2, ym, ym + 0.08, 0.05, 0.17, FRAME);
  }
  // a front: piers every ~bay m between s0 and s1, a window in every bay (unless skip(c)), siding band above
  function front(e, s0, s1, { bay = 4.2, skip = null, lanterns = 2 } = {}) {
    if (s1 - s0 < 2) return;
    siding(e, s0, s1);
    const n = Math.max(1, Math.round((s1 - s0) / bay)), bw = (s1 - s0) / n;
    for (let i = 0; i <= n; i++) {
      const s = s0 + bw * i, [x, z] = e.at(Math.min(e.len - 0.3, Math.max(0.3, s)), 0.6);
      pier(e, s, gy(x, z), 0.9, i % lanterns === 0);
    }
    for (let i = 0; i < n; i++) {
      const c = s0 + bw * (i + 0.5), [x, z] = e.at(c, 0.6);
      if (skip && skip(c)) continue;
      window4(e, c, bw - 1.3, gy(x, z));
    }
  }
  function plainWall(e, s0, s1, { pil = 8, doors = [] } = {}) {
    if (s1 - s0 < 1) return;
    siding(e, s0, s1);
    const n = Math.max(1, Math.round((s1 - s0) / pil));
    for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, [x, z] = e.at(Math.min(e.len - 0.3, Math.max(0.3, s)), 0.6); pier(e, s, gy(x, z), 0.8, false); }
    for (const s of doors) { const [x, z] = e.at(s, 0.6), gl = gy(x, z); e.box(s - 0.6, s + 0.6, gl, gl + 2.3, -0.1, 0.08, '#4b4c50'); }
  }
  const sOf = (e, t, s) => { // the edge-frame s of the point (t, s) of F, projected on edge e
    const [x, z] = XZ(t, s); return (x - e.ax) * e.ux + (z - e.az) * e.uz;
  };

  const E = K.edges(ring);
  const iProjF = near(229.8, 45.2), iWest = E.findIndex(e => e.nx < -0.85 && e.len > 40);
  E.forEach((e, i) => {
    if (e.len < 0.3) return;
    const [mx, mz] = e.at(e.len / 2, 0.6), gl0 = gy(mx, mz);
    e.box(-0.06, e.len + 0.06, foot, gl0 + 0.12, -0.3, 0.09, STONE);              // stone water table
    if (proj.includes(i) && i !== iProjF) {                                     // the projection's sides
      siding(e, 0, e.len); window4(e, e.len / 2, e.len - 1.6, gl0); return;
    }
    if (i === iProjF) {                                                         // the entrance front
      siding(e, 0, e.len);
      for (const s of [0.75, e.len - 0.75]) { pier(e, s, gl0, 1.5, true); }
      e.plane(1.6, e.len - 1.6, gl0 + 0.05, yS - 0.3, 0.1, GLASS);              // vestibule glass and doors
      for (let k = 1; k < 4; k++) { const s = 1.6 + (e.len - 3.2) * k / 4; e.box(s - 0.06, s + 0.06, gl0, yS - 0.3, 0.04, 0.18, FRAME); }
      e.box(1.6, e.len - 1.6, gl0 + 2.3, gl0 + 2.4, 0.04, 0.18, FRAME);
      e.box(1.5, e.len - 1.5, yS - 0.35, yS - 0.2, -0.1, 0.2, STONE);
      return;
    }
    if (e.nz < -0.85) {                                                         // north front
      const t0 = TS(e.ax, e.az)[0];
      front(e, 0, e.len, { bay: t0 < 10 ? 4.6 : 4.3 });
    } else if (i === iWest) {                                                   // Raymond Rd
      const sBig = sOf(e, 0, -45.2);
      front(e, 0, e.len, { bay: 4.4, skip: c => Math.abs(c - sBig) < 4.6 || c < 3 });
      // three grey fruit panels under the big gable (the art is left plain)
      for (const k of [-1, 0, 1]) {
        const c = sBig + k * 2.35, [x, z] = e.at(c, 0.6), gl = gy(x, z);
        e.box(c - 1.0, c + 1.0, gl + 0.9, gl + 2.9, -0.1, 0.12, '#9a9a96');
        e.box(c - 0.45, c + 0.45, gl + 1.45, gl + 2.35, 0.12, 0.18, ['#c9c6bd', '#b9b6ad', '#c4c1b8'][k + 1]);
      }
      const [x0, z0] = e.at(1.5, 0.6); e.box(0.9, 2.1, gy(x0, z0), gy(x0, z0) + 2.3, -0.1, 0.08, '#4b4c50'); // side door
    } else if (e.nx < -0.85 || e.nz > 0.85) {                                   // south, and the short west jog
      plainWall(e, 0, e.len, { pil: 7 });
      if (e.len > 25) e.bays(4, e.len - 4, 9, c => { const [x, z] = e.at(c, 0.6); window4(e, c, 2.6, gy(x, z)); });
    } else {                                                                    // east and the loading notch
      plainWall(e, 0, e.len, { pil: 9, doors: e.len > 40 ? [e.len * 0.3, e.len * 0.62] : [] });
      if (e.nx > 0.85 && e.len > 8 && e.len < 20) {                             // dock doors in the south-east notch
        for (const c of [e.len * 0.3, e.len * 0.7]) {
          const [x, z] = e.at(c, 0.6), gl = gy(x, z);
          e.box(c - 1.6, c + 1.6, gl + 0.2, gl + 3.4, -0.1, 0.1, '#9fa1a3');
          for (let y = gl + 0.6; y < gl + 3.3; y += 0.45) e.box(c - 1.6, c + 1.6, y, y + 0.04, 0.1, 0.16, '#878a8d');
          for (const sd of [-1, 1]) e.box(c + sd * 1.3 - 0.15, c + sd * 1.3 + 0.15, gl + 0.3, gl + 0.9, 0.1, 0.4, '#1f1f22');
        }
      }
    }
  });

  // ---- gables on the mansard ---------------------------------------------------------------------------------------
  // e: an edge frame, c: centre (s), w: width, yp: apex (kit y), dd: face depth out from e's line, back: how far the
  // gable roof runs back into the mansard. sign: big signed gable; cupola: put one on the ridge.
  function gable(e, c, w, yp, dd, back, { sign = false, cupola = false } = {}) {
    const h = w / 2, ov = 0.5, y0 = ye + 0.03, n = [e.nx, 0, e.nz];
    K.tri(T(e, c - h, y0, dd), T(e, c + h, y0, dd), T(e, c, yp, dd), SIDING, n);
    for (let y = y0 + 0.32; y < yp - 0.4; y += 0.32) {                          // lap courses
      const k = 1 - (y - y0) / (yp - y0);
      e.box(c - h * k + 0.15, c + h * k - 0.15, y - 0.035, y, dd, dd + 0.06, SIDING_DK);
    }
    e.box(c - h - 0.1, c + h + 0.1, y0 - 0.38, y0 + 0.12, -0.2, dd + 0.12, TRIM); // the gable's eave board
    for (const sd of [-1, 1]) {
      const a = T(e, c, yp + 0.3, dd + ov), b = T(e, c + sd * (h + ov), y0 - 0.05, dd + ov);
      K.quad(a, b, T(e, c + sd * (h + ov), y0 - 0.05, -back), T(e, c, yp + 0.3, -back), SHINGLE, [sd * e.ux * 0.7, 1, sd * e.uz * 0.7]);
      K.quad(T(e, c, yp + 0.3, dd + ov + 0.06), T(e, c + sd * (h + ov), y0 - 0.05, dd + ov + 0.06),
        T(e, c + sd * (h + ov), y0 - 0.4, dd + ov + 0.06), T(e, c, yp - 0.08, dd + ov + 0.06), TRIM, n); // rake board
    }
    K.tri(T(e, c - h - ov, y0 - 0.05, -back), T(e, c + h + ov, y0 - 0.05, -back), T(e, c, yp + 0.3, -back), SHINGLE, [-e.nx, 0, -e.nz]);
    if (!sign) {                                                                 // a four-light window
      const yw = y0 + (yp - y0) * 0.3, ww = Math.min(1.2, w * 0.18);
      e.box(c - ww / 2 - 0.14, c + ww / 2 + 0.14, yw - 0.14, yw + ww + 0.14, dd, dd + 0.1, TRIM);
      e.plane(c - ww / 2, c + ww / 2, yw, yw + ww, dd + 0.16, '#3c4450');
      e.box(c - 0.04, c + 0.04, yw, yw + ww, dd + 0.1, dd + 0.22, TRIM);
      e.box(c - ww / 2, c + ww / 2, yw + ww / 2 - 0.04, yw + ww / 2 + 0.04, dd + 0.1, dd + 0.22, TRIM);
    } else {                                                                     // WHOLE / FOODS / MARKET
      const y1 = y0 + (yp - y0) * 0.2;
      e.box(c - 2.5, c + 2.5, y1, y1 + 0.5, dd, dd + 0.1, GREEN);
      K.text(e, c, y1 + 0.1, 'MARKET', { h: 0.3, col: TRIM, d: dd + 0.16, w: 4.3 });
      K.text(e, c, y1 + 0.75, 'FOODS', { h: 1.0, col: GREEN, d: dd + 0.12 });
      K.text(e, c, y1 + 1.95, 'WHOLE', { h: 1.0, col: GREEN, d: dd + 0.12 });
    }
    if (cupola) {                                                                 // white cupola, fish weathervane
      const [x, z] = e.at(c, -Math.min(back * 0.45, 4.5)), ry = Math.atan2(e.ux, e.uz), yc = yp - 0.6;
      K.box(x, yc, z, 2.0, 2.0, 2.0, TRIM, ry);
      for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) K.box(x + (a * e.ux + b * e.nx) * 1.06, yc + 1.0, z + (a * e.uz + b * e.nz) * 1.06, a ? 0.08 : 1.1, 0.75, b ? 0.08 : 1.1, '#59636b', ry);
      K.add(new THREE.ConeGeometry(1.6, 1.2, 4).rotateY(Math.PI / 4 + ry).translate(x, yc + 2.6, z), SHINGLE);
      K.box(x, yc + 3.15, z, 0.06, 0.9, 0.06, '#3a3a3a');
      K.box(x, yc + 3.85, z, 1.1, 0.28, 0.06, '#9aa3a6', ry);
    }
  }
  const mNorth = mE.find(e => e.nz < -0.85 && e.len > 40), mWest = mE.find(e => e.nx < -0.85 && e.len > 40);
  const mSouth = mE.filter(e => e.nz > 0.85).sort((a, b) => b.len - a.len)[0];
  const yg = Y(g + 7.4), yBig = Y(1.6);
  for (const t of [7, 31.5, 40.5, 49.5]) gable(mNorth, sOf(mNorth, t, 0), 6.2, yg, OV + 0.05, 3.6);
  gable(E[iProjF], E[iProjF].len / 2, 12.2, yBig, OV + 0.05, 9, { sign: true, cupola: true });
  for (const s of [-19.5, -30.5]) gable(mWest, sOf(mWest, 0, s), 6.2, yg, OV + 0.05, 3.6);
  gable(mWest, sOf(mWest, 0, -45.2), 10.8, yBig, OV + 0.05, 7, { sign: true, cupola: true });
  if (mSouth) gable(mSouth, mSouth.len * 0.5, 6.2, yg, OV + 0.05, 3.6);

  // ---- pergola on brick piers: west of the entrance and round the corner onto Raymond Rd ----------------------------
  const yP = G(6, 2) + 3.5, PD = 3.4;
  const beamRun = (a, b, y, col = TIMBER, w = 0.22, h = 0.32) => { // a beam between two [t, s] points
    const [ax, az] = XZ(...a), [bx, bz] = XZ(...b), L = Math.hypot(bx - ax, bz - az);
    K.box((ax + bx) / 2, y, (az + bz) / 2, L, h, w, col, -Math.atan2(bz - az, bx - ax));
  };
  const pPier = (t, s) => { const [x, z] = XZ(t, s), gl = gy(x, z), ry = -Math.atan2(F.u[1], F.u[0]);
    K.box(x, gl - 0.3, z, 0.7, yP - gl + 0.3 - 0.35, 0.7, BRICK, ry); K.box(x, yP - 0.4, z, 0.85, 0.2, 0.85, STONE, ry);
    K.box(x, gl + 2.3, z, 0.22, 0.45, 0.22, LANTERN, ry); };
  for (const t of [-PD, 3.4, 7.6, 11.8, 14.0]) pPier(t, PD);
  for (const s of [-4.2, -8.4, -12]) pPier(-PD, s);
  beamRun([-PD - 0.3, PD], [14.3, PD], yP - 0.15);                               // outer beams
  beamRun([-PD, PD + 0.3], [-PD, -12.3], yP - 0.15);
  for (let t = -PD + 0.3; t < 14.2; t += 0.65) beamRun([t, -0.1], [t, PD + 0.45], yP + 0.12, TIMBER, 0.12, 0.26); // rafters
  for (let s = PD - 0.3; s > -12.2; s -= 0.65) beamRun([0.1, s], [-PD - 0.45, s], yP + 0.12, TIMBER, 0.12, 0.26);

  // ---- the patio on Raymond Rd: black rail, tables under green umbrellas -----------------------------------------------
  {
    const s0 = -23.3, s1 = -12.4, PDp = 3.1;
    const rail = (a, b) => { const [ax, az] = XZ(...a), [bx, bz] = XZ(...b), L = Math.hypot(bx - ax, bz - az), ry = -Math.atan2(bz - az, bx - ax), gl = Math.max(gy(ax, az), gy(bx, bz));
      K.box((ax + bx) / 2, gl + 0.95, (az + bz) / 2, L, 0.06, 0.06, IRON, ry); K.box((ax + bx) / 2, gl + 0.12, (az + bz) / 2, L, 0.06, 0.06, IRON, ry);
      for (let k = 0; k <= L; k += 1.6) { const x = ax + (bx - ax) * k / L, z = az + (bz - az) * k / L; K.box(x, gy(x, z), z, 0.06, 1.0, 0.06, IRON); } };
    rail([-PDp, s0], [-PDp, s1]); rail([0, s0], [-PDp, s0]);
    for (const s of [-14.6, -18.2, -21.6]) {
      const [x, z] = XZ(-1.6, s), y = gy(x, z) + 0.02;
      K.cyl(x, z, 0.045, 0.045, y, y + 0.7, '#343438', 6);
      K.cyl(x, z, 0.55, 0.55, y + 0.68, y + 0.76, '#3a3a3c', 10);
      K.cyl(x, z, 0.035, 0.035, y + 0.74, y + 2.4, '#343438', 6);
      for (let k = 0; k < 8; k++) K.cyl(x, z, 1.25, 0.12, y + 2.22, y + 2.55, k % 2 ? '#3f7766' : '#4a836f', 2, false, k * Math.PI / 4, Math.PI / 4);
      for (const ds of [-0.85, 0.85]) { const [cx, cz] = XZ(-1.6 + ds * 0.3, s + ds); K.box(cx, y, cz, 0.45, 0.48, 0.45, '#37383b'); K.box(cx, y + 0.45, cz, 0.45, 0.42, 0.06, '#37383b', -Math.atan2(F.u[1], F.u[0])); }
    }
  }

  // ---- ground: draped walks, curbs, paint and islands (all at least 5 cm off the ground) -----------------------------
  const cols = new Map();
  const put = (col, a, b, c) => { // one up-facing (or side) triangle into the colour's list
    const L = cols.get(col) ?? cols.set(col, []).get(col); L.push(...a, ...b, ...c);
  };
  const up = (a, b, c, col) => { // make it face up
    const n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (n < 0) put(col, a, b, c); else put(col, a, c, b);
  };
  // a draped rectangle t0..t1 x s0..s1 of F at ground + lift; skirt: side walls down below the ground
  function drape(t0, t1, s0, s1, lift, col, { step = 1.5, skirt = null } = {}) {
    const nt = Math.max(1, Math.ceil((t1 - t0) / step)), ns = Math.max(1, Math.ceil((s1 - s0) / step));
    const V = (i, j) => { const t = t0 + (t1 - t0) * i / nt, s = s0 + (s1 - s0) * j / ns; return P3(t, s, G(t, s) + lift); };
    for (let i = 0; i < nt; i++) for (let j = 0; j < ns; j++) { const a = V(i, j), b = V(i + 1, j), c = V(i + 1, j + 1), d = V(i, j + 1); up(a, b, c, col); up(a, c, d, col); }
    if (skirt) {
      const side = (ta, sa, tb, sb, n, out) => { for (let k = 0; k < n; k++) {
        const t = ta + (tb - ta) * k / n, s = sa + (sb - sa) * k / n, t2 = ta + (tb - ta) * (k + 1) / n, s2 = sa + (sb - sa) * (k + 1) / n;
        const a = P3(t, s, G(t, s) + lift), b = P3(t2, s2, G(t2, s2) + lift), c = P3(t2, s2, G(t2, s2) - 0.25), d = P3(t, s, G(t, s) - 0.25);
        K.quad(a, b, c, d, typeof skirt === 'function' ? skirt(out) : skirt, [F.u[0] * out[0] + F.v[0] * out[1], 0, F.u[1] * out[0] + F.v[1] * out[1]]); } };
      side(t0, s0, t1, s0, nt, [0, -1]); side(t0, s1, t1, s1, nt, [0, 1]); side(t0, s0, t0, s1, ns, [-1, 0]); side(t1, s0, t1, s1, ns, [1, 0]);
    }
  }
  const paint = lotPaint(ctx.heightAt);
  const ln = (t0, s0, t1, s1, w = 0.15, yellow = false) => paint.line(XZ(t0, s0), XZ(t1, s1), w, yellow); // (15 cm stall lines, as the town lots)

  // the raised walk along the north front (wider round the entrance porch) and under the pergola, yellow curb face
  const curbFace = out => (out[1] > 0 ? YELLOW : CURB);
  drape(-PD - 0.4, 14.2, 0, PD + 0.4, 0.15, WALK, { skirt: curbFace });
  drape(14.2, 26.2, 0, 6.2, 0.15, WALK, { skirt: curbFace });
  drape(26.2, 57.6, 0, 3.2, 0.15, WALK, { skirt: curbFace });
  // the lot: aisles run north-south (along s) from the front drive (s 3.6..11.6); stall rows of 5.4 m, 2.75 m stalls
  const SD = 5.4, SW = 2.75, rows = [], v0 = 12, v1 = 45.6;
  // [t0, t1, s0, s1, head]: head = which t side is the stall's back (the island or the lot edge); 0: stalls along t
  rows.push([1.6, 1.6 + SD, v0, 58, -1]);                                       // along Raymond Rd
  for (const [a, isl] of [[14, 1.6], [33.4, 1.6], [52.8, 2.8]]) {
    rows.push([a, a + SD, v0, v1, 1], [a + SD + isl, a + 2 * SD + isl, v0, v1, -1]);
    // planted island between the pair, curbed, mulch below the curb top
    const i0 = a + SD, i1 = a + SD + isl;
    drape(i0, i1, v0 + 0.3, v1 - 0.3, 0.16, CURB, { skirt: CURB, step: 3 });
    drape(i0 + 0.18, i1 - 0.18, v0 + 0.48, v1 - 0.48, 0.21, MULCH, { step: 3 });
  }
  rows.push([73.4, 73.4 + SD, v0 - 30, 58, 1]);                                 // the east edge (runs past the store)
  rows.push([7.0, 66.4, 52.6, 52.6 + SD, 0]);                                   // across the north end
  for (const [t0, t1, s0, s1, head] of rows) {
    if (head === 0) {                                                          // stalls side by side along t
      for (let t = t0 + 0.3; t <= t1 - 0.2; t += SW) ln(t, s0, t, s1);
      ln(t0, s1, t1, s1);
      continue;
    }
    for (let s = s0; s <= s1 + 0.01; s += SW) ln(t0, s, t1, s);
    const tb = head > 0 ? t1 - 0.05 : t0 + 0.05; ln(tb, s0, tb, s1);            // the back line
  }
  // accessible stalls at the front of the two rows facing the entrance (blue, inside the lines)
  for (const [t0, t1] of [[14, 14 + SD], [21, 21 + SD]]) for (let k = 0; k < 2; k++) {
    const s = v0 + k * SW; drape(t0 + 0.3, t1 - 0.25, s + 0.12, s + SW - 0.12, 0.05, BLUE);
  }
  // the striped crossing from the entrance across the front drive, with a stop bar either side
  for (let s = 6.8; s < 11.2; s += 0.9) ln(16.4, s, 22.8, s, 0.45);
  ln(15.9, 6.4, 15.9, 11.6, 0.3); ln(23.3, 6.4, 23.3, 11.6, 0.3);
  ln(-2, 11.6, 57.5, 11.6, 0.1, true);                                         // fire-lane edge
  for (const [col, L] of cols) K.tris(L, col);

  // ---- trees, lamps, corrals, racks -----------------------------------------------------------------------------------
  const FALL = ['#c8742c', '#b5462e', '#d1a23a', '#a8552c'];
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  function smallTree(t, s, h = 6.5) {                  // an island tree: a trunk and five leaf clumps
    const [x, z] = XZ(t, s), y = gy(x, z) + 0.2, col = FALL[Math.floor(rnd() * FALL.length)], col2 = FALL[(FALL.indexOf(col) + 1) % FALL.length];
    K.cyl(x, z, 0.13, 0.08, y - 0.1, y + h * 0.6, '#4a3a30', 6);
    for (let k = 0; k < 5; k++) {
      const a = k * 1.26 + rnd() * 0.6, rr = k === 4 ? 0 : 0.75 + rnd() * 0.35, cr = 0.85 + rnd() * 0.3;
      const gx = x + Math.cos(a) * rr, gz = z + Math.sin(a) * rr, gyc = y + h * (k === 4 ? 0.86 : 0.62 + rnd() * 0.1);
      const geo = new THREE.IcosahedronGeometry(1, 1); geo.scale(cr, cr * 0.8, cr);
      K.add(geo.translate(gx, gyc, gz), k % 2 ? col2 : col);
    }
  }
  // a lot light pole: round concrete foot, square black pole, shoebox heads on short arms
  function lotPole(t, s, heads = 2) {
    const [x, z] = XZ(t, s), y = gy(x, z), ry = -Math.atan2(F.u[1], F.u[0]);
    K.cyl(x, z, 0.32, 0.32, y - 0.3, y + 0.75, '#b9b3a7', 10);
    K.box(x, y + 0.75, z, 0.16, 8.6, 0.16, IRON, ry);
    for (let i = 0; i < heads; i++) {
      const sg = i ? -1 : 1, [hx, hz] = XZ(t + sg * 0.75, s);
      K.box((x + hx) / 2, y + 9.2, (z + hz) / 2, 0.75, 0.08, 0.08, IRON, ry);
      K.box(hx, y + 9.05, hz, 0.9, 0.2, 0.42, IRON, ry);
      K.box(hx, y + 9.0, hz, 0.75, 0.05, 0.32, '#f2ead2', ry);
    }
  }
  const islands = [[14 + SD, 1.6], [33.4 + SD, 1.6], [52.8 + SD, 2.8]];
  islands.forEach(([a, w], k) => {
    const c = a + w / 2;
    for (const s of [v0 + 1.6, v1 - 1.6, (v0 + v1) / 2 + (k === 1 ? 4 : -4)]) smallTree(c, s, 6 + rnd() * 1.5);
    if (k === 2) smallTree(c, (v0 + v1) / 2 + 6, 7);
    lotPole(c, (v0 + v1) / 2 + (k === 1 ? -5 : 5));
  });
  for (const s of [22, 44]) lotPole(-0.6, s, 1);
  // cart corrals (open frames) in the front stalls of the second and third rows
  for (const [t, s] of [[36.1, v0 + 2 * SW + 1.4], [55.5, v0 + 2 * SW + 1.4]]) {
    const L = 4.8, W = 1.6, ry = -Math.atan2(F.u[1], F.u[0]);
    for (const [a, b, c, d] of [[t - L / 2, s - W / 2, t + L / 2, s - W / 2], [t - L / 2, s + W / 2, t + L / 2, s + W / 2], [t + L / 2, s - W / 2, t + L / 2, s + W / 2]]) {
      const [ax, az] = XZ(a, b), [bx, bz] = XZ(c, d), Lr = Math.hypot(bx - ax, bz - az), gl = gy((ax + bx) / 2, (az + bz) / 2);
      K.box((ax + bx) / 2, gl + 0.95, (az + bz) / 2, Lr, 0.07, 0.07, '#8c8f93', -Math.atan2(bz - az, bx - ax));
      for (const [x, z] of [[ax, az], [bx, bz]]) K.box(x, gy(x, z), z, 0.07, 1.0, 0.07, '#8c8f93', ry);
    }
  }
  // bike racks (inverted U) on the walk east of the entrance
  for (let k = 0; k < 4; k++) {
    const t = 44 + k * 1.1, [ax, az] = XZ(t, 1.6), [bx, bz] = XZ(t, 2.5), gl = gy(ax, az) + 0.15;
    for (const [x, z] of [[ax, az], [bx, bz]]) K.box(x, gl, z, 0.06, 0.85, 0.06, '#7d8186');
    K.box((ax + bx) / 2, gl + 0.82, (az + bz) / 2, 0.95, 0.06, 0.06, '#7d8186', -Math.atan2(bz - az, bx - ax));
  }
  const out = new THREE.Group();
  out.add(K.mesh(), ...paint.meshes());
  return out;
}
// no generic tree on the patio, under the pergola, on the front walk or in the lot (Center frame; landmarks/index.js
// maps it onto the town route)
wholeFoods.clearTrees = (() => {
  const o = [216.8, 52.9], q = [272.5, 39.6], L = Math.hypot(q[0] - o[0], q[1] - o[1]), u = [(q[0] - o[0]) / L, (q[1] - o[1]) / L], v = [u[1], -u[0]];
  const xz = ([t, s]) => [o[0] + u[0] * t + v[0] * s, o[1] + u[1] * t + v[1] * s];
  return [[[-5.5, -24], [60, -24], [60, 60], [-5.5, 60]].map(xz)];
})();
