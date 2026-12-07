// landmarks/town-rest3-south.js: hand-built B entries of the 2026-12-07 survey south and east of Park Rd (town route,
// CT 2023 footprints): the industrial plant at 1 Charter Oak Blvd and the gas station canopy on New Park Ave.
//
// Sources: Google Street View (Aug 2022 - Jul 2024, visual reference only, never textures), CT ECO 2023 orthoimagery
// and DSM minus DEM (part heights in each comment), CT 3D Buildings 2023, CT CAMA 2026. Guesses are marked.
import { makeR3, R3 } from './town-rest3-kit.js';

// The industrial plant at 1 Charter Oak Blvd (ct23/856417/0; CAMA 1942, brick, 21,600 m2). Street View (Aug 2022,
// from Charter Oak Blvd): long cream metal-clad walls with a band of factory sash near the top, lower brick parts.
// Ortho + DSM: the north hall ~8.5 m under four long north-south roof monitors (to ~9.5 m), the south block (z > 2550)
// ~5.5 m with a flat roof. The monitors' glazing, the dock count and the brick base are guesses.
export function charterOak(ctx) {
  const K = makeR3(ctx);
  const N = K.wb(null, null, null, 2552), S = K.wb(null, 2552, null, null);
  const all = [N, S].filter(Boolean), oth = r => all.filter(q => q !== r);
  const cream = '#e3ddc8', rib = '#cfc8b0';
  if (N) {
    const E = K.block(N, 8.4, { wall: cream, coping: '#f0ece0', cap: R3.roofDark, windows: false, base: 0, others: oth(N) });
    for (const e of E) {
      if (e.len < 2) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 1.2, -0.2, 0.08, '#8e4a3a');
      if (e.len > 8) {
        K.ribs(e, 0.4, e.len - 0.4, 4.6, 8.3, { d: 0.1, col: cream, rib, step: 2.2 });
        K.ribbon(e, 1.0, e.len - 1.0, 1.9, 3.7, { step: 2.4, glass: '#5f6b72', mull: '#e8e4d8' });
      }
    }
    const F = K.axes([0, 0], [0, 1]);                                     // t = z (south), s = x
    // roof monitors: low glazed walls under a shallow gable (glass as one panel per side, no mullions: they ran to 12k
    // triangles on these 150 m runs)
    for (const [x, z0, z1] of [[2578, 2382, 2532], [2596, 2382, 2532], [2614, 2382, 2532], [2632, 2386, 2440]]) {
      const r = K.rect(F, z0, z1, x - 2.5, x + 2.5);
      K.prism(r, 8.3, 9.4, cream);
      K.gable(F.xz(z0, x), F.u, F.v, z1 - z0, 5.0, 9.4, 10.0, R3.roofDark, cream, 0.25, [true, true]);
      for (const e of K.edges(r)) if (e.len > 6) { e.plane(0.6, e.len - 0.6, 8.55, 9.25, 0.05, '#6d7a80'); e.bays(0.6, e.len - 0.6, 12, (c, bw) => e.box(c + bw / 2 - 0.08, c + bw / 2 + 0.08, 8.5, 9.3, 0, 0.12, cream)); }
    }
    K.rtus(N, 8.4, 6, { seed: 71 });
  }
  if (S) {
    const E = K.block(S, 5.6, { wall: '#8e4a3a', coping: '#d8d2c4', cap: R3.roofDark, windows: false, base: 0, others: oth(S) });
    for (const e of E) {
      if (e.len < 2) continue;
      K.backWall(e, 5.6, { col: '#8e4a3a', pil: 6 });
      if (e.len > 20 && K.facing(e, [0, 1]) > 0.7) K.docks(e, 4, e.len - 4, 3, { sill: 1.1 });
      else if (e.len > 10) K.winRows(e, 1.5, e.len - 1.5, [[1.6, 3.6]], { bay: 4.0, w: 2.4, frame: '#d8d2c4', muntin: true });
    }
    K.rtus(S, 5.6, 6, { seed: 72 });
  }
  return K.mesh();
}

// Gas station canopy on New Park Ave by Flatbush Ave (ct23/980419/0; CT 3D flat 5.0 m): a flat white canopy on posts
// over two pump islands. The brand stripe and the island count are guesses.
export function npCanopy(ctx) {
  const K = makeR3(ctx);
  K.gasCanopy(5.0, { fascia: R3.white, stripes: [['#c8202a', 0.25]], islands: 2 });
  return K.mesh();
}
