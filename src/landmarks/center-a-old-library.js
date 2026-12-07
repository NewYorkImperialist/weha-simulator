// landmarks/center-a-old-library.js: the 1917 Noah Webster Memorial Library, 7 North Main Street (OSM w155542125), at
// the southwest corner of North Main and Brace Road. The town's first public library (1917-1937; Davis & Brooks,
// Colonial / Georgian Revival; National Register 1981), now shops and offices.
//
// From the Commons photo (Daderot, August 2008, from across North Main) and Wikipedia / NRHP: red brick with white
// marble and wood trim on a raised basement; a massive four-column classical portico with a fully pedimented gable and
// an oculus, over steps; the entrance under a half-round fanlight; tall multi-pane sash windows either side; Palladian
// windows at the ends; a white modillion cornice. LiDAR (USGS 2016): eaves about 7 m above North Main, a low hipped roof
// with a north-south ridge at 9.2 m, and a small lantern at the middle of the ridge to about 12 m.
// Google Street View (Sep 2024, visual reference only): now Oksana; OKSANA in dark letters on the portico frieze and a
// low white monument sign on the North Main lawn.
import { makeCenterKit, CA } from './center-a-kit.js';
import { makeDress, text } from './sign-text.js';

export default function oldLibrary(ctx) {
  const kit = makeCenterKit(ctx), { foot, base } = kit, D = makeDress(ctx, kit);
  const Y = v => v - base;                        // LiDAR datum height -> above the pad
  const FLOOR = Y(2.4), EAVE = Y(8.3), RIDGE = Y(10.4);
  // the main rectangle (the footprint less the porch bump on North Main)
  const R = [[-20.5, -127.9], [-20.2, -108.2], [-35.0, -108.7], [-35.3, -126.4]];
  const BR = CA.brickDark;
  kit.fascia = CA.white;

  kit.prism(R, foot, EAVE, BR);
  const RE = kit.edges(R);
  const eFront = RE.reduce((b, e) => (Math.abs((e.ax + e.bx) / 2 + 20.35) < 0.5 ? e : b), RE[0]);
  for (const e of RE) {
    e.box(-0.1, e.len + 0.1, foot, FLOOR - 0.9, -0.3, 0.1, CA.castStone);                 // basement in stone
    e.box(-0.15, e.len + 0.15, FLOOR - 0.95, FLOOR - 0.7, -0.3, 0.22, CA.white);           // water table
    // cornice: frieze, modillion band, crown
    e.box(-0.15, e.len + 0.15, EAVE - 0.95, EAVE - 0.45, -0.3, 0.12, CA.white);
    e.box(-0.35, e.len + 0.35, EAVE - 0.45, EAVE - 0.3, -0.3, 0.42, CA.white);
    e.box(-0.5, e.len + 0.5, EAVE - 0.3, EAVE, -0.3, 0.62, CA.white);
    e.bays(0.2, e.len - 0.2, 0.75, c => e.box(c - 0.1, c + 0.1, EAVE - 0.5, EAVE - 0.45, 0.1, 0.4, CA.white));
  }
  // tall multi-pane sash window
  const sash = (e, c, w = 1.5, y0 = FLOOR + 0.5, y1 = EAVE - 1.6) => {
    e.plane(c - w / 2, c + w / 2, y0, y1, 0.05, CA.glassUp);
    e.box(c - w / 2 - 0.18, c + w / 2 + 0.18, y0 - 0.22, y0, -0.1, 0.18, CA.white);
    e.box(c - w / 2 - 0.18, c + w / 2 + 0.18, y1, y1 + 0.4, -0.1, 0.14, CA.white);
    e.box(c - w / 2 - 0.12, c - w / 2, y0, y1, 0, 0.1, CA.white); e.box(c + w / 2, c + w / 2 + 0.12, y0, y1, 0, 0.1, CA.white);
    e.box(c - w / 2, c + w / 2, (y0 + y1) / 2 - 0.05, (y0 + y1) / 2 + 0.05, 0, 0.1, CA.white);
    for (const f of [-1 / 3, 1 / 3]) e.box(c + f * w - 0.03, c + f * w + 0.03, y0, y1, 0, 0.08, CA.white);
    e.plane(c - w / 2, c + w / 2, FLOOR - 2.0, FLOOR - 1.25, 0.12, CA.glass);                // basement light
  };
  // Palladian window: an arched centre light between two lower side lights
  const palladian = (e, c) => {
    const y0 = FLOOR + 0.5, ys = EAVE - 2.6;
    kit.archSolid(e, c, 1.9, y0 - 0.05, ys, 0, 0.08, CA.white);
    kit.archSolid(e, c, 1.6, y0, ys, 0, 0.1, CA.glassUp);
    for (const sd of [-1, 1]) { const cc = c + sd * 1.55; e.plane(cc - 0.5, cc + 0.5, y0, ys, 0.05, CA.glassUp); e.box(cc - 0.6, cc + 0.6, ys, ys + 0.25, -0.1, 0.14, CA.white); }
    e.box(c - 2.25, c + 2.25, y0 - 0.22, y0, -0.1, 0.18, CA.white);
    for (const s of [c - 2.1, c - 0.95, c + 0.95, c + 2.1]) e.box(s - 0.08, s + 0.08, y0, ys, 0, 0.12, CA.white);
  };
  for (const e of RE) {
    if (e === eFront) {
      const L = e.len, mid = L / 2;
      [mid - 6.6, mid - 3.9, mid + 3.9, mid + 6.6].forEach(c => sash(e, c));
      // door under a half-round fanlight
      e.plane(mid - 0.95, mid + 0.95, FLOOR, FLOOR + 2.9, 0.06, '#3a3631');
      kit.archSolid(e, mid, 2.2, FLOOR + 2.9, FLOOR + 2.9, 0.0, 0.09, CA.white);
      kit.archSolid(e, mid, 1.9, FLOOR + 2.95, FLOOR + 2.95, 0.0, 0.11, CA.glassUp);
      e.box(mid - 1.2, mid + 1.2, FLOOR, FLOOR + 2.95, -0.1, 0.1, CA.white);
      // the portico: 4 columns on a stone porch, entablature, pediment with an oculus
      const PD = 2.6, PW = 8.2, cols = [-3.6, -1.25, 1.25, 3.6];
      e.box(mid - PW / 2 - 0.3, mid + PW / 2 + 0.3, foot, FLOOR, 0, PD + 0.4, CA.castStone);
      for (let k = 0; k < 4; k++) e.box(mid - 2.0, mid + 2.0, foot, FLOOR - 0.3 * (k + 1), PD + 0.4 + k * 0.38, PD + 0.78 + k * 0.38, CA.castStone); // steps
      for (const d of cols) { const p = e.at(mid + d, PD - 0.1); kit.column(p[0], p[1], 0.32, FLOOR, EAVE - 0.95, CA.white); }
      e.box(mid - PW / 2, mid + PW / 2, EAVE - 0.95, EAVE, 0, PD + 0.25, CA.white);          // entablature
      e.box(mid - PW / 2 - 0.15, mid + PW / 2 + 0.15, EAVE - 0.05, EAVE + 0.15, 0, PD + 0.4, CA.white);
      kit.pediment(e, mid - PW / 2 - 0.15, mid + PW / 2 + 0.15, EAVE + 0.15, 2.2, 0.0, PD + 0.4, CA.white);
      kit.archSolid(e, mid, 0.75, EAVE + 0.75, EAVE + 1.12, PD + 0.42, PD + 0.46, CA.glassUp); // oculus
      text(e, mid, EAVE - 0.78, 'OKSANA', { h: 0.5, col: '#2a2a2e', d: PD + 0.32, w: 4.0 });         // on the frieze
      // the monument sign on the lawn, south of the steps
      {
        const c = mid - 6.0, d = PD + 3.2, [x, z] = e.at(c, d), y = D.gy(x, z);
        e.box(c - 1.2, c + 1.2, y - 0.2, y + 0.25, d - 0.3, d + 0.3, CA.castStone);
        e.box(c - 1.0, c + 1.0, y + 0.25, y + 1.15, d - 0.15, d + 0.15, CA.white);
        text(e, c, y + 0.55, 'OKSANA', { h: 0.32, col: '#2a2a2e', d: d + 0.21, w: 1.7 });
      }
    } else if (e.len < 17) {
      palladian(e, e.len / 2);
      sash(e, 2.6, 1.2); sash(e, e.len - 2.6, 1.2);
    } else {
      e.bays(1.5, e.len - 1.5, 3.6, c => sash(e, c, 1.4));
    }
  }
  // low hipped slate roof, ridge north-south, and the white lantern at the middle of the ridge
  kit.pitched(R[0], R[1], R[2], R[3], EAVE, RIDGE, CA.slate, { hip: 7.4, over: 0.15 });
  const mid = [(R[0][0] + R[1][0] + R[2][0] + R[3][0]) / 4, (R[0][1] + R[1][1] + R[2][1] + R[3][1]) / 4];
  kit.cyl(mid[0], mid[1], 1.05, 1.05, RIDGE - 0.6, RIDGE + 1.6, CA.white, 8);
  kit.cyl(mid[0], mid[1], 1.2, 1.2, RIDGE + 1.6, RIDGE + 1.85, CA.white, 8);
  kit.cyl(mid[0], mid[1], 1.15, 0.12, RIDGE + 1.85, RIDGE + 3.0, CA.slate, 8);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; kit.box(mid[0] + Math.cos(a) * 1.0, RIDGE + 0.4, mid[1] + Math.sin(a) * 1.0, 0.3, 0.9, 0.3, CA.glass, -a); }
  // two brick chimneys on the side slopes
  kit.box(-31.5, EAVE - 0.5, -112, 0.9, RIDGE - EAVE + 1.2, 0.7, BR);
  kit.box(-31.5, EAVE - 0.5, -123, 0.9, RIDGE - EAVE + 1.2, 0.7, BR);
  return kit.mesh();
}
