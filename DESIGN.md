# WeHa Simulator: design

A walkable, stylised 1:1 West Hartford Center and Blue Back Square in the browser.
Unofficial fan project; not affiliated with the Town of West Hartford.

Built on the Stanford Simulator campus toolkit (MIT) by Matthew Yu (@matthewyuart), who also gave permission to
use code from the full Stanford Simulator.

## Answers (the user's words)

- **Area:** "center + blue back", expanding "to the rest of weha later".
- **Most important places:** "blue back square, town hall, the center."
- **Look and feel:** "fall vibes, golden hour."
- **What the player does:** walk, bike, map.
- **Only-WeHa thing:** not given yet (ask again later).
- **Phones:** "make sure it definitely works on phones."
- **Host:** static hosting.
- **Detail to get right:** the Noah Webster statue at Town Hall has its finger missing in real life. Model it that way:
  it is the left index finger (the one that pointed down at the ground), confirmed by the user 2026-12-04.

## Reading of the answers

- **Bounds:** south 41.7530, west -72.7550, north 41.7700, east -72.7290 (about 2.2 x 1.9 km).
- **Light:** low sun (about 12 degrees elevation) from the west-southwest, warm amber sun tint, long cool-violet shade,
  hazy golden horizon on the sun side, soft blue-lavender sky top.
- **Palette (fall New England):**
  - maples in orange, red and gold
  - a few oaks still green-bronze
  - lawns slightly dried, olive-gold
  - leaf litter in parks
- **Materials:** brick and limestone downtown (Blue Back), white clapboard and colonial trim on older civic buildings,
  dark slate and asphalt roofs.
- **Devices:** desktop and phones (touch controls, lower pixel ratio, quality preset), tested on a phone-sized viewport.
- **Host:** a static site (GitHub Pages or Cloudflare Pages); no server.

## Data

- Map data: OpenStreetMap (ODbL), via `tools/fetch_campus.py`.
- Elevation: USGS 3DEP bare-earth DEM (1 m LiDAR in Connecticut), via `--dem usgs`.
- Later: building heights from the CT_Statewide_C16 LiDAR point clouds.

## Art direction (decided 2026-12-04)

"Stylised + GTA polish":
- Keep Stanford's painterly base: flat colour, two-tone light, no photo textures.
- Add a cinematic layer modelled on GTA Times Square (pattssun/GTA-Times-Square, MIT code):
  - glowing low sun with light shafts
  - bloom on lamps and windows
  - a warm colour grade
  - street furniture: crosswalks, signals, lamps
- Phones get the same look with fewer effects (quality tiers).
- Do not use GTA's all-rights-reserved assets (title art, Port Authority/GTA VI textures) or the "GTA" name.
- Gameplay for now: walk, bike, map only. No driving, traffic or pedestrians yet.

## References (local clones, not shipped)

- ~/dev/web/stanford-ref: full Stanford Simulator. The toolkit is MIT; Matthew Yu gave permission (DM) to use the
  rest of the code.
- ~/dev/web/gta-ref: GTA Times Square (code MIT; see its CREDITS.md for asset licences).
