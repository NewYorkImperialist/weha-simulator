// landmarks/center-d-town-center.js: Town Center, 29 South Main Street (OSM w31032592), the four-storey office and
// retail building (built 1990, ~180,000 sq ft) on the west side of South Main facing the library and the Webster statue.
// Tenants on OSM: Keller Williams, TD Ameritrade, Fidelity Investments; shops along the ground floor.
//
// From photos (we-ha.com 2021 "Town Center building evacuated" street photo; LoopNet listing photos via Bing: an aerial
// from over the library plaza, a ground view of the entrance, two drone views): red brick with cream cast-stone bands.
// Ground floor: glass shopfronts under black standing-seam awnings (green at the south corner), a cream band above.
// Floors two and three: paired dark windows between brick piers, cream blocks at the pier heads, a few small arched
// windows. Top floor: a continuous ribbon window under a cream parapet. On South Main a cream stone entrance pavilion
// with a full-height round-arched glass window rises above the parapet; two freestanding bronze-coloured arches with
// a clock stand on the sidewalk in front of it. White roof.
// LiDAR (2016): roof 14.0 m over the whole footprint (ground ~0.1), parapet 14.1-14.3, two penthouses at 16.3 m.
//
// Signs from Google Street View, Sep 2024 (visual reference only, never a texture): gold "Town Center" letters on the
// entrance awning, BANK OF AMERICA across the cream band south of the entrance.
import { makeCD } from './center-d-kit.js';
import { shopKit } from './center-j-kit.js';
import { storefront } from './blue-back-kit.js';

const BRICK = '#97503d', CREAM = '#e4dccb', GLASS = '#323b48', GLASS2 = '#465263', DARK = '#26272b', ROOF = '#d9d6cf',
  BRONZE = '#b49a6a', GREEN = '#2f5a44';

export default function townCenter(ctx) {
  const K = makeCD(ctx), { Y, foot, ring } = K;
  const J = shopKit(K, ctx);
  const g = 0.1, yR = Y(14.0), GF = Y(g + 4.4), F2 = Y(g + 5.5), F3 = Y(g + 8.8), F4 = Y(g + 11.4), yP = Y(14.3);
  K.prism(ring, foot, yR, BRICK); K.cap(ring, yR + 0.02, ROOF, 0.5);
  const E = K.edges(ring);
  // the street (east) faces get shops; the long one carries the arched entrance
  const entrance = E.filter(e => e.nx > 0.9).reduce((a, e) => (e.len > a.len ? e : a));
  for (const e of E) {
    if (e.len < 1.5) { e.box(-0.1, e.len + 0.1, foot, yP + 0.2, -0.2, 0.3, CREAM); continue; }
    const shops = e.nx > 0.6 || (e.nz < -0.9 && e.len > 30) || (e.nz > 0.9 && e.len > 20);
    const skip = e === entrance ? [20.5 - 4.6, 20.5 + 4.6] : null;
    const runs = skip ? [[0, skip[0]], [skip[1], e.len]] : [[0, e.len]];
    for (const [a, b] of runs) {
      if (b - a < 2) continue;
      if (shops) storefront(e, a + 0.2, b - 0.2, { h: GF - Y(g), bay: 6.4, pier: BRICK, plinth: CREAM, sign: null, glass: GLASS, foot,
        awning: (e.nz > 0.9 || (e === entrance && a > 0)) ? GREEN : DARK, awnEvery: 1 });
      else { e.box(a, b, foot, Y(g + 0.4), -0.2, 0.08, CREAM); e.bays(a + 1, b - 1, 6.4, c => e.plane(c - 1.5, c + 1.5, Y(g + 1.0), Y(g + 3.2), 0.03, GLASS)); }
    }
    // cream band over the ground floor, the brick office floors, the top-floor ribbon and the parapet
    e.box(-0.15, e.len + 0.15, GF, GF + 0.9, -0.3, 0.2, CREAM);
    for (const [a, b] of runs) {
      if (b - a < 2) continue;
      e.bays(a + 0.4, b - 0.4, 6.4, (c, bw, i) => {
        for (const [y0, y1] of [[F2, F2 + 2.1], [F3, F3 + 2.1]]) {
          const arched = (i % 5 === 2) && y0 === F2;
          if (arched) K.archWindow(e, c, 1.7, y0 - 0.1, y0 + 1.5, { glass: GLASS2, frame: CREAM, bars: false });
          else for (const sd of [-1, 1]) e.plane(c + sd * 1.35 - 1.1, c + sd * 1.35 + 1.1, y0, y1, 0.03, GLASS2);
          if (!arched) e.box(c - 0.06, c + 0.06, y0, y1, 0, 0.05, DARK);
          e.box(c - 2.55, c + 2.55, y0 - 0.25, y0, -0.1, 0.1, CREAM);             // sill band
        }
      });
      // pier heads: cream blocks at each bay line, at both floor lines
      const n = Math.max(1, Math.round((b - a - 0.8) / 6.4)), bw = (b - a - 0.8) / n;
      for (let i = 0; i <= n; i++) { const s = a + 0.4 + bw * i; for (const y of [F2 + 1.4, F3 + 1.4]) e.box(s - 0.55, s + 0.55, y, y + 0.75, -0.1, 0.16, CREAM); e.box(s - 0.5, s + 0.5, GF + 0.9, F4 - 0.35, -0.1, 0.1, BRICK); }
    }
    // the top floor: cream spandrel, ribbon glass with mullions, parapet with a coping
    e.box(-0.15, e.len + 0.15, F4 - 0.4, F4, -0.3, 0.18, CREAM);
    e.plane(0.3, e.len - 0.3, F4, F4 + 1.6, 0.03, GLASS2);
    for (let s = 1.6; s < e.len - 0.5; s += 1.6) e.box(s - 0.05, s + 0.05, F4, F4 + 1.6, 0, 0.06, '#5b5e63');
    e.box(-0.2, e.len + 0.2, F4 + 1.6, yP, -0.3, 0.2, CREAM);
    e.box(-0.35, e.len + 0.35, yP, yP + 0.2, -0.3, 0.35, CREAM);
  }

  // ---- the arched entrance pavilion on South Main, and the clock arches on the sidewalk
  {
    const e = entrance, c = 20.5, w = 9.0, top = Y(15.8);
    e.box(c - w / 2, c + w / 2, foot, top, -0.2, 0.7, CREAM);
    e.box(c - w / 2 - 0.2, c + w / 2 + 0.2, top, top + 0.35, -0.2, 0.9, CREAM);
    e.box(c - 2.0, c + 2.0, top + 0.35, top + 0.9, -0.2, 0.8, CREAM);           // stepped crown
    // the recessed arch: a deep cream reveal, then the dark gridded glass
    e.arch(c, 5.0, Y(g + 0.2), Y(g + 11.0), 0.72, '#cfc6b3', 10);
    e.arch(c, 4.3, Y(g + 0.2), Y(g + 11.0), 0.76, GLASS, 10);
    for (const t of [-1.45, 0, 1.45]) e.box(c + t - 0.06, c + t + 0.06, Y(g + 4.3), Y(g + 11.0) + Math.sqrt(Math.max(0, 2.15 ** 2 - t * t)) - 0.05, 0.72, 0.82, DARK);
    for (let y = Y(g + 4.3); y < Y(g + 12.8); y += 1.6) e.box(c - 2.15, c + 2.15, y, y + 0.1, 0.72, 0.82, DARK);
    e.box(c - 2.4, c + 2.4, Y(g + 3.6), Y(g + 3.75), 0.7, 1.9, DARK, 0.3);          // black awning over the doors
    e.box(c - 2.4, c + 2.4, Y(g + 3.0), Y(g + 3.6), 1.75, 1.85, DARK);
    J.text(e, c, Y(g + 3.1), 'TOWN CENTER', { h: 0.38, col: '#c9a45a', d: 1.91, w: 4.6 });
    J.text(entrance, 32, GF + 0.22, 'BANK OF AMERICA', { h: 0.46, col: '#1d2f6b', d: 0.26, w: 9 });
    // two bronze arches crossing, a clock hung where they meet (we-ha.com photo)
    const ac = e.at(c + 3.5, 6.0), ry = Math.atan2(e.ux, e.uz);
    const yb = ctx.heightAt(ac[0], ac[1]) - K.base;
    const arch = (cx, cz, rot, r, h) => {
      K.add(new K.THREE.TorusGeometry(r, 0.13, 5, 12, Math.PI).translate(0, h, 0).rotateY(rot).translate(cx, yb, cz), BRONZE);
      for (const sd of [-1, 1]) K.add(new K.THREE.BoxGeometry(0.24, h, 0.24).translate(sd * r, h / 2, 0).rotateY(rot).translate(cx, yb, cz), BRONZE);
    };
    arch(ac[0], ac[1], ry + Math.PI / 2 + 0.5, 1.7, 5.2);
    arch(ac[0] + e.ux * 1.2, ac[1] + e.uz * 1.2, ry + Math.PI / 2 - 0.5, 1.7, 4.6);
    K.add(new K.THREE.CylinderGeometry(0.55, 0.55, 0.22, 16).rotateX(Math.PI / 2).rotateY(ry + Math.PI / 2).translate(ac[0] + e.ux * 0.6, yb + 5.0, ac[1] + e.uz * 0.6), '#f1ece0');
    // the small directory arch
    const dc = e.at(c + 9.5, 5.0);
    arch(dc[0], dc[1], ry + Math.PI / 2, 0.75, 3.0);
    K.add(new K.THREE.BoxGeometry(1.3, 2.6, 0.12).rotateY(ry + Math.PI / 2).translate(dc[0], yb + 1.4, dc[1]), '#1f2a3d');
  }
  // penthouses (LiDAR 16.3 m) and rooftop units
  K.box(-58.5, yR, 131.5, 11, Y(16.3) - yR, 7, '#cfcac0');
  K.box(-65.5, yR, 198, 10, Y(16.3) - yR, 13, '#cfcac0');
  for (const [x, z] of [[-75, 125], [-58, 160], [-52, 180], [-88, 115], [-45, 112]]) K.box(x, yR, z, 3, 1.2, 2.2, '#a9a6a0');
  return K.mesh();
}
