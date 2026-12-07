// landmarks/center-g-south.js: South Main Street south of Blue Back and Town Hall, plus the low building between Town
// Hall and Memorial Road (OSM ways per builder).
//
// Sources: OSM address nodes (61, 68 NBT Bank, 80 and 81 South Main), CBRE / CommercialSearch listings (61 S Main: a
// 21,559 sf three-storey office building, assessor year 1968; 80 S Main: a 14,172 sf corner office at Boulevard, built
// 1900 per the listing, renovated 2020), the Colliers listing photo of 80 S Main (orange-red brick, two storeys, a
// full-height dark tinted curtain wall to the street, a flat entrance canopy), news of NBT Bank's 2024 branch at
// 68 S Main (drive-up lane), Esri World Imagery for roof colour, USGS 2016 LiDAR for heights.
// Center S stores pass 2026-12-06, Google Street View (Sep 2024; visual reference only, never a texture): NBT Bank at 68
// is red brick with tall round-arched windows, mostly hidden by trees from the street; its red monument sign stands by
// the drive. The name board over the door is placed from the branch news; its colours are a guess.
import { makeCG, CG } from './center-g-kit.js';
import { shopKit } from './center-j-kit.js';

const BRICK = '#a4513b', BRICK_O = '#b65d3f', BROWN = '#7f4a39', STONE = '#e1d7c3', WHITE = '#efeae0', GLASS = '#3d4858', TINT = '#4a5560';

// 61 South Main (w446873123): three-storey 1968 office, flat roof (LiDAR 8.8, ground -2.2) with an elevator penthouse
// (10.6). No photo reached: brown brick with continuous window bands (the usual 1960s Hartford-suburb office) is a
// guess, flagged in the report. Entrance canopy on the South Main (east) face.
export function southMain61(ctx) {
  const G = makeCG(ctx), { ring, Y } = G, y = Y(8.8);
  const E = G.flat(ring, y, BROWN, { coping: '#d9d2c4', cop: 0.6, proj: 0.2 });
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, G.foot, 0.6, -0.2, 0.08, '#cfc6b6');
    for (let k = 0; k < 3; k++) {
      const y0 = 1.3 + k * 3.55, y1 = y0 + 1.75;
      e.plane(0.9, e.len - 0.9, y0, y1, 0.05, TINT);
      e.box(0.8, e.len - 0.8, y0 - 0.25, y0, -0.1, 0.12, '#d9d2c4');
      e.bays(0.9, e.len - 0.9, 1.5, (c, bw, i) => { if (i) e.box(c - bw / 2 - 0.05, c - bw / 2 + 0.05, y0, y1, 0, 0.1, '#bdb7ac'); });
    }
    if (e.nx > 0.6 && e.len > 30) {                      // the entrance on South Main
      const c = e.len / 2;
      e.box(c - 3, c + 3, 3.2, 3.5, 0, 2.4, '#d9d2c4');
      for (const s of [c - 2.8, c + 2.8]) e.box(s - 0.12, s + 0.12, 0, 3.2, 2.1, 2.35, '#d9d2c4');
      e.plane(c - 1.8, c + 1.8, 0.5, 3.0, 0.08, '#2e3440');
    }
  }
  // elevator penthouse (LiDAR 10.6)
  const F = G.axes(ring[0], [ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]]);
  const P = G.clip(ring, F, 8, 14, -12, -6) || G.clip(ring, F, 8, 14, 6, 12);
  if (P) { const r = G.insetRing(P, 0.3); G.prism(r, y, Y(10.6), BROWN); G.cap(r, Y(10.6) + 0.02, CG.roof); }
  return G.mesh();
}

// 68 South Main (w446873125): NBT Bank branch (opened February 2024). Two storeys, flat white roof (LiDAR 6.4, ground
// -2.8). Red brick with white trim, a white cornice, a navy sign panel over the door (text-free), drive-up canopy
// at the back.
export function southMain68(ctx) {
  const G = makeCG(ctx), { ring, Y } = G, y = Y(6.4), J = shopKit(G, ctx);
  const E = G.flat(ring, y, BRICK, { coping: WHITE, cap: '#dedbd4', cop: 0.25 });
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, G.foot, 0.55, -0.2, 0.08, STONE);
    e.box(-0.35, e.len + 0.35, y - 1.0, y - 0.3, -0.2, 0.35, WHITE);              // cornice
    e.box(-0.05, e.len + 0.05, 3.9, 4.1, -0.2, 0.08, STONE);
    if (e.len < 3) continue;
    e.bays(0.8, e.len - 0.8, 3.0, c => { G.sash(e, c, 1.3, 1.1, 3.1, { frame: WHITE }); G.sash(e, c, 1.2, 4.6, 6.2, { frame: WHITE, head: false }); });
    if (e.nx < -0.6 && e.len > 8) {                      // entrance to South Main
      const c = e.len / 2;
      e.box(c - 1.7, c + 1.7, 0, 3.6, 0, 0.22, WHITE); e.plane(c - 1.1, c + 1.1, 0.3, 3.0, 0.24, '#2f3540');
      e.box(c - 2.4, c + 2.4, 3.75, 4.45, 0.0, 0.3, '#22325a');                  // NBT navy sign panel
      J.text(e, c, 3.9, 'NBT BANK', { h: 0.4, col: '#f4f1ea', d: 0.36, w: 4.4 });
    }
  }
  // the drive-up canopy on the east side
  const east = E.reduce((a, e) => (e.nx > a.nx && e.len > 6 ? e : a), { nx: -2 });
  if (east.len) { const c = east.len / 2; east.box(c - 3.5, c + 3.5, 3.6, 4.1, 0, 4.2, WHITE); for (const s of [c - 3.2, c + 3.2]) east.box(s - 0.2, s + 0.2, G.foot, 3.6, 3.7, 4.1, WHITE); east.box(c - 1.2, c + 1.2, 0, 1.6, 2.7, 3.1, '#8a8f96'); }
  // the red monument sign by the drive on South Main, its faces up and down the street
  {
    const mx = -94.5, mz = 491.5, g = J.gy(mx, mz), ux = 0.36, uz = -0.93, w = 1.8;   // along the street
    G.box(mx, g - 0.3, mz, 2.1, 0.6, 0.5, '#9a958c', -Math.atan2(uz, ux));
    G.box(mx, g + 0.3, mz, w, 1.1, 0.3, '#b3242c', -Math.atan2(uz, ux));
    for (const k of [1, -1]) {
      const nx = uz * k, nz = -ux * k, ax = mx - ux * w / 2 * k + nx * 0.15, az = mz - uz * w / 2 * k + nz * 0.15;
      const F = G.frame(ax, az, ax + ux * w * k, az + uz * w * k, 1);
      const Fo = F.nx * nx + F.nz * nz > 0 ? F : G.frame(ax + ux * w * k, az + uz * w * k, ax, az, 1);
      J.text(Fo, w / 2, g + 0.7, 'NBT', { h: 0.34, col: '#f4f1ea', d: 0.06, w: 1.5 });
      J.text(Fo, w / 2, g + 0.45, 'BANK', { h: 0.16, col: '#f4f1ea', d: 0.06, w: 1.5 });
    }
  }
  return G.mesh();
}

// 80 South Main (w446873126): two-storey corner office at Boulevard (LiDAR flat 4.8, ground -3.7): orange-red brick,
// the street face a full-height dark tinted curtain wall with a brick band over it, an entrance canopy at the north
// end. Colliers listing photo.
export function southMain80(ctx) {
  const G = makeCG(ctx), { ring, Y } = G, y = Y(4.8);
  const E = G.flat(ring, y, BRICK_O, { coping: '#c9c2b6', cop: 0.25, proj: 0.08 });
  const street = E.reduce((a, e) => (e.nx < a.nx && e.len > 10 ? e : a), { nx: 2 });
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, G.foot, 0.45, -0.2, 0.07, '#b9b1a4');
    if (e === street) {
      const a = 1.2, b = e.len - 6.5;
      e.box(a - 0.2, b + 0.2, 0.3, y - 1.6, -0.1, 0.12, '#3c3f43');
      e.plane(a, b, 0.4, y - 1.7, 0.14, TINT);
      for (let s = a; s <= b + 0.01; s += (b - a) / 12) e.box(s - 0.05, s + 0.05, 0.4, y - 1.7, 0.12, 0.2, '#30343a');
      for (const yy of [1.3, 4.3, 5.4]) e.box(a, b, yy, yy + 0.08, 0.12, 0.2, '#30343a');
      // entrance canopy and glass door at the north end
      const c = e.len - 3.4;
      e.plane(c - 1.4, c + 1.4, 0.4, 3.0, 0.06, GLASS);
      e.box(c - 2.6, c + 2.6, 3.1, 3.45, 0, 2.2, '#d8d6d0');
      e.bays(c - 2, c + 2, 2, cc => e.plane(cc - 0.6, cc + 0.6, 4.4, 6.0, 0.04, TINT));
    } else if (e.len > 4) {
      e.bays(0.8, e.len - 0.8, 3.0, c => { e.plane(c - 0.75, c + 0.75, 1.1, 3.0, 0.04, TINT); e.plane(c - 0.75, c + 0.75, 4.3, 6.0, 0.04, TINT); });
    }
  }
  return G.mesh();
}

// 81 South Main (w446873127): flat-roofed office on the west side of South Main (LiDAR 3.2, ground -3.3: about 6.5 m,
// two low storeys). Dark grey roof in the imagery; no photo reached, so a plain buff-brick office (flagged).
export function southMain81(ctx) {
  const G = makeCG(ctx), { ring, Y } = G, y = Y(3.2);
  const E = G.flat(ring, y, '#c4a886', { coping: WHITE, cop: 0.3 });
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, G.foot, 0.45, -0.2, 0.07, '#a59d90');
    if (e.len < 4) continue;
    e.bays(0.8, e.len - 0.8, 3.0, c => { G.sash(e, c, 1.4, 1.0, 2.6, { frame: WHITE, head: false }); G.sash(e, c, 1.4, 3.8, 5.3, { frame: WHITE, head: false }); });
    if (e.nx > 0.6) { const c = e.len / 2; e.box(c - 1.6, c + 1.6, 0, 3.2, 0, 0.2, WHITE); e.plane(c - 1.0, c + 1.0, 0.2, 2.7, 0.22, '#2f3540'); e.box(c - 2, c + 2, 3.2, 3.45, 0, 1.4, '#3a3d42'); }
  }
  return G.mesh();
}

// w146536139, between Town Hall and Memorial Road: a low flat-roofed brick building built into the slope (LiDAR: main
// roof -1.1, ground -1.5 on the Town Hall side falling to -5 on the east; a two-storey part at 2.3 on its south side).
// Esri: white membrane roofs. Unnamed in OSM; dressed in Town Hall's brick and white trim.
export function memorialAnnex(ctx) {
  const G = makeCG(ctx), { ring, Y } = G;
  const F = G.axes([23.8, 286.4], [11.6, -27.7]);
  const lowY = Y(-1.1), hiY = Y(2.3);
  const hi = G.clip(ring, F, -5, 13, -26, -8);
  const BR = '#9a4a3a', TR = '#efe8da';
  const E = G.flat(ring, lowY, BR, { coping: TR, cap: '#d9d7d1', cop: 0.3, others: hi ? [hi] : [] });
  // the ground falls ~3.5 m across it: windows only where the wall stands clear of the slope
  const gAt = (e, s) => { const [x, z] = e.at(s, 0.8); return ctx.heightAt(x, z) - G.base; };
  for (const e of E) {
    if (e.len > 4) e.bays(0.8, e.len - 0.8, 3.2, c => { const g = gAt(e, c); if (lowY - g > 2.6) G.sash(e, c, 1.3, g + 0.9, lowY - 0.8, { frame: TR }); });
  }
  if (hi) {
    const E2 = G.flat(hi, hiY, BR, { coping: TR, cap: '#d9d7d1', cop: 0.3 });
    for (const e of E2) { if (e.len < 3) continue; e.bays(0.8, e.len - 0.8, 3.2, c => { const g = gAt(e, c); if (lowY - g > 2.6) G.sash(e, c, 1.3, g + 0.9, lowY - 0.8, { frame: TR }); G.sash(e, c, 1.3, lowY + 0.6, hiY - 0.9, { frame: TR }); }); e.box(-0.05, e.len + 0.05, lowY - 0.15, lowY + 0.15, -0.2, 0.1, TR); }
  }
  return G.mesh();
}
