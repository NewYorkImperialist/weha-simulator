# Pivot plan: "Grand Theft Auto: Blue Back"

Status: research done 2026-12-06, nothing built. The pivot starts once the town looks acceptably complete; the user decides when.
The full research reports (file:line citations into gta-ref) are in docs/gta-port/: vehicles.md, traffic-peds.md, gameplay-ui.md and architecture.md.

## Decisions so far (user)
- **Name.** "Grand Theft Auto: Blue Back", taking the GTA Times Square route:
  - a fan-project disclaimer: not affiliated with or endorsed by Rockstar Games or Take-Two; Grand Theft Auto is their trademark;
  - always free;
  - no Rockstar art, logos or assets;
  - rename if Take-Two objects.
- **Repo.** A new repo, forked from weha-simulator when the pivot starts. WeHa Simulator stays live and unchanged on its own domain.
- **Code.** Reuse gameplay code from pattssun/GTA-Times-Square (MIT, Patrick Sun). It is cloned at gta-ref/, which is gitignored.

## Source: what gta-ref is
- About 37k lines of three.js r187, built with Vite and pnpm. The only npm runtime dependency is three.
- **Architecture.** A shared context `G`. Each system is an `async create(G)`, and per-frame work goes through `G.onUpdate(fn, order)`. Missing modules are skipped at boot.
- **Vite-only code** is small: `import.meta.glob` and `env` in main.js, two CSS imports, one JSON import, and meshy.js. Nothing in the car, traffic or police paths needs Vite.
- **Assets.** public/ is 112 MB and CC0 except for:
  - the title webp and the Port Authority webps (all rights reserved, include GTA VI art);
  - favicon and screenshots (no licence stated).

  None of these ship.

## Architecture of the new repo
- **No build step.** Vendor three via an import map, as today, and patch the about six Vite-only spots.
- **Prerequisite, in WeHa first: upgrade three r170 → r187.** A page can run only one three version.
- **Prerequisite, in WeHa first: make the town loadable as a library.** `runTownWorld` exposes the scene, `heightAt`, the building grid, the colliders and the tile events, and owns no game loop or HUD.
- **Layout.** The fork keeps `src/`, `data/` and `vendor/` untouched and adds `game/` for the gameplay code. Town work then flows in with `git merge upstream/main` without conflicts.
- **Rendering.** Keep our look.js, post.js, shadows.js and sky.js, which are phone-safe. Their desktop PBR pipeline would blow the phone budget (17–25 ms on desktop; about 0.4 GB of GPU memory if every texture set loads). Take only:
  - their time-of-day and weather state;
  - the rain effect;
  - the light-pool idea;
  - shader warm-up.
- **Notices.**
  - LICENSE: the MIT notices of the Stanford Simulator contributors and of Patrick Sun.
  - CREDITS: CMU mocap, the map data, and the ChangaOne OFL font licence text shipped unmodified.
  - The fan disclaimer goes on the title screen and in the README.

## Systems

### 1. Cars and driving (adapt; ports cleanly)
- **Copy as-is (about 3.1k lines):**
  - physics, a 120 Hz bicycle model;
  - body, details, supercar and specs;
  - chasecam;
  - tilt;
  - car audio, which is synthesized Web Audio.
- **Adapt:**
  - vehicle.js;
  - the vehicles manager;
  - crash.js;
  - our player.js, touch.js, town-world.js and shadows.js.
- **Rewrite.**
  - Collision becomes an adapter of about 150 lines over our footprint polygons, the pool and court colliders, and the town line. Unbuilt tiles act as walls.
  - Materials move to our flat style: about 3–5 draw calls per car instead of about 40 clearcoat ones.
  - A simple door and seat sequence.
- **Hills.**
  - Fix the height smoothing lag (about 0.19 m at speed).
  - Rework the 5 cm kerb test so it doesn't fire on slopes.
  - Add slope gravity, about 5 lines.
- **Streaming.** Tiles build too slowly for speeds above about 30 m/s on phones. Build tiles ahead of the car's heading, raise the build budget while driving, and cap the top speed.
- **Phone.** The left stick steers and works the pedals, with a held handbrake button. Tilt steering is optional. Their phone-as-controller relay needs a Node server, so it can't run on static hosting; skip it.

### 2. Road graph, traffic and pedestrians (rewrite nav, adapt behaviour)
- Their nav assumes a Manhattan grid: axis-aligned streets, crossings at right angles and only, and lights switched per axis. It can't be reused as it is.
- **The exporter needs work first.**
  - Today's 0.5 m simplify drops junction nodes: 2,412 road ends touch only mid-segment, and 1,470 crossings share no point.
  - Bridge and layer tags are missing, so the I-84 overpasses can't be told apart.
  - The data has no `*_link` ramps, and no motorway or trunk (I-84 and Albany Ave/US-44 are absent).
  - The fix is a new `tools/fetch_nav.py`, which keeps the OSM node ids and the full tags (oneway, lanes, maxspeed, turn:lanes, traffic_signals, give-way nodes, turn restrictions), and `tools/build_nav.py`, which builds the graph.
  - The car graph for the whole town is about 120 KB gzipped, loaded once.
- **Traffic.** Adapt their behaviour:
  - following distance and amber lights;
  - left-turn yields and deadlock breaking;
  - pulling over for sirens;
  - out-of-sight spawn and despawn;
  - cars on rails until they are hit.

  It runs in a bubble of about 250–350 m around the player, on built tiles only. Cars are instanced, low-poly and in our style.
- **Pedestrians.** Their 76 MakeHuman GLBs (19 MB, one draw call each) are too heavy for phones. Instead, build an instanced crowd of our own 17-bone figure with baked animation textures: about 8 draw calls and about 0.1 ms (estimated, not benched). The walking network is built per tile from the sidewalk ways and the walk-side data.

### 3. Police, weapons, HUD, missions (adapt the logic; restyle all UI)
- **Wanted level, 0–5 stars.**
  - Police holding line of sight keep the stars: within 65 m in view, or within 11 m at any angle.
  - The first star drops 9 s after they lose sight, then one more every 6 s.
  - Police spawn hidden about 130 m away. They tail you at 1–2 stars and ram from 3 up. They get out and shoot, and arrest you on foot or when your car is boxed in.
- **Self-contained parts.** guns.js and weapons_geo.js copy as-is; wanted.js and the music are nearly self-contained. Their audio, music included, is synthesized in code under MIT.
- **Parts tied to their world.** Police routing, the radar, the pause map and respawn all hang off the grid nav. They get rebuilt on our graph.
- **Trade dress.** gta-ref has two skins.
  - **Drop the branded skin.** It copies GTA V: times-square.css, wasted.svg, red WASTED and blue BUSTED, white stars, the green health bar, script place names, the pause tabs and the round weapon wheel. Also strip the stubbed GTA V sound hooks and the voices keyed to GTA V characters in hit-reactions.js.
  - **Restyle the unbranded skin in our look.** It is original MIT work: amber plates, a four-point star, an octagon wheel, DOWN and BOOKED.
- **Merge with our UI.**
  - The round minimap gains blips and a GPS route.
  - The full map becomes the pause screen's Map tab, and ⚙ grows into the pause sheet.
  - Wanted stars sit beside ⚙. Speed shows in mph.
  - New touch buttons: fire, aim, weapon wheel, enter and exit, handbrake.
- **Missions.** Their runner reloads the page to restart, which is too slow for the streamed town, and index.js:163 crashes when there is no mission. Write our own:
  - data-driven, with start points anchored to real places (landmark ids, named streets, lat/lon);
  - start points shown on the map;
  - in-place restart and saved progress;
  - scripted crimes target fictional businesses, not real ones.
- **Size.** About 4k lines come over (about 2.3k nearly verbatim), plus about 1k new.

## Order of work
1. **Prep in WeHa** (useful there too): upgrade three to r187, make the town a library API, and fix the exporter's junction loss.
   - Status 2026-12-07: three r187 done (vendor/three from the npm tarball, HDRLoader added; no source changes needed, pixel-identical within noise).
   - Status 2026-12-07: town library done: `createTown()` in src/town-world.js (scene, heightAt, colliders, tile events; no loop or HUD); WeHa's `runTownWorld` runs on it. Junction loss: solved for driving by the separate car graph (tools/fetch_nav.py + build_nav.py, built 2026-12-06: junctions from shared OSM node ids, so crossings without one stay grade-separated; 2,127 nodes, 2,938 edges, 0 dangling ends, 2,096 of 2,127 nodes in one component, test routes across town and along I-84 all resolve). The drawn tiles keep their 0.5 m simplify: that only affects looks. Step 1 is done.
2. **Fork** the new repo. Add the notices, the disclaimer and an empty `game/` that boots the town.
3. **Drivable car:** static, then keyboard, then hills, then streaming, then phone controls, then feel, then sound.
4. **Road graph:** fetch_nav and build_nav, then traffic lights, then traffic.
5. **Pedestrians:** an instanced crowd.
6. **HUD and pause merge,** weapons, then wanted level and police.
7. **DOWN/BOOKED, respawn and missions.**
8. **Audio and polish.**

**Budget:** desktop about 6 ms per frame and phone about 4–5 ms, both measured. Phones must work at every step.
