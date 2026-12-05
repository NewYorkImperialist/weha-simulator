// tree-presets.js: the species of West Hartford in late October, as parameters for tree-kit.js branchTree.
// Shapes follow Stanford Simulator's foliage-presets.js (tuned in its treelab) re-cut for New England trees; colours
// are fall colours pulled back from poster-bright toward what a golden-hour photo shows.
//
// Per species: shape parameters (tree-kit.js branchTree), card look (tex, leafSize, aspect, spin, puff),
// leaf = [shade, mid, lit] (the ratios the light model keeps; each tree's own mid comes from `colors`),
// bark = [dark, light], colors = the trees' own leaf colours (sRGB; repeat one to make it more common),
// seed = which skeleton.
export const SPECIES = {
  // sugar and red maples: the round, dense, open-grown crown of street and yard maples. Orange, scarlet, gold.
  maple: {
    seed: 21, height: 11, trunkH: 2.7, trunkR: 0.27, flare: 0.45, lean: 0.03, leader: 0.45,
    limbs: 7, limbAngle: 44, limbLen: 0.42, crownTaper: 0.35, rise: 0.5, droop: 0.12, gnarl: 0.6,
    levels: 2, twigs: 3, twigAngle: 38, twigLen: 0.55, childRad: 0.55, tipRad: 0.3,
    clumpsPerM: 0, clumpR: 1.55, density: 0.66, flatten: 0.15, stretch: 0.15, shell: 0.45, softness: 0.5, radial: 7,
    tex: 'oak', leafSize: 0.95, aspect: 1.15, spin: 0.6, puff: 0.6,
    ks: [0.5, 0.44, 0.5], kl: [1.25, 1.15, 0.95], bark: ['#3a302b', '#7b6d60'],
    colors: ['#c8722f', '#cf8236', '#c05c2c', '#bf8f38', '#c49a40', '#a0442f', '#ab5033', '#8c3a2d', '#c06a2e', '#9d8a3e'],
  },
  // red and white oaks: shorter, thicker trunk, wide crooked limbs, a broad flatter crown. Bronze, russet, olive.
  oak: {
    seed: 7, height: 12.5, trunkH: 3.1, trunkR: 0.38, flare: 0.6, lean: 0.02, leader: 0.35,
    limbs: 6, limbAngle: 58, limbLen: 0.55, crownTaper: 0.3, rise: 0.6, droop: 0.25, gnarl: 1.0,
    levels: 2, twigs: 3, twigAngle: 40, twigLen: 0.55, childRad: 0.52, tipRad: 0.3,
    clumpsPerM: 0, clumpR: 1.75, density: 0.62, flatten: 0.3, stretch: 0.25, shell: 0.55, softness: 0.42, radial: 7,
    tex: 'oak', leafSize: 1.0, aspect: 1.25, spin: 0.35, puff: 0.75,
    ks: [0.5, 0.46, 0.52], kl: [1.3, 1.22, 1.0], bark: ['#342b24', '#6e6152'],
    colors: ['#7a5c34', '#86603a', '#7b4f30', '#6e6a3a', '#8a5634', '#6a5a34', '#7f5a36', '#92663a'],
  },
  // downtown tree-pit trees (Callery pear, small maples): a short trunk, an upright oval. Maroon, orange, a little gold.
  street: {
    seed: 3, height: 7.6, trunkH: 2.3, trunkR: 0.15, flare: 0.3, lean: 0.02, leader: 0.6,
    limbs: 8, limbAngle: 27, limbLen: 0.42, crownTaper: 0.45, rise: 0.5, droop: 0.05, gnarl: 0.4,
    levels: 2, twigs: 2, twigAngle: 32, twigLen: 0.55, childRad: 0.6, tipRad: 0.3,
    clumpsPerM: 0, clumpR: 1.05, density: 0.8, flatten: 0.1, stretch: 0.1, shell: 0.4, softness: 0.55, radial: 6,
    tex: 'oak', leafSize: 0.7, aspect: 1.1, spin: 0.7, puff: 0.6,
    ks: [0.5, 0.44, 0.5], kl: [1.25, 1.15, 0.95], bark: ['#3a3431', '#7b736c'],
    colors: ['#983f34', '#ad5d3a', '#a04a36', '#b8843c', '#8a3a33'],
  },
  // eastern white pine: tall, a clear trunk, level whorls of long limbs carrying flat soft pads, gaps between tiers
  pine: {
    seed: 5, height: 16, trunkH: 3.6, trunkR: 0.34, flare: 0.35, lean: 0.04, leader: 1.0,
    limbs: 15, whorl: 3, limbAngle: 80, limbLen: 0.26, crownTaper: 0.6, rise: 0.4, droop: 0.12, gnarl: 0.7,
    levels: 1, twigs: 0, twigAngle: 30, twigLen: 0.5, childRad: 0.42, tipRad: 0.25,
    clumpsPerM: 0.75, clumpR: 1.25, density: 0.62, flatten: 0.62, stretch: 0.55, shell: 0.5, softness: 0.35, radial: 7,
    tex: 'needle', leafSize: 0.8, aspect: 1.6, spin: 0.25, puff: 0.5,
    ks: [0.5, 0.52, 0.6], kl: [1.45, 1.4, 1.1], bark: ['#382d26', '#6c5747'],
    colors: ['#3e5944', '#46604a', '#3a5242', '#4a6249'],
  },
  // a maple that has dropped most of its leaves: limbs and twigs show, a few small clumps hang on
  sparse: {
    seed: 33, height: 10.5, trunkH: 2.9, trunkR: 0.28, flare: 0.45, lean: 0.04, leader: 0.5,
    limbs: 7, limbAngle: 40, limbLen: 0.44, crownTaper: 0.35, rise: 0.55, droop: 0.1, gnarl: 0.8,
    levels: 2, twigs: 3, twigAngle: 40, twigLen: 0.6, childRad: 0.6, tipRad: 0.25,
    clumpsPerM: 0, clumpR: 1.0, density: 0.3, flatten: 0.2, stretch: 0.1, shell: 0.6, softness: 0.5, radial: 7,
    tex: 'oak', leafSize: 0.75, aspect: 1.1, spin: 0.7, puff: 0.5,
    ks: [0.5, 0.44, 0.5], kl: [1.25, 1.15, 0.95], bark: ['#3b322d', '#807266'],
    colors: ['#c0702f', '#bf8a3c', '#a2482f', '#a8803c'],
  },
  // honey locust: the downtown and parking-lot favourite. A wide vase of slim limbs, fine leaflets, airy, yellow.
  locust: {
    seed: 12, height: 11, trunkH: 2.9, trunkR: 0.24, flare: 0.35, lean: 0.05, leader: 0.3,
    limbs: 5, limbAngle: 40, limbLen: 0.5, crownTaper: 0.3, rise: 0.6, droop: 0.35, gnarl: 0.7,
    levels: 2, twigs: 3, twigAngle: 44, twigLen: 0.6, childRad: 0.55, tipRad: 0.28,
    clumpsPerM: 0, clumpR: 1.3, density: 0.36, flatten: 0.45, stretch: 0.4, shell: 0.6, softness: 0.45, radial: 7,
    tex: 'fine', leafSize: 0.78, aspect: 1.4, spin: 0.4, puff: 0.5,
    ks: [0.6, 0.42, 0.32], kl: [1.24, 1.1, 0.86], bark: ['#2f2823', '#5f5247'],
    colors: ['#bd903a', '#b89640', '#c49c48', '#ae8236', '#bf8a38'],
  },
  // Norway and blue spruce: a dense dark cone to the ground, drooping limbs
  spruce: {
    seed: 9, height: 13, trunkH: 0.9, trunkR: 0.26, flare: 0.3, lean: 0.01, leader: 1.0,
    limbs: 22, limbAngle: 82, limbLen: 0.25, crownTaper: 0.85, rise: 0.1, droop: 0.4, gnarl: 0.3,
    levels: 1, twigs: 0, twigAngle: 30, twigLen: 0.5, childRad: 0.4, tipRad: 0.25,
    clumpsPerM: 1.1, clumpR: 0.95, density: 0.82, flatten: 0.35, stretch: 0.3, shell: 0.45, softness: 0.55, radial: 6,
    tex: 'needle', leafSize: 0.72, aspect: 1.3, spin: 0.5, puff: 0.5,
    ks: [0.5, 0.52, 0.6], kl: [1.45, 1.4, 1.1], bark: ['#33291f', '#5d4b3d'],
    colors: ['#34503f', '#2f4a3d', '#3d5847', '#3f5646'],
  },
};
