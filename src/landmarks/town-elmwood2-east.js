// landmarks/town-elmwood2-east.js: New Britain Ave in Elmwood from the Pep Boys corner east to the Hartford line
// (town route, ct23 footprints): the Dunkin' at 970 and the vacant unit beside it, the red block building at 974, the
// Gulf station with the OakLand Fresh Market at 956, Family Dollar (939) with the frame house beside it and 945 / 949, and the
// north-side row by the river: Digital Sound Auto Repair (946), 942, 932, KFC (930), Midas (918), and 927 across.
//
// Sources: Google Street View, Aug 2025 (visual reference only: wall finishes, signs, canopy, tenant order); CT 3D
// Buildings 2023 (heights in each comment); CT ECO Ortho_2023 (roof plans, the Gulf canopy inside the 956 footprint);
// CT CAMA 2026 (years, walls, use). OSM: AutoMax / KFC / Midas names. Anything not visible from the avenue (back
// walls, doors, roof units) is a guess, and so are sign colours where the photo is far or blurred.
import { makeE2, E2 } from './town-elmwood2-kit.js';

// New Britain Ave runs ~(0.97, -0.25) here: north-side buildings face [0.25, 0.97], south-side [-0.25, -0.97]
const FN = [0.25, 0.97], FS = [-0.25, -0.97];

// Dunkin', 970 New Britain Ave (ct23/981301/0; 1986, CT 3D flat 5.6). Street View: three bays on the south front. West:
// a dark grey block with an orange band and a timber mural board; middle (the bay that steps 1.4 m forward): the
// Dunkin' bay, a white parapet panel lettered DUNKIN' over a timber-plank band, grey siding and a big window; east: a
// vacant unit with a tan fascia, dark storefront glass and a beige corrugated-metal parapet. Bay heights are guesses
// (only the max, 5.6, is measured).
export function dunkin970(ctx) {
  const K = makeE2(ctx);
  const { P: [west, mid, east] } = K.parts([3188.0, 3511.1], [0.950, -0.313], [[3191.6, 3515.6], [3202.0, 3515.6]]);
  const all = [west, mid, east].filter(Boolean), oth = r => all.filter(o => o !== r);
  if (west) {
    const E = K.flat(west, 4.5, E2.charcoalClad, { cap: E2.roofLight, coping: '#3d4045', others: oth(west) });
    for (const e of E) {
      if (e.len < 1.5) continue;
      e.box(-0.05, e.len + 0.05, 3.3, 3.55, -0.1, 0.1, E2.dunkinOrange);
      if (K.facing(e, FN) > 0.7) { e.box(0.3, e.len - 0.3, 0.6, 2.7, -0.1, 0.12, E2.woodPlank); K.text(e, e.len / 2, 1.5, 'DUNKIN', { h: 0.45, col: E2.dunkinOrange, d: 0.18, w: e.len - 1 }); }
    }
  }
  if (mid) {
    const E = K.flat(mid, 5.6, E2.greyClad, { cap: E2.roofLight, coping: '#f2f2ef', others: oth(mid) });
    for (const e of E) {
      if (e.len < 1) continue;
      e.plane(-0.0, e.len, 3.05, 4.25, 0.06, E2.woodPlank);
      e.box(-0.05, e.len + 0.05, 2.95, 3.15, -0.1, 0.14, E2.dunkinOrange);
      for (const y of [3.5, 3.9]) e.plane(0.3, e.len - 0.3, y - 0.03, y + 0.03, 0.11, '#efe3d0');
      e.plane(0, e.len, 4.25, 5.35, 0.06, '#f4f4f1');
      if (K.facing(e, FN) > 0.7 && e.len > 6) {
        K.text(e, e.len / 2, 4.42, "DUNKIN'", { h: 0.8, col: E2.dunkinOrange, d: 0.12, w: e.len - 1.2 });
        e.plane(e.len * 0.45, e.len - 0.6, 0.6, 2.75, 0.06, E2.glass);
        e.box(e.len * 0.45 - 0.12, e.len - 0.48, 0.48, 2.87, -0.05, 0.04, '#e9e9e6');
        e.plane(0.6, e.len * 0.42, 0.05, 2.6, 0.06, '#2f3946');
      }
    }
  }
  if (east) {
    const E = K.flat(east, 4.9, E2.tanFascia, { cap: E2.roofLight, coping: '#a8957a', others: oth(east) });
    for (const e of E) {
      if (e.len < 1) continue;
      K.ribs(e, -0.02, e.len + 0.02, 3.55, 4.8, { d: 0.08 });
      if (K.facing(e, FN) > 0.6 || K.facing(e, [0.95, -0.31]) > 0.8) {
        e.box(0.2, e.len - 0.2, -0.4, 0.3, -0.1, 0.1, E2.concrete);
        e.plane(0.3, e.len - 0.3, 0.3, 3.0, 0.06, '#2b3138');
        e.bays(0.3, e.len - 0.3, 2.4, (c, bw) => e.box(c + bw / 2 - 0.06, c + bw / 2 + 0.06, 0.3, 3.0, -0.05, 0.14, '#1f2226'));
        e.box(0.2, e.len - 0.2, 3.0, 3.5, -0.05, 0.16, '#a98f6d');
      }
    }
  }
  K.rtus(mid ?? K.ring, 5.6, 1, { seed: 3, inset: 1.5 });
  return K.mesh();
}

// 974 New Britain Ave (ct23/981226/0; 1987, CT 3D flat 5.5). Street View (Aug 2025, under renovation): red-painted
// concrete block walls under a deep standing-seam metal mansard, two grilled openings on the avenue side, a red
// awning on the west door. No tenant shown.
export function nb974(ctx) {
  const K = makeE2(ctx);
  K.prism(K.ring, K.foot, 5.35, E2.redBlock);
  K.mansard(K.ring, 3.9, 5.5, 0.45, E2.metalSilver, E2.roofDark);
  for (const e of K.edges()) {
    if (e.len < 1.2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.3, -0.2, 0.06, E2.concrete);
    if (K.facing(e, FN) > 0.7 && e.len > 8) for (const c of [e.len * 0.32, e.len * 0.62]) { e.plane(c - 1.3, c + 1.3, 0.4, 2.4, 0.06, '#6f2a26'); for (let s = c - 1.2; s <= c + 1.25; s += 0.4) e.box(s - 0.02, s + 0.02, 0.4, 2.4, 0.06, 0.12, '#8d8f91'); }
    if (K.facing(e, [-0.97, 0.25]) > 0.7 && e.len > 6) { K.door(e, e.len * 0.6, 1.0, 2.2, '#3a3c40'); e.box(e.len * 0.6 - 0.8, e.len * 0.6 + 0.8, 2.3, 2.9, 0, 0.9, '#b52a2f', 0.5); }
  }
  return K.mesh();
}

// Gulf + OakLand Fresh Market, 956 New Britain Ave (ct23/988434/0; 2001, CT 3D flat 5.8). The footprint holds both the
// convenience store (its north-east lobe) and the pump canopy (the south-west lobe, a white striped roof in the
// ortho). Street View: a white EIFS store with a raised entry frame, a dark board lettered OAKLAND, timber-look
// panels over a stone veneer base, dark awnings over the windows; an orange canopy fascia. Canopy height, island count
// and the GULF lettering on the fascia are guesses.
export function gulf956(ctx) {
  const K = makeE2(ctx);
  const F = K.axes([3280.7, 3479.7], [15.3, -4.9]);                  // t east along the store's north wall, s north
  const store = K.clip(K.ring, F, -0.05, 1e4, -8.98, 1e4);
  if (store) {
    const E = K.flat(store, 5.0, '#ecebe6', { cap: E2.roofLight, coping: '#f6f6f3' });
    for (const e of E) {
      if (e.len < 1.5) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.9, -0.2, 0.08, E2.stoneVeneer);
      if (K.facing(e, FN) > 0.7 && e.len > 10) {
        const c = e.len * 0.48;
        e.plane(0.4, e.len - 0.4, 0.9, 2.9, 0.06, E2.woodPanel);
        for (const [a, b] of [[0.8, c - 3.4], [c + 3.4, e.len - 0.8]]) {
          if (b - a < 1) continue;
          e.plane(a, b, 1.0, 2.75, 0.12, E2.glass);
          e.box(a - 0.1, b + 0.1, 2.9, 3.15, -0.05, 0.9, '#3a3c40');
        }
        e.box(c - 3.0, c + 3.0, 0, 5.8, -0.2, 0.3, '#f6f6f3');                       // the raised entry frame
        e.plane(c - 2.2, c + 2.2, 0.05, 2.7, 0.36, '#2b3138');
        K.sign(e, c, 3.2, 4.5, 'OAKLAND', { board: '#2a2523', col: E2.oaklandRed, w: 4.6, d: 0.45 });
        K.sign(e, e.len - 2.4, 3.4, 4.3, 'GAS', { board: '#f6f6f3', col: E2.oaklandRed, w: 2.6, d: 0.2 });
      } else K.backWall(e, 5.0, { col: '#ecebe6', pil: 0 });
    }
    K.rtus(store, 5.0, 2, { seed: 5, inset: 1.5 });
  }
  // the canopy over the south-west lobe (kept 0.6 m off the store's west wall)
  const r = K.rect(F, -12.6, -0.6, -16.0, -1.4);
  const { posts, islands } = K.islandsAlong(F, -9.6, -3.6, -8.7, 2, 4.6);
  K.canopy(r, 5.6, { fh: 0.9, fascia: E2.gulfOrange, stripes: [['#f4f4f1', 0.12]], top: E2.roofWhite, posts, islands });
  for (const e of K.edges(r)) if (K.facing(e, FN) > 0.7) K.text(e, e.len / 2, 4.95, 'GULF', { h: 0.5, col: E2.gulfBlue, d: 0.08 });
  return K.mesh();
}

// Family Dollar, 939 New Britain Ave (ct23/981119/0; 1959, CT 3D flat 4.3). Street View: one storey, buff brick to the
// sill and buff panels above, a run of shop windows (orange film) along the avenue front, FAMILY DOLLAR in red letters
// over the door. The stepped north wall is the CT outline following the avenue.
export function familyDollar(ctx) {
  const K = makeE2(ctx);
  K.store(K.ring, { h: 4.3, front: [0, -1], parapet: 4.7, wall: E2.eifsBuff, trim: '#efe9dc', cap: E2.roofLight, shop: 2.8, bay: 2.6, minFront: 2.5, rtu: 2, seed: 7,
    dress: (e, kind) => {
      if (e.len < 1.5) return;
      e.box(-0.05, e.len + 0.05, 0.35, 0.95, -0.2, kind === 'back' ? 0.1 : 0.02, E2.buffBrick);
      if (kind === 'front' && e.len > 8) {
        K.text(e, e.len * 0.5, 3.15, 'FAMILY DOLLAR', { h: 0.62, col: E2.fdRed, d: 0.22, w: e.len - 1 });
      }
    } });
  return K.mesh();
}

// The 1915 frame house east of Family Dollar (ct23/981078/0; CT 3D gabled, eave 7.7, ridge 10.5): two and a half
// storeys with its gable end to the avenue. Siding colour and windows are guesses.
export function fdFrameHouse(ctx) {
  const K = makeE2(ctx);
  const f = K.fit(K.ring), F = f.F;
  const E = K.gableOn(K.ring, F, 7.4, 10.5, { wall: E2.vinylCream, roof: E2.shingleDark, trim: E2.white });
  for (const e of E) if (e.len > 4) K.winRows(e, 0.8, e.len - 0.8, K.storeys(2, 7.0, 0.5), { bay: 2.8, w: 0.95, frame: E2.white });
  return K.mesh();
}

// 945 New Britain Ave (ct23/981114/0; 1950, CT 3D flat 7.2): a two-storey tan brick block (Street View, behind
// Family Dollar): shop front below, paired windows above. 949 New Britain Ave (ct23/981320/0; 1940, flat 4.9): a
// one-storey block set back from the avenue (not visible in the photos: a guess).
export function nb945(ctx) {
  const K = makeE2(ctx);
  K.shopBlock(K.ring, { h: 7.2, n: 2, front: [-1, 0.03], wall: '#cbb490', trim: '#e9e1cf', shop: 3.2, bay: 2.6, winW: 1.1, rtu: 1, seed: 9, sideShop: true,
    signs: e => e.len > 6 ? [[0.5, '', '#2d3b58']] : [] });
  return K.mesh();
}
export function nb949(ctx) {
  const K = makeE2(ctx);
  K.sheds(K.ring, { h: 4.9, front: [-1, 0], wall: '#d3cdc0', kind: 'shop', sign: '', seed: 11 });
  return K.mesh();
}

// Digital Sound Auto Repair, 946 New Britain Ave (ct23/981305/0; 1900, CT 3D mixed, max 7.0). Street View: a red-brown
// brick garage set back from the avenue: a tall one-storey bay with a white overhead door (south-west) and a
// two-storey office bay with a blue AUTO REPAIR board and a window above. Heights of the back parts are guesses.
export function digitalSound(ctx) {
  const K = makeE2(ctx);
  const F = K.axes([3328.6, 3467.4], [0.958, -0.287]);              // t along the avenue, s north
  const front = K.clip(K.ring, F, -1e4, 1e4, -1e4, 2.6), back = K.clip(K.ring, F, -1e4, 1e4, 2.6, 1e4);
  const oth = r => [front, back].filter(o => o && o !== r);
  if (back) {
    const E = K.block(back, 5.2, { wall: '#8e4a3a', coping: '#c9c3b6', cap: E2.roofDark, windows: false, base: 0, others: oth(back) });
    for (const e of E) if (e.len > 4) K.backWall(e, 5.2, { col: '#8e4a3a', pil: 0 });
  }
  if (front) {
    const E = K.flat(front, 7.0, '#8e4a3a', { cap: E2.roofDark, coping: '#c9c3b6', others: oth(front) });
    for (const e of E) {
      if (e.len < 1.5) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete);
      if (K.facing(e, FN) > 0.7 && e.len > 6) {
        K.docks(e, 0.6, e.len * 0.45, 1, { w: 3.0, h: 3.0, sill: 0.05, canopy: false, col: '#e6e6e2' });
        K.sign(e, e.len * 0.72, 3.0, 3.7, 'AUTO REPAIR', { board: '#22408a', col: E2.white, w: 4.2 });
        e.plane(e.len * 0.58, e.len * 0.9, 0.5, 2.4, 0.06, E2.glass);
        K.win(e, e.len * 0.72, 1.2, 4.6, 6.0, { frame: E2.white });
      }
    }
  }
  return K.mesh();
}

// 942 New Britain Ave (ct23/981110/0; 1945, stucco office, CT 3D mixed 4.4): one storey, stucco, set back with its
// lot in front. Guesses: the window band and the door.
export function nb942(ctx) {
  const K = makeE2(ctx);
  K.sheds(K.ring, { h: 4.4, front: FN, wall: E2.stucco, trim: E2.white, kind: 'office', sign: '', seed: 13 });
  return K.mesh();
}

// 932 New Britain Ave (ct23/981120/0; 1921 brick, CT 3D flat 4.7, white roof): a long one-storey brick building
// behind KFC, along the river. Not seen from the avenue: brick, a few windows and doors, a guess.
export function nb932(ctx) {
  const K = makeE2(ctx);
  const E = K.block(K.ring, 4.7, { wall: '#9a5040', coping: '#cfc8ba', cap: E2.roofWhite, windows: false, base: 0 });
  for (const e of E) {
    if (e.len < 3) { e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete); continue; }
    K.backWall(e, 4.7, { col: '#9a5040', pil: 0 });
    if (e.len > 8) K.winRows(e, 1.0, e.len - 1.0, [[1.0, 2.6]], { bay: 3.6, w: 1.6, muntin: false, frame: '#cfc8ba' });
    if (e.len > 12) K.door(e, e.len * 0.5);
  }
  return K.mesh();
}

// KFC, 930 New Britain Ave (ct23/981080/0; 1998, CT 3D flat 4.6). Street View: tan split-face block walls with a
// brick base, white parapet panels, a tall red-and-white entry tower with the Colonel's portrait board (painted as a
// plain panel here), red awnings over the windows.
export function kfc930(ctx) {
  const K = makeE2(ctx);
  const E = K.flat(K.ring, 4.6, '#b9ab93', { cap: E2.roofLight, coping: '#f2f0ec' });
  const fr = K.facingEdge(E, FN, 0.6, 6), side = K.facingEdge(E, [-0.96, 0.27], 0.6, 6);
  for (const e of E) {
    if (e.len < 1.2) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.6, -0.2, 0.06, '#8a5a48');
    e.plane(-0.0, e.len, 3.4, 4.3, 0.06, '#f4f4f1');
    if (e.len > 4) e.bays(0.6, e.len - 0.6, 4.0, (c, bw) => {
      e.plane(c - bw * 0.32, c + bw * 0.32, 0.8, 2.7, 0.06, E2.glass);
      e.box(c - bw * 0.36, c + bw * 0.36, 2.75, 3.3, 0, 0.8, '#c8202a', 0.6);
    });
  }
  // the entry tower on the street front
  const T = fr ?? side;
  if (T) {
    const c = T.len * 0.42;
    T.box(c - 1.9, c + 1.9, 0, 6.2, -0.3, 0.45, '#cfccc6');
    T.box(c - 1.5, c + 1.5, 3.0, 5.7, 0.45, 0.55, '#c8202a');
    T.box(c - 1.0, c + 1.0, 3.4, 5.3, 0.55, 0.62, '#efe9de');
    T.plane(c - 1.3, c + 1.3, 0.6, 2.7, 0.5, E2.glass);
    K.text(T, c, 2.85, 'KFC', { h: 0.42, col: '#c8202a', d: 0.68 });
  }
  return K.mesh();
}

// Midas, 918 New Britain Ave (ct23/981074/0; 1976, CT 3D flat 5.9, white roof), at the Hartford line. Street View:
// tan block walls under a deep red mansard band lettered MIDAS in yellow, a yellow stripe along the band, service
// doors on the long side facing the lot (south-west). Door count is a guess.
export function midas918(ctx) {
  const K = makeE2(ctx);
  K.prism(K.ring, K.foot, 5.8, '#cbbf9f');
  K.mansard(K.ring, 3.9, 5.9, 0.5, '#b8222a', E2.roofWhite);
  const E = K.edges().filter(e => e.len > 1.2);
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, K.foot, 0.4, -0.2, 0.06, E2.concrete);
    e.box(-0.55, e.len + 0.55, 3.62, 3.9, 0, 0.62, '#f2c230');
  }
  const lot = K.facingEdge(E, [-0.96, 0.29], 0.7, 12), st = K.facingEdge(E, FN, 0.6, 8);
  if (lot) { K.docks(lot, 1.2, lot.len - 6, 4, { w: 3.0, h: 3.0, sill: 0.05, canopy: false, col: '#e9e7e2' }); lot.plane(lot.len - 5.4, lot.len - 0.8, 0.5, 2.9, 0.06, E2.glass); }
  for (const e of [lot, st]) if (e) {
    // the name on a flat board standing proud of the sloped band (text laid on the slope itself cuts through it)
    const c = e.len * (e === lot ? 0.55 : 0.5);
    e.box(c - 3.4, c + 3.4, 4.0, 5.2, 0.56, 0.64, '#b8222a');
    K.text(e, c, 4.2, 'MIDAS', { h: 0.8, col: '#f2c230', d: 0.7, w: 6 });
  }
  return K.mesh();
}

// 927 New Britain Ave (ct23/988431/0; 1946 brick, CT 3D mixed, max 9.9): a brick building on the south side at the
// Hartford line with a taller rear block. Parts and finishes are guesses (no clear photo).
export function nb927(ctx) {
  const K = makeE2(ctx);
  const front = K.wbox(null, null, null, 3486), back = K.wbox(null, 3486, null, null);
  const oth = r => [front, back].filter(o => o && o !== r);
  if (back) { const E = K.block(back, 9.9, { wall: '#9a5040', coping: '#cfc8ba', cap: E2.roofWhite, windows: false, base: 0, others: oth(back) }); for (const e of E) if (e.len > 4) { K.backWall(e, 9.9, { col: '#9a5040', pil: 0 }); K.winRows(e, 1, e.len - 1, K.storeys(2, 9.3, 0.4), { bay: 3.4, w: 1.4, muntin: false, frame: '#cfc8ba' }); } }
  if (front) K.store(front, { h: 4.6, front: FS, parapet: 5.1, wall: '#9a5040', trim: '#cfc8ba', cap: E2.roofWhite, shop: 3.0, bay: 3.0, others: oth(front), signs: [[0.5, '', '#2d3b58']] });
  return K.mesh();
}
