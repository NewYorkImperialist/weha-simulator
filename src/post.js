// post.js: the cinematic layer (bloom, sun glow / shafts, colour grade), with a lighter tier on phones.
// Owned by the look agent. createPost returns { render(dt), resize(w, h) }. before(): drawn first each frame (shadow maps).
//
//   scene -> sceneRT (half float, so the sun, lamps and windows can go brighter than white)
//     -> bloom: soft-threshold prefilter + 13-tap downsample chain, 9-tap tent upsample back up
//     -> sun shafts: radial blur of the thresholded bright picture toward the sun's screen position (only when the
//        sun is roughly in view); dark silhouettes in front of the glow cut it into rays
//     -> composite: FXAA on the scene, + bloom + shafts, exposure, tone map (Khronos neutral: leaves the painted
//        palette alone below ~0.76 and rolls the sun off to white), S-curve, a highlight hold (pale paving and the sky by
//        the sun stay coloured, not milky), warm split-tone grade, gentle vignette, dither
//
// AA is FXAA in the composite: 4x MSAA on the half-float target measured ~+1.7 ms at 1280x800, over budget.
// ?msaa=4 turns MSAA on instead (and FXAA off).
//
// Tiers: 'high' (desktop): bloom from 1/2 res, 5 levels; shafts at 1/4 res, 3 passes x 6 taps.
//        'low' (phones): bloom from 1/4 res, 3 levels; shafts at 1/8 res, 2 passes x 6 taps; same grade.
// ?q=low|high overrides the tier, ?post=0 skips post entirely (or bbPost.bypass = true live).
// window.bbPost = { tier, info, settings, bypass } for debugging; settings are live: edit one and look.
// The scene's own materials keep `#include <colorspace_fragment>`: rendering into a render target makes three
// output linear there, and this file does the sRGB encode once at the end.
import * as THREE from 'three';
import { U } from './look.js';

const VERT = /* glsl */`varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const COMMON = /* glsl */`
precision highp float;
varying vec2 vUv;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
`;
const mat = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({
  vertexShader: VERT, fragmentShader: COMMON + frag, uniforms, defines,
  depthTest: false, depthWrite: false, toneMapped: false,
});

const TIERS = {
  high: { bloomDiv: 2, levels: 5, shaftDiv: 4, shaftTaps: 6, shaftPasses: 3, msaa: 0 },
  low: { bloomDiv: 4, levels: 3, shaftDiv: 8, shaftTaps: 6, shaftPasses: 2, msaa: 0 },
};

export function createPost({ renderer, scene, camera, mobile, before = null }) {
  const params = new URLSearchParams(location.search), q = params.get('q');
  const tierName = q === 'low' || q === 'high' ? q : mobile ? 'low' : 'high';
  const tier = TIERS[tierName];
  const ext = renderer.extensions;
  const hdr = ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float');
  const type = hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const msaaQ = params.get('msaa');
  const msaa = Math.min(msaaQ != null ? +msaaQ : tier.msaa, renderer.capabilities.maxSamples || 0);

  const target = (opts = {}) => {
    const t = new THREE.WebGLRenderTarget(4, 4, { type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
      depthBuffer: false, stencilBuffer: false, generateMipmaps: false, ...opts });
    t.texture.colorSpace = THREE.LinearSRGBColorSpace;
    return t;
  };
  const sceneRT = target({ depthBuffer: true, samples: msaa });
  const down = [], up = [];
  for (let i = 0; i < tier.levels; i++) { down.push(target()); if (i < tier.levels - 1) up.push(target()); }
  const shaftRT = target();

  // one full-screen triangle
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(tri); quad.frustumCulled = false;
  const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const draw = (material, rt) => { quad.material = material; renderer.setRenderTarget(rt); renderer.render(quad, ocam); };

  // Tunables. Live: window.bbPost.settings.bloom = 0.5 and the next frame shows it.
  const S = {
    // stage 1 grade (toward Stanford's deeper, slightly desaturated look): exposure 1 -> 0.92, contrast .22 -> .3,
    // highlights 0 -> .12, saturation 1.08 -> .95, bloom .4 -> .3 above 1.3 (was 1.1), vignette .24 -> .3
    exposure: 0.92, threshold: hdr ? 1.3 : 0.85, // (8-bit fallback: the scene clips at 1, so a lower threshold)
    knee: 0.5, bloom: 0.3, shafts: 0.8, shaftLen: 0.95, shaftFalloff: 1.5, // e^-falloff: ray weight at the sun end
    contrast: 0.3, highlights: 0.12, saturation: 0.95, vignette: 0.3,
    shadowTint: [0.985, 0.97, 1.05], highTint: [1.04, 1.0, 0.93], // split tone: violet shade, amber light
  };

  // ---- bloom ---------------------------------------------------------------------------------------------------
  // 13-tap downsample (Jimenez 2014). The first pass also applies the soft threshold and weights each 2x2 group by
  // 1/(1+luma), so a single very bright texel (the sun disc) cannot flicker the whole glow as the camera moves.
  const downMat = mat(/* glsl */`
    uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThresh, uKnee;
    #ifdef FIRST
    vec3 pre(vec3 c) {
      c = min(c, vec3(40.0));
      float br = max(c.r, max(c.g, c.b));
      float soft = clamp(br - uThresh + uKnee, 0.0, 2.0 * uKnee);
      soft = soft * soft / (4.0 * uKnee + 1e-4);
      return c * max(soft, br - uThresh) / max(br, 1e-4);
    }
    float kw(vec3 c) { return 1.0 / (1.0 + lum(c)); }
    #else
    vec3 pre(vec3 c) { return c; }
    float kw(vec3 c) { return 1.0; }
    #endif
    vec3 tap(vec2 o) { return pre(texture2D(tSrc, vUv + o * uTexel).rgb); }
    void main() {
      vec3 a = tap(vec2(-2.0, 2.0)), b = tap(vec2(0.0, 2.0)), c = tap(vec2(2.0, 2.0));
      vec3 d = tap(vec2(-2.0, 0.0)), e = tap(vec2(0.0, 0.0)), f = tap(vec2(2.0, 0.0));
      vec3 g = tap(vec2(-2.0, -2.0)), h = tap(vec2(0.0, -2.0)), i = tap(vec2(2.0, -2.0));
      vec3 j = tap(vec2(-1.0, 1.0)), k = tap(vec2(1.0, 1.0)), l = tap(vec2(-1.0, -1.0)), m = tap(vec2(1.0, -1.0));
      vec3 g0 = (j + k + l + m) * 0.25, g1 = (a + b + d + e) * 0.25, g2 = (b + c + e + f) * 0.25, g3 = (d + e + g + h) * 0.25, g4 = (e + f + h + i) * 0.25;
      float w0 = 0.5 * kw(g0), w1 = 0.125 * kw(g1), w2 = 0.125 * kw(g2), w3 = 0.125 * kw(g3), w4 = 0.125 * kw(g4);
      gl_FragColor = vec4((g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4), 1.0);
    }`, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThresh: { value: 1 }, uKnee: { value: 0.5 } });
  const firstMat = downMat.clone(); firstMat.defines = { FIRST: 1 };
  firstMat.uniforms.uTexel.value = new THREE.Vector2();
  const upMat = mat(/* glsl */`
    uniform sampler2D tLow, tHigh; uniform vec2 uTexel; uniform float uWLow, uWHigh;
    void main() {
      vec2 t = uTexel;
      vec3 s = texture2D(tLow, vUv).rgb * 4.0;
      s += (texture2D(tLow, vUv + vec2(t.x, 0.0)).rgb + texture2D(tLow, vUv - vec2(t.x, 0.0)).rgb + texture2D(tLow, vUv + vec2(0.0, t.y)).rgb + texture2D(tLow, vUv - vec2(0.0, t.y)).rgb) * 2.0;
      s += texture2D(tLow, vUv + t).rgb + texture2D(tLow, vUv - t).rgb + texture2D(tLow, vUv + vec2(t.x, -t.y)).rgb + texture2D(tLow, vUv + vec2(-t.x, t.y)).rgb;
      gl_FragColor = vec4(texture2D(tHigh, vUv).rgb * uWHigh + s * (uWLow / 16.0), 1.0);
    }`, { tLow: { value: null }, tHigh: { value: null }, uTexel: { value: new THREE.Vector2() }, uWLow: { value: 1 }, uWHigh: { value: 1 } });

  // ---- sun shafts ----------------------------------------------------------------------------------------------
  // Radial blur toward the sun's screen position of the thresholded bright picture: only the glowing sky near the sun
  // survives the threshold, and buildings and trees in front of it are black there, so they cut the glow into rays.
  // Done as a few short passes whose step grows by the tap count each time (6 taps x 3 passes = 216 contiguous
  // samples): long, smooth rays with no noise and no banding, at a few hundred taps' worth of cost.
  const shaftSrc = tier.bloomDiv === 2 ? 1 : 0; // the 1/4-res bright level
  const shaftMat = mat(/* glsl */`
    uniform sampler2D tSrc; uniform vec2 uSun; uniform float uAspect, uSpan, uFalloff; uniform float uFirst;
    void main() {
      vec2 dv = (uSun - vUv) * (uSpan / float(TAPS));
      vec3 acc = vec3(0.0); float wsum = 0.0;
      for (int i = 0; i < TAPS; i++) {
        vec2 u = vUv + dv * float(i);
        float w = exp(-float(i) * uFalloff);
        vec3 c = texture2D(tSrc, u).rgb;
        if (uFirst > 0.5) { // mask the source: a glow round the sun, nothing off screen
          vec2 ds = (u - uSun) * vec2(uAspect, 1.0);
          vec2 inb = step(vec2(0.0), u) * step(u, vec2(1.0));
          c *= exp(-dot(ds, ds) * 4.0) * inb.x * inb.y;
        }
        acc += c * w; wsum += w;
      }
      gl_FragColor = vec4(acc / wsum, 1.0);
    }`, { tSrc: { value: null }, uSun: { value: new THREE.Vector2() }, uAspect: { value: 1 }, uSpan: { value: 0 }, uFalloff: { value: 0 }, uFirst: { value: 0 } },
  { TAPS: tier.shaftTaps });
  const shaftRT2 = target();

  // ---- composite -----------------------------------------------------------------------------------------------
  const compMat = mat(/* glsl */`
    uniform sampler2D tScene, tBloom, tShaft; uniform float uBloom, uShaft, uExposure, uContrast, uSat, uVig, uAspect, uHi;
    uniform vec3 uShadowTint, uHighTint, uShaftTint;
    vec3 neutral(vec3 color) { // Khronos PBR Neutral: identity below ~0.76, a soft shoulder to white above
      const float start = 0.8 - 0.04, desat = 0.15;
      float x = min(color.r, min(color.g, color.b));
      float off = x < 0.08 ? x - 6.25 * x * x : 0.04;
      color -= off;
      float peak = max(color.r, max(color.g, color.b));
      if (peak < start) return color;
      float d = 1.0 - start, np = 1.0 - d * d / (peak + d - start);
      color *= np / peak;
      return mix(color, vec3(np), 1.0 - 1.0 / (desat * (peak - np) + 1.0));
    }
    vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    #ifdef FXAA
    // FXAA (Lottes' compact version) on the HDR scene, with edges judged on tone-mapped luma
    uniform vec2 uPx;
    float tl(vec3 c) { float l = lum(c); return l / (1.0 + l); }
    vec3 sceneAA() {
      vec3 m = texture2D(tScene, vUv).rgb;
      vec3 nw = texture2D(tScene, vUv + vec2(-1.0, -1.0) * uPx).rgb, ne = texture2D(tScene, vUv + vec2(1.0, -1.0) * uPx).rgb;
      vec3 sw = texture2D(tScene, vUv + vec2(-1.0, 1.0) * uPx).rgb, se = texture2D(tScene, vUv + vec2(1.0, 1.0) * uPx).rgb;
      float lm = tl(m), lnw = tl(nw), lne = tl(ne), lsw = tl(sw), lse = tl(se);
      float lo = min(lm, min(min(lnw, lne), min(lsw, lse))), hi = max(lm, max(max(lnw, lne), max(lsw, lse)));
      if (hi - lo < max(0.03, hi * 0.12)) return m;
      vec2 dir = vec2(-((lnw + lne) - (lsw + lse)), (lnw + lsw) - (lne + lse));
      float reduce = max((lnw + lne + lsw + lse) * (0.25 / 8.0), 1.0 / 128.0);
      dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + reduce), -8.0, 8.0) * uPx;
      vec3 a = 0.5 * (texture2D(tScene, vUv - dir * (1.0 / 6.0)).rgb + texture2D(tScene, vUv + dir * (1.0 / 6.0)).rgb);
      vec3 b = a * 0.5 + 0.25 * (texture2D(tScene, vUv - dir * 0.5).rgb + texture2D(tScene, vUv + dir * 0.5).rgb);
      float lb = tl(b);
      return (lb < lo || lb > hi) ? a : b;
    }
    #else
    vec3 sceneAA() { return texture2D(tScene, vUv).rgb; }
    #endif
    void main() {
      vec3 c = sceneAA();
      c += texture2D(tBloom, vUv).rgb * uBloom;
      #ifdef SHAFTS
      c += texture2D(tShaft, vUv).rgb * uShaftTint * uShaft;
      #endif
      c = neutral(max(c * uExposure, 0.0));
      vec3 s = toSRGB(clamp(c, 0.0, 1.0));
      // grade, in display space: a gentle S curve, a touch more colour, violet shade and amber light
      s = mix(s, s * s * (3.0 - 2.0 * s), uContrast);
      float l = lum(s);
      s *= 1.0 - uHi * smoothstep(0.5, 1.0, l); // hold the highlights down: pale paving and the sky by the sun keep their colour
      s = mix(vec3(l), s, uSat);
      s *= mix(uShadowTint, uHighTint, smoothstep(0.15, 0.75, l));
      // vignette: darker and a little warmer toward the corners
      vec2 cc = (vUv - 0.5) * vec2(uAspect, 1.0);
      float v = smoothstep(0.25, 1.05, length(cc) * 1.15);
      s *= mix(vec3(1.0), vec3(1.0, 0.93, 0.86) * (1.0 - uVig), v);
      s += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
      gl_FragColor = vec4(s, 1.0);
    }`, {
    tScene: { value: sceneRT.texture }, tBloom: { value: null }, tShaft: { value: shaftRT.texture },
    uBloom: { value: 0 }, uShaft: { value: 0 }, uExposure: { value: 1 }, uHi: { value: 0 }, uContrast: { value: 0 }, uSat: { value: 1 }, uVig: { value: 0 },
    uAspect: { value: 1 }, uShadowTint: { value: new THREE.Vector3() }, uHighTint: { value: new THREE.Vector3() },
    uShaftTint: { value: new THREE.Color() }, uPx: { value: new THREE.Vector2() },
  }, msaa ? { SHAFTS: 1 } : { SHAFTS: 1, FXAA: 1 });

  // ---- size ----------------------------------------------------------------------------------------------------
  const size = new THREE.Vector2();
  const texel = [];
  function resize() {
    renderer.getDrawingBufferSize(size);
    const W = Math.max(1, size.x), H = Math.max(1, size.y);
    sceneRT.setSize(W, H);
    for (let i = 0; i < tier.levels; i++) {
      const d = tier.bloomDiv << i, w = Math.max(1, Math.round(W / d)), h = Math.max(1, Math.round(H / d));
      down[i].setSize(w, h); up[i]?.setSize(w, h); texel[i] = [1 / w, 1 / h];
    }
    const sw = Math.max(1, Math.round(W / tier.shaftDiv)), sh = Math.max(1, Math.round(H / tier.shaftDiv));
    shaftRT.setSize(sw, sh); shaftRT2.setSize(sw, sh);
    compMat.uniforms.uPx.value.set(1 / W, 1 / H);
    compMat.uniforms.uAspect.value = shaftMat.uniforms.uAspect.value = W / H;
    info.px = [W, H];
  }

  // ---- frame ---------------------------------------------------------------------------------------------------
  const fwd = new THREE.Vector3(), sp = new THREE.Vector4();
  const BLOOM_W = [1, 0.85, 0.7, 0.6, 0.5];
  renderer.info.autoReset = false; // count every pass of the frame, not only the last quad
  const info = { tier: tierName, hdr, aa: msaa ? `msaa${msaa}` : 'fxaa', levels: tier.levels, bloomDiv: tier.bloomDiv, shaftDiv: tier.shaftDiv, shaftTaps: `${tier.shaftTaps}x${tier.shaftPasses}`, px: null, shaftStrength: 0 };

  function render() {
    renderer.info.reset();
    before?.(); // shadows.js: the sun's depth maps, counted in this frame's calls
    if (api.bypass) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; } // ?post=0: no post at all
    renderer.setRenderTarget(sceneRT);
    renderer.render(scene, camera);

    // bloom down
    firstMat.uniforms.tSrc.value = sceneRT.texture;
    firstMat.uniforms.uTexel.value.set(1 / sceneRT.width, 1 / sceneRT.height);
    firstMat.uniforms.uThresh.value = S.threshold; firstMat.uniforms.uKnee.value = S.knee;
    draw(firstMat, down[0]);
    for (let i = 1; i < tier.levels; i++) {
      downMat.uniforms.tSrc.value = down[i - 1].texture;
      downMat.uniforms.uTexel.value.set(...texel[i - 1]);
      draw(downMat, down[i]);
    }

    // sun shafts (before the up chain, which reuses nothing of theirs; source = the 1/4-res bright level)
    camera.getWorldDirection(fwd);
    const sun = U.uSunDir.value, facing = fwd.dot(sun);
    let strength = 0;
    if (S.shafts > 0 && facing > 0.15) {
      sp.set(camera.position.x + sun.x * 1000, camera.position.y + sun.y * 1000, camera.position.z + sun.z * 1000, 1)
        .applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
      if (sp.w > 0) {
        const x = sp.x / sp.w * 0.5 + 0.5, y = sp.y / sp.w * 0.5 + 0.5;
        const off = Math.max(0, Math.abs(x - 0.5) - 0.5, Math.abs(y - 0.5) - 0.5); // how far off screen
        strength = S.shafts * THREE.MathUtils.smoothstep(facing, 0.15, 0.55) * (1 - THREE.MathUtils.smoothstep(off, 0, 0.35));
        shaftMat.uniforms.uSun.value.set(x, y);
      }
    }
    info.shaftStrength = +strength.toFixed(3);
    let shaftOut = shaftRT;
    if (strength > 0) {
      // passes from the finest step to the coarsest; the last spans shaftLen of the way to the sun
      const u = shaftMat.uniforms, N = tier.shaftTaps, P = tier.shaftPasses;
      let src = down[shaftSrc], dst = shaftRT;
      for (let k = 0; k < P; k++) {
        u.tSrc.value = src.texture; u.uFirst.value = k === 0 ? 1 : 0;
        u.uSpan.value = S.shaftLen / N ** (P - 1 - k); u.uFalloff.value = S.shaftFalloff / N ** (P - k); // exp weights multiply across passes
        draw(shaftMat, dst);
        shaftOut = dst; src = dst; dst = dst === shaftRT ? shaftRT2 : shaftRT;
      }
    }

    // bloom up: up[i] = down[i] + tent(up[i+1]) (the smallest level is its own up)
    let low = down[tier.levels - 1];
    for (let i = tier.levels - 2; i >= 0; i--) {
      const u = upMat.uniforms;
      u.tLow.value = low.texture; u.tHigh.value = down[i].texture; u.uTexel.value.set(...texel[i + 1]);
      u.uWHigh.value = BLOOM_W[i]; u.uWLow.value = 1;
      draw(upMat, up[i]); low = up[i];
    }

    const u = compMat.uniforms;
    u.tBloom.value = low.texture;
    u.uBloom.value = S.bloom / tier.levels; u.uShaft.value = strength; u.tShaft.value = shaftOut.texture; u.uExposure.value = S.exposure;
    u.uContrast.value = S.contrast; u.uHi.value = S.highlights; u.uSat.value = S.saturation; u.uVig.value = S.vignette;
    u.uShadowTint.value.set(...S.shadowTint); u.uHighTint.value.set(...S.highTint);
    u.uShaftTint.value.copy(U.uSunColor.value);
    draw(compMat, null);
  }

  resize();
  const api = window.bbPost = { tier: tierName, settings: S, info, bypass: params.get('post') === '0' };
  return { render, resize };
}
