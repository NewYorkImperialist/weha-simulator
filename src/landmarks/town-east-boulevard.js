// landmarks/town-east-boulevard.js: the Boulevard east of the Center, where it meets Prospect Ave (town route): the
// 1927 frame building of Angels on Assignment Christian Church, the 1022-1028 Boulevard commercial block (The UPS
// Store), the 2007 brick shop at 1037 Boulevard and the 1969 apartment block. West of here to the Center the Boulevard
// is houses and two-family homes only.
//
// Sources: OSM (Angels on Assignment w918079688, The UPS Store and Shred Nations nodes at 1022-1028, the 1037
// Boulevard shop); CT 3D Buildings 2023 meshes (heights per comment; 1028's south mansard band and tower from the mesh
// grid); CT ECO Ortho_2023 (roof plans); CT CAMA (year, storeys, wall). No ground photos: facades are a best guess.
import { makeEA, EA } from './town-east-kit.js';

const N = [-0.12, -0.99], S = [0.12, 0.99];          // the Boulevard runs a little north of east here

// Angels on Assignment Christian Church, 1061 Boulevard (ct23/979079/0; 1927, wood, 2 storeys). CT 3D gabled, eave
// 9.2, ridge 13.7 (pitch 33); the ridge runs N-S, the gable on the Boulevard. White clapboard, a cross on the gable.
export function angels(ctx) {
  const K = makeEA(ctx);
  const R = K.rot([3362.5, 306.5], [-0.12, -0.99]);            // t runs north to the Boulevard
  K.houseParts(R.F, [{ t0: R.t0, t1: R.t1, s0: R.s0, s1: R.s1, eave: 8.6, ridge: 13.7, roof: 'gable-t' }],
    { wall: '#eeebe3', roofCol: '#8f9398', trim: EA.white, storeys: 2, front: N, bay: 3.2, winW: 1.0, shutter: '#2d3a45', base: EA.concrete });
  for (const e of K.edges(K.rect(R.F, R.t0, R.t1, R.s0, R.s1))) {
    if (e.len < 3) continue;
    K.clapboard(e, 0.7, 8.4, { col: '#d6d2c8', gap: 0.32 });
    if (K.facing(e, N) > 0.9) {
      K.sign(e, e.len / 2, 4.15, 4.85, 'ANGELS ON ASSIGNMENT', { board: EA.white, col: '#1f3150', w: 8.5, d: 0.25 });
      const [x, z] = e.at(e.len / 2, -0.3); K.cross(x, z, 13.5, 2.0, Math.atan2(-e.uz, e.ux), EA.white);
    }
  }
  return K.mesh();
}

// 1022-1028 Boulevard (ct23/977192/0; 1962, 2 storeys; The UPS Store, Shred Nations). CT 3D: flat 5.0-6.3 behind a
// shingled mansard band along the Boulevard front (to 9.6), a stair / elevator tower to 14.9 at the east end.
export function blvd1028(ctx) {
  const K = makeEA(ctx);
  const E = K.store(K.ring, { h: 6.0, front: S, wall: '#d8cdb8', trim: '#5b4a3e', shop: 3.0, bay: 3.0, rtu: 3, seed: 61, minFront: 10,
    signs: E => E.len > 30 ? [[0.75, 'THE UPS STORE', '#3a2a1e', '#f2b724', 6], [0.35, 'SHRED NATIONS', '#1f3a5a', EA.white, 6]] : [], signY: 3.6, signH: 0.85 });
  for (const e of E) if (K.facing(e, S) > 0.9 && e.len > 30) {
    // the mansard: a sloped shingle band over the second floor, with dormer-like windows
    e.box(-0.3, e.len + 0.3, 5.0, 9.6, -3.2, 0.3, '#5c4f4a', -0.32);
    e.box(-0.1, e.len + 0.1, 4.8, 5.1, -0.2, 0.5, '#e2d8c6');
    e.bays(1, e.len - 1, 3.4, c => e.plane(c - 0.7, c + 0.7, 5.8, 7.4, 0.45, EA.glassBlue));
  }
  K.box(3449, K.foot, 216.5, 5.5, 14.9 - K.foot, 5.5, '#cdbfa8', -0.1);
  K.box(3449, 14.9, 216.5, 6.0, 0.35, 6.0, '#5b4a3e', -0.1);
  return K.mesh();
}

// 1037 Boulevard (ct23/977230/0; 2007, brick, 1 storey). CT 3D hipped, eave 5.7, ridge 8.5. A shop at the Prospect Ave
// corner, glazed on the Boulevard.
export function blvd1037(ctx) {
  const K = makeEA(ctx);
  const R = K.rot([3424.9, 293.7], [0.99, -0.12]);
  K.houseParts(R.F, [{ t0: R.t0, t1: R.t1, s0: R.s0, s1: R.s1, eave: 5.4, ridge: 8.5, roof: 'hip' }],
    { wall: EA.brick, roofCol: '#6d7075', trim: '#e9e2d4', storeys: 1, front: N, bay: 3.2, winW: 1.4, base: EA.concrete, portico: false });
  for (const e of K.edges(K.rect(R.F, R.t0, R.t1, R.s0, R.s1))) if ((K.facing(e, N) > 0.9 || K.facing(e, [0.99, -0.12]) > 0.9) && e.len > 6) K.shopfront(e, 1.0, e.len - 1.0, { h: 3.2, bay: 3.2 });
  return K.mesh();
}

// apartment block on the north side of the Boulevard by Prospect Ave (ct23/988385/0; 1969, 3 storeys). CT 3D flat 9.3, stair head 10.6. Brown brick.
export function blvdApts(ctx) {
  const K = makeEA(ctx);
  const E = K.block(K.ring, 9.3, { wall: '#8a5a44', coping: '#d8cdb8', cap: EA.membraneDark, n: 3, bay: 3.0, w: 1.4, base: 0.6, trim: '#d8cdb8' });
  for (const e of E) if (K.facing(e, S) > 0.9 && e.len > 8) { e.plane(e.len / 2 - 1.1, e.len / 2 + 1.1, 0.05, 2.5, 0.1, EA.glassDark); e.box(e.len / 2 - 1.8, e.len / 2 + 1.8, 2.6, 2.85, 0, 1.4, '#d8cdb8'); }
  return K.mesh();
}
