// bike.js: the player's bike, a low-poly commuter in fall colours. Adapted (much simplified) from Stanford Simulator's
// bike (Matthew Yu, used with permission).
//
// Bike-local frame, same as the character's: -z forward, +x right, origin on the ground midway between the tyre
// contacts. Four meshes share the one solid material: frame (with saddle, rack, fenders, chainring), fork (fork,
// stem, handlebar; turns with the steering) and the two wheels (spin by distance). Each is merged, flat painted.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from './look.js';

export const WR = 0.34, HUB = 0.52;                     // wheel radius, hub distance from the middle
export const BB = new THREE.Vector3(0, 0.3, 0.06);      // bottom bracket (the feet circle it on the pedals)
export const CRANK = 0.16;
export const SADDLE = new THREE.Vector3(0, 0.92, 0.25); // where the rider's hips sit
const HEAD = new THREE.Vector3(0, 0.8, -0.44);           // top of the head tube: the steering pivot

const C = { frame: '#a8432a', cream: '#efe2c8', tyre: '#2a2624', steel: '#9c9792', leather: '#5a3a26' };

const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
// a round tube from a to b
function seg(a, b, r, hex, sides = 6) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, sides, 1, true);
  g.applyQuaternion(q.setFromUnitVectors(up, d.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return paint(g, hex);
}
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const box = (w, h, d, x, y, z, hex) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), hex);

function wheelGeo() { // centred on its hub, axle along x
  const parts = [
    paint(new THREE.TorusGeometry(WR - 0.025, 0.026, 5, 22).rotateY(Math.PI / 2), C.tyre),
    paint(new THREE.TorusGeometry(WR - 0.055, 0.012, 3, 22).rotateY(Math.PI / 2), C.steel),
    paint(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 6).rotateZ(Math.PI / 2), C.steel),
  ];
  for (let i = 0; i < 4; i++) { // four bars through the hub: few enough to see them turn
    const a = i / 4 * Math.PI;
    parts.push(paint(new THREE.BoxGeometry(0.012, 2 * (WR - 0.06), 0.012).rotateX(a), C.steel));
  }
  return mergeGeometries(parts);
}

export function buildBike(mat) {
  const RH = v(0, WR, HUB), FHw = v(0, WR, -HUB);              // hubs (bike-local)
  const ST = v(0, 0.78, 0.2), HB = v(0, 0.6, -0.4);              // seat tube top, head tube bottom
  const frame = new THREE.Mesh(mergeGeometries([
    seg(BB, ST, 0.024, C.frame), seg(BB, HB, 0.028, C.frame), seg(ST, HEAD, 0.022, C.frame), // main triangle
    seg(HB, HEAD, 0.032, C.frame),                                                       // head tube
    ...[1, -1].flatMap(s => [seg(v(0.02 * s, ST.y, ST.z), v(0.05 * s, RH.y, RH.z), 0.012, C.frame), // stays
      seg(v(0.03 * s, BB.y, BB.z), v(0.05 * s, RH.y, RH.z), 0.013, C.frame)]),
    seg(ST, v(0, SADDLE.y - 0.04, SADDLE.z - 0.01), 0.014, C.steel),                     // seat post
    box(0.17, 0.06, 0.26, 0, SADDLE.y - 0.01, SADDLE.z + 0.02, C.leather),               // saddle
    box(0.07, 0.04, 0.1, 0, SADDLE.y - 0.02, SADDLE.z - 0.14, C.leather),                // saddle nose
    paint(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 12).rotateZ(Math.PI / 2).translate(-0.06, BB.y, BB.z), C.steel), // chainring
    seg(v(-0.07, BB.y, BB.z), v(-0.07, RH.y, RH.z), 0.012, C.tyre),                      // chain (as one strip)
    // rear rack and fender in cream (a commuter's bike)
    box(0.16, 0.02, 0.36, 0, 0.72, RH.z + 0.02, C.cream),
    ...[1, -1].map(s => seg(v(0.07 * s, 0.72, RH.z + 0.16), v(0.05 * s, RH.y, RH.z), 0.009, C.cream)),
    paint(new THREE.TorusGeometry(WR + 0.04, 0.02, 3, 10, 1.9).scale(1, 1, 3).rotateZ(0.9).rotateY(Math.PI / 2).translate(0, RH.y, RH.z), C.cream),
  ]), mat);

  const P = p => p.clone().sub(HEAD);                                                    // into the fork's frame
  const barY = 1.0, barZ = -0.34;
  const fork = new THREE.Mesh(mergeGeometries([
    ...[1, -1].map(s => seg(P(v(0.035 * s, HB.y, HB.z)), P(v(0.05 * s, FHw.y, FHw.z)), 0.014, C.frame)),
    seg(P(v(-0.05, HB.y, HB.z)), P(v(0.05, HB.y, HB.z)), 0.02, C.frame),                  // crown
    seg(P(HEAD), P(v(0, barY, HEAD.z + 0.02)), 0.016, C.steel),                          // stem
    seg(P(v(0, barY, HEAD.z + 0.02)), P(v(0, barY, barZ)), 0.015, C.steel),
    seg(P(v(-0.28, barY, barZ)), P(v(0.28, barY, barZ)), 0.013, C.steel),                // bar
    ...[1, -1].map(s => seg(P(v(0.19 * s, barY, barZ)), P(v(0.29 * s, barY, barZ)), 0.02, C.leather)), // grips
    paint(new THREE.CylinderGeometry(0.035, 0.028, 0.06, 8).rotateX(Math.PI / 2).translate(0, HEAD.y - 0.06 - HEAD.y, -0.06), C.cream), // lamp
    paint(new THREE.TorusGeometry(WR + 0.04, 0.02, 3, 10, 1.6).scale(1, 1, 3).rotateZ(0.4).rotateY(Math.PI / 2).translate(0, FHw.y - HEAD.y, FHw.z - HEAD.z), C.cream),
  ]), mat);
  const fpivot = new THREE.Group(); fpivot.position.copy(HEAD);

  const wg = wheelGeo();
  const fWheel = new THREE.Mesh(wg, mat), rWheel = new THREE.Mesh(wg, mat);
  fWheel.position.copy(FHw).sub(HEAD); rWheel.position.copy(RH);
  fpivot.add(fork, fWheel);

  const group = new THREE.Group();
  group.rotation.order = 'YXZ'; // yaw, then pitch, then lean about the bike's own long axis
  group.add(frame, fpivot, rWheel);
  return { group, fpivot, fWheel, rWheel };
}
