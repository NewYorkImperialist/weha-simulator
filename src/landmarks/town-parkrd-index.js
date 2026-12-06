// landmarks/town-parkrd-index.js: the Park Rd commercial strip from Hall's Market / Quaker Lane South east to
// Prospect Ave, and the Kane St buildings not in EAST (town-parkrd-*.js), keyed by the town tile record's id (the OSM way when the CT 2023 footprint is
// strictly matched to one, else the CT id). Nothing here is inside the Center bbox. The Park Rd landmarks built
// before (One Park, the Igreja, A.C. Petersen / Playhouse on Park, the car wash, the Quaker Diner, Hall's Market and
// its neighbour) stay in town-park-index.js. town-parkrd-fill.js adds the last generic commercial boxes on Park Rd and on
// Farmington Ave east of the Center (x 2350-3500). index.js spreads PARKRD into LANDMARKS.
import { park326, sweetChilli, park723109, row307, pavilion293, park723189, shop282, block274, row281, block723087, hotOven, brick084381, row252, block723191, shop247, office2672, frame722977, row227 } from './town-parkrd-west.js';
import { frame083697, frame722982, frame722987, frame722988, frame722972, frame084737, frame078344, frame977955, frame083078, frame977958, frame084904, apts2765, europeGrocery, americana, shop178, row175, block083304, valeroMart, valeroCanopy } from './town-parkrd-mid.js';
import { block178, farm805, farm801, avenueDental, farm798, farm785, farm780, farm779, farm777, farm775, farm765, farm758, farm668 } from './town-parkrd-fill.js';
import { kane65, oak1943, oak1966 } from './town-parkrd-kane.js';
import { portobello, decker084436, shop127, frame084215, decker988345, frame978054, decker084473, shop083399, frame083377, frame977907, frame979044, frame083978, effies, websterBank, office74, row48, row101 } from './town-parkrd-east.js';

export const PARKRD = {
  // Quaker Lane South to the Petersen block (town-parkrd-west.js)
  'ct23/857560/0': park326,        // 326 Park Rd, 1928 tall one-storey commercial block
  'ct23/788522/0': sweetChilli,    // Sweet Chilli Thai, 312 Park Rd (1967 block)
  'ct23/723109/0': park723109,     // 1958 frame building, north side
  'ct23/723116/0': row307,         // 307 Park Rd, 1935 shop row
  'ct23/723113/0': pavilion293,    // 293 Park Rd, 1957 glass pavilion
  'ct23/723189/0': park723189,     // 1925 frame house, north side
  'ct23/723085/0': shop282,        // 282 Park Rd, 1927 one-storey shop
  'ct23/723091/0': block274,       // Toro / I Love Sushi, 1927 three-storey block
  'ct23/723180/0': row281,         // Wings Over / Quick Bites, 1927 brick shop row
  'ct23/723087/0': block723087,    // 1929 three-storey brick block, north side
  'ct23/723092/0': hotOven,        // Hot Oven Pizza, 1930 brick row
  w918084381: brick084381,         // 1925 three-storey brick building with a shop
  'ct23/723144/0': row252,         // 252 Park Rd, 1926 shop row
  'ct23/723191/0': block723191,    // 1920 three-storey brick block, south side
  w918084398: shop247,             // 247 Park Rd, 1942 shop
  w918083581: office2672,          // 1956 two-storey brick office, south side
  'ct23/722977/0': frame722977,    // 1925 three-decker, south side
  w918085091: row227,              // 227 Park Rd, 1942 brick shop row
  // the Petersen block to the I-84 area (town-parkrd-mid.js)
  w918083697: frame083697,         // 1910 frame house, north side
  'ct23/722982/0': frame722982,    // 1910 frame house, north side
  'ct23/722987/0': frame722987,    // 1905 frame house, south side
  'ct23/722988/0': frame722988,    // 1910 frame house, north side
  'ct23/722972/0': frame722972,    // 1907 frame house, south side
  w918084737: frame084737,         // 1925 frame house, south side
  'ct23/856261/0': apts2765,       // 1920 three-storey brick apartments
  'ct23/723171/0': europeGrocery,  // Europe Grocery (1909 brick)
  w918078344: frame078344,         // 1918 frame house, north side
  'ct23/722970/0': americana,      // Americana Restaurant & Bar
  'ct23/723212/0': shop178,        // 178 Park Rd, 1962 shop
  'ct23/856252/0': row175,         // 175 Park Rd, 1950 shop row
  'ct23/977955/0': frame977955,    // 1901 frame house, north side
  w918083304: block083304,         // 1913 three-storey brick block, south side
  w918083078: frame083078,         // 1923 frame house, south side
  'ct23/977958/0': frame977958,    // 1902 frame house, north side
  w918084904: frame084904,         // 1910 frame house, south side
  w918083900: valeroMart,          // Valero / Supreme Gas food mart
  w918084343: valeroCanopy,        // Valero canopy + pylon
  // the I-84 area to Prospect Ave (town-parkrd-east.js)
  w918084350: portobello,          // Portobello Restaurant + Plan B
  w918084436: decker084436,        // 1907 three-decker, south side
  w918083322: shop127,             // 127 Park Rd, 1962 hipped shop
  w918084215: frame084215,         // 1912 frame house, south side
  'ct23/988345/0': decker988345,   // 1912 three-decker, north side
  'ct23/978054/0': frame978054,    // 1926 frame building, north side
  w918084473: decker084473,        // 1920 three-decker, south side
  w918083399: shop083399,          // 1926 frame building with a shop (OSM retail), north side
  'ct23/977904/0': effies,         // Effie's Place
  w918083377: frame083377,         // 1912 frame house, south side
  'ct23/977907/0': frame977907,    // 1912 frame house, north side
  w918084958: websterBank,         // Webster Bank, Park Road branch
  'ct23/988339/0': office74,       // 74 Park Rd, 1969 office building
  'ct23/977810/0': row48,          // 48 Park Rd, 1951 shop row
  'ct23/979044/0': frame979044,    // 1924 frame house, north side
  w918083978: frame083978,         // 1914 frame house, north side
  w918084700: row101,              // 101 Park Rd, 1942 shop row
  // Kane St (town-parkrd-kane.js)
  'ct23/988396/0': kane65,         // 65 Kane St, 1983 three-storey office building
  w918083753: oak1943,             // 1943 brick commercial, Oakwood Ave at Kane St
  'ct23/979487/0': oak1966,        // 1966 two-storey commercial, Oakwood Ave
  // the leftover commercial boxes on Park Rd and Farmington Ave east of the Center (town-parkrd-fill.js)
  w918078185: block178,            // 178 Park Rd, the small block in front of the 1962 shop (CT ct23/722976/0)
  'ct23/722672/0': farm805,        // 805 Farmington Ave, 1919 stucco house, offices
  'ct23/789768/0': farm801,        // 801 Farmington Ave, 1918 stucco house, offices
  w294434119: avenueDental,        // Avenue Dental Arts, 799 Farmington Ave
  w294435192: farm798,             // 798 Farmington Ave, 1919 one-storey shop
  w294434115: farm785,             // 785 Farmington Ave, 1939 house, offices
  w294435313: farm780,             // 780 Farmington Ave, 1900 three-storey stucco building
  'ct23/789785/0': farm779,        // 779 Farmington Ave, 1922 frame house, offices
  w294433731: farm777,             // 777 Farmington Ave, 1923 frame building, shop + offices
  'ct23/788530/0': farm775,        // 775 Farmington Ave, 1923 stone-faced building, offices
  'ct23/788533/0': farm765,        // 765 Farmington Ave, 1922 stucco commercial building
  w294439217: farm758,             // 758 Farmington Ave, 1900 stucco house, offices
  'ct23/976590/0': farm668,        // 668 Farmington Ave, 2015 one-storey commercial building
};
