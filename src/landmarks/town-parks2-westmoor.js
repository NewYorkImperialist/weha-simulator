// landmarks/town-parks2-westmoor.js: Westmoor Park, 119 Flagg Rd (town route): the 162-acre farm the Hunters left the
// town (taken over 1973), now Leisure Services' environmental and agricultural education centre. Built here: the main
// office and education centre in the 1825 Flagg homestead (with its heated greenhouse), the long barn on the north
// side of the farmyard, the red L-shaped animal barn with its pens and the pasture fence, the carriage barn, and the
// picnic pavilion by the community gardens.
//
// Sources: OSM (w919008437 "Westmoor Park Office", w1501659385 greenhouse, w919008768 and w426168948 barns,
// w919008591, w1340563122 pavilion); CT 3D Buildings 2023 (footprints ct23/736575-736587 and their heights); CT ECO
// 2023 lidar DSM minus DEM read per 1 m (the homestead's ridge ~9.5 over a lower ell at ~7; the long barn stepping
// from ~4 in the west through ~6 to ~8 in the east with a cupola to ~10 and a south wing at ~7; the L barn's ridges at
// ~6.5-7); CT ECO Ortho_2023 (roof plans; brown-grey roofs; PV panels on the L barn's south slope; the paddock fences
// east and south of it and the long pasture fence west of the field); text: westhartfordct.gov (exhibit area,
// nature discovery room, heated greenhouse), we-ha.com (the "classic red barn"; the office in the 1825 Flagg
// homestead), Wikipedia (dates). No ground photo was fetched: wall colours (red barns, white homestead), doors,
// windows and cupola shapes are best guesses from type and era.
import { makeP2, P2 } from './town-parks2-kit.js';

// the main office / education centre: 1825 Flagg homestead + ell + greenhouse (ct23/736587/0). Frame t runs
// south-south-east along the house, s east (0 on the east wall, negative west).
export function westmoorOffice(ctx) {
  const K = makeP2(ctx);
  const F = K.axes([-162.3, -2341.8], [4.0, 23.9]);
  const east = F.v.slice(), wall = P2.clap, roof = P2.shingleGrey, trim = P2.white;
  const house = K.gableBlock(F, 0, 10.5, -13.4, 0, 4.9, 9.6, { along: 't', wall, roof, ov: 0.35 });
  const ell = K.gableBlock(F, 10.3, 24.25, -10.8, 0, 3.5, 7.2, { along: 't', wall, roof, ov: 0.35, ends: [false, true] });
  const wing = K.rect(F, 2.0, 10.5, -16.15, -13.3);
  K.prism(wing, K.foot, 2.7, wall);
  K.leanTo(F, 2.0, 10.5, -16.15, -13.4, 2.7, 3.9, roof);
  K.glassHouse(F, 24.25, 28.7, -9.06, -5.4, { knee: 0.7, eave: 2.4, ridge: 3.9, along: 't', bar: 0.7, ends: [false, true], vents: false });
  const parts = [house.r, ell.r, wing];
  const others = r => parts.filter(p => p !== r);
  const dress = (r, eave, storeysY, isHouse) => {
    for (const e of K.outerEdges(r, others(r))) {
      if (e.len < 1.5) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.55, -0.2, 0.06, P2.fieldstone);
      K.corners(e, eave, { col: trim, base: 0.5 });
      const front = K.facing(e, east) > 0.8;
      const n = Math.max(1, Math.round((e.len - 1.2) / 2.6));
      e.bays(0.6, e.len - 0.6, (e.len - 1.2) / n, (c, bw, i) => {
        storeysY.forEach(([y0, y1], k) => {
          if (front && isHouse && k === 0 && i === Math.floor(n / 2)) return;
          K.win(e, c, 0.9, y0, y1, { frame: trim });
          if (isHouse) K.shutters(e, c, 0.9, y0, y1);
        });
      });
      if (front && isHouse) {                                                            // the front door with a hood
        const c = e.len * (Math.floor(n / 2) + 0.5) / n;
        e.box(c - 0.75, c + 0.75, 0.55, 2.9, -0.1, 0.07, trim);
        e.plane(c - 0.5, c + 0.5, 0.6, 2.7, 0.09, P2.greenTrim);
        e.box(c - 1.1, c + 1.1, 2.95, 3.1, 0, 1.0, trim);
        e.box(c - 1.2, c + 1.2, 3.1, 3.2, -0.05, 1.1, roof, -0.2);
        e.box(c - 1.2, c + 1.2, K.foot, 0.5, 0, 1.4, P2.fieldstone);
      }
      if (front && !isHouse) {                                                           // the ell: visitors' door + sign
        const c = e.len * 0.62;
        e.plane(c - 0.9, c + 0.9, 0.5, 2.6, 0.06, P2.glass); e.box(c - 1.05, c + 1.05, 2.6, 2.8, -0.1, 0.08, trim);
        e.box(c - 0.04, c + 0.04, 0.5, 2.6, 0, 0.08, trim);
        K.sign(e, e.len * 0.25, 1.9, 2.75, 'WESTMOOR PARK', { board: P2.greenTrim, col: P2.white, w: 3.6, d: 0.12 });
      }
    }
  };
  dress(house.r, 4.9, [[1.0, 2.4], [3.1, 4.4]], true);
  dress(ell.r, 3.5, [[1.0, 2.5]], false);
  dress(wing, 2.7, [[1.0, 2.2]], false);
  // the house's centre chimney and the ell's dormers on the east slope
  { const [x, z] = F.xz(5.6, -6.7); K.chimney(x, z, 7.5, 10.6, 1.0, 1.2, P2.brickDark, Math.atan2(-F.u[1], F.u[0])); }
  for (const t of [14, 19]) {
    const [x, z] = F.xz(t, -2.2);
    K.box(x, 3.6, z, 1.6, 1.7, 1.6, wall, Math.atan2(-F.u[1], F.u[0]));
    const o = F.xz(t, -2.2 + 0.8), u = east, v = F.u;
    K.gable([o[0] - u[0] * 1.6, o[1] - u[1] * 1.6], u, v, 1.7, 1.8, 5.3, 6.1, roof, wall, 0.1, [false, true]);
    const [gx, gz] = F.xz(t, -1.38);
    K.box(gx, 4.0, gz, 0.9, 1.0, 0.06, P2.glass, Math.atan2(-F.u[1], F.u[0]));
  }
  return K.mesh();
}

// the long barn north of the farmyard (ct23/736576/0, OSM w919008768). Frame t east along the north wall, s north
// (0 on the north wall, negative south). Parts from the DSM: a low west shed, the middle barn, the tall east barn
// with the cupola, a low east end, and the south wing.
export function westmoorLongBarn(ctx) {
  const K = makeP2(ctx);
  const F = K.axes([-127.4, -2328.4], [43.2, -1.8]);
  const south = [-F.v[0], -F.v[1]], wall = P2.barnRed, roof = P2.barnRoofBrown, ang = Math.atan2(-F.u[1], F.u[0]);
  const A = K.gableBlock(F, 0, 10.2, -7.1, 0, 2.6, 4.4, { along: 't', wall, roof, ov: 0.3, ends: [true, false] });
  const B1 = K.gableBlock(F, 10, 26.9, -7.1, 0, 3.3, 6.3, { along: 't', wall, roof, ov: 0.35, ends: [true, false] });
  const B2 = K.gableBlock(F, 26.6, 38.8, -10.7, 0, 4.0, 8.0, { along: 't', wall, roof, ov: 0.4 });
  const C = K.gableBlock(F, 38.6, 43.25, -8.5, 0, 2.9, 5.3, { along: 't', wall, roof, ov: 0.3, ends: [false, true] });
  const D = K.gableBlock(F, 19.85, 26.75, -18.2, -3.6, 3.4, 6.3, { along: 's', wall, roof, ov: 0.35, ends: [true, false] });
  const parts = [A, B1, B2, C, D].map(p => p.r), others = r => parts.filter(p => p !== r);
  const eaves = new Map([[A.r, 2.6], [B1.r, 3.3], [B2.r, 4.0], [C.r, 2.9], [D.r, 3.4]]);
  for (const r of parts) {
    const eave = eaves.get(r);
    for (const e of K.outerEdges(r, others(r))) {
      if (e.len < 1) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, P2.fieldstone);
      K.battens(e, 0.4, eave - 0.2);
      K.corners(e, eave, { base: 0.4 });
      const s = K.facing(e, south), isEnd = r === D.r ? Math.abs(K.facing(e, F.v)) > 0.7 : Math.abs(K.facing(e, F.u)) > 0.7;
      if (r === B2.r && s > 0.8) { K.barnDoor(e, e.len * 0.32, 3.4, 3.2, { track: true }); K.win(e, e.len * 0.75, 0.8, 1.4, 2.3, { frame: P2.barnTrim }); }
      else if (r === D.r && isEnd) { K.barnDoor(e, e.len / 2, 3.0, 2.9); K.loft(e, e.len / 2, 3.6, 1.1, 1.2); }
      else if (r === B2.r && isEnd) { K.loft(e, e.len / 2, 4.6, 1.3, 1.6); K.barnDoor(e, e.len / 2, 2.4, 2.8); }
      else if (r === C.r && isEnd) K.barnDoor(e, e.len / 2, 2.0, 2.4);
      else if (!isEnd && e.len > 3) e.bays(0.8, e.len - 0.8, 3.2, c => K.win(e, c, 0.75, 1.3, 2.1, { frame: P2.barnTrim }));
      else if (isEnd && e.len > 5) K.loft(e, e.len / 2, eave - 0.2, 1.0, 1.0);
    }
  }
  { const [x, z] = F.xz(31.2, -5.35); K.ventCupola(x, z, 8.0, 0.75, { ang, h: 1.3 }); }
  { const [x, z] = F.xz(16.7, -3.55); K.ventCupola(x, z, 6.3, 0.5, { ang, h: 0.9, vane: false }); }
  return K.mesh();
}

// the red L barn with the animals (w426168948 / ct23/736575/0), its pens and the pasture fence. Frame t east along
// the south wall, s north (0 on the south wall).
export function westmoorBarn(ctx) {
  const K = makeP2(ctx);
  const F = K.axes([-97.7, -2294.1], [17.3, -1.3]);
  const south = [-F.v[0], -F.v[1]], wall = P2.barnRed, roof = P2.barnRoofBrown, ang = Math.atan2(-F.u[1], F.u[0]);
  const bar = K.gableBlock(F, 0, 17.4, 0, 8.85, 3.8, 6.6, { along: 't', wall, roof, ov: 0.4 });
  const wing = K.gableBlock(F, 15.6, 24.07, 6.7, 20.4, 4.0, 7.0, { along: 's', wall, roof, ov: 0.4 });
  // the chamfered corner between them: a low lean-to shed (flat dark roof)
  const tri = K.pos([F.xz(17.35, 0), F.xz(24.07, 6.72), F.xz(17.35, 6.72)]);
  K.prism(tri, K.foot, 3.0, wall); K.cap(tri, 3.02, P2.roofDark);
  const parts = [bar.r, wing.r, tri], others = r => parts.filter(p => p !== r);
  for (const [r, eave] of [[bar.r, 3.8], [wing.r, 4.0], [tri, 3.0]]) {
    for (const e of K.outerEdges(r, others(r))) {
      if (e.len < 1) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, P2.concrete);
      K.battens(e, 0.4, eave - 0.2);
      K.corners(e, eave, { base: 0.4 });
      const isEnd = r === wing.r ? Math.abs(K.facing(e, F.v)) > 0.7 : Math.abs(K.facing(e, F.u)) > 0.7;
      if (r === tri) continue;
      if (isEnd) { K.barnDoor(e, e.len / 2, 3.0, 3.0); K.loft(e, e.len / 2, eave + 0.1, 1.1, 1.2); }
      else e.bays(0.8, e.len - 0.8, 3.0, (c, bw, i) => {                         // dutch doors to the pens, windows between
        if (i % 2 === 0) { e.plane(c - 0.6, c + 0.6, 0.05, 2.2, 0.06, P2.barnRedDark); e.box(c - 0.6, c + 0.6, 1.08, 1.16, 0.04, 0.1, P2.barnTrim); e.box(c - 0.7, c + 0.7, 2.2, 2.3, 0, 0.1, P2.barnTrim); }
        else K.win(e, c, 0.75, 1.4, 2.2, { frame: P2.barnTrim });
      });
    }
  }
  K.solar(F, 0, 8.85, 3.8, 6.6, -1, 0.4, 7.7, { rows: 2 });
  { const [x, z] = F.xz(19.85, 13.5); K.ventCupola(x, z, 7.0, 0.6, { ang, h: 1.0 }); }

  // the paddocks east and south of the barn, and the long pasture fence west of the field
  K.fence([[-75.3, -2316.4], [-68.6, -2316.9], [-68.8, -2288.6], [-98.3, -2287.2], [-98.4, -2294.0]]);
  K.fence([[-74.2, -2302.7], [-68.8, -2303.0]], { rails: 3 });
  K.fence([[-101.4, -2284.5], [-101.4, -2182]], { step: 3.0, rails: 2, h: 1.15 });
  // the animals: two goats and a sheep pair in the east paddock, goats in the yard, cows out in the pasture
  K.goat(-72.0, -2311.5, 1.2); K.goat(-70.6, -2308.2, 2.6, '#f0ece2');
  K.sheep(-71.8, -2306.0, -0.4); K.sheep(-70.3, -2313.8, 0.5);
  K.goat(-88.5, -2290.3, 0.2, '#6d5a49'); K.goat(-80.0, -2291.0, 3.4);
  K.cow(-86.0, -2262.0, 0.4); K.cow(-78.5, -2248.0, 2.0, { col: P2.cowBlack }); K.cow(-91.0, -2231.0, -0.8);
  return K.mesh();
}

// the carriage barn / garage south-west of the long barn (w919008591 / ct23/736586/0; CT 3D gabled 7.0 / eaves 3.7)
export function westmoorGarage(ctx) {
  const K = makeP2(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [0, 1]);
  const b = K.gableBlock(F, t0, t1, s0, s1, 3.7, 7.0, { along: 't', wall: P2.barnRed, roof: P2.barnRoof, ov: 0.35 });
  for (const e of b.E) {
    if (e.len < 1) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.35, -0.2, 0.06, P2.concrete);
    K.battens(e, 0.35, 3.5); K.corners(e, 3.7, { base: 0.35 });
    if (b.ends.includes(e)) { K.barnDoor(e, e.len / 2, 3.0, 2.8, { track: true }); K.loft(e, e.len / 2, 4.0, 1.0, 1.1); }
    else e.bays(1, e.len - 1, 3.0, c => K.win(e, c, 0.75, 1.4, 2.2, { frame: P2.barnTrim }));
  }
  return K.mesh();
}

// the picnic pavilion by the community gardens (w1340563122 / ct23/736585/0; CT 3D gabled 5.5 / eaves 3.6)
export function westmoorPavilion(ctx) {
  const K = makeP2(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [1, 0]);
  K.pavilion(F, t0, t1, s0, s1, 3.1, 5.5, { roof: P2.shingleGrey, post: P2.stain, beam: P2.stainDark });
  return K.mesh();
}
