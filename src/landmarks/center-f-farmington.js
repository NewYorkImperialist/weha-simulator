// landmarks/center-f-farmington.js: the small and low buildings on Farmington Avenue: the rear buildings by the
// Farmington x Main corner, and the commercial strip east of North Main toward Trout Brook Drive.
//
// Heights: USGS 2016 LiDAR (absolute metres above the terrain zero, through C.Y). Farmington falls ~10 m from Main
// Street to Trout Brook Drive, so each building stands on its own base.
// - w89970187 (OSM: 927 Farmington Ave, commercial, 1 level): a one-storey flat-roofed box ~3.4 m high in the lot
//   behind Bank of America, ~5 m below Farmington. Brick is a guess.
// - w448501119, w59651245: one-storey service buildings (~2.9 m and ~2.6 m) behind the Max's / Chipotle block, west of
//   Firehouse Square. Painted block / brick is a guess.
// - w156131644, 932 Farmington Ave (commercial): a gabled 1.5-storey building, ridge along Farmington (LiDAR: ridge
//   ~7 m over the base, eaves ~4.8 m), dark shingle roof in the aerial. Clapboard colours are a guess.
// - w155558229, Beacon Bank, 927 Farmington Ave (OSM + beaconbank.com; drive-through and ATM): LiDAR shows a taller
//   front block on Farmington (~7 m, flat) and a lower block behind (~4.3 m). Red brick and the drive-up canopy on the
//   east side are guesses.
// - w155558232, 921 Farmington Ave: one storey, flat (~5.1 m), parapet; a glazed front on Farmington is a guess.
// - w155549688, Molloy Funeral Home, 906 Farmington Ave at Trout Brook Drive: LiDAR: a gabled front block on
//   Farmington (ridge ~7.5 m, eaves ~5.4 m, ridge running east-west) and a flat one-storey block behind (~4.5 m).
//   Colonial red brick with a white portico is a guess in the usual style of the town's funeral homes.
// - w183643573, 901 Farmington Ave: a 1966 three-storey office building (14,050 sq ft; listings). LiDAR ~9.4 m, flat.
//   Ribbon windows and brick spandrels are a guess.
import { CF, makeCF, flatBlock, shopfront, punched, ribbon, door, shutters } from './center-f-kit.js';

const NORTH = [-0.33, -0.94], SOUTH = [0.33, 0.94];

function plainBox(ctx, top, wall, { trim = '#e2d8c8', rows = null, door: d = null, roof = CF.roofFlat } = {}) {
  const C = makeCF(ctx), { kit, Y } = C;
  const E = flatBlock(C, Y(top) + 0.25, wall, { coping: trim, heightAt: ctx.heightAt, dir: SOUTH, roof });
  E.forEach((e, i) => {
    if (e.len < 2.5) return;
    e.box(-0.1, e.len + 0.1, kit.foot, e.g + 0.35, -0.2, 0.06, '#8f8578');
    if (rows && e.len > 6) punched(e, 1.2, e.len - 1.2, rows(e.g), { bay: 4.5, w: 1.3, mullion: false, sill: trim });
    if (d && e.len > 6 && i % 2 === 0) door(e, e.len * 0.3, e.g, { w: 1.0, h: 2.2, col: '#4b4a48', trim });
  });
  return kit.mesh();
}
export const rear927 = ctx => plainBox(ctx, -1.55, '#9a5a45', { rows: g => [[g + 1.0, g + 2.3]], door: true });      // w89970187
export const rearMaxA = ctx => plainBox(ctx, 1.57, '#cbbfa9', { trim: '#e9e1d0', door: true });                     // w448501119
export const rearMaxB = ctx => plainBox(ctx, 1.62, '#8f5643', { rows: g => [[g + 1.2, g + 2.0]], door: true });      // w59651245

// 932 Farmington: gabled, the long side on the street
export function farm932(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(150.95, -138.7, -0.3313);
  const WALL = '#d9cdb4', TRIM = CF.white, ROOF = CF.roofShingle;
  const eave = Y(-3.5), ridge = Y(-1.2);
  kit.prism(kit.ring, kit.foot, eave, WALL);
  L.gable(-10.1, 10.1, -4.8, 4.8, eave, ridge, ROOF, WALL, { along: 'a', oa: 0.35, ob: 0.5, trimCol: TRIM });
  for (const e of kit.edges()) {
    const m = e.at(e.len / 2, 1.5), g = ctx.heightAt(m[0], m[1]) - kit.base;
    e.box(-0.1, e.len + 0.1, kit.foot, 0.7, -0.2, 0.06, '#8e877c');
    for (const s of [0.05, e.len - 0.05]) e.box(s - 0.12, s + 0.12, 0.7, eave - 0.1, -0.05, 0.1, TRIM);
    const rows = [[1.3, 3.2]];
    punched(e, 1.0, e.len - 1.0, rows, { bay: e.len > 12 ? 2.8 : 2.6, w: 1.1, glass: CF.glassUp, sill: TRIM, frame: TRIM });
    shutters(e, 1.0, e.len - 1.0, rows, { bay: e.len > 12 ? 2.8 : 2.6, w: 1.1, col: '#2f3d4a' });
  }
  const F = L.faceA(-10.1, 10.1, 4.8, 1);
  door(F, F.S(0), 0, { w: 1.3, h: 2.5, col: '#3c3330', trim: TRIM });
  F.box(F.S(-1.6), F.S(1.6), 2.95, 3.1, -0.1, 1.0, TRIM);
  C.pediment(F, F.S(-1.6), F.S(1.6), 3.1, 0.6, 0.6, 1.0, TRIM);
  // a gable-end attic window toward Main St and toward the east
  for (const [a, dir] of [[-10.1, -1], [10.1, 1]]) {
    const G = L.faceB(-4.8, 4.8, a, dir);
    G.plane(G.S(-0.5), G.S(0.5), eave + 0.4, eave + 1.4, 0.04, CF.glassUp);
  }
  return kit.mesh();
}

// Beacon Bank: a taller brick front block on Farmington, a lower block and the drive-up behind
export function beaconBank(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(207.9, -99.8, -0.3397);
  const BR = '#a2513b', ST = CF.castStone;
  const low = [L.W(-4.4, 0.6), L.W(5.6, 0.6), L.W(5.3, 6.0), L.W(1.7, 9.1), L.W(-4.1, 9.1), L.W(-4.1, 2.3), L.W(-6.1, 2.3), L.W(-6.1, -1.2), L.W(-4.4, -1.2)];
  const E = flatBlock(C, Y(-5.6), BR, { coping: ST, ring: low, heightAt: ctx.heightAt, dir: NORTH });
  const front = [L.W(-4.4, -8.6), L.W(5.7, -8.5), L.W(5.6, 0.6), L.W(-4.4, 0.6)];
  const F = flatBlock(C, Y(-2.9), BR, { coping: ST, ring: front, heightAt: ctx.heightAt, dir: NORTH });
  for (const e of E) {
    if (e.len < 2.5) continue;
    e.box(-0.1, e.len + 0.1, kit.foot, e.g + 0.5, -0.2, 0.08, ST);
    if (e.len > 4) punched(e, 0.8, e.len - 0.8, [[e.g + 1.0, e.g + 2.8]], { bay: 3.0, w: 1.4, glass: CF.glass, sill: ST });
  }
  for (const e of F) {
    if (e.len < 2.5) continue;
    const g = e.g, H = Y(-2.9);
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.6, -0.2, 0.1, ST);
    e.box(-0.25, e.len + 0.25, H - 0.9, H - 0.5, -0.2, 0.35, ST);       // cornice
    if (e.street > 0.6) {
      // the Farmington front: tall windows either side of a framed entrance and a sign panel
      const c = e.len / 2;
      e.box(c - 1.6, c + 1.6, g, H - 1.0, -0.1, 0.25, ST);
      e.plane(c - 1.1, c + 1.1, g + 0.05, g + 3.4, 0.28, CF.glass);
      e.box(c - 1.3, c + 1.3, g + 4.0, g + 4.9, 0.25, 0.32, '#1f3a5f');   // navy sign panel (Beacon blue)
      e.box(c - 1.0, c + 1.0, g + 4.3, g + 4.6, 0.32, 0.35, '#e9e4da');
      for (const s of [c - 3.4, c + 3.4]) {
        e.plane(s - 0.8, s + 0.8, g + 1.0, g + 4.8, 0.03, CF.glass);
        e.box(s - 0.95, s + 0.95, g + 0.8, g + 1.0, -0.1, 0.16, ST);
        e.box(s - 0.95, s + 0.95, g + 4.8, g + 5.2, -0.1, 0.12, ST);
        e.box(s - 0.04, s + 0.04, g + 1.0, g + 4.8, 0, 0.06, '#e9e4da');
      }
    } else if (e.len > 4) punched(e, 0.8, e.len - 0.8, [[g + 1.0, g + 4.4]], { bay: 3.2, w: 1.4, glass: CF.glass, sill: ST });
  }
  // drive-up canopy on the east side of the low block
  const H = Y(-6.4);
  L.box(5.4, 9.6, H, H + 0.45, 1.0, 8.4, '#e9e4da');
  for (const b of [1.4, 8.0]) L.box(9.0, 9.4, -0.3, H, b - 0.2, b + 0.2, BR);
  L.box(8.9, 9.5, -0.3, 1.4, 4.4, 5.0, '#5d6066');  // ATM / tube island
  return kit.mesh();
}

// 921 Farmington: one storey, flat, glazed front on Farmington
export function farm921(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const WALL = '#b88d6c', TRIM = '#e8dfcf';
  const H = Y(-6.2);
  const E = flatBlock(C, H + 0.5, WALL, { coping: TRIM, heightAt: ctx.heightAt, dir: NORTH });
  for (const e of E) {
    if (e.len < 2.5) continue;
    if (e.street > 0.6 && e.len > 10) {
      shopfront(e, 0.6, e.len - 0.6, e.g, { h: 4.3, bay: 5.6, pier: '#a77c5e', sign: ['#3d5a46', '#2d3b58'], awning: null, foot: kit.foot });
    } else {
      e.box(-0.1, e.len + 0.1, kit.foot, e.g + 0.5, -0.2, 0.08, '#9a7b61');
      if (e.len > 6) punched(e, 1.5, e.len - 1.5, [[e.g + 1.2, e.g + 2.6]], { bay: 5, w: 1.6, mullion: false, sill: TRIM });
    }
  }
  return kit.mesh();
}

// Molloy Funeral Home: gabled brick front block with a white portico, flat block behind
export function molloy(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(334.4, -202.55, -0.1713);
  const BR = '#9b4b38', TRIM = CF.white, ROOF = '#55535b';
  const flat = Y(-4.2), eave = Y(-3.4), ridge = Y(-1.3);
  const rear = [L.W(4.8, -14.3), L.W(4.8, -8.5), L.W(6.9, -8.5), L.W(6.85, 3.6), L.W(-7.8, 3.6), L.W(-7.8, -8.5), L.W(-4.5, -8.5), L.W(-4.5, -14.3)];
  const E = flatBlock(C, flat, BR, { coping: '#e6ded0', ring: rear, heightAt: ctx.heightAt, dir: SOUTH });
  const front = [L.W(-7.8, 3.6), L.W(6.85, 3.6), L.W(6.8, 13.9), L.W(-7.8, 13.8)];
  kit.prism(front, kit.foot, eave, BR);
  L.gable(-7.8, 6.85, 3.6, 13.9, eave, ridge, ROOF, BR, { along: 'a', oa: 0.35, ob: 0.5, trimCol: TRIM });
  const dress = (e, top) => {
    e.box(-0.1, e.len + 0.1, kit.foot, 0.55, -0.2, 0.08, '#cfc6b6');
    if (e.len > 4) {
      punched(e, 1.0, e.len - 1.0, [[1.1, top - 1.6]], { bay: 3.0, w: 1.2, glass: CF.glassUp, sill: '#e6ded0', frame: TRIM });
      shutters(e, 1.0, e.len - 1.0, [[1.1, top - 1.6]], { bay: 3.0, w: 1.2, col: '#252a2a' });
    }
  };
  for (const e of E) if (e.len > 2.5 && e.street < 0.5) dress(e, flat);
  for (const e of kit.edges(front)) {
    if (e.street === undefined) e.street = e.nx * SOUTH[0] + e.nz * SOUTH[1];
    if (e.street > 0.8) {                        // Farmington front: portico in the middle, windows either side
      dress({ ...e, bays: (s0, s1, w, fn) => e.bays(s0, s1, w, (c, bw, i, n) => { if (Math.abs(c - e.len / 2) > 3.2) fn(c, bw, i, n); }) }, eave);
      e.box(-0.1, e.len + 0.1, kit.foot, 0.55, -0.2, 0.08, '#cfc6b6');
    } else if (e.len > 2.5) dress(e, eave);
  }
  // portico: four columns, a pediment, steps
  const c = -0.5, yT = eave + 0.2;
  L.box(c - 3.4, c + 3.4, -0.5, 0.45, 13.8, 16.6, '#d8d0c2');
  for (const a of [-2.8, -0.95, 0.95, 2.8]) { const [x, z] = L.W(c + a, 16.0); C.column(x, z, 0.24, 0.45, yT - 0.6, TRIM); }
  L.box(c - 3.2, c + 3.2, yT - 0.6, yT, 13.8, 16.4, TRIM);                                  // entablature
  L.prismA([[c - 3.4, yT], [c + 3.4, yT], [c, yT + 1.6]], 13.7, 16.5, TRIM);                  // pediment
  L.prismA([[c - 3.75, yT - 0.08], [c + 3.75, yT - 0.08], [c, yT + 1.85], [c, yT + 2.0], [c - 3.75, yT + 0.05]], 13.6, 16.75, ROOF);
  L.prismA([[c, yT + 1.85], [c + 3.75, yT - 0.08], [c + 3.75, yT + 0.05], [c, yT + 2.0]], 13.6, 16.75, ROOF);
  const P = L.faceA(c - 2, c + 2, 13.85, 1);
  door(P, P.S(c), 0.45, { w: 1.7, h: 2.6, col: '#2b2422', trim: TRIM });
  // cupola-like chimney on the ridge, a colonial touch seen as a dark bump in the LiDAR's east end
  L.box(4.2, 5.2, ridge - 1.0, ridge + 1.0, 8.2, 9.3, BR);
  return kit.mesh();
}

// 901 Farmington: three-storey 1966 office
export function farm901(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(397.8, -154.35, -0.2326);
  const BR = '#a7826a', TRIM = '#e5ddcd';
  const H = Y(4.2);
  const E = flatBlock(C, H, BR, { coping: TRIM, heightAt: ctx.heightAt, dir: NORTH });
  for (const e of E) {
    if (e.len < 2.5) continue;
    const g = e.g;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.5, -0.2, 0.08, '#8f8170');
    const rows = [[g + 0.9, g + 2.4], [g + 4.0, g + 5.5], [g + 7.0, g + 8.5]];
    ribbon(e, 1.0, e.len - 1.0, rows, { glass: '#46536a', mull: '#2e2d30', step: 1.5 });
    for (const [y0] of rows) e.box(0.9, e.len - 0.9, y0 - 0.15, y0, -0.1, 0.14, TRIM);
  }
  const F = L.faceA(-8.9, 8.9, -13.7, -1);
  F.box(F.S(-1.8), F.S(1.8), 2.7, 3.0, -0.1, 1.8, TRIM);
  F.plane(F.S(-1.3), F.S(1.3), 0.05, 2.6, 0.08, CF.glass);
  return kit.mesh();
}
