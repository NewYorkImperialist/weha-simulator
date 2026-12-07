// ground.js: paint land cover into one canvas texture that the terrain shader samples in world space.
//
// Order matters (later paints over earlier): base ground, lawns, parks and woods, then big soft lawn patches (dried
// gold, greener, tan: the late-October lawn is never one colour), then pitches and water, then small dabs. Roads,
// sidewalks, footways and paved lots are NOT painted here: roads.js surfaceField() gives the terrain shader their
// exact edges as a distance field, and the shader colours them, carrying this canvas's shade pools and litter across
// them as a tint (so they keep the tree shade and the leaves). After the trees are placed, trees.js calls
// litter(): each tree darkens the ground under its crown (a soft shade pool reaching away from the low sun) and drops a
// ring of its own leaf colour around the trunk, with a few loose leaves skittering out across lawns and kerbs.
//
// A second, coarse mask (1 px per metre) records where trees must not grow, by kind: red = roads, green = paths, steps
// and paving, blue = pitches and water. blocked(x, z) is "anything"; maskAt(x, z) gives the bits (1 road, 2 path or
// paving, 4 pitch or water, 8 off the map) so downtown street trees may stand in paved sidewalks but never in a road.
import * as THREE from 'three';
import { palette } from './look.js';
import { toPts, rng } from './geom.js';
import { surfaceField } from './roads.js';

const SOFT_AREAS = ['grass', 'park', 'wood', 'island'], HARD_AREAS = ['pitch', 'paving', 'water'];
const PAINTED_HARD = ['pitch', 'water']; // roads, paths, steps and paving come from the surface field (roads.js)
const MASK = { pitch: '#0000ff', water: '#0000ff', paving: '#00ff00', road: '#ff0000', path: '#00ff00', steps: '#00ff00' };

function painter(ctx, data, field, s) {
  const { x0, z0 } = field, X = x => (x - x0) * s, Z = z => (z - z0) * s;
  const ring = r => { ctx.moveTo(X(r[0][0]), Z(r[0][1])); for (const p of r) ctx.lineTo(X(p[0]), Z(p[1])); ctx.closePath(); };
  const areas = (kinds, mask) => {
    for (const k of kinds) {
      ctx.fillStyle = mask ? MASK[k] : palette[k] ?? palette.grass; // (island: a planted island in a lot)
      for (const a of data.areas) if (a.k === k) { ctx.beginPath(); a.rings.map(toPts).forEach(ring); ctx.fill('evenodd'); }
    }
  };
  const strokes = mask => {
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const k of ['road', 'path', 'steps']) {
      ctx.strokeStyle = mask ? MASK[k] : palette[k];
      for (const p of data.paths) if (p.k === k) {
        const pts = toPts(p.p);
        ctx.lineWidth = (p.w + (mask ? 2 : 0)) * s;
        ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Z(pts[0][1]));
        for (const q of pts) ctx.lineTo(X(q[0]), Z(q[1]));
        ctx.stroke();
      }
    }
  };
  return { areas, strokes };
}

const drain = g => { for (;;) { const r = g.next(); if (r.done) return r.value; } };

// Shade pools and leaf litter (see paintGroundSteps' litter()) into any 2D context whose pixel (0, 0) is world (x0, z0)
// at s px/m. onRoad(x, z): the road keeps only a few loose leaves. world: each tree's loose leaves from its own seeded
// stream (the streamed town: a tree by a seam paints the same leaves into both tiles' canvases).
export function* paintLitterSteps(ctx, x0, z0, s, items, onRoad, world = false) {
  const shared = rng(7), sun = THREE.MathUtils.degToRad(palette.sunAzimuth);
  const dx = -Math.sin(sun), dz = Math.cos(sun), ang = Math.atan2(dz, dx); // away from the sun, in canvas axes (+z down)
  const leaves = (palette.litter || ['#c9782e']).map(h => new THREE.Color(h));
  const X = x => (x - x0) * s, Z = z => (z - z0) * s;
  const rgba = (c, a) => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
  const sh = new THREE.Color(palette.canopyShade || '#5a5448'), tmp = new THREE.Color();
  const shadeIn = rgba(sh, 0.12), shadeMid = rgba(sh, 0.05), clear = rgba(sh, 0); // faint: the real cast shadow is shadows.js; this is only contact shade (and all there is past the sun box)
  // pass 1: shade pools, an ellipse stretched away from the low sun
  let cnt = 0;
  for (const t of items) {
    if ((++cnt & 63) === 0) yield 'p-litter';
    if (t.ghost) continue; // (trees.js: a tree taken off a sports field)
    const R = t.r * s;
    ctx.setTransform(Math.cos(ang) * 1.9, Math.sin(ang) * 1.9, -Math.sin(ang), Math.cos(ang), X(t.x) + dx * t.r * 0.9 * s, Z(t.z) + dz * t.r * 0.9 * s);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.1);
    g.addColorStop(0, shadeIn); g.addColorStop(0.55, shadeMid); g.addColorStop(1, clear);
    ctx.fillStyle = g; ctx.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // pass 2: a wash of the tree's own leaf colour round the trunk, then loose leaves
  yield 'p-litter';
  for (const t of items) {
    if ((++cnt & 31) === 0) yield 'p-litter';
    const lr = world ? rng((Math.imul(Math.round(t.x * 10), 73856093) ^ Math.imul(Math.round(t.z * 10), 19349663) ^ 0x1eaf) >>> 0) : shared;
    const x = X(t.x), y = Z(t.z), R = t.r * 1.25 * s, draw = !t.ghost; // a ghost draws its random numbers, paints nothing
    tmp.copy(t.c).convertLinearToSRGB();
    if (!t.conifer && draw) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, rgba(tmp, 0.34)); g.addColorStop(0.7, rgba(tmp, 0.16)); g.addColorStop(1, rgba(tmp, 0));
      ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
    }
    const n = t.conifer ? 6 : 14 + t.r * 6;
    for (let i = 0; i < n; i++) {
      const a = lr() * Math.PI * 2, d = t.r * 1.5 * Math.sqrt(lr()) * (lr() < 0.15 ? 1.8 : 1);
      const wx = t.x + Math.cos(a) * d + dx * lr() * 1.5, wz = t.z + Math.sin(a) * d + dz * lr() * 1.5;
      if (onRoad(wx, wz) && lr() < 0.85) continue; // the road keeps only a few
      const c = t.conifer ? leaves[leaves.length - 1] : lr() < 0.6 ? tmp : leaves[Math.floor(lr() * leaves.length)];
      ctx.fillStyle = rgba(c, 0.45 + lr() * 0.45);
      const w = (0.35 + lr() * 0.5) * s, hh = w * (0.6 + lr() * 0.6);
      if (draw) ctx.fillRect(X(wx) - w / 2, Z(wz) - w / 2, w, hh);
    }
  }
}
// The reach of a tree's litter past its trunk (m): the shade pool's far end, the farthest loose leaf.
export const LITTER_REACH = r => r * 3.2 + 2;
export const paintGround = (...a) => drain(paintGroundSteps(...a));

// Soft patches anchored to the world, not to the canvas (the streamed town): each `cell` m square of the world gets
// its own seeded set, and a canvas paints every patch that can reach it, so two tiles agree across their seam.
function* worldPatches(field, cell, perCell, reach, seed, draw) {
  const i0 = Math.floor((field.x0 - reach) / cell), i1 = Math.floor((field.x0 + field.W + reach) / cell);
  const j0 = Math.floor((field.z0 - reach) / cell), j1 = Math.floor((field.z0 + field.D + reach) / cell);
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const r = rng((Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ seed) >>> 0);
      for (let k = 0; k < perCell; k++) draw(r, (i + r()) * cell, (j + r()) * cell);
    }
    yield 'p-wp';
  }
}

// The painter as a generator (yields between passes) so the streamed town can spread a tile over frames.
// opts.surface: a surface field already made (roads.js surfaceFieldSteps; else it is made here); opts.world: anchor the
// soft patches to the world (seamless tiles); opts.seed: the seed of the fine dabs.
// A world (tile) canvas is painted EDGE_PAD texels past each side of its rect, from the same world-anchored sources as
// the neighbour, so a tile's texture filters and mips across its seam as if the neighbour went on (clamped at its own
// edge it showed a hard step there); texture.userData.rect is then the canvas's world rect, which the shaders map by.
const EDGE_PAD = 8;
export function* paintGroundSteps(data, field0, renderer, opts = {}) {
  const s = Math.min(field0.paintScale ?? 2, 2, 4096 / Math.max(field0.W, field0.D)); // pixels per metre
  const pad = opts.world ? EDGE_PAD : 0, field = pad ? { ...field0, x0: field0.x0 - pad / s, z0: field0.z0 - pad / s, W: field0.W + 2 * pad / s, D: field0.D + 2 * pad / s } : field0;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(field0.W * s) + 2 * pad; canvas.height = Math.ceil(field0.D * s) + 2 * pad;
  const ctx = canvas.getContext('2d'), Wpx = canvas.width, Hpx = canvas.height;
  ctx.fillStyle = palette.ground; ctx.fillRect(0, 0, Wpx, Hpx);
  const p = painter(ctx, data, field, s);
  p.areas(SOFT_AREAS, false);
  yield 'p-areas';

  // big soft lawn patches, 40-170 m across: dried gold, greener, tan
  const r = rng(opts.seed ?? 1), lawn = palette.lawnPatches || [palette.grass];
  if (opts.world) {
    yield* worldPatches(field, 150, 5, 170, 0x51ed, (q, wx, wz) => {
      const x = (wx - field.x0) * s, y = (wz - field.z0) * s, rad = (40 + q() * 130) * s, c = new THREE.Color(lawn[Math.floor(q() * lawn.length)]);
      const rgb = `${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)}`, a = 0.16 + q() * 0.2;
      if (x + rad < 0 || y + rad < 0 || x - rad > Wpx || y - rad > Hpx) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.6, `rgba(${rgb},${a * 0.6})`); g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    });
  } else for (let i = 0; i < field.W * field.D / 4500; i++) {
    const x = r() * Wpx, y = r() * Hpx, rad = (40 + r() * 130) * s, c = new THREE.Color(lawn[Math.floor(r() * lawn.length)]);
    const rgb = `${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)}`, a = 0.16 + r() * 0.2;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.6, `rgba(${rgb},${a * 0.6})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  p.areas(PAINTED_HARD, false);
  yield 'p-hard';

  // variation: medium soft patches, then small dabs, both faint so the palette still reads
  if (opts.world) {
    yield* worldPatches(field, 100, Math.round(100 * 100 * 3.46 / 9000), 40, 0x2b7, (q, wx, wz) => { // the Center's density (~1.86 px/m)
      const x = (wx - field.x0) * s, y = (wz - field.z0) * s, rad = (8 + q() * 30) * s, light = q() < 0.5;
      if (x + rad < 0 || y + rad < 0 || x - rad > Wpx || y - rad > Hpx) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, light ? 'rgba(40,40,10,0.09)' : 'rgba(255,250,220,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    });
  } else for (let i = 0; i < Wpx * Hpx / 9000; i++) {
    const x = r() * Wpx, y = r() * Hpx, rad = (8 + r() * 30) * s;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, r() < 0.5 ? 'rgba(40,40,10,0.09)' : 'rgba(255,250,220,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  yield 'p-var';
  for (let i = 0; i < Wpx * Hpx / 120; i++) {
    if (opts.world && (i & 4095) === 4095) yield 'p-dabs';
    ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.035)';
    ctx.fillRect(r() * Wpx, r() * Hpx, 1 + r() * 2 * s, 1 + r() * 2 * s);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (pad) tex.userData.rect = new THREE.Vector4(field.x0, field.z0, Wpx / s, Hpx / s);
  // crisp roads, curbs, sidewalks, footways and lots: a signed-distance texture the terrain shader reads beside the paint
  tex.userData.surface = opts.surface || surfaceField(data, field0, renderer, field.styleTransform);
  yield 'p-tex';

  // tree mask, 1 px per metre, one channel per kind (additive, so overlaps keep every kind)
  const m = document.createElement('canvas');
  m.width = Math.ceil(field0.W); m.height = Math.ceil(field0.D);
  const mc = m.getContext('2d', { willReadFrequently: true });
  mc.globalCompositeOperation = 'lighter';
  const mp = painter(mc, data, field0, 1);
  mp.areas(HARD_AREAS, true); mp.strokes(true);
  yield 'p-mask';
  let px = mc.getImageData(0, 0, m.width, m.height).data;
  const maskAt = (x, z) => {
    const i = Math.floor(x - field0.x0), j = Math.floor(z - field0.z0);
    if (i < 0 || j < 0 || i >= m.width || j >= m.height) return 8;
    const k = (j * m.width + i) * 4;
    return (px[k] > 127 ? 1 : 0) | (px[k + 1] > 127 ? 2 : 0) | (px[k + 2] > 127 ? 4 : 0);
  };
  const blocked = (x, z) => maskAt(x, z) !== 0;

  // Shade pools and leaf litter under the trees. items: [{ x, z, r: crown radius (m), c: THREE.Color (linear), conifer }]
  const litter = items => drain(litterSteps(items));
  const litterSteps = function* (items) {
    out.litterItems = items; // grass.js lays real leaves (and the turf mask's litter channel) from the same trees
    yield* paintLitterSteps(ctx, field.x0, field.z0, s, items, (x, z) => (maskAt(x, z) & 1) !== 0, !!opts.world);
    tex.needsUpdate = true;
  };
  // release(): drop the tree mask once nothing places trees any more (the streamed town frees it per tile)
  // The streamed town frees the canvas once it is on the GPU, but keeps its four rims (R m wide) for neighbours built
  // later: their trees by the seam paint their shade and litter into a rim (paintEdges), which is copied back into the
  // texture in place. keepEdges(R) before the canvas goes.
  let edges = [];
  const keepEdges = R => {
    const r = Math.round(R * s), W = canvas.width, H = canvas.height;
    edges = [[0, 0, W, r], [0, H - r, W, r], [0, 0, r, H], [W - r, 0, r, H]].map(([x, y, w, h]) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h);
      return { c, x, y, w, h, box: [field.x0 + x / s, field.z0 + y / s, field.x0 + (x + w) / s, field.z0 + (y + h) / s] };
    });
  };
  const paintEdges = function* (items, onRoad, renderer, alive = () => true) { // (a generator: yields between pieces of work)
    for (const e of edges) {
      const mine = items.filter(t => { const q = LITTER_REACH(t.r); return t.x + q > e.box[0] && t.x - q < e.box[2] && t.z + q > e.box[1] && t.z - q < e.box[3]; });
      if (!mine.length) continue;
      yield* paintLitterSteps(e.c.getContext('2d'), e.box[0], e.box[1], s, mine, onRoad, true);
      yield;
      if (!alive()) return;
      const src = new THREE.CanvasTexture(e.c);
      renderer.copyTextureToTexture(src, tex, null, new THREE.Vector2(e.x, Hpx - e.y - e.h)); // (the texture is flipped: rows count up from the canvas bottom)
      src.dispose();
    }
  };
  const out = { texture: tex, blocked, maskAt, litter, litterSteps, litterItems: null, canvas, keepEdges, paintEdges, release: () => { px = new Uint8Array(4); m.width = m.height = 1; } };
  return out;
}
