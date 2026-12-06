// player.js: the player (a figure posed by avatar.js), its bike and a third-person camera.
//
// - WASD / arrows to walk (relative to where the camera looks), Shift to sprint, Space to jump. Click the canvas for
//   pointer lock, then the mouse turns the camera.
// - B (or the touch Bike button, which sends a 'weha:bike' event) gets on and off the bike. Riding: W / S throttle
//   and brake (S at a stop backs up), A / D steer, Shift for a faster top speed, Space a small hop. The touch stick:
//   push it to pedal (further = faster, past the rim = fast), sideways to steer, pull back to brake. The bike stays
//   parked where you got off; B within a few metres gets back on it, further away it comes to you.
// - Collision is 2D against building footprints (cheap, exact enough), plus terrain height from heightAt(), so the
//   player walks on the same surface the GPU draws. The bike collides as two circles (its middle and front wheel).
//   `obstacles` (optional, a Grid-like { at(x, z) }) adds things that block but aren't buildings (pools-courts.js:
//   pool copings as footprint-like { rings, top, base }, court fences as thin walls { wall: [ax, az, bx, bz], top,
//   base }). A wall stops you from either side, and a move that would cross it in one step is put back on its side.
// - avatar.js draws and poses the figure and the bike (walk / jog / run clips stepped by distance walked, so the feet
//   never slide; jumps and landings; getting on and off, pedalling, steering, leaning). This file only moves them.
//   The wheels turn by distance ridden; the cranks turn while pedalling and settle level when coasting.
// - The camera sits over the shoulder at ~4.5 m (~6 m on the bike, where it also lags a little and swings round
//   behind the bike) and pulls in when a building or the ground is in the way (a short march along the view ray
//   against the same footprints), snapping in fast and easing back out.
import * as THREE from 'three';
import { inside, closest } from './geom.js';
import { buildBike, WR, HUB } from './bike.js';
import { createAvatar } from './avatar.js';
import { ROCKET_OK, createRocket } from './rocket.js';

const R = 0.35, WALK = 4.2, SPRINT = 9, DIST = 4.5, EYE = 1.55, SIDE = 0.45; // SIDE: you stand this far left of the bike
const BIKE = { R: 0.45, front: 0.55, rFront: 0.3, cruise: 7, fast: 11, acc: 3.2, brake: 7.5, coast: 0.5, dist: 6, eye: 1.85 };
const FLY_OK = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || new URLSearchParams(location.search).has('fly');
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

const NONE = { at: () => [] };
export function createPlayer({ camera, dom, heightAt, buildings, obstacles = NONE, canMove = () => true }) {
  const pos = new THREE.Vector3(0, heightAt(0, 0), 0);
  const lastSafe = new THREE.Vector2(0, 0);
  const st = { yaw: 0, camYaw: 0, camPitch: -0.18, vy: 0, ground: true, phase: 0, camDist: DIST, sprint: false, zoom: 1,
    riding: false, offT: 9, v: 0, steer: 0, lean: 0, pitch: 0, wheel: 0, crank: Math.PI / 2, stand: 0, pedal: false, lookT: 9 };
  const stick = { x: 0, y: 0, sprint: false }; // touch.js: analog move (x right, y forward, 0..1) and sprint
  const keys = new Set();

  // the figure and the bike: two skinned meshes (2 draw calls), placed in world space and posed by avatar.js
  const fig = createAvatar({ bike: buildBike() });
  const bike = { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, out: false, pop: 1 }; // where the bike is when parked
  const rig = new THREE.Group(); // the scene node
  rig.add(fig.body, fig.bikeMesh);
  // the rocket launcher (rocket.js): local testing only, like fly mode (localhost, or ?boom)
  const rocket = ROCKET_OK ? createRocket({ camera, dom, heightAt, buildings, rig, st, pos }) : null;

  // ---- input
  const jump = () => { if (st.ground) { st.vy = st.riding ? 3.2 : 5; st.ground = false; } };
  addEventListener('keydown', e => {
    keys.add(e.code);
    if (e.code === 'Space' && !st.fly) jump();
    if (e.code === 'KeyB' && !e.repeat && !st.fly) toggleBike();
    if (e.code === 'KeyF' && !e.repeat && FLY_OK) { st.fly = !st.fly; st.vy = 0; if (st.fly && st.riding) toggleBike(); }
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
    if (fig.mounting || fig.dismounting) return; // halfway on or off: let it finish
    if (st.riding) { // off: park it here, step off to its left (kickstand) side
      st.riding = false; st.offT = 0;
      Object.assign(bike, { x: pos.x, z: pos.z, y: heightAt(pos.x, pos.z), yaw: st.yaw, pitch: st.pitch, out: true });
      st.v = 0; st.lean = 0; st.stand = 0; st.pedal = false;
      pos.x -= Math.cos(st.yaw) * SIDE; pos.z += Math.sin(st.yaw) * SIDE;
      collide(R, 0, 0);
      pos.y = Math.max(pos.y, heightAt(pos.x, pos.z));
    } else { // on: the parked bike if it is close, else it arrives beside you (on your right), facing where the camera looks
      if (bike.out && Math.hypot(bike.x - pos.x, bike.z - pos.z) < 4) { pos.x = bike.x; pos.z = bike.z; st.yaw = bike.yaw; st.pitch = bike.pitch; }
      else { st.yaw = st.camYaw; pos.x += Math.cos(st.yaw) * SIDE; pos.z -= Math.sin(st.yaw) * SIDE; bike.pop = 0; }
      st.riding = true; bike.out = false; st.v = 0; st.steer = 0; st.lookT = 9; st.stand = 0;
      collide(BIKE.R, 0, 0);
    }
    dispatchEvent(new CustomEvent('weha:riding', { detail: st.riding }));
  }

  // ---- collision: push a circle (pos + offset ahead of the facing) out of nearby footprint edges (only below the roof)
  const near = (x, z, r) => { const s = new Set(); for (const [a, b] of [[r, r], [-r, r], [r, -r], [-r, -r]]) { for (const k of buildings.grid.at(x + a, z + b)) s.add(k); for (const k of obstacles.at(x + a, z + b)) s.add(k); } return s; };
  function collide(r, ox, oz) {
    let x = pos.x + ox, z = pos.z + oz;
    for (const b of near(x, z, r)) {
      if (pos.y > b.top - 0.2 || pos.y + 1.8 < b.base - 2) continue;
      if (b.wall) { [x, z] = pushWall(b.wall, x, z, r, lastSafe.x + ox, lastSafe.y + oz); continue; }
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
    const nx = x - ox, nz = z - oz;
    if (!canMove(nx, nz)) { pos.x = lastSafe.x; pos.z = lastSafe.y; pos.y = heightAt(pos.x, pos.z); return; }
    pos.x = nx; pos.z = nz; lastSafe.set(nx, nz);
  }
  // a thin wall ab: keep the circle (x, z, r) on the side the last safe point (px, pz) was on
  function pushWall([ax, az, bx, bz], x, z, r, px, pz) {
    const ex = bx - ax, ez = bz - az, L = Math.hypot(ex, ez) || 1, nx = -ez / L, nz = ex / L; // (nx, nz): the wall's left
    const s0 = (px - ax) * nx + (pz - az) * nz, s1 = (x - ax) * nx + (z - az) * nz;
    if (s0 * s1 < 0) { // the step crossed the wall's line: did it cross the wall itself? then back to the old side
      const mx = x - px, mz = z - pz, t0 = mx * (az - pz) - mz * (ax - px), t1 = mx * (bz - pz) - mz * (bx - px);
      if (t0 * t1 <= 0) { const sd = s0 > 0 ? 1 : -1; return [x - nx * s1 + nx * sd * r, z - nz * s1 + nz * sd * r]; }
    }
    const c = closest(x, z, ax, az, bx, bz), d = Math.sqrt(c[2]);
    if (d >= r) return [x, z];
    if (d < 1e-6) { const sd = s0 >= 0 ? 1 : -1; return [c[0] + nx * sd * r, c[1] + nz * sd * r]; }
    return [c[0] + (x - c[0]) / d * r, c[1] + (z - c[1]) / d * r];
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
    if (fig.dismounting) move.set(0, 0, 0); // stepping off the bike: walk once both feet are down
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar((st.sprint ? SPRINT : WALK) * throttle * dt);
      pos.add(move);
      const want = rocket?.equipped ? st.camYaw : Math.atan2(-move.x, -move.z); // turn toward where it walks (aiming: where it aims)
      st.yaw += wrap(want - st.yaw) * Math.min(1, dt * 12);
    } else if (rocket?.equipped) st.yaw += wrap(st.camYaw - st.yaw) * Math.min(1, dt * 12);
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
    if (fig.mounting) thr = brk = steerIn = 0; // swinging a leg over: pedal once seated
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
    // wheels by distance; the cranks while pedalling (freewheel: coasting, they settle level); out of the saddle
    // when sprinting
    st.wheel = (st.wheel + v * dt / WR) % (Math.PI * 2);
    st.pedal = !!thr && v > 0.1;
    if (st.pedal) st.crank = (st.crank + v * dt / WR / 2.8) % (Math.PI * 2);
    else { const level = Math.round((st.crank - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2; st.crank = damp(st.crank, level, 4, dt); }
    st.stand = damp(st.stand, st.pedal && st.sprint ? 1 : 0, 5, dt);
    return thr;
  }

  // what avatar.js needs each frame (reused)
  const avState = { riding: false, pos, yaw: 0, speed: 0, air: false, vy: 0, turn: 0, visible: true,
    bike: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, lean: 0, steer: 0, wheel: 0, crank: 0, stand: 0, visible: false, pop: 1 } };

  // Fly (local testing only: localhost, or ?fly=1): F toggles. WASD flies where the camera looks, Space up, C or Ctrl
  // down, Shift fast, Shift+Alt very fast. No collision; never below the ground.
  function fly(dt) {
    const f = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
    const r = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const u = (keys.has('Space') ? 1 : 0) - (keys.has('KeyC') || keys.has('ControlLeft') ? 1 : 0);
    const fast = keys.has('ShiftLeft') || keys.has('ShiftRight'), v = fast ? (keys.has('AltLeft') || keys.has('AltRight') ? 2000 : 400) : 80;
    const cy = Math.cos(st.camYaw), sy = Math.sin(st.camYaw), cp = Math.cos(st.camPitch), sp = Math.sin(st.camPitch);
    pos.x += (-sy * cp * f + cy * r) * v * dt; pos.z += (-cy * cp * f - sy * r) * v * dt;
    pos.y += (sp * f + u) * v * dt;
    pos.y = Math.max(pos.y, heightAt(pos.x, pos.z)); st.vy = 0; st.ground = false;
    if (f || r) st.yaw = st.camYaw;
    lastSafe.set(pos.x, pos.z);
  }

  function update(dt) {
    dt = Math.min(dt, 0.05);
    const x0 = pos.x, z0 = pos.z, yaw0 = st.yaw;
    if (st.fly) fly(dt); else if (st.riding) ride(dt); else walk(dt);
    const g = heightAt(pos.x, pos.z);
    if (!st.fly) {
      st.vy -= 14 * dt; pos.y += st.vy * dt;
      if (pos.y <= g) { pos.y = g; st.vy = 0; st.ground = true; }
      else if (st.ground && pos.y - g < 0.4 && st.vy <= 0) pos.y = g; // stick to downhill slopes
    }
    const moved = Math.hypot(pos.x - x0, pos.z - z0);

    const b = avState.bike;
    if (st.riding) {
      fwd.set(-Math.sin(st.yaw), 0, -Math.cos(st.yaw));
      const hf = heightAt(pos.x + fwd.x * HUB, pos.z + fwd.z * HUB), hr = heightAt(pos.x - fwd.x * HUB, pos.z - fwd.z * HUB);
      st.pitch = damp(st.pitch, Math.atan2(hf - hr, 2 * HUB), 12, dt);
      Object.assign(b, { x: pos.x, y: pos.y, z: pos.z, yaw: st.yaw, pitch: st.pitch, lean: st.lean, steer: st.steer * 0.55 / (1 + 0.25 * Math.abs(st.v)),
        wheel: st.wheel, crank: st.crank, stand: st.stand, visible: true });
    } else {
      Object.assign(b, { x: bike.x, y: bike.y, z: bike.z, yaw: bike.yaw, pitch: bike.pitch, lean: 0, steer: 0, stand: 0, visible: bike.out });
    }
    bike.pop = Math.min(1, bike.pop + dt / 0.35); b.pop = bike.pop;
    Object.assign(avState, { riding: st.riding, yaw: st.yaw, speed: st.riding ? 0 : moved / Math.max(dt, 1e-4), air: !st.ground, vy: st.vy,
      turn: dt > 0 ? wrap(st.yaw - yaw0) / dt : 0 });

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
    avState.visible = st.camDist > 1.2; // pressed against a wall: don't fill the screen with the back of the character
    if (st.riding) avState.bike.visible = avState.visible;
    fig.update(dt, avState);
    camera.lookAt(pivot);
    const fov = (camera.aspect < 1 ? 75 : 55) + (st.riding ? 6 * Math.min(1, Math.abs(st.v) / BIKE.fast) : st.sprint && moved > 0 ? 4 : 0);
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
    rocket?.update(dt); // after the camera: the aiming shoulder offset and shake ride on it
  }

  return {
    rig, pos, state: st, update, avatar: fig, rocket,
    get riding() { return st.riding; },
    get speed() { return st.riding ? Math.abs(st.v) : 0; },
    get bike() { return bike.out ? bike : null; }, // the parked bike { x, z, yaw }, null while riding or never used
    toggleBike,
    go(x, z) { pos.set(x, heightAt(x, z), z); lastSafe.set(x, z); st.vy = 0; st.v = 0; pivot.set(x, pos.y + EYE, z); },
    look(yaw, pitch = st.camPitch) { st.camYaw = yaw; st.camPitch = pitch; if (!st.riding || !st.v) st.yaw = yaw; }, // a standing bike (or you, on foot) turns with it
    // the input API touch.js drives
    turn, jump,
    setMove(x, y) { stick.x = x; stick.y = y; },
    setSprint(on) { stick.sprint = on; },
    zoomBy(k) { st.zoom = Math.min(2.2, Math.max(0.45, st.zoom * k)); },
  };
}
