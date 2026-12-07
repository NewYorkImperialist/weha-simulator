// landmarks/center-a-bank.js: Bank of America, 4 North Main Street (OSM w89970155), the northeast corner of Farmington
// Avenue and Main Street. Built 1926 as the West Hartford Trust Company, the town's first bank (Milton Hayman,
// Colonial Revival); Connecticut Bank & Trust added the low wings and the drive-in in the 1950s. The West Hartford
// Chamber of Commerce (948 Farmington) is in the back.
//
// From photos (historicbuildingsct.com 2016: the North Main front and the corner from Farmington; Commons bus photo)
// and LiDAR: one tall storey of dark red-brown brick on a raised basement, a white classical cornice and a flat roof
// with a brick chimney. North Main front: four tall round-arched windows with white frames, keystones and fanlights,
// a pedimented white doorway in the middle, reached by steps and a ramp with black rails. Farmington side: three arched
// windows and a square one at the back. Lower flat-roofed brick wings to the north and east with white-framed
// rectangular windows. Lawn between the building and Farmington. LiDAR (USGS 2016): main roof 6.3 m above datum, about
// 6.8 m above the North Main sidewalk; wings 4.2-4.6 m; the ground falls about 3.5 m toward the east lot.
import { makeCenterKit, CA, board } from './center-a-kit.js';
import { text } from './sign-text.js';

export default function bank(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot, base } = kit;
  const Y = v => v - base;                       // absolute (LiDAR datum) height -> height above the pad
  const TOP = Y(6.4), WING = Y(4.6), FLOOR = Y(0.4);
  const E = kit.edges();
  const eWest = kit.edgeNear(26.55, -96, E);
  // the 1926 block: 14 m on Farmington x 20 m on North Main, in the southwest of the footprint
  const W = eWest, sAt = s => W.at(s, 0), inn = (s, d) => W.at(s, -d);
  const main = [sAt(0), inn(0, 14.2), inn(19.6, 14.2), sAt(19.6)];
  const BR = CA.brickDark;

  // ---- wings (whole footprint, low) and the main block ----
  kit.prism(ring, foot, WING, BR);
  kit.cap(ring, WING + 0.01, CA.roof, 0.3);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.1, e.len + 0.1, WING - 0.35, WING + 0.12, -0.3, 0.22, CA.white);       // white cornice band
    e.box(-0.1, e.len + 0.1, FLOOR - 0.25, FLOOR, -0.3, 0.12, CA.castStone);
  }
  kit.prism(main, foot, TOP, BR);
  kit.cap(main, TOP + 0.01, CA.roof, 0.35);
  const ME = kit.edges(main);
  const mWest = ME.reduce((b, e) => (Math.hypot(e.ax - main[3][0], e.az - main[3][1]) + Math.hypot(e.bx - main[0][0], e.bz - main[0][1]) < 1 ? e : b), ME[0]);
  const mSouth = ME.reduce((b, e) => (Math.hypot(e.ax - main[0][0], e.az - main[0][1]) + Math.hypot(e.bx - main[1][0], e.bz - main[1][1]) < 1 ? e : b), ME[0]);

  // classical cornice on all four sides of the main block
  for (const e of ME) {
    e.box(-0.2, e.len + 0.2, TOP - 1.05, TOP - 0.55, -0.3, 0.12, CA.white);   // frieze
    e.box(-0.45, e.len + 0.45, TOP - 0.55, TOP - 0.25, -0.3, 0.55, CA.white); // crown
    e.box(-0.35, e.len + 0.35, TOP - 0.25, TOP - 0.05, -0.3, 0.35, CA.white); // cap
    e.box(-0.1, e.len + 0.1, FLOOR - 0.1, FLOOR + 0.25, -0.3, 0.14, CA.castStone);  // water table
  }
  // a tall round-arched window: white frame, keystone, fanlight muntins
  const arched = (e, c, w = 2.3) => {
    const y0 = FLOOR + 1.0, ys = TOP - 3.0;
    kit.archSolid(e, c, w + 0.36, y0 - 0.05, ys, -0.05, 0.06, CA.white);
    kit.archSolid(e, c, w, y0, ys, -0.05, 0.14, CA.glassUp);
    e.box(c - w / 2 - 0.25, c + w / 2 + 0.25, y0 - 0.25, y0, -0.1, 0.2, CA.castStone);      // sill
    for (const f of [-0.17, 0.17]) e.box(c + f * w - 0.05, c + f * w + 0.05, y0, ys, -0.05, 0.2, CA.white);
    for (let k = 1; k < 3; k++) e.box(c - w / 2, c + w / 2, y0 + (ys - y0) * k / 3 - 0.05, y0 + (ys - y0) * k / 3 + 0.05, -0.05, 0.2, CA.white);
    e.box(c - w / 2, c + w / 2, ys - 0.05, ys + 0.05, -0.05, 0.2, CA.white);
    e.box(c - 0.22, c + 0.22, ys + w / 2 - 0.05, ys + w / 2 + 0.5, -0.1, 0.18, CA.white);  // keystone
  };
  // North Main front: arches at bays 1, 2, 4, 5; the pedimented door at 3
  {
    const e = mWest, L = e.len, step = L / 5;
    [0, 1, 3, 4].forEach(i => arched(e, step * (i + 0.5)));
    const c = L / 2;
    e.box(c - 1.5, c + 1.5, FLOOR, FLOOR + 3.3, 0, 0.3, CA.white);                         // door surround
    e.plane(c - 0.9, c + 0.9, FLOOR, FLOOR + 2.8, 0.32, '#3d434b');
    kit.pediment(e, c - 1.8, c + 1.8, FLOOR + 3.3, 1.1, 0, 0.42, CA.white);
    kit.archSolid(e, c, 1.8, FLOOR + 4.3, FLOOR + 4.3, -0.05, 0.1, CA.glassUp);                 // fanlight over the door
    // steps and the ramp with black rails
    e.box(c - 1.8, c + 1.8, foot, FLOOR, 0, 1.6, CA.castStone);
    e.box(c - 1.8, c + 1.8, foot, FLOOR * 0.5, 1.6, 2.4, CA.castStone);
    e.box(c - 9, c - 1.8, foot, FLOOR * 0.6, 0.3, 1.8, CA.castStone);
    for (const d of [0.4, 1.7]) e.box(c - 9, c - 1.9, FLOOR + 0.8, FLOOR + 0.86, d, d + 0.06, CA.dark);
    for (const s of [c + 1.95, c + 6]) e.box(c + 1.9, s, FLOOR + 0.8, FLOOR + 0.86, 1.5, 1.56, CA.dark);
  }
  // Farmington side: three arches, then a square window at the back
  {
    const e = mSouth, L = e.len;
    [2.0, 5.6, 9.2].forEach(c => arched(e, c * L / 14.2));
    const c = 12.4 * L / 14.2;
    e.plane(c - 0.75, c + 0.75, FLOOR + 1.0, FLOOR + 3.4, 0.05, CA.glassUp);
    e.box(c - 0.95, c + 0.95, FLOOR + 0.8, FLOOR + 1.0, -0.1, 0.2, CA.castStone);
    e.box(c - 0.9, c + 0.9, FLOOR + 3.4, FLOOR + 3.7, -0.1, 0.12, CA.white);
  }
  // the other two sides of the main block show above the wings: just the cornice (already there)
  // chimney (on the north wall of the main block)
  { const p = inn(19.2, 9); kit.box(p[0], TOP - 0.3, p[1], 1.0, 1.6, 0.8, BR); kit.box(p[0], TOP + 1.3, p[1], 1.15, 0.15, 0.95, CA.castStone); }

  // ---- the 1950s wings: white-framed rectangular windows ----
  for (const e of E) {
    if (e.len < 3) continue;
    // skip the parts of the footprint edges that the main block covers
    const onMain = e === eWest ? [0, 19.8] : null;
    const s0 = onMain ? onMain[1] + 0.8 : 1.0, s1 = e.len - 1.0;
    if (s1 - s0 < 2) continue;
    // keep away from the main block on the Farmington edge (it runs into the main block)
    const mid = e.at((s0 + s1) / 2, 0), inMain = (() => {
      const d1 = (mid[0] - main[0][0]) * W.nx + (mid[1] - main[0][1]) * W.nz;      // > -14.2 = within the main depth
      const t = (mid[0] - main[0][0]) * W.ux + (mid[1] - main[0][1]) * W.uz;
      return d1 > -14.4 && t < 19.8;
    })();
    if (inMain) continue;
    e.bays(s0, s1, 3.4, (c, bw, i) => {
      e.plane(c - 0.75, c + 0.75, FLOOR + 0.9, WING - 1.0, 0.05, CA.glassUp);
      e.box(c - 0.9, c + 0.9, FLOOR + 0.7, FLOOR + 0.9, -0.1, 0.18, CA.castStone);
      e.box(c - 0.85, c + 0.85, WING - 1.0, WING - 0.85, -0.1, 0.12, CA.white);
      for (const f of [-0.75, 0, 0.75]) e.box(c + f - 0.04, c + f + 0.04, FLOOR + 0.9, WING - 1.0, 0, 0.1, CA.white);
    });
  }
  // the Bank of America pylon at the corner (Street View Sep 2024): a red post, a white panel with the red-and-blue flag
  // mark and the name, on the lawn in front of Farmington
  {
    const p = W.at(-3.5, 3.5), g = Y(ctx.heightAt(p[0], p[1])), ry = Math.atan2(-mSouth.uz, mSouth.ux);
    kit.box(p[0], g - 0.3, p[1], 0.3, 3.6, 0.3, '#c8202f');
    kit.box(p[0], g + 2.2, p[1], 2.6, 1.0, 0.25, CA.white, ry);
    const a = [p[0] - mSouth.ux * 1.3, p[1] - mSouth.uz * 1.3], b = [p[0] + mSouth.ux * 1.3, p[1] + mSouth.uz * 1.3];
    for (const F of [kit.frame(a[0], a[1], b[0], b[1]), kit.frame(b[0], b[1], a[0], a[1])]) {
      for (const [k, col] of [[0, '#c8202f'], [1, '#1f4c94'], [2, '#c8202f']]) F.box(1.85, 2.35, g + 2.95 - k * 0.14, g + 3.03 - k * 0.14, 0.13, 0.17, col);
      text(F, 1.3, g + 2.35, 'BANK OF AMERICA', { h: 0.2, col: '#1f4c94', d: 0.17, w: 2.2 });
    }
  }
  return kit.mesh();
}
