// rocket-fx.js: explosion effects for the rocket launcher (rocket.js owns the rocket itself).
//
//   const fx = createRocketFX({ THREE, scene, camera, heightAt });
//   fx.explode(pos, normal, scale)   flash, fireball, smoke, sparks, flying chunks, ground dust, scorch decal, boom, shake
//   fx.smokeTrail(obj3d)             -> { update(dt), stop() }: exhaust flame + smoke behind a moving object; stop() lets
//                                      what is already in the air fade out. fx.update() also advances live trails, so
//                                      calling trail.update() yourself is optional (it runs once per frame either way).
//   fx.shake(amount)                 camera shake (amount ~0.2 small, 1 big); decays by itself
//   fx.update(dt)                    once per frame, after the game has placed the camera and before the render
//   fx.particles                     live particle count (debug)
//   fx.dispose()
//
// How it draws, cheaply:
// - Every particle (fire, smoke, sparks, chunks, dust, the flash glow) is one instance of a single quad in ONE
//   InstancedBufferGeometry: one draw call for all of them. The motion is analytic (start position, velocity, constant
//   acceleration and linear drag, solved in closed form in the vertex shader), so the CPU writes 20 floats per particle
//   once at spawn and nothing per frame but a time uniform. A ring buffer of CAP slots: the oldest is overwritten.
// - Premultiplied blending (ONE, ONE_MINUS_SRC_ALPHA): sparks and the flash write alpha 0 (pure additive glow); smoke,
//   chunks and fire write their coverage (fire is emissive AND covers, so the ball has a body and cools into soot
//   instead of summing to a white blob). Fire is HDR (past post.js's 1.3 bloom threshold) so it blooms.
// - Smoke is lit with the world's own two-tone sun (uSunTint / uShadeMul from look.js) on a fake sphere normal, so it
//   sits in the same warm-sun / violet-shade grade, and everything takes the same height fog (evaluated per vertex).
// - The scorch decals are one mesh too: DECALS slots of a 7x7 grid laid on heightAt; the next slot to be reused fades.
//   They start as glowing hot ground (and light the ground round the blast for the flash), then cool to char.
// - The world's materials are custom shaders that ignore three.js lights, so the flash also brightens the shared sun /
//   shade / bounce uniforms of look.js for ~0.15 s (by distance) and puts them back exactly. One pooled PointLight is
//   kept in the scene (never added or removed, so no shader recompiles) for any lit material that does exist.
// - The boom is synthesized with WebAudio on the first explode (a click has happened by then): low-passed noise burst
//   with a falling cutoff, a sine thump falling from ~95 Hz, a short high crack when close; delayed by distance / 343 m/s.
import { U, FOG } from './look.js';

const CAP_DESKTOP = 2000, CAP_PHONE = 1200, DECALS = 12, STRIDE = 20;
const FIRE = 0, SMOKE = 1, SPARK = 2, CHUNK = 3, FLASH = 4; // particle kinds
const SOOT = 0, TRAIL = 1, DUST = 2;                          // smoke variants

const NOISE = /* glsl */`
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + 1.0), f.x), f.y);
}
float fbm2(vec2 p) { return 0.65 * vnoise(p) + 0.35 * vnoise(p * 2.13 + 7.1); }`;

// FOG (look.js) wants uSunDir declared; fog() is linear in the colour, so per vertex we keep the fog amount f and the
// haze term, and the fragment rebuilds fog(col) = desat(col, f) * (1 - f) + haze exactly.
const FOG_VS = /* glsl */`
uniform vec3 uSunDir;
${FOG}
varying float vF; varying vec3 vHaze;
void fogVertex(vec3 wp) { vHaze = fog(vec3(0.0), wp); vF = 1.0 - (fog(vec3(1.0), wp).r - vHaze.r); }`;
const FOG_FS = /* glsl */`
uniform float uFogDesat;
varying float vF; varying vec3 vHaze;
vec3 fogged(vec3 c) { return mix(c, vec3(dot(c, vec3(0.299, 0.587, 0.114))), uFogDesat * vF) * (1.0 - vF) + vHaze; }`;

const PARTICLE_VS = /* glsl */`
uniform float uTime;
attribute vec4 a0; // start position, start time
attribute vec4 a1; // velocity, life (s)
attribute vec4 a2; // acceleration, drag (1/s)
attribute vec4 a3; // size at birth, size at death (half-extent, m), kind, seed
attribute vec4 a4; // ground y (clamp), spin (rad/s), variant, -
varying vec2 vUv; varying float vX, vAge, vSeed, vKind, vVar;
${FOG_VS}
void main() {
  float age = uTime - a0.w, x = age / a1.w;
  vKind = a3.z; vSeed = a3.w; vVar = a4.z; vAge = age; vX = x; vUv = position.xy;
  if (age < 0.0 || x >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vF = 0.0; vHaze = vec3(0.0); return; }
  float k = max(a2.w, 1e-3), e = exp(-k * age);
  vec3 term = a2.xyz / k;
  vec3 p = a0.xyz + term * age + (a1.xyz - term) * (1.0 - e) / k;
  vec3 vel = term + (a1.xyz - term) * e;
  float grow = 1.0 - (1.0 - x) * (1.0 - x);
  float size = mix(a3.x, a3.y, vKind < 0.5 ? sqrt(grow) : grow);
  p.y = max(p.y, a4.x + (vKind == ${SMOKE}.0 ? size * 0.45 : size * 0.6));
  fogVertex(p);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  vec2 c = position.xy;
  if (vKind == ${SPARK}.0) { // a streak along the projected velocity
    vec3 vv = mat3(viewMatrix) * vel;
    float L = length(vv.xy);
    vec2 ax = L > 1e-4 ? vv.xy / L : vec2(1.0, 0.0), pp = vec2(-ax.y, ax.x);
    mv.xy += ax * c.x * (size + L * 0.03) + pp * c.y * size;
  } else {
    float an = a3.w * 6.2832 + a4.y * age, cs = cos(an), sn = sin(an);
    mv.xy += mat2(cs, sn, -sn, cs) * c * size;
  }
  gl_Position = projectionMatrix * mv;
}`;

const PARTICLE_FS = /* glsl */`
uniform vec3 uSunTint, uShadeMul, uSunDir;
varying vec2 vUv; varying float vX, vAge, vSeed, vKind, vVar;
#define IS(v, k) (abs((v) - float(k)) < 0.5)
${NOISE}
${FOG_FS}
void main() {
  vec2 uv = vUv; float r = length(uv);
  vec3 rgb = vec3(0.0); float a = 0.0;
  if (IS(vKind, ${SPARK})) {
    float g = (1.0 - uv.y * uv.y) * (1.0 - smoothstep(0.2, 1.0, abs(uv.x)));
    float cool = smoothstep(0.0, 0.9, vX), fl = 0.75 + 0.25 * sin(vAge * 38.0 + vSeed * 60.0);
    rgb = mix(vec3(7.0, 4.0, 1.6), vec3(2.2, 0.45, 0.06), cool) * g * fl * (1.0 - smoothstep(0.7, 1.0, vX)) * (1.0 - vF);
  } else {
    if (r > 1.0) discard;
    if (IS(vKind, ${FIRE})) {
      float n = fbm2(uv * 1.7 + vSeed * 13.0 + vec2(0.0, -vAge * 1.5));
      float sh = smoothstep(1.0, 0.25, r + (n - 0.5) * 0.9);
      // hot core -> orange -> deep red -> soot; it also covers what is behind it (alpha), so the ball has a body and
      // goes over into smoke instead of summing to a white blob
      float heat = clamp((1.0 - vX * 1.35) * (0.25 + 1.1 * n) * (1.25 - r * 0.6), 0.0, 1.0);
      vec3 col = mix(vec3(0.05, 0.03, 0.025), vec3(0.9, 0.16, 0.03), smoothstep(0.0, 0.3, heat));
      col = mix(col, vec3(2.6, 0.95, 0.2), smoothstep(0.25, 0.6, heat));
      col = mix(col, vec3(5.0, 3.0, 1.2), smoothstep(0.7, 1.0, heat));
      float cov = sh * smoothstep(0.0, 0.05, vX) * (1.0 - smoothstep(0.6, 1.0, vX));
      a = cov * 0.7;
      rgb = fogged(col) * cov;
    } else if (IS(vKind, ${FLASH})) {
      float k = 1.0 - vX;
      float w = 1.0 - r * r;
      rgb = vec3(9.0, 6.0, 3.4) * (exp(-r * r * 5.0) + 0.2 * exp(-r * r * 1.5) * w * w) * k * k * (1.0 - vF);
    } else if (IS(vKind, ${SMOKE})) {
      float n = fbm2(uv * 1.6 + vSeed * 17.0 + vAge * 0.12);
      float d = smoothstep(1.0, 0.35, r + (n - 0.5) * 0.9);
      float op = smoothstep(0.0, 0.06, vX) * (1.0 - smoothstep(0.45, 1.0, vX));
      a = d * op * (IS(vVar, ${SOOT}) ? 0.95 : IS(vVar, ${TRAIL}) ? 0.55 : 0.6);
      vec3 nw = normalize(vec3(uv * 0.9, sqrt(max(0.0, 1.0 - dot(uv, uv) * 0.81))) * mat3(viewMatrix)); // view -> world
      vec3 alb = IS(vVar, ${SOOT}) ? mix(vec3(0.035, 0.03, 0.028), vec3(0.22, 0.21, 0.205), smoothstep(0.1, 0.8, vX))
               : IS(vVar, ${TRAIL}) ? vec3(0.64, 0.62, 0.60) : vec3(0.50, 0.42, 0.32);
      alb *= 0.6 + 0.7 * n; // billows: darker folds, lit tops
      vec3 col = alb * mix(uShadeMul * 1.15, uSunTint, smoothstep(-0.2, 0.7, dot(nw, uSunDir)));
      if (!IS(vVar, ${DUST})) col += vec3(3.2, 1.1, 0.25) * exp(-vAge * (IS(vVar, ${SOOT}) ? 3.0 : 9.0)) * (0.65 - 0.35 * nw.y); // fire-lit from below
      rgb = fogged(col) * a;
    } else { // chunk: a tumbling irregular dark piece
      float n = vnoise(uv * 2.5 + vSeed * 31.0);
      if (r + (n - 0.5) * 0.9 > 0.75) discard;
      vec3 alb = mix(vec3(0.13, 0.115, 0.10), vec3(0.30, 0.25, 0.19), fract(vSeed * 7.3));
      vec3 col = alb * mix(uShadeMul, uSunTint, 0.5 + 0.5 * sin(vAge * 9.0 + vSeed * 20.0));
      a = 1.0 - smoothstep(0.85, 1.0, vX);
      rgb = fogged(col) * a;
    }
  }
  gl_FragColor = vec4(rgb, a);
}`;

const DECAL_VS = /* glsl */`
attribute vec2 aUv; attribute vec4 aInfo; // birth, death (fade start), seed, -
varying vec2 vUv; varying vec4 vInfo;
${FOG_VS}
void main() { vUv = aUv; vInfo = aInfo; fogVertex(position); gl_Position = projectionMatrix * (viewMatrix * vec4(position, 1.0)); }`;
const DECAL_FS = /* glsl */`
uniform float uTime;
varying vec2 vUv; varying vec4 vInfo;
${NOISE}
${FOG_FS}
void main() {
  float age = uTime - vInfo.x, r = length(vUv); // uv: scorch radius 1, quad to 2 (the flash's light pool)
  if (age < 0.0) discard;
  float n = fbm2(vUv * 2.2 + vInfo.z * 11.0), n2 = fbm2(vUv * 6.0 + vInfo.z * 5.0);
  float ray = vnoise(vec2(atan(vUv.y, vUv.x) * 4.0 + vInfo.z * 3.0, 0.5)); // blast rays
  float fade = smoothstep(0.0, 0.12, age) * (1.0 - clamp((uTime - vInfo.y) / 1.2, 0.0, 1.0));
  float s = smoothstep(1.1, 0.35, r + (n - 0.5) * 0.5 - (ray - 0.5) * 0.35 * r) * 0.92 * fade;
  vec3 col = mix(vec3(0.025, 0.02, 0.017), vec3(0.085, 0.065, 0.05), n2 * n);
  float hot = exp(-age * 1.4) * smoothstep(0.85, 0.05, r);
  col = mix(col, vec3(3.6, 1.2, 0.28) * (0.4 + n), hot * 0.85);
  col += vec3(2.6, 0.7, 0.12) * smoothstep(0.66, 0.8, n2) * exp(-age * 0.6) * smoothstep(0.9, 0.3, r); // embers
  float fl = max(0.0, 1.0 - age / 0.3); fl *= fl;
  vec3 glow = vec3(2.4, 1.2, 0.45) * fl * smoothstep(2.0, 0.2, r) * (1.0 - vF); // the flash lighting the ground
  gl_FragColor = vec4(fogged(col) * s + glow, s);
}`;

export function createRocketFX({ THREE, scene, camera, heightAt }) {
  const groundAt = (x, z, fallback) => {
    const h = (heightAt || globalThis.toolkit?.heightAt)?.(x, z);
    return Number.isFinite(h) ? h : fallback;
  };
  const phone = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const CAP = phone ? CAP_PHONE : CAP_DESKTOP, density = phone ? 0.6 : 1;
  const uTime = { value: 0 };
  const blend = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, transparent: true, depthWrite: false };

  // ---- particles: one instanced quad, ring buffer of CAP slots -----------------------------------------------------
  const data = new Float32Array(CAP * STRIDE);
  for (let i = 0; i < CAP; i++) { data[i * STRIDE + 3] = -1e9; data[i * STRIDE + 7] = 1; }
  const ib = new THREE.InstancedInterleavedBuffer(data, STRIDE, 1); ib.setUsage(THREE.DynamicDrawUsage);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  for (let k = 0; k < 5; k++) geo.setAttribute('a' + k, new THREE.InterleavedBufferAttribute(ib, 4, k * 4));
  geo.instanceCount = 0;
  const mat = new THREE.ShaderMaterial({ uniforms: { ...U, uTime }, vertexShader: PARTICLE_VS, fragmentShader: PARTICLE_FS, ...blend });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = 20; mesh.visible = false; mesh.name = 'rocket-fx particles';
  scene.add(mesh);
  let head = 0, used = 0, dirtyLo = Infinity, dirtyHi = -1, liveUntil = 0;
  const ends = new Float32Array(CAP); // end time per slot, for the live count

  // spawn(kind, x,y,z, vx,vy,vz, life, size0, size1, ax,ay,az, drag, groundY, spin, variant, delay)
  function spawn(kind, x, y, z, vx, vy, vz, life, s0, s1, ax, ay, az, drag, gy, spin, variant, delay) {
    const i = head, o = i * STRIDE, t0 = uTime.value + delay;
    head = (head + 1) % CAP; used = Math.max(used, i + 1);
    data[o] = x; data[o + 1] = y; data[o + 2] = z; data[o + 3] = t0;
    data[o + 4] = vx; data[o + 5] = vy; data[o + 6] = vz; data[o + 7] = life;
    data[o + 8] = ax; data[o + 9] = ay; data[o + 10] = az; data[o + 11] = drag;
    data[o + 12] = s0; data[o + 13] = s1; data[o + 14] = kind; data[o + 15] = Math.random();
    data[o + 16] = gy; data[o + 17] = spin; data[o + 18] = variant; data[o + 19] = 0;
    if (i < dirtyLo) dirtyLo = i; if (i > dirtyHi) dirtyHi = i;
    ends[i] = t0 + life; if (t0 + life > liveUntil) liveUntil = t0 + life;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const dir = new THREE.Vector3(), tmp = new THREE.Vector3(), nrm = new THREE.Vector3();
  const randDir = (bias, up) => { // random unit vector pushed toward nrm by `bias` and up by `up`
    const u = Math.random() * 2 - 1, a = Math.random() * 6.2832, s = Math.sqrt(1 - u * u);
    dir.set(s * Math.cos(a) + nrm.x * bias, u + nrm.y * bias + up, s * Math.sin(a) + nrm.z * bias).normalize();
    return dir;
  };

  // ---- scorch decals: one mesh, DECALS slots of a GxG grid ---------------------------------------------------------
  const G = 7, VPD = G * G;
  const dPos = new Float32Array(DECALS * VPD * 3), dUv = new Float32Array(DECALS * VPD * 2), dInfo = new Float32Array(DECALS * VPD * 4);
  const dIdx = [];
  for (let d = 0; d < DECALS; d++) {
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const v = d * VPD + j * G + i;
      dUv[v * 2] = (i / (G - 1)) * 4 - 2; dUv[v * 2 + 1] = (j / (G - 1)) * 4 - 2;
      dInfo[v * 4] = -1e9; dInfo[v * 4 + 1] = -1e9; dPos[v * 3 + 1] = -1e5;
    }
    for (let j = 0; j < G - 1; j++) for (let i = 0; i < G - 1; i++) {
      const a = d * VPD + j * G + i, b = a + 1, c = a + G, e = c + 1;
      dIdx.push(a, c, b, b, c, e);
    }
  }
  const dGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(dPos, 3).setUsage(THREE.DynamicDrawUsage), infoAttr = new THREE.BufferAttribute(dInfo, 4).setUsage(THREE.DynamicDrawUsage);
  dGeo.setAttribute('position', posAttr); dGeo.setAttribute('aUv', new THREE.BufferAttribute(dUv, 2)); dGeo.setAttribute('aInfo', infoAttr);
  dGeo.setIndex(dIdx);
  const dMat = new THREE.ShaderMaterial({ uniforms: { ...U, uTime }, vertexShader: DECAL_VS, fragmentShader: DECAL_FS, ...blend,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const decal = new THREE.Mesh(dGeo, dMat);
  decal.frustumCulled = false; decal.renderOrder = 19; decal.visible = false; decal.name = 'rocket-fx scorch';
  scene.add(decal);
  let dHead = 0;
  function scorch(x, z, gy, R) {
    const d = dHead; dHead = (dHead + 1) % DECALS;
    const a = Math.random() * 6.2832, ca = Math.cos(a) * R, sa = Math.sin(a) * R, seed = Math.random() * 10;
    for (let v = d * VPD; v < (d + 1) * VPD; v++) {
      const u = dUv[v * 2], w = dUv[v * 2 + 1], px = x + u * ca - w * sa, pz = z + u * sa + w * ca;
      dPos[v * 3] = px; dPos[v * 3 + 1] = groundAt(px, pz, gy) + 0.06; dPos[v * 3 + 2] = pz;
      dInfo[v * 4] = uTime.value; dInfo[v * 4 + 1] = 1e9; dInfo[v * 4 + 2] = seed;
    }
    const nx = dHead * VPD; // the next slot to be reused starts fading now
    for (let v = nx; v < nx + VPD; v++) if (dInfo[v * 4 + 1] > uTime.value) dInfo[v * 4 + 1] = uTime.value;
    posAttr.needsUpdate = true; infoAttr.needsUpdate = true; decal.visible = true;
  }

  // ---- flash: brighten the world's shared light uniforms, plus one pooled PointLight ------------------------------
  const light = new THREE.PointLight(0xffa860, 0, 80, 2); light.name = 'rocket-fx flash';
  scene.add(light);
  let flash = 0, flashT = 0;
  const base = { sun: new THREE.Vector3(), shade: new THREE.Vector3(), bounce: new THREE.Vector3() };
  const mine = { sun: new THREE.Vector3(), shade: new THREE.Vector3(), bounce: new THREE.Vector3() };
  let flashing = false;
  function applyFlash(k) {
    if (!flashing) { base.sun.copy(U.uSunTint.value); base.shade.copy(U.uShadeMul.value); base.bounce.copy(U.uBounce.value); flashing = true; }
    else if (!U.uSunTint.value.equals(mine.sun)) { base.sun.copy(U.uSunTint.value); } // someone else changed the grade: follow it
    mine.sun.set(base.sun.x * (1 + 1.4 * k), base.sun.y * (1 + 0.9 * k), base.sun.z * (1 + 0.4 * k));
    mine.shade.set(base.shade.x * (1 + 2.4 * k), base.shade.y * (1 + 1.5 * k), base.shade.z * (1 + 0.6 * k));
    mine.bounce.set(base.bounce.x + 0.45 * k, base.bounce.y + 0.25 * k, base.bounce.z + 0.08 * k);
    U.uSunTint.value.copy(mine.sun); U.uShadeMul.value.copy(mine.shade); U.uBounce.value.copy(mine.bounce);
  }
  function endFlash() {
    if (!flashing) return;
    U.uSunTint.value.copy(base.sun); U.uShadeMul.value.copy(base.shade); U.uBounce.value.copy(base.bounce);
    flashing = false; light.intensity = 0;
  }

  // ---- shake: an offset applied after the game's camera update, removed after the frame is drawn ------------------
  let trauma = 0, clock = 0, shaken = false;
  const prePos = new THREE.Vector3(), preQuat = new THREE.Quaternion(), postPos = new THREE.Vector3(), postQuat = new THREE.Quaternion();
  const unshake = () => { // only if nobody has moved the camera since (the game re-places it every frame anyway)
    if (!shaken) return; shaken = false;
    if (camera.position.equals(postPos) && camera.quaternion.equals(postQuat)) { camera.position.copy(prePos); camera.quaternion.copy(preQuat); }
  };
  const right = new THREE.Vector3(), upv = new THREE.Vector3();

  // ---- sound --------------------------------------------------------------------------------------------------------
  let ctx = null, out = null, noise = null;
  function boom(dist, scale) {
    try {
      if (!ctx) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
        ctx = new AC(); out = ctx.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 6; out.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const ch = noise.getChannelData(0); let b = 0;
        for (let i = 0; i < ch.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); ch[i] = (Math.random() * 2 - 1) * 0.55 + b * 3.5; } // white + a little brown
      }
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime + 0.01 + Math.min(1.5, dist / 343), vol = Math.min(1.4, 0.4 + 0.6 * scale) / (1 + dist / 40);
      if (vol < 0.01) return;
      let dest = out;
      if (ctx.createStereoPanner) { // left / right from where the blast is
        right.set(1, 0, 0).applyQuaternion(camera.quaternion); tmp.copy(boomAt).sub(camera.position).normalize();
        const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, tmp.dot(right) * 0.8)); p.connect(out); dest = p;
      }
      const src = ctx.createBufferSource(); src.buffer = noise; src.playbackRate.value = rnd(0.75, 1.0);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.8;
      lp.frequency.setValueAtTime(Math.max(400, 4200 / (1 + dist / 120)), t); lp.frequency.exponentialRampToValueAtTime(140, t + 1.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006);
      g.gain.exponentialRampToValueAtTime(vol * 0.3, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      src.connect(lp).connect(g).connect(dest); src.start(t, Math.random() * 0.5); src.stop(t + 2.5);
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.6);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(vol * 1.3, t + 0.012); og.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
      o.connect(og).connect(dest); o.start(t); o.stop(t + 1.05);
      if (dist < 80) { // the sharp crack up close
        const c = ctx.createBufferSource(); c.buffer = noise;
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500;
        const cg = ctx.createGain(); cg.gain.setValueAtTime(vol * 0.6 * (1 - dist / 80), t); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        c.connect(hp).connect(cg).connect(dest); c.start(t, Math.random()); c.stop(t + 0.2);
      }
    } catch (e) { /* no audio is fine */ }
  }
  const boomAt = new THREE.Vector3();

  // ---- trails -------------------------------------------------------------------------------------------------------
  const trails = new Set();
  let frameNo = 0;
  function makeTrail(obj) {
    const last = new THREE.Vector3(), cur = new THREE.Vector3(), d = new THREE.Vector3();
    obj.getWorldPosition(last);
    let acc = 0, on = true, ranAt = -1;
    const tr = {
      update(dt = 1 / 60) {
        if (!on || ranAt === frameNo) return; ranAt = frameNo;
        if (!obj.parent) { tr.stop(); return; }
        obj.getWorldPosition(cur); d.subVectors(cur, last);
        const L = d.length(); if (L < 1e-4) return; d.divideScalar(L);
        // the flame at the nozzle
        spawn(FIRE, cur.x - d.x * 0.45, cur.y - d.y * 0.45, cur.z - d.z * 0.45, -d.x * 6, -d.y * 6, -d.z * 6, rnd(0.08, 0.14), 0.32, 0.12, 0, 0, 0, 3, -1e4, 0, 0, 0);
        if (Math.random() < 0.5) spawn(SPARK, cur.x - d.x * 0.5, cur.y - d.y * 0.5, cur.z - d.z * 0.5, -d.x * 12 + rnd(-2, 2), -d.y * 12 + rnd(-2, 2), -d.z * 12 + rnd(-2, 2), rnd(0.2, 0.4), 0.03, 0.02, 0, -9.8, 0, 1.5, -1e4, 0, 0, 0);
        const step = Math.max(0.6, L / 3); // fast rockets: at most ~3 puffs a frame
        for (acc += L; acc >= step; acc -= step) {
          const back = 0.45 + (acc - step);
          spawn(SMOKE, cur.x - d.x * back + rnd(-0.06, 0.06), cur.y - d.y * back, cur.z - d.z * back + rnd(-0.06, 0.06),
            rnd(-0.4, 0.4), rnd(0, 0.5), rnd(-0.4, 0.4), rnd(2.2, 3.4) * (phone ? 0.75 : 1), 0.3, rnd(1.3, 2.1), 0.35, 0.5, 0.1, 1.2, -1e4, rnd(-0.4, 0.4), TRAIL, 0);
        }
        last.copy(cur);
      },
      stop() { on = false; trails.delete(tr); },
    };
    trails.add(tr);
    return tr;
  }

  // ---- explode --------------------------------------------------------------------------------------------------------
  function explode(p, normal, scale = 1) {
    nrm.copy(normal && normal.lengthSq() > 1e-6 ? normal : tmp.set(0, 1, 0)).normalize();
    const s = scale, n = Math.min(2, Math.sqrt(s)) * density;
    const gy = groundAt(p.x, p.z, p.y - 0.5), above = p.y - gy, nearGround = above < 4 * s;
    const ground = nearGround ? gy : -1e4;
    const cx = p.x + nrm.x * 0.3 * s, cy = p.y + nrm.y * 0.3 * s, cz = p.z + nrm.z * 0.3 * s; // just off the surface
    const wx = 0.35, wz = 0.15; // a light breeze for the smoke
    // smoke first in the ring, so the fire (later slots) draws over it
    for (let i = 0, N = Math.round(34 * n); i < N; i++) {
      randDir(0.9, 0.6); const sp = rnd(2, 8) * Math.sqrt(s);
      spawn(SMOKE, cx + dir.x * s, cy + dir.y * s, cz + dir.z * s, dir.x * sp, dir.y * sp, dir.z * sp, rnd(4, 6),
        rnd(1.2, 2) * s, rnd(4.5, 7.5) * s, wx, rnd(1.0, 1.8), wz, 1.4, ground, rnd(-0.25, 0.25), SOOT, rnd(0.03, 0.35));
    }
    if (nearGround) for (let i = 0, N = Math.round(16 * n); i < N; i++) { // dust kicked out along the ground
      const a = (i + Math.random() * 0.5) / N * 6.2832, sp = rnd(6, 12) * Math.sqrt(s);
      spawn(SMOKE, p.x + Math.cos(a) * s, gy + 0.3, p.z + Math.sin(a) * s, Math.cos(a) * sp, rnd(0.3, 1.2), Math.sin(a) * sp, rnd(2.2, 3.6),
        0.8 * s, rnd(3.5, 5.5) * s, wx, 0.35, wz, 1.9, gy, rnd(-0.3, 0.3), DUST, rnd(0, 0.1));
    }
    for (let i = 0, N = Math.round(12 * n); i < N; i++) { // flying chunks
      randDir(1.0, 0.7); const sp = rnd(7, 16) * Math.sqrt(s);
      spawn(CHUNK, cx, cy, cz, dir.x * sp, dir.y * sp, dir.z * sp, rnd(1.6, 2.6), rnd(0.12, 0.35) * s, rnd(0.12, 0.35) * s, 0, -9.8, 0, 0.25, ground, rnd(-9, 9), 0, 0);
    }
    for (let i = 0, N = Math.round(30 * n); i < N; i++) { // the fireball
      randDir(0.8, 0.35); const sp = rnd(5, 15) * Math.sqrt(s);
      spawn(FIRE, cx + dir.x * 0.4 * s, cy + dir.y * 0.4 * s, cz + dir.z * 0.4 * s, dir.x * sp, dir.y * sp, dir.z * sp, rnd(0.55, 1.15),
        rnd(1.0, 1.6) * s, rnd(3.2, 5.2) * s, 0, 4, 0, 5, ground, rnd(-1, 1), 0, rnd(0, 0.07));
    }
    for (let i = 0, N = Math.round(48 * n); i < N; i++) { // sparks and embers
      randDir(0.9, 0.5); const sp = rnd(8, 30) * Math.sqrt(s);
      spawn(SPARK, cx, cy, cz, dir.x * sp, dir.y * sp, dir.z * sp, rnd(0.7, 2.2), rnd(0.03, 0.06) * s, rnd(0.02, 0.04) * s, 0, -9.8, 0, 0.7, ground, 0, 0, rnd(0, 0.05));
    }
    spawn(FLASH, cx, cy, cz, 0, 0, 0, 0.2, 7 * s, 11 * s, 0, 0, 0, 1, -1e4, 0, 0, 0);
    if (nearGround) scorch(p.x, p.z, gy, 3.2 * s * (1 - 0.15 * above / (4 * s)));
    const camD = camera.position.distanceTo(p);
    flash = Math.max(flash, Math.min(1, s) / (1 + camD / 35)); flashT = 0;
    light.position.set(cx, cy + 1, cz);
    shake(0.75 * Math.min(1.5, s) / (1 + camD / 22));
    boomAt.copy(p); boom(camD, s);
  }

  function shake(amount) { trauma = Math.min(1, trauma + Math.max(0, amount)); }

  function update(dt) {
    unshake(); // toolkit.step() runs frames back to back with no microtask between: undo here too
    clock += dt; uTime.value += dt;
    for (const tr of trails) tr.update(dt);
    frameNo++; // after the trails: a trail.update() the game made earlier this frame counts as this frame's
    // upload the slots written since the last frame (one range; a wrap just widens it)
    if (dirtyHi >= 0) {
      ib.clearUpdateRanges(); ib.addUpdateRange(dirtyLo * STRIDE, (dirtyHi - dirtyLo + 1) * STRIDE); ib.needsUpdate = true;
      dirtyLo = Infinity; dirtyHi = -1;
    }
    geo.instanceCount = used;
    mesh.visible = uTime.value < liveUntil;
    // flash
    if (flash > 0) {
      flashT += dt;
      const k = flash * Math.max(0, 1 - flashT / 0.16) ** 1.5;
      if (k > 0.002) { applyFlash(k); light.intensity = 3000 * k; } else { flash = 0; endFlash(); }
    }
    // shake
    if (trauma > 0.001) {
      const a = trauma * trauma, t = clock;
      prePos.copy(camera.position); preQuat.copy(camera.quaternion);
      right.set(1, 0, 0).applyQuaternion(camera.quaternion); upv.set(0, 1, 0).applyQuaternion(camera.quaternion);
      camera.position.addScaledVector(right, 0.32 * a * (Math.sin(t * 41) * 0.6 + Math.sin(t * 67 + 1) * 0.4))
        .addScaledVector(upv, 0.26 * a * (Math.sin(t * 53 + 2) * 0.6 + Math.sin(t * 29) * 0.4));
      camera.rotateZ(0.03 * a * Math.sin(t * 47 + 3)); camera.rotateX(0.018 * a * Math.sin(t * 59));
      camera.updateMatrixWorld();
      postPos.copy(camera.position); postQuat.copy(camera.quaternion); shaken = true;
      queueMicrotask(unshake); // runs after this animation frame (and its render) has finished
      trauma = Math.max(0, trauma - dt * 1.5);
    }
  }

  return {
    explode, shake, update,
    smokeTrail: makeTrail,
    get particles() { let c = 0; const t = uTime.value; for (let i = 0; i < used; i++) if (ends[i] > t && data[i * STRIDE + 3] <= t) c++; return c; },
    dispose() {
      unshake(); endFlash();
      for (const tr of [...trails]) tr.stop();
      scene.remove(mesh, decal, light);
      geo.dispose(); mat.dispose(); dGeo.dispose(); dMat.dispose(); light.dispose?.();
      ctx?.close?.().catch(() => {}); ctx = null;
    },
  };
}
