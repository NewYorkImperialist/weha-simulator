// player.js: a simple character, its bike and a third-person camera.
//
// - WASD / arrows to walk (relative to where the camera looks), Shift to sprint, Space to jump. Click the canvas for
//   pointer lock, then the mouse turns the camera.
// - B (or the touch Bike button, which sends a 'weha:bike' event) gets on and off the bike. Riding: W / S throttle
//   and brake (S at a stop backs up), A / D steer, Shift for a faster top speed, Space a small hop. The touch stick:
//   push it to pedal (further = faster, past the rim = fast), sideways to steer, pull back to brake. The bike stays
//   parked where you got off; B within a few metres gets back on it, further away it comes to you.
// - Collision is 2D against building footprints (cheap, exact enough), plus terrain height from heightAt(), so the
//   player walks on the same surface the GPU draws. The bike collides as two circles (its middle and front wheel).
// - The step phase advances by distance walked, not by time, so the feet never slide whatever the speed; the wheels
//   turn by distance ridden.
// - The camera sits over the shoulder at ~4.5 m (~6 m on the bike, where it also lags a little and swings round
//   behind the bike) and pulls in when a building or the ground is in the way (a short march along the view ray
//   against the same footprints), snapping in fast and easing back out.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial, paint } from './look.js';
import { inside, closest } from './geom.js';
import { buildBike, WR, HUB, BB, CRANK, SADDLE } from './bike.js';

const R = 0.35, WALK = 4.2, SPRINT = 9, STRIDE = 1.5, DIST = 4.5, EYE = 1.55;
const BIKE = { R: 0.45, front: 0.55, rFront: 0.3, cruise: 7, fast: 11, acc: 3.2, brake: 7.5, coast: 0.5, dist: 6, eye: 1.85, park: 0.13 };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export function createPlayer({ camera, dom, heightAt, buildings }) {
  const pos = new THREE.Vector3(0, heightAt(0, 0), 0);
  const st = { yaw: 0, camYaw: 0, camPitch: -0.18, vy: 0, ground: true, phase: 0, camDist: DIST, sprint: false, zoom: 1,
    riding: false, offT: 9, v: 0, steer: 0, lean: 0, pitch: 0, wheel: 0, crank: 0, lookT: 9 };
  const stick = { x: 0, y: 0, sprint: false }; // touch.js: analog move (x right, y forward, 0..1) and sprint
  const keys = new Set();

  // character: body + head + a pack on the back (shows facing) merged into one mesh; two feet animate with the phase
  const mat = solidMaterial();
  const body = new THREE.Mesh(mergeGeometries([
    paint(new THREE.CapsuleGeometry(0.3, 0.75, 4, 10).translate(0, 0.95, 0), palette.body),
    paint(new THREE.SphereGeometry(0.22, 12, 8).translate(0, 1.68, 0), palette.body),
    paint(new THREE.BoxGeometry(0.4, 0.45, 0.2).translate(0, 1.15, 0.3), palette.accent),
  ]), mat);
  const foot = () => new THREE.Mesh(paint(new THREE.BoxGeometry(0.16, 0.12, 0.3), palette.accent), mat);
  const feet = [foot(), foot()];
  const who = new THREE.Group();
  who.rotation.order = 'YXZ';
  who.add(body, ...feet);
  const bk = buildBike(mat);
  bk.group.visible = false;
  const bike = { x: 0, z: 0, y: 0, yaw: 0, out: false }; // where the bike is when parked
  const rig = new THREE.Group(); // the scene node: the character and the bike, each placed in world space
  rig.add(who, bk.group);

  // ---- input
  const jump = () => { if (st.ground) { st.vy = st.riding ? 3.2 : 5; st.ground = false; } };
  addEventListener('keydown', e => {
    keys.add(e.code);
    if (e.code === 'Space') jump();
    if (e.code === 'KeyB' && !e.repeat) toggleBike();
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  addEventListener('weha:bike', () => toggleBike()); // the touch Bike button
  dom.addEventListener('click', e => { if (e.pointerType !== 'touch' && !document.documentElement.classList.contains('touch')) dom.requestPointerLock?.(); });
  dom.addEventListener('wheel', e => { e.preventDefault(); st.zoom = Math.min(2.2, Math.max(0.45, st.zoom * Math.exp(e.deltaY * 0.001))); }, { passive: false });
  addEventListener('mousemove', e => {
    if (document.pointerLockElement !== dom) return;
    turn(e.movementX, e.movementY);
  });
  function turn(dx, dy) { // mouse counts (touch.js scales thumb pixels into these)
    st.camYaw -= dx * 0.0025;
    st.camPitch = Math.min(0.9, Math.max(-1.2, st.camPitch - dy * 0.0025));
    if (Math.abs(dx) > 1) st.lookT = 0; // looking around: the bike camera stops swinging behind for a moment
  }

  // ---- the bike: on and off
  function toggleBike() {
    if (st.riding) { // off: park it here, step off to its left (kickstand) side
      st.riding = false; st.offT = 0;
      Object.assign(bike, { x: pos.x, z: pos.z, y: pos.y, yaw: st.yaw, out: true });
      st.v = 0; st.lean = 0;
      pos.x -= Math.cos(st.yaw) * 0.65; pos.z += Math.sin(st.yaw) * 0.65;
      collide(R, 0, 0);
      pos.y = Math.max(pos.y, heightAt(pos.x, pos.z));
    } else { // on: the parked bike if it is close, else it arrives under you, facing where the camera looks
      if (bike.out && Math.hypot(bike.x - pos.x, bike.z - pos.z) < 4) { pos.x = bike.x; pos.z = bike.z; st.yaw = bike.yaw; }
      else st.yaw = st.camYaw;
      st.riding = true; bike.out = false; st.v = 0; st.steer = 0; st.lookT = 9;
      collide(BIKE.R, 0, 0);
    }
    dispatchEvent(new CustomEvent('weha:riding', { detail: st.riding }));
  }

  // ---- collision: push a circle (pos + offset ahead of the facing) out of nearby footprint edges (only below the roof)
  const near = (x, z, r) => { const s = new Set(); for (const [a, b] of [[r, r], [-r, r], [r, -r], [-r, -r]]) for (const k of buildings.grid.at(x + a, z + b)) s.add(k); return s; };
  function collide(r, ox, oz) {
    let x = pos.x + ox, z = pos.z + oz;
    for (const b of near(x, z, r)) {
      if (pos.y > b.top - 0.2 || pos.y + 1.8 < b.base - 2) continue;
      let best = null;
      for (const ring of b.rings) for (let i = 0; i < ring.length; i++) {
        const c = closest(x, z, ...ring[i], ...ring[(i + 1) % ring.length]);
        if (!best || c[2] < best[2]) best = c;
      }
      if (!best) continue;
      const d = Math.sqrt(best[2]), into = inside(b.rings, x, z);
      if (!into && d >= r) continue;
      const nx = (x - best[0]) / (d || 1), nz = (z - best[1]) / (d || 1), s = into ? -1 : 1; // inside: out past the nearest edge
      x = best[0] + nx * s * r; z = best[1] + nz * s * r;
    }
    pos.x = x - ox; pos.z = z - oz;
  }
  const solid = (x, y, z) => y < heightAt(x, z) + 0.25 || [...buildings.grid.at(x, z)].some(b => y < b.top + 0.7 && y > b.base - 3 && inside(b.rings, x, z));

  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3();
  const pivot = new THREE.Vector3(), dir = new THREE.Vector3(), p = new THREE.Vector3();
  const key = (...c) => c.some(k => keys.has(k));

  function walk(dt) {
    fwd.set(-Math.sin(st.camYaw), 0, -Math.cos(st.camYaw)); right.set(-fwd.z, 0, fwd.x);
    move.set(0, 0, 0);
    if (key('KeyW', 'ArrowUp')) move.add(fwd);
    if (key('KeyS', 'ArrowDown')) move.sub(fwd);
    if (key('KeyD', 'ArrowRight')) move.add(right);
    if (key('KeyA', 'ArrowLeft')) move.sub(right);
    st.sprint = key('ShiftLeft', 'ShiftRight') || stick.sprint;
    let throttle = 1;
    if (move.lengthSq() === 0 && (stick.x || stick.y)) { // the touch stick: its deflection is the speed
      move.addScaledVector(fwd, stick.y).addScaledVector(right, stick.x);
      throttle = stick.sprint ? 1 : Math.min(1, move.length());
    }
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar((st.sprint ? SPRINT : WALK) * throttle * dt);
      pos.add(move);
      const want = Math.atan2(-move.x, -move.z); // turn toward where it walks
      st.yaw += wrap(want - st.yaw) * Math.min(1, dt * 12);
    }
    collide(R, 0, 0);
  }

  function ride(dt) {
    // input: keys first, else the stick (push = pedal, its deflection the speed; sideways = steer; pull back = brake)
    let thr = 0, brk = 0, steerIn = 0;
    const kf = key('KeyW', 'ArrowUp'), kb = key('KeyS', 'ArrowDown'), kl = key('KeyA', 'ArrowLeft'), kr = key('KeyD', 'ArrowRight');
    st.sprint = key('ShiftLeft', 'ShiftRight') || stick.sprint;
    if (kf || kb || kl || kr) { thr = kf ? 1 : 0; brk = kb ? 1 : 0; steerIn = (kl ? 1 : 0) - (kr ? 1 : 0); }
    else if (stick.x || stick.y) {
      const m = Math.min(1, Math.hypot(stick.x, stick.y));
      if (stick.y < -0.4 && -stick.y > Math.abs(stick.x) * 0.8) brk = Math.min(1, -stick.y * 1.4);
      else thr = stick.sprint ? 1 : m;
      steerIn = -stick.x;
    }
    const top = (st.sprint ? BIKE.fast : BIKE.cruise) * thr;
    let v = st.v;
    if (brk) v = v > 0.05 ? Math.max(0, v - BIKE.brake * brk * dt) : Math.max(-1.6, v - 1.5 * dt); // at a stop: back up slowly
    else if (thr && v < top) v = Math.min(top, v + BIKE.acc * (st.sprint ? 1.3 : 1) * dt * (1 - 0.5 * Math.max(0, v) / BIKE.fast));
    else if (v > top) v = Math.max(top, v - (thr ? 1.8 : BIKE.coast + 0.004 * v * v) * dt);  // ease off / coast
    else if (v < 0 && !brk) v = Math.min(0, v + 2 * dt);
    st.v = v;
    // steering turns the bike: a tighter circle when slow, never on the spot
    st.steer = damp(st.steer, steerIn, 8, dt);
    const av = Math.abs(v), w = st.steer * 2.3 / (1 + 0.16 * av) * Math.min(1, av / 1.2) * Math.sign(v || 1);
    st.yaw = wrap(st.yaw + w * dt);
    st.lean = damp(st.lean, Math.max(-0.5, Math.min(0.5, v * w / 9.81)), 6, dt);
    fwd.set(-Math.sin(st.yaw), 0, -Math.cos(st.yaw));
    const x0 = pos.x, z0 = pos.z;
    pos.addScaledVector(fwd, v * dt);
    collide(BIKE.R, 0, 0);
    collide(BIKE.rFront, fwd.x * BIKE.front, fwd.z * BIKE.front); // the front wheel, so the nose doesn't sink into walls
    collide(BIKE.rFront, -fwd.x * BIKE.front, -fwd.z * BIKE.front);
    // a wall took some of the move: the bike loses that much speed (head on: it stops; glancing: it slides on)
    if (dt > 0 && av > 0.01) {
      const along = ((pos.x - x0) * fwd.x + (pos.z - z0) * fwd.z) / dt;
      if (v > 0 && along < v - 0.05) st.v = Math.max(0, along);
      else if (v < 0 && along > v + 0.05) st.v = Math.min(0, along);
    }
    // wheels by distance, the cranks only while pedalling
    st.wheel = (st.wheel + v * dt / WR) % (Math.PI * 2);
    if (thr && v > 0.1) st.crank = (st.crank + v * dt / WR * 0.42) % (Math.PI * 2);
    return thr;
  }

  function update(dt) {
    dt = Math.min(dt, 0.05);
    const x0 = pos.x, z0 = pos.z;
    const pedal = st.riding ? ride(dt) : (walk(dt), 0);
    const g = heightAt(pos.x, pos.z);
    st.vy -= 14 * dt; pos.y += st.vy * dt;
    if (pos.y <= g) { pos.y = g; st.vy = 0; st.ground = true; }
    else if (st.ground && pos.y - g < 0.4 && st.vy <= 0) pos.y = g; // stick to downhill slopes
    const moved = Math.hypot(pos.x - x0, pos.z - z0);

    if (st.riding) {
      fwd.set(-Math.sin(st.yaw), 0, -Math.cos(st.yaw));
      const hf = heightAt(pos.x + fwd.x * HUB, pos.z + fwd.z * HUB), hr = heightAt(pos.x - fwd.x * HUB, pos.z - fwd.z * HUB);
      st.pitch = damp(st.pitch, Math.atan2(hf - hr, 2 * HUB), 12, dt);
      bk.group.visible = true;
      bk.group.position.copy(pos); bk.group.rotation.set(st.pitch, st.yaw, st.lean);
      bk.fpivot.rotation.y = st.steer * 0.55 / (1 + 0.25 * Math.abs(st.v));
      bk.fWheel.rotation.x = bk.rWheel.rotation.x = -st.wheel;
      // the rider: hips on the saddle, leaning over the bars (more when going fast), feet on the pedals, a slight bob
      who.position.copy(pos); who.rotation.copy(bk.group.rotation);
      const bend = -0.42 - 0.12 * Math.min(1, Math.abs(st.v) / BIKE.fast), hip = 0.4;
      body.rotation.x = bend;
      body.position.set(0, SADDLE.y - hip * Math.cos(bend) + (pedal ? Math.abs(Math.sin(st.crank)) * 0.025 : 0), SADDLE.z - hip * Math.sin(bend));
      feet.forEach((f, i) => { const a = st.crank + i * Math.PI; f.position.set(i ? 0.14 : -0.14, BB.y + Math.sin(a) * CRANK - 0.02, BB.z - Math.cos(a) * CRANK); });
    } else {
      // step phase by distance: one full cycle per two strides
      st.phase = (st.phase + moved / (STRIDE * (st.sprint ? 1.6 : 1) * 2)) % 1;
      const swing = Math.sin(st.phase * Math.PI * 2) * Math.min(1, moved / dt / WALK);
      who.position.copy(pos); who.rotation.set(0, st.yaw, 0);
      body.rotation.x = 0;
      body.position.set(0, st.ground ? Math.abs(swing) * 0.05 : 0, 0);
      feet.forEach((f, i) => { const s = i ? swing : -swing; f.position.set(i ? 0.13 : -0.13, 0.06 + Math.max(0, s) * 0.12, -s * 0.32); });
      bk.group.visible = bike.out;
      if (bike.out) { // parked, leaning on its kickstand
        bk.group.position.set(bike.x, bike.y, bike.z); bk.group.rotation.set(0, bike.yaw, BIKE.park);
        bk.fpivot.rotation.y = 0.35;
      }
    }

    // camera: orbit the pivot, pull in when blocked. On the bike it swings round behind the bike (unless you just
    // looked around), sits higher and further back, and the pivot trails the bike a little.
    st.lookT += dt; st.offT += dt;
    if (st.riding && st.lookT > 1.2) st.camYaw += wrap(st.yaw - st.camYaw) * (1 - Math.exp(-dt * 2.2 * Math.min(1, Math.abs(st.v) / 2)));
    p.set(pos.x, pos.y + (st.riding ? BIKE.eye : EYE), pos.z);
    if (st.riding) pivot.set(damp(pivot.x, p.x, 9, dt), damp(pivot.y, p.y, 9, dt), damp(pivot.z, p.z, 9, dt));
    else if (st.offT < 0.6) pivot.lerp(p, Math.min(1, dt * 12)); // just got off: settle quickly
    else pivot.copy(p);
    if (pivot.distanceToSquared(p) > 25) pivot.copy(p); // teleported
    dir.set(Math.sin(st.camYaw) * Math.cos(st.camPitch), -Math.sin(st.camPitch), Math.cos(st.camYaw) * Math.cos(st.camPitch));
    const want = (st.riding ? BIKE.dist * (1 + 0.1 * Math.min(1, Math.abs(st.v) / BIKE.fast)) : DIST * (st.sprint ? 1.12 : 1)) * st.zoom;
    let free = want;
    for (let t = 0.3; t <= want; t += 0.25) { p.copy(pivot).addScaledVector(dir, t); if (solid(p.x, p.y, p.z)) { free = Math.max(0.3, t - 0.3); break; } }
    st.camDist = free < st.camDist ? free : st.camDist + (free - st.camDist) * Math.min(1, dt * 3);
    camera.position.copy(pivot).addScaledVector(dir, st.camDist);
    who.visible = st.camDist > 1.2; // pressed against a wall: don't fill the screen with the back of the character
    if (st.riding) bk.group.visible = who.visible;
    camera.lookAt(pivot);
    const fov = (camera.aspect < 1 ? 75 : 55) + (st.riding ? 6 * Math.min(1, Math.abs(st.v) / BIKE.fast) : st.sprint && moved > 0 ? 4 : 0);
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
  }

  return {
    rig, pos, state: st, update,
    get riding() { return st.riding; },
    get speed() { return st.riding ? Math.abs(st.v) : 0; },
    get bike() { return bike.out ? bike : null; }, // the parked bike { x, z, yaw }, null while riding or never used
    toggleBike,
    go(x, z) { pos.set(x, heightAt(x, z), z); st.vy = 0; st.v = 0; pivot.set(x, pos.y + EYE, z); },
    look(yaw, pitch = st.camPitch) { st.camYaw = yaw; st.camPitch = pitch; if (st.riding && !st.v) st.yaw = yaw; }, // a standing bike turns with it
    // the input API touch.js drives
    turn, jump,
    setMove(x, y) { stick.x = x; stick.y = y; },
    setSprint(on) { stick.sprint = on; },
    zoomBy(k) { st.zoom = Math.min(2.2, Math.max(0.45, st.zoom * k)); },
  };
}
