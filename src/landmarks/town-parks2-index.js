// landmarks/town-parks2-index.js: the town's own parks on the town route (Westmoor Park's farm and education centre,
// Beachland, Fernridge and Wolcott Parks, the Elizabeth Park service yard), keyed by the town tile record's id (the
// OSM way when the CT 2023 footprint is strictly matched to one, else the CT id). Town route only, except the
// Fernridge bathhouse, which stands inside the Center's bbox and is keyed by the Center's OSM id (built on both routes).
import { beachlandClubhouse, beachlandGarage, beachlandBathhouse, beachlandShed, fernridgeBathhouse, wolcottShed } from './town-parks2-pools.js';
import { eparkGarage, eparkShop, eparkBarn, eparkShed } from './town-parks2-epark.js';
import { westmoorOffice, westmoorLongBarn, westmoorBarn, westmoorGarage, westmoorPavilion } from './town-parks2-westmoor.js';

export const PARKS2 = {
  'ct23/736587/0': westmoorOffice,   // Westmoor Park office + education centre (1825 Flagg homestead) and its greenhouse, 119 Flagg Rd
  'ct23/736576/0': westmoorLongBarn, // Westmoor Park: the long barn on the north side of the farmyard (OSM w919008768)
  w426168948: westmoorBarn,          // Westmoor Park: the red L barn with the animals, its paddocks and the pasture fence
  w919008591: westmoorGarage,        // Westmoor Park: carriage barn / garage
  'ct23/736585/0': westmoorPavilion, // Westmoor Park: picnic pavilion by the community gardens (OSM w1340563122)
  'ct23/729366/0': beachlandClubhouse, // Beachland Park clubhouse (the old Vine Hill creamery), South Quaker Lane
  'ct23/729365/0': beachlandGarage,  // Beachland Park storage garage behind the clubhouse
  'ct23/729407/0': beachlandBathhouse, // Beachland Park pool bathhouse
  w1059345512: beachlandShed,        // Beachland Park: small shed north of the bathhouse
  w335081308: fernridgeBathhouse,    // Fernridge Park pool bathhouse (1963; CT ct23/856487/0). Inside the Center's bbox: keyed by the Center's OSM id, so built on both routes
  'ct23/734452/0': wolcottShed,      // Wolcott Park: concession / storage building by the ball field
  'ct23/975664/0': eparkGarage,      // Elizabeth Park: L-shaped maintenance garage round the service yard
  'ct23/975662/0': eparkShop,        // Elizabeth Park: gabled shop / office beside the service yard
  w914416620: eparkBarn,             // Elizabeth Park: white-roofed storage barn south-east of the pond
  w1204066151: eparkShed,            // Elizabeth Park: small shed by the gardeners' cottage
};
