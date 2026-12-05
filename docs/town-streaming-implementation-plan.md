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
