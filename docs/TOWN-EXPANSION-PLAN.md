# Town expansion plan (working file for the autonomous loop)

Goal: expand WeHa Simulator from West Hartford Center to the rest of town at the quality of the current default
route (`/?data=weha`): walkable streetscape, hand-detailed buildings, same renderer, look, interaction and performance.
`/?data=weha-town` (src/town-world.js) is a rough GIS blockout: NOT the visual direction. Use its data
(CT 2023 footprints, town OSM bake, tiles, boundary, coordinate transform in docs/town-streaming-implementation-plan.md)
only as spatial input.

## Rules (from the user, 2026-12-05)
- No Google Street View for now (user, 2026-12-05: not banned, set aside because it would be slow): no scraping, no
  screenshots, no use of data/google-streetview/, no licensing/capture work unless the user asks again.
  Reference sources allowed: OSM, CT ECO / CT Geodata (CC0 footprints, LiDAR, 2023 orthoimagery), USGS, Wikimedia
  Commons, Flickr/Openverse CC images, town and news articles viewed by a person-like single fetch.
- Default experience stays intact. Never replace `/?data=weha` with a prototype. New work is opt-in until it matches.
- Do not publish, push or deploy. Work on local branch `town-expansion`; commit each verified stage locally
  (stage only the files that stage changed; no Co-Authored-By lines). Never `git push`.
- Preserve existing uncommitted work. Do not commit, revert or build on the Street View-derived sign edits
  (src/landmarks/center-b-977.js, center-b-lasalle.js, center-b-north.js, sign-text.js); they await the user.
- Never use Codex. Verify every stage in the browser: desktop + iPhone 14 screenshots, bench, no console errors.
  Budget: desktop ≤ ~6 ms, phone ≤ ~6 ms p90 at the spawn and in each new area.

## Stages
0. [x] Baseline: run both routes, screenshot spawn + 3 views each, bench, note in the log below.
1. [x] Center finish, polish (agreed order, Stanford first): grass and lawn detail, better trees (branches, clusters,
       a few pines), HUD/type styling and grade, ported from ~/dev/web/stanford-ref where it fits.
2. [x] Center finish, buildings: every remaining generic building inside the Center core (roads.js CORE) and along
       Farmington/Main/LaSalle/Isham/Raymond/Memorial/Park gets a hand-built model at LiDAR heights.
3. [ ] Expansion architecture: extend the production pipeline (fetch_campus.py + LiDAR heights + streets + roads shader
       + buildings/trees/landmarks) to districts beyond the Center bbox, streamed in chunks near the player, in the
       Center's coordinate frame. Opt-in route (e.g. `?data=weha&town=1`) until it matches the default.
4a. [ ] Town-wide data enrichment (user approved 2026-12-05): CT parcel/CAMA assessor data (style, year built,
       stories, exterior wall, roof cover), CT ECO 2023 3-inch orthoimagery (roof colour, parking lots, driveways, pools,
       courts, lawns vs pavement), 2023 LiDAR tree positions/heights; then the renderer reads them.
4. [ ] Landmarks outward (user priorities first: Bishops Corner, Hall and Conard high schools), corridor by corridor: Farmington Ave west to Mountain Rd and east to Prospect; North Main to
       Bishops Corner; South Main to Elmwood/New Britain Ave; Park Rd. Hand-build landmarks per corridor.
5. [ ] Ring 2: Bishops Corner, Elmwood, Park Road, Corbins Corner, Elizabeth Park, University of Saint Joseph, etc.
6. [ ] Make the expanded world the default only after the user approves.

## Log (newest last: date, stage, what changed, commit, bench, screenshots)

- 2026-12-05, stage 0 (baseline). Branch town-expansion from main 0de4c65. Served on :5400.
  - `/?data=weha`: desktop 5.8 ms (p90 6.6, 110 calls, 981k tris), phone 4.3 ms (p90 4.6, 89 calls), glError 0, no errors.
  - `/?data=weha-town`: desktop 5.9 ms (p90 7.1, 139 calls), phone 4.7 ms (p90 5.0, 108 calls), no errors. At the spawn it
    looks close to the Center (it reuses Center data and landmarks); outside the Center it is the CT-footprint blockout.
  - Screenshots: /private/tmp/claude-501/s/294307379169/scratchpad/town/base/{center,town}-{desk,phone}.png
  - Found for the user (not changed): commit 0de4c65, already on main and live, includes Street View-derived edits
    (blue-back-cheesecake, center-a-max-block, center-c-byline, center-c-north-main, center-d-strip, center-d-whole-foods)
    and data/weha.json now credits "Google Street View imagery © Google" on the default route. QUESTION FOR USER: keep,
    or revert those to the pre-Street-View versions? The loop does not build on them either way.

- 2026-12-05, stage 1 (part: HUD + grade, grass). Agents ported Stanford-style HUD/title/type, a deeper grade, and
  streamed wind-blown grass with mowing stripes and leaf litter (src/grass.js, TURF block in terrain.js).
  Verified alone in a clean worktree (HEAD + these files), no errors on both routes, glError 0:
  - spawn desktop 6.4 ms (p90 8.0, 112 calls), phone 5.0 (p90 5.3, 91); Town Hall lawn desktop 7.4 (p90 10.0), phone 5.0
    (p90 7.7). Machine was loaded by the tree agent; re-bench when quiet (budget ~6.5 desktop).
  - `?data=weha-town` desktop 6.6 (p90 8.5), phone 5.0, no errors (no grass there by design).
  - Screenshots: scratchpad/town/s1/{center,town,hall}-{desk,phone}.png; agent sets in scratchpad/s1-hud, s1-grass.
  - Toggles: `?grass=0|low|high`, `?title=0|1`. `window.__grass` debug global is still set unconditionally.
  - Trees part still in progress.

- 2026-12-05, stage 1 (part: trees), commit de99b27. Stanford-style branching trees (src/tree-kit.js, tree-presets.js):
  maple, oak, pear street tree, honey locust, white pine, spruce, half-bare maple; leaf-card crowns, foliage light,
  near tier culled to view, far tier lumps/cones. Verified alone in a clean worktree, no errors, glError 0:
  spawn desktop 6.9 ms (p90 10.1, 110 calls), phone 4.8 (p90 6.1, 88); residential (-402,95) desktop 6.6 (p90 9.5),
  phone 4.2 (p90 8.5); `?data=weha-town` desktop 5.8, phone 4.9. p90 spikes were with three building agents running.
  Agent A/B: +0.1 ms at the spawn, up to +0.8 desktop / +0.5 phone in tree-heavy streets.
  Screenshots: scratchpad/town/s1/t-*-desk.png and -phone.png; agent sets in scratchpad/s1-trees/before and after.
  Stage 1 not ticked yet: needs a quiet-machine bench pass (and a perf trim if over budget).
  - FOUND: `center-c-byline.js` (committed in 0de4c65, live) throws "Y is not defined" at its Street View-derived logo
    line, so the Byline may fall back to a generic box on the live site. The uncommitted center-b-977.js edit throws
    "bw is not defined". Both are inside the Street View edits awaiting the user; not changed by the loop.
    QUESTION FOR USER: revert those Street View edits (fixes both), or keep them and fix the bugs?

- 2026-12-05, stage 2 (Center buildings), commit 3c6b993, then landmark batching commit c3dda43.
  - 58 more hand-built buildings (center-e west/LaSalle 23, center-f North Main/Brace/east Farmington 19, center-g
    Raymond/Isham/police HQ/Bethany Lutheran/South Main 16); 112 landmarks total. Sources: OSM, USGS 2016 LiDAR,
    we-ha.com, listings, KBA Architects, blcwh.org, Commons, a few Esri tiles; no Google. Many facades are a best
    guess (listed in the agents' reports, scratchpad/s2-west, s2-north, s2-east).
  - Landmark batching (src/landmarks/index.js batchByCell): meshes on the shared material merge per 150 m cell.
    Quiet machine, clean worktree, no errors, glError 0 (before -> after batching):
    spawn desktop 7.2 -> 6.4 ms (calls 129 -> 89), phone 4.9 -> 4.9 (99 -> 67); LaSalle 6.4 -> 5.5; North Main 6.5 -> 6.4;
    police HQ 5.9 -> 5.8; `?data=weha-town` desktop 6.9, phone 4.8. Screenshots: scratchpad/town/s2/ (b-* = batched).
  - Stages 1 and 2 ticked. Remaining generic buildings in the Center bbox are houses and garages on residential
    stretches (Brace, Ellsworth, Park, Farmington west of Walden); they get the residential pass in stage 4.

- 2026-12-05, stage 3 (data half), commit 642be0a. tools/town_heights.py measures every town footprint from the
  CT 2023 3D Buildings scene service (CC0) over the CT ECO 2023 bare-earth DEM: h, roof (gabled/hipped), roof_shape,
  roof_pitch, h_eave, h_max, ground_navd88; 24,951 / 24,954 measured. Center check vs data/weha.json (2016 LiDAR):
  median +0.10 m, p90 0.30 m. Tiles re-exported (14 -> 17 MB). Fields documented in
  docs/town-streaming-implementation-plan.md "Building heights". Town route still loads, no errors (desktop 6.7 ms,
  phone 4.9 at (-1500,-800)); nothing visible changes until the runtime half reads the fields.

- 2026-12-05, stage 3 (runtime half), commit e2f07f2. `?data=weha-town` now builds each 1 km tile with the production
  pipeline (build steps are generators pumped under a per-frame budget; shared lattice heightfield so seams match;
  per-tile surface field with 40 m neighbour margin; shared tree renderer; lazy per-tile grass; per-tile minimap layers;
  Center landmarks transformed in). Default route diff vs before: at most 0.08% of pixels differ by >8 (idle pose,
  grass sway). Agent walk test, 4.7 km across 6+ tile edges: desktop p99 21.9 ms, max 67; phone p99 19.8, max 41.
  My checks (no errors, glError 0): default spawn desktop 5.9 / phone 4.7; default Town Hall lawn desktop 7.8-8.7 /
  phone 5.2 (same as HEAD before this change: 8.0 / 5.7, so not a regression, but over budget since trees+grass);
  town spawn 6.7 / 4.2; town (-1100,1700) after tiles ready 6.7 / 3.7; dense woods (-2300,-150) desktop 11.3 (2.5M
  tris) / phone 4.7. Screenshots: scratchpad/town/s3/, agent set scratchpad/s3-runtime/t2 (town) and after2 (default).
  Stage 3 NOT ticked yet. Open: desktop GPU over budget in woods / tree-heavy residential and on the default Town Hall
  lawn; one ~50 ms grass build step; litter and tree shade stop at tile edges; long town credits overlap the key-hint
  pill on desktop; far ground beyond loaded tiles is plain colour.
  - FOUND: index.html phone mini-credit reads "© OSM · USGS · Google" (follows the Google credit in data/weha.json);
    resolves with the user's Street View decision.

- 2026-12-05, stage 3 (perf/seams close-out), commit 8a272e7. Per-tile landmark hook (`toolkit.town.landmarks()`),
  Center landmark datum fix (town NAVD88 zero 46.63 vs Center 39.51: the floating buildings the user saw now sit on the
  ground), litter / tree shade / lane dashes continue across tile seams, grass mask build chunked (~50 -> 15 ms step),
  cheaper far tree blobs past 300/700 m (`?farlod=0`), near-tree LOD opt-in (`?treelod=1`), desktop credits on one line.
  Default route diff vs before within run-to-run noise except far-blob outlines in the high overview.
  Clean worktree, no errors, glError 0: default spawn desktop 5.5 / phone 4.9, residential 5.6 / 4.3; town spawn
  7.4 / 3.9; town Center 5.5 / 3.6; town woods 8.3 (1.9M tris, was 10.5-11.3) / 4.5. Screenshots: scratchpad/town/s3c/,
  agent set scratchpad/s3-perf/out/ (fin5461-* after, fin5462-* before, diffO-* default-route diffs).
  Stage 3 still NOT ticked: desktop woods (8.3) and default Town Hall lawn (~8-9) over budget; build steps for surface,
  trees and minimap still 27-34 ms. Agent's measurements: post-processing ~1.9 ms, sky ~0.8 ms at 1280x800; woods
  are triangle-bound.
  - Parking lots render as lawn behind Farmington Ave (user report): data gap, not renderer. OSM maps only the L-shaped
    aisles (about half of each lot); same on both routes. Fix comes from stage 4a lot outlines as k:'paving' areas;
    the default route's data/weha.json needs the same outlines afterwards.

- 2026-12-05, stage 4 (part: Bishops Corner, Hall and Conard high schools), commit 5e22d7d. 18 Bishops Corner
  buildings (town-bishops-*.js; the real intersection is town (851,-2564)), Hall main + stadium, Conard main + stadium +
  team house + 2 dugouts (town-hs-*.js). Sources: OSM, CT 2023 3D Buildings, CT ECO Ortho_2023, Esri imagery tiles,
  Commons/Flickr-via-Openverse photos, we-ha.com, Patch; no Google. All 25 builders verified built in a clean worktree,
  no new warnings (only the existing Byline "Y is not defined"), glError 0. Bench: default spawn 5.5 / 4.4; Bishops
  5.5 / 4.1; Hall 6.7 / 3.9; Conard 7.0 / 4.2 (desktop / phone ms). Screenshots: scratchpad/town/s4c/, agent sets
  scratchpad/s4-bishops/shots/ and scratchpad/s4-schools/shots/ (f-* final). Guessed: facades without photos (post
  office strip, gas stations, fire station, Crown, Staples, Conard walls and windows), pylon prices.
  Open: Bishops and school lots render as grass (same data gap); running tracks are missing from the tile data; trees
  stand on Conard's football field (tree placement should avoid pitches).

- 2026-12-05, stage 4a (data), commit 9fd997a. Town-wide enrichment in data/weha-town-buildings-2023.json and all
  76 tiles (tools/town_cama.py, town_ortho.py, town_trees.py, town_rasters.py; fields in
  docs/town-streaming-implementation-plan.md "Town-wide enrichment"): CT CAMA/parcel assessor fields (CC0 layer; main
  buildings 98-99.6% covered), 2023 ortho roof colour (98.2%), 840 parking lots + 18,221 driveways as k:'paving'
  areas, pools/courts and a 2 m land-cover raster (`landcover_2023`), 151,912 LiDAR tree tops (`trees_lidar`).
  Tiles 17 -> 36.5 MB. Verified: town route loads with no errors, glError 0; interleaved A/B at Bishops Corner desktop
  6.6 -> 6.0 ms, phone 3.6 -> 3.4 (no cost). The Center lots north of Farmington are now paved (top-down before/after:
  scratchpad/town/s4a/top-AB.png). Screenshots scratchpad/town/s4a/. Not yet read by the renderer: assessor style
  and walls, roof colour, pools, courts, land cover. Default route still lacks the lot outlines; a Center-frame copy
  is ready at scratchpad/s4a-data/center-paving-ortho2023.json. Vintage gap: assessor 2025-26 vs imagery 2023.
  Still open stage 4a: renderer reads the new fields (style/material, roof colour, pools, courts).

- 2026-12-05, stage 4 (part: Farmington Ave, Mountain Rd to Prospect), commit (see git log, "Farmington Ave
  landmarks"). 16 buildings (town-farm-*.js): St John's Episcopal, Beth Israel, Farmington Ave Baptist, Stop & Shop,
  Mountain Rd strips, Delicacy row, Sunoco (town route only); St Thomas church + school, Beth David, the Armory, 830
  Farmington, St James's (inside the Center bbox, keyed on Center OSM ids, so they also appear on the default route,
  in line with stage 2's Farmington scope; drop `...FARM_CENTER` in index.js to undo). Clean worktree, no new errors,
  glError 0. Default spawn 5.6 / 4.7; default St Thomas A/B (before -> after) desktop 8.3 -> 7.2-8.1, phone 5.7 ->
  6.2 (+1 call, +4k tris, within noise; that spot is over budget before and after, 149 calls); town St John's 8.1 /
  5.0; Mountain Rd 5.6 / 3.7. Screenshots: scratchpad/s4-farm/shots/final/, scratchpad/town/s4f/. Guessed: most
  facades without photos (Baptist steeple above 16.6 m, Stop & Shop, strips, Sunoco, Beth David, St Thomas School).
  University of Saint Joseph is on Asylum Ave, not this corridor: next corridor.

- 2026-12-05, user decision: the user asked for their own home to be modelled exactly (high priority; footprint
  ct23/735092/0, kept anonymous in code as "residence"). The user explicitly allowed ONE owner-provided street-level
  screenshot of that house as an artistic reference (scratch only, not in the repo, not a texture).
  Clarified by the user: Street View is not banned; it is set aside for now because a Street View capture pass would be
  slow. The loop still does not use it unless the user asks.

- 2026-12-05, stage 3 (trees off fields + town tree tiers), commit 4505529. Planted trees keep clear of pitches and a
  400 m track-shaped zone around football-sized pitches (Conard, Hall, Kingswood Oxford); removed trees are "ghosts" so
  the default route is otherwise identical (agent diffs within run-to-run noise, scratchpad/s3-trees2/out/dd-*).
  Town route: near-tree LOD on (`?treelod=0`), 167 m far cells, simpler far shapes at 220/450 m: woods 2.0M -> 1.2M
  tris; agent GPU timers woods 6.97 -> 6.59 ms, Conard 4.92 -> 4.30, Hall 4.73 -> 4.25. Draw calls rise (woods 52 ->
  94). My clean-worktree check: no errors, glError 0 (machine load 14, absolute ms not meaningful). Screenshots
  scratchpad/s3-trees2/out/fin-* and base-*; scratchpad/town/s3t/. LiDAR trees still not read by the renderer.

- 2026-12-05, stage 4 (part: USJ, Asylum Ave, North Main), commit e7477fa. 25 builders (town-usj-*.js,
  town-nmain-*.js): 16 USJ buildings, Elizabeth Park Pond House, 6 American School for the Deaf buildings, and First
  Baptist + Universalist churches inside the Center bbox (also on the default route). Clean worktree: no new errors,
  glError 0, all listed in toolkit.town.landmarks(). Benches taken at load 10-16 (USJ lawn desktop 8.0 / phone 7.8;
  ASD 14.6 / 4.0): re-bench on a quiet machine. Screenshots scratchpad/s4-nmain/shots/f-*, scratchpad/town/s4u/.
  Guessed: most USJ walls except McDonough/chapel/O'Connell, steeple tops, the Pond House beyond footprint+heights.
  North Main between the Center and Bishops Corner has no other landmark-grade buildings (houses, small offices).

- 2026-12-05, stage 4 (residence), commit 8aabf8f. The user's own home, hand-built (src/landmarks/town-home.js,
  anonymous in code): CT 2023 roof-mesh massing (main ridge 8.1 / eave 5.25, garage wing 4.94 / 2.83, rear bump),
  lot from 2023 ortho + DSM (driveway, walk, beds, shrubs, retaining wall, lot conifers), front matched to the
  owner-provided reference. No errors, glError 0; desktop 6.9 / phone 4.2 ms. Screenshots scratchpad/home/shots/
  (f-* final, cmp-top*-vs-ortho.png). Open (in progress, other agents): spurious generic trees on the lot and missing
  LiDAR trees; sidewalk drawn on the wrong side of the street; terrain step at the retaining wall too shallow.

- 2026-12-05, stage 4a (renderer: buildings), commit b5c5211. src/house-style.js + buildings.js: assessor style,
  wall, stories, year, roof structure, land use, units and imagery roof colour drive wall finish, palette, windows,
  shutters, chimneys, porches, porticos, dormers, gambrel and L/T cross-gabled roofs; 19% of houses that were flat
  boxes now get proper roofs. Inert until town-world.js passes the tile record as `ct` (one line, requested from the
  trees agent who owns that file). Default route identical (agent: desktop 0.00-0.01% except idle pose). My check:
  no errors, glError 0 on both routes (machine loaded, town bench not meaningful). Screenshots
  scratchpad/s4a-bldg/shots/portraits-AB-*.png, town-AB-*.png. Building build step per dense tile ~36-52 -> ~80 ms
  total, still yielded in ~4 ms slices.

- 2026-12-05, stage 4a (renderer: LiDAR trees + assessor styles live), commit a9343b6. Town tiles plant the 2023
  LiDAR tree tops (real positions, heights, crowns; species from conifer flag/height/crown shape; OSM trees within
  3 m become street trees); procedural only on 4 edge tiles without LiDAR. town-world passes the tile record (`ct`)
  so b5c5211's assessor styles now show. At the residence: 4 spurious trees gone, 6 of 8 real trees present (the
  2 small "trees" are a neighbour's roof edge in the canopy raster). Woods 1.08M -> 0.61M tris, tile build 3-4 s ->
  0.5 s. Default route: same 7,877 trees, agent frozen-frame diffs at noise; my check no errors, glError 0 (default
  spawn now 92 calls / 876k tris vs 90 / 872k before: small, from the near-tier cull reach; watch on a quiet bench).
  Screenshots scratchpad/s4a-trees/shots2/{base,new}-*, scratchpad/town/s4lt-*.

- 2026-12-06, side feature (user request): rocket launcher, commit (see git log "Rocket launcher"). src/rocket.js +
  rocket-fx.js, wiring in player.js/hud.css; gated like fly mode (localhost or ?boom). Buildings collapse into rubble
  after 1-2 hits (both residences and a generic house tested, walk-in check passes). Clean worktree: no errors,
  glError 0 on default and town routes; default spawn desktop 5.8 / phone 5.9 (machine busy). Agent screenshots
  scratchpad/rocket/sheet-*.png. Collapse work ~25-50 ms spread over 5-13 frames (max step 7.4 ms desktop).
- 2026-12-05/06, deploys approved by the user: main fast-forwarded to 0c7bace (stages 1-4 so far + Byline fix) and
  then 50f08cd (residence 2). The user said the two residences may be public. Later work stays local until approved.
- 2026-12-06, stage 4 refinement (449678e, local): sidewalk sides are now data-driven town-wide
  (tools/town_sidewalks.py: OSM sidewalk tags, then 2023 ortho NDVI profiles, then same-street fill; imagery
  disagrees with mapped OSM sidewalks 0.9% of the time). Fixes the false house-side walk on the residence's street
  and on West Ridge Dr. tools/town_terrain_detail.py adds a 1 m DEM patch (terrain.detail) blended into the lattice
  at the residence back yard: the retaining wall now drops 1.43 m (DEM ~1.4). export_town_tiles.py keeps both.
  Clean worktree: no errors, glError 0; town at residence desktop 8.1 / phone 4.2 ms; default spawn 6.5 / 4.8.
- 2026-12-06, default route parking (baed60f, local): tools/merge_center_paving.py merges the town tiles' 2023 ortho
  lots (121 pieces) and street-connected driveways (699) into data/weha.json, cutting streets + sidewalk bands, green
  areas and buildings; Center lots now read as asphalt. Credit "Parking outlines: CT ECO 2023 orthoimagery (CC0)".
  Then (next commit) trees.js seeds each candidate's random numbers from its position, so paving/road edits no longer
  reshuffle every generic tree (one-time reshuffle). Spawn desktop 5.8 / phone 4.8 ms; no errors, glError 0.
- 2026-12-06, stage 4 South Main / Elmwood / Corbins Corner (see commit before this log, local): 39 builders in
  town-smain-*.js / town-elmwood-*.js (makeSM kit; SMAIN registry), incl. Noah Webster House, Elmwood churches,
  Fire Station 3, Faxon Library, Corbins Corner strips, WVIT. Facades of most shops/offices are guessed (documented
  in the agent report). Clean worktree: no errors, glError 0; desktop 5.6-6.8 / phone 3.4-4.3 ms at S Main x NB Ave,
  Elmwood, Corbins; default route unchanged (6.6 / 4.8).
- 2026-12-06, stage 4 Park Rd + Elizabeth Park (local): town-park-*.js / town-epark-garden.js (PARK, EPARK,
  PARK_CENTER). Rose garden, greenhouses, One Park, Playhouse on Park, Quaker Diner, Hall's Market etc. Facades and
  bed layout approximated from ortho + text sources (no ground photos). PARK_CENTER (Quaker Lane store, Knight Hall,
  Butler Florist) also draws on `/`. Clean worktree: no errors, no landmark warnings, glError 0; default spawn
  6.4 / 4.8 ms; agent quiet-machine benches 6.2-8.1 desktop / 3.4-4.4 phone along the corridor.
- 2026-12-06, stage 4 east corridors (local): town-east-*.js (makeEA on makeSM; EAST), 49 builders on Albany Ave
  east, Prospect Ave / Kane St, New Park Ave and the Boulevard at Prospect (93k tris total). Facades guessed. All build
  without warnings; default route unchanged. Agent benches desktop 5.1-8.1 / phone 3.6-5.1 ms.
  Known gap: Prospect Plaza (Kane St) parking reads as lawn on the town route; ortho paving missed it. Residence 2
  "possible spurious tree" checked against the owner's screenshot: it is the real Japanese maple, kept.
- 2026-12-06, stage 4a pools + courts (local): 102 OSM + 462 ortho-detected pools (recall vs OSM 52%, precision
  ~85% on a sample), 129 OSM courts; turquoise water with coping/deck, coloured courts with lines, nets, hoops and
  tennis fences. Center gets 42 pools + 5 courts. Clean worktree: no errors, glError 0 on `/`, `?data=weha` and
  town; default spawn 5.8 / 5.0 ms (+3 calls, +9k tris); town at residence 7.5 / 4.4 (+10 calls). No collision yet.
- 2026-12-06, stage 4/5 schools (local): town-schools-*.js (makeSchool kit; SCHOOLS), all 14 public elementary and
  middle schools, heights from CT 3D 2023, layout from the ortho, facades guessed. Morley (Center OSM id) also on `/`.
  Whiting Lane's CT footprint merges 759 Farmington Ave (drawn as a plain office). A/B: +1 call, ms within noise.
  Desktop is 7-9 ms at several school spots with or without them (stage 3 perf still open); phone 3.3-5.2.
- 2026-12-06, stage 3 perf pass (local): profiled per subsystem (frame is GPU-bound; ~2 ms floor; terrain 0.9-1.4,
  buildings 0.2-1.0, far Center landmarks 0.8-1.1 ms at 1-2 km). Added src/lod.js far levels for landmark batches
  and 16-texel shadow snapping. Desktop 8.2-9.1 -> 7.7-8.3 ms at Bugbee/Morley/Boulevard/Prospect; walking p90 down
  ~1 ms; `/` unchanged; phone within budget. Desktop still over 6 ms on the town route: closing the gap needs look
  changes (shorter far-tree range, cheaper post, lighter shaders, fewer-card tree shadows) -> ask the user. Stage 3
  stays unticked.

- 2026-12-06 — Pool and court collision. buildPoolsCourts returns colliders in the 16 m building Grid: pool coping ring blocks like a footprint (0.9 m above the coping, higher than a jump), fences are thin walls with an anti-tunnel check for sprint/bike. Data has no gates, so each court fence gets one drawn 1.5 m gate mid longest side. Town route picks colliders up per built tile (obstacleIndex), so they follow streaming. Camera and rocket still see buildings only. Bench unchanged (clean worktree: `/` 5.4/4.8 ms, town 7.4/4.1 ms, no errors).

- 2026-12-06 — Missing lots on the town route (Prospect Plaza). town_ortho.py masked streets only from the tile's own clipped data, so in the 20 m margin a lot merged with lots across Prospect Ave and was dropped whole when its representative point fell in Hartford. Now: street/sidewalk/water mask includes the 8 neighbour tiles, parking/driveway pieces are clipped to the tile square and town line instead of kept/dropped whole, and --tiles runs keep other tiles' roof colours and manifest counts. 68 tiles regenerated (pools/courts, walk sides, terrain detail untouched); parking polygons 840 → 1,075, OSM-validated precision 39% → 49%. Re-ran merge_center_paving.py for `/`. Known leftovers: a shaded lot near (2740, −600); false imagery pools near (1090, 3171) and (2810, 4409). Bench (clean worktree): `/` 6.6/4.9, town spawn 7.0/4.2, plaza 6.3/3.5 ms, no errors.

- 2026-12-06 — Parks, second batch (town-parks2-*.js, PARKS2): Westmoor Park (Flagg homestead office/education centre with greenhouse, long barn, L animal barn with solar panels, paddocks, pasture fence and animals, carriage barn, picnic pavilion), Beachland (creamery clubhouse, garage, pool bathhouse, shed), Fernridge pool bathhouse (keyed by Center OSM id, also on `/`), Wolcott concession building, Elizabeth Park service garage, shop, storage barn and shed. Forms from CT footprints, 2023 lidar and aerial; facades are guesses. Skipped Wolcott ct23/734453/0 (unclear footprint). Bench within noise (clean worktree: `/` 6.3/5.0, Westmoor 7.8/4.1 ms, no errors or warnings).

- 2026-12-06 — Park Rd commercial strip (town-parkrd-*.js, PARKRD): 54 buildings from Quaker Lane South to Prospect Ave (named restaurants, Europe Grocery, Valero station with canopy and price pylon, Webster Bank, shop rows, brick mixed-use blocks, frame houses and three-deckers keyed by id only) plus 3 on Kane St / Oakwood Ave. Existing PARK / PARK_CENTER landmarks untouched. Tenants from listings, bays and facades guessed. Trout Brook Dr commercial sits in the Center bbox and needs Center-frame builders: not done. Bench within noise (clean worktree: `/` 6.4/5.2, Park Rd 7.5/4.0 ms, no errors or warnings).

- 2026-12-06 — East Center bbox commercial (town-troutbrook-*.js, TROUTBROOK, Center OSM ids, both routes): Shell at Farmington Ave / Trout Brook Dr with canopy and pylon, the unbranded station across Farmington Ave, Butler's second shop and garage, BrightPath on Park, and the Park Rd buildings between Butler's and Quaker Lane South (gambrel helper added). Kane St / Oakwood Ave turned out to be outside the bbox (already in PARKRD). Not yet built in the bbox: Farmington Ave east blocks (x 730–1060 Center), a Boulevard office, the Garden Lane tennis club. Facades and canopy sizes guessed. Bench within noise (clean worktree: `/` 6.3–7.1/4.8–5.2, town 7.6/4.2 ms, no errors).

- 2026-12-06 — False imagery pools. Dark-blue cars, tarps and shadows inside imagery lots became holes in the lot polygon, so the "not on a lot" check missed them. town_pools_courts.py now measures ring_lot (share of the 0.6–1.8 m ring on imagery lots); above 15% a patch must be teal and have a bright deck or be ≥ 60 m². 55 false pools removed (54 of 55 confirmed false by crop; one covered real pool lost), OSM recall unchanged at 51.5%. 20 tiles + manifest + data/weha.json (Center pools 42 → 40). Not fixed: the lot near (2740, −600), whose aisle OSM maps as a residential street, so the street mask cuts it up; a side-of-street recovery was tried and reverted (mostly picked road surface). Also left: a large pool deck near (2810, 4409) reads as asphalt. Bench (clean worktree): `/` 6.2/4.9, town 7.1/4.4 ms, no errors.

- 2026-12-06 — Farmington Ave east of Trout Brook (town-troutbrook-farmeast.js, in TROUTBROOK, Center OSM ids, both routes): 854 office, 850 house-office and garage, 844 two-storey shops, 842 retail house, Butterfly Restaurant (hip roof with dormers, red entry canopy), AAA office, 818 commercial, a 3-unit house (id only), 1340 Boulevard office (former Kingdom Hall), Fernleigh Lawn Bowling Club clubhouse (the brief's "tennis club"). Heights from CT 3D + DSM; facades guessed. ~10.7k tris, +1–2 calls, bench within noise (clean worktree: `/` 6.2/4.4, town 6.9/4.3 ms, no errors or warnings).

- 2026-12-06 — Visual QA sweep (both routes, 800 m town grid + every landmark area, 400 m Center grid, desktop + phone): no floating/sunk buildings, doubled landmarks, missing textures or console warnings found. Fixed: (1) straight ridges running to the horizon past the town data (lattice clamped to the edge row; now blends into a widening blur), (2) far ground colour brighter than the tiles (FAR_GROUND), (3) water reading as ice in the low sun (palette.water #7d9aa8 → #4d7a93), (4) dark rays on the `/` apron (rim normals carried 8 km; apron now uses blurred rim normals). Left: hairline/tone step at 1 km ground-paint seams (needs per-tile canvas overlap in ground.js), hard edge between painted tiles and plain far ground. Bench unchanged (clean worktree: `/` 5.9/4.8, town 6.9/4.4 ms, no errors).

- 2026-12-06 — Town ground-paint seams. Two causes, both in the ground shader: (1) the ground lookups and fwidth sat inside `if (!off)`, so 2x2 pixel quads straddling a tile edge got undefined derivatives (wrong mip, a hairline, pale specks); tiles now flag their meshes as never off-data (`/` keeps the branch for its apron), and the stripe texelFetch is clamped. (2) each tile canvas stopped at its rect, so clamped sampling made a hard texel step; tile canvases now paint 8 texels past every edge from the same world-anchored sources and the shaders map through the texture's world rect. Canvases 1500² → 1516² desktop, 1000² → 1016² phone. `/` pixel-identical within run noise. A/B against HEAD on the same machine: town 6.3–6.5 vs 6.3–6.6 ms desktop, 4.0–4.2 vs 4.1–4.5 phone; `/` 6.3/4.4 ms, no errors.

- 2026-12-06 — Largest remaining generic non-residential buildings (town-extra-*.js, EXTRA). Ranked by footprint × height, weighted by distance to main roads, residential and senior-living excluded. 26 built: Ashley HomeStore, Army Reserve Center, Mandell JCC + rotunda, Zachs Campus building, the New Departure mill self-storage, Emanuel Synagogue, Hebrew Center, South St warehouse, IEA mosque, 1800 Asylum Ave office, Westminster Presbyterian, SNET building and Center Park Place (Center ids, both routes), ProHealth, HHNE, St. Timothy, New Britain Ave retail strip, Pep Boys, Town Fair Tire, Covenant church, St. Mark, the ice rink, St. Thomas Syro-Malabar, Flagg Rd church, Quaker meeting house. Heights from 2023 DSM; facades guessed. Bench within noise (clean worktree: `/` 5.8/4.4, town 6.4/4.5 ms, no errors or warnings).

- 2026-12-06 — Black Bamboo (user request, high detail; town-bamboo.js, key w294435583, town route only: east of the Center bbox). The restaurant moved from its old 844 Farmington Ave listing to the NW corner of Farmington Ave and Vanderbilt Rd (user photos, 2024 news, 2023 imagery/DSM). Built: the 2024 black box (extruded custom serif BLACK BAMBOO letters with a warm halo, lit CHINESE RESTAURANT box, mint LED line, soffit downlights, bi-fold windows partly open, glass door, warm dining room with tables, pendants and diners), the Vanderbilt Rd side (bump-out, wood-clad section, white door), the 2.5-storey house behind (DSM heights, dormers, chimney, partly stripped siding), paver apron, slatted planters, new lot with stalls and arrows, railing, corner pylon, A-frame. User-supplied photos used as artistic reference only (scratch). ~13.7k tris, +1 call. Open: a tile-data tree at the lot's SE corner that the 2024 photo doesn't show (no landmark keep-out mechanism for trees yet). Bench (clean worktree): `/` 5.8/4.3, town 6.3/4.2 ms, no errors.

- 2026-12-06 — Landmark tree keep-out. A builder may carry `clearTrees` (rings in its build frame, or a function of the record); clearTreesOf() in landmarks/index.js collects them, main.js passes them to buildTrees on `/`, town-world.js collects them per tile from its own and neighbours' footprints. trees.js marks trees inside as ghosts (same path as pools/courts: RNG still consumed, so no other tree moves). Black Bamboo uses it for its lot and apron: exactly one tree removed town-wide; `/` tree list identical. Bench unchanged.

- 2026-12-06 — Sign legibility. The shared text() helper (town-bishops-kit.js) drew 1-pixel strokes and gaps in its 5x7 font and thinned stems when squeezing long names, so 0.5–0.7 m letters fell apart by ~40 m. Now stems ≈ 0.19 of letter height (kept when squeezed), 1.6-pixel gaps, optional halo. Per-sign fixes: Colt (1.05 m letters, reads at 40–60 m), Mandell JCC (white on navy halo, in front of mullions), Emanuel (drawn once, dark bronze), Pep Boys (above the stripe), New Britain Ave strip (one tenant per wall), Assembleia de Deus (clear of the gable), Sedgwick (cast-stone name panel), Smith STEM (off the pediment), Bishops CVS/Santander (width caps; all 399 kit signs checked for new collisions). Bench unchanged, no errors.

- 2026-12-06 — Close-up quality pass on today's 119 landmarks. Fixed: window glass flicker on makePR/makeTB/makeEX buildings (glass 2 cm off its surround; now own win/winRows/block with glass 9 cm out), the Zachs rotunda roof spikes (clean pyramid over the convex core), the Butterfly eave trim poking through the roof, the blank stair-stepped street wall of the Park Rd brick apartments (straightened, three window rows, entrance fits), shopHouse frieze stopping below the eave. Left: the same 2 cm glass gap in the shared win() of town-usj-kit.js (used by many older kits and Center landmarks), a blank commercial box next to 178 Park Rd. Bench unchanged (clean worktree: `/` 5.7/4.2, town 6.3/3.8 ms, no errors).

- 2026-12-06 — Shared win() in town-usj-kit.js: glass 9 cm and muntins 12 cm off the wall (were 4/5 cm, 2 cm clear of the surround, flickering from ~30 m), same fix as the makePR kits. Covers USJ, North Main churches/ASD, park kit (incl. PARK_CENTER on `/`), South Main. USJ before/after at (2107, −2160) reads the same up close, cleaner far windows. Bench unchanged, no errors.

- 2026-12-06 — Park Rd / Farmington Ave fill (town-parkrd-fill.js, in PARKRD): the blank box at 178 Park Rd (key w918078185: the town route keys by osm_id first) and 12 commercial-use buildings on Farmington Ave between the Center bbox and Prospect Ave (mostly converted houses used as offices; Avenue Dental Arts is the only named sign). Skipped parcels that listings show as rental flats. Facades guessed. Bench within noise (+2–3 calls per view), no errors.

- 2026-12-06 — Z-fighting sweep across landmark kits (17 files, mostly shared helpers). Layers ≤ 3 cm apart flickered on the town route from ~20–80 m; raised to a 5/11/16 cm surround/glass/muntin ladder in usj, parkrd, schools, hs, extra, east, bishops, smain, farm and center-d kits, plus per-building fixes (McDonough stone skin as a two-colour prism, O'Connell brick skins, Whiting stacked blocks inset by staggerCoplanar, Bishops Place, New Park Ave pair, Emanuel). Flicker pixels (camera nudged 1–3 mm, flick.mjs) drop 1–2 orders of magnitude (e.g. McDonough 16628 → 352, Emanuel 63684 → 234). `/` close-ups unchanged. Root cause on the town route is precision: shaders compute (P·V)·wp with wp up to ~3.5 km; projectionMatrix * (viewMatrix * wp) cut McDonough to 53 px with no kit change — next. Bench unchanged, no errors.

- 2026-12-06 — Depth precision on the town route: every world-space vertex shader now evaluates projectionMatrix * (viewMatrix * wp) instead of (P·V)·wp (buildings, look/landmarks, terrain, roads, grass, trees, pools-courts, avatar, rocket-fx; sky untouched). With wp up to ~3.5 km, the combined matrix's rounding swamped small depth gaps. flick.mjs on 14 town views: fight pixels down at every view (e.g. AAA at 80 m 3241 → 591, 988396 at 40 m 172 → 66). `/` differs from HEAD only at animated edges (avatar idle, leaves), within twice the same-build run-to-run noise; bench unchanged (`/` 6.0/4.3, town 6.4/4.0 ms), no errors.

- 2026-12-06 — Stage 6 (user approved 14:08, "the map cuts off"): `/` now opens the streamed town (weha-town), starting at the same Center spawn; `/?data=weha` keeps the Center-only map. ?at=/&face= work on `/` (town metres). Verified in a clean worktree: `/` loads weha-town, ?data=weha loads the Center, ?at= lands at Black Bamboo, no errors (bench numbers in this run inflated by machine load from a running agent and the user's own session).

- 2026-12-06 — Second pass of the largest generic non-residential buildings (town-extra2-*.js, in EXTRA; ranking rank2.py against the current 437-key registry). 28 built: the South St / Railroad Pl industrial strip (8), New Park Ave / Talcott Rd / Oakwood / Jefferson (8), all 8 Kingswood Oxford buildings (Center OSM ids, both routes), the second 1800 Asylum Ave building, the former Saint Brigid School, the Hartford Golf Club grounds building, 585 Prospect Ave retail. Apartments/senior living skipped; all sign boards blank (no tenants found). Bench within noise (clean worktree: `/` town 6.5/4.2, `?data=weha` 6.0/4.4 ms, no errors or warnings).

- 2026-12-06 — Startup and streaming hitches on the new default. index.html prefetches manifest/terrain/weha.json/boundary while modules load; tiles are fetched in build order (nearest tile's 3x3 ring first) and before the Center landmarks build; the title waits only for tiles within tier.first (500 m), the rest build behind it at 10 ms/frame; tile landmarks build stepwise (buildLandmarksSteps); faster point-in-block test in the hs/schools kits (Whiting Lane 98 → 33 ms, geometry identical); finer yields in roads/ground/minimap/trees/buildings/grass. Time to Play on `/` desktop 9.3 → 6.8 s at 10 Mbps/40 ms (5.8 → 3.6 s local); phone unchanged at ~6.8 s (byte-bound). Walk/bike 2.6 km: max frame 108 → 49 ms desktop, 164 → 38 ms phone. Steady bench unchanged (clean worktree: `/` 6.5/4.2, `?data=weha` 5.7/4.3 ms, no errors). Data ideas not done: drop landcover_2023 (~19% of tile bytes) and unused per-building fields; per-tile margin sidecars.

- 2026-12-06 — Slim served tiles (tools/slim_town_tiles.py, run last by export_town_tiles.py and town_ortho.py). Dropped from tiles: landcover_2023 (archived in data/weha-town-landcover-2023.json, never fetched), unused per-building fields (h_max, ground_navd88, height_cover, roof_px, height_osm_*, cama_n, roof_cover; all kept in data/weha-town-buildings-2023.json), osm_buildings rings and unreferenced OSM records (kept in data/weha-town.json), tile_segment. 76 tiles 37.0 → 26.4 MB raw; bytes before Play 4.96 → 3.50 MB gzip; time to Play at 10 Mbps 6.7 → 6.0 s phone, 6.9 → 6.2 s desktop. Geometry, landmark hashes and triangle counts identical; pixels within run noise; generator re-runs checked in scratch. Bench unchanged, no errors.

- 2026-12-06 — Scenery ring past the town line (tools/town_ring.py, src/town-ring.js, data/tiles/weha-town/ring/, 78 lean tiles, 2.0 MB raw / 0.8 MB gzip, none fetched before Play). 1.2 km band: OSM buildings (+469 CT 2023 footprints where OSM had none), lidar heights, OSM roads as flat ribbons, 54k lidar tree tops; built with the town's own building and tree builders at their cheapest, streamed with the town window, no collision (boundary unchanged). terrain.json regional grid extended with the CT 2023 DEM (stored as decimetre row-deltas); far-terrain hole test is now a per-tile texture lookup. `?ring=0` turns it off. Time to Play unchanged. Bench: phone within noise; desktop +0.8–1.9 ms at town-line spots (they were the lightest scenes in town and stay below spawn's cost); spawn 6.4/4.0, `?data=weha` 5.8/4.2 in a clean worktree, no errors. Open choice for the user: accept, shorten the desktop ring range, or limit ring trees to ~400 m.

- 2026-12-06 — Hall and Conard High close-up pass (town-hs-hall.js, town-hs-conard.js, town-hs-kit.js; massing and heights unchanged). Kit: opt-in `makeHS(ctx, { fast: true })` raw-triangle path (Hall builds in ~35 ms with ~10× the detail), and helpers for window units (frame, mullions, sill, lintel, reveal, blinds), recessed entrances, brick skins with real openings, louvres, downspouts, wall packs, roof units/fans/hatches/ducts, site furniture (lot lights, lamp posts, benches, racks, bins, bollards, planters, signs, cars, school buses) and stadium paint (track, lanes, stagger, D, end zones, yard numbers, lettering, logos; layers 5 cm apart). The other 14 schools are unchanged (same triangle counts). Hall: dark red-brown brick per part, 1970 walls with narrow punched windows 0.45 m deep with sloped soldier sills, blue steel doors, east curtain-wall bay and glass slot, glazed link, labs' grey ribbed upper storey, front name letters and recessed doorway, courtyard containers, blue community-garden sign, raised beds, blue picnic tables; lots, buses; stadium redone from the user's image (blue track with run-out and stagger blocks, HALL / WARRIORS end zones, H logo in a gold ring, jumps pits and throwing sector to the south, both stands, press box with three 975 signs). Conard: low red brick, 1957 curtain walls with spandrels, white-panel gym wall with red stripe and high windows, solar arrays on the cross and east block, brown MAIN ENTRANCE canopy and storefront, Beechwood sign, red banner poles on the drive, lots, buses; stadium: red track, CONARD / CHIEFTAINS, chain-link fence and gate. Street View / Google Maps / user photos used as visual reference only (scratch, never committed). Main meshes 14.6k → 77k (Hall) and 12.4k → 69k (Conard) tris; stadiums 2.4k → 12k each, but their views drop 160–240k tris because the paint keeps grass off. Bench (clean worktree, 2 runs): desktop medians within +0.3 ms at the building views and 1.6–2.1 ms faster at the stadiums; phone medians +0.3–1.3 ms at building views. No errors on `/` or `?data=weha`. Not built: Hall's Hyde Rd trailers (no footprint; the NE wing stands there in 2023), Conard's solar canopies over the north lot (position uncertain). Guessed: window columns and door spots on unphotographed walls, car placement, most Conard facades.

- 2026-12-06 — Residence 3 (user request, high detail; town-home3.js, keys w919014290 + ct23/721572/0, town route only). A two-storey centre-hall colonial near (2415, −1432), built from the CT 2023 roof mesh (eave 5.7 m, ridge 10.4 m above the front lawn, 45 deg; rear ell ridge 8.7 m with a shed dormer), the 2023 DSM/DEM (north chimney ~11.4 m, lawn falling ~1.3 m to the back yard) and the 3-inch ortho (drive, pad, walk, hedge, back porch and deck). Front matched to user-authorised street-level and aerial reference (scratch only, never committed or used as texture): brick ground floor and white clapboard above, five bays of 6-over-6 sashes with casings, sills and capped heads, red board-and-batten shutters with pine cut-outs, dentil cornice, gutters and downspouts, red six-panel door with sidelights, pilasters and entablature, coach lamps, flag, brick steps with bluestone treads and iron rails, exterior north chimney with stepped shoulders, interior south chimney, rake boards and cornice returns. Lot: asphalt drive along the north side to a paved pad, concrete walk, clipped hedge on the north lot line, mulch beds and foundation shrubs, a white car on the pad; the detached two-car garage (gable front) at the back. clearTrees keeps trees off the house, deck, drive and pad (no LiDAR tree removed). +9-13k tris in view, +1 call. Clean worktree: `/` and `?data=weha` no errors or warnings, glError 0, flick.mjs 31-230 fight px at 17-80 m (edges and foliage only); bench at the house A/B vs HEAD desktop 7.8-7.9 vs 7.8-8.2 ms, phone 4.4-5.2 vs 4.9-5.2 ms. Guessed: the low wing/porch the street view hints at left of the house (the 2023 ortho and DSM show none south of the main block; only the back porch and deck), the sides beyond the oblique view, the back, porch and deck details, garage walls, doors and colour.

- 2026-12-06 — Blue Back Square, part 1: Whole Foods and the Cinépolis / Crate & Barrel side of the B&N block (user request: "make whole foods and the area around cinepolis better. clean that up"). Visual reference: Google Street View and satellite (user-authorised, scratch only, never committed or used as texture); heights from the cached USGS 2016 LiDAR. Whole Foods (center-d-whole-foods.js, rewritten): grey shingle mansard all round instead of a box, brick piers with stone caps and lanterns between grey-framed windows under a lap-siding band, the projecting entrance gable with WHOLE FOODS MARKET and a cupola with a fish vane, three small gables east of it, one gable and a timber pergola on brick piers wrapping the north-west corner, the fenced Raymond Rd patio with green umbrellas, the second signed gable and cupola with three fruit panels near the south end, plain siding walls and dock doors behind. Its lot follows the satellite: four aisles, stall rows with planted curbed islands (trees, light poles), Raymond Rd and east edge rows, accessible stalls, a striped crossing and fire-lane line at the entrance, cart corrals, bike racks, a raised walk with a yellow curb; the lines are road paint through a new lot-paint.js (the road marking shader with modelMatrix, so it works under the Center's moved root on `/`; no shadows). B&N block (blue-back-barnes.js, rebuilt except the B&N corner): the old 19 m "cinema" mass is gone (LiDAR has none); the outline is now three parts at LiDAR heights: the South Main classical building (slate gable between stepped brick end walls with chimneys, white entablature, four-column portico with pediment, three arched windows over three doors, the white clock tower with clock faces, belfry, lantern and gold dome; Fleming's black awnings and sign, the south restaurant's white awnings; fenced brick patios with furled red umbrellas and a planting bed in front), Crate & Barrel along the whole south strip (glass on white square columns with CRATE&BARREL on the South Main corner and concrete planters on its lawn, white wall with transformer cabinets and a two-bay loading dock with a grey panel band on Memorial Rd, two storeys of glass and louvres with a canopy towards Isham Rd, the roof clerestory), and the main block (flat roof, coping). Cinépolis: red doors under a black CINEPOLIS marquee, a paved terrace with the lettered brick wall and iron fence, the buff stair tower with its small blade sign, the tall stacked-letter blade on Isham Rd. clearTrees keeps generic trees off the patios, terrace, planter lawn and the Whole Foods patio, pergola and lot. Compromise: the real cinema terrace is ~3 m above the plaza walk but the game's ground is a smooth ramp there (and landmarks add no walkable surfaces), so the terrace is paving on the ground and the lettered wall is ~1 m high. Clean worktree: `/` and `?data=weha` desktop and phone, no errors or warnings; flick.mjs 24-944 fight px per view (edges, letters, foliage; no surface fights), similar to before. Bench at Blue Back (desktop, 2 runs, 5 views): +20k tris and +1 call in view; mins 6.1-7.7 vs 6.4-8.3 ms before, medians within -0.2..+0.5 ms (noise-level). Guessed: the north face of the main block on the terrace, the restaurant names on the south wing, the letter order and colours on the terrace wall, Crate & Barrel's Memorial Rd east half, the Isham blade's colours.

- 2026-12-06 — Blue Back Square, part 2: Barnes & Noble and the plaza (user request: "then the barnes and nobles and the area around that"). Same references (Street View 2024-09 at the plaza / Isham corner, satellite, LiDAR). blue-back-barnes.js: the B&N corner is now the tall tan drum proud of the brick (BARNES & NOBLE / BOOKSELLERS round its top, one flat glyph per chord, a two-storey glass bay with mullions between two broad piers, a curved canopy over the doors with the name on a panel above, crown cornice above the parapet) in place of the stone-and-glass rotunda; the Cinépolis blade moved to the stair tower's plaza corner, high up, as photographed. The plaza east of the cinema steps: nine blue picnic tables (eight under blue umbrellas) from the satellite, the timber pergola on paired white columns by Isham Rd (LiDAR ~4.2 m), a blue bench, five grey bowl planters, two double-globe lamps, and the wide steps from the walk below the cinema terrace down to the plaza, built as level treads with risers over the game's ramp (each tread at the highest ground under it, so nothing pokes through and the player sinks at most a riser), with a cheek wall and rail. clearTrees keeps trees off the tables, pergola and steps. Clean worktree: `/` and `?data=weha` desktop and phone, no errors or warnings; flick.mjs 76-783 fight px per view vs 51-938 before (edges and foliage). Bench vs the pre-part-1 HEAD (desktop 2 runs, phone 1 run, 5 views): +22-27k tris, calls -1..+1; desktop medians averaged over the runs -0.5..+0.65 ms (run-to-run noise on identical builds is ±0.5), mins equal; phone medians -0.3..+0.4 ms. Not built: the rainbow crossing on Isham Rd (the Center data has no Isham Rd centreline there to hang it on). Guessed: the drum's exact radius and letter sizes, the pergola's column count and timber layout, table positions (the 2016 LiDAR shows none), the step count.

- 2026-12-06 — Blue Back Square, part 3: clean-up from a player-height walk round the block (Whole Foods, the classical building and Crate & Barrel, the Cinépolis terrace and steps, the B&N plaza, Isham Rd, Memorial Rd; 19 views, every camera checked to stand outside all footprints, since three of the earlier "messy" shots were taken from inside the library and the Lofts). blue-back-barnes.js: the CRATE&BARREL letters sit clear of the corner jog's band (they read whole from the lawn and South Main); the cinema steps move east of the library's white south porch they ran into, get a north skirt, and one sloped cheek wall with coping and a handrail that follows it (no more stepped pieces); the stair tower's door is a glazed steel door instead of a black slot. center-d-library.js: the plaza-facing east wall and the short diagonal wall by the steps were blank (the lower-window filter meant for the wall above the east block applied to every east-facing wall, and walls under 6 m got nothing): now only the wall over the east block skips its low rows, and walls from 4 m get windows. Clean worktree, `/`: no errors or warnings; flick.mjs 72-576 fight px on the route views (edges and foliage) plus one cluster on a distant Lofts wall in the Whole Foods lot view (not changed here). Sheets: scratch bbs/c3/route-before-sheet.png and route-after-sheet.png.

- 2026-12-06 — Center NE stores (north of Farmington Ave, east of North Main, plus the North Main west side, whose builders live in center-c/f): every ground-floor business gets its real sign and storefront, from Google Street View / Maps (Sep 2024 and 2025 captures; user-authorised visual reference, scratch only, never committed or used as texture). No unbuilt storefront building in the zone, so no center-i file. Inventory (name, building, source): Rich Rochlin family law, West Hartford Dental Group, Sally & Bob's (patio), the 10 and 12 North Main doors, an unread black chevron sign, RIZE Mortgage, Christian Science Reading Room (w1575775862, 8-12 N Main; SV); Regus (w155557734, 15 N Main; SV); Edward Jones (w155557438, 18 N Main; SV); Rosenblum Orthodontics (w155557735, 21 N Main; SV); 28, 29 and 35 N Main offices (w155557439, w156035961, w156038820; SV, no tenant signs read); Gong cha (w156131644, 932 Farmington; SV); Comprehensive Dental Care and Jawfixers (w156131756, 928 Farmington; OSM names, SV boards unread); The Byline shops (w1381991551, 920 Farmington; SV 2024 empty, commercialsearch.com lists ~10,000 sq ft for lease, no tenant found: blank glass + FOR LEASE board, a guess); Molloy Funeral Home (w155549688, 906 Farmington; SV). Not changed: Bank of America (w89970155) and the old library, now Oksana per SV (w155542125) are center-a builders; the 898 gas station is town-troutbrook; The Camelot (900 Farmington, 2025 apartments) has no shops; OSM's Mike's Barber Shop, Naturally Hair, YMCA office (8-12) and Family Cleaners (15) are not on the street fronts in SV. center-c-kit gains makeShop (block-font boards via town-bishops-kit text(), umbrellas, bistro sets, planters, monument signs). Commits 2edf9d6 (North Main) and the Farmington commit after it. Clean worktree on HEAD d574bdd + these files: `/` and `?data=weha` desktop and phone, no errors or warnings, glError 0; every sign read at close range (letters 0.18 m and up); flick.mjs 54-273 fight px per view (edges and foliage only). Bench (desktop, `?data=weha`, 5 eye-level views, machine loaded by other agents): before 7.4-13.9 / 9.0-11.4 ms per view over two runs, after 7.2-8.2 / 8.1-10.2 ms; calls unchanged, +1-15k tris. Sheets: scratchpad/ne-sheets/north-main.jpg and farmington.jpg (Street View | before | after). Guessed: the chevron sign's business, Byline tenants, 928's board text, Gong cha's side walls, bistro set counts.

- 2026-12-06 — Car network extract (tools/fetch_nav.py → data/weha-town-nav-osm.json, 2.3 MB, never served). One Overpass bbox query (town bbox + 300 m), pinned to the town bake's snapshot ([date:"2026-12-05T08:25:00Z"]), raw download kept in scratch and read with `python3 -I`. Keeps OSM node ids and full tags for the drivable network: motorway … residential, living_street, unclassified, road, service, every _link and the busway (5,956 ways, 39,071 nodes), the control nodes (230 traffic_signals, 497 stop, 10 give_way, 1,853 crossings, 15 motorway_junction) and 105 turn-restriction relations. Node xz in town metres at 1 mm, projected from the town bake's fitted unrounded origin (41.7625854, −72.7573328): rebuilding the bake's roads from it reproduces 3,847 of 4,576 exactly and 713 more within the 0.1 m storage rounding. Input to tools/town_roads.py and tools/build_nav.py.

- 2026-12-06 — Roads meet at junctions; I-84, ramps and overpasses (tools/town_roads.py, src/bridges.js; both routes). The bakes Douglas-Peuckered every way with no node ids, so a junction node in the middle of a straight street vanished: on `/` 2,412 of 9,152 road ends met another road only mid-segment and 1,470 crossings shared no point (45 on I-84 / Albany Ave); I-84 was drawn as a residential street with double yellow, curbs and sidewalks, crossing every overpass at grade; the _link ramps were missing (painted as parking by the ortho pass). town_roads.py rebuilds the k 'road' paths of data/weha-town.json and data/weha.json from the nav extract with the bakes' own rules (0.5 m DP, 0.1 m rounding, same keep rules), simplified piecewise between the nodes other roads use, plus the _link ramps and the busway; records gain o (one-way, points in travel direction), l (lanes), m (limited access) and b (grade-separating bridge layer). Motorways 15.2 m (3 lanes + shoulders), 1-lane ramps 7 m. Result on `/`: 4,640 roads (2,855 byte-identical), ends meeting only mid-segment 2,412 → 2, crossings with no shared point 1,470 → 28 (the rest are the 16 decks and their crossings), 843 one-way, 82 limited, 60 ramps; `?data=weha`: 410 → 2 and 238 → 0. roads.js: one-way roads join only in their direction, limited-access roads are class 0 (no curb, walk or lawn; trees.js plants no street trees on them), motorway paint (yellow left edge, white right edge, dashed lanes) and lane lines on multi-lane one-ways. bridges.js: b paths are left out of the ground field and drawn as decks (5.8 m clearance over the roads they cross, barriers, fascia, girders, piers beside the lower road, painted lines), one per tile (export_town_tiles.py keeps each whole in its middle tile); the player walks on a deck when coming at it from deck level and under it from below. Terrain: 10 bridge boxes of 2 m DEM (bridge-removed CT 2023) detail patches so the I-84 cuts read under the decks (town_terrain_detail.py, packed 5 cm row deltas; terrain.json gzip 54 → 89 KB; residence patch unchanged); phones mesh them at ~4 m (tier.fineMin). Re-ran export_town_tiles.py (only paths change; areas byte-identical except 13 re-ortho tiles where the ramps were cut out of the paving), town_ortho.py on those 13, town_terrain_detail.py and merge_center_paving.py (weha.json 1,112 → 1,120 areas; the 3,823 m² "parking" that was the I-84 ramp is gone). Buildings and the scenery ring untouched (ring roads not rebuilt). Bench (clean worktree vs the same base, machine shared with other agents so ms are noisy; triangles are steady): desk `/` Center 649k tris (was 655k), I-84/Trout Brook 1.00M (was 833k; decks and 2 m cuts), Bishops 561k (577k); phone I-84/Trout Brook 347k (300k), elsewhere ±1%; ms within run-to-run noise on both routes; no console errors. Shots: scratchpad nav/shots/{before,after}.

- 2026-12-06 — Lane-level car graph (tools/build_nav.py → data/tiles/weha-town/nav.json, 181 KB, 60 KB gzip; loaded once, only on request, never per tile). From the nav extract: car classes, named service roads and alleys only (no driveways or lots), no private / no-motor-vehicle ways, no busway; ways within 150 m of the town line. Nodes are junctions only (OSM nodes two kept ways share, and way ends), so ways crossing without a shared node (bridges, tunnels) never connect. Edges: polyline (DP 0.5 m), class, name, flags (one-way a→b, bridge, tunnel, roundabout, ramp), lanes forward/back, mph (maxspeed or class default), OSM layer, and the control met on arrival at each end (signal: signalised junction by traffic_signals nodes within 25 m; stop / yield: stop or give_way node on the edge within 30 m, direction honoured; all-way stop). Signal phase groups pair opposite legs (dot < −0.82, as streets.js pairs them). Turn restrictions (via node; no_* / only_*) as edge triples. Format: flat integer arrays in decimetres, documented in the file header (`edge_fields` names the 12 numbers per edge; interior points delta-coded in `geom`). Stats: 2,127 junctions, 2,938 edges, 449 km, 448 one-way, 30 bridge edges, 71 ramp edges; 12 weakly connected components (largest 2,096 of 2,127 junctions; the rest are small fragments cut by the town-line margin), largest strongly connected 2,068; 214 dead ends, 0 dangling ends (a dead end within 3 m of an at-grade edge it does not join); 169 signalised junctions, 488 signal / 371 stop / 7 yield / 112 all-way-stop approaches; 82 restrictions. Route checks (fastest, one-ways honoured): Center → Bishops Corner 2.7 km via North Main both ways; Center → Elmwood 3.5 km via Farmington / South Main; I-84 west town line → east town line 5.6 km on I-84; Elmwood → Farmington / Prospect 5.6 km via the I-84 ramps; Albany / Mountain → Park / Prospect 7.5 km.

- 2026-12-06 — `?nav=1` debug overlay for the car graph (src/nav-debug.js; both routes). Only with the flag do main.js / town-world.js import the module and fetch nav.json, so the default page loads and runs nothing new. Three draw calls: edges as lines by class (blue motorway, red trunk, orange primary, amber secondary, yellow tertiary, white residential, grey service; lighter for ramps), chevrons every 40 m along one-way edges in the travel direction, and a dot 6 m short of each edge end that has a control (red signal, yellow stop, cyan yield, magenta all-way stop), plus a legend; bridges and tunnels drawn straight between their ends' heights. On `?data=weha` the graph is moved into the Center frame (the town→Center transform) and clipped to the Center box. toolkit.nav holds the decoded graph. Checked at the Center, Bishops Corner, I-84 / Trout Brook and Prospect on `/`, and the Center on `?data=weha`: lines sit on the roads and decks, no console errors. Goal 5 (signal poles and stop signs at the right corners) already exists in streets.js from the streets data (traffic_signals clusters → mast arms per leg, stop nodes → signs facing the approach); nothing added.

- 2026-12-06 — Center S (south of Farmington Ave: South Main west side, Raymond / Isham / Memorial Rd, Blue Back Square): real storefronts. Sources: Google Street View Sep 2024 (visual reference only; captures in scratch, never committed or used as textures), bluebacksquare.com/directory and /office-directory, we-ha.com Business Buzz (Feb 16 2026: Fat Duck Tavern at 63 Memorial in the old Vinted), CTbites and Toast (Coracora at 51 Isham Rd, ex-Rosa Mexicano), news for Frisbie's Dairy Barn (38 Isham). New src/landmarks/center-j-kit.js (shopKit: own 5x7 font that warns on a missing glyph, boards, letters, awnings, blades, glazing, shop rows, tables, patios, rails, planters, menu boards, benches); no new building files, so index.js unchanged; blue-back-kit.js untouched. Inventory (name, builder; SV unless marked): South Main — Bruegger's, Kung Fu Tea, Ben & Jerry's, GBS Threading (center-a-one-south-main); Games Workshop, Sam's Gyro, Acure Eco Salon, The Blue Elephant Trail (center-a-seven-south-main); Charles Schwab (center-a-landmark); Nero Kitchen, The Next Chapter, Citizens, Play It Again Sports, Sight, Kaoud Rugs (center-d-strip); Town Center awning + Bank of America (center-d-town-center). Raymond Rd — Modern Tire Auto Center, Tilted Bottles, the WEST HARTFORD mural shed (center-g-raymond); Maruichi Japanese Food & Deli, ISHAM ENTRY board (center-g-isham-garage). Cheesecake block (blue-back-cheesecake) — The Cheesecake Factory, Muse Paintbar, Lexicon, World of Beer (patio), [solidcore], The Place 2 Be (patio), Kaliubon Ramen, Casper, 62, Awaken 180, Beem, Aria Nail Spa, Spaces, the Blue Back mural; guessed: Char-cu-te-rie on the pavilion's Memorial face and Lush Pharmacy on the plaza side (directory unit codes), the unnamed ARIA-blade unit. Lofts (center-g-lofts) — Coracora (news; colours guessed), Frisbie's Dairy Barn (news; colours guessed), Sola Salons, The Lofts Residences sign. Office (blue-back-office) — Isham face BAKERY / SWEETS / SNACKS awnings over a "brand new Blue Back coming soon" food hall (name unknown), Chip City, 65 The Rutherford Building lobby, Fat Duck Tavern (news; board colours guessed) with its patio, blo blow dry bar, CycleBar, Playa Bowls, Lockton. Residences (blue-back-residences) — Gran Gusto (SV 2024; may have changed hands), Tempur-Pedic, Lovesac; Isham Rd units empty in SV. Left alone (other builders/agents): center-a-farmington-row (953-967 Farmington south row), center-b (977/971/Tudor/LaSalle), center-c (945/941/955 Farmington, Isham corner, Prime Healthcare on Raymond), center-e (37-55 South Main), center-f (Beacon, 921/901 Farmington), center-d-delamar (Artisan, not done), center-g-south (NBT Bank, not done), blue-back-barnes / center-d-whole-foods. Checks on a clean worktree (HEAD ff68272 + these files): `/` and `?data=weha`, desktop and phone, no console errors or glyph warnings; flick.mjs 102-1324 fight px at 12 sign close-ups (edges and foliage; Gran Gusto's view 162 vs 2094 before, after removing a doubled string course). Bench (`?data=weha`, 6 eye-level views; load average 28-47 from other agents, so times are noise): calls unchanged, +9-38k tris per view (~4%); four sequential runs gave mixed results, a paired same-browser alternating A/B gave new ≤ base in 4 of 6 views. Sheets (Street View | before | after): scratchpad center-s/sheets/south-main.jpg, raymond-lofts.jpg, isham-memorial-north.jpg, memorial-south.jpg. Commits ed1a1f0 (South Main), ce55ee1 (Raymond), 20c93e6 (Cheesecake block + Lofts), and the Memorial Rd south side commit after them.

- 2026-12-06 — Center NW stores (north of Farmington Ave west of North Main, LaSalle Rd both sides, the Farmington/LaSalle corner blocks 971-995 on the south side, and 953-967 Farmington, which the south pass left in center-a-farmington-row): every ground-floor business gets its real sign, storefront, awning colours and outdoor bits. Sources: OSM POIs (Overpass) checked against Google Street View / Maps (Sep 2024; user-authorised visual reference, captures in scratch only, never committed or used as textures), zoomed captures for small boards, we-ha.com / Patch / web listings for names the captures cut off. New src/landmarks/sign-text.js (5x7 block font laid out the right way round, throws on a missing glyph; name boards, blades, awnings with valance names, shop rows, cafe sets, rails, planters, troughs, A-frames, benches, bike racks). No unbuilt storefront building in the zone (the unbuilt w919* footprints are houses), so no center-h file and index.js unchanged. Inventory (name, builder; SV unless marked) — Farmington north: Chase, Ichiro Hibachi & Sushi, Max's Oyster Bar, Chipotle (center-a-max-block); Kimberly Boutique, Kimberly Gift, Bohdii, Center Framing & Art (center-a-farmington-row 968); The Central: WeHa Candle Co., Aroma body & foot massage, Berkshire Hathaway HomeServices, Liberty (bank; name from the awning, brand look guessed), Tequila & Mezcal, El Santo (center-b-central); Max Zeller Furs, 974 empty (center-e-farmington-west); 976 empty, Treva, Grace Nail & Spa, Larsen Ace Hardware, Hope & Stetson, Martial Artz, Cafe Sofia, Sevan Jewelers, Toast, Elbow Room, Tap Room, pink soda, Coldwell Banker Realty, Yemerica, Lewis Real Estate, The Fix, CMG Home Loans, West Hartford Apothecary, Tea Break on Dale St (center-b-north). Farmington south: Arugula, 959's restaurant (board left blank: name ends "-WANI", not found), Hartford Baking Co., Milkcraft, Robeks Juice, Ten Thousand Villages (center-a-farmington-row; OSM's Toy Shop / Les Cheveux are not on the front); Barcelona, bartaco, Good Cause Gifts, Relax The Back, Le Mazet, Mecha (center-b-lasalle 971); Westfield Bank, Sparrow (center-b-977; the invented mansard removed); J.McLaughlin, Bliss (SV shows Boost Bowls, closed; OSM now lists BLISS: Matcha and Beyond — board look guessed), BK & Co, francesca's, Bluemercury (center-b-tudor); Music & Arts (989), Zohara, Donut Crazy, Nail & Spa (991), Frame Dimensions, a custom jewellery studio (name cut off: board reads CUSTOM JEWELRY DESIGN), the claypen, California Closets (995) (center-b-lasalle). LaSalle east: IRIS Photography, Bridgewater Chocolate, Green Tails Market, an unnamed small shop under a green awning, Penzeys Spices (center-b-tudor); JoS. A. Bank, Savoy (center-b-lasalle); Shish Kebab House, The Friendly Toast, a barbershop (name a guess), Lux Bond & Green, Store Fifty Two, More, Cookshop Plus, Block Advisors, Sinatro, Harvest Wine Bar, Matthew Phillips, Song, Qais Convenience, NY Deli & Grill, Bricco (center-e-lasalle-east); PeoplesBank and the United States Post Office (white limestone, was brick), Max Burger (center-e-lasalle-south). LaSalle west: Starbucks, Union, Halfway, Avert Brasserie, Central Optica, Works Kids (partly legible), Artisan Vapor, Prai (center-b-lasalle); Webster Bank, William Raveis (light grey panels, was brick) (center-e-lasalle-south). North Main / Brace: Oksana in the old library (frieze + lawn monument), Bank of America pylon, Firehouse Square (green awnings, gable board, "21" lawn sign) (center-a-*); the North Main west side is the NE pass's. Checks on a clean worktree (HEAD ff68272 + these files): `/` and `?data=weha`, desktop and phone, no console errors or glyph throws; flick.mjs at 13 close views 59-1171 fight px vs 56-1404 before (edges and foliage; Tudor doors and the 994/968 layers fixed on the way). Bench (desktop `?data=weha`, 9 eye-level views, load average 4-8 from other agents): calls unchanged, +15-40k tris per view (1.5-3.5%); three separate-browser runs put after at +0.3 to +1.1 ms median (mean ~+0.6 ms, over the 0.3 ms target), while a same-browser alternating A/B (5 reps) gave after ≤ before in 4 of 9 views — not settled; if it holds, the cafe sets and planters are the first thing to thin. Sheets (Street View | before | after): scratchpad center-nw-ref/sheets/farmington-north.jpg, farmington-south.jpg, lasalle-east.jpg, lasalle-west.jpg, north-main.jpg, brace.jpg. Commits d574bdd (Farmington north), 5a6e07b (LaSalle and the corner), 2597df7 (953-967), 07e0131 (North Main / Brace). Guessed: Liberty's and Bliss's board looks, the barbershop name, the unnamed LaSalle shop, 959's name, the jewellery studio's name, Works Kids' full name, patio table counts.

- 2026-12-06 — Center S, second pass (finishing the south zone). Sources: Google Street View Sep 2024 (Aug 2022 / May 2018 where noted; scratch only, never committed or used as textures), OSM, beaconbank.com. Inventory (name, builder): 37-39 South Main — The Russell, Bluemoon Smoke Shop, Aerus Electrolux; 41-43 — Dunkin' Donuts (front and side door), Advanced Home Medical Supplies, loanDepot, the 41-43 numerals; 55 — KeyBank, now white with its red name (center-e-south-main). 945 Farmington — Sanditz Travel; 939-941 — Jefferson Radiology with its lawn sign; 931-933 (w1577436955) — The French Cleaners with the rooftop billboard; Isham Rd (w155557897) — Prime HealthCare, rebuilt as tan stucco with ribbon windows (center-c-farmington). 927 — Beacon Bank (the 2024 board read Berkshire Bank; renamed after the 2025 merger, so the board colours are a guess); 921 — Verizon; 901 — the arched stone front with the green 901 canopy (center-f-farmington). Delamar — DELAMAR lettering (was blank blocks), the green entrance canopy, Artisan's black awnings at the Memorial Rd corner (name from the hotel, not read off Street View) (center-d-delamar). 68 South Main — NBT Bank name board (colours a guess) and the red monument sign by the drive (center-g-south); 61, 80, 81 South Main show no shop signs. The 941 pediment, 931-933's front height (one storey, not the LiDAR's 10 m: that is the billboard) and the gable steps on 37-39 are simplified. Fixes: center-j-kit's A is now pointed (KAOUD read as KHUOD at a distance) and its G no longer reads as 6; every glyph was checked on a test sign. North-side builders in the c/f files (928, 932, Molloy, the rear buildings) are byte-identical to HEAD; center-a-farmington-row and center-b-* untouched. Checks on a clean worktree: `/` and `?data=weha`, desktop and phone, no console errors or glyph warnings; flick.mjs 23-669 fight px over 14 views (edge speckle only). Bench (`?data=weha`, load ~6, same-browser alternating A/B, medians): 37-39 South Main 9.9 → 10.1 and 7.1 → 6.8 ms after dropping 14 clapboard line boxes that had cost ~0.5 ms; Farmington / Beacon / Delamar / 901 views within ±0.7 ms either way; calls unchanged, +0-6k tris. Sheets (Street View | before | after): scratchpad center-s/sheets/south-main-2.jpg, farmington-south.jpg, delamar.jpg. Commits a79bf2c (South Main + font), f8e96a2 (Farmington south side), and the Delamar / NBT commit after them.

### 2026-12-07: speed check before deploying the Center stores, road fix and QA fixes
HEAD (3f61496) against the last deploy (ff68272). Headless Chrome on Metal, load about 1.7. The two builds alternated in one browser, 5 reps each, median ms per frame.

| View | Desktop old | Desktop new | Phone tier old | Phone tier new |
|---|---|---|---|---|
| spawn | 10.6 | 10.7 | 5.5 | 5.7 |
| Farmington NW | 9.3 | 9.6 | 5.0 | 5.0 |
| LaSalle | 6.4 | 6.3 | 4.8 | 4.8 |
| South Main | 7.0 | 7.2 | 4.9 | 4.8 |
| Blue Back | 9.4 | 9.6 | 5.6 | 6.0 |
| I-84 at Trout Brook | 10.6 | 11.6 | 5.8 | 6.1 |
| I-84 at Prospect | 6.1 | 6.4 | 4.4 | 4.9 |
| Bishops Corner | 6.1 | 6.2 | 5.1 | 5.5 |

Everything is within 0.5 ms except the desktop view at the Trout Brook interchange, which is about +1 ms (the 16 overpass decks and ramps). It is accepted for now; trimming the decks is on the list. No console errors on either route, desktop or phone.

### 2026-12-07: QA #7, the tile-build stall
- The 829 ms `pools` step from the QA sweep doesn't reproduce. Measured alone, pools and courts build in 2-7 ms per tile, and the phase peaks at 15 ms; the sweep had several pages loading at once.
- The real worst step was a landmark: the Elizabeth Park rose garden (w914416161) built in one 100-147 ms step. Landmark builders may now be generators (`function*`, yielding `'lm-part'`); `buildLandmarksSteps` runs them across frames and the sync `buildLandmarks` drains them. The rose garden yields between its sections; its worst step is now about 16 ms.
- The town's worst build step over a teleport route is now about 31 ms, down from 90-103 ms. The next-slowest builders are w88854462 (~39 ms), w138368403, ct23/857566/0 and ct23/856282/0 (~30 ms). They can be split the same way if driving shows hitches.

### 2026-12-07: recognisable buildings, Center gaps / civic / campuses (CIVIC2)
- New builders (src/landmarks/town-civic2-*.js, index town-civic2-index.js, kit town-civic2-kit.js on makeX2): all 10 A entries of these three
  sections (Saint Peter Claver + its slab bell tower, Luna Pizza, One West Hartford, ASD Cogswell, Northwest Catholic + its second building,
  Beth El Temple with the lobed sanctuary roof, Fire Stations 1 and 5, the Shield St post office, Cornerstone Aquatics) and the B entries
  (the Camelot, 45 South Main, the North Main office houses x5, the Loomis Dr care residence, ASD Boatner, Renbrook x2, Solomon Schechter,
  USJ School for Young Children, UHart Auerbach and the Hawk Dr halls block, Saint Mark school + its brick building, Conard's 1957 building
  and its shed, the Public Works yard x6, the CTfastrak Flatbush shelter). 37 keys; 12 Center ids (both routes), 25 town.
- References: Google Street View (scratch only), CT 3D 2023, CT ECO 2023 ortho + DSM, CAMA, OSM, we-ha.com. Guesses flagged in each
  header: One West Hartford's facade (no post-2022 photos), the Camelot's new cladding and mural colours, Renbrook's roofs, Conard 1957
  (no Street View), the DPW doors, NWC's second building as a gym.
- Checks (own worktree): every key builds on its route, no console errors or warnings on `/` and `?data=weha` (desktop + phone); builders
  0.3-13 ms, all under 9k triangles; z-fight scan at par with baseline after two fixes. A/B at 5 views (machine load ~20, so ms is noise):
  +1 to +3 draw calls and +2k to +9k triangles per view. Sheets: scratchpad/civic2/sheets/.
- Not fixed: ASD's Butterworth Dorm (w166615396 / ct23/735260/0) renders on neither route. Its ring crosses the Center bbox's north edge,
  so data/weha.json never got it, and town-world.js skips town footprints whose bbox centre is in the Center box. That is not a registry
  matter: about 30 town footprints straddle the box edge the same way, mostly houses. Fix in town-world.js footprints(): skip one only when
  a Center footprint covers it (centerGrid) or its whole ring is inside the box.
- Left: the C entries of the three sections; ct23/740269/0, the second Cornerstone footprint, is 200 m east of the pool on the same parcel
  and its use is unknown (not built).

### 2026-12-07: recognisable buildings, Elmwood / New Britain Ave and South Main / NBA west (ELMWOOD2)
- New builders (src/landmarks/town-elmwood2-*.js, index town-elmwood2-index.js, kit town-elmwood2-kit.js on makeX2), commit abdc518.
  Every A, B and C entry of the two sections, 103 keys, all town route except seven Center ids (built on both routes). East:
  Dunkin' + 974, Gulf / OakLand Fresh Market and its pump canopy, Family Dollar and the 937-949 row, Digital Sound, KFC, Midas,
  927-942. Mid: Harbor Freight / Price Rite, AutoZone, NAPA + 987, AutoMax, Meineke, 1006, Goodyear / Hertz (1009), T&T Nail
  Supply, 138 Shield St and its pad and shed, Central Rock Gym, the Stop & Shop / Dollar Tree plaza (four DSM-height parts, the
  hipped entry tower, the corner tower, the solar array) and its fuel canopy and two pads. West: the Hooker Homestead, 142 South
  Main (hipped per wing), Chatfield Dr. C entries come from a table (town-elmwood2-fill.js, one `sheds()` call per row): the
  Pepe's row, South St, the industrial blocks, the apartment blocks, the fringe, 99-115 South Main, 1260 NBA.
- References: Google Street View Jul 2024 / Aug 2025 (scratch only, never committed or used as textures), CT 3D 2023, CT ECO 2023
  ortho + DSM, CAMA, OSM. Guessed (flagged in the headers): the Stop & Shop fronts, wall colours and which unit is which tenant (the
  plaza sits behind trees, out of Street View's reach), the use of the hip-roofed pad, Garrett's placement, the fuel-island count,
  927's parts, 1056's height (a cell mast inflates CT 3D), 130 South Main, the C-row kinds and colours.
- Kit fix: the tile rings repeat their first point at the end, and insetRing() on that zero-length edge throws the corner out by
  inset / 0.35, so a grown ring (mansards, ring hips) leaned 1.4 m out at one corner. The kit's `dedup()` drops repeated points
  first (Midas's name was cut by its own mansard). Other kits calling insetRing on raw tile rings may have the same lean.
- Checks on a clean worktree of abdc518 vs 377653a: every key builds (165k triangles in all, largest 9.5k); no console errors or
  warnings on `/`, desktop and phone, over the eleven areas; flick.mjs at 13 close views 0-1252 fight px vs 0-1219 before (edge
  speckle and road lines). Bench (same-browser alternating A/B, medians, load 6-8): desktop +0.1 to +0.3 ms at 6 views (Dunkin',
  NBA east, Harbor Freight, Stop & Shop, the Pepe's row, an aerial), phone -0.3 to +0.2 ms; +1 to +12 draw calls per view (one per
  150 m batch cell that had no landmark before; the aerial is the +12), -1k to +31k triangles. Sheets (Street View | before |
  after): scratchpad elmwood2/ver/sheet-east.png, sheet-mid1.png, sheet-mid2.png, sheet-west.png.
- Left: the KFC portrait panel and the Harbor Freight front's real glazing are simplified; O'Reilly (2025, next to AutoZone) has no
  CT 2023 footprint yet.

## Recognisable buildings still to hand-build (2026-12-07)
Survey of what is left after the landmark passes so far (466 registry keys). Method: an Overpass bbox download of every
named amenity / shop / office / healthcare / leisure / building in the town, CT CAMA addresses and use codes for every
2023 footprint, and every non-residential footprint (CAMA commercial, exempt, industrial, utility, large apartments)
in the town tiles and in data/weha.json, minus every id already in src/landmarks (keys and comments). Private houses
are left out. Ids: `ct23/...` = CT 2023 footprint (town route); `w...` / `r...` inside the Center bbox = Center OSM id
(data/weha.json). x,z = town metres (x = (lon + 72.757333) * 82976, z = (41.762585 - lat) * 111132), footprint
centroid. Priority: A very visible / often visited, B notable, C minor. Names come from OSM or CAMA use; "?" = use
not confirmed. "+" lists extra footprints of the same building or site.

Already complete (nothing recognisable left): Blue Back Square, Bishops Corner shopping (all four corners), Corbins
Corner, Prospect Plaza / Kane St, Park Rd main strip, Farmington Ave west commercial (Stop & Shop, CVS plaza), all 11
public elementary, 3 middle and 2 high schools, Elizabeth Park, Westmoor Park, Beachland, USJ main campus, Kingswood
Oxford main campus, ASD's gyms / dorms / cupola, the Zachs campus, Colt / Home Depot / BJ's / Aldi.
Outside the town tiles (no footprint; do not build): Westfarms mall and UConn Health (Farmington), most of the
University of Hartford, Watkinson, Saint Thomas Seminary (Bloomfield), Walmart on Flatbush Ave and the fast-food
pads on the east side of Prospect Ave (Hartford), Temple Sinai and the BAPS mandir (Newington).

### West Hartford Center (gaps; Center ids) — 14 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| Church of Saint Peter Claver, 47 Pleasant St (+ rectory w418255993) | w417923421 | 220,46 | A |
| Luna Pizza, 999 Farmington Ave | w59665214 | 968,229 | A |
| One West Hartford apartments, 950 Trout Brook Dr | w1452908808 | 1692,87 | A |
| The Camelot, 900 Farmington Ave (5 storeys) | w183728306 | 1649,-101 | B |
| 45 South Main St (Mia's Medical Spa, massage) | w60417456 | 1149,412 | B |
| North Main shop row, 43-57 N Main (+ w166379411, w166379412, w166379413, w919292735) | w166379415 | 1219,-265 | B |
| 75 North Main St, commercial | w919292869 | 1192,-513 | C |
| 124 LaSalle Rd (Mailman Media) + Pegasus Place, 8 Ellsworth Rd (w447116228) | w447116227 | 1119,459 | C |
| 69 South Main St + 91 South Main St (w919403174) | w446873124 | 1139,578 | C |
| Farmington Ave shops 1014 / 1034 / 1038 / 1043 (+ w919302128, w919302719, w919302193) | w919301927 | 850,201 | C |
| 10 Arapahoe Rd shop; 75 Brace Rd office (w155513146) | w1576649143 | 991,358 | C |
| 130 Loomis Dr (senior living?) | w155556504 | 1453,-503 | B |
| Beit Mordechai Sepharadic, 1137 Trout Brook Dr | w919293313 | 1586,-655 | C |
| Kingswood Oxford: three small buildings, 125 Kingswood Rd (+ w919292687, w919292875) | w156262508 | 1863,376 | C |

### Campuses and private schools — 16 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| ASD Cogswell Building, 151 North Main St | r12813805 | 435,-788 | A |
| ASD Boatner Building | ct23/856486/0 | 527,-840 | B |
| ASD Cook Lodge | ct23/735375/0 | 400,-914 | C |
| ASD Butterworth Dorm (town OSM id; centroid just inside the Center bbox, check it renders at all) | w166615396 | 687,-820 | C |
| ASD small buildings, 137 N Main (+ w167030002, w167030004 Center; ct23/735421/0, ct23/735205/0 town) | w167030003 | 618,-758 | C |
| Northwest Catholic High School, 29 Wampanoag Dr (+ ct23/724551/0) | ct23/856284/0 | 380,-4070 | A |
| Renbrook School, 2865 Albany Ave (+ ct23/739197/0) | ct23/739202/0 | -1650,-2765 | B |
| Solomon Schechter Day School, 26 Buena Vista Rd | ct23/856608/0 | -726,1247 | B |
| USJ: The School for Young Children, 238 Steele Rd | ct23/856194/0 | 2787,-2045 | B |
| USJ: Facilities Office and Garage | ct23/722491/0 | 2008,-2104 | C |
| Former UConn campus, 1800 Asylum Ave: the two remaining buildings (+ ct23/725007/0) | ct23/725075/0 | 1458,-1900 | C |
| University of Hartford (in-town part): Auerbach Computer and Administrative Center | ct23/974492/0 | 3358,-3695 | B |
| University of Hartford: Andrews / Olmsted / Barlow / Crandall halls block, 228 Bloomfield Ave | ct23/974497/0 | 3301,-4119 | B |
| University of Hartford: Bates House | ct23/974494/0 | 3255,-3646 | C |
| Saint Mark the Evangelist school / parish building, 471 Quaker Lane South (+ ct23/730445/0) | ct23/730551/0 | 2204,1638 | B |
| Conard: three-storey 1957 school building, 110 Beechwood Rd (+ ct23/732561/0) | ct23/732555/0 | 491,2787 | B |

### Civic (town and public, anywhere) — 10 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| West Hartford Fire Department Station 1, 563 Prospect Ave | ct23/976676/0 | 3408,-170 | A |
| West Hartford Fire Department Station 5, 51 Berkshire Rd | ct23/732598/0 | 320,3243 | A |
| Shield Street Post Office, 121 Shield St | ct23/981234/0 | 3153,3913 | A |
| Cornerstone Aquatics Center, 37 Buena Vista Rd (+ ct23/740269/0) | ct23/856625/0 | -940,1533 | A |
| Public Works yard, 17 Brixton St (+ ct23/988428/0, ct23/981307/0, ct23/981281/0, ct23/981284/0, ct23/981302/0) | ct23/988438/0 | 3148,3290 | B |
| Public Works buildings, 12 Brixton St + 705 Oakwood Ave (ct23/981694/0) | ct23/981724/0 | 3109,3170 | C |
| Flatbush Avenue CTfastrak station shelter | ct23/980327/0 | 3373,2331 | B |
| Rockledge maintenance building, 289 South Main (+ ct23/732309/0) | ct23/734077/0 | 696,2228 | C |
| Wolcott Park building (2025), 1341 New Britain Ave | ct23/734453/0 | 651,3764 | C |
| Town building at Eisenhower Park, 33 Sheep Hill Dr (use ?) | ct23/724534/0 | 458,-3920 | C |

### Bishops Corner (fringe) — 7 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| Federation Square (senior apartments), 2 Starkel Rd | ct23/856297/0 | 871,-2890 | B |
| Senior apartments, 10 Starkel Rd | ct23/725485/0 | 1100,-2804 | C |
| Senior apartments, 60 Starkel Rd (beside Station 4) | ct23/725537/0 | 1084,-2695 | C |
| Apartments, 747 North Main St | ct23/725396/0 | 742,-2691 | C |
| Office, 312 North Main St (2017) | ct23/725152/0 | 917,-2268 | C |
| 1820 house, commercial, 2558 Albany Ave | ct23/856301/0 | 569,-2594 | C |
| Shops, 2575 Albany Ave + 25 Flagg Rd (ct23/734643/0) | ct23/725490/0 | 442,-2552 | C |

### North Main north / Bloomfield Ave / Albany Ave — 11 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| Beth El Temple, 2626 Albany Ave | ct23/856511/0 | 25,-2742 | A |
| Three-storey 1926 commercial building, 2600 Albany Ave (+ ct23/789299/0) | ct23/856503/0 | 182,-2655 | B |
| Saint Mary Home (5 storeys), 2021 Albany Ave (+ ct23/722460/0) | ct23/856237/0 | 2616,-2343 | B |
| Office, 2281 Albany Ave | ct23/789800/0 | 1774,-2587 | C |
| Congregation Agudas Achim (2025 building), 1244 North Main St | ct23/696726/0 | 589,-4508 | B |
| Wampanoag Country Club clubhouse (2025), 60 Wampanoag Dr (+ ct23/735634/0, ct23/735640/0, ct23/735641/0, ct23/735642/0) | ct23/735635/0 | 164,-4180 | B |
| 1760 building (exempt), 1116 North Main St | ct23/724547/0 | 735,-4073 | C |
| Commercial building, 993 North Main St (+ ct23/724562/0) | ct23/724564/0 | 762,-3591 | C |
| Hartford Golf Club clubhouse, 134 Norwood Rd (+ pool snack bar ct23/856202/0, tennis pro shop ct23/721171/0, locker rooms ct23/721172/0) | ct23/856203/0 | 2509,-3736 | B |
| Brookdale West Hartford, 22 Simsbury Rd | ct23/720960/0 | 2828,-3920 | B |
| Apartments, 160 Simsbury Rd | ct23/695855/0 | 1803,-4395 | C |

### USJ edge / Steele Rd / Fern St — 4 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| 2015 apartment complex, 243 Steele Rd: seven 3-storey blocks + clubhouse (ct23/722497/0, ct23/721459/0, ct23/856240/0, ct23/721460/0, ct23/856209/0, ct23/721053/0, ct23/721054/0, ct23/721055/0) | ct23/722497/0 | 2484,-2113 | B |
| Five-storey 1989 residence, 253 Steele Rd (+ ct23/721061/0, ct23/721760/0) | ct23/856217/0 | 2452,-2273 | B |
| Hamilton Heights, 1 Hamilton Heights Dr (1906, 4 storeys; + condo ct23/856223/0) | ct23/856222/0 | 2807,-607 | B |
| Condo building (1928), 180 Fern St | ct23/975994/0 | 3245,-991 | C |

### Farmington Ave east / Prospect Ave north (Highland St) — 13 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| Prospect Ave row by Farmington Ave: 557 Prospect three-storey office (+ ct23/976675/0) | ct23/976766/0 | 3337,-144 | B |
| 521 / 527 / 543 Prospect Ave, 1855-1922 commercial (+ ct23/977498/0, ct23/979070/0) and 8 Lowell Rd (ct23/977496/0) | ct23/977497/0 | 3412,-23 | B |
| Utility building (1939), 571 Prospect Ave | ct23/988309/0 | 3400,-197 | C |
| 639 / 643 Prospect Ave commercial (+ ct23/976583/0); apartments 633 / 637 Prospect (ct23/976592/0, ct23/988305/0) | ct23/976582/0 | 3378,-482 | C |
| Hughes Health and Rehabilitation, 29 Highland St (+ 39 Highland, ct23/975916/0) | ct23/988525/0 | 3201,-545 | B |
| Coolidge Gym, 18 Highland St | ct23/976773/0 | 3295,-442 | C |
| Kingdom Hall of Jehovah's Witnesses, 30 Highland St | ct23/976771/0 | 3304,-546 | C |
| Five High apartments, 5 Highland St (+ condo 15 Highland ct23/988307/0) | ct23/976605/0 | 3225,-373 | B |
| Farmington Ave apartment blocks 684-716 (ct23/976770/0, ct23/976604/0, ct23/988306/0, ct23/976640/0, ct23/976639/0) + 711 (ct23/976729/0) | ct23/976729/0 | 3047,-270 | B |
| Farmington Ave apartment blocks 745-787 + 3 Arnoldale Rd (ct23/789772/0, ct23/789788/0, ct23/856242/0, ct23/789771/0, ct23/857600/0) | ct23/789772/0 | 2799,-248 | C |
| 727 Farmington Ave (1898 commercial) | ct23/988528/0 | 2956,-265 | C |
| 17 South Highland St (1920 commercial) + 22 Fennway (ct23/976704/0) | ct23/976761/0 | 3233,-238 | C |
| 784 Farmington Ave, small commercial | ct23/722155/0 | 2524,-283 | C |

### Farmington Ave west — 2 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| Eagle Rock Apartments, 1248 Farmington Ave (ct23/740034/0, ct23/740187/0, ct23/740228/0, ct23/740188/0) | ct23/740187/0 | -899,831 | B |
| 1216 Farmington Ave (1925 commercial) | ct23/740006/0 | -583,758 | C |

### Park Rd (and its west end in the Center data) — 9 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| Saint Mary's Knanaya Syrian Orthodox Church | ct23/723099/0 | 2567,710 | C |
| Church building (1930), 31 West Beacon St | ct23/977809/0 | 3407,499 | C |
| 639 Park Rd (1918 commercial) | ct23/730970/0 | 1236,1074 | C |
| 14 Oakwood Ave (1955 commercial) + 17 Oakwood Ave (ct23/722996/0) | ct23/977948/0 | 2935,575 | C |
| 222 Whiting Lane + 208 Park Rd (ct23/724175/0) + 190 South Quaker Lane (ct23/729996/0), small shops | ct23/722974/0 | 2818,567 | C |
| Apartments 360-372 Park Rd (Center: w730053976-w730053979) + 371 Park Rd (w919403667) | w730053977 | 2223,741 | C |
| Apartments, 1351 Boulevard (Center: + w919402408, w919403700) | w919402989 | 2249,508 | C |
| Apartments, 227 South Quaker Lane (Center: + w730053981) | w730053980 | 2307,675 | C |
| Apartments, 51 Caya Ave / 70 Kane St (ct23/978041/0) | ct23/978802/0 | 3293,1510 | C |

### Prospect Ave south (Boulevard to New Park) — 3 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| Prospect Ave shops 41 / 75 / 85 / 105 / 117 (ct23/978808/0, ct23/978810/0, ct23/978780/0, ct23/978778/0) | ct23/978842/0 | 3482,1794 | C |
| 1895 exempt building, 26 Caya Ave | ct23/978914/0 | 3400,1464 | C |
| 160 Oakwood Ave (exempt, 1964) + 161 / 191 Oakwood Ave shops (ct23/978995/0, ct23/979488/0) | ct23/978031/0 | 3064,1077 | C |

### Trout Brook / New Park Ave / Flatbush — 12 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| Gas station canopy, 456 New Park Ave | ct23/980419/0 | 3412,2204 | B |
| 443 / 450 / 453 New Park Ave (A & S Auto) + 437 (ct23/980433/0, ct23/980418/0, ct23/980171/0) | ct23/980421/0 | 3375,2139 | B |
| 526 / 528 New Park Ave (+ ct23/988449/0) | ct23/980342/0 | 3191,2672 | C |
| New Park Ave strip 554-611 (JunkPot Studio etc.): ct23/728634/0, ct23/728635/0, ct23/728636/0, ct23/728637/0, ct23/981624/0, ct23/981723/0, ct23/856422/0, ct23/728623/0, ct23/728594/0, ct23/728624/0, ct23/980555/0, ct23/988416/0, ct23/980563/0, ct23/980570/0, ct23/988417/0, ct23/980490/0, ct23/980566/0, ct23/988421/0, ct23/981625/0 | ct23/980555/0 | 2892,2940 | B |
| Business park, 580 New Park Ave (ct23/980549/0, ct23/980547/0, ct23/980548/0, ct23/980567/0, ct23/980568/0) | ct23/980547/0 | 2956,3015 | C |
| 635 New Park Ave plant: Play It Again Sports, Oxford Caster (ct23/856384/0, ct23/856376/0, ct23/730318/0, ct23/729399/0) | ct23/730231/0 | 2522,3365 | B |
| Small shops 631-643 New Park Ave by GastroPark (ct23/730234/0, ct23/730232/0, ct23/729666/0, DollHouse Salon ct23/729475/0) | ct23/730232/0 | 2642,3372 | C |
| Offices, 47 Chelton Ave (+ ct23/728617/0) | ct23/728618/0 | 2542,3023 | C |
| Industrial plant, 1 Charter Oak Blvd (1942, 21,600 m2; + ct23/730233/0, ct23/856374/0) | ct23/856417/0 | 2594,2541 | B |
| Oakwood / Vanderbilt / Reed / Tolles / Newfield industrial blocks (about 25 footprints; largest ct23/988422/0, ct23/988445/0, ct23/988409/0, ct23/988451/0, ct23/981626/0; Value Office Furniture ct23/980545/0; Central Trade Park ct23/981630/0) | ct23/988422/0 | 3303,2919 | C |
| 470 Oakwood Ave offices (+ ct23/980371/0); 690 Flatbush (ct23/988410/0); 877 Flatbush exempt (ct23/729036/0) | ct23/980354/0 | 3085,2236 | C |
| 610 South Quaker Lane (1951 commercial) | ct23/728976/0 | 2302,2091 | C |

### Elmwood / New Britain Ave — 19 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| Stop & Shop + Dollar Tree, 176 Newington Rd (2011) | ct23/856403/0 | 2220,4135 | A |
| Its three pad buildings, 176 Newington Rd (+ ct23/729862/0, ct23/729861/0) | ct23/729863/0 | 2018,4053 | B |
| Harbor Freight Tools, 983 New Britain Ave (10,150 m2) | ct23/988439/0 | 3205,3734 | A |
| AutoZone, 997 New Britain Ave | ct23/981221/0 | 2984,3634 | A |
| Gulf + OakLand Fresh Market, 956 New Britain Ave | ct23/988434/0 | 3282,3487 | A |
| Dunkin', 970 New Britain Ave (+ 974, ct23/981226/0) | ct23/981301/0 | 3203,3513 | A |
| NAPA Auto Parts 985 + 987 New Britain Ave (ct23/981223/0) | ct23/981224/0 | 3066,3596 | B |
| AutoMax, 988 New Britain Ave | ct23/981225/0 | 3070,3532 | B |
| 1006 / 1009 / 1012 New Britain Ave (ct23/981218/0, ct23/981219/0) | ct23/988436/0 | 2916,3546 | B |
| Family Dollar 939 + 937 / 945 / 949 New Britain Ave (ct23/981078/0, ct23/981114/0, ct23/981320/0) | ct23/981119/0 | 3405,3504 | B |
| Digital Sound Auto Repair 946 + 918 / 927 / 930 / 932 / 942 New Britain Ave (ct23/981074/0, ct23/988431/0, ct23/981080/0, ct23/981120/0, ct23/981110/0) | ct23/981305/0 | 3341,3461 | B |
| 1030 New Britain Ave (T&T Nail Supply), next to the built nb1030 | ct23/856394/0 | 2791,3500 | B |
| Elmwood shop row 1129-1172 New Britain Ave by Pepe's: ct23/732176/0, ct23/732179/0, ct23/732675/0, ct23/732674/0, ct23/732943/0, ct23/732884/0, ct23/732944/0, ct23/732885/0, ct23/732616/0, ct23/732617/0, ct23/732614/0, ct23/732613/0, ct23/732620/0, ct23/789545/0, ct23/789546/0 | ct23/732885/0 | 1864,3286 | B |
| 1086 / 1109 New Britain Ave shops (ct23/729691/0); 1088 (exempt, by St. Brigid, ct23/730281/0); 1056 (ct23/1216786/0) | ct23/729692/0 | 2372,3361 | C |
| South St shops and the 2021 units at 27 South St: ct23/729481/0, ct23/729479/0, ct23/729690/0, ct23/730282/0, ct23/729483/0, ct23/729484/0, ct23/856395/0, ct23/729634/0, ct23/729488/0, ct23/729487/0 | ct23/729690/0 | 2837,3675 | C |
| 138 Shield St (1981, 7,550 m2; + ct23/981230/0, ct23/729490/0) | ct23/981229/0 | 2950,3807 | B |
| Central Rock Gym, 99 Shield St | ct23/981488/0 | 3101,4157 | B |
| Industrial blocks: 60 Woodlawn St (ct23/856413/0, 20,100 m2), 1 Carney Rd (ct23/856416/0), Shield St / Custer / Cody / Brook St (ct23/729838/0, ct23/729830/0, ct23/981574/0, ct23/988447/0, ct23/988437/0, ct23/981617/0, ct23/730267/0, ct23/730009/0, ct23/729896/0); Hartford Boiler Repair (ct23/981612/0); Lighthouse Tabernacle (ct23/729726/0); 1031 NBA second building (ct23/729486/0); 130 South St exempt (ct23/856400/0); 80 Shield St exempt (ct23/988441/0) | ct23/856413/0 | 2413,3911 | C |
| Apartment blocks: 1078 New Britain Ave (ct23/729689/0), 13 Grove St (ct23/789480/0, ct23/732682/0), 189 Newington Rd (ct23/729857/0), 158 Newington Rd / 47 Prescott St (ct23/857558/0, ct23/729856/0, ct23/729876/0), 107 / 114 Hillcrest Ave and 5 Steven St (ct23/981477/0, ct23/981479/0, ct23/981508/0, ct23/981553/0, ct23/981506/0) | ct23/729689/0 | 2437,3391 | C |

### South Main / New Britain Ave west / Corbins fringe — 7 entries
| Building | Footprint id | x,z | Pri |
|---|---|---|---|
| Sarah Whitman Hooker Homestead (1720), 1237 New Britain Ave | ct23/733189/0 | 1242,3437 | B |
| 1840 building, commercial, 1260 New Britain Ave | ct23/732971/0 | 1080,3387 | C |
| Apartments, 142 South Main St (1988) | ct23/730900/0 | 1256,1193 | B |
| Apartments 99-115 South Main St (Center: + w446877764, w446878482, w446878496) | w446877763 | 1034,799 | B |
| Apartments 194 Woodrow St / 16 Sedgwick Rd (Center: + w446886474); 130 South Main exempt (w919403799) | w446886475 | 968,995 | C |
| Two 1989 three-storey buildings, 1 Chatfield Dr (senior living? + ct23/856473/0) | ct23/789447/0 | 156,3931 | B |
| Army Reserve Center second building, 700 Quaker Lane South; 902 Quaker Lane South (ct23/730271/0); 100 Mayflower St (ct23/732133/0); 10 Berkshire Rd apartments (ct23/734565/0) | ct23/729049/0 | 2376,2342 | C |

### Totals and work estimate
| Area | Entries | A | B | C | Builder files (approx.) |
|---|---|---|---|---|---|
| Center gaps | 14 | 3 | 4 | 7 | 2 |
| Campuses and private schools | 16 | 2 | 8 | 6 | 3 |
| Civic | 10 | 4 | 2 | 4 | 2 |
| Bishops Corner fringe | 7 | 0 | 1 | 6 | 1 |
| North Main north / Bloomfield / Albany | 11 | 1 | 6 | 4 | 2 |
| USJ edge / Steele / Fern | 4 | 0 | 3 | 1 | 1 |
| Farmington Ave east / Prospect north | 13 | 0 | 5 | 8 | 2 |
| Farmington Ave west | 2 | 0 | 1 | 1 | 1 (fold into another) |
| Park Rd | 9 | 0 | 0 | 9 | 1 |
| Prospect Ave south | 3 | 0 | 0 | 3 | 1 (fold into Park Rd) |
| Trout Brook / New Park / Flatbush | 12 | 0 | 5 | 7 | 3 |
| Elmwood / New Britain Ave | 19 | 5 | 10 | 4 | 4 |
| South Main / NBA west / Corbins fringe | 7 | 0 | 4 | 3 | 1 |
| **Total** | **127** | **15** | **49** | **63** | **about 22** |

An entry is one building or one tight group (a shop row, a campus cluster); counting the "+" footprints it is about
360 footprints, more than half of them C-grade industrial blocks, apartment blocks and small shops that can share a
parameterised kit (one massing builder fed a table, as town-extra2-southst.js does). Realistic order: the 15 A entries
(about 4 files), then the B entries corridor by corridor (about 10 files), then the C kits (about 8 files).

### 2026-12-07: parking lots that read like the aerial photo (tools/town_parking.py)
User: "all of the parking lots dont look correct as if they would if they were on satellite view or google maps".
- Outlines: OSM `amenity=parking` lots win (tools/fetch_parking.py: one bbox Overpass query, projected extract
  data/weha-town-parking-osm.json; 13 multipolygon lots the bake skipped are added). The 2023-photo tracing only fills
  lots OSM lacks, now cleaned: no warm bare earth or gravel (mean R - B over 2.7 m > 9), minus OSM lots, streets and
  buildings, closed 2 m, opened 2.5 m, holes < 50 m2 filled, pieces < 150 m2 dropped, simplified 0.8 m. The raw tracing
  is archived in data/weha-town-landcover-2023.json (parking_raw) so re-runs start from it. QA #4 blobs (New Park Ave
  yards, 1800 Asylum Ave, Grassmere Ave) are now straight-edged lots.
- Stall rows from the photo itself: an FFT of each lot finds the ~2.7 m stall rhythm and its direction (1-2 per lot);
  demodulating at it marks where stalls are (rows) and where the lines fall (phase). Lots without a rhythm but with OSM
  aisles get rows 3.5 m either side of each aisle; yards and play areas stay plain asphalt. 3,766 rows, 26,628 stalls.
- Islands: green slots at row ends, and the stall under each real tree in a lot (lidar top >= 5 m with a crown), become
  grass islands (k 'island': cut out of the paving by roads.js, grass in ground.js / grass.js, trees.js keeps the tree);
  1,032 islands. Curbs: a concrete line round lot edges (not along streets, buildings, drives) and islands.
- Drawn as road paint in each tile's existing markings mesh (streets.js; new paint kinds stall and curb), so no new draw
  calls. Hand-painted lots (Whole Foods, Black Bamboo) are kept out.
- Bench (headless Chrome, Metal, HEAD vs this, alternating, median ms): desktop Bishops lot 9.4 -> 9.6 (rerun 7.0 ->
  7.0), Elmwood 7.2 -> 7.3, Corbins 6.5 -> 6.4, Blue Back 7.3 -> 7.5 (9 reps; a first 5-rep run read 9.9 -> 11.2 with
  noisy early reps); phone tier Bishops 3.8 -> 4.0, Elmwood 3.6 -> 3.9, Corbins 3.1 -> 3.2, Blue Back 4.4 -> 4.7. Tiles
  stay 28 MB. No console errors desktop or phone.
- Open: rows the photo can't see (lots shaded or empty in the April 2023 flight) stay plain; angled stalls are drawn
  square to their lines; at the 5:10 PM golden-hour light the 12 cm lines are faint from street level.

### 2026-12-07: recognisable buildings, the remaining sections and C entries (REST3)
- New builders (src/landmarks/town-rest3-*.js, index town-rest3-index.js, kit town-rest3-kit.js on makeE2), commits 3bc6014,
  7411745, 907288c, 01088e7, d622f16, 394269f. Every A, B and C entry left in Bishops Corner fringe, North Main north / Bloomfield /
  Albany, USJ edge / Steele / Fern, Farmington Ave east / Prospect north, Farmington Ave west, Park Rd, Prospect Ave south and
  Trout Brook / New Park / Flatbush, plus the C entries left in Center gaps, Civic and Campuses: 239 keys (Center ids build on
  both routes). Hand-built: Saint Mary Home (four DSM-height parts) and its boiler house, Hamilton Heights (cross plan, slate
  hips per arm, the Ionic portico, the copper cupola), the garden center on Albany Ave (shop + glass greenhouse), Agudas Achim's
  2025 building, the Charter Oak Blvd plant (four roof monitors), the New Park Ave fuel canopy. The other 232 keys are rows of a
  fill table (town-rest3-fill.js, one `fill()` call each: `sheds()` plus balconies, porches, panels, roll-up doors, names, a
  belfry), many with a Street View note; the Oakwood / Vanderbilt / Andover industrial cluster got 42 more footprints than the
  survey listed. Apartment rows carry no street numbers.
- References: Google Street View Jun 2024 - Aug 2025 (scratch only, never committed or used as textures), CT 3D 2023, CT ECO
  2023 ortho + DSM, CAMA, OSM. Guessed (flagged in the headers and row notes): Wampanoag Country Club and the Hartford Golf Club
  buildings (no Street View), the Starkel Rd senior apartments being rebuilt in 2024 (modelled as the 2023 one-storey building), the Center rows' roofs, the
  Saint Peter Claver rectory, Agudas Achim's finished colours (under construction in Aug 2025), Hamilton's eave height, trim and missing dormers,
  Saint Mary's courtyard roofs and north-block colour, the Charter Oak monitors' glazing and docks, Butterworth Dorm (DSM only),
  and the wall / roof colours of every row without a note.
- Kit fixes (town-rest3-kit.js): `safeHip` replaces the ring hip that `sheds()` uses: it drops sub-0.8 m and collinear points
  and shrinks the inset until the inset ring keeps its edge directions (Hamilton's cross plan threw long sky slivers). A gabled
  or hipped row whose ring fills under 82% of its fitted rect gets a ring hip instead of a gable that overhangs the L; rows under
  6.5 m default to one storey.
- Checks on a clean worktree (149ab9c + these commits; 01088e7's Butterworth row needs 377b207 and was checked on the main
  checkout): every key builds, 375k triangles in all, largest 11.8k (all builders under 25 ms in isolation, so no generators);
  no console errors or warnings on `/` (21 areas) and `?data=weha`, desktop and phone; flick.mjs at 13 close views: at par
  except edge speckle on the new window frames (+0.2k px at two apartment views) after fixing a door / window fight at
  Hamilton. Bench (same-browser alternating A/B vs 149ab9c, medians; load 8-13, so desktop ms is noisy): desktop at
  6 views bishops -0.2, Farmington Ave east +0.6 (min +0.1), Hamilton -1.1 (9-rep rerun), Steele Rd +0.2, New Park -1.5, an
  industrial aerial -1.2; phone -0.3 to +0.2 ms; +1 to +17 draw calls per view (new 150 m batch cells; New Park is the +17),
  +4k to +53k triangles. Sheets (Street View | before | after): scratchpad rest3/ver/sheet-north.png, sheet-usj.png,
  sheet-east.png, sheet-south.png, sheet-center.png.
- Left: ct23/740269/0 (the second Cornerstone footprint, use unknown) is still not built; the C rows are massing plus kit
  detail, not individual facades.

### 2026-12-07: generic houses by era and style, and lived-in lots (tier 2)
- Decision (user, 2026-12-07): houses stay generated (no per-house work), but one generator upgrade so a 1920s colonial
  street and a 1950s ranch street look different and no street reads as a row of identical boxes.
- Data (94a3509): the tiles carry the assessor fields as compact codes (`yr`, `st`, `sty`, `wall`, `roofT`, `lu`, `pb`,
  `u`, per-tile parcel group `pg`), written by tools/slim_town_tiles.py at the end of every export; tools/town_cama.py
  now writes an anonymous lot number instead of the parcel id. Tiles 25.8 -> 23.0 MB, and no parcel ids are served.
- Houses (src/house-lots.js plans each lot once, shared by buildings.js and the dressing): wall colours by finish and era
  (pre-1940 white / cream / pale yellow / grey-blue / sage, post-war pale siding, 1970s+ stains and greys; mid-century
  brick), brick lower storey on raised ranches, window proportions by style and era, attached garage doors on the
  street side of a wing or at the end of a ranch / split-level front (none when the lot has a detached garage), a
  one-storey wing on two-storey L / T houses, the half-level step of split levels, brick or concrete stoops, chimneys by
  style (exterior end chimneys on colonials, central on old capes, on the gable away from the street).
- Lots: driveways to the detached garage, the attached garage door or along the side of the house (side from the garage
  or the 2023 aerial's paved patch), painted into the surface field with the paving; front walks (to the street, or to
  the driveway on post-war lots), curbside mailboxes (most post-war lots, some older ones), foundation shrubs, and on
  some lots a front hedge or post-and-rail fence. Walks, mailboxes, shrubs and fences are merged geometry per 500 m
  chunk on one material, hidden past 340 m (phone 220 m). Landmarks are left out.
- Checks: no console errors on `/` (desktop, phone) or `?data=weha`. Bench vs 94a3509's parent (same-browser A/B
  medians): desktop -2.1 to +0.6 ms over 8 views (7 residential streets + spawn; noisy machine, 9-rep reruns +0.5,
  -0.2, 0, +0.6), phone -0.1 to +0.3 ms; draw calls +3 to +8 desktop, +0 to +4 phone; triangles +1k to +41k. New build
  steps (lots, dressing) at most 3 ms; buildings 15.8 ms vs 14.8 ms.
- Left: fences are post-and-rail only (no pickets); driveways are asphalt only; corner lots take the nearest street.

### 2026-12-07: QA sweep, the rest (docs/research/qa-sweep.md #3, #5, #9-#14)
- #11 roof cracks (fixed, town-hs-kit.js): every flat-roofed block's membrane stops 0.3 m inside its wall line, so
  where two wings of the same height meet (Webster Hill's two 5.0 m halves) the brick wall tops showed as a red line
  across the roof. Each block now fills that margin, plus any coplanar-stagger inset, along walls closed by a
  neighbour. Kingswood Oxford's hipped hall (another kit) shows no crack on the current build.
- #3 Center z-fight (fixed, center-a-bank.js): the flicker was the Bank of America's arched windows: frame, glass and
  muntins began on the wall plane and fought it through the see-through glass. They now start 5 cm inside the wall.
  Flick scan: 2980 -> 611 fight px close up (the rest is edge speckle by the signal pole), 1710 -> 678 from spawn.
- #9 garage (fixed, center-d-garage.js): a concrete ground floor that follows the slope (it keeps the grass off
  through the low-triangle mask), and the three decks as slabs with undersides. From inside it reads as a garage.
- #10 Whole Foods grass: the repro point is the service gap between the Lofts and the Cheesecake Factory block, not a
  frontage; the street side is lot, planting strip and wall. Left as is.
- #13 curb across a driveway: no longer reproduces after the road-data rework (the curbs return into the drive).
- #5 town line: the navy town roads next to the warm ring ribbons are lighting, not paint: at the default 5:10 PM sun
  the tree-dense town tile at the north line is in long cast shadow while the open land outside is lit. The south
  junction (s103) reads continuous at eye level. Left: no taper of the town road into the ribbon; the player cannot
  cross the line.
- #12 stair-stepped school footprints and #14 LOD pops: not done (S3, cosmetic).
- Checks: no console errors; bench vs 12712fa (same-browser A/B medians, 5 views): desktop -0.2 to +0.3 ms except the
  in-garage camera +1.0 ms (the new slabs fill the frame; free-camera only), phone -0.1 to +0.4 ms.

### 2026-12-07: build-step stalls and the insetRing lean
- The school kit (town-hs-kit.js buildBlocksSteps; makeSchool is now a generator) yields after each massing block, and
  One Park (town-park-east.js, ct23/988327/1) between its sections: Whiting and King Philip 33 / 31 ms -> ~18 ms per
  step, One Park ~36 ms -> split; the worst landmark step over Whiting / King Philip / One Park teleports 35.8 -> 28.4
  ms. Same geometry. The Center route (`?data=weha`) builds them through the same steps (no errors).
- insetRing (blue-back-kit.js, under every kit built on it) skips repeated ring points: tile rings repeat their first
  point, the zero-length edge had no normal, and the corner clamp pushed that vertex ~3x the inset (roofs, caps and
  hips leaned toward the ring's start). Ring length is kept (hip() pairs vertices by index). Aerial A/B over 10 views:
  no visible change beyond shadow noise.
- Bench vs 615c832 (same-browser A/B medians, 4 views): desktop -1.0 to +0.3 ms, phone -0.1 to +0.3 ms.
- Follow-up: the grass phase's first step (~20-24 ms) was landmarkLowTris scanning every landmark triangle of the tile
  for the turf mask in one go; it is now landmarkLowTrisSteps (yields every ~20k triangles, also inside a big merged
  batch). Hall and Conard (town-hs-hall.js, town-hs-conard.js) step block by block like the other schools. Over 8
  teleports the worst streamed step is now ~24 ms (the merge after a landmark); the slowest single builders left are
  hand-built houses at ~20 ms (residence 3, Black Bamboo). Bench vs 2fa6bbe: desktop -0.7 to +0.1 ms, phone 0 to
  -0.1 ms; no console errors.
- #12 stair-stepped schools (fixed): makeSchool takes `smooth` (m), a Douglas-Peucker pass over each massing part's
  outline before it is placed. Charter Oak and Wolcott use 1.2 m (their traced outlines step in 1-2 m stairs: 144 of
  Charter Oak's 175 edges were under 2.5 m); the diagonal walls and parapets now run straight, doors and signs still
  snap to the walls. Flick scan 26 / 39 px; bench vs 88f26ac desktop -1.6 to +0.2 ms, phone -0.2 to 0 ms.
- Braeburn (skewed wings, the same raster stairs) takes `smooth: 1.2` too; the other schools are near-orthogonal
  (their short edges are real jogs) and are left as traced.
- #14 LOD pops (eased, not cross-faded): lod.js returns to a finer level only 8 % inside the switch distance, so a
  camera bobbing at a threshold no longer flips window grids and trim every few frames. A real cross-fade (two meshes
  dithered) was judged not worth its cost for pops under 0.4 % of the frame. Bench vs d71c428: desktop -0.2 to +0.1
  ms, phone -0.1 to 0 ms.
- Fresh flick sweep over the A-priority builds of the recognisable-buildings list (fire stations 1 and 5, Shield St post
  office, Cornerstone, Saint Peter Claver, Luna, One West Hartford, Cogswell, Northwest Catholic, Federation Square):
  all edge speckle (0-139 px) except Federation Square, 3731 px: fill-row siding panels (town-rest3-kit.js) began
  at 0.4 m inside the 0.5 m base band with the same face depth. They now start at 0.52 m: 341 px.
- 2026-12-07 — Target / Marshalls / Noodles (town-bishops-sw.js), from Google Street View (Jun/Sep 2024, scratch only)
  checked against the Patch photos and the 2023 ortho. The old build put Target's red entrance box on the east front;
  it is on the west (Sims Rd lot) front, south of the Salons by JC stair tower and the clapboard order-pickup wall, with
  the drive-up canopy to its south. East front now: plain wall with the tall taupe bullseye panel, the cream-sided
  Marshalls & HomeGoods tower on the footprint's bump (dark canopy, glass entry), Poke City, the long dark Massage
  Envy / Noodles & Company box wrapping the north-east corner (red Noodles oval, patio with three red umbrellas), and
  Chopt on the north wall. A second bullseye on the south face of the white mass over the loading yard. Noodles had been
  one of the guessed names rotating on the office building; that building's boards now carry its real tenants (Koma,
  GNC, Restore, AT&T, Orangetheory, Salsa Fresca, Blue Plate Kitchen, plus The Paper Store / Bank of America from OSM)
  on dark boards, and its glass bands are teal. Block letters only, so the lowercase brand marks are approximated.
  Checks (clean worktree vs fd4e2ad): no console errors desktop/phone; flick 6 views 10-233 px edge speckle except
  e-mar 895 (892-952 before, unchanged); bench A/B desk -0.4..+0.2 ms, phone 0..+0.3 ms; Target tile lm-build 17.8 ->
  18.3 ms.
- 2026-12-07 — Day and night (src/daylight.js; user: real West Hartford time, full night). The sun and moon are placed
  from the real date and time; light, sky, haze and post grade blend between eight looks keyed on sun elevation (-18
  night, -9, -4 blue hour, 0 sunset, 4, 12 = look.js's golden hour unchanged, 25, 50 noon). Below -9 the light comes
  from the moon when it is up (brighter with phase) or from a flat overhead sky light with no disc; the swap happens
  where lit and shade are nearly equal. Night: stars in sky.js, lamps / lit signals (colours > 1) and kit lamp heads glow
  and ~40% of kit glass cells light warm (look.js nightGlow), buildings.js lights ~35-45% of procedural windows and
  most storefronts; foliage shade and mid-tones now dim with the light (tree-kit); cast shadows fade out by -6
  (shadows.js strength from U.uShadowK). Light recomputed every 15 s (a few shadow redraws a minute), clock text every
  second. ?time=HH:MM / ?date=YYYY-MM-DD pin it; ?time=golden = the old fixed look (mean pixel difference 0.15/255 vs
  the previous build), which benches should use from now on. Checks: no console errors desktop/phone at noon, 15:45,
  16:20, 16:50, 21:00 and a full-moon 21:00; bench vs fd4e2ad-era build (6 Bishops views): desk golden -0.5..+0.5 ms
  (noisy machine, load ~4), phone golden 0..+0.3, phone night 0..+0.3.
- Decisions delegated to me (user, 2026-12-07: "make a call"): stall stripes 15 cm; rebuild the Center-only lots like
  the rest of town; raised curbs where the real lot has them, paint elsewhere; lighter, less blue asphalt; parcel ids
  stay in git history; the GTA pivot forks a new repo, WeHa stays live.
- 2026-12-07 — Build steps: residence 3 (town-home3.js) and Black Bamboo (town-bamboo.js) are generators now and yield
  'lm-part' between sections (10 and 9 yields; same geometry). Per-landmark build step, two runs each: residence 3
  23-32 ms in one step -> worst 4.2-5.9 ms (12 steps); Black Bamboo ~21 ms -> worst 4.6-6.4 ms (11 steps). phases2
  over the two teleports: landmarks:lm-build max 37.6 -> 19.6 ms (the rest of that step is other landmarks in the tile).
- 2026-12-07 — Pools of light under the lamps at night (src/lamp-pools.js). Each pool is one instance of a small disc
  (3 rings x 16 spokes) draped on the ground through 9 heightAt samples (biquadratic in the vertex shader), drawn
  additively after the opaque pass (depth test on, no depth write, polygon offset -2/-6, 12 cm lift), falling off as a
  lamp over flat ground does ((h^2/(h^2+d^2))^1.5, windowed to 0 at the rim), dimmed by the fog's amount and by uNight.
  The shared material reports visible = (uNight > 0), so by day nothing is drawn. One draw call per streets tile (the
  acorn lamps, streets.js) and one per landmarks batch: builders get ctx.lamps and kits push pools with addLamp() from
  the Bishops kit's pole() / globeLamp(), the schools kit's lotLight() / lampPost(), the police HQ's pier globes and
  residence 3's door lanterns. Kinds: acorn r 8 m, globe 7, pole 14, wall lantern 3.5. Pools never cast shadows (the
  landmarks group turns castShadow on for all its meshes: the pool mesh pins it false). Not done: light on the lower
  walls (would need the lamps in every wall shader or a depth pass). Checks: flick at night over 6 views (Center x2,
  Bishops x2, a house street, the north seam) base vs after 50/231/23/69/17/6 -> 55/231/21/65/17/6 px (no new
  fighting); no console errors desk/phone. Cost: same-page pools on/off at 21:00 (load average 6-8 from other jobs, so
  +-0.5-1 ms noise): desktop -1.0..+0.6 ms, phone -0.1..+0.8 ms (median about +0.3); the disc instead of the square
  cut the fill by ~40 %. ?time=golden: the material is hidden, frame unchanged.
- 2026-12-07 — Lit windows at night read as flat cream panels: the old colour, linear (1.0, 0.66, 0.32), shows as
  cream once encoded. look.js litGlass(y, x, h) is the room light through the glass: deep amber low in the window,
  a paler warm white under the ceiling (brighter and less saturated toward the top), a little dimmer at the jambs, each
  window a little warmer or cooler. Kit glass (nightGlow: y up the 3.1 m storey cell, x a soft unevenness along the
  wall) and procedural windows (buildings.js: y and x inside each window; storefronts lit from the ceiling with darker
  display blocks in their lower third) both use it. Average brightness about the old one; no extra bloom. By day
  (uNight 0) nothing changes.
- 2026-12-07 — Minimap at night (minimap.js): every 2 s it reads uNight (rounded to 0.05) and, above 0, multiplies the
  map under the labels toward a dusky slate blue (88, 100, 146 at full night) and darkens the rim vignette; street
  names, landmark pins, the north marker and the arrow keep their day colours, so it stays readable. One fillRect per
  redraw (it only redraws on movement). The full-screen map (M) stays in day colours.
- 2026-12-07 — Town-line road seam (QA #5), cosmetic. Measured on top-down shots at both seams (cast shadows off):
  the ring's wide ribbons (SURF.asphalt, flat) already match the town's streets on screen, but its narrower ribbons
  were drawn in the paler asphaltRes and read as a lighter road where they met the town's (89/70/58 vs ~64/49/40
  sRGB); the town draws asphaltRes darkened by its ground tint and grime. Every ribbon now uses SURF.asphalt. Grass:
  the straddling town tile grew blades and fallen leaves over the ribbons. town-ring.js keeps each built ring tile's
  ribbons as segments (roadsIn(box) -> a test or null); grassSteps takes avoid(box) and skips blades within half width
  + 0.3 m of a ribbon, and when a ring tile builds after the grass, onBuilt re-plants the chunks under it (grass
  refresh(box)). Widths already agree at the two seams (ribbons overlap the town junctions), so no taper was added.
  Not changed: at ?time=golden the town side of the north seam sits in the long cast shadow of the town's trees while
  the ring's land is lit (the ring's trees cast none), so the town road still reads navy against a grey ribbon by day;
  at night and with shadows off the join is seamless. A first try clipped all grass past the line instead; it left a
  visible edge in the lawns and was dropped. Golden frame elsewhere unchanged (pixel diff Center 0.000, Bishops 0.002).
- 2026-12-07 — three.js r170 -> r187 (GTA-pivot prep, docs/GTA-PIVOT-PLAN.md step 1). vendor/three is now the npm
  three@0.187.0 tarball (sha512 checked against the registry and gta-ref's pnpm-lock): build/three.module.js plus
  build/three.core.js (r171+ splits the build; the module imports the core), the same examples/jsm subset as before
  (19 files three removed since r170 are gone; 46 helper files the kept addons now import came in; still no libs/), and
  loaders/HDRLoader.js for the GTA code. npm no longer ships minified builds, so the two build files are 2.1 MB
  unminified (r170's was a 0.68 MB min build; GitHub Pages gzips them); vendor/three 4.5 -> 7.3 MB. No source change was
  needed: every chunk we include (colorspace_fragment, common, the four skinning chunks) has the same text, the
  GLSL1 defines (gl_FragColor, texture2D) are still there, and the APIs we call (WebGLRenderTarget / DepthTexture with
  compare, copyTextureToTexture's region form, mergeGeometries, initTexture, extensions.has) are unchanged. Checks
  (?time=golden, vs 00ceb68): freeCam screenshots at 6 spots (spawn, Center, Bishops Corner, a house street, an aerial,
  west side) desk and phone: every before/after difference sits inside the before/before noise (desk mean |d| 0-0.1/255
  with the walking avatar the only big patch; phone 0.02-0.4 vs 0.06-0.52 base-vs-base); console clean desk and phone;
  35-spot sweep no warnings desk and phone (max build step 172 ms vs 174 ms before); ab2 phone medians within 0..+0.2
  ms except bimodal frames (both builds flip between ~6 and ~8 ms); ab2 desktop was dominated by other agents' load
  (load average 7-35, frames 10-35 ms) and showed no direction (r187 median lower in 8, equal in 2, higher in 5 of 15 view-runs).
- 2026-12-07 — The town as a library (GTA-pivot prep step 1, second half). src/town-world.js now exports
  `createTown({ renderer, scene, camera, start, onProgress, tileSteps })`, which streams the town and owns no loop,
  player, HUD, shadows or post: `update(dt, focus, { budget })` once a frame, `heightAt`, `deckAt`,
  `colliders.buildings` / `colliders.obstacles` (the building grid; pools and court fences), `withinBoundary`,
  `builtAt`, `spawn`, `on('tile' | 'ring' | 'loaded', fn)` and `ready()` (the API list is in the comment above it).
  `runTownWorld` is now WeHa's page on top of it (renderer, player, minimap via the tileSteps hook and 'tile' removed
  events, sun-map redraws on 'tile' / 'ring', place names, title, debug toolkit, the frame loop); hud.js is imported
  lazily there so importing createTown touches no DOM. The tile-building code is unchanged. Checks vs 00ceb68
  (?time=golden): the 6 freeCam spots desk and phone differ only by the idle avatar's sway and the fading hint (as
  base-vs-base); console clean; 35-spot sweeps clean desk and phone (max step 42 / 36 ms); ab2 vs 00ceb68 with both
  changes on a quieter machine: phone -0.1..+0.2 ms, desk -0.2..+0.5 ms (bishops +0.5 with overlapping spreads); a bare test page (renderer.render, no post or
  shadows) boots the town, reports colliders and tile events and streams to Bishops Corner.
- 2026-12-07 — Parking lots, round two (the delegated calls above). Stall lines 12 -> 15 cm (streets.js; Whole Foods and
  Black Bamboo's hand-painted stalls too). Lots and driveways (terrain.js SURF.lot) #706d68 -> #8e877c: the 2023 photo
  has lot asphalt neutral grey and as pale as the streets or paler ((124-133, 121-129, 127-134) median over Bishops,
  Center, Elmwood, Corbins); warm so the violet golden-hour shade reads slate grey rather than navy (a shaded Bishops
  pixel (28,25,44) -> (42,37,55) at the first try, lit (64,46,30) -> (84,61,40)); streets unchanged, so lots stay paler
  than roads and aisles. Curbs (tools/town_parking.py raised_split, roads.js SEC_LOT): every island and every lot edge
  with lawn outside (nothing paved, no path, street or building at 0.5 / 1.2 / 2 m out in the tile data, and lit NDVI over
  0.08 just outside; shadow reads green in NDVI, so shaded stretches take the nearest lit reading along the edge) is a
  raised 15 x 15 cm concrete curb with the soil banked behind it, swept into each tile's existing curb mesh (no new draw
  calls); the rest stay the flush concrete line. 8,228 raised pieces, 7,738 flush. Center lots (CENTER box, step 2b in
  the tool): candidate rows along both sides of every OSM aisle, the photo's rows, and along each straight lot edge, each
  kept where the 2.45-3.05 m rhythm shows along it (which also places the lines), off the aisles, lawn and stalls already
  placed; lit green slots past a row's end become islands. Center tiles x+000_z+000 / x+001_z+000 / x+001_z-001: 284 ->
  623 rows, 142 -> 282 islands; town 3,766 -> 4,105 rows, 26,628 -> 27,990 stalls, 1,032 -> 1,172 islands. Outside the
  Center rows, islands and lot outlines come out byte-identical (73 of 76 tiles), the landcover archive unchanged.
  Tiles 23.05 -> 23.43 MB. lot-paint.js needed no change (the Center lots are baked like the rest of town now).
  Sources: OSM amenity=parking / parking_aisle (ODbL), CT ECO 2023 orthophoto and lidar (CC0); Google satellite and the
  ortho overlays for checking (scratch only).
  Checks (clean worktree vs 00ceb68, ?time=golden): no console errors desktop or phone; flick at 8 views (air 120 m and
  eye level at a raised curb, Bishops / Corbins / Elmwood / Center): 299-841 px eye vs 199-832 base (edge speckle along the
  curb tops, no fighting faces), air 2556-6660 vs 2525-6591; bench A/B medians desktop (9 reps) -1.7 to +0.5 ms (Center eye
  +0.5, Corbins eye +0.3, the rest within +-0.1 or faster; load ~5), phone (5 reps) -0.4 to +0.3 ms; worst tile build
  step over 4 teleports 24.8 ms (landmarks; base 23.7), streets steps under 14 ms.
  Left: the ?data=weha Center-only route still draws no stall paint (it never did; the town route is the default);
  angled stalls are still drawn square; shaded lawn edges with no lit reading along them stay flush.
- 2026-12-07 — Town-line seam by day (follow-up to QA #5): diagnosis only, no code change. The 12-07 note above says
  the ring's trees cast no shadows; that is wrong. Ring trees in the near tier (within 150 m, ringTrees) cast like the
  town's (castShadow on the shared near meshes, picked up by the shadows.js scan), and the ring's ribbons
  (solidMaterial) and the far terrain both call sunShadow. Checked at ?time=golden on the north seam with a debug
  twoTone that paints the shadow term: with only ring trees casting, their shadows fall on the ring ribbons and ground;
  with only town trees casting, the navy road is their shadow. Raising every receiver 2 m moves the lit edge ~9 m
  back toward the trees (2 m / tan 12 deg), and the edge moves with the sun (14:30, 15:30, golden), so it is the real
  shadow tip, not a cut in casting or receiving. The edge sits at the join because the forest ends there in the data:
  the town's tree list runs ~25 m past the line (to z ~ -4789 west of the junction) and the ring's 4 m-CHM tops are
  much sparser on the same land (10 m cells past the line that hold town trees: 217 town vs 64 ring trees on the
  north seam, 250 vs 49 on the south; similar crown sizes, s ~1.5 both). Their shadow tips then make a near-straight
  edge ~35 m north of the last town trees, about where the ring ribbon starts. Fixing that is a data change
  (denser ring tops near the line in tools/town_ring.py, or keeping one source per side of the line), not a lighting
  one; nothing was changed.

### 2026-12-07: minified three r187, and the parking curbs' desktop cost re-measured
- vendor/three/build/three.core.js and three.module.js minified with terser 5 (ES module, mangle + compress, the
  @license header kept; run from a scratch folder, nothing added to the repo): core 1,474,799 -> 395,485 B, module
  658,900 -> 374,551 B, together 2.13 MB -> 0.77 MB raw and 419 KB -> 190 KB gzip -9. three.module.js still imports
  ./three.core.js; both files export the same names as before (443 / 448, checked by importing old and new in node).
  The module file stays at 375 KB because most of it is shader-chunk strings, which terser cannot shrink. examples/jsm is
  unchanged: src/ imports only utils/BufferGeometryUtils.js (39 KB). The only jsm file over 300 KB is
  RectAreaLightTexturesLib.js, and nothing imports it.
  Checks: no console errors on the town route or ?data=weha, desktop or phone. ?time=golden gta-shots against abe8289
  show the same differences as two runs of abe8289 against each other (mean 0-0.27 vs 0-0.29; moving traffic and
  people), so the minified build adds no visible change.
- Parking round two (raised lot curbs, 15 cm stall lines, lot asphalt) re-measured against 10c1d48 (the commit before
  the parking merge), ab2 ?time=golden, load ~3: desktop, 9 reps: Center eye 9.8 -> 9.7 ms, Corbins eye 6.4 -> 6.3,
  the other views within +-0.4 apart from two views whose reps spread over 10 ms (elmwood-air, gta-aerial).
  Phone, 5 reps: Corbins eye +0.9 and Center eye +0.5. A second phone run on the eye views with 9 reps gave Corbins
  5.0 -> 5.0 and Center 9.1 -> 9.2. The +0.5 / +0.3 ms seen earlier was noise. Nothing to trim: the curbs share each
  tile's existing curb mesh and material, add no draw calls, and do not cast shadows (castShadow is never set on them).
