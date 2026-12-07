// landmarks/town-elmwood2-fill.js: the C-grade Elmwood / New Britain Ave buildings from the 2026-12-07 survey, drawn by
// one parameterised builder (kit sheds()) fed the table below: the Elmwood shop row by Pepe's, the small shops and
// offices along New Britain Ave and South St, the industrial blocks south of the avenue, the apartment blocks, and the
// fringe buildings by the Army Reserve Center and on Mayflower St / Berkshire Rd (town route; ct23 footprints or the
// OSM ways strictly matched to them).
//
// Sources: CT 3D Buildings 2023 (h, roof shape, eave and pitch: eaves below st x 2.8 m on multi-storey buildings are
// CT misreads and are raised to that, h kept); CT CAMA 2026 (year, style, walls, land use, storeys); the record's
// 2023 ortho roof colour; the street the footprint fronts = the nearest named road (its distance in each comment).
// The kind (shop / apts / office / garage / shed) comes from CAMA style and use and whether the front is on a main
// road. No photos used for these: shopfronts, windows, doors, colours and sign boards (all blank) are guesses.
import { makeE2, E2 } from './town-elmwood2-kit.js';

const W = { brick: '#9a5040', vinyl: E2.vinylCream, clap: E2.clapWhite, block: E2.block, stucco: E2.stucco, metal: '#c9ccce' };

export const FILL = {
  // the Elmwood shop row by Pepe's, 1129-1172 New Britain Ave and the side streets off it
  'ct23/732176/0': { front: [-0.99, 0.15], h: 9.8, shape: 'hipped', eave: 7.0, kind: 'apts', wall: W.vinyl, rc: '#8d888b' }, // 1928 apartments / commercial, vinyl_aluminum, CT hipped 9.8 eave 7.0; Cortland Street 20 m
  'ct23/732179/0': { front: [0.15, 0.99], h: 8.9, shape: 'hipped', eave: 5.9, kind: 'office', wall: W.clap, rc: '#595f6d' }, // 1923 other / commercial, wood, CT hipped 8.9 eave 3.9; New Britain Avenue 26 m
  'ct23/732675/0': { front: [0.99, -0.13], h: 10.7, shape: 'gabled', eave: 6.7, kind: 'apts', wall: W.clap, rc: '#494c59' }, // 1923 apartments / commercial, wood, CT gabled 10.7 eave 6.7; Mayflower Street 17 m
  'w919737828': { front: [-1.00, 0.05], h: 5.5, shape: 'gabled', eave: 3.8, kind: 'office', wall: W.brick, rc: '#675d64' }, // 1963 office / commercial, brick, CT gabled 5.5 eave 3.8; Somerset Street 24 m (ct23/732674/0)
  'ct23/732943/0': { front: [0.11, -0.99], h: 9.7, shape: 'gabled', eave: 7.3, kind: 'shop', wall: W.brick, rc: '#333d50' }, // 1929 commercial / commercial, brick, CT gabled 9.7 eave 6.3; New Britain Avenue 22 m
  'ct23/732884/0': { front: [-0.99, 0.16], h: 10.2, shape: 'gabled', eave: 8.7, kind: 'apts', wall: W.vinyl, rc: '#575761' }, // 1920 apartments / commercial, vinyl_aluminum, CT gabled 10.2 eave 3.9; Mayflower Street 26 m
  'ct23/732944/0': { front: [-0.24, -0.97], h: 10.5, shape: 'gabled', eave: 8.7, kind: 'shop', wall: W.vinyl, rc: '#515a69' }, // 1930 apartments / commercial, vinyl_aluminum, CT gabled 10.5 eave 6.6; New Britain Avenue 26 m
  'ct23/732885/0': { front: [0.02, 1.00], h: 4.8, shape: 'flat', kind: 'shop', wall: W.block, rc: '#f5f3f3' }, // 1954 commercial / commercial, concrete, CT flat 4.8; New Britain Avenue 27 m
  'ct23/732616/0': { front: [1.00, -0.03], h: 3.5, shape: 'flat', kind: 'garage', wall: W.block, rc: '#585a6b' }, // 1955 commercial / commercial, concrete, CT flat 3.5; Yale Street 19 m
  'w186070912': { front: [-1.00, 0.01], h: 4.4, shape: 'flat', kind: 'garage', wall: W.block, rc: '#3e4658' }, // 1941 commercial / commercial, concrete, CT flat 4.4; Yale Street 22 m (ct23/732617/0)
  'ct23/732614/0': { front: [-0.15, -0.99], h: 5.0, shape: 'flat', kind: 'shed', wall: W.block, rc: '#a59898' }, // ? ? / commercial, ?, CT flat 5.0; New Britain Avenue 22 m
  'ct23/732613/0': { front: [-0.11, -0.99], h: 6.8, shape: 'gabled', eave: 5.2, kind: 'shop', wall: W.vinyl, rc: '#6f7883' }, // 1953 commercial / commercial, vinyl_aluminum, CT gabled 6.8 eave 5.2; New Britain Avenue 30 m
  'ct23/732620/0': { front: [-1.00, 0.00], h: 5.9, shape: 'hipped', eave: 4.0, kind: 'office', wall: W.brick, rc: '#70737e' }, // 1959 office / commercial, brick, CT hipped 5.9 eave 4.0; Princeton Street 26 m
  'ct23/789545/0': { front: [-0.03, -1.00], h: 4.4, shape: 'flat', kind: 'shop', wall: W.block, rc: '#494e5d' }, // 1953 commercial / commercial, concrete, CT flat 4.4; New Britain Avenue 32 m
  'ct23/789546/0': { front: [0.12, -0.99], h: 6.4, shape: 'gabled', eave: 4.0, kind: 'shop', wall: W.block, rc: '#808a90' }, // 1958 commercial / commercial, concrete, CT gabled 6.4 eave 4.0; New Britain Avenue 35 m
  // 1056 / 1086 / 1088 / 1109 New Britain Ave
  'ct23/729692/0': { front: [-0.46, 0.89], h: 9.3, shape: 'gabled', eave: 5.9, kind: 'office', wall: W.brick, rc: '#6e6c77' }, // 1935 other / commercial, brick, CT gabled 9.3 eave 3.7; New Britain Avenue 71 m
  'w186070460': { front: [-0.94, -0.35], h: 5.3, shape: 'flat', kind: 'garage', wall: W.block, rc: '#d6d8dc' }, // 1940 commercial / commercial, concrete, CT flat 5.3; Grove Street 17 m (ct23/729691/0)
  'ct23/730281/0': { front: [-0.47, 0.88], h: 6.5, shape: 'flat', kind: 'office', wall: W.brick, rc: '#484c5a' }, // 1967 other / exempt_public, brick, CT flat 6.5; New Britain Avenue 72 m
  'ct23/1216786/0': { front: [-0.46, 0.89], h: 8.0, shape: 'flat', kind: 'shed', wall: W.block, rc: '#867271' }, // 1946 commercial / commercial, concrete, CT flat 18.2 (a cell mast beside it: drawn at a two-storey 8.0, a guess); New Britain Avenue 57 m
  // South St shops and the 2021 units at 27 South St
  'w918364132': { front: [0.97, 0.25], h: 5.3, shape: 'flat', kind: 'shop', wall: W.block, rc: '#79595f' }, // 1990 commercial / commercial, concrete, CT flat 5.3; South Street 33 m (ct23/729481/0)
  'ct23/729479/0': { front: [-0.97, -0.26], h: 5.0, shape: 'flat', kind: 'shop', wall: W.block, rc: '#8c8d95' }, // 1947 commercial / commercial, concrete, CT flat 5.0; South Street 23 m
  'ct23/729690/0': { front: [-0.97, -0.25], h: 5.0, shape: 'flat', kind: 'shop', wall: W.block, rc: '#c5c5ca' }, // 1924 commercial / commercial, concrete, CT flat 5.0; South Street 40 m
  'ct23/730282/0': { front: [-0.97, -0.26], h: 5.4, shape: 'gabled', eave: 3.7, kind: 'shop', wall: W.block, rc: '#bdc0c2' }, // 1961 commercial / commercial, concrete, CT gabled 5.4 eave 3.7; South Street 37 m
  'w1037450596': { front: [0.97, 0.26], h: 3.8, shape: 'flat', kind: 'shed', wall: W.metal, rc: '#f6f7f9' }, // 2021 industrial / commercial, metal_glass, CT flat 3.8; South Street 33 m (ct23/729483/0)
  'ct23/729484/0': { front: [0.97, 0.25], h: 3.8, shape: 'flat', kind: 'shed', wall: W.metal, rc: '#f7f8f9' }, // 2021 industrial / commercial, metal_glass, CT flat 3.8; South Street 29 m
  'ct23/856395/0': { front: [0.97, 0.25], h: 4.4, shape: 'flat', kind: 'shed', wall: W.metal, rc: '#f6f7f8' }, // 2021 industrial / commercial, metal_glass, CT flat 4.4; South Street 29 m
  'ct23/729634/0': { front: [0.97, 0.26], h: 4.8, shape: 'flat', kind: 'shed', wall: W.metal, rc: '#f5f7f9' }, // 2021 industrial / commercial, metal_glass, CT flat 4.8; South Street 30 m
  'ct23/729488/0': { front: [-0.97, -0.25], h: 6.6, shape: 'hipped', eave: 4.7, kind: 'shed', wall: W.block, rc: '#7e8188' }, // 1982 industrial / commercial, concrete, CT hipped 6.6 eave 4.7; South Street 41 m
  'w918364259': { front: [-0.97, -0.26], h: 9.6, shape: 'hipped', eave: 7.1, kind: 'office', wall: W.block, rc: '#69707b' }, // 1959 office / commercial, concrete, CT hipped 9.6 eave 7.1; South Street 22 m (ct23/729487/0)
  // industrial blocks: 60 Woodlawn St, 1 Carney Rd, Shield / Custer / Cody / Brook St, Hartford Boiler Repair, Lighthouse
  // Tabernacle, 1031 New Britain Ave's second building, 130 South St and 80 Shield St (exempt)
  'ct23/856413/0': { front: [-0.99, 0.16], h: 8.9, shape: 'flat', kind: 'shed', wall: W.block, rc: '#a09da2' }, // 1937 office / industrial, concrete, CT flat 8.9; Prescott Street 124 m
  'ct23/856416/0': { front: [-0.23, -0.97], h: 12.8, shape: 'gabled', eave: 5.9, kind: 'shed', wall: W.block, rc: '#384052' }, // 1912 industrial / industrial, concrete, CT gabled 12.8 eave 5.9; Carney Road 70 m
  'ct23/729838/0': { front: [-0.08, 1.00], h: 6.4, shape: 'flat', kind: 'shed', wall: W.block, rc: '#dad9d9' }, // 1959 industrial / industrial, concrete, CT flat 6.4; Shield Street 46 m
  'ct23/729830/0': { front: [-0.05, -1.00], h: 6.1, shape: 'flat', kind: 'shed', wall: W.block, rc: '#9e9696' }, // 1967 industrial / industrial, concrete, CT flat 6.1; Shield Street 36 m
  'ct23/981574/0': { front: [-1.00, 0.04], h: 6.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#4c5262' }, // 1982 industrial / industrial, concrete, CT flat 6.5; Custer Street 46 m
  'ct23/988447/0': { front: [0.99, -0.15], h: 7.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#454a5b' }, // 1979 industrial / industrial, concrete, CT flat 7.5; Shield Street 56 m
  'ct23/988437/0': { front: [0.18, 0.98], h: 6.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#5b6171' }, // 1981 industrial / industrial, concrete, CT flat 6.5; Hurlbut Street 36 m
  'w918363247': { front: [1.00, -0.04], h: 4.2, shape: 'flat', kind: 'shed', wall: W.block, rc: '#fbfcfc' }, // 1953 industrial / industrial, concrete, CT flat 4.2; Custer Street 39 m (ct23/981617/0)
  'ct23/730267/0': { front: [1.00, 0.02], h: 5.0, shape: 'flat', kind: 'office', wall: W.block, rc: '#9d9fa1' }, // 1955 other / industrial, concrete, CT flat 5.0; Cody Street 42 m
  'ct23/730009/0': { front: [0.38, -0.93], h: 5.4, shape: 'flat', kind: 'shed', wall: W.block, rc: '#454c5f' }, // 1965 industrial / industrial, concrete, CT flat 5.4; Brook Street 49 m
  'ct23/729896/0': { front: [-0.69, -0.72], h: 9.6, shape: 'flat', kind: 'shed', wall: W.brick, rc: '#595f6d' }, // 1919 industrial / industrial, brick, CT flat 9.6; Brook Street 168 m
  'ct23/981612/0': { front: [-1.00, 0.05], h: 4.7, shape: 'flat', kind: 'shed', wall: W.block, rc: '#4b5162' }, // 1976 industrial / industrial, concrete, CT flat 4.7; Cody Street 38 m
  'ct23/729726/0': { front: [0.31, -0.95], h: 4.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#555c6b' }, // 1955 commercial / industrial, concrete, CT flat 4.5; Southwood Drive 44 m
  'ct23/729486/0': { front: [0.96, 0.27], h: 4.5, shape: 'flat', kind: 'shed', wall: W.block, rc: '#d7d9de' }, // 1920 industrial / commercial, concrete, CT flat 4.5; South Street 69 m
  'ct23/856400/0': { front: [-0.23, 0.97], h: 5.3, shape: 'flat', kind: 'office', wall: W.block, rc: '#444b5b' }, // 1981 other / exempt_public, concrete, CT flat 5.3; Shield Street 32 m
  'w185494122': { front: [0.05, 1.00], h: 11.2, shape: 'gabled', eave: 6.7, kind: 'office', wall: W.block, rc: '#4a5161' }, // 1978 office / exempt_public, concrete, CT gabled 11.2 eave 6.7; Shield Street 34 m (ct23/988441/0)
  // apartment blocks on New Britain Ave, Grove St, Newington Rd, Prescott St, Hillcrest Ave and Steven St
  'ct23/729689/0': { front: [-0.46, 0.89], h: 12.1, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#595c6a' }, // 1967 apartments / apartments, brick, CT flat 12.1; New Britain Avenue 74 m
  'ct23/789480/0': { front: [-1.00, 0.03], h: 8.0, shape: 'gabled', eave: 5.9, kind: 'apts', wall: W.brick, rc: '#625e67' }, // 1978 apartments / apartments, brick, CT gabled 8.0 eave 3.7; Princeton Street 39 m
  'ct23/732682/0': { front: [0.94, 0.35], h: 8.1, shape: 'hipped', eave: 5.9, kind: 'apts', wall: W.brick, rc: '#68636b' }, // 1978 apartments / apartments, brick, CT hipped 8.1 eave 3.7; Grove Street 43 m
  'ct23/729857/0': { front: [0.92, 0.38], h: 15.1, shape: 'hipped', eave: 9.7, kind: 'apts', wall: W.vinyl, rc: '#6f6468' }, // 2015 apartments / apartments, vinyl_aluminum, CT hipped 15.1 eave 9.7; Newington Road 49 m
  'ct23/857558/0': { front: [-0.92, -0.38], h: 9.7, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#464a5a' }, // 1963 apartments / apartments, brick, CT flat 9.7; Newington Road 42 m
  'ct23/729856/0': { front: [0.38, -0.92], h: 9.8, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#928682' }, // 1963 apartments / apartments, brick, CT flat 9.8; Prescott Street 92 m
  'ct23/729876/0': { front: [0.38, -0.92], h: 6.7, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#9e9493' }, // 1968 apartments / apartments, brick, CT flat 6.7; Prescott Street 39 m
  'ct23/981477/0': { front: [0.95, -0.30], h: 8.0, shape: 'gabled', eave: 5.9, kind: 'apts', wall: W.brick, rc: '#79808a' }, // 1972 apartments / apartments, brick, CT gabled 8.0 eave 5.6; Hillcrest Avenue 64 m
  'ct23/981479/0': { front: [1.00, -0.03], h: 8.1, shape: 'hipped', eave: 5.9, kind: 'apts', wall: W.brick, rc: '#8e939a' }, // 1972 apartments / apartments, brick, CT hipped 8.1 eave 5.3; Hillcrest Avenue 30 m
  'ct23/981508/0': { front: [1.00, -0.04], h: 8.6, shape: 'hipped', eave: 5.9, kind: 'apts', wall: W.brick, rc: '#94939a' }, // 1953 apartments / apartments, brick, CT hipped 8.6 eave 5.9; Steven Street 24 m
  'ct23/981553/0': { front: [-1.00, 0.03], h: 8.3, shape: 'hipped', eave: 6.1, kind: 'apts', wall: W.brick, rc: '#747982' }, // 1953 apartments / apartments, brick, CT hipped 8.3 eave 6.1; Hillcrest Avenue 29 m
  'w918365008': { front: [0.99, -0.12], h: 8.1, shape: 'hipped', eave: 5.9, kind: 'apts', wall: W.brick, rc: '#68707a' }, // 1953 apartments / apartments, brick, CT hipped 8.1 eave 5.8; Steven Street 39 m (ct23/981506/0)
  // fringe: Army Reserve Center second building, 902 Quaker Lane South (exempt), 100 Mayflower St, the 2022 apartments
  // on Berkshire Rd
  'ct23/729049/0': { front: [-1.00, -0.06], h: 10.1, shape: 'gabled', eave: 5.9, kind: 'office', wall: W.block, rc: '#7f6769' }, // 1954 other / exempt_public, concrete, CT gabled 10.1 eave 4.6; Quaker Lane South 132 m
  'ct23/730271/0': { front: [0.03, -1.00], h: 9.6, shape: 'hipped', eave: 7.5, kind: 'office', wall: W.brick, rc: '#9496a1' }, // 1865 other / exempt_public, brick, CT hipped 9.6 eave 7.5; Burgoyne Street 19 m
  'ct23/732133/0': { front: [-0.46, 0.89], h: 7.9, shape: 'flat', kind: 'office', wall: W.block, rc: '#424757' }, // 1960 school_civic / commercial, concrete, CT flat 7.9; Mayflower Street 34 m
  'ct23/734565/0': { front: [0.00, 1.00], h: 9.0, shape: 'gabled', eave: 6.5, kind: 'apts', wall: W.vinyl, rc: '#535a67' }, // 2022 apartments / apartments, vinyl_aluminum, CT gabled 9.0 eave 6.5; New Britain Avenue 27 m
  // South Main St apartments inside the Center bbox (Center OSM ids, rings in the Center frame; both routes): the four
  // blocks north of Sedgwick Rd (CAMA comm apts, 1962 / 1968; flat roofs in the ortho), the two hipped blocks on Woodrow
  // St / Sedgwick Rd, and 130 South Main (CAMA exempt utility building, 2000; its 17.9 m record height looks like a mast: drawn at 9 m, a guess)
  w446877763: { front: [1, 0], h: 9.0, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#4a4a50' }, // Center OSM h 9.0
  w446877764: { front: [1, 0], h: 8.7, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#4a4a50' }, // Center OSM h 8.7
  w446878482: { front: [1, 0], h: 9.6, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#4a4a50' }, // Center OSM h 9.6
  w446878496: { front: [1, 0], h: 10.0, shape: 'flat', kind: 'apts', wall: W.brick, rc: '#4a4a50' }, // Center OSM h 10.0
  w446886475: { front: [1, 0], h: 8.5, shape: 'hipped', eave: 6.0, hip: 'ring', kind: 'apts', wall: '#a65a44', rc: '#4f4e55' }, // Woodrow St, Center OSM apartments, hipped, h 8.5
  w446886474: { front: [0, -1], h: 8.3, shape: 'hipped', eave: 6.0, hip: 'ring', kind: 'apts', wall: '#a65a44', rc: '#4f4e55' }, // Sedgwick Rd, Center OSM apartments, hipped, h 8.3
  w919403799: { front: [-1, 0], h: 9.0, shape: 'gabled', eave: 6.0, kind: 'office', wall: W.brick, rc: '#55565c' }, // 130 South Main, utility building
  // 1260 New Britain Ave: an 1840 two-storey house in commercial use (vinyl siding)
  'ct23/732971/0': { front: [0.14, 0.99], h: 9.0, shape: 'gabled', eave: 5.4, kind: 'office', wall: W.vinyl, rc: '#606570' }, // 1840 other / commercial, vinyl_aluminum, CT gabled 9.0 eave 5.4; New Britain Avenue 40 m
  // South Main / New Britain Ave west fringe: the two 1989 three-storey buildings on Chatfield Dr
  // (CAMA commercial, style apartments: likely senior living, a guess); roofs slope in from the outline
  'ct23/789447/0': { front: [0.24, 0.97], h: 13.9, shape: 'hipped', eave: 9.1, hip: 'ring', kind: 'apts', wall: '#d8ccb4', rc: '#8a8687' }, // 1989, 3 storeys, concrete, CT hipped 13.9 eave 4.6 (raised); Elmfield St 65 m
  'ct23/856473/0': { front: [-0.63, -0.78], h: 12.8, shape: 'hipped', eave: 9.1, hip: 'ring', kind: 'apts', wall: '#d8ccb4', rc: '#64656d' }, // 1989, 3 storeys, concrete, CT hipped 12.8 eave 3.8 (raised); New Britain Ave 97 m
};

export default function elmwoodFill(ctx) {
  const K = makeE2(ctx), b = ctx.building, o = FILL[b.id] ?? FILL[b.ct?.id];
  if (!o) throw new Error(`no fill row for ${b.id}`);
  K.sheds(K.ring, { ...o, roof: o.rc, roofCol: o.rc, seed: Math.round(Math.abs(K.ring[0][0] * 7 + K.ring[0][1])) % 97 + 1, rtu: o.kind === 'apts' ? 0 : 1 });
  return K.mesh();
}
