// landmarks/town-extra2-misc.js: the rest of the second pass of generic non-residential buildings (ranking in
// town-extra-index.js): the second building of the former UConn West Hartford campus at 1800 Asylum Ave, the former
// Saint Brigid School on Mayflower St, the Hartford Golf Club's grounds-keeping building on Norwood Rd and the retail
// block at 585 Prospect Ave.
//
// Sources: OSM (Saint Brigid School, 100 Mayflower St, tagged disused; Grounds-keeping Building, Hartford Golf Club);
// the state's land-transfer notice for the former UConn Greater Hartford campus (1800 Asylum Ave: vacant since 2017);
// listings for 585-595 Prospect Ave (retail); CT CAMA 2026 (years, walls, use); CT 3D Buildings 2023 and the CT ECO
// 2023 DSM / DEM per 3 m cell (part heights, roof minus the median ground around the footprint: numbers in each
// builder); CT ECO 2023 orthoimagery (roof plans, colours, the solar panels on the golf building). No ground photos:
// facades are guesses from era and type; sign boards are blank.
import { makeX2, X2 } from './town-extra2-kit.js';

// 1800 Asylum Ave (ct23/856296/0), 1964 (CAMA: school / civic, concrete), the campus's second large building, a
// three-storey block (~12.2, long axis u = [0.912, -0.41]) with a lower wing at its north-east end (~8.2, t > 2228 with
// t = x*0.912 - z*0.41). Guesses: precast panels with ribbon windows per floor (like the main building), brick end
// walls, the entrance on the south-west front toward the campus lawn.
export function asylum1800b(ctx) {
  const K = makeX2(ctx), F = K.tfr([0.912, -0.41]);
  const main = K.band(F, null, 2228.3), wing = K.band(F, 2228.3, null);
  const floors = (e, h, n) => { for (let k = 0; k < n; k++) { const y0 = 1.0 + k * (h - 1.0) / n; K.ribbon(e, 1.2, e.len - 1.2, y0, y0 + 1.8, { step: 1.5, glass: X2.glassDark }); e.box(-0.05, e.len + 0.05, y0 - 0.4, y0 - 0.1, -0.1, 0.12, X2.precast); } };
  if (main) {
    const E = K.block(main, 12.2, { wall: X2.concreteWarm, coping: X2.white, cap: X2.roofLight, windows: false, base: 0.6 });
    for (const e of E) {
      if (e.len < 6) continue;
      const end = Math.abs(e.nx * F.u[0] + e.nz * F.u[1]) > 0.8;
      if (end) e.box(0.2, e.len - 0.2, 0.6, 11.6, -0.1, 0.06, X2.brickBuff); else floors(e, 12.2, 3);
    }
    const fE = K.facingEdge(E, [-0.41, -0.912].map(v => -v), 0.8, 20);
    if (fE) { const c = fE.len * 0.5; fE.box(c - 3, c + 3, 3.2, 3.5, 0, 2.6, X2.white); fE.plane(c - 2, c + 2, 0.05, 3.0, 0.2, X2.glassTeal); }
    K.rtus(main, 12.2, 5, { seed: 97 });
  }
  if (wing) { const E = K.block(wing, 8.2, { wall: X2.concreteWarm, coping: X2.white, cap: X2.roofDark, windows: false, base: 0.6, others: [main].filter(Boolean) }); for (const e of E) if (e.len > 5) floors(e, 8.2, 2); }
  return K.mesh();
}

// The former Saint Brigid School (ct23/856446/0), 100 Mayflower St, 1961 (CAMA: school / civic, concrete; OSM: a
// disused school). DSM: a two-storey block at the north (~10, z < 2904) on the circular drive, a one-storey link
// (~6.2) and a long two-storey classroom wing to the south (~10). Guesses: buff brick, tall classroom windows, the
// entrance on the north front.
export function stBrigid(ctx) {
  const K = makeX2(ctx);
  const N = K.wbox(null, null, null, 2904), L = K.wbox(null, 2904, null, 2918), S = K.wbox(null, 2918, null, null);
  const o = { wall: X2.brickTan, coping: X2.precast, cap: X2.roofDark, base: 0.6, trim: X2.precast, bay: 3.4, w: 2.2 };
  if (N) {
    const E = K.block(N, 10.0, { ...o, n: 2 });
    const fE = K.facingEdge(E, [0.28, -0.96], 0.7, 10);
    if (fE) { const c = fE.len / 2; fE.box(c - 2.4, c + 2.4, K.foot, 9.6, -0.1, 0.5, X2.precast); fE.plane(c - 1.4, c + 1.4, 0.05, 2.8, 0.55, X2.glassTeal); fE.box(c - 3.2, c + 3.2, 3.0, 3.3, 0, 2.4, X2.white); fE.plane(c - 1.6, c + 1.6, 3.9, 8.6, 0.55, X2.glassDark); }
  }
  if (L) K.block(L, 6.2, { ...o, n: 1, others: [N, S].filter(Boolean) });
  if (S) K.block(S, 10.0, { ...o, n: 2 });
  K.rtus(S ?? K.ring, 10.0, 3, { seed: 101 });
  return K.mesh();
}

// Grounds-keeping Building, Hartford Golf Club (ct23/722462/0), 134 Norwood Rd, 1955 (CAMA: stucco), one storey
// (~5.8) by Simsbury Rd; solar panels over the west third of its roof (ortho). Guesses: painted metal siding, wide
// equipment doors on the yard side (south-east), no sign.
export function golfGrounds(ctx) {
  const K = makeX2(ctx), f = K.fit(K.ring), { F } = f;
  const E = K.shed(K.ring, 5.8, { wall: X2.greenDoor, cap: X2.roofWhite, coping: X2.white, docks: [{ dir: [0.4, 0.92], n: 4, w: 3.8, h: 3.8, sill: 0.05, canopy: false, frac: [0.12, 0.88] }], pil: 5 });
  // the panels cover the west third: take the end of the long axis that lies further west
  const sm = (f.s0 + f.s1) / 2, westLow = F.xz(f.t0, sm)[0] < F.xz(f.t1, sm)[0], L = (f.t1 - f.t0) * 0.38;
  const P = westLow ? K.clip(K.ring, F, f.t0, f.t0 + L, f.s0, f.s1) : K.clip(K.ring, F, f.t1 - L, f.t1, f.s0, f.s1);
  if (P && P.length >= 3) K.solar(P, F, 5.8, { pitch: 2.2, inset: 1.2 });
  void E;
  return K.mesh();
}

// 585 Prospect Ave (ct23/976767/0), 1920 (CAMA: commercial, brick; CT 3D a low gable, eave 3.8, 5.4 m): a one-
// storey retail block (~5.4, white membrane) facing Prospect Ave (east), with a narrow wing running south along its
// west side. Tenants unknown (listings: 585-595 Prospect Ave, retail): blank sign boards.
export function prospect585(ctx) {
  const K = makeX2(ctx);
  K.store(K.ring, { h: 5.4, front: [1, 0], parapet: 6.2, wall: X2.brickRed, trim: X2.lime, cap: X2.roofWhite, shop: 3.4, bay: 3.0,
    signs: [[0.25, '', X2.charcoal, X2.white, 6], [0.72, '', X2.navy, X2.white, 6]], signY: 4.0, signH: 0.95, sideShop: true, rtu: 5, seed: 103 });
  return K.mesh();
}
