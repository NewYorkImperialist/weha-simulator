// landmarks/town-troutbrook-farmington.js: the two gas stations on Farmington Ave just east of Trout Brook Dr.
// Inside the Center bbox: keyed by Center OSM ids, rings in the Center frame on both routes; positions below are
// Center metres through K.anchor() (the ring's bbox centre in Center metres).
//
// Sources: data/weha.json footprints; CT 2D footprints 2023 + CT 3D Buildings 2023 (heights); CT CAMA (year, use,
// walls; parcels 905 and 898 Farmington Ave); the Shell brand at 905 from public station listings (GasBuddy) and the
// town assessor (Alliance Energy). The 898 station (Go West Hartford Inc., CAMA "Gas w/ Conv Store", 2023) was a
// Sunoco before its 2021 sale; its current brand is unconfirmed, so it is drawn unbranded.
import { makeTB, TB } from './town-troutbrook-kit.js';

const FARM_N = [-0.299, -0.954], FARM_S = [0.299, 0.954];   // out of the south / north side towards Farmington Ave

// w184019178: Shell, 905 Farmington Ave (SE corner of Trout Brook Dr): 1988 one-storey precast-panel convenience
// store (CT 3D flat, 5.6 m over the lot; store parapet ~5) with the pump canopy west of it. The canopy has no Center
// footprint; its outline is the west part of the CT 2023 footprint (ct23/727736/0), which wraps store and canopy.
// Guesses: canopy height 5.8 m and its exact extent, the island count, the pylon's place, the store's window layout.
export function shell905(ctx) {
  const K = makeTB(ctx), W = K.anchor([376.55, -151.95]);
  K.store(K.ring, { h: 4.5, front: FARM_N, parapet: 5.1, wall: '#ebe7df', trim: TB.shellRed, cap: TB.membrane, shop: 2.9, bay: 2.2, minFront: 5, sideShop: true,
    rtu: 2, seed: 9, signY: 3.4, signH: 1.1, backCol: '#dcd6cb',
    signs: e => [[0.5, 'SHELL', TB.shellYellow, TB.shellRed, Math.min(4.8, e.len - 1)]] });
  // canopy: frame from the CT outline's north-east corner, t west along Farmington Ave, s south
  const F = K.axes(W(371.0, -162.0), [-23.4, 7.3]);
  const r = K.rect(F, 5.0, 23.8, 0.6, 10.0);
  const { posts, islands } = K.islandsAlong(F, 8.6, 20.2, 5.3, 3, 4.6);
  K.canopy(r, 5.8, { fh: 1.0, fascia: TB.shellYellow, stripes: [[TB.shellRed, 0.22]], top: TB.canopyTop, posts, islands });
  for (const e of K.edges(r)) if (K.facing(e, FARM_N) > 0.8) K.text(e, e.len * 0.25, 5.2, 'SHELL', { h: 0.55, col: TB.shellRed, d: 0.08 });
  // the price pylon at the corner of the lot by Farmington Ave
  const [px, pz] = W(344.5, -156.5);
  K.pylon(px, pz, Math.atan2(0.299, 0.954), { w: 2.6, legs: 2.0, frame: '#e8e5df', cap: TB.shellRed,
    panels: [['SHELL', TB.shellYellow, TB.shellRed, 1.2], ['', '#1f1f22', TB.white, 1.3]] });
  return K.mesh();
}

// w1577108388: the gas station at 898 Farmington Ave (north side, across from the Shell): CAMA a 2023 concrete-block
// convenience store (CT 3D 4.5-4.7 m, flat). Drawn unbranded: a white block box with a dark fascia, glass to the
// street, and a modest pump canopy between it and Farmington Ave. Guesses: the canopy (no footprint in either source:
// size, place and height), colours, the sign band left blank.
export function station898(ctx) {
  const K = makeTB(ctx), W = K.anchor([387.15, -218.6]);
  K.store(K.ring, { h: 4.3, front: FARM_S, parapet: 4.9, wall: '#e9e6e0', trim: '#2d3e57', cap: TB.membrane, shop: 2.9, bay: 2.3, minFront: 5, sideShop: true,
    rtu: 1, seed: 13, signY: 3.25, signH: 1.0, backCol: '#d9d4ca',
    signs: e => e.len > 9 ? [[0.5, '', '#2d3e57', TB.white, e.len * 0.7]] : [] });
  // canopy: frame on the store's street wall (t east along it, s towards the street)
  const F = K.axes(W(381.6, -211.0), [14.0, -3.4]);                   // K.axes: s = u turned -90 deg, i.e. north here
  const r = K.rect(F, 1.0, 14.5, -14.0, -5.5);
  const { posts, islands } = K.islandsAlong(F, 4.2, 11.3, -9.75, 2, 4.4);
  K.canopy(r, 5.4, { fh: 0.9, fascia: TB.white, stripes: [['#2d3e57', 0.2]], top: TB.canopyTop, posts, islands });
  return K.mesh();
}
