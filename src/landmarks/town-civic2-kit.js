// landmarks/town-civic2-kit.js: helpers for the town-civic2-*.js builders, the "recognisable buildings still to
// hand-build (2026-12-07)" pass (docs/TOWN-EXPANSION-PLAN.md): Center gaps, civic buildings, campuses and private
// schools. Builds on town-extra2-kit.js (makeX2: shed, band, gableOn, solar) and through it every town kit (block,
// store, hall, hip, gable, ribbon, sign, text, rtus, monument, flagpole, anchor, world frames).
//
// What this adds:
// - W / fr: a builder in town metres on either route. at(townC) returns { W, fr }: W maps a town point into the
//   ring's frame (identity on town-route records, anchor() for Center-bbox records), fr a world-aligned frame there
//   (fr.box(x0, z0, x1, z1) clips the ring to a town-metre box, z0 the north edge).
// - fascia(): a deep flat roof edge (a soffit slab proud of every outer wall, a coloured fascia band on its face).
// - balconies(): stacked balcony slabs with dark rails in bays on an edge frame (apartment fronts).
// - bandWin(): rows of horizontal windows per storey on an edge frame (1950s-60s schools, offices).
// - campanile(): a free-standing slab bell tower (a bell in an opening near the top).
// Layered planes stay >= 5 cm apart.
import { makeX2, X2 } from './town-extra2-kit.js';

export const C2 = {
  ...X2,
  woodBrown: '#6b5544', woodDark: '#4f3e33', fieldstone: '#8b8379', shingleBrown: '#77706a', fasciaGreen: '#2f4f3e',
  brickSchool: '#87463a', brickBrown: '#7e4a3a', panelGrey: '#a9adb0', panelCharcoal: '#4a4d52', panelWhite: '#e9e8e3',
  stuccoCream: '#e6dcc6', redDoor: '#9a2a24', fireRed: '#b3262a', uspsBlue: '#2a4a86', poolBlue: '#7fa9c9',
};

export function makeC2(ctx) {
  const K = makeX2(ctx);

  // townC: the ring's bbox centre in town metres for a Center-bbox record (data/weha.json), or null on the town route
  function at(townC = null) {
    const W = townC ? K.anchor(townC) : (x, z) => [x, z];
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of K.ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const c = townC ?? [(x0 + x1) / 2, (z0 + z1) / 2];
    const fr = K.frame(c[0], c[1], W);
    return { W, fr, gy: (x, z) => K.gy(...W(x, z)) };
  }

  // a deep flat roof edge on outer walls E at kit y: soffit slab `out` metres proud, fascia band fh tall
  function fascia(E, y, { out = 1.2, fh = 0.6, col = C2.fasciaGreen, soffit = C2.white } = {}) {
    for (const e of E) {
      if (e.len < 0.5) continue;
      e.box(-out, e.len + out, y - 0.15, y, 0.02, out, soffit);
      e.box(-out - 0.05, e.len + out + 0.05, y - 0.05, y + fh - 0.05, out, out + 0.12, col);
    }
  }

  // balconies on edge frame E: bays of width bay between s0..s1, one slab + rail per storey from y0 up by step, n storeys
  function balconies(E, s0, s1, bay, y0, step, n, { w = 2.6, dp = 1.5, slab = C2.panelWhite, rail = C2.charcoal, door = C2.glassDark, every = 1 } = {}) {
    E.bays(s0, s1, bay, (c, bw, i) => {
      if (i % every) return;
      for (let k = 0; k < n; k++) {
        const y = y0 + k * step;
        E.plane(c - w / 2 + 0.2, c + w / 2 - 0.2, y + 0.05, y + 2.3, 0.38, door);
        E.box(c - w / 2, c + w / 2, y - 0.2, y, 0, dp, slab);
        E.box(c - w / 2, c + w / 2, y + 0.95, y + 1.05, dp - 0.08, dp, rail);
        E.box(c - w / 2, c + w / 2, y, y + 1.0, dp - 0.04, dp - 0.02, rail === C2.charcoal ? '#3a3c40' : rail);
      }
    });
  }

  // rows of horizontal windows on edge frame E (s0..s1): one band per [y0, y1] with mullions every `step`
  function bandWin(E, s0, s1, rows, { glass = C2.glassDark, mull = C2.charcoal, step = 1.4, panel = null, panelH = 0.9 } = {}) {
    for (const [y0, y1] of rows) {
      K.ribbon(E, s0, s1, y0, y1, { glass, mull, step });
      if (panel) E.plane(s0, s1, y0 - panelH, y0 - 0.05, 0.03, panel);
    }
  }

  // a slab bell tower at world (x, z) in the ring's frame, w wide (along ang), dp deep, h tall, an opening with a bell
  function campanile(x, z, h, { w = 2.4, dp = 0.9, ang = 0, col = C2.woodBrown, bell = '#3c3a36', y0 = null } = {}) {
    const g = y0 ?? K.gy(x, z), ux = Math.cos(ang), uz = -Math.sin(ang);
    const E = K.eframe(x - ux * w / 2, z - uz * w / 2, x + ux * w / 2, z + uz * w / 2, 1);
    E.box(0, w, g - 0.6, g + h, -dp, 0, col);                                  // the slab (front face at d = 0)
    E.box(-0.12, w + 0.12, g + h, g + h + 0.25, -dp - 0.12, 0.12, C2.woodDark);  // a cap
    E.plane(0.45, w - 0.45, g + h - 3.6, g + h - 1.2, 0.05, '#1f1d1b');           // the opening
    E.plane(0.45, w - 0.45, g + h - 3.6, g + h - 1.2, -dp - 0.05, '#1f1d1b');
    const [bx, bz] = E.at(w / 2, -dp / 2);
    K.cyl(bx, bz, 0.55, 0.3, g + h - 3.0, g + h - 2.1, bell, 10);
    // a cross standing on the cap
    K.box(bx, g + h + 0.25, bz, 0.14, 1.6, 0.14, C2.woodDark, ang);
    K.box(bx, g + h + 1.15, bz, 0.8, 0.14, 0.14, C2.woodDark, ang);
  }

  return { ...K, K, C2, at, fascia, balconies, bandWin, campanile };
}
