// landmarks/town-troutbrook-farmeast.js: the Farmington Ave buildings between the Armory block and Quaker Lane
// (Center x 720-1060) that the Center's generic builder used to draw, plus two strays inside the Center bbox: the 1958
// office on the Boulevard and the Fernleigh Lawn Bowling Club's clubhouse. Keyed by Center OSM ids; rings in the
// Center frame on both routes. Builders take positions from their own rings (fitted frames, edges); the two that need
// fixed points (Butterfly's roof split, the AAA penthouse) go through K.anchor() with the ring's Center bbox centre.
//
// Sources: data/weha.json footprints; CT 3D Buildings 2023 (heights, eaves, roof shape) and the CT ECO 2023 DSM / DEM
// read per 1 m cell (roof plans: Butterfly's hip and dormer row, the AAA penthouse, the Boulevard office's low east
// wing); CT ECO 2023 orthoimagery (roof colours); CT CAMA (year, storeys, walls, use; parcel numbers give the
// Farmington Ave and Boulevard addresses). Tenants: the town assessor (815 = Automobile Club of Hartford, i.e. AAA;
// 831 = Wang of Connecticut, the Butterfly Restaurant at 831 Farmington Ave); a 2024 listing (850: medical office on
// the ground floor); we-ha.com and thefrontdoorproject.com (Fernleigh Lawn Bowling Club, 35 Lancaster Rd, clubhouse
// finished 1925, behind the Butterfly, one green). No ground photos of any of them: every facade, colour and sign
// here is a guess from era, wall material, use and the roof plan.
import { makeTB, TB } from './town-troutbrook-kit.js';

const FARM_N = [-0.243, -0.970], FARM_S = [0.243, 0.970];       // from a south- / north-side building towards the avenue (x < 940)
const FARM_S2 = [0.222, 0.975];                                    // north side, east of the St Thomas bend (x > 960)
const C = {
  concrete: '#d2ccbf', concreteLight: '#e0dbd0', panel: '#c4bdb0', glassDark: '#26303b', brickPaint: '#8f4b3a',
  vinylTan: '#cdbf9f', vinylGrey: '#b9bbb6', clubWhite: '#ece9df', clubGreen: '#2f4a3a', redLacquer: '#a3262a',
  gold: '#d8b25a', aaaBlue: '#1d4f91', aaaRed: '#d22630',
};

// Concrete office skin on edge frame e: storeys of ribbon glass between precast fins, spandrel bands between floors.
// rows: [[y0, y1], ...] glass bands; top: wall height; fin: fin spacing.
function officeSkin(K, e, rows, top, { wall = C.concrete, glass = C.glassDark, fin = 1.8, finD = 0.28, skip = null } = {}) {
  if (e.len < 2) return;
  e.box(-0.05, e.len + 0.05, K.foot, 0.45, -0.2, 0.06, '#9b958a');
  const s0 = 0.6, s1 = e.len - 0.6;
  for (const [y0, y1] of rows) e.plane(s0, s1, y0, y1, 0.06, glass);   // (6 cm off the wall: 2 cm z-fought from ~50 m)
  const n = Math.max(1, Math.round((s1 - s0) / fin));
  for (let i = 0; i <= n; i++) {
    const s = s0 + (s1 - s0) * i / n;
    if (skip && skip(s)) continue;
    e.box(s - 0.13, s + 0.13, 0.45, top - 0.5, -0.02, finD, wall);
  }
  for (let k = 0; k < rows.length - 1; k++) e.box(s0 - 0.1, s1 + 0.1, rows[k][1], rows[k + 1][0], -0.02, 0.12, wall);
}

// w293865413 (= ct23/726287/0): 854 Farmington Ave, CAMA a 1970 two-storey concrete office, CT 3D flat 9.6 (DSM roof
// ~8.3 with the rooftop units over it). Long side runs back from the avenue. Guesses: ribbon windows between precast
// fins, the entry on the avenue end, the number board.
export function office854(ctx) {
  const K = makeTB(ctx), h = 8.3;
  const E = K.flat(K.ring, h, C.concrete, { cap: TB.membrane, coping: C.concreteLight });
  let front = null;
  for (const e of E) if (K.facing(e, FARM_S) > 0.8 && (!front || e.len > front.len)) front = e;
  for (const e of E) {
    const isF = e === front, c = e.len / 2;
    officeSkin(K, e, [[1.1, 3.0], [4.3, 6.4]], h, { skip: isF ? s => Math.abs(s - c) < 1.8 : null });
    if (isF) {
      e.plane(c - 1.5, c + 1.5, 0.45, 3.0, 0.05, TB.glass);
      e.box(c - 1.6, c + 1.6, 0.45, 2.7, 0.04, 0.1, TB.charcoal);
      e.plane(c - 1.4, c + 1.4, 0.55, 2.6, 0.11, '#3d4a57');
      e.box(c - 2.2, c + 2.2, 3.0, 3.3, -0.05, 1.8, C.concreteLight);
      K.sign(e, c, 7.0, 7.9, '854', { board: '#2c3a4f', col: TB.white, w: 2.2, d: 0.3 });
    }
  }
  K.rtus(K.ring, h, 3, { seed: 41, inset: 2.5 });
  return K.mesh();
}

// w293865414 (= ct23/726288/0): 850 Farmington Ave, a 1900 two-storey brick house (CAMA two units, commercial use;
// a medical office on the ground floor per a 2024 listing), CT 3D hipped, eave 7.4, top 9.8. Guesses: the front
// porch, window layout, the number board.
export function house850(ctx) {
  const K = makeTB(ctx);
  const { front } = K.shopHouse({ eave: 7.4, ridge: 9.8, roof: 'hip', front: FARM_S, wall: TB.brickOld, roofCol: '#6d6e72', trim: '#ece6d8', storeys: 2,
    siding: false, porch: 1, porchCol: '#ece8de' });
  if (front) K.sign(front, front.len / 2, 2.95, 3.4, '850', { board: '#2c3a4f', col: TB.white, w: 1.2, d: 0.12 });   // over the door
  return K.mesh();
}

// w293865418 (= ct23/726289/0): 850's garage behind the house (CT 3D hipped, eave 3.1, top 4.7). One overhead door
// to the west, where the lot is (a guess).
export function garage850(ctx) {
  const K = makeTB(ctx), { F, t0, t1, s0, s1 } = K.fit();
  K.prism(K.ring, K.foot, 3.1, TB.brickOld);
  K.hipRect(F, t0, t1, s0, s1, 3.1, 4.7, '#6d6e72', 0.3);
  for (const e of K.edges(K.ring)) {
    if (e.len < 2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.3, -0.2, 0.06, TB.concrete);
    if (K.facing(e, [-0.97, 0.24]) > 0.7) {
      const c = e.len / 2;
      e.plane(c - 1.3, c + 1.3, 0.3, 2.4, 0.05, '#e4e0d6');
      for (let y = 0.8; y < 2.4; y += 0.5) e.box(c - 1.3, c + 1.3, y - 0.02, y + 0.02, 0.05, 0.07, '#c9c4b8');
      e.box(c - 1.45, c + 1.45, 2.4, 2.52, -0.05, 0.1, TB.white);
    }
  }
  return K.mesh();
}

// w175957222 (= ct23/728470/0): 844 Farmington Ave, CAMA a 1924 two-storey commercial building with vinyl siding,
// flat roof, CT 3D 9.8 (10.5 at the front parapet), OSM retail. Guesses: two shops under offices, the siding colour,
// blank sign boards (tenants unknown).
export function shop844(ctx) {
  const K = makeTB(ctx);
  K.shopBlock(K.ring, { h: 8.9, n: 2, front: FARM_S, wall: C.vinylTan, trim: TB.white, shop: 3.4, parapet: 9.8, bay: 2.8, winW: 1.0,
    rtu: 2, seed: 17, backCol: '#c3b694', cornice: true,
    signs: e => e.len > 14 ? [[0.27, '', '#2d3b4f', TB.white, e.len * 0.36], [0.73, '', '#5a2e2a', TB.white, e.len * 0.36]] : [[0.5, '', '#2d3b4f', TB.white, e.len * 0.7]] });
  for (const e of K.edges(K.ring)) if (e.len > 4) K.clapboard(e, 4.7, 8.5, { s0: 0.3, s1: e.len - 0.3, gap: 0.5, col: '#b9ab8b', d: 0.025 });
  return K.mesh();
}

// w175957252 (= ct23/726301/0): 842 Farmington Ave, a 1924 two-storey frame house (CAMA two units, commercial use;
// OSM retail), CT 3D hipped, eave 7.5, top 10.8, with a small entry bump on the avenue. Guesses: siding colour, the
// porch, a blank sign board.
export function house842(ctx) {
  const K = makeTB(ctx);
  K.shopHouse({ eave: 7.5, ridge: 10.6, roof: 'hip', front: FARM_S, wall: TB.vCream, roofCol: TB.shingleBrown, trim: TB.white, storeys: 2,
    porch: 1, sign: { text: '', board: '#2f4a3f', w: 2.0 } });
  return K.mesh();
}

// w165557104 (= ct23/789671/0): the Butterfly Restaurant, 831 Farmington Ave (CAMA 1940, two storeys, brick, roof
// "other"). DSM: a broad brown hip over the front two thirds (eaves ~4.8, top 10.3) with a row of five gabled
// dormers on the avenue slope; flat one-storey kitchen / service wings behind (4.3-4.6, white membrane). Guesses: the
// brick, the red entrance canopy and lanterns, the sign, the window layout.
export function butterfly(ctx) {
  const K = makeTB(ctx), W = K.anchor([904.55, -275.75]);
  const F = K.axes(W(888.8, -286.4), [0.981, -0.194]);                       // t east along the avenue, s north (+)
  const sCut = F.ts(W(905, -271.5))[1];
  const main = K.clip(K.ring, F, -1e4, 1e4, sCut, 1e4), rear = K.clip(K.ring, F, -1e4, 1e4, -1e4, sCut);
  let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
  for (const p of main) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
  const eave = 4.8, top = 10.3, brick = '#8a4a39', trim = '#efe7d6';
  K.prism(main, K.foot, eave, brick);
  K.hipRect(F, t0, t1, s0, s1, eave, top, '#5a4339', 0.55);
  // the rear wings: flat, block walls, white membrane
  K.store(rear, { h: 4.4, front: FARM_N, wall: '#d6cfc2', trim: '#e9e4da', cap: '#e6e4de', backCol: '#d6cfc2', rtu: 2, seed: 23, minFront: 99 });
  for (const e of K.edges(main)) {
    if (e.len < 1.2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.2, 0.07, '#9a948a');
    e.box(-0.1, e.len + 0.1, eave - 0.45, eave - 0.12, -0.2, 0.12, trim);   // tucked under the hip's eave (flush with it, it showed through the slope)
    const front = K.facing(e, FARM_N) > 0.8, c = e.len / 2;
    if (e.len < 3.5) continue;
    if (front && e.len > 12) {
      e.bays(0.8, e.len - 0.8, 3.2, (cc, bw, i, n) => {
        if (Math.abs(cc - c) < 2.4) return;
        K.win(e, cc, 1.5, 1.1, 3.4, { frame: trim, glass: '#3a2f30', d: 0.03 });
      });
      // the entrance: a red pagoda-style canopy on two posts, lanterns, double doors
      e.plane(c - 1.0, c + 1.0, 0.6, 3.0, 0.06, C.redLacquer);
      e.box(c - 0.04, c + 0.04, 0.6, 3.0, 0.07, 0.1, C.gold);
      e.box(c - 2.2, c + 2.2, 3.3, 3.6, -0.1, 2.6, C.redLacquer);
      e.box(c - 2.4, c + 2.4, 3.6, 3.72, -0.1, 2.8, '#3b2b26');
      for (const sd of [-1, 1]) {
        e.box(c + sd * 1.9 - 0.14, c + sd * 1.9 + 0.14, 0.6, 3.3, 2.3, 2.58, C.redLacquer);
        e.box(c + sd * 1.9 - 0.2, c + sd * 1.9 + 0.2, 2.2, 2.8, 2.65, 3.05, '#e0402f');
      }
      K.steps(e, c - 1.6, c + 1.6, 0.6, 1.2);
      K.sign(e, c, 3.75, 4.55, 'BUTTERFLY', { board: C.redLacquer, col: C.gold, w: 5.0, d: 2.75 });         // on the canopy
    } else e.bays(0.8, e.len - 0.8, 3.4, cc => K.win(e, cc, 1.2, 1.2, 3.2, { frame: trim, glass: '#3a2f30', d: 0.03 }));
  }
  // the dormer row on the avenue slope: an edge frame along the front of the roof rectangle
  const r = K.rect(F, t0, t1, s0, s1);
  for (const e of K.edges(r)) if (K.facing(e, FARM_N) > 0.8) K.dormers(e, 2.5, e.len - 2.5, eave, (s1 - s0) / 2, top - eave, { n: 5, w: 2.2, h: 1.5, col: trim, roof: '#5a4339' });
  return K.mesh();
}

// w192081050 (= ct23/856251/0): AAA, 815 Farmington Ave (owner the Automobile Club of Hartford), CAMA a 1966
// three-storey concrete office; DSM roof 12.2 with a mechanical penthouse to ~15 in the middle. Avenue to the north,
// the car park to the south. Guesses: the precast fins and ribbon glass, the signs (avenue and west walls), the entry
// canopy on the car park.
export function aaa815(ctx) {
  const K = makeTB(ctx), W = K.anchor([1031.0, -311.0]), h = 12.2;
  const E = K.flat(K.ring, h, C.concrete, { cap: '#cfccc6', coping: C.concreteLight });
  let north = null, south = null, west = null;
  for (const e of E) {
    if (K.facing(e, [-0.97, -0.24]) > 0.8 && (!west || e.len > west.len)) west = e;
    if (K.facing(e, FARM_N) > 0.8 && (!north || e.len > north.len)) north = e;
    if (K.facing(e, [-FARM_N[0], -FARM_N[1]]) > 0.8 && (!south || e.len > south.len)) south = e;
  }
  const rows = [[1.0, 3.1], [4.6, 6.7], [8.2, 10.3]];
  for (const e of E) {
    const c = e.len / 2;
    officeSkin(K, e, rows, h, { fin: 1.6, skip: e === south ? s => Math.abs(s - c) < 2.2 : null });
    if (e === north || e === west) {                                                    // high signs: the avenue and the Center end
      e.box(c - 2.4, c + 2.4, 10.6, 11.9, 0.2, 0.45, TB.white);
      K.text(e, c, 10.75, 'AAA', { h: 1.0, col: C.aaaRed, d: 0.5, w: 3.6 });
    }
    if (e === south) {
      e.plane(c - 1.8, c + 1.8, 0.45, 3.0, 0.05, TB.glass);
      e.box(c - 1.9, c + 1.9, 0.45, 2.75, 0.04, 0.1, TB.charcoal);
      e.plane(c - 1.7, c + 1.7, 0.55, 2.65, 0.11, '#3d4a57');
      e.box(c - 3.0, c + 3.0, 3.1, 3.45, -0.05, 2.6, C.aaaBlue);
      for (const sd of [-1, 1]) e.box(c + sd * 2.8 - 0.1, c + sd * 2.8 + 0.1, 0.45, 3.1, 2.35, 2.55, '#d9d6cf');
      K.text(e, c, 3.15, 'AAA', { h: 0.26, col: TB.white, d: 2.62, w: 1.2 });
    }
  }
  // the penthouse over the middle of the roof
  const F = K.axes(W(1014.9, -298.3), [38.2, -9.3]), [tc, sc] = F.ts(W(1029.5, -311.5));
  const pr = K.rect(F, tc - 7.5, tc + 7.5, sc - 3.6, sc + 3.6);
  K.flat(pr, 15.0, '#a9a49b', { cap: '#8d8a85', coping: C.concreteLight });
  K.rtus(K.ring, h, 2, { seed: 7, inset: 3 });
  return K.mesh();
}

// w293865415 (= ct23/722951/0): 818 Farmington Ave, CAMA a 1940 frame commercial building (style "other", wood),
// CT 3D hipped, eave 3.9, top 9.7: a storey and a half under a steep hip, with dormers to the avenue. Guesses: the
// siding colour, the dormers, the front door.
export function bldg818(ctx) {
  const K = makeTB(ctx);
  const { f, front } = K.shopHouse({ eave: 3.9, ridge: 8.8, roof: 'hip', front: FARM_S2, wall: TB.vWhite, roofCol: '#66676b', trim: TB.white, storeys: 1,
    shutter: '#2f3a33', chimney: false });
  if (front) K.dormers(front, 1.6, front.len - 1.6, 3.9, Math.min(f.t1 - f.t0, f.s1 - f.s0) / 2, 4.9, { n: 2, w: 1.6, h: 1.3, col: TB.white, roof: '#66676b' });
  return K.mesh();
}

// w293865417 (= ct23/722840/0): a 1900 two-storey frame house (CAMA three units), CT 3D hipped, eave 7.7, top 10.0,
// light grey roof. Kept plain: siding, sash windows, a front porch.
export function house417(ctx) {
  const K = makeTB(ctx);
  K.shopHouse({ eave: 7.5, ridge: 9.9, roof: 'hip', front: FARM_S2, wall: TB.vGrey, roofCol: '#8f9196', trim: TB.white, storeys: 2, porch: 1 });
  return K.mesh();
}

// w919293025 (= ct23/730414/0): 1340 Boulevard, CAMA a 1958 brick office (built as a Kingdom Hall of Jehovah's
// Witnesses, sold 2005), CT 3D gabled, eave ~3.4-4, top 8.5; DSM: the main block's ridge runs along the Boulevard,
// a lower east wing (~5). Guesses: the windows, the entry porch, a blank sign board.
export function office1340(ctx) {
  const K = makeTB(ctx), W = K.anchor([1032.25, 317.25]);
  const F = K.axes(W(1019.4, 312.1), [14.3, -4.5]);                          // t east along the Boulevard, s north (+)
  const tCut = F.ts(W(1035.0, 311.8))[0];
  const brick = '#9a4f3c', trim = '#eee9de', roof = '#606166';
  const fr = (r) => { let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9; for (const p of r) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); } return [t0, t1, s0, s1]; };
  const [a0, a1, b0, b1] = fr(K.clip(K.ring, F, -1e4, tCut));
  const [c0, c1, d0, d1] = fr(K.clip(K.ring, F, tCut, 1e4));
  const main = K.gableBlock(F, a0, a1, b0, b1, 3.9, 8.2, { along: 't', wall: brick, roof, ov: 0.45 });
  const wing = K.gableBlock(F, c0, c1, d0, d1, 3.3, 5.3, { along: 's', wall: brick, roof, ov: 0.35 });
  const street = [-F.v[0], -F.v[1]];
  for (const e of [...main.E, ...wing.E]) {
    if (e.len < 2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.07, '#bfb8aa');
    const isF = K.facing(e, street) > 0.8 && e.len > 10, c = e.len / 2;
    e.bays(1.0, e.len - 1.0, 3.0, (cc) => {
      if (isF && Math.abs(cc - c) < 2.0) return;
      K.win(e, cc, 1.3, 1.0, 2.7, { frame: trim, glass: '#323b46', d: 0.03, sill: true });
    });
    if (isF) {
      e.plane(c - 0.9, c + 0.9, 0.5, 2.7, 0.05, '#3b2f2a');
      e.box(c - 1.2, c + 1.2, 0.5, 2.9, 0.02, 0.06, trim);
      e.box(c - 1.8, c + 1.8, 2.85, 3.3, -0.05, 1.8, trim);                                    // porch roof, number on its fascia
      for (const sd of [-1, 1]) K.column(...e.at(c + sd * 1.6, 1.55), 0.12, 0.5, 2.85, trim);
      K.steps(e, c - 1.6, c + 1.6, 0.5, 1.9);
      K.text(e, c, 2.93, '1340', { h: 0.3, col: '#2c3a4f', d: 1.84, w: 1.4 });
    }
  }
  return K.mesh();
}

// w919292871 (= ct23/726396/0): the Fernleigh Lawn Bowling Club's clubhouse (35 Lancaster Rd; CAMA 1925, one storey,
// wood), CT 3D gabled, eave 3.1, top 5.7, the ridge along its length. The green lies to the north, so a veranda
// looks onto it (a guess, as are the white clapboard, green trim and the name board).
export function fernleigh(ctx) {
  const K = makeTB(ctx), { F, t0, t1, s0, s1 } = K.fit();
  const wall = C.clubWhite, trim = '#f4f1ea', roof = '#4f5156', green = C.clubGreen;
  const b = K.gableBlock(F, t0, t1, s0, s1, 3.1, 5.7, { along: 't', wall, roof, ov: 0.4 });
  // which long side faces the green (north)?
  const sides = b.sides.slice().sort((p, q) => K.facing(q, [0, -1]) - K.facing(p, [0, -1]));
  const greenSide = sides[0];
  for (const e of [...b.sides, ...b.ends]) {
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, '#8d857a');
    K.clapboard(e, 0.5, 3.0, { s0: 0.15, s1: e.len - 0.15, gap: 0.3, col: '#d3d0c5', d: 0.02 });
    for (const s of [0.08, e.len - 0.08]) e.box(s - 0.1, s + 0.1, 0.5, 3.0, -0.06, 0.05, trim);
    const c = e.len / 2;
    if (e === greenSide) {
      e.bays(0.8, e.len - 0.8, 2.4, (cc, bw, i, n) => {
        if (i === Math.floor(n / 2)) { e.plane(cc - 0.85, cc + 0.85, 0.5, 2.6, 0.04, green); e.plane(cc - 0.75, cc + 0.75, 1.5, 2.4, 0.1, '#323b46'); }
        else { K.win(e, cc, 1.1, 1.2, 2.5, { frame: trim, glass: '#323b46', d: 0.03 }); for (const sd of [-1, 1]) e.box(cc + sd * 0.78 - 0.16, cc + sd * 0.78 + 0.16, 1.1, 2.6, 0, 0.13, green); } // (shutters in front of the window surround)
      });
      // the veranda: deck, posts, rail, a shallow roof on the posts
      const dp = 2.4;
      e.box(0.2, e.len - 0.2, K.foot, 0.5, 0, dp, '#a99f8f');
      const np = Math.max(2, Math.round((e.len - 0.6) / 2.4) + 1);
      for (let i = 0; i < np; i++) { const s = 0.35 + (e.len - 0.7) * i / (np - 1); e.box(s - 0.08, s + 0.08, 0.5, 2.85, dp - 0.2, dp - 0.04, trim); }
      for (const [a, b2] of [[0.3, c - 1.1], [c + 1.1, e.len - 0.3]]) e.box(a, b2, 1.25, 1.33, dp - 0.18, dp - 0.06, trim);   // rail, open at the door
      e.box(0.15, e.len - 0.15, 2.85, 3.0, -0.05, dp + 0.1, trim);
      e.box(0.1, e.len - 0.1, 2.95, 3.08, -0.1, dp + 0.25, roof, -0.12);
      K.sign(e, c, 2.3, 2.8, 'FERNLEIGH', { board: green, col: '#f1ede2', w: 3.6, d: dp + 0.06 });   // hung from the veranda beam
    } else if (b.ends.includes(e)) {
      K.win(e, c, 0.9, 1.2, 2.5, { frame: trim, glass: '#323b46', d: 0.03 });
    } else {
      e.bays(1.2, e.len - 1.2, 3.2, (cc, bw, i) => { if (i === 0) e.plane(cc - 0.5, cc + 0.5, 0.5, 2.5, 0.04, green); else K.win(e, cc, 0.9, 1.3, 2.4, { frame: trim, glass: '#323b46', d: 0.03 }); });
    }
  }
  const [cx, cz] = F.xz(t0 + (t1 - t0) * 0.75, (s0 + s1) / 2);
  K.box(cx, 4.2, cz, 0.6, 2.2, 0.6, '#87503f');
  return K.mesh();
}
