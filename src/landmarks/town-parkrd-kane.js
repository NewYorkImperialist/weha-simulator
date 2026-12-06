// landmarks/town-parkrd-kane.js: the Kane St commercial buildings not already in town-east-prospect.js (EAST): the
// 1983 office building at 65 Kane St across from Prospect Plaza, and the two commercial buildings on Oakwood Ave at
// the west end of Kane St.
//
// Sources: CT 3D Buildings 2023 (heights per footprint); CT CAMA (year, storeys, walls, land use) and the CT parcel
// layer (65 Kane St). Tenants unknown: no names; facades and colours are best guesses from era and wall material.
import { makePR, PR } from './town-parkrd-kit.js';

const KANE_N = [-0.31, -0.95], OAK = [1, 0];

// ct23/988396/0, 65 Kane St: 1983 three-storey office building (stucco, CT 3D flat 12.0, 14.0 at the stair and
// lift heads): white render, dark ribbon windows, a glazed entrance bay on Kane St.
export function kane65(ctx) {
  const K = makePR(ctx);
  const E = K.flat(K.ring, 12.0, '#e9e5dc', { cap: PR.membrane, coping: '#bdb6aa' });
  for (const e of E) {
    if (e.len < 3) continue;
    e.box(-0.05, e.len + 0.05, K.foot, 0.7, -0.2, 0.06, '#bdb6aa');
    for (const y of [1.0, 4.9, 8.8]) {                                   // ribbon windows, one band per storey
      e.plane(0.8, e.len - 0.8, y, y + 2.1, 0.04, PR.glassDark);
      e.box(0.7, e.len - 0.7, y - 0.12, y, -0.05, 0.12, '#cfc9bd');
      e.bays(0.8, e.len - 0.8, 1.8, (c, bw) => e.box(c + bw / 2 - 0.04, c + bw / 2 + 0.04, y, y + 2.1, -0.02, 0.07, '#5d5f63'));
    }
  }
  for (const e of E) if (K.facing(e, KANE_N) > 0.9 && e.len > 20) {
    const c = e.len / 2;
    e.box(c - 3.2, c + 3.2, K.foot, 13.6, -0.3, 0.8, '#e9e5dc');
    e.plane(c - 2.6, c + 2.6, 0.2, 12.6, 0.82, PR.glassBlue);
    e.box(c - 3.6, c + 3.6, 3.3, 3.6, 0, 2.4, '#8f8a80');
    K.text(e, c, 12.75, '65', { h: 0.6, col: '#5d5f63', d: 0.82 });
  }
  K.rtus(K.ring, 12.0, 3, { seed: 23, inset: 4 });
  return K.mesh();
}

// w918083753: 1943 one-storey brick commercial building on Oakwood Ave at Kane St (CT 3D flat 6.5, 7.6 parapet).
export function oak1943(ctx) {
  const K = makePR(ctx);
  K.store(K.ring, { h: 6.0, front: OAK, parapet: 7.2, wall: PR.brickRed, trim: '#e2d8c4', shop: 3.4, bay: 3.0, rtu: 2, seed: 19, minFront: 4, sideShop: true,
    signY: 4.0, signH: 0.9, signs: E => E.len > 8 ? [[0.5, '', '#2d3b58', PR.white, E.len * 0.6]] : [] });
  return K.mesh();
}

// ct23/979487/0: 1966 two-storey concrete commercial building on Oakwood Ave (CT 3D flat 7.8, 8.8 parapet).
export function oak1966(ctx) {
  const K = makePR(ctx);
  K.shopBlock(K.ring, { h: 7.6, n: 2, front: OAK, wall: '#d3cbbb', trim: '#6d6559', shop: 3.3, parapet: 8.6, bay: 2.6, winW: 1.6, rtu: 2, seed: 21, cornice: false,
    signs: E => E.len > 8 ? [[0.5, '', '#3a3a3e', PR.white, E.len * 0.6]] : [] });
  return K.mesh();
}
