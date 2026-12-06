// landmarks/town-schools-index.js: West Hartford's public elementary and middle schools, keyed by the CT 2023 footprint
// id the town tiles use (none of these footprints has a strict OSM match), except Morley, which stands inside the
// Center bbox and is keyed by its Center OSM id (built on both routes). See town-schools-kit.js.
import { kingPhilip, sedgwick, bristow, bristowHall } from './town-schools-middle.js';
import { aiken, braeburn, bugbee, charterOak, duffy, morley, norfeldt, smith, websterHill, whiting, wolcott } from './town-schools-elementary.js';

export const SCHOOLS = {
  'ct23/856282/0': kingPhilip,  // King Philip Middle School, 100 King Philip Dr
  'ct23/856605/0': sedgwick,    // Sedgwick Middle School, 128 Sedgwick Rd
  'ct23/988265/0': bristow,     // Bristow Middle School, 34 Highland St
  'ct23/975918/0': bristowHall, // Bristow campus: gabled stone building east of the school
  'ct23/724414/0': aiken,       // Mary Louise Aiken Elementary School, 212 King Philip Dr
  'ct23/856596/0': braeburn,    // Braeburn Elementary School, 45 Braeburn Rd
  'ct23/856483/0': bugbee,      // Lloyd H. Bugbee Elementary School, 1943 Asylum Ave
  'ct23/988413/0': charterOak,  // Charter Oak International Academy, 425 Oakwood Ave
  'ct23/857557/0': duffy,       // Louise Duffy Elementary School, 95 Westminster Dr
  'ct23/856497/0': norfeldt,    // Norfeldt Elementary School
  'ct23/856277/0': smith,       // Florence E. Smith STEM School, 64 St James St
  'ct23/856440/0': websterHill, // Webster Hill Elementary School, 125 Webster Hill Blvd
  'ct23/857566/0': whiting,     // Whiting Lane Elementary School, 47 Whiting Lane (+ 759 Farmington Ave in the same footprint)
  'ct23/733922/0': wolcott,     // Henry A. Wolcott Elementary School
  w844110638: morley,           // Edward W. Morley Elementary School (Center OSM id: inside the Center bbox, on both routes)
};
