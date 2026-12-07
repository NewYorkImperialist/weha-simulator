# GTA: Blue Back — traffic, pedestrians and navigation port study

Research only; nothing in either repo was changed. Paths: `gta-ref/` = /Users/jaydenlin/dev/web/weha-simulator/gta-ref,
ours = /Users/jaydenlin/dev/web/weha-simulator. Scratch scripts used for the numbers below:
/private/tmp/claude-501/s/294307379169/scratchpad/gta-port/topo.py, graph.py, bench/bench.mjs.

## Bottom line

- Their traffic, peds and nav all assume a **Manhattan grid**: every street is an axis-aligned line (`axis: 'x'|'z'`,
  centre `c`, lane offsets), and junctions are the cross product of x and z streets. Nothing is derived from OSM at
  runtime. The road graph is hand-authored level data. West Hartford is curved and irregular, so the data model and
  the geometry code must be **rewritten**. The *behaviours* port well: car following, signal obedience, left-turn
  yielding, deadlock breaking, yielding to sirens, on-rails cars handed to physics when hit, spawn/despawn out of sight,
  ped crosswalk waiting, fleeing, groups, tiered update rates and the far-crowd batch.
- Our tiles hold enough to build a drivable graph only with geometric repair, and some facts are lost. Road
  polylines are Douglas-Peucker simplified at 0.5 m with no OSM node ids, so junction vertices on straight
  through-streets disappear. Ramps (`*_link`) are dropped entirely. Oneway is kept only as `oneway=yes` on *named*
  roads. There are no bridge/layer, maxspeed, turn:lanes or turn-restriction data. The exporter should be fixed before
  building the graph.
- The car graph is small. Store it **once for the whole town** (about 400 KB raw, about 120 KB gzip), not per tile.
  Stream only the *agents* and the *ped network* with the existing 1 km tile window.
- Their character stack does **not** fit a phone frame that already uses about 4–5 ms. It loads about 21 MB of ped/cop
  GLBs at startup, draws one skinned mesh per near ped, runs procedural IK on 52-bone rigs, and gives each driven car
  its own multi-material meshes and spotlights. Fallback: one-draw-call instanced peds (baked or vertex-texture
  animation of our own rigid-skinned figure, or a few CC0 MakeHuman variants loaded lazily) and instanced low-poly
  traffic cars with no lights.

---

## 1. How their traffic and pedestrians work

### 1.1 Road data model (hand-authored grid)

- Streets are records `{id, axis:'x'|'z', c, half, sidewalk, from, to, lanes:[offsets], parking, major, oneway, highway}`
  (`gta-ref/src/data/levels/times_square.js:35-44`; downtown's conventions `gta-ref/src/data/levels/downtown.js:4-30`).
  `oneway` is ±1 along the axis (times_square.js:35).
- The city joins districts on one grid. Avenues are made by `ave()`, and intersections are generated for **every**
  (z-street × x-street) pair with `signals: true` (`gta-ref/src/data/city.js:58-80`). Positions are OSM centre lines
  rotated into the grid frame, but they are typed in as constants (city.js:16-17, times_square.js:11-18; the measuring
  tool `tools/westside.mjs` is not in the clone).
- Times Square's diagonal Broadway is closed to cars *so that* "the grid-based traffic, police and nav code run
  unchanged" (times_square.js:14-18). This shows how deep the grid assumption goes.
- `gta-ref/src/game/nav.js:4-56` `buildNav(level)`: nodes = all x/z street crossings, edges = neighbours along each
  street, `route()` = O(n²) Dijkstra over a Set ("the graph is tiny", nav.js:22-33), `lanePoint()` = right-hand offset
  1.65/1.75 m (nav.js:37-44), plus sidewalk loops around axis-aligned blocks (nav.js:46-54). Only police use it
  (`gta-ref/src/game/police.js:69-79,167`).

### 1.2 Traffic (`gta-ref/src/game/traffic.js`, 433 lines, 28.5 KB)

- **Lanes**: one lane object per `street.lanes` offset. Each has `ax`, `dir`, lateral position `lat`, heading,
  start/end, `vmax` (14 / 11.5 / 9.5 m/s highway/major/minor), dead-end flags and its sorted list of intersections
  (traffic.js:36-60). One-way kerb/centre lanes are re-chosen (traffic.js:56-59).
- **Intersections and turns**: at 55 m before the stop bar a car picks S/R/L. Probabilities depend on lane position
  (kerb lane turns right, centre lane turns left), cross-street class and T-junctions (traffic.js:134-147). The turn
  path is a quadratic Bézier with radius 5.5 m (right) or 8.5 m (left) between **perpendicular** lanes
  (traffic.js:149-157, 222-231). The stop bar sits 5.35 m + 0.7 m behind the cross street's kerb (traffic.js:20).
- **Signals**: `sigState(it, ax)` reads the street module's signal for that axis (traffic.js:62-65). Red holds the
  car. Amber holds it only if it can stop (`dStop > v²/7`). A left turn waits for oncoming traffic, up to 9 s
  (traffic.js:240-246, 159-172; facing left turns go in id order, traffic.js:167-168).
- **Signal controller** (`gta-ref/src/world/street/signals.js`): fixed plan 20 s G, 3.5 A, 2 all-red, 19 G, 3.5 A,
  2 all-red; 8 s ped clearance (signals.js:10-13). State per *axis* EW/NS (`stateFor(axis)`, signals.js:42-47). Offsets
  make a rough green wave (signals.js:48-49). Each frame `(time + offset) % CYCLE` gives the state, and lens colours are
  written into one vertex-colour attribute (signals.js:265-276).
- **Following**: scan all movers in a forward cone and all people on the road. Target speed is
  `min(√(vl² + 5(gap−2.2)), (gap−2.2)/0.8)` (traffic.js:270-293). `stopSpeed(d)` is the braking profile (traffic.js:23).
  A deadlock across a junction is broken by letting one car "ghost" through for 2.5 s (traffic.js:294-295).
- **Yielding**: sirens within 55 m, or the player's car closing fast, make the car pull toward the kerb and slow
  (traffic.js:180-191, 219-220, 262-268).
- **Motion**: pure-pursuit steering at a look-ahead point (traffic.js:301-303). The car is moved **on rails**, not by
  physics: "seventeen simulated cars cost 1.4 ms a frame in collision tests alone" (traffic.js:10-13). The vehicle is
  marked `parked` (solid, not simulated) (traffic.js:77). When struck it is handed to the physics with its velocity
  (traffic.js:201-211, 410). It is released when the player takes it (traffic.js:193-200, 408).
- **Spawning/despawning**: the opening scene is a scripted list (traffic.js:109-131). Edge arrivals come at the road
  closures (traffic.js:341-361). In `roam` mode, cars join a lane 90–250 m from the player where the camera can't see
  them (traffic.js:363-385). A car leaves when it is more than 330 m away and out of sight, one per 30 frames
  (traffic.js:422-427). Wrecks are cleared unseen after 12 s (traffic.js:415-421). Visibility is a distance, a cone and
  a `collision.lineOfSight` ray over roof height (traffic.js:87-107). Population: 15 by default, 22 on Times Square,
  24 on the city map (traffic.js:29; times_square.js:364; city.js:155-156).
- **LOD**: hi/lo car model swap beyond 15 m (traffic.js:22, 317-319). Lamp sub-meshes are culled by facing
  (traffic.js:320-330). Spotlight reach is cut for cars not facing the camera (traffic.js:331-335). The whole car is
  hidden beyond 135 m (traffic.js:33, 336-337). Each driven car owns its meshes with up to about 29 material slots
  (`gta-ref/src/vehicles/index.js:22` DYN_SLOTS). Parked cars are instanced (vehicles/index.js:3-4, 114-155).
- **Cost**: O(cars × (movers + people)) per frame, a few hundred distance checks. This is trivial on the CPU. The real
  cost is rendering the cars.

### 1.3 Pedestrians (`gta-ref/src/game/peds.js`, 290 lines, 22 KB)

- **Where people walk**: "lines". Each is an axis-aligned (optionally slanted, `k`) sidewalk centre line with a width
  `w`, a range and the cross streets it crosses (peds.js:26-45; level layout times_square.js:296-360).
- **Kinds of walker**: walkers, pairs, groups of 2–4 that keep the leader's pace (peds.js:69-91, 249-253), and
  standers with poses look/photo/sit (peds.js:78-85). Times Square holds about 420 (times_square.js:308). The city adds
  a 120-person **pool** that is relocated ahead of the camera, out of sight, when it falls more than 260 m behind
  (city.js:126-151; peds.js:179-202, 214-221).
- **Crossings**: at the kerb a ped waits for `walkEW/walkNS` from the signal, or for passing sirens. A ped caught in
  the road when the signal changes hurries (peds.js:254-263). Shop-door pauses: peds.js:243-248.
- **Reactions**: gunshots within 55 m make peds flee (peds.js:165-175). Melee hits scatter peds nearby (157-164). Cars
  faster than 4.5 m/s run peds over (peds.js:224, 280-286). The driver is pulled out of a car-jacked car (peds.js:205-210).
- **Update LOD**: every 16 frames each ped picks a tier: within 40 m step every frame, within 100 m every 2nd frame,
  beyond that every 4th, with the accumulated dt (peds.js:232-237). Building collision is tested only every
  `tier*3` frames (peds.js:270-273).

### 1.4 Characters, crowd and animation

- **Models** (`gta-ref/src/characters/ps2.js:1-36`): MakeHuman base mesh (CC0) fitted, dressed, decimated and painted
  in Blender. The Blender scripts (`tools/blender/`) are **not in the clone** (only `tools/phone-server.js`), so new
  variants can't be regenerated. Files in `public/assets/characters/`:
  - 76 peds, `ped0..75.glb`, 240–281 KB each, 1,659–1,952 tris, 256 px painted atlas (manifest.json): **19 MB**.
  - 5 cops: **1.3 MB**. `kofi.glb` 0.69 MB, `robber.glb` 0.52 MB.
  - Hero `hero/kofi.glb` 2.2 MB plus about 4.4 MB of textures, LODs of 31.7k / 7.4k / 2.7k tris (hero/hero.json).
  - Licence: CC0 1.0 for all of these (`public/assets/characters/_credits.json`; CREDITS.md inventory: 22.1 MB + 6.4 MB).
  - `loadPs2()` fetches **every** key in the manifest at startup (ps2.js:17-23).
- **Rig**: one shared bone layout of 22 body bones plus 30 finger bones = **52 bones** (rig.js:6-18; fingers.js:38-41).
  GLB skin indices are remapped onto it (ps2.js:30-34). Ped fingers are baked once (index.js:58-60).
- **Animation** (`gta-ref/src/characters/anim.js`, 670 lines, 60 KB): fully procedural, rebuilt from rest pose every
  call. It covers gait with two-bone leg IK and foot locking, contrapposto idle, aiming, guard, carry, sit, die,
  flinch and umbrella (anim.js:1-2, 76-130). Only the lead uses motion capture: CMU clips retargeted into
  `mocap/clips.json`, 205 KB (anim.js:10-12, 98). The CMU terms allow commercial inclusion but no resale of the data,
  and ask for an acknowledgement (CREDITS.md "Motion capture"). Peds don't need the mocap clips.
  - **Measured**: animate + matrixWorld + skeleton.update on a ped costs **15 µs** per call on this Mac (node, three
    r170, 40 walking peds × 600 frames; animate alone 7.7 µs; bench/bench.mjs). On a phone expect roughly 2–4×.
- **Ped LOD** (`gta-ref/src/characters/index.js:27-31, 215-262`):
  - Within 46 m (hysteresis 41 m): skinned mesh, one draw call each (index.js:106). Cast shadow within 22 m, mirror
    within 26 m. Re-posed every 1/2/3 frames by distance, and every 2–4 frames when standing still.
  - 46–250 m: an instance in the **far crowd**. That is one `THREE.BatchedMesh` (max 640 instances) holding 10 baked
    poses per variant (8 walk frames, stand, sit). Each pose is CPU-skinned once and vertex-clustered to a few hundred
    tris. One variant is baked per frame on first use, and the mesh stays out of shadows and the mirror
    (`gta-ref/src/characters/crowd.js:1-86`).
  - Off-frustum peds are not posed (index.js:229-243).
  - This far crowd is the most reusable piece. r170 (our vendor build) has `BatchedMesh.addInstance`,
    `setGeometryIdAt` and `perObjectFrustumCulled`.

### 1.5 Street dressing (`gta-ref/src/world/street/*`)

All of it is grid-derived: `layout.js` finds each block's four bounding streets by exact `c ± half ± sidewalk` matches
(layout.js:17-29). `markings.js` paints lane dashes, stop bars and continental crosswalks from that layout.
`signals.js` places mast arms per corner. None of it can be fed West Hartford geometry. Our own `src/streets.js` and
`src/roads.js` already do the equivalent from OSM (see 2.1). Only the signal **state machine** (signals.js:10-13,
265-276) and the lamp-colour attribute trick are worth taking.

---

## 2. Can we build an equivalent lane graph for all of West Hartford?

**Yes, but it should come from a better export, not from the current tiles.**

### 2.1 What our tiles hold now

Per tile, `data/tiles/weha-town/x*_z*.json`:
- `paths`: `{k:'road'|'path'|'steps', w, n?, p:[x,z,…]}`. `w` is the OSM `width` or a class default
  (`tools/fetch_campus.py:113-115, 302-310`).
- `streets.roads`: named car roads `{n, k: highway class, l?: lanes, o?: 1, p}` (`tools/fetch_streets.py:29, 40, 78-85`).
- `streets.nodes`: crossing, signals (183 town-wide), stop (439), walk_yes/walk_no (about 43.7k, from
  `tools/town_sidewalks.py`), lamp, bus_stop and so on.
- `streets.signals_dir`, `streets.crossings` (footway=crossing ways), `streets.sidewalks` (2,522 ways, 348 km).

Totals, measured from data/weha-town.json and the tiles:
- 643 km of `road` paths: 402 km carriageway plus 240 km of `w 4.5` service/driveway/aisle.
- Path ways: 5,872 paths, 5,297 roads, 51 steps.
- 1,913 `streets.roads` pieces. 285 have `l`, and 259 have `o`.

Topology test (topo.py, on the unclipped `data/weha-town.json`):
- 4,576 road ways, 9,152 endpoints.
  - 5,175 meet another way at a shared vertex.
  - **2,412 touch another road only mid-segment**: the T-junction vertex was simplified away (`simplify_line(pts,
    0.5)`, fetch_campus.py:305).
  - 1,565 are dead ends (cul-de-sacs, driveways, tile-free ends).
- **1,470 proper X-crossings with no shared vertex**. Most are 4-way junctions whose node was simplified away. Some
  (about 45 involve a 12/14 m road) are I-84 / US-44 overpasses. Without bridge/layer tags these two cases look the
  same.

### 2.2 What is missing

| Needed for a lane graph | Status in our data | Where it is lost |
|---|---|---|
| Junction topology (shared OSM node ids) | lost: no node ids, and interior junction vertices are simplified away | fetch_campus.py:305 (DP 0.5 m), `flat()` drops ids; export_town_tiles.py:170 clips again |
| Ramps `motorway_link`, `trunk_link`, `primary_link`… | **dropped**: not in `ROAD_W`, so `continue` | fetch_campus.py:113-115, 304 |
| Highway class on every road | only on *named* roads in `streets.roads`, and that list excludes motorway/trunk (Albany Ave US-44 and I-84 are missing) | fetch_streets.py:29, 40 (`["name"]` filter) |
| `oneway` | only `yes` → `o:1`, named roads only. `-1`, `reversible`, `junction=roundabout/circular` (implied oneway) and unnamed one-way ramps/aisles are lost | fetch_streets.py:84 |
| `lanes`, `lanes:forward/backward`, `turn:lanes*` | only total `lanes` (first value) on 285 named pieces | fetch_streets.py:82 |
| `maxspeed` | not kept | — |
| `bridge`, `tunnel`, `layer` | not kept (needed to avoid joining overpasses, and for deck heights: the DEM is bare earth) | fetch_campus.py:302-310 |
| `access`, `motor_vehicle`, `service=driveway/parking_aisle/alley/drive-through` | not kept: all 4.5 m roads look alike | fetch_campus.py:306-308 |
| Junction control: traffic_signals (+direction), stop (+direction/`stop=all`), give_way, mini_roundabout, crossing=traffic_signals | signals/stop/crossing positions kept as bare points. Direction kept for signals only; give_way and mini_roundabout not queried | fetch_streets.py:36-41, 65-71 |
| Turn restrictions (`type=restriction` relations: from/via/to) | not queried | — |
| Ped network | good: sidewalk ways, crossings, footway/path paths, walk_yes/walk_no sides (the same data the renderer uses to draw walks) | already in tiles |

### 2.3 What the exporter would need to keep

Add a dedicated nav export rather than overloading the render data:

1. **`tools/fetch_nav.py`** (new, about 250 lines; same `Proj`/`http` as fetch_streets.py). One Overpass query over
   the town bbox:
   - `way["highway"~"^(motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|unclassified|residential|living_street|service)$"]`,
     named or not;
   - `node["highway"~"^(traffic_signals|stop|give_way|mini_roundabout|turning_circle)$"]`, plus
     `crossing=traffic_signals`;
   - `relation["type"="restriction"]`;
   - `out body; >; out skel qt;`.
   - Keep **node ids** and **do not simplify** vertices that are shared by two or more car ways or that carry a
     control tag. Simplify the rest at 0.5 m.
   - Keep tags: highway, name, ref, oneway (normalised to +1/−1/0, roundabout ⇒ +1), lanes, lanes:forward/backward,
     turn:lanes*, maxspeed (parse mph), bridge/tunnel/layer, access/motor_vehicle, service, junction, width.
2. **`tools/build_nav.py`** (new, about 400 lines): OSM → directed graph.
   - Split ways at shared nodes into edges.
   - Drop `service=driveway|parking_aisle` and private access, but keep named service roads and alleys.
   - Lanes per direction:
     - from `lanes:forward/backward`;
     - else `lanes` split (one-way: all lanes forward);
     - else by class: 1 per direction, motorway 2–3.
     - Lane centres must line up with what `roads.js laneMarkings` paints: edge line at `hw − 0.45` (or `hw − 2.3`
       downtown, where there is parking) (src/roads.js:567-578).
   - Speed: from `maxspeed`, else by class (25 mph residential, 30–35 arterials, 55–65 motorway).
   - Junction control: signal when there is a `traffic_signals` node within 25 m (cluster the same way
     src/streets.js:204-208 does, so the drawn poles and the logic agree); else stop/yield from the nodes; else
     uncontrolled with priority by class.
   - Signal phase groups: pair legs by opposite bearing (dot < −0.82, as streets.js:234 already does for legs).
   - Movements per junction: (in-lane → out-lane) with a turn type from the bearing change, filtered by restrictions
     and by `turn:lanes`.
   - Output **`data/tiles/weha-town/nav.json`** (see 3.1).
3. **Keep the render export as is.** Optionally add `bridge` to `paths` so roads.js can skip curbs and terrain
   blending on overpasses. Grade separation for I-84 also needs deck heights (layer plus a ramp profile), since
   `heightAt` is a bare-earth DEM.

Size estimate (graph.py): the vertex-shared graph without repair already has 1,924 nodes, 2,044 edges and 9.2k polyline
vertices. With T/X repair and ramps, expect about 4–5k junctions and 6–7k edges: **about 400 KB raw, about 120 KB
gzip** for the whole town. Lane-level connectors (about 30k) are cheaper to compute at runtime per junction near the
player than to ship.

---

## 3. How to stream it with our tiles

Today `src/town-world.js` keeps a 1 km tile window: desktop loads to 1000 m and keeps to 1200 m; phone loads to 650 m
and keeps to 850 m (town-world.js:57-60). Tiles are built by a generator pumped at 3–5 ms a frame (`buildTile`,
town-world.js:231), then attached and detached (town-world.js:328, 344). There is one global `heightAt` lattice
(town-world.js:90).

1. **Car graph: global, not streamed.** Fetch `nav.json` (about 120 KB gzip) *after* Play, alongside the deferred
   tiles. Build a 50 m uniform grid of edge segments for nearest-lane queries (the same pattern as `roadIndex` in
   src/streets.js:33-76 and `chainIndex` in src/roads.js:96). A global graph also gives police routing (A* with a
   binary heap, replacing nav.js's O(n²) Dijkstra), GPS, minimap routes and mission pathing anywhere in town.
2. **Traffic agents: a bubble around the player, gated by built tiles.**
   - Simulate within 250 m on phone and 350 m on desktop.
   - Spawn on edges 90–250 m away that are out of view (traffic.js:367-385 logic), and only where
     `tiles.get(idFor(x,z)).built`, so cars never drive over missing buildings or ground.
   - Despawn when more than 330 m away and unseen (traffic.js:422-427).
   - Our window (650 m or more) always covers the bubble once the title is up.
   - We have no `collision.lineOfSight`. Use the loaded tiles' building `Grid` (src/geom.js) for a 2D ray test at
     about 10 Hz, or only cone plus distance plus a "behind a building footprint" test.
3. **Ped network: per tile, built in `buildTile` as a new `nav` phase after `streets`.**
   - Inputs: the tile's `streets.sidewalks`, `paths k:'path'`, `streets.crossings`, and the rendered default walk
     lines. Those are roads with walk_yes sides, offset `hw + 2.75` (town_sidewalks.py: "walk centre line 2.75 m
     behind the nominal kerb"). Use the same `MARGIN` (40 m) so edges join across seams. Ownership is by segment
     midpoint, and shared boundary points are already guaranteed by export_town_tiles (manifest "ownership").
   - Store the graph on the tile build record `B`. Release it in `detach`. Peds on a tile that is being detached are
     relocated, which is the pool behaviour in peds.js:189-202.
   - For checks, the surface field's G channel (footway distance) and R channel (carriageway distance) are on the GPU
     texture already. `roadAt(sf)` in town-world.js:52-56 shows how to read them on the CPU.
4. **Signals**: controller state is analytic, `(t + offset(junctionId)) % cycle`, so no state is streamed. Lit lenses
   need a small per-cell mesh with a colour attribute. Today `src/streets.js` merges signal heads into static geometry
   on the shared solidMaterial (streets.js:17, 203-258), so the lenses must be split out (signals.js:265-276 pattern).

---

## 4. Will their crowd and character system fit the phone budget (about 4–5 ms/frame)?

**No, not as is.** The phone bench is already at 3.4–5.2 ms in town (docs/TOWN-EXPANSION-PLAN.md log), and
docs/TOOLKIT.md:99 caps "any single addition" at about 0.5 ms.

| Cost | Their system | Phone verdict |
|---|---|---|
| Download | all 76 peds + 5 cops + kofi + robber, about 21 MB, fetched at startup (ps2.js:17-23), plus the 6.6 MB hero | Our whole pre-Play payload is 3.5 MB gzip. Not acceptable. |
| CPU, animation | 15 µs per near-ped update on this Mac (measured), so about 30–60 µs on a phone; 52-bone `skeleton.update` | 15–20 near peds at a 1–3 frame cadence: about 0.2–0.5 ms. Borderline alone. |
| GPU, draw calls | one SkinnedMesh call per near ped (index.js:106), plus a blob, plus a shadow pass within 22 m | Our phone frame is at 67–108 calls; another 20–40 is too many. |
| GPU, far crowd | 1 BatchedMesh call, a few hundred tris per instance (crowd.js) | Fine. Check that iOS Safari has `WEBGL_multi_draw`; without it three falls back to a GL call per instance. |
| Traffic cars | each driven car owns meshes with up to about 29 material slots (vehicles/index.js:22) and spotlights (traffic.js:331-335) | 15–24 cars could add 100+ calls and lights. Not acceptable. |

### Cheaper fallback

- **Peds, phone and default tier**: a **single instanced crowd** for all distances, using vertex-animation textures
  (VAT).
  - Our avatar is a rigid-skinned 17-bone figure with one small ShaderMaterial (src/avatar.js:10-11, 135) and CC0 clip
    tables (src/avatar-clips.js).
  - Bake about 24 frames of walk, 1 idle, 1 sit and a short run cycle into a `[frames × 17 bones]` float texture.
  - Draw one InstancedMesh with per-instance attributes: phase, clip, colour palette (shirt, trousers, skin, hair).
    Because the skinning is rigid, the vertex shader does one bone-matrix fetch per vertex.
  - Lighting comes from look.js, as the avatar's does.
  - Result: **1 draw call and near-zero CPU** for 40–100 peds. It matches the painterly look better than the PS2-style
    atlases.
- **Alternative, GTA-styled peds**: use 6–10 MakeHuman CC0 variants (about 250 KB each, 2–2.5 MB total), loaded lazily
  after Play.
  - Run them through crowd.js-style baking into a BatchedMesh for everything beyond about 15 m.
  - Allow at most 4 skinned near peds on phone (16 on desktop), with a slimmed anim.js (walk, idle, flee, die only)
    and no shadow casting on phone.
- **Traffic cars**: one InstancedMesh per car type and LOD (about 5–8 calls total).
  - Matrices are written by the traffic update; wheel spin and steering only within 20 m (or not at all).
  - No headlamp spotlights at golden hour.
  - Promote a car to a full `Vehicle` only when the player enters it or hits it. This is their `release()`/`crash()`
    hand-off (traffic.js:193-211).
- **Populations**: phone 10–14 cars and 25–40 peds; desktop 20–24 cars and 60–120 peds. Ped density is concentrated
  in the Center/Blue Back and at Bishops Corner, and very thin on residential streets.
- **Expected cost**: traffic plus ped logic about 0.05–0.1 ms CPU. GPU: about 2 crowd calls plus about 6 car calls,
  about 60–90k tris. That should land within the 0.5 ms addition budget; verify with `toolkit.bench()` A/B.

---

## 5. Port plan, file by file

Legend: **copy** = take as is (keep the MIT notice "Copyright (c) 2026 Patrick Sun", gta-ref/LICENSE); **adapt** =
keep the algorithm, change the data plumbing; **rewrite** = new code, using theirs only as reference.

| Their file | Size | Action | Our file | Notes |
|---|---|---|---|---|
| src/game/nav.js | 57 l / 3.3 KB | **rewrite** | src/nav-graph.js (about 300 l) | Global graph from nav.json, a segment grid, A* with a heap. Keep the API `nearestNode/route/lanePoint` so a ported police.js fits. |
| src/game/traffic.js | 433 l / 28.5 KB | **adapt, about 60% rewritten** | src/traffic.js (about 500 l) | Keep the behaviours (choose/oncoming/threatened/release/crash/drive following/pure pursuit/brake lamps/spawn-despawn, traffic.js:23, 134-211, 270-316, 342-385, 415-427). Replace the axis lanes with edge polylines and arc length `s`, the turn Bézier with a general-angle Bézier from tangents, and `G.collision` LOS with a Grid ray. |
| src/game/peds.js | 290 l / 22 KB | **adapt** | src/peds.js (about 350 l) | Replace `lines`/`latAt` with walking on the tile ped graph. Keep crosswalk waiting, flee, groups, run-over, tiers and the pool relocation. Drop the level-scripted opening and the Times-Square-specific bus shelter and shop logic (peds.js:104-131). |
| src/data/city.js, src/data/levels/* | 238 + 454 + 217 l | **don't port** | — | Hand-authored Manhattan data. Our data comes from tiles plus nav.json. Only reuse the idea of populations and taxi zones. |
| src/world/street/signals.js | 279 l / 17.6 KB | **adapt the state machine only** (lines 10-13, 265-276) | src/signals.js (about 120 l) | Phase groups by leg pair instead of EW/NS. Lens colours as a vertex attribute on a new per-cell mesh split out of src/streets.js signal geometry (CT yellow heads stay). |
| src/world/street/layout.js, markings.js, ground.js, lamps.js, ironwork.js, wear.js, signs.js, atlas.js… | about 1,800 l | **don't port** | — | Grid-only. Our roads.js and streets.js already cover these from OSM. |
| src/characters/crowd.js | 86 l / 7.4 KB | **adapt** (if we take MakeHuman), or use as reference for VAT | src/crowd.js (about 150 l) | BatchedMesh pose baking works in r170 as is. With our avatar, swap `bake()` for VAT texture baking. |
| src/characters/index.js | 345 l / 27 KB | **rewrite** (about 150 l) | src/people.js | Spawn/LOD/frustum logic (index.js:215-262) is the useful part. Drop the hero, guns, jacket, fill light and phone prop. |
| src/characters/anim.js | 670 l / 60 KB | **rewrite / slim**, or skip with VAT | — | Depends on weapons_geo, hand, throw_motion and mocap. A ped-only slim (gait plus idle plus die) is about 250 l if we keep skinned near peds. |
| src/characters/rig.js, fingers.js, ps2.js | 34 + 57 + 104 l | **copy** (only if we use the MakeHuman GLBs) | src/people-rig.js | The GLB skin remap needs the exact BONE_INDEX. |
| src/characters/body.js, retro/*, hd.js, hero*.js, lead*.js, sdf.js, head.js, geo.js, guns.js, weapons_geo.js, mocap/* | about 7,000 l | **skip** (the player-character and weapons agents may want some of it) | — | The code-built retro peds (retro/body.js, paint.js) are an option instead of GLBs: 0 MB download, but about 700–1,200 tris each and CPU build time. |
| public/assets/characters/ped*.glb | 19 MB / 76 files, CC0 | **copy a subset** (6–10 files, about 2 MB) | assets/people/ | Note the CC0 source in credits. The Blender pipeline is missing, so we can't make new ones. |
| mocap/clips.json | 205 KB, CMU terms | **skip for peds** | — | Only for a lead; it needs the CMU acknowledgement. |

### Our side, new and changed

| File | Change | Rough size |
|---|---|---|
| tools/fetch_nav.py | new: Overpass nav query, node ids, full tags, restrictions | about 250 l |
| tools/build_nav.py | new: noding, lanes, speeds, controls, phase groups → data/tiles/weha-town/nav.json | about 400 l; output about 400 KB / 120 KB gzip |
| tools/fetch_campus.py | optional: add `*_link` to `ROAD_W` (fetch_campus.py:113-115) and keep bridge/layer on `paths`, so ramps get drawn | +10 l |
| tools/fetch_streets.py | optional: `oneway=-1` → `o:-1`, roundabouts, unnamed roads, motorway/trunk (fetch_streets.py:29, 40, 84) so lane paint matches the graph | +15 l |
| src/town-world.js | load nav.json after Play; a `nav` build phase per tile (ped graph); detach frees it; call traffic/peds update in the frame loop | +60 l |
| src/streets.js | split signal lenses into an updatable mesh; export the signal clusters for the controller | +60 l |
| src/traffic.js, src/peds.js, src/nav-graph.js, src/signals.js, src/crowd.js / src/people.js | see the table above | about 1,500 l total |
| Vehicles (another area) | needs an instanced "traffic car" path plus a promote-to-full-Vehicle hand-off | — |

### Order of work

1. **Exporter**: fetch_nav.py and build_nav.py, with a debug overlay drawing edges, junctions and control types on
   the minimap.
   - Validate: no X-joins at I-84 overpasses, ramps present, oneways correct on Farmington/LaSalle/Isham.
   - Verify a route from the Center to Bishops Corner.
2. **nav-graph.js**: load, index, A*, `lanePoint`. Unit-check with toolkit (`toolkit.route(a,b)`).
3. **Signals**: a controller from the clusters and phase groups, plus lit lenses. Bench on phone.
4. **Traffic v1**: box-proxy instanced cars on rails, following, stop/yield/signals, spawn and despawn in the bubble,
   gated by built tiles.
   - Bench target: ≤ 0.3 ms phone at the Center spawn and at Bishops Corner.
5. **Ped network per tile** plus **peds v1** with VAT instanced figures: walk, wait at signals and crossings,
   relocation pool. Bench target: ≤ 0.2 ms.
6. **Interactions**: flee on shots (needs weapons), run-over, car-jack driver out, crash hand-off to physics, police
   using nav.
7. **Optional GTA-look tier**: lazy-load 6–10 MakeHuman peds plus the crowd.js far batch for desktop, with a capped
   number of skinned near peds.

### Risks and open questions

- Grade separation (I-84, the Route 9 ramps just outside town, rail overpasses) needs deck heights. The DEM is bare
  earth. Without them, cars on bridges will dip.
- `WEBGL_multi_draw` on iOS Safari decides whether BatchedMesh is truly one call. VAT plus InstancedMesh avoids the
  question.
- Lane positions must match painted lines (roads.js laneMarkings). Today multi-lane arterials get no lane dashes
  except one-way roads ≥ 10 m, so the graph's lane count should drive the paint or vice versa.
- Their assets that are all rights reserved (title art, Port Authority textures) aren't touched by this area. The
  "GTA" name is a Take-Two trademark (their README), which matters for the planned title.
