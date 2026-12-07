// landmarks/center-a-one-south-main.js: 1-5 1/2 South Main Street (OSM w88236367), the southwest corner of Farmington
// Avenue and Main Street: Bruegger's Bagels on the corner, Kung Fu Tea (5) and Ben & Jerry's (5 1/2) along South Main,
// a threading salon (951A Farmington) on the Farmington side.
//
// From photos (We-Ha 2021 street photo of 5 S Main; 2019 drone photo of the Center looking east, Flickr): a three-storey
// 1920s block of yellow-buff brick, single 1-over-1 windows with stone sills in even rows, a flat roof behind a plain
// parapet with a stone coping. The shop storey is clad in white glazed panels (terra cotta / porcelain) with slim
// aluminium shopfronts; a white terra-cotta doorway with a scrolled top leads upstairs from South Main. Bruegger's at
// the corner has a buff-brick bulkhead, a white sign band and a tan awning. LiDAR (USGS 2016): flat roof at 10.5 m.
import { makeCenterKit, CA, board, letters } from './center-a-kit.js';
import { windows } from './blue-back-kit.js';
import { shopKit, JC } from './center-j-kit.js';
// Store pass (2026-12): names, awnings and the sidewalk tables from Google Street View, Sep 2024 (user-approved visual
// reference; scratch only, never committed or used as a texture): South Main, north to south, Bruegger's Bagel Bakery,
// the stair doorway, Kung Fu Tea (red on white), Ben & Jerry's (blue cloud awning, a table with teal chairs); on
// Farmington the white BAGEL BAKERY band runs on west of the corner and GBS Threading has an orange awning.

export default function oneSouthMain(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const J = shopKit(kit, ctx);
  const H = 10.5, SH = 4.1;
  const E = kit.edges();
  const eMain = kit.edgeNear(-33.5, -15, E), eFarm = kit.edgeNear(-47.7, -21.8, E), eWest = kit.edgeNear(-55.4, -10.2, E);

  kit.prism(ring, foot, H - 0.05, CA.buff);
  kit.cap(ring, H - 0.02, CA.roofLight, 0.35);
  const storeys = [[SH + 0.9, SH + 2.6], [SH + 3.6, SH + 5.2]];

  for (const e of E) {
    const isMain = e === eMain, isFarm = e === eFarm, street = isMain || isFarm;
    // the short edges round the corner: buff brick piers, shop band, coping
    if (e.len < 2.5) {
      e.box(-0.05, e.len + 0.05, foot, SH, -0.3, 0.12, CA.buff);
      e.box(-0.1, e.len + 0.1, SH - 0.5, SH, -0.3, 0.2, CA.terra);
      e.box(-0.2, e.len + 0.2, H - 0.25, H + 0.12, -0.3, 0.3, CA.castStone);
      continue;
    }
    if (!street) {
      // party / alley walls: plain brick, coping, a few windows on the west wall above the lower neighbour
      e.box(-0.15, e.len + 0.15, H - 0.25, H + 0.1, -0.3, 0.12, CA.castStone);
      if (e === eWest) windows(e, 2, e.len - 2, [storeys[1]], { bay: 3.2, w: 0.95, mullion: false, head: null, sill: CA.castStone });
      continue;
    }
    // ---- shop storey: white glazed panels, slim shopfronts ----
    e.box(-0.15, e.len + 0.15, foot, SH, -0.3, 0.1, CA.terra);         // panel cladding
    e.box(-0.2, e.len + 0.2, SH - 0.05, SH + 0.25, -0.3, 0.22, CA.terra); // projecting band over the shops
    const shop = (s0, s1, { sign = CA.white, text = CA.signDark, awn = null, bulk = CA.terra, door = 'left', name = null, awnName = null } = {}) => {
      e.box(s0, s1, 0, 0.55, 0, 0.14, bulk);                          // bulkhead
      e.plane(s0 + 0.1, s1 - 0.1, 0.55, SH - 1.15, 0.12, CA.shopGlass);
      e.box(s0, s1, SH - 1.15, SH - 1.0, 0, 0.16, '#bfc3c6');            // aluminium transom bar
      e.plane(s0 + 0.1, s1 - 0.1, SH - 1.0, SH - 0.62, 0.12, CA.glassUp); // transom glass
      const n = Math.max(2, Math.round((s1 - s0) / 1.6));
      for (let i = 1; i < n; i++) { const s = s0 + (s1 - s0) * i / n; e.box(s - 0.04, s + 0.04, 0.55, SH - 1.0, 0, 0.17, '#bfc3c6'); }
      const dc = door === 'left' ? s0 + 0.7 : s1 - 0.7;
      e.plane(dc - 0.5, dc + 0.5, 0, 2.3, 0.13, '#59636f');
      board(e, s0 + 0.2, s1 - 0.2, SH - 0.58, SH - 0.08, 0.18, sign);
      if (name) J.text(e, (s0 + s1) / 2, SH - 0.5, name, { h: 0.34, col: text, d: 0.26, w: s1 - s0 - 0.7 });
      else letters(e, s0 + 0.6, s1 - 0.6, SH - 0.45, SH - 0.2, 0.23, text);
      if (awn) {
        e.box(s0 + 0.1, s1 - 0.1, SH - 1.2, SH - 1.05, 0, 1.25, awn, 0.42);
        e.box(s0 + 0.1, s1 - 0.1, SH - 1.75, SH - 1.25, 1.12, 1.2, awn);
        if (awnName) J.text(e, (s0 + s1) / 2, SH - 1.68, awnName, { h: 0.22, col: JC.white, d: 1.26, w: s1 - s0 - 0.6 });
      }
    };
    if (isMain) {
      // north to south: Bruegger's (corner), the stair doorway, Kung Fu Tea, Ben & Jerry's
      shop(0.3, 5.4, { sign: CA.white, text: '#3b2a24', awn: CA.awnTan, bulk: CA.buff, door: 'right', name: "BRUEGGER'S" });
      // the white terra-cotta doorway with a scrolled top (to the upper floors)
      const dc = 6.6;
      e.box(dc - 0.95, dc + 0.95, 0, 3.2, 0, 0.32, CA.terra);
      e.plane(dc - 0.55, dc + 0.55, 0, 2.6, 0.34, '#5a5f66');
      kit.onWall(e, [[dc - 1.1, 3.2], [dc + 1.1, 3.2], [dc + 1.1, 3.55], [dc + 0.5, 3.9], [dc, 3.75], [dc - 0.5, 3.9], [dc - 1.1, 3.55]], 0, 0.4, CA.terra);
      shop(7.8, 12.6, { sign: CA.terra, text: '#b3242c', door: 'left', name: 'KUNG FU TEA' });
      shop(12.9, e.len - 0.3, { sign: CA.terra, text: '#3a2a22', awn: '#3f7fc4', door: 'left', name: "BEN & JERRY'S", awnName: 'PEACE, LOVE & ICE CREAM' });
      // Ben & Jerry's sidewalk table (teal chairs)
      J.table(...e.at(e.len - 2.2, 1.6), { chairs: 2, top: JC.white, chair: '#2f8c8a', ry: Math.atan2(e.uz, e.ux) });
    } else {
      // Farmington side, west to east: salon, a narrow office door, Bruegger's corner window
      shop(0.4, 7.4, { sign: CA.terra, text: CA.signDark, door: 'right', awn: '#d9692e', name: 'GBS THREADING', awnName: 'EYEBROW THREADING' });
      e.plane(8.0, 9.1, 0, 2.5, 0.13, '#5a5f66');
      shop(9.7, 15.2, { sign: CA.white, text: '#3b2a24', door: 'left', name: 'BAGEL BAKERY' });
      shop(15.5, e.len - 0.3, { sign: CA.white, text: '#3b2a24', awn: CA.awnTan, bulk: CA.buff, door: 'right', name: "BRUEGGER'S" });
    }
    // ---- upper storeys: even rows of single sash windows ----
    windows(e, 0.6, e.len - 0.6, storeys, { bay: 2.3, w: 1.0, glass: CA.glassUp, frame: CA.white, sill: CA.castStone, head: '#bfa06a', mullion: true });
    // brick soldier band, then the parapet with a stone coping and a slim cornice
    e.box(-0.1, e.len + 0.1, H - 1.0, H - 0.8, -0.3, 0.1, CA.castStone);
    e.box(-0.25, e.len + 0.25, H - 0.22, H + 0.12, -0.3, 0.3, CA.castStone);
  }
  return kit.mesh();
}
