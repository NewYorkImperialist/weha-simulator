// landmarks/blue-back-cheesecake.js: the Cheesecake Factory block of Blue Back Square (OSM w88854462), east of Isham
// Road between the library plaza and Memorial Road, running back to Raymond Road.
//
// From older photos (Wikimedia Commons 2008, Flickr 2009) and the project's 2018 Street View capture
// Knq7JSYQ3jdJ9rWbYARZRA: orange-red brick, broad floor-height glazed bays, cream vertical strips and horizontal
// spandrels, plus a strongly glazed ground floor at the Isham-facing block. The south end, at Memorial Road, is buff
// with a projecting corner pavilion whose top floor has round-arched windows. Shopfronts with awnings run along both streets.
//
// Store pass (2026-12): the tenants from Google Street View (Sep 2024, user-approved visual reference; scratch only,
// never committed or used as a texture), the Blue Back Square directory (bluebacksquare.com, Dec 2026: unit codes B10-
// B130 run round this block) and news (Fat Duck Tavern, Coracora). Isham Rd, south to north: solidcore in the buff
// corner pavilion (black awnings, [SOLIDCORE] letters), Muse Paintbar (painted windows), the LEXICON lobby of 75 Isham
// Rd (navy band, cast-stone canopy), World of Beer (big white WOB, white rail patio with blue umbrellas), The Cheesecake
// Factory (black awnings, the cast-stone portal, its black-umbrella patio round the plaza corner). Memorial Rd, east to
// west: The Place 2 Be on the Raymond corner (black front, striped umbrellas), Kaliubon Ramen (brick-faced front, red
// mark), Casper (blue), the 62 Memorial lobby (Crowe above), Awaken 180 Weightloss (grey panel, red ring), an unlet
// glass unit with the Aria Nail Spa plaque, beem Light Sauna, Aria Nail Spa (grey clapboard front), and Char-cu-te-rie
// on the pavilion's Memorial face (unit B51: placed by its code, a guess). Raymond Rd: the Welcome to Blue Back Square
// mural on the roll door under the black pergola, Spaces (71 Raymond Rd). Plaza side: Lush Pharmacy at Blue Back (B15,
// placed by its code: a guess).
import { BB, makeKit, storefront, windows, piers, cornice } from './blue-back-kit.js';
import { shopKit, JC } from './center-j-kit.js';

// Shop rows (s along each face as the edge runs: Isham from the Memorial corner north, Memorial from the Raymond corner
// west, Raymond from the north end south, the plaza face from the west).
const BLACK = '#1f1f22', NAVY = '#1f2d4a', STONE = '#e8dcc2';
const ISHAM = [
  { a: 13.4, b: 21.2, name: 'MUSE PAINTBAR', board: '#2a2a2e', col: '#f2d24a', door: 'r', glass: '#4a4060', sub: '& EATERY' },
  { a: 21.2, b: 26.6, name: 'LEXICON', board: NAVY, col: '#e9e4d6', door: 'c', dw: 1.8, glazing: true, sub: '75 ISHAM ROAD', subCol: '#e9e4d6' },
  { a: 26.6, b: 38.2, name: 'WOB', sign: 'letters', col: '#f4f1ea', textH: 0.66, door: 'l', awn: BLACK, sub: 'WORLD OF BEER', subCol: '#f4f1ea' },
  { a: 38.2, b: 44.8, name: null, awn: BLACK },
  { a: 44.8, b: 53.8, name: null },
  { a: 53.8, b: 57.6, name: null, awn: BLACK },
];
const MEMORIAL = [
  { a: 0.6, b: 15.4, name: 'THE PLACE 2 BE', board: BLACK, col: '#f4f1ea', face: '#262628', door: 'r', fr: BLACK },
  { a: 15.4, b: 23.6, name: 'KALIUBON RAMEN', board: '#5a2c22', col: '#f4f1ea', face: '#8c4632', door: 'c', blade: { text: 'RAMEN', board: '#b3242c', col: '#f4f1ea', w: 0.9, h: 0.9, out: 0.75 } },
  { a: 23.6, b: 31.4, name: 'CASPER', board: '#1d3d7a', col: '#f4f1ea', door: 'l' },
  { a: 31.4, b: 35.4, name: '62', sign: 'letters', col: '#2b2b2f', textH: 0.5, door: 'c', dw: 1.6 },
  { a: 35.4, b: 44.2, name: 'AWAKEN 180', board: '#6f7277', col: '#d6312c', face: '#8a8d92', door: 'r', sub: 'WEIGHTLOSS', subCol: '#d6312c' },
  { a: 44.2, b: 53.0, name: null, door: 'c', blade: { text: 'ARIA', board: BLACK, col: '#d9b24a', w: 0.8, h: 0.55, out: 0.6, y: 3.0 } },
  { a: 53.0, b: 62.4, name: 'BEEM', sign: 'letters', col: '#2b2b2f', textH: 0.58, door: 'l', sub: 'LIGHT SAUNA', subCol: '#2b2b2f' },
  { a: 62.4, b: 72.4, name: 'ARIA NAIL SPA', board: '#7d8790', col: '#f4f1ea', face: '#8d97a0', door: 'c', fr: '#f1eee6' },
];
const RAYMOND = [
  { a: 0.4, b: 8.2, name: null, glazing: false },                 // the mural roll door (drawn below) under the pergola
  { a: 8.2, b: 19.6, name: 'SPACES', sign: 'letters', col: '#1f1f22', textH: 0.6, door: 'c', dw: 1.8, sub: '71 RAYMOND RD', subCol: '#1f1f22' },
  { a: 19.6, b: 41.0, name: null, glass: '#2a2426', fr: BLACK },
  { a: 41.0, b: 47.0, name: 'THE PLACE 2 BE', board: BLACK, col: '#f4f1ea', face: '#262628', door: 'c', fr: BLACK },
];
const PLAZA = [
  { a: 0.4, b: 12.4, name: null, awn: BLACK, door: 'c' },        // the Cheesecake Factory's plaza side
  { a: 12.4, b: 24.9, name: 'LUSH PHARMACY', board: '#f1eee6', col: '#2f6b4a', door: 'c', sub: 'AT BLUE BACK', subCol: '#2f6b4a' },
];

export default function blueBackCheesecake(ctx) {
  const kit = makeKit(ctx), { ring, foot } = kit;
  const J = shopKit(kit, ctx);
  const SH = 5.0, FL = 3.4, H = SH + 4 * FL + 0.2;    // shop storey, upper floor height, cornice line (~18.8 m)
  const near = (x, z) => ring.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(ring[b][0] - x, ring[b][1] - z) ? i : b), 0);
  const iIsham = near(139, 184), iMem = near(222, 163);  // edge starting there: Isham Rd face, Memorial Rd face
  const iRay = near(214.6, 112.8), iPlaza = near(136.8, 121.9);   // Raymond Rd face, the plaza face (north-west)
  const E = kit.edges();
  const eI = E[iIsham], eM = E[iMem];
  const PAV = 13, BUFF = 30;                            // corner pavilion size, buff frontage on Isham from the corner

  kit.prism(ring, foot, H, BB.brick);
  kit.cap(ring, H + 0.05, BB.roof, 0.4);
  const floors = k => [SH + 0.9 + k * FL, SH + 0.9 + k * FL + 2.1];

  E.forEach((e, i) => {
    if (e.len < 2) { e.box(0, e.len, foot, 0.45, -0.3, 0.1, BB.stone); return; }
    const isI = i === iIsham, isM = i === iMem, street = isI || isM || e.len > 40;
    // buff cladding: the first BUFF m of the Isham face (from the Memorial corner), the last 40 m of the Memorial face
    const b0 = isI ? 0 : isM ? Math.max(0, e.len - 40) : 0, b1 = isI ? BUFF : isM ? e.len : 0;
    if (b1 > b0) e.box(b0 - (isM ? 0 : 0.1), b1 + (isM ? 0.1 : 0), foot, H, -0.3, 0.07, BB.buff);
    const s0 = isI ? PAV : 0, s1 = isM ? e.len - PAV : e.len;
    if (isI) J.row(e, s0, s1, ISHAM, { h: SH, foot });
    else if (isM) J.row(e, s0, s1, MEMORIAL, { h: SH, foot });
    else if (i === iRay) J.row(e, 0.4, e.len - 0.4, RAYMOND, { h: SH, foot });
    else if (i === iPlaza) J.row(e, 0.4, e.len - 0.4, PLAZA, { h: SH, foot });
    else if (street) {
      storefront(e, 0.4, e.len - 0.4, { h: SH, bay: 6.2, awning: null, sign: null, foot });
    } else {
      e.box(-0.1, e.len + 0.1, foot, 0.45, -0.3, 0.1, BB.stone);
      e.box(-0.1, e.len + 0.1, SH - 0.2, SH + 0.3, -0.3, 0.2, BB.stone);
    }
    if (isI) {
      // buff stretch: paired punched windows with cast-stone heads
      windows(e, s0, BUFF, [0, 1, 2, 3].map(floors), { bay: 2.6, w: 1.5, off: 0.07 });
      e.box(s0, BUFF, H - 4.2, H - 3.9, -0.2, 0.18, BB.stone);
      // The Street View shows the Isham facade as a contemporary brick-and-glass wall: broad dark window fields,
      // buff vertical strips at the brick pier lines, and a light horizontal spandrel at each floor. Keep the glazed
      // bays individually framed so the facade reads clearly at street distance without a photo texture.
      const g0 = BUFF + 0.6, g1 = e.len;
      piers(e, g0, g1, 5.4, SH + 0.3, H - 0.4, BB.brick, 0.9, 0.3);
      e.bays(g0, g1, 5.4, (c, bw) => {
        const a = c - bw / 2 + 0.48, b = c + bw / 2 - 0.48;
        for (let k = 0; k < 4; k++) {
          const y0 = SH + k * FL + 0.55, y1 = SH + (k + 1) * FL - 0.5;
          e.plane(a, b, y0, y1, 0.05, BB.glassUp);
          // Heavy dark mullions and a cross rail make the large reflective panels read from the sidewalk.
          e.box(c - 0.055, c + 0.055, y0, y1, 0.03, 0.13, BB.dark);
          e.box(a, b, y0 + (y1 - y0) * 0.57, y0 + (y1 - y0) * 0.57 + 0.075, 0.03, 0.13, BB.dark);
          if (k < 3) e.box(c - bw / 2 + 0.1, c + bw / 2 - 0.1, SH + (k + 1) * FL - 0.48,
            SH + (k + 1) * FL - 0.12, -0.08, 0.18, BB.stone);
        }
      });
      // Fine pale strips on the outward brick piers echo the light vertical panel joints in the reference.
      piers(e, g0, g1, 5.4, SH + 0.4, H - 0.5, BB.stone, 0.2, 0.4);
      e.box(g0, g1, SH + 3 * FL, SH + 3 * FL + 0.35, -0.2, 0.36, BB.stone);
      // the Cheesecake Factory entrance: a tall cast-stone portal with gold sconces, the name across its head
      const ce = e.len - 9;
      e.box(ce - 2.6, ce + 2.6, 0, 6.4, 0, 0.5, BB.stone);
      e.plane(ce - 1.6, ce + 1.6, 0.1, 4.2, 0.56, '#3a2a26');
      e.box(ce - 3.2, ce + 3.2, 6.4, 7.1, 0, 0.8, BB.stone);
      e.box(ce - 2.2, ce + 2.2, 7.1, 7.6, 0, 0.6, BB.stone);
      for (const sd of [-1, 1]) { e.box(ce + sd * 2.1 - 0.12, ce + sd * 2.1 + 0.12, 2.6, 3.6, 0.5, 0.75, '#c9a24a'); }
      J.text(e, ce, 4.75, 'THE CHEESECAKE', { h: 0.5, col: '#8a2a22', d: 0.56, w: 4.8 });
      J.text(e, ce, 6.55, 'FACTORY', { h: 0.42, col: '#8a2a22', d: 0.86, w: 5.6 });
      // World of Beer's white rail patio with blue umbrellas, and the Cheesecake Factory's tables under black umbrellas
      J.patio(e, 27.4, 37.6, { out: 2.3, step: 3.3, chairs: 4, top: JC.black, chair: JC.black, umbrella: '#2f5f9e', fence: 'panel', fenceCol: '#efece4', fenceH: 0.95, gaps: [[30.5, 32]] });
      J.menuBoard(...e.at(26.8, 1.2), Math.atan2(e.nx, e.nz));
      J.planter(...e.at(ce - 3.2, 0.9), { r: 0.42, h: 0.7, col: '#e8e4da', plant: '#3f5f35', tall: 0.9 });
      J.planter(...e.at(ce + 3.2, 0.9), { r: 0.42, h: 0.7, col: '#e8e4da', plant: '#3f5f35', tall: 0.9 });
    } else if (isM) {
      const bb0 = Math.max(0, e.len - 40);
      windows(e, 0, bb0, [0, 1, 2, 3].map(floors), { bay: 3.6, w: 1.7 });
      windows(e, bb0, s1, [0, 1, 2, 3].map(floors), { bay: 2.6, w: 1.5, off: 0.07 });
      piers(e, 0, bb0, 7.2, SH + 0.3, H - 0.6, BB.brick, 0.8, 0.22);
      e.box(bb0, s1, H - 4.2, H - 3.9, -0.2, 0.18, BB.stone);
    } else if (street) {
      windows(e, 0.5, e.len - 0.5, [0, 1, 2, 3].map(floors), { bay: 3.6, w: 1.7 });
    } else {
      windows(e, 1, e.len - 1, [0, 1, 2, 3].map(floors), { bay: 4.5, w: 1.4, mullion: false });
    }
    cornice(e, H - 0.7, { proj: 0.75, frieze: 0.8, s0: isI ? PAV : null, s1: isM ? e.len - PAV : null, col: BB.stone });
  });

  // ---- outdoor pieces -------------------------------------------------------------------------------------------
  {
    const eR = E[iRay], eP = E[iPlaza];
    // The Place 2 Be: two rows of tables under black-and-white striped umbrellas behind a low black rail
    J.patio(eM, 1.2, 14.8, { out: 2.4, step: 3.4, rows: 2, rowStep: 2.6, chairs: 4, top: JC.black, chair: JC.black, umbrella: ['#f2efe8', '#24242a'], fence: 'panel', fenceCol: '#1f1f22', fenceH: 0.9, gaps: [[7.2, 8.8]] });
    J.planter(...eM.at(19.5, 1.0), { r: 0.45, h: 0.6, col: '#8d8a84', plant: '#4d6b3a' });
    J.menuBoard(...eM.at(16.2, 1.3), Math.atan2(eM.nx, eM.nz));
    for (const sp of [38, 48, 58]) J.planter(...eM.at(sp, 1.0), { r: 0.45, h: 0.55, col: '#8d8a84', plant: '#5a7a3a' });
    // the Cheesecake Factory's plaza tables under black umbrellas
    J.patio(eP, 0.8, 12.2, { out: 2.4, step: 3.6, rows: 2, rowStep: 2.8, chairs: 4, top: '#2a2a2c', chair: '#2a2a2c', umbrella: '#1f1f22', fence: true, fenceCol: '#1f1f22', fenceH: 0.95, gaps: [[5.4, 7.0]] });
    // Raymond Rd: the Welcome to Blue Back Square mural on the roll door, under the black timber pergola
    const m0 = 2.0, m1 = 7.4;
    eR.box(m0, m1, 0.1, 4.2, -0.05, 0.12, '#25335f');
    J.text(eR, (m0 + m1) / 2, 3.25, 'WELCOME TO', { h: 0.42, col: '#f4f1ea', d: 0.18, w: m1 - m0 - 0.6 });
    J.text(eR, (m0 + m1) / 2, 2.3, 'BLUE BACK', { h: 0.62, col: '#f2b8c6', d: 0.18, w: m1 - m0 - 0.5 });
    J.text(eR, (m0 + m1) / 2, 1.35, 'SQUARE', { h: 0.62, col: '#f4f1ea', d: 0.18, w: m1 - m0 - 0.5 });
    for (const [fs, fy, fc] of [[2.5, 0.6, '#e98a3a'], [3.4, 3.9, '#e9c24a'], [6.8, 0.5, '#d9566b'], [6.9, 3.8, '#7fb6d9'], [4.6, 0.55, '#8fc06a']]) eR.box(fs - 0.25, fs + 0.25, fy - 0.22, fy + 0.22, 0.12, 0.17, fc);
    const py = 4.8;
    for (let sp = 0.3; sp <= 8.0; sp += 0.55) eR.box(sp - 0.06, sp + 0.06, py, py + 0.28, 0.1, 3.1, '#1f1f22');
    for (const dd of [1.2, 2.9]) eR.box(0, 8.2, py - 0.25, py, dd - 0.08, dd + 0.08, '#1f1f22');
    for (const sp of [0.5, 7.8]) eR.box(sp - 0.12, sp + 0.12, -0.3, py - 0.25, 2.8, 3.04, '#1f1f22');
  }

  // ---- the hipped slate roof over the red-brick north end --------------------------------------------------------
  {
    const a = eI.at(BUFF + 1, 0), b = eI.at(eI.len, 0), c = eI.at(eI.len, -22), d = eI.at(BUFF + 1, -22);
    kit.hip(kit.insetRing([a, b, c, d], 0.9), H - 0.05, H + 2.9, 2.6, BB.slate);
  }

  // ---- the buff corner pavilion at Isham / Memorial --------------------------------------------------------------
  {
    const P = 0.5, PH = H + 2.6;                       // it stands 0.5 m proud and rises above the cornice
    const c0 = eI.at(0, P), c1 = eI.at(PAV, P), c2 = eI.at(PAV, -PAV), c3 = eM.at(eM.len - PAV, P);
    const corner = [c0[0] + eM.nx * P, c0[1] + eM.nz * P];
    const pav = [corner, c1, c2, c3];
    kit.prism(pav, foot, PH, BB.buff);
    kit.cap(pav, PH + 0.05, BB.roof, 0.4);
    const pe = kit.edges(pav);
    for (const [k, e] of pe.entries()) {
      const front = e.len > PAV - 1 && !(Math.hypot(e.ax - c2[0], e.az - c2[1]) < 1 || Math.hypot(e.bx - c2[0], e.bz - c2[1]) < 1);
      if (!front) continue;
      // solidcore on the Isham face (black awnings, bracketed name on the stone); Char-cu-te-rie round the corner
      const onIsham = k === 0;
      J.row(e, 0.8, e.len - 0.8, onIsham
        ? [{ a: 0.8, b: e.len - 0.8, name: '[SOLIDCORE]', sign: 'letters', col: '#2b2b2f', textH: 0.55, awn: BLACK, door: 'c', dw: 1.6 }]
        : [{ a: 0.8, b: e.len - 0.8, name: 'CHAR-CU-TE-RIE', board: '#3a2a24', col: '#e9dcc0', awn: '#5a2f28', door: 'l' }],
        { h: SH, pier: BB.stone, plinth: BB.stone, foot });
      windows(e, 0.8, e.len - 0.8, [0, 1, 2].map(floors), { bay: 3.1, w: 2.0 });
      // the top floor: three round-arched windows under a cornice
      const yT = SH + 3 * FL + 0.6;
      e.bays(0.8, e.len - 0.8, 4, (c) => {
        e.arch(c, 2.4, yT, yT + 2.4, 0.06, BB.glassUp);
        e.box(c - 1.4, c + 1.4, yT - 0.25, yT, -0.1, 0.16, BB.stone);
        e.box(c - 0.06, c + 0.06, yT, yT + 3.5, 0.04, 0.11, BB.frame);
      });
      e.box(-0.3, e.len + 0.3, yT - 0.75, yT - 0.4, -0.2, 0.25, BB.stone);
      e.box(-0.6, e.len + 0.6, PH - 0.6, PH, -0.3, 0.25, BB.stone);
      e.box(-0.9, e.len + 0.9, PH, PH + 0.45, -0.3, 0.9, BB.stone);
      e.box(-0.7, e.len + 0.7, PH + 0.45, PH + 0.65, -0.3, 0.55, BB.stone);
      // corner quoins: slim cast-stone strips up both ends
      e.box(-0.05, 0.9, SH, PH - 0.6, -0.2, 0.16, BB.stone);
      e.box(e.len - 0.9, e.len + 0.05, SH, PH - 0.6, -0.2, 0.16, BB.stone);
    }
  }
  return kit.mesh();
}
