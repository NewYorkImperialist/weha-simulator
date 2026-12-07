// landmarks/town-elmwood2-plaza.js: the Elmwood Plaza at 176 Newington Rd (town route, ct23 footprints): the 2011
// Stop & Shop with the Dollar Tree and the other units under one roof, and its three pad buildings on the drive in
// from Newington Rd (the Stop & Shop fuel canopy, a brick hip-roofed building and a small brick shop building).
//
// Sources: OSM (n11682404993 Stop & Shop, n11682404994 Dollar Tree, both inside the main footprint); the plaza's pylon
// sign in Google Street View, Jul 2024 (176 Elmwood Plaza: Stop & Shop, a liquor store, Dollar Tree, Garrett's
// barber shop: visual reference only); CT 3D Buildings 2023 and the CT ECO 2023 DSM minus DEM on a 4 m grid along the
// front (part heights below); CT ECO Ortho_2023 (roof plan: the brown hipped entry tower, the solar array, the white
// membrane roofs); CT CAMA 2026 (2011, concrete, four units). No ground photo of the store fronts (the plaza sits
// behind the trees, out of Street View's reach): wall colours, the glazing, which unit is which tenant and the sign
// colours are guesses.
import { makeE2, E2 } from './town-elmwood2-kit.js';

const EIFS = '#d8cdb8', EIFS_DARK = '#b9a98c', TRIM = '#efe9dc', ROOF = E2.roofWhite;

// Stop & Shop + Dollar Tree (ct23/856403/0). Frame on the front (west-north-west) wall: t runs south along it from the
// north corner, s into the building. DSM: the north wing (t 0-30) ~5.2, the Stop & Shop hall (t 30-97) ~7.2 with the
// hipped entry tower at t 39-53 to ~10, a low unit (t 97-133) ~5.0, and the south unit (t 133-158) ~7.0 with a square
// corner tower to ~11 at its front. Units: the north wing (the liquor store: guess), Stop & Shop, a blank unit, Dollar
// Tree (OSM node near the line between the last two: placed in the taller south unit, a guess).
export function stopShop(ctx) {
  const K = makeE2(ctx);
  const o = [2218.1, 4046.7], u = [-0.39, 0.92];
  const { F, P: [north, main, low, south] } = K.parts(o, u, [[2206.3, 4074.6], [2180.5, 4135.3], [2166.2, 4169.1]]);
  const FRONT = [-0.92, -0.39];
  const all = [north, main, low, south].filter(Boolean), oth = r => all.filter(q => q !== r);
  // one unit: walls, coping, a pilastered back, and on the front: glass bays (frac ranges), a sign
  const unit = (r, h, { glass = [], sign = null, signY = null, wall = EIFS, cap = ROOF, rtu = 0, seed = 1, parapet = null } = {}) => {
    if (!r) return null;
    const E = K.flat(r, h, wall, { cap, coping: TRIM, others: oth(r) });
    let fE = null;
    for (const e of E) {
      if (e.len < 1.5) continue;
      if (K.facing(e, FRONT) > 0.8 && e.len > 8 && (!fE || e.len > fE.len)) fE = e;
    }
    for (const e of E) {
      if (e.len < 1.5) continue;
      if (e !== fE) { K.backWall(e, h, { col: wall, pil: 8 }); if (e.len > 20) K.door(e, e.len * 0.4); continue; }
      e.box(-0.05, e.len + 0.05, K.foot, 0.9, -0.2, 0.08, EIFS_DARK);                      // a darker base
      e.bays(0, e.len, 7.5, (c, bw, i, n) => { if (i) e.box(c - bw / 2 - 0.3, c - bw / 2 + 0.3, 0.9, h - 0.4, -0.1, 0.25, TRIM); });
      for (const [a, b] of glass) { e.plane(e.len * a, e.len * b, 0.9, 3.2, 0.32, E2.glass); e.box(e.len * a - 0.2, e.len * b + 0.2, 3.2, 3.5, -0.05, 1.2, E2.charcoal); }
      if (parapet) e.box(-0.15, e.len + 0.15, h - 0.3, parapet, -0.25, 0.15, wall), e.box(-0.25, e.len + 0.25, parapet - 0.25, parapet + 0.1, -0.35, 0.3, TRIM);
      if (sign) K.text(e, e.len * sign[0], signY ?? h - 1.9, sign[1], { h: sign[3] ?? 1.1, col: sign[2], d: 0.3, w: e.len * 0.6 });
    }
    if (rtu) K.rtus(r, h, rtu, { seed, inset: 3 });
    return fE;
  };
  unit(north, 5.2, { glass: [[0.15, 0.45]], sign: [0.3, 'LIQUORS', E2.navy, 0.8], signY: 3.85, rtu: 3, seed: 3 });
  unit(main, 7.2, { glass: [[0.06, 0.22], [0.52, 0.62]], rtu: 0, parapet: 7.9 });
  unit(low, 5.0, { glass: [[0.1, 0.9]], rtu: 4, seed: 5 });
  unit(south, 7.0, { glass: [[0.2, 0.75]], sign: [0.47, 'DOLLAR TREE', E2.dtGreen, 1.0], signY: 4.3, rtu: 3, seed: 7, parapet: 7.6 });
  // the solar array on the main roof
  if (main) K.solar(K.insetRing(main, 4), F, 7.2, { pitch: 2.6, inset: 1.0 });
  // the hipped entry tower on the main front (brown roof in the ortho) and the square tower at the south corner
  K.hipBlock(F, 39, 53, -1.6, 8, 7.9, 10.6, { wall: EIFS, roof: E2.roofBrown, foot: K.foot });
  const tw = K.edges(K.rect(F, 39, 53, -1.6, 8)).find(e => K.facing(e, FRONT) > 0.8);
  if (tw) {
    tw.plane(2.0, tw.len - 2.0, 0.4, 5.6, 0.06, E2.glass);
    for (let s = 2.0 + 2.5; s < tw.len - 2.1; s += 2.5) tw.box(s - 0.06, s + 0.06, 0.4, 5.6, 0.0, 0.14, E2.charcoal);
    tw.box(1.6, tw.len - 1.6, 5.6, 5.9, -0.05, 0.2, TRIM);
    K.text(tw, tw.len / 2, 6.3, 'STOP & SHOP', { h: 0.9, col: E2.ssRed, d: 0.12, w: tw.len - 1.5 });
  }
  const stE = K.edges(K.rect(F, 152.5, 157.4, -0.4, 7)).filter(e => e.len > 1);
  K.prism(K.rect(F, 152.5, 157.4, -0.4, 7), K.foot, 10.8, EIFS);
  K.cap(K.rect(F, 152.5, 157.4, -0.4, 7), 10.82, ROOF, 0.2);
  for (const e of stE) e.box(-0.15, e.len + 0.15, 10.5, 10.95, -0.2, 0.2, TRIM);
  return K.mesh();
}

// Stop & Shop fuel canopy (ct23/729861/0; CT 3D flat 4.9, a 33 x 6 m roof in the ortho): one row of four pump islands
// under a white canopy with a red and a green stripe (the store's colours; a guess, as is the island count).
export function ssFuel(ctx) {
  const K = makeE2(ctx);
  K.gasCanopy(4.9, { fascia: '#f2f0ea', stripes: [[E2.ssRed, 0.16], [E2.dtGreen, 0.16]], islands: 4 });
  return K.mesh();
}

// Pad building (ct23/729862/0; 2011, CT 3D hipped 34 deg, eave 4.5, top 7.7). A one-storey brick building under a
// grey shingled hip (the ortho shows the hip; Street View from Newington Rd only catches its roof over the trees).
// Use unknown: drawn with sash windows and white trim like the other pad; a guess.
export function ssPadHip(ctx) {
  const K = makeE2(ctx);
  const f = K.fit(K.ring);
  K.prism(K.ring, K.foot, 4.5, E2.brickRed);
  K.hipRect(f.F, f.t0, f.t1, f.s0, f.s1, 4.5, 7.7, E2.shingleDark, 0.45);
  for (const e of K.edges()) {
    if (e.len < 1.5) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, E2.concrete);
    if (e.len > 4) K.winRows(e, 0.8, e.len - 0.8, [[0.9, 2.7]], { bay: 2.8, w: 1.1, frame: E2.white, sill: true });
  }
  const E = K.edges().filter(e => e.len > 6);
  if (E[0]) { const e = E.reduce((a, b) => (b.len > a.len ? b : a)); K.door(e, e.len / 2, 1.8, 2.5, '#2f3946'); e.box(e.len / 2 - 1.4, e.len / 2 + 1.4, 2.6, 2.8, 0, 1.0, E2.white); }
  return K.mesh();
}

// Pad building (ct23/729863/0; 2011, CT 3D 3.9). Street View (Newington Rd, Jul 2024): one storey of red brick with
// white-shuttered sash windows under a grey shingled roof (drawn as a low mansard round a flat top, since CT 3D reads
// it flat). The pylon lists a liquor store and Garrett's barber shop besides the anchors: placed here as a guess.
export function ssPadShop(ctx) {
  const K = makeE2(ctx);
  K.prism(K.ring, K.foot, 3.8, E2.brickRed);
  K.mansard(K.ring, 3.0, 3.95, 0.45, E2.shingleDark, E2.roofDark);
  const FRONT = [0.92, 0.39];
  for (const e of K.edges()) {
    if (e.len < 1.5) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete);
    if (K.facing(e, FRONT) > 0.7 && e.len > 10) {
      K.shopfront(e, 0.8, e.len * 0.48, { h: 2.5, bay: 2.4 });
      K.shopfront(e, e.len * 0.52, e.len - 0.8, { h: 2.5, bay: 2.4 });
      K.sign(e, e.len * 0.75, 2.62, 2.98, "GARRETT'S", { board: null, col: E2.navy, w: 4 });
    } else if (e.len > 4) {
      K.winRows(e, 0.8, e.len - 0.8, [[0.9, 2.3]], { bay: 3.0, w: 1.0, frame: E2.white });
    }
  }
  return K.mesh();
}
