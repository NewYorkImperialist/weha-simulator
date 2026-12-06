// landmarks/town-park-kit.js: helpers shared by the town-park-*.js builders (Park Rd from Prospect Ave west to Trout
// Brook) and the town-epark-*.js builders (Elizabeth Park: the rose garden, the greenhouses). Builds on
// town-usj-kit.js (makeUJ: halls, sash windows, dormers, cupolas) and through it town-farm-kit.js / town-bishops-kit.js.
//
// What it adds:
// - part(): a rectangle given in a frame's (t, s) with s measured the "screen" way (DSM tables in the builders run
//   s positive into the building from the street), so builders can copy CT 2023 lidar tables directly.
// - glassHouse(): a Lord & Burnham style glass range (brick knee wall, pale glass walls and roof, white sash bars,
//   ridge vents), cheap: planes and thin boxes.
// - roseArch(): one rambler-rose arch (dark green iron hoop on two posts, leaf clumps, a few blooms).
// - summerHouse(): the rustic red-cedar octagonal summer house at the rose garden's centre.
// - roseBed(), hedge(), bench(): the rose garden's beds, clipped hedges and benches.
// - louvres(), marquee(): aluminium screen bands (parking decks) and a theatre marquee box.
import { makeUJ, UJ } from './town-usj-kit.js';

export const PK = {
  ...UJ,
  cedar: '#7d5238', cedarDark: '#5a3b29', cedarShake: '#6a4d3a', iron: '#27332c',
  leaf: '#3d6532', leafDark: '#2f5129', leafLight: '#557d3c',
  rose: '#d4557a', rosePale: '#ec9db4', roseRed: '#b8303f', roseWhite: '#f2e7e6', roseCoral: '#e57a62',
  soil: '#5b4031', hedge: '#3b5a30', gravel: '#c8bda6', path: '#b9ad97',
  glassPale: '#bccbd0', glassRoof: '#a9babf', ghFrame: '#f1f1ec', ghWall: '#9d5440',
  clap: '#ece6d6', clapGreen: '#7f8d76', shingleGrey: '#55565a',
  brownstone: '#7a4c3c', brownDark: '#5d3a30', panelBeige: '#cdbfa6', panelGrey: '#8f8f8d', louvre: '#a7aaab',
  deco: '#e7dcc4', decoTrim: '#c9b48c', neonRed: '#c8343a', marquee: '#f0e6c8',
  pool: '#3f8fb0', deck: '#cfc7b6',
};

export function makePK(ctx) {
  const K = makeUJ(ctx), { THREE } = ctx;

  // rectangle t0..t1 x s0..s1 in frame F where s is given with the sign flipped (sFlip = true: K.axes' s = -s)
  const part = (F, t0, t1, s0, s1, flip = true) => (flip ? K.rect(F, t0, t1, -s1, -s0) : K.rect(F, t0, t1, s0, s1));

  // deterministic noise
  const rng = seed => { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

  // ---- glass ranges. A rectangle t0..t1 x s0..s1 of frame F (K.axes s), ridge along `along` ('t' or 's'); knee wall
  // to `knee`, glass walls to `eave`, glass roof to `ridge`; sash bars every `bar` metres; a ridge vent strip.
  function glassHouse(F, t0, t1, s0, s1, { knee = 0.8, eave = 2.7, ridge = 5.0, along = 't', bar = 0.75, wall = PK.ghWall, glass = PK.glassPale,
    roof = PK.glassRoof, frame = PK.ghFrame, ends = [true, true], vents = true } = {}) {
    const r = K.rect(F, t0, t1, s0, s1);
    K.prism(r, K.foot, knee, wall);
    K.prism(r, knee, eave, glass);
    K.cap(r, knee + 0.02, '#dcdcd4');                                       // benches seen through the glass read as a floor
    const alongT = along === 't';
    const o = alongT ? F.xz(t0, (s0 + s1) / 2) : F.xz((t0 + t1) / 2, s0);
    const u = alongT ? F.u : F.v, v = alongT ? F.v : F.u;
    const L = alongT ? t1 - t0 : s1 - s0, W = alongT ? s1 - s0 : t1 - t0;
    K.gable(o, u, v, L, W, eave, ridge, roof, glass, 0.12, ends);
    const P = (a, b, y) => [o[0] + u[0] * a + v[0] * b, y, o[1] + u[1] * a + v[1] * b];
    // walls: sash bars, a sill over the knee wall, a plate at the eave
    for (const e of K.edges(r)) {
      if (e.len < 0.5) continue;
      e.box(-0.05, e.len + 0.05, knee - 0.02, knee + 0.1, -0.05, 0.1, frame);
      e.box(-0.05, e.len + 0.05, eave - 0.12, eave + 0.02, -0.05, 0.1, frame);
      e.bays(0, e.len, bar, (c, bw) => e.box(c + bw / 2 - 0.03, c + bw / 2 + 0.03, knee, eave, -0.02, 0.06, frame));
      e.box(-0.06, 0.06, K.foot, eave, -0.05, 0.08, frame); e.box(e.len - 0.06, e.len + 0.06, K.foot, eave, -0.05, 0.08, frame);
    }
    // roof rafters: thin boxes up each slope, and the ridge cap + vent sashes
    const h = W / 2, n = Math.max(2, Math.round(L / bar));
    for (const sd of [-1, 1]) {
      for (let i = 0; i <= n; i++) {
        const a = L * i / n, p0 = P(a, sd * h, eave + 0.03), p1 = P(a, 0, ridge + 0.03);
        const len = Math.hypot(h, ridge - eave), g = new THREE.BoxGeometry(0.06, 0.05, len);
        const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...p1), new THREE.Vector3(...p0), new THREE.Vector3(0, 1, 0));
        g.applyMatrix4(m).translate((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
        K.add(g, frame);
      }
      if (vents) {                                                            // a row of vent sashes just below the ridge, propped open
        const yv = ridge - (ridge - eave) * 0.18, bv = h * 0.18;
        K.quad(P(0.2, sd * bv, yv + 0.12), P(L - 0.2, sd * bv, yv + 0.12), P(L - 0.2, sd * 0.02, ridge + 0.2), P(0.2, sd * 0.02, ridge + 0.2), '#d9e2e1', [v[0] * sd, 1, v[1] * sd]);
      }
    }
    const rc = P(L / 2, 0, ridge + 0.05);
    K.box(rc[0], ridge - 0.02, rc[2], L + 0.3, 0.14, 0.16, frame, Math.atan2(-u[1], u[0]));
    return { r, E: K.edges(r), P, o, u, v, L, W };
  }

  // ---- the rose garden
  // One rose arch at (x, z) over a walk running along direction ang (radians, [cos, sin] in x/z): span w, top h.
  // A dark iron hoop on two posts; small leaf clumps climb the posts and cover the crown, blooms dot the outside.
  function roseArch(x, z, ang, { w = 3.0, h = 3.0, seed = 1, bloom = PK.rose } = {}) {
    const rnd = rng(seed * 7919 + 17), y = K.gy(x, z);
    const px = -Math.sin(ang), pz = Math.cos(ang), R = w / 2, ys = y + h - R;
    const g = new THREE.TorusGeometry(R, 0.05, 3, 10, Math.PI).rotateY(Math.atan2(-pz, px)).translate(x, ys, z);
    K.add(g, PK.iron);
    const leaf = (cx, cy, cz, r) => K.add(new THREE.IcosahedronGeometry(r, 0).rotateY(rnd() * 3).translate(cx, cy, cz), rnd() < 0.35 ? PK.leafLight : rnd() < 0.5 ? PK.leafDark : PK.leaf);
    const flower = (cx, cy, cz) => K.add(new THREE.OctahedronGeometry(0.1 + rnd() * 0.05, 0).translate(cx, cy, cz), rnd() < 0.15 ? PK.roseWhite : bloom);
    for (const sd of [-1, 1]) {
      const bx = x + px * R * sd, bz = z + pz * R * sd;
      K.cyl(bx, bz, 0.05, 0.05, y - 0.2, ys, PK.iron, 4);
      for (let k = 0; k < 3; k++) {                                                     // climbing the post
        const yy = y + 0.35 + k * (ys - y) / 3, o = (rnd() - 0.5) * 0.25;
        leaf(bx + px * o, yy, bz + pz * o + (rnd() - 0.5) * 0.2, 0.26 + rnd() * 0.08);
        if (k && rnd() < 0.6) flower(bx + px * sd * 0.22, yy + 0.15, bz + pz * sd * 0.22);
      }
    }
    const n = 9;                                                                        // the crown
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * Math.PI, c = Math.cos(a), s = Math.sin(a);
      const cx = x + px * c * R, cz = z + pz * c * R, cy = ys + s * R;
      leaf(cx + (rnd() - 0.5) * 0.2 * Math.cos(ang), cy + 0.05, cz + (rnd() - 0.5) * 0.2 * Math.sin(ang), 0.27 + rnd() * 0.1);
      if (rnd() < 0.8) flower(cx + px * c * 0.2 + Math.cos(ang) * (rnd() - 0.5) * 0.5, cy + s * 0.26, cz + pz * c * 0.2 + Math.sin(ang) * (rnd() - 0.5) * 0.5);
    }
  }

  // The rustic summer house: an open octagon of red-cedar log posts, rustic rails with X braces, a conical cedar-shake
  // roof under a small lantern, creeper on the posts. Centre (x, z), radius r (to the posts).
  function summerHouse(x, z, r = 3.9, { eave = 2.9, ridge = 6.2, rot = 0 } = {}) {
    const y = K.gy(x, z), N = 8;
    K.cyl(x, z, r + 0.6, r + 0.6, y - 0.4, y + 0.18, PK.gravel, N);                // stone floor / step
    K.cyl(x, z, r + 0.9, r + 0.9, y - 0.5, y + 0.05, '#a79f90', N);
    const pts = [];
    for (let i = 0; i < N; i++) { const a = rot + i * Math.PI * 2 / N; pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); }
    for (let i = 0; i < N; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % N];
      K.cyl(ax, az, 0.17, 0.15, y, y + eave, PK.cedar, 6);                          // log post
      const E = K.K.frame(bx, bz, ax, az);                                            // edge frame (outward handled by xbrace thickness)
      const Eo = (E.nx * (ax + bx - 2 * x) + E.nz * (az + bz - 2 * z) > 0) ? E : K.K.frame(ax, az, bx, bz);
      const opening = i % 2 === 0;                                                  // four open bays, four railed bays
      Eo.box(0, Eo.len, eave - 0.45, eave - 0.2, -0.12, 0.12, PK.cedarDark);       // plate
      if (!opening) {
        Eo.box(0, Eo.len, y + 0.85, y + 1.0, -0.1, 0.1, PK.cedar);                   // rustic rail
        K.xbrace(Eo, 0.15, Eo.len - 0.15, y + 0.2, y + 0.85, 0.0, PK.cedarDark, 0.09);
        K.xbrace(Eo, 0.15, Eo.len - 0.15, eave - 1.15, eave - 0.45, 0.0, PK.cedarDark, 0.08);
      } else {
        // a rustic arched head: two short knee braces
        K.xbrace(Eo, 0.1, Eo.len - 0.1, eave - 0.85, eave - 0.45, 0.0, PK.cedarDark, 0.08);
      }
      // creeper on every other post
      if (i % 2) K.add(new THREE.IcosahedronGeometry(0.42, 0).scale(1, 2.2, 1).translate(ax, y + 1.4, az), PK.leafDark);
    }
    // conical shake roof with a lantern
    K.cyl(x, z, r + 0.75, 0.55, y + eave - 0.05, y + ridge - 1.0, PK.cedarShake, N);
    K.cyl(x, z, r + 0.78, r + 0.78, y + eave - 0.25, y + eave - 0.05, PK.cedarDark, N);
    K.cyl(x, z, 0.55, 0.55, y + ridge - 1.0, y + ridge - 0.45, PK.cedar, N);
    K.cyl(x, z, 0.85, 0.05, y + ridge - 0.45, y + ridge + 0.4, PK.cedarShake, N);
    K.cyl(x, z, 0.04, 0.04, y + ridge + 0.4, y + ridge + 1.0, PK.iron, 4);
    // creeper draped over the eave on the north-west
    for (let k = 0; k < 4; k++) { const a = rot + 2.2 + k * 0.35; K.add(new THREE.IcosahedronGeometry(0.55, 0).scale(1.3, 0.7, 1.3).translate(x + Math.cos(a) * (r + 0.5), y + eave + 0.1, z + Math.sin(a) * (r + 0.5)), PK.leaf); }
    // a ring bench inside
    K.cyl(x, z, r - 0.6, r - 0.6, y + 0.2, y + 0.45, PK.cedarDark, N, true);
  }

  // A rose bed: a dark soil bed (len along ang, wid across) planted with a row (or two) of rose bushes in bloom.
  function roseBed(x, z, ang, len, wid, { seed = 1, colors = [PK.rose, PK.roseRed, PK.rosePale, PK.roseWhite, PK.roseCoral] } = {}) {
    const rnd = rng(seed * 104729 + 3), y = K.gy(x, z), ry = -ang;
    K.box(x, y - 0.3, z, len, 0.42, wid, PK.soil, ry);
    const col = colors[Math.floor(rnd() * colors.length)], col2 = rnd() < 0.3 ? colors[Math.floor(rnd() * colors.length)] : col;
    const ux = Math.cos(ang), uz = Math.sin(ang), vx = -uz, vz = ux;
    const k = Math.max(2, Math.round(len / 0.95)), rows = wid > 1.5 ? 2 : 1;
    for (let j = 0; j < rows; j++) for (let i = 0; i < k; i++) {
      const f = (i + 0.5) / k - 0.5, o = rows > 1 ? (j - 0.5) * wid * 0.45 : 0;
      const bx = x + ux * f * (len - 0.5) + vx * o, bz = z + uz * f * (len - 0.5) + vz * o, hh = 0.55 + rnd() * 0.35;
      K.add(new THREE.IcosahedronGeometry(0.36, 0).scale(1, hh / 0.6, 1).rotateY(rnd() * 3).translate(bx, y + 0.12 + hh * 0.5, bz), rnd() < 0.5 ? PK.leaf : PK.leafDark);
      for (let m = 0; m < 3; m++) {
        const a = rnd() * Math.PI * 2;
        K.add(new THREE.OctahedronGeometry(0.1 + rnd() * 0.04, 0).translate(bx + Math.cos(a) * 0.24, y + 0.18 + hh * (0.75 + rnd() * 0.3), bz + Math.sin(a) * 0.24), m === 2 ? col2 : col);
      }
    }
  }
  // a clipped hedge along polyline P ([[x, z]...]): h tall, w wide
  function hedge(P, { h = 0.95, w = 0.8, col = PK.hedge } = {}) {
    for (let i = 0; i + 1 < P.length; i++) {
      const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az);
      if (L < 0.2) continue;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, y = Math.min(K.gy(ax, az), K.gy(bx, bz));
      const ry = -Math.atan2(bz - az, bx - ax);
      K.box(mx, y - 0.3, mz, L + w * 0.5, h + 0.12, w, col, ry);
      K.box(mx, y + h - 0.2, mz, L + w * 0.3, 0.22, w * 0.7, '#527a40', ry);              // the clipped, rounded top
    }
  }
  // a park bench at (x, z) facing direction ang (the way a sitter looks)
  function bench(x, z, ang, { col = '#5b4630', iron = PK.iron } = {}) {
    const y = K.gy(x, z), ry = -ang + Math.PI / 2, fx = Math.cos(ang), fz = Math.sin(ang);
    K.box(x, y + 0.42, z, 1.8, 0.06, 0.45, col, ry);
    K.box(x - fx * 0.24, y + 0.5, z - fz * 0.24, 1.8, 0.4, 0.05, col, ry);
    for (const sd of [-1, 1]) { const ox = -fz * 0.8 * sd, oz = fx * 0.8 * sd; K.box(x + ox, y - 0.1, z + oz, 0.06, 0.55, 0.5, iron, ry); }
  }

  // aluminium louvre screen on edge frame E between s0..s1, y0..y1 (parking deck screens)
  function louvres(E, s0, s1, y0, y1, { col = PK.louvre, step = 0.22, d = 0.08 } = {}) {
    E.plane(s0, s1, y0, y1, d - 0.04, '#3a3d40');
    for (let y = y0 + step / 2; y < y1; y += step) E.box(s0, s1, y - 0.035, y + 0.035, d - 0.05, d + 0.06, col);
    E.bays(s0, s1, 2.4, (c, bw) => E.box(c + bw / 2 - 0.06, c + bw / 2 + 0.06, y0, y1, d, d + 0.1, PK.panelGrey));
  }
  // a theatre marquee: a box sign proud of the wall with a lit band of letters on its front and both ends
  function marquee(E, sc, w, y0, y1, str, { d = 1.6, board = PK.marquee, frame = PK.charcoal, col = PK.neonRed } = {}) {
    E.box(sc - w / 2, sc + w / 2, y0, y1, 0, d, frame);
    E.box(sc - w / 2 + 0.1, sc + w / 2 - 0.1, y0 + 0.12, y1 - 0.12, d, d + 0.03, board);
    K.text(E, sc, (y0 + y1) / 2 - (y1 - y0) * 0.22, str, { h: (y1 - y0) * 0.44, col, d: d + 0.06, w: w - 0.6 });
    E.box(sc - w / 2, sc + w / 2, y0 - 0.12, y0, 0, d, '#f4eeda');                  // the lit underside
  }

  return { ...K, K, PK, part, rng, glassHouse, roseArch, summerHouse, roseBed, hedge, bench, louvres, marquee };
}
