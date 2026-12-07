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
// - Town footprints with assessor / imagery fields (the streamed town passes the raw tile record as b.ct) take their
//   style from house-style.js instead: wall finish (clapboard, brick, stucco, stone, shingle, Tudor half-timber,
//   concrete) and colour, storeys, shutters, a front door on the street wall, chimneys, cape dormers, two-family
//   stacked porches, door porticos, gambrel roofs, a main roof plus wing on L / T footprints, and the imagery roof
//   colour. Footprints without those fields (the default route) are built exactly as before.
// - Town houses take their lot plan from house-lots.js (the street side, roof parts, attached garage, split level,
//   low wing), shared with the driveway and dressing so they agree: a garage door on the wing or at the end of the
//   front wall, a one-storey wing on two-storey L / T houses, the half-level step of a split level, a brick or
//   concrete stoop at the door, chimneys by style (exterior end chimneys on colonials, central ones on old capes) and
//   window proportions by style and era (packed into aStyle.y: window width + 10 * height code).
import * as THREE from 'three';
import { U, LIGHT, FOG, palette } from './look.js';
import { toPts, hash, area, inside, Grid } from './geom.js';
import { townRecord, townStyle, roofColour } from './house-style.js';
import { outward, obb, rectParts } from './footprint.js';
import { lotContext, planFor } from './house-lots.js';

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

// Miter-offset a ring by d metres toward its solid side.
function inset(r, d) {
  return r.map((p, i) => {
    const n1 = outward(r[(i - 1 + r.length) % r.length], p), n2 = outward(p, r[(i + 1) % r.length]);
    let mx = n1[0] + n2[0], mz = n1[2] + n2[2]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = d / Math.max(0.5, mx * n1[0] + mz * n1[2]);
    return [p[0] - mx * k, p[1] - mz * k];
  });
}

// Whole window bays on a wall of length L (colonial symmetry: odd bays, door in the middle).
const bays = (L, bay, code, sym) => {
  const count = Math.max(0, Math.floor((L - 1) / bay));
  return code % 10 === T.house && sym && count >= 4 && count % 2 === 0 ? count - 1 : count;
};

// Walls of one ring from y0 to y1. Window bays are centred on each wall, so corners never cut a window in half.
// front: index of the edge that gets the front door (town houses; -1: the old rule, a door on every odd-bay wall).
function walls(B, r, y0, y1, base, top, col, kind, style, code = 0, front = -1, sym = true) {
  const bay = style[2];
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.05) continue;
    const count = bays(L, bay, code, sym);
    const o = (L - count * bay) / 2, st = [style[0], style[1], bay, count * bay];
    const v0 = y0 - base, v1 = y1 - base;
    B.quad([[a[0], y0, a[1]], [-o, v0]], [[b[0], y0, b[1]], [L - o, v0]], [[b[0], y1, b[1]], [L - o, v1]], [[a[0], y1, a[1]], [-o, v1]],
      outward(a, b), col, [top, kind], st, [L - o, code + (i === front ? 1000 : 0)]);
  }
}

function cap(B, rings, y, col) {
  const V = THREE.Vector2, contour = rings[0].map(p => new V(p[0], p[1])), holes = rings.slice(1).map(r => r.map(p => new V(p[0], p[1])));
  const all = [contour, ...holes].flat();
  for (const f of THREE.ShapeUtils.triangulateShape(contour, holes)) B.tri(f.map(i => [[all[i].x, y, all[i].y]]), [0, 1, 0], col);
}

// A planar quad (or triangle when c == d) with its normal from its corners, facing up (roofs, porch roofs).
function face(B, a, b, c, d, col) {
  const e1 = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), e2 = new THREE.Vector3(...c).sub(new THREE.Vector3(...a));
  const n = e1.cross(e2).normalize(); if (n.y < 0) n.negate();
  B.tri([[a], [b], [c]], n.toArray(), col);
  if (c !== d) B.tri([[a], [c], [d]], n.toArray(), col);
}

// Gambrel (Dutch colonial barn roof) over the rectangle: a steep lower slope to a break at 55 % of the half-width,
// a shallow upper slope to the ridge, five-sided gable end walls.
function gambrelRoof(B, box, eave, rise, wallCol, roofCol, base, code) {
  const [cx, cz, ux, uz, L0, W0] = box, w = W0 / 2, ov = 0.3, L = L0 / 2 + ov;
  const at = (s, t, y) => [cx + ux * s - uz * t, eave + y, cz + uz * s + ux * t];
  const tb = w * 0.55, yb = rise * 0.7, k = yb / (w - tb), ye = -k * 0.25;
  for (const g of [-1, 1]) {
    face(B, at(-L, g * (w + 0.25), ye), at(L, g * (w + 0.25), ye), at(L, g * tb, yb), at(-L, g * tb, yb), roofCol);
    face(B, at(-L, g * tb, yb), at(L, g * tb, yb), at(L, 0, rise), at(-L, 0, rise), roofCol);
  }
  for (const sgn of [-1, 1]) {
    const P = [at(sgn * L0 / 2, -w, 0), at(sgn * L0 / 2, -tb, yb), at(sgn * L0 / 2, 0, rise), at(sgn * L0 / 2, tb, yb), at(sgn * L0 / 2, w, 0)];
    for (let i = 1; i < 4; i++) B.tri([P[0], P[i], P[i + 1]].map(p => [p, [0, p[1] - base]]), [ux * sgn, 0, uz * sgn], wallCol, [1e4, 2], NO_STYLE, [1e4, code]);
  }
}

// Gabled, hipped or pyramidal roof over the rectangle, ridge along the long axis, 0.4 m overhang.
function pitchedRoof(B, box, shape, eave, rise, wallCol, roofCol, base, code) {
  if (shape === 'gambrel') return gambrelRoof(B, box, eave, rise, wallCol, roofCol, base, code);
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

// A brick chimney on a house: a box through the roof near one gable end ('end'), at the ridge's middle ('center', old
// capes), a third of the way along ('mid', ranches), or outside the gable wall from the ground up ('ext', colonials).
function chimney(B, box, eave, rise, j, pos = 'end', base = eave) {
  const [cx, cz, ux, uz, L0, W0] = box, sg = j > 0.5 ? 1 : -1, ext = pos === 'ext';
  const s = sg * (pos === 'center' ? 0 : pos === 'mid' ? L0 * 0.18 : ext ? L0 / 2 + 0.3 : L0 / 2 - 0.6);
  const t = ext || pos === 'center' ? 0 : (hash(j) - 0.5) * W0 * 0.3, hw = ext ? 0.5 : 0.45, hd = ext ? 0.3 : 0.35;
  const y0 = ext ? base - 0.3 : eave, y1 = eave + rise + 0.9, col = rgb(pick(palette.brickWalls, hash(j * 7)), 0.95);
  const P = (a, b) => [cx + ux * (s + a) - uz * (t + b), cz + uz * (s + a) + ux * (t + b)];
  const ring = [P(-hd, -hw), P(hd, -hw), P(hd, hw), P(-hd, hw)];
  if (area(ring) < 0) ring.reverse();
  walls(B, ring, y0, y1, y0, 0, col, 2, NO_STYLE, T.brick);
  cap(B, [ring], y1, rgb(palette.roof, 0.6));
}

// Gabled dormers on one slope (g = +1 / -1 across the ridge) of a gabled or hipped roof: a cape's half storey.
// Each is 9 triangles: a windowed front, its little gable, two cheeks and two roof planes.
function dormers(B, box, shape, g, eave, rise, wallCol, roofCol, base, code) {
  const [cx, cz, ux, uz, L0, W0] = box, w = W0 / 2, hw = 0.85;
  const at = (s, t, y) => [cx + ux * s - uz * g * t, eave + y, cz + uz * s + ux * g * t];
  const tf = w - 0.9, yf = rise * (1 - tf / w), dr = 0.55, fH = Math.min(1.45, rise - 0.3 - dr - yf);
  if (fH < 1.0 || tf < 1.5) return;
  const ye = yf + fH, yr = ye + dr, tAt = y => w * (1 - y / rise), te = tAt(ye), tr = tAt(yr);
  const lim = (shape === 'hipped' ? Math.max(0, L0 / 2 - w) + 0.4 : L0 / 2 - 0.9) - hw;
  const n = Math.min(3, Math.floor((2 * lim + 2 * hw) / 3.2));
  if (n < 1) return;
  const sp = Math.min(3.6, 2 * lim / Math.max(1, n - 1)), N = [-uz * g, 0, ux * g], S = [ux, 0, uz];
  const fh = (fH + 0.15) / 0.82, st = [fh, 0.75, 2 * hw, 2 * hw], top = 0.6 + fH;
  for (let k = 0; k < n; k++) {
    const s = n === 1 ? 0 : (k - (n - 1) / 2) * sp;
    const a = at(s - hw, tf, yf), b = at(s + hw, tf, yf), c = at(s + hw, tf, ye), d = at(s - hw, tf, ye);
    B.quad([a, [0, 0.6]], [b, [2 * hw, 0.6]], [c, [2 * hw, top]], [d, [0, top]], N, wallCol, [top, 1], st, [2 * hw, code]);
    const rp = at(s, tf, yr);
    B.tri([[d, [0, top]], [c, [0, top]], [rp, [0, top + dr]]], N, wallCol, [1e4, 2], NO_STYLE, [1e4, code]);
    for (const sg of [-1, 1]) {
      const p0 = at(s + sg * hw, tf, yf), p1 = at(s + sg * hw, tf, ye), p2 = at(s + sg * hw, te, ye);
      B.tri([[p0, [0, 0.6]], [p1, [0, top]], [p2, [0, top]]], sg > 0 ? S : S.map(x => -x), wallCol, [1e4, 2], NO_STYLE, [1e4, code]);
      face(B, at(s + sg * (hw + 0.12), tf + 0.15, ye - 0.08), at(s, tf + 0.15, yr), at(s, tr, yr), at(s + sg * (hw + 0.12), tAt(ye - 0.08), ye - 0.08), roofCol);
    }
  }
}

// A box post (4 sides) from y0 to y1, half-size r, at (x, z).
function post(B, x, z, r, y0, y1, col) {
  const P = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
  for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4];
    B.quad([[a[0], y0, a[1]]], [[b[0], y0, b[1]]], [[b[0], y1, b[1]]], [[a[0], y1, a[1]]], [(b[1] - a[1]) / (2 * r), 0, -(b[0] - a[0]) / (2 * r)], col); }
}

// A front porch on wall a->b (outer ring, so outward() points to the street side): deck, posts and a shed roof,
// stacked one per floor on two-family houses (the West Hartford / Hartford "double-decker"). From u0 to u1 along
// the wall, d deep. About 40 triangles per level.
function porch(B, a, b, u0, u1, d, levels, foot, base, fh, roofCol) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / L, ez = (b[1] - a[1]) / L, n = outward(a, b);
  const P = (u, t, y) => [a[0] + ex * u + n[0] * t, y, a[1] + ez * u + n[2] * t];
  const white = rgb(palette.paintTrim, 0.95), deck = rgb('#8d877d'), m = Math.max(2, Math.round((u1 - u0) / 2.6) + 1);
  const E = [ex, 0, ez], W = [-ex, 0, -ez];
  const yD = base + 0.5;
  // the deck: top, front and sides down to the footing
  B.quad([P(u0, 0, yD)], [P(u1, 0, yD)], [P(u1, d, yD)], [P(u0, d, yD)], [0, 1, 0], deck);
  B.quad([P(u0, d, foot)], [P(u1, d, foot)], [P(u1, d, yD)], [P(u0, d, yD)], n, white);
  B.quad([P(u1, 0, foot)], [P(u1, d, foot)], [P(u1, d, yD)], [P(u1, 0, yD)], E, white);
  B.quad([P(u0, d, foot)], [P(u0, 0, foot)], [P(u0, 0, yD)], [P(u0, d, yD)], W, white);
  for (let l = 0; l < levels; l++) {
    const y0 = l ? base + fh * l + 0.15 : yD, y1 = base + fh * (l + 1) + 0.1;
    for (let k = 0; k < m; k++) { const p = P(u0 + 0.2 + (u1 - u0 - 0.4) * k / (m - 1), d - 0.2, 0); post(B, p[0], p[2], 0.09, y0, y1, white); }
    if (l) { // upper deck: a railing band and the deck's fascia
      B.quad([P(u0, d - 0.15, y0)], [P(u1, d - 0.15, y0)], [P(u1, d - 0.15, y0 + 0.85)], [P(u0, d - 0.15, y0 + 0.85)], n, white);
      B.quad([P(u0, d, y0 - 0.3)], [P(u1, d, y0 - 0.3)], [P(u1, d, y0)], [P(u0, d, y0)], n, white);
    }
    if (l === levels - 1) { // the shed roof, falling from the wall to the front, with a white fascia
      const yW = y1 + 0.45;
      face(B, P(u0 - 0.15, 0, yW), P(u1 + 0.15, 0, yW), P(u1 + 0.15, d + 0.3, y1), P(u0 - 0.15, d + 0.3, y1), roofCol);
      B.quad([P(u0 - 0.15, d + 0.3, y1 - 0.22)], [P(u1 + 0.15, d + 0.3, y1 - 0.22)], [P(u1 + 0.15, d + 0.3, y1)], [P(u0 - 0.15, d + 0.3, y1)], n, white);
    }
  }
}

// A colonial door portico: two columns and a little gabled hood over the front door at u along wall a->b.
function portico(B, a, b, u, base, roofCol) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / L, ez = (b[1] - a[1]) / L, n = outward(a, b);
  const P = (s, t, y) => [a[0] + ex * (u + s) + n[0] * t, y, a[1] + ez * (u + s) + n[2] * t];
  const white = rgb(palette.paintTrim, 0.97), hw = 1.05, d = 1.3, y1 = base + 2.85, yr = y1 + 0.6;
  for (const s of [-1, 1]) { const p = P(s * (hw - 0.15), d - 0.15, 0); post(B, p[0], p[2], 0.1, base + 0.2, y1, white); }
  for (const s of [-1, 1]) face(B, P(s * (hw + 0.1), 0, y1 - 0.05), P(s * (hw + 0.1), d + 0.1, y1 - 0.05), P(0, d + 0.1, yr), P(0, 0, yr), roofCol);
  B.tri([[P(-hw, d, y1)], [P(hw, d, y1)], [P(0, d, yr - 0.08)]], n, white); // pediment
  B.quad([P(-hw, d, y1 - 0.25)], [P(hw, d, y1 - 0.25)], [P(hw, d, y1)], [P(-hw, d, y1)], n, white); // entablature
}

// A stoop at the door at u along wall a->b: a landing and one step down, hw half wide.
const STOOP = { brick: rgb('#8a4b3e'), concrete: rgb('#b5b0a6') };
function stoop(B, a, b, u, hw, foot, base, col) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / L, ez = (b[1] - a[1]) / L, n = outward(a, b);
  const P = (s, t, y) => [[a[0] + ex * (u + s) + n[0] * t, y, a[1] + ez * (u + s) + n[2] * t]], dark = col.map(c => c * 0.88);
  for (const [s0, d, y] of [[hw, 1.15, base + 0.42], [hw + 0.25, 1.55, base + 0.2]]) {
    B.quad(P(-s0, 0, y), P(s0, 0, y), P(s0, d, y), P(-s0, d, y), [0, 1, 0], col);
    B.quad(P(-s0, d, foot), P(s0, d, foot), P(s0, d, y), P(-s0, d, y), n, dark);
    B.quad(P(s0, 0, foot), P(s0, d, foot), P(s0, d, y), P(s0, 0, y), [ex, 0, ez], dark);
    B.quad(P(-s0, d, foot), P(-s0, 0, foot), P(-s0, 0, y), P(-s0, d, y), [-ex, 0, -ez], dark);
  }
}

// An attached garage door (house-lots.js plan.garage): a panel just proud of the wall, drawn by the shader (type 6:
// four panel courses, a white casing). Its colour is the vertex colour.
const GDOOR = ['#ece8df', '#ece8df', '#ece8df', '#e6e1d6', '#d8ccb4', '#d8ccb4', '#6b5544', '#4a4b4f'].map(h => rgb(h));
// Above it, a plain siding header up to the ground floor's window heads (hTop above the pad) hides the windows the
// wall would draw behind the door.
function garageDoor(B, g, foot, base, col, wall, code, hTop) {
  const ex = (g.q[0] - g.p[0]) / g.L, ez = (g.q[1] - g.p[1]) / g.L, o = 0.05, top = 2.2;
  const P = (u, oo = o) => [g.p[0] + ex * u + g.nx * oo, g.p[1] + ez * u + g.nz * oo], a = P(g.u0), b = P(g.u1), w = g.u1 - g.u0, n = [g.nx, 0, g.nz];
  B.quad([[a[0], foot, a[1]], [0, foot - base]], [[b[0], foot, b[1]], [w, foot - base]], [[b[0], base + top, b[1]], [w, top]], [[a[0], base + top, a[1]], [0, top]],
    n, col, [top, 1], [2.9, 0, 1, w], [w, 6]);
  if (hTop > top + 0.05) {
    const c = P(g.u0 - 0.35, 0.04), d = P(g.u1 + 0.35, 0.04);
    B.quad([[c[0], base + top, c[1]], [0, top]], [[d[0], base + top, d[1]], [w + 0.7, top]], [[d[0], base + hTop, d[1]], [w + 0.7, hTop]], [[c[0], base + hTop, c[1]], [0, hTop]],
      n, wall, [1e4, 2], NO_STYLE, [1e4, code % 1000]);
  }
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
  // town records (assessor + imagery fields): each footprint's lot plan (house-lots.js; opts.lots: the context the
  // streamed town planned the tile's lots in, so the driveways painted before this agree with the houses)
  let lotCtx = opts.lots || null;
  for (const b of data.buildings) {
    if ((++nb & 31) === 0) yield;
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
    const a = townRecord(b), P = a ? planFor(b, lotCtx ??= lotContext(data.buildings, data.paths)) : null;
    const toStreet = P ? P.toStreet : null, S = P ? P.S : null;
    const cls = S ? S.cls : classify(b, A, core, front, j);
    count[cls] = (count[cls] ?? 0) + 1;
    const lit = (hex, d = 0.05) => { const c = new THREE.Color(hex), h = {}; c.getHSL(h); return c.setHSL(h.h, h.s, h.l + (j - 0.5) * 2 * d).toArray(); };

    // facade grammar per style: [type, wall colour, floor height, window width, bay width, roof colour, roof shape]
    let type, wall, fh, ww, bay, roofCol = rgb(palette.roof, 0.94 + j * 0.12), shape = null, variant = 0, pitch = 30;
    const lvH = b.lv ? (b.h - 1.5) / b.lv : 0;
    const rf = b.roof == null ? undefined : b.roof === 'flat' ? null : b.roof; // a mapped or measured roof shape wins ('flat': none)
    let mat = 0;
    if (S) { // a town record: everything from its assessor and imagery fields (house-style.js)
      type = T[S.type]; wall = S.wall; fh = S.fh; ww = S.ww; bay = S.bay; shape = S.shape; variant = S.variant; mat = S.mat;
      pitch = S.pitch ?? pitch;
      roofCol = S.roofCol ?? (shape ? rgb(pick(palette.houseRoofs, j3), 0.92 + j * 0.16) : roofCol);
    } else if (cls === 'house') {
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
    if (a && !S) { const rc = roofColour(a, !shape, j3); if (rc) roofCol = rc; } // unstyled town record: the imagery roof
    const style = [fh, S?.wh ? ww + 10 * Math.round((S.wh - 0.38) / 0.02) : ww, bay, 0], code = type + 10 * variant + 100 * mat;

    const house = S && type === T.house && variant !== 8; // a town house: storeys, front door, extras
    let box, pitched, parts = null;
    if (P && P.box !== undefined) ({ box, pitched, parts } = P); // the lot plan (house-lots.js) made these for houses
    else {
      box = shape ? obb(outer) : null;
      pitched = box && rings.length === 1 && A / box[6] > 0.72;
    }
    let frontEdge = P?.front ?? -1, eaveY = top; // the wall that faces the street gets the door (and porch)
    if (pitched) {
      if (b.pitch > 5 && b.pitch < 70) pitch = b.pitch; // a measured pitch wins (the streamed town: CT 3D Buildings)
      let rise = Math.min(box[5] / 2 * Math.tan(THREE.MathUtils.degToRad(pitch)), b.h * 0.45);
      if (house) { // full storeys under the eave; a gambrel's rise is the measured roof (lidar eave), its walls one storey
        const full = shape === 'gambrel' ? 1 : S.full;
        rise = shape === 'gambrel' ? Math.max(2.2, Math.min(b.h - (a.h_eave > 2.2 ? a.h_eave : b.h * 0.45), b.h * 0.62, b.h - 2.9))
          : Math.min(box[5] / 2 * Math.tan(THREE.MathUtils.degToRad(pitch)), b.h * 0.6, b.h - full * 2.55 - 0.2);
        rise = Math.max(rise, Math.min(1.2, b.h * 0.3));
        style[0] = Math.min(3.4, Math.max(2.5, (b.h - rise - 0.35) / full));
      }
      const eave = eaveY = top - rise;
      // a lower eave: the one-storey wing of a two-storey L / T, or the low half of a split level (house-lots.js)
      let low = null, mainBox = box;
      if (house && P.lowWing && parts) low = { eave: Math.max(base + 2.6, Math.min(eave - 1.2, base + style[0] + 0.3)), upper: parts[0] };
      else if (house && P.split && shape !== 'gambrel' && eave - base > 3.9) {
        const [cx, cz, ux, uz, L0, W0] = box, f = P.split.f, sg = P.split.s, oA = sg * L0 * (1 - f) / 2, oB = -sg * L0 * f / 2;
        mainBox = [cx + ux * oA, cz + uz * oA, ux, uz, L0 * f, W0, L0 * f * W0];
        low = { eave: eave - 1.4, upper: mainBox, lowBox: [cx + ux * oB, cz + uz * oB, ux, uz, L0 * (1 - f), W0, L0 * (1 - f) * W0] };
      }
      if (low) {
        const [cx, cz, ux, uz, L0, W0] = low.upper, c = (s, t) => [cx + ux * s - uz * t, cz + uz * s + ux * t];
        const ring = [c(-L0 / 2, -W0 / 2), c(L0 / 2, -W0 / 2), c(L0 / 2, W0 / 2), c(-L0 / 2, W0 / 2)];
        if (area(ring) < 0) ring.reverse();
        for (const r of rings) walls(B, r, foot, low.eave, base, low.eave - base, wall, 1, style, code, frontEdge, S.sym);
        walls(B, ring, low.eave - 0.02, eave, base, eave - base, wall, 1, style, code, -1, S.sym);
        cap(B, rings, low.eave - 0.02, roofCol);
        pitchedRoof(B, mainBox, shape, eave, rise, wall, roofCol, base, code);
        if (low.lowBox) pitchedRoof(B, low.lowBox, shape, low.eave, rise, wall, roofCol, base, code);
        for (const w of parts ? parts.slice(1) : []) pitchedRoof(B, w, shape === 'hipped' ? 'hipped' : 'gabled', low.eave,
          Math.min(rise, w[5] / 2 * Math.tan(THREE.MathUtils.degToRad(Math.min(pitch, 40)))), wall, roofCol, base, code);
      } else {
        for (const r of rings) walls(B, r, foot, eave, base, eave - base, wall, variant === 8 ? 2 : 1, style, code, frontEdge, !S || S.sym);
        pitchedRoof(B, box, shape, eave, rise, wall, roofCol, base, code);
        if (parts) { // the rest of an L / T: a flat deck at the eave, the wing under its own (lower) roof
          cap(B, rings, eave - 0.02, roofCol);
          for (const w of parts.slice(1)) pitchedRoof(B, w, shape === 'hipped' ? 'hipped' : 'gabled', eave,
            Math.min(rise, w[5] / 2 * Math.tan(THREE.MathUtils.degToRad(Math.min(pitch, 45)))), wall, roofCol, base, code);
        }
      }
      if (type === T.house && variant !== 8 && A > 60 && (S ? S.chimney : hash(b.id + 'h') < 0.6)) {
        const st = S?.style, yr = S?.yr || 1950, jc = hash(b.id + 'cp');
        const pos = !S ? 'end' : st === 'colonial' ? (jc < 0.5 ? 'ext' : 'end') : st === 'cape' ? (yr < 1900 ? 'center' : jc < 0.4 ? 'ext' : 'end')
          : st === 'tudor' ? (jc < 0.6 ? 'ext' : 'end') : /ranch|split|contemporary/.test(st || '') ? 'mid' : 'end';
        // (an end chimney goes on the gable end away from the street when a gable faces it)
        const ax = toStreet ? mainBox[2] * toStreet.dx + mainBox[3] * toStreet.dz : 0, jj = Math.abs(ax) > 0.5 ? (ax > 0 ? 0.2 : 0.8) : j;
        chimney(B, mainBox, eave, rise, jj, shape === 'hipped' && pos === 'ext' ? 'end' : pos, base);
      }
      if (house && S.dormers && toStreet && shape !== 'gambrel') { // on the slope facing the street
        const g = -mainBox[3] * toStreet.dx + mainBox[2] * toStreet.dz >= 0 ? 1 : -1;
        dormers(B, mainBox, shape, g, eave, rise, wall, roofCol, base, T.house + 90 + 100 * (mat === 9 ? 1 : mat));
      }
    } else if (house) {
      style[0] = Math.min(3.4, Math.max(2.5, (b.h - 0.4) / (S.full || 1)));
      for (const r of rings) walls(B, r, foot, top, base, top - base, wall, 1, style, code, frontEdge, S.sym);
      cap(B, rings, top, roofCol);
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
    if (house && frontEdge >= 0) { // porch, door portico or stoop on the street wall
      const p = outer[frontEdge], q = outer[(frontEdge + 1) % outer.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const fh2 = style[0], nb = bays(L, bay, code, S.sym), uDoor = (L - nb * bay) / 2 + (Math.floor(nb / 2) + 0.5) * bay;
      if (S.porch && L >= 5 && eaveY - base > fh2 + 0.3) {
        const lv = S.porch > 1 && eaveY - base > 2 * fh2 + 0.3 ? 2 : 1, w = lv > 1 ? L - 0.3 : Math.max(3.5, L * 0.7);
        porch(B, p, q, (L - w) / 2, (L + w) / 2, 2.4, lv, foot, base, fh2, roofCol);
      } else {
        const port = S.portico && nb >= 1 && eaveY - base > 3.6;
        if (port) portico(B, p, q, uDoor, base, roofCol);
        if (nb >= 1 && (S.stoop || port)) stoop(B, p, q, uDoor, port ? 1.15 : 0.95, foot, base, S.stoop === 2 ? STOOP.brick : STOOP.concrete);
      }
    }
    if (house && P.garage) {
      const fh2 = style[0], whf = S.wh || 0.5, hTop = Math.min(fh2 * (0.32 + whf) + 0.15, (P.lowWing && P.garage.kind === 'wing' ? eaveY - 1.2 : eaveY) - base - 0.3);
      garageDoor(B, P.garage, foot, base, GDOOR[Math.floor(P.garage.col * GDOOR.length)], wall, code, hTop);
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
        gl_Position = projectionMatrix * (viewMatrix * vec4(position, 1.0));
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform vec3 uTrim, uBase, uGlass, uSkyMid, uPaint, uFrame, uShut[4];
      varying vec3 vWorld, vN, vCol; varying vec4 vFac, vStyle; varying vec2 vExt;
      float rect(vec2 p, vec2 h, float fw) { vec2 q = abs(p) - h; return 1.0 - smoothstep(-fw, fw, max(q.x, q.y)); }
      float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      // town wall finishes (aExt.y / 100): 2 brick, 3 stucco, 4 stone, 5 shingle, 6 tudor (brick below, timbered stucco
      // above), 7 concrete panels. Each fades to its average with distance (k), like the clapboard.
      vec3 brickWall(vec3 col, float u, float v, float fw, float fv) {
        float k = 1.0 - smoothstep(0.006, 0.02, fv), row = floor(v / 0.077), bx = u / 0.21 + 0.5 * mod(row, 2.0);
        float m = max(1.0 - smoothstep(0.0, 0.14, fract(v / 0.077)), 1.0 - smoothstep(0.0, 0.05, fract(bx)));
        col *= 1.0 + k * (h21(vec2(floor(bx), row)) - 0.5) * 0.16;
        return mix(col, vec3(0.42, 0.38, 0.33), k * 0.5 * m);
      }
      vec3 finish(vec3 col, float mat, float u, float v, float fw, float fv, float fh, float top, float detail) {
        if (mat < 2.5) return brickWall(col, u, v, fw, fv);
        if (mat < 3.5) return col * (1.0 - 0.035 * sin(u * 1.7 + v * 2.3) * sin(u * 0.7 - v * 1.3));
        if (mat < 4.5) {                                                   // coursed stone, blocks of varied length
          float k = 1.0 - smoothstep(0.01, 0.04, fv), row = floor(v / 0.34), bx = u / (0.45 + 0.25 * h21(vec2(row, 3.0))) + h21(vec2(row, 7.0));
          float m = max(1.0 - smoothstep(0.0, 0.07, fract(v / 0.34)), 1.0 - smoothstep(0.0, 0.04, fract(bx)));
          col *= 1.0 + k * (h21(vec2(floor(bx), row)) - 0.5) * 0.24;
          return mix(col, vec3(0.5, 0.47, 0.42), k * 0.5 * m);
        }
        if (mat < 5.5) {                                                   // shingles: 0.3 m courses, staggered joints
          float k = 1.0 - smoothstep(0.012, 0.05, fv), row = floor(v / 0.3), cb = fract(v / 0.3), bx = u / 0.27 + h21(vec2(row, 1.0));
          col *= 1.0 + k * (h21(vec2(floor(bx), row)) - 0.5) * 0.1;
          return col * (1.0 - k * (0.12 * smoothstep(0.82, 1.0, cb) + 0.1 * (1.0 - smoothstep(0.0, 0.06, fract(bx)))));
        }
        if (mat < 6.5) {                                                   // Tudor: brick ground floor, half-timbering above
          if (v < fh) return brickWall(vec3(0.26, 0.085, 0.06), u, v, fw, fv);
          float t = max(1.0 - smoothstep(0.05, 0.05 + fw, abs(fract(u / 0.8) - 0.5) * 0.8),
                        max(1.0 - smoothstep(0.09, 0.09 + fw, abs(v - fh - 0.09)), 1.0 - smoothstep(0.09, 0.09 + fw, abs(v - top + 0.45))));
          return mix(col, vec3(0.045, 0.028, 0.02), mix(0.18, t, detail));
        }
        float k = 1.0 - smoothstep(0.03, 0.1, fw);                         // concrete / panel: joints every 3 m
        return col * (1.0 - 0.08 * k * (1.0 - smoothstep(0.03, 0.03 + fw, 1.5 - abs(fract(u / 3.0) - 0.5) * 3.0)));
      }
      float band(float x, float a, float b, float fw) { return smoothstep(a - fw, a + fw, x) * (1.0 - smoothstep(b - fw, b + fw, x)); }
      void main() {
        vec3 n = normalize(vN), col = vCol;
        float u = vFac.x, v = vFac.y, top = vFac.z, kind = vFac.w;
        float glowW = 0.0;                                                 // lit window glass at night (daylight.js uNight)
        float glowY = 0.6, glowX = 0.3, glowH = 0.5;                       // where in its window, and which window (look.js litGlass)
        if (kind > 0.5) {
          float code = vExt.y + 0.5, type = floor(mod(code, 10.0)), vari = floor(mod(code / 10.0, 10.0));
          float mat = floor(mod(code / 100.0, 10.0)), door = floor(code / 1000.0);   // town only: finish, front-door wall
          bool house = abs(type - 3.0) < 0.5, shop = abs(type - 2.0) < 0.5, garage = abs(type - 4.0) < 0.5, civic = abs(type - 5.0) < 0.5;
          float fw = max(fwidth(u), fwidth(v)) + 1e-4, fv = fwidth(v) + 1e-4;
          float detail = 1.0 - smoothstep(0.12, 0.5, fw);                 // fade fine lines out with distance
          if (garage) detail = 1.0 - smoothstep(0.4, 1.2, fw);           // deck slots are big: keep them further
          vec3 trim = house || civic ? uPaint : uTrim;
          float fh = vStyle.x, ww = mod(vStyle.y, 10.0), whq = floor(vStyle.y / 10.0), bay = vStyle.z, span = vStyle.w;
          float inSpan = step(0.0, u) * step(u, span);
          if (abs(type - 6.0) < 0.5) {                                     // garage door: four panel courses, panel joints, casing
            float cb = min(fract(v / 0.535), 1.0 - fract(v / 0.535)) * 0.535, pb = min(fract(u / 0.6), 1.0 - fract(u / 0.6)) * 0.6;
            col *= 1.0 - detail * (0.22 * (1.0 - smoothstep(0.012, 0.012 + fv, cb)) + 0.07 * (1.0 - smoothstep(0.01, 0.01 + fw, pb)));
            col = mix(col, uPaint, 1.0 - smoothstep(0.09 - fw, 0.09 + fw, min(min(u, span - u), top - v)));
          } else {
          bool brickBase = mat > 8.5 && v < fh * 0.92;                     // raised ranch: brick lower storey, siding above
          if (house) {
            if (brickBase) col = brickWall(vec3(0.30, 0.11, 0.075), u, v, fw, fv);
            else if (mat < 1.5 || mat > 8.5) {
              // clapboard: 0.2 m courses; each board darkens toward its top, tucked under the lap of the one above
              float cb = fract(v / 0.2), k = 1.0 - smoothstep(0.012, 0.05, fv);
              col *= 1.0 - k * (0.035 * cb + 0.09 * smoothstep(0.8, 1.0, cb));
            } else col = finish(col, mat, u, v, fw, fv, fh, top, detail);
            float dc = min(u - (span - vExt.x), vExt.x - u);              // corner boards (wood sidings only)
            if (!brickBase && (mat < 1.5 || abs(mat - 5.0) < 0.5 || mat > 8.5)) col = mix(col, trim, 1.0 - smoothstep(0.16 - fw, 0.16 + fw, dc));
            col = mix(col, trim, smoothstep(top - 0.24 - fw, top - 0.24 + fw, v) * step(kind, 1.5)); // eave frieze board
          }
          else if (mat > 6.5 && mat < 7.5) col = finish(col, mat, u, v, fw, fv, fh, top, detail);
          col = mix(col, uBase * (house ? 0.85 : 1.0), 1.0 - smoothstep(0.55 - fw, 0.55 + fw, v)); // base course / foundation
          if (kind < 1.5) {
            if (!house) col = mix(col, garage ? col * 1.06 : trim, smoothstep(top - 0.5 - fw, top - 0.5 + fw, v)); // cornice band
            float sf = shop ? max(4.2, fh * 1.2) : 0.0;                    // storefront height
            float vv = v - sf, fl = floor(vv / fh), fy = vv - fl * fh;
            float lines = civic || house ? 0.0 : 0.07;
            col *= 1.0 - lines * detail * step(0.5, fl) * (1.0 - smoothstep(0.05, 0.05 + fw, abs(fy - 0.06))); // floor lines
            float cx = (fract(u / bay) - 0.5) * bay;
            float wh = fh * (whq > 0.5 ? 0.38 + 0.02 * whq : civic ? 0.6 : house ? 0.5 : 0.52), sill = fh * (civic ? 0.22 : house ? 0.32 : 0.3);
            float on = inSpan * step(0.6, v) * step(sf + 0.3, v) * step(sf + fl * fh + sill + wh, top - (house ? 0.4 : 0.85)) * (garage ? 0.0 : 1.0); // whole windows only
            // the average a distant facade reads as: glass coverage, deck openings, storefront glass
            float cover = garage ? inSpan * step(1.0, v) * step(v, top - 1.2) * (fh - 1.6) / fh : shop && v < sf ? 0.5 * inSpan : on * ww * wh / (bay * fh);
            vec3 far = mix(col, garage ? uFrame * 0.6 : uGlass, cover * 0.8);
            float litP = shop && v < sf ? 0.85 : house ? 0.45 : 0.35;      // share of windows lit at night
            glowW = garage ? 0.0 : cover * 0.8 * litP;
            if (detail > 0.0) {                                            // near detail only where it can show
              vec2 p = vec2(cx, fy - sill - wh * 0.5);
              float glass = rect(p, vec2(ww, wh) * 0.5, fw) * on;
              float frame = rect(p, vec2(ww, wh) * 0.5 + 0.09, fw) * on - glass, dark = 0.0, shut = 0.0, open = 0.0;
              if (house) {
                float mu = (1.0 - smoothstep(0.025, 0.025 + fw, abs(abs(p.x) - ww / 6.0))) + (1.0 - smoothstep(0.03, 0.03 + fw, abs(p.y)))
                         + (1.0 - smoothstep(0.02, 0.02 + fw, abs(abs(p.y) - wh * 0.25)));
                mu = min(mu, 1.0) * glass * (1.0 - smoothstep(0.03, 0.08, fw)) * step(0.5, abs(vari - 7.0)); // six-over-six muntins, gone before they shimmer (7: plain modern glass)
                frame += mu; glass -= mu;
                float sw = ww * 0.45;
                shut = rect(vec2(abs(p.x) - ww * 0.5 - 0.1 - sw * 0.5, p.y), vec2(sw * 0.5, wh * 0.5 + 0.06), fw) * on * step(vari, 3.5);
                float nb = floor(span / bay + 0.5);                          // front door in the middle bay of odd-bay walls
                bool hasDoor = mat < 0.5 ? nb > 2.5 && mod(nb, 2.0) > 0.5 : door > 0.5 && nb > 0.5; // town: the street wall only
                if (fl < 0.5 && hasDoor && abs(floor(u / bay) - floor(nb * 0.5)) < 0.5) {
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
              float hl = fract(sin(floor(u / bay) * 7.13 + fl * 3.71 + floor(top) * 1.37 + vExt.x * 0.29) * 43758.5453);
              if (shop && v < sf) hl = fract(sin(floor(u / (bay * 2.0)) * 5.3 + floor(top) * 1.37 + vExt.x * 0.29) * 43758.5453);
              float gy = clamp(p.y / max(wh, 0.1) + 0.5, 0.0, 1.0), gx = clamp(abs(p.x) / max(ww * 0.5, 0.1), 0.0, 1.0), gs = 1.0;
              if (shop && v < sf) {                                        // a shop: lit from the ceiling; displays darker low down
                float sb = bay * 2.0;
                gy = clamp((v - 0.6) / max(sf - 2.15, 0.5), 0.0, 1.0); gx = clamp(abs((fract(u / sb) - 0.5) * 2.0), 0.0, 1.0);
                gs = 1.0 - 0.45 * step(0.5, h21(vec2(floor(u / 0.9), floor(top)))) * (1.0 - smoothstep(0.22, 0.36, gy));
              }
              glowY = mix(glowY, gy, detail); glowX = mix(glowX, gx, detail); glowH = mix(glowH, fract(hl * 29.3), detail);
              glowW = mix(glowW, clamp(glass, 0.0, 1.0) * step(hl, litP) * (0.6 + 0.6 * fract(hl * 13.7)) * gs, detail);
            } else col = far;
          }
          }
          if (abs(n.y) < 0.5) col *= mix(0.82, 1.0, smoothstep(-0.2, 1.2, v)); // contact darkening at the wall base
        } else if (n.y > 0.2 && n.y < 0.97) {                             // asphalt shingle courses on pitched roofs
          float tv = vWorld.y / 0.14, k = 1.0 - smoothstep(0.012, 0.035, fwidth(vWorld.y));
          col *= 1.0 - k * 0.12 * smoothstep(0.75, 1.0, fract(tv));
        }
        gl_FragColor = vec4(fog(twoTone(col, n, sunShadow(vWorld, n)) + uNight * glowW * litGlass(glowY, glowX, glowH) * 0.8, vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
