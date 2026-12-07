// landmarks/town-elmwood2-mid.js: New Britain Ave in Elmwood between South St and the Pep Boys / Town Fair corner,
// and the plazas behind it on Shield St (town route, ct23 footprints): the Harbor Freight / Price Rite plaza at 983,
// AutoZone (997), NAPA Auto Parts (985) and the 1952 building at 987, AutoMax (988), Meineke (1012), the brick works
// at 1006, the Goodyear / Hertz garage at 1009, the gabled shed behind 1030 (T&T Nail Supply), the 1981 plaza at 138
// Shield St with its pad and outbuilding, and Central Rock Gym at 99 Shield St.
//
// Sources: Google Street View, Jul 2024 and Aug 2025 (visual reference only: wall finishes, mansards, door counts,
// signs, tenant order); OSM (Harbor Freight Tools, AutoZone, NAPA Auto Parts, AutoMax, T&T Nail Supply, Central Rock
// Gym); CT 3D Buildings 2023 and the CT ECO 2023 DSM minus DEM on a 5 m grid (part heights in each comment); CT ECO
// Ortho_2023 (roof plans); CT CAMA 2026 (years, walls, use). Back walls, roof units and anything the photos do not
// show are guesses.
import { makeE2, E2 } from './town-elmwood2-kit.js';

// the avenue runs ~(0.99, -0.12) west of Town Fair Tire: north-side buildings face [0.12, 0.99], south-side the reverse
const FN = [0.12, 0.99], FS = [-0.12, -0.99];

// Harbor Freight / Price Rite plaza, 983 New Britain Ave (ct23/988439/0; 1962, 10,150 m2). Street View (Jul 2024 from
// the lot, Aug 2025 from the avenue): one long strip facing north onto its lot, cream panels with taller sign panels:
// Harbor Freight (red board) at the west end, DOCS, Price Rite Marketplace (blue on white) in the middle, a few small
// units east. DSM: the sales floor ~6.2 with the front parapet ~7.5, a taller back strip (~8.2) along the south wall,
// and a low east wing (~4.2). Unit widths are guesses read off the photos.
export function harborFreight(ctx) {
  const K = makeE2(ctx);
  const F = K.axes([3118, 3712], [0.992, -0.123]);                  // t east along the front, s north
  const main = K.clip(K.ring, F, -1e4, 115, -60.5, 1e4), back = K.clip(K.ring, F, -1e4, 115, -1e4, -60.5), east = K.clip(K.ring, F, 115, 1e4);
  const all = [main, back, east].filter(Boolean), oth = r => all.filter(q => q !== r);
  const list = [[0, 42, 'HARBOR FREIGHT', E2.hfRed, E2.white], [42, 56, 'DOCS', '#1f4f8f', E2.white], [56, 96, 'PRICE RITE', E2.white, E2.priceRiteBlue], [96, 115, '', null, null]];
  K.store(main, { h: 6.2, front: [-0.123, -0.992], parapet: 7.5, wall: '#ddd5c4', trim: '#efe9dc', cap: E2.roofDark, shop: 3.4, bay: 3.2, others: oth(main),
    signs: K.tenantSigns(F, list, { h: 1.2 }), signY: 4.6, signH: 1.3, rtu: 14, seed: 17,
    dress: (e, kind) => {
      if (kind !== 'front' || e.len < 8) return;
      // the taller sign panels over each tenant (a guess at their width), and the Harbor Freight red band
      for (const [t0, t1, name] of list) {
        const [x, z] = F.xz((t0 + t1) / 2, F.ts(e.at(e.len / 2))[1]), s = (x - e.ax) * e.ux + (z - e.az) * e.uz;
        if (s < 2 || s > e.len - 2 || !name) continue;
        const w = Math.min(e.len - 1, (t1 - t0) * 0.7);
        e.box(s - w / 2, s + w / 2, 6.0, 8.6, -0.1, 0.1, '#e7e1d4'); e.box(s - w / 2 - 0.2, s + w / 2 + 0.2, 8.4, 8.8, -0.1, 0.3, '#c9bfae');
      }
    } });
  if (back) { const E = K.block(back, 8.2, { wall: '#cfc6b4', coping: '#e8e2d6', cap: E2.roofDark, windows: false, base: 0, others: oth(back) }); for (const e of E) if (e.len > 6) { K.backWall(e, 8.2, { col: '#cfc6b4', pil: 9 }); if (K.facing(e, [0.12, 0.99]) > 0.7) K.docks(e, 6, e.len - 6, 4, { sill: 1.2 }); } }
  if (east) K.store(east, { h: 4.2, front: [-0.123, -0.992], wall: '#d8d0bf', trim: '#efe9dc', cap: E2.roofDark, shop: 3.0, bay: 3.0, others: oth(east), sideShop: true, signs: [[0.5, '', E2.navy]] });
  return K.mesh();
}

// AutoZone, 997 New Britain Ave (ct23/981221/0; 1999, CT 3D flat 5.2). Street View (Aug 2025): light grey block walls
// under AutoZone's red / orange / white striped band, the entry and glass on the north-east corner facing the lot and
// the avenue, AUTOZONE on the band.
export function autozone(ctx) {
  const K = makeE2(ctx);
  const E = K.flat(K.ring, 5.2, '#c9c9c6', { cap: E2.roofDark, coping: '#e9e7e2' });
  const fE = K.facingEdge(E, [-0.13, -0.99], 0.7, 10), sE = K.facingEdge(E, [0.99, -0.13], 0.7, 10);
  for (const e of E) {
    if (e.len < 1.5) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, E2.concrete);
    e.box(-0.08, e.len + 0.08, 3.55, 4.25, -0.1, 0.1, E2.autozoneRed);
    e.box(-0.1, e.len + 0.1, 4.25, 4.5, -0.1, 0.14, E2.autozoneOrange);
    e.box(-0.12, e.len + 0.12, 4.5, 4.75, -0.1, 0.18, '#f4f4f1');
    if (e === fE) { K.shopfront(e, e.len * 0.45, e.len - 0.8, { h: 3.0, bay: 2.6 }); K.text(e, e.len * 0.45, 3.65, 'AUTOZONE', { h: 0.5, col: E2.white, d: 0.2, w: 7 }); }
    else if (e === sE) { K.shopfront(e, 0.8, e.len * 0.35, { h: 3.0, bay: 2.6 }); }
    else K.backWall(e, 3.5, { col: '#c9c9c6', pil: 0 });
  }
  K.rtus(K.ring, 5.2, 2, { seed: 19, inset: 3 });
  return K.mesh();
}

// NAPA Auto Parts, 985 New Britain Ave (ct23/981224/0; 1999, CT 3D flat 7.1). Street View (Aug 2025): a tall box of
// blue ribbed metal over a tan block base, glass along the avenue (north) front and the west corner, the blue and
// yellow NAPA AUTO PARTS lettering on the metal.
export function napa(ctx) {
  const K = makeE2(ctx);
  K.prism(K.ring, K.foot, 7.1, '#cdbf9f');
  K.cap(K.ring, 7.12, E2.roofLight, 0.2);
  for (const e of K.edges()) {
    if (e.len < 1) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete);
    K.ribs(e, -0.03, e.len + 0.03, 3.4, 7.1, { d: 0.08, col: E2.napaBlue, rib: '#1a4589', step: 0.6 });
    e.box(-0.08, e.len + 0.08, 3.3, 3.45, -0.05, 0.16, '#e9e5da');
    if (K.facing(e, FS) > 0.7) {
      e.plane(0.4, e.len - 0.4, 0.5, 3.1, 0.06, '#5d6f7d');
      e.bays(0.4, e.len - 0.4, 1.6, (c, bw) => e.box(c + bw / 2 - 0.05, c + bw / 2 + 0.05, 0.5, 3.1, -0.05, 0.12, '#d7d7d2'));
      K.text(e, e.len * 0.5, 4.6, 'NAPA AUTO PARTS', { h: 0.62, col: E2.napaYellow, d: 0.2, w: e.len - 1.2 });
    }
    if (K.facing(e, [-0.99, 0.16]) > 0.7) { e.plane(e.len * 0.75, e.len - 0.4, 0.5, 3.1, 0.06, '#5d6f7d'); K.text(e, e.len * 0.5, 4.6, 'NAPA', { h: 0.9, col: E2.napaYellow, d: 0.2 }); }
  }
  return K.mesh();
}

// 987 New Britain Ave (ct23/981223/0; 1952, two storeys, CT 3D mixed, max 6.1). Street View: a brick two-storey front
// on the avenue with a stepped parapet, shop windows below and boarded windows above; behind it a long two-storey
// wing in blue-grey siding. Heights of the parts are guesses within the CT maximum.
export function nb987(ctx) {
  const K = makeE2(ctx);
  const { P: [front, back] } = K.parts([3051.1, 3589.9], [-0.07, 0.998], [[3043, 3600]]);
  const oth = r => [front, back].filter(q => q && q !== r);
  if (back) {
    const E = K.flat(back, 5.6, E2.vinylBlue, { cap: E2.roofDark, coping: '#e9e7e2', others: oth(back) });
    for (const e of E) if (e.len > 4) { K.winRows(e, 0.8, e.len - 0.8, K.storeys(2, 5.3, 0.3), { bay: 2.8, w: 0.9, frame: E2.white }); e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete); }
  }
  if (front) {
    const E = K.flat(front, 6.1, '#8e4a3a', { cap: E2.roofDark, coping: '#c9c3b6', others: oth(front) });
    for (const e of E) {
      if (e.len < 1.5) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete);
      const st = K.facing(e, FS) > 0.7;
      if (st) {
        e.box(e.len * 0.3, e.len * 0.7, 6.0, 6.8, -0.25, 0.12, '#8e4a3a'); e.box(e.len * 0.3 - 0.1, e.len * 0.7 + 0.1, 6.8, 7.0, -0.25, 0.2, '#c9c3b6');
        K.shopfront(e, 0.8, e.len - 0.8, { h: 2.6, bay: 3.2 });
      }
      K.winRows(e, 0.8, e.len - 0.8, [[3.5, 5.0]], { bay: 3.2, w: 1.3, frame: '#c9c3b6', glass: st ? '#a7a296' : E2.glass });
    }
  }
  return K.mesh();
}

// AutoMax, 988 New Britain Ave (ct23/981225/0, OSM w918363611; 1955, CT 3D flat 5.1). Street View (Aug 2025): the
// office box at the west with a white upper wall and AUTOMAX / WEST HARTFORD in red, and the glass showroom stepping
// forward to the east under a thin flat canopy (SHOWROOM on its fascia).
export function automax(ctx) {
  const K = makeE2(ctx);
  const office = K.wbox(null, null, 3066.9, null), show = K.wbox(3066.9, null, null, null);
  const oth = r => [office, show].filter(q => q && q !== r);
  if (office) {
    const E = K.flat(office, 5.1, '#3d4046', { cap: E2.roofLight, coping: '#e9e9e6', others: oth(office) });
    for (const e of E) {
      if (e.len < 1.5) continue;
      e.plane(0, e.len, 3.0, 4.85, 0.06, '#e9e9e6');
      if (K.facing(e, FN) > 0.7) { K.text(e, e.len * 0.5, 3.75, 'AUTOMAX', { h: 0.85, col: E2.automaxRed, d: 0.14, w: e.len - 1 }); K.text(e, e.len * 0.5, 3.2, 'WEST HARTFORD', { h: 0.3, col: '#3d4046', d: 0.14, w: e.len - 2 }); K.door(e, e.len * 0.8, 1.0, 2.2, '#2b3138'); }
    }
  }
  if (show) {
    const E = K.flat(show, 4.4, '#e9e9e6', { cap: E2.roofLight, coping: '#e9e9e6', others: oth(show) });
    for (const e of E) {
      if (e.len < 1.5 || K.facing(e, FS) > 0.7) continue;
      e.plane(0.3, e.len - 0.3, 0.3, 3.3, 0.06, E2.glass);
      e.bays(0.3, e.len - 0.3, 2.0, (c, bw) => e.box(c + bw / 2 - 0.05, c + bw / 2 + 0.05, 0.3, 3.3, -0.05, 0.12, '#cfd2d4'));
      e.box(-0.6, e.len + 0.6, 3.4, 3.75, -0.05, 1.6, '#e9e9e6');
      if (K.facing(e, FN) > 0.7) K.text(e, e.len * 0.5, 3.45, 'SHOWROOM', { h: 0.26, col: E2.automaxRed, d: 1.66, w: e.len - 2 });
    }
  }
  return K.mesh();
}

// Meineke, 1012 New Britain Ave (ct23/981219/0, OSM w918364337; 1938, CT 3D flat 5.2). Street View (Aug 2025): grey
// painted block, a yellow sloped awning band lettered MEINEKE over the office glass, a yellow board beside it, service
// doors round the side (guess).
export function meineke(ctx) {
  const K = makeE2(ctx);
  const E = K.flat(K.ring, 5.2, '#7f8a99', { cap: E2.roofDark, coping: '#9aa3ae' });
  for (const e of E) {
    if (e.len < 1.5) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, '#5e6672');
    if (K.facing(e, FN) > 0.7 && e.len > 6) {
      e.plane(0.6, e.len * 0.55, 0.5, 2.7, 0.06, E2.glass);
      e.box(0.3, e.len * 0.58, 2.9, 3.9, 0, 1.0, E2.meinekeYellow, -0.55);
      K.text(e, e.len * 0.3, 3.05, 'MEINEKE', { h: 0.5, col: '#1f2a44', d: 0.7, w: e.len * 0.5 });
      K.sign(e, e.len * 0.8, 2.8, 3.9, '', { board: E2.meinekeYellow, w: e.len * 0.3 });
    } else if (e.len > 10) K.docks(e, 1.5, e.len - 1.5, 2, { sill: 0.05, canopy: false, h: 3.0 });
  }
  return K.mesh();
}

// 1006 New Britain Ave (ct23/988436/0, OSM w918364243; 1946, two storeys, CT 3D flat 7.5). Street View (Aug 2025): an
// L of red-brown brick: the two-storey block along the east side (sash windows, a covered loading porch on the lot
// side, a shop window on the avenue corner) and the one-storey west wing with a row of white overhead doors facing the
// lot. Wing height is a guess.
export function nb1006(ctx) {
  const K = makeE2(ctx);
  const tall = K.wbox(2914.3, null, null, null), wing = K.wbox(null, null, 2914.3, null);
  const oth = r => [tall, wing].filter(q => q && q !== r);
  const brick = '#934c3a', trim = '#cfc8ba';
  if (wing) {
    const E = K.flat(wing, 4.6, brick, { cap: E2.roofDark, coping: trim, others: oth(wing) });
    for (const e of E) {
      if (e.len < 2) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete);
      if (K.facing(e, FN) > 0.7) { K.docks(e, 1.0, e.len - 1.0, 5, { w: 2.6, h: 2.6, sill: 0.05, canopy: false, col: '#ecebe7' }); K.winRows(e, 1.0, e.len - 1.0, [[3.2, 3.9]], { bay: e.len / 5, w: 1.0, muntin: false, frame: trim }); }
    }
  }
  if (tall) {
    const E = K.flat(tall, 7.5, brick, { cap: E2.roofDark, coping: trim, others: oth(tall) });
    for (const e of E) {
      if (e.len < 2) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete);
      K.winRows(e, 0.9, e.len - 0.9, K.storeys(2, 7.1, 0.3), { bay: 3.4, w: 1.1, frame: E2.white, sill: true });
      if (K.facing(e, [-0.99, 0.12]) > 0.7 && e.len > 12) { e.box(e.len * 0.1, e.len * 0.55, 3.2, 3.4, 0, 2.2, '#5a4d45'); }
    }
    const fe = K.facingEdge(E, FN, 0.7, 8);
    if (fe) fe.plane(0.6, fe.len * 0.6, 0.4, 2.8, 0.18, E2.glass);
  }
  return K.mesh();
}

// Goodyear + Hertz, 1009 New Britain Ave (ct23/981218/0; 1977, CT 3D flat 5.3). Street View (Aug 2025), from the west:
// the Hertz bays (grey block, a grey shingled mansard, two overhead doors, a yellow Hertz board), the Goodyear service
// bays (a blue metal mansard over five overhead doors), and the Goodyear showroom (a taller blue mansard lettered
// GOODYEAR in yellow over a glass front). The rear strip is a guess.
export function goodyear(ctx) {
  const K = makeE2(ctx);
  const { P: [hertz, bays, show] } = K.parts([2878.5, 3627.0], [0.995, -0.09], [[2891.0, 3615.5], [2910.0, 3614.1]]);
  const all = [hertz, bays, show].filter(Boolean), oth = r => all.filter(q => q !== r);
  const part = (r, h, wall, band, fn) => {
    if (!r) return;
    const E = K.flat(r, h, wall, { cap: E2.roofDark, coping: band, others: oth(r) });
    for (const e of E) { if (e.len < 1) continue; e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete); if (K.facing(e, FS) > 0.75 && e.len > 4) fn(e); else if (e.len > 6) K.backWall(e, h, { col: wall, pil: 0 }); }
  };
  part(hertz, 4.4, '#d9d8d3', E2.shingleDark, e => {
    K.mansardFront(e, -0.1, e.len + 0.1, 3.1, 4.4, 0.7, E2.shingleDark);
    K.docks(e, 0.8, e.len - 0.8, 2, { w: 2.8, h: 2.6, sill: 0.05, canopy: false, col: '#e6e6e2' });
    K.sign(e, e.len * 0.5, 3.45, 4.05, 'HERTZ', { board: E2.hertzYellow, col: '#1d1d1b', w: 3.2, d: 0.85 });
  });
  part(bays, 5.0, '#cfd0cc', E2.goodyearBlue, e => {
    K.mansardFront(e, -0.1, e.len + 0.1, 3.2, 5.0, 0.8, E2.goodyearBlue, { fascia: '#e9e9e6' });
    K.docks(e, 0.6, e.len - 0.6, 5, { w: 2.9, h: 2.7, sill: 0.05, canopy: false, col: '#9fa6ad' });
    K.text(e, e.len * 0.72, 3.95, 'GOODYEAR', { h: 0.42, col: E2.goodyearYellow, d: 0.95, w: 5 });
  });
  part(show, 5.3, '#d6d6d1', E2.goodyearBlue, e => {
    K.mansardFront(e, -0.1, e.len + 0.1, 3.2, 5.3, 0.9, E2.goodyearBlue, { fascia: '#e9e9e6' });
    e.plane(0.5, e.len - 0.5, 0.5, 2.9, 0.06, E2.glass);
    e.bays(0.5, e.len - 0.5, 1.8, (c, bw) => e.box(c + bw / 2 - 0.05, c + bw / 2 + 0.05, 0.5, 2.9, -0.05, 0.12, '#2b2e33'));
    K.text(e, e.len * 0.5, 3.95, 'GOODYEAR', { h: 0.75, col: E2.goodyearYellow, d: 1.05, w: e.len - 1 });
  });
  K.rtus(bays ?? K.ring, 5.0, 2, { seed: 23, inset: 2 });
  return K.mesh();
}

// Shed behind 1030 New Britain Ave (ct23/856394/0; 1957, concrete, CT 3D gabled 20 deg, eave 4.5, top 6.3): T&T Nail
// Supply's building (OSM n14343327875) on the lot behind the 1022-1030 shops. Grey ribbed roof in the ortho; walls,
// doors and the sign are guesses (it sits out of Street View's sight).
export function shed1030(ctx) {
  const K = makeE2(ctx);
  const f = K.fit(K.ring);
  const E = K.gableOn(K.ring, f.F, 4.5, 6.3, { wall: E2.block, roof: '#8e979e', trim: E2.white });
  const fe = K.facingEdge(E, FN, 0.7, 20);
  for (const e of E) if (e.len > 8 && e !== fe) K.backWall(e, 4.5, { col: E2.block, pil: 7 });
  if (fe) { K.backWall(fe, 4.5, { col: E2.block, pil: 0 }); K.docks(fe, 3, fe.len * 0.5, 3, { sill: 0.05, canopy: false, h: 3.0 }); K.shopfront(fe, fe.len * 0.62, fe.len - 3, { h: 2.8, bay: 2.6 }); K.sign(fe, fe.len * 0.4, 3.25, 4.05, 'T&T NAIL SUPPLY', { board: '#c64f86', col: E2.white, w: 7 }); }
  return K.mesh();
}

// 138 Shield St (ct23/981229/0; 1981, 7,550 m2, CT 3D flat 5.9). Street View (Jul 2024, from Shield St): one storey of
// brown brick, a long beige canopy band over the unit fronts along the north side (the lot) and round the east end;
// tenant boards too small to read (left blank). The west block's lot-side wall gets dock doors (guess).
export function shield138(ctx) {
  const K = makeE2(ctx);
  const brick = '#6e4436';
  const E = K.flat(K.ring, 5.9, brick, { cap: E2.roofDark, coping: '#c9bba5' });
  for (const e of E) {
    if (e.len < 2) { continue; }
    e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete);
    const lot = K.facing(e, [0, -1]) > 0.8 || K.facing(e, [1, 0]) > 0.8;
    if (lot && e.len > 8) {
      e.bays(0.6, e.len - 0.6, 9, (c, bw) => { e.plane(c - bw * 0.35, c + bw * 0.15, 0.4, 2.8, 0.06, E2.glass); K.door(e, c + bw * 0.3, 1.0, 2.3, '#2b3138'); });
      e.box(-0.1, e.len + 0.1, 3.1, 3.9, 0, 1.6, '#d9cdb4');
      e.bays(0.6, e.len - 0.6, 9, c => e.box(c - 1.8, c + 1.8, 3.25, 3.75, 1.6, 1.72, '#efe9dc'));
    } else if (e.len > 8) K.backWall(e, 5.9, { col: brick, pil: 9 });
  }
  K.rtus(K.ring, 5.9, 10, { seed: 29, inset: 3 });
  return K.mesh();
}
// the plaza's small 1981 pad building in the lot (ct23/981230/0, CT 3D mixed 5.2) and the outbuilding west of it
// (ct23/729490/0, 4.1): uses unknown, drawn plain (guesses)
export function shield138Pad(ctx) {
  const K = makeE2(ctx);
  K.sheds(K.ring, { h: 5.0, front: [0, -1], wall: '#8a5a48', trim: '#d9cdb4', kind: 'shop', sign: '', seed: 31 });
  return K.mesh();
}
export function shield138Shed(ctx) {
  const K = makeE2(ctx);
  K.sheds(K.ring, { h: 4.1, front: [1, 0], wall: E2.block, kind: 'garage', seed: 37 });
  return K.mesh();
}

// Central Rock Gym, 99 Shield St (ct23/981488/0; 1962 industrial, CT 3D flat 8.7, white roof). Street View (Jul 2024,
// Shield St): a tall box of ochre-tan block with a red brick section and a glass-block window panel at its north-west
// end, the Central Rock Gym board on the north wall. Door placement is a guess.
export function rockGym(ctx) {
  const K = makeE2(ctx);
  const tan = '#bfa06a';
  const E = K.flat(K.ring, 8.7, tan, { cap: E2.roofWhite, coping: '#e2d9c6' });
  const nw = K.facingEdge(E, [-0.8, -0.6], 0.8, 8), ne = K.facingEdge(E, [0.59, -0.81], 0.8, 20);
  for (const e of E) {
    if (e.len < 1.2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, E2.concrete);
    if (e === nw) {
      e.box(-0.06, e.len + 0.06, 0.5, 8.3, -0.1, 0.06, '#8e4a3a');
      e.plane(e.len * 0.3, e.len * 0.7, 2.6, 7.4, 0.12, '#c9d3d6');
      for (let s = e.len * 0.3 + 0.6; s < e.len * 0.7; s += 0.6) e.box(s - 0.025, s + 0.025, 2.6, 7.4, 0.12, 0.17, '#a9b3b6');
      K.door(e, e.len * 0.15, 1.8, 2.5, '#2b3138');
    } else if (e === ne) {
      K.backWall(e, 8.7, { col: tan, pil: 8 });
      K.sign(e, e.len * 0.85, 5.6, 7.4, 'CENTRAL ROCK GYM', { board: E2.white, col: '#1f3f6e', w: 6.5, textH: 0.42 });
    } else if (e.len > 6) K.backWall(e, 8.7, { col: tan, pil: 8 });
  }
  return K.mesh();
}
