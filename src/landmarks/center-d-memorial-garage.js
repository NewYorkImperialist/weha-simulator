// landmarks/center-d-memorial-garage.js: the Memorial Parking Garage, 75 Memorial Road (OSM w56819458; Town of West
// Hartford, Zone 203), Blue Back Square's public garage, four levels plus one below ground.
//
// From photos (ParkMe / BestParking listing photos and an escalator spotter's photo, via Bing): dressed to match Blue
// Back: red brick with buff cast-stone frames round every bay opening, white rails across the openings, a cast-stone
// band at each deck; tall glazed stair / elevator towers in cast-stone frames topped by a lantern storey; a green
// MEMORIAL PARKING sign band over the vehicle entrance.
// LiDAR (2016): the two bumps on the north side are the towers (8.9 m; ground -5.4); the top deck slopes from ~3 m to
// ~7.7 m (a split-level ramp); parapet ~1 m above it.
import { makeCD } from './center-d-kit.js';

const BRICK = '#9a4b3a', STONE = '#d6c9ad', DARK = '#2d2c31', RAIL = '#ece7dc', DECK = '#9d9890', GLASS = '#4a5a6a',
  GREEN = '#2c4a3c', ROOF = '#6f6a6e';

export default function memorialGarage(ctx) {
  const K = makeCD(ctx), { Y, foot, ring } = K;
  const g = -5.4, decks = [-2.1, 1.2].map(Y), top = Y(5.2), par = Y(6.3);
  K.prism(K.insetRing(ring, 0.4), foot, top, DARK);
  K.cap(ring, top + 0.01, DECK);
  const E = K.edges(ring);
  const entry = E.reduce((a, e) => (e.nx > 0.8 && e.len > a.len ? e : a), { len: 0 });
  for (const e of E) {
    if (e.len < 2) { e.box(-0.1, e.len + 0.1, foot, par, -0.4, 0.05, BRICK); continue; }
    const levels = [Y(g), ...decks, top];
    // brick spandrels at each deck and the parapet, a cast-stone band on each
    for (const y of decks) { e.box(-0.05, e.len + 0.05, y - 0.2, y + 1.05, -0.4, 0.05, BRICK); e.box(-0.1, e.len + 0.1, y + 1.05, y + 1.25, -0.4, 0.12, STONE); }
    e.box(-0.05, e.len + 0.05, top - 0.2, par, -0.4, 0.05, BRICK);
    e.box(-0.15, e.len + 0.15, par, par + 0.25, -0.4, 0.2, STONE);
    e.box(-0.05, e.len + 0.05, foot, Y(g + 0.9), -0.4, 0.05, BRICK);
    // bays: brick piers with cast-stone frames, white rails across each opening
    const n = Math.max(1, Math.round(e.len / 7.4)), bw = e.len / n;
    for (let i = 0; i <= n; i++) { const s = bw * i; e.box(Math.max(-0.05, s - 0.7), Math.min(e.len + 0.05, s + 0.7), foot, par, -0.4, 0.1, BRICK); e.box(s - 0.85, s - 0.7, Y(g + 0.9), par, -0.2, 0.16, STONE); e.box(s + 0.7, s + 0.85, Y(g + 0.9), par, -0.2, 0.16, STONE); }
    for (let i = 0; i < n; i++) {
      const c = bw * (i + 0.5);
      for (let k = 0; k + 1 < levels.length; k++) {
        const y0 = k === 0 ? Y(g + 0.9) : levels[k] + 1.25, y1 = levels[k + 1] - 0.2;
        if (y1 - y0 < 0.8) continue;
        e.box(c - bw / 2 + 0.85, c + bw / 2 - 0.85, y0 + 0.9, y0 + 1.0, -0.15, -0.05, RAIL);
        e.box(c - bw / 2 + 0.85, c + bw / 2 - 0.85, y1 - 0.15, y1, -0.3, 0.08, STONE);
      }
    }
  }
  // the vehicle entrance on the east side, with its green sign band
  if (entry.len) {
    const e = entry, c = 9;
    e.box(c - 4.5, c + 4.5, Y(g + 4.0), Y(g + 5.0), 0, 0.35, GREEN);
    e.box(c - 4.7, c + 4.7, Y(g + 5.0), Y(g + 5.2), 0, 0.45, STONE);
    for (let i = 0; i < 8; i++) e.box(c - 3.2 + i * 0.8, c - 2.7 + i * 0.8, Y(g + 4.25), Y(g + 4.75), 0.35, 0.4, '#e9e3d0');
  }
  // glazed stair towers in cast-stone frames over the two bumps on the north side, with a lantern storey
  const near = (x, z) => ring.findIndex(p => Math.hypot(p[0] - x, p[1] - z) < 1.5);
  for (const [a, b, c, d] of [[[132.3, 261.8], [131.5, 258.5], [138.5, 256.8], [139.4, 260.3]], [[151.4, 257.4], [150.6, 254.1], [157.4, 252.5], [158.2, 255.8]]]) {
    if (near(...b) < 0) continue;
    const back = (p, q) => [p[0] + (p[0] - q[0]) * 0.8, p[1] + (p[1] - q[1]) * 0.8]; // push the tower 3 m into the deck
    const r = [back(a, b), b, c, back(d, c)];
    K.prism(r, foot, Y(8.9), STONE);
    for (const e of K.edges(r)) {
      if (e.len < 3) continue;
      e.plane(0.6, e.len - 0.6, Y(g + 0.3), Y(8.9) - 1.0, 0.03, GLASS);
      for (let y = Y(g + 3.2); y < Y(8.9) - 1; y += 3.3) e.box(0.6, e.len - 0.6, y, y + 0.18, 0, 0.08, STONE);
      e.box(e.len / 2 - 0.08, e.len / 2 + 0.08, Y(g + 0.3), Y(8.9) - 1, 0, 0.08, STONE);
      e.box(-0.2, e.len + 0.2, Y(8.9) - 0.4, Y(8.9), -0.2, 0.25, STONE);
    }
    K.prism(K.insetRing(r, 0.5), Y(8.9), Y(10.6), BRICK);
    for (const e of K.edges(K.insetRing(r, 0.5))) if (e.len > 2) e.bays(0.3, e.len - 0.3, 1.4, cc => e.plane(cc - 0.45, cc + 0.45, Y(9.2), Y(10.2), 0.03, GLASS));
    K.prism(K.insetRing(r, 0.3), Y(10.6), Y(10.95), STONE);
    K.cap(K.insetRing(r, 0.3), Y(10.96), ROOF);
  }
  return K.mesh();
}
