// landmarks/center-f-north-main.js: North Main Street from Brace Road north to The Mews, and the east end of Brace Road.
//
// Heights are the USGS 2016 LiDAR (absolute metres above the terrain zero, through C.Y). North Main runs NNW here,
// so every building is modelled in a local frame turned ~12 degrees: a runs across the street (east-north-east),
// b along it (south-south-east).
// - w156026886, 14 Brace Rd (owner "Brace Rd Offices"): an office in a front-gabled 2.5-storey house facing Brace Road
//   (south). LiDAR: ridge ~10.9 m over the base, eaves ~7 m, a lower gabled wing on the east, a porch on the front.
//   Clapboard colour is a guess (no ground photo).
// Stores pass 2026-12-06 (Google Street View / Maps (Sep 2024 and 2025 captures, viewed 2026-12-06; visual reference only, not textures)): 21 gets red-brown brick, the fieldstone wall with ROSENBLUM ORTHODONTICS and its
// "21" sign; 28 red brick with the grey stone entrance tower and "28"; 29 its "29"; 35 white clapboard, black shutters.
// - w155557735, 21 North Main (medical offices): one storey. LiDAR: the white-roofed west part ~3.6 m, the south-east
//   part toward North Main ~4.9 m with a dark roof (aerial). Tan brick and the mansard fascia are guesses.
// - w156035961, 29 North Main (office): two storeys, flat, ~9.3 m. Brown brick with window bands is a guess.
// - w156038820, 35 North Main: a two-storey gabled house turned office (ridge along the street, ~9.1 m; eaves ~7 m), a
//   one-storey ell at the back. Clapboard colour is a guess.
// - w166379414, 41 North Main: 21,563 sq ft office / medical building with "full-banded windows" (CBRE listing).
//   LiDAR: three storeys, flat, ~10.5 m, a long mechanical penthouse down the middle (~12.4 m).
// - w739432328, 24 North Main (2016, 18 apartments, "red brick", HOBI award; exterior photo in Cottages & Gardens,
//   2017): three storeys of red brick with cast-stone belt courses and copings, a taller pavilion at the North Main /
//   Loomis Drive corner with two storey-high arched balconies over the "24" entrance, recessed balconies with black
//   rails down the Loomis Drive side, round-headed top-floor windows. LiDAR: ~11.6 m, the pavilions ~12.5-13.5 m.
// - w155557439, behind 24 North Main (likely 28 North Main, an office): two storeys, flat, ~7.2 m. Materials guessed.
import { CF, CC, makeCF, flatBlock, punched, ribbon, door, shutters } from './center-f-kit.js';
import { makeShop } from './center-c-kit.js';

const EAST = [0.98, -0.2], WEST = [-0.98, 0.2], SOUTH = [0.2, 0.98];

// 14 Brace Road
export function brace14(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(-65.05, -161.7, -0.1114);
  const WALL = CF.clapGrey, TRIM = CF.white, ROOF = CF.roofLight;
  const eave = Y(8.2), ridge = Y(12.0);
  // main block a -5.6..3.3, b -8.8..7.4; ridge along b (front gable faces Brace Rd, +b)
  const main = [L.W(-5.6, -8.8), L.W(3.3, -8.8), L.W(3.3, 7.4), L.W(-5.6, 7.4)];
  const wing = [L.W(3.3, 2.5), L.W(5.8, 2.5), L.W(5.8, 7.3), L.W(3.3, 7.3)];
  kit.prism(main, kit.foot, eave, WALL);
  kit.prism(wing, kit.foot, Y(6.6), WALL);
  L.gable(-5.6, 3.3, -8.8, 7.4, eave, ridge, ROOF, WALL, { along: 'b', oa: 0.45, ob: 0.35, trimCol: TRIM });
  // east wing, a lower gable
  L.gable(3.3, 5.9, 2.5, 7.3, Y(6.6), Y(8.6), ROOF, WALL, { along: 'a', oa: 0.3, ob: 0.3, trimCol: TRIM });
  // front porch roof over the entry bump (b 7.4..8.7)
  L.box(-5.9, -0.1, Y(4.3), Y(4.55), 7.4, 9.6, TRIM);
  L.box(-5.8, -0.2, -0.4, 0.45, 7.4, 9.4, '#b9b2a6');
  for (const a of [-5.6, -0.4]) L.cyl(a, 9.35, 0.12, 0.12, 0.45, Y(4.3), TRIM, 8);
  for (const [r, top] of [[main, 7.0], [wing, Y(6.6) - 0.1]]) for (const e of kit.edges(r)) {
    if (e.len < 2.5) continue;
    e.box(-0.1, e.len + 0.1, kit.foot, 0.6, -0.2, 0.06, '#9b958b');            // foundation
    for (const s of [0.05, e.len - 0.05]) e.box(s - 0.12, s + 0.12, 0.6, top, -0.05, 0.1, TRIM); // corner boards
    const rows = r === main ? [[1.2, 2.9], [4.2, 5.9]] : [[1.2, 2.9]];
    punched(e, 0.8, e.len - 0.8, rows, { bay: 3.0, w: 1.0, glass: CF.glassUp, sill: TRIM, frame: TRIM });
    shutters(e, 0.8, e.len - 0.8, rows, { bay: 3.0, w: 1.0 });
  }
  // attic window in the front gable and the door under the porch
  const F = L.faceA(-5.6, 3.3, 7.4, 1);
  F.plane(F.S(-1.9), F.S(-0.5), Y(8.6), Y(9.9), 0.04, CF.glassUp);
  F.box(F.S(-2.0), F.S(-0.4), Y(8.45), Y(8.6), -0.05, 0.12, TRIM);
  const P = L.faceA(-5.6, -0.3, 8.7, 1);
  door(P, P.S(-3.0), 0, { w: 1.1, h: 2.3, col: '#2f3b34', trim: TRIM });
  return kit.mesh();
}

// 21 North Main
export function northMain21(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(-31.05, -231.1, -0.1983);
  const TAN = '#8c4a39', TRIM = CF.castStone;   // red-brown brick (Street View, Sep 2024)
  const E = flatBlock(C, Y(5.05), TAN, { coping: TRIM, heightAt: ctx.heightAt, dir: EAST, roof: '#dedbd4' });
  // the raised south-east part, a -7..12.8, b 0..17.2, with a dark mansard fascia
  const hi = [L.W(-7, 0), L.W(12.8, 0), L.W(12.8, 17.2), L.W(-7, 17.2)];
  const ho = [L.W(-7.3, -0.3), L.W(13.1, -0.3), L.W(13.1, 17.5), L.W(-7.3, 17.5)];
  kit.prism(hi, Y(4.2), Y(5.3), TAN);
  kit.hip(ho, Y(5.2), Y(6.45), 1.1, '#4a4650', CF.roofFlat);
  for (const e of E) {
    if (e.len < 2.5) continue;
    const g = e.g;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.5, -0.2, 0.08, '#a58a6c');
    if (e.len > 5) ribbon(e, 0.9, e.len - 0.9, [[g + 0.95, g + 2.35]], { glass: CF.glassBand, mull: '#d9d0c0', step: 1.5 });
    e.box(0.7, e.len - 0.7, g + 0.8, g + 0.95, -0.1, 0.14, TRIM);
  }
  // entrance on North Main: a cast-stone surround and canopy
  const F = L.faceB(0, 17.2, 12.8, 1);
  door(F, F.S(8.6), 0, { w: 2.4, h: 2.6, col: CF.glass, trim: TRIM, canopy: '#4a4650' });
  // Street View (Sep 2024): a grey fieldstone wall on the south part of the North Main front carries ROSENBLUM
  // ORTHODONTICS in red letters with white edges; a "21" sign by the north entrance.
  const SH = makeShop(ctx, C);
  for (const e of E) {
    const m = e.at(e.len / 2, 0);
    if (e.len > 8 && e.nx > 0.8 && m[1] < -233) {
      const g = e.g;
      e.box(0.6, e.len - 0.6, g + 0.3, g + 3.1, -0.1, 0.22, '#8e8a84');
      for (let y = g + 0.65; y < g + 3.0; y += 0.42) e.box(0.6, e.len - 0.6, y, y + 0.03, 0.22, 0.25, '#6f6b66');   // coursing
      const sc = e.len / 2;
      for (const [y, t] of [[g + 2.05, 'ROSENBLUM'], [g + 1.2, 'ORTHODONTICS']]) {
        SH.text(e, sc, y, t, { h: 0.62, col: '#c8242c', d: 0.36, w: e.len - 2.2, halo: '#f2efe8', haloGrow: 0.5 });
      }
    }
  }
  { const B = L.faceB(0, 17.2, 12.8, 1);
    SH.board(B, B.S(13.6), 2.0, 2.75, 0.9, [['21', 0.45, '#f4f1ea']], { col: '#8e2b2a', d: 0.18, pad: 0.08 }); }
  return kit.mesh();
}

// 29 North Main: two-storey brick office
export function northMain29(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(-40.9, -282.4, -0.2392);
  const BR = CF.brickBrown, TRIM = CF.castStone;
  const top = Y(10.0);
  const E = flatBlock(C, top, BR, { coping: TRIM, heightAt: ctx.heightAt, dir: EAST });
  for (const e of E) {
    if (e.len < 2.5) continue;
    const g = e.g;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.6, -0.2, 0.08, '#b5a996');
    e.box(-0.2, e.len + 0.2, top - 1.0, top - 0.6, -0.2, 0.12, TRIM);   // frieze band under the coping
    e.box(-0.2, e.len + 0.2, g + 4.3, g + 4.6, -0.2, 0.12, TRIM);       // floor band
    if (e.len > 5) punched(e, 0.8, e.len - 0.8, [[g + 1.3, g + 3.3], [g + 5.4, g + 7.4]], { bay: 2.6, w: 1.5, glass: CF.glassUp, sill: TRIM });
  }
  // entrance bay on North Main (east face, a = 18): a glazed stair bay framed in cast stone, a flat canopy
  const F = L.faceB(-8.9, 11.3, 18.0, 1);
  F.box(F.S(-1.7), F.S(2.7), 0, top - 1.0, -0.2, 0.32, BR);
  for (const s of [-1.7, 2.7]) F.box(F.S(s) - 0.25, F.S(s) + 0.25, 0, top - 0.95, -0.2, 0.42, TRIM);
  F.plane(F.S(-1.3), F.S(2.3), 0.1, top - 1.6, 0.36, CF.glass);
  for (const y of [3.4, 4.3, 7.8]) F.box(F.S(-1.3), F.S(2.3), y, y + 0.12, 0.33, 0.42, '#d9d0c0');
  F.box(F.S(-2.4), F.S(3.4), 3.4, 3.65, -0.1, 1.8, TRIM);
  makeShop(ctx, C).text(F, F.S(-3.6), 3.9, '29', { h: 0.55, col: '#e9e3d6', d: 0.1 });   // the "29" on the brick (Street View)
  return kit.mesh();
}

// 35 North Main: gabled house turned office
export function northMain35(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(-43.65, -324.1, -0.2151);
  const WALL = '#eeece6', TRIM = CF.white, ROOF = CF.roofShingle;   // white clapboard, black shutters (Street View, Sep 2024)
  const eave = Y(7.3), ridge = Y(9.6);
  const main = [L.W(-3.6, -8.0), L.W(6.2, -8.0), L.W(6.2, 7.8), L.W(-3.6, 7.8)];
  kit.prism(main, kit.foot, eave, WALL);
  L.gable(-3.6, 6.2, -8.0, 7.8, eave, ridge, ROOF, WALL, { along: 'b', oa: 0.35, ob: 0.4, trimCol: TRIM });
  // one-storey ell behind (west), a -6.3..-3.6
  const ell = [L.W(-6.3, -8.1), L.W(-3.6, -8.1), L.W(-3.6, 7.8), L.W(-6.3, 7.8)];
  kit.prism(ell, kit.foot, Y(4.2), WALL);
  L.gable(-6.3, -3.6, -8.1, 7.8, Y(4.0), Y(5.0), ROOF, WALL, { along: 'b', oa: 0.2, ob: 0.25, trimCol: TRIM, ends: true });
  for (const [r, rows] of [[main, [[1.1, 2.8], [4.1, 5.8]]], [ell, [[1.1, 2.6]]]]) for (const e of kit.edges(r)) {
    if (e.len < 2.6) continue;
    e.box(-0.1, e.len + 0.1, kit.foot, 0.6, -0.2, 0.06, '#9b958b');
    for (const s of [0.05, e.len - 0.05]) e.box(s - 0.12, s + 0.12, 0.6, rows.length > 1 ? eave - 0.2 : 3.9, -0.05, 0.1, TRIM);
    punched(e, 0.9, e.len - 0.9, rows, { bay: 2.9, w: 1.0, glass: CF.glassUp, sill: TRIM, frame: TRIM });
    shutters(e, 0.9, e.len - 0.9, rows, { bay: 2.9, w: 1.0, col: '#1f2224' });
  }
  // front door on North Main with a small pedimented hood
  const F = L.faceB(-8.0, 7.8, 6.2, 1);
  door(F, F.S(0), 0, { w: 1.2, h: 2.4, col: '#2c3a33', trim: TRIM });
  F.box(F.S(-1.3), F.S(1.3), 2.85, 3.0, -0.1, 0.8, TRIM);
  C.pediment(F, F.S(-1.3) , F.S(1.3), 3.0, 0.7, 0.4, 0.8, TRIM);
  return kit.mesh();
}

// 41 North Main: three-storey office with ribbon windows
export function northMain41(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(-58.65, -356.95, -0.2446);
  const BR = '#8a5a46', SPAN = '#9a6a52', TRIM = '#d9d0c0';
  const top = Y(10.1);
  const E = flatBlock(C, top + 0.3, BR, { coping: TRIM, heightAt: ctx.heightAt, dir: EAST });
  for (const e of E) {
    if (e.len < 2.5) continue;
    const g = e.g;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.5, -0.2, 0.08, '#b9ac98');
    const rows = [[g + 1.0, g + 2.7], [g + 4.4, g + 6.1], [g + 7.8, g + 9.5]];
    ribbon(e, 1.2, e.len - 1.2, rows, { glass: CF.glassBand, mull: '#4b4a4c', step: 1.6, d: 0.05 });
    for (const [y0, y1] of rows) { e.box(1.0, e.len - 1.0, y0 - 0.2, y0, -0.1, 0.16, TRIM); e.box(1.0, e.len - 1.0, y1, y1 + 0.12, -0.1, 0.1, SPAN); }
  }
  // penthouse down the middle
  L.box(-2.6, 2.6, top, Y(12.4), -8.5, 8.5, '#a49e94');
  L.box(-2.75, 2.75, Y(12.4) - 0.3, Y(12.4) + 0.05, -8.65, 8.65, TRIM);
  // entrance canopy on the North Main end (a = +20.9)
  const F = L.faceB(-11.7, 11.6, 20.85, 1);
  F.box(F.S(-2.2), F.S(2.2), 3.1, 3.4, -0.1, 2.6, TRIM);
  for (const b of [-2.0, 2.0]) { const [x, z] = L.W(23.3, b); kit.cyl(x, z, 0.14, 0.14, 0, 3.1, TRIM, 8); }
  F.plane(F.S(-1.6), F.S(1.6), 0.1, 2.8, 0.06, CF.glass);
  return kit.mesh();
}

// 24 North Main: 2016 red-brick apartments
export function northMain24(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(37.25, -244.6, -0.2165);
  const BR = CF.brick, ST = CF.castStone, RAIL = '#1f1f22', FR = '#2a2a2e';
  const H = Y(11.1);
  const E = flatBlock(C, H, BR, { coping: ST, heightAt: ctx.heightAt, dir: SOUTH, roof: '#59565b' });
  const yb = [0.9, 4.2, 7.6];  // storey sills (above base)
  // pavilions: the corner one (arches) and the one north of it, a little taller than the main block
  const corner = [L.W(-19.4, -0.3), L.W(-13.4, -0.3), L.W(-13.4, 5.4), L.W(-19.4, 5.4)];
  const north = [L.W(-16.5, -7.6), L.W(-13.4, -7.6), L.W(-13.4, -0.3), L.W(-16.5, -0.3)];
  const stair = [L.W(15.5, -8.4), L.W(19.8, -8.4), L.W(19.8, -4.6), L.W(15.5, -4.6)];
  const Pc = flatBlock(C, Y(13.3), BR, { coping: ST, ring: corner, heightAt: ctx.heightAt, dir: WEST });
  const Pn = flatBlock(C, Y(12.3), BR, { coping: ST, ring: north, heightAt: ctx.heightAt, dir: WEST });
  flatBlock(C, Y(12.6), BR, { coping: ST, ring: stair, heightAt: ctx.heightAt, dir: WEST });
  const bands = (e, top) => {
    e.box(-0.12, e.len + 0.12, kit.foot, yb[0] - 0.1, -0.2, 0.1, ST);              // cast-stone base
    e.box(-0.12, e.len + 0.12, yb[1] - 0.45, yb[1] - 0.15, -0.2, 0.12, ST);        // belt course at the second-floor sills
    e.box(-0.12, e.len + 0.12, top - 1.35, top - 1.1, -0.2, 0.1, ST);              // band under the parapet
    e.box(-0.12, e.len + 0.12, top - 1.1, top - 0.35, -0.2, 0.05, '#8d4433');      // corbelled brick frieze
  };
  const win = (e, c, y0, y1, w = 1.3, round = false) => {
    e.plane(c - w / 2, c + w / 2, y0, y1, 0.03, CF.glassUp);
    e.box(c - w / 2 - 0.12, c + w / 2 + 0.12, y0 - 0.2, y0, -0.1, 0.14, ST);       // stone sill
    e.box(c - 0.04, c + 0.04, y0, y1, 0, 0.07, FR);
    e.box(c - w / 2, c + w / 2, y0 + (y1 - y0) * 0.6, y0 + (y1 - y0) * 0.6 + 0.07, 0, 0.07, FR);
    if (round) { C.archSolid(e, c, w, y1 - 0.01, y1, 0.02, 0.03, CF.glassUp); C.archRing(e, c, w / 2, y1, 0.22, -0.05, 0.08, '#8d4433'); }
    else e.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y1, y1 + 0.3, -0.1, 0.06, '#8d4433'); // soldier course
  };
  const la = e => L.inv((e.ax + e.bx) / 2, (e.az + e.bz) / 2)[0];
  const facesA = e => e.nx * Math.cos(L.ang) + e.nz * Math.sin(L.ang);   // > 0: faces +a (east-north-east)
  for (const e of E) {
    if (e.len < 2.5 || la(e) < -14) continue;   // the pavilions dress their own faces
    bands(e, H);
    const south = e.street > 0.8, west = e.street < -0.1 && Math.abs(e.nx) > 0.8;
    if (south && e.len > 20) {
      // Loomis Drive side: windows and recessed balcony bays in turn
      e.bays(0.8, e.len - 0.8, 3.4, (c, bw, i) => {
        if (i % 2) {
          for (const y of yb) {
            e.box(c - 1.1, c + 1.1, y - 0.6, y + 2.5, -0.05, 0.02, '#4e3a33');     // recess, read as shadow
            e.plane(c - 0.5, c + 0.5, y - 0.5, y + 1.9, 0.03, CF.glass);
            e.box(c - 1.15, c + 1.15, y - 0.75, y - 0.6, -0.1, 0.25, ST);           // balcony slab
            e.box(c - 1.1, c + 1.1, y + 0.4, y + 0.46, 0.1, 0.18, RAIL);           // rail
            for (let k = -1.05; k <= 1.06; k += 0.15) e.box(k + c - 0.015, k + c + 0.015, y - 0.6, y + 0.4, 0.12, 0.15, RAIL);
          }
        } else yb.forEach((y, k) => win(e, c, y, y + (k === 2 ? 1.7 : 2.0), 1.3, k === 2));
      });
    } else if (e.len > 4) {
      e.bays(0.8, e.len - 0.8, 3.2, c => yb.forEach((y, k) => win(e, c, y, y + (k === 2 ? 1.7 : 2.0), 1.3, k === 2)));
    }
  }
  // the corner pavilion: two storey-high arches with balconies over the entrance ("24" on the lintel)
  for (const e of Pc) {
    if (e.len < 3 || facesA(e) > 0.7) continue;
    bands(e, Y(13.3));
    e.box(-0.15, e.len + 0.15, Y(13.3) - 0.35, Y(13.3) + 0.25, -0.2, 0.35, ST);
    if (e.nx < -0.8) {          // faces North Main
      const cs = [e.len * 0.27, e.len * 0.73];
      for (const c of cs) {
        e.box(c - 1.25, c + 1.25, 0.0, 3.0, -0.05, 0.02, '#6a4a3a');                  // entrance recess (lit warm)
        e.plane(c - 0.9, c + 0.9, 0.1, 2.7, 0.03, '#c9a46a');
        e.box(c - 1.45, c + 1.45, 3.0, 3.6, -0.1, 0.22, ST);                          // lintel / balcony slab
        C.archSolid(e, c, 2.3, 3.6, 6.4, -0.04, 0.02, '#c08a56', 10);                 // the arched balcony opening
        C.archRing(e, c, 1.15, 6.4, 0.35, -0.05, 0.1, '#8d4433', 10);
        e.box(c - 0.22, c + 0.22, 7.45, 7.95, -0.05, 0.16, ST);                          // keystone
        for (const k of [-1, 1]) e.box(c + k * 1.32 - 0.25, c + k * 1.32 + 0.25, 6.25, 6.5, -0.05, 0.14, ST); // imposts
        e.box(c - 1.15, c + 1.15, 4.6, 4.66, 0.05, 0.12, RAIL);
        for (let k = -1.1; k <= 1.11; k += 0.14) e.box(k + c - 0.015, k + c + 0.015, 3.6, 4.6, 0.05, 0.08, RAIL);
        win(e, c, yb[2] + 0.3, yb[2] + 2.0, 1.4, false);
      }
      e.box(e.len * 0.5 - 0.35, e.len * 0.5 + 0.35, 2.8, 4.0, -0.1, 0.2, ST);        // keystone pier between
    } else e.bays(0.6, e.len - 0.6, 3.0, c => yb.forEach((y, k) => win(e, c, y, y + 2.0, 1.3, k === 2)));
  }
  for (const e of Pn) {
    if (e.len < 3 || facesA(e) > 0.7) continue;
    bands(e, Y(12.3));
    e.box(-0.15, e.len + 0.15, Y(12.3) - 0.3, Y(12.3) + 0.2, -0.2, 0.3, ST);
    e.bays(0.6, e.len - 0.6, 3.4, c => yb.forEach((y, k) => win(e, c, y, y + 2.1, 1.5, k === 2)));
  }
  // low brick sign wall with the "24 N" panel at the corner
  L.box(-22.8, -22.35, -0.6, 1.0, 3.0, 7.6, BR);
  L.box(-22.9, -22.25, 1.0, 1.12, 2.9, 7.7, ST);
  L.box(-22.95, -22.85, 0.15, 0.75, 4.3, 5.6, '#e9e2d3');
  return kit.mesh();
}

// w155557439, behind 24 North Main: two-storey office
export function northMain28(ctx) {
  const C = makeCF(ctx), { kit, Y } = C;
  const L = C.local(34.55, -268.5, -0.2016);
  const WALL = '#934b39', TRIM = '#ece4d4';   // red brick (Street View, Sep 2024)
  const top = Y(6.65);
  const E = flatBlock(C, top + 0.3, WALL, { coping: TRIM, heightAt: ctx.heightAt, dir: WEST });
  for (const e of E) {
    if (e.len < 2.5) continue;
    const g = e.g;
    e.box(-0.1, e.len + 0.1, kit.foot, g + 0.5, -0.2, 0.08, '#9e8b70');
    punched(e, 0.9, e.len - 0.9, [[g + 1.0, g + 2.7], [g + 4.2, g + 5.9]], { bay: 2.8, w: 1.6, glass: CF.glassUp, sill: TRIM });
    e.box(-0.2, e.len + 0.2, g + 3.5, g + 3.75, -0.2, 0.12, TRIM);
  }
  const F = L.faceB(-8.5, 8.5, -12.8, -1);
  F.box(F.S(-1.6), F.S(1.6), 2.9, 3.15, -0.1, 1.5, TRIM);
  F.plane(F.S(-1.0), F.S(1.0), 0.1, 2.7, 0.08, CF.glass);
  // the grey stone entrance tower: an arched window and the "28" disc over it
  F.box(F.S(-2.0), F.S(2.0), 3.15, top + 1.0, -0.1, 0.45, '#b6b3ac');
  F.arch(F.S(0), 2.2, 3.6, top - 1.6, 0.5, CF.glassUp);
  C.disc(F, F.S(0), top + 0.25, 0.42, 0.5, '#f1efe9', 16);
  makeShop(ctx, C).text(F, F.S(0), top + 0.07, '28', { h: 0.36, col: '#3b3b3f', d: 0.56 });
  return kit.mesh();
}
