// landmarks/town-civic2-index.js: the "recognisable buildings still to hand-build (2026-12-07)" pass of
// docs/TOWN-EXPANSION-PLAN.md: the A and B entries of the Center gaps, Civic and Campuses / private schools sections.
// Center-bbox records keep their Center OSM ids (data/weha.json: built on both routes, rings in the Center frame);
// ct23 ids are CT 2023 footprints on the town route (an OSM-matched one is keyed by its OSM id, as town-world.js does).
// Builders in town-civic2-center.js, town-civic2-civic.js, town-civic2-schools.js; helpers in town-civic2-kit.js.
// index.js spreads CIVIC2 into LANDMARKS; drop that line to turn them all off.
import { claver, luna, cogswell, oneWestHartford, camelot, sm45, nmain41a, nmain41b, nmain41c, nmain41d, nmain41e, loomis } from './town-civic2-center.js';
import { fire1, fire5, shieldPO, cornerstone, bethEl, dpwMain, dpwShed, dpwBarn, dpwHut, fastrak } from './town-civic2-civic.js';
import { nwc, nwcGym, boatner, renbrook, renbrook2, schechter, usjSyc, auerbach, uhHalls, stMarkSchool, stMarkHouse, conard57, conardShed } from './town-civic2-schools.js';

export const CIVIC2 = {
  // Center gaps (Center ids: both routes)
  w417923421: claver,                  // Church of Saint Peter Claver, 47 Pleasant St (+ its slab bell tower)
  w59665214: luna,                     // Luna Pizza, 999 Farmington Ave
  w1452908808: oneWestHartford,        // One West Hartford apartments, Trout Brook Dr (facade a guess)
  w183728306: camelot,                // The Camelot apartments (former West Hartford Inn + new block), Farmington Ave
  w60417456: sm45,                     // 45 South Main St, 1967 three-storey office
  w166379415: nmain41a,                // North Main St office houses north of the Center (CAMA commercial)
  w166379413: nmain41d,
  w166379412: nmain41c,
  w166379411: nmain41b,
  w919292735: nmain41e,
  w155556504: loomis,                  // Loomis Dr, 1977 two-storey care residence
  r12813805: cogswell,                 // American School for the Deaf, Cogswell Building, 151 North Main St
  // Civic, anywhere (town route: town-civic2-civic.js)
  'ct23/976676/0': fire1,              // West Hartford Fire Department Station 1, 563 Prospect Ave
  'ct23/732598/0': fire5,              // West Hartford Fire Department Station 5, 51 Berkshire Rd
  'ct23/981234/0': shieldPO,           // Shield Street Post Office, 121 Shield St (+ the yard's screen wall)
  'ct23/856625/0': cornerstone,        // Cornerstone Aquatics Center, 37 Buena Vista Rd
  'ct23/856511/0': bethEl,             // Beth El Temple, 2626 Albany Ave (the round sanctuary's lobed roof)
  'ct23/988438/0': dpwMain,            // Public Works yard, 17 Brixton St: main garage
  'ct23/988428/0': dpwShed,            //   vehicle shed
  'ct23/981307/0': dpwBarn,            //   gabled storage shed
  w918364378: dpwHut,                  //   small sheds (OSM-matched CT footprints ct23/981281/0, /981284/0, /981302/0)
  w186245730: dpwHut,
  w186245728: dpwHut,
  'ct23/980327/0': fastrak,            // CTfastrak Flatbush Avenue station shelter
  // Campuses and private schools (town route: town-civic2-schools.js)
  'ct23/856284/0': nwc,                // Northwest Catholic High School, 29 Wampanoag Dr
  'ct23/724551/0': nwcGym,             //   its second building (gym?)
  'ct23/856486/0': boatner,            // American School for the Deaf, Boatner Building
  'ct23/739202/0': renbrook,           // Renbrook School, 2865 Albany Ave (roofs a guess)
  'ct23/739197/0': renbrook2,
  'ct23/856608/0': schechter,          // Solomon Schechter Day School, 26 Buena Vista Rd
  'ct23/856194/0': usjSyc,             // USJ: The School for Young Children, 238 Steele Rd
  'ct23/974492/0': auerbach,           // University of Hartford: Auerbach Computer and Administrative Center
  'ct23/974497/0': uhHalls,            // University of Hartford: Andrews / Olmsted / Barlow / Crandall halls block
  'ct23/730551/0': stMarkSchool,       // Saint Mark the Evangelist school / parish building, 471 Quaker Lane South
  'ct23/730445/0': stMarkHouse,        //   its two-storey brick building
  'ct23/732555/0': conard57,           // Conard High School's 1957 building, 110 Beechwood Rd (walls a guess)
  'ct23/732561/0': conardShed,         //   its outbuilding
};
