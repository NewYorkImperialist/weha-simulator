# Town-wide QA sweep of the `/` route (2026-12-06)

## How to use this doc

- This is a visual and console QA pass over the whole streamed town (the `/` route, desktop 1280x800, headless Chrome on
  Metal, an M-series Mac). It was run against commit `ded966f` ("Center NE: 15 North Main's REGUS sign...") in a clean
  detached worktree, so uncommitted work in the main checkout is not in it.
- **Fixing:** start at "Issues by owning file". Each batch is one file or one subsystem, so one agent can take one batch.
  The "Issues by severity" table is the same list sorted by severity, for picking what to do first.
- **Reproducing:** every issue gives the spot's stand point and target as a URL (`/?at=x,z&face=x,z`: you spawn at
  `at`, facing `face`) and the exact camera as `toolkit.freeCam = { pos, at }` (paste into the console after load;
  `toolkit.go(x, z)` first so the tiles stream in, then `await toolkit.town.ready()`). Town metres: +x east, +z south.
- **Screenshots** are under `/private/tmp/claude-501/s/294307379169/scratchpad/qa/sweep/`: `img/<spot>-a.png` and
  `-b.png` are eye level (1.7 m), `-c.png` is the oblique aerial (70 m back, 70 m up). `sheets/NN.png` are contact sheets
  (three spots each), `flick/` is the z-fight scan, `lod/` the LOD probe. The scratchpad can be wiped by a reboot; if it
  is gone, re-run the scripts below.
- **In flux:** other agents were changing the Center's stores, Blue Back Square and the road data while this ran. Issues
  in those areas are marked **[in flux]**: re-check them on the current HEAD before fixing.
- Severity: **S1** breaks play or is visible from everywhere; **S2** clearly visible to a player in normal play;
  **S3** cosmetic, needs looking for.

## What was run

1. **Spots (131 + 10).** `qa/sweep/mkspots.py` builds the list from the tile data:
   - 84 landmark clusters: every hand-built landmark id in `src/landmarks/*index*.js` that has a footprint in
     `data/tiles/weha-town/*.json`, grouped within 420 m. The stand point is the nearest road vertex (8 m spacing,
     at least 12 m away); view **a** looks at the cluster's centre.
   - 26 main-road spots: points on 22 main roads (Farmington, Albany, Mountain, New Britain, Trout Brook, North and
     South Main, Boulevard, Asylum, Fern, Quaker Lane, Ridgewood, Prospect, Simsbury, Park, Bloomfield, New Park,
     Steele, Sedgwick, Oakwood, Tunxis), at least 560 m from any other spot. Views **a** and **b** look 60 m up and
     down the road.
   - 20 residential fill spots in the gaps, plus the spawn (Farmington Ave & Main St).
   - Extent covered: x -3316 to +3485, z -5154 to +4927, which is the manifest's whole town (x -4000..4000,
     z -6000..5000).
   - A second pass, `spots-center.json`, adds 10 hand-placed Center and Blue Back Square spots (c01-c10). The
     clustering above had put only three spots in the Center.
2. **Sweep.** `qa/sweep/sweep.mjs <port> <from> <to>` (playwright-core, one page per 20 spots). At each spot it calls
   `toolkit.go(stand)` and `await toolkit.town.ready()`, then shoots three `freeCam` views. It records console
   warnings and errors and the streaming stats (`toolkit.townStats()`). All 141 spots reported `ready: true`.
3. **Z-fighting.** `shot/flick.mjs` was run on 14 views (`qa/sweep/flick-views.json`): the Center, Blue Back Square,
   Town Hall, Bishops Corner, Corbins Corner, Elmwood, Prospect Plaza, Park Rd, Hall HS, USJ and a residential street.
4. **LOD popping.** `qa/sweep/lod.mjs`: for six views at 300-700 m from a landmark cluster, it counts the pixels that
   change when the landmark far levels are switched off (`toolkit.town.lodQ.on = false`).
5. **Review.** I looked at every contact sheet myself, and at full resolution wherever something looked wrong.

## Headline results

- **Console:** 0 errors and 0 warnings across all 141 spots, the flick run and the LOD run.
- **Nothing broken at S1.** No missing buildings, no floating or sunk buildings, no trees through walls and no
  tile-seam cracks were seen anywhere in the town.
- **The most visible problems** are:
  - fallen-leaf flecks on roads lined up in rows away from the Center (a shader hash precision bug; seen on about
    a third of the road shots);
  - garbled, duplicated tenant signs on two strip malls;
  - ragged ortho-traced paving blobs at industrial sites;
  - the seam where town roads meet the grey ring roads at the town line;
  - one 829 ms tile-build stall.

## Issues by severity

| # | Sev | Category | Where (town m) | Owner | Flux |
|---|-----|----------|----------------|-------|------|
| 1 | S2 | texture / shader | roads away from the origin, e.g. (3212, -3615) | src/terrain.js:21, :50-56 | |
| 2 | S2 | garbled signs | Farmington Ave strip, (-698, 840) | src/landmarks/town-farm-west.js:103-107 | |
| 3 | S2 | z-fighting | Farmington Ave north side east of Main, seen from spawn | Center NE storefront builders | **[in flux]** |
| 4 | S2 | ground / paving | New Park Ave industrial sites, (3029, 3395), (2678, 2975) | tools/town_ortho.py → src/ground.js | |
| 5 | S2 | road ends / grass on road | town line, (549, -4799) and (-414, 4927) | src/town-ring.js:9-14, :25; src/grass.js | road data **[in flux]** |
| 6 | S2 | buried / clipped walls | Elizabeth Park Pond House, (3239, -1516) | src/landmarks/town-usj-asylum.js:11 | |
| 7 | S2 | streaming hitch | tile x+001_z-002, phase `pools`, 829 ms | src/town-world.js:287-288, src/pools-courts.js:231 | |
| 8 | S3 | duplicate sign | Corbins Corner, (-60, 4145) | src/landmarks/town-elmwood-corbins.js:19-24, :47-53 | |
| 9 | S3 | ground inside building | Town Center Parking Garage, (1170, 250) | src/landmarks/center-d-garage.js | **[in flux]** (Center) |
| 10 | S3 | ground / paving | Blue Back Whole Foods arcade, (1480, 235) | Blue Back builders, src/grass.js | **[in flux]** |
| 11 | S3 | roof seams | Webster Hill School (1283, 2093), Kingswood Oxford (1824, 362) | src/landmarks/town-schools-elementary.js, town-extra2-ko.js | |
| 12 | S3 | stair-stepped footprints | Charter Oak (2959, 2111), Wolcott (655, 4116) | CT 2023 footprints in tiles → src/buildings.js / the school builders | |
| 13 | S3 | curb across a driveway | Railroad Place, (2635, 3615) | src/streets.js (curbs) | road data **[in flux]** |
| 14 | S3 | LOD popping | Center landmarks at 300-700 m | src/lod.js:86 | |

## Issues by owning file (fix batches)

### Batch A: src/terrain.js (shader)

**#1 S2: Leaf flecks on roads line up in rows far from the origin.**
- **Seen at** (view a in each):
  - s092, Bloomfield Ave (3211.8, -3615.2): `img/s092-a.png`
  - s088, Mountain Rd (-753, -3000): `img/s088-a.png`
  - s112, Newington Rd (1818.1, 4352.6): `img/s112-b.png`
  - s123, Meriline Ave (3369.6, 3722.8): `img/s123-b.png`
  - s066, New Britain Ave (2262, 3381.7): `img/s066-b.png`
  - s126, s056, s093, s097
- **Near the origin** the flecks look random: s000 at spawn, s077 on LaSalle.
- **Repro:** `/?at=3211.8,-3615.2&face=3166.2,-3654.2`, or freeCam `{pos:[3211.8,-17.3,-3615.2], at:[3166.2,-20.7,-3654.2]}`.
- **Likely cause:** `tHash` (src/terrain.js:21) does `fract(p * vec2(233.34, 851.73))`. `leafFleck` (:50-56) calls it
  with cell coordinates `p / 0.3`, which reach about 10,000-16,000 at 3-5 km from the origin. Multiplied by 851.73 that
  is about 1e7, past float32's integer precision, so the hash collapses into a few values per row and the "random" leaf
  cells line up.
- **Fix:** hash a tile-local or wrapped coordinate, for example `mod(c, 4096.0)` before `tHash`, or an integer hash.
  Check the other `tHash` and `tNoise` callers (grass streaks, mown stripes) for the same banding.

### Batch B: src/landmarks/town-farm-west.js

**#2 S2: "JOHN BOYLE" / "LONDON SHOP" signs overlap and repeat.**
- **Where:** spot s035, the Farmington Ave strip at 1228-1230 (`boyleRow`, ct23/740019/0, registered in
  town-farm-index.js:17). The row reads "JOHN B[LONDON] JOHN B[LONDON SHOP] [garbled]ON SHOP".
- **Screenshot:** `img/s035-a.png`
- **Repro:** `/?at=-694.4,852.1&face=-698.5,840`, or freeCam `{pos:[-694.4,4.7,852.1], at:[-698.5,7.9,840]}`.
- **Cause:** `shopRow` (town-farm-west.js:103-107) places every sign in `signs` on every front-facing edge longer than
  4 m. This front is split into three collinear edges, so each edge gets both signs at fractions 0.68 and 0.22.
  The 9 m and 8 m sign widths are wider than the short edges, so the boards overlap and z-fight.
- **Fix:** place the signs once, along the whole front (concatenated edges), or give each sign the edge it belongs on.
  Check the file's other `shopRow` callers for the same multi-edge case.

### Batch C: src/landmarks/town-elmwood-corbins.js

**#8 S3: Two "TOTAL WINE" boards side by side on the Corbins Corner main strip.**
- **Where:** spot s072. Seen in view b, looking east across the lot.
- **Screenshot:** `img/s072-b.png`
- **Repro:** `/?at=-73.4,4147.5&face=-13.6,4143.2`, or freeCam `{pos:[-73.4,7,4147.5], at:[-13.6,7.5,4143.2]}`.
- **Cause:** `tenants()` (:19-24) picks one tenant per wall from the wall's midpoint. Two separate front walls both
  have their midpoints below the `4150` limit, so both get Total Wine (list at :49-50).
- **Fix:** mark a tenant as used once placed, or tighten the limits so the second wall gets the next tenant.

### Batch D: Center storefronts (Farmington Ave north side, east of Main) **[in flux]**

**#3 S2 [fixed 2026-12-07: the bank's arched windows, center-a-bank.js]: Z-fighting on the north-side storefront facade east of Main St, about 60 m from spawn.**
- **Scan result:** `flick/f01-center-spawn-zf.png`, 1572 flickering pixels. The facade's sign and awning band shimmers
  red in the scan. It is the only real z-fight found: the other 13 flick views show 9-192 pixels, all single-pixel
  anti-aliasing speckle on edges.
- **Repro:** freeCam `{pos:[1241.7, heightAt+1.7, 71.5], at:[1300, heightAt+2, 60]}`, or `/?at=1241.7,71.5&face=1300,60`.
- **Owner:** the builders touched by commits e7ab680 ("Center NE: Farmington Ave north side storefronts") and 2edf9d6.
  Check which builder owns the facade with `toolkit.town.landmarks()` or by its position, and pull the sign boards and
  awnings a few cm proud of the wall (the rule in src/landmarks/README.md).

### Batch E: ground paint from the 2023 orthophoto (tools/town_ortho.py, src/ground.js)

**#4 S2: Ragged, blotchy asphalt and grass patches at industrial and commercial sites.**
- **Where:**
  - spot s021, the New Park Ave / Trout Brook site near the Pep Boys and Town Fair Tire builders: `img/s021-c.png`;
  - spot s028, Grassmere Ave / Talcott Rd: `img/s028-c.png`;
  - the lots at spot s018, 1800 Asylum Ave: `img/s018-c.png`.
- **Repro:**
  - s021: freeCam `{pos:[2959.3,43.7,3465.4], at:[3029.3,-26.3,3395.4]}`, or `/?at=2986.5,3331.7&face=3029.3,3395.4`;
  - s028: freeCam `{pos:[2607.7,40.9,3045.1], at:[2677.7,-29.1,2975.1]}`.
- **Cause:** these are `paving` areas with `src: "ortho-2023"`. One in tile x+002_z+003 has 718 vertices and spans
  (2671..3000, 3033..3598). They are traced from a pixel classification of the spring 2023 leaf-off orthophoto
  (manifest `landcover_2023`, tool `tools/town_ortho.py`). The edges follow pixel noise, so lots read as camouflage
  blobs with grass islands.
- **Fix:** in the tool, simplify or close and open the mask, and drop islands under about 50 m². Or prefer OSM
  `amenity=parking` polygons where they exist and use the ortho only to fill gaps.

### Batch F: the town line (src/town-ring.js, src/grass.js, road surface)

**#5 S2 [checked 2026-12-07: lighting, see the plan]: Town roads end at the municipal line and continue as grey, kerbless ring ribbons, and town grass blades grow
over the asphalt there.**
- **Where:**
  - spot s105, North Main St at the north line (549.3, -4799.1): `img/s105-b.png`, `img/s105-c.png`;
  - spot s103, at the south line (-414.3, 4926.9): `img/s103-b.png`.
  - The aerial also shows a splayed, mismatched junction where the ribbon meets the town road.
- **Repro:** `/?at=549.3,-4799.1&face=563.5,-4857.4`, or freeCam `{pos:[479.3,65.6,-4729.1], at:[549.3,-4.4,-4799.1]}`.
- **Cause:**
  - Ring roads are flat ribbons with no curbs or markings, in `ASPHALT #58585d` (town-ring.js:9-14, :25). They
    differ from the town's surface-field roads in colour and width.
  - The town tile that straddles the line still grows its turf right up to and over the ribbons. grass.js knows only
    the town's own road field, not the ring's ribbons.
- **Fix:**
  - Feed the ring's road ribbons into the straddling tile's grass mask, or clip the grass at `withinBoundary`
    (town-world.js:134).
  - Taper the town road into the ribbon over the last 20-30 m, matching colour and width.
  - Relevant to the GTA fork: a car can see far down these roads.

### Batch G: src/landmarks/town-usj-asylum.js

**#6 S2: Elizabeth Park Pond House.**
- **What:** the grey ground or plinth band cuts into the brown walls along a zigzag line, so the walls look sunk
  unevenly, and the roof ridge reads jagged.
- **Where:** spot s076, `pondHouse` at :11 (ct23/975630/0).
- **Screenshot:** `img/s076-a.png`
- **Repro:** `/?at=3217.9,-1509.8&face=3238.8,-1515.5`, or freeCam `{pos:[3217.9,-6,-1509.8], at:[3238.8,-2.9,-1515.5]}`.
- **Likely cause:** the walls stand on one flat base on a sloping site, and the terrain lattice (or a paving pad)
  rises through them in a triangle-edge zigzag.
- **Fix:** sink a plinth below `building.base` by the slope across the footprint, as the landmarks README asks.

### Batch H: tile build pipeline (src/town-world.js, src/pools-courts.js, src/trees.js, src/roads.js)

**#7 S2: Single build steps that stall the frame.**
- **Measured during the sweep's teleports** (`townStats().phaseMaxMs`, desktop tier):
  - `pools` 828.8 ms in tile x+001_z-002;
  - `trees:p-litter` 443 ms;
  - `surface:r-encode` 374 ms;
  - `seams:p-litter` 324 ms;
  - `buildings` 292 ms;
  - `landmarks:lm-build` 231 ms.
- **Worst whole frame:** 2.7 s.
- **Cause:** `buildPoolsCourts` is called as one synchronous step (town-world.js:287-288; pools-courts.js:231 is
  not a generator), so a tile with many pools and courts builds in one frame. The 829 ms may include a first-use shader
  compile; it needs re-measuring with a warm cache.
- **Fix:**
  - Make `buildPoolsCourts` a generator like the other phases.
  - Slice `p-litter` and `r-encode` finer.
- **Why it matters for GTA:** driving at speed (GTA-PIVOT-PLAN.md, "Streaming") will meet these stalls as visible
  hitches.

### Batch I: Center garage and Blue Back Square **[in flux]**

**#9 S3 [fixed 2026-12-07]: Town Center Parking Garage has a grass floor inside.**
- **What:** from the ground floor you see grass under the decks and sky through the decks: the deck undersides are
  not drawn, as if single-sided.
- **Where:** spot c08 (1170, 250), src/landmarks/center-d-garage.js (registered at landmarks/index.js:96).
- **Screenshot:** `img/c08-b.png`
- **Repro:** freeCam `{pos:[1170,-6,250], at:[1134.3,-6.8,298.2]}`.
- **Fix:** add a ground slab, or add the footprint to the grass keep-outs (grass.js `landmarkLowTris`), and give the
  decks undersides. Today a player cannot enter (footprint collision), but a GTA-style drive-in would.

**#10 S3 [checked 2026-12-07: a service gap, left]: Grass runs right up to the Whole Foods arcade wall.**
- **What:** grass where a sidewalk or plaza paving is expected. The stand point may be just inside the arcade line.
- **Where:** spot c03 (1480, 235).
- **Screenshot:** `img/c03-b.png`
- **Repro:** freeCam `{pos:[1480,-12.9,235], at:[1522.4,-11.9,277.5]}`.
- Re-check after the Blue Back Square work lands.

### Batch J: school and campus builders (src/landmarks/town-schools-elementary.js, town-extra2-ko.js)

**#11 S3 [fixed 2026-12-07 in town-hs-kit.js; KO no longer shows it]: Thin brick-red lines run across flat roofs where wings meet.**
- **Cause:** an interior wall's top or coping shows through, flush with the roof. It reads as a crack from the air.
- **Where:**
  - Webster Hill (`websterHill`, ct23/856440/0): `img/s063-c.png`, freeCam `{pos:[1213,74.9,2163.3], at:[1283,4.9,2093.3]}`;
  - Kingswood Oxford (`ko776`, w157108776): `img/s032-c.png`.
- **Fix:** stop shared interior walls below the roof deck, or raise the roof cap a few cm.

**#12 S3 [fixed 2026-12-07: `smooth` in the school kit]: Stair-stepped parapets and roof edges on a few big schools.**
- **Where:**
  - Charter Oak (`charterOak`, ct23/988413/0): `img/s059-a.png`, `img/s059-c.png`;
  - Wolcott (`wolcott`, ct23/733922/0): `img/s065-c.png`.
- **Cause:** the CT 2023 footprints are raster-traced. The builders extrude them as they are, so diagonal walls
  become staircases.
- **Fix:** simplify near-diagonal runs before extruding (buildings.js or the school kit). Low priority.

### Batch K: src/streets.js (curbs)

**#13 S3 [no longer reproduces 2026-12-07]: A kerb strip runs across a driveway mouth onto the carriageway at Railroad Place.**
- **Where:** spot s012.
- **Screenshot:** `img/s012-b.png`
- **Repro:** `/?at=2634.6,3614.9&face=2603.7,3666.4`, or freeCam `{pos:[2634.6,-26.1,3614.9], at:[2603.7,-25,3666.4]}`.
- **Likely cause:** a curb segment is not cut where a service way joins.
- The road data is being changed right now **[in flux]**: re-check first.

### Batch L: src/lod.js

**#14 S3 [eased 2026-12-07: hysteresis in lod.js; no cross-fade]: Far-level swaps change only window and trim detail.**
- **Measured** (`lod/*-pop.png`), changed pixels at 1280x800:
  - Town Hall from 300 m: 1065;
  - Town Hall from 700 m: 2113;
  - First Church from 500 m: 1331;
  - Blue Back Square from 600 m: 3789 (0.4 % of the frame);
  - Bishops Corner from 400 m: 536;
  - Conard from 500 m: 86.
- The red pixels are window grids and trims only; silhouettes never change, so popping is mild.
- **Optional fix:** a short cross-fade or dither between levels (`farLevels`, lod.js:86).

## Checked and not a bug (so later agents don't re-report them)

- **Black box at Black Bamboo** (s081, (2647, -289)): intentional, the 2024 black facade (landmarks/index.js:188).
- **Dark silhouette in some eye-level shots** (s047, s032, s078, s068, s072, s035, s019, s051): this is the player
  avatar's own shadow; the freeCam sits at the avatar's position.
- **s122-b and s051-b show only sky:** my script's fault. The snapped road segment had zero length, so the "along the
  road" target equalled the stand point.
- **s018 "missing" 1800 Asylum Ave buildings:** the target was the average of two landmarks about 300 m apart. Both
  buildings are there (top of `img/s018-c.png`).
- **The lit vertical strip in s053-a and the yellow streaks in s086-b:** real sun gaps between building and tree
  shadows, not shadow-map seams.
- **Not found anywhere in the sweep:** trees through buildings, floating props, missing buildings, cracks at tile seams,
  console errors.

## Coverage limits

- Desktop tier only. The phone tier (650 m load radius, 2048 shadow map, lower paint scale) was not swept; phones must
  work, so a phone pass is the obvious follow-up (flick.mjs takes a `phone` argument).
- One time of day (5:10 PM, clear), as shipped.
- Three views per spot; whole streets between spots were not walked. Side streets are under-sampled; the clusters
  follow landmarks and main roads.
- Teleport-and-wait hides streaming pop-in by design. The hitch numbers in #7 come from the build stats, not from
  watching a drive.

## Re-running

- Scripts, all in `/private/tmp/claude-501/s/294307379169/scratchpad/qa/sweep/`:
  - `mkspots.py` writes `spots.json`;
  - `run.sh` runs the sweep in chunks of 20 (port inside; it skips spots whose `-c.png` already exists);
  - `sheets.py` builds the contact sheets;
  - `flick-views.json` holds the z-fight views; `lod.mjs` is the LOD probe;
  - `spots-center.json` holds the Center spots (run with `SPOTS=<path> node sweep.mjs <port> 0 20`).
- They need `playwright-core` (symlinked from `../../shot/node_modules`) and a server started with
  `python3 tools/serve.py <port>` in a clean worktree.

## Open questions for the user

1. **The town-line seam (#5):** should the GTA fork keep the ring as look-only scenery? Then the fix is cosmetic
   (taper and match roads). Or should roads continue a short way past the line so a car isn't stopped by an
   invisible wall mid-road?
2. **Ortho paving (#4):** would you rather lots come from OSM parking polygons (clean edges, sometimes missing), or keep
   the ortho tracing and smooth it?
3. **The parking garage (#9):** is drive-in parking garages something you want for the GTA version? If so it should be
   built with real decks now rather than patched.
4. **Phone pass:** should the next QA pass be the same sweep on the phone tier, or a drive-along capture of the main
   roads to measure streaming hitches?
