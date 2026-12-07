// bridges.js: grade-separating bridges (path field b, tools/town_roads.py) as decks in the air: the I-84 overpasses,
// the streets that cross over I-84, the busway bridge. roads.js leaves these paths out of the ground (so the road below,
// in its cut, runs on through); here each becomes one piece of geometry on the shared solidMaterial:
//   - a deck top in the street's asphalt grey with its lines painted on (edge lines; a double yellow centre line on a
//     two-way road; on a one-way road yellow left / white right edges and dashed lines between its l lanes),
//   - a concrete barrier along each edge, a girder fascia 1.2 m deep down each side and the soffit under it,
//   - a pier wall each side of every road that passes underneath (skipped where it would stand in a road).
// Height along the deck: a straight line between the ground at its two ends (the abutments: on the town route the 1 m
// DEM patches of tools/town_terrain_detail.py put the real embankments and cuts there), lifted where needed so the top
// clears every road below by CLEAR m (full lift over the road and PAD m either side, easing to none at the ends), and
// never below the ground under it. deckAt(x, z) gives the deck top over a point (null off every deck), for the player.
import * as THREE from 'three';

const CLEAR = 5.8, PAD = 3, GIRDER = 1.2, STEP = 3;
const COL = { deck: '#5e5e62', barrier: '#b3aea4', fascia: '#9a958c', soffit: '#6f6b66', pier: '#a8a39a', white: '#d2d0c8', yellow: '#cf8a1c' };
const LANE_W = 3.65;

const pts = f => { const o = []; for (let i = 0; i + 1 < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };
const cross = (a, b, c, d) => { // segment ab x cd: [t on ab, u on cd] or null
  const rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], den = rx * sz - rz * sx;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / den, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [t, u] : null;
};
const smooth = e => { const q = Math.min(Math.max(e, 0), 1); return q * q * (3 - 2 * q); };

// bridges: the path records to draw (each whole); paths: every road near them (to find what passes underneath)
export function buildBridges({ bridges, paths, heightAt, material }) {
  const P = [], N = [], C = [], decks = [];
  const col = {}; for (const [k, v] of Object.entries(COL)) col[k] = new THREE.Color(v);
  // one flat quad a b c d (in order round it), facing the side the hint vector [x, y, z] points to
  const quad = (a, b, c, d, cl, hint) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    let order = [a, b, c, a, c, d];
    if (nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) { nx = -nx; ny = -ny; nz = -nz; order = [a, c, b, a, d, c]; }
    for (const q of order) { P.push(q[0], q[1], q[2]); N.push(nx, ny, nz); C.push(cl.r, cl.g, cl.b); }
  };
  const UP = [0, 1, 0], DOWN = [0, -1, 0];
  const roadsBelow = paths.filter(p => p.k === 'road' && !p.b);
  for (const br of bridges) {
    const raw = pts(br.p); if (raw.length < 2) continue;
    // densify to STEP m, arc length s
    const V = [raw[0]], S = [0];
    for (let i = 1; i < raw.length; i++) {
      const [ax, az] = raw[i - 1], [bx, bz] = raw[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / STEP));
      for (let k = 1; k <= n; k++) { V.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); S.push(S[S.length - 1] + L / n); }
    }
    const len = S[S.length - 1]; if (len < 2) continue;
    const h0 = heightAt(...V[0]), h1 = heightAt(...V[V.length - 1]), base = s => h0 + (h1 - h0) * s / len;
    // roads passing underneath: where they cross, how wide, their ground
    const under = [];
    for (const r of roadsBelow) {
      const q = pts(r.p);
      for (let i = 0; i + 1 < raw.length; i++) for (let j = 0; j + 1 < q.length; j++) {
        const hit = cross(raw[i], raw[i + 1], q[j], q[j + 1]); if (!hit) continue;
        let s = 0; for (let k = 0; k < i; k++) s += Math.hypot(raw[k + 1][0] - raw[k][0], raw[k + 1][1] - raw[k][1]);
        s += hit[0] * Math.hypot(raw[i + 1][0] - raw[i][0], raw[i + 1][1] - raw[i][1]);
        const x = raw[i][0] + (raw[i + 1][0] - raw[i][0]) * hit[0], z = raw[i][1] + (raw[i + 1][1] - raw[i][1]) * hit[0];
        // the crossing's half length along the deck: the under road's half width over the sine of the angle
        const ax = raw[i + 1][0] - raw[i][0], az = raw[i + 1][1] - raw[i][1], bx = q[j + 1][0] - q[j][0], bz = q[j + 1][1] - q[j][1];
        const sin = Math.abs(ax * bz - az * bx) / (Math.hypot(ax, az) * Math.hypot(bx, bz) || 1);
        under.push({ s, x, z, half: Math.min(40, r.w / 2 / Math.max(sin, 0.3)), g: heightAt(x, z) });
      }
    }
    const lift = s => {
      let up = 0;
      for (const u of under) {
        const need = u.g + CLEAR - base(u.s); if (need <= 0) continue;
        const r = u.half + PAD, w = s < u.s - r ? smooth(s / Math.max(u.s - r, 1e-3)) : s > u.s + r ? smooth((len - s) / Math.max(len - u.s - r, 1e-3)) : 1;
        up = Math.max(up, need * w);
      }
      return up;
    };
    const Y = V.map((v, k) => Math.max(base(S[k]) + lift(S[k]), heightAt(v[0], v[1]) + 0.08));
    // across: unit right-hand normal of travel at each point
    const R = V.map((v, k) => { const a = V[Math.max(0, k - 1)], b = V[Math.min(V.length - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [-dz / L, dx / L]; });
    const hw = br.w / 2, at = (k, off, dy = 0) => [V[k][0] + R[k][0] * off, Y[k] + dy, V[k][1] + R[k][1] * off];
    for (let k = 0; k + 1 < V.length; k++) {
      const a = k, b = k + 1;
      quad(at(a, hw), at(b, hw), at(b, -hw), at(a, -hw), col.deck, UP);
      for (const sd of [-1, 1]) { // barrier: inner face, top; then the outer face down the girder (fascia)
        const o = hw * sd, i = (hw - 0.45) * sd, t = (hw - 0.15) * sd, out = [R[a][0] * sd, 0, R[a][1] * sd], inn = [-out[0], 0.4, -out[2]];
        quad(at(a, i, 0), at(b, i, 0), at(b, t, 0.82), at(a, t, 0.82), col.barrier, inn);
        quad(at(a, t, 0.82), at(b, t, 0.82), at(b, o, 0.82), at(a, o, 0.82), col.barrier, UP);
        quad(at(a, o, 0.82), at(b, o, 0.82), at(b, o, -GIRDER), at(a, o, -GIRDER), col.fascia, out);
      }
      quad(at(a, -hw, -GIRDER), at(b, -hw, -GIRDER), at(b, hw, -GIRDER), at(a, hw, -GIRDER), col.soffit, DOWN);
      if (a === 0 || b === V.length - 1) { const k = a === 0 ? a : b, back = a === 0 ? -1 : 1, T = [R[k][1] * back, 0, -R[k][0] * back]; // the girder's end face
        quad(at(k, -hw, 0), at(k, hw, 0), at(k, hw, -GIRDER), at(k, -hw, -GIRDER), col.fascia, T); }
    }
    // painted lines on the top (2 cm up): offset o across, half width lw, dashed [on, off] or solid
    const line = (o, lw, cl, dash = null) => {
      let s0 = 0;
      for (let k = 0; k + 1 < V.length; k++) {
        const on = !dash || ((S[k] + S[k + 1]) / 2 % (dash[0] + dash[1])) < dash[0];
        if (on && S[k] > 1 && S[k + 1] < len - 1) quad(at(k, o + lw, 0.02), at(k + 1, o + lw, 0.02), at(k + 1, o - lw, 0.02), at(k, o - lw, 0.02), cl, UP);
        s0 = S[k + 1];
      }
      return s0;
    };
    const e = hw - 0.6;
    if (br.o) {
      const n = br.l || Math.max(1, Math.round((br.w - 4.25) / LANE_W)), span = Math.min(br.w - 1.2, n * LANE_W), left = -hw + 0.45 + (br.w - 0.9 - span) * 0.3;
      line(left, 0.07, col.yellow); line(left + span, 0.07, col.white);
      for (let k = 1; k < n; k++) line(left + k * span / n, 0.07, col.white, [3, 6]);
    } else {
      line(-0.11, 0.055, col.yellow); line(0.11, 0.055, col.yellow);
      for (const sd of [-1, 1]) line(sd * e, 0.06, col.white);
    }
    // piers: a wall across the deck PAD m beyond each side of every road underneath, unless it would stand on a road
    const onRoad = (x, z) => roadsBelow.some(r => { const q = pts(r.p); for (let j = 0; j + 1 < q.length; j++) { const [ax, az] = q[j], [bx, bz] = q[j + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < r.w / 2 + 0.8) return true; } return false; });
    for (const u of under) for (const sd of [-1, 1]) {
      const s = u.s + sd * (u.half + PAD * 0.6); if (s < 2 || s > len - 2) continue;
      let k = 0; while (k + 1 < S.length && S[k + 1] < s) k++;
      const f = (s - S[k]) / ((S[k + 1] ?? S[k]) - S[k] || 1), cx = V[k][0] + ((V[k + 1] ?? V[k])[0] - V[k][0]) * f, cz = V[k][1] + ((V[k + 1] ?? V[k])[1] - V[k][1]) * f;
      if (onRoad(cx, cz)) continue;
      const top = Y[k] + ((Y[k + 1] ?? Y[k]) - Y[k]) * f - GIRDER, [rx, rz] = R[k], tx = rz, tz = -rx; // tx, tz: back along the deck
      const wide = hw * 0.8, th = 0.6, gy = Math.min(heightAt(cx + rx * wide, cz + rz * wide), heightAt(cx - rx * wide, cz - rz * wide), heightAt(cx, cz)) - 0.3;
      if (top - gy < 1) continue;
      const c = (a, b, y) => [cx + rx * a + tx * b, y, cz + rz * a + tz * b];
      const box = [[-wide, -th], [wide, -th], [wide, th], [-wide, th]];
      for (let i = 0; i < 4; i++) { const [a0, b0] = box[i], [a1, b1] = box[(i + 1) % 4], m = c((a0 + a1) / 2, (b0 + b1) / 2, 0); quad(c(a0, b0, gy), c(a1, b1, gy), c(a1, b1, top), c(a0, b0, top), col.pier, [m[0] - cx, 0, m[2] - cz]); }
    }
    decks.push({ V, Y, R, hw, box: [Math.min(...V.map(v => v[0])) - hw, Math.min(...V.map(v => v[1])) - hw, Math.max(...V.map(v => v[0])) + hw, Math.max(...V.map(v => v[1])) + hw] });
  }
  const group = new THREE.Group(); group.name = 'bridges';
  if (P.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false;
    group.add(m);
  }
  // the deck top over (x, z), or null: nearest deck segment within its half width
  const deckAt = (x, z) => {
    let best = null;
    for (const d of decks) {
      if (x < d.box[0] || x > d.box[2] || z < d.box[1] || z > d.box[3]) continue;
      for (let k = 0; k + 1 < d.V.length; k++) {
        const [ax, az] = d.V[k], [bx, bz] = d.V[k + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
        if (Math.hypot(x - ax - dx * t, z - az - dz * t) <= d.hw) { const y = d.Y[k] + (d.Y[k + 1] - d.Y[k]) * t; if (best === null || y > best) best = y; }
      }
    }
    return best;
  };
  return { group, deckAt, stats: { bridges: decks.length, triangles: P.length / 9 } };
}
