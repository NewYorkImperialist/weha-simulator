// landmarks/town-bishops-nw.js: Bishops Corner, north-west corner: the Staples plaza at 2550 Albany Ave and the
// Phillips 66 station on the corner (2526 Albany Ave).
//
// Sources: OSM (Staples 2550 Albany Ave, Philips 66 fuel node, 2526 Albany Ave building, parking way 167055938);
// CT 3D Buildings 2023 roof meshes (Staples 7.0 with a 5.0 shop wing east of it; the station's kiosk 4.9 and canopy
// 5.2); CT ECO 2023 orthoimagery (Staples' black roof, the wing's white roof, the striped canopy). No ground photo:
// facades guessed from the type (Staples' red sign band, a beige shop wing).
import { makeBC, BC } from './town-bishops-kit.js';

const LOT = [[616, -2665], [740, -2665], [799, -2600], [799, -2564], [616, -2564]];

// Staples + the shop wing (ct23/856300/0), facing south across the lot to Albany Ave.
export function staples(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, tAt } = B.frameOf(ring, [1, 0]);                         // t runs east
  const tc = tAt(676, -2610), st = B.clip(ring, F, t0, tc), wing = B.clip(ring, F, tc, t1);
  const south = [0.1, 1];
  if (st) {
    const SE = B.flat(st, 7.0, BC.offwhite, { cap: BC.roofDark, coping: BC.white, others: [wing].filter(Boolean) });
    const front = SE.filter(E => B.facing(E, south) > 0.7).sort((a, b) => b.len - a.len)[0];
    for (const E of SE) {
      if (E !== front) { B.backWall(E, 7.0, { col: BC.white }); continue; }
      const c = E.len / 2;
      B.shopfront(E, c - 9, c + 9, { h: 3.4 });
      E.box(c - 10, c + 10, 4.0, 8.4, 0, 0.6, BC.red);                            // the red entrance tower
      B.text(E, c, 5.6, 'STAPLES', { h: 1.3, col: BC.white, d: 0.62 });
      E.box(c - 7, c + 7, 3.6, 4.0, 0, 2.6, BC.greyDark);
      E.box(0, E.len, -0.6, 0.8, -0.2, 0.06, BC.concrete);
    }
    B.rtus(st, 7.0, 6, { seed: 61 });
  }
  if (wing) {
    for (const E of B.flat(wing, 5.0, BC.beige, { cap: BC.roofLight, coping: BC.cream, others: [st].filter(Boolean) })) {
      if (B.facing(E, south) > 0.7 && E.len > 4) {
        B.shopfront(E, 0.5, E.len - 0.5, { h: 3.2 });
        E.box(0, E.len, 3.4, 4.8, -0.1, 0.15, BC.cream);
        E.bays(0.5, E.len - 0.5, 12, c => B.sign(E, c, 3.6, 4.6, '', { board: BC.navy, w: 7 }));
      } else B.backWall(E, 5.0, { col: BC.beige });
    }
    B.rtus(wing, 5.0, 5, { seed: 62 });
  }
  B.poleGrid(LOT, 30, { avoid: [ring], ry: 0.18, offset: [0, 4] });
  B.pylon(705, -2566, 0, { w: 3.4, legs: 2.0, panels: [['STAPLES', BC.red, BC.white, 1.0], ['', BC.white, BC.navy, 0.7], ['', BC.white, BC.navy, 0.7]] });
  return B.mesh();
}

// Phillips 66 (ct23/725402/0): kiosk on the west (4.9 m), canopy over two pump islands on the east (5.2 m), white
// fascia with a red band.
export function phillips66(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, tAt } = B.frameOf(ring, [1, 0]);
  const tc = tAt(793, -2595), kiosk = B.clip(ring, F, t0, tc), can = B.clip(ring, F, tc, t1);
  if (kiosk) for (const E of B.flat(kiosk, 4.6, BC.beige, { coping: BC.white, others: [can].filter(Boolean) })) {
    E.box(0, E.len, -0.6, 0.5, -0.2, 0.06, BC.concrete);
    if (B.facing(E, [0.3, 1]) > 0.6 && E.len > 3) { B.shopfront(E, 0.5, E.len - 0.5, { h: 2.8 }); E.box(0, E.len, 3.1, 4.3, -0.1, 0.12, BC.red); }
  }
  if (can) {
    const C = B.frameOf(can, [1, 0]), sm = (C.s0 + C.s1) / 2, ry = Math.atan2(-C.F.u[1], C.F.u[0]);
    const posts = [], islands = [];
    for (const f of [0.3, 0.7]) { const t = C.t0 + (C.t1 - C.t0) * f; posts.push(C.F.xz(t, sm)); const [x, z] = C.F.xz(t, sm); islands.push([x, z, ry + Math.PI / 2, 6]); }
    B.canopy(can, 5.6, { fh: 1.0, fascia: BC.white, stripes: [[BC.red, 0.3], [BC.charcoal, 0.12]], posts, islands });
  }
  B.pylon(812, -2572, 0.2, { w: 2.2, legs: 1.4, frame: BC.white, cap: BC.red, panels: [['PHILLIPS 66', BC.red, BC.white, 0.8], ['3.45', BC.charcoal, '#f4e9a0', 0.6]] });
  return B.mesh();
}
