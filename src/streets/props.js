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

const SIGN_GLYPHS = {
  A: ['01110','10001','10001','11111','10001','10001','10001'], B: ['11110','10001','10001','11110','10001','10001','11110'],
  C: ['01111','10000','10000','10000','10000','10000','01111'], D: ['11110','10001','10001','10001','10001','10001','11110'],
  E: ['11111','10000','10000','11110','10000','10000','11111'], F: ['11111','10000','10000','11110','10000','10000','10000'],
  G: ['01111','10000','10000','10111','10001','10001','01111'], H: ['10001','10001','10001','11111','10001','10001','10001'],
  I: ['11111','00100','00100','00100','00100','00100','11111'], J: ['00111','00010','00010','00010','10010','10010','01100'],
  K: ['10001','10010','10100','11000','10100','10010','10001'], L: ['10000','10000','10000','10000','10000','10000','11111'],
  M: ['10001','11011','10101','10101','10001','10001','10001'], N: ['10001','11001','10101','10011','10001','10001','10001'],
  O: ['01110','10001','10001','10001','10001','10001','01110'], P: ['11110','10001','10001','11110','10000','10000','10000'],
  Q: ['01110','10001','10001','10001','10101','10010','01101'], R: ['11110','10001','10001','11110','10100','10010','10001'],
  S: ['01111','10000','10000','01110','00001','00001','11110'], T: ['11111','00100','00100','00100','00100','00100','00100'],
  U: ['10001','10001','10001','10001','10001','10001','01110'], V: ['10001','10001','10001','10001','10001','01010','00100'],
  W: ['10001','10001','10001','10101','10101','10101','01010'], X: ['10001','10001','01010','00100','01010','10001','10001'],
  Y: ['10001','10001','01010','00100','00100','00100','00100'], Z: ['11111','00001','00010','00100','01000','10000','11111'],
  '0': ['01110','10001','10011','10101','11001','10001','01110'], '1': ['00100','01100','00100','00100','00100','00100','01110'],
  '2': ['01110','10001','00001','00010','00100','01000','11111'], '3': ['11110','00001','00001','01110','00001','00001','11110'],
  '4': ['00010','00110','01010','10010','11111','00010','00010'], '5': ['11111','10000','10000','11110','00001','00001','11110'],
  '6': ['01110','10000','10000','11110','10001','10001','01110'], '7': ['11111','00001','00010','00100','01000','01000','01000'],
  '8': ['01110','10001','10001','01110','10001','10001','01110'], '9': ['01110','10001','10001','01111','00001','00001','01110'],
};

function streetBladeText(name) {
  if (!name) return [];
  const text = name.toUpperCase().replace(/\bAVENUE\b/g, 'AVE').replace(/\bSTREET\b/g, 'ST').replace(/\bROAD\b/g, 'RD').replace(/\bBOULEVARD\b/g, 'BLVD');
  const cell = Math.min(0.024, 1.34 / (text.length * 6));
  const step = cell * 6, start = -text.length * step / 2, parts = [];
  for (let i = 0; i < text.length; i++) {
    const rows = SIGN_GLYPHS[text[i]];
    if (!rows) continue;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (rows[r][c] === '1') {
      parts.push(box(cell * 0.82, cell * 0.82, 0.012, start + i * step + (c + 0.5) * cell, (3 - r) * cell, 0.045, COL.white));
    }
  }
  return parts;
}

// Mast-arm signal: pole at the origin, arm over local -x, `heads` hanging at the given offsets, facing +z.
export function signal(armLen, offsets, streetName = '') {
  const H = 6.3;
  const parts = [
    cyl(0.3, 0.26, 0.45, 0, COL.iron, 8, false), cyl(0.15, 0.115, H + 0.35, 0.45, COL.iron, 8), part(new THREE.ConeGeometry(0.13, 0.25, 6).translate(0, H + 0.92, 0), COL.iron),
    part(new THREE.CylinderGeometry(0.06, 0.09, armLen, 6).rotateZ(Math.PI / 2).translate(-armLen / 2, H, 0), COL.iron),
    // street-name blade near the pole and a pedestrian head facing the crosswalk
    box(1.5, 0.3, 0.03, -1.6, H + 0.32, 0.02, COL.street),
    box(0.3, 0.32, 0.22, 0.3, 2.8, 0, '#2a2925'), box(0.2, 0.2, 0.02, 0.3, 2.8, 0.12, [1.9, 0.75, 0.2]),
    ...streetBladeText(streetName).map(g => g.translate(-1.6, H + 0.32, 0)),
  ];
  const hd = head();
  for (const o of offsets) parts.push(hd.clone().translate(-o, H - 0.05, 0));
  return merge(parts);
}

function stopSign() {
  const oct = (r, z, col) => part(new THREE.CylinderGeometry(r, r, 0.02, 8).rotateY(Math.PI / 8).rotateX(Math.PI / 2).translate(0, 2.3, z), col);
  const parts = [box(0.06, 2.3, 0.06, 0, 1.15, -0.05, COL.steel), oct(0.4, -0.01, COL.white), oct(0.36, 0.005, COL.red)];
  // Raised white block strokes keep the sign legible at walking distance without a texture or extra draw call.
  const w = 0.105, h = 0.17, t = 0.018, adv = 0.14, y = 2.3, z = 0.021;
  const stroke = (x, yy, ww, hh) => parts.push(box(ww, hh, 0.006, x, yy, z, COL.white));
  const glyphs = {
    S: x => { stroke(x + w / 2, y + h / 2 - t / 2, w, t); stroke(x + t / 2, y + h / 4, t, h / 2); stroke(x + w / 2, y, w, t); stroke(x + w - t / 2, y - h / 4, t, h / 2); stroke(x + w / 2, y - h / 2 + t / 2, w, t); },
    T: x => { stroke(x + w / 2, y + h / 2 - t / 2, w, t); stroke(x + w / 2, y, t, h); },
    O: x => { stroke(x + t / 2, y, t, h); stroke(x + w - t / 2, y, t, h); stroke(x + w / 2, y + h / 2 - t / 2, w, t); stroke(x + w / 2, y - h / 2 + t / 2, w, t); },
    P: x => { stroke(x + t / 2, y, t, h); stroke(x + w / 2, y + h / 2 - t / 2, w, t); stroke(x + w / 2, y, w, t); stroke(x + w - t / 2, y + h / 4, t, h / 2); },
  };
  const start = -1.5 * adv + 0.018;
  for (const [i, letter] of [...'STOP'].entries()) glyphs[letter](start + i * adv);
  return merge(parts);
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
