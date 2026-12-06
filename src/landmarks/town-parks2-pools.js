// landmarks/town-parks2-pools.js: park buildings at Beachland, Fernridge and Wolcott Parks (town route): the
// Beachland clubhouse (the old Vine Hill Farm creamery, made a clubhouse with FERA money in 1934-35) and its storage
// garage on South Quaker Lane, the Beachland pool bathhouse (pool WPA 1936-37; the bathhouse record is 1967) and its
// shed, the Fernridge pool bathhouse (1963), and the small concession / storage building by the Wolcott ball field.
//
// Sources: CT 3D Buildings 2023 (footprints ct23/729365-729408, 856487, 734452 and their heights); CT ECO 2023 lidar
// DSM minus DEM per 1 m (the clubhouse: a one-storey flat wing at 3-4 m to the north, the creamery's ridge at ~11
// running across the building at its middle; the Fernridge bathhouse: two gabled blocks, ridges ~8 and ~9, a lower
// link at ~6); CT ECO Ortho_2023 (roof plans and colours, the pools east of both bathhouses); assessor fields (year
// built, wood / concrete walls); text: we-ha.com "From the West Hartford Archives: Beachland Park" (the creamery
// fronting South Quaker Lane became the clubhouse and storage building; the pool and bathhouse approved 1935, WPA).
// No ground photo was fetched: every facade here (wall colours, doors, windows, signs) is a modest guess.
import { makeP2, P2 } from './town-parks2-kit.js';

// extents of ring r in frame F
const ext = (F, r) => { let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9; for (const p of r) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); } return { t0, t1, s0, s1 }; };

// ---- Beachland Park clubhouse, the former Vine Hill creamery (ct23/729366/0). Frame t runs south-south-west along
// the west wall, s east towards South Quaker Lane.
export function beachlandClubhouse(ctx) {
  const K = makeP2(ctx), { ring } = K;
  const F = K.axes([2179.2, 2968.8], [-6.8, 23.9]);
  const wall = '#ece7da', trim = P2.greenTrim, roof = P2.shingleGrey;
  const east = F.v.slice(), west = [-F.v[0], -F.v[1]];
  // the creamery: two storeys, its ridge across the building (along s) at the middle
  const main = K.gableBlock(F, 9.4, 24.85, 0, 16.4, 6.2, 11.2, { along: 's', wall, roof, ov: 0.4 });
  // the north wing: one storey, flat roof with a light parapet (the ring's stepped north-east corner)
  const wing = K.clip(ring, F, -1, 9.45, -1, 20);
  const wE = K.flat(wing, 3.6, wall, { cap: P2.roofDark, coping: P2.white, others: [main.r] });
  for (const e of main.E) {
    if (e.len < 2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.7, -0.2, 0.06, P2.fieldstone);
    K.corners(e, 6.2, { col: P2.white, base: 0.7 });
    const isEnd = Math.abs(K.facing(e, F.v)) > 0.7, n = Math.max(1, Math.round((e.len - 1.6) / 2.8));
    const lowSkip = (i) => isEnd && K.facing(e, east) > 0.7 && i === Math.floor(n / 2);
    e.bays(0.8, e.len - 0.8, (e.len - 1.6) / n, (c, bw, i) => {
      for (const [y0, y1, k] of [[1.3, 2.9, 0], [4.0, 5.4, 1]]) {
        if (k === 0 && lowSkip(i)) continue;
        if (k === 0 && K.facing(e, F.u) < -0.7) continue;                               // the north wall is behind the wing
        K.win(e, c, 1.0, y0, y1, { frame: P2.white }); K.shutters(e, c, 1.0, y0, y1, trim);
      }
    });
    if (isEnd) {
      K.win(e, e.len / 2, 0.9, 7.2, 8.4, { frame: P2.white });                          // the attic window in each gable
      if (K.facing(e, east) > 0.7) {                                                    // the door to South Quaker Lane
        const c = e.len * (Math.floor(n / 2) + 0.5) / n;
        e.box(c - 0.8, c + 0.8, 0.7, 3.2, -0.1, 0.07, P2.white); e.plane(c - 0.55, c + 0.55, 0.75, 3.0, 0.09, trim);
        e.box(c - 1.3, c + 1.3, K.foot, 0.7, 0, 1.6, P2.concrete);
        e.box(c - 1.2, c + 1.2, 3.3, 3.45, 0, 1.2, roof, -0.2);
      }
    }
  }
  for (const e of wE) {
    if (e.len < 1.5) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.2, 0.06, P2.fieldstone);
    if (K.facing(e, west) > 0.7) {                                                      // the parking-lot door + sign
      e.plane(e.len * 0.5 - 0.9, e.len * 0.5 + 0.9, 0.6, 2.8, 0.06, trim); e.box(e.len * 0.5 - 1.05, e.len * 0.5 + 1.05, 2.8, 3.0, -0.1, 0.08, P2.white);
      e.box(e.len * 0.5 - 1.4, e.len * 0.5 + 1.4, K.foot, 0.6, 0, 1.5, P2.concrete);
      K.sign(e, e.len * 0.5, 3.05, 3.5, 'BEACHLAND PARK', { board: trim, col: P2.white, w: 4.2, d: 0.1 });
    } else if (e.len > 3) e.bays(0.6, e.len - 0.6, 2.6, c => K.win(e, c, 1.0, 1.2, 2.5, { frame: P2.white }));
  }
  { const [x, z] = F.xz(12.6, 4.0); K.chimney(x, z, 8.0, 12.0, 0.9, 1.1, P2.brickDark, Math.atan2(-F.u[1], F.u[0])); }
  return K.mesh();
}

// ---- Beachland Park storage garage south of the clubhouse (ct23/729365/0; CT 3D flat, 4.3): block walls, two
// overhead doors on the north (driveway) side
export function beachlandGarage(ctx) {
  const K = makeP2(ctx), { ring } = K;
  const F = K.axes([2172.7, 3001.0], [-12, -3.3]);
  const north = [-F.v[0], -F.v[1]];
  const E = K.flat(ring, 4.1, P2.blockTan, { cap: P2.roofDark, coping: P2.blockGrey });
  for (const e of E) {
    if (e.len < 2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.3, -0.2, 0.05, P2.concrete);
    if (K.facing(e, north) > 0.7) e.bays(0.6, e.len - 0.6, e.len / 2.4, (c, bw, i) => {
      if (i < 2) { e.plane(c - 1.5, c + 1.5, 0.05, 3.0, 0.05, '#d9d6cf'); for (let y = 0.5; y < 3.0; y += 0.5) e.box(c - 1.5, c + 1.5, y - 0.02, y + 0.02, 0.05, 0.08, '#a9a59d'); }
      else { e.plane(c - 0.5, c + 0.5, 0.05, 2.2, 0.05, P2.greenTrim); }
    });
  }
  return K.mesh();
}

// ---- Beachland pool bathhouse (ct23/729407/0; CT 3D gabled 5.4 / eaves 3.5). Ridge north-south; the pool deck east,
// the park and the paths west. Stained wood siding (assessor: wood), high windows, doors to the deck.
export function beachlandBathhouse(ctx) {
  const K = makeP2(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [0, 1]);
  const b = K.gableBlock(F, t0, t1, s0, s1, 3.4, 5.4, { along: 't', wall: P2.stain, roof: P2.shingleGrey, ov: 0.6 });
  for (const e of b.E) {
    if (e.len < 2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.45, -0.2, 0.06, P2.concrete);
    K.battens(e, 0.45, 3.2, { step: 0.4, col: P2.stainDark });
    K.corners(e, 3.4, { col: P2.woodTan, base: 0.45 });
    const deck = K.facing(e, [1, 0]) > 0.7, park = K.facing(e, [-1, 0]) > 0.7;
    if (deck || park) {
      e.box(0.4, e.len - 0.4, 2.3, 2.9, 0, 0.06, P2.woodTan);                         // the high window band
      e.bays(0.6, e.len - 0.6, 1.4, c => e.plane(c - 0.55, c + 0.55, 2.38, 2.82, 0.08, P2.glass));
      const doors = deck ? [0.2, 0.5, 0.8] : [0.5];
      for (const f of doors) { const c = e.len * f; e.box(c - 0.7, c + 0.7, 0, 2.25, -0.05, 0.1, P2.woodTan); e.plane(c - 0.55, c + 0.55, 0.05, 2.15, 0.11, deck ? P2.greenTrim : P2.glass); }
      if (park) {
        K.sign(e, e.len * 0.5, 3.6, 4.3, 'BEACHLAND POOL', { board: P2.white, col: P2.navy, w: 4.6, d: 0.12 });
        e.box(e.len * 0.5 - 2.2, e.len * 0.5 + 2.2, 2.3, 2.42, 0, 1.6, P2.shingleGrey, -0.15);  // a small entry canopy
      }
    }
  }
  return K.mesh();
}

// ---- the small shed north of the bathhouse (w1059345512 / ct23/729408/0; 2.8 m)
export function beachlandShed(ctx) {
  const K = makeP2(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [0, 1]);
  const b = K.gableBlock(F, t0, t1, s0, s1, 2.2, 2.85, { along: 't', wall: P2.greenTrim, roof: P2.roofDark, ov: 0.2 });
  for (const e of b.ends) { e.plane(e.len / 2 - 0.7, e.len / 2 + 0.7, 0.05, 1.9, 0.05, '#2f4636'); e.box(e.len / 2 - 0.8, e.len / 2 + 0.8, 1.9, 2.0, 0, 0.08, P2.white); }
  for (const e of b.E) K.corners(e, 2.2, { col: P2.white, fascia: false });
  return K.mesh();
}

// ---- Fernridge Park pool bathhouse (OSM w335081308 = ct23/856487/0; 1963, concrete; CT 3D gabled 9.0 / eaves 5.1). Two gabled
// blocks with ridges north-south (DSM ~8 north, ~9 south) and a lower link between them; the pool east.
export function fernridgeBathhouse(ctx) {
  // inside the Center's bbox: the ring comes in the Center frame on both routes, so town points go through anchor()
  const K = makeP2(ctx), { ring } = K, W = K.anchor([400.93, -430.78]);
  const F = K.axes(W(405.2, -444.8), [0.8, 11.1]);                                     // t south along the east wall, s east
  const ta = F.ts(W(400, -433.0))[0], tb = F.ts(W(400, -428.6))[0];
  const parts = [K.clip(ring, F, -1e4, ta), K.clip(ring, F, ta, tb), K.clip(ring, F, tb, 1e4)];
  const H = [[4.4, 8.0], [3.9, 6.2], [4.6, 9.0]], wall = P2.block, roof = '#77797d';
  const built = parts.map((r, i) => {
    const x = ext(F, r);
    return K.gableBlock(F, x.t0 - (i === 1 ? 0.3 : 0), x.t1 + (i === 1 ? 0.3 : 0), x.s0, x.s1, H[i][0], H[i][1], { along: 't', wall, roof, ov: i === 1 ? 0.1 : 0.5, ends: i === 1 ? [false, false] : [true, true] });
  });
  const rects = built.map(b => b.r), others = r => rects.filter(p => p !== r);
  built.forEach((b, i) => {
    for (const e of K.outerEdges(b.r, others(b.r))) {
      if (e.len < 1.5) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.05, P2.concrete);
      for (let y = 0.6; y < H[i][0] - 0.2; y += 0.4) e.box(-0.02, e.len + 0.02, y - 0.01, y + 0.01, 0, 0.02, '#c8c0b1');   // block coursing
      const isEnd = Math.abs(K.facing(e, F.u)) > 0.7, pool = K.facing(e, [1, 0]) > 0.7, lot = K.facing(e, [-1, 0]) > 0.7;
      if (!isEnd) {
        e.box(0.3, e.len - 0.3, H[i][0] - 1.0, H[i][0] - 0.4, 0, 0.05, P2.blockGrey);
        e.bays(0.5, e.len - 0.5, 1.3, c => e.plane(c - 0.5, c + 0.5, H[i][0] - 0.95, H[i][0] - 0.45, 0.07, P2.glass));
        if (pool && i !== 1) for (const f of [0.3, 0.7]) { const c = e.len * f; e.plane(c - 0.6, c + 0.6, 0.05, 2.2, 0.06, P2.teal); e.box(c - 0.72, c + 0.72, 2.2, 2.32, 0, 0.1, P2.white); }
        if (i === 1 && (pool || lot)) {                                                  // the through-entrance in the link
          e.plane(0.5, e.len - 0.5, 0.05, 2.5, 0.05, P2.glass); e.box(0.4, e.len - 0.4, 2.5, 2.7, 0, 0.1, P2.white);
          if (lot) K.sign(e, e.len / 2, 2.85, 3.45, 'FERNRIDGE POOL', { board: P2.navy, col: P2.white, w: 3.6, d: 0.12 });
        }
      } else if (e.len > 6) {
        K.win(e, e.len / 2, 1.2, H[i][0] + 0.6, H[i][0] + 1.6, { frame: P2.white, muntin: false });
      }
    }
  });
  return K.mesh();
}

// ---- Wolcott Park: the small concession / storage building behind the ball field's first-base side
// (ct23/734452/0; CT 3D gabled 4.5 / eaves 3.3; blue-grey roof)
export function wolcottShed(ctx) {
  const K = makeP2(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [1, 0]);
  const b = K.gableBlock(F, t0, t1, s0, s1, 2.9, 4.4, { along: 't', wall: P2.blockTan, roof: '#6f8288', ov: 0.4 });
  for (const e of b.E) {
    if (e.len < 1.5) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.3, -0.2, 0.05, P2.concrete);
    K.corners(e, 2.9, { col: P2.white });
    if (K.facing(e, [0.45, 0.89]) > 0.6) {                                            // the serving window to the field
      e.plane(e.len / 2 - 1.2, e.len / 2 + 1.2, 1.0, 2.1, 0.05, '#b9bcbd');
      for (let y = 1.1; y < 2.1; y += 0.18) e.box(e.len / 2 - 1.2, e.len / 2 + 1.2, y - 0.02, y + 0.02, 0.05, 0.08, '#9ea1a2');
      e.box(e.len / 2 - 1.4, e.len / 2 + 1.4, 0.9, 1.0, 0, 0.45, P2.white);
    } else if (b.ends.includes(e)) { e.plane(e.len / 2 - 0.5, e.len / 2 + 0.5, 0.05, 2.1, 0.05, P2.greenTrim); }
  }
  return K.mesh();
}
