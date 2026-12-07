# GTA Times Square cars in WeHa Simulator: vehicles and driving

Research only: nothing in either repo was changed. "gta-ref" means /Users/jaydenlin/dev/web/weha-simulator/gta-ref. "ours" means /Users/jaydenlin/dev/web/weha-simulator/src.

To test some claims, I copied body.js, details.js, supercar.js, specs.js and physics.js to this scratch folder (`veh/`). I pointed their `three` import at our vendored r170 build and ran them in Node 22:

- `bench.mjs` builds every car type at all three levels of detail.
- `phys.mjs` runs the driving model with no world.

Both ran without changes. Their package.json asks for three ^0.187 and we ship r170, but these files did not mind.

---

## 1. How their car works

### 1.1 Module layout

- `src/vehicles/index.js` is the manager. `create(G)` returns `{ types, list, spawn, remove, update }`.
  - It builds each car type's models on first use and caches them (`sys.model`, index.js:73-108).
  - Parked cars are drawn as instanced batches with three levels of detail (index.js:115-212).
  - Physics runs at a fixed 120 Hz with at most 16 sub-steps a frame (index.js:229-237). Every pair of moving cars is tested against each other (index.js:236).
  - It also handles crash feedback (index.js:239-240), a reflection probe (index.js:228, 265) and parked cars sliding after they are shoved (index.js:243-249).
- `src/vehicles/vehicle.js` is one car (`class Vehicle`). It holds:
  - pose and physics state, and the `controls { throttle, brake, steer, handbrake, analog }` (vehicle.js:30);
  - meshes, doors (`setDoor`/`splitDoors`, vehicle.js:164-197), lamps (`applyLights`, vehicle.js:214-276) and glare sprites;
  - per-frame visuals in `updateVisual` (vehicle.js:290-345): following the ground, body roll and pitch, wheel spin and steer, level of detail, and effects.
- `src/vehicles/physics.js` has the driving model (`initPhysics`, `stepVehicle`, `collidePair`).
- `src/vehicles/crash.js` adds camera shake, rocking, lamp flicker and scuff decals on `vehicle_hit`.
- `src/vehicles/body.js`, `details.js`, `supercar.js` and `supercar_v2.js` build the cars procedurally. `specs.js` and `specs_v2.js` hold the sizes and handling numbers. `materials.js` holds the materials.
- `src/vehicles/meshy.js` loads imported glTF cars. It ships no cars: meshy.js:1 says "This edition ships none", and index.js:63 leaves the `meshy` Map empty.
- `src/vehicles/probe.js` keeps a street reflection cube map: one `CubeCamera`, 256 px, half-float, with PMREM filtering.
- `showcase.js` and `drivetest.js` are development harnesses.

### 1.2 Physics model (physics.js)

- **Bicycle model, 2D in the ground plane.** The car's state is `vx` (along the car), `vy` (sideways), `r` (yaw rate), `steer`, and smoothed accelerations `ax` and `ay` (physics.js:25-35).
  - Mass, wheelbase split `a`/`b`, yaw inertia `izz` and centre-of-gravity height `hcg` come from the spec (physics.js:28).
  - The supercar has its own grip, brake, thrust and power numbers (physics.js:27-32).
- **Tyres.** Lateral force uses a Pacejka-like curve `peak*sin(1.4*atan(14*alpha))` (physics.js:20). Front and rear grip are separate (`muF`, `muR`). The handbrake drops rear grip to 0.4 (physics.js:59).
- **Load transfer.** Weight shifts between axles with longitudinal acceleration (physics.js:55-56).
- **Engine.** Power-limited thrust: full `a0` at low speed, then `pw/v`, with a soft limiter over the last 8% below `vtop` (physics.js:63). Reverse is capped at `vrev = 11 m/s` (physics.js:64). Drive force is clamped to rear grip; `controls.analog` makes a partly pressed trigger take a share of the grip (physics.js:65-71).
- **Driver aids.**
  - Traction control cuts power once body slip passes about 7° (physics.js:74).
  - ABS-like brake sharing (physics.js:91-96).
  - A stability aid that fades in from 36 to 108 km/h (physics.js:90, 93).
  - Yaw damping (physics.js:105).
  - Easing out of unwanted slides once slip passes 5° (physics.js:107).
  - Lateral velocity bleed (physics.js:111) and a yaw-rate clamp of ±2.6 (physics.js:112).
- **Steering.** Speed-sensitive lock with a finite rack rate. The handbrake allows more lock at speed (physics.js:49-51).
- **Brakes and drag.** Brakes give 13.5 m/s² times `brakeK`. The handbrake drags the locked rear (physics.js:79-80). Rolling resistance, engine braking and aero drag are in physics.js:81.
- **Pose integration.** `heading += r*h`. The world velocity is `(sin h*vx + cos h*vy, cos h*vx - sin h*vy)` (physics.js:119-122). Heading 0 faces +Z.
- **Weather.** Grip is multiplied by `sys.G.weather?.grip ?? 1` (physics.js:58).

What I measured in Node (scratchpad `phys.mjs`, no collisions):

| Measurement | Result |
|---|---|
| Sedan 0-100 km/h | 6.8 s |
| Sedan speed after 20 s | 166 km/h |
| Supercar 0-100 km/h | 3.1 s |
| Supercar speed after 20 s | 293 km/h |
| Sedan braking from 100 km/h | 27.6 m |
| `stepVehicle` cost | **1.1 µs per step** |

**What the model does not have** (this matters on our hilly terrain):

- No vertical dynamics or gravity along a slope. Y is never in the physics.
- No airborne state.
- Height is only applied for visuals, in vehicle.js:296-303: it averages `sys.groundY` under the four wheels and eases `pos.y` toward that average with `k = 1-exp(-16 dt)`. Pitch and roll are taken from the wheel heights (vehicle.js:303-308).

### 1.3 Ground height and collisions

- **Ground.** `sys.groundY` is either `opts.groundY` or `G.groundY` (index.js:71). It is used:
  - at spawn (vehicle.js:28);
  - for the four wheels every frame (vehicle.js:296-300);
  - for the wheel pivot heights (vehicle.js:323).
- **Kerbs are detected as height steps.** A wheel whose ground height changes by more than 5 cm between frames counts as a bump: the body bobs and `vx` is cut by 1.2% per bump (vehicle.js:298, 301).
- **Static world.** Each car is three circles along its length, radius `W/2+0.03`, offsets in `p.offs` (physics.js:33). Each step:
  - every circle goes through `G.collision.resolveCircle(q, rad, { y, height: 1.3 })`, twice (physics.js:128-131);
  - the car is clamped inside the `sys.bounds` box, which is `G.level.playable` (physics.js:133-139);
  - the push-out is applied to the car, then an impulse with restitution 0.12 including the yaw lever arm, plus scrape friction along the wall (physics.js:141-155).
- **Hits.** A hit over 1.2 m/s calls `v.damage`, `v.onHit` and `G.events.emit('vehicle_hit')`, and makes sparks over 3 m/s (physics.js:166-175). Hitting a parked car shoves it (index.js:127-134).
- **Car against car.** `collidePair` tests 3×3 circles, pushes the cars apart by mass share, and applies an impulse with e = 0.2 (physics.js:178-201).
- **`G.collision` (src/core/collision.js).** A uniform 16 m grid of axis-aligned boxes and vertical cylinders (collision.js:11, 39-48). Boxes tagged `'vehicle'` sit in a separate moving grid (collision.js:21-37). `resolveCircle` handles boxes, then circles, two iterations, and returns `{ hit, nx, nz, tag, depth }` (collision.js:102-137).
  - **Parked cars** become boxes through `col.addBox` (vehicle.js:51).
  - **Moving cars** register as ray targets (vehicle.js:53).
  - The whole collision system assumes an axis-aligned city. Our footprints are arbitrary polygons, so this file is a reference, not a port.

### 1.4 What the vehicles module reads from its environment (`G`)

Found with grep over src/vehicles:

| Field | Where it is used |
|---|---|
| `G.scene` | everywhere |
| `G.camera` | index.js:238 |
| `G.collision` (`addBox`, `remove`, `addTarget`, `removeTarget`, `resolveCircle`) | vehicle.js:50-55, physics.js:126 |
| `G.groundY` | index.js:71 |
| `G.level.playable`, `G.level.parked` | index.js:72, 295 |
| `G.rng.fork` (needs `.int()`) | index.js:70, 216, 294 |
| `G.params` | index.js |
| `G.events.on` / `G.events.emit` | crash.js, physics.js:173 |
| `G.time.t`, `G.time.frame` | vehicle.js:260, 319, 326; crash.js:76 |
| `G.tod.cur.headlights` | vehicle.js:217 |
| `G.weather.grip` | physics.js:58 |
| `G.render.addLight`, `G.render.kind` | vehicle.js:77, 126; probe.js:16 |
| `G.renderer` | probe.js |
| `G.fx.sparks` / `impact` / `tireSpray` / `smoke` (all optional) | physics.js, crash.js, vehicle.js |
| `G.audio.play` | crash.js |
| `G.game.world.player` | vehicle.js:223 |
| `G.onUpdate` | index.js:305 |

Most of these are optional (`?.`). The ones that are really required are `scene`, `camera`, `collision`, `groundY`, `rng`, `events`, `time` and `params`, plus a `level` that may be empty. A shim for them is about 40 lines. `src/core/util.js` (59 lines: `makeRng`, `makeEvents`, `clamp`, `damp`, `angleDelta`) covers `rng` and `events`.

### 1.5 Car models: procedural, MIT, no asset files

- **Every car is built in code.**
  - body.js:1-7: one lofted surface per body, with arches and material parts classified per quad.
  - details.js:1-3: lamps, fascia, interior, police and taxi kit, wheels.
  - supercar.js:1-19: the "Orsini Furia", an invented make.
  - specs.js:3 says "All designs are original: no real makes, badges or logos". Licence: MIT, like the rest of the code.
- **Textures are drawn on canvases at runtime.** materials.js draws the plate atlas, "POLICE / PORT MERIDIAN / MERIDIAN CAB / TAXI" decals, and "ORSINI / Furia / V12" badges (materials.js:163-208). vehicle.js:12-19 draws the glare sprite and crash.js:17-32 draws the scrape decal. "Port Meridian" is fictional; we would change those strings to our own (for example a fictional WeHa-style livery).
- **No vehicle files in public/assets.** `find` turned up no `assets/vehicles` folder. The rights-reserved art (title webp, Port Authority) is not in the vehicles module.

Triangle counts and build times, measured in Node with r170 (`bench.mjs`; M-series desktop CPU, so expect phones to be 3-5x slower):

| Type | Near model (lvl 2) | Middle (lvl 1) | Far (lvl 0) | Near build | Material parts (near / middle) |
|---|---|---|---|---|---|
| sedan | 52.8k | 13.9k | 5.0k | 59 ms (first call, JIT warm-up) | 26 / 15 |
| hatch | 53.2k | 13.3k | 4.7k | 38 ms | 26 / 15 |
| suv | 54.2k | 13.5k | 4.7k | 39 ms | 26 / 15 |
| pickup | 53.2k | 14.0k | 4.9k | 33 ms | 25 / 14 |
| taxi | 53.8k | 14.1k | 5.1k | 38 ms | 30 / 17 |
| cruiser | 54.3k | 14.7k | 5.7k | 43 ms | 34 / 21 |
| supercar | 64.9k | 17.2k | 5.4k | 103 ms | 27 / 15 |

- `sys.model(type)` builds all three levels, merges them four ways (`dynLo`, `instHi`, `instMid`, `instLo`) and makes the hi parts per material (index.js:78-105). That is roughly 100-200 ms per type on desktop and 0.3-0.8 s on a phone, all synchronous. It would cause a hitch unless done behind the loading screen.
- A driven car near the camera is drawn as one mesh per material part (about 26, `hi.add` in vehicle.js:94-101), four wheels with 2-3 meshes each (vehicle.js:112-122), a contact-shadow plane, and lamp glare sprites. That is about 40 draw calls, mostly `MeshPhysicalMaterial` with clearcoat and the `hookWet` rain-bead shader (materials.js:252-283), and the shadow pass adds more. The middle model (`lo`) takes over past 44 m (vehicle.js:333).

### 1.6 Sound

- **Everything is synthesized with Web Audio.** No samples are shipped: audio/index.js:1 says "Every sound is synthesized in code", and index.js:35-36 stubs out `loadPrivateMix` and `makeTimesSquareMix` with `null`.
- **Engine loop** (`buildEngine`, loops.js:110-150): two pre-rendered firing-cycle buffers from `engineCycles` in oneshots.js. `setRate` sets revs and `setLoad` sets throttle. Each engine is a small graph of waveshaper, biquad filters, intake noise and LFO wobble.
- **Tyre loop:** `buildTires`, loops.js:152-166.
- **One-shots:** `crash_light`, `crash_heavy`, `tire_skid`, `engine_start`, `car_door_open` and `car_door_close`, plus a supercar sample path that is never used in this edition.
- **Automatic car audio** (audio/index.js:122-240): engine and tyre loops for the six nearest moving cars. Revs come from speed through five virtual gears (`GEARS`, index.js:124-130), plus a skid sound on handbrake or hard braking, sirens and Doppler.
- **AudioEngine** (engine.js) has a convolver street reverb (engine.js:120-126) and imports `Music` (engine.js:8, 128).
- **Dependencies:** dsp.js 198 lines, oneshots.js 426, loops.js 339, engine.js 295, music.js 111, index.js 411. In all about 1,800 lines and 109 KB. Everything is plain ES modules with no npm dependencies.

---

## 2. Porting into our no-build ES-module setup

### 2.1 Vite-specific code in the files we care about

| Location | What it is | What to do |
|---|---|---|
| `meshy.js:15-16` | `from 'three/examples/jsm/loaders/GLTFLoader.js'` and `'three/examples/jsm/libs/meshopt_decoder.module.js'` | Do not port meshy.js: no cars ship, and our vendor has no `examples/jsm/libs/`. If it is ever wanted, rewrite to `three/addons/...` and vendor `meshopt_decoder.module.js` (a single ES module in three's repo). |
| `meshy.js:19` | `import.meta.env.BASE_URL` | Vite-only. It degrades to `'/'` in a plain browser. Not needed. |
| `src/main.js:47-54` | `import.meta.glob`, `import.meta.env.PROD` | Not ported (their loader). |
| `src/core/assets.js:3` | `HDRLoader` (r180+ name; r170 calls it `RGBELoader`) | Not needed for cars. |
| `src/characters/mocap/index.js:4` | JSON import `import DATA from './clips.json'` | Not needed (doors.js pulls in mocap only through `plantFoot`, see 2.3). |
| `src/phone/link.js:10, 50` | `/* global __RUNOFF_PHONE__, io */`: a Vite `define` constant and a Socket.IO client the plugin injects | Not portable to static hosting (see 3.4). |
| `tools/phone-server.js` | A Vite plugin; Node `https`, `child_process` (openssl), Socket.IO server | Needs a server. Static hosting cannot do it. |

- Everything else in the vehicle path imports only `'three'` and relative files (`grep import src/vehicles/*.js`). `'three'` already resolves through our import map (index.html:10-15, `"three": "./vendor/three/build/three.module.js"`).
- **Version gap.** They use r187 and we use r170.
  - Geometry and physics run unchanged on r170 (tested).
  - The material and renderer APIs vehicles use exist in r170: `MeshPhysicalMaterial` clearcoat, `InstancedMesh`, `onBeforeCompile` chunk names, `CubeCamera.coordinateSystem`, `PMREMGenerator`. The shader-chunk string replaces in materials.js and meshy.js are the riskiest part (chunk names can change between versions), but we would replace those materials anyway (see 5).

### 2.2 npm packages

| Package | Needed? | Can we vendor it as an ES module? |
|---|---|---|
| three | Yes, already vendored at r170 | Already done. |
| vite | No | It is only their dev server and build. |
| socket.io, qrcode | Only for the phone-as-controller feature | `qrcode` has an ESM build and could be vendored, but `socket.io` needs a Node server, so the feature cannot run on Pages or Cloudflare Pages without a hosted relay. |

**Conclusion:** the driving code needs no npm packages beyond three.

### 2.3 Hidden dependencies that make some files poor copy candidates

- **doors.js** imports `plantFoot` from `../characters/mocap/lead.js` (doors.js:22). It also drives their character IK: `char.feetT`, `char.seatT`, hand reach points, `char.setState`, `char.play('exit_car')`. Our avatar.js is a different rig. This file is 367 lines and 33 KB of choreography tied to their character.
- **game/player.js** depends on weapons, bindings, the HUD, mocap, `world.*` and `G.input` (player.js:1-10). Only `updateCar` (player.js:262-316) and the car-camera block (player.js:394-422) are worth lifting, as reference code.
- **camcol.js** builds camera bands from axis-aligned building boxes (`C.boxes`, camcol.js:24-29). We have polygons and already march the camera against them (ours player.js:126, 259).
- **input.js** is their keyboard, gamepad and phone merge layer. We have our own key Set (ours player.js:39, 51-58) and touch.js. Optional later if gamepad support is wanted (167 lines, self-contained).

---

## 3. Connecting their car to our world

### 3.1 Heading convention

- Their forward is `(sin h, 0, cos h)` (physics.js:120-122, vehicle.js:155-157).
- Ours is `(-sin yaw, 0, -cos yaw)` (ours player.js:133, 180).
- So **`heading = yaw + π`**. Both turn the same way (positive yaw rate means a left turn; our bike's A key gives `steerIn = +1` and increases yaw, player.js:160, 178). Their `controls.steer` is +1 for left (their player.js:293-294: `keySteer = A - D`), the same as our bike's.

### 3.2 Terrain height (`heightAt`)

- Pass `groundY: heightAt` to `create(G, { groundY, bounds: null })` (index.js:71-72). Ours: town-world.js:90 (`makeLatticeField`) and terrain.js:266-312.
- **Cost.** A coarse lookup is 4 bilinear `grid()` calls (terrain.js:285-288). In refined 1 m patches it is 4 nodes, each a coarse lookup plus a patch scan (terrain.js:296-310). The car calls it 4 times per frame (vehicle.js:298), plus 2 per physics step if we add slope gravity. That is negligible.
- **Three fixes our hills need:**
  1. **`pos.y` lag** (vehicle.js:302). `pos.y` eases toward the target at rate 16. At 30 m/s on a 10% grade the target moves 3 m/s, so the car floats or sinks about 0.19 m. Fix: set `pos.y = target` and keep the spring only on `chassis.position.y` (the bob).
  2. **False bumps** (vehicle.js:298, 301). Any wheel whose height changes by more than 0.05 m per frame counts as a kerb. On our slopes at speed that is every frame: 30 m/s at 60 fps is 0.5 m of travel, which is 5 cm on a 10% grade. Every frame would then bob the body and cut `vx` by 1.2%. Fix: compare each wheel's height against the plane through the other wheels' previous heights (or the change in slope), or raise the threshold to about 0.15 m. We have no kerbs in the height field, so bumps could also simply be turned off.
  3. **No gravity along slopes.** Add about 5 lines in `stepVehicle`: sample `heightAt` at the front and rear axle, `sinθ = (hf - hr)/wb`, and `axB -= G_ACC * sinθ` before integrating `vx`. Also lower the drive and brake grip by `cosθ`. Without this a car rolls uphill just as easily as down. Optional: brief airtime over crests (skip at first).
- The roads are painted onto the terrain (roads.js and streets.js use the same `heightAt`), so the car sits on the drawn road. There are no bridges or ramps to worry about yet.

### 3.3 Our building footprints as collision

Our data:

- Buildings are `{ rings, top, base }` records in a `Grid(16)` (buildings.js:347; geom.js:34-46).
- On the town route, `buildingIndex.at(x, z)` gathers from every built tile's grid within 60 m of its rectangle (town-world.js:444-448). Pools and court fences come from `obstacleIndex` (town-world.js:449-453). In pools-courts.js:235, 338, 383, a pool is a ring and a fence is a wall `{ wall: [ax, az, bx, bz], top, base }`.
- Our walker resolves circles with nearest-edge push-out and point-in-polygon (ours player.js:92-112), plus an anti-tunnel test for thin walls (player.js:114-125).

**Adapter: `car-collision.js`, about 120-150 lines.** It implements the `G.collision` surface vehicles actually use:

- **`resolveCircle(q, r, { y, height })` returns `{ hit, nx, nz, tag, depth }` and mutates `q`.**
  - Reuse our `collide()` logic (player.js:93-108): for each record from `buildingIndex.at` and `obstacleIndex.at` at the four corners, skip it if `y > b.top - 0.2 || y + height < b.base - 2`, find the closest edge point, and push out (or out through the nearest edge if inside). Return the push direction as the normal and the depth.
  - Tag `'building'` or `'barrier'`.
  - Run 2 iterations, like theirs (collision.js:105).
  - Avoid allocations: `near()` in player.js:92 builds a Set and an array on every call, and `closest()` returns an array. At 3 circles × 2 passes × 2 steps per frame that is about 12 calls, still fine, but use a stamp-based candidate list (as collision.js:50-60 does).
- **Thin walls (court fences).** At 80 m/s a step is 0.68 m and the circle radius is about 0.95 m, so a fence cannot be crossed inside one step. Even so, keep the crossing test from player.js:117-120 and use the previous step's circle centre as `lastSafe`.
- **Car boxes.** `addBox`, `remove`, `addTarget` and `removeTarget` keep a small list of oriented car boxes for parked cars (vehicle.js:51-55). Expose them through `obstacleIndex.at` so the walking player also bumps into cars. One way: return `{ rings: [carCorners], top, base }`, computed from `updateBox()` (vehicle.js:61-66).
- **Trees have no collision**, for the walker or anything else. A car would drive through them. If we want collisions, add tree trunks per tile (`trees_lidar` positions, docs/town-streaming-implementation-plan.md:247) as circles in a per-tile Grid. Landmark props (lamps, signals) also have no colliders.

### 3.4 Tile streaming: driving into unloaded tiles

How it works now:

- Tiles are 1 km (town-world.js:51). `plan()` builds tiles within `tier.load` (desktop 1000 m, phone 650 m) and keeps them to `tier.keep` (1200 m / 850 m) (town-world.js:57-60, 360-385).
- Build work is pumped `tier.budget` ms a frame: 5 desktop, 3 phone (town-world.js:526-527).
- The walker's `canMove` refuses positions outside the town boundary or in an unbuilt tile and snaps back to `lastSafe` (town-world.js:454; ours player.js:110).

**Rates.** An older walk test (scratchpad s3-runtime/walk-phone.txt) logged 0.2-0.46 s of CPU per tile, with one at 2.3 s. Tiles have grown since (landmarks, assessor styles, LiDAR trees), so assume 0.4-1 s of CPU on desktop and 1.5-4 s on a real phone. At 3-5 ms a frame that is about 1.5-3 s per tile on desktop and 8-20 s on a phone. Driving straight, each kilometre needs about 2-3 new tiles (a row of the window).

| Speed | Seconds per km | Desktop | Phone |
|---|---|---|---|
| 30 m/s (108 km/h) | 33 | keeps up | marginal |
| 49.5 m/s (sedan `vtop`, 178 km/h) | 20 | marginal | falls behind |
| 88 m/s (supercar `vtop`) | 11 | falls behind | falls behind |

Proposed handling:

1. **Unbuilt tiles and the boundary as solid walls**, not a snap-back. In the adapter, if the circle overlaps a tile rectangle that is not built, return a box hit against that 1 km axis-aligned rectangle (their box math, collision.js:110-122) with tag `'barrier'`. That gives a proper bounce and scrape instead of teleporting to `lastSafe`. For the municipal boundary polygon, treat its ring as an inside-out footprint (closest edge, push inward).
2. **Look ahead.** While driving, call `plan(x + vx*T, z + vz*T)` with T of about 8-15 s, or plan around both the car and its projected point. Raise `tier.load` while in a car.
3. **Bigger build budget when needed.** For example 6-8 ms on desktop and 4-5 ms on phone while the next tile ahead is not built and speed is over 20 m/s. Grass, litter and minimap steps can be deferred while driving (`grassSteps` is already `lazy`).
4. **Cap speeds for the town.** Their `vtop` values (sedan 49.5 m/s, supercar 88 m/s, physics.js:32) are city-arcade numbers. Something like 35-40 m/s for everyday cars and 55 m/s for the hero car fits our streaming, and our streets.
5. **A soft cue near unbuilt tiles,** such as fog or a "road ahead loading" toast, before the wall.
6. **The ring past the town line** (town-ring.js) has no collision (TOWN-EXPANSION-PLAN.md:296). The boundary wall keeps cars out of it.

### 3.5 Phone touch controls

Ours (touch.js):

- The left half is a floating stick giving `setMove(x, y)` and a sprint past the rim (touch.js:43-65).
- The right half drags to look, and two fingers pinch (touch.js:67-70).
- Buttons act on press only (touch.js:82-88). The bike button sends `weha:bike` and player.js answers with `weha:riding` (touch.js:87-89, player.js:59, 88).

**Drive layout, about 40-60 lines in touch.js:**

- **Stick.** x steers and y works the pedals.
  - Use their mapping: below 1.5 m/s pulling back reverses, otherwise it brakes (their player.js:283-284). Our bike's pull-back test is player.js:163.
  - Steer with `-sign(x)*|x|^1.5` (their player.js:294) through the speed-dependent key rate (player.js:295-304).
  - Set `controls.analog = true` so a half push gives half grip-limited throttle (physics.js:67-71).
- **Buttons.** Jump becomes a **Handbrake** that must be held: this needs pointerup handling, because buttons are press-only today. Bike becomes a **Car** button (enter or exit, sending a `weha:car` event). Optionally add a horn.
- **Look.** Dragging on the right drives their orbit offset (`p.orbit`), which recentres on its own after 1 s (chasecam.js:84-93).
- **Optional tilt steering on the same phone.** `phone/tilt.js` is 87 lines of pure code with no dependencies (gravity from beta and gamma, side detection, dead zone, self-levelling, full lock at 17-34°).
  - Feed it from `deviceorientation`.
  - On iOS, call `DeviceOrientationEvent.requestPermission()` from a tap (it needs HTTPS; our host is HTTPS).
  - Use `-tilt.read(now)` as the steer with a 14 locks/s slew (their player.js:301-303).
- **Phone as a remote controller** (QR, Socket.IO relay, phone/*.js, link.js): **not compatible with static hosting**, because tools/phone-server.js is a Vite plugin with a Node HTTPS server. Leave it out.

### 3.6 Camera, avatar and shadows

- **Camera.** chasecam.js (116 lines) only depends on `angleDelta` (chasecam.js:20). It reads `v.heading`, `v.speed`, `v.vel` and `v.dims`, and returns `{ yaw, dist, camY, fov, pivotY, look point, shake }`. Their use is player.js:396-420. Keep our own camera pull-in (march along the view ray, ours player.js:259) in place of `placeOutside` and camcol.
  - Note the `camY` spring (`wH 7.5`, `zH 0.6`, chasecam.js:32, 99). On long grades it lags about `2ζ/ω × vy` ≈ 0.5 m at 3 m/s of climb. That is acceptable; stiffen it if it looks floaty.
- **Avatar.** While driving, hide the figure or pose it seated. Our avatar.js has bike mount and dismount clips but no sitting clip. Their door choreography is not portable (2.3).
- **Shadows.**
  - The player's fine character map is 6 × 4.5 m of light space around the feet, redrawn every frame (ours shadows.js:16-19, 118). A 4.8 m car fits only barely, so widen it while driving (for example 9 × 6 m, with texels about 1.5 cm instead of 1 cm) and add the car's group to `dynamic`.
  - The sun map is static between steps (shadows.js:5-15), so moving cars must not be casters in it, or they leave stale shadows. Other or parked cars can use their contact-shadow blob (vehicle.js:75-76; index.js:148-166).

---

## 4. Performance (budget: about 6 ms desktop, 4-5 ms phone)

Current baseline from TOWN-EXPANSION-PLAN.md: town spawn is 6.4-6.5 ms on desktop and 4.0-4.2 ms on phone, with 67-110 draw calls. There is little headroom.

| Item | Their default | Cost (measured or estimated) | For us |
|---|---|---|---|
| Physics (`stepVehicle`) | 120 Hz fixed | **1.1 µs per step measured**: about 2 µs a frame per car | Free. |
| World collision per car | 3 circles × 2 passes × 2 steps | Estimated 20-100 µs with our polygon edges (16 m cells, tens of edges each) | Free if allocation-free. |
| Car-against-car | O(n²) pairs, 3×3 circles | Trivial for a few cars | Free. |
| Driven car meshes (near) | About 26 material meshes, 4 wheels × 2-3, sprites, blob: **about 40 draw calls**, `MeshPhysicalMaterial` with clearcoat and the wet-bead shader, plus shadow casting; 53-65k triangles | Estimated 1-2+ ms on phone GPU, plus 5-8 new shader programs (compile hitches of hundreds of ms on phones) | **Too expensive. Rebuild** (5.2). |
| Middle model (past 44 m) | One mesh with about 15 material groups (still 15 draws), 14k triangles | Moderate | Merge to one vertex-coloured mesh. |
| Reflection probe (probe.js) | Cube camera re-renders the scene, one face every other frame, plus PMREM | Several ms when it updates | **Skip.** It also needs `R.kind === 'full'` (probe.js:16), so it no-ops without their renderer. |
| Lamp lights (`G.render.addLight`) | Pooled spot and point lights | Their pooled lights | Skipped automatically (vehicle.js:126 returns without `G.render.addLight`). Golden hour means headlights stay off anyway. |
| Glare sprites | 2-4 additive sprites per car | Small | Keep or drop. |
| Model build (`sys.model`) | hi + mid + lo + 4 merges per type | 33-103 ms for hi alone in Node; about 100-200 ms per type total on desktop, 0.3-0.8 s on phone | Build behind the loading screen, or as generator steps in the tile pump; build only the types in use. |
| Instanced parked cars | 3 InstancedMeshes per type (about 11 material groups each) + AO | Per type, about 33 draw calls when all three levels show | Later; use one vertex-coloured material, so 1 draw per level. |
| `heightAt` | 4 per frame + 2 per step | Microseconds | Free. |
| Audio | 1 engine + 1 tyre graph per nearby car, convolver reverb | Mostly the audio thread; main thread is a few `setTargetAtTime` calls. Pre-rendering the buffers takes tens to a few hundred ms (`prewarmJobs`). | Fine; prewarm during load. Limit to the player's car plus 2-3 others on phone. |
| Streaming at speed | 3-5 ms pump budget | Already spent inside the budget | Lookahead and bigger budget only while the next tile ahead is missing (3.4). |

**Target for our port:** the driven car costs at most 3-5 draw calls (body, glass, wheels instanced or merged, lamp emissive band) with our `solidMaterial` (look.js:141-170). Use 14-17k triangles (lvl 1) on phone and up to 53k (lvl 2) on desktop. Expect under 0.3 ms GPU on phone and under 0.2 ms CPU. That fits inside run-to-run noise against the 4-5 ms phone budget. Confirm on the bench, as every stage is.

---

## 5. Port plan

### 5.1 Copy as is (only the `'three'` import, already mapped)

| File (gta-ref) | Lines / size | Destination | Notes |
|---|---|---|---|
| src/vehicles/body.js | 509 / 34 KB | src/vehicles/body.js | Procedural loft and `Geo`. Runs on r170. |
| src/vehicles/details.js | 415 / 30 KB | src/vehicles/details.js | `buildCar` and `buildWheel`. |
| src/vehicles/supercar.js | 407 / 38 KB | src/vehicles/supercar.js | Hero car. Drop supercar_v2.js and specs_v2.js (alternative design, 45 KB). |
| src/vehicles/specs.js | 108 / 9 KB | src/vehicles/specs.js | Maybe retune `mass`, `vtop` and `pw`, and the colours to our palette (fall: no "taxi yellow" or "police white" unless we want them). |
| src/vehicles/physics.js | 201 / 14 KB | src/vehicles/physics.js | As is, plus a small patch: slope gravity (about 5 lines), and `sys.bounds = null`. |
| src/game/chasecam.js | 116 / 7 KB | src/chasecam.js | Plus `angleDelta` (one line from core/util.js:59). |
| phone/tilt.js | 87 / 6 KB | src/tilt.js | Optional tilt steering. |
| src/audio/dsp.js, oneshots.js, loops.js | 963 / 58 KB | src/audio/ | Synthesized engine, tyres, crash, skid, doors. |
| src/audio/engine.js | 295 / 17 KB | src/audio/engine.js | Stub or drop the `Music` import (engine.js:8, 128). |

### 5.2 Adapt

| File | Size now, then after | What changes |
|---|---|---|
| src/vehicles/vehicle.js | 352 lines, to about 220 | Drop meshy (vehicle.js:7, 75, 178, 261, 331) and the light handles, or keep them inert. Fix `pos.y` (vehicle.js:302) and bump detection (298, 301). `groundY = heightAt`. Our material mapping in `buildParts`. Keep doors (`setDoor`) for a simple swing. |
| src/vehicles/index.js | 311 lines, to about 120 | Keep `model()` (lvl 1 and 2 only on phone), `spawn`, `remove`, the fixed-step `update` and `collidePair`. Drop probe, meshy and rare-car swaps. Defer instanced parked batches to a later stage. Accept `{ scene, camera, heightAt, collision, events }` in place of full `G`. |
| src/vehicles/crash.js | 114 lines, small edits | Optional. Needs `G.events` and `G.time.frame`. Its scuff material is a `MeshStandardMaterial`; swap it to a flat decal in our style. |
| audio/index.js, car section only (lines 122-240) | to about 120 lines, new src/car-audio.js | Engine and tyre loops for the player's car and the nearest 2-3, `engineRate` gears, skid and crash on `vehicle_hit`, unlock on first gesture. |
| ours src/player.js | +about 150-200 lines | A `driving` mode beside walk, ride and fly: enter and exit (key F or B; touch Car button), keyboard and stick mapping from their player.js:262-316, chasecam, and our camera march. The avatar is hidden or seated. |
| ours src/touch.js | +about 40-60 lines | Drive layout: stick to steer and pedals, a held Handbrake button, a Car button, optional tilt with the iOS permission prompt. |
| ours src/town-world.js | +about 30-50 lines | Create vehicles, call `update(dt)` before `player.update`, add the car to shadow `dynamic`, lookahead `plan()` and a larger pump budget at speed, spawn one car near the Center spawn. |
| ours src/shadows.js | +about 5 lines | Widen the character map while driving. |

### 5.3 Rewrite (new code, using theirs only as reference)

| New file | About how big | Replaces | Why |
|---|---|---|---|
| src/vehicles/car-collision.js | 120-150 lines | core/collision.js (192 lines) | Our polygon footprints, walls, unbuilt-tile rectangles and boundary, behind their `resolveCircle` contract. Car boxes go into the walker's obstacles. |
| src/vehicles/car-look.js | 80-120 lines | materials.js (333 lines) | Our art direction is flat colour with two-tone light, not wet clearcoat (DESIGN.md "Art direction"). Merge each level into one geometry with a vertex colour per slot (paint, trim, glass, lamp; adapt `mergeCar`, index.js:27-56, which already merges by slot), drawn with look.js `solidMaterial()` plus one glass material. Brake and reverse lamps can be a second small emissive mesh or a vertex-attribute mask. Plates and decals are tiny canvas atlases with our own text. |
| Door and seat sequence (in player.js or car-enter.js) | about 60 lines | doors.js (367 lines) | Their version is tied to their character IK and mocap (doors.js:22). Ours: walk to `v.doorPos('L')`, swing the door with `v.setDoor`, fade or seat the avatar, close; about 1-1.5 s. |
| No port | | probe.js, meshy.js, camcol.js, input.js, phone/link.js, tools/phone-server.js, phone/*, showcase.js, drivetest.js | Too expensive, no assets, axis-aligned only, or needs a server. drivetest.js (96 lines) is a useful reference for a `?drivetest` bench page. |

### 5.4 Order of work, each step benched (desktop and phone screenshots, no console errors)

1. **Headless check (done here).** Copy body, details, supercar, specs and physics into src/vehicles. Node build and physics runs pass on r170.
2. **One static car in our style.** car-look.js merge and solidMaterial. Spawn a parked sedan at the Center spawn. Bench draw calls and triangles: target at most 5 calls, and no new shader programs beyond look.js's.
3. **Driving on keyboard.** Trimmed index.js, vehicle.js, car-collision.js (buildings, pools and fences), heading = yaw + π, chasecam, our camera march, and enter or exit without animation.
4. **Ground.** `heightAt` groundY, the `pos.y` and bump fixes, slope gravity, the wheel-height pitch and roll that exist already. Test on the steepest town streets (Mountain Rd ridge, Fern St).
5. **Streaming.** Barrier rectangles for unbuilt tiles and the boundary wall, lookahead `plan()`, budget boost, speed caps. Run the walk test as a drive at 30 m/s and 45 m/s on desktop and phone, and record the worst frame times.
6. **Phone.** touch.js drive layout and held handbrake; optional tilt.js.
7. **Feel.** Door swing and avatar seat, crash.js feedback, shadow map widening, brake and reverse lamps.
8. **Sound.** car-audio.js with the synthesized engine, tyres, skid, crash and doors.
9. **Later, other parts of the GTA pivot:** instanced parked cars (lvl 0 and 1, one material, filled from parking-lot data), traffic (their game/traffic.js, 433 lines, not covered here), police and wanted level.

**Rough total:** about 3,100 lines copied as is (about 1,840 for cars, physics, camera and tilt, plus about 1,260 for audio), and about 700-900 lines adapted or new.
