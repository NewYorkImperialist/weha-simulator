// landmarks/town-elmwood2-west.js: the apartments on South Main St by Westbrook Rd, and the Sarah Whitman Hooker Homestead, 1237 New Britain Ave (ct23/733189/0; 1720,
// CAMA exempt, wood; CT 3D gabled 35 deg, eave 6.3, ridge 9.3), the West Hartford Historical Society's colonial
// house museum by the South Main St corner.
//
// Sources: Google Street View, Sep 2024 (visual reference only: a two-and-a-half-storey side-gabled colonial in
// mustard-yellow clapboard with white trim and a big central chimney, set up a bank behind a picket fence); CT 3D
// Buildings 2023 (eave, ridge); CT CAMA (1720). Window count, the door surround and the shutterless sash are guesses
// from the photo's partial view through the trees.
import { makeE2, E2 } from './town-elmwood2-kit.js';

export function hookerHomestead(ctx) {
  const K = makeE2(ctx);
  const clap = '#c9b46a', clapDark = '#a8944f', trim = '#f1ede2';
  const F = K.axes([1234.3, 3430.9], [0.993, -0.08]);              // t east along the north (avenue) front, s north
  let t0 = 1e9, t1 = -1e9, s0 = 1e9, s1 = -1e9;
  for (const p of K.ring) { const [t, s] = F.ts(p); t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
  const E = K.gableOn(K.ring, F, 6.0, 9.3, { wall: clap, roof: '#55504c', trim });
  for (const e of E) {
    if (e.len < 3) continue;
    K.clapboard(e, 0.5, 5.7, { col: clapDark, d: 0.04 });
    for (const s of [0.12, e.len - 0.12]) e.box(s - 0.12, s + 0.12, 0.4, 5.8, -0.05, 0.1, trim);   // corner boards
    const front = K.facing(e, [-0.08, -0.99]) > 0.8, back = K.facing(e, [0.08, 0.99]) > 0.8;
    if (front || back) {
      const xs = [0.12, 0.3, 0.5, 0.7, 0.88].map(f => e.len * f);
      for (const c of xs) K.colonialWin(e, c, 0.95, 3.6, 5.1, { d: 0.12 });
      for (const c of xs) if (!(front && c === xs[2])) K.colonialWin(e, c, 0.95, 1.0, 2.6, { d: 0.12 });
      if (front) {
        const c = xs[2];
        e.box(c - 0.75, c + 0.75, 0.1, 2.75, -0.05, 0.12, trim);
        e.plane(c - 0.5, c + 0.5, 0.15, 2.45, 0.17, '#3c3a33');
        e.box(c - 0.95, c + 0.95, 2.75, 3.1, -0.05, 0.3, trim);
      }
    } else {
      for (const c of [e.len * 0.3, e.len * 0.7]) { K.colonialWin(e, c, 0.9, 1.0, 2.6, { d: 0.12 }); K.colonialWin(e, c, 0.9, 3.6, 5.1, { d: 0.12 }); }
      K.colonialWin(e, e.len / 2, 0.7, 6.6, 7.6, { d: 0.12 });
    }
  }
  // the central chimney through the ridge
  const [cx, cz] = F.xz((t0 + t1) / 2, (s0 + s1) / 2);
  K.box(cx, 7.5, cz, 2.0, 3.0, 1.6, '#7c4636', Math.atan2(0.08, 0.993));
  K.box(cx, 10.5, cz, 2.2, 0.2, 1.8, '#6a3a2e', Math.atan2(0.08, 0.993));
  return K.mesh();
}

// The 1988 apartments on South Main St by Westbrook Rd (ct23/730900/0; CAMA comm apts, brick, two storeys; CT 3D
// gabled 19 deg, eave 6.2, top 9.7). Ortho: a U of two wings running north-south joined at the north, the court open to
// the south, low hipped roofs with solar panels (not drawn). Drawn as three hipped parts over the wings' and the link's
// world boxes. Windows, doors and the trim colour are guesses (no clear photo).
export function smainApts(ctx) {
  const K = makeE2(ctx);
  const west = K.wbox(null, null, 1250, null), east = K.wbox(1266.5, null, null, null), link = K.wbox(1250, null, 1266.5, null);
  const all = [west, east, link].filter(Boolean);
  const W = K.axes([0, 0], [1, 0]);
  for (const r of all) {
    K.prism(r, K.foot, 6.2, E2.brickRed);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    K.hipRect(W, x0, x1, -z1, -z0, 6.2, r === link ? 8.6 : 9.7, '#5d5f69', 0.5);
    for (const e of K.outerEdges(r, all.filter(q => q !== r))) {
      if (e.len < 2.5) continue;
      e.box(-0.05, e.len + 0.05, K.foot, 0.5, -0.2, 0.06, E2.concrete);
      e.box(-0.08, e.len + 0.08, 5.9, 6.15, -0.2, 0.08, E2.white);
      K.winRows(e, 0.8, e.len - 0.8, K.storeys(2, 5.9, 0.3), { bay: 3.0, w: 1.2, frame: E2.white, sill: true });
    }
  }
  return K.mesh();
}
