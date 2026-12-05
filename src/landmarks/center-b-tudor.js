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

const SH = 3.9;     // top of the shop storey (where the pent roof starts)
const H = 5.0;      // the flat roof behind
const GABLE_SLATE = '#948d86'; // weathered grey slate on the gable roofs, lighter than the pent so the gables read

function tudorFace(kit, e, { foot, corner = null, awnings = [CB.awnGreen, CB.awnBlack, CB.awnRed, CB.awnTan], spacing = 5.6, seed = 0 }) {
  const L = e.len;
  // shop storey: brick piers, dark glass, a timber fascia
  e.box(-0.1, L + 0.1, foot, 0.4, -0.3, 0.1, '#7d5b48');
  e.box(-0.1, L + 0.1, SH - 0.6, SH, -0.3, 0.2, CB.timber);
  const n = Math.max(1, Math.round(L / 4.6)), bw = L / n;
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
  for (let i = 0; i <= n; i++) { const s = bw * i; e.box(s - 0.35, s + 0.35, 0.2, SH - 0.5, -0.2, 0.25, CB.brickDark); }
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
  }
}

function build(ctx, { corner = null, spacing = 5.6, seed = 0 } = {}) {
  const kit = centerKit(ctx), { ring, foot } = kit;
  kit.prism(ring, foot, H, CB.brickDark);
  kit.cap(ring, H + 0.02, CB.roof);
  for (const e of kit.edges()) {
    const st = facing(e);
    if (st && e.len > 4) tudorFace(kit, e, { foot, spacing, seed, corner: corner && corner(e, st) });
    else if (st) { e.box(-0.1, e.len + 0.1, foot, H, -0.3, 0.08, CB.brickDark); kit.slope(e, -0.3, e.len + 0.3, SH - 0.05, 0.75, H + 1.3, -1.1, CB.slate, 0.18); }
    else if (e.len > 2) plainFace(e, H, { foot, coping: '#b9ab94', doors: e.len > 10 });
  }
  return kit.mesh();
}

// 981-983 Farmington: the middle of the row, from 977 to the corner shop
export function centerBTudor981(ctx) { return build(ctx, { spacing: 5.4, seed: 1 }); }
// 985-987 Farmington, the corner: the biggest gable stands over the Farmington face at the corner end
export function centerBTudorCorner(ctx) {
  return build(ctx, { spacing: 5.4, seed: 0, corner: (e, st) => (st === 'farmington' ? { c: 3.4, w: 5.8, apex: 9.8, oval: true } : st === 'lasalle' ? { c: e.len - 3.2, w: 5.2, apex: 9.6, oval: true } : null) });
}
// 10-16 LaSalle Road: the row continues south along LaSalle
export function centerBTudorLaSalle(ctx) { return build(ctx, { spacing: 6.0, seed: 1 }); }
export default centerBTudorCorner;
