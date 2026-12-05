// landmarks/center-b-lasalle.js: the 1930s one- and two-storey shop blocks round the Farmington x LaSalle corner and
// down LaSalle Road, plus 971-975 Farmington (south side, east of 977).
//
//   w59665205  989 Farmington, SW corner of LaSalle (1 storey, LiDAR ~6 m at the front, 5 m behind)
//   w59665213  991 Farmington (2 storeys, ~8 m)
//   w59665211  995 Farmington (1 storey, ~4 m)
//   w59608444  21 LaSalle Rd, 1940: Starbucks (1 storey, ~4 m)
//   w59608443  25-27 LaSalle Rd, 1931: Charles Schwab, Central Optica and neighbours (1 storey, ~5 m)
//   w1576304513 30-36 LaSalle Rd, east side, 1931: JoS. A. Bank, Savoy Pizzeria, Shish Kebab House (1 storey, the rear
//              part rises to ~7 m under a pitched roof, tan in the aerial)
//   w59608430  971-975 Farmington: the 1921 Seymour & Michaels garage (east, now Barcelona and bartaco, LiDAR 6 m with
//              a raised middle) and a lower 1950s row (Le Mazet, Mecha Noodle Bar, Good Cause Gifts; ~4.4 m)
// Dates and tenants: we-ha.com "West Hartford Street Smart: LaSalle Road" and the archive column on 977-LaSalle; OSM.
// No current ground photo of these fronts was found, so their faces follow the Center's 1930s commercial manner
// (brick, cast-stone copings and sign bands, shopfront bays with transoms, fabric awnings) at the LiDAR heights.
import { CB, centerKit, facing, plainFace, windows } from './center-b-kit.js';

function shopFace(kit, e, { H, foot, bay = 5.2, pier = CB.brickDark, trim = '#d8ccb3', awnings = [CB.awnGreen], awnEvery = 1,
  signBand = true, upper = null, seed = 0 }) {
  const L = e.len, SH = upper ? 4.0 : Math.min(H - 0.9, 4.1);
  e.box(-0.1, L + 0.1, foot, 0.4, -0.3, 0.1, '#8d8378');
  e.bays(0.3, L - 0.3, bay, (c, bw, i) => {
    const w = bw - 0.9;
    e.plane(c - w / 2, c + w / 2, 0.4, SH - 1.25, 0.04, CB.glass);
    e.box(c - w / 2, c + w / 2, SH - 1.25, SH - 1.12, 0, 0.1, CB.dark);
    e.plane(c - w / 2, c + w / 2, SH - 1.12, SH - 0.55, 0.04, CB.glassUp);              // transom
    for (const k of [-1, 0, 1]) e.box(c + k * w / 4 - 0.03, c + k * w / 4 + 0.03, SH - 1.12, SH - 0.55, 0, 0.08, CB.dark);
    if (awnings && (i + seed) % awnEvery === 0) {
      const col = awnings[(i + seed) % awnings.length];
      kit.slope(e, c - w / 2, c + w / 2, SH - 1.95, 1.35, SH - 1.15, 0.05, col);
      e.box(c - w / 2, c + w / 2, SH - 2.25, SH - 1.95, 1.27, 1.35, col);
    }
    if (signBand) e.box(c - w * 0.38, c + w * 0.38, SH - 0.4, SH + 0.25, 0.12, 0.18, (i + seed) % 3 === 1 ? '#5c2a2a' : CB.sign);
  });
  const n = Math.max(1, Math.round((L - 0.6) / bay)), bw = (L - 0.6) / n;
  for (let i = 0; i <= n; i++) { const s = 0.3 + bw * i; e.box(s - 0.4, s + 0.4, 0.3, SH, -0.2, 0.22, pier); }
  if (signBand) e.box(-0.1, L + 0.1, SH - 0.5, SH + 0.4, -0.3, 0.12, trim);
  if (upper) windows(e, 0.8, L - 0.8, [[SH + 0.8, H - 1.0]], { bay: upper.bay || 2.6, w: 1.2, glass: CB.glassUp, frame: CB.white, sill: trim, head: trim });
  e.box(-0.2, L + 0.2, H - 0.35, H + 0.15, -0.3, 0.3, trim);                           // cast-stone coping
}

function build(ctx, H, wall, opts = {}) {
  const kit = centerKit(ctx), { ring, foot } = kit;
  kit.prism(ring, foot, H, wall);
  kit.cap(ring, H + 0.02, CB.roof);
  for (const e of kit.edges()) {
    const st = facing(e, opts.range || 26);
    if (st && e.len > 5 && (!opts.only || opts.only === st)) shopFace(kit, e, { H, foot, ...opts, pier: opts.pier || wall });
    else if (st && e.len > 1.5) { e.box(-0.1, e.len + 0.1, foot, H, -0.3, 0.06, opts.pier || wall); e.box(-0.2, e.len + 0.2, H - 0.35, H + 0.15, -0.3, 0.3, opts.trim || '#d8ccb3'); }
    else if (e.len > 2) plainFace(e, H, { foot, coping: '#c9bea9', doors: e.len > 12 });
  }
  return kit;
}

// 989 Farmington: the corner shop, buff brick, a raised cast-stone panel on the corner parapet
export function centerB989(ctx) {
  const kit = build(ctx, 5.9, '#b99a72', { awnings: [CB.awnBlack, CB.awnTan], bay: 5.0, trim: '#e2d6bd' });
  return kit.mesh();
}
export function centerB991(ctx) { return build(ctx, 8.2, CB.brick, { awnings: [CB.awnBurg, CB.awnGreen], upper: { bay: 2.8 }, seed: 1 }).mesh(); }
export function centerB995(ctx) { return build(ctx, 4.3, '#8a5546', { awnings: [CB.awnRed, CB.awnTan, CB.awnBlack], awnEvery: 1, bay: 5.0, seed: 2 }).mesh(); }
// 21 LaSalle: Starbucks, dark green awnings on a red-brick front
export function centerBStarbucks(ctx) { return build(ctx, 4.4, CB.brickDark, { awnings: ['#1f4a3a'], bay: 4.0, only: 'lasalle' }).mesh(); }
export function centerB25LaSalle(ctx) { return build(ctx, 5.2, '#a8805c', { awnings: [CB.awnBlack, CB.awnGreen, CB.awnBurg], bay: 4.8, seed: 1, only: 'lasalle' }).mesh(); }
// 30-36 LaSalle: one storey to the street, the deeper rear part under a low tan-shingled pitched roof (LiDAR ridge ~7 m)
export function centerB30LaSalle(ctx) {
  // The 26 LaSalle Street View shows this row's narrow brick shopfront under a small half-timbered gable, beside
  // the larger pale JoS. A. Bank frontage. Keep the low eave at the shop row height; only one bay rises into the gable.
  const kit = build(ctx, 4.8, CB.brick, { awnings: [CB.awnGreen, CB.awnBlack], bay: 4.6, seed: 0, only: 'lasalle' });
  const E = kit.edges(), eF = E.find(e => facing(e) === 'lasalle');
  if (eF) {
    // The dark green fabric awnings and brick/Tudor shop bay read clearly from the road; the rear roof mass is
    // retained from the LiDAR/aerial estimate and kept behind the shallow front gable.
    kit.frontGable(eF, eF.len * 0.57, 4.0, 4.25, 6.2, 0.34, {
      wall: CB.stucco, roof: CB.slate, back: -0.7, timber: CB.timber,
    });
    kit.gableBlock(eF, 1.5, eF.len - 1.5, -26, -9, 4.9, 7.0, '#9b8466', CB.brick);
  }
  return kit.mesh();
}

// 971-975 Farmington: the old garage (whitewashed brick, big black steel windows) and the lower brick row west of it
export function centerB971(ctx) {
  const kit = centerKit(ctx), { ring, foot } = kit;
  const E = kit.edges(), eF = E.filter(e => facing(e) === 'farmington').sort((a, b) => b.len - a.len)[0];
  if (!eF) { kit.prism(ring, foot, 4.6, CB.brick); return kit.mesh(); }
  const L = eF.len, G0 = L * 0.48, HG = 6.3, HR = 4.5;    // garage from G0 to the east end
  kit.prism(ring, foot, HR, CB.brick);
  kit.cap(ring, HR + 0.02, CB.roof);
  // the garage block: the east part of the footprint raised to HG, with a clerestory monitor in the middle
  const gr = [eF.at(G0, 0.02), eF.at(L + 0.02, 0.02), eF.at(L + 0.02, -30), eF.at(G0, -30)];
  kit.prism(gr, HR - 0.1, HG, '#e6e2d8');
  kit.cap(gr, HG + 0.02, CB.roofLight);
  const mon = [eF.at(G0 + 6, -10), eF.at(L - 3, -10), eF.at(L - 3, -24), eF.at(G0 + 6, -24)];
  kit.prism(mon, HG, HG + 1.7, '#d9d4c8');
  kit.cap(mon, HG + 1.72, CB.roof);
  const em = kit.edges(mon)[0];
  em.bays(0.5, em.len - 0.5, 1.6, (c) => em.plane(c - 0.6, c + 0.6, HG + 0.4, HG + 1.4, 0.03, CB.glassUp));
  // garage front: three wide steel-framed openings with gridded glass, painted brick piers, a black canopy, coping
  eF.box(G0, L + 0.1, foot, 0.35, -0.3, 0.1, '#9c968c');
  eF.box(G0, L + 0.1, 0.3, HG, -0.3, 0.05, '#e6e2d8');
  eF.bays(G0 + 0.6, L - 0.6, 6.6, (c, bw, i) => {
    const w = bw - 1.4;
    eF.box(c - w / 2 - 0.12, c + w / 2 + 0.12, 0.3, HG - 1.5, 0, 0.1, CB.dark);
    eF.plane(c - w / 2, c + w / 2, 0.4, HG - 1.62, 0.11, CB.glass);
    for (let k = 1; k < 5; k++) eF.box(c - w / 2 + k * w / 5 - 0.03, c - w / 2 + k * w / 5 + 0.03, 0.4, HG - 1.62, 0.1, 0.15, CB.dark);
    for (const y of [1.6, 2.8, 3.8]) eF.box(c - w / 2, c + w / 2, y - 0.03, y + 0.03, 0.1, 0.15, CB.dark);
    eF.box(c - w * 0.35, c + w * 0.35, HG - 1.2, HG - 0.55, 0.05, 0.12, i % 2 ? '#7b2c27' : CB.sign);
  });
  eF.box(G0 + 0.4, L - 0.4, 3.15, 3.35, 0, 1.8, CB.dark);                 // black steel canopy over the patio fronts
  for (const s of [G0 + 1.2, (G0 + L) / 2, L - 1.2]) eF.box(s - 0.04, s + 0.04, 3.35, HG - 1.3, 1.6, 1.7, CB.dark); // its tie rods
  eF.box(G0 - 0.1, L + 0.2, HG - 0.2, HG + 0.15, -0.3, 0.25, '#bdb8ae');
  // the low brick row west of the garage
  const sub = kit.frame(...eF.at(0), ...eF.at(G0), kit.sgn);
  shopFace(kit, sub, { H: HR, foot, bay: 5.4, pier: CB.brick, awnings: ['#2f4a6e', CB.awnBlack, CB.awnRed, CB.awnGreen], awnEvery: 1, seed: 0 });
  for (const e of E) { if (e === eF || e.len < 2) continue; plainFace(e, HR, { foot, coping: '#c9bea9', doors: e.len > 12 }); }
  return kit.mesh();
}
