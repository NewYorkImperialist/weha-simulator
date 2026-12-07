// landmarks/town-rest3-index.js: the last sections of the 2026-12-07 survey in docs/TOWN-EXPANSION-PLAN.md
// ("Recognisable buildings still to hand-build"): Bishops Corner fringe, North Main north / Albany / Simsbury, USJ edge /
// Steele / Fern, Farmington Ave east and west, Park Rd, Prospect Ave south, Trout Brook / New Park / Flatbush, and the C
// entries left in the Center gaps, Civic and Campuses sections. Keyed by the town tile record's id (the OSM way when the
// CT 2023 footprint is strictly matched to one, else the CT id); Center-bbox records keep their Center OSM ids (built on
// both routes). Builders in town-rest3-north.js, town-rest3-south.js and the table-driven town-rest3-fill.js; helpers in
// town-rest3-kit.js. index.js spreads REST3 into LANDMARKS; drop that line to turn them all off.
import { stMaryHome, stMaryBoiler, hamiltonHeights, gardenCenter, agudasAchim } from './town-rest3-north.js';
import { charterOak, npCanopy } from './town-rest3-south.js';
import rest3Fill, { FILL } from './town-rest3-fill.js';

export const REST3 = {
  'ct23/856237/0': stMaryHome,      // Saint Mary Home, Albany Ave at Steele Rd
  'ct23/722460/0': stMaryBoiler,    //   its boiler house
  'ct23/856222/0': hamiltonHeights, // Hamilton Heights (1906), off Prospect Ave
  'ct23/856503/0': gardenCenter,    // the garden center on Albany Ave (shop + greenhouse)
  'ct23/696726/0': agudasAchim,     // Congregation Agudas Achim (2025), North Main St
  'ct23/856417/0': charterOak,      // the industrial plant at 1 Charter Oak Blvd
  'ct23/980419/0': npCanopy,        // gas station canopy, New Park Ave by Flatbush Ave
  // the table-driven fill (town-rest3-fill.js)
  ...Object.fromEntries(Object.keys(FILL).map(k => [k, rest3Fill])),
};
