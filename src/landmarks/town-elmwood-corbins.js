// landmarks/town-elmwood-corbins.js: Corbins Corner on New Britain Ave (town route), the West Hartford side only
// (Westfarms mall across the line is in Farmington and is not in the tile records): the Corbins Corner shopping
// center (Total Wine, Old Navy, Trader Joe's and the rest), the 2018 REI / Level 99 building, the restaurant row
// (Tavern in the Square, Shake Shack), the pad buildings (Olive Garden, Bank of America, Jared, Red Robin), and the
// WVIT NBC Connecticut studios at 1422 New Britain Ave.
//
// Sources: OSM (shop names and nodes inside each footprint; w919932489 Olive Garden, w1037450594 Jared, w57945665
// Red Robin, w67660580 Bank of America); CT 3D Buildings 2023 roof meshes (heights above the record's ground, in each
// comment); CT ECO Ortho_2023 (roof plans, the lots: the strip fronts face west / north-west onto the parking field);
// CT CAMA assessor (years, walls). WVIT: Wikimedia Commons photos (John Phelan, CC BY 4.0; MrSchimpf, CC BY-SA): dark
// grey metal panels, a central glass entry with white trusses. No ground photos of the shops: facades, tenant order
// along the fronts and the sign colours are a best guess.
import { makeSM, SM } from './town-smain-kit.js';

const WEST = [-1, 0.03];

// pick a tenant sign by where the wall's middle is: list of [limit, name, board, text colour] sorted by limit along
// key(x, z); one sign per wall at least minLen long
// (each tenant once: a wall whose tenant is already up gets the next one along)
const tenants = (list, key, { minLen = 8, h = 1.3 } = {}) => { const used = new Set(); return E => {
  if (E.len < minLen) return [];
  const [x, z] = E.at(E.len / 2, 0), k = key(x, z);
  const hit = list.find(t => k < t[0] && !used.has(t));
  if (hit) used.add(hit);
  if (!hit || !hit[1]) return [];
  return [[0.5, hit[1], hit[2] ?? null, hit[3] ?? SM.white, Math.min(E.len - 2, Math.max(4, hit[1].length * h * 0.62))]];
}; };
// a raised parapet panel behind each tenant sign (the strip's "towers")
const towers = (K, top, wall, trim, minLen = 8) => (E, k) => {
  if (k !== 'front' || E.len < minLen) return;
  const c = E.len / 2, w = Math.min(E.len - 1, 14);
  E.box(c - w / 2, c + w / 2, 4.5, top, -0.1, 0.06, wall); E.box(c - w / 2 - 0.2, c + w / 2 + 0.2, top - 0.3, top + 0.1, -0.1, 0.3, trim);
};

// REI and Level 99, 1445 New Britain Ave (ct23/856646/0; 2018, 2 storeys). CT 3D: flat 14.8, white roof. A tall
// two-storey box: tan block, a brown / timber-look panel band, glass entries on the west lot side.
export function corbinsRei(ctx) {
  const K = makeSM(ctx);
  K.store(K.ring, { h: 14.8, front: WEST, parapet: 15.6, wall: '#c8b79c', trim: '#6c5a49', shop: 4.5, bay: 3.0, cap: '#eeeeec', rtu: 6, seed: 21,
    signs: tenants([[4062, 'REI', '#f5f2ea', '#1d1d1b'], [1e9, 'LEVEL 99', '#191a1f', '#f2c230']], (x, z) => z, { minLen: 10, h: 2.2 }),
    signY: 10.5, signH: 2.2, backCol: '#c8b79c',
    dress: (E, k) => { if (k === 'front' && E.len > 8) { E.box(0.4, E.len - 0.4, 5.0, 9.6, 0, 0.12, '#7a5a3e'); E.plane(E.len / 2 - 3, E.len / 2 + 3, 0, 9.6, 0.15, SM.glass); } } });
  return K.mesh();
}

// Corbins Corner main strip (ct23/856665/0; 1962, rebuilt 2018). CT 3D: flat 6.8, tenant parapet towers to 9.7.
// Tenants north to south (OSM nodes): Total Wine, Old Navy, Carter's, Men's Wearhouse, Chipotle, The Tile Shop, PM
// Pediatrics.
export function corbinsStrip(ctx) {
  const K = makeSM(ctx);
  const list = [[4150, 'TOTAL WINE', '#7a1f2b', SM.white], [4200, 'OLD NAVY', '#1b2f5c', SM.white], [4228, "CARTER'S", SM.white, '#1d6fb8'],
    [4256, "MEN'S WEARHOUSE", '#1a1a1a', SM.white], [4268, 'CHIPOTLE', '#4b1f17', SM.white], [4292, 'THE TILE SHOP', '#2a2a2a', SM.white], [1e9, 'PM PEDIATRICS', SM.white, '#2a72b5']];
  K.store(K.ring, { h: 6.8, front: WEST, wall: '#d8cdbb', trim: '#8a7a68', shop: 4.0, bay: 3.0, cap: '#eeeeec', rtu: 12, seed: 31,
    signs: tenants(list, (x, z) => z, { minLen: 6, h: 1.1 }), signY: 7.3, signH: 1.1, dress: towers(K, 9.7, '#cbbca5', '#8a7a68', 6) });
  return K.mesh();
}

// Corbins Corner south range (ct23/742583/0; 1962, rebuilt). CT 3D: flat 7.6, parapets to 9.2. Faces north-west onto
// the lot. Tenants east to west (OSM nodes): Trader Joe's, J.Crew, Nothing Bundt Cakes, Bonchon.
export function corbinsSouth(ctx) {
  const K = makeSM(ctx);
  const list = [[-60, "TRADER JOE'S", '#8a2a22', SM.white], [-100, 'J.CREW', SM.white, '#1a1a1a'], [-140, 'NOTHING BUNDT CAKES', SM.white, '#9b2d3a'], [1e9, 'BONCHON', '#1a1a1a', '#e7b23c']];
  K.store(K.ring, { h: 7.6, front: [-0.35, -0.94], wall: '#d4c7b2', trim: '#7d6f60', shop: 4.0, bay: 3.0, cap: '#eeeeec', rtu: 8, seed: 41,
    signs: tenants(list, x => -x, { minLen: 7, h: 1.1 }), signY: 7.6, signH: 1.0, dress: towers(K, 9.2, '#c9baa3', '#7d6f60', 7) });
  return K.mesh();
}

// Restaurant row, 1443 New Britain Ave (ct23/788535/0; 2018). CT 3D: flat 5.6, a raised middle to 7.2. Tenants north
// to south (OSM nodes): Tavern in the Square, Shake Shack, Hot Table, Pokeworks.
export function corbinsRow(ctx) {
  const K = makeSM(ctx);
  const list = [[3950, 'TAVERN IN THE SQUARE', '#1f2a22', '#e8d9a8'], [3972, 'SHAKE SHACK', '#1a1a1a', SM.white], [3988, 'HOT TABLE', '#c4402f', SM.white], [1e9, 'POKEWORKS', SM.white, '#2c8a5d']];
  K.store(K.ring, { h: 5.6, front: WEST, wall: '#9a6e58', trim: '#2f2f31', shop: 3.8, bay: 2.6, cap: '#eeeeec', rtu: 4, seed: 51, sideShop: true,
    signs: tenants(list, (x, z) => z, { minLen: 5, h: 0.8 }), signY: 4.3, signH: 0.8, dress: towers(K, 7.2, '#8d6450', '#2f2f31', 9) });
  return K.mesh();
}

// Olive Garden (w919932489; 2018). CT 3D: hipped, eaves 3.6, top 6.3-6.9. Tuscan stucco, a terracotta-pink roof,
// a raised entry tower.
export function oliveGarden(ctx) {
  const K = makeSM(ctx);
  K.prism(K.ring, K.foot, 3.8, '#d9b98d');
  K.hip(K.insetRing(K.ring, -0.6), 3.6, 6.3, 6, '#a4766a');
  for (const E of K.edges()) {
    if (E.len < 1.5) continue;
    E.box(-0.05, E.len + 0.05, K.foot, 0.6, -0.2, 0.06, '#a38a6b');
    if (E.len > 4) E.bays(0.8, E.len - 0.8, 2.6, c => { E.plane(c - 0.6, c + 0.6, 0.8, 2.8, 0.05, SM.glass); E.box(c - 0.75, c + 0.75, 2.8, 3.0, 0, 0.1, '#efe3cc'); });
    if (K.facing(E, WEST) > 0.7 && E.len > 8) K.sign(E, E.len / 2, 2.9, 3.6, 'OLIVE GARDEN', { board: '#d9b98d', col: '#3d4a2a', w: 6 });
  }
  return K.mesh();
}

// Bank of America (ct23/742081/0; pad building). CT 3D flat 5.0. Brick-and-glass branch, a red-blue sign.
export function corbinsBofA(ctx) {
  const K = makeSM(ctx);
  K.store(K.ring, { h: 5.0, front: WEST, parapet: 5.6, wall: '#9b6b56', trim: '#e3ddd2', shop: 3.2, bay: 2.4, sideShop: true, rtu: 1, seed: 61,
    signs: [[0.5, 'BANK OF AMERICA', '#0d2a5c', SM.white, 9]], signH: 0.8 });
  return K.mesh();
}

// Jared (w1037450594; pad building). CT 3D: 8.9 (a tall entry box). Stone-look panels, a dark sign band.
export function corbinsJared(ctx) {
  const K = makeSM(ctx);
  K.store(K.ring, { h: 8.9, front: WEST, wall: '#d6cfc2', trim: '#3a3a3c', shop: 3.6, bay: 2.6, sideShop: true, rtu: 1, seed: 71,
    signs: [[0.5, 'JARED', '#1c1c1e', '#e4d7b0', 5]], signY: 5.6, signH: 1.2 });
  return K.mesh();
}

// Red Robin (w57945665; pad restaurant). CT 3D: flat 5.9, a raised entry to 7.1. Red and dark brown panels.
export function redRobin(ctx) {
  const K = makeSM(ctx);
  K.store(K.ring, { h: 5.9, front: WEST, parapet: 7.1, wall: '#6e3a2e', trim: '#b8202a', shop: 3.2, bay: 2.6, sideShop: true, rtu: 2, seed: 81,
    signs: [[0.5, 'RED ROBIN', '#b8202a', SM.white, 6]], signY: 4.3, signH: 1.0 });
  return K.mesh();
}

// WVIT NBC Connecticut, 1422 New Britain Ave (ct23/734530/0; 2009, metal and glass, 2 storeys). CT 3D: flat 11.6,
// the studio block 14.4 at the west. Dark grey metal panels, ribbon glazing, a central glass entry with white trusses
// facing New Britain Ave (south). No logo shown.
export function wvit(ctx) {
  const K = makeSM(ctx);
  const R = K.rot([-159.6, 3853.6], [0.988, -0.148]);            // t east along the south front, s north (v)
  const tS = R.tAt(-155, 3830);
  const studio = R.part(-1e4, tS), office = R.part(tS, 1e4);
  const parts = [studio, office].filter(Boolean);
  for (const [r, h] of [[studio, 14.4], [office, 11.6]]) {
    if (!r) continue;
    const E = K.flat(r, h, '#4c5157', { cap: '#eeeeec', coping: '#3a3e43', others: parts.filter(p => p !== r) });
    for (const e of E) {
      if (e.len < 2) continue;
      e.bays(0, e.len, 1.4, (c, bw, i) => e.plane(c - bw / 2 + 0.02, c + bw / 2 - 0.02, 0.3, h - 0.6, 0.02, i % 3 ? '#565b62' : '#5f646b'));
      if (r === office) { e.plane(0.5, e.len - 0.5, 1.2, 3.4, 0.05, SM.glass); e.plane(0.5, e.len - 0.5, 6.0, 8.4, 0.05, SM.glass); }
    }
  }
  // the glass entry with white trusses on the south front
  const front = office && K.edges(office).find(e => K.facing(e, [0.148, 0.988]) > 0.7 && e.len > 10);
  if (front) {
    const c = front.len / 2;
    front.box(c - 4.5, c + 4.5, 0, 11.0, -0.2, 0.25, '#3f5563');
    for (let k = -4; k <= 4; k += 1.5) front.box(c + k - 0.08, c + k + 0.08, 0, 11.0, 0.25, 0.45, '#f0f0ee');
    for (const y of [3.6, 7.3, 11.0]) front.box(c - 4.6, c + 4.6, y - 0.1, y + 0.1, 0.25, 0.45, '#f0f0ee');
    front.box(c - 5.5, c + 5.5, 3.6, 3.9, 0, 3.0, '#f0f0ee');
  }
  K.rtus(office ?? K.ring, 11.6, 4, { seed: 91, inset: 3 });
  // satellite dishes on the studio roof
  for (const [x, z] of [[-160, 3815], [-156, 3825]]) { K.cyl(x, z, 0.15, 0.15, 14.4, 15.4, '#9a9a9a', 6); K.cyl(x, z, 1.4, 1.0, 15.4, 15.8, '#ececea', 12); }
  return K.mesh();
}
