// landmarks/center-d-garage.js: the Town Center Parking Garage, 29 South Main Street (OSM w31032566; 800 spaces,
// open 24/7), behind (west of) the Town Center offices, its south end on the Memorial Road Connector.
//
// From photos (we-ha.com, Jan 2024 "Memorial Road Connector now open", three street views; LoopNet drone views via
// Bing): a precast-concrete open-deck garage in pale grey-beige. Each level is a long horizontal spandrel band with
// the dark open deck behind it; slim columns every bay; a glass stair tower at the south-east corner; the vehicle
// entrance under the south end. On the little bump in the east side stands a lattice cell tower (LiDAR picks it up
// at 29.7 m, ~16 m above the deck), seen above the roofline in the drone photos.
// LiDAR (2016): top deck 13.0 m with a ramp dropping to ~11 m on the west side, parapet 14.0 m; ground -1.8 (west,
// south) to 0 (east).
import { makeCD } from './center-d-kit.js';

const CON = '#c3c0b7', CON2 = '#aeaba3', DARK = '#2e2f35', DECK = '#9e9a93', GLASS = '#56687a', STEEL = '#8b8d90', STRIPE = '#e8e2d2';

export default function garage(ctx) {
  const K = makeCD(ctx), { Y, foot, ring } = K;
  const deck = Y(13.0), par = Y(14.05), levels = [3.7, 6.8, 9.9].map(Y);
  K.prism(K.insetRing(ring, 0.35), foot, deck, DARK);           // the dark open decks behind the spandrels
  K.cap(ring, deck + 0.01, DECK);
  // inside (seen through the open bays, or by a camera that gets in): a concrete ground floor following the slope, and
  // the three decks as slabs with undersides, so the inside reads as a garage rather than grass under an open sky
  {
    const inner = K.insetRing(ring, 0.4);
    const g = new K.THREE.ShapeGeometry(new K.THREE.Shape(inner.map(p => new K.THREE.Vector2(p[0], -p[1])))).rotateX(-Math.PI / 2);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, Y(ctx.heightAt(P.getX(i), P.getZ(i))) + 0.12);
    K.add(g, DECK);
    for (const y of levels) K.prism(inner, y - 0.3, y, DECK);
  }
  const E = K.edges(ring);
  for (const e of E) {
    if (e.len < 1) continue;
    const g0 = Math.min(ctx.heightAt(e.ax, e.az), ctx.heightAt(e.bx, e.bz));
    // spandrel bands: one per level plus the parapet; they run past the corners so neighbours close up
    for (const y of levels) e.box(-0.05, e.len + 0.05, y - 0.15, y + 1.0, -0.4, 0.05, CON);
    e.box(-0.05, e.len + 0.05, deck - 0.15, par, -0.4, 0.05, CON);
    e.box(-0.1, e.len + 0.1, par, par + 0.12, -0.4, 0.12, CON2);
    // columns between the bands, every ~9 m
    e.bays(0, e.len, 9.2, () => {});
    const n = Math.max(1, Math.round(e.len / 9.2)), bw = e.len / n;
    for (let i = 0; i <= n; i++) { const s = bw * i; e.box(Math.max(-0.05, s - 0.4), Math.min(e.len + 0.05, s + 0.4), foot, deck, -0.4, 0.0, CON2); }
    // a low wall at grade where there is no ground-floor band
    e.box(-0.05, e.len + 0.05, foot, Y(g0 + 0.9), -0.4, 0.04, CON2);
  }
  // white stall lines on the top deck (a few rows, painted, read from above)
  {
    const c = [-112, 170], u = [0.24, 0.97], v = [0.97, -0.24];
    for (let a = -40; a <= 40; a += 2.7) for (const b of [-9, 9]) {
      const x = c[0] + u[0] * a + v[0] * b, z = c[1] + u[1] * a + v[1] * b;
      K.box(x, deck + 0.02, z, 0.12, 0.02, 5, STRIPE, Math.atan2(v[0], v[1]));
    }
  }
  // the glass stair tower at the south-east corner (Memorial Road Connector photo) and a second one on the east bump
  for (const [x, z, h] of [[-80.5, 216.5, 16.6], [-92.6, 149.5, 15.8]]) {
    const ry = Math.atan2(0.97, -0.24);
    K.box(x, foot, z, 4.6, Y(h) - foot, 4.6, GLASS, ry);
    for (const [dx, dz] of [[-2.3, -2.3], [2.3, -2.3], [2.3, 2.3], [-2.3, 2.3]]) {
      const cx = x + dx * Math.cos(ry) + dz * Math.sin(ry), cz = z - dx * Math.sin(ry) + dz * Math.cos(ry);
      K.box(cx, foot, cz, 0.45, Y(h) - foot + 0.2, 0.45, CON2, ry);
    }
    K.box(x, Y(h), z, 5.0, 0.5, 5.0, CON, ry);
    for (const y of levels) K.box(x, y - 0.1, z, 4.75, 0.3, 4.75, CON, ry);
  }
  // the lattice cell tower: three steel legs, cross bracing, antenna platform (LiDAR top 29.7 m)
  {
    const x = -93.2, z = 151.2, y0 = Y(15.8) + 0.5, y1 = Y(29.7), r0 = 1.4, r1 = 0.6;
    const leg = a => [x + Math.cos(a) * r0, z + Math.sin(a) * r0, x + Math.cos(a) * r1, z + Math.sin(a) * r1];
    const legs = [0, 2.094, 4.189].map(leg);
    const strut = (ax, ay, az, bx, by, bz, t) => {
      const d = new K.THREE.Vector3(bx - ax, by - ay, bz - az), L = d.length();
      const g = new K.THREE.BoxGeometry(t, L, t).translate(0, L / 2, 0);
      g.applyQuaternion(new K.THREE.Quaternion().setFromUnitVectors(new K.THREE.Vector3(0, 1, 0), d.normalize())).translate(ax, ay, az);
      K.add(g, STEEL);
    };
    for (const [ax, az, bx, bz] of legs) strut(ax, y0, az, bx, y1, bz, 0.18);
    const at = (l, t) => [l[0] + (l[2] - l[0]) * t, y0 + (y1 - y0) * t, l[1] + (l[3] - l[1]) * t];
    for (let k = 0; k < 6; k++) for (let i = 0; i < 3; i++) {
      const A = at(legs[i], k / 6), B = at(legs[(i + 1) % 3], (k + 1) / 6);
      strut(A[0], A[1], A[2], B[0], B[1], B[2], 0.08);
    }
    K.cyl(x, z, 1.6, 1.6, y1 - 2.2, y1 - 1.9, STEEL, 9);
    for (let i = 0; i < 6; i++) { const a = i * 1.047; K.box(x + Math.cos(a) * 1.45, y1 - 3.4, z + Math.sin(a) * 1.45, 0.35, 2.4, 0.15, '#d4d4d0', -a); }
  }
  return K.mesh();
}
