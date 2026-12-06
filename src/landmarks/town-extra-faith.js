// landmarks/town-extra-faith.js: churches, synagogues and the meeting house that the town route still drew as plain
// extrusions (town-extra-index.js has the ranking). All are CT 2023 footprints keyed by their ct23 id (no OSM way
// matched them), or by OSM id where one did, on the town route only.
//
// Sources: OSM (names, denominations, addresses: Covenant Congregational Church, Saint Mark the Evangelist Church,
// Flagg Road United Church of Christ, Hartford Monthly Meeting, St. Thomas Syro Malabar Catholic Church, Westminster
// Presbyterian Church, Church of Saint Timothy, Emanuel Synagogue); the Jewish Historical Society of Greater Hartford
// (840 North Main St: the United Synagogues of Greater Hartford building, 1964-67, Philip J. DiCorcia, a plan after
// the Star of David; the town's private-school list has the Intensive Education Academy at this address now); CT
// CAMA 2026 (year, walls, use); CT 3D Buildings 2023 (heights, eaves, roof types); the CT ECO 2023 DSM / DEM read per
// 1.5-4 m cell (ridge lines, steeple and spire positions, wing heights: numbers in each builder) and 2023 orthoimagery
// (roof plans and colours). No ground photos: wall finishes beyond the CAMA material, window patterns, doors, porticos
// and the steeple / cupola details are guesses from era and type.
import { makeEX, EX } from './town-extra-kit.js';

// a world-aligned frame at (cx, cz) and world-box -> frame-rect helpers for gableBlock / hipBlock
function wf(K, cx, cz) {
  const { F } = K.frame(cx, cz);
  return { F, R: (x0, z0, x1, z1) => [x0 - cx, x1 - cx, cz - z1, cz - z0] };
}
const ryOf = F => Math.atan2(-F.u[1], F.u[0]);

// Covenant Congregational Church (ct23/856599/0), 1 Westminster Dr at Sedgwick Rd, 1960 brick (CAMA). DSM: an
// east-west nave (eaves ~6.8, ridge 11.3 at z ~1295, x 336-357), a lower north-south west wing (eaves ~4.8, ridge
// ~7.6), and the steeple at the east end (x 355.5, z 1293.5) to 30 m. Guesses: the white Colonial steeple stages, the
// arched nave windows, the east portico.
export function covenant(ctx) {
  const K = makeEX(ctx), { ring } = K;
  const { F, t0, t1, tAt, sAt } = K.frameOf(ring, [1, 0]);               // t east, s north
  const tW = tAt(336.5, 1296), tE = tAt(357.6, 1293), sS = sAt(347, 1301.6), sN = sAt(347, 1287.6);
  const wall = EX.brick, trim = EX.white, roof = EX.slate;
  const nave = K.gableBlock(F, tW, tE, sS, sN, 6.8, 11.3, { along: 't', wall, roof, ends: [false, true] });
  for (const E of nave.sides) { E.band(6.45, 6.8, 0.3, trim); E.bays(1.6, E.len - 1.6, 3.6, c => K.archWindow(E, c, 1.3, 1.6, 4.9, { frame: trim, key: false })); }
  const wing = K.gableBlock(F, t0, tW, sAt(333, 1311.6), sAt(328, 1284.4), 4.8, 7.6, { along: 's', wall, roof });
  for (const E of [...wing.sides, ...wing.ends]) if (E.len > 3) { E.band(4.5, 4.8, 0.25, trim); E.bays(1, E.len - 1, 3.2, c => K.sash(E, c, 1.1, 1.3, 3.3, { frame: trim })); }
  // narthex at the east end: flat, a white portico on its east face
  const nar = K.rect(F, tE, t1, sS + 0.6, sN - 0.6);
  K.flat(nar, 5.4, wall, { cap: EX.roofDark, coping: trim });
  const eE = K.facingEdge(K.edges(nar), F.u, 0.8);
  if (eE) { K.portico(eE, eE.len / 2 - 3.4, eE.len / 2 + 3.4, 2.6, 0.45, 5.0, { n: 4, rise: 1.6 }); eE.plane(eE.len / 2 - 0.8, eE.len / 2 + 0.8, 0.45, 2.9, 0.06, EX.door); }
  // steeple: brick tower through the roof, then the white stages to the measured 30 m tip
  const [x, z] = [355.5, 1293.4], ry = ryOf(F);
  K.box(x, K.foot, z, 4.4, 13.0 - K.foot, 4.4, wall, ry);
  K.box(x, 12.6, z, 4.8, 0.4, 4.8, trim, ry);
  K.steeple(x, z, 13.0, 15.0, 1.9, { ang: ry, belfry: 3.0, lantern: 2.0, tip: 30.2 });
  K.monument(349, 1279.5, Math.PI, 'COVENANT CHURCH', { w: 4.2 });
  return K.mesh();
}

// Saint Mark the Evangelist Church (ct23/730461/0), 467 Quaker Lane South (Roman Catholic), 1945 brick colonial
// (CAMA). DSM: an east-west nave over x 2248-2291 (eaves ~6, ridge 11.3 at z ~1513), a cupola over the east end
// (x 2288, z 1515) to ~18.5, a sacristy wing on the north-west corner (~5.5) and a low south annex (~5). The east end
// faces Quaker Lane South. Guesses: the portico, the cupola's stages, window rhythm.
export function stMark(ctx) {
  const K = makeEX(ctx), { ring } = K;
  const { F, t0, t1, tAt, sAt } = K.frameOf(ring, [1, 0]);
  const tW = tAt(2248.5, 1513), sS = sAt(2275, 1522.4), sN = sAt(2275, 1504.2), wall = EX.brick, trim = EX.white;
  const nave = K.gableBlock(F, tW, t1 - 0.3, sS, sN, 6.0, 11.3, { along: 't', wall, roof: EX.slate });
  for (const E of nave.sides) { E.band(5.7, 6.0, 0.3, trim); E.bays(2, E.len - 4, 3.8, c => K.archWindow(E, c, 1.4, 1.5, 4.4, { frame: trim })); }
  for (const E of nave.ends) {
    if (K.facing(E, F.u) > 0.7) {                                          // the front on Quaker Lane South
      K.portico(E, E.len / 2 - 3.6, E.len / 2 + 3.6, 2.8, 0.5, 5.4, { n: 4, rise: 1.7 });
      E.plane(E.len / 2 - 0.9, E.len / 2 + 0.9, 0.5, 3.2, 0.06, EX.door);
      K.archWindow(E, E.len / 2, 1.6, 6.4, 8.0, { frame: trim });
    } else E.bays(2, E.len - 2, 4, c => K.sash(E, c, 1.1, 1.4, 3.6, { frame: trim }));
  }
  const nw = K.clip(ring, F, t0, tAt(2263.5, 1500), sN, 1e4), sa = K.clip(ring, F, t0, tAt(2272, 1522), -1e4, sS);
  for (const [r, h] of [[nw, 5.5], [sa, 5.0]]) if (r) K.block(r, h, { wall, coping: trim, cap: EX.roofDark, n: 1, bay: 3.2, w: 1.1, others: [] });
  const [x, z] = F.xz(t1 - 3.2, (sS + sN) / 2), ry = ryOf(F);
  K.box(x, 10.2, z, 3.0, 1.8, 3.0, trim, ry);
  K.steeple(x, z, 11.9, 12.4, 1.3, { ang: ry, belfry: 2.4, lantern: 1.5, tip: 18.6, oculus: false, urns: false });
  K.monument(2297, 1497, Math.PI / 2, 'ST. MARK THE EVANGELIST', { w: 4.6, textH: 0.26 });
  return K.mesh();
}

// Flagg Road United Church of Christ (w919008490), 134 Flagg Rd, 1963 (CAMA). DSM: a round sanctuary (x -287..-268,
// z -2473..-2453; walls ~9.6, a low cone to ~13, a slender spire to 20) and a long low hipped wing to the east (eaves
// ~3.8, ridge ~5.5). Guesses: brick drum with slit windows, the spire, the wing's windows and entry.
export function flaggRoad(ctx) {
  const K = makeEX(ctx);
  K.drum(-277.6, -2463.2, 9.6, 9.4, { yc: 13.0, ys: 20.2, wall: EX.brick, roof: EX.shingleGrey, n: 14 });
  const wing = K.wbox(-268.5, null, null, null);
  if (wing) K.hall(wing, { eave: 3.8, ridge: 5.6, roof: 'hip', n: 1, wall: EX.brick, roofCol: EX.shingleGrey, trim: EX.white, cornice: EX.white, quoins: false, base: 0.5, bay: 3.4, w: 1.4 });
  K.cross(-277.6, -2463.2, 20.0, 1.8, 0, EX.white);
  return K.mesh();
}

// Hartford Monthly Meeting of the Religious Society of Friends (w919293280), 144 Quaker Lane South, 1950 brick (CAMA).
// CT 3D: hipped, eaves 6.2, top 9.2. A main block across the north (x 2376-2399, z 291-303) with a wing running south
// (x 2368-2381, z 297-316). Guesses: plain Colonial brick, white trim, the door on Quaker Lane.
export function quakerMeeting(ctx) {
  const K = makeEX(ctx), { F, R } = wf(K, 2385, 303), wall = EX.brick, trim = EX.white;
  const main = K.hipBlock(F, ...R(2376, 291.4, 2399.2, 302.6), 6.2, 9.2, { wall, roof: EX.slate });
  const wing = K.gableBlock(F, ...R(2368.6, 297, 2381, 315.6), 5.4, 8.4, { along: 's', wall, roof: EX.slate });
  for (const E of [...main.E, ...wing.E]) {
    if (E.len < 3) continue;
    E.box(-0.05, E.len + 0.05, K.foot, 0.6, -0.2, 0.06, '#8f857a');
    E.bays(1, E.len - 1, 3.2, c => { K.sash(E, c, 1.1, 1.3, 3.0, { frame: trim }); if (E.len > 8) K.sash(E, c, 1.1, 3.9, 5.4, { frame: trim }); });
  }
  const eE = K.facingEdge(main.E, [1, 0]);
  if (eE) { eE.plane(eE.len / 2 - 0.6, eE.len / 2 + 0.6, 0.6, 2.9, 0.12, EX.door); eE.box(eE.len / 2 - 1.2, eE.len / 2 + 1.2, 3.1, 3.3, 0, 1.4, trim); }
  K.chimney(2381, 296.5, 8.0, 10.2, 0.9, 1.4);
  return K.mesh();
}

// St. Thomas Syro Malabar Catholic Church (ct23/856474/0), Echo Lane / Mildred Rd, 1969 concrete (CAMA). DSM: a
// square middle (x 71-91, z 3501-3521) whose low pyramid roof rises from ~6 to ~10.8 with a fleche to ~14, a north-south
// band at ~6 through it (x 73-88), the outer wings at ~4. Guesses: concrete walls with tall slit windows, the cross.
export function syroMalabar(ctx) {
  const K = makeEX(ctx), { F, R } = wf(K, 81, 3511), wall = EX.concreteWarm;
  K.block(K.ring, 4.2, { wall, coping: EX.white, cap: EX.roofDark, n: 1, bay: 3.6, w: 1.4 });
  const band = K.wbox(72.6, null, 88.6, null);
  if (band) K.block(band, 6.2, { wall, coping: EX.white, cap: EX.roofDark, windows: false });
  const mid = K.hipBlock(F, ...R(71, 3501, 91, 3521), 6.2, 10.8, { wall, roof: EX.roofBrown, inset: 9.6 });
  for (const E of mid.E) K.slits(E, 1.5, E.len - 1.5, 2.6, 0.5, 4.4, 5.9, { glass: EX.stained });
  K.box(81, 10.5, 3511, 0.8, 1.4, 0.8, EX.white);
  K.cross(81, 3511, 11.8, 2.4, 0, EX.white);
  return K.mesh();
}

// Westminster Presbyterian Church (ct23/740224/0), 2080 Boulevard, 1957 brick (CAMA). DSM: the sanctuary's ridge runs
// north-south (x ~-452; eaves ~5.5, ridge 11.2) from z 944 to the south gable on the Boulevard side; a west cross wing
// (ridge ~8.8 east-west, z ~951); a long flat one-storey wing across the north (~4.3) and a low east wing (~4).
// Guesses: the south gable's tall window, entry and cross; window rows on the wings.
export function westminster(ctx) {
  const K = makeEX(ctx), { F, R } = wf(K, -460, 944), wall = EX.brick, trim = EX.white, roof = EX.slate;
  const north = K.wbox(null, null, null, 944.2);
  if (north) K.block(north, 4.3, { wall, coping: trim, cap: EX.roofDark, n: 1, bay: 3.4, w: 1.6 });
  const east = K.wbox(-442.2, 944.2, null, null);
  if (east) K.block(east, 4.0, { wall, coping: trim, cap: EX.roofDark, n: 1, bay: 3.4, w: 1.5 });
  const wing = K.gableBlock(F, ...R(-496, 945, -460, 957.6), 5.0, 8.8, { along: 't', wall, roof });
  for (const E of wing.sides) E.bays(1.2, E.len - 1.2, 3.2, c => K.sash(E, c, 1.2, 1.2, 3.6, { frame: trim }));
  const sanct = K.gableBlock(F, ...R(-460.4, 944, -441.8, 962.4), 5.5, 11.2, { along: 's', wall, roof });
  for (const E of sanct.sides) if (E.len > 4) { E.band(5.2, 5.5, 0.3, trim); K.slits(E, 1.5, E.len - 1.5, 3.4, 0.9, 1.0, 4.7, { frame: EX.lime }); }
  const sE = K.facingEdge(sanct.ends, [0, 1], 0.7, 2);
  if (sE) {
    const c = sE.len / 2;
    K.slits(sE, c - 3.2, c + 3.2, 2.1, 1.0, 3.2, 8.4, { frame: EX.lime });
    sE.box(c - 2.4, c + 2.4, 0, 2.9, -0.1, 0.25, EX.lime);
    sE.plane(c - 1.8, c + 1.8, 0, 2.6, 0.27, EX.door);
    sE.box(c - 3, c + 3, 3.0, 3.25, 0, 1.8, trim);
    const [x, z] = sE.at(c, 0.3);
    K.cross(x, z, 9.6, 2.0, 0, trim);
  }
  K.monument(-452, 970, 0, 'WESTMINSTER PRESBYTERIAN', { w: 4.8, textH: 0.26 });
  return K.mesh();
}

// Church of Saint Timothy (ct23/724549/0), 225 King Philip Dr (Roman Catholic; the parish school next door is not this
// footprint). DSM / ortho: a white-roofed one-storey west wing (~4.6), a small link pavilion under a green pyramid
// roof (~8.3), a flat north-east block (~6.3) and the sanctuary to the south-east under a brown low-pitched roof
// (walls ~7.2, ~9.4 at the top). Guesses: walls (buff brick), slit windows, the cross.
export function stTimothy(ctx) {
  const K = makeEX(ctx), { F, R } = wf(K, 790, -4250), wall = EX.brickBuff, trim = EX.white;
  const west = K.wbox(null, -4258.5, 781.5, null);
  if (west) K.block(west, 4.6, { wall, coping: trim, cap: EX.roofWhite, n: 1, bay: 3.4, w: 1.6 });
  const ne = K.wbox(789.5, null, null, -4249.5);
  if (ne) K.block(ne, 6.3, { wall, coping: trim, cap: EX.roofWhite, n: 2, bay: 3.4, w: 1.4 });
  const link = K.wbox(766, -4280, 789.5, -4258.5);
  if (link) { K.block(link, 4.8, { wall, coping: trim, cap: EX.roofGreen, windows: false }); }
  K.hipBlock(F, ...R(770.5, -4275, 785.5, -4261), 4.8, 8.3, { wall, roof: EX.roofGreen, inset: 7.2 });
  const sanct = K.wbox(781.5, -4249.5, null, null);
  if (sanct) {
    const E = K.block(sanct, 7.2, { wall, coping: trim, cap: EX.roofBrown, windows: false });
    for (const e of E) if (e.len > 4) K.slits(e, 1.2, e.len - 1.2, 2.8, 0.6, 1.2, 6.2, { glass: EX.stained });
    K.hip(K.insetRing(sanct, -0.3), 7.0, 9.4, 6, EX.roofBrown);
  }
  K.cross(800, -4231, 9.3, 2.4, 0.7, trim);
  return K.mesh();
}

// Emanuel Synagogue (ct23/856206/0), 160 Mohegan Dr (Conservative), 1959 concrete (CAMA). DSM: the sanctuary block
// in the north-west (x 1826-1853, z -3947..-3918, flat ~11.2), a gabled social hall east of it (ridge ~11.2 at z
// ~-3927, eaves ~7), and a one-storey school wing (~5) wrapping two courtyards (the footprint's two inner rings) to
// the south and the curved west wing. Guesses: limestone-coloured precast with vertical fins and tall slit windows on
// the sanctuary, the name on its wall, brick for the school wing.
export function emanuel(ctx) {
  const K = makeEX(ctx), { building } = ctx, { F, R } = wf(K, 1860, -3930);
  const holes = (building.rings || []).slice(1);
  const courts = K.prismH(K.ring, holes, K.foot, 5.0, EX.brickTan, { cap: EX.roofDark });
  for (const E of K.edges(K.ring)) if (E.len > 2) { E.box(-0.12, E.len + 0.12, 4.65, 5.15, -0.3, 0.12, EX.lime); if (E.len > 5) K.ribbon(E, 0.8, E.len - 0.8, 1.0, 2.6, { step: 1.8 }); }
  for (const list of courts) for (const E of list) if (E.len > 3) K.ribbon(E, 0.6, E.len - 0.6, 0.9, 2.8, { step: 1.5, glass: EX.glassTeal });
  const sanct = K.wbox(1826, null, 1853.5, -3918);
  if (sanct) {
    const E = K.flat(K.insetRing(sanct, -0.06), 11.2, EX.precast, { cap: EX.roofDark, coping: EX.white });   // 6 cm proud of the wing's walls it shares (coplanar, they z-fought)
    for (const e of E) {
      if (e.len < 4) continue;
      K.slits(e, 1.0, e.len - 1.0, 2.4, 0.7, 1.4, 9.6, { glass: EX.stained });
      e.bays(1.0, e.len - 1.0, 2.4, (c, bw) => e.box(c + bw / 2 - 0.2, c + bw / 2 + 0.2, 0.4, 10.6, -0.05, 0.4, EX.precast));
    }
    // the name once, centred on the middle (longest) of the three near-straight west wall runs and carried over the
    // others (they turn < 6 deg; d 0.45 clears the pilasters), in dark bronze: gold vanished on the pale precast
    const wE = K.facingEdge(E, [-1, 0], 0.7, 4);
    if (wE) K.text(wE, wE.len / 2, 10.0, 'EMANUEL SYNAGOGUE', { h: 0.6, col: '#5a4526', d: 0.45, w: 9 });
  }
  const hall = K.gableBlock(F, ...R(1853.5, -3942.4, 1897.5, -3918.2), 7.0, 11.2, { along: 't', wall: EX.brickTan, roof: EX.slate, ends: [false, true] });
  for (const E of hall.sides) K.ribbon(E, 1.5, E.len - 1.5, 3.6, 6.4, { step: 2.2, frame: EX.white });
  K.monument(1806, -3905, -Math.PI / 2 + 0.25, 'EMANUEL SYNAGOGUE', { w: 4.4, textH: 0.28 });
  return K.mesh();
}

// The former United Synagogues of Greater Hartford building, 840 North Main St (ct23/856295/0), 1964-67, after the
// Star of David (JHSGH); the Intensive Education Academy (a private school) uses it now. DSM / ortho: a six-pointed
// star of folded roof plates around (909, -3055), tips ~23 m out at ~8-9, inner corners ~13 m out at ~5, the apex
// ~16; a white-roofed two-storey wing to the south (~9.2) and a grey one-storey wing to the east (~3.8).
// Guesses: the walls (precast, glazed clerestory strips), wing windows, the entrance.
export function iea840(ctx) {
  const K = makeEX(ctx);
  const south = K.wbox(null, -3033.4, null, null), east = K.wbox(918.5, -3066, null, -3033.4);
  if (east) K.block(east, 3.8, { wall: EX.precast, coping: EX.white, cap: EX.roofDark, n: 1, bay: 3.2, w: 1.8 });
  if (south) K.block(south, 9.2, { wall: EX.precast, coping: EX.white, cap: EX.roofWhite, n: 2, bay: 3.2, w: 1.8 });
  K.star(909, -3055, { n: 6, rIn: 13, rOut: 23, rot: -1.33, yIn: 5.0, yTip: 9.0, yApex: 16.0, roof: EX.roofBrown });
  K.monument(876, -3050, -Math.PI / 2, 'INTENSIVE EDUCATION ACADEMY', { w: 5.0, textH: 0.24 });
  return K.mesh();
}
