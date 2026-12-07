// house-style.js: what a town footprint looks like, from its assessor and imagery fields (stage 4a data).
//
// Only the streamed town's CT 2023 footprints carry these fields (town-world.js passes the raw tile record as b.ct;
// docs/town-streaming-implementation-plan.md "Town-wide enrichment"). The default route's OSM footprints have none,
// so buildings.js keeps its own size-and-hash guesses for them and they look exactly as before.
//
// townStyle() turns one record into a facade grammar: class (house, shop, brick block, civic), wall material and
// colour from ext_wall (and style, year), storey height from stories, window rhythm, shutters, roof shape (CAMA
// roof_struct for gable / hip / gambrel, lidar for pitch), roof colour from the 2023 imagery tamed to the palette,
// and the extras the style implies (chimney, cape dormers, two-family stacked porches, colonial door portico, stoop).
// Garages and sheds stay plain outbuildings, painted like the main house on their parcel.
//
// The tiles carry the assessor fields as compact codes (tools/slim_town_tiles.py): townRecord() decodes them once per
// record into the names used here. Wall colours follow the finish and the era: painted clapboard before ~1940 is
// mostly white, cream and pale yellow with grey-blue, sage and the odd barn red; post-war siding runs to pale greys,
// beiges, soft blues and greens; houses from the 1970s on to stains, taupes and darker greys. Window proportions follow
// the style (tall sashes on Victorians and old colonials, low wide windows on ranches).
import * as THREE from 'three';
import { palette } from './look.js';
import { hash } from './geom.js';

// wall finish codes, shared with the building shader (aExt.y = type + 10 * variant + 100 * mat + 1000 * door)
export const MAT = { legacy: 0, clap: 1, brick: 2, stucco: 3, stone: 4, shingle: 5, tudor: 6, concrete: 7, glass: 8, brickBase: 9 };

// wall colours (sRGB) per finish. Painted wood is the default route's house palette.
// painted clapboard by era (before 1940, 1940-1969, 1970 on), and vinyl / aluminium siding by era
const WOOD_OLD = ['#ece8dc', '#ece8dc', '#e8e3d6', '#e8e3d6', '#efe6c8', '#e6dcc0', '#e8d9a0', '#dccfa0', '#9aa7b0', '#8b98a3',
  '#a3ad8f', '#b0b89a', '#c2c3bd', '#7e4a42', '#5f6b5c', '#d6c7a8'];
const WOOD_MID = ['#ece8dc', '#e8e3d6', '#e9dca6', '#e6dcc0', '#c9ccc6', '#b7c4cc', '#a3ad8f', '#c4cbb0', '#d6c7a8', '#9aa7b0'];
const WOOD_NEW = ['#8b7a62', '#77705f', '#9a8f7a', '#a89c88', '#6f7c86', '#e8e3d6', '#c8b89a', '#8e9696', '#5d6a63'];
const VINYL_OLD = ['#ece8dc', '#e9e5da', '#e8e3d6', '#efe6c8', '#e3d8b0', '#e8d9a0', '#cbc9bf', '#c8ced0', '#bcc3c0', '#cfd2c2',
  '#9aa7b0', '#b0b89a'];
const VINYL_MID = ['#e9e5da', '#e4dfd1', '#ddd3b8', '#d6cdb0', '#cbc9bf', '#c8ced0', '#b7c4cc', '#bcc3b0', '#e3d8b0', '#cfd2c2',
  '#a9aa9c', '#b9b19c'];
const VINYL_NEW = ['#e9e5da', '#d8ccb0', '#cdbfa3', '#b9b19c', '#a9aa9c', '#8e9696', '#bcc3c0', '#9c9483', '#c8ced0'];
const BRICK_MID = ['#a8735a', '#9a6a55', '#b07a5e', '#8f5c4c', '#9c6452', '#b39079'];
const VINYL = ['#e9e5da', '#e9e5da', '#e4dfd1', '#dcd3bb', '#d6cdb0', '#cbc9bf', '#bcc3c0', '#c8ced0', '#e3d8b0', '#cfd2c2',
  '#a9aa9c', '#b9b19c'];
const VICTORIAN = ['#8f9a7a', '#b49a5a', '#7d6a7a', '#5f7480', '#c9b48a', '#e8e3d6', '#a3ad8f', '#7e4a42'];
const STAIN = ['#8b7a62', '#77705f', '#9a8f7a', '#6d6150', '#a39a86'];
const CEDAR = ['#8a6a4e', '#93765a', '#9a958c', '#7d6f60'];
const ASBESTOS = ['#d8d2c4', '#c3c6c0', '#b3b9b2', '#ddd5bd'];
const BRICK = [...palette.brickWalls, '#a8735a', '#9a6a55'];
const STUCCO = ['#e6dcc6', '#d9cdb2', '#ece6d8', '#cfc2a4', '#e0d6bf'];
const STONE = ['#a89f90', '#9b8f7d', '#b5ab98', '#8f8578'];
const CONCRETE = ['#bdb6a8', '#c9c0ae', '#a9a49a', '#d2c8b2'];

// per house style: shutter odds, chimney odds, default pitch range (lidar pitch wins), bay width, window width,
// window height (fraction of the storey), colonial symmetry, cape dormers, porch odds (levels from storeys for
// two-families), door portico odds, attached garage odds after 1945 (house-lots.js), foundation shrub odds
const HOUSE = {
  colonial:     { sh: 0.78, ch: 0.75, p: [32, 40], bay: [2.7, 3.2], ww: 0.95, wh: 0.52, sym: 1, dorm: 0, porch: 0.22, port: 0.4, gar: 0.45, shrub: 0.65 },
  cape:         { sh: 0.72, ch: 0.65, p: [40, 48], bay: [2.6, 3.0], ww: 0.9, wh: 0.5, sym: 1, dorm: 1, porch: 0.04, port: 0.25, gar: 0.3, shrub: 0.75 },
  ranch:        { sh: 0.45, ch: 0.5, p: [20, 27], bay: [3.2, 3.8], ww: 1.25, wh: 0.42, sym: 0, dorm: 0, porch: 0, port: 0, gar: 0.6, shrub: 0.8 },
  raised_ranch: { sh: 0.35, ch: 0.3, p: [20, 26], bay: [3.0, 3.5], ww: 1.2, wh: 0.44, sym: 0, dorm: 0, porch: 0, port: 0, gar: 0.75, shrub: 0.7 },
  split_level:  { sh: 0.4, ch: 0.4, p: [22, 28], bay: [3.0, 3.5], ww: 1.15, wh: 0.44, sym: 0, dorm: 0, porch: 0, port: 0, gar: 0.7, shrub: 0.75 },
  tudor:        { sh: 0, ch: 0.95, p: [45, 55], bay: [2.3, 2.7], ww: 0.85, wh: 0.48, sym: 0, dorm: 0, porch: 0, port: 0, gar: 0.15, shrub: 0.7 },
  victorian:    { sh: 0.5, ch: 0.7, p: [40, 50], bay: [2.3, 2.7], ww: 0.85, wh: 0.58, sym: 0, dorm: 0.3, porch: 0.9, port: 0, gar: 0, shrub: 0.5 },
  old_style:    { sh: 0.6, ch: 0.75, p: [36, 44], bay: [2.5, 2.9], ww: 0.9, wh: 0.54, sym: 1, dorm: 0, porch: 0.6, port: 0, gar: 0, shrub: 0.5 },
  cottage:      { sh: 0.6, ch: 0.5, p: [35, 42], bay: [2.5, 2.9], ww: 0.9, wh: 0.5, sym: 1, dorm: 0.3, porch: 0.35, port: 0, gar: 0.2, shrub: 0.6 },
  contemporary: { sh: 0, ch: 0.3, p: [18, 30], bay: [3.2, 3.8], ww: 1.5, wh: 0.5, sym: 0, dorm: 0, porch: 0, port: 0, plain: 1, gar: 0.7, shrub: 0.45 },
  multi_family: { sh: 0.4, ch: 0.4, p: [35, 42], bay: [2.5, 2.9], ww: 0.9, wh: 0.54, sym: 0, dorm: 0, porch: 0.75, port: 0, gar: 0, shrub: 0.35 },
  condo:        { sh: 0.3, ch: 0.2, p: [26, 34], bay: [2.8, 3.2], ww: 1.0, wh: 0.5, sym: 0, dorm: 0, porch: 0, port: 0, gar: 0, shrub: 0.4 },
  apartments:   { sh: 0.2, ch: 0.1, p: [24, 30], bay: [2.8, 3.2], ww: 1.0, wh: 0.5, sym: 0, dorm: 0, porch: 0, port: 0, gar: 0, shrub: 0.3 },
};
export const houseTraits = style => HOUSE[style];
const COMMERCIAL = new Set(['commercial', 'office', 'industrial']);
const CIVIC = new Set(['school_civic', 'civic', 'religious']);
const OUT = new Set(['garage', 'shed']);

// tools/slim_town_tiles.py CODES (a code is the 1-based index; append only)
const CODES = {
  sty: ['style', ['colonial', 'cape', 'ranch', 'raised_ranch', 'split_level', 'tudor', 'victorian', 'old_style', 'contemporary',
    'cottage', 'multi_family', 'condo', 'apartments', 'religious', 'school_civic', 'civic', 'office', 'commercial', 'industrial', 'other']],
  wall: ['ext_wall', ['vinyl_aluminum', 'asbestos_shingle', 'brick', 'stone', 'stucco', 'fiber_cement', 'wood_shingle', 'wood', 'concrete',
    'metal_glass', 'other']],
  roofT: ['roof_struct', ['gable', 'hip', 'gambrel', 'flat', 'saltbox', 'shed', 'mansard', 'other']],
  lu: ['land_use', ['single_family', 'two_family', 'multi_family', 'apartments', 'condo', 'commercial', 'industrial', 'religious',
    'exempt_public', 'utility', 'vacant_open', 'other']],
  pb: ['parcel_bldg', ['main', 'secondary', 'garage', 'shed', 'outbuilding', 'no_cama']],
};
const DECODED = new WeakMap();

const pick = (list, h) => list[Math.min(list.length - 1, Math.floor(h * list.length))];
const lit = (hex, j, d) => { const c = new THREE.Color(hex), h = {}; c.getHSL(h); return c.setHSL(h.h, h.s, h.l + (j - 0.5) * 2 * d).toArray(); };
const lerp = (r, t) => r[0] + (r[1] - r[0]) * t;

// The record a footprint was built from: the raw tile record (b.ct) or the footprint itself. null when it has no
// assessor or imagery fields (the default route): buildings.js then keeps its old behaviour.
// Compact tile codes are decoded once (cached per raw record); lot is the parcel group key town-world.js sets
// (footprints on one parcel share it).
export function townRecord(b) {
  const r = b.ct ?? b;
  if (r.pb == null && r.sty == null && r.roof_rgb == null && r.parcel_bldg == null && r.style == null) return null;
  let a = DECODED.get(r);
  if (!a) {
    a = Object.assign({}, r);
    for (const [k, [name, vals]] of Object.entries(CODES)) if (r[k]) a[name] = vals[r[k] - 1];
    if (r.yr) a.year_built = r.yr;
    if (r.st) a.stories = r.st;
    if (r.u) a.units = r.u;
    DECODED.set(r, a);
  }
  return a;
}

// Roof colour from the 2023 leaf-off imagery, tamed to the golden-hour palette: the imagery is bright and slightly
// blue, the default route's shingles are dark warm greys. Keep the value order (black, dark grey, grey, light grey,
// white) and some of the hue of red / brown / tan / green / blue roofs, drop most of the blue cast of the greys.
export function roofColour(a, flat, j) {
  const c = a.roof_rgb;
  if (!c) return null;
  const Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const cls = a.roof_colour || '';
  const hue = /red|brown|tan|green/.test(cls) ? 0.75 : cls === 'blue' ? 0.45 : 0.22;
  const t = flat ? 100 + (Y - 125) * 0.5 : 74 + (Y - 97) * 0.55, y = Math.max(flat ? 80 : 44, Math.min(flat ? 140 : 125, t));
  const warm = [3, 1, -4]; // the shingles' warm cast under the default route's light
  const out = c.map((v, i) => Math.max(0, (y + (v - Y) * hue + warm[i] * (1 - hue)) * (0.97 + j * 0.06) / 255));
  return new THREE.Color().setRGB(...out, THREE.SRGBColorSpace).toArray();
}

// Wall finish and colour for a house-like record.
function wallFinish(a, style, seed) {
  const ew = a.ext_wall, j = hash(seed + 'w'), y = a.year_built || 1950, era = y < 1940 ? 0 : y < 1970 ? 1 : 2;
  if (style === 'tudor' && ew !== 'vinyl_aluminum') return [MAT.tudor, pick(STUCCO, j)];
  // raised ranches (and some split levels): a brick lower storey under the siding
  if ((style === 'raised_ranch' || (style === 'split_level' && hash(seed + 'k') < 0.35)) && (ew === 'vinyl_aluminum' || ew === 'wood' || ew === 'fiber_cement'))
    return [MAT.brickBase, pick(ew === 'vinyl_aluminum' ? [VINYL_OLD, VINYL_MID, VINYL_NEW][era] : [WOOD_OLD, WOOD_MID, WOOD_NEW][era], j)];
  switch (ew) {
    case 'brick': return [MAT.brick, y < 1945 ? pick(BRICK, j * 0.7) : pick(BRICK_MID, j)];
    case 'stone': return [MAT.stone, pick(STONE, j)];
    case 'stucco': case 'concrete': return [MAT.stucco, pick(STUCCO, j)];
    case 'wood_shingle': return [MAT.shingle, pick(CEDAR, j)];
    case 'asbestos_shingle': return [MAT.shingle, pick(ASBESTOS, j)];
    case 'vinyl_aluminum': return [MAT.clap, pick([VINYL_OLD, VINYL_MID, VINYL_NEW][era], j)];
    default: // painted wood, fiber cement, unknown
      if (style === 'contemporary') return [MAT.clap, pick(STAIN, j)];
      if (style === 'victorian') return [MAT.clap, pick(VICTORIAN, j)];
      return [MAT.clap, pick([WOOD_OLD, WOOD_MID, WOOD_NEW][era], j)];
  }
}

// Block finish for commercial, apartment and civic records: [mat, colour].
function blockFinish(a, seed) {
  const j = hash(seed + 'w');
  switch (a.ext_wall) {
    case 'concrete': return [MAT.concrete, pick(CONCRETE, j)];
    case 'stucco': return [MAT.concrete, pick(STUCCO, j)];
    case 'metal_glass': return [MAT.glass, '#8f969b'];
    case 'stone': return [MAT.legacy, pick(STONE, j)];
    case 'vinyl_aluminum': case 'wood': case 'fiber_cement': return [MAT.concrete, pick(VINYL, j)];
    default: return [MAT.legacy, pick(palette.brickWalls, j)];
  }
}

// CAMA roof_struct wins for gable / hip / gambrel when the lidar sees a pitched roof (or nothing); lidar 'flat' wins.
function roofShape(a, b) {
  const m = b.roof; // town-world: 'gabled' / 'hipped' (lidar pitched), 'flat', or undefined (mixed / unmeasured)
  if (m === 'flat') return null;
  const s = a.roof_struct;
  if (s === 'gambrel') return 'gambrel';
  if (s === 'gable' || s === 'saltbox') return 'gabled';
  if (s === 'hip' || s === 'mansard') return 'hipped';
  if (s === 'flat' && m == null) return null;
  return m ?? null;
}

// The facade grammar of one town record. ctx: { mains (lot -> main record), front (fronts a street) }.
// Returns null to let buildings.js classify it the old way (no style, no parcel).
export function townStyle(a, b, A, ctx) {
  const seed = a.lot || b.id, jj = k => hash(b.id + k), st = a.style, stories = a.stories || 0;
  const h = b.h;
  const out = { roofCol: null, shape: undefined, pitch: null, variant: 9, mat: MAT.clap, sym: 0, chimney: 0, dormers: 0,
    porch: 0, portico: 0, plain: 0, fh: 2.9, ww: 0.95, bay: 3, wall: null, cls: 'house', type: 'house' };

  // garages and sheds: plain, painted like the house on their parcel, low pitched roof
  if (OUT.has(a.parcel_bldg) || (a.parcel_bldg === 'outbuilding' && !st)) {
    const main = a.lot ? ctx.mains.get(a.lot) : null;
    const [mat, col] = main ? (HOUSE[main.style] ? wallFinish(main, main.style, seed) : blockFinish(main, seed)) : [MAT.clap, pick(palette.houseWalls, hash(seed + 'w'))];
    out.mat = mat === MAT.tudor ? MAT.stucco : mat === MAT.glass ? MAT.concrete : mat === MAT.brickBase ? MAT.clap : mat; out.wall = lit(col, jj('l'), 0.02);
    out.variant = 8; out.shape = roofShape(a, b) ?? (A < 90 && b.roof !== 'flat' ? 'gabled' : null); out.pitch = 22 + jj('p') * 10;
    out.roofCol = roofColour(a, !out.shape, jj('r'));
    return out;
  }

  const lu = a.land_use || '', H = HOUSE[st];
  const houseLike = H && (st !== 'condo' && st !== 'apartments' ? A < 1200 : !/brick|stone|concrete|metal/.test(a.ext_wall || '') && stories <= 3 && A < 900);
  if (houseLike) {
    const [mat, col] = wallFinish(a, st, seed);
    out.mat = mat; out.wall = lit(col, jj('l'), 0.025);
    const full = Math.max(1, Math.floor(stories + 0.05) || (h > 7.5 ? 2 : 1));
    out.full = full;
    const yr = a.year_built || 1950;
    out.fh = 2.9; out.ww = H.ww * (yr < 1930 ? 0.94 : yr >= 1965 ? 1.08 : 1); out.bay = lerp(H.bay, jj('b')); out.sym = H.sym; out.plain = H.plain || 0;
    out.wh = Math.min(0.58, H.wh + (yr < 1930 ? 0.03 : 0)); out.yr = yr; out.style = st;
    out.variant = H.plain ? 7 : jj('s') < H.sh ? Math.floor(jj('S') * 4) : 9;
    out.shape = roofShape(a, b) ?? (b.roof === 'flat' ? null : 'gabled'); out.pitch = lerp(H.p, jj('p'));
    const old = (a.year_built || 1950) < 1990;
    out.chimney = jj('h') < H.ch * (old ? 1 : 0.5) ? 1 : 0;
    // a half storey under the roof (1.5, 1.7, 2.5): dormers on the street side, for capes nearly always
    const half = stories - full > 0.3;
    out.dormers = half && out.shape !== null && jj('d') < (st === 'cape' ? 0.85 : H.dorm || (st === 'colonial' ? 0.45 : 0)) ? 1 : 0;
    // front porches: Victorians, old houses, two-family "double-deckers" (one porch per floor)
    const two = st === 'multi_family' || lu === 'two_family' || (a.units || 1) >= 2;
    if (jj('o') < (two && st !== 'condo' && st !== 'apartments' ? Math.max(H.porch, 0.7) : H.porch * ((a.year_built || 1950) < 1930 ? 1.4 : 0.6)))
      out.porch = two ? Math.min(2, full) : 1;
    out.portico = !out.porch && jj('t') < H.port ? 1 : 0;
    // everything else gets a stoop at the door: brick steps on the older and colonial-revival houses, concrete after
    out.stoop = out.porch ? 0 : (yr < 1945 || st === 'colonial' || st === 'cape' || st === 'tudor') && jj('k') < 0.7 ? 2 : 1;
    out.roofCol = roofColour(a, out.shape === null, jj('r'));
    return out;
  }

  // apartments, condos, commercial, offices, industry, schools, churches
  const big = COMMERCIAL.has(st) || lu === 'commercial' || lu === 'industrial';
  const [mat, col] = blockFinish(a, seed);
  out.mat = mat; out.wall = lit(col, jj('l'), 0.04); out.variant = 0;
  const n = Math.max(1, Math.round(stories) || Math.round((h - 1) / 3.6));
  if (CIVIC.has(st) || lu === 'religious') {
    out.cls = out.type = 'civic';
    if (a.ext_wall === 'wood' || a.ext_wall === 'vinyl_aluminum' || (st === 'religious' && a.ext_wall !== 'brick' && jj('c') < 0.5)) { out.wall = lit(palette.civicWhite, jj('l'), 0.02); out.mat = MAT.legacy; }
    out.fh = Math.min(5, Math.max(3.2, (h - 1.5) / n)); out.ww = 1.3; out.bay = 3.4;
    out.shape = roofShape(a, b); out.pitch = 32;
  } else if (big && st !== 'industrial' && ctx.front && stories <= 2.5 && A < 6000) {
    out.cls = out.type = 'shop'; out.mat = mat === MAT.glass ? MAT.glass : mat === MAT.concrete ? MAT.concrete : MAT.legacy;
    out.fh = Math.min(4.5, Math.max(3.2, (h - 1.5) / n)); out.ww = 1.1 + jj('w') * 0.5; out.bay = out.ww + 1.3 + jj('b');
    out.shape = b.roof === 'flat' ? null : roofShape(a, b);
  } else if (st === 'industrial' || lu === 'industrial') {
    out.cls = 'industrial'; out.type = 'brick';
    out.fh = Math.min(5, Math.max(3.2, (h - 1) / n)); out.ww = 1.4; out.bay = 6 + jj('b') * 3;
    out.shape = b.roof === 'flat' ? null : roofShape(a, b); out.pitch = 18;
  } else if (H || big || lu === 'apartments' || lu === 'condo' || lu === 'multi_family') {
    out.cls = 'block'; out.type = 'brick';
    out.fh = Math.min(4.2, Math.max(2.8, (h - 1.5) / n)); out.ww = mat === MAT.glass ? 2.2 : 1.1 + jj('w') * 0.4; out.bay = out.ww + (mat === MAT.glass ? 0.6 : 1.4 + jj('b'));
    out.shape = roofShape(a, b); out.pitch = 24;
  } else return null;
  out.roofCol = roofColour(a, out.shape == null, jj('r'));
  return out;
}
