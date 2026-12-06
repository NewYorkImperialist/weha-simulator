// landmarks/town-troutbrook-index.js: commercial buildings in the east part of the Center bbox (town x < ~2353): the
// two gas stations on Farmington Ave at Trout Brook Dr, the Park Rd buildings from Butler's to Quaker Lane South, and
// Farmington Ave from the Armory block to Quaker Lane with the Boulevard office and Fernleigh clubhouse
// (town-troutbrook-*.js). Inside the Center bbox, so keyed by the Center's OSM ids (data/weha.json) and built on both
// routes (town-world.js builds the Center landmarks in the Center frame and moves them). index.js spreads TROUTBROOK
// into LANDMARKS; drop that line to keep them off both routes. (Kane St and Oakwood Ave lie east of the Center bbox:
// their commercial buildings are in town-parkrd-kane.js.)
import { shell905, station898 } from './town-troutbrook-farmington.js';
import { office854, house850, garage850, shop844, house842, butterfly, aaa815, bldg818, house417, office1340, fernleigh } from './town-troutbrook-farmeast.js';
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
  // Farmington Ave from the Armory block to Quaker Lane, and two strays (town-troutbrook-farmeast.js)
  w293865413: office854,         // 854 Farmington Ave, 1970 two-storey concrete office
  w293865414: house850,          // 850 Farmington Ave, 1900 brick house, medical office
  w293865418: garage850,         // 850 Farmington Ave, garage
  w175957222: shop844,           // 844 Farmington Ave, 1924 two-storey shops + offices
  w175957252: house842,          // 842 Farmington Ave, 1924 frame house, shop
  w165557104: butterfly,         // Butterfly Restaurant, 831 Farmington Ave
  w192081050: aaa815,            // AAA, 815 Farmington Ave (1966 three-storey office)
  w293865415: bldg818,           // 818 Farmington Ave, 1940 storey-and-a-half frame building
  w293865417: house417,          // 1900 two-storey frame house (three units)
  w919293025: office1340,        // 1340 Boulevard, 1958 brick office
  w919292871: fernleigh,         // Fernleigh Lawn Bowling Club clubhouse, 35 Lancaster Rd (1925)
};
