// landmarks/center-c-first-church.js: First Church of Christ, Congregational ("First Church West Hartford"), 12 South
// Main Street (OSM w155541452). It stands on the EAST side of South Main, just south of Farmington Avenue, facing west
// across Unity Green; the footprint is three linked buildings.
//
// From the photos (Flickr 2009 set "West Hartford, Connecticut": the steeple from the south-west and the portico head
// on; a 2018 drone view of the Center; whfirstchurch.org history page) and the 2016 LiDAR:
// - The meetinghouse (1942-48, after the 1882 Greystone Church burned) is Georgian Revival: red brick, slate roof,
//   a white tetrastyle Ionic portico on a granite podium with a pediment and oculus, three white doors behind it.
//   The nave runs east-west; LiDAR eaves ~10.9 m, ridge ~15.7 m, a lower east end (ridge ~14.6 m).
// - The steeple rises from the roof behind the portico (LiDAR: base 6.6 m square to ~20 m, belfry ~5 m to ~28 m, then
//   a lantern and spire, top 43 m): white square base with quoins, an oculus and a dentil cornice, obelisk finials;
//   a belfry with arched louvres, corner pilasters, a low balustrade and urns; an octagonal lantern with arched
//   windows and urns; a tall octagonal spire and a weathervane.
// - North of it, the parish house / education building (1940-41): brick, a north-south slate gable (eaves ~8.6 m,
//   ridge ~12 m) with a row of dormers on the west slope, a flat-roofed east wing; and a lower east-west wing on the
//   north end (eaves ~5.6 m, ridge ~8.4 m) with a cross gable.
// The ground falls ~5 m from South Main to the parking lot on the east, so the east walls stand taller.
//
// The Memorial Garden, between the meetinghouse's south wall and the library's north wall (Noah Webster Memorial
// Library, center-d-library.js): the church's garden for ashes, "a planned garden of beauty, dignity, and meditation"
// with a terrace (bronze name plates on its south side) and the Kilbourn Room's door straight onto it
// (https://whfirstchurch.org/welcome/building-use/memorial-garden/; its title photo: a boulder with a bronze
// "First Church Memorial Garden" plaque in periwinkle, clipped evergreens, brick walls behind). Laid out from the CT ECO
// 2023 orthophoto (3 inch, https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer):
// from the west, a planted bed of clipped evergreens, yews and a blue spruce fills the gap wall to wall (the lawn on
// South Main stops at it: there is no way through from the street); then the brick terrace with the Kilbourn Room's
// little white porch; a low fieldstone-walled bed; shrubs by the east end; a brick walk along the library wall out to
// the church's east drive, the garden's only open side. The bed's footprint is in firstChurch.blocks (the walker and
// the bike can't pass it; landmarks/index.js blocksOf).
import { CC, makeCC } from './center-c-kit.js';
import { windows } from './blue-back-kit.js';

// ---- the Memorial Garden's frame: the meetinghouse's local axes (C.local(33.0, 52.85, TH): a east along the nave, b
// south) and the library's north wall, (40.9, 72.4) -> (79.5, 77.72) (its footprint), as a local b for each a
const TH0 = 0.0873, cT = Math.cos(TH0), sT = Math.sin(TH0), kLib = (77.72 - 72.4) / (79.5 - 40.9);
const gardenW = (a, b) => [33.0 + a * cT - b * sT, 52.85 + a * sT + b * cT];
const bLib = a => (72.4 + kLib * (33.0 + a * cT - 40.9) - 52.85 - a * sT) / (cT + kLib * sT);
const HEDGE0 = gardenW(6.9, 8.75), HEDGE1 = [40.6, 72.9];   // the west hedge: the church's south wall to the library's NW corner

export default function firstChurch(ctx) {
  const { heightAt } = ctx;
  const C = makeCC(ctx), { kit, Y, disc } = C, foot = kit.foot;
  const BRICK = CC.brick, WHITE = CC.white, ROOF = CC.slate, GRANITE = CC.granite;
  const TH = 0.0873; // the meetinghouse and parish house sit ~5 degrees off the grid

  // ---------------------------------------------------------------------------------------------- the meetinghouse
  const N = C.local(33.0, 52.85, TH);          // a = east along the nave from the west wall, b = south
  const B0 = -8.55, B1 = 8.5, AE = 33, AEND = 41.8;
  const gW = heightAt(...N.W(-6, 0));          // ground in front of the portico
  const EAVE = 10.9, RIDGE = 15.45, EAVE2 = 10.6, RIDGE2 = 14.2;

  N.box(0, AE, foot, Y(EAVE), B0, B1, BRICK);
  N.box(AE, AEND, foot, Y(EAVE2), B0, B1, BRICK);
  N.box(-0.05, AEND + 0.05, foot, Y(gW + 0.9), B0 - 0.08, B1 + 0.08, '#8e4636');   // water table
  N.gable(0, AE, B0, B1, Y(EAVE), Y(RIDGE), ROOF, BRICK, { ends: false, trimCol: WHITE });
  N.prismB([[B0, Y(EAVE) - 0.15], [B1, Y(EAVE) - 0.15], [(B0 + B1) / 2, Y(RIDGE) - 0.15]], 0, 0.3, WHITE);          // west gable: white
  N.prismB([[B0, Y(EAVE) - 0.15], [B1, Y(EAVE) - 0.15], [(B0 + B1) / 2, Y(RIDGE) - 0.15]], AE - 0.3, AE, BRICK);
  N.gable(AE, AEND, B0, B1, Y(EAVE2), Y(RIDGE2), ROOF, BRICK, { trimCol: WHITE });
  // corner pilasters on the west front
  for (const b of [B0 - 0.1, B1 - 0.85]) N.box(-0.12, 0.9, Y(gW + 0.9), Y(EAVE) - 0.4, b, b + 0.95, WHITE);

  // the white band at the portico's entablature line wraps round the front block's corners (p14)
  for (const b of [B0 - 0.12, B1 - 0.02]) N.box(-0.15, 7.2, Y(gW + 10.0) - 0.45, Y(gW + 10.0), b, b + 0.14, WHITE);
  // side windows: small paired windows in the tower bay, then tall multi-pane windows down the nave
  for (const [bl, dir] of [[B0, -1], [B1, 1]]) {
    const E = N.faceA(0, AEND, bl, dir);
    for (const a of [3.0, 5.4]) {
      for (const [y0, y1] of [[gW + 2.8, gW + 4.2], [gW + 5.6, gW + 7.2]]) {
        const s = E.S(a);
        E.box(s - 0.62, s + 0.62, Y(y0) - 0.12, Y(y1) + 0.12, -0.1, 0.1, WHITE);
        E.plane(s - 0.48, s + 0.48, Y(y0), Y(y1), 0.12, CC.glassUp);
      }
    }
    for (const a of [11.2, 16.4, 21.6, 26.8, 31.0, 37.4]) {
      const s = E.S(a), y0 = Y(gW + 3.3), y1 = Y(gW + 8.9);
      E.box(s - 1.2, s + 1.2, y0 - 0.25, y1 + 0.2, -0.1, 0.1, WHITE);       // frame + sill
      E.plane(s - 0.98, s + 0.98, y0, y1, 0.12, CC.glassUp);
      E.box(s - 0.05, s + 0.05, y0, y1, 0.1, 0.17, WHITE);                 // muntins
      for (let k = 1; k < 4; k++) { const y = y0 + (y1 - y0) * k / 4; E.box(s - 0.98, s + 0.98, y - 0.05, y + 0.05, 0.1, 0.17, WHITE); }
      E.box(s - 1.35, s + 1.35, y1 + 0.2, y1 + 0.5, -0.1, 0.22, WHITE);    // flat head
    }
  }
  // ---- the portico
  const A0 = -4.7, PB = 5.55, POD = Y(gW + 1.1), COLT = Y(gW + 9.2), ENT = Y(gW + 10.5);
  N.box(A0, 0.02, foot, POD, -PB - 0.05, PB + 0.05, GRANITE);
  for (let i = 1; i <= 4; i++) N.box(A0 - i * 0.36, A0, foot, POD - i * 0.22, -PB + 0.8, PB - 0.8, GRANITE);   // steps
  for (const b of [-PB + 0.8, PB - 0.8]) {                                                        // iron railings
    N.prismB([[b - 0.04, POD + 0.85], [b + 0.04, POD + 0.85], [b + 0.04, POD + 0.95], [b - 0.04, POD + 0.95]], A0 - 1.5, A0 + 0.3, CC.dark);
    for (const a of [A0 - 1.45, A0 - 0.6, A0 + 0.25]) N.box(a - 0.04, a + 0.04, POD - 0.9 - 0.2 * (a < A0 - 1 ? 1 : 0), POD + 0.9, b - 0.04, b + 0.04, CC.dark);
  }
  for (const b of [-4.55, -1.52, 1.52, 4.55]) {
    N.box(A0 + 0.15, A0 + 1.25, POD, POD + 0.3, b - 0.55, b + 0.55, WHITE);                     // plinth
    N.cyl(A0 + 0.7, b, 0.47, 0.41, POD + 0.3, COLT - 0.35, WHITE, 12);
    N.box(A0 + 0.2, A0 + 1.2, COLT - 0.35, COLT, b - 0.62, b + 0.62, WHITE);                    // Ionic capital
  }
  for (const b of [-PB, PB - 0.85]) N.box(-0.3, 0.12, POD, COLT, b, b + 0.85, WHITE);                  // antae
  N.box(A0 + 0.05, 0.1, COLT, ENT, -PB, PB, WHITE);                                                     // entablature
  N.box(A0 - 0.2, 0.15, ENT - 0.35, ENT, -PB - 0.2, PB + 0.2, WHITE);                                    // cornice
  N.gable(A0, 0, -PB, PB, ENT, Y(gW + 13.1), ROOF, CC.whiteShade, { oa: 0.25, ob: 0.3, trimCol: WHITE });
  { const E = N.faceB(-PB, PB, A0, -1); disc(E, E.S(0), (ENT + Y(gW + 13.1)) / 2 - 0.15, 0.55, 0.08, WHITE); disc(E, E.S(0), (ENT + Y(gW + 13.1)) / 2 - 0.15, 0.4, 0.11, CC.glassUp); }
  // doors behind the columns (p10: a tall central double door under an arched hood with a window over it, two side doors)
  {
    const E = N.faceB(B0, B1, 0, -1);
    const dc = E.S(0);
    E.box(dc - 1.35, dc + 1.35, POD, POD + 4.0, -0.1, 0.12, WHITE);
    E.plane(dc - 1.0, dc + 1.0, POD, POD + 3.5, 0.14, CC.door);
    E.box(dc - 0.03, dc + 0.03, POD, POD + 3.5, 0.14, 0.18, '#cfc8ba');
    E.box(dc - 1.6, dc + 1.6, POD + 4.0, POD + 4.45, -0.1, 0.4, WHITE);                       // hood
    E.box(dc - 0.85, dc + 0.85, POD + 5.2, POD + 6.9, -0.1, 0.1, WHITE);
    E.plane(dc - 0.65, dc + 0.65, POD + 5.35, POD + 6.75, 0.12, CC.glassUp);
    for (const o of [-3.05, 3.05]) {
      const s = E.S(o);
      E.box(s - 0.95, s + 0.95, POD, POD + 3.35, -0.1, 0.12, WHITE);
      E.plane(s - 0.7, s + 0.7, POD, POD + 2.95, 0.14, CC.door);
    }
    // the brick wall beside the portico: a small octagonal window low each side (p10)
    for (const o of [-6.9, 6.9]) { disc(E, E.S(o), POD + 1.3, 0.38, 0.06, WHITE, 8); disc(E, E.S(o), POD + 1.3, 0.28, 0.09, CC.glassUp, 8); }
  }

  // ---- the steeple (on the nave axis just behind the portico)
  const TA = 3.5, TS = 3.3;           // centre a, half side of the square base
  const T0 = Y(EAVE), T1 = Y(19.6), T2 = Y(20.3);
  N.box(TA - TS, TA + TS, T0, T1, -TS, TS, WHITE);
  // quoins up the corners and an oculus on each face
  for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
    for (let y = Y(RIDGE) - 0.4, k = 0; y < T1 - 0.6; y += 0.62, k++) {
      const w = k % 2 ? 0.45 : 0.75;
      N.box(TA + sa * TS - (sa > 0 ? w : -0.06) * 1, TA + sa * TS + (sa > 0 ? 0.06 : w), y, y + 0.48, sb * TS - (sb > 0 ? 0.3 : -0.06), sb * TS + (sb > 0 ? 0.06 : 0.3), WHITE);
    }
  }
  for (const [E, c] of [[N.faceA(TA - TS, TA + TS, -TS, -1), TA], [N.faceA(TA - TS, TA + TS, TS, 1), TA], [N.faceB(-TS, TS, TA - TS, -1), 0], [N.faceB(-TS, TS, TA + TS, 1), 0]]) {
    disc(E, E.S(c), Y(17.6), 0.55, 0.05, WHITE); disc(E, E.S(c), Y(17.6), 0.42, 0.08, '#41495a');
  }
  N.box(TA - TS - 0.15, TA + TS + 0.15, T1 - 0.35, T1, -TS - 0.15, TS + 0.15, '#e6e0d4');   // dentil course
  N.box(TA - TS - 0.4, TA + TS + 0.4, T1, T2, -TS - 0.4, TS + 0.4, WHITE);                  // cornice
  for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
    N.box(TA + sa * (TS - 0.05) - 0.3, TA + sa * (TS - 0.05) + 0.3, T2, T2 + 0.35, sb * (TS - 0.05) - 0.3, sb * (TS - 0.05) + 0.3, WHITE);
    N.cyl(TA + sa * (TS - 0.05), sb * (TS - 0.05), 0.3, 0.03, T2 + 0.35, T2 + 2.0, WHITE, 4, Math.PI / 4);  // obelisk finials
  }
  // belfry stage
  const BS = 2.5, F0 = T2, F1 = Y(27.4);
  N.box(TA - BS, TA + BS, F0, F1, -BS, BS, WHITE);
  for (const sa of [-1, 1]) for (const sb of [-1, 1]) N.box(TA + sa * BS - (sa > 0 ? 0.55 : -0.12), TA + sa * BS + (sa > 0 ? 0.12 : 0.55), F0 + 0.8, F1 - 0.5, sb * BS - (sb > 0 ? 0.55 : -0.12), sb * BS + (sb > 0 ? 0.12 : 0.55), '#e9e4d9');
  for (const [E, c] of [[N.faceA(TA - BS, TA + BS, -BS, -1), TA], [N.faceA(TA - BS, TA + BS, BS, 1), TA], [N.faceB(-BS, BS, TA - BS, -1), 0], [N.faceB(-BS, BS, TA + BS, 1), 0]]) {
    const s = E.S(c);
    E.arch(s, 2.3, F0 + 1.1, F1 - 2.2, 0.03, '#d8d2c6', 10);              // arch surround
    E.arch(s, 1.8, F0 + 1.3, F1 - 2.2, 0.06, '#7b7774', 10);              // louvres in shade
    for (let y = F0 + 1.6; y < F1 - 2.0; y += 0.42) E.box(s - 0.85, s + 0.85, y, y + 0.09, 0.06, 0.12, '#cfc9bd');
    // the low balustrade in front of the belfry
    E.box(-0.45, 2 * BS + 0.45, F0, F0 + 0.75, 0.4, 0.62, WHITE);
    E.box(-0.5, 2 * BS + 0.5, F0 + 0.75, F0 + 0.9, 0.35, 0.68, WHITE);
  }
  N.box(TA - BS - 0.3, TA + BS + 0.3, F1, F1 + 0.55, -BS - 0.3, BS + 0.3, WHITE);
  for (const sa of [-1, 1]) for (const sb of [-1, 1]) { N.cyl(TA + sa * (BS + 0.05), sb * (BS + 0.05), 0.2, 0.2, F1 + 0.55, F1 + 0.9, WHITE, 6); N.sphere(TA + sa * (BS + 0.05), sb * (BS + 0.05), F1 + 1.15, 0.3, WHITE, 6); }
  // the octagonal lantern
  const LR = 1.95, L0 = F1 + 0.55, L1 = Y(32.4);
  N.cyl(TA, 0, LR, LR, L0, L1, WHITE, 8, Math.PI / 8);
  for (let k = 0; k < 8; k += 2) {
    const ang = k * Math.PI / 4, ap = LR * Math.cos(Math.PI / 8);
    const ca = TA + Math.cos(ang) * ap, cb = Math.sin(ang) * ap, ta = -Math.sin(ang), tb = Math.cos(ang);
    const E = C.face(N.W(ca - ta * 0.75, cb - tb * 0.75), N.W(ca + ta * 0.75, cb + tb * 0.75), N.W(ca + Math.cos(ang), cb + Math.sin(ang)), 0, 1.5);
    E.arch(0.75, 1.0, L0 + 0.9, L1 - 1.3, 0.04, '#5b6070', 8);
    N.sphere(TA + Math.cos(ang + Math.PI / 4) * (LR + 0.05), Math.sin(ang + Math.PI / 4) * (LR + 0.05), L1 + 0.6, 0.22, WHITE, 6);
  }
  N.cyl(TA, 0, LR + 0.3, LR + 0.25, L1, L1 + 0.4, WHITE, 8, Math.PI / 8);
  // the spire and the vane
  const S0 = L1 + 0.4, S1 = Y(42.6);
  N.cyl(TA, 0, LR - 0.15, 0.05, S0, S1, WHITE, 8, Math.PI / 8);
  N.sphere(TA, 0, S1 + 0.05, 0.18, '#c9a64a', 6);
  N.cyl(TA, 0, 0.04, 0.04, S1, S1 + 1.0, CC.dark, 4);
  N.box(TA - 0.55, TA + 0.55, S1 + 0.7, S1 + 0.85, -0.03, 0.03, CC.dark);

  // ---------------------------------------------------------------------------------------------- the parish house
  const P = C.local(54.5, 23.5, TH);           // a = east, b = south; ridge runs along b
  const PA0 = -7.8, PA1 = 7.0, PB0 = -18.0, PB1 = 16.9, PE = 8.6, PR = 11.75;
  P.box(PA0, PA1, foot, Y(PE), PB0, PB1, BRICK);
  P.gable(PA0, PA1, PB0, PB1, Y(PE), Y(PR), ROOF, BRICK, { along: 'b', trimCol: WHITE });
  // dormers on the west slope (the aerial shows a row of them looking over the green)
  for (let i = 0; i < 6; i++) {
    const b = -12.6 + i * 4.6, a0 = PA0 + 0.35, a1 = a0 + 2.6, yT = Y(PE + 1.75);
    P.box(a0, a1, Y(PE) - 0.3, yT, b - 0.85, b + 0.85, WHITE);
    P.gable(a0, a1 + 0.6, b - 0.85, b + 0.85, yT, yT + 0.75, ROOF, WHITE, { ob: 0.15, oa: 0.1, t: 0.15 });
    const E = P.faceB(b - 0.85, b + 0.85, a0, -1);
    E.plane(E.S(b) - 0.5, E.S(b) + 0.5, Y(PE) - 0.05, yT - 0.25, 0.04, CC.glassUp);
  }
  // east wing (flat roof, white cornice) and the low entrance block
  P.box(7.0, 14.2, foot, Y(10.3), 6.9, 17.3, BRICK);
  P.box(6.9, 14.45, Y(10.3), Y(10.75), 6.75, 17.5, WHITE);
  P.box(7.05, 14.1, Y(10.75), Y(10.85), 6.95, 17.25, CC.roof);
  P.box(7.0, 14.0, foot, Y(-0.4), -12.6, -3.8, BRICK);
  P.box(6.9, 14.2, Y(-0.4), Y(0.0), -12.8, -3.6, WHITE);
  P.box(7.1, 13.9, Y(0.0), Y(0.06), -12.5, -3.9, CC.roof);
  P.box(-9.3, -7.6, foot, Y(9.8), 13.6, 17.4, BRICK);               // link to the nave
  P.box(-9.4, -7.5, Y(9.8), Y(10.1), 13.5, 17.5, WHITE);
  // windows: two storeys facing the green, three on the low east side where the basement comes out of the ground
  const rows = (g, top) => { const r = []; for (let y = g + 1.1; y + 1.9 < top - 0.5; y += 3.2) r.push([Y(y), Y(y + 1.9)]); return r; };
  const W = { bay: 3.3, w: 1.25, glass: CC.glassUp, frame: WHITE, sill: WHITE, head: WHITE };
  { const E = P.faceB(PB0, PB1, PA0, -1), s0 = E.S(PB0 + 1), s1 = E.S(PB1 - 4.6); windows(E, Math.min(s0, s1), Math.max(s0, s1), rows(heightAt(...P.W(PA0 - 2, 0)), PE), W); }
  { const E = P.faceB(PB0, -12.8, PA1, 1); windows(E, 0.8, E.len - 0.8, rows(heightAt(...P.W(PA1 + 2, -15)), PE), W); }
  { const E = P.faceB(-3.6, 6.9, PA1, 1); windows(E, 0.8, E.len - 0.8, rows(heightAt(...P.W(PA1 + 2, 1)), PE), W); }
  { const E = P.faceB(6.9, 17.3, 14.2, 1); windows(E, 0.8, E.len - 0.8, rows(heightAt(...P.W(16, 12)), 10.3), W); }

  // ---------------------------------------------------------------------------------------------- the north wing
  const Q = C.local(52.9, -2.5, 0.08);         // a = east, b = south; ridge along a
  const QA0 = -16.3, QA1 = 15.8, QB0 = -5.55, QB1 = 5.25, QE = 5.6, QR = 8.2;
  Q.box(QA0, QA1, foot, Y(QE), QB0, QB1, BRICK);
  Q.gable(QA0, QA1, QB0, QB1, Y(QE), Y(QR), ROOF, BRICK, { trimCol: WHITE });
  Q.box(0.7, 8.1, foot, Y(QE), -7.6, QB0 + 0.1, BRICK);                                   // north cross wing
  Q.gable(0.7, 8.1, -7.6, 0, Y(QE), Y(QR), ROOF, BRICK, { along: 'b', trimCol: WHITE, ob: 0.3 });
  for (const [E, gx] of [[Q.faceA(QA0, 0.7, QB0, -1), Q.W(-8, -8)], [Q.faceA(8.1, QA1, QB0, -1), Q.W(12, -8)], [Q.faceB(-7.6, QB0, 0.7, -1), Q.W(-1, -7)], [Q.faceB(-7.6, QB0, 8.1, 1), Q.W(10, -7)], [Q.faceA(QA0, QA1, QB1, 1), Q.W(0, 8)], [Q.faceB(QB0, QB1, QA0, -1), Q.W(-18, 0)], [Q.faceB(QB0, QB1, QA1, 1), Q.W(18, 0)]]) {
    windows(E, 0.9, E.len - 0.9, rows(heightAt(...gx), QE), { ...W, bay: 3.0 });
  }

  // ---------------------------------------------------------------------------------------------- the Memorial Garden
  { const { THREE } = ctx, gA = (a, b) => Y(heightAt(...gardenW(a, b)));
    const HEDGE = '#33502f', YEW = '#2e4a2b', SPRUCE = '#5d7d78', COVER = '#3f5f37', PAVER = '#9b6650', STONE = '#98918a';
    // a level-stepped slab over a0..a1 x b0..b1 (b1 may be a function of a), n steps along a, top dy over the ground
    const slab = (a0, a1, b0, b1, dy, col, n) => { for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n, bb = typeof b1 === 'function' ? Math.min(b1(p), b1(q)) : b1;
      const lo = Math.min(gA(p, b0), gA(q, b0), gA(p, bb), gA(q, bb)); N.box(p, q, lo - 0.3, gA((p + q) / 2, (b0 + bb) / 2) + dy, b0, bb, col); } };
    // the west hedge, wall to wall, clipped flat with a rounded top
    { const [x0, z0] = HEDGE0, [x1, z1] = HEDGE1, L = Math.hypot(x1 - x0, z1 - z0), H = C.local((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(z1 - z0, x1 - x0));
      for (let i = 0; i < 4; i++) { const a0 = -L / 2 + L * i / 4, a1 = -L / 2 + L * (i + 1) / 4, g = Y(heightAt(...H.W((a0 + a1) / 2, 0)));
        H.box(a0 - 0.05, a1 + 0.05, g - 0.3, g + 1.65, -0.6, 0.6, HEDGE); H.box(a0 - 0.05, a1 + 0.05, g + 1.65, g + 1.85, -0.42, 0.42, HEDGE); } }
    // the planted bed behind it: periwinkle ground cover, yews, a blue spruce
    slab(7.4, 16.3, 8.6, a => bLib(a) - 0.1, 0.12, COVER, 3);
    { const g = gA(11.8, 14.6); N.cyl(11.8, 14.6, 1.7, 0.08, g, g + 4.8, SPRUCE, 8); N.cyl(11.8, 14.6, 0.15, 0.15, g - 0.2, g + 0.6, '#4a3a2c', 5); }
    for (const [a, b, r] of [[9.2, 11.0, 1.1], [14.6, 10.6, 1.0], [13.0, 17.4, 0.9], [9.6, 16.4, 0.9], [15.6, 14.2, 0.8]]) { const g = gA(a, b);
      const [x, z] = gardenW(a, b); kit.add(new THREE.SphereGeometry(r, 8, 5).scale(1, 0.85, 1).translate(x, g + r * 0.7, z), YEW); }
    // the brick terrace, stepping down the slope toward the east drive, and the Kilbourn Room's porch on the church wall
    slab(16.3, 28.6, 9.0, a => bLib(a) - 0.05, 0.1, PAVER, 4);
    { const a0 = 15.7, a1 = 18.9, g = gA(17.3, 9.0), yE = g + 2.75, yR = g + 3.55;
      N.box(16.7, 17.9, g + 0.05, g + 2.35, 8.44, 8.56, CC.door);                                              // the door
      for (const a of [a0 + 0.15, a1 - 0.15]) N.box(a - 0.09, a + 0.09, g, yE, 10.35, 10.53, WHITE);          // two posts
      N.box(a0, a1, yE - 0.3, yE, 8.5, 10.6, WHITE);
      N.gable(a0, a1, 8.5, 10.6, yE, yR, ROOF, WHITE, { along: 'b', oa: 0.2, ob: 0.15, t: 0.15, trimCol: WHITE }); }
    // the fieldstone-walled bed and the memorial boulder with its bronze plaque
    { const a0 = 29.0, a1 = 35.4, b0 = 9.2, b1 = 13.8, top = Math.max(gA(a0, b0), gA(a0, b1)) + 0.45, lo = Math.min(gA(a1, b0), gA(a1, b1)) - 0.3;
      N.box(a0, a1, lo, top, b0, b1, STONE); N.box(a0 + 0.35, a1 - 0.35, top - 0.1, top + 0.04, b0 + 0.35, b1 - 0.35, COVER);
      const [x, z] = gardenW(31.2, 12.6); kit.add(new THREE.SphereGeometry(0.75, 8, 5).scale(1.35, 0.75, 0.9).translate(x, top + 0.25, z), '#a49e94');
      const P = C.local(x, z, TH0); P.box(-0.35, 0.35, top + 0.25, top + 0.65, 0.7, 0.74, '#3a3a36'); }
    // shrubs by the east end, and the brick walk along the library wall out to the east drive
    for (const [a, b, r] of [[37.0, 10.6, 1.0], [39.4, 12.0, 1.1], [41.4, 10.2, 0.9]]) { const g = gA(a, b), [x, z] = gardenW(a, b); kit.add(new THREE.SphereGeometry(r, 8, 5).scale(1, 0.85, 1).translate(x, g + r * 0.7, z), YEW); }
    slab(28.6, 44.6, 13.8, a => bLib(a) - 0.05, 0.08, PAVER, 5);
    slab(35.4, 44.6, 9.0, 13.8, 0.12, COVER, 2); }
  return kit.mesh();
}

// the Memorial Garden's west bed (hedge, yews, spruce) blocks the walker and the bike: a ring a little into both walls
firstChurch.blocks = [[gardenW(6.3, 8.0), gardenW(16.3, 8.0), gardenW(16.3, bLib(16.3) + 0.6), [41.3, 73.4], [40.0, 73.4], [HEDGE0[0] - 0.7, HEDGE0[1] - 0.2]]];
