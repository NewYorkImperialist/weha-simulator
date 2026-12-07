// shadows.js: real sun shadows, ported from Stanford Simulator's kit.js (SHADOW / renderShadows / the player's own map).
//
// Two depth maps, both orthographic along the sun (look.js uSunDir):
//
//   the sun map   a box that follows the view: its middle is the ground half a box ahead of the camera, so what you
//                 see at street level sits inside it. Our sun is low (12 degrees), so a box that is square in light
//                 space would cover ~5x more ground along the sun's azimuth than across it and waste most texels.
//                 Instead the box is cut "ground-square": +-A metres of ground across the light and +-A along it,
//                 plus ~35 m of wall above the ground (the frustum's light-space height is A*sin(e)*2 + 35*cos(e)),
//                 so texels land near-square on the ground. The camera moves in whole steps of 16
//                 texels along its own axes, so texels never slide over the world (no shimmer), and the picture
//                 is only redrawn when it steps (16, not 8: half the redraws while walking, each up to ~5 ms in
//                 the woods; the fade rim stays well inside the map either way), the light turns, the tier changes,
//                 or every Nth frame. Shadows fade out toward the box rim, measured from the unsnapped middle in
//                 ground metres, so long shadows dissolve instead of ending on a line.
//   the char map  6 x 4.5 m of light space round the player's feet, ~1 cm texels, redrawn every frame: the player and
//                 the bike (anything with castShadow under the dynamic roots, e.g. player.rig, or userData.avatar).
//                 In light space a person's shadow is just their own silhouette, so this small box holds a shadow of
//                 any length (8 m at golden hour).
//
// Casters: every visible mesh with castShadow = true, re-scanned every 30 frames (so meshes added later, like a new
// avatar, are picked up). The sun camera only draws layer 5, which the scan sets on casters; three.js frustum-culls
// them against the sun box (building chunks, landmarks, far tree cells), so only what is near the box is drawn.
// A caster can bring its own depth material in userData.shadowMaterial (trees.js: the far tier's collapse of the
// trees the near tier draws). Receivers: every lit shader, through LIGHT's sunShadow(worldPos, normal).
//
// Tiers: desktop 4096 map, +-130 m (~6 cm texels across the light, ~11 cm along it), 4-tap tent PCF (bilinear-weighted
// 3x3: 16 compares as 4 hardware ones) out to the fade; phone 2048, +-95 m, the tent within 40 m and one hardware 2x2
// compare beyond, redrawn at most every 2nd
// frame. ?shadows=0 turns them off, ?shadows=low|high forces a tier. window.toolkit.shadows = the live state.
//
// For other shaders (the avatar): include SHADOW (or look.js LIGHT, which includes it), spread SHADOW_UNIFORMS (look.js
// U already has them) into the material's uniforms, and multiply the sun term by sunShadow(vWorld, normal).
import * as THREE from 'three';

export const SHADOW_UNIFORMS = {
  uShadowMap: { value: null }, uCharMap: { value: null },
  uShadowMatrix: { value: new THREE.Matrix4() }, uCharMatrix: { value: new THREE.Matrix4() },
  uShadowBox: { value: new THREE.Vector4(0, 0, 100, 0) }, // unsnapped middle x, z; half size A (m); strength (0 = off)
  uShadowTexel: { value: new THREE.Vector2(1 / 1024, 1 / 1024) },
  uShadowParams: { value: new THREE.Vector4(0, 40, 0, 0) }, // x: depth bias, y: tent radius (m from camera), z: char map on, w: char bias
};

// sunShadow(wp, n): 0 in shade .. 1 in sun. wp = world position, n = world normal (the lookup steps off the surface a
// little, more on walls, so a facade's own mouldings don't hatch it).
export const SHADOW = /* glsl */`
uniform highp sampler2DShadow uShadowMap; uniform highp sampler2DShadow uCharMap;
uniform mat4 uShadowMatrix, uCharMatrix; uniform vec4 uShadowBox, uShadowParams; uniform vec2 uShadowTexel;
// bilinear-weighted 4x4 PCF (a smooth 3x3 tent) from 4 hardware-filtered compares: edges glide, no stair steps
float shadowTent(vec3 p) {
  vec2 t = p.xy / uShadowTexel - 0.5, f = fract(t), base = (floor(t) + 0.5) * uShadowTexel;
  vec2 wa = 2.0 - f, wb = 1.0 + f, oa = (1.0 / wa - 1.0) * uShadowTexel, ob = (1.0 + f / wb) * uShadowTexel;
  return (wa.x * wa.y * texture(uShadowMap, vec3(base + oa, p.z)) + wb.x * wa.y * texture(uShadowMap, vec3(base + vec2(ob.x, oa.y), p.z))
        + wa.x * wb.y * texture(uShadowMap, vec3(base + vec2(oa.x, ob.y), p.z)) + wb.x * wb.y * texture(uShadowMap, vec3(base + ob, p.z))) / 9.0;
}
float sunShadow(vec3 wp, vec3 n) {
  if (uShadowBox.w < 0.01) return 1.0;
  float wall = 1.0 - smoothstep(0.3, 0.8, abs(n.y));
  wp += n * (0.04 + 0.22 * wall);
  // fade toward the rim of the box, in ground metres across and along the light
  vec2 h = normalize(uSunDir.xz + 1e-5), d = wp.xz - uShadowBox.xy;
  float r = max(abs(dot(d, h)), abs(dot(d, vec2(-h.y, h.x)))) / uShadowBox.z;
  float s = 1.0, fade = 1.0 - smoothstep(0.72, 0.95, r);
  if (fade > 0.0) {
    vec4 sc = uShadowMatrix * vec4(wp, 1.0); vec3 p = sc.xyz; p.z -= uShadowParams.x;
    vec2 e = min(p.xy, 1.0 - p.xy);
    fade *= smoothstep(0.0, 0.03, min(e.x, e.y)); // tall walls past the top of the box
    if (fade > 0.0 && p.z < 1.0) s = mix(1.0, distance(wp, cameraPosition) < uShadowParams.y ? shadowTent(p) : texture(uShadowMap, p), fade);
  }
  if (uShadowParams.z > 0.5) { // the player and the bike: their own fine map
    vec4 pc = uCharMatrix * vec4(wp, 1.0);
    if (all(lessThan(abs(pc.xy - 0.5), vec2(0.49))) && pc.z < 1.0) s = min(s, texture(uCharMap, vec3(pc.xy, pc.z - uShadowParams.w)));
  }
  return mix(1.0, s, uShadowBox.w);
}`;

const TIERS = {
  high: { size: 4096, A: 130, tent: 1e4, every: 1, step: 16, char: 512 },
  low: { size: 2048, A: 95, tent: 40, every: 2, step: 16, char: 256 },
};
const HMAX = 35, LOW = 6; // metres of wall above the box middle it covers, and of ground below it

// createShadows({ renderer, scene, camera, sunDir, heightAt, dynamic: [roots], mobile }) -> { render(focus), info }
// render(focus) draws the maps for this frame (call it before the main pass); focus = the player's feet (Vector3).
export function createShadows({ renderer, scene, camera, sunDir, heightAt, dynamic = [], mobile = false }) {
  const params = new URLSearchParams(location.search), q = params.get('shadows') ?? params.get('q');
  const U = SHADOW_UNIFORMS, info = { on: q !== '0', tier: q === 'low' || q === 'high' ? q : mobile ? 'low' : 'high', frames: 0, reused: 0, casters: 0, dynamic: 0, force: false };
  const T = TIERS[info.tier];

  const depthTarget = size => {
    const rt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: true, stencilBuffer: false, format: THREE.RedFormat }); // (the colour buffer three insists on: one byte, never written)
    rt.depthTexture = new THREE.DepthTexture(size, size); // compare mode + linear filter: each lookup is a hardware 2x2 PCF
    Object.assign(rt.depthTexture, { compareFunction: THREE.LessEqualCompare, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    renderer.setRenderTarget(rt); renderer.clear(); renderer.setRenderTarget(null); // drawn into before anything samples it (else a GL error per draw)
    return rt;
  };
  if (!info.on) { // off: a 1-texel map still has to be bound (a shadow sampler with no depth texture is a GL error per draw)
    const d = depthTarget(1); U.uShadowMap.value = U.uCharMap.value = d.depthTexture; U.uShadowBox.value.w = 0; U.uShadowParams.value.z = 0;
    return { render() {}, info, rescan() {} };
  }
  const rt = depthTarget(T.size), crt = depthTarget(T.char);
  U.uShadowMap.value = rt.depthTexture; U.uCharMap.value = crt.depthTexture;
  U.uShadowTexel.value.set(1 / T.size, 1 / T.size);
  U.uShadowParams.value.y = T.tent;
  U.uShadowBox.value.w = 1;

  const LAYER = 5, CLAYER = 6;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000); cam.layers.set(LAYER);
  const ccam = new THREE.OrthographicCamera(-3, 3, 3.4, -1.1, 0.5, 60); ccam.layers.set(CLAYER);
  const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  // Slope-scaled offset in the depth pass: roofs and crowns the low sun grazes push their depth back by their own slope
  // (a fixed bias big enough for them would lift every shadow off its caster). Ground never casts, so it never acnes.
  const depthMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2.2, polygonOffsetUnits: 2 });
  const charMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });

  // ---- casters
  let casters = [], dyn = [], scanAt = -1e9;
  const isDynamic = o => { for (let p = o; p; p = p.parent) { if (p.userData.avatar || dynamic.includes(p)) return true; } return false; };
  const scan = () => {
    casters = []; dyn = [];
    scene.traverse(o => {
      if (!o.isMesh && !o.isSkinnedMesh) return;
      o.layers.disable(LAYER); o.layers.disable(CLAYER);
      if (!o.castShadow) return;
      if (isDynamic(o)) { o.layers.enable(CLAYER); dyn.push(o); } else { o.layers.enable(LAYER); casters.push(o); }
    });
    info.casters = casters.length; info.dynamic = dyn.length;
  };
  const swap = (list, mat) => { for (const o of list) { o.userData._mat = o.material; o.material = o.userData.shadowMaterial || mat; } };
  const unswap = list => { for (const o of list) { o.material = o.userData._mat; o.userData._mat = null; } };

  const L = new THREE.Vector3(), cx = new THREE.Vector3(), cy = new THREE.Vector3(), c = new THREE.Vector3(), dir = new THREE.Vector3();
  let key = '', frame = 0, since = 1e9;
  const render = focus => {
    frame++;
    if (frame - scanAt >= 30) { scan(); scanAt = frame; }
    L.copy(sunDir).normalize();
    // From the air the box grows in whole doublings (each one a redraw, never a creep that would make texels swim) and
    // centres on the ground the camera looks at; at street level it is +-A, its middle half a box ahead.
    camera.getWorldDirection(dir);
    const P = camera.position, up = P.y - heightAt(P.x, P.z), zoom = up < 25 ? 1 : up < 70 ? 2 : 4;
    const A = T.A * zoom, sinE = Math.max(L.y, 0.05), cosE = Math.sqrt(1 - sinE * sinE);
    const hl = Math.hypot(dir.x, dir.z), hit = dir.y < -0.02 ? Math.max(up, 0) / -dir.y * hl : Infinity;
    const ahead = Math.min(zoom > 1 ? hit : Infinity, 0.5 * A) * Math.min(1, hl * 3);
    const mx = P.x + (hl > 1e-4 ? dir.x / hl : 0) * ahead, mz = P.z + (hl > 1e-4 ? dir.z / hl : 0) * ahead;
    c.set(mx, heightAt(mx, mz), mz);
    U.uShadowBox.value.set(mx, mz, A, U.uShadowK?.value ?? 1); // (strength: daylight.js fades it out at dusk)
    // light-space axes: x across the light (horizontal), y up the light plane
    cx.set(L.z, 0, -L.x).normalize(); cy.crossVectors(L, cx).normalize(); if (cy.y < 0) { cx.negate(); cy.negate(); }
    const ys = A * sinE, top = ys + HMAX * cosE, bot = -ys - LOW * cosE;
    const tx = 2 * A / T.size, ty = (top - bot) / T.size, sx = tx * T.step, sy = ty * T.step;
    const a0 = c.dot(cx), b0 = c.dot(cy), ka = Math.round(a0 / sx), kb = Math.round(b0 / sy);
    c.addScaledVector(cx, ka * sx - a0).addScaledVector(cy, kb * sy - b0);
    const k = `${zoom},${ka},${kb},${L.x.toFixed(4)},${L.y.toFixed(4)},${L.z.toFixed(4)}`;
    since++;
    if ((k !== key && since >= T.every) || info.force || since > 120) {
      key = k; since = 0; info.frames++;
      const D = A * 1.1 + 250; // far enough up the light for casters upwind of the box (a 40 m block casts ~190 m at 12 degrees)
      cam.left = -A; cam.right = A; cam.top = top; cam.bottom = bot; cam.near = 1; cam.far = 2 * D;
      cam.up.copy(cy); cam.position.copy(c).addScaledVector(L, D); cam.lookAt(c); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      U.uShadowMatrix.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse); // the matrix this picture was drawn with
      U.uShadowParams.value.x = 0.05 / (cam.far - cam.near); // 5 cm: the slope part is in the depth pass (polygonOffset)
      swap(casters, depthMat);
      renderer.setRenderTarget(rt); renderer.clear(false, true, false); renderer.render(scene, cam);
      unswap(casters);
    } else info.reused++;
    // the player's own map
    const live = dyn.filter(o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; });
    U.uShadowParams.value.z = live.length && focus ? 1 : 0;
    if (live.length && focus) {
      ccam.up.copy(cy); ccam.position.copy(focus).addScaledVector(L, 30); ccam.lookAt(focus); ccam.updateMatrixWorld();
      U.uCharMatrix.value.copy(bias).multiply(ccam.projectionMatrix).multiply(ccam.matrixWorldInverse);
      U.uShadowParams.value.w = 0.03 / (ccam.far - ccam.near);
      swap(dyn, charMat);
      renderer.setRenderTarget(crt); renderer.clear(false, true, false); renderer.render(scene, ccam);
      unswap(dyn);
    }
    renderer.setRenderTarget(null);
  };
  return { render, info, rescan: () => { scanAt = -1e9; }, maps: { rt, crt, cam, ccam } };
}
