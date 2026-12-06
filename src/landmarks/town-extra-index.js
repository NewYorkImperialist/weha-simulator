// landmarks/town-extra-index.js: the "most visible remaining generic buildings" pass. Every footprint in the town
// tiles and data/weha.json that was not yet a LANDMARKS key and is non-residential by OSM tags or CT CAMA land use
// (commercial, industrial, exempt / public, utility) was ranked by footprint area x height x a main-road factor
// 1 / (1 + max(0, d - 15) / 40) (d: metres from the footprint's centroid to the nearest motorway..tertiary road);
// these are the top of that list after dropping senior-living / apartment buildings (CAMA style apartments, OSM
// social_facility or residential) and the Colt plant (already in EAST). Builders in town-extra-faith.js,
// town-extra-civic.js, town-extra-elmwood.js; helpers in town-extra-kit.js.
//
// Keys: ct23 ids are CT 2023 footprints with no OSM match (town route only); w ids inside the Center bbox are Center
// OSM ids (data/weha.json: built on both routes, rings in the Center frame); w919008490 / w919293280 are OSM ids of
// town-route footprints. index.js spreads EXTRA into LANDMARKS; drop that line to turn them all off.
import { covenant, stMark, flaggRoad, quakerMeeting, syroMalabar, westminster, stTimothy, emanuel, iea840 } from './town-extra-faith.js';
import { armyReserve, mandellJCC, jccRotunda, zachsCSB, hebrewCenter, hhne, asylum1800, prohealth, iceRink, snet, centerParkPlace } from './town-extra-civic.js';
import { ashley, storage1031, nb1030, pepBoys, townFair, warehouse141 } from './town-extra-elmwood.js';

export const EXTRA = {
  // roughly in ranking order (score = area x height x road factor)
  'ct23/859083/0': ashley,             // Ashley HomeStore, 1061 New Britain Ave
  'ct23/856421/0': armyReserve,        // Berry-Rosenblatt Armed Forces Reserve Center, 700 Quaker Lane South
  'ct23/718517/1': mandellJCC,         // Mandell JCC, Zachs Campus, 335 Bloomfield Ave
  'ct23/856396/0': storage1031,        // self storage in the old New Departure plant, 1031 New Britain Ave
  'ct23/856206/0': emanuel,            // Emanuel Synagogue, 160 Mohegan Dr
  'ct23/718013/0': hebrewCenter,       // The Hebrew Center for Health and Rehabilitation, 1 Abrahms Blvd
  'ct23/856398/0': warehouse141,       // warehouse, 141 South St
  'ct23/856295/0': iea840,             // former United Synagogues building (star plan), now Intensive Education Academy, 840 North Main St
  'ct23/725074/0': asylum1800,         // former UConn West Hartford campus, 1800 Asylum Ave
  'ct23/740224/0': westminster,        // Westminster Presbyterian Church, 2080 Boulevard
  w167625179: snet,                    // telephone exchange, 125 South Main St (Center id: both routes)
  w59665209: centerParkPlace,          // Center Park Place, 1003 Farmington Ave (Center id: both routes)
  'ct23/729168/0': prohealth,          // ProHealth Physicians, 631 Quaker Lane South
  'ct23/974608/0': hhne,               // Hebrew High School of New England, 300 Bloomfield Ave
  'ct23/724549/0': stTimothy,          // Church of Saint Timothy, 225 King Philip Dr
  'ct23/729482/0': nb1030,             // shops, 1022-1030 New Britain Ave (Cricket Wireless, Atlas Driving School)
  'ct23/981220/0': pepBoys,            // Pep Boys, 1000 New Britain Ave
  'ct23/856599/0': covenant,           // Covenant Congregational Church, 1 Westminster Dr
  'ct23/730461/0': stMark,             // Saint Mark the Evangelist Church, 467 Quaker Lane South
  'ct23/856624/0': iceRink,            // Veterans Memorial Ice Skating Rink, 56 Buena Vista Rd
  'ct23/720966/0': zachsCSB,           // Community Service Building, Zachs Campus, 333 Bloomfield Ave
  'ct23/981227/0': townFair,           // Town Fair Tire, 980 New Britain Ave
  'ct23/856474/0': syroMalabar,        // St. Thomas Syro Malabar Catholic Church, Echo Lane
  'ct23/718517/0': jccRotunda,         // Zachs Campus entrance rotunda, 335 Bloomfield Ave
  w919008490: flaggRoad,               // Flagg Road United Church of Christ, 134 Flagg Rd
  w919293280: quakerMeeting,           // Hartford Monthly Meeting (Friends), 144 Quaker Lane South
};
