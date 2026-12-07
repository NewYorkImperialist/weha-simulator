// landmarks/center-g-police.js: West Hartford Police Department headquarters, 103 Raymond Road (OSM w146536142).
//
// What it is: the 1920s Whitman School, turned into police headquarters in 1980 (we-ha.com, 100th-anniversary
// article) and renovated and enlarged in 2008 by KBA Architects with a new public entrance and a bigger sally port
// (kba-architects.com project page; its dusk panorama from Raymond Road is the main visual reference).
// From that photo: red brick throughout with white cast-stone bands and copings; a tall glazed entrance tower framed
// by two brick piers (an oval medallion in the glazing, globe lamps either side, steps up on its north side); behind it
// a hall with a white cornice over a glazed clerestory under a grey hipped roof; a two-storey brick wing to the south
// with a low brick sign wall in front; the old three-storey school block to the north; a one-storey sally port with a
// white overhead door at the south end; three flagpoles on the Raymond Road lawn.
// LiDAR (USGS 2016; ground about -5.7): north wing roof 1.4 (2 storeys), old school 5.9 (3 storeys) with a 12.4 stack,
// hall eaves 6.6 / hip ridge 10.9 running along the building, the south block 5.8, its east wing 1.6, the rounded west
// bay 2.2, the sally port -1.1 with a 3.5 block on its east side.
import { makeCG, CG } from './center-g-kit.js';
import { addLamp } from '../lamp-pools.js';

const BRICK = '#a04936', STONE = '#e3d9c5', WHITE = '#efebe2', GLASS = '#3c4758', ROOF = '#7b8087', DARK = '#3a3a40';

export default function policeHQ(ctx) {
  const G = makeCG(ctx), { ring, Y } = G;
  const F = G.axes([199.1, 245.2], [6.8, 47.8]);         // t along the building (north -> south), s across (west -> east)
  const P = (t0, t1, s0, s1) => G.clip(ring, F, t0, t1, s0, s1);
  // massing parts at LiDAR roof heights (absolute)
  const parts = [
    { k: 'north', r: P(-1, 14, -40, 40), top: 1.4 },
    { k: 'school', r: P(14, 26.3, -40, 40), top: 5.9 },
    { k: 'hall', r: P(26.3, 55.5, 0, 40), top: 6.6 },
    { k: 'bay', r: P(40, 53, -40, 0), top: 2.2 },
    { k: 'south', r: P(53, 66, -40, 15), top: 5.8 },
    { k: 'southE', r: P(55.5, 61.4, 15, 40), top: 1.6 },
    { k: 'link', r: P(61.4, 66, 15, 40), top: -1.0 },
    { k: 'port', r: P(66, 99, -40, 15), top: -1.1 },
    { k: 'portE', r: P(66, 99, 15, 40), top: 3.5 },
  ].filter(p => p.r);
  const byK = Object.fromEntries(parts.map(p => [p.k, p]));
  const taller = p => parts.filter(q => q !== p && q.top > p.top).map(q => q.r);

  for (const p of parts) {
    const y = Y(p.top), hall = p.k === 'hall';
    if (hall) { G.prism(p.r, G.foot, y, BRICK); G.hip(p.r, y, Y(10.9), 9.3, ROOF); }
    else { G.prism(p.r, G.foot, y, BRICK); G.cap(p.r, y + 0.02, CG.roof, 0.3); }
    const E = G.outerEdges(p.r, taller(p));
    for (const e of E) {
      if (e.len < 1.2) { e.box(-0.1, e.len + 0.1, y - 0.4, y + 0.1, -0.3, 0.14, STONE); continue; }
      e.box(-0.05, e.len + 0.05, G.foot, 0.6, -0.3, 0.08, STONE);                     // cast-stone water table
      if (hall) {
        // glazed clerestory under a deep white cornice, brick below
        e.box(-0.05, e.len + 0.05, y - 2.0, y - 1.85, -0.3, 0.16, STONE);
        e.bays(0.6, e.len - 0.6, 1.6, (c, bw) => {
          e.plane(c - bw / 2 + 0.08, c + bw / 2 - 0.08, y - 1.8, y - 0.55, 0.04, '#55657a');
          e.box(c + bw / 2 - 0.07, c + bw / 2 + 0.07, y - 1.85, y - 0.5, 0, 0.1, WHITE);
        });
        e.box(-0.4, e.len + 0.4, y - 0.55, y + 0.05, -0.3, 0.55, WHITE);              // cornice
        e.box(-0.5, e.len + 0.5, y - 0.05, y + 0.12, -0.3, 0.75, WHITE);
        e.bays(1.5, e.len - 1.5, 3.4, c => { sash(e, c, 1.3, 1.4, 3.6); sash(e, c, 1.3, 5.0, 7.2); });
        continue;
      }
      // copings and bands
      e.box(-0.12, e.len + 0.12, y - 0.35, y + 0.12, -0.3, 0.14, STONE);
      if (p.k === 'port' || p.k === 'link') {
        e.box(-0.05, e.len + 0.05, y - 1.3, y - 1.1, -0.3, 0.1, STONE);
        continue;
      }
      if (p.k === 'portE') {
        e.box(-0.05, e.len + 0.05, Y(-1.1) - 0.3, Y(-1.1), -0.3, 0.12, STONE);
        e.bays(1.2, e.len - 1.2, 3.6, c => sash(e, c, 1.1, Y(-1.1) + 1.0, y - 1.0));
        continue;
      }
      const storeys = p.k === 'school' ? 3 : p.k === 'south' ? 3 : 2, fh = (y - 0.6) / storeys;
      // a cast-stone band at each floor line and a white frieze under the coping (the school block's cornice)
      for (let k = 1; k < storeys; k++) e.box(-0.05, e.len + 0.05, 0.6 + k * fh - 0.1, 0.6 + k * fh + 0.12, -0.3, 0.1, STONE);
      if (p.k === 'school' || p.k === 'north') {
        e.box(-0.25, e.len + 0.25, y - 1.0, y - 0.5, -0.3, 0.35, WHITE);
        e.bays(1.0, e.len - 1.0, 3.0, c => {
          for (let k = 0; k < storeys; k++) {
            const y0 = 0.6 + k * fh + 0.7, y1 = 0.6 + (k + 1) * fh - (k === storeys - 1 ? 1.25 : 0.55);
            if (p.k === 'north' && k === storeys - 1) G.archWindow(e, c, 1.2, y0, y1 - 0.6, { glass: GLASS, frame: WHITE, key: false });
            else sash(e, c, 1.2, y0, y1);
          }
        });
      } else {
        e.bays(1.0, e.len - 1.0, 3.2, c => { for (let k = 0; k < storeys; k++) sash(e, c, 1.3, 0.6 + k * fh + 0.75, 0.6 + (k + 1) * fh - 0.6); });
      }
    }
  }
  // the old school's chimney stack (LiDAR 12.4)
  { const [x, z] = F.xz(20, 11.3); G.box(x, Y(5.9), z, 2.2, Y(12.4) - Y(5.9), 3.6, BRICK); G.box(x, Y(12.4) - 0.01, z, 2.5, 0.35, 3.9, STONE); }
  // a short dark roof skirt over the school block's cornice (reads as the hipped edge in the photo)
  if (byK.school) G.hip(G.insetRing(byK.school.r, 0.15), Y(5.9) + 0.1, Y(5.9) + 1.0, 1.2, CG.slate, CG.roof);

  // ---- the 2008 entrance tower on the hall's Raymond Road (east) face --------------------------------------------
  {
    const T = G.pos([F.xz(39, 19.6), F.xz(52.5, 20.1), F.xz(52.5, 22.6), F.xz(39, 22.6)]);
    const top = Y(7.0);
    G.prism(T, G.foot, top, BRICK);
    G.cap(T, top + 0.02, CG.roof);
    const front = G.edges(T).find(e => e.nx > 0.7);                                       // faces Raymond Road
    if (front) {
      const e = front, L = e.len, g0 = 2.6, g1 = L - 2.6;                                  // brick piers each side
      e.plane(g0, g1, 0.6, top - 1.6, 0.04, '#5a6b80');
      for (let s = g0; s <= g1 + 0.01; s += (g1 - g0) / 4) e.box(s - 0.08, s + 0.08, 0.6, top - 1.6, 0, 0.12, WHITE);
      for (let y = 3.6; y < top - 2; y += 3.2) e.box(g0, g1, y, y + 0.14, 0, 0.12, WHITE);
      // oval medallion in the glazing
      const cs = (g0 + g1) / 2, cy = top - 5.2;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = (i + 1) / 12 * Math.PI * 2;
        const ax = Math.cos(a) * 1.0, ay = Math.sin(a) * 1.3, bx = Math.cos(b) * 1.0, by = Math.sin(b) * 1.3;
        const mx = (ax + bx) / 2, my = (ay + by) / 2, len = Math.hypot(bx - ax, by - ay);
        e.box(cs + mx - len / 2, cs + mx + len / 2, cy + my - 0.06, cy + my + 0.06, 0.02, 0.14, WHITE); }
      e.plane(cs - 1.3, cs + 1.3, 0.6, 3.2, 0.06, '#2c333c');                             // doors
      e.box(cs - 1.5, cs + 1.5, 3.2, 3.4, 0, 0.16, WHITE);
      // cast-stone caps on the piers and a parapet band
      e.box(-0.15, L + 0.15, top - 1.6, top - 1.3, -0.2, 0.2, STONE);
      e.box(-0.2, L + 0.2, top - 0.3, top + 0.1, -0.2, 0.22, STONE);
      // globe lamps on the piers
      for (const s of [1.3, L - 1.3]) { e.box(s - 0.06, s + 0.06, 2.7, 3.3, 0, 0.5, DARK); const [x, z] = e.at(s, 0.55); G.cyl(x, z, 0.3, 0.3, 3.2, 3.75, '#fff3d6', 8); addLamp(ctx, ...e.at(s, 2.0), 'wall'); }
      // entrance landing and steps on the tower's north side
      for (let i = 0; i < 5; i++) e.box(L + 0.3, L + 4.8, G.foot, 0.75 - i * 0.15, -0.2, 3.2 - i * 0.5, '#c9c2b6');
    }
  }
  // ---- the south block's Raymond Road wing: low brick sign wall with a cast-stone panel (text-free) ---------------
  {
    const [a, b] = [F.xz(56.5, 30.5), F.xz(64.5, 30.5)];
    const S = G.frame(a[0], a[1], b[0], b[1], 1);
    const e = S.nx > 0 ? S : G.frame(b[0], b[1], a[0], a[1], 1);
    e.box(-0.2, e.len + 0.2, G.foot, 1.5, -0.4, 0.0, BRICK);
    e.box(-0.3, e.len + 0.3, 1.5, 1.68, -0.5, 0.1, STONE);
    e.box(0.8, e.len - 0.8, 0.45, 1.25, 0, 0.04, '#d8ccb2');
  }
  // ---- white overhead doors on the sally port ------------------------------------------------------------------
  if (byK.port) for (const e of G.outerEdges(byK.port.r, taller(byK.port))) {
    if (e.len < 8) continue;
    const n = e.nx > 0.6 || e.nz > 0.6 ? 2 : 0;
    for (let i = 0; i < n; i++) { const c = e.len * (i + 1) / (n + 1); e.box(c - 1.9, c + 1.9, 0.0, 3.4, -0.1, 0.06, '#e9e7e2'); for (let y = 0.7; y < 3.4; y += 0.68) e.box(c - 1.9, c + 1.9, y, y + 0.05, 0, 0.09, '#cfccc5'); e.box(c - 2.1, c + 2.1, 3.4, 3.65, -0.1, 0.14, STONE); }
  }
  // ---- three flagpoles on the Raymond Road lawn -------------------------------------------------------------------
  for (const [t, h] of [[59, 12], [63, 10.5], [67, 10.5]]) {
    const [x, z] = F.xz(t, 37), g = ctx.heightAt(x, z) - G.base;
    G.cyl(x, z, 0.09, 0.05, g - 0.2, g + h, '#dcdcdc', 6);
    G.cyl(x, z, 0.14, 0.14, g + h, g + h + 0.25, '#d8b85a', 6);
  }
  return G.mesh();

  function sash(e, c, w, y0, y1) {
    e.plane(c - w / 2, c + w / 2, y0, y1, 0.04, GLASS);
    e.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y0 - 0.2, y0, -0.1, 0.14, STONE);
    e.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y1, y1 + 0.25, -0.1, 0.1, STONE);
    e.box(c - 0.04, c + 0.04, y0, y1, 0, 0.08, WHITE);
    e.box(c - w / 2, c + w / 2, (y0 + y1) / 2 - 0.04, (y0 + y1) / 2 + 0.04, 0, 0.08, WHITE);
  }
}
