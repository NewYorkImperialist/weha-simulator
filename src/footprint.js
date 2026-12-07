// footprint.js: shape helpers for building footprints (rings of [x, z] points in local metres), shared by
// buildings.js (roofs over the footprint) and house-lots.js (where a house's front, garage and driveway go).

// Outward wall normal of edge a->b (outer rings are counter-clockwise in x/z, holes the other way; fetch_campus.py
// orients them), so this points away from the solid for both.
export const outward = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [dz / L, 0, -dx / L]; };

// Minimum-area rectangle over the convex hull edges: [cx, cz, ux, uz (long axis), L, W].
export function obb(r) {
  let best = null;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.5) continue;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
    for (const p of r) { const s = p[0] * ux + p[1] * uz, t = -p[0] * uz + p[1] * ux; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
    if (!best || (s1 - s0) * (t1 - t0) < best.A) best = { A: (s1 - s0) * (t1 - t0), ux, uz, s: (s0 + s1) / 2, t: (t0 + t1) / 2, L: s1 - s0, W: t1 - t0 };
  }
  const { ux, uz, s, t } = best, cx = s * ux - t * uz, cz = s * uz + t * ux;
  return best.L >= best.W ? [cx, cz, ux, uz, best.L, best.W, best.A] : [cx, cz, -uz, ux, best.W, best.L, best.A];
}

// The two largest rectangles inside a non-rectangular footprint, in its minimum-area rectangle's frame (scanline
// fill of a grid of at most ~48 x 48 cells, then the largest rectangle under a histogram, twice). Each comes back in
// obb()'s format, so an L- or T-shaped house gets a main roof and a cross-gabled wing instead of a flat-topped box.
export function rectParts(outer, box, minA) {
  const [cx, cz, ux, uz, L0, W0] = box, c = Math.max(0.4, Math.max(L0, W0) / 48), nx = Math.ceil(L0 / c), ny = Math.ceil(W0 / c);
  const S = p => (p[0] - cx) * ux + (p[1] - cz) * uz, Tt = p => -(p[0] - cx) * uz + (p[1] - cz) * ux;
  const pts = outer.map(p => [S(p), Tt(p)]), occ = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) { // scanline: crossings of the row's centre line, filled pairwise
    const t = -W0 / 2 + (j + 0.5) * c, xs = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] > t) !== (b[1] > t)) xs.push(a[0] + (t - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort((x, y) => x - y);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const i0 = Math.ceil((xs[k] + L0 / 2) / c - 0.5), i1 = Math.floor((xs[k + 1] + L0 / 2) / c - 0.5);
      for (let i = Math.max(0, i0); i <= Math.min(nx - 1, i1); i++) occ[j * nx + i] = 1;
    }
  }
  const out = [], hgt = new Int32Array(nx);
  for (let pass = 0; pass < 2; pass++) {
    let best = null; hgt.fill(0);
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) hgt[i] = occ[j * nx + i] ? hgt[i] + 1 : 0;
      const st = [];
      for (let i = 0; i <= nx; i++) { // largest rectangle under the histogram (stack)
        const hh = i < nx ? hgt[i] : 0;
        while (st.length && hgt[st[st.length - 1]] >= hh) {
          const top = st.pop(), h = hgt[top], i0 = st.length ? st[st.length - 1] + 1 : 0, w = i - i0;
          if (h && (!best || w * h > best.a)) best = { a: w * h, i0, i1: i, j0: j - h + 1, j1: j + 1 };
        }
        st.push(i);
      }
    }
    if (!best || best.a * c * c < minA) break;
    const { i0, i1, j0, j1 } = best;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) occ[j * nx + i] = 0;
    const s = -L0 / 2 + (i0 + i1) / 2 * c, t = -W0 / 2 + (j0 + j1) / 2 * c, l = (i1 - i0) * c, w = (j1 - j0) * c;
    const px = cx + ux * s - uz * t, pz = cz + uz * s + ux * t;
    out.push(l >= w ? [px, pz, ux, uz, l, w, l * w] : [px, pz, -uz, ux, w, l, l * w]);
  }
  return out;
}

