// landmarks/town-hs-hall.js: William H. Hall High School, 975 North Main St (town route).
//
// Sources: OSM (school area w28941436, building r11548028, pitches, track r7313315); the CT 2023 3D Buildings roof
// mesh sampled over footprint ct23/856285/0 (heights below are its roof heights above the feature's ground);
// CT ECO 2023 orthoimagery (roof layout, canopy, stadium, dugouts, flagpole); John Phelan's 2023 photo on Wikimedia
// Commons, "Hall High School, West Hartford CT.jpg" (CC BY-SA 4.0), taken from the south drive looking north-west:
// warm red brick, a wide beige standing-seam metal coping, "WILLIAM H. HALL / HIGH SCHOOL" in white letters on the
// east block, the entrance canopy (beige ribbed fascia on brick piers) over a glazed lobby, the taller gym behind
// with recessed dark clerestory bands. The 2019 science addition (eight labs, white roof with a skylight monitor) is
// the north-west two-storey block.
//
// Layout: the building sits on a grid turned 11 degrees (t runs east-north-east, s south-south-east), origin at the
// footprint's north-west corner. Parts (t0, t1, s0, s1 metres, roof height m):
//   science addition 18-49 x 0-37, 7.6 | north-east wing 61-116 x 6-30, 7.3 | glazed link 78-81 x 29-46, 6
//   main classroom bar 6-137 x 46-95, 15.2 (penthouse 17.2, round east stair tower 18)
//   west classroom bar 6-41 x 100-159, 15.2 | middle (commons) 41-81 x 95-159, 11 (raised roof 13) | lobby to s 164, 5.2
//   east block 81-134 x 100-159, 12.2 / 11.3 at the front | gym 81-114 x 117-147, 18.2
import { makeHS, HS } from './town-hs-kit.js';

const O = [432.02, -3634.62], DEG = -11;

export function hallMain(ctx) {
  const K = makeHS(ctx), F = K.frame(O, DEG), R = F.rect;
  const ry = -DEG * Math.PI / 180;   // rotateY that turns +x onto the grid's t axis
  const at = (t, s) => F.xz(t, s);
  const tOf = (x, z) => F.ts(x, z)[0];
  const sOf = (x, z) => F.ts(x, z)[1];

  // ---- massing (CT 2023 roof heights)
  const B = (t0, t1, s0, s1, h, kind, opts = {}) => { const b = K.block(R(t0, t1, s0, s1), h, opts); b.kind = kind; return b; };
  B(17.7, 49, 0, 36.7, 7.6, 'sci', { roof: HS.roofWhite });
  B(30.4, 44, 36.6, 46, 7.0, 'sci', { roof: HS.roofWhite });
  B(60.9, 107.9, 6.4, 29.4, 7.3, 'wing2', { roof: HS.roofDark });
  B(107.8, 116.2, 19.2, 29.5, 7.3, 'wing2', { roof: HS.roofDark });
  B(77.6, 80.7, 29.3, 46, 6.0, 'link', { roof: HS.roofDark });
  B(5.7, 40.2, 50.2, 85, 15.2, 'bar');
  B(40.2, 81.2, 45.8, 95, 15.2, 'bar');
  B(81.2, 115.5, 50.2, 85.2, 15.2, 'bar');
  B(115.5, 132.7, 50.4, 76.5, 15.2, 'bar', { roof: HS.roofDark });
  B(132.7, 137, 57.7, 70.4, 15.2, 'bar', { roof: HS.roofDark });
  B(24, 42, 62.5, 72, 17.2, 'pent', { roof: HS.roofDark });
  B(5.8, 40.9, 100.4, 159.3, 15.2, 'bar');
  B(0, 5.8, 106.8, 113.6, 6.5, 'stair');
  B(3, 5.8, 117, 142.8, 11, 'stair');
  B(0.3, 5.8, 146.3, 153.1, 6, 'stair');
  B(40.9, 81.2, 95, 159.4, 11, 'mid', { roof: HS.roofDark });
  B(52, 66, 117, 133, 13, 'pent', { roof: HS.roofDark });
  B(40.9, 81.2, 159.3, 164.4, 5.2, 'lobby', { roof: HS.roofDark, copH: 0.5 });
  B(81.2, 133.8, 100.1, 147.2, 12.2, 'east', { roof: HS.roofDark });
  B(81.2, 133.8, 147, 159.4, 11.3, 'front', { roof: HS.roofDark });
  B(81.2, 114, 117, 147, 18.2, 'gym', { roof: HS.roofDark });

  // ---- facades
  const tAt = (E, s) => { const [x, z] = E.at(s); return tOf(x, z); };
  const sAt = (E, s) => { const [x, z] = E.at(s); return sOf(x, z); };
  const sForT = (E, t) => { const ta = tAt(E, 0), tb = tAt(E, E.len); return (t - ta) / (tb - ta) * E.len; };
  // ribbon windows in groups between brick piers, on the runs where the wall is free at that height
  const groups = (E, runs, y0, y1, grp = 6.6, gap = 1.3) => {
    for (const [r0, r1] of runs) {
      if (r1 - r0 < 3) continue;
      const n = Math.max(1, Math.round((r1 - r0 - gap) / (grp + gap))), w = (r1 - r0 - gap) / n;
      for (let i = 0; i < n; i++) K.ribbon(E, r0 + gap + i * w, r0 + (i + 1) * w, y0, y1, { bay: 1.65 });
    }
  };
  const facing = E => {   // which way the wall faces on the grid: 'n' 's' 'e' 'w'
    const dt = E.nx * F.u[0] + E.nz * F.u[1], ds = E.nx * F.v[0] + E.nz * F.v[1];
    return Math.abs(dt) > Math.abs(ds) ? (dt > 0 ? 'e' : 'w') : (ds > 0 ? 's' : 'n');
  };

  K.buildBlocks((E, b, runsAt) => {
    const f = facing(E);
    if (b.kind === 'bar') {
      groups(E, runsAt(2.7), 1.1, 2.7);
      groups(E, runsAt(7.1), 5.5, 7.1);
      groups(E, runsAt(11.5), 9.9, 11.5);
    } else if (b.kind === 'sci') {
      for (const [r0, r1] of runsAt(6.3)) K.punched(E, r0 + 0.6, r1 - 0.6, 4.4, 6.3, { bay: 3.6, w: 2.8 });
      for (const [r0, r1] of runsAt(3.0)) K.punched(E, r0 + 0.6, r1 - 0.6, 1.0, 3.0, { bay: 3.6, w: 2.8 });
      for (const [r0, r1] of runsAt(7.0)) E.box(r0, r1, 3.5, 3.85, -0.2, 0.1, HS.coping);   // the floor band
    } else if (b.kind === 'wing2') {
      groups(E, runsAt(2.7), 1.1, 2.6, 5.2, 1.2);
      groups(E, runsAt(6.0), 4.4, 5.9, 5.2, 1.2);
    } else if (b.kind === 'link') {
      for (const [r0, r1] of runsAt(5.0)) K.ribbon(E, r0 + 0.3, r1 - 0.3, 0.9, 5.0, { bay: 1.5 });
    } else if (b.kind === 'gym') {
      // two recessed dark clerestory bands with a brick pier between, high on every free wall
      for (const [r0, r1] of runsAt(14.5)) {
        if (r1 - r0 < 6) continue;
        const m = (r0 + r1) / 2;
        for (const [a, c] of [[r0 + 2, m - 1], [m + 1, r1 - 2]]) { E.plane(a, c, 14.2, 16.4, 0.03, HS.glass); E.box(a - 0.05, c + 0.05, 14.0, 14.2, -0.1, 0.12, HS.conc); }
      }
    } else if (b.kind === 'east' || b.kind === 'front') {
      if (f === 's' && b.kind === 'front') {
        // the photographed front: name high on the west half, a recessed door, punched windows to the east
        const sName = sForT(E, 88.5);
        K.letters(E, 'WILLIAM H. HALL', sName, 8.25, 0.55, HS.white, 0.02, 0.09);
        K.letters(E, 'HIGH SCHOOL', sName, 7.45, 0.55, HS.white, 0.02, 0.09);
        const sd = sForT(E, 100.5);
        E.box(sd - 1.5, sd + 1.5, 0, 3.9, -0.6, 0.04, HS.glass);         // recessed doorway (dark)
        E.box(sd - 1.7, sd + 1.7, 3.9, 4.15, -0.2, 0.12, HS.conc);
        E.box(sd - 1.6, sd + 1.6, 0.0, 0.5, 0, 0.9, '#6a3d38');           // the maroon stair cover at its foot
        for (const t of [106, 109.5, 116, 119.5, 126, 129.5]) { const c = sForT(E, t); E.plane(c - 0.8, c + 0.8, 1.3, 2.9, 0.03, HS.glass); E.box(c - 0.9, c + 0.9, 1.15, 1.3, -0.1, 0.12, HS.conc); }
      } else if (f === 'e') {
        for (const [r0, r1] of runsAt(3.0)) K.punched(E, r0 + 1, r1 - 1, 1.3, 2.9, { bay: 4.2, w: 1.7 });
        for (const [r0, r1] of runsAt(7.4)) K.punched(E, r0 + 1, r1 - 1, 5.6, 7.2, { bay: 4.2, w: 1.7 });
      }
    } else if (b.kind === 'lobby') {
      if (f === 's') {
        // glazed lobby between brick piers, low brick sill walls, doors in the middle
        const n = 6, s0 = 0.6, s1 = E.len - 0.6, w = (s1 - s0) / n;
        for (let i = 0; i < n; i++) {
          const a = s0 + i * w + 0.45, c = s0 + (i + 1) * w - 0.45;
          K.ribbon(E, a, c, i === 2 || i === 3 ? 0.05 : 0.8, 3.9, { bay: 1.2, sill: HS.brick });
        }
        for (let i = 0; i <= n; i++) { const s = s0 + i * w; E.box(s - 0.45, s + 0.45, -0.3, 4.0, -0.2, 0.3, HS.brick); }
      }
    } else if (b.kind === 'stair' || b.kind === 'mid' || b.kind === 'pent') {
      if (b.kind === 'stair') for (const [r0, r1] of runsAt(b.h - 1.5)) if (r1 - r0 > 3) K.ribbon(E, (r0 + r1) / 2 - 0.7, (r0 + r1) / 2 + 0.7, 1.0, b.h - 1.8, { bay: 3 });
      if (b.kind === 'mid' && f !== 's') for (const [r0, r1] of runsAt(10)) if (r1 - r0 > 4) groups(E, [[r0, r1]], 7.4, 9.4, 4.2, 2.2);
    }
  });

  // ---- the round stair tower at the east end of the main bar, and the glass skylight monitor on the science wing
  {
    const [x, z] = at(125.7, 79);
    K.cyl(x, z, 3.7, 3.7, K.foot, 18.0, HS.brick, 16);
    K.cyl(x, z, 3.85, 3.85, 17.4, 18.25, HS.coping, 16);
    K.cyl(x, z, 3.6, 3.6, 18.25, 18.32, HS.roofDark, 16);
    for (let k = 0; k < 3; k++) K.cyl(x, z, 3.72, 3.72, 2 + k * 4.6, 3.6 + k * 4.6, HS.glass, 16, true, -1.2, 1.6);
  }
  {
    const [x, z] = at(32, 16.5);
    K.box(x, 7.6, z, 7, 1.7, 17, HS.glassUp, ry);
    K.box(x, 9.3, z, 7.4, 0.25, 17.4, HS.metal, ry);
    for (const dz of [-6, -2, 2, 6]) { const [px, pz] = at(32, 16.5 + dz); K.box(px, 7.6, pz, 7.05, 1.7, 0.18, HS.mullion, ry); }
  }

  // ---- the entrance canopy: beige ribbed metal fascia on brick piers, light soffit, over the lobby front
  {
    const c0 = 30, c1 = 82.5, s0 = 164.4, s1 = 171.6, yS = 4.05, yT = 5.7;
    const cr = R(c0, c1, s0 - 0.4, s1);
    K.prism(cr, yS, yT, HS.metal);
    { const [x, z] = at((c0 + c1) / 2, (s0 - 0.4 + s1) / 2); K.box(x, yS - 0.08, z, c1 - c0 - 0.1, 0.06, s1 - s0 + 0.3, HS.soffit, ry); }
    const caps = K.edges(cr);
    for (const e of caps) { const n = Math.round(e.len / 0.9); for (let i = 1; i < n; i++) { const s = e.len * i / n; e.plane(s - 0.04, s + 0.04, yS + 0.05, yT - 0.05, 0.015, '#b3a687'); } }
    for (let t = c0 + 1.2; t <= c1 - 0.8; t += 7.4) { const [x, z] = at(t, s1 - 0.7); K.box(x, K.foot, z, 0.9, yS - K.foot, 0.9, HS.brick, ry); }
    // ramp wall (white concrete) in front of the east block, and the steps up to the doors
    { const [x, z] = at(86, 161.6); K.box(x, K.foot, z, 16, 1.25 - K.foot, 0.35, '#e9e8e3', ry); }
    { const [x, z] = at(61, 165.5); K.box(x, K.foot, z, 12, 0.3 - K.foot, 2.2, HS.conc, ry); }
  }

  // ---- rooftop units (from the orthophoto: a scatter of boxes on every roof)
  const units = [[14, 60, 15.2], [30, 78, 15.2], [52, 52, 15.2], [66, 78, 15.2], [95, 60, 15.2], [104, 75, 15.2], [122, 60, 15.2],
    [12, 112, 15.2], [28, 125, 15.2], [14, 140, 15.2], [30, 150, 15.2], [48, 105, 11], [72, 110, 11], [46, 140, 11], [74, 148, 11],
    [90, 105, 12.2], [122, 110, 12.2], [126, 135, 12.2], [70, 12, 7.3], [84, 20, 7.3], [98, 12, 7.3], [24, 30, 7.6], [42, 6, 7.6]];
  for (const [t, s, y] of units) { const [x, z] = at(t, s); K.rtu(x, z, y + 0.05, 2.6, 1.7, 1.25, ry); }

  // ---- site: the flagpole on the brick plaza in the island south of the front drive
  K.flagpole(527, -3477, 12.5);
  return K.mesh();
}

// The football stadium west of the school: home grandstand (aluminium, press box at its north end), visitors'
// bleachers, four light poles, the scoreboard, and the baseball dugouts to the north-west. Keyed by the grandstand's
// CT footprint ct23/724637/0 (19 x 43 m, 5.5-5.7 m, measured; OSM w919000394 "toilets" for the same footprint).
export function hallStadium(ctx) {
  const K = makeHS(ctx), F = K.frame(O, DEG), u = F.u, ry = -DEG * Math.PI / 180;
  const box = (x, z, w, h, d, y, col) => K.box(x, y, z, w, h, d, col, ry);   // w along t, d along s
  // home stands: seats rise to the west (away from the field), 30 m long, 13.5 m deep
  K.bleachers([235.1, -3377.8], [-u[0], -u[1]], 30, 13.5, 5.0, { rows: 18 });
  // walkway in front of the stands
  { const g = K.gy(237.5, -3378); box(237.5, -3378.3, 4.2, 0.25, 30, g - 0.2, HS.conc); }
  // press box at the north-west corner: two storeys, a glass band facing the field
  {
    const [x, z] = [223.6, -3395.3], g = K.gy(x, z), [t, sc] = F.ts(x, z);
    box(x, z, 6.6, 5.7, 9, g - 0.4, HS.panel);
    box(x, z, 7.0, 0.3, 9.4, g + 5.3, HS.roofDark);
    for (const e of K.edges(F.rect(t - 3.3, t + 3.3, sc - 4.5, sc + 4.5))) {
      const dt = e.nx * u[0] + e.nz * u[1];
      if (dt > 0.7) { e.plane(0.4, e.len - 0.4, g + 3.7, g + 4.9, 0.03, HS.glass); e.box(0.3, e.len - 0.3, g + 3.55, g + 3.7, -0.1, 0.15, HS.white); }
      else if (Math.abs(dt) < 0.3) e.plane(e.len / 2 - 0.5, e.len / 2 + 0.5, g, g + 2.2, 0.03, HS.door);
    }
  }
  // the deck at the north end of the stands with its camera booth, and the shed at the south end
  { const [x, z] = [229.9, -3395.4], g = K.gy(x, z); box(x, z, 7, 0.3, 5, g + 4.6, HS.aluDark); for (const [a, b] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) { const [px, pz] = [x + u[0] * a - u[1] * b, z + u[1] * a + u[0] * b]; box(px, pz, 0.25, 4.6, 0.25, g, HS.steel); } box(x + 0.5, z, 4.2, 2.2, 2.5, g + 4.9, HS.panel); box(x + 0.5, z, 4.5, 0.2, 2.8, g + 7.1, HS.roofDark); }
  { const [x, z] = [230.6, -3359.3], g = K.gy(x, z); box(x, z, 5.8, 3.0, 6.8, g - 0.3, HS.panel); box(x, z, 6.1, 0.2, 7.1, g + 2.7, HS.roofDark); }
  // visitors' bleachers across the field, rising east
  K.bleachers([328.8, -3399.1], [u[0], u[1]], 24, 9.5, 3.4, { rows: 12 });
  // light poles, aimed at the middle of the field
  const mid = [284, -3393];
  for (const [x, z] of [[227, -3412], [240, -3350], [323, -3436], [338, -3366]]) K.lightPole(x, z, 24, mid);
  K.scoreboard(329.5, -3318, mid, { W: 8.5, H: 3.2, top: 8.5, head: 'HALL', headCol: HS.blue });
  // team benches along the west sideline
  for (const [x, z] of [[248.5, -3402], [254.3, -3372.5]]) { const g = K.gy(x, z); box(x, z, 0.6, 0.45, 12, g, HS.alu); box(x - u[0] * 0.3, z - u[1] * 0.3, 0.08, 0.4, 12, g + 0.45, HS.alu); }
  // dugouts at the eastern baseball diamond (home plate ~149, -3484.5)
  K.dugout(131.8, -3486, [0.95, 0.3], 9);
  K.dugout(161, -3474, [-0.35, -0.94], 9);
  return K.mesh();
}
