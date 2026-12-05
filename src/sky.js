// sky.js: a painted gradient sky dome, HDR. Horizon -> mid -> zenith, a little deeper on the side away from the sun,
// the haze glow round the sun (sunHaze, shared with the fog), a corona and a bright sun disc. The values near the sun
// go well past 1.0 so post.js can bloom them and cast shafts from them; the tone map rolls them off to white.
// The horizon uses the same horizonColor() as the fog (look.js), so terrain and buildings melt into the sky with no
// seam. It follows the camera, so it never gets closer.
import * as THREE from 'three';
import { U, LIGHT, FOG } from './look.js';

export function buildSky() {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(7000, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { ...U },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() { vDir = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform vec3 uSkyTop, uSkyMid;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float hp = max(d.y, 0.0);
        vec2 vh = normalize(d.xz + 1e-5), sh = normalize(uSunDir.xz + 1e-5);
        float side = dot(vh, sh) * 0.5 + 0.5;                                  // 1 toward the sun's azimuth
        // clear sky above the haze: mid -> zenith, deeper and cooler away from the sun
        vec3 air = mix(uSkyMid, uSkyTop, smoothstep(0.05, 0.7, pow(hp, 0.8))) * mix(0.9, 1.0, side);
        // the haze band: thicker on the sun side
        float band = mix(0.13, 0.28, side * side);
        float t = smoothstep(0.0, band, hp);
        vec3 sky = mix(horizonBase(d), air, t * t * (1.5 - 0.5 * t));
        sky += sunHaze(d);
        // corona and disc (about 1.8 degrees across: stylised, a bit bigger than life)
        vec3 dv = d - uSunDir; float t2 = dot(dv, dv); // ~ angle squared
        const float R2 = 2.4e-4;                        // disc radius squared (0.9 degrees)
        sky += uSunColor * (2.2 * exp(-t2 / (R2 * 5.0)) + 0.5 * exp(-t2 * 160.0));
        float disc = 1.0 - smoothstep(R2 * 0.75, R2 * 1.15, t2);
        sky += uSunColor * vec3(1.0, 0.94, 0.85) * disc * mix(16.0, 11.0, t2 / R2);
        gl_FragColor = vec4(max(sky, 0.0), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;
  return { mesh, update: cam => mesh.position.copy(cam) };
}
