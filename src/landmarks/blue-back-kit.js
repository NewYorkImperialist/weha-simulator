// landmarks/blue-back-kit.js: shared modelling kit for the Blue Back Square blocks (blue-back-*.js).
//
// A builder makes a kit, walks the footprint's edges and dresses each one as a facade (storefronts, window rows,
// piers, bands, cornices), then calls kit.mesh() for ONE merged mesh on the shared material. Geometry is built in
// world x/z with y measured from building.base; the mesh is lifted to the base at the end.
//
// Edge frames: kit.edges() gives one frame per footprint edge, oriented so the outward normal is known. In a frame,
// s runs along the edge from its first corner (0..len), y is height above the base and d is distance out from the
// wall face (negative = into the wall). Everything proud of the wall sits at d > 0.02 so nothing z-fights.

// Colours researched from the photos (painterly flat colour: the sun tint warms them, shade cools them).
export const BB = {
  brick: '#a6543c',     // orange-red brick (Barnes & Noble block, residences)
  brickDark: '#5f2b28', // maroon brick (office block on Isham Rd south)
  buff: '#d9ccb4',      // buff / tan brick and cast stone (Cheesecake corner tower, B&N west bay)
  stone: '#e8dcc2',     // cast-stone base courses, cornices, window surrounds
  stucco: '#f1ece2',    // white smooth render (Crate & Barrel corner)
  glass: '#3d4452',     // shop and office glass
  glassUp: '#56657a',   // upper-floor glass, catches a little more sky
  frame: '#e9e4da',     // white window frames and muntins
  dark: '#2f2d31',      // black awnings, railings, metal canopies
  sign: '#2d3b58',      // navy sign boards (text-free)
  roof: '#6f6a6e',      // flat roofs
  slate: '#6b6770',     // hipped slate roofs and mansards
  clap: '#8ea3b4',      // pale blue clapboard shopfronts (residences)
  awnGreen: '#3f5a4a', awnRed: '#8a3a32', awnTan: '#a08c6e',
};

export function makeKit({ THREE, building, heightAt, paint, mergeGeometries, material }) {
  const parts = [], base = building.base;
  const ring = building.rings[0];
  // outward normal = (dz, -dx) for positive signed area (the browser's convention); flip if the ring runs the other way
  let A = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; A += p[0] * q[1] - q[0] * p[1]; }
  const sgn = A >= 0 ? 1 : -1;
  // lowest ground along the outline, so plinths reach below every slope
  let low = Infinity;
  for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length];
    for (let k = 0; k < 4; k++) low = Math.min(low, heightAt(p[0] + (q[0] - p[0]) * k / 4, p[1] + (q[1] - p[1]) * k / 4)); }
  const foot = Math.min(-0.4, low - base - 0.5);

  const M = new THREE.Matrix4();
  const add = (geo, col) => { parts.push(paint(geo.index ? geo.toNonIndexed() : geo, col)); return geo; };

  function frame(ax, az, bx, bz, side = sgn) {
    const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len, nx = side * uz, nz = -side * ux;
    // basis: local x = -u (so the basis stays right-handed with local z = outward), y up, z = n
    const B = new THREE.Matrix4().makeBasis(new THREE.Vector3(-ux, 0, -uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 0, nz)).setPosition(ax, 0, az);
    const place = (geo, s, y, d) => geo.translate(-s, y, d).applyMatrix4(B);
    const E = {
      ax, az, bx, bz, len, ux, uz, nx, nz,
      at: (s, d = 0) => [ax + ux * s + nx * d, az + uz * s + nz * d],
      // box spanning s0..s1 along, y0..y1 up, d0..d1 out; tilt rotates it about its own long axis (awnings)
      box(s0, s1, y0, y1, d0, d1, col, tilt = 0) {
        const g = new THREE.BoxGeometry(Math.abs(s1 - s0), y1 - y0, d1 - d0);
        if (tilt) g.translate(0, 0, (d1 - d0) / 2).rotateX(tilt).translate(0, 0, -(d1 - d0) / 2);
        return add(place(g, (s0 + s1) / 2, (y0 + y1) / 2, (d0 + d1) / 2), col);
      },
      // a flat panel facing out (glass, sign boards): 2 triangles
      plane(s0, s1, y0, y1, d, col) { return add(place(new THREE.PlaneGeometry(Math.abs(s1 - s0), y1 - y0), (s0 + s1) / 2, (y0 + y1) / 2, d), col); },
      // a round-headed panel: rectangle y0..ySpring topped by a half circle
      arch(sc, w, y0, ySpring, d, col, seg = 8) {
        const r = w / 2, sh = new THREE.Shape(); sh.moveTo(-r, 0); sh.lineTo(r, 0); sh.lineTo(r, ySpring - y0);
        for (let i = 1; i < seg; i++) { const a = (i / seg) * Math.PI; sh.lineTo(Math.cos(a) * r, ySpring - y0 + Math.sin(a) * r); }
        sh.lineTo(-r, ySpring - y0); sh.closePath();
        return add(place(new THREE.ShapeGeometry(sh, 1), sc, y0, d), col);
      },
      // a band along the whole edge, run past both corners by `over` so neighbouring bands close the corner
      band(y0, y1, d, col, over = d) { return E.box(-over, len + over, y0, y1, -0.3, d, col); },
      // evenly spaced bays between s0 and s1 of roughly width w: calls fn(c, bw, i, n) with centre and real width
      bays(s0, s1, w, fn) { const n = Math.max(1, Math.round((s1 - s0) / w)), bw = (s1 - s0) / n; for (let i = 0; i < n; i++) fn(s0 + bw * (i + 0.5), bw, i, n); },
    };
    return E;
  }
  // one frame per edge of a ring (the footprint by default), each with its outward normal
  const edges = (r = ring) => {
    let a2 = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a2 += p[0] * q[1] - q[0] * p[1]; }
    return r.map((p, i) => { const q = r[(i + 1) % r.length]; return frame(p[0], p[1], q[0], q[1], a2 >= 0 ? 1 : -1); });
  };

  // the footprint (or any ring of [x, z]) extruded from y0 to y1, optionally inset; flat cap on top
  // move each vertex inward along its corner bisector (fine for these mostly orthogonal outlines)
  function insetRing(r, inset) {
    if (!inset) return r;
    let a2 = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a2 += p[0] * q[1] - q[0] * p[1]; }
    const sg = a2 >= 0 ? 1 : -1;
    // neighbours skip repeated points (tile rings repeat their first point at the end): a zero-length edge has no normal,
    // and the corner clamp then pushed that vertex ~3x the inset, so roofs and insets leaned at the ring's start
    const n = r.length, same = (p, q) => Math.abs(p[0] - q[0]) < 1e-3 && Math.abs(p[1] - q[1]) < 1e-3;
    return r.map((p, i) => {
      let j = 1; while (j < n - 1 && same(r[(i + n - j) % n], p)) j++;
      let k = 1; while (k < n - 1 && same(r[(i + k) % n], p)) k++;
      const a = r[(i + n - j) % n], b = r[(i + k) % n];
      const n1 = norm2(sg * (p[1] - a[1]), -sg * (p[0] - a[0])), n2 = norm2(sg * (b[1] - p[1]), -sg * (b[0] - p[0]));
      const m = norm2(n1[0] + n2[0], n1[1] + n2[1]), c = Math.max(0.35, m[0] * n1[0] + m[1] * n1[1]);
      return [p[0] - m[0] * inset / c, p[1] - m[1] * inset / c];
    });
  }
  function shapeOf(r, inset = 0) { return new THREE.Shape(insetRing(r, inset).map(p => new THREE.Vector2(p[0], -p[1]))); }
  // a hipped / mansard roof: sloped faces from ring r at y0 up to r inset by `inset` at y1, flat cap on top
  function hip(r, y0, y1, inset, col, capCol = col) {
    const q = insetRing(r, inset), P = [];
    let a2 = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length]; a2 += p[0] * n[1] - n[0] * p[1]; }
    for (let i = 0; i < r.length; i++) {
      const j = (i + 1) % r.length, A = [r[i][0], y0, r[i][1]], B2 = [r[j][0], y0, r[j][1]], C2 = [q[j][0], y1, q[j][1]], D = [q[i][0], y1, q[i][1]];
      if (a2 >= 0) P.push(...A, ...C2, ...B2, ...A, ...D, ...C2); else P.push(...A, ...B2, ...C2, ...A, ...C2, ...D);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    // make sure the slopes face up and out: flip the winding if the first normal points down
    if (g.attributes.normal.getY(0) < 0) { for (let k = 0; k < P.length; k += 9) for (let c = 0; c < 3; c++) { const t = P[k + 3 + c]; P[k + 3 + c] = P[k + 6 + c]; P[k + 6 + c] = t; }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); }
    add(g, col);
    cap(q, y1, capCol);
  }
  const norm2 = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  function prism(r, y0, y1, col, inset = 0) {
    const g = new THREE.ExtrudeGeometry(shapeOf(r, inset), { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 });
    return add(g.rotateX(-Math.PI / 2).translate(0, y0, 0), col);
  }
  function cap(r, y, col, inset = 0) { return add(new THREE.ShapeGeometry(shapeOf(r, inset)).rotateX(-Math.PI / 2).translate(0, y, 0), col); }
  function box(x, y, z, w, h, d, col, ry = 0) { return add(new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y + h / 2, z), col); }
  function cyl(x, z, r0, r1, y0, y1, col, seg = 16, open = false, a0 = 0, al = Math.PI * 2) {
    return add(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg, 1, open, a0, al).translate(x, (y0 + y1) / 2, z), col);
  }

  function mesh() {
    const geo = mergeGeometries(parts.map(g => { if (g.attributes.uv) g.deleteAttribute('uv'); if (g.attributes.uv2) g.deleteAttribute('uv2'); return g; }));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, material);
    m.position.set(0, base, 0);
    return m;
  }
  return { parts, base, foot, ring, sgn, frame, edges, prism, cap, box, cyl, hip, insetRing, add, mesh, M };
}

// ---- facade vocabulary shared by the blocks ------------------------------------------------------------------------

// A shopfront run: cast-stone piers between dark glass, a sign band, optional awnings. h = storey height.
export function storefront(E, s0, s1, { h = 5, bay = 6, pier = BB.stone, glass = BB.glass, sign = BB.sign, signEvery = 2,
  awning = null, awnEvery = 1, plinth = BB.stone, foot = -0.6 } = {}) {
  E.box(s0, s1, foot, 0.45, -0.3, 0.1, plinth);                               // base course
  E.bays(s0, s1, bay, (c, bw, i) => {
    const gw = bw - 0.9;
    E.plane(c - gw / 2, c + gw / 2, 0.45, h - 1.3, 0.04, glass);             // shop window
    E.box(c - gw / 2, c + gw / 2, h - 1.3, h - 1.15, 0, 0.12, BB.dark);       // transom bar
    if (sign && i % signEvery === 0) E.box(c - gw * 0.35, c + gw * 0.35, h - 1.05, h - 0.35, 0, 0.14, sign); // text-free sign board
    if (awning && i % awnEvery === 0) {
      E.box(c - gw / 2, c + gw / 2, h - 1.45, h - 1.3, 0, 1.5, awning, 0.38);  // sloped awning
      E.box(c - gw / 2, c + gw / 2, h - 2.05, h - 1.55, 1.34, 1.42, awning);  // valance
    }
  });
  const n = Math.max(1, Math.round((s1 - s0) / bay)), bw = (s1 - s0) / n;
  for (let i = 0; i <= n; i++) { const s = s0 + bw * i; E.box(s - 0.45, s + 0.45, 0.45, h, -0.2, 0.28, pier); }
  E.box(s0 - 0.1, s1 + 0.1, h - 0.15, h + 0.45, -0.3, 0.32, pier);           // string course over the shops
}

// Punched windows: one per bay per storey, with sill and head; storeys = [[y0, y1], ...] (glass extents).
export function windows(E, s0, s1, storeys, { bay = 3.4, w = 1.5, glass = BB.glassUp, frame = BB.frame, sill = BB.stone,
  head = BB.stone, mullion = true, skip = null, off = 0 } = {}) {
  const o = off; // wall face offset (windows on cladding that stands proud of the core)
  E.bays(s0, s1, bay, (c, bw, i, n) => {
    storeys.forEach(([y0, y1], k) => {
      if (skip && skip(i, k, n)) return;
      E.plane(c - w / 2, c + w / 2, y0, y1, o + 0.03, glass);
      E.box(c - w / 2 - 0.12, c + w / 2 + 0.12, y0 - 0.22, y0, -0.1, o + 0.14, sill);
      if (head) E.box(c - w / 2 - 0.12, c + w / 2 + 0.12, y1, y1 + 0.32, -0.1, o + 0.1, head);
      if (mullion) { E.box(c - 0.05, c + 0.05, y0, y1, 0, o + 0.07, frame); E.box(c - w / 2, c + w / 2, y0 + (y1 - y0) * 0.62, y0 + (y1 - y0) * 0.62 + 0.09, 0, o + 0.07, frame); }
    });
  });
}

// Brick piers proud of the wall at each bay line (gives the vertical rhythm of the office blocks).
export function piers(E, s0, s1, bay, y0, y1, col, w = 0.7, d = 0.18) {
  const n = Math.max(1, Math.round((s1 - s0) / bay)), bw = (s1 - s0) / n;
  for (let i = 0; i <= n; i++) { const s = s0 + bw * i; E.box(s - w / 2, s + w / 2, y0, y1, -0.2, d, col); }
}

// A classical cornice: frieze, projecting crown and a thin cap, run past the corners so neighbours meet.
export function cornice(E, y, { col = BB.stone, proj = 0.7, frieze = 0.9, s0 = null, s1 = null } = {}) {
  const a = s0 ?? -proj, b = s1 ?? E.len + proj;
  E.box(a + (s0 === null ? proj * 0.6 : 0), b - (s1 === null ? proj * 0.6 : 0), y - frieze, y, -0.3, 0.2, col);
  E.box(a, b, y, y + 0.45, -0.3, proj, col);
  E.box(a + 0.1, b - 0.1, y + 0.45, y + 0.6, -0.3, proj * 0.6, col);
}
