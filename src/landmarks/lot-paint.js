// landmarks/lot-paint.js: painted lines (parking stalls, crossings, stop bars) for hand-built landmarks, drawn the way
// roads.js draws road paint: thin strips draped 2.5 cm over the ground on the marking shader, which keeps every line at
// least a pixel wide and fades it with distance, so a lot full of 10 cm stall lines does not shimmer from the air.
//
// roads.js's material reads positions as world space; a landmark is built in its own frame and may sit under a moved
// root (the Center's landmarks on the streamed town), so this uses a twin of that material that applies modelMatrix
// (same uniforms object, so the sun, fog and time stay shared). One draw call per landmark that uses it; the strips
// never cast shadows (a 2.5 cm strip would print a dark sliver beside itself at the low sun).
import * as THREE from 'three';
import { Markings, PAINT, markingMaterial } from '../roads.js';

let MAT = null, NOSHADOW = null;
function material() {
  if (MAT) return MAT;
  const base = markingMaterial();
  MAT = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    uniforms: base.uniforms,
    vertexShader: base.vertexShader.replace('vec3 wp = position;', 'vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;'),
    fragmentShader: base.fragmentShader,
  });
  NOSHADOW = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false });
  return MAT;
}

// heightAt: the builder's ctx.heightAt (absolute, the frame the landmark is built in).
export function lotPaint(heightAt) {
  const mk = new Markings(heightAt);
  return {
    // a straight line a -> b ([x, z]), w wide (m); yellow for kerb / fire-lane paint
    line(a, b, w = 0.1, yellow = false) { mk.strip(a[0], a[1], b[0], b[1], w / 2, yellow ? PAINT.yellow : PAINT.white, 1.5); },
    // the meshes, ready to add to the landmark's group (positions are absolute: add them unmoved)
    meshes() {
      const out = [], mat = material();
      for (const m of mk.build(650).group.children) {
        m.material = mat; m.renderOrder = 1;
        m.userData.noBatch = true; m.userData.shadowMaterial = NOSHADOW;
        out.push(m);
      }
      return out;
    },
  };
}
