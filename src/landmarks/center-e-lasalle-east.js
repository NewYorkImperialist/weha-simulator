// landmarks/center-e-lasalle-east.js: the east side of LaSalle Road south of the Tudor row, and the salon behind 977.
//
//   w59648527  36-40 LaSalle Rd: The Friendly Toast (2025, ex Division West), The Bunker. Two storeys, LiDAR 7.7-7.9 m,
//              a ~11.5 m rooftop box near the east end. Light grey painted walls, round-arched second-floor windows,
//              black storefront frames, a long green sign band with gold lettering (we-ha.com photos, May 2025).
//   w59648522  46 LaSalle Rd: Lux Bond & Green. LiDAR: a 2-storey front ~6 m deep (8.0 m), one storey behind (4.2 m).
//   w59648523  52-56 LaSalle Rd (Block Advisors and neighbours): two storeys, 7.7-8.0 m.
//   w59648524  64-68 LaSalle Rd: Harvest Wine Bar (folding mahogany storefront that opens to the sidewalk, silver
//              letters on the brick, dark steel canopy, red brick upper floor with wide dark-framed windows; we-ha.com
//              2018 photos) and Matthew Phillips salon. LiDAR 7.1 m.
//   w1576304515 74 LaSalle Rd: the narrow one-storey slot (Song, Qais Convenience), 3.5 m.
//   w59648525  76-78 LaSalle Rd: Restaurant Bricco, NY Deli & Grill, Mission Escape Games / The Book Club upstairs.
//              Two storeys, 6.6-6.9 m.
//   w59608438  977R Farmington Ave: Mane Loft Salon, one storey (4.1 m) on the lot north of the Town Center garage.
// Roofs: dark grey membrane (Esri aerial). The Harvest night photo shows the same brick and dark ribbon windows running
// north along the row, so 52-56 shares that treatment; 46 and 76-78 facades are not documented in the photos found and
// use the street's common vocabulary (noted as uncertain).
import { makeCenterKit } from './center-a-kit.js';
import { CE, CA, shopRun, ribbon, backFace, units, windows, board, letters } from './center-e-kit.js';
import { makeDress, text } from './sign-text.js';

// ---- 36-40 LaSalle: The Friendly Toast ---------------------------------------------------------------------------
export function eFriendlyToast(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 7.8, G = '#c3c8ca', G2 = '#b3b9bc';
  const E = kit.edges(), eF = kit.edgeNear(-194.5, 130.3, E), eB = kit.edgeNear(-158.7, 120.4, E);
  kit.prism(ring, foot, H, G2);
  kit.cap(ring, H + 0.01, CE.roofDark, 0.3);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.15, e.len + 0.15, H - 0.3, H + 0.12, -0.3, 0.22, CE.paintWhite);          // white coping
    if (e === eF) {
      // vertical board siding on the ground floor
      for (let s = 0.3; s < e.len; s += 0.55) e.box(s - 0.03, s + 0.03, 0.4, 4.0, 0, 0.04, '#b4b7b4');
      // north to south: Shish Kebab House of Afghanistan (script name on its glass, brown awning, patio with tan
      // umbrellas; Google Street View, Sep 2024), then The Friendly Toast (2025, ex Division West; we-ha.com photos)
      const D = makeDress(ctx, kit), L = e.len;
      D.shopRow(e, 0.3, L - 0.3, [
        { w: 1.0, name: 'SHISH KEBAB HOUSE', board: null, col: '#7a2a2a', h: 0.22, awn: '#6a4a36', door: 'c', bulk: G },
        { w: 1.0, name: '', door: 'l', bulk: G, doorGlass: '#3f8a46' },
        { w: 0.9, name: '', door: 'r', bulk: G },
      ], { SH: 4.0, B0: 3.4, B1: 3.95, frame: '#1f2023', foot });
      // the long green band with gold lettering over the Toast's two bays
      const a = 0.3, b = L * 0.64;
      e.box(a, b, 3.95, 4.5, 0, 0.35, '#2f7a3e', 0.25);
      text(e, (a + b) / 2, 4.08, 'THE FRIENDLY TOAST', { h: 0.3, col: '#e6c34a', d: 0.47, w: b - a - 1.0 });
      for (const f of [0.82, 0.92]) { const [x, z] = e.at(L * f, 2.3); D.cafe(x, z, { chairs: 2, umbrella: '#cbb894' }); }
      // second floor: tall round-arched windows in white frames
      e.bays(0.8, e.len - 0.8, 2.6, c => {
        e.arch(c, 1.55, 4.75, 6.45, 0.03, CE.paintWhite);
        e.arch(c, 1.3, 4.85, 6.45, 0.06, '#3e5a86');
        e.box(c - 0.04, c + 0.04, 4.85, 7.05, 0, 0.09, CE.paintWhite);
      });
      e.box(-0.1, e.len + 0.1, 4.55, 4.7, -0.3, 0.14, CE.paintWhite);
    } else if (e === eB) backFace(e, H, { doors: 2, win: 3.2, y0: 4.8, y1: 6.2 });
  }
  // rooftop box near the east end (LiDAR ~11.5 m) and a few units
  kit.box(-167.5, H, 127.5, 6.5, 3.6, 4.5, '#a9aaa6', -0.245);
  kit.box(-167.5, H + 3.6, 127.5, 6.8, 0.2, 4.8, CE.paintWhite, -0.245);
  units(kit, [ring[0], ring[1], ring[2], ring[3]], H, [[0.3, 0.35], [0.55, 0.3, 1.6, 1.2, 1.0]]);
  return kit.mesh();
}

// ---- 46 LaSalle: Lux Bond & Green ----------------------------------------------------------------------------------
export function eLuxBond(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H1 = 4.2, H2 = 8.0, DEEP = 6.2, WALL = '#e3dccb';
  const E = kit.edges(), eF = kit.edgeNear(-190.1, 148.6, E);
  kit.prism(ring, foot, H1, '#b9a58a');
  kit.cap(ring, H1 + 0.01, CE.roof, 0.25);
  for (const e of E) if (e !== eF && e.len > 2) backFace(e, H1, { doors: e.len > 20 ? 1 : 0 });
  const F = [eF.at(0, 0.01), eF.at(eF.len, 0.01), eF.at(eF.len, -DEEP), eF.at(0, -DEEP)];
  kit.prism(F, foot, H2, WALL);
  kit.cap(F, H2 + 0.01, CE.roof, 0.2);
  const fe = kit.edges(F);
  for (const e of fe) e.box(-0.2, e.len + 0.2, H2 - 0.35, H2 + 0.15, -0.3, 0.3, CE.paintWhite);
  const f = fe[0];
  // Google Street View (Sep 2024), north to south: a barbershop under a blue awning (name not legible), then Lux Bond &
  // Green: gold letters on a dark panel over four deep green awnings lettered with the name.
  const D = makeDress(ctx, kit);
  D.shopRow(f, 0.4, f.len - 0.4, [
    { w: 0.55, name: '', awn: '#2a4f8a', awnName: 'BARBERSHOP', door: 'c', bulk: '#b9a58a' },
    { w: 1.0, name: '', awn: '#1f3d30', awnName: 'LUX BOND & GREEN', awnCol: '#e3cf8e', door: 'r', bulk: '#b9a58a', frame: '#1f3d30' },
  ], { SH: 4.1, B0: 3.45, B1: 4.0, pier: '#b9a58a', foot });
  windows(f, 1.0, f.len - 1.0, [[5.0, 6.9]], { bay: 3.0, w: 1.3, frame: CE.paintWhite, sill: CE.stone, head: CE.stone, glass: CE.glassUp });
  return kit.mesh();
}

// the brick-and-ribbon row: 52-56 and 64-68 share the upper storey treatment
function brickRow(ctx, { H, front, back, shops, tenants = null, SH = 4.1, brick = '#8a4637', canopy = CE.canopy, pier = '#4a4a4e', storefront = null }) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit, D = makeDress(ctx, kit);
  kit.D = D;
  const E = kit.edges(), eF = kit.edgeNear(front[0], front[1], E), eB = back ? kit.edgeNear(back[0], back[1], E) : null;
  kit.prism(ring, foot, H, brick);
  kit.cap(ring, H + 0.01, CE.roofDark, 0.3);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.15, e.len + 0.15, H - 0.25, H + 0.1, -0.3, 0.16, '#c9c2b4');
    if (e === eF) {
      if (tenants) D.shopRow(e, 0.4, e.len - 0.4, tenants, { SH, pier, foot, frame: storefront || CE.dark, B0: SH - 0.7, B1: SH - 0.12, base: '#58585c' });
      else shopRun(e, 0.4, e.len - 0.4, shops, { SH, pier, frame: storefront || CE.dark, foot, canopy, base: '#58585c' });
      // upper floor: wide dark-framed windows in pairs, a soldier course above
      e.bays(0.8, e.len - 0.8, 4.4, c => ribbon(e, c - 1.8, c + 1.8, SH + 0.9, H - 0.9, { bay: 1.2, frame: '#3a3b40', glass: CE.glassUp }));
      e.box(-0.1, e.len + 0.1, H - 0.75, H - 0.55, -0.3, 0.06, '#8a4636');
    } else if (e === eB) backFace(e, H, { doors: 2, win: 3.6, y0: SH + 1.0, y1: H - 1.2 });
  }
  return { kit, eF };
}

// ---- 52-56 LaSalle ---------------------------------------------------------------------------------------------------
export function eLaSalle52(ctx) {
  // Google Street View (Sep 2024), north to south: Store Fifty Two and MORE Italian Pasta Lab (white boards on a white
  // painted bay), Cookshop Plus (letters on the brick), Block Advisors (white letters, green block), the Sinatro
  // Building's door.
  const { kit, eF } = brickRow(ctx, { H: 7.8, front: [-186.3, 172.2], back: [-166.2, 184.9], tenants: [
    { w: 1.0, name: 'STORE FIFTY TWO', board: '#f4f1ea', col: '#2a2a2c', h: 0.22, bulk: '#ece8df', door: 'l' },
    { w: 1.0, name: 'MORE', board: '#f4f1ea', col: '#2a2a2c', h: 0.4, bulk: '#ece8df', door: 'r' },
    { w: 1.6, name: 'COOKSHOP PLUS', board: null, col: '#f0ebe1', h: 0.3, door: 'c' },
    { w: 1.2, name: 'BLOCK ADVISORS', board: null, col: '#f0ebe1', h: 0.34, door: 'l' },
    { w: 0.45, name: 'SINATRO', board: '#2a2a2c', col: '#d8b25a', h: 0.16, door: 'c' },
  ] });
  { // Block Advisors' green cube beside its name
    const L = eF.len, s0 = 0.4 + (L - 0.8) * (0.45 / 5.25), s1 = 0.4 + (L - 0.8) * (1.65 / 5.25);
    eF.box(s1 + 0.1, s1 + 0.6, 3.55, 4.05, 0.05, 0.22, '#3aa84a');
    void s0;
  }
  units(kit, [kit.ring[7], kit.ring[0], kit.ring[5], kit.ring[6]], 7.8, [[0.4, 0.5], [0.7, 0.3, 1.6, 1.2, 1.0]]);
  return kit.mesh();
}

// ---- 64-68 LaSalle: Harvest Wine Bar ---------------------------------------------------------------------------------
export function eHarvest(ctx) {
  // Google Street View (Sep 2024), north to south: Harvest (dark retractable awnings lettered RESTAURANT / HARVEST /
  // WINE BAR, silver letters on the brick, a patio with heaters and red umbrellas), Matthew Phillips salon, Song (dark
  // fascia with red lattice panels, a patio behind a black rail with purple umbrellas).
  const { kit, eF } = brickRow(ctx, { H: 7.1, SH: 3.9, front: [-183.0, 200.2], back: [-163.2, 197.9], storefront: '#7a2e24', tenants: [
    { w: 1.0, name: '', awn: '#2a2a2c', awnName: 'RESTAURANT', door: 'c', doorGlass: '#7a2e24' },
    { w: 1.0, name: '', awn: '#2a2a2c', awnName: 'HARVEST', door: 'c', doorGlass: '#7a2e24' },
    { w: 0.9, name: '', awn: '#2a2a2c', awnName: 'WINE BAR', door: 'c', doorGlass: '#7a2e24' },
    { w: 0.6, name: 'MATTHEW PHILLIPS', board: '#1d1d20', col: '#e8e4da', h: 0.16, door: 'c' },
    { w: 1.3, name: 'SONG', board: '#1d1d20', col: '#d8b25a', h: 0.3, bw: 1.6, door: 'c' },
  ] });
  const L = eF.len, D = kit.D;
  text(eF, L - 0.4 - (L - 0.8) * 1.5 / 4.8, 4.35, 'HARVEST', { h: 0.42, col: '#d8d8d4', d: 0.06 });
  for (const f of [0.12, 0.88]) eF.box(L * f - 1.1, L * f + 1.1, 3.25, 3.7, 0.1, 0.18, '#8e2a2a');   // Song's red panels
  D.rail(eF, 0.6, L * 0.25, 3.4); for (const f of [0.07, 0.17]) { const [x, z] = eF.at(L * f, 2.4); D.cafe(x, z, { chairs: 2, umbrella: '#5a3a7a' }); }
  D.rail(eF, L * 0.45, L - 0.6, 3.6); for (const f of [0.5, 0.62, 0.74, 0.86]) { const [x, z] = eF.at(L * f, 2.5); D.cafe(x, z, { chairs: 2, umbrella: f > 0.7 ? '#a8262b' : null }); }
  units(kit, [kit.ring[0], kit.ring[1], kit.ring[2], kit.ring[3]], 7.1, [[0.5, 0.5], [0.3, 0.6, 1.4, 1.2, 1.0]]);
  return kit.mesh();
}

// ---- 74 LaSalle: the one-storey slot ---------------------------------------------------------------------------------
export function eLaSalle74(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 3.6, E = kit.edges(), eF = kit.edgeNear(-181.4, 215.1, E);
  kit.prism(ring, foot, H, '#7d4436');
  kit.cap(ring, H + 0.01, CE.roofDark, 0.1);
  // Qais Convenience Shop (Google Street View, Sep 2024): white frame, a dark board with the name
  eF.box(-0.05, eF.len + 0.05, foot, H - 0.2, -0.3, 0.05, '#e8e6e2');
  eF.plane(0.35, eF.len - 0.35, 0.2, 2.5, 0.12, CE.glass);
  board(eF, 0.25, eF.len - 0.25, 2.65, 3.25, 0.1, '#2a2a2c', null);
  text(eF, eF.len / 2, 2.82, 'CONVENIENCE', { h: 0.22, col: '#f0ebe1', d: 0.22, w: eF.len - 0.6 });
  return kit.mesh();
}

// ---- 76-78 LaSalle: Bricco, NY Deli ----------------------------------------------------------------------------------
export function eBricco(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 6.8, WALL = CE.brickBuff;
  const E = kit.edges(), eF = kit.edgeNear(-181.2, 227.5, E), eB = kit.edgeNear(-157.1, 224.6, E);
  kit.prism(ring, foot, H, WALL);
  kit.cap(ring, H + 0.01, CE.roofDark, 0.3);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.2, e.len + 0.2, H - 0.3, H + 0.12, -0.3, 0.26, CE.stone);
    if (e === eF) {
      // Google Street View (Sep 2024), north to south: NY Deli & Grill (green frame, name on the brick above), then
      // Restaurant Bricco (a wall of glass under a dark awning, BRICCO on the band, patio with yellow chairs and black
      // umbrellas behind planters)
      const D = makeDress(ctx, kit), L = e.len;
      D.shopRow(e, 0.4, L - 0.4, [
        { w: 0.9, name: 'NY DELI & GRILL', board: null, col: '#f0ebe1', h: 0.24, door: 'c', frame: '#2f8a4a', bulk: '#2f8a4a' },
        { w: 2.6, name: 'BRICCO', board: '#1f1f22', col: '#e8e4da', h: 0.22, bw: 1.8, awn: '#2a2a2c', door: 'r', bulk: null, mull: 1.1 },
      ], { SH: 3.8, B0: 3.2, B1: 3.7, pier: CE.stone, foot });
      for (const f of [0.1, 0.25, 0.4, 0.55]) { const [x, z] = e.at(L * f, 2.5); D.cafe(x, z, { chairs: 3, chair: '#e4b42a', umbrella: f > 0.3 ? '#262628' : null }); }
      D.trough(e, 0.5, L * 0.66, 3.9, { h: 0.6, wd: 0.5, box: '#8a4a32', green: '#5a7a3a' });
      windows(e, 0.9, e.len - 0.9, [[4.5, 6.0]], { bay: 2.4, w: 1.2, frame: CE.paintWhite, sill: CE.stone, head: CE.stone, glass: CE.glassUp });
    } else if (e === eB) backFace(e, H, { doors: 2, win: 3.0, y0: 4.5, y1: 5.9 });
  }
  units(kit, [ring[0], ring[1], ring[2], ring[3]], H, [[0.5, 0.45], [0.75, 0.6, 1.5, 1.2, 1.0]]);
  return kit.mesh();
}

// ---- 977R Farmington: Mane Loft Salon --------------------------------------------------------------------------------
export function eManeLoft(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 4.1, WALL = '#e6e2da';
  const E = kit.edges(), eF = kit.edgeNear(-141.4, 107.2, E);
  kit.prism(ring, foot, H, WALL);
  kit.cap(ring, H + 0.01, CE.roof, 0.2);
  for (const e of E) {
    if (e.len < 1) continue;
    e.box(-0.15, e.len + 0.15, H - 0.3, H + 0.1, -0.3, 0.2, '#3a3a3e');
    if (e === eF) {
      e.box(-0.1, e.len + 0.1, foot, 0.4, -0.3, 0.1, '#8d8378');
      for (const [a, b] of [[1.2, 5.2], [8.6, 12.6], [15.0, 19.6]]) {
        if (b > e.len - 0.5) continue;
        e.plane(a, b, 0.5, 2.6, 0.05, CE.glass);
        e.box(a - 0.1, b + 0.1, 2.6, 2.72, 0, 0.1, CE.dark);
        e.box(a, b, 2.45, 2.6, 0, 1.0, '#26272b', 0.5);                                 // black awnings
      }
      e.plane(6.2, 7.4, 0, 2.4, 0.06, '#2c2f35');
      board(e, 5.4, 8.2, 2.85, 3.6, 0.1, '#1f1f22', null);
      letters(e, 5.6, 8.0, 3.05, 3.4, 0.18, '#e2d6c0', 5);
    } else if (e.len > 6) backFace(e, H, { doors: 1 });
  }
  return kit.mesh();
}
