// avatar.js: the player's figure, a West Hartford local in fall clothes (a red buffalo-check flannel shirt, dark
// jeans, charcoal sneakers), and the posing of figure and bike: idle, walk, jog and run from real motion clips, jumps
// and landings, getting on and off the bike, pedalling, steering and leaning.
//
// Ported from Stanford Simulator's player.js (Matthew Yu, used with permission): the rigid-skinned figure, its bones,
// the clip sampling and gait mixing (avatar-clips.js holds the tables), the two-bone IK and the bike poses. What changed
// for WeHa: the clothes (no hoodie, no Stanford marks), the plaid painted in the shader from the bind-pose position, the
// world's own two-tone light (look.js LIGHT) instead of Stanford's, and none of the web-swing / glide / wall-run poses.
//
// Both figure and bike are one SkinnedMesh each with rigid skinning (every part follows one bone) and share one small
// ShaderMaterial, so the pair costs 2 draw calls. Bones are the pivots and are posed by hand every frame.
//
// Frames: the models are built facing +z with +x on their left (Stanford's frame). The game's yaw looks down -z at
// yaw 0, so the meshes turn by yaw + PI; a lean to the left (the game's sign) is a negative roll here.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, LIGHT, FOG } from './look.js';
import { IDLE, WALK, JOG, RUN } from './avatar-clips.js';

const V3 = THREE.Vector3, Q = THREE.Quaternion, PI = Math.PI;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
const lerp = (a, b, t) => a + (b - a) * t;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const v = (x, y, z) => new V3(x, y, z);

// ---------------------------------------------------------------- material (shared by figure + bike)
// Per-vertex colour (aCol), a flag for the flannel check (aTex), rigid skinning. The light is the world's two-tone
// (look.js), so the figure sits in the same golden hour as the walls: amber where the sun reaches, cool violet shade
// that keeps the cloth's own hue.
const VS = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec3 aCol; attribute float aTex;
varying vec3 vWorld, vN, vCol, vRest, vRestN; varying float vTex;
void main() {
  vCol = aCol; vTex = aTex; vRest = position; vRestN = normal;
  #include <skinbase_vertex>
  vec3 objectNormal = normal;
  #include <skinnormal_vertex>
  vec3 transformed = position;
  #include <skinning_vertex>
  vec4 wp = modelMatrix * vec4(transformed, 1.0);
  vWorld = wp.xyz; vN = normalize(mat3(modelMatrix) * objectNormal);
  gl_Position = projectionMatrix * (viewMatrix * wp);
}`;
// ---- SHADOW HOOK ----------------------------------------------------------------------------------------------------
// The figure takes no cast shadow yet: avatarShadow() is 1 (lit) everywhere. To shade it from buildings and trees,
// replace this function (setAvatarShadow below, or edit the default) with a lookup into the sun's shadow map, e.g.
//   float avatarShadow(vec3 p, vec3 n) { return sunShadow(p + n * 0.12, n); }
// Stanford samples at p + n * 0.12 so a thin limb does not shadow itself (acne on a small, moving, skinned figure).
export const DEFAULT_SHADOW = 'float avatarShadow(vec3 p, vec3 n) { return 1.0; }';
const FS = shadow => /* glsl */`${LIGHT}${FOG}
${shadow}
varying vec3 vWorld, vN, vCol, vRest, vRestN; varying float vTex;
// one stripe of the check: 1 inside the dark half of the period, softened to grey where it gets finer than a pixel
float band(float x) { float w = clamp(fwidth(x) * 2.0, 1e-3, 0.5); return smoothstep(0.5 - w, 0.5 + w, abs(fract(x) - 0.5) * 2.0); }
void main() {
  if (distance(vWorld, cameraPosition) < 0.3) discard; // the camera pushed into the body: don't fill the lens
  // the check, taken outside the branch (derivatives in non-uniform flow are undefined): 9 cm squares in the
  // bind pose, so the pattern rides with the cloth; across a face it runs along x or z, whichever the face spans
  float u = abs(vRestN.z) >= abs(vRestN.x) ? vRest.x : vRest.z;
  float k = band(vRest.y / 0.09) + band(u / 0.09 + 0.25);
  vec3 col = vCol;
  if (vTex > 0.5) col *= mix(1.0, 0.5, min(k, 1.0)) * mix(1.0, 0.3, max(k - 1.0, 0.0)); // red, dark red, near black
  col *= 0.9 + 0.1 * smoothstep(0.0, 1.75, vRest.y); // a soft head-to-toe gradient
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  gl_FragColor = vec4(fog(twoTone(col, n, avatarShadow(vWorld, n)), vWorld), 1.0);
  #include <colorspace_fragment>
}`;

let MAT = null;
export function avatarMaterial() {
  if (MAT) return MAT;
  MAT = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS(DEFAULT_SHADOW), side: THREE.DoubleSide, uniforms: { ...U } });
  MAT.name = 'avatar'; MAT.userData.avatar = true; // the shadow pass finds the figure and bike by this
  return MAT;
}
// Swap the shadow hook: glsl defines `float avatarShadow(vec3 p, vec3 n)`; uniforms are merged in.
export function setAvatarShadow(glsl = DEFAULT_SHADOW, uniforms = {}) {
  const m = avatarMaterial(); Object.assign(m.uniforms, uniforms);
  m.fragmentShader = FS(glsl); m.needsUpdate = true;
}

// ---------------------------------------------------------------- geometry builder (rigid skinning)
const _m4 = new THREE.Matrix4(), _e = new THREE.Euler(), _q = new Q();
// place a geometry: translate, scale, rotate (Euler XYZ)
export const T = (g, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  g.applyMatrix4(_m4.compose(new V3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new V3(sx, sy, sz)));
// a cylinder from a (radius r1) to b (radius r2); open: no caps
export const seg = (a, b, r1, r2, radial = 8, open = false) => {
  const d = new V3().subVectors(b, a), len = d.length();
  const g = new THREE.CylinderGeometry(r2, r1, len, radial, 1, open);
  return g.applyMatrix4(_m4.compose(new V3().addVectors(a, b).multiplyScalar(0.5), new Q().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1)));
};
export const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

export class Rig {
  constructor(flat = false) { this.parts = []; this.bones = []; this.at = []; this.flat = flat; } // flat: faceted normals
  bone(name, parent, x, y, z) { // the bind pose has identity rotations, so local = world - parent's world
    const b = new THREE.Bone(); b.name = name;
    const p = parent ? this.at[this.bones.indexOf(parent)] : v(0, 0, 0);
    b.position.set(x - p.x, y - p.y, z - p.z);
    parent?.add(b); this.bones.push(b); this.at.push(v(x, y, z));
    return b;
  }
  add(g, bone, col, tex = 0) {
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (this.flat) { if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); }
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    const n = g.attributes.position.count, c = new THREE.Color(col), bi = this.bones.indexOf(bone);
    const C = new Float32Array(n * 3), S = new Float32Array(n * 4), W = new Float32Array(n * 4), X = new Float32Array(n);
    for (let i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; S[i * 4] = bi; W[i * 4] = 1; X[i] = tex; }
    g.setAttribute('aCol', new THREE.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(S, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setAttribute('aTex', new THREE.BufferAttribute(X, 1));
    this.parts.push(g);
  }
  geometry() { // the parts merged into one (and let go)
    const g = this.parts.length === 1 ? this.parts[0] : mergeGeometries(this.parts);
    if (this.parts.length > 1) for (const p of this.parts) p.dispose();
    this.parts = [g];
    return g;
  }
  build() {
    const mesh = new THREE.SkinnedMesh(this.geometry(), avatarMaterial());
    mesh.add(this.bones[0]); mesh.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(this.bones));
    mesh.frustumCulled = false; mesh.castShadow = true;
    return mesh;
  }
}

// ---------------------------------------------------------------- the figure (~1.74 m, head 1/7.5 of the height)
const POSE_BONES = ['hips', 'torso', 'head', 'uArmL', 'fArmL', 'uArmR', 'fArmR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'chest', 'neck', 'handL', 'handR'];
const LEG = [0.41, 0.41], ARM = [0.28, 0.25];
const HIPS_Y = 0.95, SPINE = 0.05, CHEST = 0.2, SHOULDER = [0.19, 0.21]; // bone offsets (the IK walks this chain)

// ---- the look, as one 14-character string so a customiser can come later: sex m|f, top f(lannel)|j(acket, plain),
// hair colour, top colour. localStorage 'weha.look' overrides the default.
export const DEFAULT_LOOK = 'mf3b2a20b0372b';
const LOOK_RE = /^[mf][fj][0-9a-f]{12}$/;
export function parseLook(s) {
  s = typeof s === 'string' ? s.trim().toLowerCase() : '';
  if (!LOOK_RE.test(s)) s = DEFAULT_LOOK;
  return { sex: s[0], top: s[1], hair: '#' + s.slice(2, 8), color: '#' + s.slice(8, 14), str: s };
}
const storedLook = () => { try { return localStorage.getItem('weha.look'); } catch { return null; } };
const SKIN = '#dba67c', EYE = '#2a201c';
const DENIM = '#2d4068', DENIM_DK = '#233354', DENIM_LT = '#4a5f8a';      // dark indigo, the rolled cuff lighter
const SHOE = '#45444a', SOLE = '#ece4d4', LACE = '#d9d2c4';                // charcoal canvas, cream sole and laces

function figureBones() {
  const R = new Rig(true), B = {};
  B.root = R.bone('root', null, 0, 0, 0);
  B.hips = R.bone('hips', B.root, 0, HIPS_Y, 0);
  B.torso = R.bone('torso', B.hips, 0, HIPS_Y + SPINE, 0);
  B.chest = R.bone('chest', B.torso, 0, HIPS_Y + SPINE + CHEST, 0);
  B.neck = R.bone('neck', B.chest, 0, 1.44, 0);
  B.head = R.bone('head', B.neck, 0, 1.51, 0);
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    B['uArm' + k] = R.bone('uArm' + k, B.chest, SHOULDER[0] * s, 1.41, 0);
    B['fArm' + k] = R.bone('fArm' + k, B['uArm' + k], SHOULDER[0] * s, 1.13, 0);
    B['hand' + k] = R.bone('hand' + k, B['fArm' + k], SHOULDER[0] * s, 0.88, 0);
    B['thigh' + k] = R.bone('thigh' + k, B.hips, 0.095 * s, 0.9, 0);
    B['shin' + k] = R.bone('shin' + k, B['thigh' + k], 0.095 * s, 0.49, 0);
    B['foot' + k] = R.bone('foot' + k, B['shin' + k], 0.095 * s, 0.08, 0);
  }
  return { R, B };
}

// The merged geometry for a look, skinned to `bones` (figureBones order).
function figureGeom(bones, B, L) {
  const R = new Rig(true); R.bones = bones;
  const fem = L.sex === 'f', plaid = L.top === 'f' ? 1 : 0, hair = L.hair;
  const C = THREE.CylinderGeometry, S = THREE.SphereGeometry, X = THREE.BoxGeometry;
  const TOP = L.color, TOP_DK = shade(L.color, 0.42), BTN = '#e9e1cf', LIP = shade(SKIN, 0.82);
  const ZK = 0.64; // the top's depth / width
  // the shirt's radius by height: boxy, a little fuller over the chest; hers tapers to the waist, narrower shoulders
  const k0 = fem ? 0.95 : 1, k1 = fem ? 0.88 : 1, k2 = fem ? 0.92 : 1;
  const rH = y => (y < 1.2 ? 0.178 + 0.006 * (y - 0.92) / 0.28 : 0.184 + 0.012 * Math.min(1, (y - 1.2) / 0.16))
    * (y < 1.2 ? lerp(k0, k1, clamp((y - 0.95) / 0.25, 0, 1)) : lerp(k1, k2, Math.min(1, (y - 1.2) / 0.16)));
  const front = y => rH(y) * ZK; // the front ridge of the (8-sided) shirt at height y
  const lw = fem ? 0.94 : 1, aw = fem ? 0.9 : 1; // leg and arm girth

  // jeans: seat and crotch (hips)
  R.add(T(new C(0.158, 0.148, 0.16, 8), 0, 0.905, 0, 1, 1, 0.7), B.hips, DENIM);
  R.add(T(new C(0.12, 0.09, 0.06, 8), 0, 0.82, 0.0, 1, 1, 0.75), B.hips, DENIM_DK);
  // the flannel shirt, worn untucked: waist to chest (spine), chest and shoulder slope (chest), a hem that hangs over
  // the jeans' waist
  R.add(T(new C(rH(1.2), rH(0.95), 0.27, 8), 0, 1.075, 0, 1, 1, ZK), B.torso, TOP, plaid);
  R.add(T(new C(rH(0.95) + 0.004, rH(0.95) + 0.012, 0.07, 8), 0, 0.91, 0, 1, 1, ZK + 0.02), B.torso, TOP, plaid);
  R.add(T(new C(rH(1.36), rH(1.2), 0.18, 8), 0, 1.28, 0, 1, 1, ZK), B.chest, TOP, plaid);
  R.add(T(new C(0.09, rH(1.36), 0.09, 8), 0, 1.405, 0, 1, 1, ZK + 0.04), B.chest, TOP, plaid);
  // button placket and buttons, two chest pockets with flaps (the front faces are turned 0.26 rad off the ridge)
  R.add(T(new X(0.026, 0.27, 0.012), 0, 1.01, front(1.01) + 0.001), B.torso, TOP_DK);
  R.add(T(new X(0.026, 0.2, 0.012), 0, 1.27, front(1.27) + 0.001), B.chest, TOP_DK);
  for (const y of [0.94, 1.04, 1.14]) R.add(T(new X(0.014, 0.014, 0.008), 0, y, front(y) + 0.007), B.torso, BTN);
  for (const y of [1.24, 1.33]) R.add(T(new X(0.014, 0.014, 0.008), 0, y, front(y) + 0.007), B.chest, BTN);
  for (const s of [1, -1]) {
    const x = 0.075 * s, zf = front(1.27) - 0.02; // the face 7.5 cm off the ridge sits 2 cm back
    R.add(T(new X(0.075, 0.085, 0.01), x, 1.27, zf + 0.003, 1, 1, 1, 0, 0.26 * s), B.chest, TOP, plaid);
    R.add(T(new X(0.08, 0.028, 0.014), x, 1.31, zf + 0.006, 1, 1, 1, 0.1, 0.26 * s), B.chest, TOP_DK);
  }
  // the collar: a band round the base of the neck, open at the front (280 degrees of a ring)
  R.add(T(new THREE.TorusGeometry(0.072, 0.02, 4, 10, 4.887).rotateX(-PI / 2).rotateY(-0.873), 0, 1.445, -0.005, 1, 1.5, 0.95), B.chest, TOP_DK);
  // neck, head (skull, jaw, nose, ears), face, hair
  R.add(T(new C(0.046, 0.052, 0.11, 6, 1, true), 0, 1.485, 0.0), B.neck, SKIN);
  R.add(T(new S(0.098, 8, 6), 0, 1.625, 0.0, 0.9, 1.06, 1.0), B.head, SKIN);
  R.add(T(new C(0.078, 0.046, 0.085, 6), 0, 1.55, 0.016, 1, 1, 1.05), B.head, SKIN);
  R.add(T(new THREE.ConeGeometry(0.016, 0.04, 4).rotateX(PI / 2 + 0.35), 0, 1.6, 0.098), B.head, shade(SKIN, 0.95));
  for (const s of [1, -1]) {
    R.add(T(new S(0.022, 5, 4), 0.088 * s, 1.61, -0.005, 0.5, 1, 0.8), B.head, shade(SKIN, 0.93));
    R.add(T(new X(0.022, 0.012, 0.01), 0.034 * s, 1.622, 0.088), B.head, EYE);
    if (fem) {
      R.add(T(new X(0.03, 0.006, 0.012), 0.035 * s, 1.647, 0.09, 1, 1, 1, 0, 0, -0.1 * s), B.head, hair);
      R.add(T(new X(0.018, 0.1, 0.056), 0.094 * s, 1.607, 0.014, 1, 1, 1, 0, 0, 0.06 * s), B.head, hair); // side locks
    } else {
      R.add(T(new X(0.032, 0.008, 0.012), 0.035 * s, 1.648, 0.09, 1, 1, 1, 0, 0, -0.1 * s), B.head, hair); // brows
      R.add(T(new X(0.01, 0.035, 0.022), 0.085 * s, 1.625, 0.018), B.head, hair);                       // sideburns
    }
  }
  R.add(T(new X(0.03, 0.006, 0.01), 0, 1.565, 0.086), B.head, LIP);
  R.add(T(new S(0.106, 8, 5, 0, 2 * PI, 0, 0.5 * PI).rotateX(-0.55), 0, 1.632, -0.012, 0.95, 1.05, 1.06), B.head, hair); // cap of hair
  if (fem) {
    R.add(T(new S(0.103, 7, 5, PI * 0.9, PI * 1.2, PI * 0.28, PI * 0.5), 0, 1.622, -0.012, 0.97, 1.0, 1.08), B.head, hair);
    for (const [x, y, z, sx, sy, sz, ry, rz] of [[-0.03, 1.714, 0.045, 0.1, 0.034, 0.085, 0.25, 0.22], [0.045, 1.708, 0.05, 0.075, 0.034, 0.08, -0.25, -0.3], [0.0, 1.724, -0.005, 0.11, 0.04, 0.11, 0.4, 0]])
      R.add(T(new X(1, 1, 1), x, y, z, sx, sy, sz, 0.25, ry, rz), B.head, hair); // a side-parted fringe
    // ponytail, gathered high at the back with a tie in the shirt's dark colour
    R.add(seg(v(0, 1.7, -0.075), v(0, 1.682, -0.135), 0.04, 0.033, 6), B.head, hair);
    R.add(seg(v(0, 1.688, -0.118), v(0, 1.68, -0.142), 0.037, 0.037, 6), B.head, TOP_DK);
    R.add(seg(v(0, 1.69, -0.135), v(0, 1.64, -0.185), 0.034, 0.04, 6), B.head, hair);
    R.add(seg(v(0, 1.64, -0.185), v(0, 1.505, -0.2), 0.04, 0.015, 6), B.head, hair);
  } else {
    R.add(T(new S(0.1, 7, 5, PI * 0.9, PI * 1.2, PI * 0.3, PI * 0.42), 0, 1.62, -0.012, 0.95, 1.0, 1.06), B.head, hair); // back and sides
    for (const [x, y, z, sx, sy, sz, ry] of [[-0.04, 1.712, 0.05, 0.07, 0.035, 0.07, 0.3], [0.03, 1.718, 0.045, 0.08, 0.04, 0.08, -0.2], [0.0, 1.725, 0.0, 0.1, 0.04, 0.1, 0.5], [0.06, 1.69, 0.07, 0.05, 0.03, 0.05, 0.2], [-0.065, 1.69, 0.068, 0.045, 0.03, 0.05, -0.3]])
      R.add(T(new X(1, 1, 1), x, y, z, sx, sy, sz, 0.25, ry, 0), B.head, hair); // tufts on top, swept forward
  }
  // arms: flannel sleeves with a dark buttoned cuff, hands (palm, curled fingers, thumb). Limb tubes are open-ended:
  // their ends sit inside a joint, a cuff, a hand or a shoe
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    const x = SHOULDER[0] * s * (fem ? 0.945 : 1), uA = B['uArm' + k], fA = B['fArm' + k], hd = B['hand' + k];
    R.add(T(new S(0.061 * aw, 6, 4), x * 0.96, 1.372, 0), uA, TOP, plaid); // the shoulder, kept inside the slope
    R.add(seg(v(x, 1.4, 0), v(x, 1.135, 0), 0.068 * aw, 0.058 * aw, 6, true), uA, TOP, plaid);
    R.add(T(new S(0.058 * aw, 6, 4), x, 1.13, 0), fA, TOP, plaid);
    R.add(seg(v(x, 1.13, 0), v(x, 0.935, 0), 0.058 * aw, 0.052 * aw, 6, true), fA, TOP, plaid);
    R.add(seg(v(x, 0.94, 0), v(x, 0.885, 0), 0.053 * aw, 0.051 * aw, 6, true), fA, TOP_DK);
    R.add(T(new X(0.03, 0.075, 0.072), x, 0.84, 0.004), hd, SKIN);
    R.add(T(new X(0.028, 0.055, 0.066), x - 0.002 * s, 0.79, 0.012, 1, 1, 1, 0.35, 0, 0), hd, SKIN);
    R.add(T(new X(0.022, 0.045, 0.022), x + 0.004 * s, 0.835, 0.045, 1, 1, 1, -0.4, 0, 0), hd, SKIN);
    // legs: straight dark jeans, knee, a rolled cuff over the sneaker; sneakers: upper, toe cap, laces, sole
    const lx = 0.095 * s, th = B['thigh' + k], sh = B['shin' + k], ft = B['foot' + k];
    R.add(seg(v(lx, 0.95, 0), v(lx, 0.49, 0), 0.088 * lw, 0.07 * lw, 7, true), th, DENIM);
    R.add(T(new S(0.068 * lw, 6, 4), lx, 0.49, 0), sh, DENIM);
    R.add(seg(v(lx, 0.49, 0), v(lx, 0.14, 0), 0.068 * lw, 0.066 * lw, 7, true), sh, DENIM);
    R.add(seg(v(lx, 0.16, 0), v(lx, 0.11, 0), 0.073 * lw, 0.074 * lw, 7), sh, DENIM_LT);
    R.add(T(new X(0.104, 0.08, 0.2), lx, 0.062, 0.012), ft, SHOE);
    R.add(T(new C(0.052, 0.052, 0.104, 6, 1).rotateZ(PI / 2), lx, 0.058, 0.12, 1, 0.72, 1), ft, SHOE);
    R.add(T(new X(0.066, 0.03, 0.09), lx, 0.1, 0.045, 1, 1, 1, -0.25), ft, LACE);
    R.add(T(new X(0.114, 0.026, 0.29), lx, 0.013, 0.038), ft, SOLE);
  }
  return R.geometry();
}

// ---------------------------------------------------------------- posing
const _E = new THREE.Euler();
const qe = (q, x, y, z, o = 'XYZ') => q.setFromEuler(_E.set(x, y, z, o));
const newPose = () => ({ q: POSE_BONES.map(() => new Q()), hp: v(0, 0.95, 0) });
function blendPose(out, a, b, w) {
  for (let i = 0; i < out.q.length; i++) out.q[i].copy(a.q[i]).slerp(b.q[i], w);
  out.hp.lerpVectors(a.hp, b.hp, w);
  return out;
}

// Two-bone IK. S joint and Tg target in the figure's root space, Qp the parent's root-space rotation. Bones hang along
// their local -Y; their +Z faces `zDir` (knees forward, elbows back => pass the negated pole).
const _d = v(), _p = v(), _ue = v(), _ul = v(), _x = v(), _y = v(), _z = v(), _mm = new THREE.Matrix4(), _wa = new Q(), _wb = new Q(), _zp = v();
function boneWorld(out, dir, zDir) {
  _y.copy(dir).negate(); _z.copy(zDir).addScaledVector(_y, -zDir.dot(_y));
  if (_z.lengthSq() < 1e-8) _z.set(0, 0, 1).addScaledVector(_y, -_y.z);
  _z.normalize(); _x.crossVectors(_y, _z);
  return out.setFromRotationMatrix(_mm.makeBasis(_x, _y, _z));
}
function ik2(S, Tg, pole, L1, L2, Qp, qa, qb, zSign, wbOut) {
  _d.subVectors(Tg, S); let dist = _d.length(); _d.divideScalar(dist || 1);
  dist = clamp(dist, Math.abs(L1 - L2) + 0.03, (L1 + L2) * 0.999);
  const ca = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1), sa = Math.sqrt(1 - ca * ca);
  _p.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
  _ue.copy(_d).multiplyScalar(ca).addScaledVector(_p, sa);
  _ul.copy(_d).multiplyScalar(dist).addScaledVector(_ue, -L1).normalize();
  _zp.copy(_p).multiplyScalar(zSign);
  boneWorld(_wa, _ue, _zp); boneWorld(_wb, _ul, _zp);
  qa.copy(Qp).invert().multiply(_wa);
  qb.copy(_wa).invert().multiply(_wb);
  if (wbOut) wbOut.copy(_wb);
}

// Indices into POSE_BONES. Bones hang along local -Y and face +Z; +X rotation swings a limb back (or bends a knee),
// +Z raises the left arm outward (-Z the right one).
const HIPS = 0, SPN = 1, HEAD = 2, UA = 3, FA = 4, TH = 7, SH = 8, FT = 9, CHS = 13, NECK = 14, HAND = 15;
const ua = k => UA + k * 2, fa = k => FA + k * 2, th = k => TH + k * 3, sh = k => SH + k * 3, ft = k => FT + k * 3, hand = k => HAND + k;
const _gA = v(), _gB = v(), _pL = v(), _pR = v(), _off = v(), _qa = new Q(), _qt = new Q(), _j = v(), _tq = new Q(), _wl = new Q(), _wf = new Q(), _sh = v();
const POLE_KNEE = v(0, 0, 1), POLE_EL_L = v(0.55, -0.35, -0.75).normalize(), POLE_EL_R = v(-0.55, -0.35, -0.75).normalize();

// ---- motion clips: tables -> quaternions (signs kept continuous along each bone's track), metres
const LOOPS = [IDLE, WALK, JOG, RUN];
{
  const e = new THREE.Euler(), k = new Q(), D = PI / 180, NB = POSE_BONES.length;
  for (const c of LOOPS) {
    c.q = new Float32Array(c.n * NB * 4);
    POSE_BONES.forEach((name, b) => {
      const a = c[name]; let px = 0, py = 0, pz = 0, pw = 1;
      for (let i = 0; i < c.n; i++) {
        k.setFromEuler(e.set(a[i * 3] * D, a[i * 3 + 1] * D, a[i * 3 + 2] * D));
        if (i && k.x * px + k.y * py + k.z * pz + k.w * pw < 0) k.set(-k.x, -k.y, -k.z, -k.w);
        c.q.set([px = k.x, py = k.y, pz = k.z, pw = k.w], (i * NB + b) * 4);
      }
    });
    c.p = Float32Array.from(c.hp, x => x / 1000);
  }
}
// A clip at u (0..1 through it, wrapping): Catmull-Rom through the keys.
function sampleClip(c, u, P) {
  const n = c.n, NB = POSE_BONES.length, q = c.q, hp = c.p;
  const f = (u - Math.floor(u)) * n, i1 = Math.min(Math.floor(f), n - 1), t = f - i1, t2 = t * t, t3 = t2 * t;
  const ix = j => ((j % n) + n) % n, i0 = ix(i1 - 1), i2 = ix(i1 + 1), i3 = ix(i1 + 2);
  const w0 = -0.5 * t3 + t2 - 0.5 * t, w1 = 1.5 * t3 - 2.5 * t2 + 1, w2 = -1.5 * t3 + 2 * t2 + 0.5 * t, w3 = 0.5 * t3 - 0.5 * t2;
  for (let b = 0; b < NB; b++) {
    const a = (i0 * NB + b) * 4, o = (i1 * NB + b) * 4, d = (i2 * NB + b) * 4, g = (i3 * NB + b) * 4;
    const dot = (m, n2) => q[m] * q[n2] + q[m + 1] * q[n2 + 1] + q[m + 2] * q[n2 + 2] + q[m + 3] * q[n2 + 3];
    const s0 = dot(a, o) < 0 ? -w0 : w0, s2 = dot(d, o) < 0 ? -w2 : w2, s3 = dot(g, o) < 0 ? -w3 : w3;
    P.q[b].set(q[a] * s0 + q[o] * w1 + q[d] * s2 + q[g] * s3, q[a + 1] * s0 + q[o + 1] * w1 + q[d + 1] * s2 + q[g + 1] * s3,
      q[a + 2] * s0 + q[o + 2] * w1 + q[d + 2] * s2 + q[g + 2] * s3, q[a + 3] * s0 + q[o + 3] * w1 + q[d + 3] * s2 + q[g + 3] * s3).normalize();
  }
  P.hp.set(hp[i0 * 3] * w0 + hp[i1 * 3] * w1 + hp[i2 * 3] * w2 + hp[i3 * 3] * w3, hp[i0 * 3 + 1] * w0 + hp[i1 * 3 + 1] * w1 + hp[i2 * 3 + 1] * w2 + hp[i3 * 3 + 1] * w3,
    hp[i0 * 3 + 2] * w0 + hp[i1 * 3 + 2] * w1 + hp[i2 * 3 + 2] * w2 + hp[i3 * 3 + 2] * w3);
  return P;
}

// ---- gait (Stanford's notes, shortened): Idle at 0, the Walk to 2 m/s, then one running gait whose stride and
// flight grow with speed (Jog and Run are the same clip, mixed by the stride that fits). WeHa's 4.2 m/s default is
// an easy, contained jog (arms carried close); Shift's 9 m/s is a full run. A sudden change of pace changes the
// gait over a few steps (the mix follows the speed with a short lag); the phase advances by the ground covered, so
// the planted feet never slide.
const CADENCE = [[2.6, 1.4], [4.8, 1.5], [9.75, 1.667], [16, 1.833]]; // strides per second
const WALK_AT = 2.0, JOG_AT = 2.6;
function gaitOf(sp, G, dt = -1) {
  const w = G.w ?? (G.w = [0, 0, 0, 0]);
  const bl = G.bl = dt >= 0 && G.bl !== undefined ? damp(G.bl, sp, 6, dt) : sp;
  w[0] = w[1] = w[2] = w[3] = 0;
  const run = bl <= WALK_AT ? 0 : smooth(WALK_AT, JOG_AT, bl), walk = bl <= WALK_AT ? smooth(0, WALK_AT, bl) : 1 - run;
  let i = 0; while (i < CADENCE.length - 2 && bl > CADENCE[i + 1][0]) i++;
  const cad = lerp(CADENCE[i][1], CADENCE[i + 1][1], clamp((bl - CADENCE[i][0]) / (CADENCE[i + 1][0] - CADENCE[i][0]), 0, 1));
  const rs = Math.max(bl, JOG_AT) / cad, mv = walk + run;
  const h = clamp((rs - JOG.stride) / (RUN.stride - JOG.stride), 0, 1);
  w[0] = 1 - walk - run; w[1] = walk; w[2] = run * (1 - h); w[3] = run * h;
  const stride = mv > 0 ? (walk * WALK.stride + run * rs) / mv : WALK.stride;
  const k = Math.min(1, RUN.stride / rs);
  G.cyc = sp > 0.02 ? Math.min(sp / stride, 2.1) : 0;
  G.k = mv > 0 ? (walk + run * k) / mv : 1; G.relax = 1 - smooth(JOG_AT, 6.5, bl);
  return G;
}
// advance the clip phase: the stance parts (the first RUN.st[1] after each strike) take k of their share of the cycle
function stepPhase(Lg, dt) {
  const G = Lg.G, s = RUN.st[1], u = Lg.ph, st = u < s || (u >= 0.5 && u < 0.5 + s);
  Lg.ph = (u + G.cyc * dt * (st ? 1 / G.k : (0.5 - s) / (0.5 - s * G.k))) % 1;
}
const _mixP = newPose(), _relP = newPose(), _G = {};
const RELAX = [[UA, 0.8], [FA, 0.8], [UA + 2, 0.8], [FA + 2, 0.8], [HAND, 0.8], [HAND + 1, 0.8], [SPN, 0.5], [CHS, 0.5], [NECK, 0.5], [HEAD, 0.5]];
const _xAxis = new V3(1, 0, 0), _calmArm = [new Q().setFromEuler(new THREE.Euler(0.05, 0, 0.1)), new Q().setFromEuler(new THREE.Euler(0.05, 0, -0.1))], _calmFore = new Q().setFromEuler(new THREE.Euler(-1.25, 0, 0));
// Standing, walking, running: the clips mixed for this speed, at this phase (0..1). t: seconds, for the idle.
function poseLoco(P, ph, sp, t, G = null) {
  if (!G) G = gaitOf(sp, _G);
  const w = G.w, u = ph - Math.floor(ph);
  let acc = 0;
  for (let j = 0; j < 4; j++) {
    if (w[j] <= 0) continue;
    const dst = acc > 0 ? _mixP : P;
    sampleClip(LOOPS[j], j ? u : t / IDLE.T, dst);
    if (acc > 0) blendPose(P, P, _mixP, w[j] / (acc + w[j]));
    acc += w[j];
  }
  const rl = G.relax * (w[2] + w[3]); // the running gait at an easy pace: the Walk's loose arms and upright trunk
  if (rl > 0.01) { sampleClip(WALK, u, _relP); for (const [b, k] of RELAX) P.q[b].slerp(_relP.q[b], rl * k); }
  // an easy jog: arms carried close with a small swing, knees that lift and kick back less; gone by a sprint
  const calm = (w[2] + w[3]) * (1 - smooth(5.5, 8.5, G.bl));
  if (calm > 0.01) {
    for (let k = 0; k < 2; k++) {
      P.q[ua(k)].slerp(_calmArm[k], 0.45 * calm); P.q[fa(k)].slerp(_calmFore, 0.35 * calm);
      const q = P.q[sh(k)], a = 2 * Math.atan2(q.x, q.w), b = a > 0.35 ? 0.35 + (a - 0.35) * (1 - 0.4 * calm) : a;
      q.setFromAxisAngle(_xAxis, b);
    }
  }
  return P;
}

// Crouch c (0..1): hips drop, knees out, chest over the knees (the landing squash).
function poseCrouch(P, c) {
  P.hp.set(0, HIPS_Y - 0.36 * c, -0.05 * c);
  qe(P.q[HIPS], 0.5 * c, 0, 0); qe(P.q[SPN], 0.25 * c, 0, 0); qe(P.q[CHS], 0.12 * c, 0, 0); qe(P.q[NECK], -0.3 * c, 0, 0); qe(P.q[HEAD], -0.5 * c, 0, 0);
  for (let k = 0; k < 2; k++) {
    const sg = k ? -1 : 1;
    qe(P.q[ua(k)], -0.7 * c, 0, sg * (0.18 * c)); qe(P.q[fa(k)], -0.25 - 0.3 * c, 0, 0); qe(P.q[hand(k)], 0.3 * c, 0, 0);
    qe(P.q[th(k)], -1.35 * c, 0, sg * 0.14 * c); qe(P.q[sh(k)], 2.1 * c, 0, 0); qe(P.q[ft(k)], -0.25 * c, 0, -sg * 0.1 * c);
  }
  return P;
}
// Airborne: a running-jump split on the way up, arms out for balance at the top, legs reaching for the ground coming
// down, windmilling on a long drop.
function poseAir(P, vy, t) {
  const up = smooth(-1.5, 4, vy), fall = smooth(-5, -15, vy), fl = Math.sin(t * 9) * 0.35 * fall;
  P.hp.set(0, HIPS_Y, 0);
  qe(P.q[HIPS], 0.06 - 0.1 * fall, 0, 0); qe(P.q[SPN], 0.1 * up, 0, 0); qe(P.q[CHS], 0.06 * up - 0.08 * fall, 0, 0);
  qe(P.q[NECK], -0.05, 0, 0); qe(P.q[HEAD], -0.12 * up + 0.25 * fall, 0, 0);
  for (let k = 0; k < 2; k++) {
    const sg = k ? -1 : 1;
    qe(P.q[ua(k)], (k ? -1.35 : 0.55) * up + (1 - up) * (-0.4 + sg * fl), 0, sg * (0.25 + 0.75 * (1 - up) + 0.35 * fall));
    qe(P.q[fa(k)], -0.45 - 0.5 * up * (k ? 1 : 0.4), 0, 0);
    qe(P.q[hand(k)], 0.1, 0, 0);
    qe(P.q[th(k)], up * (k ? 0.4 : -1.2) + (1 - up) * (k ? -0.15 : -0.5) - 0.1 * fall * sg * Math.sin(t * 7), 0, sg * 0.06);
    qe(P.q[sh(k)], up * (k ? 0.7 : 1.5) + (1 - up) * (k ? 0.25 : 0.55), 0, 0);
    qe(P.q[ft(k)], 0.15 + 0.2 * up, 0, 0);
  }
  return P;
}
// Shoulder k (0 left, 1 right) in root space, walking hips -> spine -> chest; leaves the upper arm's parent rotation in _qt.
function shoulderOf(P, k, out) {
  _qt.copy(P.q[HIPS]).multiply(P.q[SPN]);
  out.set(0, SPINE, 0).applyQuaternion(P.q[HIPS]).add(P.hp).add(_j.set(0, CHEST, 0).applyQuaternion(_qt));
  _qt.multiply(P.q[CHS]);
  return out.add(_j.set(k ? -SHOULDER[0] : SHOULDER[0], SHOULDER[1], 0).applyQuaternion(_qt));
}
function armIK(P, k, target, pole) { shoulderOf(P, k, _sh); ik2(_sh, target, pole, ARM[0], ARM[1], _qt, P.q[ua(k)], P.q[fa(k)], -1); }
// Standing at the bike's left: left hand on the left grip, right hand on the saddle, turned toward it.
function poseStand(P, gripL, saddle) {
  P.hp.set(0, 0.95, 0);
  qe(P.q[0], 0.04, -0.15, 0); qe(P.q[1], 0.14, -0.32, 0); qe(P.q[2], -0.12, 0.2, 0);
  for (let k = 0; k < 2; k++) { const sg = k ? -1 : 1; qe(P.q[7 + k * 3], -0.04, 0, sg * 0.04); qe(P.q[8 + k * 3], 0.06, 0, 0); qe(P.q[9 + k * 3], -0.02, 0, 0); }
  armIK(P, 0, gripL, POLE_EL_L); armIK(P, 1, saddle, POLE_EL_R);
  return P;
}
// Seated, hands on the bars, feet on the pedals (IK), up out of the saddle when sprinting (stand 0..1).
function poseRide(P, gL, gR, pL, pR, crank, steer, stand) {
  const rock = stand * 0.12 * Math.sin(crank);
  P.hp.set(0, 0.95 + 0.13 * stand, 0.1 * stand);
  const hp = 0.24 + 0.2 * stand, tp = 0.17 + 0.18 * stand; // an upright commuter; sprinting drops forward
  qe(P.q[0], hp, 0, rock * 0.5);
  qe(P.q[1], tp, steer * 0.15, -rock * 0.3);
  qe(P.q[2], -(hp + tp) + 0.12, steer * 0.35, 0);
  const Qh = P.q[0];
  for (let k = 0; k < 2; k++) {
    const j = _j.set(k ? -0.095 : 0.095, -0.05, 0).applyQuaternion(Qh).add(P.hp);
    _tq.copy(Qh);
    ik2(j, k ? pR : pL, POLE_KNEE, LEG[0], LEG[1], _tq, P.q[7 + k * 3], P.q[8 + k * 3], 1, _wl);
    _wf.setFromEuler(_E.set(0.12 + 0.12 * Math.sin(crank + (k ? PI : 0)), 0, 0)); // ankling
    P.q[9 + k * 3].copy(_wl).invert().multiply(_wf);
  }
  armIK(P, 0, gL, POLE_EL_L); armIK(P, 1, gR, POLE_EL_R);
  return P;
}

// ---------------------------------------------------------------- the controller
const STAND = v(0.45, 0, 0.02); // where you stand beside the bike (its left, kickstand side), bike-local
const MOUNT_T = 0.45, DISMOUNT_T = 0.4;

// bike: bike.js buildBike()'s result. Returns { body, bikeMesh, update(dt, s), busy, look, setLook }.
// s, each frame, in the game's frame: { riding, pos, yaw, speed, air, vy, turn (yaw rate), visible,
//   bike: { x, y, z, yaw, pitch, lean, steer, wheel, crank, pedal, stand, visible, pop } }
export function createAvatar({ bike: bk, look = null }) {
  const { R, B } = figureBones();
  let L = parseLook(look ?? storedLook());
  R.parts.push(figureGeom(R.bones, B, L));
  const body = R.build(), bm = bk.mesh, K = bk.B, G = bk.G;
  body.name = 'avatar'; bm.name = 'avatar-bike';
  const bones = POSE_BONES.map(n => B[n]);
  const RIDE = v(0, G.S.y - 0.84, G.S.z + 0.03); // the figure's root when seated

  let mode = 'foot', m = 0, standW = 0, t = 0, modeWas = '', modeT = 0, land = 0, airVy = 0, wasAir = false;
  const Lg = { ph: 0, G: gaitOf(0, {}) };
  const loco = newPose(), stand = newPose(), ride = newPose(), out = newPose(), target = newPose(), crouch = newPose();
  const startOff = v(), riderPos = v(), riderQ = new Q(), qF = new Q(), qY = new Q(), tmp2 = v(), lastPos = v();
  let startYaw = 0, lastYaw = 0, roll = bk.parkRoll, steer = 0.3, kick = 1, lean = 0;

  // grip (steered), bike-local
  const grip = (sx, o) => o.set(G.gripX * sx, G.barY, G.barZ).sub(G.HB).applyAxisAngle(G.axis, steer).add(G.HB);
  const toBikeLocal = (p, b, yawM, o) => { // yaw-only bike frame
    const dx = p.x - b.x, dz = p.z - b.z, c = Math.cos(yawM), s = Math.sin(yawM);
    return o.set(dx * c - dz * s, p.y - b.y, dx * s + dz * c);
  };

  function update(dt, s) {
    t += dt;
    const b = s.bike, bYaw = b.yaw + PI, fYaw = s.yaw + PI;
    // ---- mode changes: getting on (walk to its side if needed, swing a leg over), getting off (the reverse)
    if (s.riding && (mode === 'foot' || mode === 'dismount')) {
      mode = 'mount'; m = 0;
      toBikeLocal(lastPos, b, bYaw, startOff); startYaw = wrap(lastYaw - bYaw);
      if (startOff.distanceTo(STAND) > 1.6) m = 0.45; // too far to walk round in a blink: straight to the swing
    } else if (!s.riding && (mode === 'ride' || mode === 'mount')) { mode = 'dismount'; m = Math.min(m, 1); }
    if (mode === 'mount') { m = Math.min(1, m + dt / MOUNT_T); if (m >= 1) mode = 'ride'; }
    if (mode === 'dismount') { m = Math.max(0.45, m - dt * 0.55 / DISMOUNT_T); if (m <= 0.45) { mode = 'foot'; standW = 1; } }
    const onBike = mode === 'foot' ? 0 : smooth(0.45, 1, m);

    // ---- the bike: kickstand, roll and steering (parked it leans on its stand, bars turned)
    kick = mode === 'foot' ? damp(kick, 1, 12, dt) : 1 - smooth(0.6, 0.95, m);
    if (mode === 'ride') { roll = -b.lean + b.stand * 0.07 * Math.sin(b.crank); steer = b.steer; }
    else if (mode === 'mount') { roll = damp(roll, 0, 10, dt); steer = damp(steer, b.steer, 10, dt); }
    else { roll = damp(roll, bk.parkRoll * kick, 10, dt); steer = damp(steer, 0.3 * kick, 8, dt); }
    bm.visible = b.visible;
    bm.position.set(b.x, b.y, b.z);
    bm.rotation.set(-b.pitch, bYaw, roll, 'YXZ');
    const pp = b.pop ?? 1; bm.scale.setScalar(pp >= 1 ? 1 : Math.max(0.01, 1 + Math.sin(pp * PI) * 0.15 - (1 - pp) * (1 - pp) * 0.9));
    K.fork.quaternion.setFromAxisAngle(G.axis, steer);
    K.fWheel.quaternion.setFromAxisAngle(_x.set(1, 0, 0), b.wheel);
    K.rWheel.quaternion.setFromAxisAngle(_x, b.wheel);
    K.crank.quaternion.setFromAxisAngle(_x, b.crank);
    K.pedalL.quaternion.setFromAxisAngle(_x, -b.crank); K.pedalR.quaternion.copy(K.pedalL.quaternion);
    K.kick.quaternion.identity().slerp(K.kickUp, 1 - kick);

    // ---- the figure
    const sp = mode === 'foot' ? s.speed : 0, fm = mode !== 'foot' ? 'bike' : s.air ? 'air' : 'ground';
    gaitOf(sp, Lg.G, dt); stepPhase(Lg, dt);
    if (fm !== modeWas) { modeWas = fm; modeT = 0; } modeT += dt;
    if (s.air) airVy = s.vy; else if (wasAir && mode === 'foot') land = clamp(-airVy / 10, 0.3, 1);
    wasAir = s.air; land = Math.max(0, land - dt / 0.35);

    if (mode !== 'foot' || standW > 0) poseStand(stand, grip(1, _gA).sub(STAND).add(_off.set(-0.02, 0.02, -0.05)), _gB.set(0, G.S.y + 0.03, G.S.z - 0.02).sub(STAND));
    if (mode !== 'foot') {
      poseLoco(loco, Lg.ph, 0, t);
      const ca = Math.cos(b.crank), sa = Math.sin(b.crank), BBp = G.BB;
      // pedal axle (bike-local), then the ankle a little above and behind the ball of the foot
      _pL.set(0.12, BBp.y + 0.17 * ca, BBp.z + 0.17 * sa).add(_off.set(0, 0.07, -0.06)).sub(RIDE);
      _pR.set(-0.12, BBp.y - 0.17 * ca, BBp.z - 0.17 * sa).add(_off.set(0, 0.07, -0.06)).sub(RIDE);
      poseRide(ride, grip(1, _gA).sub(RIDE).add(_off.set(-0.015, 0.02, -0.05)), grip(-1, _gB).sub(RIDE).add(_off.set(0.015, 0.02, -0.05)), _pL, _pR, b.crank, steer, b.stand);
    }
    let bump = 0;
    if (mode === 'foot') {
      if (fm === 'air') poseAir(target, s.vy, t);
      else {
        poseLoco(target, Lg.ph, sp, t, Lg.G);
        if (land > 0.02) blendPose(target, target, poseCrouch(crouch, Math.min(1, land * 0.7)), smooth(0, 0.35, land) * (1 - smooth(0.6, 1, sp / 6)));
      }
      standW = Math.max(0, standW - dt / 0.3);
      if (standW > 0) blendPose(target, target, stand, smooth(0, 1, standW));
      blendPose(out, out, target, 1 - Math.exp(-(modeT < 0.25 ? 11 : 24) * dt));
    } else if (m < 0.45) {
      blendPose(out, loco, stand, smooth(0, 1, m / 0.45));
    } else {
      const u = (m - 0.45) / 0.55;
      blendPose(out, stand, ride, smooth(0, 1, u));
      bump = Math.sin(PI * u);
      out.q[10].premultiply(qe(_qa, 1.15 * bump, 0, -0.45 * bump)); // the right leg swings over the saddle
      out.q[11].multiply(qe(_qa, 0.9 * bump, 0, 0));
    }
    for (let i = 0; i < bones.length; i++) bones[i].quaternion.copy(out.q[i]);
    B.hips.position.copy(out.hp);

    // root: on foot at the player, leaning a little into turns; on the bike in its frame, from where you stood ->
    // beside it -> the saddle
    if (mode === 'foot') {
      lean = damp(lean, clamp((s.turn ?? 0) * sp / 9.81, -0.3, 0.3), 8, dt);
      riderQ.setFromEuler(_E.set(0, fYaw, -lean * 0.6, 'YXZ'));
      riderPos.copy(s.pos);
    } else {
      qF.setFromEuler(_E.set(-b.pitch * onBike, bYaw, roll * onBike, 'YXZ'));
      let yawOff = 0;
      if (m < 0.45) { const u = smooth(0, 1, m / 0.45); tmp2.lerpVectors(startOff, STAND, u); yawOff = startYaw * (1 - u); }
      else { const u = smooth(0, 1, (m - 0.45) / 0.55); tmp2.lerpVectors(STAND, RIDE, u); tmp2.y += 0.1 * bump; }
      riderPos.copy(tmp2).applyQuaternion(qF).add(_off.set(b.x, b.y, b.z));
      riderQ.copy(qF).multiply(qY.setFromAxisAngle(_y.set(0, 1, 0), yawOff));
    }
    body.position.copy(riderPos); body.quaternion.copy(riderQ);
    body.visible = s.visible;
    lastPos.copy(riderPos); lastYaw = mode === 'foot' ? fYaw : bYaw;
  }

  return {
    body, bikeMesh: bm, bones: B, bikeBones: K, update,
    get mounting() { return mode === 'mount'; },
    get dismounting() { return mode === 'dismount'; },
    get look() { return L.str; },
    // a later customiser: swaps the figure's geometry in place (same mesh, bones and pose)
    setLook(str) {
      const N = parseLook(str);
      if (N.str !== L.str) { L = N; const old = body.geometry; body.geometry = figureGeom(R.bones, B, L); old.dispose(); }
      return L.str;
    },
    get triangles() { return (body.geometry.index.count + bm.geometry.index.count) / 3; },
  };
}
