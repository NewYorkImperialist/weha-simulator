// streets/props.js: the street-furniture prototypes, each one small merged geometry painted per vertex (look.js style:
// flat colour, no textures). Local frame: +y up, the prop's front faces +z, base at y = 0.
// Glowing parts (lamp globes, the lit signal lens) carry colours above 1: they read as light at golden hour and the
// bloom pass picks them up.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const COL = {
  iron: '#29282c',      // black decorative iron: lamp posts, signal poles (West Hartford Center style)
  steel: '#8b8f93',     // sign posts, bike racks
  signal: '#e3b21c',    // Connecticut yellow signal heads
  visor: '#b88e12',
  red: '#c3271d', white: '#f1ece2', blue: '#235a9c', usps: '#2b4e8c', street: '#2f6a46',
  hydrant: '#c0392a', hydrantCap: '#ece4cf',
  wood: '#8b5a36', bin: '#2f4636', paint: '#efe9dc',
};
export const GLOW = { lamp: [2.6, 2.05, 1.25], green: [0.35, 2.2, 1.0], redOff: [0.24, 0.05, 0.04], amberOff: [0.26, 0.17, 0.04], greenOff: [0.04, 0.16, 0.09] };

// Paint a geometry: hex colour (sRGB, converted to linear) or a raw linear [r, g, b] that may exceed 1.
export function part(geo, col) {
  if (geo.index) geo = geo.toNonIndexed();
  geo.deleteAttribute('uv');
  const c = Array.isArray(col) ? col : new THREE.Color(col).toArray(), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set(c, i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}
// open-ended by default: the caps of posts are never seen (they stand on the ground or under another part)
const cyl = (r0, r1, h, y, col, seg = 6, open = true) => part(new THREE.CylinderGeometry(r1, r0, h, seg, 1, open).translate(0, y + h / 2, 0), col);
const box = (w, h, d, x, y, z, col) => part(new THREE.BoxGeometry(w, h, d).translate(x, y, z), col);
const merge = parts => mergeGeometries(parts);

// Black acorn lamp, ~4.6 m.
function lamp() {
  return merge([
    cyl(0.17, 0.13, 0.55, 0, COL.iron, 8, false), cyl(0.065, 0.06, 3.35, 0.55, COL.iron), cyl(0.09, 0.12, 0.16, 3.9, COL.iron, 8, false),
    part(new THREE.SphereGeometry(0.25, 8, 5).scale(1, 1.35, 1).translate(0, 4.36, 0), GLOW.lamp),
    part(new THREE.ConeGeometry(0.2, 0.42, 8, 1, true).translate(0, 4.88, 0), COL.iron),
  ]);
}

// One yellow three-lens head, hanging from y = 0 down; green lit.
function head() {
  const lens = (y, col) => part(new THREE.CircleGeometry(0.11, 8).translate(0, y, 0.135), col);
  const visor = y => box(0.27, 0.025, 0.2, 0, y + 0.13, 0.22, COL.visor);
  return merge([
    cyl(0.03, 0.03, 0.22, -0.22, COL.iron, 4),
    box(0.36, 1.05, 0.26, 0, -0.75, 0, COL.signal),
    lens(-0.42, GLOW.redOff), lens(-0.75, GLOW.amberOff), lens(-1.08, GLOW.green),
    visor(-0.42), visor(-0.75), visor(-1.08),
  ]);
}

// Mast-arm signal: pole at the origin, arm over local -x, `heads` hanging at the given offsets, facing +z.
export function signal(armLen, offsets) {
  const H = 6.3;
  const parts = [
    cyl(0.3, 0.26, 0.45, 0, COL.iron, 8, false), cyl(0.15, 0.115, H + 0.35, 0.45, COL.iron, 8), part(new THREE.ConeGeometry(0.13, 0.25, 6).translate(0, H + 0.92, 0), COL.iron),
    part(new THREE.CylinderGeometry(0.06, 0.09, armLen, 6).rotateZ(Math.PI / 2).translate(-armLen / 2, H, 0), COL.iron),
    // street-name blade near the pole and a pedestrian head facing the crosswalk
    box(1.5, 0.3, 0.03, -1.6, H + 0.32, 0.02, COL.street),
    box(0.3, 0.32, 0.22, 0.3, 2.8, 0, '#2a2925'), box(0.2, 0.2, 0.02, 0.3, 2.8, 0.12, [1.9, 0.75, 0.2]),
  ];
  const hd = head();
  for (const o of offsets) parts.push(hd.clone().translate(-o, H - 0.05, 0));
  return merge(parts);
}

function stopSign() {
  const oct = (r, z, col) => part(new THREE.CylinderGeometry(r, r, 0.02, 8).rotateY(Math.PI / 8).rotateX(Math.PI / 2).translate(0, 2.3, z), col);
  return merge([box(0.06, 2.3, 0.06, 0, 1.15, -0.05, COL.steel), oct(0.4, -0.01, COL.white), oct(0.36, 0.005, COL.red), box(0.4, 0.07, 0.01, 0, 2.3, 0.02, COL.white)]);
}

function busStop() {
  return merge([box(0.06, 2.9, 0.06, 0, 1.45, 0, COL.steel), box(0.46, 0.62, 0.03, 0, 2.5, 0.04, COL.blue), box(0.4, 0.14, 0.035, 0, 2.33, 0.04, COL.white)]);
}

function hydrant() {
  return merge([
    cyl(0.16, 0.16, 0.08, 0, COL.hydrant, 8, false), cyl(0.12, 0.12, 0.5, 0.08, COL.hydrant, 8),
    part(new THREE.SphereGeometry(0.13, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.58, 0), COL.hydrantCap),
    box(0.4, 0.09, 0.09, 0, 0.42, 0, COL.hydrant), box(0.09, 0.1, 0.12, 0, 0.42, 0.13, COL.hydrantCap),
  ]);
}

function bench() {
  return merge([
    box(1.8, 0.06, 0.46, 0, 0.45, 0, COL.wood),
    part(new THREE.BoxGeometry(1.8, 0.36, 0.05).rotateX(-0.2).translate(0, 0.72, -0.24), COL.wood),
    box(0.06, 0.45, 0.46, -0.8, 0.22, 0, COL.iron), box(0.06, 0.45, 0.46, 0.8, 0.22, 0, COL.iron),
    box(0.06, 0.5, 0.05, -0.8, 0.65, -0.24, COL.iron), box(0.06, 0.5, 0.05, 0.8, 0.65, -0.24, COL.iron),
  ]);
}

function bin() {
  return merge([cyl(0.27, 0.3, 0.92, 0, COL.bin, 8), cyl(0.31, 0.24, 0.12, 0.92, COL.iron, 8, false)]);
}

function bikeRack() {
  const parts = [];
  for (const x of [-0.9, 0, 0.9]) {
    parts.push(box(0.05, 0.85, 0.05, x - 0.3, 0.42, 0, COL.steel), box(0.05, 0.85, 0.05, x + 0.3, 0.42, 0, COL.steel), box(0.65, 0.05, 0.05, x, 0.85, 0, COL.steel));
  }
  return merge(parts);
}

function postBox() {
  return merge([
    box(0.5, 0.95, 0.48, 0, 0.6, 0, COL.usps),
    part(new THREE.CylinderGeometry(0.25, 0.25, 0.48, 10, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(0, 1.07, 0), COL.usps),
    box(0.06, 0.15, 0.4, -0.2, 0.07, 0, COL.iron), box(0.06, 0.15, 0.4, 0.2, 0.07, 0, COL.iron),
  ]);
}

export function prototypes() {
  return { lamp: lamp(), stop: stopSign(), bus: busStop(), hydrant: hydrant(), bench: bench(), bin: bin(), bike: bikeRack(), post: postBox() };
}
