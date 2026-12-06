// landmarks/town-farm-index.js: the Farmington Ave corridor builders (Mountain Rd to Prospect Ave), keyed by the town
// tile record's id (the OSM way / relation when the CT 2023 footprint is strictly matched to one, else the CT id).
// FARM_CENTER entries sit inside the Center's bbox: they are keyed by the Center's OSM ids (data/weha.json) and so are
// built on the default route too (town-world.js builds the Center landmarks in the Center's frame and moves them).
import { stJohns, bethIsrael, sunoco, delicacy } from './town-farm-east.js';
import { stJames, stThomas, stThomasSchool, bethDavid, armory, farm830 } from './town-farm-center.js';
import { stopShop, baptist, cvsPlaza, boyleRow, farm1224, farm1245 } from './town-farm-west.js';

export const FARM = {
  r12455460: stJohns,             // St. John's Episcopal Church, 679 Farmington Ave
  'ct23/976699/0': bethIsrael,    // Congregation Beth Israel, 701 Farmington Ave (domed sanctuary + school wings)
  'ct23/976672/0': sunoco,        // Sunoco, 669 Farmington Ave at Prospect Ave
  'ct23/722180/0': delicacy,      // Delicacy and the shop row, 766-774 Farmington Ave
  'ct23/856610/0': stopShop,      // Stop & Shop, 1235 Farmington Ave
  'ct23/740140/0': baptist,       // Farmington Avenue Baptist Church, 149 Mountain Rd
  'ct23/740018/0': cvsPlaza,      // CVS + the Dunkin' strip, 1234-1240 Farmington Ave
  'ct23/740019/0': boyleRow,      // John Boyle Decorating Centers + London Shop, 1228-1230 Farmington Ave
  'ct23/740023/0': farm1224,      // 1224 Farmington Ave, small one-storey shop
  'ct23/856607/0': farm1245,      // 1245-1249 Farmington Ave, two storeys (Valvoline, PakMail, dry cleaners)
};
export const FARM_CENTER = {
  w155526773: stJames,            // St. James's Episcopal Church + parish hall, 1018 Farmington Ave (west of Walden St)
  w184106396: stThomas,           // St. Thomas the Apostle Church, 872 Farmington Ave
  w496705062: stThomasSchool,     // St. Thomas the Apostle School, 25 Dover Rd
  w184156575: bethDavid,          // Beth David Synagogue, 20 Dover Rd
  w175956323: armory,             // The Armory (West Hartford Armory, 1913), 836 Farmington Ave
  w175957219: farm830,            // 830 Farmington Ave, one-storey shop block
};
