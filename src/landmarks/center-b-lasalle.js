// landmarks/center-b-lasalle.js: the 1930s one- and two-storey shop blocks round the Farmington x LaSalle corner and
// down LaSalle Road, plus 971-975 Farmington (south side, east of 977).
//
//   w59665205  989 Farmington, SW corner of LaSalle (1 storey, LiDAR ~6 m at the front, 5 m behind)
//   w59665213  991 Farmington (2 storeys, ~8 m)
//   w59665211  995 Farmington (1 storey, ~4 m)
//   w59608444  21 LaSalle Rd, 1940: Starbucks (1 storey, ~4 m)
//   w59608443  25-27 LaSalle Rd, 1931: Union, Halfway, Avert, Central Optica, Works Kids, Artisan Vapor, Prai (1 storey, ~5 m)
//   w1576304513 30-36 LaSalle Rd, east side, 1931: JoS. A. Bank, Savoy Pizzeria (1 storey, the rear
//              part rises to ~7 m under a pitched roof, tan in the aerial)
//   w59608430  971-975 Farmington: the 1921 Seymour & Michaels garage (east, now Barcelona and bartaco, LiDAR 6 m with
//              a raised middle) and a lower 1950s row (Le Mazet, Mecha Noodle Bar, Good Cause Gifts; ~4.4 m)
// Dates and tenants: we-ha.com "West Hartford Street Smart: LaSalle Road" and the archive column on 977-LaSalle; OSM.
// Shop names, signs, awnings and patios: OSM POIs checked against Google Street View (Sep 2024; visual reference only,
// nothing traced or textured), with zoomed captures for the small boards. Names that are still a guess say so inline.
import { CB, centerKit, facing, plainFace, windows } from './center-b-kit.js';
import { makeDress, text } from './sign-text.js';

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
    if (signBand) {
      const a = c - w * 0.38, b = c + w * 0.38;
      e.box(a, b, SH - 0.4, SH + 0.25, 0.12, 0.18, (i + seed) % 3 === 1 ? '#5c2a2a' : CB.sign);
      const n = Math.max(3, Math.round((b - a) / 0.42)), step = (b - a) / n;
      for (let j = 0; j < n; j++) {
        if ((j * 7 + i + seed) % 5 === 3) continue;
        const left = a + j * step + step * 0.16, right = a + (j + 1) * step - step * 0.16;
        e.box(left, right, SH - 0.16, SH - 0.01, 0.19, 0.21, CB.cream);
      }
    }
  });
  const n = Math.max(1, Math.round((L - 0.6) / bay)), bw = (L - 0.6) / n;
  for (let i = 0; i <= n; i++) { const s = 0.3 + bw * i; e.box(s - 0.4, s + 0.4, 0.3, SH, -0.2, 0.22, pier); }
  if (signBand) e.box(-0.1, L + 0.1, SH - 0.5, SH + 0.4, -0.3, 0.12, trim);
  if (upper) windows(e, 0.8, L - 0.8, [[SH + 0.8, H - 1.0]], { bay: upper.bay || 2.6, w: 1.2, glass: CB.glassUp, frame: CB.white, sill: trim, head: trim });
  e.box(-0.2, L + 0.2, H - 0.35, H + 0.15, -0.3, 0.3, trim);                           // cast-stone coping
}

// opts.tenants: { farmington | lasalle: [shopRow tenants] } -> real shopfronts (sign-text.js shopRow) on that face;
// opts.row: extra shopRow options; opts.dress(e, st, D, kit): street furniture per face.
function build(ctx, H, wall, opts = {}) {
  const kit = centerKit(ctx), { ring, foot } = kit, D = makeDress(ctx, kit);
  kit.D = D;
  kit.prism(ring, foot, H, wall);
  kit.cap(ring, H + 0.02, CB.roof);
  for (const e of kit.edges()) {
    const st = facing(e, opts.range || 26);
    if (st && e.len > 5 && opts.tenants?.[st]) {
      const trim = opts.trim || '#d8ccb3', SH = opts.SH || Math.min(H - 0.9, 4.1);
      if (opts.skin) e.box(-0.1, e.len + 0.1, foot, H - 0.35, -0.3, 0.05, opts.skin);
      D.shopRow(e, 0.3, e.len - 0.3, opts.tenants[st], { SH, foot, pier: opts.pier || null, piers: 0.6, ...(opts.row || {}) });
      if (opts.upper) windows(e, 0.8, e.len - 0.8, [[SH + 0.8, H - 1.0]], { bay: opts.upper.bay || 2.6, w: 1.2, glass: CB.glassUp, frame: CB.white, sill: trim, head: trim, off: 0.05 });
      e.box(-0.2, e.len + 0.2, H - 0.35, H + 0.15, -0.3, 0.3, trim);                 // coping / cornice
      if (opts.dentils) for (let s2 = 0.2; s2 < e.len; s2 += 0.45) e.box(s2 - 0.1, s2 + 0.1, H - 0.6, H - 0.38, 0.06, 0.18, trim);
      opts.dress?.(e, st, D, kit);
    } else if (st && e.len > 5 && (!opts.only || opts.only === st)) shopFace(kit, e, { H, foot, ...opts, pier: opts.pier || wall });
    else if (st && e.len > 1.5) { e.box(-0.1, e.len + 0.1, foot, H, -0.3, 0.06, opts.pier || wall); e.box(-0.2, e.len + 0.2, H - 0.35, H + 0.15, -0.3, 0.3, opts.trim || '#d8ccb3'); }
    else if (e.len > 2) plainFace(e, H, { foot, coping: '#c9bea9', doors: e.len > 12 });
  }
  return kit;
}

// 989 Farmington: the corner shop, buff brick, a raised cast-stone panel on the corner parapet
// Street View Sep 2024: red brick, white cornice, MUSIC & ARTS in white letters on both street faces. Farmington: two
// round-headed display windows either side of a glass door under a fanlight; LaSalle: three framed display windows on a
// blank wall and a round-headed window by the corner.
export function centerB989(ctx) {
  const kit = centerKit(ctx), { ring, foot } = kit, H = 5.9, BR = '#93483a', WH = '#ece8df';
  kit.prism(ring, foot, H, BR);
  kit.cap(ring, H + 0.02, CB.roof);
  const arched = (e, c, w, y0, ys, door) => {
    e.arch(c, w + 0.3, y0 - 0.15, ys, 0.06, WH);
    e.arch(c, w, y0, ys, 0.12, door ? CB.glass : CB.glassUp);
    if (door) { e.box(c - w / 2, c + w / 2, ys - 0.06, ys + 0.06, 0, 0.16, WH); e.box(c - 0.03, c + 0.03, y0, ys, 0, 0.16, CB.dark); }
    else e.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y0 - 0.25, y0 - 0.1, 0, 0.2, WH);
  };
  for (const e of kit.edges()) {
    const st = facing(e, 26);
    if (e.len < 1.5) continue;
    e.box(-0.1, e.len + 0.1, foot, 0.3, -0.3, 0.08, '#8d8378');
    e.box(-0.2, e.len + 0.2, H - 0.55, H + 0.15, -0.3, 0.3, WH);                         // white cornice
    e.box(-0.1, e.len + 0.1, H - 0.8, H - 0.55, -0.3, 0.14, WH);
    if (st === 'farmington' && e.len > 5) {
      const c = e.len / 2;
      arched(e, c, 2.0, 0.3, 2.5, true);
      arched(e, c - 3.2, 1.8, 0.9, 2.6, false); arched(e, c + 3.2, 1.8, 0.9, 2.6, false);
      text(e, c, 3.85, 'MUSIC & ARTS', { h: 0.55, col: '#f4f2ec', d: 0.1, w: Math.min(7, e.len - 1) });
    } else if (st === 'lasalle' && e.len > 5) {
      arched(e, 2.0, 1.6, 0.9, 2.6, false);
      text(e, 5.4, 3.55, 'MUSIC & ARTS', { h: 0.55, col: '#f4f2ec', d: 0.1, w: 4.6 });
      e.bays(8.5, e.len - 1.5, 6.5, c => {
        e.box(c - 1.0, c + 1.0, 1.0, 2.7, 0, 0.1, WH);
        e.plane(c - 0.88, c + 0.88, 1.12, 2.58, 0.16, CB.glassUp);
      });
    } else if (e.len > 2) plainFace(e, H, { foot, coping: '#c9bea9', doors: e.len > 12 });
  }
  return kit.mesh();
}
// 991 Farmington (Street View Sep 2024): whitewashed brick shopfronts under buff stucco with brick-arched upper windows.
// Zohara (navy awnings, a timber name board, a patio of tables in white planter boxes), Donut Crazy, Nail & Spa.
export function centerB991(ctx) {
  const NV = '#232a45', WB = '#dcd8d0';
  return build(ctx, 8.2, '#d6c3a5', { only: 'farmington', SH: 4.1, skin: null, trim: '#e8e1d2', upper: { bay: 2.8 }, row: { B0: 3.45, B1: 4.0, frame: '#2b2b2e', pier: '#cfcac1' }, tenants: { farmington: [
    { w: 1.6, name: '', awn: NV, door: 'c', bulk: WB },
    { w: 1.6, name: 'ZOHARA', board: '#b39f80', col: '#2a2622', h: 0.3, bw: 2.6, awn: NV, door: 'c', bulk: WB },
    { w: 1.0, name: 'DONUT CRAZY', board: '#1c1c1e', col: '#f1ede4', h: 0.24, door: 'l', bulk: WB },
    { w: 0.9, name: 'NAIL & SPA', board: '#1c1c1e', col: '#d23a32', h: 0.22, door: 'r', bulk: WB },
  ] }, dress: (e, st, D) => {
    const L = e.len, sAt = f => 0.3 + (L - 0.6) * f;      // f from the low-s (west) end; Zohara is the east (high-s) part
    e.box(-0.1, L + 0.1, 0, 4.55, -0.3, 0.05, WB);         // the whitewashed brick ground floor
    e.box(-0.1, L + 0.1, 4.55, 4.75, -0.3, 0.12, '#e8e1d2');
    for (const f of [0.52, 0.66, 0.8, 0.94]) { const [x, z] = e.at(sAt(f), 2.2); D.cafe(x, z, { chairs: 2, top: '#6b5a48' }); }
    for (const f of [0.45, 0.59, 0.73, 0.87, 0.99]) { const [x, z] = e.at(sAt(f), 3.3); D.planter(x, z, { w: 1.1, h: 0.55, box: '#f1efe9', flower: '#d0569a' }); }
  } }).mesh();
}
// 995 Farmington (Street View Sep 2024): one storey of buff stucco with dark lettering on the wall: Frame Dimensions,
// a custom jewellery studio (its name is cut off in every capture), the claypen pottery studio, California Closets.
export function centerB995(ctx) {
  const ST = '#d9cfbd';
  return build(ctx, 4.3, ST, { only: 'farmington', SH: 3.6, skin: null, trim: '#e6dfd0', row: { B0: 2.95, B1: 3.45, frame: '#3a3a3c', bulkH: 0.4 }, tenants: { farmington: [
    { w: 1.2, name: 'FRAME DIMENSIONS', board: null, col: '#2a2826', h: 0.24, door: 'r', bulk: ST },
    { w: 1.0, name: 'CUSTOM JEWELRY DESIGN', board: '#1c1c1e', col: '#f1ede4', h: 0.14, door: 'l', bulk: ST },
    { w: 1.0, name: 'THE CLAYPEN', board: null, col: '#2a2826', h: 0.26, door: 'c', bulk: ST },
    { w: 1.2, name: 'CALIFORNIA CLOSETS', board: null, col: '#2a2826', h: 0.24, door: 'l', bulk: ST },
  ] } }).mesh();
}
// 21 LaSalle: Starbucks (Google Street View, Sep 2024): STARBUCKS in white letters on the red brick over one dark green
// awning across the front, benches on the walk.
export function centerBStarbucks(ctx) {
  return build(ctx, 4.4, CB.brickDark, { only: 'lasalle', SH: 3.5, row: { B0: 2.95, B1: 3.45 }, tenants: { lasalle: [
    { name: '', awn: '#1f5a3e', door: 'r', bulk: CB.brickDark, frame: '#2b2b2e' },
  ] }, dress: (e, st, D) => {
    text(e, e.len / 2, 3.68, 'STARBUCKS', { h: 0.5, col: '#f4f1ea', d: 0.08, w: e.len - 2.4 });
    D.bench(e, e.len * 0.3, 1.6); D.bench(e, e.len * 0.62, 1.6);
  } }).mesh();
}
// 25-27 LaSalle (1931): one storey of cream cast stone under a dentil cornice. Tenants, south to north (Google Street
// View, Sep 2024): Union (navy awnings, patio with tan umbrellas), Halfway (red-and-white striped awnings, opening,
// papered windows), Avert Brasserie (red awnings), Central Optica (arched front), a kids' shop whose name was only
// partly legible ("...WORKS KIDS"), Artisan Vapor (black awning), Prai Kitchen (grey panel, orange awning).
export function centerB25LaSalle(ctx) {
  const CR = '#e4d8bf';
  return build(ctx, 5.2, CR, { only: 'lasalle', SH: 4.1, skin: null, trim: '#ddd0b4', dentils: true, row: { B0: 3.45, B1: 4.0, frame: '#2b2b2e', bulkH: 0.5 }, tenants: { lasalle: [
    { w: 2.4, name: 'UNION', board: '#f4f1ea', col: '#26335a', h: 0.3, bw: 1.4, awn: '#26335a', awnName: 'UNION', door: 'c', bulk: CR },
    { w: 1.8, name: 'HALFWAY', board: null, col: '#c8262b', h: 0.45, awn: '#c8262b', stripe: '#f4f1ea', glass: '#c9b48a', door: 'l', bulk: CR },
    { w: 1.8, name: 'AVERT', board: null, col: '#b8262b', h: 0.42, awn: '#a8262b', awnName: 'BRASSERIE', door: 'c', bulk: CR },
    { w: 1.0, name: 'CENTRAL OPTICA', board: '#1f1f22', col: '#f4f1ea', h: 0.2, door: 'l', bulk: CR },
    { w: 0.9, name: 'WORKS KIDS', board: '#1f1f22', col: '#e8423a', h: 0.2, door: 'l', bulk: CR },
    { w: 0.9, name: 'ARTISAN VAPOR', board: null, col: '#1f1f22', h: 0.18, awn: '#1f1f22', door: 'l', bulk: CR },
    { w: 1.2, name: 'PRAI', board: '#8f8b86', col: '#f4f1ea', h: 0.42, awn: '#e0662a', door: 'r', bulk: CR },
  ] }, dress: (e, st, D) => {
    const L = e.len, sAt = f => 0.3 + (L - 0.6) * f;       // f: share of the run from the low-s (north) end
    // Union's patio (south end, high s) and Avert's, behind black rails
    D.rail(e, sAt(0.78), sAt(0.99), 3.4);
    for (const f of [0.82, 0.9, 0.97]) { const [x, z] = e.at(sAt(f), 2.4); D.cafe(x, z, { chairs: 2, umbrella: '#cbb894' }); }
    D.rail(e, sAt(0.45), sAt(0.58), 3.4);
    for (const f of [0.48, 0.55]) { const [x, z] = e.at(sAt(f), 2.4); D.cafe(x, z, { chairs: 2 }); }
  } }).mesh();
}
// 30-36 LaSalle: one storey to the street, the deeper rear part under a low tan-shingled pitched roof (LiDAR ridge ~7 m).
// Google Street View (Sep 2024), north to south: JoS. A. Bank Clothiers (white-painted front, big black letters, four
// green awnings lettered with the name), Savoy Pizzeria & Craft Bar (red frame and band, black-and-white striped awning,
// silver chairs on the walk).
export function centerB30LaSalle(ctx) {
  const kit = build(ctx, 5.0, '#ece8df', { only: 'lasalle', SH: 4.2, trim: '#e8e4da', row: { B0: 3.55, B1: 4.15, frame: '#d8d2c4' }, tenants: { lasalle: [
    { w: 1.9, name: '', awn: '#1f4a38', awnName: 'JOS. A. BANK CLOTHIERS', door: 'c', bulk: '#ece8df', frame: '#d8d2c4' },
    { w: 1.0, name: 'SAVOY', board: '#b8262b', col: '#f4f1ea', h: 0.4, bw: 4.6, awn: '#1f1f22', stripe: '#f4f1ea', door: 'r', bulk: '#7a3a2e', frame: '#b8262b' },
  ] }, dress: (e, st, D) => {
    const L = e.len, sJ = 0.3 + (L - 0.6) * (1 - 1.9 / 2.9 / 2);
    text(e, sJ, 4.18, 'JOS. A. BANK', { h: 0.5, col: '#1f1f22', d: 0.12, w: 7.0 });
    text(e, sJ, 3.82, 'CLOTHIERS', { h: 0.28, col: '#1f1f22', d: 0.12 });
    for (const f of [0.08, 0.22]) { const [x, z] = e.at(0.3 + (L - 0.6) * f, 1.8); D.cafe(x, z, { chairs: 2, top: '#c9cbcc', chair: '#b9bcc0' }); }
  } });
  const eF = kit.edges().find(e => facing(e) === 'lasalle');
  if (eF) kit.gableBlock(eF, 1.5, eF.len - 1.5, -26, -9, 4.9, 7.0, '#9b8466', CB.brick);
  return kit.mesh();
}

// 971-975 Farmington: the old garage (whitewashed brick, big black steel windows) and the lower brick row west of it
// 971-975 Farmington (Street View Sep 2024). The white-painted garage: Barcelona Wine Bar (black badge) at the east
// end and bartaco (its name box on the parapet, a long navy awning, a patio of white planter boxes, patio heaters).
// The low row west of it, also painted white: Good Cause Gifts, Relax The Back (navy band), Le Mazet (white umbrellas)
// and Mecha Noodle Bar (black band, orange letters and umbrellas).
export function centerB971(ctx) {
  const kit = centerKit(ctx), { ring, foot } = kit, D = makeDress(ctx, kit);
  const E = kit.edges(), eF = E.filter(e => facing(e) === 'farmington').sort((a, b) => b.len - a.len)[0];
  if (!eF) { kit.prism(ring, foot, 4.6, CB.brick); return kit.mesh(); }
  const L = eF.len, G0 = L * 0.48, HG = 6.3, HR = 4.5, WH = '#ecebe6', NV = '#1f2b4a';    // garage from G0 to the east end
  kit.prism(ring, foot, HR, WH);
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
  // garage front: wide steel-framed openings with gridded glass between painted piers
  eF.box(G0, L + 0.1, foot, 0.35, -0.3, 0.1, '#9c968c');
  eF.box(G0, L + 0.1, 0.3, HG, -0.3, 0.05, '#e6e2d8');
  eF.bays(G0 + 0.6, L - 0.6, 6.6, (c, bw) => {
    const w = bw - 1.4;
    eF.box(c - w / 2 - 0.12, c + w / 2 + 0.12, 0.3, HG - 1.5, 0, 0.1, CB.dark);
    eF.plane(c - w / 2, c + w / 2, 0.4, HG - 1.62, 0.16, CB.glass);
    for (let k = 1; k < 5; k++) eF.box(c - w / 2 + k * w / 5 - 0.03, c - w / 2 + k * w / 5 + 0.03, 0.4, HG - 1.62, 0.1, 0.22, CB.dark);
    for (const y of [1.6, 3.8]) eF.box(c - w / 2, c + w / 2, y - 0.03, y + 0.03, 0.1, 0.22, CB.dark);
  });
  eF.box(G0 - 0.1, L + 0.2, HG - 0.2, HG + 0.15, -0.3, 0.25, '#bdb8ae');
  const sB = L - 3.2, sT = G0 + (L - G0) * 0.45;
  // Barcelona's round black badge with its name, at the east end
  eF.box(sB - 0.7, sB + 0.7, HG - 1.5, HG - 0.25, 0.05, 0.28, '#1c1c1e');
  D.text(eF, sB, HG - 0.95, 'BARCELONA', { h: 0.16, col: '#f1ede4', d: 0.34, w: 1.2 });
  // bartaco's white name box standing on the parapet
  eF.box(sT - 2.2, sT + 2.2, HG + 0.1, HG + 1.5, 0.05, 0.4, '#f3f2ee');
  D.text(eF, sT, HG + 0.55, 'BARTACO', { h: 0.5, col: '#1c1c1e', d: 0.46, w: 3.8 });
  D.awning(eF, G0 + 0.6, L - 4.6, 3.6, { proj: 2.4, fall: 0.6, val: 0.3, color: NV });
  // the patio: a fence of white planter boxes, tables, two heaters
  D.trough(eF, G0 + 0.8, L - 0.8, 5.6, { h: 0.7, wd: 0.7, box: '#f3f2ee', green: '#55703f', flower: '#e8e2d6' });
  D.cafeRow(eF, G0 + 2.0, L - 2.0, 3.4, { chairs: 2, top: '#5a4a3a', step: 2.6 });
  for (const s of [G0 + 5, L - 6]) { const [x, z] = eF.at(s, 4.6), y = D.gy(x, z); kit.cyl(x, z, 0.06, 0.06, y, y + 2.1, '#6a6b6e', 6); kit.cyl(x, z, 0.35, 0.05, y + 2.1, y + 2.4, '#6a6b6e', 8); }
  // the low row west of the garage
  const sub = kit.frame(...eF.at(0), ...eF.at(G0), kit.sgn);
  sub.box(-0.1, G0 + 0.1, foot, HR - 0.35, -0.3, 0.05, WH);
  D.shopRow(sub, 0.3, G0 - 0.3, [
    { w: 0.7, name: 'GOOD CAUSE GIFTS', board: '#3f6a4a', col: '#f1ede4', h: 0.16, door: 'c', bulk: WH },
    { w: 1.1, name: 'RELAX THE BACK', board: NV, col: '#f1ede4', h: 0.24, door: 'l', bulk: WH },
    { w: 1.0, name: 'LE MAZET', board: '#f3f2ee', col: '#1c1c1e', h: 0.3, border: '#1c1c1e', door: 'c', bulk: WH },
    { w: 1.3, name: 'MECHA', board: '#1c1c1e', col: '#e0662a', h: 0.34, door: 'r', bulk: WH },
  ], { SH: 3.9, foot, piers: 0.4, pier: WH, B0: 3.4, B1: 3.95 });
  sub.box(-0.2, G0 + 0.2, HR - 0.35, HR + 0.15, -0.3, 0.3, '#d9d6cf');
  for (const f of [0.38, 0.5]) { const [x, z] = sub.at(G0 * f, 2.6); D.cafe(x, z, { chairs: 2, umbrella: '#f3f2ee' }); }
  for (const f of [0.08, 0.18, 0.28]) { const [x, z] = sub.at(G0 * f, 2.6); D.cafe(x, z, { chairs: 2, umbrella: '#e0662a' }); }
  for (const f of [0.03, 0.13, 0.23, 0.33]) { const [x, z] = sub.at(G0 * f, 4.2); D.planter(x, z, { w: 1.0, h: 0.5, box: '#3d3a37', flower: '#d23a32' }); }
  for (const e of E) { if (e === eF || e.len < 2) continue; plainFace(e, HR, { foot, coping: '#c9bea9', doors: e.len > 12 }); }
  return kit.mesh();
}
