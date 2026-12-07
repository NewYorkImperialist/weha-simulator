// landmarks/town-civic2-civic.js: town and public buildings of the 2026-12-07 survey (docs/TOWN-EXPANSION-PLAN.md):
// Fire Stations 1 and 5, the Shield Street post office, Cornerstone Aquatics Center, Beth El Temple, the Public Works
// yard on Brixton St and the CTfastrak Flatbush Ave station shelter. Town route (CT 2023 footprints, town metres).
//
// Sources: Google Street View (2007-2024 panoramas, viewed as reference only), CT 3D Buildings 2023 (eave / ridge),
// CT ECO 2023 orthoimagery and DSM minus DEM per 6-8 m cell (heights quoted per builder), CT CAMA 2026 (years, walls),
// OSM. Guesses are marked as such.
import { makeC2, C2 } from './town-civic2-kit.js';

// West Hartford Fire Department Station 1 (ct23/976676/0), 563 Prospect Ave (1915; CT 3D: hipped, eave 7.1, ridge
// 11.5). Street View (2024): a two-storey house-like station rendered white, a grey hipped roof (its gabled front dormer
// left out), two apparatus bays in a hip-roofed front wing facing Prospect Ave (east), a side door. Guess: the rear walls.
export function fire1(ctx) {
  const K = makeC2(ctx), f = K.fit(K.ring), { F } = f;
  K.shopHouse({ eave: 7.1, ridge: 11.2, roof: 'hip', front: [1, 0], wall: C2.panelWhite, roofCol: C2.shingle, porch: 0, storeys: 2, chimney: true });
  const E = K.edges(K.ring), fE = K.facingEdge(E, [1, 0], 0.8, 8);
  if (fE) {
    const c = fE.len * 0.5;
    fE.box(c - 5.6, c + 5.6, K.foot, 4.4, 0, 1.6, C2.panelWhite);                                // the bay wing
    fE.box(c - 6.0, c + 6.0, 4.4, 4.7, -0.1, 2.0, C2.shingle);
    for (const sd of [-1, 1]) {
      const b = c + sd * 2.6;
      fE.plane(b - 1.9, b + 1.9, 0.05, 3.7, 1.66, '#d9dcdc');
      for (let y = 0.6; y < 3.6; y += 0.6) fE.box(b - 1.9, b + 1.9, y - 0.03, y + 0.03, 1.66, 1.72, C2.metalGrey);
      fE.plane(b - 1.6, b + 1.6, 2.4, 3.3, 1.73, C2.glassDark);
    }
    fE.box(c - 5.6, c + 5.6, 3.85, 4.4, 1.6, 1.7, C2.white); K.text(fE, c, 3.95, 'WEST HARTFORD FIRE DEPT', { h: 0.34, col: C2.fireRed, d: 1.76, w: 10.4 });
    void F;
  }
  return K.mesh();
}

// West Hartford Fire Department Station 5 (ct23/732598/0), 51 Berkshire Rd (1963; DSM 5 m flat). Street View (2024):
// one storey of tan brick under a flat roof with a deep white fascia lettered FIRE STATION NO. 5, two red overhead doors
// facing Berkshire Rd (east), a red side door, a flagpole on the lawn.
export function fire5(ctx) {
  const K = makeC2(ctx);
  const E = K.flat(K.ring, 4.8, C2.brickBuff, { cap: C2.roofDark, coping: C2.white });
  for (const e of E) {
    if (e.len < 3) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, C2.concrete);
    if (e.len > 8 && K.facing(e, [1, 0]) < 0.8) K.bandWin(e, 1.5, e.len * 0.6, [[1.2, 2.4]], { step: 1.0, panel: '#e9e2cf', panelH: 0.5 });
  }
  const fE = K.facingEdge(E, [0.98, -0.2], 0.8, 8);
  if (fE) {
    const c = fE.len * 0.42;
    fE.box(-0.6, fE.len + 0.6, 3.9, 5.0, 0, 1.4, C2.white);                                     // the lettered fascia
    fE.box(-0.6, fE.len + 0.6, 3.75, 3.9, 0.02, 1.4, C2.white);
    K.text(fE, c, 4.2, 'FIRE STATION NO. 5', { h: 0.42, col: '#5a4a3a', d: 1.46, w: 8 });
    for (const sd of [-1, 1]) {
      const b = c + sd * 2.3;
      fE.plane(b - 1.7, b + 1.7, 0.05, 3.6, 0.06, C2.fireRed);
      for (let y = 0.7; y < 3.5; y += 0.7) fE.box(b - 1.7, b + 1.7, y - 0.03, y + 0.03, 0.06, 0.12, '#8f1e21');
      fE.plane(b - 1.3, b - 0.2, 2.0, 2.4, 0.13, C2.glassDark); fE.plane(b + 0.2, b + 1.3, 2.0, 2.4, 0.13, C2.glassDark);
    }
    fE.plane(fE.len * 0.85 - 0.5, fE.len * 0.85 + 0.5, 0.05, 2.2, 0.06, C2.fireRed);
    const [x, z] = fE.at(fE.len * 1.1, 9); K.flagpole(x, z, 9);
  }
  return K.mesh();
}

// Shield Street Post Office (ct23/981234/0), 121 Shield St (1992, brick, CAMA). Street View (2022-24): red brick with a
// buff band, a long brick screen wall around the truck yard, the public entrance under a green standing-seam gable
// with a white pediment and brick piers; ortho: a white flat roof. DSM: the roof ~6-7 m over the front lot, ~8-10 at
// the low south-west corner. Guess: the lettering (UNITED STATES POST OFFICE) and the door layout.
export function shieldPO(ctx) {
  const K = makeC2(ctx), { fr } = K.at();
  const E = K.flat(K.ring, 6.6, C2.brickRed, { cap: C2.roofWhite, coping: C2.precast });
  for (const e of E) {
    if (e.len < 3) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, C2.concrete);
    e.box(-0.08, e.len + 0.08, 4.6, 5.0, -0.2, 0.08, C2.brickBuff);
    if (e.len > 12 && K.facing(e, [-1, 0]) > 0.7) e.bays(2, e.len - 2, 6, c => e.plane(c - 0.9, c + 0.9, 1.0, 3.6, 0.06, C2.glassDark));
  }
  // the entrance pavilion on the west front near its south end, facing the customer lot
  const W = K.facingEdge(E, [-0.99, 0.15], 0.85, 15);
  if (W) {
    const c = W.len * 0.25;
    W.box(c - 4, c + 4, K.foot, 6.2, 0, 3.4, C2.brickRed);
    W.plane(c - 2.2, c + 2.2, 0.1, 3.2, 3.46, C2.glassTeal);
    for (const sd of [-1, 1]) W.box(c + sd * 3.4 - 0.4, c + sd * 3.4 + 0.4, K.foot, 6.2, 3.4, 3.6, C2.brickRed);
    const [ox, oz] = W.at(c, 3.8);
    K.gable([ox, oz], [-W.nx, -W.nz], [W.ux, W.uz], 7.0, 9.0, 6.2, 9.2, C2.roofGreen, C2.white, 0.35, [true, false]);
    K.text(W, c, 6.6, 'POST OFFICE', { h: 0.42, col: C2.navy, d: 3.9, w: 4.6 });
    W.box(c - 8, c - 5, 0, 0.9, 6, 6.6, '#2a4a86');                                              // collection boxes
    const [fx, fz] = W.at(c + 9, 7); K.flagpole(fx, fz, 10);
  }
  // the screen wall around the yard on the east side
  const yard = [[3181, 3878], [3184, 3940]];
  const [a, b] = yard.map(([x, z]) => K.at().W(x, z));
  const Y = K.eframe(a[0], a[1], b[0], b[1], 1);
  Y.box(0, Y.len, K.gy(...a) - 0.5, K.gy(...a) + 3.6, -0.15, 0.15, C2.brickRed);
  Y.box(-0.1, Y.len + 0.1, K.gy(...a) + 3.6, K.gy(...a) + 3.8, -0.22, 0.22, C2.precast);
  K.rtus(K.ring, 6.6, 6, { seed: 401 });
  void fr;
  return K.mesh();
}

// Cornerstone Aquatics Center (ct23/856625/0), 37 Buena Vista Rd (town pool + club). Street View (2022): two big tan
// block boxes (the pool halls: DSM ~10 m to the south, ~6.5 m to the north) joined by a lower glazed lobby with a dark
// band whose front curves out to the drop-off plaza and steps on the east. Ortho: white roofs, rooftop units.
export function cornerstone(ctx) {
  const K = makeC2(ctx), { fr } = K.at();
  const S = fr.box(-1000, 1538, -880, 1600), N = fr.box(-1000, 1480, -880, 1522), M = fr.box(-1000, 1522, -880, 1538);
  const others = [S, N, M].filter(Boolean);
  const dressBox = (r, h) => {
    if (!r) return;
    const E = K.flat(r, h, C2.block, { cap: C2.roofWhite, coping: C2.precast, others: others.filter(o => o !== r) });
    for (const e of E) {
      if (e.len < 3) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.2, 0.06, '#b8ad97');
      for (let y = 1.2; y < h - 0.8; y += 1.2) e.box(-0.04, e.len + 0.04, y - 0.03, y + 0.03, -0.1, 0.05, C2.mortar);  // block coursing
      if (e.len > 15) K.ribbon(e, e.len * 0.2, e.len * 0.8, h - 2.4, h - 1.2, { step: 1.5, glass: C2.glassDark });
    }
    K.rtus(r, h, 4, { seed: 409 + Math.round(h) });
  };
  dressBox(S, 10.0); dressBox(N, 6.6);
  if (M) {
    const E = K.flat(M, 4.6, C2.glassDark, { cap: C2.roofWhite, coping: C2.charcoal, others: [S, N].filter(Boolean) });
    for (const e of E) { if (e.len < 2) continue; K.ribbon(e, 0.3, e.len - 0.3, 0.3, 3.6, { step: 1.5, glass: C2.glassTeal, mull: C2.charcoal }); e.box(-0.1, e.len + 0.1, 3.6, 4.6, -0.1, 0.15, C2.charcoal); }
    const fE = K.facingEdge(E, [1, 0], 0.7, 4);
    if (fE) K.text(fE, fE.len / 2, 3.8, 'CORNERSTONE AQUATICS', { h: 0.45, col: C2.white, d: 0.22, w: Math.min(fE.len - 0.6, 9) });
  }
  return K.mesh();
}

// Beth El Temple (ct23/856511/0), 2626 Albany Ave (1963; CAMA). Ortho: a round sanctuary at the south end under a
// white roof of twelve vaulted lobes (DSM: eave ~7, crown ~11 m, centre about x 24, z -2710, radius ~17 m); a long
// school / office wing running north (DSM ~5-6 m), white flat roofs. Street View (2007, 2022): buff brick boxes, an
// arcade of white round-headed arches with a scalloped roof line at the entrance. Guesses: the lobes' exact shape.
export function bethEl(ctx) {
  const K = makeC2(ctx), { fr } = K.at();
  const cx = 24, cz = -2710, R = 16.5;
  const drumR = r => { const P = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; P.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return K.pos(P); };
  const wing = fr.box(-20, -2830, 70, -2722);
  if (wing) {
    const E = K.flat(wing, 5.6, C2.brickBuff, { cap: C2.roofWhite, coping: C2.precast });
    for (const e of E) { if (e.len < 3) continue; e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, C2.concrete); if (e.len > 10) K.winRows(e, 1.5, e.len - 1.5, [[1.2, 3.4]], { bay: 4.5, w: 1.6, muntin: false }); }
    // the entrance arcade: white round-headed arches under a scalloped parapet, on the wing's west front
    const fE = K.facingEdge(E, [-1, 0], 0.8, 10);
    if (fE) {
      const s0 = fE.len * 0.55, n = 5;
      for (let i = 0; i < n; i++) {
        const c = s0 + i * 3.2;
        if (c + 1.6 > fE.len) break;
        fE.box(c - 1.6, c + 1.6, K.foot, 4.6, 0, 2.6, C2.white);
        fE.arch(c, 2.2, 0.05, 2.4, 2.62, '#3a3a3a', 10);
        fE.arch(c, 3.2, 4.6, 4.6, 0.05, C2.white, 10);
        fE.arch(c, 3.2, 4.6, 4.6, 2.6, C2.white, 10);
      }
    }
  }
  // the round sanctuary: buff walls, a white band, then twelve vaulted lobes rising to a crown
  K.prism(drumR(R), K.foot, 7.0, C2.brickBuff);
  K.cyl(cx, cz, R + 0.15, R + 0.15, 6.6, 7.1, C2.white, 24);
  const n = 12, crown = 11.2;
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
    // each lobe: a half-cylinder vault from the eave arc to the crown, built as a few strips
    const seg = 5;
    const pt = (u, w) => {                           // u along the lobe (0 eave .. 1 crown), w across (-1..1)
      const r = R * (1 - u * 0.92), ang = am + w * (a1 - a0) / 2 * (1 - u * 0.8);
      const y = 7.1 + (crown - 7.6) * Math.sin(u * Math.PI / 2) + 1.4 * Math.sqrt(Math.max(0, 1 - w * w)) * (1 - u * 0.7);
      return [cx + Math.cos(ang) * r, y, cz + Math.sin(ang) * r];
    };
    for (let k = 0; k < seg; k++) for (let j = 0; j < 4; j++) {
      const u0 = k / seg, u1 = (k + 1) / seg, w0 = -1 + j / 2, w1 = -1 + (j + 1) / 2;
      K.quad(pt(u0, w0), pt(u0, w1), pt(u1, w1), pt(u1, w0), C2.roofWhite, [Math.cos(am) * (1 - u0), 1, Math.sin(am) * (1 - u0)]);
    }
  }
  K.cyl(cx, cz, 1.6, 1.2, crown - 0.4, crown + 0.5, C2.white, 12);
  return K.mesh();
}

// West Hartford Public Works yard, 17 Brixton St (CAMA 1959, concrete; CT 3D heights): the main garage (ct23/988438/0,
// flat, 7.3 m), the white-roofed vehicle shed east of it (ct23/988428/0, 6.1 m), the big gabled storage shed
// (ct23/981307/0, eave 6.2, ridge 11.7; Street View 2024: grey metal roof, block walls) and three small sheds
// (OSM w918364378, w186245730, w186245728). Street View reaches only the yard gate: doors and walls are GUESSES from the
// type (block walls, overhead doors toward the yard).
export function dpwMain(ctx) {
  const K = makeC2(ctx);
  K.shed(K.ring, 7.3, { wall: C2.block, cap: C2.roofDark, docks: [{ dir: [0.96, -0.28], n: 8, w: 4.2, h: 4.4, sill: 0.05, canopy: false }],
    office: { dir: [-0.96, 0.28], frac: [0.1, 0.35], rows: [[1.0, 2.6]] }, sign: { text: 'PUBLIC WORKS', board: C2.navy }, rtu: 4, seed: 421 });
  return K.mesh();
}
export function dpwShed(ctx) {
  const K = makeC2(ctx);
  K.shed(K.ring, 6.1, { wall: C2.metalBeige, cap: C2.roofWhite, docks: [{ dir: [-0.96, 0.28], n: 7, w: 4.0, h: 4.2, sill: 0.05, canopy: false }], pil: 6 });
  return K.mesh();
}
export function dpwBarn(ctx) {
  const K = makeC2(ctx), f = K.fit(K.ring);
  const E = K.gableOn(K.ring, f.F, 6.2, 11.4, { wall: C2.block, roof: C2.metalGrey, trim: C2.white, ov: 0.5 });
  const fE = K.facingEdge(E, [0.27, 0.96], 0.7, 20);
  if (fE) K.docks(fE, 3, fE.len - 3, 4, { w: 4.6, h: 4.6, sill: 0.05, canopy: false });
  return K.mesh();
}
export function dpwHut(ctx) {
  const K = makeC2(ctx), h = Math.max(2.6, ctx.building.h - 0.2);
  K.shed(K.ring, h, { wall: C2.metalGrey, cap: C2.roofLight, docks: [{ dir: [-0.96, 0.28], n: 1, w: 3.2, h: Math.min(3.0, h - 0.6), sill: 0.05, canopy: false }], pil: 4, doors: false });
  return K.mesh();
}

// CTfastrak Flatbush Avenue station (ct23/980327/0): the platform shelter between the busway lanes. Street View
// (2022-24): a long low canopy with a curved silver metal roof on slim posts, glass windscreens and benches beneath,
// a brick-paved platform; CT 3D 4.3 m.
export function fastrak(ctx) {
  const K = makeC2(ctx), f = K.fit(K.ring), { F } = f, sm = (f.s0 + f.s1) / 2, W = f.s1 - f.s0;
  const P = (t, s, y) => { const [x, z] = F.xz(t, s); return [x, y, z]; };
  K.prism(K.ring, K.foot, 0.3, '#a8705a');                                                          // the platform
  for (let t = f.t0 + 1.2; t <= f.t1 - 1.1; t += 4.2) for (const sd of [-1, 1]) {
    const [x, z] = F.xz(t, sm + sd * (W / 2 - 1.2)); K.cyl(x, z, 0.12, 0.12, 0.3, 3.7, C2.metalGrey, 8);
  }
  // the curved roof: a shallow arch across s, strips along t
  const n = 8, rise = 0.6, y0 = 3.6;
  for (let i = 0; i < n; i++) {
    const a = -1 + 2 * i / n, b = -1 + 2 * (i + 1) / n, ya = y0 + rise * (1 - a * a), yb = y0 + rise * (1 - b * b);
    K.quad(P(f.t0 - 0.4, sm + a * (W / 2 + 0.5), ya), P(f.t1 + 0.4, sm + a * (W / 2 + 0.5), ya), P(f.t1 + 0.4, sm + b * (W / 2 + 0.5), yb), P(f.t0 - 0.4, sm + b * (W / 2 + 0.5), yb), '#c4c8cb', [0, 1, 0]);
    K.quad(P(f.t0 - 0.4, sm + a * (W / 2 + 0.5), ya - 0.12), P(f.t1 + 0.4, sm + a * (W / 2 + 0.5), ya - 0.12), P(f.t1 + 0.4, sm + b * (W / 2 + 0.5), yb - 0.12), P(f.t0 - 0.4, sm + b * (W / 2 + 0.5), yb - 0.12), '#8d9296', [0, -1, 0]);
  }
  // windscreens and benches along the middle
  const Ew = K.eframe(...F.xz(f.t0 + 2, sm), ...F.xz(f.t1 - 2, sm), 1);
  for (let s = 0.5; s < Ew.len - 2; s += 6.5) {
    Ew.box(s, s + 3.6, 0.4, 2.4, -0.03, 0.03, '#9fb6bf');
    Ew.box(s + 0.2, s + 3.4, 0.3, 0.75, 0.3, 0.75, '#5b5f63');
  }
  return K.mesh();
}
