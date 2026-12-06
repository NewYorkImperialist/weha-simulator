// landmarks/town-bishops-ne.js: Bishops Corner, north-east corner (North Main St x Albany Ave): the Big Y plaza
// (Crossroads Plaza), the Shell station on the corner, the post office strip at 2480 Albany Ave, the Bishops Corner
// branch library, Fire Station 4 and the small curved building at the plaza's north-west entrance.
//
// Sources: OSM (Big Y 772 N Main node, Bishops Corner Post Office 12 Crossroads Plaza, Shell 2512 Albany Ave, Fire
// Station 4 2458 Albany Ave, library 15 Starkel Rd, parking ways); CT 3D Buildings 2023 roof meshes (heights per 4 m
// cell); CT ECO 2023 orthoimagery and four Esri World Imagery tiles (roof layout and colour); ground photos: Flickr
// "Big Y (West Hartford, Connecticut)" x2 (peach stucco, raised sign parapet, orange round columns on a brick base,
// clerestory band, the barrel-vaulted north end), Wikimedia Commons "Bishop's Corner Branch Library and Senior Center"
// (2021: cream ribbed walls, green fascia with beam ends, red-brown piers). No ground photo of the post office, Shell,
// the fire station or the curved building: their walls are a best guess from the roofs and the building type.
//
// Heights: CT 3D Buildings roof cells relative to the record's measured h (each builder notes its numbers).
import { makeBC, BC } from './town-bishops-kit.js';

// NE lot outlines (OSM amenity=parking ways 167055643, 167055644, 167055734), town metres
const LOT_W = [[789, -2783], [882, -2783], [882, -2620], [835, -2620], [800, -2700], [789, -2783]];
const LOT_MID = [[897, -2795], [960, -2795], [992, -2700], [962, -2611], [930, -2611], [897, -2760]];

// Big Y World Class Market (ct23/856302/0), 772 N Main St: a long box facing west onto the North Main lot.
// CT 3D (h 10.3; the mesh cells read 3.9 m higher): main hall 10.3; arcade along the west front 5.3; the north end a
// barrel vault springing at 6.2, crown 10.4, ridge running east-west; a 9.9 m strip east of the vault; south end 6.4;
// north tail (loading) 5.0.
export function bigY(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, s0, s1, tAt, sAt } = B.frameOf(ring, [0, -1]);      // t runs north, s runs west
  const tS = tAt(895, -2638), tB0 = tAt(895, -2702), tB1 = tAt(895, -2744);
  const sAisle = sAt(882, -2670), sBw = sAt(866, -2720), sBe = sAt(907, -2720);
  const main = B.clip(ring, F, tS, tB0, s0, sAisle), aisle = B.clip(ring, F, tS, tB0, sAisle, s1);
  const south = B.clip(ring, F, t0, tS), tail = B.clip(ring, F, tB1, t1);
  const vault = B.clip(ring, F, tB0, tB1, sBe, sBw), vW = B.clip(ring, F, tB0, tB1, sBw, s1), vE = B.clip(ring, F, tB0, tB1, s0, sBe);
  const wall = BC.peachLight, west = [-1, 0.2];
  const parts = [main, aisle, south, tail, vault, vW, vE].filter(Boolean);
  const others = r => parts.filter(p => p !== r);

  // main hall: the long west wall carries the shops behind the arcade, the sign parapet and a clerestory band
  const mainE = B.flat(main, 10.3, wall, { cap: BC.roofLight, coping: BC.cream, others: others(main).filter(r => r !== aisle) });
  const front = mainE.filter(E => B.facing(E, west) > 0.7).sort((a, b) => b.len - a.len)[0];
  for (const E of mainE) {
    if (B.facing(E, west) > 0.7) {
      B.shopfront(E, 0.5, E.len - 0.5, { h: 3.4, bay: 3.2, plinth: BC.brickDark });
      E.box(0, E.len, -0.6, 0.9, -0.2, 0.05, BC.brickDark);                         // brick base between the windows
      if (E !== front) continue;
      const L = E.len, c = L * 0.5;
      E.box(c - 15, c + 15, 5.0, 11.6, 0, 0.9, BC.peach);                           // raised sign parapet
      E.box(c - 15.3, c + 15.3, 11.6, 11.9, -0.1, 1.1, BC.cream);
      B.text(E, c, 7.2, 'BIG Y', { h: 2.8, col: BC.red, d: 0.95 });
      B.text(E, c, 5.7, 'WORLD CLASS MARKET', { h: 0.55, col: BC.white, d: 0.95 });
      // the south third steps up with a band of clerestory glass (the photos' right-hand part)
      E.plane(1, c - 17, 7.6, 9.2, 0.03, BC.glassUp);
      for (let s = 1; s < c - 17; s += 2.4) E.box(s - 0.06, s + 0.06, 7.6, 9.2, 0, 0.08, BC.cream);
      B.sign(E, c - 24, 5.6, 6.9, 'BUTCHER SHOP', { board: null, col: BC.red, textH: 0.75 });
      B.sign(E, L - 7, 5.6, 6.9, 'DELICATESSEN', { board: null, col: BC.red, textH: 0.6 });
    } else if (B.facing(E, [1, -0.2]) > 0.7) {
      B.backWall(E, 10.3, { col: wall });
      E.box(4, E.len - 4, 3.0, 3.4, 0, 1.6, BC.teal, 0.12);                          // the green awning strip on the east side
      for (let s = 8; s < E.len - 4; s += 14) B.door(E, s);
    } else B.backWall(E, 10.3, { col: wall });
  }
  B.rtus(main, 10.3, 12, { seed: 7 });
  // arcade: a slab on round orange columns, the shopfront wall behind is the main hall's west face
  if (aisle) {
    B.prism(aisle, 4.0, 5.3, BC.peachLight);
    B.cap(aisle, 5.32, BC.roof, 0.2);
    for (const E of B.outerEdges(aisle, others(aisle))) {
      E.box(-0.05, E.len + 0.05, 4.0, 5.3, -0.1, 0.06, BC.cream);
      if (B.facing(E, west) > 0.7) {
        E.box(-0.05, E.len + 0.05, 4.5, 4.75, 0, 0.1, BC.orange);                  // the thin orange band of the photos
        E.bays(0.4, E.len - 0.4, 6.2, (c, bw, i, n) => {
          const [x, z] = E.at(c, -0.5);
          B.cyl(x, z, 0.42, 0.42, B.foot, 4.0, BC.orange, 10);
          B.cyl(x, z, 0.6, 0.6, B.foot, 0.5, BC.brickDark, 8);
        });
        const [xa, za] = E.at(0, -0.5), [xb, zb] = E.at(E.len, -0.5);
        for (const [x, z] of [[xa, za], [xb, zb]]) B.cyl(x, z, 0.42, 0.42, B.foot, 4.0, BC.orange, 10);
      }
    }
  }
  // the north end: walls to the springing line, a barrel vault over them
  if (vault) {
    for (const E of B.flat(vault, 6.2, wall, { coping: BC.cream, others: others(vault) })) {
      if (B.facing(E, west) > 0.7) { B.shopfront(E, 2, E.len - 2, { h: 3.2, bay: 3 }); E.box(0, E.len, -0.6, 0.9, -0.2, 0.05, BC.brickDark); }
      else B.backWall(E, 6.2, { col: wall });
    }
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of vault) { const [t, s] = F.ts(p); a0 = Math.min(a0, t); a1 = Math.max(a1, t); b0 = Math.min(b0, s); b1 = Math.max(b1, s); }
    B.barrel(F, a0 - 0.4, a1 + 0.4, b0 - 0.4, b1 + 0.4, 6.15, 10.4, BC.cream, BC.peachLight, 14);
  }
  if (vW) for (const E of B.flat(vW, 8.3, wall, { coping: BC.cream, others: others(vW) })) {
    if (B.facing(E, west) > 0.7) { B.shopfront(E, 1, E.len - 1, { h: 3.2 }); B.sign(E, E.len / 2, 5.2, 6.6, 'PHARMACY', { board: null, col: BC.red, textH: 0.7 }); }
    else B.backWall(E, 8.3, { col: wall });
  }
  if (vE) { B.flat(vE, 9.9, wall, { coping: BC.cream, others: others(vE) }).forEach(E => B.backWall(E, 9.9, { col: wall })); B.rtus(vE, 9.9, 2, { seed: 3, inset: 1.5 }); }
  if (tail) for (const E of B.flat(tail, 5.0, wall, { coping: BC.cream, others: others(tail) })) {
    B.backWall(E, 5.0, { col: wall });
    if (B.facing(E, [0, -1]) > 0.7) E.bays(2, E.len - 2, 5, c => { E.box(c - 1.5, c + 1.5, 0.2, 3.4, -0.05, 0.06, BC.grey); E.box(c - 1.9, c + 1.9, 0.0, 1.3, 0, 0.6, BC.greyDark); });
  }
  if (south) {
    for (const E of B.flat(south, 6.4, wall, { cap: BC.roofLight, coping: BC.cream, others: others(south) })) {
      if (B.facing(E, west) > 0.6 || B.facing(E, [0.2, 1]) > 0.7) { B.shopfront(E, 1, E.len - 1, { h: 3.2 }); E.box(0.5, E.len - 0.5, 4.0, 5.6, -0.1, 0.12, BC.peach); }
      else B.backWall(E, 6.4, { col: wall });
    }
    B.rtus(south, 6.4, 3, { seed: 11 });
  }
  // the lot: light poles on a grid, cart corrals, and the plaza's pylon at the North Main entrance
  B.poleGrid(LOT_W, 30, { avoid: [ring], ry: 0.2, offset: [4, 0] });
  B.poleGrid(LOT_MID, 30, { avoid: [ring], ry: 0.2, offset: [0, 6] });
  for (const [x, z] of [[850, -2705], [845, -2660], [940, -2700]]) B.box(x, B.gy(x, z) - 0.2, z, 1.4, 1.25, 5.5, '#8f9296', 0.2);
  B.pylon(803, -2696, Math.PI / 2 + 0.35, { w: 3.4, legs: 2.4, panels: [['BIG Y', BC.white, BC.red, 1.3], ['CROSSROADS', BC.navy, BC.white, 0.7], ['', BC.white, BC.navy, 0.7]] });
  return B.mesh();
}

// The strip at 2480 Albany Ave with the Bishops Corner Post Office (ct23/725375/0, 12 Crossroads Plaza): one storey,
// flat roof, shops facing west onto the Big Y lot. CT 3D: north part 7.2, south part 6.5 (cells 8.7 / 8.0).
export function postOffice(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, tAt } = B.frameOf(ring, [0, -1]);
  const tc = tAt(985, -2643), north = B.clip(ring, F, tc, t1), south = B.clip(ring, F, t0, tc);
  const west = [-1, 0.2];
  [[north, 7.2, 'POST OFFICE', BC.blue], [south, 6.5, '', BC.navy]].forEach(([r, h, name, board], k) => {
    if (!r) return;
    for (const E of B.flat(r, h, BC.brick, { cap: BC.roofLight, coping: BC.cream, others: [k ? north : south].filter(Boolean) })) {
      if (B.facing(E, west) > 0.7 && E.len > 4) {
        B.shopfront(E, 0.8, E.len - 0.8, { h: 3.2, bay: 3.4, plinth: BC.concrete });
        E.box(0, E.len, 3.4, h - 0.4, -0.1, 0.12, BC.cream);                           // EIFS fascia band
        if (name) B.sign(E, E.len / 2, 4.0, 5.4, name, { board, w: Math.min(E.len - 2, 14) });
        else E.bays(1, E.len - 1, 9, c => B.sign(E, c, 4.1, 5.2, '', { board, w: 6 }));
        E.box(0.4, E.len - 0.4, 3.25, 3.4, 0, 1.4, BC.greyDark, 0.1);                   // a shallow canopy over the doors
      } else B.backWall(E, h, { col: BC.brick, band: BC.brickDark });
    }
    B.rtus(r, h, 3, { seed: 5 + k });
  });
  return B.mesh();
}

// Shell canopy on the corner (ct23/725394/0, 2512 Albany Ave): 30 x 8 m, top 6.9 m, yellow fascia with a red band,
// white posts down the middle, three pump islands under it.
export function shellCanopy(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, s0, s1 } = B.frameOf(ring, [0, -1]);
  const sm = (s0 + s1) / 2, n = 3, posts = [], islands = [];
  for (let i = 0; i < n; i++) { const t = t0 + (t1 - t0) * (i + 0.5) / n; posts.push(F.xz(t - 2.6, sm), F.xz(t + 2.6, sm)); const [x, z] = F.xz(t, sm); islands.push([x, z, Math.atan2(-F.u[1], F.u[0]), 7]); }
  B.canopy(ring, 6.9, { fh: 1.2, fascia: '#f2c12e', stripes: [[BC.red, 0.38]], posts, islands });
  B.text(B.edges(ring).reduce((a, e) => (B.facing(e, [0.2, 1]) > B.facing(a, [0.2, 1]) ? e : a)), 4.0, 6.0, 'SHELL', { h: 0.75, col: BC.red, d: 0.06 });
  // price pylon on the Albany Ave corner
  B.pylon(872, -2583, 0.18, { w: 2.2, legs: 1.2, frame: '#f2c12e', cap: BC.red, panels: [['SHELL', '#f2c12e', BC.red, 0.9], ['3.49', BC.charcoal, '#f4e9a0', 0.6], ['3.89', BC.charcoal, '#f4e9a0', 0.6]] });
  return B.mesh();
}

// Shell food mart (ct23/725395/0): one storey, hipped roof (CT 3D: eave 4.3, ridge 5.9), glass front facing the canopy.
export function shellStore(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const { F, t0, t1, s0, s1 } = B.frameOf(ring, [0, -1]);
  const box = B.rect(F, t0, t1, s0, s1);
  for (const E of B.edges(box)) {
    E.box(-0.05, E.len + 0.05, B.foot, 0.6, -0.2, 0.06, BC.concrete);
    if (B.facing(E, [-1, 0.2]) > 0.7) { B.shopfront(E, 1, E.len - 1, { h: 2.9, bay: 2.4 }); E.box(0, E.len, 3.2, 4.25, -0.1, 0.1, BC.red); }
  }
  B.prism(box, B.foot, 4.3, BC.stucco);
  B.hip(box, 4.3, 5.9, Math.min(t1 - t0, s1 - s0) * 0.38, BC.roofDark);
  return B.mesh();
}

// The small curved-corner building at the plaza's North Main entrance (w738405943, OSM building=retail, no name):
// one storey, 4.3 m, flat roof. Tan brick with a dark glass corner: guessed (no photo).
export function curvedRetail(ctx) {
  const B = makeBC(ctx), { ring } = B;
  for (const E of B.flat(ring, 4.3, BC.tan, { coping: BC.cream })) {
    if (E.len < 1.5) continue;
    if (B.facing(E, [-1, -0.2]) > 0.3 || B.facing(E, [0, 1]) > 0.7) { B.shopfront(E, 0.3, E.len - 0.3, { h: 2.9, bay: 2.5 }); E.box(0, E.len, 3.1, 3.9, -0.1, 0.1, BC.charcoal); }
    else B.backWall(E, 4.3, { col: BC.tan, pil: 0 });
  }
  B.rtus(ring, 4.3, 2, { seed: 9, inset: 2 });
  return B.mesh();
}

// West Hartford Fire Department Station 4 (ct23/856303/0, 2458 Albany Ave): one storey, 4.9 m, red brick with three
// apparatus bays facing Albany Ave (south) and a flat roof. Guessed from the roof and type (no photo).
export function fireStation4(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const E = B.flat(ring, 4.9, BC.brickRed, { coping: BC.cream });
  const front = E.filter(e => B.facing(e, [0.2, 1]) > 0.8).sort((a, b) => b.len - a.len)[0];
  for (const e of E) {
    e.box(-0.05, e.len + 0.05, B.foot, 0.4, -0.2, 0.06, BC.concrete);
    if (e === front) {
      const n = 3, w = 3.8, gap = (e.len - n * w) / (n + 1);
      for (let i = 0; i < n; i++) { const c = gap + w / 2 + i * (w + gap); e.box(c - w / 2 - 0.3, c + w / 2 + 0.3, 0, 4.0, -0.1, 0.06, BC.white); e.plane(c - w / 2, c + w / 2, 0, 3.7, 0.08, '#c9ccd0'); for (let k = 1; k < 5; k++) e.box(c - w / 2, c + w / 2, k * 0.74 - 0.03, k * 0.74 + 0.03, 0, 0.1, '#9ea3a8'); }
      e.box(0, e.len, 4.1, 4.75, -0.1, 0.1, BC.white);
      B.text(e, e.len / 2, 4.17, 'FIRE STATION 4', { h: 0.5, col: BC.redDark, d: 0.12 });
    } else if (e.len > 4) e.bays(1.5, e.len - 1.5, 3.6, c => { e.plane(c - 0.6, c + 0.6, 1.0, 2.4, 0.03, BC.glass); e.box(c - 0.75, c + 0.75, 0.85, 1.0, -0.1, 0.12, BC.white); });
  }
  B.rtus(ring, 4.9, 2, { seed: 4, inset: 2 });
  return B.mesh();
}

// Bishops Corner Branch Library + Senior Center (ct23/725536/0, 15 Starkel Rd, 1966): one storey, 5.5 m (cells 5.5,
// a 6.3 m plant room), cream vertical-ribbed walls, a deep green fascia with projecting beam ends, red-brown piers
// between glass bays, solar panels on the flat roof.
export function library(ctx) {
  const B = makeBC(ctx), { ring } = B;
  const h = 5.0;
  B.prism(ring, B.foot, h, BC.cream);
  B.prism(ring, h - 0.05, h + 0.95, BC.green, -0.6);               // the overhanging green fascia (outset)
  B.cap(ring, h + 0.97, BC.roof, 0);
  for (const E of B.edges(ring)) {
    if (E.len < 1) continue;
    E.box(-0.05, E.len + 0.05, B.foot, 0.3, -0.2, 0.05, BC.concrete);
    for (let s = 0.3; s < E.len - 0.2; s += 0.55) E.box(s - 0.04, s + 0.04, 0.3, h - 0.05, 0, 0.05, '#d8c79f');   // ribs
    for (let s = 1.5; s < E.len - 1; s += 3.2) E.box(s - 0.22, s + 0.22, h - 0.2, h + 0.5, 0.55, 1.4, BC.green);     // beam ends
    const front = B.facing(E, [-1, 0.2]) > 0.7 || B.facing(E, [0.2, 1]) > 0.7;
    if (front && E.len > 8) {
      E.bays(1, E.len - 1, 9, (c, bw) => {
        E.plane(c - bw / 2 + 1.3, c + bw / 2 - 1.3, 0.3, 3.4, 0.07, BC.glass);
        for (const sd of [-1, 1]) E.box(c + sd * (bw / 2) - 0.45, c + sd * (bw / 2) + 0.45, 0, h - 0.1, 0, 0.6, '#9b4a36');   // red-brown piers
      });
    }
  }
  const W = B.edges(ring).filter(e => B.facing(e, [-1, 0.2]) > 0.7).sort((a, b) => b.len - a.len)[0];
  if (W) B.sign(W, W.len * 0.5, 3.6, 4.6, 'BISHOPS CORNER BRANCH LIBRARY', { board: BC.redDark, col: BC.cream, w: 9, d: 0.7 });
  // solar panels on the roof
  const { F, t0, t1, s0, s1 } = B.frameOf(ring, [0, -1]);
  for (let t = t0 + 4; t < t1 - 4; t += 3.2) for (let s = s0 + 3; s < s1 - 3; s += 5) {
    const [x, z] = F.xz(t, s); if (!B.inside(x, z, B.insetRing(ring, 2.5))) continue;
    B.box(x, h + 1.0, z, 2.6, 0.12, 4.4, '#2d3550', Math.atan2(-F.u[1], F.u[0]));
  }
  return B.mesh();
}
