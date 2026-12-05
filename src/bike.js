// bike.js: the player's bike, a low-poly commuter in fall colours: a rust-red frame, cream fenders and rear rack,
// leather saddle and grips, a lamp. Ported from Stanford Simulator's bike (Matthew Yu, used with permission): the same
// geometry (73 degree seat and head tubes, the saddle set so the leg is 96% straight at the bottom of the stroke) and
// the same bones; WeHa's colours, a rack where Stanford has a basket, fewer spokes.
//
// One SkinnedMesh with rigid skinning, sharing the figure's material (avatar.js), so the bike is one draw call. Bones:
// frame (root), fork (steers about the head-tube axis), the two wheels, the crank and its two pedals (which stay
// level), the kickstand. avatar.js poses them every frame.
//
// Bike-local frame: +z forward, +x on the rider's left, origin on the ground midway between the tyre contacts.
import * as THREE from 'three';
import { Rig, seg, T, v } from './avatar.js';

export const WR = 0.335, HUB = 0.51; // wheel radius, hub distance from the middle
const PI = Math.PI;
const C = { frame: '#a8432a', cream: '#efe2c8', tyre: '#2a2624', rim: '#b7b3ac', spoke: '#8f8b86', steel: '#9c9792', leather: '#5a3a26', dark: '#2b2826', lamp: '#f4ecd8', red: '#c3201c' };
const LEG = 0.82; // the rider's leg (thigh + shin), avatar.js

function bikeGeom() {
  const RH = v(0, WR, -HUB), FH = v(0, WR, HUB), BBp = v(0, 0.28, -0.08);
  const seatDir = v(0, Math.sin(1.274), -Math.cos(1.274)); // 73 degree seat tube
  const ankleLow = v(0, BBp.y - 0.17 + 0.075, BBp.z - 0.06); // the ankle with the pedal at the bottom
  let s = 0.4, S;
  for (; s < 1; s += 0.005) { // saddle height: the leg 96% straight at the bottom of the stroke
    S = BBp.clone().addScaledVector(seatDir, s).add(v(0, 0.035, 0));
    if (Math.hypot(S.y + 0.06 - ankleLow.y, S.z + 0.03 - ankleLow.z) >= 0.96 * LEG) break;
  }
  const ST = BBp.clone().addScaledVector(seatDir, 0.5); // seat tube top
  const axis = v(0, Math.sin(1.274), -Math.cos(1.274)); // the steering axis (also 73 degrees)
  const HB = v(0, 0.63, 0.43), HT = HB.clone().addScaledVector(axis, 0.16);
  return { RH, FH, BB: BBp, S, ST, axis, HB, HT, barY: S.y + 0.1, barZ: 0.31, gripX: 0.255 };
}

export function buildBike() {
  const G = bikeGeom(), { RH, FH, BB, S, ST, axis, HB, HT, barY, barZ } = G;
  const R = new Rig(), B = {};
  B.root = R.bone('frame', null, 0, 0, 0);
  B.fork = R.bone('fork', B.root, HB.x, HB.y, HB.z);
  B.fWheel = R.bone('fWheel', B.fork, FH.x, FH.y, FH.z);
  B.rWheel = R.bone('rWheel', B.root, RH.x, RH.y, RH.z);
  B.crank = R.bone('crank', B.root, BB.x, BB.y, BB.z);
  B.pedalL = R.bone('pedalL', B.crank, 0.13, BB.y + 0.17, BB.z);
  B.pedalR = R.bone('pedalR', B.crank, -0.13, BB.y - 0.17, BB.z);
  const KP = v(0.06, 0.29, -0.17);
  B.kick = R.bone('kick', B.root, KP.x, KP.y, KP.z);
  const add = (g, b, c) => R.add(g, b, c);
  const P = (p, x = 0, y = 0, z = 0) => v(p.x + x, p.y + y, p.z + z);
  const tube = (a, b, r1, r2, n = 6) => seg(a, b, r1, r2, n, true); // open ends: the joints hide them
  // frame: top tube, down tube, seat tube, head tube, stays, bottom bracket shell
  add(tube(ST, HT, 0.019, 0.019), B.root, C.frame);
  add(tube(BB, HB, 0.024, 0.021), B.root, C.frame);
  add(tube(BB, P(ST, 0, 0.02, -0.006), 0.02, 0.019), B.root, C.frame);
  add(seg(HB.clone().addScaledVector(axis, -0.02), HT.clone().addScaledVector(axis, 0.02), 0.027, 0.027, 8), B.root, C.frame);
  for (const s of [1, -1]) {
    add(tube(P(ST, 0.018 * s), P(RH, 0.05 * s), 0.011, 0.01, 4), B.root, C.frame);
    add(tube(P(BB, 0.035 * s), P(RH, 0.055 * s), 0.013, 0.011, 4), B.root, C.frame);
  }
  add(seg(P(BB, -0.09), P(BB, 0.09), 0.03, 0.03, 8), B.root, C.frame);
  // seat post and a sprung leather saddle
  add(tube(ST, P(S, 0, -0.03, 0.01), 0.013, 0.013), B.root, C.steel);
  add(T(new THREE.SphereGeometry(0.075, 8, 4), S.x, S.y, S.z - 0.025, 1, 0.38, 1.05), B.root, C.leather);
  add(T(new THREE.BoxGeometry(0.045, 0.03, 0.12), S.x, S.y + 0.003, S.z + 0.075), B.root, C.leather);
  // fork, stem, a swept bar, leather grips, the lamp
  for (const s of [1, -1]) add(tube(P(HB, 0.032 * s), P(FH, 0.048 * s), 0.014, 0.011, 5), B.fork, C.frame);
  add(seg(P(HB, 0.045), P(HB, -0.045), 0.018, 0.018, 6), B.fork, C.frame);
  const stemTop = HT.clone().addScaledVector(axis, 0.07);
  add(tube(HT, stemTop, 0.016, 0.016), B.fork, C.steel);
  add(tube(stemTop, v(0, barY, barZ), 0.015, 0.015), B.fork, C.steel);
  add(tube(v(-0.2, barY, barZ), v(0.2, barY, barZ), 0.011, 0.011), B.fork, C.steel);
  for (const s of [1, -1]) add(seg(v(0.2 * s, barY, barZ), v(0.305 * s, barY, barZ), 0.017, 0.017, 6), B.fork, C.leather);
  add(T(new THREE.CylinderGeometry(0.03, 0.022, 0.055, 8).rotateX(PI / 2), 0, HT.y - 0.03, HT.z + 0.05), B.fork, C.cream);
  add(T(new THREE.CircleGeometry(0.024, 8), 0, HT.y - 0.03, HT.z + 0.078), B.fork, C.lamp);
  // wheels: tyre, rim, hub, 12 spokes
  const wheel = (hub, bone) => {
    add(T(new THREE.TorusGeometry(WR - 0.021, 0.021, 4, 20).rotateY(PI / 2), hub.x, hub.y, hub.z), bone, C.tyre);
    add(T(new THREE.TorusGeometry(WR - 0.043, 0.008, 3, 20).rotateY(PI / 2), hub.x, hub.y, hub.z), bone, C.rim);
    add(seg(P(hub, -0.05), P(hub, 0.05), 0.019, 0.019, 6), bone, C.steel);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 2 * PI, sd = i % 2 ? 1 : -1;
      add(tube(P(hub, 0.03 * sd, Math.sin(a) * 0.02, Math.cos(a) * 0.02), P(hub, 0, Math.sin(a + 0.3 * sd) * (WR - 0.045), Math.cos(a + 0.3 * sd) * (WR - 0.045)), 0.003, 0.003, 3), bone, C.spoke);
    }
  };
  wheel(FH, B.fWheel); wheel(RH, B.rWheel);
  // cream fenders over each wheel, a rear reflector
  const fender = (hub, bone, a0, arc) => add(T(new THREE.TorusGeometry(WR + 0.03, 0.014, 3, 12, arc).scale(1, 1, 2.4).rotateZ(a0).rotateY(PI / 2), hub.x, hub.y, hub.z), bone, C.cream);
  fender(RH, B.root, -0.25, 2.1); fender(FH, B.fork, 0.75, 1.9);
  add(T(new THREE.BoxGeometry(0.045, 0.03, 0.012), 0, RH.y + Math.sin(0.5) * (WR + 0.04), RH.z - Math.cos(0.5) * (WR + 0.04), 1, 1, 1, -1.0), B.root, C.red);
  // rear rack: a cream deck over the wheel on two struts each side, braced to the seat stays
  const rackY = RH.y + WR + 0.1, rz0 = RH.z - 0.16, rz1 = RH.z + 0.2;
  add(T(new THREE.BoxGeometry(0.13, 0.014, rz1 - rz0), 0, rackY, (rz0 + rz1) / 2), B.root, C.cream);
  for (const s of [1, -1]) {
    add(tube(v(0.062 * s, rackY, rz0 + 0.03), P(RH, 0.06 * s), 0.007, 0.007, 3), B.root, C.cream);
    add(tube(v(0.062 * s, rackY, rz1 - 0.01), P(ST, 0.02 * s, -0.04, -0.03), 0.006, 0.006, 3), B.root, C.cream);
  }
  // drivetrain: chainring, chain, cranks, pedals
  add(T(new THREE.CylinderGeometry(0.095, 0.095, 0.008, 14).rotateZ(PI / 2), BB.x - 0.065, BB.y, BB.z), B.crank, C.steel);
  for (const s of [1, -1]) add(tube(P(BB, -0.066, 0.095 * s), P(RH, -0.062, 0.042 * s), 0.005, 0.005, 3), B.root, C.dark);
  add(seg(P(BB, -0.085), P(BB, -0.085, -0.17), 0.013, 0.011, 5), B.crank, C.steel);
  add(seg(P(BB, 0.085), P(BB, 0.085, 0.17), 0.013, 0.011, 5), B.crank, C.steel);
  add(T(new THREE.BoxGeometry(0.085, 0.022, 0.07), 0.15, BB.y + 0.17, BB.z), B.pedalL, C.dark);
  add(T(new THREE.BoxGeometry(0.085, 0.022, 0.07), -0.15, BB.y - 0.17, BB.z), B.pedalR, C.dark);
  // kickstand (left side): built pointing down; the bone swings it up along the chainstay
  const kd = v(0.22, -1, -0.12).normalize(), th = 0.12, tn = Math.tan(th);
  const KL = (KP.x * tn - KP.y) / (kd.y - kd.x * tn); // reaches the ground with the bike leaned 0.12 rad onto it
  add(tube(KP, KP.clone().addScaledVector(kd, KL), 0.011, 0.009, 5), B.kick, C.steel);
  add(T(new THREE.BoxGeometry(0.03, 0.012, 0.05), KP.x + kd.x * KL, KP.y + kd.y * KL + 0.004, KP.z + kd.z * KL), B.kick, C.steel);
  const mesh = R.build();
  B.kickUp = new THREE.Quaternion().setFromUnitVectors(kd, v(0.03, 0.12, -1).normalize());
  return { mesh, B, G, parkRoll: -th };
}
