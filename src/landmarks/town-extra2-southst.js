// landmarks/town-extra2-southst.js: the industrial buildings along South St and Railroad Place in Elmwood (town
// route, ct23 footprints with no OSM match) that the town route still drew as plain extrusions (ranking in
// town-extra-index.js): 164, 175, 167, 144, 111 and 97 South St, 7 Jansen Ct and the 1915 works at 19 Railroad Place.
//
// Sources: CT CAMA 2026 (years, walls, land use: industrial / commercial, state use; street numbers from the parcel
// layer); CT 3D Buildings 2023 (heights, roof shape and pitch where pitched) and the CT ECO 2023 DSM / DEM per 3 m cell
// (part heights, roof monitors, roof minus the median ground around the footprint: numbers in each builder); CT ECO
// 2023 orthoimagery (roof plans and colours, dock aprons, lots). No tenants found in OSM or listings for any of
// these: sign boards are left blank. No ground photos: wall finishes, dock doors and office glass are guesses from era
// and type.
import { makeX2, X2 } from './town-extra2-kit.js';

const EAST = [0.97, 0.26];   // South St lies east of the buildings on its west side

// 164 South St (ct23/856401/0), 1955 (CAMA, concrete), a 5,300 m2 warehouse; box trucks park in the lot to its north.
// DSM: the main floor ~6.0 (z 4244-4283), a lower strip along the north side (~4.2 west of x 2719, ~6 in the middle,
// ~4.8 east of x 2743) with a small entrance block, and a ~3 m strip of dock bays along the south wall.
export function sst164(ctx) {
  const K = makeX2(ctx);
  const main = K.wbox(null, 4244, null, 4283.5), south = K.wbox(null, 4283.5, null, null);
  const nw = K.wbox(null, null, 2719, 4244), nm = K.wbox(2719, null, 2743, 4244), ne = K.wbox(2743, null, null, 4244);
  const all = [main, south, nw, nm, ne].filter(Boolean);
  const oth = r => all.filter(o => o !== r);
  K.shed(main, 6.0, { wall: X2.tilt, cap: X2.roofLight, others: oth(main), rtu: 7, seed: 41 });
  if (south) K.shed(south, 3.2, { wall: X2.tiltDark, others: oth(south), docks: [{ dir: [0, 1], frac: [0.04, 0.96], n: 12, sill: 0.05, h: 2.8, canopy: false }], doors: false });
  if (nw) K.shed(nw, 4.2, { wall: X2.tilt, others: oth(nw), office: { dir: [0, -1], frac: [0.1, 0.9], rows: [[1.0, 2.9]] }, sign: { text: '', board: X2.navy } });
  if (nm) K.shed(nm, 6.0, { wall: X2.tilt, others: oth(nm), docks: [{ dir: [0, -1], n: 3, frac: [0.15, 0.85] }] });
  if (ne) K.shed(ne, 4.8, { wall: X2.tilt, others: oth(ne), docks: [{ dir: [0, -1], n: 4, frac: [0.1, 0.9], sill: 0.05, h: 3.0, canopy: false }] });
  return K.mesh();
}

// 175 South St (ct23/729694/0), 1966 (CAMA, concrete), flat ~8.2 over the whole footprint, the front to South St
// (east). Guesses: block walls, a glazed office front with an entrance, docks on the north side by the drive.
export function sst175(ctx) {
  const K = makeX2(ctx);
  K.shed(K.ring, 8.2, { wall: X2.blockGrey, cap: X2.roofLight, office: { dir: EAST, frac: [0.2, 0.8], rows: [[1.0, 3.0], [4.6, 6.6]] }, sign: { text: '' },
    docks: [{ dir: [-0.1, -1], n: 3, frac: [0.3, 0.8] }], rtu: 4, seed: 43 });
  return K.mesh();
}

// 167 South St (ct23/729841/0), 1961 (CAMA, concrete), one storey (~5.5, white membrane), facing South St.
export function sst167(ctx) {
  const K = makeX2(ctx);
  K.shed(K.ring, 5.5, { wall: X2.block, cap: X2.roofWhite, office: { dir: EAST, frac: [0.15, 0.85], rows: [[1.0, 2.9]] }, sign: { text: '' },
    docks: [{ dir: [-0.97, -0.26], n: 3, sill: 0.05, h: 3.4, canopy: false }], rtu: 3, seed: 47 });
  return K.mesh();
}

// 144 South St (ct23/729839/0), 1981 (CAMA, concrete), one flat roof ~6.0 (half white membrane, half dark); the lot
// and entrance on the north side by Shield St. Guesses: the office glass at the west end, docks along the east half.
export function sst144(ctx) {
  const K = makeX2(ctx);
  const F = K.tfr([0.96, 0.27]), mid = 2738 * 0.96 + 4176 * 0.27;
  const w = K.band(F, null, mid), e = K.band(F, mid, null);
  K.shed(w, 6.0, { wall: X2.tilt, cap: X2.roofDark, others: [e].filter(Boolean), office: { dir: [0.26, -0.97], frac: [0.1, 0.9], rows: [[1.0, 3.0]] }, sign: { text: '' }, rtu: 3, seed: 51 });
  K.shed(e, 6.0, { wall: X2.tilt, cap: X2.roofWhite, others: [w].filter(Boolean), docks: [{ dir: [0.26, -0.97], frac: [0.1, 0.9], n: 6 }], rtu: 3, seed: 53 });
  return K.mesh();
}

// 7 Jansen Ct (ct23/729851/0), 1983 (CAMA, industrial), flat ~7.0, a trapezoid with its long side on Jansen Ct
// (north). Guesses: office glass in the middle of the north wall, docks at the west end.
export function jansen7(ctx) {
  const K = makeX2(ctx);
  K.shed(K.ring, 7.0, { wall: X2.tiltDark, cap: X2.roofDark, office: { dir: [-0.12, -0.99], frac: [0.35, 0.75], rows: [[1.0, 3.0], [4.4, 6.0]] }, sign: { text: '' },
    docks: [{ dir: [-0.99, 0.12], n: 3, frac: [0.2, 0.8] }], rtu: 4, seed: 57 });
  return K.mesh();
}

// 111 South St (ct23/856399/0), 1935 (CAMA, concrete; CT 3D gabled 19 deg). DSM: a low-pitched roof with its ridge
// running east-west at z ~4044 (eave ~5, ridge ~10) south of z 4031, and a flat front strip north of it (~5.4; ~7.2 east
// of x 2609, white membrane). Guesses: concrete walls with steel factory sash, the dock doors on the north strip.
export function sst111(ctx) {
  const K = makeX2(ctx);
  const main = K.wbox(null, 4031, null, null), nw = K.wbox(null, null, 2609, 4031), ne = K.wbox(2609, null, null, 4031);
  if (main) {
    const F = K.tfr([1, 0]);
    const E = K.gableOn(main, F, 5.0, 10.0, { wall: X2.concreteWarm, roof: X2.roofGrey, trim: X2.concrete });
    for (const e of E) if (e.len > 6 && Math.abs(e.nz) > 0.7) K.winRows(e, 1.5, e.len - 1.5, [[1.6, 3.9]], { bay: 3.4, w: 2.2, muntin: false, frame: X2.charcoal, glass: X2.glassBlue });
  }
  const oth = [main, nw, ne].filter(Boolean);
  if (nw) K.shed(nw, 5.4, { wall: X2.concreteWarm, cap: X2.roofLight, others: oth.filter(o => o !== nw), docks: [{ dir: [0, -1], n: 2, frac: [0.2, 0.8], sill: 0.05, h: 3.4, canopy: false }] });
  if (ne) K.shed(ne, 7.2, { wall: X2.concreteWarm, cap: X2.roofWhite, others: oth.filter(o => o !== ne), office: { dir: [0, -1], frac: [0.15, 0.85], rows: [[1.0, 3.0], [4.4, 6.2]] }, sign: { text: '' } });
  return K.mesh();
}

// 97 South St (ct23/856415/0), 1967 (CAMA, brick; CT 3D gabled 18 deg, eave 5.4, 12.7 m): one long brown gable over
// the whole floor, the ridge along the long axis (DSM: eaves ~5.3, ridge ~13). Guesses: brick side walls with a row
// of high windows, the office front and a dock door on the gable end facing the lot.
export function sst97(ctx) {
  const K = makeX2(ctx);
  const f = K.fit(K.ring), { F } = f;
  const E = K.gableOn(K.ring, F, 5.3, 13.0, { wall: X2.brickBrown, roof: X2.roofBrown, trim: X2.lime });
  const ends = E.filter(e => Math.abs(e.nx * F.u[0] + e.nz * F.u[1]) > 0.8 && e.len > 8);
  for (const e of E) if (!ends.includes(e) && e.len > 10) K.winRows(e, 2, e.len - 2, [[3.1, 4.3]], { bay: 4.2, w: 2.4, muntin: false, frame: X2.lime, glass: X2.glassDark });
  // the end facing south-west (the lot) gets the office; the other a dock door
  const sw = ends.sort((a, b) => (a.nx * -0.62 + a.nz * 0.79) - (b.nx * -0.62 + b.nz * 0.79)).reverse();
  if (sw[0]) {
    const e = sw[0], c = e.len / 2;
    K.ribbon(e, 2, e.len - 2, 1.0, 3.1, { step: 1.6, frame: X2.white });
    e.box(c - 2, c + 2, 3.3, 3.55, 0, 1.8, X2.white);
    K.sign(e, c, 3.9, 4.8, '', { board: X2.navy, w: 6 });
  }
  if (sw[1]) K.docks(sw[1], sw[1].len * 0.3, sw[1].len * 0.7, 2, { sill: 0.05, h: 3.8, canopy: false });
  return K.mesh();
}

// 19 Railroad Place (ct23/856393/0), 1915 (CAMA, brick, industrial): a chain of brick factory blocks along the rail
// line (frame along the tracks, u = [0.57, -0.82]; t = x*0.571 - z*0.821, s = -x*0.821 - z*0.571, s grows to the
// west). DSM per 3 m (roof minus the median ground, which falls ~5 m to the south-west): the north-east block ~4.6
// (t > -1517), a narrow neck ~3.2, a middle block ~3.6 on the east side and ~5.2 on the west (t -1573..-1541), a
// two-storey block at the east (~7.2) beside a one-storey shed with two roof monitors (~4.2, monitors ~6.3; t
// -1610..-1573), a link (~4.4) and the south-west block, ~8.2 east and ~10.2 west (t < -1631). Guesses: brick with
// segmental-arched factory windows, the monitors' glass, the loading doors facing Railroad Place (east).
export function railroad19(ctx) {
  const K = makeX2(ctx), F = K.tfr([0.5708, -0.8211]), front = [0.82, 0.57];
  const wall = X2.brickMill, trim = X2.lime, cap = X2.roofLight;
  const P = {
    ne: K.band(F, -1517.5, null), neck: K.band(F, -1541.5, -1517.5),
    midE: K.band(F, -1573.5, -1541.5, null, -4186.5), midW: K.band(F, -1573.5, -1541.5, -4186.5, null),
    two: K.band(F, -1610, -1573.5, null, -4216.5), shed: K.band(F, -1610, -1573.5, -4216.5, null),
    link: K.band(F, -1631, -1610), swE: K.band(F, null, -1631, null, -4177.5), swW: K.band(F, null, -1631, -4177.5, null),
  };
  const H = { ne: 4.6, neck: 3.2, midE: 3.6, midW: 5.2, two: 7.2, shed: 4.2, link: 4.4, swE: 8.2, swW: 10.2 };
  const parts = Object.keys(P).filter(k => P[k]);
  for (const k of parts) {
    const r = P[k], h = H[k], others = parts.filter(j => j !== k && H[j] >= h).map(j => P[j]);
    const E = K.block(r, h, { wall, coping: trim, cap: k === 'midW' || k === 'swW' ? X2.roofGrey : cap, others, windows: false, base: 0.5, trim: X2.concrete });
    const n = Math.max(1, Math.round((h - 0.8) / 3.6));
    for (const e of E) {
      if (e.len < 4) continue;
      K.winRows(e, 1.2, e.len - 1.2, K.storeys(n, h - 0.7, 0.4, { sill: 0.9, head: 0.5 }), { bay: 3.6, w: 1.9, muntin: true, frame: X2.charcoal, glass: X2.glassBlue, sill: true });
    }
    const fE = K.facingEdge(E, front, 0.75, 8);
    if (fE && (k === 'two' || k === 'midE' || k === 'ne')) K.docks(fE, fE.len * 0.25, fE.len * 0.75, 1, { sill: 0.05, h: Math.min(3.4, h - 1.0), canopy: false });
  }
  if (P.shed) for (const c of [-4207.5, -4192.5]) K.monitor(F, -1608, -1576, c, 4.6, 4.2, 5.4, 6.4, { wall: X2.brickMill, roof: X2.roofDark });
  return K.mesh();
}
