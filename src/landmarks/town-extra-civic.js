// landmarks/town-extra-civic.js: institutions and offices the town route still drew as plain extrusions (ranking in
// town-extra-index.js): the Army Reserve centre on Quaker Lane South, the Zachs campus on Bloomfield Ave (Mandell JCC,
// its entrance rotunda, the Community Service Building), the Hebrew Center for Health and Rehabilitation, Hebrew High
// School of New England, the former UConn West Hartford campus building at 1800 Asylum Ave, ProHealth Physicians and
// the Veterans Memorial skating rink. Plus two inside the Center bbox (Center OSM ids, both routes): the telephone
// exchange at 125 South Main St and the two-storey office block at 1003 Farmington Ave.
//
// Sources: OSM (names and addresses: Berry-Rosenblatt United States Army Reserve Center, 700 Quaker Lane South;
// Mandell Jewish Community Center, 335 Bloomfield Ave, and the Jewish Federation's Zachs Campus / Community Service
// Building, 333; The Hebrew Center for Health and Rehabilitation and Connecticut Behavioral Health Hospital, 1
// Abrahms Blvd; ProHealth Physicians, 631 Quaker Lane South; Veterans Memorial Ice Skating Rink, 56 Buena Vista Rd;
// Center Park Place at 1003 Farmington Ave); the CT Military Department's facility list (the AFRC at 700 South Quaker
// Lane); the town assessor (125 South Main St is the Southern New England Telephone Co.'s); Colliers / NEREJ listings
// (1800 Asylum Ave, the former UConn West Hartford campus, phase 2 of Heritage Park); CT CAMA 2026 (years, walls,
// use); CT 3D Buildings 2023 and the CT ECO 2023 DSM / DEM per 2-4 m cell (heights, ridge lines, part outlines:
// numbers in each builder); CT ECO 2023 orthoimagery (roof plans, colours). No ground photos: facades, window
// patterns, entrances and signs are guesses from era, type and the roof plans.
import { makeEX, EX } from './town-extra-kit.js';

function wf(K, cx, cz) {
  const { F } = K.frame(cx, cz);
  return { F, R: (x0, z0, x1, z1) => [x0 - cx, x1 - cx, cz - z1, cz - z0] };
}

// Berry-Rosenblatt Armed Forces Reserve Center (ct23/856421/0), 700 Quaker Lane South, 1954 (CAMA; federal). Brown
// hipped roofs throughout (ortho). DSM: the north wing (z 2377-2430) eaves ~5.3, ridge ~10.3; a flat link (~5); a
// spine and east wing (z 2445-2471) ridge ~9; the south-west drill hall (x 2281-2318) eaves ~8.6, ridge ~12; the
// south block (z 2509-2536) ridge ~10; a courtyard (the footprint's inner ring) between. Guesses: buff brick walls,
// window rhythm, the flagpole and the sign by Quaker Lane South.
export function armyReserve(ctx) {
  const K = makeEX(ctx), { ring } = K, { F, tAt, sAt } = K.frameOf(ring, [1, 0]);
  const wall = EX.brickBuff, roofCol = EX.roofBrown, trim = EX.white;
  const sA = sAt(2320, 2429.6), sB = sAt(2330, 2445), sC = sAt(2330, 2470.6), sD = sAt(2340, 2509.2);
  const H = (r, eave, ridge, o = {}) => r && K.hall(r, { eave, ridge, roof: 'hip', n: 1, wall, roofCol, trim: EX.lime, cornice: trim, quoins: false, base: 0.6, bay: 3.6, w: 1.6, ...o });
  H(K.clip(ring, F, -1e4, 1e4, sA, 1e4), 5.3, 10.3, { inset: 7.5 });
  const link = K.clip(ring, F, -1e4, 1e4, sB, sA);
  if (link) K.block(link, 5.0, { wall, coping: trim, cap: EX.roofDark, n: 1, bay: 3.4 });
  const tS = tAt(2340, 2458);
  H(K.clip(ring, F, -1e4, tS, sC, sB), 6.4, 9.2, { inset: 4.5 });
  H(K.clip(ring, F, tS, 1e4, sC, sB), 6.2, 9.0, { inset: 4.5 });
  H(K.clip(ring, F, -1e4, tAt(2318.6, 2490), -1e4, sC), 8.6, 12.0, { inset: 7, n: 2 });
  H(K.clip(ring, F, tAt(2333.6, 2490), 1e4, sD, sC), 6.4, 9.0, { inset: 3 });
  H(K.clip(ring, F, tAt(2316.6, 2520), 1e4, -1e4, sD), 7.4, 10.0, { inset: 6, n: 2 });
  K.flagpole(2272, 2398, 10, { flag: '#b3313b' });
  K.monument(2271, 2410, -Math.PI / 2, 'ARMED FORCES RESERVE CENTER', { w: 5.4, textH: 0.24, board: EX.lime, col: EX.navy, line2: '700' });
  return K.mesh();
}

// Mandell Jewish Community Center (ct23/718517/1), Zachs Campus, 335 Bloomfield Ave, 1957 and later (CAMA). DSM:
// mostly one storey (~5.2); the gym at the west end (x 2538-2567, z -4214..-4182) ~10.2; a north-south spine of
// ~9 (x 2640-2656); a middle block (x 2587-2631, north of z -4194) and the east block (x 2669-2698) ~7.2.
// Guesses: buff brick and precast, ribbon windows, the name over the spine's east entrance.
export function mandellJCC(ctx) {
  const K = makeEX(ctx), wall = EX.brickBuff, trim = EX.precast;
  K.block(K.ring, 5.2, { wall, coping: trim, cap: EX.roofDark, windows: false, dress: E => { if (E.len > 5) K.ribbon(E, 1, E.len - 1, 1.0, 3.2, { step: 1.8 }); } });
  const gym = K.wbox(null, -4216, 2567.6, -4180.6);
  if (gym) K.block(gym, 10.2, { wall, coping: trim, cap: EX.roofDark, windows: false, dress: E => { if (E.len > 6) K.ribbon(E, 1.5, E.len - 1.5, 7.6, 9.2, { step: 3 }); } });
  const mid = K.wbox(2586, -4195, 2632, null), east = K.wbox(2668.5, -4199, null, null);
  for (const r of [mid, east]) if (r) K.block(r, 7.2, { wall, coping: trim, cap: EX.roofDark, windows: false, dress: E => { if (E.len > 5) K.ribbon(E, 1, E.len - 1, 3.8, 6.2, { step: 1.8 }); } });
  const spine = K.wbox(2638.5, -4242, 2657.5, -4168);
  if (spine) {
    const E = K.block(spine, 9.0, { wall: EX.precast, coping: EX.white, cap: EX.roofDark, windows: false });
    for (const e of E) if (e.len > 5) K.ribbon(e, 1, e.len - 1, 5.6, 8.2, { step: 1.5, glass: EX.glassTeal });
    const eE = K.facingEdge(E, [1, 0]);
    if (eE) K.text(eE, eE.len * 0.5, 6.2, 'MANDELL JCC', { h: 0.9, col: EX.white, d: 0.22, w: eE.len - 2, halo: EX.navy });   // light on the glass band (navy vanished into it)
  }
  K.rtus(K.ring, 5.2, 8, { seed: 17 });
  return K.mesh();
}

// The Zachs Campus entrance rotunda (ct23/718517/0), a polygon of short sides by the Mandell JCC (CT 3D 11.5; ortho: a
// teal pyramid roof). Guesses: glass walls under a deep fascia, the pyramid's pitch.
export function jccRotunda(ctx) {
  const K = makeEX(ctx), { ring } = K;
  const core = K.wbox(2667, null, null, null) ?? ring;
  K.prism(ring, K.foot, 4.2, EX.precast);
  for (const E of K.edges(ring)) if (E.len > 1.2) K.ribbon(E, 0.2, E.len - 0.2, 0.3, 3.5, { step: 1.3, glass: EX.glassTeal });
  K.prism(core, 4.2, 6.2, EX.precast);
  // the pyramid over the core's convex hull (a hip over the saw-toothed core itself threw spikes): one plate per hull edge
  const pts = core.map(p => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...pts].reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  const hull = lo.slice(0, -1).concat(hi.slice(0, -1));
  const cx = hull.reduce((a, p) => a + p[0], 0) / hull.length, cz = hull.reduce((a, p) => a + p[1], 0) / hull.length;
  const ov = 0.5, eave = 6.0, apex = [cx, 11.5, cz];
  const rim = hull.map(([x, z]) => { const d = Math.hypot(x - cx, z - cz) || 1; return [x + (x - cx) / d * ov, z + (z - cz) / d * ov]; });
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i], b = rim[(i + 1) % rim.length];
    K.tri([a[0], eave, a[1]], [b[0], eave, b[1]], apex, EX.roofTeal, [0, 1, 0]);
    K.tri([b[0], eave, b[1]], [a[0], eave, a[1]], [cx, eave, cz], EX.roofTeal, [0, -1, 0]);   // soffit
  }
  return K.mesh();
}

// Community Service Building on the Zachs Campus (ct23/720966/0), 333 Bloomfield Ave, 1957 (CAMA), CT 3D 9.2: a
// plain rectangle set diagonally. Guesses: two storeys of brick with window rows, the entry on the long south side.
export function zachsCSB(ctx) {
  const K = makeEX(ctx);
  const E = K.block(K.ring, 9.2, { wall: EX.brick, coping: EX.lime, cap: EX.roofDark, n: 2, bay: 3.2, w: 1.6 });
  const fE = K.facingEdge(E, [-0.5, 0.87], 0.5);
  if (fE) { fE.box(fE.len / 2 - 2, fE.len / 2 + 2, 3.2, 3.45, 0, 1.8, EX.white); fE.plane(fE.len / 2 - 1.1, fE.len / 2 + 1.1, 0.3, 2.8, 0.1, EX.glassDark); }
  K.rtus(K.ring, 9.2, 3, { seed: 5 });
  return K.mesh();
}

// The Hebrew Center for Health and Rehabilitation (ct23/718013/0), 1 Abrahms Blvd, 1990 brick (CAMA; also home to the
// Connecticut Behavioral Health Hospital). DSM: four-storey wings (~15.2) in a chain from the north wing (x
// 2335-2352) through a central core with a ~19 m penthouse to the south-west wing, one-storey wings (~4.6) around
// them and a courtyard (the footprint's inner ring). Guesses: punched windows, the entrance canopy.
export function hebrewCenter(ctx) {
  const K = makeEX(ctx), { building } = ctx, wall = EX.brick, trim = EX.lime;
  K.prismH(K.ring, (building.rings || []).slice(1), K.foot, 4.6, wall, { cap: EX.roofDark });
  for (const E of K.edges(K.ring)) if (E.len > 2) { E.box(-0.12, E.len + 0.12, 4.3, 4.8, -0.3, 0.12, trim); if (E.len > 4) K.winRows(E, 0.8, E.len - 0.8, [[1.0, 2.8]], { bay: 3.0, w: 1.5, muntin: false }); }
  const bands = [[2334, null, 2353.5, -4483], [2318, -4483, 2366.5, -4460], [2318, -4460, 2344.5, -4447], [2308, -4447, 2359, -4425], [2304, -4425, 2325.5, -4408]];
  for (const [x0, z0, x1, z1] of bands) {
    const r = K.wbox(x0, z0, x1, z1);
    if (r) K.block(r, 15.2, { wall, coping: trim, cap: EX.roofDark, n: 4, bay: 3.1, w: 1.5, base: 0 });
  }
  K.box(2328, 15.2, -4459, 10, 3.6, 12, EX.brickDark, 0.33);
  K.rtus(K.wbox(2318, -4483, 2366.5, -4460) ?? K.ring, 15.2, 4, { seed: 23 });
  K.monument(2365, -4398, -Math.PI / 2 - 0.3, 'HEBREW CENTER', { w: 4.0, textH: 0.3, line2: 'HEALTH & REHABILITATION' });
  return K.mesh();
}

// Hebrew High School of New England (ct23/974608/0), 300 Bloomfield Ave, 2011 (CAMA, vinyl siding). DSM / ortho: a
// north-west block with a low hipped roof (~4.5 to ~7.2) and the main wing running south-east under a hipped roof
// (eaves ~5, ridge ~10), solar panels on both (not drawn). Guesses: siding colour, window rhythm, the entrance.
export function hhne(ctx) {
  const K = makeEX(ctx), { ring } = K, wall = EX.vCream, roofCol = EX.slate;
  const nw = K.wbox(null, null, null, -4129), se = K.wbox(null, -4129, null, null);
  const o = { roof: 'hip', wall, roofCol, trim: EX.white, cornice: EX.white, quoins: false, base: 0.5, bay: 3.0, w: 1.4 };
  if (nw) K.hall(nw, { ...o, eave: 4.6, ridge: 7.2, n: 1, inset: 3.6 });
  if (se) K.hall(se, { ...o, eave: 5.0, ridge: 10.0, n: 2, inset: 7.2 });
  for (const E of K.edges(ring)) if (E.len > 4) K.clapboard(E, 0.6, 4.3, { col: '#cbbf9f', gap: 0.5 });
  return K.mesh();
}

// 1800 Asylum Ave (ct23/725074/0), the main building of the former UConn West Hartford campus, 1964 (CAMA). DSM: a
// long three-storey block (~13.8, x 1309-1400) and a one-storey wing to the north-east (~7). Guesses: precast
// spandrels and ribbon windows per floor, the brick end walls.
export function asylum1800(ctx) {
  const K = makeEX(ctx), { ring } = K, { F, tAt, sAt } = K.frameOf(ring, [1, 0]);
  const sCut = sAt(1392, -1903.4);
  const main = K.clip(ring, F, -1e4, tAt(1401, -1900), -1e4, sCut), ne = K.clip(ring, F, tAt(1384, -1905), 1e4, sCut, 1e4);
  if (main) {
    const E = K.flat(main, 13.8, EX.precast, { cap: EX.roofDark, coping: EX.white });
    for (const e of E) {
      if (e.len < 3) continue;
      if (e.len < 14) { e.box(-0.02, e.len + 0.02, K.foot, 13.4, -0.1, 0.06, EX.brick); continue; }
      for (const [y0, y1] of [[1.0, 3.3], [5.4, 7.7], [9.7, 12.0]]) K.ribbon(e, 1.2, e.len - 1.2, y0, y1, { step: 1.5 });
      for (const y of [4.3, 8.6]) e.box(-0.1, e.len + 0.1, y - 0.6, y + 0.6, -0.05, 0.15, EX.precast);
    }
  }
  if (ne) K.block(ne, 7.0, { wall: EX.brick, coping: EX.white, cap: EX.roofDark, n: 1, bay: 3.4, w: 2.0 });
  K.rtus(main ?? ring, 13.8, 5, { seed: 31 });
  return K.mesh();
}

// ProHealth Physicians (ct23/729168/0), 631 Quaker Lane South, 2005 brick office (CAMA). CT 3D hipped, eaves 5.3,
// top 10.1; DSM: one long north-south hip (x 2213-2233, z 2116-2186). Guesses: two storeys of sash windows, a gabled
// entry porch on the Quaker Lane side, the sign.
export function prohealth(ctx) {
  const K = makeEX(ctx), { F, t0, t1, s0, s1 } = K.fit();
  const { E } = K.hipBlock(F, t0, t1, s0, s1, 5.3, 10.1, { wall: EX.brick, roof: EX.slate });
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.2, 0.08, EX.lime); e.band(5.0, 5.3, 0.25, EX.white);
    if (e.len > 4) K.winRows(e, 1, e.len - 1, [[1.2, 2.6], [3.4, 4.6]], { bay: 3.0, w: 1.2, sill: true });
  }
  const fE = K.facingEdge(E, [1, 0]);
  if (fE) {
    const c = fE.len * 0.45;
    K.gable(fE.at(c, -0.2), [fE.nx, fE.nz], [fE.ux, fE.uz], 3.0, 6, 4.2, 6.4, EX.slate, EX.white, 0.3);
    for (const sd of [-1, 1]) fE.box(c + sd * 2.6 - 0.18, c + sd * 2.6 + 0.18, 0, 4.2, 2.4, 2.75, EX.white);
    fE.plane(c - 1.2, c + 1.2, 0.2, 2.8, 0.1, EX.glassDark);
    fE.box(c - 2.9, c + 2.9, 3.55, 4.2, 2.3, 2.8, EX.white);                                 // the porch beam, named
    K.text(fE, c, 3.68, 'PROHEALTH', { h: 0.4, col: '#1d4f91', d: 2.82, w: 5.0 });
  }
  return K.mesh();
}

// Veterans Memorial Ice Skating Rink (ct23/856624/0), 56 Buena Vista Rd, 1968 (CAMA). DSM: a barrel-vaulted rink
// hall (x -917..-878, z 1310-1379; springs ~7.6, crown ~12.2, a light-grey roof), a one-storey lean-to along its
// west side (~4), a flat block at the north end (~6.3) and the lobby / locker block at the south end (~5.2).
// Guesses: ribbed metal end walls, the lobby glazing and the name.
export function iceRink(ctx) {
  const K = makeEX(ctx), { F, R } = wf(K, -898, 1344);
  const hall = K.wrect(-917.4, 1310, -878.2, 1379.2);
  K.prism(hall, K.foot, 7.6, EX.concreteCool);
  for (const E of K.edges(hall)) { E.box(-0.05, E.len + 0.05, K.foot, 1.2, -0.2, 0.06, EX.concrete); if (E.len > 50) E.bays(2, E.len - 2, 6, (c, bw) => E.box(c - 0.25, c + 0.25, 1.2, 7.4, -0.05, 0.3, EX.concrete)); }
  const [t0, t1, s0, s1] = R(-917.4, 1310, -878.2, 1379.2);
  K.barrel(F, t0, t1, s0, s1, 7.6, 12.2, EX.roofWhite, EX.metalGrey, 14);
  const west = K.wbox(null, 1316, -917.4, 1379.2), north = K.wbox(null, null, null, 1310), south = K.wbox(null, 1379.2, null, null);
  if (west) K.block(west, 4.0, { wall: EX.concreteCool, coping: EX.white, cap: EX.roofDark, windows: false });
  if (north) K.block(north, 6.3, { wall: EX.brickBuff, coping: EX.white, cap: EX.roofDark, n: 1, bay: 3.6 });
  if (south) {
    const E = K.block(south, 5.2, { wall: EX.brickBuff, coping: EX.white, cap: EX.roofDark, windows: false });
    const sE = K.facingEdge(E, [0, 1]);
    if (sE) {
      K.shopfront(sE, sE.len / 2 - 5, sE.len / 2 + 5, { h: 3.0, bay: 2.5 });
      sE.box(sE.len / 2 - 6, sE.len / 2 + 6, 3.2, 3.45, 0, 2.2, EX.white);
      K.text(sE, sE.len / 2, 3.75, 'VETERANS MEMORIAL RINK', { h: 0.6, col: EX.navy, d: 0.1, w: sE.len - 3 });
    }
  }
  return K.mesh();
}

// 125 South Main St (w167625179, Center OSM id; both routes): the telephone exchange (assessor: Southern New England
// Telephone Co.), 1962 (CAMA), flat, ~11.1. Guesses: buff brick, three floors of few small windows, louvres, the
// rooftop mast.
export function snet(ctx) {
  const K = makeEX(ctx), { ring } = K;
  const E = K.block(ring, 11.1, { wall: EX.brickBuff, coping: EX.precast, cap: EX.roofDark, windows: false, base: 0.8 });
  for (const e of E) {
    if (e.len < 8) continue;
    K.winRows(e, 3, e.len - 3, [[4.3, 5.4], [7.8, 8.9]], { bay: 7.5, w: 1.2, muntin: false, sill: true });
    e.bays(2, e.len - 2, 9, c => e.plane(c - 1.0, c + 1.0, 1.4, 2.4, 0.04, EX.metalGrey));
    e.box(-0.1, e.len + 0.1, 3.4, 3.7, -0.05, 0.12, EX.precast);
  }
  const fE = K.facingEdge(E, [1, 0], 0.6, 8);
  if (fE) { fE.plane(fE.len / 2 - 1.2, fE.len / 2 + 1.2, 0.8, 3.0, 0.08, EX.glassDark); fE.box(fE.len / 2 - 2, fE.len / 2 + 2, 3.1, 3.3, 0, 1.4, EX.precast); }
  K.rtus(ring, 11.1, 4, { seed: 9 });
  const [x, z] = K.insetRing(ring, 4)[0];
  K.cyl(x, z, 0.25, 0.12, 11.1, 17.5, EX.metalGrey, 6);
  return K.mesh();
}

// Center Park Place, 1003 Farmington Ave (w59665209, Center OSM id; both routes), 1954 (CAMA), two storeys, ~8.6,
// a plain rectangle set back from the avenue behind its lot. Guesses: precast with ribbon windows on both floors,
// the entrance and the name on the avenue side.
export function centerParkPlace(ctx) {
  const K = makeEX(ctx), { ring } = K;
  const E = K.block(ring, 8.6, { wall: EX.concreteWarm, coping: EX.white, cap: EX.roofDark, windows: false, base: 0.6 });
  for (const e of E) { if (e.len < 6) continue; K.ribbon(e, 1, e.len - 1, 1.1, 3.1, { step: 1.6 }); K.ribbon(e, 1, e.len - 1, 4.9, 7.1, { step: 1.6 }); }
  const fE = K.facingEdge(E, [-0.38, -0.92], 0.8, 10);
  if (fE) {
    const c = fE.len / 2;
    fE.box(c - 3, c + 3, K.foot, 8.9, -0.1, 0.6, EX.precast);
    fE.plane(c - 2, c + 2, 0.2, 7.4, 0.62, EX.glassTeal);
    fE.box(c - 3.4, c + 3.4, 3.4, 3.7, 0, 2.2, EX.white);
    K.text(fE, c, 7.6, 'CENTER PARK PLACE', { h: 0.45, col: EX.navy, d: 0.64, w: 5.6 });
  }
  K.rtus(ring, 8.6, 7, { seed: 13 });
  return K.mesh();
}
