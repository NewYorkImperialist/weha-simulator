// landmarks/town-parks2-epark.js: the Elizabeth Park buildings not yet covered by town-epark-garden.js (town route):
// the L-shaped maintenance garage round the service yard south of the greenhouses, the gabled shop / office beside
// it, the white-roofed storage barn by the woods to the south-east, and the small shed by the gardeners' cottage.
//
// Sources: CT 3D Buildings 2023 (footprints ct23/975662, 975664, 975631, 975681 and their heights and roof shapes);
// OSM (w225875441, w899967891, w914416620, w1204066151 shed); CT ECO Ortho_2023 (the L garage's light hip roof
// open to the asphalt yard on its inner sides, the shop's grey gable with a lean-to on the south, the storage barn's
// white roof). No ground photo was fetched and no source names these buildings' uses beyond the shed: the uses
// (garage bays, shop) and every wall, door and colour are modest guesses from the roof plans.
import { makeP2, P2 } from './town-parks2-kit.js';

const wallGrey = '#9c9484', wallCream = '#ddd5c2';

// the L-shaped maintenance garage (ct23/975664/0; CT 3D hipped 4.5 / eaves 3.3): overhead doors on the yard sides
export function eparkGarage(ctx) {
  const K = makeP2(ctx), { ring } = K;
  K.prism(ring, K.foot, 3.2, wallGrey);
  K.hip(K.insetRing(ring, -0.45), 3.0, 4.5, 2.4, '#8d9093');
  for (const e of K.edges(ring)) {
    if (e.len < 1.5) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.35, -0.2, 0.05, P2.concrete);
    e.box(-0.1, e.len + 0.1, 2.9, 3.2, -0.1, 0.08, P2.white);
    K.corners(e, 3.2, { col: P2.white, fascia: false });
    // the yard: south of the east-west arm, east of the north-south arm (the asphalt is inside the L)
    const [ox, oz] = e.at(e.len / 2, 2.5), yard = ox > 3086 && ox < 3140 && oz > -1428 && oz < -1398;
    if (yard && e.len > 6) e.bays(0.6, e.len - 0.6, 4.2, (c, bw, i) => {
      if (i % 3 === 2) { e.plane(c - 0.5, c + 0.5, 0.05, 2.2, 0.05, P2.greenTrim); K.win(e, c + 1.2, 0.8, 1.2, 2.1, { frame: P2.white }); }
      else { e.plane(c - 1.6, c + 1.6, 0.05, 2.75, 0.05, '#ebe9e2'); for (let y = 0.45; y < 2.75; y += 0.46) e.box(c - 1.6, c + 1.6, y - 0.02, y + 0.02, 0.05, 0.08, '#c4c1b8'); e.box(c - 1.75, c + 1.75, 2.75, 2.85, 0, 0.1, P2.white); }
    });
    else if (e.len > 4) e.bays(1, e.len - 1, 4.5, c => K.win(e, c, 1.0, 1.4, 2.3, { frame: P2.white }));
  }
  return K.mesh();
}

// the shop / office beside the garage (ct23/975662/0; CT 3D gabled 6.2 / eaves 3.9): ridge east-west, a lean-to
// porch along the south (the ortho's lighter strip)
export function eparkShop(ctx) {
  const K = makeP2(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [1, 0]);
  const b = K.gableBlock(F, t0, t1, s0, s1, 3.6, 6.2, { along: 't', wall: wallCream, roof: '#74787e', ov: 0.4 });
  for (const e of b.E) {
    if (e.len < 2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.45, -0.2, 0.05, P2.fieldstone);
    K.corners(e, 3.6, { col: P2.white, base: 0.45 });
    const south = K.facing(e, [0, 1]) > 0.8;
    if (b.ends.includes(e)) { K.win(e, e.len / 2, 0.9, 4.0, 5.0, { frame: P2.white }); K.win(e, e.len * 0.3, 1.0, 1.2, 2.5, { frame: P2.white }); }
    else e.bays(0.8, e.len - 0.8, 2.9, (c, bw, i, n) => {
      if (south && i === Math.floor(n / 2)) { e.plane(c - 0.5, c + 0.5, 0.45, 2.6, 0.06, P2.greenTrim); e.box(c - 0.65, c + 0.65, 2.6, 2.75, 0, 0.08, P2.white); }
      else K.win(e, c, 1.0, 1.2, 2.5, { frame: P2.white });
    });
    if (south) {                                                                       // the porch roof on posts
      const sIn = F.ts([e.ax, e.az])[1], sOut = sIn + (K.facing(e, F.v) > 0 ? 2.2 : -2.2);
      K.leanTo(F, t0 + 1.5, t1 - 1.5, sOut, sIn, 2.6, 3.4, '#8d9093', 0.2);
      for (let t = t0 + 1.7; t <= t1 - 1.6; t += (t1 - t0 - 3.3) / 3) { const [x, z] = F.xz(t, sOut); K.box(x, 0, z, 0.16, 2.6, 0.16, P2.white); }
    }
  }
  return K.mesh();
}

// the storage barn by the woods south-east of the pond (w914416620 / ct23/975631/0; CT 3D gabled 5.4 / eaves 3.1;
// white metal roof in the ortho)
export function eparkBarn(ctx) {
  const K = makeP2(ctx), { ring } = K;
  const F = K.axes([3326.3, -1647.5], [16.1, 3.5]);                                    // t east-north-east, s north (0 on the north wall)
  const b = K.gableBlock(F, 0, 13.05, -9.13, 0, 3.1, 5.4, { along: 't', wall: P2.stain, roof: '#d9dcdd', ov: 0.35 });
  const e2 = K.gableBlock(F, 12.9, 16.48, -4.0, 0, 2.5, 3.6, { along: 't', wall: P2.stain, roof: '#d9dcdd', ov: 0.3, ends: [false, true] });
  void ring;
  for (const e of K.outerEdges(e2.r, [b.r])) { K.battens(e, 0.3, 2.4, { step: 0.5, col: P2.stainDark }); K.corners(e, 2.5, { col: P2.woodTan, base: 0.3 }); }
  for (const e of K.outerEdges(b.r, [e2.r])) {
    if (e.len < 2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.3, -0.2, 0.05, P2.concrete);
    K.battens(e, 0.3, 3.0, { step: 0.5, col: P2.stainDark });
    K.corners(e, 3.1, { col: P2.woodTan, base: 0.3 });
    if (Math.abs(K.facing(e, F.u)) > 0.7) K.barnDoor(e, e.len / 2, 3.0, 2.6, { col: P2.stain, trim: P2.woodTan });
    else e.bays(1.5, e.len - 1.5, 4.5, c => K.win(e, c, 0.8, 1.5, 2.2, { frame: P2.woodTan }));
  }
  return K.mesh();
}

// the small shed by the gardeners' cottage (w1204066151 / ct23/975681/0; 3.2 m gabled)
export function eparkShed(ctx) {
  const K = makeP2(ctx), { ring } = K;
  const { F, t0, t1, s0, s1 } = K.frameOf(ring, [1, 0]);
  const b = K.gableBlock(F, t0, t1, s0, s1, 2.3, 3.2, { along: 't', wall: '#8c7a62', roof: P2.shingleGrey, ov: 0.25 });
  for (const e of b.E) {
    if (e.len < 1) continue;
    K.corners(e, 2.3, { col: P2.clap, fascia: false });
    if (b.ends.includes(e)) { e.plane(e.len / 2 - 0.45, e.len / 2 + 0.45, 0.05, 1.95, 0.05, '#5d5346'); e.box(e.len / 2 - 0.55, e.len / 2 + 0.55, 1.95, 2.05, 0, 0.08, P2.white); }
  }
  return K.mesh();
}
