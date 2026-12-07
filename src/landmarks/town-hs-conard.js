// landmarks/town-hs-conard.js: Conard High School, 110 Beechwood Rd (town route).
//
// Sources: OSM (school area w43439080, building r2201608, entrances incl. the main door node, pitches, track
// r7311700, the Beechwood Rd driveways); the CT 2023 3D Buildings roof mesh sampled over footprint ct23/856452/0
// (heights below); CT ECO 2023 orthoimagery (roof layout and colours: white membrane with solar arrays on the 1957
// classroom cross and the gym, dark gravel on the low southern blocks, the brown metal hip roof of the entry pavilion,
// the curved walk canopy and the brown entrance canopy at the drop-off loop, the stadium); We-Ha's "From the West
// Hartford Archives: Conard High School" (Richard Butterfield's 1957 building: a three-storey curtain-wall classroom
// bar, white end walls, ribbed gym boxes; 1998 renovation added the larger entrance, a math wing, library and gym)
// and its 2015 photo of the brick sign on Beechwood Rd (red brick, cast-stone cap, red "CONARD High School" panel).
// Google Street View (Sep 2024, Beechwood Rd and Berkshire Rd) and the Google Maps satellite view, used as visual
// reference only (at the user's request, 2026-12-06): low red brick; the long white-panel gym wall with a red stripe
// seen from the east lot; tall poles with red banners on the Beechwood Rd entrance drive; the chain-link fence and
// gate to the red track; solar arrays on the classroom cross and the gym; CONARD / CHIEFTAINS end-zone lettering and
// a red C at midfield. No close view of the facades was available, so the window rhythm of the 1998 parts and the
// entrance details (MAIN ENTRANCE on the canopy fascia, storefront doors, site furniture) are a best guess.
//
// Grid turned 2 degrees; t east, s south, origin at the footprint's north-west corner. Parts (t, s m, roof m):
//   classroom bar 44-66 x 0-103, 15.2 | west arm 0-44 x 45-67, 12.2 | east arm 66-102 x 44-67, 12.2 | plant 102-118 x
//   40-57, 9.2 | east block 94-119 x 57-108, 8.2 | link 45-73 x 103-121, 7.2 | south-west block 2-60 x 121-159, 7.2
//   (courtyard) | gym 60-174 x 99-160, 12.2 | south blocks 10-131 x 159-215, 6.2-7.5 | entry pavilion 53-63 x 173-186
import { makeHS, HS } from './town-hs-kit.js';

const O = [354.207, 2768.380], DEG = -2;
// parked cars [x, z, heading] and lot lights [x, z]: stall rows 6 m either side of the OSM lot aisles, kept where the
// whole car sits on a 2023-orthophoto lot and off buildings and drives; ~42% of the stalls taken (generated offline)
const CARS = [431.1,2757.5,0.04,354.1,2797.9,-3.03,356.8,2797.6,-3.03,359.6,2797.4,-3.03,367.8,2796.5,-3.03,335.9,2819.6,1.88,336.7,2822.2,1.88,338.4,2827.5,1.88,339.2,2830.1,1.88,340,2832.7,1.88,340.9,2835.4,1.88,348.3,2859,1.88,352.5,2872.1,1.88,353.3,2874.7,1.88,354.1,2877.3,1.88,315.4,2794.4,-1.26,317,2799.6,-1.26,318.7,2804.9,-1.26,321.2,2812.7,-1.26,322,2815.4,-1.26,325.3,2825.9,-1.26,326.1,2828.5,-1.26,328.6,2836.3,-1.26,329.4,2839,-1.26,330.3,2841.6,-1.26,332.7,2849.5,-1.26,333.6,2852.1,-1.26,334.4,2854.7,-1.26,335.2,2857.3,-1.26,336.9,2862.6,-1.26,339.4,2870.4,-1.26,341,2875.7,-1.26,338,2890.1,1.89,326.6,2893.8,-1.25,333.4,2914.7,-1.25,336,2922.6,-1.25,308,2795.2,1.88,308.8,2797.8,1.88,311.3,2805.6,1.88,312.9,2810.9,1.88,313.8,2813.5,1.88,315.4,2818.8,1.88,316.3,2821.4,1.88,317.1,2824,1.88,317.9,2826.6,1.88,319.6,2831.9,1.88,321.2,2837.1,1.88,326.2,2852.8,1.88,327,2855.5,1.88,329.5,2863.3,1.88,330.3,2866,1.88,332.8,2873.8,1.88,300.7,2811.9,-1.26,301.5,2814.5,-1.26,303.2,2819.7,-1.26,304.8,2825,-1.26,307.3,2832.9,-1.26,308.1,2835.5,-1.26,309.8,2840.7,-1.26,310.6,2843.3,-1.26,313.9,2853.8,-1.26,315.6,2859.1,-1.26,316.4,2861.7,-1.26,317.2,2864.3,-1.26,318.9,2869.6,-1.26,319.7,2872.2,-1.26,320.5,2874.8,-1.26,322.2,2880.1,-1.26,323,2882.7,-1.26,293.1,2815.2,1.88,294,2817.9,1.88,294.8,2820.5,1.88,298.1,2831,1.88,301.5,2841.5,1.88,303.1,2846.7,1.88,309.8,2867.7,1.88,313.1,2878.2,1.88,317.3,2891.3,1.88,280,2813.6,-1.26,284.2,2826.7,-1.26,288.3,2839.8,-1.26,290,2845.1,-1.26,292.5,2853,-1.26,296.7,2866.1,-1.26,297.5,2868.7,-1.26,298.3,2871.3,-1.26,300,2876.5,-1.26,300.8,2879.2,-1.26,305,2892.3,-1.26,306.6,2897.5,-1.26,453.5,3010,1.88,455.2,3015.2,1.88,456,3017.8,1.88,461.1,3033.5,1.88,461.9,3036.1,1.88,463.6,3041.4,1.88,464.4,3044,1.88,465.3,3046.6,1.88,467.8,3054.5,1.88,471.2,3064.9,1.88,472,3067.6,1.88,473.7,3072.8,1.88,440.4,3008.4,-1.26,442.1,3013.6,-1.26,442.9,3016.3,-1.26,444.6,3021.5,-1.26,446.3,3026.7,-1.26,447.1,3029.3,-1.26,448,3032,-1.26,454.7,3052.9,-1.26,456.4,3058.1,-1.26,457.2,3060.8,-1.26,459.8,3068.6,-1.26,460.6,3071.2,-1.26,461.4,3073.9,-1.26,473.5,3007.6,1.85,475.8,3015.5,1.85,478.1,3023.4,1.85,481.1,3034,1.85,486.5,3052.5,1.85,490.4,3065.7,1.85,462.7,3013.6,-1.29,465,3021.5,-1.29,465.8,3024.1,-1.29,469.6,3037.3,-1.29,471.2,3042.6,-1.29,472.7,3047.9,-1.29,473.5,3050.5,-1.29,475,3055.8,-1.29,475.8,3058.5,-1.29,492.8,3004.7,1.88,493.7,3007.4,1.88,495.3,3012.6,1.88,500.3,3028.3,1.88,501.2,3030.9,1.88,503.7,3038.8,1.88,507.9,3051.9,1.88,511.2,3062.4,1.88,481.4,3008.4,-1.26,485.6,3021.5,-1.26,487.2,3026.7,-1.26,489.8,3034.6,-1.26,491.4,3039.8,-1.26,495.6,3052.9,-1.26,496.4,3055.6,-1.26,499,3063.4,-1.26,510.1,2999.4,1.89,511,3002,1.89,511.9,3004.6,1.89,513.6,3009.9,1.89,514.5,3012.5,1.89,516.2,3017.7,1.89,518,3022.9,1.89,519.7,3028.1,1.89,520.6,3030.7,1.89,523.2,3038.6,1.89,524,3041.2,1.89,525.8,3046.4,1.89,526.7,3049,1.89,501.4,3011.1,-1.25,504.8,3021.5,-1.25,505.7,3024.1,-1.25,507.4,3029.3,-1.25,510.1,3037.1,-1.25,510.9,3039.7,-1.25,512.7,3045,-1.25,513.5,3047.6,-1.25,517,3058,-1.25,517.9,3060.6,-1.25,520.7,3005.9,-1.23,521.6,3008.5,-1.23,525.3,3018.9,-1.23,529.8,3031.9,-1.23,530.7,3034.5,-1.23,531.6,3037,-1.23,532.5,3039.6,-1.23,536.2,3050,-1.23,537.1,3052.6,-1.23,433.6,3012.4,1.9,437.2,3022.8,1.9,438.1,3025.4,1.9,423.2,3018.9,-1.24,435.7,3055.3,-1.24,438.4,3063.1,-1.24,441.1,3070.9,-1.24,442,3073.5,-1.24,442.9,3076.1,-1.24,444.7,3081.3,-1.24,467.7,2771.3,1.89,472.1,2784.3,1.89,459,2782.9,-1.25];
const LIGHTS = [438.3,2760.3,341.7,2828.1,351.4,2858.6,314.9,2803,324.6,2833.5,334.2,2864,327.1,2905.1,296.9,2810,306.6,2840.5,316.2,2871,278,2817,287.6,2847.5,297.3,2878,457.2,3011.5,467,3042,476.7,3072.5,440,3017,449.8,3047.5,459.6,3078,477.8,3011.9,486.8,3042.6,498.1,3011.6,507.9,3042,517.3,3011.4,527.4,3041.7,419.4,3017.1,429.8,3047.4,440.2,3077.6,472.3,2775.4];
const C = { brick: '#8e4535', spandrel: '#d8d3c6', endWall: '#e9e5dc', roofWhite: '#e4e3de' };
// brick tones: the 1957 parts a little darker than the 1998 additions
const TONE = { bar: '#8a4434', arm: '#8a4434', low: '#8e4636', south: '#954b39', shaft: '#954b39', plant: '#8a4434', gym: '#8e4535', glass: '#8e4535' };

export function* conardMain(ctx) {   // (a generator: yields between massing blocks)
  const K = makeHS(ctx, { fast: true }), F = K.frame(O, DEG), R = F.rect, at = F.xz;
  const ry = -DEG * Math.PI / 180;
  const B = (t0, t1, s0, s1, h, kind, opts = {}) => { const b = K.block(R(t0, t1, s0, s1), h, { wall: TONE[kind] ?? C.brick, ...opts }); b.kind = kind; b.tr = [t0, t1, s0, s1]; return b; };
  const white = { roof: C.roofWhite }, dark = { roof: HS.roofDark }, grey = { roof: HS.roofGravel };
  B(43.6, 66, 0, 103, 15.2, 'bar', white);
  B(0, 43.8, 45.5, 67.3, 12.2, 'arm', white);
  B(66, 102.4, 44.2, 67, 12.2, 'arm', white);
  B(102.4, 117.5, 40.5, 56.7, 9.2, 'plant', dark);
  B(94.3, 118.6, 56.7, 108.4, 8.2, 'low', dark);
  B(45.2, 73.2, 103, 121.3, 7.2, 'low', dark);
  // south-west block round its small courtyard
  B(2.3, 41.5, 121.3, 159, 7.2, 'low', grey);
  B(41.5, 60.3, 121.3, 135.8, 7.2, 'low', grey);
  B(41.5, 60.3, 148.2, 159, 7.2, 'low', grey);
  B(53.9, 60.3, 135.8, 148.2, 7.2, 'low', grey);
  // gym block and its low aisles
  B(118.6, 172.4, 99.4, 159.7, 12.2, 'gym', white);
  B(60.3, 118.6, 130.5, 159.7, 12.2, 'gym', white);
  B(60.3, 118.6, 108.4, 130.5, 6.2, 'low', dark);
  B(172.4, 179.5, 118.4, 166.8, 6.5, 'low', white);
  // south blocks (library / offices / music, 1998), round a light well
  B(10, 41, 159, 192.8, 7.2, 'south', dark);
  B(41, 56.2, 159, 186.2, 7.2, 'south', dark);
  B(9, 13, 187, 195, 9, 'shaft', dark); B(23, 27, 187, 195, 9, 'shaft', dark); B(36, 40, 187, 195, 9, 'shaft', dark);
  B(69, 80.4, 159.7, 204.6, 6.2, 'south', dark);
  B(80.4, 87.9, 159.7, 170.9, 6.2, 'south', dark);
  B(80.4, 87.9, 199.5, 204.6, 6.2, 'south', dark);
  B(87.9, 106.7, 159.7, 204.6, 6.2, 'south', dark);
  B(106.7, 115.3, 159.7, 215, 7.5, 'south', dark);
  B(115.3, 131.2, 178, 215, 7.5, 'south', dark);
  B(114, 131.2, 177, 188.5, 8.5, 'south', dark);
  B(62.4, 69, 159.7, 202, 5.4, 'glass', dark);          // glazed entry hall running south to the loop

  const facing = E => {
    const dt = E.nx * F.u[0] + E.nz * F.u[1], ds = E.nx * F.v[0] + E.nz * F.v[1];
    return Math.abs(dt) > Math.abs(ds) ? (dt > 0 ? 'e' : 'w') : (ds > 0 ? 's' : 'n');
  };
  const soldier = '#6e3328', mull = '#4a4c4e', doorRed = '#6b2a27';
  const base = (E, r0, r1) => K.band(E, r0, r1, K.foot, 0.45 - K.foot, HS.conc, 0.07);
  // the 1957 curtain wall per floor: a light spandrel panel under a continuous window, mullions running over both
  const curtain = (E, runs, y0, y1) => {
    for (const [r0, r1] of runs) {
      if (r1 - r0 < 2) continue;
      const a = r0 + 0.5, c = r1 - 0.5, n = Math.max(1, Math.round((c - a) / 1.4)), pw = (c - a) / n;
      E.box(r0 + 0.3, r1 - 0.3, y0 - 1.0, y0 - 0.1, -0.1, 0.06, C.spandrel);
      for (let i = 0; i <= n; i++) { const s = a + i * pw; E.plane(s - 0.04, s + 0.04, y0 - 1.0, y0, 0.11, mull); }
      K.winUnit(E, a, c, y0, y1, { bay: 1.4, tr: 0.7, rev: 0, lintel: null, sill: null, frame: mull, vent: 4, blinds: 0.35, flat: true });
      E.box(r0 + 0.3, r1 - 0.3, y1, y1 + 0.12, -0.1, 0.16, mull);
    }
  };
  // ribbon window groups between brick piers, as window units with soldier heads and precast sills
  const groups = (E, b, runs, y0, y1, grp = 5, gap = 1.4) => {
    for (const [r0, r1] of runs) {
      if (r1 - r0 < 3) continue;
      const n = Math.max(1, Math.round((r1 - r0 - gap) / (grp + gap))), w = (r1 - r0 - gap) / n;
      for (let i = 0; i < n; i++) K.winUnit(E, r0 + gap + i * w, r0 + (i + 1) * w, y0, y1, { bay: 1.6, tr: 0.7, wall: b.opts.wall ?? C.brick, lintel: soldier, vent: 3, flat: true });
    }
  };
  // white enamel panel cladding with joints (the 1957 end walls; the gym walls, with the red stripe)
  // holes: [s0, s1, yTop] openings cut out of the cladding from y0 up (doors, louvres), so what sits in them is clear of it
  const panels = (E, r0, r1, y0, y1, { stripe = null, floors = [], holes = [] } = {}) => {
    if (r1 - r0 < 1) return;
    if (holes.length) {
      const yt = Math.min(y1, Math.max(...holes.map(h => h[2])));
      let s = r0;
      for (const [a, c] of [...holes].sort((p, q) => p[0] - q[0])) { if (a - s > 0.2) panels(E, s, a, y0, yt, { floors }); s = Math.max(s, c); }
      if (r1 - s > 0.2) panels(E, s, r1, y0, yt, { floors });
      return panels(E, r0, r1, yt, y1, { stripe, floors });
    }
    E.box(r0, r1, y0, y1, -0.1, 0.06, C.endWall);
    for (let s = r0 + 1.5; s < r1 - 0.3; s += 1.5) E.plane(s - 0.03, s + 0.03, y0 + 0.05, y1 - 0.05, 0.11, '#c9c4b9');
    for (const y of floors) E.plane(r0 + 0.05, r1 - 0.05, y - 0.03, y + 0.03, 0.11, '#c9c4b9');
    if (stripe) E.box(r0 - 0.02, r1 + 0.02, stripe[0], stripe[1], -0.1, 0.16, stripe[2]);
  };
  yield* K.buildBlocksSteps((E, b, runsAt) => {
    const f = facing(E), top = b.h - (b.opts.copH ?? 0.75);
    if (b.kind !== 'glass') for (const [r0, r1] of runsAt(0.45)) base(E, r0, r1);
    if (b.kind === 'bar' || b.kind === 'arm') {
      // long sides: curtain-wall ribbons; the short ends: white panel walls with an exit door, as in the 1957 photos
      const ends = b.kind === 'bar' ? (f === 'n' || f === 's') : (f === 'e' || f === 'w');
      if (ends) {
        const fl = b.kind === 'bar' ? [4.4, 8.8] : [5.0];
        const dr = runsAt(1).filter(([r0, r1]) => r1 - r0 > 6).map(([r0, r1]) => (r0 + r1) / 2);
        for (const [r0, r1] of runsAt(b.h - 1)) panels(E, r0 + 0.2, r1 - 0.2, 0.9, top - 0.05, { floors: fl, holes: dr.filter(c => c > r0 && c < r1).map(c => [c - 1.5, c + 1.5, 3.05]) });
        for (const c of dr) K.entrance(E, c, 1.9, 2.4, { portal: C.brick, head: HS.conc, depth: 0.45, solid: doorRed });
        return;
      }
      const fl = b.kind === 'bar' ? [[1.3, 3.4], [5.6, 7.7], [9.9, 12.0]] : [[1.4, 3.6], [6.0, 8.6]];
      for (const [y0, y1] of fl) curtain(E, runsAt(y1), y0, y1);
      for (const [r0, r1] of runsAt(1)) if (r1 - r0 > 20) K.wallPack(E, (r0 + r1) / 2, 3.6);
    } else if (b.kind === 'low' || b.kind === 'south') {
      groups(E, b, runsAt(3.0), 1.1, 2.9);
      for (const [r0, r1] of runsAt(3.0)) { K.band(E, r0, r1, 3.15, 0.25, soldier, 0.06); if (r1 - r0 > 10) { K.downspout(E, r0 + 0.5, top); K.downspout(E, r1 - 0.5, top); K.wallPack(E, r0 + 2.4, 3.6); } }
      for (const [r0, r1] of runsAt(1)) if (r1 - r0 > 25) { const c = r0 + (r1 - r0) * 0.62; K.entrance(E, c, 1.9, 2.4, { portal: C.brick, head: HS.conc, depth: 0.45, solid: doorRed }); }
    } else if (b.kind === 'gym') {
      // the gym walls: white panels with a red stripe (Street View from the east lot), high windows over the stripe
      // the cladding is cut round the window band, the door and the louvre so they sit on the wall, clear of it
      const dr = runsAt(1).filter(([r0, r1]) => r1 - r0 > 8).map(([r0, r1]) => (r0 + r1) / 2);
      const wr = runsAt(10.6).filter(([r0, r1]) => r1 - r0 > 6);
      for (const [r0, r1] of runsAt(b.h - 1)) {
        const holes = dr.filter(c => c > r0 && c < r1).flatMap(c => [[c - 1.5, c + 1.5, 3.05], [c + 3.9, c + 6.5, 3.05]]);
        panels(E, r0, r1, K.foot + 0.3, 8.85, { stripe: [7.4, 8.1, HS.red], holes });
        const w = wr.find(([a, c]) => a < r1 && c > r0);
        if (w) {
          // panels in the gaps between the window groups too (groups() lays n groups, each after a 2 m gap, and a last gap)
          const R0 = w[0] + 1, R1 = w[1] - 1, n = Math.max(1, Math.round((R1 - R0 - 2) / 9)), gw = (R1 - R0 - 2) / n;
          panels(E, r0, R0 - 0.15, 8.85, 10.75); panels(E, R1 + 0.15, r1, 8.85, 10.75);
          for (let i = 0; i <= n; i++) { const g0 = R0 + i * gw; if (i < n || R1 - g0 > 1.5) panels(E, g0 + 0.25, g0 + 1.75, 8.85, 10.75); }
        } else panels(E, r0, r1, 8.85, 10.75);
        panels(E, r0, r1, 10.75, top - 0.05);
        if (r1 - r0 > 8) { K.downspout(E, r0 + 0.6, top); K.downspout(E, r1 - 0.6, top); }
      }
      for (const [r0, r1] of wr) groups(E, { ...b, opts: { ...b.opts, wall: C.endWall } }, [[r0 + 1, r1 - 1]], 9.0, 10.6, 7, 2);
      for (const c of dr) { K.entrance(E, c, 1.9, 2.4, { portal: '#d9d4c8', head: HS.conc, depth: 0.4, solid: doorRed }); K.louvre(E, c + 4, c + 6.4, 1.0, 2.6); }
    } else if (b.kind === 'plant') {
      for (const [r0, r1] of runsAt(8)) if (r1 - r0 > 3) E.bays(r0 + 0.8, r1 - 0.8, 3.6, c => K.louvre(E, c - 1.5, c + 1.5, 5.3, 7.7));
      for (const [r0, r1] of runsAt(1)) if (r1 - r0 > 6) K.entrance(E, (r0 + r1) / 2, 1.9, 2.6, { portal: C.brick, depth: 0.35, solid: '#7b7d80', lamp: true });
    } else if (b.kind === 'glass') {
      for (const [r0, r1] of runsAt(4.6)) K.winUnit(E, r0 + 0.2, r1 - 0.2, 0.2, 4.6, { bay: 1.5, tr: 0.8, rev: 0, lintel: null, sill: HS.conc, frame: '#9da2a7', blinds: 0.05 });
    } else if (b.kind === 'shaft') {
      for (const [r0, r1] of runsAt(8)) if (r1 - r0 > 2) K.louvre(E, (r0 + r1) / 2 - 0.9, (r0 + r1) / 2 + 0.9, 6.6, 8.0);
    }
  });

  // solar arrays on the white roofs (dark panels in rows on low racks, tilted a little)
  const SOLAR = [[47, 63, 4, 30, 15.2], [47, 63, 38, 60, 15.2], [47, 63, 70, 96, 15.2], [8, 22, 50, 62, 12.2], [70, 98, 49, 62, 12.2], [68, 112, 136, 156, 12.2], [122, 168, 104, 156, 12.2]];
  const solar = (t0, t1, s0, s1, y) => {
    for (let s = s0; s < s1 - 1.6; s += 2.4) {
      const [x, z] = at((t0 + t1) / 2, s + 0.8);
      K.add(new ctx.THREE.BoxGeometry(t1 - t0, 0.06, 1.7).rotateX(-0.18).rotateY(ry).translate(x, y + 0.5, z), HS.solar);
      K.add(new ctx.THREE.BoxGeometry(t1 - t0, 0.04, 1.74).rotateX(-0.18).rotateY(ry).translate(x, y + 0.455, z), '#9a9ea3');
      for (const t of [t0 + 0.5, t1 - 0.5]) { const [px, pz] = at(t, s + 0.8); K.box(px, y, pz, 0.1, 0.42, 1.2, '#8d9196', ry); }
    }
  };
  for (const [t0, t1, s0, s1, y] of SOLAR) solar(t0, t1, s0, s1, y);
  // cooling units on the plant room, rooftop units on the low blocks, then fans, hatches and stacks everywhere
  for (const [t, s] of [[106, 44], [106, 50], [113, 44], [113, 50]]) { const [x, z] = at(t, s); K.rtu2(x, z, 9.25, ry, { w: 2.4, d: 2.4, h: 1.6, duct: false }); }
  for (const [t, s, y] of [[100, 70, 8.2], [110, 90, 8.2], [20, 130, 7.2], [30, 150, 7.2], [20, 175, 7.2], [95, 180, 6.2], [72, 115, 6.2], [125, 200, 7.5], [80, 125, 6.2]]) { const [x, z] = at(t, s); K.rtu2(x, z, y + 0.05, ry); }
  K.blocks.forEach((b, i) => { if (b.kind !== 'shaft' && b.kind !== 'glass') K.roofScatter(F, b, b.tr, { units: 0, seed: i + 11, keep: SOLAR.map(q => q.slice(0, 4)) }); });
  { const [x0, z0] = at(100, 70), [x1, z1] = at(100, 90), [x2, z2] = at(110, 90); K.duct(x0, z0 + 0, x1, z1, 8.25); K.duct(x1, z1, x2, z2, 8.25); }

  // the entry pavilion: brick walls under a brown standing-seam hip roof, storefront glass on its south and west faces
  {
    const r = R(52.6, 62.4, 173, 185.6);
    K.prism(r, K.foot, 5.6, C.brick);
    K.hip(K.insetRing(r, -0.5), 5.6, 8.4, 4.4, HS.brownMetal);
    for (const e of K.edges(K.insetRing(r, -0.5))) { const n = Math.round(e.len / 0.6); for (let i = 1; i < n; i++) { const s = e.len * i / n; e.box(s - 0.03, s + 0.03, 5.6, 5.75, -0.05, 0.08, '#5a3d30'); } }
    for (const e of K.edges(r)) { const f = facing(e); if (f === 's' || f === 'w') K.winUnit(e, 1, e.len - 1, 0.3, 4.6, { bay: 1.3, tr: 0.75, rev: 0, lintel: null, sill: HS.conc, frame: '#9da2a7', blinds: 0.1 }); else if (e.len > 6) panels(e, 1, e.len - 1, 0.5, 4.8); }
  }
  // the curved walk canopy from the entry hall round to the brown canopy at the drop-off
  {
    const c = [84, 192], rad = 11.5, n = 8;
    for (let i = 0; i < n; i++) {
      const th = Math.PI - (i + 0.5) / n * Math.PI / 2, len = 2 * rad * Math.sin(Math.PI / 4 / n) + 0.2;
      const [x, z] = at(c[0] + rad * Math.cos(th), c[1] + rad * Math.sin(th));
      const yaw = ry - Math.atan2(Math.cos(th), -Math.sin(th));
      K.box(x, 3.6, z, len, 0.35, 2.6, '#55585c', yaw);
      K.box(x, 3.52, z, len, 0.06, 2.4, HS.soffit, yaw);
      if (i % 2 === 0) K.box(x, K.foot, z, 0.22, 3.6 - K.foot, 0.22, HS.steel, yaw);
    }
  }
  // the main entrance at the loop: the brown canopy on four posts with MAIN ENTRANCE on its fascia, downlights,
  // a storefront with two pairs of doors under it, and the name on the wall beside it
  {
    const [x, z] = at(83.1, 208);
    K.box(x, 4.2, z, 12.6, 0.8, 6.6, HS.brownMetal, ry);
    K.box(x, 4.12, z, 12.4, 0.08, 6.4, HS.soffit, ry);
    for (let dt = -4.5; dt <= 4.5; dt += 3) for (const ds of [-1.5, 1.5]) { const [px, pz] = at(83.1 + dt, 208 + ds); K.box(px, 4.06, pz, 0.4, 0.06, 0.4, '#fff1cf', ry); }
    for (const [dt, ds] of [[-5.8, 2.9], [5.8, 2.9], [-5.8, -2.9], [5.8, -2.9]]) { const [px, pz] = at(83.1 + dt, 208 + ds); K.cyl(px, pz, 0.2, 0.2, K.foot, 4.2, HS.white, 10); K.cyl(px, pz, 0.32, 0.32, K.foot, 0.5, HS.conc, 10); }
    const fe = K.edges(R(76.8, 89.4, 204.7, 211.3)).find(e => facing(e) === 's');
    if (fe) K.letters(fe, 'MAIN ENTRANCE', fe.len / 2, 4.42, 0.34, HS.white, 0.03, 0.065);
    const de = K.edges(R(80.4, 87.9, 199.5, 204.6)).find(e => facing(e) === 's');
    if (de) { K.entrance(de, de.len / 2, 5.6, 3.2, { portal: null, pairs: 2, frame: '#b9bcc0', landing: true, lamp: false, plate: false, tr: 0.72 }); K.wallPack(de, 0.6, 3.6); }
    const e = K.edges(R(87.9, 106.7, 159.7, 204.6)).find(e => facing(e) === 's');
    if (e) K.letters(e, 'CONARD HIGH SCHOOL', e.len / 2, 4.3, 0.55, HS.white, 0.03, 0.09);
    // benches, planters, bins, bike rack and bollards round the doors
    for (const t of [74.5, 92]) { const [px, pz] = at(t, 207); K.planter(px, pz, ry, 2.0, 1.0); }
    for (const t of [78, 88.2]) { const [px, pz] = at(t, 212.4); K.bench(px, pz, ry, 1.8); }
    for (const t of [76, 90.2]) { const [px, pz] = at(t, 205.6); K.trashCan(px, pz, '#7a2a26'); }
    { const [px, pz] = at(96.5, 209); K.bikeRack(px, pz, ry + Math.PI / 2, 6, 2); }
    for (let t = 74; t <= 92; t += 2.25) { const [px, pz] = at(t, 214.6); K.bollard(px, pz, '#c9c4b6'); }
  }
  // the brick sign on Beechwood Rd by the main drive (We-Ha 2015 photo): brick, cast-stone cap, red panel with the
  // name on both faces
  {
    const x = 471, z = 3109, g = K.gy(x, z), yaw = 0.32;
    K.box(x, g - 0.3, z, 4.6, 1.9, 0.6, C.brick, yaw);
    K.box(x, g + 1.6, z, 4.9, 0.18, 0.75, '#c8bfae', yaw);
    for (const sd of [1, -1]) {
      const g2 = new ctx.THREE.PlaneGeometry(3.6, 0.85).rotateY(sd > 0 ? 0 : Math.PI).translate(0, 0, sd * 0.31).rotateY(yaw).translate(x, g + 0.95, z);
      K.add(g2, HS.red);
      const n = [Math.sin(yaw) * sd, Math.cos(yaw) * sd], rr = [n[1], -n[0]];
      const fr = { ux: -rr[0], uz: -rr[1], nx: n[0], nz: n[1], ax: x + n[0] * 0.31, az: z + n[1] * 0.31 };
      K.letters(fr, 'CONARD', 0, g + 1.0, 0.36, HS.white, 0.02, 0.06);
      K.letters(fr, 'HIGH SCHOOL', 0, g + 0.62, 0.2, HS.white, 0.02, 0.04);
    }
    for (const dx of [-3, 3]) { const px = x + Math.cos(yaw) * dx, pz = z - Math.sin(yaw) * dx; K.planter(px, pz, -yaw + Math.PI / 2 + 1.25, 1.4, 0.8); }
  }
  // flagpole on the drop-off loop island (position a guess), with a low wall round it
  K.flagpole(...at(60, 213), 11);
  { const [x, z] = at(60, 213), g = K.gy(x, z); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; K.box(x + Math.cos(a) * 2.4, g - 0.3, z + Math.sin(a) * 2.4, 1.3, 0.75, 0.4, '#bdb7aa', -a + Math.PI / 2); } }
  // the Beechwood Rd entrance drive: tall poles with red banners on both sides (Street View 2024)
  {
    const P = [[555, 3088], [546, 3060], [525, 3000]];
    for (let k = 0; k + 1 < P.length; k++) {
      const [a, b] = [P[k], P[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n2 = [-u2[1], u2[0]];
      for (let s = 8; s < L - 4; s += 16) for (const sd of [-1, 1]) {
        const x = a[0] + u2[0] * s + n2[0] * sd * 5.5, z = a[1] + u2[1] * s + n2[1] * sd * 5.5, g = K.gy(x, z);
        K.cyl(x, z, 0.08, 0.06, g - 0.3, g + 7.5, '#d9dade', 8); K.cyl(x, z, 0.25, 0.25, g - 0.3, g + 0.35, HS.conc, 8);
        const yaw = Math.atan2(n2[0] * sd, n2[1] * sd), ox = x + n2[0] * sd * 0.55, oz = z + n2[1] * sd * 0.55;
        K.box(ox, g + 5.2, oz, 0.04, 2.0, 0.9, HS.red, yaw); K.box(ox, g + 7.15, oz, 0.05, 0.05, 1.0, '#d9dade', yaw);
      }
    }
  }
  // the lots: pole lights and parked cars; three buses on the loop drive, nose west toward the entrance
  for (let i = 0; i < LIGHTS.length; i += 2) K.lotLight(LIGHTS[i], LIGHTS[i + 1], 9, ry, 2);
  for (let i = 0; i < CARS.length; i += 3) K.car(CARS[i], CARS[i + 1], CARS[i + 2], K.CAR_COLS[Math.floor(K.hash(CARS[i], CARS[i + 1]) * K.CAR_COLS.length)]);
  for (const x of [472, 485.5, 499]) K.schoolBus(x, 2988 - (x - 437) * 4 / 74 - 1.4, Math.atan2(-0.998, 0.054));
  yield 'lm-part';
  return K.mesh();
}

// The football stadium east of the school (Robert J. McKee Stadium), keyed by the press box footprint
// ct23/732630/0 (4 x 8 m, 5.7 m measured): red six-lane track round the OSM pitch (the 109.7 x 48.8 m field, so the
// standard 400 m loop), turf with CONARD and CHIEFTAINS end-zone lettering and a red C at midfield (satellite view),
// home stands west with the press box at their back, visitors' bleachers east, light poles, the scoreboard south of the
// track, and the chain-link fence with its gate along Beechwood Rd (Street View 2024).
export function conardStadium(ctx) {
  const K = makeHS(ctx, { fast: true }), F = K.frame([540, 2900], -1), u = F.u, ry = 1 * Math.PI / 180;
  const FF = K.fieldFrame([598.92, 2968.5], [0.0556, 0.9985]);
  K.stadiumPaint(FF, { trackCol: '#b5413a', ezCol: '#46823d', ezText: ['CONARD', 'CHIEFTAINS'], ezH: [5.2, 4.2], textCol: '#c0322c', logo: 'C', logoCol: '#c0322c', turf: '#46823d',
    stagger: [{ curve: -1, th: 0.05, dth: 0.13, len: 0.12, col: '#e9e6df' }] });
  const home = K.bleachers([553.3, 2970.4], [-u[0], -u[1]], 51, 12.6, 4.4, { rows: 17 });
  K.bleacherAisles(home, 51, 12.6, 4.4, 17, 10); K.bleacherBack(home, 51, 12.6, 4.4);
  {
    const [x, z] = [544, 2972], g = K.gy(x, z), [t, s] = F.ts(x, z);
    K.box(x, g - 0.4, z, 4, 6.1, 8, HS.panel, ry);
    K.box(x, g + 5.7, z, 5.0, 0.25, 9.0, HS.roofDark, ry);
    for (const e of K.edges(F.rect(t - 2, t + 2, s - 4, s + 4))) {
      const dt = e.nx * u[0] + e.nz * u[1];
      e.box(-0.3, e.len + 0.3, g + 5.25, g + 5.75, 0, 0.5, HS.red);
      if (dt > 0.7) { K.winUnit(e, 0.3, e.len - 0.3, g + 4.0, g + 5.1, { bay: 1.0, tr: 0, rev: 0, lintel: null, sill: HS.white, frame: HS.white, blinds: 0.2 }); K.letters(e, 'CONARD', e.len / 2, g + 3.1, 0.6, HS.red, 0.02, 0.1); }
      else if (dt < -0.7) K.entrance(e, e.len / 2, 1.0, 2.2, { portal: null, solid: HS.door, landing: false, lamp: true, plate: false, tr: 0.9 });
    }
  }
  const vis = K.bleachers([646.5, 2964], [u[0], u[1]], 30, 9.5, 3.4, { rows: 12 });
  K.bleacherAisles(vis, 30, 9.5, 3.4, 12, 10); K.bleacherBack(vis, 30, 9.5, 3.4);
  const mid = [597.6, 2967];
  for (const [x, z] of [[547, 2928], [547, 3002], [646, 2924], [646, 2997]]) K.lightPole(x, z, 24, mid);
  // the scoreboard beyond the south curve (it stood on the track before the track was drawn)
  { const [x, z] = FF.W(92, 2); K.scoreboard(x, z, [x - FF.A[0], z - FF.A[1]], { W: 8.5, H: 3.2, top: 8.5, head: 'CONARD', headCol: HS.red }); }
  for (const sd of [-1, 1]) for (const a of [-12, 0, 12]) { const [x, z] = FF.W(a, sd * 27.2), yaw = Math.atan2(FF.B[0] * sd, FF.B[1] * sd); K.bench(x, z, yaw + Math.PI, 5.5, '#c9cdd2'); }
  // chain-link fence along Beechwood Rd (7 m in from the road's centreline), a double gate to the track
  {
    const a = [552.8, 3081.3], b = [657.8, 3046.8], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], yaw = Math.atan2(-d[1], d[0]);
    const gate0 = 20, gate1 = 25;
    const seg = (s0, s1) => {
      const m = (s0 + s1) / 2, [x, z] = [a[0] + d[0] * m, a[1] + d[1] * m], g = K.gy(x, z);
      K.box(x, g + 1.78, z, s1 - s0, 0.05, 0.05, '#8e9298', yaw);
      for (let y = 0.15; y < 1.8; y += 0.22) K.box(x, g + y, z, s1 - s0, 0.012, 0.012, '#7d8187', yaw);
      for (let s = s0; s <= s1 + 0.01; s += 3) { const px = a[0] + d[0] * s, pz = a[1] + d[1] * s, gg = K.gy(px, pz); K.cyl(px, pz, 0.04, 0.04, gg - 0.2, gg + 1.85, '#8e9298', 6); }
    };
    seg(0, gate0); seg(gate1, L);
    for (const s of [gate0, gate1]) { const px = a[0] + d[0] * s, pz = a[1] + d[1] * s, gg = K.gy(px, pz); K.cyl(px, pz, 0.06, 0.06, gg - 0.2, gg + 1.95, '#8e9298', 6); }
    // the two gate leaves standing open toward the track
    for (const [s, sd] of [[gate0, 1], [gate1, -1]]) {
      const px = a[0] + d[0] * s, pz = a[1] + d[1] * s, n = [d[1], -d[0]], gg = K.gy(px, pz), ex = px + n[0] * 1.2, ez = pz + n[1] * 1.2, gyaw = Math.atan2(-n[1], n[0]);
      K.box(ex, gg + 1.75, ez, 2.4, 0.05, 0.05, '#8e9298', gyaw); K.box(ex, gg + 0.1, ez, 2.4, 0.05, 0.05, '#8e9298', gyaw);
      for (let y = 0.3; y < 1.7; y += 0.22) K.box(ex, gg + y, ez, 2.4, 0.012, 0.012, '#7d8187', gyaw);
      K.box(ex + n[0] * 1.2, gg + 0.1, ez + n[1] * 1.2, 0.05, 1.7, 0.05, '#8e9298', gyaw);
    }
    // the white notice board on the fence by the gate
    { const s = gate0 - 2.5, px = a[0] + d[0] * s, pz = a[1] + d[1] * s, gg = K.gy(px, pz), n = [-d[1], d[0]]; K.box(px + n[0] * 0.05, gg + 0.7, pz + n[1] * 0.05, 1.2, 0.9, 0.04, '#eeeeea', yaw); }
  }
  return K.mesh();
}

// The gabled team / concession house east of the track (OSM w167456373; CT 2023: eave 3.9 m, ridge 5.6 m, 33 deg).
export function conardTeamHouse(ctx) {
  const K = makeHS(ctx, { fast: true }), r = ctx.building.rings[0];
  let best = 0, bi = 0;
  for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > best) { best = l; bi = i; } }
  const p0 = r[bi], p1 = r[(bi + 1) % r.length], ul = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u = [(p1[0] - p0[0]) / ul, (p1[1] - p0[1]) / ul], v = [-u[1], u[0]];
  let s0 = 1e9, s1 = -1e9; for (const p of r) { const s = (p[0] - p0[0]) * v[0] + (p[1] - p0[1]) * v[1]; s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
  const W = s1 - s0, o = [p0[0] + v[0] * (s0 + W / 2), p0[1] + v[1] * (s0 + W / 2)];
  const ring = [[p0[0] + v[0] * s0, p0[1] + v[1] * s0], [p1[0] + v[0] * s0, p1[1] + v[1] * s0], [p1[0] + v[0] * s1, p1[1] + v[1] * s1], [p0[0] + v[0] * s1, p0[1] + v[1] * s1]];
  const rr = K.pos(ring);
  K.prism(rr, K.foot, 3.9, '#8f5444');
  K.gable(o, u, v, ul, W, 3.9, 5.6, '#6f7a86', '#8f5444', 0.4);
  for (const e of K.edges(rr)) if (e.len > 8) { e.plane(e.len / 2 - 0.55, e.len / 2 + 0.55, 0, 2.2, 0.03, HS.door); K.punched(e, 1, e.len / 2 - 1.5, 1.2, 2.3, { bay: 3, w: 1.2 }); K.punched(e, e.len / 2 + 1.5, e.len - 1, 1.2, 2.3, { bay: 3, w: 1.2 }); }
  return K.mesh();
}

// Baseball dugouts at the diamond north of the stadium (CT 2023 footprints, 3.0-3.1 m): facing the field.
const dugoutAt = facing => ctx => {
  const K = makeHS(ctx, { fast: true }), [x0, z0, x1, z1] = ctx.building.box, L = Math.max(x1 - x0, z1 - z0);
  K.dugout((x0 + x1) / 2, (z0 + z1) / 2, facing, Math.max(6, L - 0.5), 2.6, { roof: HS.green });
  return K.mesh();
};
export const conardDugout1B = dugoutAt([0.1, -1]);   // ct23/732563/0, along the first-base line
export const conardDugout3B = dugoutAt([1, 0.1]);    // ct23/732554/0, along the third-base line

export const PROBE = [['x+000_z+002', 'ct23/856452/0', 'conardMain'], ['x+000_z+002', 'ct23/732630/0', 'conardStadium'],
  ['x+000_z+002', 'w167456373', 'conardTeamHouse'], ['x+000_z+002', 'ct23/732563/0', 'conardDugout1B'], ['x+000_z+002', 'ct23/732554/0', 'conardDugout3B']];
