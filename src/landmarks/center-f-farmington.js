// landmarks/center-f-farmington.js: the small and low buildings on Farmington Avenue: the rear buildings by the
// Farmington x Main corner, and the commercial strip east of North Main toward Trout Brook Drive.
//
// Heights: USGS 2016 LiDAR (absolute metres above the terrain zero, through C.Y). Farmington falls ~10 m from Main
// Street to Trout Brook Drive, so each building stands on its own base.
// - w89970187 (OSM: 927 Farmington Ave, commercial, 1 level): a one-storey flat-roofed box ~3.4 m high in the lot
//   behind Bank of America, ~5 m below Farmington. Brick is a guess.
// - w448501119, w59651245: one-storey service buildings (~2.9 m and ~2.6 m) behind the Max's / Chipotle block, west of
//   Firehouse Square. Painted block / brick is a guess.
// - w156131644, 932 Farmington Ave: Gong cha (bubble tea). A gabled one-storey shop, ridge along Farmington (LiDAR:
//   ridge ~7 m over the base, eaves ~4.8 m). Facade, awnings, sign and bistro sets from Google Street View / Maps (Sep 2024 and 2025 captures, viewed 2026-12-06; visual reference only, not textures).
// - Molloy's front (bay window, porch, red doors, sign, EXIT sign) is from the same Street View pass; the old portico
//   was a guess and is gone.
// - w155558229, Beacon Bank, 927 Farmington Ave (OSM + beaconbank.com; drive-through and ATM): LiDAR shows a taller
//   front block on Farmington (~7 m, flat) and a lower block behind (~4.3 m). Red brick and the drive-up canopy on the
//   east side are guesses.
//   Center S stores pass (Google Street View Sep 2024, visual reference only): the front shows a green name board high on
//   the brick, a white entrance and benches; the board read BERKSHIRE BANK in 2024, renamed Beacon Bank after the 2025
//   merger (OSM, beaconbank.com), so the name is Beacon's and its board colours are a guess.
// - w155558232, 921 Farmington Ave: one storey, flat (~5.1 m), parapet. Verizon (Street View Sep 2024): a full glass
//   front between grey piers under a dark grey fascia with the white name and red check.
// - w155549688, Molloy Funeral Home, 906 Farmington Ave at Trout Brook Drive: LiDAR: a gabled front block on
//   Farmington (ridge ~7.5 m, eaves ~5.4 m, ridge running east-west) and a flat one-storey block behind (~4.5 m).
//   Colonial red brick with a white portico is a guess in the usual style of the town's funeral homes.
// - w183643573, 901 Farmington Ave: a 1966 three-storey office building (14,050 sq ft; listings). LiDAR ~9.4 m, flat.
//   Street View (Sep 2024): a cream stone front with three tall round-arched windows under a raised parapet, a green
//   canopy with "901" over the door, stone-walled steps; brick down the sides.
import { CF, makeCF, flatBlock, shopfront, punched, ribbon, door, shutters } from './center-f-kit.js';
import { makeShop } from './center-c-kit.js';
import { shopKit } from './center-j-kit.js';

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
  // Gong cha (bubble tea & more), from Street View (Sep 2024 / 2025): a side-gabled one-storey shop facing the lot on
  // Farmington, charcoal shingle roof, white board siding over the windows, red brick piers and ends, white panels under
  // big white-framed windows, two red awnings and a black name board; red bistro sets on the walk.
  const C = makeCF(ctx), { kit, Y } = C, SH = makeShop(ctx, C);
  const L = C.local(150.95, -138.7, -0.3313);
  const WALL = '#efebe3', TRIM = CF.white, ROOF = '#3d3e44', BRICK = '#9a5040', RED = '#c3262d';
  const eave = Y(-3.5), ridge = Y(-1.2);
  kit.prism(kit.ring, kit.foot, eave, WALL);
  L.gable(-10.1, 10.1, -4.8, 4.8, eave, ridge, ROOF, WALL, { along: 'a', oa: 0.35, ob: 0.5, trimCol: TRIM });
  const F = L.faceA(-10.1, 10.1, 4.8, 1), g = SH.gy(...L.W(0, 6.5));
  for (const e of kit.edges()) {
    if (e.len < 2) continue;
    for (const s of [0.05, e.len - 0.05]) e.box(s - 0.35, s + 0.35, g + 0.2, eave - 0.1, -0.1, 0.12, BRICK);
    if (-e.nx * Math.sin(L.ang) + e.nz * Math.cos(L.ang) > 0.7) {             // the front: a low brick course, white panels
      e.box(-0.1, e.len + 0.1, kit.foot, g + 0.2, -0.2, 0.08, BRICK);
      e.box(0.3, e.len - 0.3, g + 0.2, g + 0.9, -0.1, 0.06, '#f1ede4');
      continue;
    }
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.9, -0.2, 0.08, BRICK);                    // brick base on the other sides
    if (e.len > 6) punched(e, 1.5, e.len - 1.5, [[g + 1.1, g + 2.4]], { bay: 3.4, w: 1.2, glass: CF.glassUp, sill: TRIM, frame: TRIM });
  }
  const A = (a0, a1, y0, y1, d0, d1, col) => F.box(Math.min(F.S(a0), F.S(a1)), Math.max(F.S(a0), F.S(a1)), y0, y1, d0, d1, col);
  const P = (a0, a1, y0, y1, d, col) => F.plane(Math.min(F.S(a0), F.S(a1)), Math.max(F.S(a0), F.S(a1)), y0, y1, d, col);
  // board siding lines on the white band over the windows
  for (let y = g + 2.95; y < eave - 0.2; y += 0.3) A(-10, 10, y, y + 0.04, 0.02, 0.07, '#dcd7cd');
  // brick piers and the bays between them: windows over white panels, the glass door left of centre
  for (const a of [-6.4, -4.8, 2.6, 3.6]) A(a - 0.3, a + 0.3, g + 0.2, eave - 0.1, -0.1, 0.14, BRICK);
  for (const [a0, a1] of [[-9.7, -6.7], [-4.5, -0.9], [-0.9, 2.3], [3.9, 6.8], [6.8, 9.7]]) {
    A(a0 + 0.05, a1 - 0.05, g + 0.9, g + 1.0, -0.05, 0.16, TRIM);          // sill
    P(a0 + 0.15, a1 - 0.15, g + 1.0, g + 2.45, 0.05, '#2f3640');
    A(a0 + 0.05, a1 - 0.05, g + 2.45, g + 2.6, -0.05, 0.12, TRIM);
    for (const a of [a0 + 0.1, a1 - 0.1]) A(a - 0.06, a + 0.06, g + 1.0, g + 2.45, 0.05, 0.12, TRIM);
  }
  A(-6.1, -5.1, g, g + 2.3, 0.05, 0.11, '#2f3640');                                   // the door
  A(-6.2, -5.0, g + 2.3, g + 2.45, 0.05, 0.13, TRIM);
  A(-5.8, -5.4, g + 0.9, g + 2.0, 0.11, 0.16, '#efe9dc');                               // its poster
  // the two red awnings: a shed slope and a valance
  for (const [a0, a1] of [[-9.9, 2.4], [3.8, 9.9]]) {
    L.prismB([[4.8, g + 2.95], [4.8, g + 2.85], [5.9, g + 2.35], [5.9, g + 2.45]], a0, a1, RED);
    L.box(a0, a1, g + 2.1, g + 2.45, 5.86, 5.92, RED);
  }
  // the black name board with the red logo square at its east end
  const y0 = g + 2.95, y1 = Math.min(eave - 0.15, g + 3.75);
  SH.board(F, F.S(-4.2), y0, y1, 5.6, [['GONG CHA', 0.4, '#f6f3ec'], ['BUBBLE TEA & MORE', 0.23, '#f6f3ec']], { col: '#121214', d: 0.16 });
  A(-1.75, -1.25, y0 + 0.15, y1 - 0.15, 0.22, 0.28, RED);
  // red bistro sets on the walk
  for (const a of [-7.6, -3.0, 5.2]) { const [x, z] = L.W(a, 6.4); SH.set(x, z, SH.gy(x, z), 2, { col: '#b3262c', chair: '#c0302e', r: 0.3, ry: L.ang }); }
  return kit.mesh();
}

// Beacon Bank: a taller brick front block on Farmington, a lower block and the drive-up behind
export function beaconBank(ctx) {
  const C = makeCF(ctx), { kit, Y } = C, J = shopKit(kit, ctx);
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
      J.fascia(e, c - 2.9, c + 2.9, g + 4.0, g + 4.9, 'BEACON BANK', { board: '#1f4a36', col: '#efe3bf', d: 0.36, textH: 0.48 });
      J.bench(...e.at(c - 2.4, 2.6), Math.atan2(e.ux, e.uz)); J.bench(...e.at(c + 2.4, 2.6), Math.atan2(e.ux, e.uz));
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
  const C = makeCF(ctx), { kit, Y } = C, J = shopKit(kit, ctx);
  const WALL = '#b88d6c', TRIM = '#e8dfcf';
  const H = Y(-6.2);
  const E = flatBlock(C, H + 0.5, WALL, { coping: TRIM, heightAt: ctx.heightAt, dir: NORTH });
  for (const e of E) {
    if (e.len < 2.5) continue;
    if (e.street > 0.6 && e.len > 10) {
      shopfront(e, 0.6, e.len - 0.6, e.g, { h: 4.3, bay: 5.6, pier: '#8f9297', glass: '#46505c', signs: false, awning: null, foot: kit.foot });
      // Verizon's dark grey fascia, the white name and the red check
      e.box(0.3, e.len - 0.3, e.g + 3.25, e.g + 4.5, -0.1, 0.32, '#3b3d43');
      const tw = J.text(e, e.len / 2 + 0.3, e.g + 3.55, 'VERIZON', { h: 0.6, col: '#f4f2ee', d: 0.38 });
      const ck = e.len / 2 + 0.3 - tw / 2 - 0.25;
      e.box(ck - 0.12, ck + 0.04, e.g + 3.85, e.g + 3.95, 0.32, 0.38, '#d52b1e');
      e.box(ck - 0.04, ck + 0.04, e.g + 3.85, e.g + 4.3, 0.32, 0.38, '#d52b1e');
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
  // Farmington front, from Street View (Sep 2024): no portico; a white-framed bay window at the west end, plain brick,
  // and a porch under a flat roof on white square posts in front of red double doors with oval glass and sidelights.
  const SH = makeShop(ctx, C), F = L.faceA(-7.8, 6.85, 13.9, 1), g = SH.gy(...L.W(0, 16));
  const A = (a0, a1, y0, y1, d0, d1, col) => F.box(Math.min(F.S(a0), F.S(a1)), Math.max(F.S(a0), F.S(a1)), y0, y1, d0, d1, col);
  for (const e of kit.edges(front)) {
    if (e.street === undefined) e.street = e.nx * SOUTH[0] + e.nz * SOUTH[1];
    if (e.street > 0.8) e.box(-0.1, e.len + 0.1, kit.foot, 0.55, -0.2, 0.08, '#cfc6b6');
    else if (e.len > 2.5) dress(e, eave);
  }
  // the bay window: a shallow white box with three tall sashes
  L.box(-7.6, -3.7, g + 0.55, g + 3.0, 13.9, 14.55, TRIM);
  for (let k = 0; k < 3; k++) { const a0 = -7.4 + k * 1.24; A(a0, a0 + 1.1, g + 0.8, g + 2.75, 0.7, 0.72, '#4a5563'); }
  L.box(-7.75, -3.55, g + 3.0, g + 3.2, 13.85, 14.75, TRIM);
  // the porch: a flat white roof out from the eaves on two square posts, a stone step, the red doors
  L.box(-0.9, 6.95, eave - 0.45, eave, 13.9, 16.3, TRIM);
  for (const a of [-0.6, 6.55]) L.box(a - 0.16, a + 0.16, g, eave - 0.45, 15.85, 16.17, TRIM);
  L.box(1.0, 4.6, g - 0.4, g + 0.18, 13.9, 15.4, '#cbc4b8');
  A(1.4, 4.2, g + 0.18, g + 2.65, 0.06, 0.12, TRIM);                              // door surround
  A(2.0, 3.6, g + 0.18, g + 2.5, 0.12, 0.17, '#6a1f22');                          // the red double doors
  for (const a of [2.4, 3.2]) A(a - 0.22, a + 0.22, g + 1.2, g + 2.05, 0.17, 0.23, '#c9b98a');   // oval glass (as panes)
  for (const a of [1.7, 3.9]) A(a - 0.22, a + 0.22, g + 0.3, g + 2.4, 0.12, 0.16, '#55606c');  // sidelights
  // the sign in the front bed: a grey board with a gabled cap on a post, and the teal EXIT sign by the drive
  { const [x, z] = L.W(1.0, 19.6);
    kit.box(x, g, z, 0.12, 1.0, 0.12, '#b5b2ab');
    const [Fs, Bs] = SH.monument(x, z, g + 1.0, -L.ang - 0.25, 1.5, 1.0, { col: '#8f8e8a', base: '#8f8e8a' });
    for (const E of [Fs, Bs]) SH.board(E, 0.75, g + 1.3, g + 2.2, 1.4, [['MOLLOY', 0.3, '#2d2c2b'], ['FUNERAL HOME', 0.17, '#2d2c2b']], { col: '#e6e2d8', d: 0.06, pad: 0.1 });
    const [xe, ze] = L.W(7.6, 19.0);
    kit.box(xe, g, ze, 0.1, 1.5, 0.1, '#efece4');
    const [Ex] = SH.monument(xe, ze, g + 1.25, -L.ang - 0.6, 0.8, 0.3, { col: '#43b4c9', base: '#efece4' });
    SH.text(Ex, 0.4, g + 1.55, 'EXIT', { h: 0.2, col: '#16222b', d: 0.06, bold: 0.2 }); }
  return kit.mesh();
}

// 901 Farmington: three-storey 1966 office
export function farm901(ctx) {
  const C = makeCF(ctx), { kit, Y } = C, J = shopKit(kit, ctx);
  const L = C.local(397.8, -154.35, -0.2326);
  const BR = '#a7826a', TRIM = '#e5ddcd';
  const H = Y(4.2);
  const E = flatBlock(C, H, BR, { coping: TRIM, heightAt: ctx.heightAt, dir: NORTH });
  for (const e of E) {
    if (e.len < 2.5) continue;
    const g = e.g;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.5, -0.2, 0.08, '#8f8170');
    if (e.street > 0.6 && e.len > 12) { front901(e, g); continue; }
    const rows = [[g + 0.9, g + 2.4], [g + 4.0, g + 5.5], [g + 7.0, g + 8.5]];
    ribbon(e, 1.0, e.len - 1.0, rows, { glass: '#46536a', mull: '#2e2d30', step: 1.5 });
    for (const [y0] of rows) e.box(0.9, e.len - 0.9, y0 - 0.15, y0, -0.1, 0.14, TRIM);
  }
  // the Farmington front: cream stone, three tall arched windows, a raised parapet, the green "901" canopy and steps
  function front901(e, g) {
    const c = e.len / 2, ST = '#d8ccb2';
    e.box(-0.1, e.len + 0.1, g + 0.5, H, -0.2, 0.08, ST);
    for (let k = 0; k < 4; k++) e.box(c - 6.2 + k * 1.1, c + 6.2 - k * 1.1, H - 0.1 + k * 0.3, H + 0.2 + k * 0.3, -0.4, 0.14, ST);
    e.box(-0.15, e.len + 0.15, H - 0.45, H - 0.15, -0.2, 0.2, '#c9bc9f');
    for (const k of [-1, 0, 1]) {
      const wc = c + k * 4.6;
      e.arch(wc, 2.6, g + 3.4, H - 2.4, 0.12, '#efe9dc');
      e.arch(wc, 2.2, g + 3.5, H - 2.4, 0.17, '#4d6a86');
      e.box(wc - 0.04, wc + 0.04, g + 3.5, H - 1.4, 0.17, 0.22, '#efe9dc');
      e.box(wc - 1.1, wc + 1.1, g + 6.25, g + 6.35, 0.17, 0.22, '#efe9dc');
      if (k) { e.box(wc - 1.0, wc + 1.0, g + 0.9, g + 2.5, -0.1, 0.12, '#efe9dc'); e.plane(wc - 0.85, wc + 0.85, g + 1.0, g + 2.4, 0.17, '#3d4b5c'); }
    }
    // the green drum canopy over the door (between the middle and the west windows' bases) with the number
    e.box(c - 1.5, c + 1.5, g + 2.55, g + 3.25, 0.2, 1.7, '#1f5a3e');
    J.text(e, c, g + 2.68, '901', { h: 0.42, col: '#f4f1ea', d: 1.76 });
    for (let k = 0; k < 5; k++) e.box(c - 2.2, c + 2.2, g - 0.6 + k * 0.15, g - 0.45 + k * 0.15, 0.1, 4.5 - k * 0.7, '#b9b1a3');
    for (const sd of [-1, 1]) e.box(c + sd * 2.4 - 0.25, c + sd * 2.4 + 0.25, g - 0.6, g + 0.6, 0.1, 4.5, '#7e7a74');
  }
  return kit.mesh();
}
