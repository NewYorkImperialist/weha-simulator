// landmarks/town-east-index.js: the east-side town corridors (town-east-*.js): Albany Ave from Bishops Corner east to
// Prospect Ave, Prospect Ave and the Kane St plaza, New Park Ave (Elmwood / Parkville industrial strip, the Colt plant,
// the big-box stores), and the Boulevard at Prospect Ave. Keyed by the town tile record's id (the OSM way when the CT
// 2023 footprint is strictly matched to one, else the CT id). Nothing here is inside the Center bbox, so there is no
// EAST_CENTER. index.js spreads EAST into LANDMARKS.
import { prospectStone1931, prospectStone1930, prospectBrick1948, floorDecor, prospectStrip, kaneBofA, kaneStarbucks, kaneIhop, kane110, shellCanopy, shellMart, prospect67, greaterFaith, prospect1955, prospect2007, prospect1926, prospect1928, prospect1929, prospect1941 } from './town-east-prospect.js';
import { colt, homeDepot, bjs, bjsGas, aldi, raymour, np1968, mill1900, cumberland, np616, np2022, gastroPark, np641, butler, cornerPug, kellieBurke, np1946 } from './town-east-newpark.js';
import { angels, blvd1028, blvd1037, blvdApts } from './town-east-boulevard.js';
import { albanyApts, albany1964, albany1963, bishopsPlace, albanyCondo, chabad, chabadHouse2, youngIsrael, calvary } from './town-east-albany.js';

export const EAST = {
  // Albany Ave (US 44), Bishops Corner to Prospect Ave
  w167089191: albanyApts,          // 1957 brick apartments, south side by Bishops Corner
  'ct23/725493/0': albany1964,     // 1964 two-storey office, north side by Bishops Corner
  w919005560: albany1963,          // 1963 gabled office, south side
  'ct23/728482/0': bishopsPlace,   // Bishops Place apartments, 2432 Albany Ave (2015)
  'ct23/724823/0': albanyCondo,    // four-storey hipped condominium east of Bishops Place
  w919006015: chabad,              // Chabad House of Greater Hartford, 2352 Albany Ave
  'ct23/856293/0': chabadHouse2,   // 1948 brick colonial next to Chabad House
  w919006006: youngIsrael,         // Young Israel of West Hartford, 2240 Albany Ave
  'ct23/988289/0': calvary,        // Calvary Church, 1855 Albany Ave at Prospect Ave
  // Prospect Ave: the Historic District houses (Albany Ave to Asylum Ave)
  w913690062: prospectStone1931,   // 1931 stone house, steep hipped roof
  'ct23/988201/0': prospectStone1930, // 1930 stone colonial, 2.5 storeys
  'ct23/974906/0': prospectBrick1948, // 1948 brick colonial with wings
  // Prospect Plaza and its pads, Kane St at Prospect Ave
  'ct23/978775/0': floorDecor,     // Floor & Decor, 46 Kane St (the 1971 ShopRite) + the plaza pylon
  'ct23/988372/0': prospectStrip,  // Prospect Plaza strip (Planet Fitness, Rainbow, Prospect Pizza, City Sports)
  'ct23/978769/0': kaneBofA,       // Bank of America, 18 Kane St
  'ct23/978764/0': kaneStarbucks,  // Starbucks, 25 Kane St (drive-through)
  'ct23/978803/0': kaneIhop,       // IHOP, 61 Kane St
  w918085079: kane110,             // 110 Kane St, one-storey pad
  'ct23/978765/0': shellCanopy,    // Shell canopy + pylon, 195 Prospect Ave
  'ct23/988379/0': shellMart,      // Shell food mart
  // Prospect Ave south of I-84 to New Britain Ave
  'ct23/988378/0': prospect67,     // 67 Prospect Ave, 1989 three-storey office
  'ct23/978835/0': greaterFaith,   // Greater Faith Deliverance church, 31 Prospect Ave
  'ct23/978787/0': prospect1955,   // 1955 two-storey brick office
  w918083390: prospect2007,        // 2007 one-storey shop
  'ct23/978815/0': prospect1926,   // 1926 brick shop
  w918094698: prospect1928,        // 1928 three-storey brick block, shops under flats
  'ct23/981777/0': prospect1929,   // 1929 one-storey commercial
  'ct23/981632/0': prospect1941,   // 1941 one-storey office / shops
  // New Park Ave
  'ct23/988446/0': colt,           // Colt's Manufacturing Company, 545 New Park Ave
  'ct23/856375/0': homeDepot,      // The Home Depot, 503 New Park Ave (+ garden centre)
  'ct23/988411/0': bjs,            // BJ's Wholesale Club, 507 New Park Ave (solar roof)
  'ct23/980368/0': bjsGas,         // BJ's Gas canopy
  'ct23/980369/0': aldi,           // Aldi, 511 New Park Ave
  'ct23/980398/0': raymour,        // Raymour & Flanigan + Dollar General, 490 New Park Ave
  'ct23/980397/0': np1968,         // 1968 two-storey commercial building
  'ct23/980417/0': mill1900,       // 1900 brick mill building by Flatbush Ave
  'ct23/980415/0': cumberland,     // Cumberland Farms, 471 New Park Ave
  'ct23/856379/0': np616,          // 616 New Park Ave apartments (2017) + BiCi Co.
  'ct23/980495/0': np2022,         // 2022 four-storey apartments
  'ct23/729477/0': gastroPark,     // GastroPark / La Pausa Coffee / Small State Provisions, 637 New Park Ave
  'ct23/729476/0': np641,          // 641 New Park Ave shops
  'ct23/730235/0': butler,         // Butler Equipment, 631 New Park Ave
  'ct23/856386/0': cornerPug,      // The Corner Pug, New Britain Ave at New Park Ave
  'ct23/729635/0': kellieBurke,    // Kellie Burke Interiors (1885 brick)
  'ct23/729636/0': np1946,         // 1946 two-storey gabled shop building by Elmwood station
  // the Boulevard at Prospect Ave
  'ct23/979079/0': angels,         // Angels on Assignment Christian Church, 1061 Boulevard
  'ct23/977192/0': blvd1028,       // 1022-1028 Boulevard (The UPS Store, Shred Nations)
  'ct23/977230/0': blvd1037,       // 1037 Boulevard, 2007 brick shop
  'ct23/988385/0': blvdApts,       // 1969 three-storey apartments
};
