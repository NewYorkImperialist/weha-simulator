// buildings.js: every ordinary building, extruded from its OSM footprint.
//
// - Each building stands on a level pad: the median ground height along its outline. Walls start below the lowest
//   ground point so nothing floats on a slope; facade details are measured from the pad so doors and floors line up.
// - Each building gets a West Hartford style (classify()): painted clapboard house, brick apartment block, downtown
//   brick storefront block, civic (brick or white with white trim) or concrete parking garage. OSM rarely tags
//   these here, so untagged footprints are sorted by size, by whether they sit in the downtown core (CORE) and by
//   whether they front a main road.
// - Houses get a pitched roof (gabled mostly, some hipped) chosen by hash even without roof:shape, over the
//   footprint's minimum-area rectangle, when the footprint is close to that rectangle. OSM roof:shape still wins.
//   Flat roofs get a parapet.
// - Everything is batched into ~250 m chunks: one merged geometry and one draw call per chunk, all sharing ONE
//   ShaderMaterial. The shader draws clapboard, windows with casings and shutters, storefronts, lintels, garage
//   slots, floor lines, a base course and a cornice band from per-vertex attributes (no textures, no extra
//   geometry), and fades the detail out with distance before it can shimmer.
// - Landmark ids (src/landmarks/) are skipped here; they still collide via their footprint.
import * as THREE from 'three';
import { U, LIGHT, FOG, palette } from './look.js';
import { toPts, hash, area, inside, Grid } from './geom.js';

const CHUNK_M = 250;
const HOUSE = new Set(['house', 'detached', 'semidetached_house', 'terrace', 'bungalow', 'shed', 'garage', 'hut', 'cabin', 'farm', 'carport']);
const SHOP = new Set(['commercial', 'retail', 'office', 'supermarket', 'hotel', 'bank', 'restaurant', 'kiosk']);
const CIVIC = new Set(['church', 'chapel', 'cathedral', 'synagogue', 'mosque', 'temple', 'public', 'civic', 'school',
  'government', 'library', 'fire_station', 'townhall', 'kindergarten']);
const CIVIC_NAME = /church|synagogue|temple|chapel|library|town hall|police|fire dep|fire station|school|armory/i;
const CHURCH = /church|chapel|synagogue|temple|beit|beth/i;
// The downtown core (local metres): Farmington Ave from about Ardmore Rd to Main St, LaSalle Rd, North and South
// Main around the Center, and Blue Back Square. Inside it, big or main-road-fronting buildings are brick storefronts.
const CORE = [[-345, -15], [-120, -110], [-60, -330], [70, -330], [90, -200], [320, -200], [330, 330], [160, 360],
  [20, 420], [-80, 330], [-200, 230], [-345, 60]];
// facade types, shared with the shader (aExt.y = type + 10 * variant)
const T = { brick: 1, shop: 2, house: 3, garage: 4, civic: 5 };

// Per vertex: position, normal, color, aFac (u along the wall, v above the pad, wall top above the pad, kind),
// aStyle (floor height, window width, bay width, span of whole bays), aExt (u at the wall's far corner, style code).
// kind 0 = roof, 1 = facade, 2 = plain wall.
class Batch {
  constructor() { this.P = []; this.N = []; this.C = []; this.F = []; this.S = []; this.E = []; }
  tri(verts, n, col, fac = [], style = NO_STYLE, ext = NO_EXT) { // verts: [[x, y, z], [u, v]?]
    for (const [p, uv] of verts) {
      this.P.push(...p); this.N.push(...n); this.C.push(...col);
      this.F.push(uv ? uv[0] : 0, uv ? uv[1] : 0, fac[0] ?? 0, fac[1] ?? 0); this.S.push(...style); this.E.push(...ext);
    }
  }
  quad(a, b, c, d, n, col, fac, style, ext) { this.tri([a, b, c, a, c, d], n, col, fac, style, ext); }
  mesh(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3));
    g.setAttribute('aFac', new THREE.Float32BufferAttribute(this.F, 4));
    g.setAttribute('aStyle', new THREE.Float32BufferAttribute(this.S, 4));
    g.setAttribute('aExt', new THREE.Float32BufferAttribute(this.E, 2));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, material);
  }
}
const NO_STYLE = [3.6, 0, 1, 0], NO_EXT = [0, 0];
const rgb = (hex, k = 1) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };
const pick = (list, h) => list[Math.min(list.length - 1, Math.floor(h * list.length))];

// Outward wall normal of edge a->b (outer rings are counter-clockwise in x/z, holes the other way; fetch_campus.py
// orients them), so this points away from the solid for both.
const outward = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [dz / L, 0, -dx / L]; };

// Miter-offset a ring by d metres toward its solid side.
function inset(r, d) {
  return r.map((p, i) => {
    const n1 = outward(r[(i - 1 + r.length) % r.length], p), n2 = outward(p, r[(i + 1) % r.length]);
    let mx = n1[0] + n2[0], mz = n1[2] + n2[2]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = d / Math.max(0.5, mx * n1[0] + mz * n1[2]);
    return [p[0] - mx * k, p[1] - mz * k];
  });
}

// Walls of one ring from y0 to y1. Window bays are centred on each wall, so corners never cut a window in half.
function walls(B, r, y0, y1, base, top, col, kind, style, code = 0) {
  const bay = style[2];
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.05) continue;
    let count = Math.max(0, Math.floor((L - 1) / bay));
    if (code % 10 === T.house && count >= 4 && count % 2 === 0) count--; // colonial symmetry: odd bays, door in the middle
    const o = (L - count * bay) / 2, st = [style[0], style[1], bay, count * bay];
    const v0 = y0 - base, v1 = y1 - base;
    B.quad([[a[0], y0, a[1]], [-o, v0]], [[b[0], y0, b[1]], [L - o, v0]], [[b[0], y1, b[1]], [L - o, v1]], [[a[0], y1, a[1]], [-o, v1]],
      outward(a, b), col, [top, kind], st, [L - o, code]);
  }
}

function cap(B, rings, y, col) {
  const V = THREE.Vector2, contour = rings[0].map(p => new V(p[0], p[1])), holes = rings.slice(1).map(r => r.map(p => new V(p[0], p[1])));
  const all = [contour, ...holes].flat();
  for (const f of THREE.ShapeUtils.triangulateShape(contour, holes)) B.tri(f.map(i => [[all[i].x, y, all[i].y]]), [0, 1, 0], col);
}

// Minimum-area rectangle over the convex hull edges: [cx, cz, ux, uz (long axis), L, W].
function obb(r) {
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

// Gabled, hipped or pyramidal roof over the rectangle, ridge along the long axis, 0.4 m overhang.
function pitchedRoof(B, box, shape, eave, rise, wallCol, roofCol, base, code) {
  const [cx, cz, ux, uz, L0, W0] = box, ov = 0.4, L = L0 / 2 + ov, W = W0 / 2 + ov;
  const at = (s, t, y) => [cx + ux * s - uz * t, eave + y, cz + uz * s + ux * t];
  const half = shape === 'gabled' ? L : shape === 'pyramidal' ? 0 : Math.max(0, L - W);
  const ridge = rise * (W / (W0 / 2)); // the overhang continues the slope down past the eave line
  const yE = rise - ridge;
  const face = (a, b, c, d) => { // planar quad (or triangle when c == d), normal from its corners
    const e1 = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), e2 = new THREE.Vector3(...c).sub(new THREE.Vector3(...a));
    const n = e1.cross(e2).normalize(); if (n.y < 0) n.negate();
    B.tri([[a], [b], [c]], n.toArray(), roofCol);
    if (c !== d) B.tri([[a], [c], [d]], n.toArray(), roofCol);
  };
  const r0 = at(-half, 0, rise), r1 = at(half, 0, rise);
  face(at(-L, -W, yE), at(L, -W, yE), r1, r0);
  face(at(L, W, yE), at(-L, W, yE), r0, r1);
  if (shape === 'gabled') { // gable end walls, on the wall plane (plain: no windows, but clapboard and trim)
    for (const sgn of [-1, 1]) {
      const a = at(sgn * L0 / 2, -W0 / 2, 0), b = at(sgn * L0 / 2, W0 / 2, 0), c = at(sgn * L0 / 2, 0, rise);
      B.tri([[a, [0, a[1] - base]], [b, [0, b[1] - base]], [c, [0, c[1] - base]]], [ux * sgn, 0, uz * sgn], wallCol, [1e4, 2], NO_STYLE, [1e4, code]);
    }
  } else {
    face(at(L, -W, yE), at(L, W, yE), r1, r1);
    face(at(-L, W, yE), at(-L, -W, yE), r0, r0);
  }
}

// A brick chimney on a house: a box through the roof near one gable end.
function chimney(B, box, eave, rise, j) {
  const [cx, cz, ux, uz, L0, W0] = box, s = (j > 0.5 ? 1 : -1) * (L0 / 2 - 0.6), t = (hash(j) - 0.5) * W0 * 0.3, hw = 0.45, hd = 0.35;
  const y0 = eave, y1 = eave + rise + 0.9, col = rgb(pick(palette.brickWalls, hash(j * 7)), 0.95);
  const P = (a, b) => [cx + ux * (s + a) - uz * (t + b), cz + uz * (s + a) + ux * (t + b)];
  const ring = [P(-hd, -hw), P(hd, -hw), P(hd, hw), P(-hd, hw)];
  if (area(ring) < 0) ring.reverse();
  walls(B, ring, y0, y1, y0, 0, col, 2, NO_STYLE, T.brick);
  cap(B, [ring], y1, rgb(palette.roof, 0.6));
}

// Distance from any outline point to the nearest main-road segment (only asked for buildings in the core).
function nearRoad(outer, segs) {
  let best = Infinity;
  for (const [px, pz] of outer) for (const [ax, az, bx, bz, hw] of segs) {
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(px - ax - dx * t, pz - az - dz * t) - hw);
  }
  return best;
}

// West Hartford style of one building: which facade, colours, rhythm and roof.
function classify(b, A, core, front, j) {
  const k = b.kind, nm = b.name || '';
  if (k === 'parking' || (/garage/i.test(nm) && A > 600) || (k === 'garages' && A > 600)) return 'garage';
  if (CIVIC.has(k) || CIVIC_NAME.test(nm)) return 'civic';
  if (HOUSE.has(k) || k === 'garages') return 'house';
  if (SHOP.has(k)) return 'shop';
  if (k === 'residential' || k === 'apartments') return core ? (front ? 'shop' : 'brick') : A < 450 ? 'house' : 'brick';
  if (core) return front || A > 1200 ? 'shop' : A < 230 ? 'house' : 'brick';
  return A < 330 ? 'house' : A < 900 && j < 0.6 ? 'house' : 'brick';
}

const drain = g => { for (;;) { const r = g.next(); if (r.done) return r.value; } };
export const buildBuildings = (...a) => drain(buildingsSteps(...a));
let SHARED = null;
// The builder as a generator (yields every few dozen footprints) so the streamed town can spread a tile over frames.
// opts.material: share one material across calls (the streamed town: one program, one uniform set for every tile);
// opts.chunk: batch size in metres (default 250).
export function* buildingsSteps(data, heightAt, skip = new Set(), styleTransform = null, opts = {}) {
  const CHUNK = opts.chunk ?? CHUNK_M;
  const chunks = new Map(), grid = new Grid(16), records = [];
  let nb = 0;
  let extruded = 0;
  const count = {};
  const segs = [];
  for (const p of data.paths) if (p.k === 'road' && p.w >= 10) for (let i = 0; i + 3 < p.p.length; i += 2) segs.push([p.p[i], p.p[i + 1], p.p[i + 2], p.p[i + 3], p.w / 2]);
  for (const b of data.buildings) {
    if ((++nb & 63) === 0) yield;
    const rings = b.rings.map(toPts), outer = rings[0];
    // level pad: median ground along the outline (sampled every ~4 m)
    const g = [];
    for (let i = 0; i < outer.length; i++) {
      const p = outer[i], q = outer[(i + 1) % outer.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4));
      for (let k = 0; k < n; k++) g.push(heightAt(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n));
    }
    g.sort((x, y) => x - y);
    const base = g[g.length >> 1], foot = g[0] - 0.6, top = base + b.h;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of outer) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    const rec = { id: b.id, name: b.name, rings, base, top, h: b.h, box: [x0, z0, x1, z1] };
    records.push(rec);
    grid.add(rec, x0, z0, x1, z1);
    if (skip.has(b.id)) continue;
    extruded++;

    const key = `${Math.floor((x0 + x1) / 2 / CHUNK)},${Math.floor((z0 + z1) / 2 / CHUNK)}`;
    if (!chunks.has(key)) chunks.set(key, new Batch());
    const B = chunks.get(key), j = hash(b.id), j2 = hash(b.id + 'c'), j3 = hash(b.id + 'r');
    const A = Math.abs(area(outer));
    const stylePoint = styleTransform ? styleTransform((x0 + x1) / 2, (z0 + z1) / 2) : [(x0 + x1) / 2, (z0 + z1) / 2];
    const core = inside([CORE], stylePoint[0], stylePoint[1]);
    const front = core && nearRoad(outer, segs) < 14;
    const cls = classify(b, A, core, front, j);
    count[cls] = (count[cls] ?? 0) + 1;
    const lit = (hex, d = 0.05) => { const c = new THREE.Color(hex), h = {}; c.getHSL(h); return c.setHSL(h.h, h.s, h.l + (j - 0.5) * 2 * d).toArray(); };

    // facade grammar per style: [type, wall colour, floor height, window width, bay width, roof colour, roof shape]
    let type, wall, fh, ww, bay, roofCol = rgb(palette.roof, 0.94 + j * 0.12), shape = null, variant = 0, pitch = 30;
    const lvH = b.lv ? (b.h - 1.5) / b.lv : 0;
    const rf = b.roof == null ? undefined : b.roof === 'flat' ? null : b.roof; // a mapped or measured roof shape wins ('flat': none)
    if (cls === 'house') {
      type = T.house; wall = lit(pick(palette.houseWalls, j2), 0.025);
      fh = lvH ? Math.min(3.4, Math.max(2.6, lvH)) : 2.9; ww = 0.95; bay = 2.7 + hash(b.id + 'b') * 0.8;
      roofCol = rgb(pick(palette.houseRoofs, j3), 0.92 + j * 0.16);
      shape = rf !== undefined ? rf : j3 < 0.72 ? 'gabled' : 'hipped'; pitch = 30 + hash(b.id + 'p') * 12;
      variant = hash(b.id + 's') < 0.78 ? Math.floor(hash(b.id + 'S') * 4) : 9; // 9: no shutters
      if (b.kind === 'garage' || b.kind === 'garages' || b.kind === 'shed' || A < 40) variant = 8; // outbuilding: no windows
    } else if (cls === 'shop') {
      type = T.shop; wall = lit(j2 < 0.18 ? palette.stoneWall : pick(palette.brickWalls, (j2 - 0.18) / 0.82), 0.04);
      fh = lvH ? Math.min(4.5, Math.max(3.2, lvH)) : 3.5; ww = 1.1 + hash(b.id + 'w') * 0.5; bay = ww + 1.3 + hash(b.id + 'b') * 1.0;
      shape = rf ?? null;
    } else if (cls === 'garage') {
      type = T.garage; wall = lit(palette.concrete, 0.03); fh = lvH ? Math.min(3.6, Math.max(2.8, lvH)) : 3.1; ww = 0; bay = 7.5;
      roofCol = rgb(palette.concrete, 0.82);
    } else if (cls === 'civic') {
      type = T.civic; wall = lit(CHURCH.test(b.name || '') || b.kind === 'church' ? (j2 < 0.55 ? palette.civicWhite : pick(palette.brickWalls, j3)) : pick(palette.brickWalls, j3), 0.03);
      fh = lvH ? Math.min(5, Math.max(3.2, lvH)) : 4.2; ww = 1.3; bay = 3.4;
      roofCol = rgb(pick(palette.houseRoofs, j3), 0.9); shape = rf !== undefined ? rf : 'hipped'; pitch = 32;
    } else {
      type = T.brick; wall = lit(pick(palette.brickWalls, j2), 0.04);
      fh = lvH ? Math.min(4.5, Math.max(2.8, lvH)) : 3.0; ww = 1.1 + hash(b.id + 'w') * 0.4; bay = ww + 1.4 + hash(b.id + 'b') * 1.0;
      shape = rf !== undefined ? rf : !core && A < 2500 && j3 < 0.45 ? 'hipped' : null; pitch = 24;
      if (shape) roofCol = rgb(pick(palette.houseRoofs, j3), 0.92 + j * 0.16);
    }
    const style = [fh, ww, bay, 0], code = type + 10 * variant;

    const box = shape ? obb(outer) : null;
    const pitched = box && rings.length === 1 && A / box[6] > 0.72;
    if (pitched) {
      if (b.pitch > 5 && b.pitch < 70) pitch = b.pitch; // a measured pitch wins (the streamed town: CT 3D Buildings)
      const rise = Math.min(box[5] / 2 * Math.tan(THREE.MathUtils.degToRad(pitch)), b.h * 0.45), eave = top - rise;
      for (const r of rings) walls(B, r, foot, eave, base, eave - base, wall, variant === 8 ? 2 : 1, style, code);
      pitchedRoof(B, box, shape, eave, rise, wall, roofCol, base, code);
      if (type === T.house && variant !== 8 && A > 60 && hash(b.id + 'h') < 0.6) chimney(B, box, eave, rise, j);
    } else if (type !== T.house && area(outer) > 80) { // flat roof with a 0.7 m parapet
      const par = top + 0.7, trim = rgb(type === T.garage ? palette.concrete : type === T.civic ? palette.paintTrim : palette.trim), ins = rings.map(r => inset(r, 0.3));
      for (const r of rings) walls(B, r, foot, par, base, par - base, wall, 1, style, code);
      for (const r of ins) walls(B, [...r].reverse(), top, par, base, 0, type === T.garage ? wall : trim, 2, NO_STYLE, T.brick); // inner face, facing the roof
      rings.forEach((r, k) => { const s = ins[k]; // parapet top
        for (let i = 0; i < r.length; i++) { const n = (i + 1) % r.length;
          B.quad([[r[i][0], par, r[i][1]]], [[r[n][0], par, r[n][1]]], [[s[n][0], par, s[n][1]]], [[s[i][0], par, s[i][1]]], [0, 1, 0], trim); } });
      cap(B, ins, top, roofCol);
    } else {
      for (const r of rings) walls(B, r, foot, top, base, top - base, wall, variant === 8 ? 2 : 1, style, code);
      cap(B, rings, top, roofCol);
    }
  }

  yield;
  const material = opts.material === true ? (SHARED ??= buildingMaterial()) : opts.material || buildingMaterial(), group = new THREE.Group();
  let triangles = 0;
  for (const B of chunks.values()) { const m = B.mesh(material); m.castShadow = true; triangles += B.P.length / 9; group.add(m); }
  return { group, grid, records, material, stats: { buildings: extruded, chunks: chunks.size, drawCalls: chunks.size, triangles, styles: count } };
}

// The ONE material for every extruded building. Facade types come from aExt.y (see T): brick, shop (brick with a
// storefront ground floor), house (painted clapboard, cased windows, shutters), garage (open slots), civic.
function buildingMaterial() {
  const c = hex => new THREE.Color(hex);
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexColors: true,
    uniforms: { ...U, uTrim: { value: c(palette.trim) }, uBase: { value: c(palette.base) }, uGlass: { value: c(palette.glass) },
      uPaint: { value: c(palette.paintTrim) }, uFrame: { value: c(palette.shopFrame) }, uShut: { value: palette.shutters.map(c) } },
    vertexShader: /* glsl */`
      attribute vec4 aFac, aStyle; attribute vec2 aExt;
      varying vec3 vWorld, vN, vCol; varying vec4 vFac, vStyle; varying vec2 vExt;
      void main() {
        vWorld = position; vN = normal; vCol = color; vFac = aFac; vStyle = aStyle; vExt = aExt;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform vec3 uTrim, uBase, uGlass, uSkyMid, uPaint, uFrame, uShut[4];
      varying vec3 vWorld, vN, vCol; varying vec4 vFac, vStyle; varying vec2 vExt;
      float rect(vec2 p, vec2 h, float fw) { vec2 q = abs(p) - h; return 1.0 - smoothstep(-fw, fw, max(q.x, q.y)); }
      float band(float x, float a, float b, float fw) { return smoothstep(a - fw, a + fw, x) * (1.0 - smoothstep(b - fw, b + fw, x)); }
      void main() {
        vec3 n = normalize(vN), col = vCol;
        float u = vFac.x, v = vFac.y, top = vFac.z, kind = vFac.w;
        if (kind > 0.5) {
          float code = vExt.y + 0.5, type = floor(mod(code, 10.0)), vari = floor(code / 10.0);
          bool house = abs(type - 3.0) < 0.5, shop = abs(type - 2.0) < 0.5, garage = abs(type - 4.0) < 0.5, civic = abs(type - 5.0) < 0.5;
          float fw = max(fwidth(u), fwidth(v)) + 1e-4, fv = fwidth(v) + 1e-4;
          float detail = 1.0 - smoothstep(0.12, 0.5, fw);                 // fade fine lines out with distance
          if (garage) detail = 1.0 - smoothstep(0.4, 1.2, fw);           // deck slots are big: keep them further
          vec3 trim = house || civic ? uPaint : uTrim;
          float fh = vStyle.x, ww = vStyle.y, bay = vStyle.z, span = vStyle.w;
          float inSpan = step(0.0, u) * step(u, span);
          if (house) {
            // clapboard: 0.2 m courses; each board darkens toward its top, tucked under the lap of the one above
            float cb = fract(v / 0.2), k = 1.0 - smoothstep(0.012, 0.05, fv);
            col *= 1.0 - k * (0.035 * cb + 0.09 * smoothstep(0.8, 1.0, cb));
            float dc = min(u - (span - vExt.x), vExt.x - u);              // corner boards
            col = mix(col, trim, 1.0 - smoothstep(0.16 - fw, 0.16 + fw, dc));
            col = mix(col, trim, smoothstep(top - 0.24 - fw, top - 0.24 + fw, v) * step(kind, 1.5)); // eave frieze board
          }
          col = mix(col, uBase * (house ? 0.85 : 1.0), 1.0 - smoothstep(0.55 - fw, 0.55 + fw, v)); // base course / foundation
          if (kind < 1.5) {
            if (!house) col = mix(col, garage ? col * 1.06 : trim, smoothstep(top - 0.5 - fw, top - 0.5 + fw, v)); // cornice band
            float sf = shop ? max(4.2, fh * 1.2) : 0.0;                    // storefront height
            float vv = v - sf, fl = floor(vv / fh), fy = vv - fl * fh;
            float lines = civic || house ? 0.0 : 0.07;
            col *= 1.0 - lines * detail * step(0.5, fl) * (1.0 - smoothstep(0.05, 0.05 + fw, abs(fy - 0.06))); // floor lines
            float cx = (fract(u / bay) - 0.5) * bay;
            float wh = fh * (civic ? 0.6 : house ? 0.5 : 0.52), sill = fh * (civic ? 0.22 : house ? 0.32 : 0.3);
            float on = inSpan * step(0.6, v) * step(sf + 0.3, v) * step(sf + fl * fh + sill + wh, top - (house ? 0.4 : 0.85)) * (garage ? 0.0 : 1.0); // whole windows only
            // the average a distant facade reads as: glass coverage, deck openings, storefront glass
            float cover = garage ? inSpan * step(1.0, v) * step(v, top - 1.2) * (fh - 1.6) / fh : shop && v < sf ? 0.5 * inSpan : on * ww * wh / (bay * fh);
            vec3 far = mix(col, garage ? uFrame * 0.6 : uGlass, cover * 0.8);
            if (detail > 0.0) {                                            // near detail only where it can show
              vec2 p = vec2(cx, fy - sill - wh * 0.5);
              float glass = rect(p, vec2(ww, wh) * 0.5, fw) * on;
              float frame = rect(p, vec2(ww, wh) * 0.5 + 0.09, fw) * on - glass, dark = 0.0, shut = 0.0, open = 0.0;
              if (house) {
                float mu = (1.0 - smoothstep(0.025, 0.025 + fw, abs(abs(p.x) - ww / 6.0))) + (1.0 - smoothstep(0.03, 0.03 + fw, abs(p.y)))
                         + (1.0 - smoothstep(0.02, 0.02 + fw, abs(abs(p.y) - wh * 0.25)));
                mu = min(mu, 1.0) * glass * (1.0 - smoothstep(0.03, 0.08, fw)); // six-over-six muntins, gone before they shimmer
                frame += mu; glass -= mu;
                float sw = ww * 0.45;
                shut = rect(vec2(abs(p.x) - ww * 0.5 - 0.1 - sw * 0.5, p.y), vec2(sw * 0.5, wh * 0.5 + 0.06), fw) * on * step(vari, 3.5);
                float nb = floor(span / bay + 0.5);                          // front door in the middle bay of odd-bay walls
                if (fl < 0.5 && nb > 2.5 && mod(nb, 2.0) > 0.5 && abs(floor(u / bay) - floor(nb * 0.5)) < 0.5) {
                  vec2 q = vec2(cx, v - 1.65);
                  float door = rect(q, vec2(0.5, 1.08), fw) * inSpan;
                  frame = rect(q, vec2(0.66, 1.2), fw) * inSpan - door; glass = 0.0;
                  shut = door; vari = min(vari, 3.0);
                }
              } else if (garage) {                                         // open decks: solid spandrel, slot above, piers
                float pier = smoothstep(bay * 0.5 - 0.35 - fw, bay * 0.5 - 0.35 + fw, abs(cx));
                open = band(fy, 1.05, fh - 0.12, fw) * (1.0 - pier) * step(0.5, fl + 1.0) * step(v, top - 1.2) * inSpan;
              } else if (shop && v < sf) {                                 // storefronts: glass between brick piers
                float sb = bay * 2.0, cs = (fract(u / sb) - 0.5) * sb;
                float zone = inSpan * (1.0 - smoothstep(sb * 0.5 - 0.3 - fw, sb * 0.5 - 0.3 + fw, abs(cs)));
                float g = band(v, 0.6, sf - 1.55, fv) * zone, tr = band(v, sf - 1.45, sf - 1.0, fv) * zone;
                float mull = (1.0 - smoothstep(0.05, 0.05 + fw, abs(cs))) * g;
                dark = band(v, 0.0, 0.6, fv) * zone + mull;                  // kick plate, mullion
                shut = band(v, sf - 1.0, sf - 0.35, fv) * zone;              // sign band, painted per shopfront
                vari = mod(floor(u / sb) * 3.0 + floor(top * 0.37), 4.0);
                glass = max(g - mull, tr * 0.85);
                frame = band(v, sf - 0.35, sf, fv) * inSpan + band(v, sf - 1.55, sf - 1.45, fv) * zone;     // limestone band, transom bar
              } else {                                                     // limestone lintels and sills
                float lintel = rect(p - vec2(0.0, wh * 0.5 + 0.2), vec2(ww * 0.5 + 0.18, 0.13), fw), sl = rect(p + vec2(0.0, wh * 0.5 + 0.12), vec2(ww * 0.5 + 0.14, 0.06), fw);
                frame = max(frame, max(lintel, sl) * on);
              }
              float fres = pow(1.0 - abs(dot(n, normalize(cameraPosition - vWorld))), 2.0);
              vec3 g = mix(uGlass, uSkyMid, (shop && v < sf ? 0.22 : 0.0) + 0.3 * fres);
              if (shop && v < sf) g *= 0.72 + 0.28 * smoothstep(0.6, sf - 1.55, v); // shop interiors darken toward the floor
              vec3 near = mix(col, trim, clamp(frame, 0.0, 1.0));
              near = mix(near, uShut[int(min(vari, 3.0))], shut);
              near = mix(near, uFrame, clamp(dark, 0.0, 1.0));
              near = mix(near, g, clamp(glass, 0.0, 1.0));
              near = mix(near, uFrame * 0.55 + col * 0.12 * smoothstep(1.05, fh, fy), open);  // dark deck interior
              col = mix(far, near, detail);
            } else col = far;
          }
          if (abs(n.y) < 0.5) col *= mix(0.82, 1.0, smoothstep(-0.2, 1.2, v)); // contact darkening at the wall base
        } else if (n.y > 0.2 && n.y < 0.97) {                             // asphalt shingle courses on pitched roofs
          float tv = vWorld.y / 0.14, k = 1.0 - smoothstep(0.012, 0.035, fwidth(vWorld.y));
          col *= 1.0 - k * 0.12 * smoothstep(0.75, 1.0, fract(tv));
        }
        gl_FragColor = vec4(fog(twoTone(col, n, sunShadow(vWorld, n)), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
