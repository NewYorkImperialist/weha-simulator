// landmarks/town-troutbrook-kit.js: helpers for the town-troutbrook-*.js builders: the commercial buildings in the
// east part of the Center bbox (Farmington Ave at Trout Brook Dr, Park Rd from Butler's to Quaker Lane South). They
// are keyed by the Center's OSM ids (data/weha.json), so their rings come in the Center's frame on both routes
// (town-world.js builds the Center landmarks in the Center frame and moves them). The builders give positions in
// Center metres through K.anchor() with the ring's Center bbox centre (a no-op on both routes today, but it keeps
// the numbers tied to the footprint if the Center frame is ever re-baked).
//
// Builds on town-parkrd-kit.js (makePR: fit, shopHouse, shopBlock, gasCanopy, and through it store(), canopy(),
// pylon(), sign(), gable(), hip()). What this adds:
// - gambrel(): a gambrel roof (two pitches a side) over a rectangle of a frame, with pentagonal end walls.
// - islandsAlong(): posts + pump islands for canopy(), spaced along t of a frame, each island running along s.
import { makePR, PR } from './town-parkrd-kit.js';

export const TB = {
  ...PR,
  shellYellow: '#f7c600', shellRed: '#d6261d', brickOld: '#8e4a3a', brickDark: '#6f3a2e', butlerBrown: '#7b6a55',
  shingle: '#55565a', block: '#dcd5c8', mortar: '#cfc7b8', canopyTop: '#c9cbcc',
};

export function makeTB(ctx) {
  const K = makePR(ctx);

  // Gambrel roof over rect (t0..t1, s0..s1) of frame F, ridge along t: steep lower slopes from the eave (kit y) up to
  // the knee at kin in from each side, shallow upper slopes to the ridge. ends: pentagonal gable walls (wall colour).
  function gambrel(F, t0, t1, s0, s1, eave, knee, ridge, { roof = TB.shingle, wall = TB.vWhite, kin = null, ov = 0.3, ends = [true, true] } = {}) {
    const W = s1 - s0, k = kin ?? W * 0.2, sm = (s0 + s1) / 2;
    const P = (t, s, y) => { const [x, z] = F.xz(t, s); return [x, y, z]; };
    const dropLo = (knee - eave) / k * ov;
    const prof = [[s0 - ov, eave - dropLo], [s0 + k, knee], [sm, ridge], [s1 - k, knee], [s1 + ov, eave - dropLo]];
    for (let i = 0; i < 4; i++) {
      const [sa, ya] = prof[i], [sb, yb] = prof[i + 1], ns = (i < 2 ? -1 : 1);
      const dir = [F.v[0] * ns, 1, F.v[1] * ns];
      K.quad(P(t0 - ov, sa, ya), P(t1 + ov, sa, ya), P(t1 + ov, sb, yb), P(t0 - ov, sb, yb), roof, dir);
    }
    ends.forEach((on, i) => {
      if (!on) return;
      const t = i ? t1 : t0, sd = i ? 1 : -1, out = [F.u[0] * sd, 0, F.u[1] * sd];
      K.quad(P(t, s0, eave), P(t, s1, eave), P(t, s1 - k, knee), P(t, s0 + k, knee), wall, out);
      K.tri(P(t, s0 + k, knee), P(t, s1 - k, knee), P(t, sm, ridge - 0.05), wall, out);
      const tv = t + sd * ov;                                            // verge boards so the profile reads end-on
      for (let j = 0; j < 4; j++) {
        const [sa, ya] = prof[j], [sb, yb] = prof[j + 1];
        K.quad(P(tv, sa, ya), P(tv, sb, yb), P(tv, sb, yb - 0.2), P(tv, sa, ya - 0.2), roof, out);
      }
    });
  }

  // posts and pump islands for canopy(): n islands at even spacing along t (tA..tB) of frame F, centred at s = sc,
  // each island `len` long running along s
  function islandsAlong(F, tA, tB, sc, n, len = 5) {
    const ry = Math.atan2(-F.v[1], F.v[0]), posts = [], islands = [];
    for (let i = 0; i < n; i++) {
      const t = tA + (tB - tA) * (n === 1 ? 0.5 : i / (n - 1)), [x, z] = F.xz(t, sc);
      posts.push([x, z]); islands.push([x, z, ry, len]);
    }
    return { posts, islands };
  }

  return { ...K, K, TB, gambrel, islandsAlong };
}
