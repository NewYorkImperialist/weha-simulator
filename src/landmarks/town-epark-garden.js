// landmarks/town-epark-garden.js: Elizabeth Park inside West Hartford (town route): the Helen S. Kaman Rose Garden
// (1904, Theodore Wirth; rambler arches radiating from the rustic summer house), the greenhouse complex (Lord &
// Burnham glass ranges and their head house, renovated 2023 as the Sweetland-Patricelli Greenhouse Complex), the
// gardeners' cottage, a small glass house and the potting shed by the greenhouse yard.
//
// Sources: OSM (w898511117 rose garden outline, w914416098 summer house, 22 barrier=hedge ways, 40-odd benches,
// w899911163-167 greenhouse outlines, flowerbeds, footways); CT 3D Buildings 2023 (heights of every CT footprint);
// CT ECO Ortho_2023 at 1 ft (the 70 m square with rounded north and south ends, the round summer house, the arch rows:
// one on each axis and diagonal from the summer house, measured arch by arch; the white glass ranges, the grey head
// house and cottage roofs, the red-brick terrace); text: elizabethparkct.org / Wikipedia via search snippets (arches
// part of Wirth's 1904 design; the summer house rebuilt in 2005 in red cedar to the original plans; Lord & Burnham
// iron-and-glass greenhouses, 1897-99), CT Public / connecticuthistory.org articles (ramblers on the arches). No
// ground photo was fetched: arch shape (iron hoops), bed layout inside the square (a grid from the ortho's rhythm, not
// bed by bed), the cottage and head-house walls are best guesses.
//
// The rose garden has no building footprint of its own (the summer house is not in the CT 2023 layer), so it is
// built by the builder of the small garden house in the Perennial Garden next door (w914416161, 80 m west), which
// stands in the same tile. Its geometry is placed in town metres on the town ground (K.gy).
import { makePK, PK } from './town-park-kit.js';

// rose garden frame: the summer house's centre and the square's axes (8.6 deg off north, from the hedges)
const C = [3212.4, -1257.4], EA = [0.989, 0.150], NA = [0.150, -0.989];
const G = (e, n) => [C[0] + EA[0] * e + NA[0] * n, C[1] + EA[1] * e + NA[1] * n];
// the garden's outline (OSM w898511117) and its hedges (OSM barrier=hedge)
const OUTLINE = [[3219.6, -1324.7], [3212.1, -1325.0], [3205.3, -1324.6], [3200.3, -1323.1], [3195.7, -1320.8], [3191.4, -1318.1], [3187.9, -1315.2], [3184.2, -1310.0], [3181.4, -1303.9], [3179.9, -1296.4], [3169.9, -1223.8], [3170.3, -1215.6], [3172.7, -1206.4], [3178.2, -1198.3], [3185.2, -1192.6], [3193.9, -1189.0], [3209.8, -1186.5], [3217.2, -1187.2], [3224.2, -1188.5], [3231.4, -1192.2], [3237.3, -1198.3], [3240.4, -1203.5], [3242.5, -1210.5], [3254.3, -1289.0], [3254.7, -1296.0], [3253.1, -1301.5], [3250.7, -1307.4], [3247.3, -1312.6], [3241.9, -1317.3], [3236.9, -1320.5], [3228.1, -1323.8]];
const HEDGES = [
  [[3172.0, -1231.4], [3175.9, -1259.6], [3165.1, -1261.4]], [[3175.8, -1228.0], [3205.0, -1223.6]], [[3207.9, -1223.0], [3236.8, -1218.6]],
  [[3185.5, -1296.7], [3215.3, -1292.2]], [[3218.6, -1291.6], [3250.3, -1286.9]], [[3246.6, -1250.0], [3241.9, -1219.8]],
  [[3241.6, -1212.6], [3240.2, -1208.0], [3237.9, -1202.6], [3235.1, -1198.5], [3232.1, -1195.8]],
  [[3228.7, -1193.5], [3225.7, -1191.4], [3220.5, -1189.4], [3214.8, -1188.6], [3209.6, -1188.7]],
  [[3195.8, -1190.5], [3191.2, -1191.8], [3185.7, -1194.7], [3181.5, -1198.1], [3178.8, -1200.8]],
  [[3176.8, -1204.4], [3174.2, -1209.1], [3172.7, -1213.9], [3172.0, -1219.7], [3172.5, -1224.1]],
  [[3183.2, -1300.4], [3184.4, -1305.0], [3185.9, -1308.1], [3187.6, -1310.6], [3190.5, -1313.9], [3193.6, -1316.5]],
  [[3195.9, -1318.1], [3200.1, -1320.4], [3203.8, -1321.8], [3208.9, -1322.4], [3215.4, -1322.2]],
  [[3228.3, -1320.9], [3233.9, -1319.5], [3237.7, -1317.7], [3240.7, -1315.9], [3243.6, -1313.2], [3246.4, -1310.0]],
  [[3247.9, -1307.8], [3249.5, -1305.1], [3250.8, -1302.1], [3252.1, -1297.7], [3252.6, -1293.5], [3252.6, -1289.8]],
  [[3252.1, -1284.6], [3247.4, -1254.7]], [[3182.5, -1295.2], [3177.8, -1265.2], [3165.8, -1266.9]],
  // the Perennial Garden's hedges, next to the garden house
  [[3138.6, -1266.5], [3155.5, -1263.7], [3152.7, -1244.6]], [[3152.1, -1241.1], [3149.2, -1221.2], [3132.7, -1223.8]],
  [[3134.7, -1267.2], [3117.5, -1269.7]], [[3128.3, -1224.8], [3108.8, -1227.7]],
];
// OSM benches in and around the rose garden and the Perennial Garden
const BENCHES = [[3218, -1250], [3205, -1252], [3207, -1265], [3220, -1264], [3250, -1274], [3248, -1261], [3245, -1244], [3198, -1296], [3234, -1290],
  [3181, -1227], [3194, -1224], [3219, -1221], [3231, -1219], [3243, -1231], [3175, -1247], [3172, -1219], [3176, -1207], [3183, -1198], [3192, -1193],
  [3213, -1190], [3238, -1205], [3249, -1304], [3238, -1316], [3204, -1321], [3188, -1310], [3180, -1278], [3149, -1230], [3150, -1240], [3154, -1262],
  [3139, -1265], [3121, -1268], [3117, -1254], [3115, -1243], [3118, -1228], [3127, -1226]];

const inside = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const segD = (x, z, p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / l2)); return Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); };
const nearHedge = (x, z, m) => HEDGES.some(P => P.some((p, i) => i + 1 < P.length && segD(x, z, p, P[i + 1]) < m));
const edgeD = (x, z) => { let d = 1e9; for (let i = 0; i < OUTLINE.length; i++) d = Math.min(d, segD(x, z, OUTLINE[i], OUTLINE[(i + 1) % OUTLINE.length])); return d; };

// The garden house in the Perennial Garden (w914416161 / ct23/975674/0; CT 3D: hipped, ridge 5.0, eaves 4.2) plus
// the whole Rose Garden: summer house, ~60 arches, ~250 beds, hedges and benches.
export function* roseGarden(ctx) { // (a generator: the streamed town spreads it over several frames)
  const K = makePK(ctx), { ring } = K;
  // -- the garden house: fieldstone base, shingled walls, a low hip, French doors to the garden
  const { F } = K.frameOf(ring, [1, 0]);
  const E = K.hall(ring, { eave: 4.0, ridge: 5.1, roof: 'hip', n: 1, wall: PK.clap, roofCol: PK.shingleGrey, trim: PK.fieldstone, cornice: PK.white, quoins: false, windows: false, base: 0.7 });
  for (const e of E) {
    if (e.len < 2) continue;
    e.bays(0.6, e.len - 0.6, 2.0, (c, bw, i, n) => {
      if (i === Math.floor(n / 2) && K.facing(e, [1, 0]) > 0.5) { e.plane(c - 0.8, c + 0.8, 0.7, 3.0, 0.05, PK.glass); e.box(c - 0.95, c + 0.95, 3.0, 3.25, -0.1, 0.1, PK.white); e.box(c - 0.03, c + 0.03, 0.7, 3.0, 0, 0.09, PK.white); }
      else K.win(e, c, 1.0, 1.5, 3.0, { frame: PK.white });
    });
  }
  void F;
  yield 'lm-part';

  // -- the summer house at the centre (OSM w914416098; ortho: ~9 m across with its eaves)
  K.summerHouse(C[0], C[1], 3.9, { eave: 2.9, ridge: 6.3, rot: Math.PI / 8 + Math.atan2(EA[1], EA[0]) });

  // -- the arch rows (measured on the 2023 ortho in the garden frame: e east, n north, metres)
  const walks = [
    { a: [0, 1], r0: 18.5, r1: 63.5, step: 3.75, col: PK.rose },                     // north axis, through the north end
    { a: [0, -1], r0: 17.2, r1: 34, step: 4.2, col: PK.rosePale },                   // south axis
    { a: [1, 0], r0: 17.4, r1: 35.4, step: 4.5, col: PK.roseRed },                    // east axis
    { a: [-1, 0], r0: 17.4, r1: 46, step: 4.1, col: PK.roseRed },                     // west axis + the entrance from the drive
    { a: [-Math.SQRT1_2, Math.SQRT1_2], r0: 18.5, r1: 43, step: 4.0, col: PK.rose },    // the four diagonals
    { a: [Math.SQRT1_2, Math.SQRT1_2], r0: 19.5, r1: 43, step: 4.0, col: PK.roseCoral },
    { a: [-Math.SQRT1_2, -Math.SQRT1_2], r0: 18.0, r1: 42.5, step: 4.0, col: PK.rosePale },
    { a: [Math.SQRT1_2, -Math.SQRT1_2], r0: 16.5, r1: 47, step: 4.0, col: PK.rose },
  ];
  let seed = 1;
  for (const w of walks) {
    const [wx, wz] = [EA[0] * w.a[0] + NA[0] * w.a[1], EA[1] * w.a[0] + NA[1] * w.a[1]], ang = Math.atan2(wz, wx);
    for (let r = w.r0; r <= w.r1 + 0.01; r += w.step) {
      const [x, z] = G(w.a[0] * r, w.a[1] * r);
      K.roseArch(x, z, ang, { w: 2.9, h: 3.0, seed: seed++, bloom: seed % 5 ? w.col : PK.roseWhite });
    }
    yield 'lm-part';
  }

  // -- beds. Walk test in the garden frame: the 8 radial walks (2.6 m half-width) and the summer-house lawn.
  const onWalk = (e, n) => {
    const r = Math.hypot(e, n);
    if (r < 16.5) return true;
    if (Math.abs(e) < 2.4 || Math.abs(n) < 2.4) return true;
    if (Math.abs(Math.abs(e) - Math.abs(n)) / Math.SQRT2 < 2.4) return true;
    return Math.abs(Math.abs(n) - 35) < 1.6;                                           // the cross walks along the hedges
  };
  const okBed = (e, n, L, ang) => {
    const ce = Math.cos(ang), cn = Math.sin(ang);
    for (const f of [-0.5, 0, 0.5]) {
      const pe = e + ce * f * L, pn = n + cn * f * L, [x, z] = G(pe, pn);
      if (onWalk(pe, pn) || !inside(x, z, OUTLINE) || edgeD(x, z) < 2.0 || nearHedge(x, z, 1.3)) return false;
    }
    return true;
  };
  const eAng = Math.atan2(EA[1], EA[0]);
  let bseed = 7;
  const bed = (e, n, L, wid, angG) => {                                                // angG: angle in the garden frame
    if (!okBed(e, n, L, angG)) return;
    const [x, z] = G(e, n), d = [EA[0] * Math.cos(angG) + NA[0] * Math.sin(angG), EA[1] * Math.cos(angG) + NA[1] * Math.sin(angG)];
    K.roseBed(x, z, Math.atan2(d[1], d[0]), L, wid, { seed: bseed++ });
  };
  // the square: rows of short beds, end-on to the axis walks
  for (let n = -33; n <= 33; n += 3.1) { for (let e = -32; e <= 32; e += 5.3) bed(e + (Math.round(n / 3.1) % 2 ? 1.2 : 0), n, 4.0, 1.3, 0); if (n > 0 && n < 3.1) yield 'lm-part'; }
  yield 'lm-part';
  // rings of beds round the summer house
  for (const [r, L] of [[8.0, 3.0], [11.5, 3.4], [14.6, 3.6]]) {
    const m = Math.round(2 * Math.PI * r / (L + 1.2));
    for (let i = 0; i < m; i++) {
      const a = (i + 0.5) * 2 * Math.PI / m, e = Math.cos(a) * r, n = Math.sin(a) * r;
      if (Math.abs(Math.sin(4 * a)) < 2.6 / r * 2.2) continue;                         // keep the 8 walks clear
      const [x, z] = G(e, n);
      K.roseBed(x, z, eAng - a + Math.PI / 2, L, 1.2, { seed: bseed++ });
    }
  }
  // the rounded ends: arcs of beds round each end's centre
  for (const sd of [1, -1]) {
    for (let r = 6; r <= 27; r += 3.4) {
      const m = Math.round(Math.PI * r / 4.6);
      for (let i = 0; i < m; i++) {
        const a = (i + 0.5) * Math.PI / m, e = Math.cos(a) * r * 1.25, n = sd * (36.5 + Math.sin(a) * r);
        if (Math.abs(Math.cos(a)) < 2.8 / r) continue;                                   // the axis walk
        if (Math.abs(Math.abs(Math.cos(a)) - Math.SQRT1_2) < 1.8 / r) continue;           // the two radial paths
        const tan = Math.atan2(sd * Math.cos(a), -Math.sin(a) * 1.25);
        bed(e, n, 3.6, 1.2, tan);
      }
    }
    yield 'lm-part';
  }

  yield 'lm-part';
  // -- hedges and benches
  for (const P of HEDGES) K.hedge(P, { h: 0.9, w: 0.75 });
  for (const [x, z] of BENCHES) {
    // face the nearest garden centre (summer house or the Perennial Garden's middle)
    const tgt = x < 3160 ? [3134, -1246] : C;
    K.bench(x, z, Math.atan2(tgt[1] - z, tgt[0] - x));
  }
  return K.mesh();
}

// ---- the greenhouse complex. The head house (ct23/975661/0; CT 3D: gabled, ridge 5.7, eaves 3.8) builds the two
// glass ranges with it (OSM w899911167, 30.9 x 11.9 m, ridge along it; w899911166, 30.2 x 3.3 m running north from
// the head house), which have no CT 2023 footprint (glass returns no lidar roof), and the planted terrace between.
export function greenhouses(ctx) {
  const K = makePK(ctx), { ring } = K;
  const brick = '#94503c';
  // head house: brick, slate-grey roof, ridge along its length (east-west), a chimney
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [1, 0]);
  const hh = K.gableBlock(F, t0, t1, s0, s1, 3.8, 5.8, { along: 't', wall: brick, roof: PK.slate, ov: 0.35 });
  for (const e of [...hh.sides, ...hh.ends]) {
    e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.2, 0.06, PK.lime);
    if (e.len > 6) K.winRows(e, 1.0, e.len - 1.0, [[1.1, 2.7]], { bay: 2.6, w: 1.1, sill: true });
    else if (e.len > 3) { e.plane(e.len / 2 - 0.6, e.len / 2 + 0.6, 0, 2.3, 0.05, PK.door); e.box(e.len / 2 - 0.75, e.len / 2 + 0.75, 2.3, 2.5, -0.1, 0.1, PK.lime); }
  }
  const [chx, chz] = F.xz(t0 + (t1 - t0) * 0.2, (s0 + s1) / 2);
  K.chimney(chx, chz, 4.6, 7.2, 0.8, 0.8, PK.brickDark);

  // the big range: even-span glass house, ridge along its length
  const FB = K.axes([3163.9, -1380.1], [30.6, 4.4]);                                     // t east, s north (to the head house side)
  K.glassHouse(FB, 0.3, 30.8, 0.1, 11.8, { knee: 0.8, eave: 2.7, ridge: 5.3, along: 't', bar: 0.8 });
  // the long narrow range north of the head house (K.axes s points east)
  const FN = K.axes([3157.1, -1387.5], [-4.4, 29.9]);
  K.glassHouse(FN, 0.2, 30.1, 0.0, 3.3, { knee: 0.7, eave: 2.2, ridge: 3.9, along: 't', bar: 0.7, vents: false });
  // the planted terrace in front (south) of the big range: brick-edged raised beds in two rows
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const [x, z] = FB.xz(4 + i * 6.6, -4.5 - j * 6.0), y = K.gy(x, z);
    K.box(x, y - 0.3, z, 4.2, 0.75, 2.4, brick, Math.atan2(-FB.u[1], FB.u[0]));
    K.box(x, y + 0.45, z, 3.9, 0.06, 2.1, PK.soil, Math.atan2(-FB.u[1], FB.u[0]));
    for (let k = 0; k < 3; k++) {
      const [bx, bz] = FB.xz(4 + i * 6.6 - 1.3 + k * 1.3, -4.5 - j * 6.0);
      K.add(new ctx.THREE.IcosahedronGeometry(0.42, 0).scale(1, 0.7, 1).translate(bx, y + 0.75, bz), [PK.leafLight, PK.leaf, '#7d8f3c'][k]);
      K.add(new ctx.THREE.IcosahedronGeometry(0.22, 0).translate(bx + 0.15, y + 1.0, bz), [PK.rose, '#e3c447', '#c45b8c', PK.roseWhite][(i + j + k) % 4]);
    }
  }
  return K.mesh();
}

// The gardeners' cottage south of the rose garden drive (ct23/975683/0; CT 3D: gabled, ridge 8.5, eaves 4.0; ortho:
// dark grey roof, ridge north-south with a cross gable over the east porch). Walls are a guess (shingled, cream trim).
export function cottage(ctx) {
  const K = makePK(ctx);
  const fr = K.frame(3150, -1328);
  const wall = '#8c7a62', trim = PK.clap, roof = PK.shingleGrey;
  const main = K.gableHall(fr, 3143.8, -1336.3, 3154.3, -1320.6, { along: 'z', eave: 4.0, ridge: 8.4, n: 1, wall, roofCol: roof, trim: PK.fieldstone, base: 0.7, quoins: false, bay: 2.8, w: 1.0, oculus: 0.45 });
  void main;
  // the east porch / entry wing with its own cross gable
  K.gableHall(fr, 3153.3, -1329.0, 3156.4, -1323.6, { along: 'x', eave: 3.0, ridge: 5.6, n: 1, wall, roofCol: roof, trim: PK.fieldstone, base: 0.7, quoins: false, endWindows: false, oculus: null });
  // a door in the porch's east end
  const [dx, dz] = [3156.6, -1326.3], y = K.gy(dx, dz);
  K.box(dx, y, dz, 0.12, 2.2, 1.0, PK.door, Math.atan2(-0.16, 0.99));
  K.chimney(3149.0, -1324.0, 6.5, 9.4, 0.7, 0.9, PK.brickDark);
  void trim;
  return K.mesh();
}

// The small glass house west of the cottage (ct23/975682/0, OSM w899911163; CT 3D ridge 4.3, eaves 2.7)
export function smallGlassHouse(ctx) {
  const K = makePK(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [1, 0]);
  K.glassHouse(F, t0, t1, s0, s1, { knee: 0.75, eave: 2.6, ridge: 4.3, along: 't', bar: 0.75 });
  return K.mesh();
}

// The long potting shed west of the head house (ct23/975660/0; CT 3D: gabled, ridge 3.5, eaves 2.9; ortho: grey roof)
export function pottingShed(ctx) {
  const K = makePK(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [0, -1]);
  const b = K.gableBlock(F, t0, t1, s0, s1, 2.7, 3.6, { along: 't', wall: '#8a7c66', roof: '#6d6e70', ov: 0.3 });
  for (const e of b.sides) {
    e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, PK.concrete);
    e.bays(0.8, e.len - 0.8, 3.2, (c, bw, i) => { if (i % 3 === 1) { e.plane(c - 0.9, c + 0.9, 0, 2.3, 0.05, '#5d5346'); e.box(c - 1.0, c + 1.0, 2.3, 2.45, -0.1, 0.08, PK.white); } else { e.plane(c - 0.6, c + 0.6, 1.2, 2.1, 0.05, PK.glass); e.box(c - 0.7, c + 0.7, 1.1, 1.2, -0.1, 0.1, PK.white); } });
    for (let s = 0.2; s < e.len; s += 0.5) e.box(s - 0.02, s + 0.02, 0.4, 2.7, 0, 0.04, '#7a6d59');           // board-and-batten
  }
  return K.mesh();
}
