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
