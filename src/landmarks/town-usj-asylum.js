// landmarks/town-usj-asylum.js: Asylum Ave landmarks east of the University of Saint Joseph (town route): the Pond
// House in Elizabeth Park (the Elizabeth Pond Memorial Building, 1959, "contemporary style"; the Pond House Cafe).
//
// Sources: OSM (w486686651, inside Elizabeth Park w43441054), CT 3D Buildings 2023 (record ct23/975630/0: a main
// hall under a low gable, ridge 7.3 running WSW-ENE, eaves ~5.7; a south wing with a gable ridge 6.3, eaves ~3.4),
// CT ECO Ortho_2023 (brown shingle roofs, the terrace on the pond side), the Elizabeth Park Conservancy's page text
// (1959, renovated 1996-97, the Garden Room's floor-to-ceiling "cathedral" windows facing the pond). No ground photo
// could be fetched: walls, glazing and colours are guessed.
import { makeUJ, UJ } from './town-usj-kit.js';

export function pondHouse(ctx) {
  const K = makeUJ(ctx), { ring } = K;
  const { F, sAt } = K.frameOf(ring, [1, 0]);
  const sR = sAt(3244, -1525.8), wood = '#7b5f4a', roof = '#6c5a50', stone = '#a59b8c';
  let t0 = 1e9, t1 = -1e9; for (const p of ring) { const t = F.ts(p)[0]; t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
  const main = K.clip(ring, F, -1e4, 1e4, sR - 7.2, sR + 7.2);
  const rest = [K.clip(ring, F, -1e4, 1e4, -1e4, sR - 7.2), K.clip(ring, F, -1e4, 1e4, sR + 7.2, 1e4)].filter(Boolean);
  const pond = [0.75, -0.66];                                                   // the pond lies to the east / north-east
  const dressMain = e => {
    e.box(-0.05, e.len + 0.05, K.foot, 0.9, -0.2, 0.08, stone);
    if (K.facing(e, pond) > 0.3 && e.len > 4) {                                  // the Garden Room's tall windows
      e.bays(0.6, e.len - 0.6, 2.2, c => { e.plane(c - 0.95, c + 0.95, 0.9, 5.2, 0.04, UJ.glassBlue); e.box(c + 1.0, c + 1.15, 0.9, 5.4, 0, 0.1, UJ.white); });
    } else if (e.len > 3) K.winRows(e, 0.8, e.len - 0.8, [[1.1, 2.6]], { bay: 3.0, w: 1.4, muntin: false });
  };
  if (main) {
    K.prism(main, K.foot, 5.6, wood);
    for (const e of K.outerEdges(main, rest)) dressMain(e);
    K.gable(F.xz(t0 - 0.2, sR), F.u, F.v, t1 - t0 + 0.4, 14.4, 5.6, 7.3, roof, wood, 0.5, [true, true]);
  }
  for (const r of rest) {
    K.prism(r, K.foot, 3.4, wood);
    for (const e of K.outerEdges(r, [main].filter(Boolean))) { e.box(-0.05, e.len + 0.05, K.foot, 0.9, -0.2, 0.08, stone); if (e.len > 3) K.winRows(e, 0.8, e.len - 0.8, [[1.0, 2.5]], { bay: 2.8, w: 1.4, muntin: false }); }
    K.hip(K.insetRing(r, -0.4), 3.2, 6.2, 4.2, roof);
  }
  // the chimney and a sign board facing the drive (west)
  const [cx, cz] = F.xz((t0 + t1) / 2 - 4, sR + 2);
  K.chimney(cx, cz, 6, 8.4, 1.2, 1.2, stone);
  return K.mesh();
}
