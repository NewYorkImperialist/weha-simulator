// landmarks/town-nmain-index.js: North Main St from the Center north to Bishops Corner (Bishops Corner itself is
// town-bishops-*.js and Hall High town-hs-hall.js). NMAIN is keyed by the town tile record's id (the OSM way when
// the CT 2023 footprint is strictly matched to one, else the CT id) and built on the town route only. NMAIN_CENTER
// sits inside the Center's bbox: keyed by the Center's OSM ids (data/weha.json), so it is built on the default route
// too (as FARM_CENTER is); drop `...NMAIN_CENTER` in index.js to keep these off the default route.
import { gcec, cupolaTower, gyms, vocTech, clercDorm, holtDorm } from './town-nmain-asd.js';
import { firstBaptist, universalist } from './town-nmain-churches.js';

export const NMAIN = {
  'ct23/856489/0': gcec,          // American School for the Deaf: Gallaudet-Clerc Education Center (2013), 139 N Main St
  'ct23/735250/0': cupolaTower,   // ASD: the clock cupola on its brick base (2015 replica of Gallaudet Hall's; hides a cell tower)
  'ct23/735420/0': gyms,          // ASD: Brewster and Kusiak gyms
  'ct23/735249/0': vocTech,       // ASD: Vocational-Technical Center
  'ct23/735400/0': clercDorm,     // ASD: Clerc Dorm
  'ct23/735208/0': holtDorm,      // ASD: Holt Dorm
};
export const NMAIN_CENTER = {
  w156040988: firstBaptist,       // First Baptist Church of West Hartford (1938) + German School of CT, 90 North Main St
  w919292416: universalist,       // Universalist Church of West Hartford, 433 Fern St (by North Main)
};
