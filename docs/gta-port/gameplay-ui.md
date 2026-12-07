# GTA port: gameplay loop and UI

Scope: gta-ref (pattssun, GTA Times Square, MIT, "Copyright (c) 2026 Patrick Sun", gta-ref/LICENSE:3) gameplay and UI
files, and how they would land in WeHa Simulator. Research only; nothing in either repo was changed.
Paths: `gta-ref/...` = /Users/jaydenlin/dev/web/weha-simulator/gta-ref, `ours/...` = /Users/jaydenlin/dev/web/weha-simulator.

A key fact up front: gta-ref ships **two UI skins in one codebase**, switched by `G.level.brand`
(gta-ref/src/data/levels/times_square.js:406 sets `brand: { name: 'GTA Times Square', logo: ... }`):

- **Unbranded ("RUNOFF / Port Meridian") skin**: amber plates with one cut corner, a four-point "glint" star, an
  octagon weapon wheel, DOWN / BOOKED end screens. The comments call this "the game's own look" and "RUNOFF's own design"
  (gta-ref/src/game/hud.js:1-13, wheel.js:4-7). This is original, MIT-covered work.
- **Branded ("ts-hud" / "ts-pause") skin**: gta-ref/src/game/times-square.css, plus `if (G.level.brand)` branches in
  hud.js, pause.js, wheel.js, downed.js, audio/index.js and core/tod.js. This one copies GTA V on purpose: white
  five-point stars, a green health bar under a rectangular radar, a SignPainter-script district name, WASTED and BUSTED,
  and the GTA V pause tabs. Do not port this skin (see Q3).

---

## Q1. How their systems work

### Wanted level (gta-ref/src/game/wanted.js, 43 lines)
- State: `level 0..5, seen, everSeen, unseenFor, sinceRaised, evading, lastKnown, peak` (wanted.js:5).
  Constants: `HIDE_FIRST 9 s`, `HIDE_NEXT 6 s`, `SIGHT 65 m` (wanted.js:6).
- `set(n)` clamps the level to 0..5. Going up resets the timers and records `lastKnown`; going to 0 clears `seen`. It
  emits `G.events 'wanted' {level, prev, reason}` (wanted.js:7-13).
- `atLeast(n)` raises the level, or if it is already that high, cuts `unseenFor` back to at most 2 s, so a repeat
  crime keeps the heat on (wanted.js:14). `desiredUnits()` = the level (wanted.js:16).
- `update(dt, eyes)`: the player counts as seen if any police "eye" is within 11 m, or within 65 m with
  `G.collision.lineOfSight` to the player's head at y+1.55 (wanted.js:22-25). While seen, the timer resets and
  `lastKnown` follows the player (wanted.js:27).
- Grace rule: the escape clock doesn't start until someone has seen you or 30 s have passed (wanted.js:30). After
  that, `evading` turns on at 1.5 s unseen, and the level drops one star at 9 s, then one every further 6 s
  (wanted.js:31-33).
- Crimes are raised elsewhere:
  - `vehicle_hit` ramming police at >7 m/s: level 3 (wanted.js:37-41).
  - weapons.js `crime()`: gunfire heard within 45 m: 1; assault: 1; explosion heard within 70 m: 2
    (weapons.js:73-82).
  - Officer hurt: 3; officer killed: 4 (police.js:58).
  - Mission action `wanted` (mission.js:79).

### Police response (gta-ref/src/game/police.js, 236 lines)
- **Units**: cruiser plus two officers. Spawn rate: while `wanted > 0` and the mission is live, top up to
  `desiredUnits()` cruisers. Cooldown is 2.5 s for the first unit and 7 s after (police.js:220-223).
- **Spawn choice** from `G.level.spawn.police` (police.js:13-25): more than 70 m away, not within 14 m of another
  unit, preferring hidden (no LOS, +60 score) and about 130 m away.
- **Unit states** (police.js:127-173):
  - `respond`: drive to `lastKnown`.
  - `pursue` while seen. At 1-2 stars they shadow a car instead of ramming: they fall in behind, or pass and come
    around (police.js:151-158). At 3+ stars they ram, because the player's car is no longer avoided
    (police.js:108-110).
  - `search`: once within 22 m of `lastKnown`, random-walk the nav graph at 13 m/s (police.js:163-171).
  - `leave` at 0 stars: siren off, coast, and despawn when more than 70 m away and out of sight or after 25 s
    (police.js:130-136).
- **Driving** (`driveToward`, police.js:72-125):
  - Path: steer straight at the goal if it is within 55 m with LOS. Otherwise take a Dijkstra route over
    `world.nav` and aim at a right-hand-lane point 16 m ahead.
  - Avoidance: three static ray feelers, plus car-ahead avoidance.
  - Stuck for 1.4 s: reverse for 1.3 s.
- **Dismount**: a player on foot within 13 m and the cruiser under 5 m/s opens both doors through `world.doors`, and
  two `cop` characters appear behind them after 0.32 s (police.js:45-62, 144, 160). Officers remount if the player
  gets more than 45 m away (or more than 22 m and in a car) (police.js:145).
- **Officers** (police.js:175-208):
  - Movement: they face the player and walk at 4.8 / 2.4 m/s.
  - Hostile at 3+ stars, or within 6 s of the player firing (police.js:182). Hostile officers stop at 10 m and shoot
    every 0.7-1.4 s for 14 damage. Hit chance: 12% against a player in a car; on foot 45% falling to 12% with distance
    (police.js:195-205).
  - **Arrest on foot**: not hostile and within 2.3 m for 1.2 s calls `mission.fail('arrested')` (police.js:207).
  - **Boxed-in arrest in a car**: speed <1.2 and a stopped unit within 5.5 m while seen, for 3.5 s (police.js:228-232).
- `eyes()` gives cruiser roofs and officer heads to wanted.update (police.js:212-217). `clear()` removes every unit
  (police.js:234).

### Weapons (gta-ref/src/game/weapons.js 331, wheel.js 134, rockets.js 71)
- **Data**: `WEAPONS` table of 8 weapons: fists, knife, pistol, launcher, shotgun, rifle, sniper, grenade
  (weapons.js:14-23). Each entry has interval, damage, head multiplier, pellets, spread / spreadAim, range, falloff,
  mag, reload, climb, kick, sound. Pure data.
- **Ammo**: magazine plus an infinite reserve (weapons.js:29, 56-58).
- **Guns** (`fireGun`, weapons.js:98-137):
  - The ray starts at the camera, past the player's body. Pellets are jittered in a cone (weapons.js:84-88).
  - `G.collision.raycast` hits a 'target' (a person), which resolves to an actor via `world.actorOf`. Head
    multiplier if the hit is more than 1.5 m above the feet.
  - Falloff curve: weapons.js:89. Props and vehicles take 16% of the damage.
  - Recoil climbs the view pitch. A muzzle flash, tracer and the `shot` event (which drives audio and ped panic) go
    out. `crime('gunfire')` fires unless every hit was "defensive" (`mission.isDefensiveHit?` is never defined:
    weapons.js:117).
- **Melee**: a hit lands after `hitAt`, on the nearest actor in reach inside a forward arc. Knockback slides people
  to rest (weapons.js:174-198, 313-317).
- **Grenade**: a throw animation, then release at `GRENADE_RELEASE`. Ballistic steps at 120 Hz, bouncing off
  `raycast` and the ground, with a 2.6 s fuse (weapons.js:200-256).
- **Rocket**: rockets.js is a straight-line projectile with a raycast per step, a smoke trail and `onImpact`
  (rockets.js:26-70).
- **Explosion** (weapons.js:257-288): radial damage, blocked by LOS when more than 1.5 m away. Hits the player at 70%,
  knocks people back, damages and shoves cars, shakes the camera, and raises the `explosion` crime.
- **Wheel** (wheel.js):
  - Hold Q: time slows to 0.2 and the canvas dims and blurs. 8 plates; the mouse movement accumulates to pick a
    direction, or the right stick, number keys or mouse wheel pick. Releasing equips (wheel.js:86-111).
  - Plate icons are silhouettes drawn from each gun's model outline (`drawIcon`, wheel.js:41-55, fed by
    `G.characters.weaponOutline`).
  - Number keys and the mouse wheel work without opening the wheel (wheel.js:103-107).
  - The phone already has a hint, 'LET GO TO EQUIP' (wheel.js:89).

### Damage and death (gta-ref/src/game/player.js, downed.js 103, mission.js)
- **Player damage**: `p.damage(amount)` lowers health, flashes the HUD and plays a sound. At 0 health: `alive=false`,
  play `die`, emit `player_down` (player.js:23-26).
- **Crash damage** above 90 km/h closing speed: `(kmh-90)*1.5` (player.js:319-325).
- **Regeneration**: 2.5 health/s (player.js:512).
- **Death and arrest flow**: `mission.update` sees `!player.alive` and calls `fail('killed')` (mission.js:131, 136).
  `police` calls `fail('arrested')`. `fail` runs `downed.start('down'|'booked', inMission)` (mission.js:23-32).
- **downed.js** (`STANDARD` timings, downed.js:12-25):
  - Time: slows to 0.6 at once, then to 0.2.
  - Picture: a post-process colour drain toward a warm (DOWN) or cold (BOOKED) tint through `G.render.setDrain`, and
    the sound ducks.
  - HUD: a band and rule, then the word, then two meta lines: street and hour, and what happens next
    (downed.js:42-45).
  - **In free roam**: fade to black, then `respawn()` at a `spawn.release` point. DOWN uses the nearest point at
    least 35 m away; BOOKED uses the farthest (downed.js:53-60). Wanted goes to 0, police are cleared, full health,
    weapons are kept (downed.js:61-72).
  - **In a mission**: "ENTER Try again", which reloads the page through `mission.restart()` (mission.js:36-41).
  - The brand path swaps in the `WASTED` timings, the `setWasted` amber shader and the words 'wasted' / 'busted'
    (downed.js:23-24, 38, 46-49, 85-87).

### HUD (gta-ref/src/game/hud.js, 341 lines)
All of it is DOM over the canvas. 1em = 1% of the window height (hud.js:3-6, 51). Widgets and API (hud.js:221-338):
- **Objective plate**, top-left: `objective`.
- **Wanted stars**, top-right, which blink while evading: `wanted(lv, evading, sub)`.
- **Radar plate** with a thin health bar, bottom-left: `radar`, `health`.
- **Weapon name, outline icon and ammo, or the speed**, bottom-right: `weapon`, `stat`.
- **Key prompt**, bottom-centre: `prompt(key, text)`.
- **Subtitles**: `say(speaker, text)`, with automatic duration.
- **Crosshair and hit marker**; the sniper **scope** overlay.
- **Banner and toast.**
- **Damage vignette.**
- **End screen**: `end/endWord/endMeta/endHint/endOff`.
- **Fade to black.**
- **Title.**

The radar (hud.js:264-329):
- A 3:2 rectangle, rotated with the camera.
- For big levels it uses a prerendered whole map (`drawMap`, hud.js:19-39). Otherwise it draws streets and lots each
  frame from `G.level.streets` (axis-aligned `{axis,c,from,to,half}`), `lots`, `alleys`, `broadway`, `river`.
- Blips: police (flashing red/blue), target (amber diamond), store, and your car (hollow, rotated). Blips off the map
  stick to the rim. There is a true-north marker.

### Pause and pause map (gta-ref/src/game/pause.js 233, pause-map.js 49)
- **Freezing** (pause.js:167-193): the game update returns early (`world.pause.update()` true, index.js:128).
  `G.timeScale = 1e-6`, the clock is held at `saved.t`, audio is suspended, the canvas gets a dim/blur CSS filter and
  the HUD is hidden.
- **Opening it**: Esc, or losing pointer lock, pauses (pause.js:198, 230).
- **Menu items** (pause.js:96-108): Resume, Time of day, Weather, Upscaling (with measured fps), FPS counter, Phone
  controller, Restart. Keyboard, mouse and pad navigation (pause.js:195-227). The FPS ring buffer and its 1%-low
  figure are in pause.js:142-158.
- **Controls panel**: printed from the single `BINDINGS` table (bindings.js:8-37), so the list on screen cannot drift
  from the code.
- **Branded shell**: tabs MAP / SETTINGS / CONTROLS, Quit to title (pause.js:59-77, 88-93).
- **Pause map**: draws `hud.overview()` (the same grid prerender) with zoom 1/2/4x centred on the player, rotated
  street names from `G.level.streets`, and a green player arrow (pause-map.js:7-42).

### Mission runner (gta-ref/src/game/mission.js 141, data/missions/free_roam.js 10)
- **Phases**: title -> roam -> playing -> complete, with failed reachable from any live phase (mission.js:6-7).
- **Data**:
  - `cast` (actors or vehicles spawned at named `G.level.spawn` / `anchors` points, or `onStart`).
  - `steps[]` of `{ id, objective, enter: [actions], until: {cond}, fail: [{when, reason}] }`.
  - `failOn` (reason to banner title), `complete {title, sub}`.
- **Conditions**: after, down, escaped, driving, wanted, near (mission.js:61-69).
- **Actions**: cue, show, run_path, mark, wanted, banner, sound (mission.js:73-82).
- **Extension hook**: `makeRuntime(G, world, m)` can add conditions and actions (mission.js:11, 58-62). index.js never
  passes it.
- Only `free_roam` exists, with an empty cast and empty steps.

### Audio (gta-ref/src/audio/*, about 2.2k lines) and where the music comes from
- **Every sound is synthesised in code.** audio/index.js:1 says "Every sound is synthesized in code";
  oneshots.js:1-4; loops.js:1-4; dsp.js:1-2. The engine (engine.js) has busses, compressor and limiter, a
  street-canyon convolution reverb, positional one-shots and loops.
- **Music** (audio/music.js, 111 lines) is a procedural adaptive score: D minor at 96 bpm, built from WebAudio
  oscillators and buffers rendered in code (kick, hat, snare, pulse, pluck) (music.js:1-5, 31-41, 44-58). It has a
  drone, heartbeat pulse, percussion, a sixteenth-note ostinato and a tense fifth, faded in by an intensity value that
  the `wanted` level drives (index.js:47 `WANTED_INTENSITY`).
  - **No recordings and no third-party music.** It is code in the repo, so it falls under the repo's MIT licence
    (Copyright 2026 Patrick Sun). It is not GTA music.
- **Private-sample hooks to strip**: the author had a private GTA V sample bank. This edition stubs it out
  (`loadPrivateMix = async () => null`, audio/index.js:49-51), but hooks remain:
  - audio/index.js:53, 70, 72, 268-269, 369, 378-383
  - loops.js:263-267 ("recorded in GTA V on PS4")
  - weapons.js:262-265 ("The GTA V rocket recording")
  - hit-reactions.js (19 lines), which keys voice samples by GTA V character names: franklin, michael, lamar,
    amanda, tracey (hit-reactions.js:1-2)

  Delete hit-reactions.js and the `privateMix` / `stage` branches. The synthesised fallbacks are what actually runs
  today anyway.
- audio/analysis.js and showcase.js are dev self-test tools (an offline render and measure panel). Optional.

### Weapon models (gta-ref/src/characters/guns.js 340, weapons_geo.js 159)
- **Procedural three.js geometry**: profile extrusions, lathes, chamfer "wear" vertex attribute, per-part tone
  colours. Original generic designs ("no real make, no markings", guns.js:1-3; weapons_geo.js:1-3).
- **Materials**: `weaponMats()` builds procedural normal, roughness, scratch and wood maps on canvases
  (weapons_geo.js:63-97).
- **Exports**: `makeWeaponModel(id)`, `weaponOutline(id)` for the wheel icons, `buttOf`, and `HOLDS` grip and muzzle
  data in the "gun frame" (weapons_geo.js:101-159).
- **Dependencies**: only `three`.

---

## Q2. What depends on what

Legend: **S** = self-contained (copy). **G** = needs the gta-ref "G kernel": `G.events`, `G.time` with `timeScale` /
`realDt` / `presentationDt`, `G.collision` (raycast, lineOfSight, resolveCircle, addTarget), `G.input` with the
`bindings.js` table, `G.audio`, `G.fx`. **L** = tied to their level data (axis-aligned `level.streets`, `lots`,
`spawn.*`, `store`, `anchors`). **C** = tied to their characters or vehicles (`G.characters.spawn('cop')`, `char.play`,
`setMotion`, `muzzle`, `G.vehicles.spawn('cruiser')`, `controls`, `lights`, `doors`, `ph`). **R** = tied to their
renderer or post (`G.render.setDrain/setWasted`, `post.uniforms`).

| File | Lines | Ties | Notes |
|---|---|---|---|
| game/wanted.js | 43 | G (events, collision.lineOfSight) | Nearly standalone. Needs `world.player.pos` and a `vehicle_hit` event carrying `isPolice`. |
| game/police.js | 236 | G, L, C, nav | Needs `G.level.spawn.police` (police.js:15), `world.nav` (route/nearestNode/lanePoint/edges), `world.doors`, `G.vehicles`, `G.characters`, `world.mission.fail`. The state machine and tuning are the reusable part. |
| game/nav.js (dep) | 57 | L | Builds intersections as the cross product of axis-'x' by axis-'z' streets (nav.js:4-17). **Manhattan-grid only. Useless for WeHa.** |
| game/weapons.js | 331 | G, C, fx, mats | `WEAPONS` table and the math are portable. Firing needs `char.muzzle/play/setWeapon/held/anim`, the first-person rig, `characters/throw_motion.js` `GRENADE_RELEASE` (weapons.js:5), `G.fx.*`, `G.mats.get('metal_painted_green')` (weapons.js:207), and vehicle `ph` (physics) for blast shoves (weapons.js:284). |
| game/rockets.js | 71 | G (collision, fx) | Small. We already have a far bigger destructive launcher: ours/src/rocket.js (1111) + rocket-fx.js (446), gated to localhost or `?boom` (rocket.js:50). |
| game/wheel.js | 134 | G (input, timeScale), weapons, bindings | Icons come from `G.characters.weaponOutline`. Could call weapons_geo.js `weaponOutline` directly. |
| game/downed.js | 103 | G, L, R, hud | `street()` reads axis streets (downed.js:32). Respawn uses `spawn.release` (downed.js:56). `G.render.setDrain` (render/index.js:501) is a post uniform our post.js does not have. |
| game/hud.js | 341 | L (radar, location), bindings | Every widget except the radar and location is plain DOM; easy to lift. Radar and `drawMap` need `lots/streets/river/broadway`. Detects being in a car from the literal `'km/h'` (hud.js:228). |
| game/pause.js | 233 | G, bindings, hud FONT, brand | The freeze and the menu are generic. The branded shell is imitation (Q3). |
| game/pause-map.js | 49 | L (overview(), axis streets) | Rewrite. Our full map already does this better. |
| game/mission.js | 141 | G, L (spawn names), C | The runner is generic. Spawning and `restart()` by page reload (mission.js:36-41) do not suit a streamed town that takes seconds to load. |
| data/missions/free_roam.js | 10 | none | Trivial. |
| game/reward_camera.js | 128 | C, Times Square billboards (`G.world.billboards.screens`, `'nvidia'`, reward_camera.js:17), crowd | One scene's camera. Skip; maybe keep as an idea for cutscene framing. |
| game/placeholders.js | 110 | G (collision) | Box cars and capsule people implementing the vehicles and characters interfaces (placeholders.js:7-110). Useful as an interface spec and for headless tests. |
| game/index.js | 178 | everything | Glue. Attract camera needs `G.level.store/spawn` (index.js:103-109). **Bug**: `debugState()` dereferences `mission.cast.get('robber').actor` (index.js:163), which throws with free_roam's empty cast. |
| game/times-square.css | 115 | brand | GTA V imitation skin. Do not port. |
| game/vertical.css, vertical_cam.js | 82, 23 | core/vertical.js | Portrait mode for filming a monitor turned on its side. Not our phone problem. Skip. |
| game/bindings.js (dep) | 65 | none | One table of actions, keys and pad buttons, printed by pause. **Copy and adapt.** It fixes our hard-coded controls list (ours/src/hud.js:115-118). |
| audio/* | ~2.2k | G.events names, `G.vehicles.list`, `G.characters.list`, `G.camera`, `G.weather`, `G.surfaceAt` | Synthesis core (dsp/engine/oneshots/loops/music) is self-contained and MIT. index.js auto-voices engines, sirens and footsteps from the lists. Strip the private-mix code. |
| core/brand.js | 4 | none | `<img>` of the all-rights-reserved title art. Do not port. |
| characters/guns.js + weapons_geo.js | 499 | `three` only | **Fully self-contained. Copy.** `HOLDS` / `LEFT_IN_GUN` are tuned to their rig: data to retune for ours/src/avatar.js. |

**What is missing on our side to host any of this**:
- We have no event bus, no `timeScale`, no raycast or target registry, no actors, no vehicles or characters
  subsystem, no road graph and no bindings table.
- ours/src/player.js collides a 2D circle against building footprints through `buildings.grid` plus `obstacles`
  (player.js:9-12, 91-126).
- Our street data is OSM polylines (data/weha-town-streets.json, `nodes.crossing`, per-path `n` names used by
  minimap.js:47-55). It is not their axis-aligned grid.

So the port needs a thin "game kernel" first (events, time and timeScale, a collision adapter over `buildings.grid` +
`heightAt` + a target list, a nav graph built from the OSM road polylines). The vehicle and character pieces are
probably in another researcher's area; this report assumes some `vehicles` and `characters` with the placeholders.js
interface.

---

## Q3. GTA trade dress: what is ours to reuse and what is not

The MIT licence (gta-ref/LICENSE) covers the code, not the assets (gta-ref/README.md "Credits and licence";
CREDITS.md: title art and Port Authority textures all rights reserved, GTA VI campaign art Rockstar's). Being
MIT-licensed doesn't settle the next question: code written to imitate Rockstar's look still reproduces that look.

### Imitates GTA / Rockstar: do not reuse (or reuse only after a full restyle)
| What | Where | Why |
|---|---|---|
| The whole branded HUD skin | times-square.css:1-115 | GTA V HUD layout and colours. |
| Rectangular radar with a dark border and a **green health bar #80c674 on a dark-green track** under it | times-square.css:5-11 | GTA V radar and health bar. |
| **White five-point stars on grey** top-right, blinking grey while searching | hud.js:164; times-square.css:18-24 | GTA V wanted stars. |
| District name in **italic script (SignPainter / Brush Script)** bottom-right; `#h-location` only exists in the branded skin | times-square.css:25-28; hud.js:179, 200-219; pause styling times-square.css:83 | GTA V area-name lettering. |
| **"WASTED"**: `wasted.svg` traced lettering in red #c9403e; the CSS swaps it in for the word | game/wasted.svg; times-square.css:64-77 | Rockstar's WASTED screen. |
| **WASTED / BUSTED words, red and blue in Changa One 900** (a stand-in for GTA's lettering) | times-square.css:56-59, 78; downed.js:46-49 | Rockstar's screen and wording. Changa One itself is OFL and harmless, but this use mimics GTA. |
| **"PS4 Story Mode capture" timings** and the amber/greyscale `setWasted` post grade | downed.js:23-24, 38, 85-87; render/post.js:468-514 | Copies the GTA V death sequence frame by frame. |
| **Pause shell**: logo header, MAP / SETTINGS / CONTROLS tabs, white selected tab with green top border, script location, "Quit to title" | pause.js:59-77; times-square.css:79-110 | GTA V pause menu. |
| Label rewrites "Wasted or Busted", "Start Short Position in Times Square" | pause.js:52 | Branded text. |
| **Round weapon wheel** with a green rim, label hiding, GTA V wheel sounds | wheel.js:58, 69-71, 89-90, 101, 125; times-square.css:44-52 | GTA V wheel. |
| Green player arrow #a4d883 on the pause map | pause-map.js:38 | Matches the branded green. |
| Title art and `brandImage`, "Enter Times Square" start button | core/brand.js:1-4; public/assets/ui/times-square-title.webp; hud.js:186-190; times-square.css:33-43 | All rights reserved; "in the style of the GTA logo" (CREDITS.md). |
| GTA V character-voice hit reactions | audio/hit-reactions.js:1-6 | Keyed to GTA V recordings. |
| Private GTA V recordings (stubbed, but the hooks remain) | audio/index.js:49-53, 70-72, 268-269, 369, 378-383; loops.js:263-267; weapons.js:262-265 | Rockstar audio. |
| Brand UI click on setting changes | core/tod.js:22-26 | Branded only. |

### Original and MIT: ours to reuse (with the MIT notice kept)
- The **unbranded skin's structure**: the widget set and API in hud.js:221-338, the cut-corner plate idea, the
  four-point glint star (hud.js:157-158), the octagon wheel (wheel.js:4-7, 68-75 non-`round` path), and the
  band-and-rule DOWN / BOOKED screens (hud.js:118-144, downed.js `STANDARD`).
  - Even these should be restyled into **our** look: Inter light, warm ink #fff6ea, glass `--glass`, round shapes
    (ours/src/hud.css:5-9). That way the game reads as WeHa rather than a reskinned RUNOFF.
- **Code with no look of its own**: wanted, police, weapons, rockets, the mission runner, pause freeze logic, the
  bindings table, placeholders, guns and weapons_geo models, and the synthesised audio and music.
- **MIT duty**: anything substantial we copy must keep "Copyright (c) 2026 Patrick Sun" and the licence text. Suggest
  `ours/LICENSES/gta-times-square-MIT.txt`, plus a one-line header in each copied file. Our README already credits
  the project (ours/README.md:30), but DESIGN.md:47 still says not to use the "GTA" name. Update that line when the
  user decides on the name.

### Name and disclaimer
"Grand Theft Auto: Blue Back" with a fan disclaimer is the user's call; gta-ref's own wording is in gta-ref/README.md
(last line).
- Keep the title set in our own type: no Pricedown-like face, no GTA logo layout.
- Put the disclaimer on the title screen and in the gear sheet.
- Two related cautions for a real town:
  - **Police**: keep the department fictional or generic ("Police", no real West Hartford PD insignia on cruisers
    or uniforms).
  - **Businesses**: don't script crimes against real, named businesses (see Q5).

---

## Q4. Merging their HUD and pause map with our minimap, full map and phone UI

### What we have (ours)
- **Round minimap**, top-left, 150 px desktop / 100 px phone (minimap.js:216-223).
  - Fall-palette bitmap, rotated with the camera, with landmark dots and up to 3 street names (minimap.js:229-291).
  - The streamed town feeds it tile layers (`addLayer/removeLayer/setData`, minimap.js:176-209).
- **Place label** under it (`setPlace`, hud.js:101-107; #here, hud.css:61-70).
- **Clock** top-centre (#clock, hud.css:73-77). **Gear** top-right with a controls and credits sheet
  (hud.js:109-130, hud.css:80-84).
- **Full map** (M or tap): north-up vector drawing with street names, landmark pins, edge signs to nearby towns,
  pan / zoom / pinch, a "me" button, a scale bar. It takes the keys while open (minimap.js:8-11, 310-505).
- **Touch**: floating stick on the left half, look on the right half, pinch to zoom; buttons bottom-right for Jump and
  Bike (touch.js:1-24; index.html:24-39).

### Merge rules
1. **One map, ours.**
   - Drop their rectangular radar and `drawMap` (grid-only). Give our minimap a **blip layer**:
     `minimap.setBlips([{x,z,kind,heading}])`, drawn after the landmark dots in `draw()` (minimap.js:229-291), using
     the same rim-clamping idea as their radar (hud.js:293-315). Keep the dirty check, but force a redraw when the
     blips change.
   - Kinds: police (flashing), target, mission giver, your car, waypoint.
   - **Turns with the camera**: same as theirs (index.js:153-157), and ours already does it (`heading()`, minimap.js:226).
2. **Full map = our full map, with game layers.** Add mission givers, police, objective, a tap-to-set waypoint and a
   GPS route polyline on the road graph. Draw the route on the minimap too.
   - Their pause-map adds nothing we lack, so rewrite it as "open our full map in the pause sheet".
3. **Pause = our gear sheet, grown into a pause.**
   - Take their freeze mechanics (pause.js:167-193): game update returns, `timeScale` 1e-6, clock held, audio
     suspended, canvas dimmed.
   - Take their item model (pause.js:96-108, values and adjust arrows) and their controls list generated from a
     bindings table (pause.js:52).
   - Tabs in **our** style: Map (embeds the full-map canvas), Settings (time of day, weather, quality tier, FPS,
     restart mission, abandon mission), Controls (from bindings), About (credits, fan disclaimer, MIT notices).
   - Desktop: Esc / pointer-lock loss pauses (as pause.js:230). Phone: the ⚙ button pauses.
4. **Their HUD widgets, in our type and placement.**
   - Desktop:
     ```
     (minimap)        5:10 PM · Clear 52°F            ★ ★ ☆ ☆ ☆   [⚙]
     PLACE / Area     [ Objective: Pick up Dana on Isham Rd ]
     health arc on the minimap rim
                                  +   (crosshair, only when aiming)
                       Dana: "Blue Back, then the highway."
     [F] Get in                                      [pistol outline] 12 / ∞
                                                     or  34 mph
     ```
   - Phone (portrait / landscape): the bottom corners belong to thumbs, so everything else goes up.
     ```
     (minimap 100)       objective (2 lines max)     ★★☆☆☆ [⚙]
     PLACE                                           [weapon] 12
     ...view...
     (stick: left half)                  [aim] [fire]
                                     [enter] [jump]
                                     [weapon] [bike/handbrake]
     ```
   - **Wanted stars**: top-right, just left of ⚙. Our own star, not white five-point on grey; their four-point glint
     in warm ink works.
   - **Health**: a thin arc on the minimap rim, or a short bar under the place label, in our palette. Not a
     green bar under the radar.
   - **Objective**: a glass plate top-centre under the clock. On phones it replaces the clock while a mission runs.
   - **Speed in mph** (US town). Their `inCar` detection checks the literal `'km/h'` (hud.js:228); change that when
     porting.
   - **Prompts** ("F Get in"): on desktop a key chip bottom-centre (their `prompt`). On touch the prompt **becomes
     the contextual button** in the thumb cluster: `p.nearCar` already drives a phone "get in" button in gta-ref
     (player.js:256).
   - **Subtitles, banner, toast, scope, damage vignette, fade**: lift them as they are, restyled.
   - Our `#arrive` banner (hud.css:103-109) can double as the mission title card.
5. **Touch controls added to touch.js.**
   - Fire (hold) and Aim (toggle, or auto-aim on touch).
   - Weapon button: tap cycles. Long-press opens the wheel; slide and release to equip, as wheel.js already plans
     with 'LET GO TO EQUIP' (wheel.js:89).
   - Contextual Enter/Exit.
   - In a car: the left stick's x steers and y is throttle and brake, plus a Handbrake button in Jump's place.
     Optional tilt steering (gta-ref steers by phone tilt, player.js:291-300). Bike stays where it is.
   - Keep the rule that every button `stopPropagation`s so the look drag doesn't eat it (touch.js pattern).
6. **Title screen stays ours** (ours/src/hud.js:1-99). Change the h1 text and subtitle and add the disclaimer line.
   - Their attract-camera dollies (index.js:103-119) are similar to our `driftFrame` (hud.js:47-65). Nothing to take.
7. **DOWN / BOOKED**: port their sequence (downed.js `STANDARD`), with our type and our words.
   - Words: keep "DOWN" / "BOOKED", or a WeHa phrasing. Not "WASTED" / "BUSTED" in red display type.
   - Add a `uDrain` / `uDrainTint` uniform to ours/src/post.js's composite (its uniforms: post.js:148-149) so the
     colour drain works.
   - Respawn at real public places: the fire stations (landmarks center-a-firehouse.js, center-c-fire-station.js) for
     DOWN. For BOOKED, kerbside near Town Hall / the police building on Raymond Rd (landmark center-g-police.js).
     Show only generic "Police" signage.
8. **window.toolkit** (ours/src/debug.js:13-43): add `toolkit.game`, modelled on their `debugState()`
   (index.js:162-175), but null-safe:
   - `state()`: phase, step, wanted, seen, health, weapon, ammo, cops[], blips
   - `wanted(n)`, `spawnCop()`, `kill()`, `arrest()`, `mission.start(id)`, `mission.skip()`, `goto(anchor)`, `god(on)`
   These let an agent screenshot each HUD state with `toolkit.snap`.

---

## Q5. A mission framework for a real town

### Why their runner is not enough as-is
- Spawn points are names in a hand-written level file (mission.js:46).
- Restarting reloads the page (mission.js:36-41). In our streamed town that means a full reload.
- There is no world-anchored trigger (mission givers), no progress saving, no money or unlocks, no timers, no routes.
- Only `near` is spatial (mission.js:68).

Its good core is worth keeping: steps with `enter` actions, `until` and `fail` conditions, a cast, and missions as
pure data with condition and action tables that can be extended (mission.js:1-3, 61-82).

### Design
- **Anchors resolved from our own data, not coordinates typed by hand.** An anchor can be:
  - `{ landmark: 'w88854468' }`: an OSM id from our LANDMARKS registry (ours/src/landmarks/index.js:65-80) or from
    `data.buildings`. Resolves to the footprint centroid or the nearest street-facing door point.
  - `{ street: 'Isham Road', near: <anchor>, side: 'east' }`: the kerb point on that named road nearest the `near`
    anchor.
  - `{ ll: [41.7619, -72.7425] }`: projected with the manifest centre (data/tiles/weha-town/manifest.json `center`).
  - `{ area: 'Unity Green' }`: a named area's centroid, like `landmarkList`'s `area()` (minimap.js:150).

  Resolve them against the global, always-loaded street and building index (data/weha-town-streets.json +
  data/weha.json), so missions work before the tiles around them have streamed in.
- **Mission givers in the world**: a blip on the minimap and full map, and a glowing marker on the ground.
  - Optional time window (our clock) and prerequisites.
  - Walk or drive into the marker: a title card, then it starts.
  - Our streaming loader should prioritise the mission's anchors' tiles when a mission starts.
- **Restart in place**:
  - Snapshot player state at mission start.
  - On fail: despawn the cast, clear police, put the player back at the start anchor with the snapshot, `goto(0)`.
    No reload.
- **Progress saved** in `localStorage`: completed missions, cash, unlocked weapons and cars, best times.
- **Real-place etiquette**:
  - Public places (Town Hall, Unity Green, Blue Back Square's streets, Elizabeth Park, Trout Brook Trail, the
    reservoir, Westmoor Park) are fair stages.
  - Real businesses are scenery and meeting points, not victims. Robberies and heists target fictional storefronts:
    rename the shop in the mission ("Mapleleaf Jewelers") and use a fictional sign on that landmark's facade for the
    mission.
- **Mission types that fit a small New England town**:
  - **Getaway / driver**: pick up at A, lose N stars, drop at B. Our road graph and the wanted system do the work.
  - **Chase**: a fleeing car follows a scripted route over real roads (Farmington Ave -> Trout Brook Dr -> Park Rd).
    Fail if it escapes the radius.
  - **Courier / time trial**: checkpoints at real places against a timer. Bike variants use our bike.
  - **Stakeout / tail**: keep a target in range but unseen (re-use wanted.js's LOS "seen" logic in reverse).
  - **Find / photo**: go to a landmark and frame it, e.g. the Noah Webster statue's missing left index finger
    (DESIGN.md "Detail to get right").
  - **Rampage-lite / defend**: hold a spot against police for N seconds. The wanted system already supplies the
    pressure.

### Data format sketch (`ours/src/missions/<id>.js`, pure data)
```js
export default {
  id: 'blue-back-getaway',
  title: 'Blue Back Getaway',
  district: 'Center',                        // for the mission list and the full-map legend
  giver: { at: { street: 'Isham Road', near: { landmark: 'w138368403' }, side: 'east' },
           hours: [16, 23], requires: ['first-day'], wantedMax: 0, blip: 'driver' },
  anchors: {                                 // resolved once at load, from the global street and building index
    car:     { street: 'Memorial Road', near: { landmark: 'w88854462' } },
    pickup:  { street: 'Isham Road', near: { landmark: 'w146536151' }, side: 'west' },
    hideout: { ll: [41.7531, -72.7442] },    // a fictional garage on a back street
  },
  cast: [
    { id: 'getaway', vehicle: 'sedan', at: 'car', color: 3 },
    { id: 'dana', kind: 'ped', model: 'crew_a', at: 'pickup', ally: true, onStart: true },
  ],
  dialogue: { pickup: [['Dana', 'Took you long enough.'], ['Dana', 'Lose them before the Center.']] },
  steps: [
    { id: 'car',    objective: 'Get in the car',               enter: [{ do: 'mark', id: 'getaway' }],
      until: { inVehicle: 'getaway' } },
    { id: 'pickup', objective: 'Pick up Dana on {street:pickup}', enter: [{ do: 'mark', at: 'pickup' }, { do: 'route', to: 'pickup' }],
      until: { at: { anchor: 'pickup', r: 8, speedBelow: 3 } }, fail: [{ when: { wrecked: 'getaway' }, reason: 'wrecked' }] },
    { id: 'heat',   objective: 'Lose the cops',                enter: [{ do: 'board', id: 'dana', vehicle: 'getaway' }, { do: 'say', lines: 'pickup' }, { do: 'wanted', atLeast: 2 }],
      until: { wanted: 0 }, fail: [{ when: { down: 'dana' }, reason: 'dana_down' }] },
    { id: 'drop',   objective: 'Get to the garage',            enter: [{ do: 'mark', at: 'hideout' }, { do: 'route', to: 'hideout' }],
      until: { at: { anchor: 'hideout', r: 6, speedBelow: 2 } }, timer: 150, fail: [{ when: { timeUp: true }, reason: 'late' }] },
  ],
  failOn: { wrecked: 'The car is wrecked', dana_down: 'Dana is down', late: 'Too slow' },
  complete: { title: 'Getaway done', sub: '+$400', reward: { cash: 400, unlock: ['park-road-tail'] } },
};
```
- **New conditions** on top of mission.js:61-69: `inVehicle`, `at {anchor|id, r, speedBelow}`, `wrecked`, `timeUp`,
  `seenBy`, `unseenFor`, `inside {area}`, `hour`.
- **New actions** on top of mission.js:73-82: `route`, `say` (hud.say), `board`, `spawn`, `despawn`, `setTimer`,
  `blip`, `card` (#arrive), `camera` (a short scripted shot), `reward`.
- Keep `makeRuntime` (mission.js:11, 58) as the escape hatch for one-off scripted logic.
- A `missions/index.js` registry lists them. The runner hosts one active mission plus free roam, and shows all
  givers when idle.

---

## Q6. Port plan (copy / adapt / rewrite, rough sizes, order)

Sizes: "src" is their lines; "new" is a rough estimate of our resulting lines.

| Their file | Verdict | src | new | Notes |
|---|---|---|---|---|
| characters/guns.js | **Copy** | 340 | 340 | Add the MIT header. Pure three.js. |
| characters/weapons_geo.js | **Copy + retune** | 159 | 160 | Geometry and materials as they are. `HOLDS`, `LEFT_IN_GUN`, `underGrip` need retuning for ours/src/avatar.js's rig. |
| game/bindings.js | **Adapt** | 65 | 80 | Our actions (walk, bike, map, gear) plus theirs (enter, aim, fire, wheel, slots, reload). Touch names too. Generates our controls sheet. |
| game/wanted.js | **Copy + adapt** | 43 | 60 | Swap `G.collision.lineOfSight` for a footprint-grid LOS. Our own event bus. |
| game/weapons.js | **Adapt** | 331 | 300 | Keep `WEAPONS`, jitter, falloff, crimes, melee, grenade physics. Replace `char.*` calls with our avatar API, `G.fx.*` with rocket-fx.js-based effects (muzzle, tracer, blood, impact), `G.mats` with a local material. Launcher: call our rocket.js (destructive) behind a setting, or rockets.js for a light version. |
| game/rockets.js | **Optional copy** | 71 | 70 | Only if we want a non-destructive launcher outside `?boom`. |
| game/wheel.js | **Adapt** | 134 | 150 | Octagon path only (drop `round`). Restyle the CSS. Add touch (long-press, slide). Icons from `weaponOutline` directly. |
| game/police.js | **Adapt heavily** | 236 | 300 | Keep the state machine, tuning, dismount and arrest rules. Replace: spawn points from road-graph nodes out of LOS 100-160 m away; `world.nav` from our graph; doors and officer spawn on our vehicle and character modules. |
| game/nav.js | **Rewrite** | 57 | 250 | Lane graph from OSM road polylines (data/weha-town-streets.json): nodes at shared endpoints and crossings, A* (Dijkstra over about 10k nodes is too slow per frame), lane offsets, one-ways if tagged. Shared with traffic and GPS. Probably overlaps the driving and traffic researcher. |
| game/downed.js | **Adapt** | 103 | 110 | `STANDARD` timings only; drop `WASTED`, `setWasted` and the brand words. Street name from our `#place`. Release points from anchors. Needs a `uDrain` uniform in ours/src/post.js. |
| game/hud.js | **Adapt (widgets only)** | 341 | 260 | Keep objective, wanted, stat/weapon, prompt, say, crosshair, scope, banner/toast, dmg, end screens, fade, in our CSS. Drop radar, drawMap, location and title. |
| game/pause.js | **Adapt** | 233 | 200 | Freeze logic, items, keyboard and pad navigation, FPS stats. New shell = the expanded gear sheet (tabs). Drop the branded shell. |
| game/pause-map.js | **Rewrite** | 49 | 40 | "Embed our full map in the Map tab". |
| game/mission.js | **Adapt** | 141 | 260 | Add anchors, givers, in-place restart, timers, saves, new conditions and actions (Q5). |
| data/missions/free_roam.js | **Copy idea** | 10 | 10 | Becomes the idle state of the runner. |
| game/index.js | **Rewrite** | 178 | 160 | Our `game.js` glue: update order (pause, mission, wheel, downed, player, peds, traffic, police, wanted, HUD), blips, `toolkit.game`. Fix the `debugState` crash (index.js:163). |
| game/placeholders.js | **Copy** | 110 | 110 | Interface spec plus headless test stand-ins until real cars and peds exist. |
| game/reward_camera.js | **Skip** | 128 | 0 | Times Square specific. |
| game/times-square.css, wasted.svg, core/brand.js | **Never** | 115+4+4 | 0 | Trade dress and reserved art. |
| game/vertical.css, vertical_cam.js | **Skip** | 105 | 0 | Filming mode. |
| audio/dsp, engine, oneshots, loops, music | **Copy** | ~1.4k | ~1.4k | Synthesised. Keep the self-test (analysis.js) for agent checks. |
| audio/index.js | **Adapt** | 411 | 330 | Strip `privateMix`, `stage` and `hitReaction`. Map events to ours. |
| audio/hit-reactions.js | **Delete** | 19 | 0 | GTA V voice keys. |
| audio/showcase.js | **Optional** | 120 | 120 | Dev panel. |
| ours/src/minimap.js | **Extend** | (506) | +120 | `setBlips`, rim clamping, route polyline, waypoint on the full map, mission and police layers. |
| ours/src/hud.js / hud.css / index.html | **Extend** | (153) | +150 | New title text and disclaimer, wanted and objective slots, gear-as-pause tabs, prompt chip. |
| ours/src/touch.js | **Extend** | (120) | +120 | Fire, aim, weapon (long-press wheel), enter/exit, handbrake; in-car stick mapping. |
| ours/src/debug.js | **Extend** | (44) | +40 | `toolkit.game`. |
| ours/src/post.js | **Extend** | (302) | +10 | `uDrain` / `uDrainTint` in the composite. |

### Order of work
1. **Kernel** (prerequisite; may belong to the driving and characters research):
   - event bus, `time` with `timeScale` / `realDt`
   - collision adapter: `raycast` against footprints, terrain and targets; `lineOfSight`; `resolveCircle`
   - actor registry
   - bindings.js
   - placeholders.js so the rules run without art

   Check: `toolkit.game.state()` works with box cars and capsule people.
2. **HUD widgets and pause sheet** (ours styled): objective, stars, stat, prompt, say, banner, end, fade; the gear
   becomes pause with Map / Settings / Controls / About. Snapshot each state on desktop and a phone viewport.
3. **Weapons**: copy guns.js and weapons_geo.js; adapt weapons.js and the wheel; touch fire, aim and weapon buttons.
   On foot only.
4. **Wanted, then police**: wanted.js first, driven by crimes (no cops yet: stars rise and decay by the timer). Then
   build the road graph, then police on placeholders: respond, pursue, search, leave, dismount, arrest.
5. **Downed**: DOWN / BOOKED with the post drain; respawn at real public anchors; minimap blips for police.
6. **Missions**: anchor resolver, givers, runner extensions, in-place restart, localStorage. Write 3 missions
   (getaway, courier on the bike, chase) to exercise the conditions.
7. **Audio**: copy the synthesis engine; wire events; the score follows wanted.
8. **Polish**: in-car HUD (mph, handbrake button), full-map waypoint and GPS route, a mission list in pause, a
   disclaimer pass, and MIT notices in LICENSES/.

Total: about 4k lines carried over, of which ~2.3k are copied nearly verbatim (guns, audio, placeholders) and ~1.7k
adapted. About 1k lines are new on our side (nav graph, mission extensions, minimap and touch additions), not counting
the kernel and vehicles.
