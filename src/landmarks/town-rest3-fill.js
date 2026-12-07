// landmarks/town-rest3-fill.js: the C entries (and the plainer B entries) of the last sections of the 2026-12-07 survey
// (docs/TOWN-EXPANSION-PLAN.md, "Recognisable buildings still to hand-build"), drawn by one parameterised builder (kit
// fill(), on town-elmwood2-kit.js sheds()) fed the table below: Bishops Corner fringe, North Main north / Albany /
// Simsbury, the USJ edge / Steele Rd / Fern St, Farmington Ave east and west, Prospect Ave and Highland St, Park Rd,
// Prospect Ave south, Trout Brook / New Park Ave / Flatbush, the industrial blocks off Oakwood / Vanderbilt / Andover,
// and the C entries left in the Center gaps, Civic and Campuses sections. Town route (ct23 footprints, or the OSM way
// strictly matched to one) except the Center ids (data/weha.json, built on both routes; rings in the Center frame).
//
// Sources: CT 3D Buildings 2023 (h, roof shape, eave: eaves below storeys x 2.8 m on multi-storey buildings are CT
// misreads and are raised to that, h kept); CT CAMA 2026 (year, style, walls, land use, storeys); the record's 2023
// ortho roof colour; the street the footprint fronts = the nearest road (wider roads preferred; distance in each
// comment). Google Street View (Jun 2019 - Aug 2025, visual reference only, never textures) where a row's note cites
// it: walls, siding panels, porches, cornices, names. Rows without a note are not photo-checked: kinds, wall colours,
// windows, doors and the blank sign boards are guesses. Center ids carry no CT roof data: their roofs are guesses.
// Apartment and residence buildings are named without street numbers.
import { makeR3, R3 } from './town-rest3-kit.js';

const W = { brick: '#9a5040', vinyl: R3.vinylCream, clap: R3.clapWhite, block: R3.block, stucco: R3.stucco, metal: '#c9ccce' };

export const FILL = {
  // Center: the rectory beside the Church of Saint Peter Claver (Center id)
  'w418255993': { front: [0.96, -0.30], h: 10.1, shape: 'hipped', kind: 'office', wall: R3.brickTan, rc: '#5a5d66', eave: 7.0 }, // ? ? / ?, ?, CT flat 10.1; Pleasant Street 67 m. GUESS: a brick rectory under a hip (hidden by trees in Street View)
  // Center: 75 North Main St, commercial
  'w919292869': { front: [1.00, -0.09], h: 9.6, shape: 'gabled', kind: 'office', wall: '#8f979c', rc: '#5a5d66', eave: 5.6 }, // ? ? / ?, ?, CT flat 9.6; North Main Street 20 m. Street View Sep 2024: a grey clapboard house with a red door
  // Center: 124 LaSalle Rd (Mailman Media) and the apartment block on Ellsworth Rd
  'w447116228': { front: [-0.28, 0.96], h: 13.6, shape: 'flat', kind: 'office', wall: R3.brickDeep, rc: '#5a5d66', cornice: '#4a4d52' }, // ? ? / apartments, ?, CT flat 13.6; Ellsworth Road 24 m. Street View Sep 2024: four storeys of brick with long window bands and a dark metal band over the ground floor (drawn with punched windows)
  'w447116227': { front: [-0.14, 0.99], h: 5.3, shape: 'flat', kind: 'shop', wall: R3.brickDeep, rc: '#5a5d66' }, // ? ? / commercial, ?, CT flat 5.3; Ellsworth Road 25 m. Street View Sep 2024: brick and dark glass, a striped awning over a patio
  // Center: 69 and 91 South Main St
  'w919403174': { front: [0.94, 0.33], h: 10.4, shape: 'gabled', kind: 'office', wall: W.clap, rc: '#5a5d66', eave: 6.5 }, // ? ? / ?, ?, CT flat 10.4; South Main Street 24 m. GUESS: frame house in office use
  'w446873124': { front: [0.92, 0.39], h: 5.6, shape: 'hipped', kind: 'office', wall: R3.brickOrange, rc: '#5a5d66', eave: 3.4, porch: { w: 2.6, dp: 1.6, y: 2.8 } }, // ? ? / ?, ?, CT flat 5.6; South Main Street 28 m. Street View Sep 2024: a one-storey brick office under a hip, a white entry portico
  // Center: Farmington Ave shops west of the Center (1014-1043) and their neighbours
  'w919302128': { front: [0.97, -0.25], h: 9.7, shape: 'gabled', kind: 'office', wall: W.clap, rc: '#5a5d66', eave: 6.5 }, // ? ? / ?, ?, CT flat 9.7; Stanley Street 22 m
  'w919302719': { front: [0.38, 0.93], h: 8.2, shape: 'flat', kind: 'shop', wall: W.brick, rc: '#5a5d66' }, // ? ? / ?, ?, CT flat 8.2; Farmington Avenue 32 m
  'w919302193': { front: [0.93, -0.37], h: 12.0, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#5a5d66', cornice: R3.limestone }, // ? ? / ?, ?, CT flat 12.0; Four Mile Road 18 m
  'w919301927': { front: [0.96, -0.29], h: 8.7, shape: 'flat', kind: 'shop', wall: W.brick, rc: '#5a5d66' }, // ? ? / ?, ?, CT flat 8.7; Walden Street 17 m
  // Center: the Arapahoe Rd shop and the Brace Rd office
  'w155513146': { front: [-0.97, 0.25], h: 9.4, shape: 'flat', kind: 'office', wall: W.brick, rc: '#5a5d66' }, // ? ? / office, ?, CT flat 9.4; Dale Street 25 m
  'w1576649143': { front: [0.23, 0.97], h: 8.5, shape: 'flat', kind: 'shop', wall: W.brick, rc: '#5a5d66' }, // ? ? / commercial, ?, CT flat 8.5; Arapahoe Road 26 m
  // Center: Beit Mordechai Sepharadic congregation, Trout Brook Dr
  'w919293313': { front: [0.95, 0.32], h: 7.6, shape: 'gabled', kind: 'office', wall: W.brick, rc: '#5a5d66', eave: 5.0 }, // ? ? / ?, ?, CT flat 7.6; Trout Brook Drive 41 m. GUESS: a converted house
  // Center: Kingswood Oxford, three small buildings by Outlook Ave
  'w919292687': { front: [1.00, -0.08], h: 5.4, shape: 'flat', kind: 'garage', wall: W.brick, rc: '#5a5d66' }, // ? ? / ?, ?, CT flat 5.4; Outlook Avenue 51 m
  'w919292875': { front: [1.00, -0.08], h: 9.2, shape: 'gabled', kind: 'office', wall: W.brick, rc: '#5a5d66', eave: 6.5 }, // ? ? / ?, ?, CT flat 9.2; Outlook Avenue 30 m
  'w156262508': { front: [0.53, -0.85], h: 11.8, shape: 'gabled', kind: 'office', wall: W.brick, rc: '#5a5d66', eave: 7.5 }, // ? ? / school, ?, CT flat 11.8; Kingswood Road 31 m
  // American School for the Deaf: Cook Lodge
  'ct23/735375/0': { front: [-0.90, 0.43], h: 5.3, shape: 'hipped', eave: 3.2, kind: 'office', wall: W.block, rc: '#b4b7be' }, // 1964 school_civic / exempt_public, concrete, CT hipped 5.3 eave 3.2; East Maxwell Drive 151 m
  // American School for the Deaf: Butterworth Dorm
  'w166615396': { front: [0.39, 0.92], h: 4.8, shape: 'gabled', eave: 3.4, kind: 'apts', wall: R3.brickDeep, rc: '#97979e', storeys: 1 }, // 2013 school_civic / exempt_public, brick, CT gabled 4.5 eave 3.0; Hilltop Drive 73 m (ct23/735260/0). CAMA 2013, brick; DSM 3-5 m: one storey under a low gable (two on the downhill side, not modelled); no Street View checked, finish guessed
  // American School for the Deaf: small buildings (Center ids and town)
  'w167030002': { front: [0.97, -0.23], h: 4.6, shape: 'flat', kind: 'garage', wall: W.brick, rc: '#5a5d66' }, // ? ? / ?, ?, CT flat 4.6; Hilltop Drive 76 m
  'w167030004': { front: [0.97, -0.23], h: 4.9, shape: 'flat', kind: 'garage', wall: W.brick, rc: '#5a5d66' }, // ? ? / ?, ?, CT flat 4.9; Hilltop Drive 56 m
  'ct23/735421/0': { front: [-0.20, -0.98], h: 4.1, shape: 'flat', kind: 'office', wall: W.brick, rc: '#655d63' }, // 2013 school_civic / exempt_public, brick, CT flat 4.1; Wyndwood Road 70 m
  'ct23/735205/0': { front: [0.23, 0.97], h: 9.7, shape: 'gabled', eave: 5.6, kind: 'office', wall: W.brick, rc: '#62555d' }, // 2013 school_civic / exempt_public, brick, CT gabled 9.7 eave 3.3; Hilltop Drive 58 m
  'w167030003': { front: [0.97, 0.25], h: 4.4, shape: 'flat', kind: 'garage', wall: W.brick, rc: '#5a5d66' }, // ? ? / ?, ?, CT flat 4.4; Hilltop Drive 85 m
  // University of Saint Joseph: Facilities Office and Garage
  'ct23/722491/0': { front: [-0.20, -0.98], h: 9.3, shape: 'gabled', eave: 8.1, kind: 'office', wall: W.brick, rc: '#dadadb' }, // 1936 school_civic / exempt_public, brick, CT gabled 9.3 eave 6.4; Lawler Road 220 m
  // Former UConn campus on Asylum Ave: the two remaining buildings
  'ct23/725007/0': { front: [-0.20, -0.98], h: 5.4, shape: 'flat', kind: 'office', wall: W.block, rc: '#444755' }, // 1964 school_civic / commercial, concrete, CT mixed 5.4; Lawler Road 57 m
  'ct23/725075/0': { front: [-0.05, 1.00], h: 7.9, shape: 'hipped', eave: 6.7, kind: 'office', wall: W.block, rc: '#847a7b' }, // 1964 school_civic / commercial, concrete, CT hipped 7.9 eave 4.1; Asylum Avenue 77 m
  // University of Hartford: Bates House
  'w285273957': { front: [-0.99, -0.11], h: 8.8, shape: 'gabled', eave: 5.6, kind: 'office', wall: W.clap, rc: '#686872' }, // 1935 school_civic / exempt_public, wood, CT gabled 8.8 eave 3.5; Hawk Drive 15 m (ct23/974494/0)
  // Public Works buildings on Brixton St and Oakwood Ave
  'ct23/981694/0': { front: [0.28, 0.96], h: 7.2, shape: 'flat', kind: 'office', wall: W.block, rc: '#696e7c' }, // 1944 office / exempt_public, concrete, CT flat 7.2; Brixton Street 23 m
  'ct23/981724/0': { front: [0.28, 0.96], h: 5.8, shape: 'flat', kind: 'office', wall: W.block, rc: '#4a4f60' }, // 1948 industrial / exempt_public, concrete, CT flat 5.8; Brixton Street 51 m
  // Rockledge golf course: maintenance building and the shelter by South Main
  'ct23/732309/0': { front: [0.99, -0.12], h: 4.3, shape: 'flat', kind: 'office', wall: W.block, rc: '#4a5261' }, // ? ? / exempt_public, ?, CT flat 4.3; South Main Street 56 m
  'ct23/734077/0': { front: [-0.97, -0.24], h: 5.9, shape: 'gabled', eave: 4.0, kind: 'office', wall: W.clap, rc: '#866d6c' }, // 1967 commercial / exempt_public, wood, CT gabled 5.9 eave 4.0; Belcrest Road 319 m
  // Wolcott Park building (2025)
  'ct23/734453/0': { front: [1.00, -0.05], h: 3.9, shape: 'flat', kind: 'office', wall: W.block, rc: '#84797a' }, // 2025 civic / exempt_public, concrete, CT flat 3.9; Wolcott Road 96 m
  // Town building at Eisenhower Park, Sheep Hill Dr (use unknown)
  'ct23/724534/0': { front: [-0.23, -0.97], h: 3.5, shape: 'flat', kind: 'office', wall: W.block, rc: '#e0e4e4' }, // 1969 industrial / exempt_public, concrete, CT flat 3.5; Sheep Hill Drive 40 m
  // Bishops Corner fringe: Federation Square senior apartments, Starkel Rd
  'ct23/856297/0': { front: [-0.96, -0.26], h: 11.6, shape: 'hipped', eave: 8.2, kind: 'apts', wall: R3.brickOrange, rc: '#79767b', panels: R3.vinylWhite, hip: 'ring', porch: { w: 6, dp: 3, y: 3.0 } }, // 1979 apartments / apartments, brick, CT hipped 11.6 eave 8.2; North Main Street 59 m. Street View Jun 2019: two storeys of brick with cream siding panels at the window bays, grey hipped roofs
  //   senior apartments on Starkel Rd (CT 2023 one-storey building; a larger building was going up on the lot in Sep 2024)
  'ct23/725485/0': { front: [-0.94, 0.35], h: 6.5, shape: 'hipped', eave: 3.3, kind: 'office', wall: R3.vinylTan, rc: '#a08984' }, // 1976 office / apartments, concrete, CT hipped 6.5 eave 3.3; Starkel Road 82 m. CT 2023 footprint; Sep 2024 Street View shows a new 3-4 storey building going up on the lot (not modelled)
  //   senior apartments on Starkel Rd beside Fire Station 4
  'ct23/725537/0': { front: [-0.98, 0.19], h: 12.2, shape: 'gabled', eave: 9.0, kind: 'apts', wall: R3.vinylTan, rc: '#7a7d84', porch: { w: 5, dp: 2.6, y: 3.0 } }, // 1992 apartments / apartments, wood, CT gabled 12.2 eave 8.9; Starkel Road 43 m. Street View Sep 2024: three storeys of tan siding with white trim and blue-grey gables
  //   apartments on North Main St
  'w919008672': { front: [0.99, -0.14], h: 8.6, shape: 'hipped', eave: 6.3, kind: 'apts', wall: R3.brickOrange, rc: '#84848b' }, // 1962 apartments / apartments, brick, CT hipped 8.6 eave 6.3; North Main Street 43 m (ct23/725396/0)
  //   office on North Main St (2017)
  'ct23/725152/0': { front: [-1.00, 0.10], h: 10.5, shape: 'gabled', eave: 5.6, kind: 'office', wall: R3.vinylWhite, rc: '#586268', porch: { w: 7, dp: 2.4, y: 3.0, posts: 4 } }, // 2017 office / commercial, vinyl_aluminum, CT gabled 10.5 eave 4.2; North Main Street 30 m. Street View Jul 2024: a white colonial with dormers and a full-width porch
  //   the 1820 house in commercial use on Albany Ave
  'w919008006': { front: [-0.13, 0.99], h: 7.8, shape: 'gabled', eave: 5.6, kind: 'office', wall: R3.vinylWhite, rc: '#5a515a', porch: { w: 8, dp: 2.4, y: 2.9, posts: 4 } }, // 1820 other / commercial, wood, CT gabled 7.8 eave 3.5; Albany Avenue 31 m (ct23/856301/0). Street View Jun 2024: a white two-storey house with a front porch
  //   the Albany Ave iron shop and the Flagg Rd shop
  'ct23/734643/0': { front: [-0.20, -0.98], h: 6.9, shape: 'gabled', eave: 3.0, kind: 'office', wall: W.clap, rc: '#969190' }, // 1959 commercial / commercial, wood, CT gabled 6.9 eave 3.0; Flagg Road 97 m
  'ct23/725490/0': { front: [0.26, -0.97], h: 5.9, shape: 'gabled', eave: 2.9, kind: 'shop', wall: '#4a3a32', rc: '#5c5763', roofCol: '#3f3a38' }, // 1921 commercial / commercial, wood, CT gabled 5.9 eave 2.9; Albany Avenue 22 m. Street View Jun 2024: the iron shop, a dark-stained board barn
  // Albany Ave: the garden center's outbuilding
  'w919008082': { front: [0.55, -0.83], h: 6.2, shape: 'gabled', eave: 3.2, kind: 'garage', wall: '#6b4a36', rc: '#7f797c' }, // ? ? / commercial, ?, CT gabled 6.2 eave 3.2; Magnolia Hill 54 m (ct23/789299/0). the garden center's brown-stained outbuilding (guess)
  // Albany Ave: office
  'ct23/789800/0': { front: [-1.00, -0.04], h: 5.8, shape: 'hipped', eave: 4.6, kind: 'office', wall: R3.vinylWhite, rc: '#5c5f69' }, // 1968 office / commercial, vinyl_aluminum, CT hipped 5.8 eave 3.6; Nursery Drive 34 m
  // Wampanoag Country Club clubhouse and its outbuildings (2025; no photos: fenced off in 2024)
  'ct23/735634/0': { front: [0.16, 0.99], h: 4.0, shape: 'flat', kind: 'office', wall: R3.vinylWhite, rc: '#51535f' }, // 2025 commercial / commercial, ?, CT flat 4.0; Wampanoag Drive 82 m
  'ct23/735640/0': { front: [1.00, 0.07], h: 5.9, shape: 'flat', kind: 'office', wall: R3.vinylWhite, rc: '#414858' }, // 2025 commercial / commercial, ?, CT flat 5.9; Wampanoag Drive 119 m
  'w1246158281': { front: [1.00, 0.06], h: 4.7, shape: 'gabled', eave: 2.1, kind: 'office', wall: R3.vinylWhite, rc: '#696e78' }, // 2025 commercial / commercial, ?, CT gabled 4.7 eave 2.1; Wampanoag Drive 104 m (ct23/735641/0)
  'w1246158282': { front: [0.89, 0.46], h: 5.9, shape: 'hipped', eave: 3.4, kind: 'office', wall: R3.vinylWhite, rc: '#797c82' }, // 2025 commercial / commercial, ?, CT hipped 5.9 eave 3.4; Wampanoag Drive 71 m (ct23/735642/0)
  'ct23/735635/0': { front: [0.16, 0.99], h: 10.2, shape: 'hipped', eave: 5.0, kind: 'office', wall: R3.vinylWhite, rc: '#767b82', hip: 'ring', porch: { w: 8, dp: 3.2, y: 3.3, posts: 4 } }, // 2025 commercial / commercial, ?, CT hipped 10.2 eave 4.6; Wampanoag Drive 57 m. GUESS: white siding, grey roofs, an entry porch
  // North Main St: the 1760 house (exempt)
  'ct23/724547/0': { front: [-0.91, 0.41], h: 9.3, shape: 'gabled', eave: 4.3, kind: 'office', wall: R3.vinylWhite, rc: '#787d87' }, // 1760 school_civic / exempt_public, concrete, CT gabled 9.3 eave 4.3; North Main Street 38 m. Street View Aug 2025: a white two-storey colonial with dark shutters
  // North Main St: the 2008 commercial buildings
  'w919000404': { front: [0.98, -0.21], h: 9.9, shape: 'hipped', eave: 5.6, kind: 'office', wall: R3.vinylTan, rc: '#60686e' }, // 2008 other / commercial, vinyl_aluminum, CT hipped 9.9 eave 3.8; North Main Street 33 m (ct23/724562/0)
  'w571041979': { front: [0.98, -0.21], h: 10.2, shape: 'hipped', eave: 5.6, kind: 'office', wall: R3.vinylTan, rc: '#676d73', porch: { w: 6, dp: 2.4, y: 3.0 } }, // 2008 other / commercial, vinyl_aluminum, CT hipped 10.2 eave 3.4; North Main Street 79 m (ct23/724564/0)
  // Hartford Golf Club: clubhouse, pool snack bar, tennis pro shop, locker rooms (no photos: set back from the roads)
  'ct23/856202/0': { front: [-0.69, 0.72], h: 5.7, shape: 'gabled', eave: 3.4, kind: 'office', wall: '#e6dcc6', rc: '#808289' }, // ? ? / commercial, ?, CT gabled 5.7 eave 3.4; Norwood Road 156 m
  'ct23/721171/0': { front: [-0.87, 0.49], h: 7.0, shape: 'hipped', eave: 3.2, kind: 'office', wall: '#e6dcc6', rc: '#7e808a' }, // ? ? / commercial, ?, CT hipped 7.0 eave 3.2; Norwood Road 159 m
  'w448966184': { front: [-0.73, 0.68], h: 6.7, shape: 'hipped', eave: 3.4, kind: 'office', wall: '#e6dcc6', rc: '#797c86' }, // ? ? / commercial, ?, CT hipped 6.7 eave 3.4; Norwood Road 192 m (ct23/721172/0)
  'ct23/856203/0': { front: [0.38, -0.93], h: 8.0, shape: 'hipped', kind: 'office', wall: '#e6dcc6', rc: '#766f72', hip: 'ring', eave: 5.2, porch: { w: 8, dp: 3.5, y: 3.4, posts: 4 } }, // 1955 commercial / commercial, stucco, CT mixed 7.1; Simsbury Road 238 m. DSM 6-8 m, grey pitched roofs over the north part in the ortho; stucco per CAMA; GUESS: one ring hip
  // Brookdale West Hartford, Simsbury Rd
  'w913359930': { front: [-0.38, 0.93], h: 13.4, shape: 'hipped', eave: 8.6, kind: 'apts', wall: R3.vinylWhite, rc: '#7b787a', hip: 'ring', porch: { w: 9, dp: 3, y: 3.2, posts: 4 } }, // 2000 apartments / commercial, wood, CT hipped 13.4 eave 3.7; Simsbury Road 52 m (ct23/720960/0). Street View Jun 2024: white siding, grey roofs, a columned porch
  // Senior apartments on Simsbury Rd
  'ct23/695855/0': { front: [-1.00, 0.01], h: 14.6, shape: 'hipped', eave: 9.0, kind: 'apts', wall: '#b9b2a4', rc: '#6a6f7b', bay: 4.0, sill: false, panels: '#a39c8f', hip: 'ring', porch: { w: 8, dp: 3.5, y: 3.4, posts: 4 } }, // 2000 apartments / apartments, wood, CT hipped 14.6 eave 5.5; Eaton Circle 97 m. Street View Jun 2024: grey-brown siding, white trim, a glazed entry gable
  // USJ edge: the 2015 apartment complex on Steele Rd (seven blocks and the clubhouse)
  'ct23/722497/0': { front: [-0.10, 1.00], h: 14.9, shape: 'hipped', eave: 10.3, kind: 'apts', wall: R3.brickOrange, rc: '#7b777a', hip: 'ring', panels: R3.vinylWhite }, // 2015 apartments / apartments, wood, CT hipped 14.9 eave 10.3; Buckingham Lane 225 m. Street View Jun 2024: brick with white siding bays and trim, grey roofs
  'ct23/721459/0': { front: [-0.44, 0.90], h: 14.8, shape: 'hipped', eave: 10.3, kind: 'apts', wall: R3.brickOrange, rc: '#7b787a', hip: 'ring', panels: R3.vinylWhite }, // 2015 apartments / apartments, wood, CT hipped 14.8 eave 10.4; Buckingham Lane 152 m. Street View Jun 2024: brick with white siding bays and trim, grey roofs
  'ct23/856240/0': { front: [1.00, 0.04], h: 14.7, shape: 'hipped', eave: 10.3, kind: 'apts', wall: R3.brickOrange, rc: '#7b787a', hip: 'ring', panels: R3.vinylWhite }, // 2015 apartments / apartments, wood, CT hipped 14.7 eave 10.3; Steele Road 195 m. Street View Jun 2024: brick with white siding bays and trim, grey roofs
  'ct23/721460/0': { front: [0.24, 0.97], h: 14.8, shape: 'hipped', eave: 10.3, kind: 'apts', wall: R3.brickOrange, rc: '#7c787a', hip: 'ring', panels: R3.vinylWhite }, // 2015 apartments / apartments, wood, CT hipped 14.8 eave 10.4; Trumbull Lane 151 m. Street View Jun 2024: brick with white siding bays and trim, grey roofs
  'ct23/856209/0': { front: [1.00, 0.04], h: 14.8, shape: 'hipped', eave: 10.3, kind: 'apts', wall: R3.brickOrange, rc: '#7c797b', hip: 'ring', panels: R3.vinylWhite }, // 2015 apartments / apartments, wood, CT hipped 14.8 eave 10.4; Steele Road 163 m. Street View Jun 2024: brick with white siding bays and trim, grey roofs
  'ct23/721053/0': { front: [1.00, 0.03], h: 14.6, shape: 'hipped', eave: 10.3, kind: 'apts', wall: R3.brickOrange, rc: '#868183', hip: 'ring', panels: R3.vinylWhite }, // 2015 apartments / apartments, wood, CT hipped 14.6 eave 10.6; Steele Road 95 m. Street View Jun 2024: brick with white siding bays and trim, grey roofs
  'ct23/721054/0': { front: [1.00, 0.04], h: 14.6, shape: 'hipped', eave: 10.3, kind: 'apts', wall: R3.brickOrange, rc: '#888285', hip: 'ring', panels: R3.vinylWhite }, // 2015 apartments / apartments, wood, CT hipped 14.6 eave 10.5; Steele Road 90 m. Street View Jun 2024: brick with white siding bays and trim, grey roofs
  'ct23/721055/0': { front: [1.00, 0.04], h: 8.5, shape: 'hipped', eave: 5.0, kind: 'office', wall: R3.vinylWhite, rc: '#858082', hip: 'ring', porch: { w: 8, dp: 3, y: 3.2, posts: 4 } }, // 2015 apartments / apartments, wood, CT hipped 8.5 eave 4.5; Steele Road 69 m. the clubhouse: white siding and a columned porch
  // USJ edge: the five-storey 1989 residence on Steele Rd and its two outbuildings
  'ct23/721061/0': { front: [1.00, 0.04], h: 4.8, shape: 'hipped', eave: 3.6, kind: 'garage', wall: R3.brickOrange, rc: '#635e64' }, // 1989 apartments / commercial, concrete, CT hipped 4.8 eave 2.9; Steele Road 49 m
  'ct23/721760/0': { front: [-0.93, -0.36], h: 4.5, shape: 'gabled', eave: 3.3, kind: 'garage', wall: R3.brickOrange, rc: '#62565e' }, // 1989 apartments / commercial, concrete, CT gabled 4.5 eave 3.3; Wiltshire Lane 328 m
  'ct23/856217/0': { front: [1.00, 0.04], h: 14.3, shape: 'flat', kind: 'apts', wall: R3.brickOrange, rc: '#444957', storeys: 5, bay: 4.4, sill: false, cornice: R3.limestone }, // 1989 apartments / commercial, concrete, CT flat 14.3; Steele Road 287 m. Street View Jun 2024: five storeys of red-orange brick
  // Hamilton Heights: the 2005 condominium north of the main building
  'ct23/856223/0': { front: [-0.99, 0.10], h: 14.8, shape: 'hipped', eave: 11.5, kind: 'apts', wall: R3.brickDeep, rc: '#5e5c65', hip: 'ring' }, // 2005 condo / condo, ?, CT hipped 14.8 eave 4.3; Hamilton Heights Drive 58 m. ortho: hipped grey roofs; brick to match the main building (guess)
  // Condominium building on Fern St
  'ct23/975994/0': { front: [0.13, 0.99], h: 12.4, shape: 'flat', kind: 'apts', wall: R3.brickDeep, rc: '#3f4453' }, // 1928 condo / condo, ?, CT flat 12.4; Fern Street 103 m. Street View Jul 2024: dark red brick, three storeys over garages
  // Prospect Ave by Farmington Ave: the three-storey office and its rear building
  'ct23/976675/0': { front: [0.06, 1.00], h: 14.2, shape: 'flat', kind: 'office', wall: R3.brickDeep, rc: '#585c6a', cornice: R3.limestone }, // 1923 office / commercial, brick, CT flat 14.2; Lowell Road 63 m. Street View Jul 2024: three storeys of red brick with a bracketed cornice
  'w918078016': { front: [0.06, 1.00], h: 5.0, shape: 'flat', kind: 'garage', wall: R3.brickDeep, rc: '#545766' }, // 1923 office / commercial, brick, CT flat 5.0; Lowell Road 60 m (ct23/976766/0)
  // Prospect Ave: the 1855-1932 commercial houses north of Farmington Ave and the Lowell Rd building
  'w918078254': { front: [-0.06, -1.00], h: 10.0, shape: 'hipped', eave: 7.1, kind: 'office', wall: R3.vinylWhite, rc: '#434b5a' }, // 1922 other / commercial, vinyl_aluminum, CT hipped 10.0 eave 7.1; Lowell Road 40 m (ct23/977498/0)
  'ct23/979070/0': { front: [0.06, 1.00], h: 11.9, shape: 'hipped', eave: 9.3, kind: 'office', wall: R3.cream, rc: '#4f4f5d' }, // 1855 other / commercial, stucco, CT hipped 11.9 eave 9.3; Lowell Road 27 m. Street View Jul 2024: a cream Victorian with steep gables
  'ct23/977496/0': { front: [0.06, 1.00], h: 10.2, shape: 'gabled', eave: 7.0, kind: 'office', wall: R3.brickTan, rc: '#655961' }, // 1932 other / commercial, brick, CT gabled 10.2 eave 7.0; Lowell Road 26 m
  'ct23/977497/0': { front: [0.06, 1.00], h: 10.6, shape: 'hipped', eave: 7.1, kind: 'office', wall: R3.vinylWhite, rc: '#84848c', porch: { w: 5, dp: 2.2, y: 2.8 } }, // 1880 other / commercial, wood, CT hipped 10.6 eave 7.1; Warrenton Avenue 38 m. Street View Jul 2024: a white house with a front porch
  // Prospect Ave: the 1939 utility building (Georgian brick)
  'ct23/988309/0': { front: [0.06, 1.00], h: 11.5, shape: 'hipped', kind: 'office', wall: R3.brickOrange, rc: '#959397', eave: 7.2, storeys: 2, porch: { w: 3.2, dp: 1.4, y: 3.6 } }, // 1939 civic / utility, brick, CT mixed 13.3; Lowell Road 109 m. Street View Jul 2024: a two-storey Georgian brick block, hipped roof, centred door with a white surround and a balcony over it
  // Prospect Ave south of Fern St: two commercial houses and two apartment blocks
  'ct23/976583/0': { front: [-1.00, -0.01], h: 12.2, shape: 'hipped', eave: 7.7, kind: 'office', wall: '#8a8f86', rc: '#855556' }, // 1870 other / commercial, stucco, CT hipped 12.2 eave 7.2; Highland Street 116 m
  'ct23/976592/0': { front: [0.08, 1.00], h: 11.2, shape: 'flat', kind: 'apts', wall: R3.brickTan, rc: '#505463' }, // 1970 apartments / apartments, concrete, CT flat 11.2; Farmington Avenue 85 m
  'w908834774': { front: [-1.00, -0.01], h: 10.4, shape: 'flat', kind: 'apts', wall: R3.brickOrange, rc: '#424658' }, // 1955 apartments / apartments, brick, CT flat 10.4; Highland Street 104 m (ct23/988305/0). Street View Jul 2024: three storeys of red brick
  'ct23/976582/0': { front: [-1.00, -0.01], h: 12.3, shape: 'hipped', eave: 7.8, kind: 'office', wall: '#7d8577', rc: '#797178' }, // 1900 other / commercial, wood, CT hipped 12.3 eave 7.8; Highland Street 115 m. Street View Jul 2024: a shingled Tudor house with half-timbered gables (drawn plain)
  // Hughes Health and Rehabilitation, Highland St
  'w297887713': { front: [1.00, 0.02], h: 9.1, shape: 'flat', kind: 'apts', wall: '#ecebe6', rc: '#4e5261' }, // 1967 apartments / commercial, brick, CT flat 9.1; Highland Street 47 m (ct23/975916/0)
  'ct23/988525/0': { front: [1.00, 0.01], h: 7.4, shape: 'flat', kind: 'office', wall: '#ecebe6', rc: '#424555', porch: { w: 5, dp: 3, y: 3.0 } }, // 1966 apartments / commercial, wood, CT flat 7.4; Highland Street 63 m. Street View Jul 2024: white-painted block walls, long window rows, a flat entry canopy
  // Coolidge Gym, Highland St
  'ct23/976773/0': { front: [-1.00, -0.01], h: 8.4, shape: 'flat', kind: 'shed', wall: '#9a3a32', rc: '#454b5c', plinth: '#e6e3dc' }, // 1971 school_civic / exempt_public, concrete, CT flat 8.4; Highland Street 33 m. Street View Jul 2024: red metal panels over a white block base
  // Kingdom Hall of Jehovah's Witnesses, Highland St
  'ct23/976771/0': { front: [-1.00, -0.01], h: 7.1, shape: 'hipped', eave: 4.1, kind: 'office', wall: R3.brickTan, rc: '#7b7477', porch: { w: 4, dp: 2.6, y: 3.0 }, name: 'KINGDOM HALL', nameH: 0.4, nameCol: '#3a3d42' }, // 2007 religious / exempt_public, brick, CT gabled 7.1 eave 4.1; Highland Street 40 m. Street View Jul 2024: tan brick under a grey hipped roof, a gabled entry
  // Five High apartments and the condominium beside it, Highland St
  'ct23/988307/0': { front: [1.00, 0.01], h: 11.7, shape: 'flat', kind: 'apts', wall: R3.brickDeep, rc: '#f8f9fa' }, // 1988 condo / condo, ?, CT flat 11.7; Highland Street 40 m
  'w297887709': { front: [1.00, 0.01], h: 11.7, shape: 'flat', kind: 'apts', wall: '#8a4a36', rc: '#93898a' }, // 1947 apartments / apartments, brick, CT flat 11.7; Highland Street 36 m (ct23/976605/0). Street View Jul 2024: three storeys of brown brick (its lettered sign is left off: it is the street address)
  // Farmington Ave apartment blocks east of Whiting Lane
  'w297887716': { front: [-1.00, -0.01], h: 11.6, shape: 'flat', kind: 'apts', wall: R3.brickDeep, rc: '#e5e8ed', cornice: R3.limestone }, // 1938 apartments / apartments, concrete, CT flat 11.6; Highland Street 34 m (ct23/976770/0)
  'ct23/976604/0': { front: [0.08, 1.00], h: 10.1, shape: 'flat', kind: 'apts', wall: R3.brickTan, rc: '#565b6a' }, // 1968 apartments / apartments, brick, CT flat 10.1; Farmington Avenue 40 m
  'ct23/988306/0': { front: [0.08, 1.00], h: 10.9, shape: 'flat', kind: 'apts', wall: R3.brickDeep, rc: '#434758', cornice: R3.limestone }, // 1925 apartments / apartments, brick, CT flat 10.9; Farmington Avenue 36 m. Street View Jul 2024: 1920s brick blocks with limestone trim
  'ct23/976640/0': { front: [0.99, 0.15], h: 10.2, shape: 'flat', kind: 'apts', wall: R3.brickTan, rc: '#404555' }, // 1968 apartments / apartments, brick, CT flat 10.2; Concord Street 25 m
  'w294435780': { front: [0.08, 1.00], h: 11.4, shape: 'flat', kind: 'apts', wall: R3.brickDeep, rc: '#d8dbe1', cornice: R3.limestone }, // 1927 apartments / apartments, brick, CT flat 11.4; Farmington Avenue 38 m (ct23/976639/0). Street View Jul 2024: 1920s brick blocks with limestone trim
  'w294439210': { front: [-0.08, -1.00], h: 9.4, shape: 'flat', kind: 'apts', wall: R3.brickTan, rc: '#7a6e6e' }, // 1967 apartments / apartments, concrete, CT flat 9.4; Farmington Avenue 31 m (ct23/976729/0). Street View Sep 2024: tan brick, three storeys, a glazed entry
  // Farmington Ave apartment blocks by Arnoldale Rd and Maplewood Ave
  'w294439221': { front: [-0.08, -1.00], h: 14.5, shape: 'flat', kind: 'apts', wall: R3.brickDeep, rc: '#454856', cornice: R3.limestone }, // 1920 apartments / apartments, brick, CT flat 14.5; Farmington Avenue 33 m (ct23/789772/0). Street View Jul 2024: 1920s brick blocks with limestone trim
  'ct23/789788/0': { front: [-1.00, 0.09], h: 9.5, shape: 'flat', kind: 'apts', wall: R3.brickOrange, rc: '#424654' }, // 1966 apartments / apartments, brick, CT flat 9.5; Whiting Lane 28 m
  'ct23/856242/0': { front: [-1.00, 0.08], h: 7.7, shape: 'gabled', eave: 6.5, kind: 'apts', wall: R3.brickOrange, rc: '#666a76' }, // 1966 apartments / apartments, brick, CT gabled 7.7 eave 3.7; Whiting Lane 64 m
  'ct23/789771/0': { front: [-0.11, -0.99], h: 11.6, shape: 'flat', kind: 'apts', wall: R3.brickOrange, rc: '#444757' }, // 1975 apartments / apartments, brick, CT flat 11.6; Farmington Avenue 31 m
  'w294439208': { front: [1.00, -0.02], h: 18.5, shape: 'flat', kind: 'apts', wall: R3.brickDeep, rc: '#dedee2', cornice: R3.limestone }, // 1926 apartments / apartments, brick, CT flat 18.5; Arnoldale Road 31 m (ct23/857600/0). Street View Jul 2024: 1920s brick blocks with limestone trim
  // 727 Farmington Ave (1898 commercial)
  'w294439779': { front: [1.00, -0.03], h: 12.7, shape: 'hipped', eave: 8.4, kind: 'office', wall: R3.brickDeep, rc: '#6a686e' }, // 1898 other / commercial, brick, CT hipped 12.7 eave 8.1; Beverly Road 21 m (ct23/988528/0)
  // South Highland St and Fennway (commercial houses)
  'ct23/976704/0': { front: [-1.00, 0.05], h: 11.2, shape: 'gabled', eave: 8.4, kind: 'office', wall: W.vinyl, rc: '#a1a2a9' }, // 1940 other / commercial, vinyl_aluminum, CT gabled 11.2 eave 4.2; Fennway 22 m
  'ct23/976761/0': { front: [1.00, 0.00], h: 11.7, shape: 'hipped', eave: 5.6, kind: 'apts', wall: W.clap, rc: '#494e5e' }, // 1920 apartments / commercial, wood, CT hipped 11.7 eave 4.4; South Highland Street 26 m
  // 784 Farmington Ave
  'w294435309': { front: [0.11, 0.99], h: 10.7, shape: 'gabled', eave: 7.0, kind: 'office', wall: W.clap, rc: '#8c9098' }, // 1900 other / commercial, wood, CT gabled 10.7 eave 7.0; Farmington Avenue 25 m (ct23/722155/0)
  // Eagle Rock Apartments, Farmington Ave west
  'w919977502': { front: [-0.60, 0.80], h: 6.4, shape: 'flat', kind: 'apts', wall: R3.brickOrange, rc: '#545865', cornice: '#e9e5da' }, // 1962 apartments / apartments, brick, CT flat 6.4; Old Mill Lane 67 m (ct23/740034/0)
  'ct23/740187/0': { front: [-0.72, 0.69], h: 9.2, shape: 'flat', kind: 'apts', wall: R3.brickOrange, rc: '#4a4f5e', cornice: '#e9e5da' }, // 1962 apartments / apartments, brick, CT flat 9.2; Old Mill Lane 60 m
  'ct23/740228/0': { front: [-0.16, -0.99], h: 6.8, shape: 'flat', kind: 'apts', wall: R3.brickOrange, rc: '#4a4f5e', cornice: '#e9e5da' }, // 1962 apartments / apartments, brick, CT flat 6.8; Ravenwood Road 94 m
  'ct23/740188/0': { front: [0.38, 0.92], h: 9.3, shape: 'flat', kind: 'apts', wall: R3.brickOrange, rc: '#4d5161', cornice: '#e9e5da' }, // 1962 apartments / apartments, brick, CT flat 9.3; Farmington Avenue 70 m
  // 1216 Farmington Ave (1925 commercial)
  'w919570184': { front: [1.00, 0.04], h: 8.9, shape: 'hipped', eave: 5.6, kind: 'office', wall: W.clap, rc: '#777379' }, // 1925 other / commercial, wood, CT hipped 8.9 eave 4.6; Mountain Road 28 m (ct23/740006/0)
  // Saint Mary's Knanaya Syrian Orthodox Church
  'ct23/723099/0': { front: [0.97, -0.23], h: 7.0, shape: 'gabled', eave: 4.5, kind: 'office', wall: R3.vinylWhite, rc: '#8b9091', belfry: { a: 1.6, h: 1.8, at: 0.12, spire: 1.2 } }, // ? ? / vacant_open, ?, CT gabled 7.0 eave 4.5; Price Boulevard 26 m. GUESS: a small white church with a belfry
  // Church building (1930) on West Beacon St
  'ct23/977809/0': { front: [1.00, -0.10], h: 10.0, shape: 'gabled', eave: 5.7, kind: 'office', wall: R3.vinylWhite, rc: '#6f757b', belfry: { a: 1.8, h: 2.0, at: 0.12 } }, // 1930 religious / exempt_public, wood, CT gabled 10.0 eave 5.7; Warren Terrace 18 m. GUESS: a frame church with a belfry
  // 639 Park Rd (1918 commercial)
  'w167625185': { front: [-0.25, -0.97], h: 11.9, shape: 'hipped', eave: 6.7, kind: 'office', wall: W.clap, rc: '#616871' }, // 1918 other / commercial, wood, CT hipped 11.9 eave 6.7; Park Road 45 m (ct23/730970/0)
  // Oakwood Ave by Park Rd: 14 and 17 Oakwood Ave
  'w918083824': { front: [1.00, -0.06], h: 8.9, shape: 'flat', kind: 'office', wall: W.clap, rc: '#787a7d' }, // 1907 other / commercial, wood, CT mixed 8.9; Oakwood Avenue 25 m (ct23/722996/0)
  'ct23/977948/0': { front: [-1.00, 0.06], h: 7.7, shape: 'flat', kind: 'shop', wall: R3.brickDeep, rc: '#444a5c' }, // 1955 commercial / commercial, brick, CT flat 7.7; Oakwood Avenue 31 m
  // Small shops on Whiting Lane, Park Rd and South Quaker Lane
  'ct23/724175/0': { front: [1.00, -0.08], h: 4.1, shape: 'hipped', eave: 2.9, kind: 'garage', wall: W.block, rc: '#4a5161' }, // ? ? / commercial, ?, CT hipped 4.1 eave 2.9; Whiting Lane 48 m
  'ct23/729996/0': { front: [-1.00, 0.04], h: 6.9, shape: 'gabled', eave: 5.6, kind: 'shop', wall: W.clap, rc: '#aea298' }, // 1942 other / commercial, wood, CT gabled 6.9 eave 4.1; Quaker Lane South 25 m
  'w918083563': { front: [-1.00, 0.06], h: 11.3, shape: 'hipped', eave: 7.7, kind: 'apts', wall: W.vinyl, rc: '#7f8389' }, // 1916 apartments / commercial, vinyl_aluminum, CT hipped 11.3 eave 7.7; Whiting Lane 22 m (ct23/722974/0)
  // Center: apartment blocks on Park Rd (Center ids)
  'w730053976': { front: [0.25, 0.97], h: 8.7, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#5a5d66' }, // ? ? / apartments, ?, CT flat 8.7; Park Road 32 m
  'w730053979': { front: [0.24, 0.97], h: 9.2, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#5a5d66' }, // ? ? / apartments, ?, CT flat 9.2; Park Road 45 m
  'w919403667': { front: [-0.25, -0.97], h: 7.2, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#5a5d66' }, // ? ? / ?, ?, CT flat 7.2; Park Road 34 m
  'w730053977': { front: [0.25, 0.97], h: 8.9, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#5a5d66' }, // ? ? / apartments, ?, CT flat 8.9; Park Road 36 m
  // Center: apartment blocks on Boulevard by Vera St (Center ids)
  'w919402408': { front: [0.28, 0.96], h: 8.5, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#5a5d66' }, // ? ? / ?, ?, CT flat 8.5; Vera Street 29 m
  'w919403700': { front: [1.00, -0.04], h: 12.8, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#5a5d66' }, // ? ? / ?, ?, CT flat 12.8; Quaker Lane South 27 m
  'w919402989': { front: [-0.29, -0.96], h: 8.5, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#5a5d66' }, // ? ? / ?, ?, CT flat 8.5; Boulevard 27 m
  // Center: apartment blocks on South Quaker Lane (Center ids)
  'w730053981': { front: [1.00, -0.05], h: 9.1, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#5a5d66' }, // ? ? / apartments, ?, CT flat 9.1; Quaker Lane South 40 m
  'w730053980': { front: [1.00, -0.06], h: 9.1, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#5a5d66' }, // ? ? / apartments, ?, CT flat 9.1; Quaker Lane South 35 m
  // Apartment blocks on Caya Ave and Kane St
  'ct23/978041/0': { front: [0.30, 0.96], h: 10.8, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#595f6b' }, // 1971 apartments / apartments, brick, CT flat 10.8; Kane Street 141 m
  'ct23/978802/0': { front: [-0.00, -1.00], h: 9.6, shape: 'flat', kind: 'apts', wall: W.block, rc: '#595e68' }, // 1969 apartments / apartments, concrete, CT flat 9.6; Caya Avenue 25 m
  // Prospect Ave south: shops between Mozart St and Levesque Ave
  'ct23/978808/0': { front: [0.03, -1.00], h: 4.7, shape: 'flat', kind: 'office', wall: W.block, rc: '#4d515d' }, // 1966 office / commercial, concrete, CT flat 4.7; Mozart Street 18 m
  'w918083814': { front: [-0.03, 1.00], h: 5.1, shape: 'gabled', eave: 3.6, kind: 'shed', wall: W.vinyl, rc: '#4c525d' }, // 1919 industrial / commercial, vinyl_aluminum, CT gabled 5.1 eave 3.6; Mozart Street 19 m (ct23/978810/0)
  'w918083873': { front: [0.03, 1.00], h: 9.5, shape: 'hipped', eave: 6.7, kind: 'shop', wall: W.clap, rc: '#6c6368' }, // 1896 other / commercial, wood, CT hipped 9.5 eave 6.7; Westphal Street 21 m (ct23/978780/0)
  'ct23/978778/0': { front: [-0.00, 1.00], h: 4.9, shape: 'gabled', eave: 3.5, kind: 'shop', wall: W.block, rc: '#53545d' }, // 2007 commercial / commercial, concrete, CT gabled 4.9 eave 3.5; Westphal Street 43 m
  'ct23/978842/0': { front: [0.08, 1.00], h: 4.8, shape: 'flat', kind: 'shop', wall: R3.brickOrange, rc: '#5e5e67' }, // 1954 commercial / commercial, concrete, CT mixed 4.8; Levesque Avenue 31 m. Street View Jul 2024: a brick shop with red awnings
  // Caya Ave: the 1895 exempt building
  'w918083947': { front: [0.00, 1.00], h: 7.9, shape: 'hipped', eave: 5.6, kind: 'office', wall: W.vinyl, rc: '#716e73' }, // 1895 other / exempt_public, vinyl_aluminum, CT hipped 7.9 eave 3.5; Caya Avenue 20 m (ct23/978914/0)
  // Oakwood Ave south of Park Rd: an exempt building, a shop and an apartment house
  'ct23/978995/0': { front: [1.00, -0.06], h: 5.8, shape: 'gabled', eave: 3.7, kind: 'shop', wall: W.block, rc: '#7d8188' }, // 1972 other / commercial, concrete, CT gabled 5.8 eave 3.7; Oakwood Avenue 38 m
  'ct23/979488/0': { front: [0.01, -1.00], h: 8.0, shape: 'hipped', eave: 6.3, kind: 'apts', wall: W.vinyl, rc: '#76787e' }, // 1925 apartments / commercial, vinyl_aluminum, CT hipped 8.0 eave 6.3; Saint James Street 18 m
  'ct23/978031/0': { front: [-1.00, 0.07], h: 7.0, shape: 'hipped', eave: 3.1, kind: 'office', wall: W.block, rc: '#888b90' }, // 1964 other / exempt_public, concrete, CT hipped 7.0 eave 3.1; Oakwood Avenue 126 m
  // New Park Ave by Flatbush Ave: A & S Auto and its neighbours
  'ct23/980433/0': { front: [-0.88, -0.47], h: 8.8, shape: 'gabled', eave: 4.3, kind: 'shop', wall: W.vinyl, rc: '#5b606b' }, // 2003 commercial / commercial, vinyl_aluminum, CT gabled 8.8 eave 4.3; New Park Avenue 33 m
  'ct23/980418/0': { front: [0.88, 0.47], h: 5.0, shape: 'flat', kind: 'shed', wall: W.brick, rc: '#404554' }, // 1948 industrial / commercial, brick, CT flat 5.0; New Park Avenue 36 m
  'w918094911': { front: [-0.49, 0.87], h: 8.7, shape: 'hipped', eave: 6.2, kind: 'apts', wall: W.vinyl, rc: '#584f58' }, // 1940 apartments / commercial, vinyl_aluminum, CT hipped 8.7 eave 6.2; Foley Street 18 m (ct23/980171/0)
  'w918094787': { front: [0.88, 0.47], h: 5.4, shape: 'flat', kind: 'garage', wall: W.block, rc: '#e6e5e5', sign: 'A & S AUTO' }, // 2008 commercial / commercial, concrete, CT flat 5.4; New Park Avenue 36 m (ct23/980421/0). A & S Auto (OSM / CAMA), sign board a guess
  // 526 / 528 New Park Ave
  'w186226051': { front: [-0.86, -0.51], h: 4.5, shape: 'flat', kind: 'shop', wall: W.block, rc: '#525665' }, // 1940 other / commercial, concrete, CT flat 4.5; New Park Avenue 23 m (ct23/988449/0)
  'ct23/980342/0': { front: [0.85, 0.53], h: 5.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#5b616f' }, // 1945 industrial / commercial, concrete, CT flat 5.5; CTfastrak Busway 16 m
  // New Park Ave strip, 554-611
  'ct23/728634/0': { front: [0.90, 0.43], h: 3.8, shape: 'flat', kind: 'shop', wall: W.block, rc: '#a59997' }, // 1955 commercial / commercial, concrete, CT flat 3.8; New Park Avenue 41 m
  'ct23/728635/0': { front: [0.90, 0.43], h: 4.8, shape: 'flat', kind: 'shop', wall: W.block, rc: '#676c78' }, // 1947 commercial / commercial, concrete, CT flat 4.8; New Park Avenue 38 m
  'w918364964': { front: [-0.90, -0.43], h: 6.7, shape: 'gabled', eave: 4.4, kind: 'shop', wall: W.block, rc: '#69717e' }, // 1948 commercial / commercial, concrete, CT gabled 6.7 eave 4.4; New Park Avenue 20 m (ct23/728636/0)
  'ct23/728637/0': { front: [-0.90, -0.43], h: 5.7, shape: 'gabled', eave: 2.6, kind: 'shop', wall: W.block, rc: '#717884' }, // 1948 commercial / commercial, concrete, CT gabled 5.7 eave 2.6; New Park Avenue 23 m
  'ct23/981624/0': { front: [-0.90, -0.43], h: 4.8, shape: 'flat', kind: 'shop', wall: W.block, rc: '#f0f1f3' }, // 1957 commercial / commercial, concrete, CT flat 4.8; New Park Avenue 27 m
  'ct23/981723/0': { front: [0.86, 0.51], h: 5.6, shape: 'flat', kind: 'shed', wall: W.block, rc: '#adaeb6' }, // 1950 industrial / commercial, concrete, CT flat 5.6; CTfastrak Busway 36 m
  'w186184626': { front: [0.90, 0.44], h: 4.8, shape: 'flat', kind: 'shop', wall: W.block, rc: '#555b6b' }, // 1944 commercial / commercial, concrete, CT flat 4.8; New Park Avenue 26 m (ct23/856422/0)
  'ct23/728623/0': { front: [0.90, 0.43], h: 9.2, shape: 'flat', kind: 'office', wall: W.block, rc: '#5c657e' }, // 1949 commercial / commercial, concrete, CT flat 9.2; New Park Avenue 94 m
  'ct23/728594/0': { front: [0.90, 0.43], h: 6.5, shape: 'flat', kind: 'shop', wall: W.block, rc: '#92898a' }, // 1949 commercial / commercial, concrete, CT flat 6.5; New Park Avenue 28 m
  'ct23/728624/0': { front: [0.90, 0.43], h: 7.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#887c7d' }, // 1947 industrial / commercial, concrete, CT flat 7.5; New Park Avenue 33 m
  'ct23/980555/0': { front: [0.86, 0.51], h: 4.9, shape: 'flat', kind: 'shop', wall: W.block, rc: '#585e6c' }, // 1955 commercial / commercial, concrete, CT flat 4.9; New Park Avenue 39 m
  'ct23/988416/0': { front: [0.86, 0.51], h: 7.1, shape: 'flat', kind: 'office', wall: W.block, rc: '#696d79' }, // 1946 office / commercial, concrete, CT flat 7.1; New Park Avenue 31 m
  'ct23/980563/0': { front: [0.04, -1.00], h: 4.7, shape: 'flat', kind: 'shop', wall: W.brick, rc: '#565967' }, // 1947 commercial / commercial, brick, CT flat 4.7; Talcott Road 21 m
  'ct23/980570/0': { front: [-0.86, -0.52], h: 6.8, shape: 'flat', kind: 'office', wall: W.block, rc: '#aca19e' }, // 1987 office / commercial, concrete, CT flat 6.8; New Park Avenue 36 m
  'ct23/988417/0': { front: [-0.86, -0.51], h: 4.7, shape: 'flat', kind: 'shop', wall: W.block, rc: '#5c6271' }, // 1958 commercial / commercial, concrete, CT flat 4.7; New Park Avenue 30 m
  'ct23/980490/0': { front: [0.87, 0.49], h: 9.3, shape: 'flat', kind: 'shed', wall: W.block, rc: '#4d5160' }, // 1958 industrial / commercial, concrete, CT flat 9.3; CTfastrak Busway 47 m
  'ct23/980566/0': { front: [0.87, 0.49], h: 5.3, shape: 'flat', kind: 'shed', wall: W.block, rc: '#5d6372' }, // 1929 industrial / commercial, concrete, CT flat 5.3; CTfastrak Busway 29 m
  'ct23/988421/0': { front: [0.87, 0.49], h: 4.6, shape: 'flat', kind: 'shed', wall: W.block, rc: '#575c6c' }, // 1929 industrial / commercial, concrete, CT flat 4.6; CTfastrak Busway 13 m
  'ct23/981625/0': { front: [0.86, 0.51], h: 4.6, shape: 'flat', kind: 'shed', wall: W.brick, rc: '#867d7e' }, // 1948 industrial / industrial, brick, CT flat 4.6; CTfastrak Busway 36 m
  // Self-storage business park, 580 New Park Ave
  'ct23/980549/0': { front: [-0.90, -0.43], h: 5.8, shape: 'flat', kind: 'office', wall: '#ddd6c4', rc: '#c6c6ca', doors: '#2a48a8' }, // 2006 industrial / commercial, metal_glass, CT flat 5.8; New Park Avenue 31 m. Street View Jul 2024: beige self-storage blocks with blue roll-up doors
  'ct23/980547/0': { front: [0.86, 0.51], h: 2.9, shape: 'flat', kind: 'office', wall: '#ddd6c4', rc: '#c3c4c9', doors: '#2a48a8' }, // 2006 industrial / commercial, metal_glass, CT flat 2.9; CTfastrak Busway 42 m. Street View Jul 2024: beige self-storage blocks with blue roll-up doors
  'ct23/980548/0': { front: [0.86, 0.51], h: 2.9, shape: 'flat', kind: 'office', wall: '#ddd6c4', rc: '#b0b0b5', doors: '#2a48a8' }, // 2006 industrial / commercial, metal_glass, CT flat 2.9; CTfastrak Busway 18 m. Street View Jul 2024: beige self-storage blocks with blue roll-up doors
  'ct23/980567/0': { front: [0.87, 0.49], h: 3.0, shape: 'flat', kind: 'office', wall: '#ddd6c4', rc: '#adafb4', doors: '#2a48a8' }, // 2006 industrial / commercial, metal_glass, CT flat 3.0; CTfastrak Busway 27 m. Street View Jul 2024: beige self-storage blocks with blue roll-up doors
  'w186185026': { front: [0.87, 0.49], h: 3.0, shape: 'flat', kind: 'office', wall: '#ddd6c4', rc: '#b1b3b9', doors: '#2a48a8' }, // 2006 industrial / commercial, metal_glass, CT flat 3.0; CTfastrak Busway 12 m (ct23/980568/0). Street View Jul 2024: beige self-storage blocks with blue roll-up doors
  // The 635 New Park Ave plant: Play It Again Sports, Oxford Caster
  'ct23/856384/0': { front: [0.68, -0.73], h: 5.6, shape: 'flat', kind: 'shed', wall: W.block, rc: '#bcb6b4' }, // 1955 industrial / industrial, concrete, CT flat 5.6; Chelton Avenue 148 m
  'ct23/856376/0': { front: [0.45, -0.89], h: 6.0, shape: 'flat', kind: 'shed', wall: W.block, rc: '#bdb8b5' }, // 1955 industrial / industrial, concrete, CT flat 6.0; Chelton Avenue 142 m
  'ct23/730318/0': { front: [0.91, 0.41], h: 6.0, shape: 'flat', kind: 'shed', wall: W.block, rc: '#494e5e' }, // 1955 industrial / industrial, concrete, CT flat 6.0; New Park Avenue 139 m
  'ct23/729399/0': { front: [-0.46, 0.89], h: 5.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#5a5e6a' }, // 1955 industrial / industrial, concrete, CT flat 5.5; New Britain Avenue 149 m
  'ct23/730231/0': { front: [-0.45, 0.89], h: 5.4, shape: 'flat', kind: 'shop', wall: W.block, rc: '#4b5060', sign: 'PLAY IT AGAIN SPORTS' }, // 1955 industrial / industrial, concrete, CT flat 5.4; New Britain Avenue 136 m. Play It Again Sports (OSM); front and sign board a guess
  // Small shops 631-643 New Park Ave by GastroPark
  'ct23/730234/0': { front: [0.91, 0.41], h: 2.8, shape: 'flat', kind: 'garage', wall: W.block, rc: '#afa5a7' }, // ? ? / commercial, ?, CT flat 2.8; New Park Avenue 98 m
  'ct23/730232/0': { front: [0.91, 0.41], h: 4.2, shape: 'flat', kind: 'garage', wall: W.block, rc: '#484e5e' }, // 1937 commercial / commercial, concrete, CT flat 4.2; New Park Avenue 77 m
  'ct23/729666/0': { front: [0.90, 0.45], h: 3.0, shape: 'flat', kind: 'garage', wall: W.block, rc: '#d3d3d6' }, // ? ? / commercial, ?, CT flat 3.0; New Park Avenue 123 m
  'w918364542': { front: [0.90, 0.45], h: 9.9, shape: 'gabled', eave: 4.1, kind: 'shop', wall: '#6f7f8f', rc: '#5a5e6a', roofCol: '#c8302a' }, // 1913 other / commercial, vinyl_aluminum, CT gabled 9.9 eave 4.1; New Park Avenue 33 m (ct23/729475/0). Street View Jul 2024: blue-grey siding under a red gable roof (a smoke shop in 2024)
  // 47 Chelton Ave: self storage (CAMA office, 2008)
  'ct23/728617/0': { front: [1.00, 0.01], h: 3.0, shape: 'flat', kind: 'office', wall: '#d8d2bf', rc: '#d0d4d9', doors: '#9aa0a4' }, // 2008 office / commercial, metal_glass, CT flat 3.0; Chelton Avenue 46 m
  'ct23/728618/0': { front: [1.00, 0.01], h: 5.8, shape: 'flat', kind: 'office', wall: '#d8d2bf', rc: '#bcbfc5', doors: '#9aa0a4', name: 'LIFE STORAGE', nameH: 0.8, nameCol: '#1f4f9c', nameY: 4.0 }, // 2008 office / commercial, metal_glass, CT flat 5.8; Chelton Avenue 22 m. Street View Jul 2024: beige ribbed metal, roll-up doors, Life Storage in blue
  // Trout Brook  B  Industrial plant, 1 Charter Oak Blvd (1942, 21,600 m2; + ct23/730233/
  'ct23/730233/0': { front: [-0.91, -0.41], h: 4.8, shape: 'flat', kind: 'shed', wall: W.brick, rc: '#beb3b3' }, // 1942 industrial / industrial, brick, CT flat 4.8; Charter Oak Boulevard 159 m
  'ct23/856374/0': { front: [-1.00, -0.06], h: 5.7, shape: 'flat', kind: 'shed', wall: W.brick, rc: '#42495a' }, // 1942 industrial / industrial, brick, CT flat 5.7; Charter Oak Boulevard 181 m
  // Industrial blocks between New Park Ave, Oakwood Ave, Vanderbilt Ave and Andover Dr
  'ct23/988422/0': { front: [-0.96, 0.28], h: 5.4, shape: 'flat', kind: 'shed', wall: '#a9b8a8', rc: '#f3f2f3' }, // 1954 industrial / industrial, concrete, CT flat 5.4; Vanderbilt Avenue 41 m. Street View Jul 2024: pale green panels under a white fascia
  'ct23/988445/0': { front: [-0.85, -0.53], h: 6.4, shape: 'flat', kind: 'shed', wall: W.block, rc: '#eaecef' }, // 1972 industrial / industrial, concrete, CT flat 6.4; CTfastrak Busway 75 m
  'ct23/988409/0': { front: [-0.86, -0.51], h: 4.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#6b6d78' }, // 1949 industrial / industrial, concrete, CT flat 4.5; CTfastrak Busway 77 m
  'ct23/988451/0': { front: [-0.86, -0.51], h: 5.2, shape: 'flat', kind: 'shed', wall: W.block, rc: '#887f80' }, // 1963 industrial / industrial, concrete, CT flat 5.2; CTfastrak Busway 90 m
  'ct23/981626/0': { front: [-0.29, -0.96], h: 5.1, shape: 'flat', kind: 'shed', wall: W.block, rc: '#fafafa' }, // 1972 industrial / industrial, concrete, CT flat 5.1; Andover Drive 31 m
  'ct23/980545/0': { front: [-0.29, -0.96], h: 7.6, shape: 'flat', kind: 'office', wall: W.vinyl, rc: '#a4a5a9' }, // 1940 office / industrial, vinyl_aluminum, CT flat 7.6; Andover Drive 53 m
  'ct23/981630/0': { front: [0.16, 0.99], h: 8.8, shape: 'hipped', eave: 6.1, kind: 'apts', wall: W.block, rc: '#a9acb2' }, // ? ? / condo, ?, CT hipped 8.8 eave 6.1; Andover Drive 95 m
  'ct23/980341/0': { front: [0.29, 0.96], h: 4.2, shape: 'flat', kind: 'shed', wall: W.block, rc: '#5c5966' }, // ? ? / industrial, ?, CT flat 4.2; Andover Drive 96 m
  'ct23/980372/0': { front: [-0.02, 1.00], h: 9.0, shape: 'gabled', eave: 6.5, kind: 'shed', wall: W.block, rc: '#6e717a' }, // 1969 industrial / industrial, concrete, CT gabled 9.0 eave 6.5; Andover Drive 66 m
  'ct23/980375/0': { front: [-0.02, 1.00], h: 2.9, shape: 'flat', kind: 'shed', wall: W.block, rc: '#887c7d' }, // ? ? / industrial, ?, CT flat 2.9; Andover Drive 180 m
  'ct23/980376/0': { front: [-0.02, 1.00], h: 4.8, shape: 'flat', kind: 'shed', wall: W.block, rc: '#5b606f' }, // 1972 industrial / industrial, concrete, CT flat 4.8; Andover Drive 26 m
  'ct23/980420/0': { front: [-0.86, -0.50], h: 6.1, shape: 'flat', kind: 'shed', wall: W.block, rc: '#545a69' }, // 1952 industrial / industrial, concrete, CT flat 6.1; CTfastrak Busway 102 m
  'ct23/980459/0': { front: [0.86, 0.51], h: 6.4, shape: 'flat', kind: 'apts', wall: W.block, rc: '#e0dad8' }, // 1996 commercial / condo, ?, CT flat 6.4; New Park Avenue 34 m
  'ct23/980461/0': { front: [0.28, 0.96], h: 5.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#fcfdfd' }, // 1972 industrial / industrial, concrete, CT flat 5.5; Tolles Street 61 m
  'ct23/980464/0': { front: [0.96, -0.28], h: 5.7, shape: 'flat', kind: 'shed', wall: W.block, rc: '#616776' }, // 1900 industrial / industrial, concrete, CT flat 5.7; Vanderbilt Avenue 36 m
  'ct23/980465/0': { front: [-0.27, -0.96], h: 6.7, shape: 'flat', kind: 'shed', wall: W.block, rc: '#fbfcfc' }, // 1964 industrial / industrial, concrete, CT flat 6.7; Tolles Street 39 m
  'w186240467': { front: [-0.96, 0.28], h: 5.9, shape: 'flat', kind: 'shed', wall: W.block, rc: '#4b4f5e' }, // 1988 industrial / industrial, concrete, CT flat 5.9; Vanderbilt Avenue 28 m (ct23/980468/0)
  'ct23/980471/0': { front: [-0.96, 0.28], h: 8.1, shape: 'flat', kind: 'office', wall: W.brick, rc: '#767c86' }, // 1940 office / industrial, brick, CT flat 8.1; Oakwood Avenue 47 m
  'w918094956': { front: [0.96, -0.28], h: 8.2, shape: 'gabled', eave: 6.1, kind: 'office', wall: W.stone, rc: '#606673' }, // 2008 office / industrial, stone, CT gabled 8.2 eave 6.1; Reed Avenue 27 m (ct23/980472/0)
  'ct23/980474/0': { front: [0.96, -0.28], h: 6.1, shape: 'gabled', eave: 4.2, kind: 'shed', wall: W.metal, rc: '#9499a2' }, // 1997 industrial / industrial, metal_glass, CT gabled 6.1 eave 4.2; Reed Avenue 23 m
  'ct23/980483/0': { front: [-0.96, 0.28], h: 4.2, shape: 'flat', kind: 'shed', wall: W.block, rc: '#a59996' }, // 1953 commercial / industrial, concrete, CT flat 4.2; Oakwood Avenue 26 m
  'ct23/980484/0': { front: [-0.96, 0.28], h: 4.9, shape: 'flat', kind: 'shed', wall: W.block, rc: '#515565' }, // 1947 other / industrial, concrete, CT mixed 4.9; Oakwood Avenue 28 m
  'ct23/980486/0': { front: [-0.96, 0.28], h: 5.0, shape: 'flat', kind: 'shed', wall: W.block, rc: '#4d5261' }, // 1951 industrial / industrial, concrete, CT flat 5.0; Oakwood Avenue 28 m
  'ct23/980487/0': { front: [-0.96, 0.28], h: 5.8, shape: 'flat', kind: 'shed', wall: W.block, rc: '#535869' }, // 1951 industrial / industrial, concrete, CT flat 5.8; Oakwood Avenue 30 m
  'w186245308': { front: [0.96, -0.28], h: 6.3, shape: 'hipped', eave: 5.1, kind: 'shed', wall: W.block, rc: '#b7b9c0' }, // 1986 industrial / industrial, concrete, CT hipped 6.3 eave 4.7; Oakwood Avenue 88 m (ct23/980492/0)
  'ct23/980546/0': { front: [0.96, -0.28], h: 9.2, shape: 'hipped', eave: 5.6, kind: 'shed', wall: W.block, rc: '#b2b5bc' }, // 1986 industrial / industrial, concrete, CT hipped 9.2 eave 4.7; Oakwood Avenue 51 m
  'ct23/980550/0': { front: [0.96, -0.28], h: 5.0, shape: 'gabled', eave: 3.3, kind: 'shed', wall: W.clap, rc: '#bec2c7' }, // 1955 industrial / industrial, wood, CT gabled 5.0 eave 3.3; Oakwood Avenue 12 m
  'ct23/980552/0': { front: [-0.96, 0.28], h: 4.7, shape: 'flat', kind: 'shed', wall: W.metal, rc: '#bcbdc2' }, // 1998 industrial / industrial, metal_glass, CT flat 4.7; Reed Avenue 49 m
  'ct23/980553/0': { front: [-0.96, 0.28], h: 5.8, shape: 'flat', kind: 'office', wall: W.block, rc: '#9f9493' }, // 1967 office / industrial, concrete, CT flat 5.8; Reed Avenue 48 m
  'ct23/980557/0': { front: [-0.96, 0.29], h: 6.5, shape: 'gabled', eave: 4.0, kind: 'office', wall: W.block, rc: '#59505d' }, // 1986 office / industrial, concrete, CT gabled 6.5 eave 4.0; Vanderbilt Avenue 31 m
  'ct23/980561/0': { front: [0.85, 0.53], h: 5.6, shape: 'flat', kind: 'shed', wall: W.block, rc: '#434a5b' }, // 1940 commercial / industrial, concrete, CT flat 5.6; CTfastrak Busway 21 m
  'ct23/980564/0': { front: [0.96, -0.28], h: 7.7, shape: 'flat', kind: 'office', wall: W.block, rc: '#967a7e' }, // 1950 office / industrial, concrete, CT flat 7.7; Oakwood Avenue 70 m
  'w918094843': { front: [0.96, -0.28], h: 10.4, shape: 'gabled', eave: 7.6, kind: 'shed', wall: W.block, rc: '#9f9e9f' }, // ? ? / industrial, ?, CT gabled 10.4 eave 7.6; Oakwood Avenue 23 m (ct23/980565/0)
  'ct23/980571/0': { front: [0.96, -0.28], h: 7.5, shape: 'flat', kind: 'shed', wall: W.metal, rc: '#dfe1e5' }, // 1977 commercial / industrial, metal_glass, CT flat 7.5; Oakwood Avenue 37 m
  'w186241403': { front: [0.96, -0.28], h: 6.4, shape: 'flat', kind: 'office', wall: W.block, rc: '#757780' }, // 1950 office / industrial, concrete, CT mixed 6.4; Oakwood Avenue 14 m (ct23/980572/0)
  'ct23/980576/0': { front: [-0.96, 0.28], h: 6.6, shape: 'flat', kind: 'shed', wall: W.metal, rc: '#454a5b' }, // 1968 industrial / industrial, metal_glass, CT flat 6.6; Reed Avenue 25 m
  'ct23/980577/0': { front: [-0.96, 0.28], h: 6.2, shape: 'flat', kind: 'office', wall: W.vinyl, rc: '#868790' }, // 1940 office / industrial, vinyl_aluminum, CT flat 6.2; Reed Avenue 34 m
  'ct23/981627/0': { front: [-0.96, 0.28], h: 4.3, shape: 'flat', kind: 'shed', wall: W.block, rc: '#c9c5c7' }, // ? ? / industrial, ?, CT flat 4.3; Reed Avenue 40 m
  'ct23/981629/0': { front: [-0.96, 0.28], h: 4.1, shape: 'flat', kind: 'office', wall: W.block, rc: '#bfc9d4' }, // 1967 office / industrial, concrete, CT flat 4.1; Reed Avenue 21 m
  'w186228385': { front: [0.32, 0.95], h: 5.2, shape: 'flat', kind: 'shed', wall: W.block, rc: '#555867' }, // 1972 industrial / industrial, concrete, CT flat 5.2; Andover Drive 49 m (ct23/981631/0)
  'ct23/981635/0': { front: [-0.96, 0.28], h: 6.6, shape: 'flat', kind: 'shed', wall: W.stucco, rc: '#5b5f6d' }, // 1965 industrial / industrial, stucco, CT flat 6.6; Reed Avenue 56 m
  'w186226054': { front: [-0.86, -0.52], h: 5.6, shape: 'flat', kind: 'shed', wall: W.block, rc: '#9c9190' }, // 1940 commercial / industrial, concrete, CT flat 5.6; New Park Avenue 34 m (ct23/981722/0)
  'ct23/981728/0': { front: [-0.02, 1.00], h: 6.6, shape: 'flat', kind: 'shed', wall: W.block, rc: '#595a68' }, // 1969 industrial / industrial, concrete, CT mixed 6.6; Andover Drive 98 m
  'w186228366': { front: [0.29, 0.96], h: 5.2, shape: 'flat', kind: 'shed', wall: W.block, rc: '#5a5e6c' }, // 1972 industrial / industrial, concrete, CT flat 5.2; Andover Drive 25 m (ct23/981734/0)
  'ct23/988412/0': { front: [-0.02, 1.00], h: 3.9, shape: 'flat', kind: 'shed', wall: W.block, rc: '#645f68' }, // ? ? / industrial, ?, CT flat 3.9; Andover Drive 145 m
  'ct23/988414/0': { front: [-0.96, 0.28], h: 5.1, shape: 'flat', kind: 'shed', wall: W.block, rc: '#555a6a' }, // 1960 other / industrial, concrete, CT flat 5.1; Oakwood Avenue 32 m
  'ct23/988415/0': { front: [0.96, -0.28], h: 8.2, shape: 'flat', kind: 'shed', wall: W.block, rc: '#8d8282' }, // 1951 other / industrial, concrete, CT flat 8.2; Vanderbilt Avenue 42 m
  'w186241402': { front: [0.96, -0.28], h: 8.8, shape: 'flat', kind: 'shed', wall: W.metal, rc: '#595c67' }, // 1977 commercial / industrial, metal_glass, CT flat 8.8; Oakwood Avenue 36 m (ct23/988418/0)
  'ct23/988450/0': { front: [-0.86, -0.51], h: 6.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#887d7a' }, // 1963 industrial / industrial, concrete, CT flat 6.5; CTfastrak Busway 161 m
  // Flatbush Ave / Oakwood Ave: offices, the veterinary center, 690 and 877 Flatbush
  'ct23/980371/0': { front: [-0.10, 1.00], h: 7.7, shape: 'flat', kind: 'office', wall: W.block, rc: '#5c606c' }, // 1972 office / commercial, concrete, CT flat 7.7; Darcy Street 41 m
  'ct23/988410/0': { front: [-0.99, 0.15], h: 5.0, shape: 'gabled', eave: 3.8, kind: 'shop', wall: W.brick, rc: '#585d6a' }, // 1925 other / commercial, brick, CT gabled 5.0 eave 2.9; Oakwood Avenue 31 m
  'ct23/729036/0': { front: [0.06, -1.00], h: 4.3, shape: 'hipped', eave: 3.3, kind: 'office', wall: W.block, rc: '#6f6e72' }, // 1955 civic / exempt_public, concrete, CT hipped 4.3 eave 3.3; Flatbush Avenue 18 m
  'ct23/980354/0': { front: [0.07, -1.00], h: 4.1, shape: 'flat', kind: 'office', wall: R3.brickDeep, rc: '#434857', name: 'CONNECTICUT VETERINARY CENTER', nameH: 0.3, nameCol: '#1f3f6f', nameY: 3.62 }, // 1972 office / commercial, concrete, CT flat 4.1; Flatbush Avenue 23 m. Street View Sep 2024: one-storey brick, the name on the corner
  // 610 South Quaker Lane (1951 commercial)
  'ct23/728976/0': { front: [0.09, -1.00], h: 5.7, shape: 'flat', kind: 'shop', wall: R3.brickDeep, rc: '#5a5d6a' }, // 1951 commercial / commercial, concrete, CT flat 5.7; Hampton Avenue 22 m. Street View Sep 2024: brick with a stucco sign band
};

export default function rest3Fill(ctx) {
  const K = makeR3(ctx), b = ctx.building, o = FILL[b.id] ?? FILL[b.ct?.id];
  if (!o) throw new Error(`no fill row for ${b.id}`);
  const seed = Math.round(Math.abs(K.ring[0][0] * 7 + K.ring[0][1])) % 97 + 1;
  K.fill(K.ring, { ...o, roof: o.rc, roofCol: o.roofCol ?? o.rc, seed, rtu: o.kind === 'apts' || o.shape !== 'flat' ? 0 : 1 });
  return K.mesh();
}
