// streets.js: street furniture (crosswalks, traffic signals, street lamps, signs). Owned by the streets agent.
// buildStreets returns { group, update?(cameraPos) }. Stub until built.
import * as THREE from 'three';
export async function buildStreets({ data, name, heightAt, buildings, mobile }) {
  return { group: new THREE.Group() };
}
