// landmarks/center-d-kit.js: helpers shared by the center-d-*.js builders (South Main from Farmington to the library,
// Town Center, and the remaining Blue Back buildings). Builds on blue-back-kit.js (makeKit / facade vocabulary) and
// adds what these buildings need: massing parts at absolute LiDAR heights, a test for which edges of a part are
// outside walls, gabled roofs, round-headed windows with surrounds, columns.
//
// Heights: the USGS 2016 LiDAR roofs are absolute (metres above the terrain zero, the same zero as the game's
// heightAt), so parts take absolute roof heights and Y(abs) converts them to the kit's base-relative y.
import { makeKit } from './blue-back-kit.js';

export function makeCD(ctx) {
  const kit = makeKit(ctx), { THREE } = ctx, base = kit.base;
  const Y = abs => abs - base;                      // absolute height -> kit y (from building.base)

  const inside = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  // edges of ring r whose outside (0.6 m out from the middle) is not inside any of `others`: the walls you can see
  // (a wall shared with a taller part is skipped; pass only the parts that cover it)
  function outerEdges(r, others = []) {
    return kit.edges(r).map((e, i) => { e.i = i; return e; }).filter(e => {
      if (e.len < 0.3) return false;
      for (const t of [0.2, 0.5, 0.8]) { const [x, z] = e.at(e.len * t, 0.6); if (!others.some(o => inside(x, z, o))) return true; }
      return false;
    });
  }

  // a raw triangle list [x,y,z, ...] in kit space (y from base) as one painted part; faces wound either way are fixed
  // up to face `out` (a direction), if given
  function tris(P, col) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    return kit.add(g, col);
  }
  // a quad a-b-c-d (each [x,y,z]) facing toward `dir` ([x,y,z]); both windings are tried
  function quad(a, b, c, d, col, dir) {
    const n = cross(sub(b, a), sub(c, a));
    const flip = dir && (n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0);
    return tris(flip ? [...a, ...c, ...b, ...a, ...d, ...c] : [...a, ...b, ...c, ...a, ...c, ...d], col);
  }
  function tri(a, b, c, col, dir) {
    const n = cross(sub(b, a), sub(c, a));
    const flip = dir && (n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0);
    return tris(flip ? [...a, ...c, ...b] : [...a, ...b, ...c], col);
  }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  // A gabled roof over a rectangle given by a frame-like origin o=[x,z], unit u (along the ridge), v (across), length L
  // (along u), width W (across, centred), eave y0 and ridge y1 (kit y), overhang ov. Gable ends get wall triangles
  // (col wall) set back by `inset` so cornice returns can sit in front.
  function gable(o, u, v, L, W, y0, y1, roofCol, wallCol, ov = 0.4, ends = [true, true]) {
    const P = (a, b, y) => [o[0] + u[0] * a + v[0] * b, y, o[1] + u[1] * a + v[1] * b];
    const h = W / 2, slope = (y1 - y0) / h, yo = y0 - slope * ov;
    for (const sd of [-1, 1]) {
      quad(P(-ov, sd * (h + ov), yo), P(L + ov, sd * (h + ov), yo), P(L + ov, 0, y1), P(-ov, 0, y1), roofCol, [v[0] * sd, 1, v[1] * sd]);
      // underside of the overhang, so the eave reads from below
      quad(P(-ov, sd * (h + ov), yo - 0.12), P(L + ov, sd * (h + ov), yo - 0.12), P(L + ov, sd * h, y0 - 0.12), P(-ov, sd * h, y0 - 0.12), roofCol, [0, -1, 0]);
    }
    ends.forEach((on, k) => { if (!on) return; const a = k ? L : 0, s = k ? 1 : -1;
      tri(P(a, -h, y0), P(a, h, y0), P(a, 0, y1 - 0.05), wallCol, [u[0] * s, 0, u[1] * s]);
      // the roof's end thickness (verge), so the slope has an edge
      quad(P(a + s * ov, -(h + ov), yo), P(a + s * ov, 0, y1), P(a + s * ov, 0, y1 - 0.25), P(a + s * ov, -(h + ov), yo - 0.25), roofCol, [u[0] * s, 0, u[1] * s]);
      quad(P(a + s * ov, (h + ov), yo), P(a + s * ov, 0, y1), P(a + s * ov, 0, y1 - 0.25), P(a + s * ov, (h + ov), yo - 0.25), roofCol, [u[0] * s, 0, u[1] * s]);
    });
    return P;
  }

  // A round-headed window on edge frame E: glass arch, a white surround (a slightly larger arch just behind it),
  // a keystone, a sill, and glazing bars. c = centre s, w = width, y0 = sill, ys = springing line.
  function archWindow(E, c, w, y0, ys, { glass = '#3d4655', frame = '#efe9de', d = 0, bars = true, key = true, side = 0 } = {}) {
    E.arch(c, w + 0.5, y0 - 0.1, ys, d + 0.03, frame, 10);
    E.arch(c, w, y0, ys, d + 0.06, glass, 10);
    if (bars) {
      E.box(c - 0.04, c + 0.04, y0, ys + w / 2, d, d + 0.1, frame);
      E.box(c - w / 2, c + w / 2, ys - 0.04, ys + 0.04, d, d + 0.1, frame);
      for (const t of [0.33, 0.66]) E.box(c - w / 2, c + w / 2, y0 + (ys - y0) * t - 0.03, y0 + (ys - y0) * t + 0.03, d, d + 0.09, frame);
    }
    if (key) E.box(c - 0.22, c + 0.22, ys + w / 2 - 0.05, ys + w / 2 + 0.45, d, d + 0.16, frame);
    E.box(c - w / 2 - 0.35, c + w / 2 + 0.35, y0 - 0.25, y0 - 0.05, -0.1, d + 0.2, frame);
    if (side) for (const sd of [-1, 1]) {   // Palladian sidelights
      const sc = c + sd * (w / 2 + 0.25 + side / 2);
      E.plane(sc - side / 2, sc + side / 2, y0, ys, d + 0.06, glass);
      E.box(sc - side / 2 - 0.12, sc + side / 2 + 0.12, y0 - 0.1, ys + 0.1, d, d + 0.035, frame);
      E.box(sc - side / 2 - 0.15, sc + side / 2 + 0.15, ys, ys + 0.3, d, d + 0.14, frame);
    }
  }

  // a sash window with white frame, muntin cross and a flat head
  function sash(E, c, w, y0, y1, { glass = '#3d4655', frame = '#efe9de', d = 0, head = true } = {}) {
    E.box(c - w / 2 - 0.12, c + w / 2 + 0.12, y0 - 0.12, y1 + 0.12, d - 0.1, d + 0.04, frame);
    E.plane(c - w / 2, c + w / 2, y0, y1, d + 0.09, glass);   // (5 cm clear of the frame: 2 cm z-fought at town coordinates)
    E.box(c - 0.04, c + 0.04, y0, y1, d, d + 0.14, frame);
    E.box(c - w / 2, c + w / 2, (y0 + y1) / 2 - 0.05, (y0 + y1) / 2 + 0.05, d, d + 0.14, frame);
    E.box(c - w / 2 - 0.2, c + w / 2 + 0.2, y0 - 0.3, y0 - 0.1, -0.1, d + 0.18, frame);
    if (head) E.box(c - w / 2 - 0.25, c + w / 2 + 0.25, y1 + 0.1, y1 + 0.4, -0.1, d + 0.12, frame);
  }

  // a column with base and capital, standing at world (x, z) from y0 to y1
  function column(x, z, r, y0, y1, col, seg = 10) {
    kit.cyl(x, z, r * 1.35, r * 1.35, y0, y0 + 0.3, col, seg);
    kit.cyl(x, z, r, r * 0.88, y0 + 0.3, y1 - 0.35, col, seg);
    kit.cyl(x, z, r * 0.9, r * 1.3, y1 - 0.35, y1, col, seg);
  }

  return { ...kit, kit, THREE, base, Y, inside, outerEdges, tris, quad, tri, gable, archWindow, sash, column };
}
