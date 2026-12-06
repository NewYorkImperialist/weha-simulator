// landmarks/town-smain-index.js: the South Main St (Center to New Britain Ave), Elmwood and New Britain Ave /
// Corbins Corner builders (town-smain-*.js, town-elmwood-*.js), keyed by the town tile record's id (the OSM way when
// the CT 2023 footprint is strictly matched to one, else the CT id). index.js spreads SMAIN into LANDMARKS.
import { elmwoodChurch, stBrigid, fireStation3, faxonLibrary, elmwoodCenter } from './town-elmwood-civic.js';
import { cvsElmwood, jerrys, websterBank, nb1100, pepesPlaza, quakerBlock, nb1084, nb1072, nb1121, nb1141, nb1145, nb1077 } from './town-elmwood-shops.js';
import { smainStrip, sedgwick13, smain136, cvsSmain, smain155 } from './town-smain-north.js';
import { noahWebster, rockledge } from './town-smain-webster.js';
import { corpWest, smain445, smain450, aeFcu, nb1253, whumc } from './town-smain-south.js';
import { corbinsRei, corbinsStrip, corbinsSouth, corbinsRow, oliveGarden, corbinsBofA, corbinsJared, redRobin, wvit } from './town-elmwood-corbins.js';

export const SMAIN = {
  w919736871: elmwoodChurch,       // Elmwood Community Church, 24-26 Newington Rd (1926-28, steeple 1958)
  'ct23/729501/0': stBrigid,       // St. Brigid Church, 1088 New Britain Ave (OSM w188207009, not strictly matched)
  w186053191: fireStation3,        // West Hartford Fire Department Station 3, 1068 New Britain Ave (1930)
  w186051490: faxonLibrary,        // Faxon Branch Library, 1073 New Britain Ave (1954)
  'ct23/730300/0': elmwoodCenter,  // Elmwood Community Center (1928 Elmwood Elementary School), 1106 New Britain Ave
  // Elmwood center shops (New Britain Ave)
  'ct23/729659/0': cvsElmwood,     // CVS, 1099 New Britain Ave
  'ct23/729673/0': jerrys,         // Jerry's Artorama, 1107-1109 New Britain Ave
  'ct23/730274/0': websterBank,    // Webster Bank, New Britain Ave at Quaker Ln S
  'ct23/730299/0': nb1100,         // 1100 New Britain Ave (1966 office)
  'ct23/857559/0': pepesPlaza,     // Frank Pepe / Hungry Crab / Zaytoon plaza, 1126-1148 New Britain Ave
  'ct23/856420/0': quakerBlock,    // Dollar Tree block, Quaker Ln S
  w186069310: nb1084,              // 1084 New Britain Ave
  'ct23/729496/0': nb1072,         // 1072 New Britain Ave
  'ct23/789547/0': nb1121,         // 1121 New Britain Ave
  'ct23/732619/0': nb1141,         // Domino's, 1141-1143 New Britain Ave
  w186070794: nb1145,              // 1145 New Britain Ave
  'ct23/856389/0': nb1077,         // 1077 New Britain Ave
  // South Main St, Sedgwick Rd to Arapahoe Rd
  'ct23/856425/0': smainStrip,     // 133-143 South Main strip (Taste of India, Wabi Sabi)
  w167625175: sedgwick13,          // 13 Sedgwick Rd
  'ct23/730931/0': smain136,       // 136 South Main (2022 office)
  w167625172: cvsSmain,            // CVS, 150 South Main
  w919402703: smain155,            // 155 South Main
  'ct23/731813/0': noahWebster,    // Noah Webster House & West Hartford Historical Society, 227 South Main (OSM w1268540328)
  w156494753: rockledge,           // Rockledge Golf Course clubhouse, 289 South Main
  // South Main St to New Britain Ave, New Britain Ave west
  'ct23/856477/0': corpWest,       // Corporate Center West, 433 South Main
  'ct23/732979/0': smain445,       // 445 South Main (Hartford HealthCare)
  'ct23/732970/0': smain450,       // 450 South Main (Dunkin', Bombay Olive)
  w919737386: aeFcu,               // American Eagle Financial Credit Union, 1245 New Britain Ave
  'ct23/856456/0': nb1253,         // 1253 New Britain Ave (use unknown)
  'ct23/734494/0': whumc,          // West Hartford United Methodist Church, 1358 New Britain Ave
  // Corbins Corner (West Hartford side)
  'ct23/856646/0': corbinsRei,     // REI / Level 99, 1445 New Britain Ave
  'ct23/856665/0': corbinsStrip,   // Corbins Corner main strip (Total Wine ... PM Pediatrics)
  'ct23/742583/0': corbinsSouth,   // Corbins Corner south range (Trader Joe's, J.Crew, ...)
  'ct23/788535/0': corbinsRow,     // restaurant row (Tavern in the Square, Shake Shack, ...)
  w919932489: oliveGarden,         // Olive Garden
  'ct23/742081/0': corbinsBofA,    // Bank of America
  w1037450594: corbinsJared,       // Jared
  w57945665: redRobin,             // Red Robin
  'ct23/734530/0': wvit,           // WVIT NBC Connecticut studios, 1422 New Britain Ave
};
