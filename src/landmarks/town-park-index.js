// landmarks/town-park-index.js: Park Rd (Prospect Ave west to Trout Brook) and Elizabeth Park (the West Hartford
// part: rose garden, greenhouses), keyed by the town tile record's id (the OSM way when the CT 2023 footprint is
// strictly matched to one, else the CT id). PARK and EPARK: town route only; PARK_CENTER: see below.
import { onePark, oneParkCourt, oneParkPoolHouse, emptyStandIn, igreja } from './town-park-east.js';
import { petersen, carWash, quakerDiner, hallsMarket, hallsNeighbour, quakerGas, knightHall, butler } from './town-park-west.js';
import { roseGarden, greenhouses, cottage, smallGlassHouse, pottingShed } from './town-epark-garden.js';

export const PARK = {
  'ct23/988327/1': onePark,          // One Park (former Sisters of St. Joseph motherhouse + stone chapel + 2023 addition), 27 Park Rd
  'ct23/988327/2': oneParkCourt,     // One Park courtyard with the saltwater pool
  'ct23/988327/0': oneParkPoolHouse, // One Park pool house + the old boiler chimney
  'ct23/977458/0': emptyStandIn,     // duplicate CT record of the pool house (same ring): drawn once by the line above
  w918083599: igreja,                // Igreja Evangelica Assembleia de Deus Emmanuel, 119 Park Rd (1926)
  'ct23/856258/0': petersen,         // A.C. Petersen Farms restaurant + Playhouse on Park, 240-244 Park Rd (1929 dairy)
  w918084420: carWash,               // Mr. Sparkle car wash, Park Rd
  'ct23/723108/0': quakerDiner,      // Quaker Diner (1931), 319 Park Rd
  'ct23/730107/0': hallsMarket,      // Hall's Market, 331 Park Rd
  'ct23/730106/0': hallsNeighbour,   // three-storey 1918 brick block next to Hall's Market
};
// Inside the Center's bbox (x_town < ~2355): keyed by the Center's OSM ids (data/weha.json), so built on the default
// route too (town-world.js builds the Center landmarks in the Center frame and moves them). Drop `...PARK_CENTER` in
// index.js to keep them off both routes.
export const PARK_CENTER = {
  w730053972: quakerGas,             // convenience store + gas station canopy, Park Rd at Quaker Lane South
  w919403521: knightHall,            // Knight Hall School, 411 Park Rd (1880 brick)
  w919402847: butler,                // Butler Florist & Garden Center greenhouse, 416 Park Rd
};
export const EPARK = {
  w914416161: roseGarden,            // Perennial Garden house + the whole Helen S. Kaman Rose Garden (summer house, arches, beds)
  'ct23/975661/0': greenhouses,      // greenhouse head house + the two Lord & Burnham glass ranges + terrace beds
  'ct23/975683/0': cottage,          // gardeners' cottage by the greenhouses
  'ct23/975682/0': smallGlassHouse,  // small glass house (OSM w899911163)
  'ct23/975660/0': pottingShed,      // long potting shed west of the head house
};
