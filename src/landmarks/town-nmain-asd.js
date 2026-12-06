// landmarks/town-nmain-asd.js: the American School for the Deaf, 139 North Main St (town route): the
// Gallaudet-Clerc Education Center (2013) facing North Main across the front lawn, the white clock cupola behind it
// (a 2015 replica of the old Gallaudet Hall cupola, on a brick base that hides a cell tower), the Brewster / Kusiak
// gyms, the Vocational-Technical Center and the Clerc and Holt dorms.
//
// Sources: OSM (w166617621 campus, w964089770 GCEC, w1514035072 cupola base, w166617121 / w166617122 gyms,
// w166588274 Vocational-Technical Center, w166380089 Clerc Dorm, w166380090 Holt Dorm), CT 3D Buildings 2023 (heights
// below), CT ECO Ortho_2023 (white gym and shop roofs, rose-grey dorm roofs). Photos: TSKP Studio's GCEC project
// spotlight (two storeys of red brick with cast-stone bands, tall windows with horizontal sunshades, a steep glass
// prow over the entrance with a glass canopy); we-ha.com 2015 "What looks like ASD cupola appears on West Hartford
// skyline" (white clock stage with four clocks whose numerals are ASL handshapes, a balustrade, an arched belfry, a
// green dome and finial on a tall brick base with louvres). Commons 2008 photos show the demolished Gallaudet Hall
// and its cupola. Gyms, shop building and dorms: no photo (walls guessed from the roofs and the campus brick).
import { makeUJ, UJ } from './town-usj-kit.js';

const ROSE = '#a38c8f';                 // the dorms' rose-grey shingle roofs (ortho roof_rgb ~ 200, 180, 186, shaded)

// GCEC (ct23/856489/0). CT 3D: two storeys at 9.2-9.4, a lower west wing (6.3), a glazed atrium spine (11.3-11.5)
// running north-south with a cross arm to the east front, where the entrance prow peaks at 15.2.
export function gcec(ctx) {
  const K = makeUJ(ctx), { ring } = K;
  const { F, sAt, tAt } = K.frameOf(ring, [0, -1]);                // t runs north (rotated ~13 deg), s runs west
  const sW = sAt(860.5, -945), sSpine = sAt(873.5, -940), tCross = tAt(880, -947.5);
  const main = K.clip(ring, F, -1e4, 1e4, -1e4, sW), wing = K.clip(ring, F, -1e4, 1e4, sW, 1e4);
  const brick = '#a4533d', band = UJ.cream;
  const facade = e => {
    e.box(-0.05, e.len + 0.05, K.foot, 0.7, -0.2, 0.06, band);
    e.box(-0.1, e.len + 0.1, 4.35, 4.65, -0.2, 0.12, band);
    e.bays(1.2, e.len - 1.2, 3.4, (c, bw, i) => {
      if (bw < 2) return;
      for (const [y0, y1] of [[0.9, 3.9], [5.0, 8.3]]) {
        e.plane(c - 0.95, c + 0.95, y0, y1, 0.03, UJ.glassBlue);
        e.plane(c - 0.03, c + 0.03, y0, y1, 0.04, UJ.metal);
        e.box(c - 1.05, c + 1.05, y1 - 0.9, y1 - 0.82, 0, 0.55, UJ.metal);       // sunshade
      }
      e.box(c + bw / 2 - 0.3, c + bw / 2 + 0.3, 0.7, 8.6, -0.1, 0.1, brick);     // pier
    });
  };
  K.block(main, 9.3, { wall: brick, coping: band, cap: UJ.membraneDark, windows: false, others: [wing].filter(Boolean), dress: facade });
  K.block(wing, 6.3, { wall: brick, coping: band, cap: UJ.membraneDark, windows: false, others: [main].filter(Boolean), dress: e => {
    e.box(-0.05, e.len + 0.05, K.foot, 0.7, -0.2, 0.06, band);
    K.winRows(e, 1, e.len - 1, [[1.0, 4.6]], { bay: 3.4, w: 1.9, muntin: false, glass: UJ.glassBlue, frame: UJ.metal });
  } });
  // glazed atrium spine (along t) and the cross arm to the east front
  const glassRoof = '#9fb4c4';
  const sp0 = tAt(875, -968), sp1 = tAt(872, -909);
  K.gable(F.xz(Math.min(sp0, sp1), sSpine), F.u, F.v, Math.abs(sp1 - sp0), 5.0, 9.3, 11.5, glassRoof, UJ.glassBlue, 0.2, [true, true]);
  let sE = 1e9; for (const p of ring) sE = Math.min(sE, F.ts(p)[1]);
  const east = [-F.v[0], -F.v[1]];
  K.gable(F.xz(tCross, sSpine), east, F.u, sSpine - sE - 3.5, 5.0, 9.3, 11.5, glassRoof, UJ.glassBlue, 0.2, [false, false]);
  // the entrance prow: a steep glass gable standing proud of the east front, a mullion grid, the glass canopy
  const pr = K.rect(F, tCross - 3.6, tCross + 3.6, sE - 1.2, sE + 3.8);
  K.prism(pr, K.foot, 9.3, UJ.glassBlue);
  K.gable(F.xz(tCross, sE + 3.8), east, F.u, 5.0, 7.6, 9.3, 15.2, glassRoof, UJ.glassBlue, 0.15, [false, true]);
  for (const e of K.edges(pr)) if (e.nx * east[0] + e.nz * east[1] > 0.7) {
    e.bays(0, e.len, 1.2, (c, bw) => e.box(c + bw / 2 - 0.05, c + bw / 2 + 0.05, 0, 9.3, 0, 0.12, UJ.metal));
    for (const y of [3.2, 6.2, 9.2]) e.box(-0.1, e.len + 0.1, y - 0.06, y + 0.06, 0, 0.12, UJ.metal);
    for (const sd of [-1, 1]) e.box(sd < 0 ? -0.5 : e.len, sd < 0 ? 0 : e.len + 0.5, K.foot, 9.4, -0.1, 0.3, brick);
    e.box(e.len / 2 - 4.2, e.len / 2 + 4.2, 3.4, 3.55, 0, 3.4, '#c9d6de');          // glass canopy
    for (const sd of [-1, 1]) e.box(e.len / 2 + sd * 3.6 - 0.08, e.len / 2 + sd * 3.6 + 0.08, 0, 3.4, 3.1, 3.3, UJ.metal);
    e.plane(e.len / 2 - 1.8, e.len / 2 + 1.8, 0, 2.8, 0.14, UJ.glassDark);
  }
  return K.mesh();
}

// The cupola tower (ct23/735250/0): a brick base over the whole footprint to 16.1 (louvres at the foot), a white
// clock stage with four clocks, a balustrade, an arched belfry and a green dome, the top near 28 (CT mesh 27.9).
export function cupolaTower(ctx) {
  const K = makeUJ(ctx), { ring } = K;
  const brick = '#9a4636';
  K.prism(ring, K.foot, 15.6, brick);
  K.cap(ring, 16.1, UJ.membraneDark);
  for (const e of K.edges(ring)) {
    if (e.len < 0.5) continue;
    e.box(-0.05, e.len + 0.05, 15.6, 16.1, -0.2, 0.15, UJ.white);
    e.box(-0.05, e.len + 0.05, 2.6, 2.85, -0.2, 0.1, UJ.white);
    if (e.len > 2.5) e.bays(0.4, e.len - 0.4, 1.6, c => e.plane(c - 0.65, c + 0.65, 0.3, 2.5, 0.03, '#4c4f55'));
  }
  K.cupola(640.6, -892.6, 16.1, 2.5, { base: 4.2, belfry: 4.0, dome: UJ.copperGreen, clock: true, finial: 2.6 });
  return K.mesh();
}

// Brewster + Kusiak gyms (ct23/735420/0): a flat gym hall at 10.5 to the north, two parallel pitched halls (ridges
// 10.8) in the middle, a low wing (5.5) at the south; white roofs in the ortho.
export function gyms(ctx) {
  const K = makeUJ(ctx), { ring } = K;
  const { F, tAt } = K.frameOf(ring, [0, -1]);
  const tN = tAt(760, -906), tS = tAt(760, -932.5);
  const north = K.clip(ring, F, tN, 1e4), mid = K.clip(ring, F, tS, tN), south = K.clip(ring, F, -1e4, tS);
  const brick = '#a0513d', parts = [north, mid, south].filter(Boolean), oth = r => parts.filter(p => p !== r);
  const tall = e => { if (e.len > 4) K.winRows(e, 1, e.len - 1, [[6.6, 8.6]], { bay: 4.5, w: 2.8, muntin: false }); };
  K.block(north, 10.5, { wall: brick, cap: UJ.membrane, windows: false, others: oth(north), dress: tall });
  K.block(south, 5.5, { wall: brick, cap: UJ.membrane, others: oth(south), n: 1, bay: 3.6 });
  if (mid) {
    K.block(mid, 8.2, { wall: brick, cap: UJ.membrane, windows: false, others: oth(mid) });
    let s0 = 1e9, s1 = -1e9; for (const p of mid) { const s = F.ts(p)[1]; s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
    const half = (s1 - s0) / 2;
    for (const k of [0, 1]) K.gable(F.xz(tS, s0 + half * (k + 0.5)), F.u, F.v, tN - tS, half, 8.2, 10.8, UJ.membrane, brick, 0.2, [true, true]);
  }
  return K.mesh();
}

// Vocational-Technical Center (ct23/735249/0): one tall storey, flat white roof at 5.9.
export function vocTech(ctx) {
  const K = makeUJ(ctx);
  K.block(K.ring, 5.9, { wall: '#a0513d', cap: UJ.membrane, n: 1, bay: 4.0, w: 2.4 });
  K.rtus(K.ring, 5.9, 4, { seed: 3, inset: 4 });
  return K.mesh();
}

// Clerc Dorm (ct23/735400/0) and Holt Dorm (ct23/735208/0): two-storey brick halls with low rose-grey hip roofs
// (eaves ~6.3, ridges ~7.5), a one-storey wing at the east end (ridge ~5.1).
function dorm(ctx, eastX, z) {
  const K = makeUJ(ctx), { ring } = K;
  const { F, tAt } = K.frameOf(ring, [1, 0]);                       // t runs east
  const tE = tAt(eastX, z);
  const main = K.clip(ring, F, -1e4, tE), wing = K.clip(ring, F, tE, 1e4);
  K.hall(main, { eave: 6.3, ridge: 7.6, n: 2, roofCol: ROSE, wall: '#a4553f', others: [wing].filter(Boolean), quoins: false, bay: 3.0 });
  K.hall(wing, { eave: 3.9, ridge: 5.1, n: 1, roofCol: ROSE, wall: '#a4553f', others: [main].filter(Boolean), quoins: false, bay: 3.0 });
  return K.mesh();
}
export const clercDorm = ctx => dorm(ctx, 931.5, -875);
export const holtDorm = ctx => dorm(ctx, 893.5, -1030);
