// landmarks/town-bishops-index.js: the Bishops Corner builders (town route), keyed by the town tile record's id
// (the OSM way when the CT 2023 footprint is strictly matched to one, else the CT id). Spread into LANDMARKS.
import { bigY, postOffice, shellCanopy, shellStore, curvedRetail, fireStation4, library } from './town-bishops-ne.js';
import { officeRetail, target, tdBank, kiosk } from './town-bishops-sw.js';
import { northMainRow, cvsBuilding, crownBlock, cornerRed, carWash } from './town-bishops-se.js';
import { staples, phillips66 } from './town-bishops-nw.js';

export const BISHOPS = {
  'ct23/856302/0': bigY,          // NE: Big Y World Class Market, 772 N Main St (Crossroads Plaza)
  'ct23/725375/0': postOffice,    // NE: Bishops Corner Post Office strip, 2480 Albany Ave / 12 Crossroads Plaza
  'ct23/725394/0': shellCanopy,   // NE corner: Shell canopy, 2512 Albany Ave
  'ct23/725395/0': shellStore,    // NE corner: Shell food mart
  w738405943: curvedRetail,       // NE: small curved-corner retail building at the plaza's North Main entrance
  'ct23/856303/0': fireStation4,  // NE: West Hartford Fire Department Station 4, 2458 Albany Ave
  'ct23/725536/0': library,       // NE: Bishops Corner Branch Library + Senior Center, 15 Starkel Rd
  'ct23/857588/0': officeRetail,  // SW: three-storey office / retail building, 333-345 N Main (Koma, Paper Store, BofA)
  w245686418: target,             // SW: Target + Marshalls & HomeGoods, 333 N Main St
  'ct23/725150/0': tdBank,        // SW: TD Bank, North Main frontage
  'ct23/734552/0': kiosk,         // SW: small kiosk on the North Main frontage
  w696038068: northMainRow,       // SE: Whole Foods / Lox Stock / Ocho / Five Guys / Walgreens, 316-340 N Main
  'ct23/856299/0': cvsBuilding,   // SE: 342-344 N Main, offices over CVS and Santander
  'ct23/856298/0': crownBlock,    // SE: Crown Market + Starbucks / dry cleaner, 2471-2475 Albany Ave
  w696038079: cornerRed,          // SE corner: red-roofed one-storey building (OSM "Mobil Mart")
  w59573689: carWash,             // SE corner: car wash bay
  'ct23/856300/0': staples,       // NW: Staples + shop wing, 2550 Albany Ave
  'ct23/725402/0': phillips66,    // NW corner: Phillips 66 kiosk + canopy, 2526 Albany Ave
};
