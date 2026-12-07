# GTA: Blue Back port: architecture, rendering, build, assets, licences, performance

Research only; nothing was changed in either repo. Paths are relative to /Users/jaydenlin/dev/web/weha-simulator
(WeHa) and /Users/jaydenlin/dev/web/weha-simulator/gta-ref (GTA). Line numbers were checked on 2026-12-06.

## TL;DR

- GTA is a plain ES-module game. Vite does little for it. There are 6 Vite-specific touch points, each a few lines
  (list in section 1d), and no wasm (other than three's meshopt decoder, unused here), no workers and no ?raw or ?url imports.
- Recommendation: **(a) no build step**, with one import map and a small set of edits. GTA's minified bundle would
  save about 0.5 MB gzip on phones, which is small next to the assets and town tiles. An optional CI bundle (c) can be added later
  if profiling shows JS parse time hurts phones.
- **three.js versions do not match.** GTA uses three ^0.187.0 (package.json:13, pnpm-lock.yaml:422); WeHa vendors r170
  (vendor/three/build/three.module.js, `const t="170"`). One page can only run one three, so the new repo must use r187
  for everything. GTA needs `HDRLoader` (core/assets.js:3), which is not in the r170 vendor folder (only RGBELoader). GTA's
  global ShaderChunk patches also match r187 chunk text by string (render/shadows.js:102-110, render/lights.js:25-40).
- **Rendering: keep WeHa's look.js, post.js, shadows.js and sky.js, and port selected GTA pieces into them.** GTA's
  pipeline is a desktop PBR pipeline: an HDR MSAA target, cascaded shadows, a 24-point + 32-spot light pool, a planar
  mirror that redraws the scene, AO, a temporal upscaler and SMAA, with 2k scanned textures. It detects no device and
  has no touch input. On phones it would cost several times WeHa's ~4-5 ms budget. The scanned textures alone are about
  0.4 GB uncompressed on the GPU (estimate below).
- **Assets:** public/ is 112 MB in 201 files. Everything is CC0 (Poly Haven, ambientCG, MakeHuman) except the title
  webp and the 6 Port Authority webps, which are all rights reserved (and include GTA VI campaign art). The OFL font and
  the CMU mocap data have their own terms. No required asset is missing. The missing pieces are tooling (tools/*.mjs,
  tools/blender/, docs/CONTRACT.md), the optional Meshy cars, and a stubbed private audio sample bank.
- **Repo layout:** fork WeHa as the GTA repo and keep weha-simulator as the `upstream` remote. The town stays in src/ and
  data/, and nothing GTA-specific goes there. The GTA layer lives in a new `game/` tree. First add, upstream, one seam
  that turns `runTownWorld` into a library returning handles instead of owning the loop. Merges then stay conflict-free.

---

## 1. Their architecture

### 1a. Boot and module structure
- Entry: index.html:31 `<script type="module" src="/src/main.js">`. The canvas is `#game` and the DOM HUD is `#hud`
  (index.html:28-30).
- `main.js` builds one shared context object `G` (main.js:74-88). It holds THREE, params, level, surfaceAt, groundY,
  a seeded rng, an events bus, time, quality, assets, collision, input, scene, camera, render, mats, mods and hud.
  `window.__G = G` (main.js:89).
- **Module contract:** every system is `export async function create(G)` at a fixed path (main.js:38-43). The world
  order is `street, buildings, props, backdrop, river, vehicles, characters, fx, audio, game` (main.js:44). Each result
  is stored as `G.mods[name]` and `G[name]` (main.js:215).
- **Registration of per-frame work:** `G.onUpdate(fn, order, label)` puts it in a sorted list (main.js:96-97). A
  module's `update` is registered automatically at order `i*10` (main.js:216). LOD runs at 950 (main.js:100), the phone
  at 990 and orbit at 1000.
- **Discovery:** in dev, a HEAD request is sent for each module path and the module is used only if the response is
  JavaScript (main.js:50-55). In a production build, `import.meta.glob` is used instead (main.js:47-48). A missing module
  is skipped, so the game boots without it.
- **Fallbacks by design:** the render pipeline falls back to `core/baseline_render.js` (main.js:122-127), and the
  materials fall back to `core/stub_mats.js` (main.js:169-173). Those two files describe the interfaces
  `G.render` and `G.mats` (baseline_render.js:83-100, stub_mats.js:1-20). This is the seam for plugging WeHa's renderer in.
- **Levels:** levels are data modules loaded with dynamic import (main.js:18). A level exports `{ level, surfaceAt, groundY }`.
  Gameplay reads many level fields: brand, sun, bounds, spawn, playable, lots, curbH, streets, intersections, alleys,
  cells, shots, parked, traffic and others (grep of `G.level.*`). A WeHa level adapter must produce these from the town data.
- **Frame loop:** `tick(realDt)` runs collision.tick, then input.beginFrame, then every updater (each in try/catch, so one
  failure does not stop the others), then `G.render.frame(dt)`, then input.endFrame (main.js:251-271). `G.timeScale`
  provides slow motion. rAF drives the loop with dt clamped to 0.05 (main.js:326-330). Adaptive resolution protects only a
  **30 fps floor**: it steps the pixel ratio down by 0.25 below 28.5-32 fps, to a minimum of 0.75 (main.js:322-358).
  Before Play there is a warm-up loop that compiles shaders and uploads geometry (main.js:303-315; render/index.js:~240-290).
- **Time of day and weather:** `G.tod` holds data presets (src/data/tod.js) with `on()`, `bindEmissive`, `bindColor`
  and `bindUniform` (core/tod.js:28-77). `G.weather` holds eased rain, wet and grip values (core/tod.js:80-107). This part
  does not depend on the renderer and can be reused as-is.
- **Quality tiers:** low, medium, high, ultra and test (core/util.js:47-54). The default is `'high'` on every device
  (main.js:79), because nothing detects phones.
- **Input:** keyboard, mouse with pointer lock, gamepad, and a remote "phone as controller" that works only through the
  Vite dev server's socket.io relay (core/input.js:12-109; phone/link.js:8-10; tools/phone-server.js:108-111). **There are
  no touch controls**: there is no touchstart handler anywhere in src/.
- Size: 180 .js files and about 37.4k lines. The JS is 2.72 MB raw and 0.95 MB gzipped; WeHa's src/ is 2.04 MB raw and
  0.74 MB gzipped.

### 1b. Asset loading
- `core/assets.js:6-46` provides cached loaders: `texture(url, opts)` (returns a texture that fills in later),
  `hdr(url)` (HDRLoader) and `gltf(url)` (cloned per call). A `pending` counter gates readiness (main.js:273-280).
- Asset URLs are absolute and root-based (`/assets/...`): core/sky.js:9, data/tod.js:15/66/127/176, materials/defs.js:14,
  world/props/models.js:11, world/landmarks/port_authority.js:28, game/times-square.css:78. The exceptions use
  `BASE + 'assets/...'` with a fallback to '/' (characters/hero.js:15, characters/ps2.js:12, vehicles/meshy.js:19). Absolute
  paths work at a custom-domain root, as WeHa's CNAME `wehasimulator.jaydenlin.net` is, but they break under
  `user.github.io/repo/`.
- The `assets.json` manifests (core, materials, fx, props, world) record where the Poly Haven and ambientCG downloads
  came from. The downloader is not in the repo, but the downloaded files are.
- Characters come from `manifest.json` plus .glb files (characters/ps2.js:18-21) and `hero.json` plus maps
  (characters/hero.js:24-35). The cars are built in code; the Meshy loader exists but no cars are shipped.

### 1c. Dependencies
- Runtime: `three ^0.187.0` only (package.json:12-14).
- Dev: `vite ^8.3.8`, plus `socket.io` and `qrcode` (package.json:15-19), which are used only by the dev-server phone relay
  plugin (vite.config.js:3,6; tools/phone-server.js).
- three addons imported: BufferGeometryUtils (7 imports), GLTFLoader (4), OrbitControls (1), SMAAPass (1), HDRLoader (1),
  meshopt_decoder (1). They are all imported as `three/examples/jsm/...`; WeHa's import map uses `three/addons/`.
- vite.config.js sets `build.target: 'es2022'`, `hmr: false`, and fs.deny rules (vite.config.js:5-8).

### 1d. Vite-only features actually used (complete list)

| Feature | Where | No-build replacement |
|---|---|---|
| `import.meta.env.PROD` (throws without Vite, because `import.meta.env` is undefined) | main.js:47, 51 | `const PROD = true` plus a static module list, or keep the HEAD-probe path (it already works on any static server) |
| `import.meta.glob([...])` | main.js:48 | static `{ './vehicles/index.js': () => import('./vehicles/index.js'), ... }` table |
| `import.meta.env.BASE_URL` | characters/hero.js:15, ps2.js:12, vehicles/meshy.js:19 | already guarded with a `|| '/'` fallback, so no change is needed |
| CSS imported from JS | game/hud.js:42-43 | `<link rel="stylesheet">` in index.html; `url('./wasted.svg')` in the CSS still resolves relative to the CSS file |
| JSON module import | characters/mocap/index.js:4 | `with { type: 'json' }` (iOS Safari 17.2+) or top-level `await fetch(...)` |
| `define: __RUNOFF_PHONE__` | phone/link.js:10, 53 (`typeof` guard) | nothing to do; the module goes inert, as it already does in a GTA production build |
| bare `three` and `three/examples/jsm/...` | 128 imports | import map: `"three"`, `"three/addons/"`, `"three/examples/jsm/"` |

Not used: `?raw` or `?url` imports, `?worker` imports, `new Worker`, app-level WebAssembly, and SharedArrayBuffer.
meshopt_decoder embeds its own wasm and runs unbuilt, but only the absent Meshy cars use it. The `/* @vite-ignore */`
comment at main.js:54 is harmless.

## 2. No-build or build?

### (a) Vendor as ES modules with an import map (recommended)
- Pros:
  - The WeHa workflow stays as it is: `python3 tools/serve.py`, GitHub Pages from a branch, and all of WeHa's harness,
    bench and screenshot tooling (which loads src/ directly) keeps working.
  - The Vite-only surface is small: about 6 edits, all listed in section 1d.
  - Town files stay byte-identical with upstream, so merges from WeHa stay clean (see section 6).
  - Phones download unminified JS, but the gap is small: GTA's JS is 0.95 MB gzipped, about the same as WeHa's
    0.74 MB, which already ships this way, and both are small next to the tiles. Pages serves over HTTP/2 with gzip.
  - Only the GTA modules the game actually uses are vendored, not all 180.
- Cons:
  - Taking later GTA upstream changes means re-applying the edits. That cost is low because the edits are few and local.
  - There is no tree-shaking or minification. A module waterfall of 180+ files costs some round-trips on a cold
    phone load; preload hints help.
  - three must be the same r187 everywhere, which means upgrading WeHa's town code from r170 (see the risk below).
  - The phone-controller relay is lost. It only ever worked under `vite dev` (phone/link.js:8), and phones need real
    touch controls anyway.

### (b) Add a Vite/pnpm build to the new repo
- Pros:
  - GTA code merges in unchanged.
  - Minification, hashing and tree-shaking.
  - The phone relay keeps working in dev.
- Cons:
  - Pages has to deploy from an Actions artifact, and every edit needs `pnpm dev`.
  - WeHa's ~40 python tools, bench scripts and `?data=` URL flows assume static serving from the repo root, and its
    prefetch in index.html assumes unbundled module timing.
  - Vite would have to copy 456 MB of data/ through `public/`, or exclude and serve it separately.
  - The two repos would diverge in tooling, so upstream WeHa merges get harder.
  - It adds a Node toolchain to a project that deliberately has none.

### (c) Hybrid: no-build source, optional bundled deploy
- Source runs unbuilt, exactly as in (a). A GitHub Action can optionally run esbuild over `game/main.js` (about 1 s,
  with three external) and publish the bundled output.
- Pros: the best of both for phones, if JS parse time ever shows up in profiles.
- Cons: two code paths to test, and Actions-based Pages deploys.

**Recommendation: (a) now, and keep (c) available as an opt-in later. Do not choose (b).** The deciding facts:
- GTA barely uses Vite (section 1d).
- The JS weight difference is about 0.5 MB gzipped.
- WeHa's tooling and data are built around static serving.
- (b) is the only option that makes upstream WeHa merges harder.

**Risk to plan for: upgrading three from r170 to r187 in the town code.**
- It cannot be avoided: one page runs one three, and GTA needs r180+ features (HDRLoader) and r187 chunk text for its
  string patches.
- From r171, `three.module.js` imports `three.core.js`, so the vendor folder needs both files. (From memory; check
  against the r187 tarball.)
- WeHa's own risk is low: it uses only ShaderMaterials, and the only built-in chunks it includes are
  `colorspace_fragment`, `common` and the four skinning chunks.
- It still needs a full WeHa bench and screenshot pass (the plan's ≤6 ms budget, docs/TOWN-EXPANSION-PLAN.md:20) before
  any GTA code lands. Best done upstream in weha-simulator first, so both repos share it.

## 3. Rendering: theirs vs ours

| | WeHa (src/) | GTA (gta-ref/src/render, materials, fx) |
|---|---|---|
| Materials | 13 files of custom ShaderMaterials with shared `LIGHT` / `FOG` / `SHADOW` chunks and `U` uniforms (look.js:79-140, shadows.js:36-46). Painted flat colour, two-tone sun/shade (look.js:14-60), no textures. No MeshStandard anywhere. | MeshStandard/Physical materials with `onBeforeCompile` world-space triplanar surfaces (materials/shader.js:1-8, materials/index.js:1-11). Scanned 1k-2k albedo, normal and ARM maps; wetness, puddles and grime (materials/defs.js:1-60). |
| Lights | Analytic sun term only, with no three.js lights | 3-4 cascade DirectionalLights plus a pool of 24 PointLights and 32 SpotLights on high (12+10 on low), re-pointed every frame with fades, plus spot shadows (render/index.js:151-160; lights.js:1-40) and halo sprites. |
| Shadows | One sun map that follows the view (desk 4096 at ±130 m, phone 2048 at ±95 m), snapped in 16-texel steps and redrawn only when it steps, plus a 6 x 4.5 m character map (shadows.js:1-30) | Patched `lights_fragment_begin` with 3-4 cascades, the far one reaching 620 m; tight cascades draw only small casters (shadows.js:1-20, 102-110). |
| Atmosphere and sky | Painted HDR gradient dome whose horizon matches the fog (sky.js:1-20); a single golden hour | Poly Haven HDRI dome plus a PMREM "street env" IBL (render/index.js:35-69, 105-125). Global fog chunk patch with warm and cool in-scatter and night glow (atmosphere.js:1-30, 52-62). |
| Time of day | Fixed at 12° sun, azimuth 248° (look.js:39-40) | midday, sunset and night presets, switched live (data/tod.js, core/tod.js). |
| Rain | none | Instanced closed-form streaks, splashes, rings and mist (fx/rain.js:1-15), wetness (G.weather), and a planar wet-road mirror (planar.js). |
| Post | Half-float bloom (5 levels desk, 3 on phones), sun shafts, FXAA, neutral tonemap and grade; tiers high and low (post.js:1-40). About 1.9 ms at 1280x800 (TOWN-EXPANSION-PLAN.md:117). | HDR scene with 4x MSAA, half-res AO, shafts, halos, 6-level bloom, composite, SMAA, CAS sharpen and grain, a temporal filter, and a **temporal upscaler on by default** (render/post.js:1-17, 227-345; render/index.js:71, 385). |
| Resolution | Pixel ratio capped at 2 on desktop and 1.5 on phones (town-world.js:56-58, 94) | Native up to 2x; adaptive steps protect only 30 fps (main.js:132-165, 322-358). |
| Measured cost | ≤6 ms budget on both desktop and an iPhone 14 viewport; phone 4-5 ms (TOWN-EXPANSION-PLAN.md) | Their own notes: "2.2 ms of a 17 ms frame at 3456x2234" (render/index.js:436) and "4.4 ms of a 24.5 ms frame" (lights.js:31). "about 2 million triangles per cascade per frame" before caster tagging (shadows.js:16). |

### Keep, adopt or merge? **Keep WeHa's look and post as the base, and merge in specific GTA pieces.**
- Art direction is already decided: "Stylised + GTA polish ... Keep Stanford's painterly base: flat colour, two-tone
  light, no photo textures" (DESIGN.md "Art direction"). GTA's renderer is a photoreal PBR stack; adopting it means
  re-materialling every building, landmark kit, tree and road in WeHa.
- Worth porting into WeHa's pipeline:
  1. `G.tod` and `G.weather` state (core/tod.js). It is renderer-agnostic. Drive WeHa's `U` uniforms and palette from
     presets: golden hour first, night later.
  2. Rain particles (fx/rain.js): one instanced draw, with motion computed in the vertex shader. Rewrite its few
     material hooks to WeHa's `U`.
  3. The managed light pool idea (lights.js), for headlights and sirens at night. Implement it as a small uniform array
     in WeHa's `LIGHT` chunk (for example 8 lights near the camera), not as real three.js lights.
  4. Light halos and the sun-shaft tuning ideas. WeHa post.js already has shafts.
  5. Their warm-up pass, which compiles shaders and uploads geometry before Play (render/index.js:~240-290). This
     matters on phones, where a new vehicle or ped type otherwise hitches.
- Not worth porting: the planar mirror, AO, MSAA plus SMAA, the temporal upscaler, cascades, the HDRI IBL and the
  scanned materials.
- **GTA's gameplay objects must be restyled.** Its cars, peds, weapons and fx ask for `G.mats.get('<name>')`,
  `G.render.addLight` (59 call sites), `G.render.planar`, `G.render.sunDir` and `G.tod.bind*`. Write two adapters:
  - `game/render-adapter.js` implements the `G.render` interface on top of WeHa's post.js, shadows.js and sky.js.
    The shape to copy is baseline_render.js:83-100 (kind, sun, sunDir, sky, planar:null, addLight, lights, resize,
    frame, stats).
  - `game/mats-adapter.js` keeps the stub_mats.js names and maps them to painterly materials using WeHa's `LIGHT`,
    `SHADOW` and `FOG` chunks.
  - Skinned peds also need the skinning chunks, which WeHa's avatar already uses.
- Global chunk patches do not conflict. GTA's fog, light and shadow patches rewrite `THREE.ShaderChunk` only for
  built-in materials (atmosphere.js:52-62, shadows.js:102-110, lights.js:25-40). WeHa's shaders do not include those
  chunks, so even if a GTA module patched them, the town would be unaffected. Even so, do not load render/index.js at all.

### Phone performance if theirs is adopted
- Quality is `'high'` on phones unless `?q=low` (main.js:79). Even `low` keeps 2048 shadows, 2 cascades, the planar
  mirror at 0.5 scale, bloom, and a pool of 12 point and 10 spot lights (util.js:48; render/index.js:151).
- The planar pass draws the whole scene a second time (render/index.js:549). The WeHa town already draws 90-140 calls
  and about 1M triangles per view, so this doubles the main pass, and the cascades multiply the shadow pass.
- Forward PBR with up to 56 pooled lights runs per fragment on every lit material.
- Texture memory, estimated from the files: a 2k RGBA8 map with mips is about 22 MB and a 1k map about 5.6 MB.
  - 2k maps: asphalt and brushed concrete (3 each), plus four sets at 2 maps each = 14 maps, about 300 MB.
  - 1k maps: about 28, about 160 MB.
  - That is about 0.4-0.45 GB of uncompressed GPU textures if all sets load. Each 2k HDRI is about 16 MB as half-float,
    plus PMREM.
  - iOS Safari kills WebGL pages at around 1-1.5 GB total, so this risks crashes before geometry is even counted.
- Expected result: frames several times WeHa's 4-5 ms phone figure. Their own desktop frames are 17-25 ms, and phone
  GPUs are slower. The adaptive scaler would sit at a pixel ratio of 0.75 chasing 30 fps, so the picture would be soft
  and still janky. This is an inference from their numbers; not measured on a phone.
- Conclusion: adopting theirs breaks the "phones must work" requirement (DESIGN.md "Answers"). Keeping WeHa's pipeline
  keeps the phone budget. The game layer must then be benched separately: traffic, peds and physics CPU cost are a
  separate question.

## 4. Assets

### Totals (du, public/ = 112 MB, 201 files)

| Folder | Size | Contents | Licence |
|---|---|---|---|
| materials/ | 51 MB | 14 texture sets (3 maps each): 13 Poly Haven + ambientCG Metal009 | CC0 1.0 (CREDITS.md table; materials/_credits.json) |
| characters/ | 27 MB | 76 peds, 5 cops, kofi and robber .glb (about 250 KB each), manifest.json, hero/ (kofi.glb 2.2 MB plus 15 maps, hero.json) | CC0 1.0 (MakeHuman base mesh through MPFB; dressed and painted by their tools/blender/), characters/_credits.json |
| props/ | 15 MB | 7 Poly Haven models (gltf, bin, 1k jpg) | CC0 1.0 |
| core/ | 9.6 MB | belfast_sunset and kloofendal_48d 2k HDRs | CC0 1.0 |
| fx/ | 4.4 MB | qwantani_dusk_2 2k HDR | CC0 1.0 |
| world/ | 4.4 MB | kloofendal_overcast 2k HDR (CC0) plus port-authority/*.webp (6 files, about 0.3 MB) | the HDR is CC0; **Port Authority textures are all rights reserved** (CREDITS.md "Port Authority intersection") |
| ui/ | 0.74 MB | times-square-title.webp (725 KB), ChangaOne-Regular.ttf plus ChangaOne-OFL.txt | **title art all rights reserved**, in Grand Theft Auto logo style; font under OFL 1.1 |
| favicon.ico | 4 KB | not listed in CREDITS | unknown, so do not ship |

There is also licensed data inside src/:
- `src/characters/mocap/clips.json` (205 KB) is CMU mocap. It is not public domain: it is free to use, including
  commercially, but may not be resold as data, and the site asks for an acknowledgement (CREDITS.md "Motion capture").
- `src/game/wasted.svg` is in src/, so it falls under the MIT code licence. It is an original vector "Wasted" card in
  GTA style, so it carries trade-dress risk but no copyright problem.
- `screenshots/` (776 KB) is not covered by any licence statement, so do not ship it.

### Safe to ship in a public fork
- **Yes:**
  - every Poly Haven, ambientCG and MakeHuman file (CC0)
  - the Changa One font, with ChangaOne-OFL.txt next to it
  - the CMU clips, with the acknowledgement
  - all MIT code, including wasted.svg
- **No:**
  - `public/assets/ui/times-square-title.webp`
  - `public/assets/world/port-authority/*.webp`, which includes GTA VI campaign art owned by Rockstar
  - `favicon.ico` and `screenshots/`, which are unlisted
  - the GTA-flavoured Times Square level data, which is not needed anyway
- Under WeHa's painterly look, most of the asset bytes are unnecessary:
  - Skip materials/ (51 MB) and the 4 HDRs (18 MB).
  - Ship characters/ (27 MB, loaded per type on demand) and perhaps props/.
  - For phones, re-encode textures as KTX2/Basis, or repaint the characters flat to match the look.
- Hosting limits: WeHa's pack is already 415 MB (`git count-objects`), and Pages allows a 1 GB site with files under 100 MB.

### Referenced but missing (the README's "build tools and asset sources not in the repo")
I checked every `_credits.json` entry and every asset path in src/ against public/ with a script. **No asset that the
shipped game needs is missing.** All 4 HDRs, all 14 material sets, all 7 props and all characters exist. What is
referenced but absent:
- **Tooling:**
  - tools/shot.mjs, perf.mjs, proof.mjs, flicker.mjs, vertical.mjs, phone.mjs, anim.mjs, weather.mjs, weapons.mjs,
    westside.mjs, timessquare.mjs, lead_motion.mjs and mocap/bake.mjs and posture.mjs (cited in main.js:21,
    render/index.js:601, fx/showcase.js:17, world/street/selfcheck.js:3, characters/mocap/index.js:1-2)
  - tools/blender/ and hero.py, the character builder (characters/index.js:47; characters/_credits.json notes)
  - docs/CONTRACT.md (main.js:2, render/index.js:1, planar.js:2, materials/index.js:2)
  - the Poly Haven and ambientCG downloader that reads the assets.json files
- **Optional content:**
  - `assets/vehicles/<car>/` Meshy-imported cars car2 "Orsini Candore" and car6 "Orsini Mare". The loader is kept but
    "this edition ships none" (vehicles/meshy.js:1, 21-24; vehicles/index.js:61-63, where the map is empty, so nothing is
    fetched). If they are ever added, note that they are Meshy AI output under Meshy's own terms.
  - The "private" audio sample bank, stubbed out (audio/index.js:36-37 `loadPrivateMix = async () => null`). The public
    build uses synthesised audio only.
  - The hero "lead3" `surface.bin` upgrade path (characters/hero.js:30-31). hero.json has no lead3 entry, so it is never
    requested.
- Consequence: their screenshot, perf and proof harness globals (`window.__advance`, `__settle`, `__stats`) exist but the
  drivers do not. WeHa's own bench tools have to cover the port.

## 5. Attribution the new repo must carry

1. **MIT notices.**
   - LICENSE must keep WeHa's existing "Copyright (c) 2026 Stanford Simulator contributors" MIT notice (LICENSE:3).
   - It must add "Copyright (c) 2026 Patrick Sun" with the full MIT permission text (gta-ref/LICENSE:3-21), because
     substantial portions of GTA code are included.
   - Simplest: one LICENSE listing all copyright lines (Stanford Simulator contributors, Patrick Sun, and the new
     owner) over one MIT text.
   - Also keep the per-file header comments.
   - three.js is MIT; the vendored build already carries its header.
   - Matthew Yu's permission for the full Stanford code (DESIGN.md) should be repeated in the README.
2. **CREDITS.md.** Carry over the rows for each asset actually shipped: source, licence, files. Write "CC0 1.0" for Poly
   Haven, ambientCG and MakeHuman, with links to polyhaven.com/license and docs.ambientcg.com/license. CC0 does not
   require this, but it records where each file came from.
   - State that the MIT licence does not cover the assets.
   - Delete the Port Authority and title-art sections along with those files.
   - If clips.json ships, keep the CMU text: "The data used in this project was obtained from mocap.cs.cmu.edu. The
     database was created with funding from NSF EIA-0196217.", plus the no-resale note.
   - Keep WeHa's data credits: © OpenStreetMap contributors (ODbL), USGS 3DEP (public domain), CT ECO 2023
     orthoimagery (CC0), and "Google Street View imagery © Google" (data/weha.json `credits`). The Google item is still an
     open question in the plan (TOWN-EXPANSION-PLAN.md:105).
3. **OFL font.**
   - Ship `ChangaOne-OFL.txt` (the full SIL OFL 1.1 text with "Copyright (c) 2011, Eduardo Tunni ... Reserved Font Name
     'Changa'") alongside the .ttf, and list it in CREDITS.
   - Do not sell the font on its own.
   - If the font is subset or converted (for example to woff2), that counts as a Modified Version. The OFL then
     requires dropping the Reserved Font Name "Changa" from the font's name, so the simplest course is to ship the .ttf
     as it is.
4. **Fan-project disclaimers.**
   - Keep GTA's line: "This is a fan project. It is not affiliated with or endorsed by Rockstar Games or Take-Two
     Interactive. Grand Theft Auto is their trademark." (gta-ref README "Credits and licence").
   - Keep WeHa's "not affiliated with the Town of West Hartford".
   - Add "not affiliated with Blue Back Square or its owners".
   - Not legal advice: the planned title "Grand Theft Auto: Blue Back" uses the trademark itself. The disclaimer does
     not license it, and WeHa's own DESIGN.md had avoided "the 'GTA' name". The title is a bigger exposure than any code
     or asset. Ask the user to confirm the name is a deliberate choice, and keep it out of logos that imitate GTA's.

## 6. Proposed repo layout and how town work keeps flowing

### Layout: a fork of weha-simulator, with WeHa as `upstream`

```
gta-blue-back/                         (fork of NewYorkImperialist/weha-simulator; WeHa = git remote "upstream")
  index.html          GTA boot page (own file; the WeHa page moves to weha.html or stays index.html upstream only)
  LICENSE             MIT: Stanford Simulator contributors, Patrick Sun, owner
  CREDITS.md          shipped assets, CMU mocap, OSM/USGS/CT ECO, font OFL, disclaimers
  CNAME
  vendor/three/       r187: build/three.module.js + three.core.js, examples/jsm subset  (shared with upstream after the upgrade)
  data/               town tiles, upstream-owned, never edited here
  src/                WeHa town engine, upstream-owned, never edited here
  tools/              WeHa python tools + bench (upstream) ; tools/gta/ for GTA-only scripts
  game/               everything GTA, MIT headers kept
    main.js           G context + onUpdate loop + module table (from gta-ref/src/main.js, import.meta removed)
    core/             util, tod (tod+weather), input (+ touch driving layout), collision, events
    town/level.js     adapter: runs the WeHa town as a library -> G.level (bounds, spawn, sun from look.js, streets and
                      intersections from WeHa road data, lots, curbH), G.surfaceAt/groundY from heightAt
    render-adapter.js G.render on top of src/post.js + src/shadows.js + src/sky.js (addLight -> small uniform light pool)
    mats-adapter.js   G.mats names -> painterly materials on look.js LIGHT/SHADOW/FOG
    vehicles/ characters/ game/ audio/ fx/   (ported from gta-ref/src; css linked from index.html)
  assets/             CC0 subset (characters, maybe props) + fonts/ChangaOne-Regular.ttf + ChangaOne-OFL.txt
```

### Rules that keep merges clean
1. **Make the seam upstream first.** Today `src/main.js:52` hands control to `runTownWorld({ canvas, bar })`, which
   creates the renderer, player, shadows and post itself and runs the loop (town-world.js:74-96, 470-476). Refactor it
   in weha-simulator into `createTown({ canvas, renderer?, bar }) -> { scene, camera, renderer, heightAt, roads,
   buildings, update(dt, focus), render(), dispose }`. Then WeHa's own main.js becomes a thin caller, and GTA's
   game/main.js is another. That is a single upstream PR and benefits WeHa too, for the bike, the rocket and future modes.
2. Also upstream: the r187 three upgrade, any extra hooks GTA needs (a light uniform array in `LIGHT`, a `U.uNight` or
   time-of-day blend, a wetness uniform), and paths taking a configurable data base. **The GTA repo never edits src/,
   data/ or vendor/.**
3. To take new town work: `git fetch upstream && git merge upstream/main`. With rule 2 this is conflict-free. Town fixes
   found while working on GTA are made in weha-simulator and merged down, never the other way round.
4. Keep gta-ref outside the tree, as a reference clone or a second remote. Copy modules into game/ with a note of the
   gta-ref commit (46247fd) in each, so later GTA fixes can be diffed and ported by hand.

### Alternatives considered
- **git subtree** (`game repo/town/` = weha-simulator):
  - Cleaner separation.
  - But WeHa uses page-relative `data/...` and `src/...` URLs (main.js:34; town-world.js:80-82), which would need a
    base-path option.
  - Subtree pulls of a repo with a 415 MB pack are slow, and squashes lose blame.
- **git submodule:**
  - The GTA repo stays small, and Pages checks out public submodules.
  - But it needs the same base-path change, a two-step update, and weha-simulator to stay public.
- The fork is the least work, because both games then share one root, the same paths and the same tools. Its cost is
  the 415 MB of history, which the fork already accepts.
