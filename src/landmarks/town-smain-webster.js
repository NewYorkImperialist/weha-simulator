// landmarks/town-smain-webster.js: South Main St landmarks between the Center and Elmwood (town route): the Noah
// Webster House & West Hartford Historical Society (227 South Main St, Noah Webster's birthplace, National Historic
// Landmark) and the Rockledge Golf Course clubhouse (289 South Main St, Rockledge Grille).
//
// Sources: OSM (w1268540328 Noah Webster House, 227 South Main, NRHP 66000886; w156494753 Rockledge Clubhouse, 289
// South Main; node Rockledge Grille); CT 3D Buildings 2023 roof meshes per 1.5-3 m cell (heights above the record's
// ground, in each comment); CT ECO Ortho_2023 (roof plans: the house's centre chimney, the museum range and south ell,
// the clubhouse's brown roof). Ground photos: Wikimedia Commons "Noah Webster House, West Hartford, CT (January
// 2026)" (Marty Aliga, CC BY-SA 4.0: the red-painted clapboard front, 3 windows over 2 and a green door with a transom,
// small-paned sash, the big brick centre chimney, a dark wood-shingle roof, the red picket fence and the hanging sign)
// and "... - front facade" / HABS photos (public domain: the gable end and the rear lean-to). NPS NRHP text (two-storey
// frame house with a lean-to). No photo of the museum range or the clubhouse walls: those are a best guess.
import { makeSM, SM } from './town-smain-kit.js';

// Noah Webster House (ct23/731813/0; OSM w1268540328 not strictly matched). CT 3D: the house (east, facing South
// Main) has its ridge 8.0 four metres behind the front wall, the front eave ~5.0, the rear slope running long down to
// ~3.7 (the saltbox lean-to), the chimney 9.4. The museum range on the west: ridge 7.0-7.2 north-south, eaves ~4.3;
// the south ell's ridge 7.4 east-west, eaves ~3.4.
export function noahWebster(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([959.2, 1720.9], [2.5, 12.4]);             // t = south along the front, s = east (out of the front)
  const red = SM.clapRed, redD = SM.clapRedDark, roof = '#4d4744', ang = Math.atan2(-R.F.u[1], R.F.u[0]);
  const P = (t, s, y) => { const [x, z] = R.F.xz(t, s); return [x, y, z]; };
  const u3 = [R.F.u[0], 0, R.F.u[1]], v3 = [R.F.v[0], 0, R.F.v[1]];
  // --- the house: t 0..12.6, s -9.9..0; saltbox roof
  const T1 = 12.6, sR = -9.9, sP = -4.2, yF = 5.0, yP = 8.1, yR = 3.7, ov = 0.35;
  const house = K.rect(R.F, 0, T1, sR, 0);
  K.prism(house, K.foot, yR, red);
  const Eh = K.edges(house);
  const fr = Eh.find(e => K.facing(e, R.F.v) > 0.7), back = Eh.find(e => K.facing(e, R.F.v) < -0.7), ends = Eh.filter(e => Math.abs(K.facing(e, R.F.u)) > 0.7);
  fr.box(0, fr.len, yR - 0.05, yF, -0.2, 0, red);                                    // front wall above the rear eave line
  for (const t of [0, T1]) {                                                         // gable ends (pentagon above y = yR)
    const d = t ? u3 : u3.map(c => -c);
    K.tri(P(t, sR, yR), P(t, 0, yR), P(t, 0, yF), red, d);
    K.tri(P(t, sR, yR), P(t, 0, yF), P(t, sP, yP), red, d);
  }
  // roof planes with overhangs, and their undersides
  const slope = (sa, ya, sb, yb) => {
    const k = (yb - ya) / (sb - sa), so = sa + Math.sign(sa - sb) * ov, yo = ya + k * (so - sa);
    K.quad(P(-ov, so, yo), P(T1 + ov, so, yo), P(T1 + ov, sb, yb), P(-ov, sb, yb), roof, [Math.sign(sa - sb) * v3[0], 1, Math.sign(sa - sb) * v3[2]]);
    K.quad(P(-ov, so, yo - 0.12), P(T1 + ov, so, yo - 0.12), P(T1 + ov, sb, yb - 0.12), P(-ov, sb, yb - 0.12), roof, [0, -1, 0]);
  };
  slope(0, yF, sP, yP); slope(sR, yR, sP, yP);
  for (const t of [-ov, T1 + ov]) K.quad(P(t, -ov + 0, yF - 0.3), P(t, sP, yP), P(t, sP, yP - 0.25), P(t, 0.3, yF - 0.55), roof, t < 0 ? u3.map(c => -c) : u3);
  // clapboard, corner boards, the front: 3 windows over 2 and the door with its transom
  const win = (E, c, y0, y1) => K.colonialWin(E, c, 0.95, y0, y1, { frame: '#e4dccb', casing: redD });
  for (const E of Eh) {
    const top = E === fr ? yF : yR;
    K.clapboard(E, 0.3, top - 0.1, { col: redD });
    E.box(-0.05, 0.14, K.foot, top, -0.1, 0.05, redD); E.box(E.len - 0.14, E.len + 0.05, K.foot, top, -0.1, 0.05, redD);
    E.box(-0.05, E.len + 0.05, K.foot, 0.3, -0.2, 0.06, '#6f6a63');                    // stone sill
  }
  {
    const L = fr.len, at = f => L * (1 - f);                                          // fraction from the viewer's left (south)
    for (const f of [0.17, 0.5, 0.83]) win(fr, at(f), 3.0, 4.5);
    for (const f of [0.17, 0.83]) win(fr, at(f), 0.9, 2.4);
    const c = at(0.5);
    fr.box(c - 0.75, c + 0.75, 0.25, 2.95, -0.1, 0.08, redD);
    fr.plane(c - 0.5, c + 0.5, 0.3, 2.3, 0.1, '#2f4a40');
    fr.plane(c - 0.5, c + 0.5, 2.38, 2.8, 0.1, '#33404e');
    for (let k = 1; k < 5; k++) fr.box(c - 0.5 + k * 0.2 - 0.02, c - 0.5 + k * 0.2 + 0.02, 2.38, 2.8, 0.08, 0.12, '#e4dccb');
    fr.box(c - 0.9, c + 0.9, K.foot, 0.25, 0, 0.7, '#7a746c');                       // stone step
  }
  for (const E of ends) { win(E, E.len * 0.72, 0.9, 2.4); win(E, E.len * 0.72, 3.0, 4.4); win(E, E.len * 0.3, 1.0, 2.3); const [mx] = [0]; K.colonialWin(E, E.len * 0.58, 0.6, 5.6, 6.4, { frame: '#e4dccb', casing: redD }); }
  if (back) { win(back, back.len * 0.3, 1.0, 2.3); win(back, back.len * 0.7, 1.0, 2.3); }
  // the centre chimney
  const [cx, cz] = R.F.xz(5.6, sP - 0.2);
  K.box(cx, 6.0, cz, 1.6, 9.6 - 6.0, 1.3, '#8b4a3a', ang); K.box(cx, 9.5, cz, 1.8, 0.2, 1.5, '#7b4033', ang);
  // --- the museum range (west) and the south ell
  const tM0 = R.tAt(934.8, 1722), tM1 = R.tAt(939.2, 1744.1), sM0 = R.sAt(934.8, 1722.0), sM1 = R.sAt(947.8, 1728.6);
  const museum = K.gableBlock(R.F, tM0 - 0.5, tM1 - 7, sM0, sM1, 4.3, 7.1, { along: 't', wall: red, roof, ov: 0.3 });
  const ell = K.gableBlock(R.F, tM1 - 7.6, tM1, sM0, R.sAt(956.9, 1740.4), 3.4, 7.3, { along: 's', wall: red, roof, ov: 0.3 });
  const link = K.rect(R.F, 2, 11, sM1, sR);
  K.prism(link, K.foot, 3.2, red); K.cap(link, 3.21, roof);
  for (const E of [...museum.sides, ...museum.ends, ...ell.sides, ...ell.ends]) {
    K.clapboard(E, 0.3, 3.3, { col: redD });
    if (E.len > 4) E.bays(1.2, E.len - 1.2, 3.2, c => win(E, c, 0.9, 2.3));
  }
  // --- the red picket fence along the front yard, the hanging sign on its post
  const sF = 4.2, t0f = -6, t1f = 17, gate = [4.4, 6.8];
  for (let t = t0f; t <= t1f; t += 0.19) {
    if (t > gate[0] && t < gate[1]) continue;
    const [x, z] = R.F.xz(t, sF), g = K.gy(x, z);
    K.box(x, g - 0.1, z, 0.07, 1.35, 0.03, '#6e2a24', ang);
  }
  for (const [a, b] of [[t0f, gate[0]], [gate[1], t1f]]) for (const y of [0.35, 1.0]) {
    const [x, z] = R.F.xz((a + b) / 2, sF - 0.05), g = K.gy(x, z);
    K.box(x, g + y, z, b - a, 0.07, 0.06, '#6e2a24', ang);
  }
  const [px, pz] = R.F.xz(t1f - 1.5, sF + 1.2), pg = K.gy(px, pz);
  K.box(px, pg - 0.2, pz, 0.22, 3.6, 0.22, '#6e2a24', ang);
  K.box(px + 0.6 * R.F.u[0], pg + 3.1, pz + 0.6 * R.F.u[1], 1.5, 0.12, 0.12, SM.white, ang);
  const Sg = K.eframe(...R.F.xz(t1f - 1.5 - 0.15, sF + 1.25), ...R.F.xz(t1f - 1.5 - 1.25, sF + 1.25));
  const S = Sg.nx * R.F.v[0] + Sg.nz * R.F.v[1] > 0 ? Sg : K.eframe(...R.F.xz(t1f - 2.75, sF + 1.25), ...R.F.xz(t1f - 1.65, sF + 1.25));
  S.box(0, S.len, pg + 1.6, pg + 3.0, -0.04, 0.04, '#1f2420');
  K.text(S, S.len / 2, pg + 2.45, 'NOAH WEBSTER', { h: 0.14, col: '#d9b65a', d: 0.06, w: S.len - 0.2 });
  K.text(S, S.len / 2, pg + 2.15, 'HOUSE', { h: 0.14, col: '#d9b65a', d: 0.06 });
  K.text(S, S.len / 2, pg + 1.8, '227 SOUTH MAIN', { h: 0.1, col: '#d9b65a', d: 0.06, w: S.len - 0.3 });
  return K.mesh();
}

// Rockledge Golf Course clubhouse (w156494753; 1967, wood). CT 3D (3 m cells): one broad gable 8.2-8.5 running
// NNE-SSW the length of the building (t 0..35 m, 18 m wide, eaves ~3), a narrower north wing with its ridge at
// 6.4-6.9. Ortho: brown-pink asphalt roof. Walls and windows are a best guess (stained wood siding, big windows).
export function rockledge(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([1008.1, 2251], [0.29, 0.956]);             // t SSW along the building, s east (v)
  const wall = '#7f604a', trim = '#efe8da', roof = '#93837f';
  const main = K.gableBlock(R.F, 0, R.t1, -8.5, 9.5, 3.2, 8.5, { along: 't', wall, roof, ov: 0.6 });
  const wing = K.gableBlock(R.F, R.t0, 0.3, 2.0, 11.6, 3.2, 6.7, { along: 't', wall, roof, ov: 0.5 });
  for (const E of [...main.sides, ...main.ends, ...wing.sides, ...wing.ends]) {
    if (E.len < 1) continue;
    E.box(-0.05, E.len + 0.05, K.foot, 0.4, -0.2, 0.06, '#7b7770');
    for (let y = 0.6; y < 3.1; y += 0.32) E.plane(0, E.len, y, y + 0.03, 0.03, '#664c38');
    if (E.len > 4) E.bays(0.8, E.len - 0.8, 3.0, c => { E.plane(c - 0.9, c + 0.9, 0.9, 2.5, 0.05, SM.glass); E.box(c - 1.0, c + 1.0, 2.5, 2.65, -0.05, 0.08, trim); E.box(c - 1.0, c + 1.0, 0.75, 0.9, -0.05, 0.1, trim); });
  }
  // the entrance on the South Main (east) side: glass doors under a green canopy, the club's name
  const front = main.sides.find(e => K.facing(e, R.F.v) > 0.7);
  if (front) { const c = front.len * 0.5; front.plane(c - 1.0, c + 1.0, 0, 2.5, 0.08, SM.glassDark); front.box(c - 1.8, c + 1.8, 2.55, 2.75, -0.1, 1.8, SM.green); K.sign(front, c, 2.85, 3.15, 'ROCKLEDGE', { board: SM.green, col: '#efe6cf', w: 4, textH: 0.24 }); }
  return K.mesh();
}
