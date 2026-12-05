// landmarks/center-f-kit.js: helpers for the Center "F" buildings (center-f-*.js): North Main Street north of Farmington
// Avenue (offices, 24 North Main, The Mews condos), the east end of Brace Road, the small rear buildings by the
// Farmington x Main corner, and the low commercial buildings on Farmington Avenue east toward Trout Brook Drive.
//
// Built on center-c-kit (makeCC: blue-back-kit edge frames + local frames turned to a building's own axes). Added here:
// - hipRects: a hipped roof over a footprint given as overlapping rectangles in a local frame. Every rectangle gets its
//   own hip at the same eave height and pitch, so where two overlap the upper envelope makes the valleys by itself
//   (depth test), and a cap height turns over-wide parts into a flat top.
// - eaves: a fascia board and a soffit under the overhang along every footprint edge.
// - storeys/windows on every footprint edge, skipping short jogs.
// Heights come from the USGS 2016 LiDAR (absolute metres above the terrain zero; C.Y(v) turns them into metres above
// building.base).
import { CC, makeCC, flatBlock, shopfront, punched, ribbon } from './center-c-kit.js';
export { CC, makeCC, flatBlock, shopfront, punched, ribbon };

export const CF = {
  brick: '#8e3f31',       // deep red brick (24 North Main, 2016)
  brickWarm: '#a8583f',
  brickBrown: '#7e4634',  // 1960s-70s brown-red brick offices
  brickTan: '#b99a76',    // buff / tan brick
  mews: '#80473a',        // The Mews (1978): dark red-brown brick
  castStone: '#ddd1b8',   // cast-stone bands, sills, copings
  white: '#f1ede4',
  clapWhite: '#ece7dc',
  clapGrey: '#c9c6bd',
  clapYellow: '#e3cf98',
  shutter: '#2c3230',
  roofShingle: '#5d5860', // grey-brown asphalt shingle
  roofBrown: '#5f4c46',   // brown asphalt shingle (The Mews)
  roofLight: '#8d8a88',   // pale grey shingle
  roofFlat: '#6f6a6e', membrane: '#c9c5bd',
  glass: '#3b4454', glassUp: '#526174', glassBand: '#33404f',
  dark: '#2c2b2f', bronze: '#4a3f36', sign: '#2d3b58',
};

export function makeCF(ctx) {
  const C = makeCC(ctx);
  const { kit } = C;

  // hipped roofs over rectangles [a0, a1, b0, b1] of local frame L: eave at yE (above base), pitch `slope` (rise/run),
  // flat top no higher than yMax, overhang o.
  C.hipRects = (L, rects, yE, yMax, slope, col, o = 0.45) => {
    for (const [a0, a1, b0, b1] of rects) {
      const half = Math.min(a1 - a0, b1 - b0) / 2;
      const y0 = yE - o * slope, y1 = Math.min(yMax, yE + slope * half);
      const inset = Math.min(half + o - 0.04, (y1 - y0) / slope);
      const r = [L.W(a0 - o, b0 - o), L.W(a1 + o, b0 - o), L.W(a1 + o, b1 + o), L.W(a0 - o, b1 + o)];
      kit.hip(r, y0, y1, inset, col);
    }
  };
  // fascia + soffit along every edge of a ring at eave height yE (above base), overhang o
  C.eaves = (ring, yE, o, col, soffit = col) => {
    for (const e of kit.edges(ring)) {
      if (e.len < 0.3) continue;
      e.box(-o, e.len + o, yE - 0.32, yE + 0.02, o - 0.08, o + 0.04, col);  // fascia
      e.box(-o, e.len + o, yE - 0.32, yE - 0.22, 0, o, soffit);             // soffit
    }
  };
  // window rows on every edge of a ring longer than minLen (dir: only edges facing that way more than `facing`)
  C.allWindows = (edges, rows, opt = {}, minLen = 3) => {
    for (const e of edges) if (e.len >= minLen) punched(e, 0.7, e.len - 0.7, rows, opt);
  };
  // a 2D shape drawn on an edge frame in (s, y), pushed out from the wall from d0 to d1 (arch heads, pediments)
  const THREE = ctx.THREE;
  C.onWall = (E, pts, d0, d1, col) => {
    const sh = new THREE.Shape(pts.map(([s, y]) => new THREE.Vector2(-s, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: d1 - d0, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, d0);
    const B = new THREE.Matrix4().makeBasis(new THREE.Vector3(-E.ux, 0, -E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(E.nx, 0, E.nz)).setPosition(E.ax, 0, E.az);
    return kit.add(g.applyMatrix4(B), col);
  };
  // round-headed solid: c centre, w width, from y0 to springing ys, then a half circle
  C.archSolid = (E, c, w, y0, ys, d0, d1, col, seg = 8) => {
    const r = w / 2, pts = [[c - r, y0], [c + r, y0], [c + r, ys]];
    for (let i = 1; i < seg; i++) { const a = (i / seg) * Math.PI; pts.push([c + Math.cos(a) * r, ys + Math.sin(a) * r]); }
    pts.push([c - r, ys]);
    return C.onWall(E, pts, d0, d1, col);
  };
  // a ring arch (brick voussoirs / cast-stone archivolt) around a round head: inner radius r, thickness t
  C.archRing = (E, c, r, ys, t, d0, d1, col, seg = 8) => {
    const pts = [];
    for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI; pts.push([c + Math.cos(a) * (r + t), ys + Math.sin(a) * (r + t)]); }
    for (let i = seg; i >= 0; i--) { const a = (i / seg) * Math.PI; pts.push([c + Math.cos(a) * r, ys + Math.sin(a) * r]); }
    return C.onWall(E, pts, d0, d1, col);
  };
  C.pediment = (E, s0, s1, y, h, d0, d1, col) => C.onWall(E, [[s0, y], [s1, y], [(s0 + s1) / 2, y + h]], d0, d1, col);
  // a column with square base and cap standing at world (x, z)
  C.column = (x, z, r, y0, y1, col, seg = 10) => {
    kit.box(x, y0, z, r * 2.6, 0.3, r * 2.6, col);
    kit.cyl(x, z, r, r * 0.88, y0 + 0.3, y1 - 0.35, col, seg);
    kit.box(x, y1 - 0.35, z, r * 2.5, 0.35, r * 2.5, col);
  };
  return C;
}

// ground (above base) at the middle of an edge, 1.5 m out
export function edgeGround(C, e, heightAt) { const m = e.at(e.len / 2, 1.5); return heightAt(m[0], m[1]) - C.base; }

// A door with a cast-stone surround and a small flat canopy: centre s, width w, on ground g
export function door(E, s, g, { w = 1.8, h = 2.6, col = '#3a2f2a', trim = CF.white, canopy = null } = {}) {
  E.box(s - w / 2 - 0.25, s + w / 2 + 0.25, g, g + h + 0.3, -0.1, 0.1, trim);
  E.plane(s - w / 2, s + w / 2, g, g + h, 0.12, col);
  if (canopy) E.box(s - w / 2 - 0.6, s + w / 2 + 0.6, g + h + 0.35, g + h + 0.55, -0.1, 1.4, canopy);
}

// Shutters beside punched windows (colonial houses): same bay maths as punched()
export function shutters(E, s0, s1, rows, { bay = 3.2, w = 1.2, col = CF.shutter } = {}) {
  E.bays(s0, s1, bay, c => {
    for (const [y0, y1] of rows) {
      E.box(c - w / 2 - 0.55, c - w / 2 - 0.1, y0, y1, 0, 0.09, col);
      E.box(c + w / 2 + 0.1, c + w / 2 + 0.55, y0, y1, 0, 0.09, col);
    }
  });
}
