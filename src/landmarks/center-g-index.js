// landmarks/center-g-index.js: the stage-2 east/south block's landmarks (center-g-*.js), keyed by OSM id. index.js
// spreads this into LANDMARKS so the block only needs one line there.
import policeHQ from './center-g-police.js';
import ishamGarage from './center-g-isham-garage.js';
import lofts from './center-g-lofts.js';
import bethany from './center-g-bethany.js';
import { raymond7, raymond7Rear, raymond10, raymond18, raymondCottage, raymond112, raymond118 } from './center-g-raymond.js';
import { southMain61, southMain68, southMain80, southMain81, memorialAnnex } from './center-g-south.js';

export const CENTER_G = {
  w146536142: policeHQ, // West Hartford Police Department, 103 Raymond Rd (old Whitman School + 2008 addition)
  w56819449: ishamGarage, // Isham Road Garage (Town of West Hartford), Blue Back Square
  w138368402: lofts, // The Lofts at Blue Back Square, 15 Dinah Rd (48 rental lofts, 2007)
  w155557898: raymond7, // 7 Raymond Rd, two-storey front-gabled house-office
  w155557896: raymond7Rear, // 7 Raymond Rd, one-storey rear wing
  w155558226: raymond10, // 10 Raymond Rd, one-storey commercial
  w919292622: raymond18, // 18 Raymond Rd, low gabled one-storey building
  w677621101: raymondCottage, // gabled cottage beside Whole Foods, off Raymond Rd
  w556534658: raymond112, // 112 Raymond Rd, house
  w556534657: raymond118, // 118 Raymond Rd, house
  w146536139: memorialAnnex, // low brick building between Town Hall and Memorial Rd
  w446873123: southMain61, // 61 South Main St, three-storey 1968 office
  w446873125: southMain68, // 68 South Main St, NBT Bank (2024 branch)
  w446873126: southMain80, // 80 South Main St, office at Boulevard (curtain-wall front)
  w446873127: southMain81, // 81 South Main St, office
  r12166388: bethany, // Bethany Lutheran Church, 1655 Boulevard
};
