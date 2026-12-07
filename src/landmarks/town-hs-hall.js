// landmarks/town-hs-hall.js: William H. Hall High School, 975 North Main St (town route).
//
// Sources: OSM (school area w28941436, building r11548028, pitches, track r7313315); the CT 2023 3D Buildings roof
// mesh sampled over footprint ct23/856285/0 (heights below are its roof heights above the feature's ground);
// CT ECO 2023 orthoimagery (roof layout, canopy, stadium, dugouts, flagpole); John Phelan's 2023 photo on Wikimedia
// Commons, "Hall High School, West Hartford CT.jpg" (CC BY-SA 4.0), taken from the south drive looking north-west:
// brick, a wide beige standing-seam metal coping, "WILLIAM H. HALL / HIGH SCHOOL" in white letters on the
// east block, the entrance canopy (beige ribbed fascia on brick piers) over a glazed lobby, the taller gym behind
// with recessed dark clerestory bands. The 2019 science addition (eight labs, white roof with a skylight monitor) is
// the north-west two-storey block.
// Google Street View (2007 from the N Main St side; 2022 from the staff lot; 2024 Karen Rd), a Google Maps user photo
// of the courtyard (Jul 2020) and the Google Maps satellite view, used as visual reference only (at the user's
// request, 2026-12-06): dark red-brown brick; on the 1970 walls narrow punched windows deep in their openings (sloped
// brick sills, dark frames) in irregular columns with big blank panels between, under a thin coping; blue steel
// doors; the glass curtain-wall bay and the glass slot block at the east end; the glazed link; grey containers, the
// blue HALL HIGH COMMUNITY GARDEN sign and blue picnic tables in the courtyard; the labs' grey ribbed metal upper
// storey with white-framed windows; buses on the front drive. The stadium paint follows the user's 2025 overhead image.
// Guessed: the exact window columns per wall, door positions, lot lights, cars, benches and bike racks. Modular
// classrooms seen in 2007 along the north drive are not built (no CT/OSM footprint; the 2023 data has the north-east
// wing there).
//
// Layout: the building sits on a grid turned 11 degrees (t runs east-north-east, s south-south-east), origin at the
// footprint's north-west corner. Parts (t0, t1, s0, s1 metres, roof height m):
//   science addition 18-49 x 0-37, 7.6 | north-east wing 61-116 x 6-30, 7.3 | glazed link 78-81 x 29-46, 6
//   main classroom bar 6-137 x 46-95, 15.2 (penthouse 17.2, round east stair tower 18)
//   west classroom bar 6-41 x 100-159, 15.2 | middle (commons) 41-81 x 95-159, 11 (raised roof 13) | lobby to s 164, 5.2
//   east block 81-134 x 100-159, 12.2 / 11.3 at the front | gym 81-114 x 117-147, 18.2
import { makeHS, HS } from './town-hs-kit.js';

const O = [432.02, -3634.62], DEG = -11;
// parked cars [x, z, heading] and lot lights [x, z]: stall rows 6 m either side of the OSM lot aisles, kept where the
// whole car sits on a 2023-orthophoto lot and off buildings and drives; ~42% of the stalls taken (generated offline)
const CARS = [425.2,-3629.8,1.77,425.7,-3627.1,1.77,426.8,-3621.7,1.77,427.9,-3616.3,1.77,428.4,-3613.6,1.77,429.5,-3608.2,1.77,430.6,-3602.8,1.77,431.1,-3600.1,1.77,415.5,-3616.7,-1.37,418.2,-3603.2,-1.37,422,-3584.3,-1.37,423.1,-3578.9,-1.37,425.8,-3565.4,-1.37,426.3,-3562.7,-1.37,389.2,-3617.4,1.76,389.7,-3614.7,1.76,392.9,-3598.5,1.76,396,-3582.3,1.76,397.1,-3576.9,1.76,397.6,-3574.2,1.76,399.7,-3563.4,1.76,401.4,-3574.7,-2.95,409.5,-3576.2,-2.95,417.6,-3577.8,-2.95,411.7,-3564.4,0.19,417.1,-3565.5,0.19,419.8,-3566,0.19,397.3,-3593.7,-2.95,402.7,-3594.8,-2.95,416.2,-3597.4,-2.95,393.4,-3611.7,-2.95,406.9,-3614.2,-2.95,409.6,-3614.8,-2.95,395.6,-3599.9,0.19,401,-3600.9,0.19,403.7,-3601.4,0.19,406.4,-3601.9,0.19,411.8,-3603,0.19,414.5,-3603.5,0.19,385,-3629.7,-2.95,390.4,-3630.7,-2.95,406.6,-3633.8,-2.95,409.3,-3634.3,-2.95,412,-3634.8,-2.95,398,-3619.9,0.19,400.7,-3620.4,0.19,403.4,-3620.9,0.19,406.1,-3621.5,0.19,404.3,-3558.7,-2.95,407,-3559.3,-2.95,409.7,-3559.8,-2.95,412.4,-3560.3,-2.95,428.1,-3444.1,-2.96,441.6,-3446.6,-2.96,444.3,-3447.1,-2.96,447,-3447.6,-2.96,424.9,-3431.3,0.18,427.6,-3431.8,0.18,430.3,-3432.3,0.18,433,-3432.8,0.18,435.7,-3433.3,0.18,438.4,-3433.8,0.18,441.1,-3434.3,0.18,443.8,-3434.8,0.18,446.5,-3435.3,0.18,449.2,-3435.8,0.18,451.9,-3436.3,0.18,432.1,-3425.1,-2.96,434.8,-3425.6,-2.96,437.5,-3426.1,-2.96,440.2,-3426.6,-2.96,442.9,-3427.1,-2.96,428.9,-3412.3,0.18,431.6,-3412.8,0.18,434.3,-3413.3,0.18,437,-3413.8,0.18,442.4,-3414.8,0.18,445.1,-3415.3,0.18,453.2,-3416.8,0.18,415,-3457.2,-2.91,439.1,-3462.8,-2.91,441.8,-3463.5,-2.91,444.4,-3464.1,-2.91,428.4,-3448,0.23,431.1,-3448.6,0.23,428,-3405.7,-2.96,433.4,-3406.6,-2.96,436.1,-3407.1,-2.96,438.8,-3407.6,-2.96,441.5,-3408.1,-2.96,444.2,-3408.6,-2.96,438.3,-3395.3,0.18,441,-3395.8,0.18,443.7,-3396.3,0.18,446.4,-3396.8,0.18,449.1,-3397.3,0.18,441.9,-3388.6,-2.96,458.1,-3391.5,-2.96,435.9,-3375.3,0.18,444,-3376.8,0.18,446.7,-3377.3,0.18,454.8,-3378.7,0.18,457.5,-3379.2,0.18,460.2,-3379.7,0.18,605.8,-3503.6,-1.38,603.7,-3514.4,-1.38,602.7,-3519.9,-1.38,602.2,-3522.6,-1.38,598,-3544.2,-1.38,597.5,-3546.9,-1.38,597,-3549.6,-1.38,596.5,-3552.3,-1.38,595.4,-3557.7,-1.38,594.9,-3560.4,-1.38,594.4,-3563.1,-1.38,593.4,-3568.5,-1.38,611.9,-3535.6,1.76,610.9,-3541,1.76,610.3,-3543.7,1.76,609.3,-3549.1,1.76,607.2,-3559.9,1.76,605.2,-3570.7,1.76,591,-3575.3,-1.21,590,-3577.9,-1.21,603.1,-3577,1.93,599.3,-3587.3,1.93,598.3,-3589.9,1.93,596.4,-3595,1.93,595.4,-3597.6,1.93,542.2,-3648.3,0.16,553.1,-3650.1,0.16,500.9,-3613.7,-2.94,508.9,-3615.4,-2.94,519.7,-3617.6,-2.94,530.5,-3619.8,-2.94,538.6,-3621.5,-2.94,541.3,-3622,-2.94,544,-3622.6,-2.94,549.3,-3623.7,-2.94,557.4,-3625.3,-2.94,560.1,-3625.9,-2.94,568.2,-3627.6,-2.94,530.2,-3607.5,0.2,532.9,-3608,0.2,535.6,-3608.6,0.2,541,-3609.7,0.2,543.7,-3610.3,0.2,554.5,-3612.5,0.2,557.1,-3613,0.2,567.9,-3615.2,0.2,570.6,-3615.8,0.2];
const LIGHTS = [430.8,-3617.1,437,-3585.7,413.1,-3613.5,419.4,-3582.1,393.7,-3610,399.8,-3578.6,409.4,-3560.9,402,-3597.7,395.1,-3634.6,412.4,-3545,430.1,-3447.6,433.4,-3429.9,437.4,-3410.9,427.5,-3463.2,441.4,-3392.9,444.4,-3373.8,601.3,-3511,595.3,-3542.5,613,-3545.9,585.3,-3581.9,574,-3611.8,602.1,-3588.2,510.9,-3618.8,542.2,-3625.3,545.8,-3607.6];

export function* hallMain(ctx) {   // (a generator: yields between massing blocks)
  const K = makeHS(ctx, { fast: true }), F = K.frame(O, DEG), R = F.rect;
  const ry = -DEG * Math.PI / 180;   // rotateY that turns +x onto the grid's t axis
  const at = (t, s) => F.xz(t, s);
  const tOf = (x, z) => F.ts(x, z)[0];
  const sOf = (x, z) => F.ts(x, z)[1];

  // ---- massing (CT 2023 roof heights). The brick is a dark red-brown that varies a little between parts; the
  // 1970 parts wear a thin coping and a 0.45 m brick skin round an inset core, so their windows sit in real recesses.
  const TONE = { bar: '#6a4236', sci: '#74483a', wing2: '#6c4337', link: '#6a4236', pent: '#664034', stair: '#6a4236', mid: '#6f463a', lobby: '#6d4438', east: '#724638', front: '#724638', gym: '#684035' };
  const SKIN = 0.45, thin = { copH: 0.35, skin: SKIN, coping: '#b8ae98' };
  const B = (t0, t1, s0, s1, h, kind, opts = {}) => { const wall = TONE[kind]; const b = K.block(R(t0, t1, s0, s1), h, { wall, ...opts }); b.kind = kind; b.tr = [t0, t1, s0, s1]; b.wall = wall; return b; };
  B(17.7, 49, 0, 36.7, 7.6, 'sci', { roof: HS.roofWhite });
  B(30.4, 44, 36.6, 46, 7.0, 'sci', { roof: HS.roofWhite });
  B(60.9, 107.9, 6.4, 29.4, 7.3, 'wing2', { roof: HS.roofDark, ...thin });
  B(107.8, 116.2, 19.2, 29.5, 7.3, 'wing2', { roof: HS.roofDark, ...thin });
  B(77.6, 80.7, 29.3, 46, 6.0, 'link', { roof: HS.roofDark });
  B(5.7, 40.2, 50.2, 85, 15.2, 'bar', { roof: '#a69a86', ...thin });
  B(40.2, 81.2, 45.8, 95, 15.2, 'bar', { roof: '#a69a86', ...thin });
  B(81.2, 115.5, 50.2, 85.2, 15.2, 'bar', { roof: '#a69a86', ...thin });
  B(115.5, 132.7, 50.4, 76.5, 15.2, 'bar', { roof: HS.roofDark, ...thin });
  B(132.7, 137, 57.7, 70.4, 15.2, 'bar', { roof: HS.roofDark, ...thin });
  B(24, 42, 62.5, 72, 17.2, 'pent', { roof: HS.roofDark, ...thin });
  B(5.8, 40.9, 100.4, 159.3, 15.2, 'bar', { roof: '#c9c7c1', ...thin });
  B(0, 5.8, 106.8, 113.6, 6.5, 'stair', thin);
  B(3, 5.8, 117, 142.8, 11, 'stair', thin);
  B(0.3, 5.8, 146.3, 153.1, 6, 'stair', thin);
  B(40.9, 81.2, 95, 159.4, 11, 'mid', { roof: HS.roofDark, ...thin });
  B(52, 66, 117, 133, 13, 'pent', { roof: HS.roofDark, ...thin });
  B(40.9, 81.2, 159.3, 164.4, 5.2, 'lobby', { roof: HS.roofDark, copH: 0.5 });
  B(81.2, 133.8, 100.1, 147.2, 12.2, 'east', { roof: HS.roofDark, skin: SKIN });
  B(81.2, 133.8, 147, 159.4, 11.3, 'front', { roof: HS.roofDark, skin: SKIN });
  B(81.2, 114, 117, 147, 18.2, 'gym', { roof: HS.roofDark });

  // ---- facades
  const tAt = (E, s) => { const [x, z] = E.at(s); return tOf(x, z); };
  const sForT = (E, t) => { const ta = tAt(E, 0), tb = tAt(E, E.len); return (t - ta) / (tb - ta) * E.len; };
  const soldier = '#553328', cast = '#cdbf9f', blueDoor = '#2f62b0', dark = '#2c2b2a';
  const facing = E => {   // which way the wall faces on the grid: 'n' 's' 'e' 'w'
    const dt = E.nx * F.u[0] + E.nz * F.u[1], ds = E.nx * F.v[0] + E.nz * F.v[1];
    return Math.abs(dt) > Math.abs(ds) ? (dt > 0 ? 'e' : 'w') : (ds > 0 ? 's' : 'n');
  };
  const base = (E, r0, r1) => K.band(E, r0, r1, K.foot, 0.45 - K.foot, HS.conc, 0.07);   // concrete water table
  // a long blank brick wall: wall packs, a louvre, downspouts, so it doesn't read as a slab
  const blank = (E, r0, r1, top, { lv = true } = {}) => {
    if (r1 - r0 < 6) return;
    for (let s = r0 + 4; s < r1 - 3; s += 14) K.wallPack(E, s, 3.6);
    if (lv && r1 - r0 > 12) { const c = (r0 + r1) / 2; K.louvre(E, c - 1.4, c + 1.4, 1.2, 2.6); }
    K.downspout(E, r0 + 0.5, top); K.downspout(E, r1 - 0.5, top);
  };
  // Dress a skinned wall: window columns at an irregular rhythm with big blank panels between (the Street View and
  // courtyard photos), a hole per floor where the wall is open there, a blue steel door in a long ground floor; the
  // skin is run round inside corners; each window: dark frame deep in the recess, a sloped brick sill, a soldier head.
  const RHY = [2.7, 2.7, 8.5, 3.1, 2.7, 11.5, 3.1, 6.2];
  function skinDress(E, b, runsAt, floors, { colW = 0.95, rhythm = RHY, extra = [], door = true, top = b.h - b.opts.copH, wins = true, pane = 0.95 } = {}) {
    const holes = [], doors = [], cols = [];
    if (wins) { let s = 1.8 + K.hash(E.ax, E.az) * 2.5, k = Math.floor(K.hash(E.az, E.ax) * rhythm.length); while (s < E.len - 1.6) { cols.push(s); s += rhythm[k++ % rhythm.length]; } }
    const fits = (runs, a, c) => runs.some(([r0, r1]) => a - 0.35 > r0 && c + 0.35 < r1);
    const busy = (a, c, y0, y1) => extra.some(h => h[0] < c + 0.3 && h[1] > a - 0.3 && h[2] < y1 && h[3] > y0);
    if (door && cols.length > 4) { const runs = runsAt(3); const c = cols[Math.floor(cols.length / 2)]; if (fits(runs, c - 1, c + 1) && !busy(c - 1, c + 1, 0, 2.6)) doors.push(c); }
    floors.forEach(([y0, y1], fi) => {
      const runs = runsAt(y1 + 0.3);
      for (const c of cols) {
        if (fi === 0 && doors.includes(c)) continue;
        if (K.hash(c, y0, E.ax) < 0.1) continue;                       // the odd column skips a floor
        if (fits(runs, c - colW / 2, c + colW / 2) && !busy(c - colW / 2, c + colW / 2, y0, y1)) holes.push([c - colW / 2, c + colW / 2, y0, y1]);
      }
    });
    const ext = s => { const [x, z] = E.at(s, -0.25); return K.inside(x, z, b.ring) ? SKIN : 0; };
    K.skinWall(E, 0, E.len, K.foot, top, SKIN, [...holes, ...doors.map(c => [c - 0.95, c + 0.95, 0, 2.6]), ...extra], b.wall, ext(-0.25), ext(E.len + 0.25));
    for (const [a, c, y0, y1] of holes) {
      K.winUnit(E, a, c, y0, y1, { bay: pane, tr: 0.7, rev: 0, lintel: null, sill: null, frame: dark, d0: -SKIN, vent: 0, blinds: 0.45, flat: true });
      E.box(a, c, y0 - 0.2, y0, -SKIN, 0.05, soldier, 0.3);          // sloped brick sill
      E.box(a - 0.1, c + 0.1, y1, y1 + 0.24, -0.05, 0.05, soldier);   // soldier head
    }
    for (const c of doors) { K.entrance(E, c, 1.9, 2.6, { portal: null, d0: -SKIN, solid: blueDoor, frame: '#26448a', pairs: 1, plate: true, tr: 0.82 }); }
    for (const [r0, r1] of runsAt(0.45)) base(E, r0, r1);
    return { holes, cols };
  }
  const FL3 = [[1.0, 2.9], [5.4, 7.3], [9.8, 11.7]];

  yield* K.buildBlocksSteps((E, b, runsAt) => {
    const f = facing(E), top = b.h - (b.opts.copH ?? 0.75), [bt0, bt1, bs0] = b.tr;
    if (b.kind === 'bar') {
      if (bt0 === 132.7) {
        // the small block at the east end: brick with one tall glass slot on each face (2007 Street View)
        const m = E.len / 2, slot = [m - 1.2, m + 1.2, 0.8, 13.6];
        skinDress(E, b, runsAt, [], { wins: false, extra: E.len > 3 && runsAt(13.6).length ? [slot] : [], door: false });
        if (E.len > 3 && runsAt(13.6).length) { K.winUnit(E, slot[0], slot[1], 0.8, 13.6, { bay: 1.2, tr: 0, rev: 0, lintel: null, sill: null, frame: '#8d9196', d0: -SKIN, blinds: 0 }); for (let y = 2.3; y < 13.6; y += 1.47) E.box(slot[0], slot[1], y, y + 0.08, -SKIN + 0.1, -SKIN + 0.17, '#8d9196'); }
        return;
      }
      if (bt0 === 115.5 && f === 'n') {
        // the two-storey-high glass curtain wall bay on the north face (2007 Street View)
        const a = sForT(E, 118.5), c = sForT(E, 129.5), cw = [Math.min(a, c), Math.max(a, c), 0.3, 12.6];
        skinDress(E, b, runsAt, FL3, { extra: [cw], door: false });
        K.winUnit(E, cw[0], cw[1], 0.3, 12.6, { bay: 1.55, tr: 0, rev: 0, lintel: null, sill: null, frame: '#8d9196', d0: -SKIN, blinds: 0.08 });
        for (let y = 1.6; y < 12.5; y += 1.45) E.box(cw[0], cw[1], y, y + 0.09, -SKIN + 0.1, -SKIN + 0.18, '#8d9196');
        E.box(cw[0] - 0.2, cw[1] + 0.2, 12.6, 12.9, -0.05, 0.08, '#8d9196');
        return;
      }
      skinDress(E, b, runsAt, FL3);
    } else if (b.kind === 'wing2') {
      const { cols } = skinDress(E, b, runsAt, [[1.1, 2.6], [4.4, 5.9]], { colW: 1.5, rhythm: [3.2, 3.2, 3.2, 6.4], pane: 0.75 });
      if (cols.length) for (const [r0, r1] of runsAt(1)) { if (r1 - r0 > 10) { K.downspout(E, r0 + 0.5, top); K.downspout(E, r1 - 0.5, top); } }
    } else if (b.kind === 'stair') {
      const ex = [];
      for (const [r0, r1] of runsAt(b.h - 1.5)) if (r1 - r0 > 3) ex.push([(r0 + r1) / 2 - 0.6, (r0 + r1) / 2 + 0.6, 1.0, b.h - 1.6]);
      skinDress(E, b, runsAt, [], { wins: false, extra: ex, door: false });
      for (const [a, c, y0, y1] of ex) K.winUnit(E, a, c, y0, y1, { bay: 0.6, tr: 0, rev: 0, lintel: null, sill: null, frame: dark, d0: -SKIN, blinds: 0, flat: true });
      if (f === 'w') for (const [r0, r1] of runsAt(1)) if (r1 - r0 > 5) K.entrance(E, (r0 + r1) / 2 + (ex.length ? 2 : 0), 1.9, 2.4, { portal: b.wall, depth: 0.4, pairs: 1, solid: blueDoor });
    } else if (b.kind === 'mid') {
      skinDress(E, b, runsAt, f === 's' ? [] : [[7.4, 9.4]], { colW: 1.3, rhythm: [3.0, 3.0, 9.0], door: f !== 's' });
      if (f === 's') for (const [r0, r1] of runsAt(3)) blank(E, r0, r1, top, { lv: false });
    } else if (b.kind === 'pent') {
      skinDress(E, b, runsAt, [], { wins: false, door: false });
      for (const [r0, r1] of runsAt(b.h - 0.5)) if (r1 - r0 > 4) E.bays(r0 + 0.8, r1 - 0.8, 4.5, c => K.louvre(E, c - 1.6, c + 1.6, b.h - 1.65, b.h - 0.85));
    } else if (b.kind === 'east' || b.kind === 'front') {
      if (f === 's' && b.kind === 'front') {
        // the photographed front (Commons): the name high on the west half, the deep recessed doorway with a
        // window over the door and the maroon cover over its stair, square windows to the east, wall packs
        const sName = sForT(E, 88.5), sd = sForT(E, 100.5), ex = [[sd - 1.3, sd + 1.3, -0.3, 4.0]];
        for (const t of [106, 109.5, 116, 119.5, 126, 129.5]) { const c = sForT(E, t); ex.push([c - 0.8, c + 0.8, 1.3, 2.9]); }
        skinDress(E, b, runsAt, [], { wins: false, extra: ex, door: false });
        K.letters(E, 'WILLIAM H. HALL', sName, 8.25, 0.55, '#f2ecdd', 0.03, 0.09, true);
        K.letters(E, 'HIGH SCHOOL', sName, 7.45, 0.55, '#f2ecdd', 0.03, 0.09, true);
        K.entrance(E, sd, 2.4, 2.5, { portal: null, d0: -SKIN, landing: false, plate: false, lamp: false });
        K.winUnit(E, sd - 1.3, sd + 1.3, 2.75, 4.0, { bay: 0.87, tr: 0, rev: 0, lintel: null, sill: null, frame: dark, d0: -SKIN, blinds: 0 });
        E.box(sd - 1.3, sd + 1.3, 2.5, 2.75, -SKIN, -SKIN + 0.12, dark);
        E.box(sd - 1.75, sd + 1.75, 0.15, 0.4, 0.0, 1.9, '#6a3d38', 0.32);           // the maroon stair cover
        E.box(sd - 1.45, sd + 1.45, 4.0, 4.24, -0.05, 0.05, soldier);
        for (const [a, c, y0, y1] of ex.slice(1)) { K.winUnit(E, a, c, y0, y1, { bay: 0.8, tr: 0.7, rev: 0, lintel: null, sill: null, frame: dark, d0: -SKIN, blinds: 0.5, flat: true }); E.box(a, c, y0 - 0.2, y0, -SKIN, 0.05, soldier, 0.3); E.box(a - 0.1, c + 0.1, y1, y1 + 0.24, -0.05, 0.05, soldier); }
        for (const t of [94, 112.8, 122.8]) K.wallPack(E, sForT(E, t), 4.4);
        K.downspout(E, sForT(E, 133.2), top);
      } else if (f === 'e') {
        skinDress(E, b, runsAt, [[1.3, 2.9], [5.6, 7.2]], { colW: 1.6, rhythm: [4.2, 4.2, 4.2, 8.4], pane: 0.8 });
        for (const [r0, r1] of runsAt(9.5)) K.band(E, r0, r1, 9.2, 0.3, soldier, 0.06);
      } else {
        skinDress(E, b, runsAt, [], { wins: false, door: false });
        for (const [r0, r1] of runsAt(1)) blank(E, r0, r1, top);
      }
    } else if (b.kind === 'sci') {
      // the 2019 labs: brick below, light grey ribbed metal above the floor band; white-framed windows set in grey
      // panel insets (Street View 2022 from the staff lot)
      const opt = { bay: 1.4, tr: 0.7, rev: 0, frame: '#eceeee', lintel: null, sill: '#d9dbdb', vent: 2, d0: 0.08 };
      for (const [r0, r1] of runsAt(0.45)) base(E, r0, r1);
      for (const [r0, r1] of runsAt(6.3)) {
        const ws = []; E.bays(r0 + 0.6, r1 - 0.6, 3.6, c => ws.push(c));
        E.box(r0, r1, 3.85, top, -0.1, 0.08, '#b9bcbd');                             // the metal cladding
        const ribs = []; for (let s = r0 + 0.25; s < r1 - 0.2; s += 0.45) if (!ws.some(c => Math.abs(s - c) < 1.55)) ribs.push(s);
        for (const s of ribs) E.plane(s - 0.035, s + 0.035, 3.9, top - 0.05, 0.14, '#9a9ea1');
        for (const c of ws) K.winUnit(E, c - 1.4, c + 1.4, 4.4, 6.3, opt);
      }
      for (const [r0, r1] of runsAt(3.0)) E.bays(r0 + 0.6, r1 - 0.6, 3.6, c => { E.box(c - 1.65, c + 1.65, 0.6, 3.35, -0.1, 0.06, '#70767c'); K.winUnit(E, c - 1.4, c + 1.4, 1.0, 3.0, { ...opt, d0: 0.06 }); });
      for (const [r0, r1] of runsAt(7.0)) { E.box(r0, r1, 3.5, 3.85, -0.2, 0.12, HS.coping); if (r1 - r0 > 8) { K.downspout(E, r0 + 0.35, top); K.downspout(E, r1 - 0.35, top); } }
    } else if (b.kind === 'link') {
      // the glazed bridge between the wings (courtyard photo)
      for (const [r0, r1] of runsAt(5.0)) K.winUnit(E, r0 + 0.3, r1 - 0.3, 0.9, 5.0, { bay: 1.5, tr: 0.75, rev: 0, lintel: null, sill: HS.conc, frame: '#3a3a38' });
    } else if (b.kind === 'gym') {
      // two recessed clerestory bands with a brick pier between, high on every free wall (the photo's dark bands)
      for (const [r0, r1] of runsAt(14.5)) {
        if (r1 - r0 < 6) continue;
        const m = (r0 + r1) / 2;
        for (const [a, c] of [[r0 + 2, m - 1], [m + 1, r1 - 2]]) K.winUnit(E, a, c, 14.2, 16.4, { bay: 1.25, tr: 0, wall: b.wall, rev: 0.4, lintel: null, sill: HS.conc, blinds: 0, glass: '#262b33' });
        K.band(E, r0, r1, 13.4, 0.3, soldier, 0.06);
      }
    } else if (b.kind === 'lobby') {
      if (f === 's') {
        // glazed lobby between brick piers on low brick sill walls, two pairs of doors in each of the middle bays
        const n = 6, s0 = 0.6, s1 = E.len - 0.6, w = (s1 - s0) / n;
        for (let i = 0; i < n; i++) {
          const a = s0 + i * w + 0.45, c = s0 + (i + 1) * w - 0.45;
          if (i === 2 || i === 3) K.entrance(E, (a + c) / 2, c - a, 3.9, { portal: null, depth: 0.25, pairs: 2, landing: false, lamp: false, plate: false, frame: '#3a3a38', tr: 0.62 });
          else { K.winUnit(E, a, c, 0.75, 3.9, { bay: 1.05, tr: 0.78, rev: 0, lintel: null, sill: HS.conc, frame: '#3a3a38', blinds: 0.15 }); E.box(a, c, K.foot, 0.61, -0.1, 0.12, b.wall); }
        }
        for (let i = 0; i <= n; i++) { const s = s0 + i * w; E.box(s - 0.45, s + 0.45, -0.3, 4.0, -0.2, 0.3, b.wall); E.box(s - 0.5, s + 0.5, 3.85, 4.0, -0.2, 0.36, HS.conc); }
      }
    }
  });

  // ---- the round stair tower at the east end of the main bar, and the glass skylight monitor on the science wing
  {
    const [x, z] = at(125.7, 79);
    K.cyl(x, z, 3.7, 3.7, K.foot, 18.0, TONE.bar, 16);
    K.cyl(x, z, 3.85, 3.85, 17.4, 18.25, HS.coping, 16);
    K.cyl(x, z, 3.6, 3.6, 18.25, 18.32, HS.roofDark, 16);
    for (let k = 0; k < 3; k++) {
      K.cyl(x, z, 3.76, 3.76, 2 + k * 4.6, 3.6 + k * 4.6, HS.glass, 16, true, -1.2, 1.6);
      K.cyl(x, z, 3.9, 3.9, 1.85 + k * 4.6, 2.0 + k * 4.6, HS.conc, 16, false, -1.3, 1.8);   // sills
      K.cyl(x, z, 3.84, 3.84, 3.6 + k * 4.6, 3.85 + k * 4.6, soldier, 16, false, -1.3, 1.8);
      for (let m = 0; m <= 4; m++) { const a = -1.2 + m * 0.4, px = x + Math.sin(a) * 3.82, pz = z + Math.cos(a) * 3.82; K.box(px, 2 + k * 4.6, pz, 0.08, 1.6, 0.08, HS.frame, a); }
    }
  }
  {
    const [x, z] = at(32, 16.5);
    K.box(x, 7.6, z, 7, 1.7, 17, HS.glassUp, ry);
    K.box(x, 9.3, z, 7.4, 0.25, 17.4, HS.metal, ry);
    for (const dz of [-6, -2, 2, 6]) { const [px, pz] = at(32, 16.5 + dz); K.box(px, 7.6, pz, 7.05, 1.7, 0.18, HS.mullion, ry); }
    for (const dt of [-3.55, 3.55]) for (let k = -7; k <= 7; k += 1.4) { const [px, pz] = at(32 + dt, 16.5 + k); K.box(px, 7.6, pz, 0.12, 1.7, 0.1, HS.mullion, ry); }
  }

  // ---- the entrance canopy: beige ribbed metal fascia on brick piers with cast caps, light soffit with downlights
  {
    const c0 = 30, c1 = 82.5, s0 = 164.4, s1 = 171.6, yS = 4.05, yT = 5.7;
    const cr = R(c0, c1, s0 - 0.4, s1);
    K.prism(cr, yS, yT, HS.metal);
    { const [x, z] = at((c0 + c1) / 2, (s0 - 0.4 + s1) / 2); K.box(x, yS - 0.08, z, c1 - c0 - 0.1, 0.06, s1 - s0 + 0.3, HS.soffit, ry); }
    for (let t = c0 + 3; t < c1 - 1; t += 4.5) for (const s of [s0 + 2, s1 - 2.6]) { const [x, z] = at(t, s); K.box(x, yS - 0.14, z, 0.4, 0.06, 0.4, '#fff1cf', ry); }
    const caps = K.edges(cr);
    for (const e of caps) { const n = Math.round(e.len / 0.9); for (let i = 1; i < n; i++) { const s = e.len * i / n; e.box(s - 0.05, s + 0.05, yS + 0.05, yT - 0.05, 0, 0.07, '#b3a687'); } e.box(-0.05, e.len + 0.05, yT - 0.12, yT + 0.05, 0, 0.1, '#c1b493'); }
    for (let t = c0 + 1.2; t <= c1 - 0.8; t += 7.4) { const [x, z] = at(t, s1 - 0.7); K.box(x, K.foot, z, 0.9, yS - K.foot, 0.9, TONE.lobby, ry); K.box(x, yS - 0.35, z, 1.02, 0.3, 1.02, HS.conc, ry); }
    // ramp wall (white concrete) in front of the east block with its rail, the steps up to the doors with rails
    { const [x, z] = at(86, 161.6); K.box(x, K.foot, z, 16, 1.25 - K.foot, 0.35, '#e9e8e3', ry); const [px, pz] = at(86, 160.9); K.box(px, 1.0, pz, 16, 0.05, 0.05, HS.steel, ry); for (let t = 79; t <= 93; t += 2) { const [qx, qz] = at(t, 160.9); K.box(qx, 0.1, qz, 0.05, 0.9, 0.05, HS.steel, ry); } }
    { const [x, z] = at(61, 165.5); K.box(x, K.foot, z, 12, 0.3 - K.foot, 2.2, HS.conc, ry); for (const t of [56.5, 65.5]) { const [px, pz] = at(t, 165.5); K.box(px, 0.3, pz, 0.05, 0.9, 2.0, HS.steel, ry); } }
  }

  // ---- roofs: the units seen in the orthophoto, then fans, hatches, stacks and duct runs scattered on every roof
  const units = [[14, 60, 15.2], [30, 78, 15.2], [52, 52, 15.2], [66, 78, 15.2], [95, 60, 15.2], [104, 75, 15.2], [122, 60, 15.2],
    [12, 112, 15.2], [28, 125, 15.2], [14, 140, 15.2], [30, 150, 15.2], [48, 105, 11], [72, 110, 11], [46, 140, 11], [74, 148, 11],
    [90, 105, 12.2], [122, 110, 12.2], [126, 135, 12.2], [70, 12, 7.3], [84, 20, 7.3], [98, 12, 7.3], [24, 30, 7.6], [42, 6, 7.6]];
  units.forEach(([t, s, y], i) => { const [x, z] = at(t, s); K.rtu2(x, z, y + 0.05, ry, { w: 2.8 + (i % 3) * 0.5, d: 1.8, h: 1.25 }); });
  K.blocks.forEach((b, i) => { if (b.kind !== 'stair' && b.kind !== 'link' && b.kind !== 'lobby') K.roofScatter(F, b, b.tr, { units: 0, seed: i + 3, keep: b.kind === 'sci' ? [[28, 36, 8, 25]] : [] }); });
  for (const [t0, s0, t1, s1, y] of [[30, 78, 52, 52, 15.2], [66, 78, 95, 60, 15.2], [12, 112, 28, 125, 15.2], [14, 140, 30, 150, 15.2], [90, 105, 122, 110, 12.2]]) {
    const [x0, z0] = at(t0 + 2.2, s0), [x1, z1] = at(t1 - 2.2, s0); K.duct(x0, z0, x1, z1, y + 0.05);
    const [x2, z2] = at(t1 - 2.2, s1); K.duct(x1, z1, x2, z2, y + 0.05);
  }
  // a roof ladder from the lobby roof up the bar wall
  for (let k = 0; k < 2; k++) { const [x, z] = at(44 + k * 0.5, 159.1); K.box(x, 5.2, z, 0.06, 10.4, 0.06, HS.steel, ry); }
  for (let y = 5.5; y < 15.4; y += 0.35) { const [x, z] = at(44.25, 159.1); K.box(x, y, z, 0.5, 0.04, 0.04, HS.steel, ry); }

  // ---- site
  K.flagpole(527, -3477, 12.5);
  { const g = K.gy(527, -3477); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; K.box(527 + Math.cos(a) * 2.4, g - 0.3, -3477 + Math.sin(a) * 2.4, 1.3, 0.75, 0.4, '#bdb7aa', -a + Math.PI / 2); } }
  // the lamp posts on the lawn in front of the east block and along the lobby (one is in the Commons photo)
  for (const t of [90, 108, 126]) { const [x, z] = at(t, 164.2); K.lampPost(x, z); }
  for (const t of [34, 50, 66]) { const [x, z] = at(t, 175.5); K.lampPost(x, z); }
  // under the canopy: benches, bins, bollards at the curb, the bike rack and planters at its west end
  for (const t of [48, 54, 70, 76]) { const [x, z] = at(t, 167.6); K.bench(x, z, ry + Math.PI); }
  for (const t of [44.8, 79.5]) { const [x, z] = at(t, 167.2); K.trashCan(x, z); }
  for (let t = 33; t < 82; t += 2.4) { if (Math.abs(((t - 31.2) % 7.4)) < 1.2) continue; const [x, z] = at(t, 171.3); K.bollard(x, z); }
  { const [x, z] = at(36, 167.4); K.bikeRack(x, z, ry, 6, 2); }
  for (const t of [31.5, 40.5]) { const [x, z] = at(t, 165.6); K.planter(x, z, ry, 1.8, 0.9); }
  // signs from the photo: the blue wayfinding panel at the ramp, the yield and no-parking signs on the island
  { const [x, z] = at(79, 163.4); K.postSign(x, z, ry + Math.PI, 'blue'); }
  K.postSign(507, -3467, ry + Math.PI + 0.5, 'diamond'); K.postSign(507.2, -3467.1, ry + Math.PI + 0.5, 'rect');
  // the parking lots: pole lights and parked cars (stall rows from the OSM aisles and the 2023 orthophoto lots)
  for (let i = 0; i < LIGHTS.length; i += 2) K.lotLight(LIGHTS[i], LIGHTS[i + 1], 9, ry, 2);
  for (let i = 0; i < CARS.length; i += 3) K.car(CARS[i], CARS[i + 1], CARS[i + 2], K.CAR_COLS[Math.floor(K.hash(CARS[i], CARS[i + 1]) * K.CAR_COLS.length)]);
  // the courtyard north of the main bar (Google Maps photo): grey containers along the walk, the community garden
  // with its blue sign and raised beds; blue picnic tables on the lawn by the labs (Street View 2022)
  {
    const CY = K.fieldFrame(O, F.u);   // a = t, b = -s
    K.rectAB(CY, 50, 76, -36.6, -34.8, K.L0, '#bdb8ad', 4);
    for (const t of [53.2, 59.5, 65.8]) { const [x, z] = at(t, 32.6), g = K.gy(x, z); K.box(x, g - 0.1, z, 6.06, 2.7, 2.44, '#7e858a', ry); for (let k = -2.85; k <= 2.85; k += 0.3) { const [px, pz] = at(t + k, 32.6 - 1.25); K.box(px, g + 0.05, pz, 0.12, 2.45, 0.08, '#6f767b', ry); } const [dx, dz] = at(t + 3.06, 32.6); K.box(dx, g, dz, 0.06, 2.5, 2.3, '#737a7f', ry); }
    const [sx, sz] = at(63, 39.6), g = K.gy(sx, sz), yaw = ry + Math.PI;
    for (const k of [-0.6, 0.6]) { const [px, pz] = at(63 + k, 39.6); K.box(px, g - 0.2, pz, 0.08, 1.2, 0.08, '#2b2d31', ry); }
    K.box(sx, g + 0.55, sz, 1.6, 0.95, 0.06, '#1f4f9c', yaw);
    const n = [-F.v[0], -F.v[1]], rr = [n[1], -n[0]], fr = { ux: -rr[0], uz: -rr[1], nx: n[0], nz: n[1], ax: sx + n[0] * 0.04, az: sz + n[1] * 0.04 };
    [['HALL HIGH', 1.25], ['COMMUNITY', 1.0], ['GARDEN', 0.75]].forEach(([tx, y]) => K.letters(fr, tx, 0, g + y, 0.17, '#e9e3cf', 0.0, 0.035));
    for (const t of [57, 61, 65, 69]) { const [x, z] = at(t, 42.3), gg = K.gy(x, z); K.box(x, gg - 0.1, z, 3.0, 0.55, 1.2, '#7a5a3c', ry); K.box(x, gg + 0.45, z, 2.8, 0.06, 1.0, '#4a3a2a', ry); for (const k of [-0.9, 0, 0.9]) { const [px, pz] = at(t + k, 42.3); K.add(new ctx.THREE.IcosahedronGeometry(0.35, 0).scale(1, 0.7, 1).translate(px, gg + 0.7, pz), K.tint('#55753f', K.hash(px, pz) * 2 - 1)); } }
    for (const [t, s2] of [[52, 4], [55.5, 6.5], [52.5, 10], [56, 13], [53, 17]]) {
      const [x, z] = at(t, s2), gg = K.gy(x, z), P = (a, b) => at(t + a, s2 + b);
      K.box(x, gg + 0.72, z, 1.8, 0.05, 0.75, '#2f62b0', ry);
      for (const b of [-0.62, 0.62]) { const [px, pz] = P(0, b); K.box(px, gg + 0.43, pz, 1.8, 0.05, 0.28, '#2f62b0', ry); }
      for (const a of [-0.7, 0.7]) { const [px, pz] = P(a, 0); K.box(px, gg, pz, 0.06, 0.72, 1.5, '#2b2d31', ry); }
    }
  }
  // three buses waiting on the entry drive, nose west
  for (const k of [0, 1, 2]) { const x = 640 - k * 13, z = -3476.5 - (640 - x) * 0.25 + 3.2; K.schoolBus(x, z, Math.atan2(-0.97, 0.25)); }
  yield 'lm-part';
  return K.mesh();
}

// The football stadium west of the school: blue six-lane track with a run-out straight, turf field with HALL and
// WARRIORS end zones and the midfield H (the user's 2025 overhead image; fitted to the OSM pitch, which is the 109.7 x
// 48.8 m field: the track is the standard 400 m loop round it), the home grandstand with the press box at its north end
// and the 975 signs behind it, visitors' bleachers, four light poles, scoreboard, jumps runways and the throwing
// sector south of the track, and the baseball dugouts to the north-west. Keyed by the grandstand's CT footprint
// ct23/724637/0 (19 x 43 m, 5.5-5.7 m, measured; OSM w919000394 "toilets" for the same footprint).
export function hallStadium(ctx) {
  const K = makeHS(ctx, { fast: true }), F = K.frame(O, DEG), u = F.u, ry = -DEG * Math.PI / 180;
  const box = (x, z, w, h, d, y, col) => K.box(x, y, z, w, h, d, col, ry);   // w along t, d along s
  const FF = K.fieldFrame([283.23, -3390.5], [0.1889, 0.9820]);              // a: along the field (south), b: east
  const BLUE = '#2f5fc4', LIGHT = '#8fb8e6';
  K.stadiumPaint(FF, {
    trackCol: BLUE, ezCol: '#2a55b8', ezText: ['HALL', 'WARRIORS'], ezH: [5.2, 5.0], logo: 'H', logoCol: BLUE, ringCol: '#c9a43a',
    bands: true, dzone: true, runout: -92, turf: '#46823d',
    stagger: [{ curve: -1, th: 0.05, dth: 0.13, len: 0.12, col: LIGHT }, { sd: 1, a0: 23, da: 3.1, len: 3, col: LIGHT },
      { curve: 1, th: 0.06, dth: 0.09, len: 0.08, col: LIGHT }, { sd: -1, a0: -63, da: 2.7, len: 3, col: LIGHT }],
  });
  // jumps: two runways running across the south end with sand pits; the throwing sector and circle to the south-west
  K.rectAB(FF, 95.99, 97.21, -26.6, 23, K.L0, BLUE, 6); K.rectAB(FF, 94.4, 98.8, 23, 30, K.L0, BLUE, 4);
  K.rectAB(FF, 104.09, 105.31, -24, 28, K.L0, BLUE, 6);
  for (const [b0, b1] of [[28, 36], [-33, -24]]) { K.rectAB(FF, 103.3, 106.1, b0, b1, K.L0, '#d9c79c', 4); K.rectAB(FF, 103.1, 106.3, b0 - 0.2, b0, K.L1, '#e6e2d6', 4); }
  {
    const ap = [73.5, -41], P = [ap];
    for (let i = 0; i <= 8; i++) { const t = (-17 + 34 * i / 8) * Math.PI / 180; P.push([ap[0] + 21 * Math.cos(t), ap[1] + 21 * Math.sin(t)]); }
    K.drapePoly(FF, P, K.L0, '#a6a49c', 4);
    const Lp = [], Rp = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * Math.PI * 2; Lp.push([ap[0] + 1.07 * Math.cos(t), ap[1] + 1.07 * Math.sin(t)]); Rp.push([ap[0] + 1.25 * Math.cos(t), ap[1] + 1.25 * Math.sin(t)]); }
    K.drapeStrip(FF, Lp, Rp, K.L1, '#f2f0ea');
  }

  // home stands: seats rise to the west (away from the field), 30 m long, 13.5 m deep, with aisles and the back frame
  const home = K.bleachers([235.1, -3377.8], [-u[0], -u[1]], 30, 13.5, 5.0, { rows: 18 });
  K.bleacherAisles(home, 30, 13.5, 5.0, 18, 10); K.bleacherBack(home, 30, 13.5, 5.0);
  // walkway in front of the stands
  { const g = K.gy(237.5, -3378); box(237.5, -3378.3, 4.2, 0.25, 30, g - 0.2, HS.conc); }
  // press box at the north-west corner: two storeys, a mullioned glass band facing the field, blue fascia, a stair
  {
    const [x, z] = [223.6, -3395.3], g = K.gy(x, z), [t, sc] = F.ts(x, z);
    box(x, z, 6.6, 5.7, 9, g - 0.4, HS.panel);
    box(x, z, 7.6, 0.3, 10, g + 5.3, HS.roofDark);
    for (const e of K.edges(F.rect(t - 3.3, t + 3.3, sc - 4.5, sc + 4.5))) {
      const dt = e.nx * u[0] + e.nz * u[1];
      e.box(-0.3, e.len + 0.3, g + 5.0, g + 5.55, 0, 0.5, '#2a55b8');            // fascia under the roof edge
      if (dt > 0.7) {
        K.winUnit(e, 0.4, e.len - 0.4, g + 3.6, g + 4.85, { bay: 1.1, tr: 0, rev: 0, lintel: null, sill: HS.white, frame: HS.white, blinds: 0.2 });
        K.letters(e, 'HALL', e.len / 2, g + 5.07, 0.36, HS.white, 0.5, 0.07);
        e.box(0.2, e.len - 0.2, g + 3.4, g + 3.5, 0, 0.7, HS.steel);             // a ledge rail
      } else if (Math.abs(dt) < 0.3) { K.entrance(e, e.len / 2, 1.0, 2.2, { portal: null, solid: HS.door, landing: false, lamp: true, plate: false, tr: 0.9 }); K.wallPack(e, e.len / 2 + 1.4, 2.6); }
      else K.winUnit(e, e.len / 2 - 1.2, e.len / 2 + 1.2, g + 3.7, g + 4.7, { bay: 1.2, tr: 0, rev: 0, lintel: null, sill: HS.white, frame: HS.white });
    }
  }
  // the deck at the north end of the stands with its camera booth, and the shed at the south end
  { const [x, z] = [229.9, -3395.4], g = K.gy(x, z); box(x, z, 7, 0.3, 5, g + 4.6, HS.aluDark); for (const [a, b] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) { const [px, pz] = [x + u[0] * a - u[1] * b, z + u[1] * a + u[0] * b]; box(px, pz, 0.25, 4.6, 0.25, g, HS.steel); } box(x + 0.5, z, 4.2, 2.2, 2.5, g + 4.9, HS.panel); box(x + 0.5, z, 4.5, 0.2, 2.8, g + 7.1, HS.roofDark); const [wx, wz] = [x + u[0] * 2.6, z + u[1] * 2.6]; box(wx, wz, 0.06, 0.9, 2.1, g + 5.9, HS.glass); }
  { const [x, z] = [230.6, -3359.3], g = K.gy(x, z); box(x, z, 5.8, 3.0, 6.8, g - 0.3, HS.panel); box(x, z, 6.1, 0.2, 7.1, g + 2.7, HS.roofDark); const [dx, dz] = [x + u[0] * 2.95, z + u[1] * 2.95]; box(dx, dz, 0.06, 2.1, 1.0, g, HS.door); }
  // the three 975 signs behind the main stand (dark boards on two posts, the street number in white on both faces)
  for (const a of [-38, -19, 17]) {
    const [x, z] = FF.W(a, -60), g = K.gy(x, z), n = [-FF.B[0], -FF.B[1]], yaw = Math.atan2(n[0], n[1]);
    for (const sd of [-0.9, 0.9]) { const [px, pz] = FF.W(a + sd, -60); K.box(px, g - 0.3, pz, 0.1, 1.8, 0.1, HS.steel, yaw); }
    K.box(x, g + 0.75, z, 2.4, 0.8, 0.12, '#23262b', yaw);
    for (const f of [1, -1]) { const nn = [n[0] * f, n[1] * f], r = [nn[1], -nn[0]]; K.letters({ ux: -r[0], uz: -r[1], nx: nn[0], nz: nn[1], ax: x + nn[0] * 0.06, az: z + nn[1] * 0.06 }, '975', 0, g + 0.9, 0.5, HS.white, 0.0, 0.08); }
  }
  // visitors' bleachers across the field, rising east
  const vis = K.bleachers([328.8, -3399.1], [u[0], u[1]], 24, 9.5, 3.4, { rows: 12 });
  K.bleacherAisles(vis, 24, 9.5, 3.4, 12, 8); K.bleacherBack(vis, 24, 9.5, 3.4);
  // light poles, aimed at the middle of the field
  const mid = [284, -3393];
  for (const [x, z] of [[227, -3412], [240, -3350], [323, -3436], [338, -3366]]) K.lightPole(x, z, 24, mid);
  K.scoreboard(329.5, -3318, mid, { W: 8.5, H: 3.2, top: 8.5, head: 'HALL', headCol: HS.blue });
  // team benches along both sidelines, on the white team-area bands
  for (const sd of [-1, 1]) for (const a of [-12, 0, 12]) { const [x, z] = FF.W(a, sd * 27.2), yaw = Math.atan2(FF.B[0] * sd, FF.B[1] * sd); K.bench(x, z, yaw + Math.PI, 5.5, '#c9cdd2'); }
  // dugouts at the eastern baseball diamond (home plate ~149, -3484.5)
  K.dugout(131.8, -3486, [0.95, 0.3], 9);
  K.dugout(161, -3474, [-0.35, -0.94], 9);
  return K.mesh();
}
