# Town tile runtime integration plan

## Current implementation

The opt-in `?data=weha-town` route is implemented in `src/town-world.js`. It keeps the default `?data=weha` Center startup path intact. The town route builds a single regional DEM mesh, then fetches and constructs only the 3×3 one-kilometre tile window around the player, with at most three tile fetches in flight. Each tile owns exact-clipped DEM surface, area ground cover, road/path/sidewalk ribbons, building batches and tree instances. Tile groups are disposed when they leave the active window. Player collision reads the currently loaded tile building grids and rejects movement into a tile until its meshes and collision records are ready. The municipal polygon is checked for movement; valid boundary-covered cells with no feature JSON receive an empty ground tile so missing feature tiles do not create artificial town-edge walls.

The town scene stays in the town candidate's local coordinates. The stored-center transform below places the saved production Center spawn and transforms the existing custom landmark group into the town frame. Tiles in the legacy Center bbox use the current `data/weha.json` footprints, with registry IDs skipped from generic extrusion and replaced by hand-built landmark meshes. This avoids rendering CT footprints underneath the custom models. Outside that bbox, CT 2023 footprint geometry is the rendered source; strict canonical `osm_id` matches supply OSM tags and preserve landmark IDs where unambiguous. The looser `height_osm_id` provenance is never treated as a semantic or landmark match. Original `height_source` stays attached to each footprint. Where a strict OSM match exists, its OSM-derived height is used; the label states the value can be tagged, level-based or heuristic and is not LiDAR-measured.

## Known limits and next work

- Roads use simple ribbons and area fills rather than the production Center shader surface, curbs, lane markings, crossings, signals, or street furniture. The candidate `streets.roads` metadata remains available for a later tile-detail pass.
- The rendered Center bbox deliberately uses the existing production OSM footprints plus hand-built Center landmarks, while the rest of town uses the CT 2023 footprints. The CT candidate and its original `height_source` fields remain in the tiles; no OSM/CT duplicates are drawn in the Center source tiles.
- The global DEM is the current 160×160 regional surface, so it is low-resolution terrain. Tile-local terrain meshes use height samples from it; the world does not yet use the higher-resolution 2023 CT ECO DEM.
- The 3×3 window is bounded. Crossing outside the municipal polygon is blocked. A feature-tile load/build failure leaves that tile blocked and logs a warning.
- Run the local app and open `?data=weha-town`; use WASD or arrows to walk, Shift to sprint, click to look with the mouse, and try moving across multiple one-kilometre tile boundaries. Confirm the tile count stays bounded while moving, and reload without the query string to verify the production Center remains the default.
- The current tile builders construct geometry on the main thread. If tile changes hitch, move geometry creation into a worker or spread mesh batches across animation frames before expanding the visible radius.

## Coordinate conversion and validation

`tools/fetch_campus.py` defines the local projection as `x=(lon-lon0)*111320*cos(lat0)` and `z=-(lat-lat0)*110574`. From the stored centers `[41.762585,-72.757333]` (`weha-town`) and `[41.7615,-72.742]` (`weha`), town-local points convert to Center-local points as:

```text
x_weha = 1.0000169090553184 * x_town - 1273.1944730060666
z_weha = z_town - 119.97279000036858
```

Validation: five identical latitude/longitude anchors projected with both stored origins; the affine transform had a maximum residual of `1.3e-12 m`. All 3,337 Center OSM IDs occur in the town candidate; transformed outer-ring centroids differ by a median `0.08 m` and maximum `0.16 m`, consistent with 0.1 m source rounding. The transformed Center spawn `(1241.67, 71.47)` also falls inside the projected municipal boundary. These checks validate coordinates and boundary inclusion, not the rendered appearance of terrain, streets, CT footprints or hand-built landmarks.

## Implemented runtime

`src/main.js` selects `?data=weha-town` as an opt-in route and otherwise retains the existing `weha` Center path. The town mode loads a shared regional DEM and a bounded 3×3 window of 1 km tiles, with at most three fetches in flight. It clips the terrain to exact tile bounds, keeps shared road endpoints at tile edges, uses CT 2023 footprints outside the stored Center bbox, and uses the production Center footprints plus transformed custom landmarks inside it. Strict mutual-nearest OSM matches (within 2 m) provide semantic IDs and tags; the separate loose `height_osm_id` is not used to identify landmarks. Heights remain tagged as OSM-derived or placeholder values, not as measured LiDAR heights.

Tiles outside the feature manifest but intersecting the town boundary receive empty ground tiles. The player cannot leave the municipal polygon or enter an unloaded tile. Loaded tile groups and collision grids are removed when they leave the active window. `data/tiles/weha-town/manifest.json` contains 76 feature tiles. The package credits are displayed in the town UI.

## Verification status

- `git diff --check` passes.
- `deno check --no-remote --import-map /private/tmp/weha-deno-import-map.json src/town-world.js src/main.js` passes. The temporary import map points at the repository’s vendored Three.js files.
- Browser smoke check passed locally: `?data=weha-town` loaded nine tiles at the Center spawn and rendered nearby Center buildings; reloading without the query string still rendered the existing Center scene.
- Walked in town mode from tile `x+001_z+000` at `(1242, 71)` to `x+000_z+000` at `(990, 169)`. The active tile center changed, the nine-tile desired/loaded window remained bounded, and no load errors appeared.
- Multiple further transitions, municipal-edge coverage/seams, individual landmark footing, and repeated unload/reload behavior remain unverified in-browser.

## Remaining work

- Run the town route in a browser and inspect its Center spawn, major landmarks, tile transitions, boundary edge, memory use and repeated unload/reload behavior; verify that the default Center route still renders as before.
- The tile builder still constructs geometry on the main thread. Profile scene-build hitches while crossing tile boundaries; if visible, stage work across animation frames or move building to a worker before increasing the loaded window.
- Roads are basic ribbons and area fills. The town route does not yet have the production Center road shader, detailed crossings, signals, curbs, or street furniture.
- The shared 160×160 DEM is regional scale, not street scale; improve ground elevation and sidewalk/road continuity with a higher-resolution terrain source where available.
- Apply the Street View capture references to evidence-backed facade patterns and distinctive destinations beyond the current Center landmarks. Keep raw Google pixels local and out of public deployments.

## Building heights

Every CT 2023 footprint in `data/weha-town-buildings-2023.json` (and so every `buildings_2023` record in `data/tiles/weha-town/x*_z*.json`) now carries a measured height and roof shape: 24,951 of 24,954 footprints inside the West Hartford boundary (100.0 %). Rebuild with:

```text
PY=/private/tmp/claude-501/s/294307379169/scratchpad/lidar/venv/bin/python   # any venv with numpy + pyproj
$PY -I tools/town_heights.py --cache <dir outside the repo> [--dry] [--report out.csv]
python3 tools/export_town_tiles.py
python3 tools/compare_center_heights.py --orig <pre-LiDAR copy of data/weha.json>   # optional check
```

Sources (both public; fetched with small, paced requests and cached; about 1.0 GB of cache, about 3 minutes once cached):

- Roofs: [Connecticut 3D Buildings](https://geodata.ct.gov/maps/ctmaps%3A%3Aconnecticut-3d-buildings/about), 2023 LiDAR-derived (Dewberry for the State of Connecticut GIS Office), CC0 1.0. The tool reads the I3S scene service `https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer`, layer 0, specifically the full-detail leaf meshes. It uses 389 leaf nodes with 34,441 features that touch the town bbox.
- Ground: CT ECO 2023 bare-earth DEM, `https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023/ImageServer`, exported at 1 m from its 2 ft EPSG:6434 grid. Heights are NAVD88 (GEOID18).
- Credit line added to the file and tile `credits`: "State of Connecticut GIS Office (2023 3D buildings, CC0 1.0); CT ECO / UConn (2023 lidar DEM)".

Method (the same rules as `tools/lidar_heights.py`, so the town matches the Center):

1. Sample the upward-facing mesh triangles (about 4 samples/m²).
2. Keep the samples inside the footprint, minus holes and minus a 0.5 m edge band when the footprint is over 60 m². Keep the highest sample per 1 m cell (the "roof skin").
3. Ground is the median DEM 1.5 m outside the outline.
4. The meshes sit on a flat base at the lowest ground around each building. One town-wide offset puts them on the DEM datum: mesh base minus the lowest DEM value is −0.12 m, with p10..p90 of −0.19..+0.01 m.

Fields per footprint record (units are metres unless noted):

| field | meaning |
|---|---|
| `h` | Roof top above ground, where ground is the median bare earth 1.5 m outside the outline. It is p95 of the roof skin for gabled/hipped roofs and p90 otherwise, clamped to 2.5..80. `src/buildings.js` uses it as before: `top = base + h`, and for pitched roofs `h` is the ridge. |
| `height_source` | `'ct3d-2023'` when measured. Otherwise it keeps the earlier string: `'nearby OSM-derived height (tag/level/heuristic)'` or `'area-based placeholder'`. `'lidar-2023'` and `'lidar-2016'` are reserved for a point-cloud fallback, which is not needed now. |
| `roof` | `'gabled'` or `'hipped'`, only when the measured roof is pitched. It uses the vocabulary that `src/buildings.js` reads from `b.roof`. |
| `roof_shape` | `'gabled'`, `'hipped'`, `'flat'` or `'mixed'` (all measured footprints that have one). A runtime should treat `'flat'` as shape `null` and should not pass it as `b.roof`, because `buildings.js` would turn any non-null shape into a hip. `'mixed'` means 25–55 % of the roof skin is sloped (dormers, part-flat). |
| `roof_pitch` | Integer degrees: the median slope of the sloped roof cells (pitched roofs only). It can replace the builder's random 30–42° pitch. |
| `h_eave` | p10 of the roof skin above ground (pitched roofs only). It approximates the eave height. |
| `h_max` | The highest roof point above ground: chimneys, towers, the tallest of several ridges. |
| `ground_navd88` | Ground under the building in NAVD88 metres. Town terrain y = `ground_navd88 − 46.63`. `heights.terrain_zero_navd88_m` is the median DEM minus the `data/weha-town.json` terrain grid; p5..p95 is −0.18..+0.25 m. It gives a better building base than the 160×160 DEM. |
| `height_cover` | Share of the footprint's 1 m cells that have a roof sample. A record counts as measured when this is ≥ 0.5 and at least 4 cells have samples. |
| `h_prev`, `height_source_prev` | The earlier unmeasured values, in the source JSON only. They are left out of the tiles. |

Metadata: the source JSON has a `heights` object, also copied into `manifest.json` as `building_heights`. It holds the sources, the datum, `terrain_zero_navd88_m`, `mesh_to_dem_offset_m`, the coverage and the roof-shape counts. Roof shapes: 15,746 gabled, 7,795 hipped, 1,075 flat, 335 mixed. Heights (p5/p50/p95/max): 3.8/7.2/10.4/24.6 m.

Runtime note: `src/town-world.js` currently replaces `h` with the strict-match OSM `h`, and `roof` with `osm_roof`. A rewritten runtime should use the record's own `h`, `roof` and `roof_pitch` when `height_source === 'ct3d-2023'`, and keep OSM only for `name`, `kind` and `lv`.

Check against the Center (`tools/compare_center_heights.py`): it uses the strict CT↔OSM joins. 1,469 Center buildings have 2016 LiDAR heights in `data/weha.json`. For those, h(ct3d-2023) − h(weha) has a median of +0.10 m. The |diff| is 0.10 m at the median, 0.30 m at p90 and 2.7 m at p95. The roof shape agrees on 89 % of them (gabled↔hipped confusion makes up most of the rest). Of the about 100 pairs that differ by more than 2 m, 99 have the 2016 value higher, on small footprints (median 45 m²): garages and sheds where the 2016 point cloud picked up overhanging trees. The 2023 meshes are the better value there.

Known gaps:

- 3 footprints are unmeasured: `ct23/856318/0`, `ct23/856593/0` and `ct23/988327/2`, which have no mesh or partial cover. They keep their old values.
- Classification is the same coarse two-axis test as the Center's. L-shaped, cross-gabled and complex roofs come out as gabled, hipped or mixed. The builder only draws a pitched roof on near-rectangular footprints anyway.
- Everything is as of the spring 2023 flight. Later construction or demolition is not reflected.
- The mesh pyramid leaf geometry is assumed to be full detail. The Center agreement supports this.
- NAD83(2011)↔WGS84 is treated as identity, which is about 1 m horizontally. That does not matter for these statistics.

## Town-wide enrichment

Stage 4a adds three data layers so town streets can look right without street-level photos: assessor attributes per
building, aerial-imagery surfaces per tile, and lidar trees per tile. Everything comes from published bulk GIS data. No
Google imagery is used and nothing is scraped from the town assessor site. Rebuild order (the venv needs numpy, pyproj,
rasterio, shapely, scipy, scikit-image and pillow; keep the cache outside the repo and run with `-I`, because downloads
are untrusted data):

```text
PY=/private/tmp/claude-501/s/294307379169/scratchpad/lidar/venv/bin/python
CACHE=<dir outside the repo>
$PY -I tools/town_cama.py   --cache $CACHE/cama          # parcels + CAMA -> building fields (about 1 min)
$PY -I tools/town_rasters.py --cache $CACHE/rasters dsm dem ortho   # about 3.4 GB, 15 min, cached
$PY -I tools/town_trees.py  --cache $CACHE/rasters       # trees_lidar into the tiles (about 2 min)
$PY -I tools/town_ortho.py  --cache $CACHE/rasters --osm <overpass.json>   # roof colours, paving, pools, courts, raster (about 15 min)
python3 tools/export_town_tiles.py                       # carries the new building fields into the tiles
```

`tools/export_town_tiles.py` keeps the tile keys `trees_lidar` and `landcover_2023`, areas with `src: 'ortho-2023'`,
and the matching manifest keys from the previous files, so an export does not wipe the enrichment. The order of the
last three steps therefore does not matter. `--osm` takes an Overpass JSON with `natural=tree`, `amenity=parking`,
`leisure=swimming_pool` and `leisure=pitch` inside West Hartford. It is used only for validation.

### Licences and provenance

| layer | source | licence |
|---|---|---|
| parcels | [Connecticut CAMA and Parcel Layer](https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/ArcGIS/rest/services/Connecticut_CAMA_and_Parcel_Layer/FeatureServer/0) (2026 collection, ArcGIS item 82a733423a244c43a9d4bf552954cea9), CT OPM / CT GIS Office | CC0 1.0 (item licence). Access note: "The State of Connecticut assume no legal responsibility for the information contained herein." |
| CAMA | [2026 Connecticut Parcel and CAMA Data](https://data.ct.gov/d/ibe8-9i3q) (data.ct.gov, OPM) | The data.ct.gov page states no licence of its own. The same CAMA attributes are published in the CC0 layer above. Only building-description columns are fetched. Owner, mailing and sale fields are never requested. |
| orthoimagery | CT ECO [Ortho_2023_CTspNAD83_2011](https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023_CTspNAD83_2011/ImageServer), 3 inch, 4 band (R, G, B, NIR), leaf-off spring 2023 | CC0 1.0 ([CT Geodata listing](https://geodata.ct.gov/datasets/3d9f835a0f114b4eb55f6ae8b0011b1c/about)) |
| lidar surfaces | CT ECO [MaxSurfaceHeight_2023](https://cteco.uconn.edu/ctraster/rest/services/elevation/MaxSurfaceHeight_2023/ImageServer) (first-return DSM, 4 ft) and [Statewide2023](https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023/ImageServer) (bare-earth DEM, 2 ft) | CC0 1.0 (2023 statewide flight products) |
| street exclusion, validation | OSM (tile `streets`, Overpass) | ODbL; it is used only to mask streets and sidewalks and to validate |

Provenance is recorded per field. The source JSON has `cama` and `roof_colour` objects, mirrored in `manifest.json` as
`building_cama` and `building_roof_colour`. The manifest also has `trees_lidar` and `landcover_2023`. Each object holds
the source URLs, licence, vintage, method, coverage and validation numbers. Tile records name their source too
(`src: 'ortho-2023'`, `landcover_2023.source_date`). Tile credits gain "State of Connecticut OPM / CT GIS Office (2026
parcel and CAMA data, CC0 1.0)" and "CT ECO / UConn (2023 orthoimagery and lidar surface, CC0 1.0)".

### 1. Assessor fields (`tools/town_cama.py`)

The 2026 statewide layer holds 21,656 West Hartford parcels. 21,635 parcels have distinct outlines once stacked condo
copies are merged, and 21,540 of those have CAMA rows. The CAMA table holds 22,540 West Hartford rows, identified by
the `82590-` link prefix. Town id 64 also contains 3,485 rows of another town, and those are dropped. Each footprint goes
to the smallest parcel that contains its representative point. Within a parcel the N largest footprints receive the
record, where N is the CAMA `number_of_buildings` and is at least 1. Footprints over 150 m² on condo, apartment or
multi-family parcels also receive it, as do footprints over 400 m² on any parcel. The other footprints get an
outbuilding class.

Fields on each `buildings_2023` record. The `*_raw` strings are kept in the source JSON only, not in the tiles.

| field | values |
|---|---|
| `parcel_id` | parcel Link, for example `0001 1 103   0001` |
| `parcel_bldg` | `main` (largest), `secondary` (another main building), `garage` (18–90 m²), `shed` (< 18 m²), `outbuilding` (≥ 90 m²), `no_cama` |
| `style` / `style_raw` | `colonial, cape, ranch, raised_ranch, split_level, tudor, victorian, old_style, contemporary, cottage, multi_family, condo, apartments, commercial, office, industrial, school_civic, civic, religious, other` |
| `year_built` | CAMA `ayb`, the actual year built (the earliest among merged condo units) |
| `stories` | CAMA `stories` as recorded: 1, 1.5, 1.7, 2, 2.5, 3 and so on |
| `ext_wall` / `ext_wall_raw` | `vinyl_aluminum, wood, wood_shingle, brick, stone, stucco, fiber_cement, asbestos_shingle, concrete, metal_glass, other`. CAMA "Frame" maps to `wood`. |
| `roof_cover` / `roof_cover_raw` | `asphalt_shingle, slate, flat_membrane, metal, tile, wood_shingle, solar, other` |
| `roof_struct` / `roof_struct_raw` | `gable, hip, gambrel, flat, saltbox, shed, mansard, other` |
| `land_use` / `land_use_raw` | `single_family, two_family, multi_family, apartments, condo, commercial, industrial, religious, exempt_public, utility, vacant_open, other`, from `state_use` / `state_use_description`. Outbuildings carry it too. |
| `units` | CAMA `occupancy` (dwelling units), summed over merged condo units |
| `cama_n` | number of CAMA rows merged |

Coverage over all 24,954 footprints: parcel_id 99.9 %, land_use 99.7 %, style and year_built 79.8 %, stories 79.5 %,
ext_wall 78.5 %, roof_cover and roof_struct 78.3 %, units 78.2 %. Most of the remainder are garages and sheds, which
deliberately carry no style. Over the 20,004 main and secondary buildings the figures are: style 99.6 %, year_built
99.6 %, stories 99.2 %, ext_wall 97.9 %, roof_cover and roof_struct 97.7 %. Classes: 19,603 main, 401 secondary,
4,156 garage, 422 shed, 299 outbuilding, and 52 footprints on a parcel without CAMA. 21 footprints fall in no parcel.

Checks against the 2023 lidar heights (single- and two-family main houses, median `h`): 1 storey 5.7 m (n = 4,466),
1.5 storeys 6.6 m, 1.7 storeys 6.9 m, 2 storeys 8.1 m (n = 8,033), 2.5 storeys 9.5 m, 3 storeys 10.4 m. The order is
monotonic, so the join and the stories field are consistent. Garages have a median of 4.3 m. On main buildings, CAMA
`roof_struct` against the measured `roof_shape` gives: hip→hipped 83 %, gable→gabled 68 % (most of the rest is
gable→hipped, where the lidar classifier reads cross-gables as hips), and flat→flat 92 %. Where both exist, prefer CAMA
`roof_struct` for gable/hip/gambrel and the lidar for pitch and height.

Known gaps: CAMA describes the main building of the parcel, so a second house or a large accessory building on the same
lot gets the main record or an area class. The CAMA vintage is 2025–2026 and the footprints are spring 2023, so recent
demolitions and rebuilds can mismatch. Condo complexes give every large building the merged record (most common style,
earliest year, highest stories). Commercial style strings are varied and map to broad classes. A gambrel roof has no
dedicated builder shape yet.

### 2. Orthoimagery surfaces and roof colours (`tools/town_ortho.py`)

The 3-inch imagery is resampled to 1 ft (0.3048 m): 193 chunks, 2.8 GB of cache. Leaf-off NDVI under bare deciduous
trees is meaningless, so canopy comes from the lidar CHM (≥ 2.5 m), not from NDVI. Pixels are classed in this order:
building (CT footprint), canopy, open water, blue surface (pool or court), red court, pavement (NDVI < 0.10, saturation
< 0.16, not shadow), lawn (NDVI ≥ 0.14), and bare or dormant ground (between the two). Shadow pixels (mean RGB < 50)
take the median class of their 3 m neighbourhood.

Per building (source JSON and tiles): `roof_rgb` [r, g, b] is the median of the footprint eroded by 0.6 m, leaving out
shadow and green (NDVI ≥ 0.2) pixels. `roof_colour` is a palette class (`black, dark_grey, grey, light_grey, white, red,
brown, tan, green, blue`; the imagery has a slight blue cast, so blue-grey shingles count as grey). `roof_px` is the
number of pixels used. Coverage is 24,511 of 24,954 footprints (98.2 %). Classes: grey 13,301, light_grey 8,890, white
964, dark_grey 767, tan 295, brown 173, blue 80, red 41.

Per tile:

- `areas` gains `{k: 'paving', lc: 'parking' | 'driveway', src: 'ortho-2023', rings}`. The existing renderers already paint
  `k: 'paving'` as asphalt with no grass. A parking area is a paved component of at least 400 m² after a 2 m closing
  (parked cars) and a 1.5 m opening. Public streets, all OSM road ribbons at least 6 m wide (OSM width + 2 m) and
  sidewalks are masked out first. 4.5 m service ways are not masked, so lots are not cut along their aisles. A driveway
  is a paved component of 15–400 m² within 4 m of a building. Counts: 840 parking and 18,221 driveway polygons, in 69
  tiles. The OSM areas are kept; imagery areas are appended after them, and they may overlap OSM paving.
- `landcover_2023`: `source_date`, `src`, `pools` and `courts` (lists of rings), and `raster` = {`cell_m` 2, `x0`, `z0`,
  `w` 500, `h` 500, `classes` [none, lawn, pavement, canopy, building, water, bare, pool, court], `png`}. The PNG is an
  8-bit greyscale image of class ids, base64 encoded; row 0 is the tile's north edge (z0), and each cell holds the mode
  of 16 sub-samples. Cells outside the municipal boundary are 0.
- All rings are flat [x, z, …] town-local metres with the outer ring first, simplified at 0.5 m.

Validation against OSM, which maps only some of these features, so precision is either measured where OSM has the
feature or checked by eye:

- Parking: 90.8 % of the 686 OSM parking polygons touch a detected lot, and 76.5 % of the OSM parking area is covered.
  Of the detected area on lots that touch an OSM lot, 39.3 % lies inside OSM parking polygons. The detections are
  larger than OSM lots on purpose: they include the paved areas next to lots, loading areas and private roads. In a
  12-lot visual sample, 8 were real lots, 1 was a private drive, and 3 were streets that OSM does not mark as public
  roads (cul-de-sac ends, school drives).
- Center lots north of Farmington Ave (town x 1180–1275, z −190…−28): OSM paving covers 5,509 m² of the 15,390 m²
  box and the imagery polygons cover 5,512 m². Together they cover 6,971 m². The rest of the box is buildings and lawn.
- Pools: 468 detected, 41.1 % recall of the 112 OSM pools. In a 32-pool visual sample about 78 % were real pools; the
  false positives were blue cars, a pond and road shadows. Pools under white winter covers are not detected.
- Courts: 18 detected, and 94.4 % of them match an OSM pitch. Recall is only 13.3 % of 135 OSM tennis, basketball and
  pickleball pitches, because the others are green or grey acrylic (the same colour as lawn or pavement), indoor
  bubbles, or OSM outlines of the whole fenced area.
- Driveways and the lawn / pavement / bare raster were checked only by eye in previews. Patios, dormant brown lawns and
  bare yards are sometimes classed as driveway or pavement. A renderer can use `lc` to treat driveways differently.

Known gaps: the imagery is not true-ortho, so tall roofs and treetops lean by up to a few metres away from the image
centre. Shaded pavement under evergreens is missed. Parked cars on the edges of lots leave ragged outlines. Spring 2023
state only.

### 3. Lidar trees (`tools/town_trees.py`)

The canopy height model is DSM − DEM at 1 m on the EPSG:6434 grid, with building footprints dilated by 2 m and set to 0.
Tree tops are local maxima of the CHM smoothed at σ = 1 m, at least 4 m high, within a variable disk of radius
clip(2 + 0.1 h, 2, 6) m. Crowns come from a marker watershed over CHM > 2 m. A top is dropped when less than 80 % of
its 2 m disk has CHM ≥ h/2. This removes utility wires, poles, light standards and roof edges, which all appear in the
max-surface DSM. Each tree belongs to the tile that holds its top, and every tile is processed with a 30 m margin so
crowns at tile edges are whole.

Per tile: `trees_lidar = {stride: 5, fields: ['x', 'z', 'h', 'r', 'conifer'], d: [...]}`. x and z are town-local metres;
`h` is the top above bare earth in metres; `r` is the crown radius √(crown area / π) in metres, capped at 12;
`conifer` is 1 or 0. Town-wide there are 151,912 trees: h p10/p50/p90 8.3/22.6/29.6 m, r p10/p50/p90 4.0/6.9/11.1 m,
10.3 % flagged conifer. That adds about 4 MB to the tiles. The older OSM `trees` arrays are unchanged.

Conifer guess: the flight is leaf-off, so evergreens are the green crowns in the 4-band imagery. A tree is flagged when
the inner half of its crown has median NDVI ≥ 0.38, mean RGB ≤ 80 (lawn seen through bare branches is brighter) and
h ≥ 8 m. The point cloud's return-density ratio was not used: the tool reads the gridded DSM, not the LAZ tiles. A
visual check of 40 random flagged crowns put precision near 60 % before the 8 m rule and about 80 % after it. Most of
the remaining false positives are bare trees over green lawn or at an image edge. OSM has `leaf_type` on only 2 of the
town's 2,564 trees, so there is no OSM check of this flag. Treat it as a guess.

Validation against OSM `natural=tree` (the town bake): 47.7 % of the 2,564 OSM trees have a lidar top within 3 m and
67.0 % within 5 m, median distance 3.2 m. In the Center bbox the figures for 498 OSM trees are 46.0 % / 68.1 %. In the Center test tiles the mean
OSM − lidar offset was (+0.4, −0.9) m, so at most a small systematic shift. OSM street trees are often placed from leaning imagery or at the
trunk, and many young street trees are under 4 m, so 3 m is a strict test.

Gaps: leaf-off returns underestimate the crown spread and height of some deciduous trees. Clumps of similar trees merge
into one top and large crowns can split into several. Hedges and shrubs over 4 m count as trees. Everything is as of
spring 2023.

### Sizes, time, disk

Tiles grew from 17 MB to 36.5 MB; the largest is 1.45 MB. The additions are: building fields 6.5 MB, imagery paving
areas 6.7 MB, trees 3.9 MB, and the landcover raster plus pools and courts 2.9 MB. The source JSON grew from 11.8 MB to
21 MB, mostly from the `*_raw` CAMA strings. The cache is 3.4 GB of rasters plus 30 MB of CAMA and parcels. Run time
once cached: CAMA 1 min, trees 2 min, imagery 13 min, export 1 min.
