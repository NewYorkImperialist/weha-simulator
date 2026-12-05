// landmarks/town-hall.js: West Hartford Town Hall, 50 South Main Street (OSM w88854468), plus the Noah Webster statue.
//
// What the photos show (see the report in the session that built this; Wikimedia Commons, 2008-2009):
// - The former Hall High School (1923-24), converted to the Town Hall in 2006. Red brick, four storeys of white-framed
//   paired sash windows, white belt course and cornice, flat roofs with a low parapet. No cupola: the domed cupola in
//   old postcards belongs to the 1938 Town Hall at 28 South Main, a different building.
// - South Main Street (west) side: a white temple-front portico on the north block, six giant columns on a flight of
//   steps, entablature lettered TOWN HALL AUDITORIUM and a pediment; three pedimented doors behind it; wide white
//   pilasters at the pavilion corners.
// - East (parking) side: the 2006 entrance link, a brick drum (the rotunda bulge in the footprint) with a limestone
//   frontispiece round a tall arched window, the WEST HARTFORD TOWN HALL sign band over the doors, four small square
//   windows above, two white cornice bands; two flagpoles in front.
// - The Noah Webster statue (Korczak Ziolkowski, Vermont marble, dedicated 1942) no longer stands at the Town Hall: since
//   the 2000s it is in the plaza south of the Noah Webster Library (20 South Main), facing west to South Main, in a low
//   two-tier stone circle. OSM node 4441084737. His right hand holds the gown at his chest; the left forearm reaches
//   forward with the hand down. The index finger that pointed down is gone (2025 photo): what is left is a loose fist
//   with one curled digit, so it is modelled without a pointing finger.
//
// One merged geometry, one draw call, the shared material.
export default function townHall({ THREE, building, heightAt, paint, mergeGeometries, material }) {
  const parts = [];
  const add = (g, col, m) => { g = g.index ? g.toNonIndexed() : g; if (g.attributes.uv) g.deleteAttribute('uv'); if (g.attributes.uv1) g.deleteAttribute('uv1'); if (m) g.applyMatrix4(m); parts.push(paint(g, col)); };
  const BRICK = '#9a4a3a', WHITE = '#efe8da', LIME = '#ddd0b4', GLASS = '#3b4656', DOOR = '#4a3a30', ROOF = '#55525a', STONE = '#b9ad9a', MARBLE = '#d9d3c8', PLINTH = '#bdb5a8', MULCH = '#5c3f30', POLE = '#3a3a3e';
  const y0 = building.base;

  // ---------- plan
  const near = (p, q, tol = 1.6) => Math.hypot(p[0] - q[0], p[1] - q[1]) < tol;
  let ring = [];
  const r0 = building.rings[0]; // [[x, z], ...] (a flat [x, z, x, z, ...] array is accepted too)
  if (Array.isArray(r0[0])) ring = r0.map(p => [p[0], p[1]]); else for (let i = 0; i < r0.length; i += 2) ring.push([r0[i], r0[i + 1]]);
  if (ring.length > 2 && near(ring[0], ring[ring.length - 1], 0.01)) ring.pop();
  const findV = q => ring.findIndex(p => near(p, q));
  const inside = (x, z, rg) => { let c = false; for (let i = 0, j = rg.length - 1; i < rg.length; j = i++) { const [xi, zi] = rg[i], [xj, zj] = rg[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  // A frame on the ground: origin (x, y, z), +X along the wall, +Y up, +Z out along the outward normal (nx, nz).
  const frame = (x, y, z, nx, nz) => new THREE.Matrix4().makeBasis(new THREE.Vector3(nz, 0, -nx), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 0, nz)).setPosition(x, y, z);
  const box = (w, h, d, x, y, z, col, m) => add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), col, m);
  const plane = (w, h, x, y, z, col, m) => add(new THREE.PlaneGeometry(w, h).translate(x, y + h / 2, z), col, m);

  // The portico (north block, South Main side): the footprint bump G-F is its column line. Pull those vertices back to
  // the wall behind so the extrusion leaves the portico open.
  const G = findV([1.8, 284.1]), F = findV([-2.6, 296.2]), E = findV([-0.1, 297.2]), D = findV([-1.8, 301.4]), H = findV([5.3, 285.2]);
  let portico = null;
  if (G >= 0 && F >= 0 && E >= 0 && D >= 0 && H >= 0) {
    const g = ring[G], f = ring[F], h = ring[H];
    const ax = f[0] - g[0], az = f[1] - g[1], L = Math.hypot(ax, az), ux = ax / L, uz = az / L;
    let nx = uz, nz = -ux; // outward: away from the footprint
    if (inside(g[0] + (f[0] - g[0]) / 2 + nx, g[1] + (f[1] - g[1]) / 2 + nz, ring)) { nx = -nx; nz = -nz; }
    const depth = (g[0] - h[0]) * nx + (g[1] - h[1]) * nz; // how far the column line stands out from the wall
    portico = { g, f, L, nx, nz, depth, ux, uz };
    const back = p => [p[0] - nx * depth, p[1] - nz * depth];
    const nr = [];
    // D sits about 1 m proud of the portico wall: put it on the wall line exactly; F and E go.
    const d = ring[D], t = (d[0] - g[0]) * ux + (d[1] - g[1]) * uz;
    ring.forEach((p, i) => {
      if (i === G) nr.push(back(g));
      else if (i === D) nr.push([g[0] - nx * depth + ux * t, g[1] - nz * depth + uz * t]);
      else if (i !== F && i !== E) nr.push(p);
    });
    ring = nr;
  }

  // The east drum: a circle through the footprint's rotunda vertices.
  const Lp = findV([39.6, 323.8]), Qp = findV([43.2, 333.7]), Tp = findV([33.9, 351.6]);
  let drum = null;
  if (Lp >= 0 && Qp >= 0 && Tp >= 0) {
    const [ax, az] = ring[Lp], [bx, bz] = ring[Qp], [cx, cz] = ring[Tp];
    const d = 2 * (ax * (bz - cz) + bx * (cz - az) + cx * (az - bz));
    const ux = ((ax * ax + az * az) * (bz - cz) + (bx * bx + bz * bz) * (cz - az) + (cx * cx + cz * cz) * (az - bz)) / d;
    const uz = ((ax * ax + az * az) * (cx - bx) + (bx * bx + bz * bz) * (ax - cx) + (cx * cx + cz * cz) * (bx - ax)) / d;
    const R = Math.hypot(ax - ux, az - uz);
    const p0 = Math.atan2(ax - ux, az - uz), p1 = Math.atan2(cx - ux, cz - uz);
    let len = p1 - p0; while (len > Math.PI) len -= 2 * Math.PI; while (len < -Math.PI) len += 2 * Math.PI;
    drum = { cx: ux, cz: uz, R, start: len > 0 ? p0 : p1, len: Math.abs(len) };
  }

  // ---------- heights (OSM h = 19 includes rooftop plant; four storeys over grade and a low parapet)
  const EAVE = Math.min(15.4, building.h * 0.82), TOP = EAVE + 1.0;
  const LEVELS = [0.7, 4.4, 8.1, 11.6]; // window sills
  const WIN_H = [1.9, 2.5, 2.5, 2.3];

  // ---------- walls: the footprint extruded, sunk 1.5 m so slopes never show a gap
  const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
  const walls = new THREE.ExtrudeGeometry(shape, { depth: TOP + 1.5, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y0 - 1.5, 0);
  add(walls, BRICK);
  const roof = new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y0 + TOP + 0.03, 0);
  add(roof, ROOF);

  // ---------- per-edge dressing: base course, belt course, cornice, parapet cap, windows, corner pilasters
  const onDrum = (p, q) => drum && [p, q].every(v => Math.abs(Math.hypot(v[0] - drum.cx, v[1] - drum.cz) - drum.R) < 2.2) && Math.hypot(p[0] - drum.cx, p[1] - drum.cz) < drum.R + 3;
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const p = ring[i], q = ring[(i + 1) % n];
    const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz);
    if (L < 0.8) continue;
    let nx = dz / L, nz = -dx / L;
    const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
    if (inside(mx + nx * 0.3, mz + nz * 0.3, ring)) { nx = -nx; nz = -nz; }
    const m = frame(mx, y0, mz, nx, nz);
    const drumEdge = onDrum(p, q);
    // bands (the drum gets its own curved bands)
    if (!drumEdge) {
      box(L + 0.3, 1.0, 0.16, 0, -0.6, 0.0, STONE, m);            // granite base course
      box(L + 0.2, 0.32, 0.14, 0, 3.25, 0.0, WHITE, m);           // belt course over the ground storey
      box(L + 0.2, 0.22, 0.12, 0, LEVELS[3] - 0.3, 0.0, WHITE, m); // sill band under the top floor
      box(L + 0.5, 0.55, 0.5, 0, EAVE - 0.2, 0.0, WHITE, m);      // cornice
      box(L + 0.3, 0.2, 0.36, 0, TOP - 0.12, 0.0, WHITE, m);      // parapet cap
    }
    if (drumEdge || L < 2.6) continue;
    // windows: paired sash, white frame with a mullion and meeting rail, dark glass
    const isPorticoWall = portico && Math.abs((mx - portico.g[0]) * portico.nx + (mz - portico.g[1]) * portico.nz + portico.depth) < 0.6 && Math.abs((mx - portico.g[0]) * portico.ux + (mz - portico.g[1]) * portico.uz - portico.L / 2) < portico.L / 2 + 1;
    if (isPorticoWall) continue; // dressed with the portico
    const bays = Math.max(1, Math.floor((L - 1.2) / 3.6));
    for (let b = 0; b < bays; b++) {
      const u = -L / 2 + (b + 0.5) * L / bays;
      const w = Math.min(2.1, L / bays - 0.9);
      LEVELS.forEach((s, k) => {
        const h = WIN_H[k];
        plane(w + 0.3, h + 0.3, u, s - 0.15, 0.08, WHITE, m);
        plane(w, h, u, s, 0.1, GLASS, m);
        plane(0.12, h, u, s, 0.12, WHITE, m);
        plane(w, 0.1, u, s + h * 0.52, 0.12, WHITE, m);
      });
    }
    // white corner pilasters at both ends of long walls (the pavilions in the photos)
    if (L > 8) for (const e of [-1, 1]) box(0.9, EAVE - 0.6, 0.14, e * (L / 2 - 0.45), 0.4, 0.02, WHITE, m);
  }

  // ---------- the portico on the South Main front
  if (portico) {
    const { g, f, L, nx, nz, depth, ux, uz } = portico;
    const mx = (g[0] + f[0]) / 2 - nx * depth, mz = (g[1] + f[1]) / 2 - nz * depth; // on the wall behind
    const m = frame(mx, y0, mz, nx, nz);
    // the porch stands about 1.5 m above the lawn in front of it (the lawn here is higher than the building's pad)
    const lawn = heightAt(mx + nx * (depth + 3), mz + nz * (depth + 3)) - y0;
    const W = L, D = depth, PODIUM = Math.max(1.6, lawn + 1.5), COLTOP = 12.0, ENT = 1.6;
    box(W + 0.4, PODIUM + 1.5, D, 0, -1.5, D / 2, STONE, m);                           // portico floor / podium
    const rise0 = Math.max(0.5, PODIUM - Math.max(0, lawn)), nSteps = Math.max(3, Math.round(rise0 / 0.18)), run = 0.34;
    for (let s = 0; s < nSteps; s++) {                                                // the flight of steps
      const h = PODIUM - s * (rise0 / nSteps);
      box(W - 2.4, h + 1.5, run, 0, -1.5, D + run / 2 + s * run, STONE, m);
    }
    for (const e of [-1, 1]) box(1.0, PODIUM + 1.7, nSteps * run + 0.2, e * (W / 2 - 0.7), -1.5, D + (nSteps * run + 0.2) / 2, STONE, m); // cheek walls
    // six columns with bases and capitals
    for (let c = 0; c < 6; c++) {
      const u = -W / 2 + 0.8 + c * (W - 1.6) / 5;
      add(new THREE.CylinderGeometry(0.42, 0.48, COLTOP - PODIUM - 0.9, 12, 1).translate(u, PODIUM + 0.4 + (COLTOP - PODIUM - 0.9) / 2, D - 0.6), WHITE, m);
      box(1.15, 0.4, 1.15, u, PODIUM, D - 0.6, WHITE, m);
      box(1.2, 0.5, 1.2, u, COLTOP - 0.5, D - 0.6, WHITE, m);
    }
    box(W + 0.5, ENT, D + 0.3, 0, COLTOP, D / 2 - 0.05, WHITE, m);                      // entablature (TOWN HALL AUDITORIUM)
    plane(W * 0.55, 0.32, 0, COLTOP + 0.55, D + 0.11, '#8f8a80', m);                 // the lettering, as a grey strip
    box(W + 0.8, 0.3, D + 0.6, 0, COLTOP + ENT, D / 2, WHITE, m);                      // cornice
    const rise = 2.7, tri = new THREE.Shape([new THREE.Vector2(-W / 2 - 0.4, 0), new THREE.Vector2(W / 2 + 0.4, 0), new THREE.Vector2(0, rise)]);
    add(new THREE.ExtrudeGeometry(tri, { depth: D + 0.5, bevelEnabled: false }).translate(0, COLTOP + ENT + 0.3, -0.2), WHITE, m); // pediment
    const tym = new THREE.Shape([new THREE.Vector2(-W / 2 + 0.5, 0), new THREE.Vector2(W / 2 - 0.5, 0), new THREE.Vector2(0, rise - 0.55)]);
    add(new THREE.ShapeGeometry(tym).translate(0, COLTOP + ENT + 0.45, D + 0.32), '#e2dbcc', m); // tympanum, a touch darker
    // the wall behind: ceiling, antae pilasters, three pedimented doors, windows above
    box(W, 0.3, D, 0, COLTOP - 0.3, D / 2, '#d8d0c0', m);
    for (const e of [-1, 1]) box(1.2, COLTOP - PODIUM, 0.2, e * (W / 2 - 0.6), PODIUM, 0.1, WHITE, m);
    for (let k = -1; k <= 1; k++) {
      const u = k * W * 0.3;
      plane(2.3, 3.6, u, PODIUM, 0.06, WHITE, m);
      plane(1.8, 3.2, u, PODIUM, 0.08, '#f4efe4', m);
      box(2.7, 0.35, 0.3, u, PODIUM + 3.7, 0.15, WHITE, m);
      plane(1.7, 1.4, u, PODIUM + 4.25, 0.08, GLASS, m);                              // transom
      for (const s of [8.1]) { plane(2.0, 2.6, u, s, 0.06, WHITE, m); plane(1.7, 2.3, u, s + 0.15, 0.08, GLASS, m); }
    }
  }

  // ---------- the east drum (2006 entrance link)
  if (drum) {
    const { cx, cz, R, start, len } = drum, top = EAVE + 0.8;
    const seg = 18;
    const cyl = (r, h, y, col) => add(new THREE.CylinderGeometry(r, r, h, seg, 1, true, start, len).translate(cx, y0 + y + h / 2, cz), col);
    cyl(R + 0.05, top + 1.5, -1.5, BRICK);
    cyl(R + 0.2, 1.1, -0.6, STONE);
    cyl(R + 0.35, 0.6, top - 0.6, WHITE);
    cyl(R + 0.25, 0.4, top - 2.4, WHITE);
    cyl(R + 0.2, 0.25, top, WHITE);
    add(new THREE.CircleGeometry(R + 0.05, seg, start - Math.PI / 2, len).rotateX(-Math.PI / 2).translate(cx, y0 + top + 0.01, cz), ROOF);
    // frontispiece on the middle of the arc
    const mid = start + len / 2, nx = Math.sin(mid), nz = Math.cos(mid);
    const halfW = 3.6, sag = R - Math.sqrt(Math.max(0, R * R - halfW * halfW));
    const m = frame(cx + nx * (R - 0.05), y0, cz + nz * (R - 0.05), nx, nz);
    const archShape = (w, spring, r, y) => { const s = new THREE.Shape(); s.moveTo(-w / 2, y); s.lineTo(w / 2, y); s.lineTo(w / 2, spring); for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; s.lineTo(Math.cos(a) * r, spring + Math.sin(a) * r); } s.lineTo(-w / 2, spring); s.closePath(); return s; };
    add(new THREE.ExtrudeGeometry(archShape(7.2, 8.4, 3.6, -0.5), { depth: sag + 0.35, bevelEnabled: false, curveSegments: 1 }), LIME, m);
    add(new THREE.ShapeGeometry(archShape(4.6, 8.5, 2.3, 4.0)).translate(0, 0, sag + 0.37), GLASS, m); // the big arched window
    for (let k = -2; k <= 2; k++) plane(0.12, 6.6, k * 0.95, 4.0, sag + 0.39, '#2c333e', m); // its mullions
    plane(4.6, 0.12, 0, 7.2, sag + 0.39, '#2c333e', m);
    box(5.8, 0.75, 0.25, 0, 3.15, sag + 0.35, LIME, m);                                   // sign band
    plane(3.8, 0.3, 0, 3.38, sag + 0.61, '#6d665c', m);                                    // WEST HARTFORD TOWN HALL
    plane(4.4, 2.9, 0, 0.15, sag + 0.37, GLASS, m);                                         // entrance doors
    for (let k = -2; k <= 2; k++) plane(0.1, 2.9, k * 1.1, 0.15, sag + 0.39, '#2c333e', m);
    box(4.8, 0.3, 2.0, 0, -0.1, sag + 1.2, STONE, m);                                       // entry step
    // four small square windows above the frontispiece, on the curve
    for (let k = -1.5; k <= 1.5; k++) {
      const a = mid + k * 1.25 / R, ex = Math.sin(a), ez = Math.cos(a);
      const mw = frame(cx + ex * (R + 0.05), y0, cz + ez * (R + 0.05), ex, ez);
      plane(1.15, 1.0, 0, 13.0, 0.04, WHITE, mw); plane(0.9, 0.8, 0, 13.1, 0.06, GLASS, mw);
    }
    // two flagpoles in the forecourt
    for (const e of [-1, 1]) {
      const fx = cx + nx * (R + 9) + nz * e * 5.5, fz = cz + nz * (R + 9) - nx * e * 5.5, fy = heightAt(fx, fz);
      add(new THREE.CylinderGeometry(0.07, 0.12, 21, 6).translate(fx, fy - 0.5 + 10.5, fz), POLE);
      add(new THREE.SphereGeometry(0.16, 6, 4).translate(fx, fy + 20.2, fz), '#d8b860');
      const flag = new THREE.BoxGeometry(0.05, 1.5, 2.4).translate(0, 0, 1.25);
      add(flag, e < 0 ? '#b8403a' : '#3c5c9a', new THREE.Matrix4().makeRotationY(Math.atan2(-nx, -nz) + 0.6).setPosition(fx, fy + 18.4, fz));
    }
  }

  // ---------- the Noah Webster statue, in the library plaza (OSM node 4441084737 -> local x 17.4, z 122.6)
  {
    const sx = 17.4, sz = 122.6, gy = heightAt(sx, sz);
    const face = Math.atan2(-0.986, 0.165); // faces west, a little south, toward South Main
    const m = new THREE.Matrix4().makeRotationY(face).setPosition(sx, gy, sz);
    const T = (g, col) => add(g, col, m);
    // the two-tier stone circle (16 ft across, 2 ft high) with mulch inside
    T(new THREE.CylinderGeometry(2.45, 2.5, 0.75, 20).translate(0, -0.35 + 0.375 - 0.35, 0), PLINTH);
    T(new THREE.CylinderGeometry(2.05, 2.1, 0.3, 20).translate(0, 0.17, 0), '#cdc6b9');
    T(new THREE.CylinderGeometry(1.85, 1.85, 0.06, 20).translate(0, 0.3, 0), MULCH);
    const Y = 0.33; // statue foot level
    T(new THREE.BoxGeometry(1.5, 0.12, 1.1).translate(0, Y + 0.06, 0.05), MARBLE);
    // gown: a lathe, flattened front-to-back, broad at the hem and shoulders
    const prof = [[0.0, 0], [0.66, 0], [0.62, 0.5], [0.54, 1.3], [0.5, 2.1], [0.55, 2.75], [0.5, 2.95], [0.26, 3.12], [0.0, 3.14]].map(([r, y]) => new THREE.Vector2(r, y));
    T(new THREE.LatheGeometry(prof, 14).scale(1, 1, 0.72).translate(0, Y + 0.12, 0), MARBLE);
    T(new THREE.TorusGeometry(0.29, 0.1, 6, 12).rotateX(Math.PI / 2).scale(1, 1, 0.85).translate(0, Y + 3.12, -0.02), MARBLE); // hood / collar
    T(new THREE.CylinderGeometry(0.13, 0.15, 0.25, 8).translate(0, Y + 3.25, 0), MARBLE);                 // neck
    T(new THREE.SphereGeometry(0.25, 12, 9).scale(0.92, 1.18, 1.0).translate(0, Y + 3.55, 0.02), MARBLE);  // head
    T(new THREE.SphereGeometry(0.26, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55).scale(0.95, 1.1, 1.05).translate(0, Y + 3.6, -0.03), '#ddd6c9'); // swept hair
    // a bone from a to b, as a tapered cylinder
    const limb = (a, b, r0, r1, col = MARBLE, sides = 8) => {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), L = d.length();
      const g = new THREE.CylinderGeometry(r1, r0, L, sides, 1).translate(0, L / 2, 0);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...a);
      T(g, col);
    };
    // right arm (his right is -x here): upper arm down, forearm up across to the chest, the hand gripping the gown
    limb([-0.5, Y + 2.85, 0], [-0.56, Y + 2.05, 0.12], 0.17, 0.15);
    limb([-0.56, Y + 2.05, 0.12], [-0.2, Y + 2.48, 0.4], 0.14, 0.11);
    limb([-0.64, Y + 1.45, 0.12], [-0.55, Y + 2.35, 0.14], 0.36, 0.2, MARBLE, 10);    // the great bell sleeve hanging below
    T(new THREE.SphereGeometry(0.12, 8, 6).scale(1, 1.25, 0.8).translate(-0.15, Y + 2.56, 0.42), MARBLE); // hand at the chest
    T(new THREE.TorusGeometry(0.11, 0.04, 5, 10).rotateY(0.9).translate(-0.26, Y + 2.43, 0.38), '#dcd4c6'); // lace cuff
    // left arm (+x): upper arm down, forearm reaching forward and down, the bell sleeve hanging open beneath it
    limb([0.5, Y + 2.85, 0], [0.6, Y + 2.0, 0.06], 0.17, 0.15);
    limb([0.6, Y + 2.0, 0.06], [0.64, Y + 1.7, 0.66], 0.14, 0.11);
    limb([0.63, Y + 1.0, 0.18], [0.61, Y + 2.15, 0.12], 0.34, 0.19, MARBLE, 10);
    T(new THREE.TorusGeometry(0.11, 0.045, 5, 10).rotateX(-0.5).translate(0.64, Y + 1.7, 0.66), '#cfc8bb');   // lace cuff
    T(new THREE.ConeGeometry(0.1, 0.28, 7).rotateX(Math.PI).translate(0.64, Y + 1.5, 0.66), '#cfc8bb');     // lace hanging below the wrist
    // the left hand as it is now (2025 photo): a loose fist, palm in, one digit curled down over the front, and only a
    // flat broken stub where the index finger used to point at the ground. No finger.
    T(new THREE.SphereGeometry(0.13, 8, 6).scale(0.8, 1.05, 1.2).translate(0.65, Y + 1.62, 0.8), '#c8c0b3');   // fist, weathered grey like the photo
    limb([0.69, Y + 1.69, 0.9], [0.7, Y + 1.54, 0.95], 0.042, 0.036, '#bdb4a6');                            // curled digit
    limb([0.6, Y + 1.56, 0.86], [0.6, Y + 1.49, 0.88], 0.045, 0.04, '#f4f1ea', 6);                           // the stub, a fresh break
    // the big dictionary standing by his left foot, NOAH on the spine
    T(new THREE.BoxGeometry(0.42, 0.78, 0.62).rotateY(0.15).translate(0.62, Y + 0.12 + 0.39, 0.42), MARBLE);
    T(new THREE.BoxGeometry(0.44, 0.08, 0.64).translate(0.62, Y + 0.12 + 0.8, 0.42), '#dcd4c6');
    // toes of the shoes under the hem
    for (const e of [-1, 1]) T(new THREE.SphereGeometry(0.1, 6, 4).scale(1, 0.6, 1.6).translate(e * 0.2, Y + 0.12, 0.5), MARBLE);
  }

  const geo = mergeGeometries(parts);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}
