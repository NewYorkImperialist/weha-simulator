// landmarks/town-usj-index.js: University of Saint Joseph (1678 Asylum Ave) and the other Asylum Ave landmarks
// between Trout Brook Dr and Prospect Ave, keyed by the town tile record's id (the OSM way when the CT 2023
// footprint is strictly matched to one, else the CT id). Spread into LANDMARKS (town route only).
import { mcdonough, chapel, library, athenaeum, lynch } from './town-usj-main.js';
import { mercy, lourdes, mcgovern, oconnell, gengras } from './town-usj-halls.js';
import { madonna, assumption, resNorth, resSouth, mcauley, rosary } from './town-usj-dorms.js';
import { pondHouse } from './town-usj-asylum.js';

export const USJ = {
  'ct23/856212/0': mcdonough,     // McDonough Hall (1936, gold-domed cupola), USJ main lawn
  'ct23/856211/0': chapel,        // Connor Chapel of Our Lady (1965-66)
  'ct23/721493/0': library,       // Pope Pius XII Library
  'ct23/721492/0': athenaeum,     // Bruyette Athenaeum (Hoffman Auditorium, art museum)
  w31705874: lynch,               // Helen Lynch Hall
  'ct23/722496/0': mercy,         // Mercy Hall (admissions, president's office)
  'ct23/856218/0': lourdes,       // Lourdes Hall
  w31705665: mcgovern,            // McGovern Hall (student centre, dining commons)
  'ct23/856221/0': oconnell,      // O'Connell Athletic Center + 2020-21 addition
  'ct23/856239/0': gengras,       // Gengras Center school + CARE building
  w31705659: madonna,             // Madonna Hall (residence)
  'ct23/721763/0': assumption,    // Assumption Hall (residence)
  w156737841: resNorth,           // Genovese Hall (OSM "Residence Hall North")
  'ct23/722492/0': resSouth,      // North Hall (OSM "Residence Hall South")
  'ct23/722494/0': mcauley,       // Catherine McAuley Hall (residence)
  'ct23/722519/0': rosary,        // Rosary Hall (residence)
  'ct23/975630/0': pondHouse,     // Elizabeth Park: the Pond House (1959; Pond House Cafe), off Asylum Ave
};
