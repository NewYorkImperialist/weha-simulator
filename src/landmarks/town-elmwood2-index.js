// landmarks/town-elmwood2-index.js: the second Elmwood / New Britain Ave pass and the South Main / New Britain Ave
// west fringe (town-elmwood2-*.js; helpers in town-elmwood2-kit.js), from the 2026-12-07 survey in
// docs/TOWN-EXPANSION-PLAN.md ("Recognisable buildings still to hand-build"). Keyed by the town tile record's id: the
// OSM way when the CT 2023 footprint is strictly matched to one, else the CT id. index.js spreads ELMWOOD2 into
// LANDMARKS; drop that line to turn them all off.
import { stopShop, ssFuel, ssPadHip, ssPadShop } from './town-elmwood2-plaza.js';
import { harborFreight, autozone, napa, nb987, automax, meineke, nb1006, goodyear, shed1030, shield138, shield138Pad, shield138Shed, rockGym } from './town-elmwood2-mid.js';
import { hookerHomestead, smainApts } from './town-elmwood2-west.js';
import elmwoodFill, { FILL } from './town-elmwood2-fill.js';
import { dunkin970, nb974, gulf956, familyDollar, fdFrameHouse, nb945, nb949, digitalSound, nb942, nb932, kfc930, midas918, nb927 } from './town-elmwood2-east.js';

export const ELMWOOD2 = {
  // Elmwood Plaza, 176 Newington Rd (town-elmwood2-plaza.js)
  'ct23/856403/0': stopShop,       // Stop & Shop + Dollar Tree (2011)
  'ct23/729861/0': ssFuel,         // Stop & Shop fuel canopy
  'ct23/729862/0': ssPadHip,       // pad building, brick under a hip
  'ct23/729863/0': ssPadShop,      // pad building, brick shops (barber)
  // New Britain Ave, South St to Town Fair Tire, and Shield St (town-elmwood2-mid.js)
  'ct23/988439/0': harborFreight,  // Harbor Freight / Price Rite plaza, 983 New Britain Ave
  'ct23/981221/0': autozone,       // AutoZone, 997 New Britain Ave
  'ct23/981224/0': napa,           // NAPA Auto Parts, 985 New Britain Ave
  'ct23/981223/0': nb987,          // 987 New Britain Ave (1952 brick front + rear wing)
  w918363611: automax,             // AutoMax, 988 New Britain Ave (ct23/981225/0)
  w918364337: meineke,             // Meineke, 1012 New Britain Ave (ct23/981219/0)
  w918364243: nb1006,              // 1006 New Britain Ave, brick works (ct23/988436/0)
  'ct23/981218/0': goodyear,       // Goodyear + Hertz, 1009 New Britain Ave
  'ct23/856394/0': shed1030,       // T&T Nail Supply shed behind 1030 New Britain Ave
  'ct23/981229/0': shield138,      // 138 Shield St plaza (1981)
  'ct23/981230/0': shield138Pad,   // 138 Shield St pad building
  'ct23/729490/0': shield138Shed,  // outbuilding west of 138 Shield St
  'ct23/981488/0': rockGym,        // Central Rock Gym, 99 Shield St
  // New Britain Ave east of South St to the Hartford line (town-elmwood2-east.js)
  'ct23/981301/0': dunkin970,      // Dunkin' + vacant unit, 970 New Britain Ave
  'ct23/981226/0': nb974,          // 974 New Britain Ave (red block, metal mansard)
  'ct23/988434/0': gulf956,        // Gulf + OakLand Fresh Market, 956 New Britain Ave (store + pump canopy)
  'ct23/981119/0': familyDollar,   // Family Dollar, 939 New Britain Ave
  'ct23/981078/0': fdFrameHouse,          // 1915 frame house by Family Dollar
  'ct23/981114/0': nb945,          // 945 New Britain Ave (two-storey brick)
  w918364559: nb949,               // 949 New Britain Ave (ct23/981320/0)
  'ct23/981305/0': digitalSound,   // Digital Sound Auto Repair, 946 New Britain Ave
  w918364358: nb942,               // 942 New Britain Ave (ct23/981110/0)
  w918363157: nb932,               // 932 New Britain Ave (ct23/981120/0)
  'ct23/981080/0': kfc930,         // KFC, 930 New Britain Ave
  'ct23/981074/0': midas918,       // Midas, 918 New Britain Ave
  'ct23/988431/0': nb927,          // 927 New Britain Ave
  // South Main / New Britain Ave west (town-elmwood2-west.js)
  'ct23/733189/0': hookerHomestead, // Sarah Whitman Hooker Homestead (1720), 1237 New Britain Ave
  'ct23/730900/0': smainApts,      // 1988 apartments on South Main St by Westbrook Rd
  // the C-grade fill: one parameterised builder over the table in town-elmwood2-fill.js
  ...Object.fromEntries(Object.keys(FILL).map(k => [k, elmwoodFill])),
};
