// landmarks/center-b-tudor.js: the Tudor Revival row at the south-east corner of Farmington Avenue and LaSalle Road:
// 981-983 Farmington (OSM w59608431: J.McLaughlin, Bliss matcha, BK & Co), 985-987 Farmington on the corner
// (w59608432: francesca's, Bluemercury; long known as Hilliard's Candies' corner) and 10-16 LaSalle Road
// (w59608433: Bridgewater Chocolate, Green Tails, IRIS Photography).
//
// Built in sections through 1931 for William Clark to plans by George Zunner (we-ha.com archives). A 1935-37 photo
// (Noah Webster House & West Hartford Historical Society, on we-ha.com) and the Google Street View of 971-977 (2019)
// show the same thing: one storey of shops between brick piers under a steep slate pent roof, broken every few metres
// by front gables of cream stucco and dark half-timbering, the biggest gable on the corner. LiDAR: flat roof behind at
// ~4.5-5 m, gable peaks ~8-10 m along LaSalle Road.
import { CB, centerKit, facing, plainFace } from './center-b-kit.js';
import { makeDress, text } from './sign-text.js';

const SH = 3.9;     // top of the shop storey (where the pent roof starts)
const H = 5.0;      // the flat roof behind
const GABLE_SLATE = '#948d86'; // weathered grey slate on the gable roofs, lighter than the pent so the gables read

// tenants: shops in reading order (left to right from the sidewalk): { w, name, awn, col, fascia (name on the timber
// fascia instead of the awning), gableName (a board in the gable over this shop), board }
function tudorFace(kit, e, { foot, corner = null, awnings = [CB.awnGreen, CB.awnBlack, CB.awnRed, CB.awnTan], spacing = 5.6, seed = 0, tenants = null, D = null }) {
  const L = e.len;
  // shop storey: brick piers, dark glass, a timber fascia
  e.box(-0.1, L + 0.1, foot, 0.4, -0.3, 0.1, '#7d5b48');
  e.box(-0.1, L + 0.1, SH - 0.6, SH, -0.3, 0.2, CB.timber);
  const n = tenants ? 0 : Math.max(1, Math.round(L / 4.6)), bw = L / Math.max(1, n);
  if (tenants) {
    const tot = tenants.reduce((a, t) => a + (t.w ?? 1), 0);
    let hi = L - 0.2;
    for (const t of tenants) {
      const lo = hi - (L - 0.4) * (t.w ?? 1) / tot, a = lo + 0.4, b = hi - 0.4, c = (a + b) / 2;
      if (t.blank) { e.box(c - 0.55, c + 0.55, 0, 2.3, -0.1, 0.12, '#4a3a30'); hi = lo; continue; }
      e.plane(a, b, 0.4, SH - 0.9, 0.04, CB.glass);
      e.box(a, b, SH - 1.4, SH - 1.32, 0.02, 0.08, CB.timber);
      for (let k = 1; k < Math.round((b - a) / 1.4); k++) { const m = a + (b - a) * k / Math.round((b - a) / 1.4); e.box(m - 0.03, m + 0.03, 0.4, SH - 0.9, 0.02, 0.08, CB.timber); }
      e.box(c - 0.6, c + 0.6, 0.0, 2.35, 0.02, 0.17, '#3a2e26');                       // the door
      if (t.awn) {
        D.awning(e, a, b, SH - 0.95, { proj: 1.2, fall: 0.75, val: 0.32, color: t.awn });
        if (t.name && !t.fascia) text(e, c, SH - 1.7 - 0.32 + 0.07, t.name, { h: 0.19, col: t.col ?? '#f4f1ea', d: 1.3, w: b - a - 0.3 });
      }
      if (t.name && (t.fascia || !t.awn)) text(e, c, SH - 0.48, t.name, { h: 0.3, col: t.col ?? '#e9dcc0', d: 0.26, w: b - a - 0.2 });
      for (const k of [a - 0.4, b + 0.4]) e.box(k - 0.35, k + 0.35, 0.2, SH - 0.5, -0.2, 0.25, CB.brickDark);
      hi = lo;
    }
  }
  for (let i = 0; i < n; i++) {
    const c = bw * (i + 0.5), w = bw - 0.8;
    e.plane(c - w / 2, c + w / 2, 0.4, SH - 0.9, 0.04, CB.glass);
    e.box(c - w / 2, c + w / 2, SH - 1.4, SH - 1.32, 0.02, 0.08, CB.timber);          // transom bar
    for (const k of [-1, 1]) e.box(c + k * w / 6 - 0.03, c + k * w / 6 + 0.03, SH - 1.32, SH - 0.9, 0.02, 0.07, CB.timber);
    if ((i + seed) % 3 !== 2) {                                                         // fabric awnings on most bays
      const col = awnings[(i + seed) % awnings.length];
      kit.slope(e, c - w / 2, c + w / 2, SH - 1.95, 1.3, SH - 1.0, 0.05, col);
      e.box(c - w / 2, c + w / 2, SH - 2.25, SH - 1.95, 1.22, 1.3, col);
    }
  }
  if (!tenants) for (let i = 0; i <= n; i++) { const s = bw * i; e.box(s - 0.35, s + 0.35, 0.2, SH - 0.5, -0.2, 0.25, CB.brickDark); }
  // the steep slate pent roof along the whole face
  kit.slope(e, -0.4, L + 0.4, SH - 0.05, 0.75, H + 1.3, -1.1, CB.slate, 0.18);
  e.box(-0.4, L + 0.4, H + 1.15, H + 1.4, -1.6, -0.9, CB.slate);
  // front gables: stucco and half-timber faces, slate slopes, a small leaded window
  const gs = [];
  if (corner) gs.push(corner);
  for (let s = spacing * 0.6; s < L - 2; s += spacing) {
    if (corner && Math.abs(s - corner.c) < corner.w / 2 + 2.4) continue;
    const big = (Math.round(s / spacing) + seed) % 2 === 0;
    gs.push({ c: s, w: big ? 4.4 : 3.6, apex: big ? 8.3 : 7.5 });
  }
  for (const g of gs) {
    // gable roofs in a lighter weathered slate so seen along the street their sides read as gables, not dark slabs.
    // Small gables tie into the pent roof (back to -1.3); the corner gables run deeper, a proper roof wing, so their
    // long rakes read as roofs rather than thin fins.
    kit.frontGable(e, g.c, g.w, SH - 0.1, g.apex, 0.45, { back: g.oval ? -5.0 : -1.3, roof: GABLE_SLATE });
    const y = SH + 0.9, h = Math.min(1.3, (g.apex - SH) * 0.35);
    e.plane(g.c - 0.75, g.c + 0.75, y, y + h, 0.53, CB.glassUp);
    e.box(g.c - 0.03, g.c + 0.03, y, y + h, 0.5, 0.57, CB.timber);
    e.box(g.c - 0.9, g.c + 0.9, y - 0.12, y, 0.4, 0.6, CB.timber);
    if (g.oval) for (const k of [-1, 1]) e.plane(g.c + k * 1.3 - 0.35, g.c + k * 1.3 + 0.35, y - 0.05, y + 0.5, 0.53, CB.stucco);
    if (g.board) D.nameBoard(e, g.c, SH + 0.15, SH + 0.75, g.board.name, { board: g.board.board, col: g.board.col ?? '#f4f1ea', w: g.w - 0.5, h: 0.3, d0: 0.62 });
  }
}

function build(ctx, { corner = null, spacing = 5.6, seed = 0, tenants = {}, dress = null } = {}) {
  const kit = centerKit(ctx), { ring, foot } = kit, D = makeDress(ctx, kit);
  kit.prism(ring, foot, H, CB.brickDark);
  kit.cap(ring, H + 0.02, CB.roof);
  for (const e of kit.edges()) {
    const st = facing(e);
    if (st && e.len > 4) { tudorFace(kit, e, { foot, spacing, seed, corner: corner && corner(e, st), tenants: tenants[st] || null, D }); dress?.(e, st, D); }
    else if (st) { e.box(-0.1, e.len + 0.1, foot, H, -0.3, 0.08, CB.brickDark); kit.slope(e, -0.3, e.len + 0.3, SH - 0.05, 0.75, H + 1.3, -1.1, CB.slate, 0.18); }
    else if (e.len > 2) plainFace(e, H, { foot, coping: '#b9ab94', doors: e.len > 10 });
  }
  return kit.mesh();
}

// 981-983 Farmington: the middle of the row, from 977 to the corner shop. Street View (Sep 2024), east to west:
// J.McLaughlin (green awning), the 981-A cafe (Boost Bowls in the capture, closed since; OSM now lists BLISS: Matcha
// and Beyond, so its sign here is a guess at the new board), BK & Co (orange board).
export function centerBTudor981(ctx) {
  return build(ctx, { spacing: 5.4, seed: 1, tenants: { farmington: [
    { w: 1.0, name: 'J.MCLAUGHLIN', awn: '#2f5a3a' },
    { w: 0.8, name: 'BLISS', fascia: true, col: '#f4f1ea' },
    { w: 1.0, name: 'BK & CO', fascia: true, col: '#e07a3a' },
  ] }, dress: (e, st, D) => {
    const L = e.len, [x, z] = e.at(L * 0.55, 2.6);
    D.cafe(x, z, { chairs: 2, top: '#f1efe9', chair: '#2b2b2e', umbrella: '#e8c33a' });
  } });
}
// 985-987 Farmington, the corner: the biggest gable stands over the Farmington face at the corner end. Street View
// (Sep 2024): francesca's (taupe awning) then Bluemercury (navy awnings, white planters, a navy name board on the corner
// gables of both faces).
const BLUE = '#22305a', BM = { name: 'BLUEMERCURY', board: BLUE };
export function centerBTudorCorner(ctx) {
  return build(ctx, { spacing: 5.4, seed: 0,
    corner: (e, st) => (st === 'farmington' ? { c: 3.4, w: 5.8, apex: 9.8, oval: true, board: BM } : st === 'lasalle' ? { c: e.len - 3.2, w: 5.2, apex: 9.6, oval: true, board: BM } : null),
    tenants: {
      farmington: [{ w: 1.0, name: 'FRANCESCA’S', awn: '#8a8070' }, { w: 1.6, name: 'BLUEMERCURY', awn: BLUE }],
      lasalle: [{ w: 1.0, name: 'BLUEMERCURY', awn: BLUE }],
    },
    dress: (e, st, D) => {
      const n = st === 'farmington' ? 4 : 2, s0 = st === 'farmington' ? 1.0 : e.len - 1.0 - (n - 1) * 2.2;
      for (let k = 0; k < n; k++) { const [x, z] = e.at(s0 + k * 2.2, 1.7); D.planter(x, z, { w: 0.6, h: 0.5, box: '#f1efe9', flower: '#d23a32' }); }
    } });
}
// 10-16 LaSalle Road: the row continues south along LaSalle
// Tenants (Google Street View, Sep 2024), north to south: IRIS Photography (name on the fascia), Bridgewater Chocolate
// (navy awning), Green Tails Market (green), a small shop under a green awning (name not legible), Penzeys Spices (two
// green awnings).
export function centerBTudorLaSalle(ctx) {
  return build(ctx, { spacing: 6.0, seed: 1, tenants: { lasalle: [
    { w: 0.8, name: 'IRIS PHOTOGRAPHY', col: '#e9dcc0' },
    { w: 1.0, name: 'BRIDGEWATER CHOCOLATE', awn: '#26335a', col: '#d8b25a' },
    { w: 1.0, name: 'GREEN TAILS MARKET', awn: '#1f5a44' },
    { w: 0.7, awn: '#1f5a44' },
    { w: 1.7, name: 'PENZEYS SPICES', awn: '#1f5a44' },
  ] } });
}
export default centerBTudorCorner;
