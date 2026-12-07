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
