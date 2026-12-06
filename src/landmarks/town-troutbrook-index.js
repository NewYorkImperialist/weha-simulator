// landmarks/town-troutbrook-index.js: commercial buildings in the east part of the Center bbox (town x < ~2353): the
// two gas stations on Farmington Ave at Trout Brook Dr and the Park Rd buildings from Butler's to Quaker Lane South
// (town-troutbrook-*.js). Inside the Center bbox, so keyed by the Center's OSM ids (data/weha.json) and built on both
// routes (town-world.js builds the Center landmarks in the Center frame and moves them). index.js spreads TROUTBROOK
// into LANDMARKS; drop that line to keep them off both routes. (Kane St and Oakwood Ave lie east of the Center bbox:
// their commercial buildings are in town-parkrd-kane.js.)
import { shell905, station898 } from './town-troutbrook-farmington.js';
import { office361, brightPath389, mixed356, shop352, takeout, gambrel337, butlerRetail, butlerGarage } from './town-troutbrook-parkrd.js';

export const TROUTBROOK = {
  // Farmington Ave at Trout Brook Dr (town-troutbrook-farmington.js)
  w184019178: shell905,          // Shell, 905 Farmington Ave (1988 store + pump canopy)
  w1577108388: station898,       // gas station + convenience store, 898 Farmington Ave (2023)
  // Park Rd, Butler's to Quaker Lane South (town-troutbrook-parkrd.js)
  w919403091: butlerRetail,      // Butler Florist & Garden Center, second shop building, 416 Park Rd (1973)
  w919403498: butlerGarage,      // Butler's garage, 416 Park Rd
  w919403077: brightPath389,     // BrightPath West Hartford on Park (child care), 389 Park Rd (1961 brick)
  w919403051: office361,         // 361 Park Rd, 1915 three-storey brick office building
  w730053975: mixed356,          // 356 Park Rd, 1912 three-storey frame building, shop under flats
  w730053974: shop352,           // 352 Park Rd, 1965 one-storey brick shop
  w919402555: takeout,           // 1958 takeout on Quaker Lane South at Park Rd
  w919403132: gambrel337,        // 337 Park Rd, 1921 gambrel-roofed shop + flat
};
