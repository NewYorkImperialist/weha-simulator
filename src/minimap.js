// minimap.js: "where in WeHa am I?"
//
// The minimap: a round map, top-left. The town is painted ONCE into an offscreen canvas in the fall palette
// (look.js); each frame only a rotated crop of that bitmap is blitted, plus a few street names, landmark dots, the
// north marker and the player arrow, and only when the player has moved or turned (well under 0.1 ms).
// It turns with the camera, so "up" is where you look.
//
// The full map: M (desktop) or a tap on the minimap opens a full-screen, north-up map: crisp vector drawing (the same
// Path2D shapes the bitmap was painted from), street names along the roads, landmark pins, the town beyond the box as
// edge signs ("Hartford 4.9 km"). Drag to pan, wheel / pinch / the + and - buttons to zoom. A tap, M, Esc or the
// close button shuts it. While it is open the game gets no keys (held keys are released on open).
//
// At night (look.js uNight, daylight.js) the minimap's map is multiplied toward a dusky slate blue and its rim darkens;
// the labels, north marker and arrow keep their day colours so they stay readable. Checked every 2 s.
//
// Size follows the screen: 150 CSS px on a desktop, 100 on a phone; --mm and --mm-pad on <html> let index.html keep
// the place label under it.
import { palette, U } from './look.js';

// ---- colours: the 3D palette pulled a little toward paper, so the map reads as the same town in the same light
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(' ')})`; };
const PAPER = '#f4ead4';
const PAL = {
  ground: mix(palette.ground, PAPER, 0.5), park: mix(palette.park, PAPER, 0.3), grass: mix(palette.grass, PAPER, 0.3),
  wood: mix(palette.wood, PAPER, 0.15), pitch: mix(palette.pitch, PAPER, 0.28), water: mix(palette.water, PAPER, 0.1),
  paving: mix(palette.paving, PAPER, 0.35), pool: mix('#4fc4cc', PAPER, 0.12), court: mix('#5a7fa6', PAPER, 0.25),
  casing: mix(palette.road, '#3a3029', 0.25), road: mix(palette.path, '#ffffff', 0.55), major: mix(palette.horizonSun, PAPER, 0.25),
  path: mix(palette.path, '#ffffff', 0.25), steps: mix(palette.steps, '#ffffff', 0.2),
  house: mix(palette.houseWalls[0], palette.wall, 0.25), block: mix(palette.wall, PAPER, 0.15), landmark: mix(palette.brickWalls[0], '#000000', 0.05),
  bEdge: 'rgb(92 64 44 / .45)', bShadow: 'rgb(70 48 40 / .22)',
  ink: '#3d2f26', halo: 'rgb(252 246 232 / .92)', pin: palette.maples[1], accent: palette.accent,
};
const FONT = '"Inter", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif'; // hud.css's stack

const MAJOR = ['Farmington Avenue', 'South Main Street', 'North Main Street', 'LaSalle Road', 'Isham Road', 'Memorial Road', 'Raymond Road',
  'Trout Brook Drive', 'Park Road', 'Boulevard', 'Fern Street', 'Whitman Avenue', 'Quaker Lane South', 'Quaker Lane North', 'Trout Brook Trail'];
const SHORT = [[/ Avenue$/, ' Ave'], [/ Street$/, ' St'], [/ Road$/, ' Rd'], [/ Drive$/, ' Dr'], [/ Lane /, ' Ln '], [/ Lane$/, ' Ln'], [/ Terrace$/, ' Ter']];
const short = n => SHORT.reduce((s, [re, r]) => s.replace(re, r), n);

// places beyond the box, as signs on the edge of the full map (lat, lon; Proj in tools/fetch_campus.py)
const BEYOND = [['Hartford', 41.7637, -72.6851], ['Elizabeth Park', 41.7790, -72.7195], ['Bishops Corner', 41.7890, -72.7472],
  ['Farmington', 41.7198, -72.8320], ['Elmwood', 41.7365, -72.7395]];

// ---- the town, once, as Path2D shapes in world metres (+x east, +z south)
const shapes = data => { const g = shapesSteps(data); for (;;) { const r = g.next(); if (r.done) return r.value; } };
function* shapesSteps(data) { // (a generator: yields every few hundred shapes, for the streamed town's tile layers)
  const ring = (P, a) => { P.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) P.lineTo(a[i], a[i + 1]); P.closePath(); };
  const line = (P, a) => { P.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) P.lineTo(a[i], a[i + 1]); };
  const areas = {};
  let n = 0;
  for (const a of data.areas) { const P = (areas[a.k] ??= new Path2D()); for (const r of a.rings) ring(P, r); if ((++n & 255) === 0) yield 'm-shapes'; }
  const roads = new Map(), paths = new Path2D(), steps = new Path2D();
  for (const p of data.paths) {
    if (p.k === 'road') {
      const major = p.w >= 10 || MAJOR.includes(p.n), key = `${major ? 1 : 0}:${p.w}`;
      if (!roads.has(key)) roads.set(key, { w: p.w, major, P: new Path2D() });
      line(roads.get(key).P, p.p);
    } else line(p.k === 'steps' ? steps : paths, p.p);
    if ((++n & 255) === 0) yield 'm-shapes';
  }
  const LM = new Set(['w88854468', 'w138368403', 'w88854462', 'w88854463', 'w146536151', 'w146536144']);
  const house = new Path2D(), block = new Path2D(), landmark = new Path2D(), all = new Path2D();
  for (const b of data.buildings) {
    const o = b.rings[0]; let A = 0;
    for (let i = 0, j = o.length - 2; i < o.length; j = i, i += 2) A += o[j] * o[i + 1] - o[i] * o[j + 1];
    const P = LM.has(b.id) ? landmark : Math.abs(A / 2) > 650 || b.name || /commercial|retail|office|apartments|school|church|public|parking/.test(b.kind || '') ? block : house;
    for (const r of b.rings) { ring(P, r); ring(all, r); }
    if ((++n & 255) === 0) yield 'm-shapes';
  }
  return { areas, roads: [...roads.values()].sort((a, b) => a.major - b.major || a.w - b.w), paths, steps, house, block, landmark, all };
}

// paint the shapes into a 2D context whose transform maps metres to device px; k = device px per metre
// part: -1 everything; 0 areas and paths, 1 roads, 2 buildings (the streamed town paints a tile over three frames)
function paintWorld(c, S, k, part = -1) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  const A = S.areas, fill = (P, col) => { if (P) { c.fillStyle = col; c.fill(P); } };
  const px = v => v / k; // a width in device px, in metres
  if (part === 1) { roadsPart(); return; }
  if (part === 2) { buildingsPart(); return; }
  fill(A.wood, PAL.wood); fill(A.park, PAL.park); fill(A.grass, PAL.grass); fill(A.pitch, PAL.pitch); fill(A.paving, PAL.paving); fill(A.water, PAL.water);
  fill(A.court, PAL.court); fill(A.pool, PAL.pool);
  c.globalAlpha = Math.min(1, 0.35 + k * 0.35); c.strokeStyle = PAL.path; c.lineWidth = Math.max(2.4, px(1.1)); c.stroke(S.paths);
  c.strokeStyle = PAL.steps; c.stroke(S.steps); c.globalAlpha = 1;
  if (part === 0) return;
  roadsPart(); buildingsPart();
  function roadsPart() {
  for (const r of S.roads) { c.strokeStyle = PAL.casing; c.lineWidth = Math.max(r.w + 2.2, px(r.major ? 4.5 : 3.2)); c.stroke(r.P); }
  for (const r of S.roads) { c.strokeStyle = r.major ? PAL.major : PAL.road; c.lineWidth = Math.max(r.w, px(r.major ? 3 : 1.8)); c.stroke(r.P); }
  }
  function buildingsPart() {
  c.save(); c.translate(px(1.2) + 1, px(1.4) + 1.4); fill(S.all, PAL.bShadow); c.restore();
  fill(S.house, PAL.house); fill(S.block, PAL.block); fill(S.landmark, PAL.landmark);
  c.strokeStyle = PAL.bEdge; c.lineWidth = px(0.8); c.stroke(S.all);
  }
}

// ---- street-name anchors: same-name ways chained end to end, then cut into near-straight runs
function streetRuns(data) {
  const byName = new Map();
  for (const p of data.paths) if (p.n && (p.k === 'road' || MAJOR.includes(p.n))) {
    const pts = []; for (let i = 0; i < p.p.length; i += 2) pts.push([p.p[i], p.p[i + 1]]);
    if (!byName.has(p.n)) byName.set(p.n, []);
    byName.get(p.n).push(pts);
  }
  const key = q => `${Math.round(q[0])},${Math.round(q[1])}`, runs = [];
  for (const [name, lines] of byName) {
    const used = new Array(lines.length).fill(false), ends = new Map();
    lines.forEach((l, i) => { for (const q of [l[0], l[l.length - 1]]) { const k = key(q); if (!ends.has(k)) ends.set(k, []); ends.get(k).push(i); } });
    const extend = chain => { // grow at the tail, taking the straightest continuation
      for (;;) {
        const t = chain[chain.length - 1], s = chain[chain.length - 2], dir = Math.atan2(t[1] - s[1], t[0] - s[0]);
        let best = -1, bturn = 0.8, rev = false;
        for (const i of ends.get(key(t)) ?? []) {
          if (used[i]) continue;
          const l = lines[i], r = key(l[0]) !== key(t), a = r ? l[l.length - 1] : l[0], b = r ? l[l.length - 2] : l[1];
          const turn = Math.abs(Math.atan2(Math.sin(Math.atan2(b[1] - a[1], b[0] - a[0]) - dir), Math.cos(Math.atan2(b[1] - a[1], b[0] - a[0]) - dir)));
          if (turn < bturn) { bturn = turn; best = i; rev = r; }
        }
        if (best < 0) return;
        used[best] = true; const l = rev ? [...lines[best]].reverse() : lines[best];
        for (let j = 1; j < l.length; j++) chain.push(l[j]);
      }
    };
    for (let i = 0; i < lines.length; i++) {
      if (used[i]) continue;
      used[i] = true; let chain = [...lines[i]];
      extend(chain); chain.reverse(); extend(chain);
      // runs: extend while every point stays within max(3 m, 3% of the chord) of the chord
      for (let a = 0; a < chain.length - 1;) {
        let b = a + 1;
        while (b + 1 < chain.length) {
          const P = chain[a], Q = chain[b + 1], dx = Q[0] - P[0], dz = Q[1] - P[1], L = Math.hypot(dx, dz) || 1, tol = Math.max(3, 0.03 * L);
          let ok = true; for (let j = a + 1; j <= b; j++) if (Math.abs((chain[j][0] - P[0]) * dz - (chain[j][1] - P[1]) * dx) / L > tol) { ok = false; break; }
          if (!ok) break; b++;
        }
        const P = chain[a], Q = chain[b], len = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
        if (len > 25) runs.push({ name, label: short(name), major: MAJOR.includes(name), x: (P[0] + Q[0]) / 2, z: (P[1] + Q[1]) / 2, a: Math.atan2(Q[1] - P[1], Q[0] - P[0]), len });
        a = b;
      }
    }
  }
  return runs.sort((p, q) => q.major - p.major || q.len - p.len);
}

function landmarkList(data) {
  const box = ids => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity, n = 0;
    for (const b of data.buildings) if (ids.includes(b.id)) { n++; const o = b.rings[0]; for (let i = 0; i < o.length; i += 2) { x0 = Math.min(x0, o[i]); x1 = Math.max(x1, o[i]); z0 = Math.min(z0, o[i + 1]); z1 = Math.max(z1, o[i + 1]); } }
    return n ? { x: (x0 + x1) / 2, z: (z0 + z1) / 2 } : null;
  };
  const area = name => { const a = data.areas.find(a => a.name === name); if (!a) return null; const r = a.rings[0]; let x = 0, z = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; z += r[i + 1]; } return { x: x / (r.length / 2), z: z / (r.length / 2) }; };
  const L = [
    ['Town Hall', 'Town Hall', box(['w88854468']), 3],
    ['Blue Back Square', 'Blue Back', box(['w138368403', 'w88854462', 'w88854463', 'w146536151']), 3],
    ['Noah Webster Library', 'Library', box(['w146536144']), 2],
    ['Noah Webster statue', '', { x: 17.4, z: 122.6 }, 1],
    ['Whole Foods', 'Whole Foods', box(['w56819447']), 2],
    ['Delamar Hotel', 'Delamar', box(['w556534659']), 2],
    ['Unity Green', 'Unity Green', area('Unity Green'), 2],
    ['First Church', '', box(['w155541452']), 1],
    ['St. James Church', '', box(['w155526773']), 1],
  ];
  return L.filter(l => l[2]).map(([name, mini, p, rank]) => ({ name, mini, x: p.x, z: p.z, rank, statue: name.includes('statue') }));
}

// label text with a paper halo; returns nothing
const haloText = (c, s, x, y, lw) => { c.lineWidth = lw; c.strokeStyle = PAL.halo; c.strokeText(s, x, y); c.fillText(s, x, y); };
const readable = a => { a = Math.atan2(Math.sin(a), Math.cos(a)); return a > Math.PI / 2 ? a - Math.PI : a < -Math.PI / 2 ? a + Math.PI : a; };
// collision: each placed label is a row of circles along its baseline
const hits = (placed, cs) => cs.some(([x, y, r]) => placed.some(([X, Y, R]) => (x - X) ** 2 + (y - Y) ** 2 < (r + R) ** 2));
const circlesOf = (x, y, a, w, h) => { const out = [], n = Math.max(1, Math.ceil(w / h)), ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * w; out.push([x + ca * t, y + sa * t, h * 0.62]); } return out; };
const drawArrow = (c, k) => {
  c.beginPath(); c.moveTo(0, -9 * k); c.lineTo(6.5 * k, 6.5 * k); c.lineTo(0, 3 * k); c.lineTo(-6.5 * k, 6.5 * k); c.closePath();
  c.fillStyle = '#fffaf0'; c.strokeStyle = PAL.pin; c.lineWidth = 2 * k; c.lineJoin = 'round'; c.stroke(); c.fill();
};

// The streamed town (town-world.js) passes tiles: true and then feeds it: addLayer(key, data, rect) paints one tile's
// bitmap (data may run past rect; only rect is painted), removeLayer(key) drops it, setData(data, extent) swaps the
// shapes the labels, pins and full map come from; label = { x, z, text } names the district on the full map.
export function createMinimap({ data, player, camera, mobile, tiles = false, label = null }) {
  const t0 = performance.now();
  let S = shapes(data), runs = streetRuns(data), miniRuns = runs.filter(r => r.major && r.len > 40), marks = landmarkList(data);
  const OFFS = [0, 25, -25, 50, -50, 80, -80]; // metres along a run to try, from the spot nearest the player
  // painted world rect: the data's extent; the bitmap at ~0.9 m per px (desktop) or ~1.2 (phone: 1.5k px, ~9 MB)
  let X0 = Infinity, Z0 = Infinity, X1 = -Infinity, Z1 = -Infinity;
  for (const b of data.buildings) { const o = b.rings[0]; for (let i = 0; i < o.length; i += 2) { X0 = Math.min(X0, o[i]); X1 = Math.max(X1, o[i]); Z0 = Math.min(Z0, o[i + 1]); Z1 = Math.max(Z1, o[i + 1]); } }
  X0 -= 40; Z0 -= 40; X1 += 40; Z1 += 40;
  const layers = new Map(); // key -> { bmp, X0, Z0, K }
  let bmp = null;
  if (!tiles) {
    const K = (mobile ? 1536 : 2048) / Math.max(X1 - X0, Z1 - Z0);
    bmp = document.createElement('canvas'); bmp.width = Math.ceil((X1 - X0) * K); bmp.height = Math.ceil((Z1 - Z0) * K);
    { const c = bmp.getContext('2d'); c.fillStyle = PAL.ground; c.fillRect(0, 0, bmp.width, bmp.height); c.setTransform(K, 0, 0, K, -X0 * K, -Z0 * K); paintWorld(c, S, K); }
    layers.set('all', { bmp, X0, Z0, K });
  }
  const paintMs = performance.now() - t0;
  // a generator: yields between the shapes and the three paint passes
  const addLayer = function* (key, d, [x0, z0, x1, z1]) { // ~0.9 m per px (phones ~1.3), like the single bitmap
    const K = mobile ? 0.75 : 1.1, b = document.createElement('canvas'); b.width = Math.ceil((x1 - x0) * K); b.height = Math.ceil((z1 - z0) * K);
    const Sd = yield* shapesSteps(d); yield 'm-shapes';
    const c = b.getContext('2d'); c.fillStyle = PAL.ground; c.fillRect(0, 0, b.width, b.height); c.setTransform(K, 0, 0, K, -x0 * K, -z0 * K);
    for (const part of [0, 1, 2]) { paintWorld(c, Sd, K, part); yield `m-paint${part}`; }
    layers.set(key, { bmp: b, X0: x0, Z0: z0, K }); dirty = true;
  };
  const removeLayer = key => { const L = layers.get(key); if (L) { L.bmp.width = L.bmp.height = 0; layers.delete(key); dirty = true; } };
  const setData = (d, extent = null) => {
    // the Path2D shapes (~0.4 s for a 3x3 window) are only for the full map: made when it next opens
    data = d; S = null; runs = streetRuns(d); miniRuns = runs.filter(r => r.major && r.len > 40); marks = landmarkList(d);
    if (extent) [X0, Z0, X1, Z1] = extent;
    dirty = true;
  };

  // ---- the minimap element
  const el = document.createElement('canvas'); el.id = 'minimap'; el.setAttribute('aria-label', 'Map (press M)'); el.title = 'Map (M)';
  document.body.append(el);
  const ctx = el.getContext('2d');
  let RANGE = 160, W = 0, dpr = 1, D = 0, k = 1;
  const size = () => {
    const w = Math.min(innerWidth, innerHeight) < 520 ? 100 : 150, d = Math.min(devicePixelRatio || 1, 2);
    if (w === W && d === dpr) return;
    W = w; dpr = d; RANGE = W < 150 ? 125 : 160; D = Math.round(W * dpr); el.width = el.height = D; k = D / 2 / RANGE; dirty = true;
    const rs = document.documentElement.style; rs.setProperty('--mm', W + 'px'); rs.setProperty('--mm-pad', (W < 150 ? 10 : 14) + 'px'); document.documentElement.classList.add('has-mm'); // hud.css: the place label sits under it
  };
  let dirty = true, px = NaN, pz = NaN, ph = NaN, cost = 0, n = 0;
  size(); addEventListener('resize', size);
  const heading = () => { const e = camera.matrixWorld.elements; return Math.atan2(-e[8], e[10]); }; // compass: 0 = north, clockwise
  const widths = new Map(); // label -> CSS px width at the minimap font
  const mfont = () => `600 ${W < 150 ? 9 : 10}px ${FONT}`;

  const draw = () => {
    const pos = player.pos, h = heading();
    if (!dirty && Math.abs(pos.x - px) < 0.05 && Math.abs(pos.z - pz) < 0.05 && Math.abs(h - ph) < 0.001) return;
    const t = performance.now();
    dirty = false; px = pos.x; pz = pos.z; ph = h;
    const rot = -h, cr = Math.cos(rot), sr = Math.sin(rot);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAL.ground; ctx.fillRect(0, 0, D, D);
    // the bitmap, rotated about the player: world -> device px is scale k, rotation rot, player at the centre
    ctx.setTransform(k * cr, k * sr, -k * sr, k * cr, D / 2, D / 2); ctx.translate(-pos.x, -pos.z);
    const rr = RANGE * 1.42;
    for (const { bmp, X0, Z0, K } of layers.values()) {
      const sx = Math.max(0, (pos.x - rr - X0) * K), sz = Math.max(0, (pos.z - rr - Z0) * K);
      const sw = Math.min(bmp.width - sx, 2 * rr * K - Math.max(0, (X0 - pos.x + rr) * K)), sh = Math.min(bmp.height - sz, 2 * rr * K - Math.max(0, (Z0 - pos.z + rr) * K));
      if (sw > 0 && sh > 0) ctx.drawImage(bmp, sx, sz, sw, sh, X0 + sx / K, Z0 + sz / K, sw / K, sh / K);
    }
    if (night > 0) { // the night tint over the map (not the labels drawn next)
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `rgb(${NIGHT.map(v => Math.round(255 + (v - 255) * night)).join(' ')})`; ctx.fillRect(0, 0, D, D);
      ctx.globalCompositeOperation = 'source-over';
    }
    // overlays in CSS px about the centre
    ctx.setTransform(dpr, 0, 0, dpr, D / 2, D / 2);
    const m = W / 2 / RANGE, toS = (x, z) => { const dx = x - pos.x, dz = z - pos.z; return [(dx * cr - dz * sr) * m, (dx * sr + dz * cr) * m]; };
    const placed = [[0, 0, 13]]; // the arrow
    // landmark dots (and a short name where it fits)
    ctx.font = mfont(); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    const lim = W / 2 - 8;
    for (const L of marks) {
      if (L.rank < 2) continue;
      const [x, y] = toS(L.x, L.z), d = Math.hypot(x, y); if (d > lim) continue;
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fillStyle = PAL.pin; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#fffaf0'; ctx.stroke();
      placed.push([x, y, 5]);
      if (!L.mini) continue;
      const w = widths.get(L.mini) ?? (widths.set(L.mini, ctx.measureText(L.mini).width), widths.get(L.mini));
      const ly = y - 9, cs = circlesOf(x, ly, 0, w, 10);
      if (Math.hypot(Math.abs(x) + w / 2, ly) > lim - 2 || hits(placed, cs)) continue;
      ctx.fillStyle = PAL.ink; haloText(ctx, L.mini, x, ly, 2.6); placed.push(...cs);
    }
    // street names on the major roads in view (at most 3): each slides along its own straight run to the spot
    // nearest the player that fits inside the circle and clear of the arrow and the other labels
    let shown = 0;
    const seen = new Set(), inCircle = (x, y) => x * x + y * y < (lim - 3) ** 2;
    for (const A of miniRuns) {
      if (shown >= 3) break;
      if (seen.has(A.name) || Math.abs(A.x - pos.x) > RANGE + A.len / 2 || Math.abs(A.z - pos.z) > RANGE + A.len / 2) continue;
      const w = widths.get(A.label) ?? (widths.set(A.label, ctx.measureText(A.label).width), widths.get(A.label));
      if (A.len * m < w * 0.6) continue; // the road must be about as long as its name
      const half = Math.max(0, (A.len - w / m) / 2);
      const ca = Math.cos(A.a), sa = Math.sin(A.a), t0 = Math.max(-half, Math.min(half, (pos.x - A.x) * ca + (pos.z - A.z) * sa));
      const a = readable(A.a + rot), ea = Math.cos(a) * w / 2, eb = Math.sin(a) * w / 2;
      for (const off of OFFS) {
        const t = Math.max(-half, Math.min(half, t0 + off)), [x, y] = toS(A.x + ca * t, A.z + sa * t);
        if (!inCircle(x + ea, y + eb) || !inCircle(x - ea, y - eb)) continue;
        const cs = circlesOf(x, y, a, w, 10); if (hits(placed, cs)) continue;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = PAL.ink; haloText(ctx, A.label, 0, 0.5, 2.6); ctx.restore();
        placed.push(...cs); seen.add(A.name); shown++; break;
      }
    }
    // soft rim, the north marker riding it, the arrow (always up: the map turns, not the arrow)
    ctx.fillStyle = vignette; ctx.fillRect(-W / 2, -W / 2, W, W);
    const nr = W / 2 - 9, na = rot - Math.PI / 2, nx = Math.cos(na) * nr, ny = Math.sin(na) * nr;
    ctx.beginPath(); ctx.arc(nx, ny, 7.5, 0, 7); ctx.fillStyle = PAL.ink; ctx.fill();
    ctx.font = `700 10px ${FONT}`; ctx.fillStyle = '#fffaf0'; ctx.fillText('N', nx, ny + 0.5);
    ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, W * 0.32, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); ctx.closePath(); ctx.fill();
    drawArrow(ctx, W < 150 ? 0.85 : 1);
    cost += performance.now() - t; n++;
  };
  let vignette, cone, night = 0, nightAt = -1e9;
  const NIGHT = [88, 100, 146]; // the multiply colour at full night
  const grads = () => {
    const rim = [250, 242, 226].map((v, i) => Math.round(v + ([22, 28, 48][i] - v) * night)).join(' ');
    vignette = ctx.createRadialGradient(0, 0, W * 0.3, 0, 0, W * 0.5); vignette.addColorStop(0, `rgb(${rim} / 0)`); vignette.addColorStop(1, `rgb(${rim} / .45)`);
    cone = ctx.createRadialGradient(0, 0, 3, 0, 0, W * 0.32); cone.addColorStop(0, 'rgb(255 250 236 / .8)'); cone.addColorStop(1, 'rgb(255 250 236 / 0)');
  };
  grads(); addEventListener('resize', () => { grads(); dirty = true; });

  const big = fullMap();
  for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  el.addEventListener('click', e => { e.stopPropagation(); big.open(); });

  return {
    canvas: el, bitmap: bmp, paintMs, get runs() { return runs; }, get marks() { return marks; }, addLayer, removeLayer, setData, layers,
    update() {
      const t = performance.now();
      if (t - nightAt > 2000) { nightAt = t; const nn = Math.round((U.uNight?.value ?? 0) * 20) / 20; if (nn !== night) { night = nn; grads(); dirty = true; } }
      if (!big.isOpen) draw();
    },
    open: big.open, close: big.close, get isOpen() { return big.isOpen; },
    get ms() { return n ? cost / n : 0; }, reset() { cost = 0; n = 0; },
  };

  // ---- the full map
  function fullMap() {
    const back = document.createElement('div'); back.id = 'bigmap'; back.className = 'hidden';
    back.setAttribute('role', 'dialog'); back.setAttribute('aria-label', 'Map of West Hartford Center');
    back.innerHTML = `<canvas></canvas>
      <div class="bm-head"><b>West Hartford Center</b><span></span></div>
      <button class="bm-btn bm-close" aria-label="Close map"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="bm-zoom"><button class="bm-btn" data-z="1.6" aria-label="Zoom in"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
        <button class="bm-btn" data-z="0.625" aria-label="Zoom out"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
        <button class="bm-btn" data-me aria-label="Centre on me"><svg viewBox="0 0 24 24"><path d="M12 3l6.5 17L12 16l-6.5 4z"/></svg></button></div>
      <div class="bm-foot"><i class="bm-scale"><u></u><span></span></i><span class="bm-keys">Drag to move · scroll to zoom · M or Esc to close</span></div>`;
    document.body.append(back);
    const cv = back.querySelector('canvas'), c = cv.getContext('2d'), sub = back.querySelector('.bm-head span');
    const scaleBar = back.querySelector('.bm-scale u'), scaleTxt = back.querySelector('.bm-scale span');
    let ui = [], open = false, Wc = 0, Hc = 0, bd = 1, cx = 0, cz = 0, s = 1, sMin = 0.2, raf = 0, timer = 0, sig = '';
    const sMax = 6;
    const layout = () => {
      Wc = innerWidth; Hc = innerHeight; bd = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(Wc * bd); cv.height = Math.round(Hc * bd);
      sMin = Math.min(Wc / (X1 - X0), Hc / (Z1 - Z0)) * 0.95; clampView();
      ui = [...back.querySelectorAll('.bm-head, .bm-btn, .bm-foot > *')].map(e => { const r = e.getBoundingClientRect(); return [r.left - 6, r.top - 6, r.right + 6, r.bottom + 6]; });
    };
    const clampView = () => {
      s = Math.min(sMax, Math.max(sMin, s));
      const hx = Math.max(0, (X1 - X0) / 2 - Wc / 2 / s * 0.6), hz = Math.max(0, (Z1 - Z0) / 2 - Hc / 2 / s * 0.6), mx = (X0 + X1) / 2, mz = (Z0 + Z1) / 2;
      cx = Math.min(mx + hx, Math.max(mx - hx, cx)); cz = Math.min(mz + hz, Math.max(mz - hz, cz));
    };
    const toS = (x, z) => [(x - cx) * s + Wc / 2, (z - cz) * s + Hc / 2];
    const request = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
    const widths = new Map(), measure = (font, t) => { const key = font + t; if (!widths.has(key)) { c.font = font; widths.set(key, c.measureText(t).width); } return widths.get(key); };

    const paint = () => {
      const kd = s * bd;
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAL.ground; c.fillRect(0, 0, cv.width, cv.height);
      c.setTransform(kd, 0, 0, kd, (Wc / 2 - cx * s) * bd, (Hc / 2 - cz * s) * bd);
      paintWorld(c, S ??= shapes(data), kd);
      c.setTransform(bd, 0, 0, bd, 0, 0);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      const pos = player.pos, [ppx, ppy] = toS(pos.x, pos.z);
      const placed = [[ppx, ppy, 18]];
      // free: on screen, off the buttons and panels, clear of everything placed so far
      const free = cs => cs.every(([x, y, r]) => x > r && y > r && x < Wc - r && y < Hc - r && !ui.some(([a, b, c2, d]) => x + r > a && x - r < c2 && y + r > b && y - r < d)) && !hits(placed, cs);
      // the town beyond the box: signs on the edge toward each place (placed first, drawn last)
      c.font = `600 11px ${FONT}`;
      const signs = [], cosL = Math.cos(data.center[0] * Math.PI / 180);
      for (const [name, lat, lon] of BEYOND) {
        const x = (lon - data.center[1]) * 111320 * cosL, z = -(lat - data.center[0]) * 110574;
        const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), [sx, sy] = toS(x, z);
        if (sx > 0 && sy > 0 && sx < Wc && sy < Hc) continue; // on screen: no sign
        const label = `${name} ${(d / 1000).toFixed(1)} km`, w = c.measureText(label).width + 30, ux = dx / d, uy = dz / d;
        const hw = Wc / 2 - w / 2 - 8, hh = Hc / 2 - 19;
        let t = Math.min(Math.abs(hw / (ux || 1e-6)), Math.abs(hh / (uy || 1e-6))), cs;
        for (let i = 0; i < 60; i++, t -= 8) { // slide inward until clear of the buttons and the other signs
          cs = circlesOf(Wc / 2 + ux * t, Hc / 2 + uy * t, 0, w - 10, 22);
          if (free(cs)) break;
        }
        placed.push(...cs); signs.push([label, Wc / 2 + ux * t, Hc / 2 + uy * t, w, Math.atan2(uy, ux)]);
      }
      const onScreen = (x, y) => x > 0 && y > 0 && x < Wc && y < Hc;
      // landmark pins: rank 3 always, rank 2 from a moderate zoom, rank 1 when close
      const pinFont = `600 ${s > 1.4 ? 13 : 12}px ${FONT}`;
      for (const L of [...marks].sort((a, b) => b.rank - a.rank)) {
        if ((L.rank === 2 && s < 0.6) || (L.rank === 1 && s < 1.6)) continue;
        const [x, y] = toS(L.x, L.z); if (!onScreen(x, y) || !free([[x, y, 6]])) continue;
        c.beginPath(); c.arc(x, y, L.rank > 1 ? 5.5 : 4, 0, 7); c.fillStyle = L.statue ? PAL.accent : PAL.pin; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fffaf0'; c.stroke();
        placed.push([x, y, 7]);
        const w = measure(pinFont, L.name);
        for (const [dx, dy] of [[10 + w / 2, 0], [-10 - w / 2, 0], [0, -15], [0, 15]]) {
          const cs = circlesOf(x + dx, y + dy, 0, w, 13); if (!free(cs)) continue;
          c.font = pinFont; c.fillStyle = PAL.ink; haloText(c, L.name, x + dx, y + dy, 3.5); placed.push(...cs); break;
        }
      }
      // district name when zoomed out
      if (s < 1.1) {
        const [x, y] = toS(label?.x ?? -40, label?.z ?? -40), f = `600 ${s < 0.6 ? 12 : 14}px ${FONT}`, t = label?.text ?? 'W E S T   H A R T F O R D   C E N T E R', w = measure(f, t);
        const cs = circlesOf(x, y - 26, 0, w, 16);
        if (free(cs)) { c.font = f; c.fillStyle = 'rgb(61 47 38 / .8)'; haloText(c, t, x, y - 26, 4); placed.push(...cs); }
      }
      // street names: majors first, then the rest; several spots tried along each run; no two of a name within 260 px
      const byName = new Map();
      for (const R of runs) {
        if (!R.major && s < 0.7) continue;
        const f = R.major ? `600 12px ${FONT}` : `500 11px ${FONT}`, w = measure(f, R.label), L = R.len * s;
        if (L < w + 16) continue;
        const prev = byName.get(R.name) ?? [], a = readable(R.a), ca = Math.cos(R.a), sa = Math.sin(R.a);
        const n = Math.max(1, Math.floor(L / (w + 120))), span = (R.len - (w + 16) / s) / 2;
        for (let i = 0; i < n * 2 + 1; i++) {
          const t = n === 0 ? 0 : (i / (n * 2) - 0.5) * 2 * span, [x, y] = toS(R.x + ca * t, R.z + sa * t);
          if (!onScreen(x, y) || prev.some(([X, Y]) => (x - X) ** 2 + (y - Y) ** 2 < 260 * 260)) continue;
          const cs = circlesOf(x, y, a, w, 12); if (!free(cs)) continue;
          c.save(); c.translate(x, y); c.rotate(a); c.font = f; c.fillStyle = R.name.includes('Trail') ? '#4f6a46' : PAL.ink; haloText(c, R.label, 0, 0.5, 3.2); c.restore();
          placed.push(...cs); prev.push([x, y]); byName.set(R.name, prev);
        }
      }
      // named parks and fields, in italics, last
      if (s > 0.5) for (const A of data.areas) {
        if (!A.name || A.k === 'paving') continue;
        const r = A.rings[0]; let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
        for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); z0 = Math.min(z0, r[i + 1]); z1 = Math.max(z1, r[i + 1]); }
        const f = `italic 500 11px ${FONT}`, w = measure(f, A.name); if ((x1 - x0) * s < w * 0.8) continue;
        const [x, y] = toS((x0 + x1) / 2, (z0 + z1) / 2), cs = circlesOf(x, y, 0, w, 12);
        if (!free(cs)) continue;
        c.font = f; c.fillStyle = '#4f5a30'; haloText(c, A.name, x, y, 3); placed.push(...cs);
      }
      c.font = `600 11px ${FONT}`; c.textAlign = 'left';
      for (const [label, ex, ey, w, ang] of signs) {
        c.fillStyle = 'rgb(61 47 38 / .8)'; c.beginPath(); c.roundRect(ex - w / 2, ey - 11, w, 22, 11); c.fill();
        c.fillStyle = '#fffaf0'; c.fillText(label, ex - w / 2 + 23, ey + 0.5);
        c.save(); c.translate(ex - w / 2 + 12, ey); c.rotate(ang); c.strokeStyle = '#fffaf0'; c.lineWidth = 1.8; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.moveTo(1.5, -3.5); c.lineTo(5, 0); c.lineTo(1.5, 3.5); c.stroke(); c.restore();
      }
      c.textAlign = 'center';
      // the player: a view cone and the arrow, pointing where the camera looks
      const h = heading();
      c.save(); c.translate(ppx, ppy); c.rotate(h);
      const g = c.createRadialGradient(0, 0, 3, 0, 0, 46); g.addColorStop(0, 'rgb(255 250 236 / .9)'); g.addColorStop(1, 'rgb(255 250 236 / 0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 46, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); c.closePath(); c.fill();
      drawArrow(c, 1.3); c.restore();
      // scale bar: a round number of metres about 90 px long
      const target = 90 / s, step = [10, 20, 25, 50, 100, 200, 250, 500, 1000].find(v => v >= target * 0.6) ?? 1000;
      scaleBar.style.width = step * s + 'px'; scaleTxt.textContent = step >= 1000 ? `${step / 1000} km` : `${step} m`;
      sub.textContent = document.getElementById('place')?.textContent || '';
    };
    // repaint while open only if the player moved or turned (4 Hz check)
    const tick = () => { const p = player.pos, sg = `${Math.round(p.x)},${Math.round(p.z)},${Math.round(heading() * 20)}`; if (sg !== sig) { sig = sg; request(); } };

    const openMap = () => {
      if (open) return;
      open = true; dispatchEvent(new Event('blur')); // let go of held keys and the touch stick
      if (document.pointerLockElement) document.exitPointerLock();
      back.classList.remove('hidden'); el.classList.add('hidden');
      layout(); cx = player.pos.x; cz = player.pos.z; s = Math.min(Wc, Hc) / 650; clampView(); paint();
      timer = setInterval(tick, 250);
    };
    const closeMap = () => {
      if (!open) return;
      open = false; clearInterval(timer); back.classList.add('hidden'); el.classList.remove('hidden'); ptrs.clear(); dirty = true;
    };
    const zoomAt = (x, y, f) => { // keep the world point under (x, y) still
      const wx = cx + (x - Wc / 2) / s, wz = cz + (y - Hc / 2) / s;
      s = Math.min(sMax, Math.max(sMin, s * f)); cx = wx - (x - Wc / 2) / s; cz = wz - (y - Hc / 2) / s; clampView(); request();
    };

    // keys: M toggles; while open, Esc closes and nothing reaches the game
    addEventListener('keydown', e => {
      if (e.target?.matches?.('input,textarea,select')) return;
      if (open) {
        e.stopPropagation(); e.preventDefault();
        if (!e.repeat && (e.code === 'KeyM' || e.code === 'Escape')) closeMap();
        else if (e.key === '+' || e.key === '=') zoomAt(Wc / 2, Hc / 2, 1.4);
        else if (e.key === '-') zoomAt(Wc / 2, Hc / 2, 1 / 1.4);
        return;
      }
      if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { e.stopPropagation(); openMap(); }
    }, true);
    addEventListener('keyup', e => { if (open) e.stopPropagation(); }, true);

    // buttons
    back.querySelector('.bm-close').addEventListener('click', closeMap);
    for (const b of back.querySelectorAll('[data-z]')) b.addEventListener('click', () => zoomAt(Wc / 2, Hc / 2, +b.dataset.z));
    back.querySelector('[data-me]').addEventListener('click', () => { cx = player.pos.x; cz = player.pos.z; clampView(); request(); });
    for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'wheel', 'click']) back.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    back.addEventListener('touchstart', e => { if (e.cancelable && !e.target.closest('button')) e.preventDefault(); }, { passive: false });
    back.addEventListener('contextmenu', e => e.preventDefault());

    // the map: drag pans, two fingers pinch, the wheel zooms, a tap (no drag) closes
    const ptrs = new Map(); let tap = false, pinch = 0, downAt = 0;
    cv.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { cv.setPointerCapture(e.pointerId); } catch {}
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
      tap = ptrs.size === 1; downAt = performance.now();
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
    });
    cv.addEventListener('pointermove', e => {
      const q = ptrs.get(e.pointerId); if (!q) return;
      if (tap && Math.hypot(e.clientX - q.sx, e.clientY - q.sy) < 8) return;
      tap = false; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
      if (ptrs.size === 1) { cx -= dx / s; cz -= dy / s; clampView(); request(); }
      else if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        cx -= dx / 2 / s; cz -= dy / 2 / s;
        if (pinch > 0 && d > 0) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch); else { clampView(); request(); }
        pinch = d;
      }
    });
    const up = e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.delete(e.pointerId);
      if (tap && e.type === 'pointerup' && ptrs.size === 0 && performance.now() - downAt < 400) closeMap();
      tap = false; pinch = 0;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0022)); }, { passive: false });
    addEventListener('resize', () => { if (open) { layout(); request(); } });
    return { open: openMap, close: closeMap, get isOpen() { return open; }, paint: () => paint() };
  }
}
