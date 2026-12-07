// look.js: THE place to make the campus yours.
//
// Everything visual comes from the one `palette` object below and the two shader chunks after it (two-tone light,
// fog). The defaults are a deliberately neutral "clay model": warm white walls, pale grey roofs, soft green ground,
// light blue sky. They exist so the starter renders; they are not a style. Before you ship, replace them with the
// look your campus's own people describe (see README "Make it yours"): wall and roof colours researched from photos,
// a sky and light that match the mood, maybe a different shade model entirely.
//
// Colours are sRGB hex here; THREE.Color converts them to linear for the shaders, and every material ends with the
// same fog() call so nothing pops out at distance.
import * as THREE from 'three';
import { SHADOW, SHADOW_UNIFORMS } from './shadows.js';

export const palette = {
  // West Hartford Center, late October, golden hour (DESIGN.md). Low sun from the west-southwest, warm amber light,
  // long cool-violet shade, a hazy gold horizon on the sun side.
  // buildings (extruded OSM footprints): warm brick and cream clapboard downtown
  wall: '#c98d6c',        // walls; each building jitters its value a little around this
  wallJitter: 0.07,
  roof: '#6f6a6e',        // flat roofs: tar and gravel
  roofPitched: '#5b5560', // slate and asphalt shingle
  trim: '#efe2c8',        // limestone / painted cornice band
  base: '#a98f78',        // granite base course
  glass: '#4f5a6b',       // window glass (the sky side picks up some sky later)
  // ground paint: grass dried toward olive-gold, leaf litter in parks (water: a deep slate blue; the old pale #7d9aa8
  // read as ice or concrete in the low sun)
  ground: '#a7a564', grass: '#9fa659', park: '#a89c55', wood: '#8a7a45', pitch: '#94a856',
  water: '#4d7a93', path: '#d8c9b0', road: '#8f8a86', steps: '#cdbfa8', paving: '#c9b9a0',
  // trees: maples in orange, red and gold, a few oaks still green-bronze
  crowns: ['#e0862f', '#c9452b', '#e8b33a', '#d76a2a', '#9c8a3c'], conifer: '#4f6a46', trunk: '#5e4a3c',
  // the player
  body: '#f2e6d4', accent: '#3f5f8a',
  // sky and light
  // The sky and the haze are HDR: near the sun they go past 1.0, and post.js blooms them and casts shafts from them.
  skyTop: '#5b7aae', skyMid: '#97a3c6',   // clear zenith, then a blue-lavender band (deeper than milk: stage 1 grade)
  horizon: '#c09fa2', horizonSun: '#f0a058', // dusty rose haze away from the sun, amber haze under it
  sun: '#ffd090',                         // the sun disc, its halo and the light the haze scatters toward you
  sunElevation: 12, sunAzimuth: 248,     // degrees; azimuth from north, clockwise
  sunTint: [1.22, 0.93, 0.64],            // lit = albedo * sunTint: warm amber
  shadeMul: [0.44, 0.45, 0.68],           // shade = albedo * shadeMul: cool violet
  bounce: [0.10, 0.06, 0.03],             // warm light bounced off the ground onto walls
  // distance fog (1/m, squared), height density, height falloff (1/m), max fog. Mostly height fog with a tall falloff: a ray
  // along the street crosses kilometres of thick low air (hazy horizon), a ray from an aerial camera mostly thin air.
  fog: [1 / 3500, 0.00028, 1 / 150, 0.92], // (stage 1: height density 0.00042 -> 0.00028, cap 0.96 -> 0.92: less milk)
  fogDesat: 0.18,
  // building styles (buildings.js picks one per building by hash; repeat an entry to make it more common)
  // houses: painted clapboard colonials and capes, white most common, then cream, pale yellow, grey, sage, slate
  // blue-grey, the odd barn red; asphalt shingle roofs; dark shutters
  houseWalls: ['#e8e3d6', '#e8e3d6', '#e8e3d6', '#e8e3d6', '#e6dcc0', '#dccfa0', '#c2c3bd', '#a3ad8f', '#8b98a3', '#d6c7a8', '#7e4a42'],
  houseRoofs: ['#4a494d', '#3f3d40', '#57504a', '#5d5d62', '#4b4540'],
  shutters: ['#252c27', '#1f2631', '#2a2424', '#34463a'],
  paintTrim: '#f4f0e6',   // white painted trim: corner boards, window casings, eaves
  // downtown and apartments: red-brown brick with limestone trim; storefronts in dark painted frames
  brickWalls: ['#8c4f42', '#82493d', '#965a49', '#78463b', '#9c6452'],
  stoneWall: '#d3c3a0',   // the odd cast-stone / limestone-clad block downtown
  civicWhite: '#ece8dd',  // white-painted civic buildings and churches
  shopFrame: '#2f2b29',   // storefront mullions and sign band
  concrete: '#b3afa6',    // parking structures
  // trees by kind (trees.js): sugar and red maples (orange, scarlet, gold), oaks still green-bronze to russet, small
  // downtown street trees (pear maroon, honeylocust gold), white pine and spruce
  maples: ['#e0862f', '#c9452b', '#e8b33a', '#d76a2a', '#b8352b', '#eba23a', '#d9552c'],
  oaks: ['#8f8a3e', '#9a7a3a', '#9a6a35', '#a7803a', '#6f7a3e', '#8a5a30'],
  streetCrowns: ['#b9503a', '#d9a536', '#c47a32', '#9c4a3a'],
  conifers: ['#4f6a46', '#47613f', '#5a7049', '#3f5a40'],
  // ground (ground.js): big lawn patches, the shade pool under a crown, loose leaves
  lawnPatches: ['#b3a85a', '#8a9c52', '#9f8c50', '#7c9250', '#a8a660', '#6f8a4c'],
  canopyShade: '#4f4a52',
  litter: ['#d9782c', '#c4482c', '#e2b040', '#a8642e', '#8e5a32', '#6e5a3c'],
};

const v3 = a => new THREE.Vector3(...a);
const lin = hex => new THREE.Color(hex);
const sunDir = () => {
  const e = THREE.MathUtils.degToRad(palette.sunElevation), a = THREE.MathUtils.degToRad(palette.sunAzimuth);
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); // -z is north
};

// Shared uniforms: every material spreads these in, so changing one value here changes the whole world.
export const U = {
  uSunDir: { value: sunDir() }, uSunTint: { value: v3(palette.sunTint) }, uShadeMul: { value: v3(palette.shadeMul) },
  uBounce: { value: v3(palette.bounce) }, uHorizon: { value: lin(palette.horizon) }, uHorizonSun: { value: lin(palette.horizonSun) },
  uFog: { value: new THREE.Vector4(...palette.fog) }, uFogDesat: { value: palette.fogDesat },
  uSkyTop: { value: lin(palette.skyTop) }, uSkyMid: { value: lin(palette.skyMid) }, uSunColor: { value: lin(palette.sun) },
};
Object.assign(U, SHADOW_UNIFORMS); // the sun's shadow maps (shadows.js): every material that spreads U gets them
U.uAirMid = { value: U.uSkyMid.value }; // the same colour under a name no other shader declares (FOG uses it)
// time of day (daylight.js): uNight 0..1 turns the lamps and some windows on; uStars and uDisc are the sky's (sky.js)
U.uNight = { value: 0 }; U.uStars = { value: 0 }; U.uDisc = { value: 1 };
U.uShadowK = { value: 1 }; // how strongly cast shadows show (shadows.js): fades out as the light goes flat at dusk

// Two-tone lighting. One sun; each fragment is lit or in shade with a tight terminator. Shade multiplies the
// surface's own colour (it keeps its hue: red stays red, grass stays green) and never gets brighter than ~60% of lit.
// `shadow` is the cast shadow (0 = in cast shadow, 1 = lit): pass sunShadow(worldPos, normal) from shadows.js (SHADOW,
// included here), so a cast shadow goes to the same cool shade colour as a face turned from the sun, never to black.
export const LIGHT = /* glsl */`
uniform vec3 uSunDir, uSunTint, uShadeMul, uBounce; uniform float uNight;
${SHADOW}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 twoTone(vec3 albedo, vec3 n, float shadow) {
  float ndl = dot(n, uSunDir);
  float lit = smoothstep(-0.05, 0.12, ndl) * shadow;
  float wall = 1.0 - abs(n.y);
  vec3 sun = albedo * uSunTint;
  vec3 form = albedo * mix(uShadeMul, vec3(0.80, 0.80, 0.86), 0.6) + albedo * uBounce * wall; // turned away: sees sky
  vec3 castShade = albedo * uShadeMul + albedo * uBounce * wall * 0.5;                            // in a cast shadow
  vec3 shade = ndl < 0.0 ? form : castShade;
  shade *= min(1.0, 0.6 * luma(sun) / max(luma(shade), 1e-4));
  sun *= mix(1.0, mix(0.82, 1.0, clamp(ndl, 0.0, 1.0)), wall); // two sunlit faces of a box still differ
  return mix(shade, sun, lit);
}
// A lit window at night: the room's light as seen through the glass. y: up the window (0 sill .. 1 head), x: out from
// its middle (0 .. 1 at the jambs), h: a per-window random. Amber low down, a paler warm white toward the ceiling lights
// at the top, a little dimmer at the sides; each window a little warmer or cooler. About the old flat amber on average.
vec3 litGlass(float y, float x, float h) {
  vec3 warm = mix(vec3(1.0, 0.3, 0.07), vec3(1.0, 0.43, 0.13), h);   // (linear: amber, not the cream the old flat colour read as)
  vec3 top = mix(warm, vec3(1.0, 0.64, 0.34), 0.55);
  return mix(warm * 0.5, top * 1.25, smoothstep(0.0, 1.0, y)) * (1.0 - 0.35 * x * x);
}
// Light given off at night (uNight 0 by day), added after twoTone: parts painted brighter than 1 (lamp globes, the lit
// signal lens: streets/props.js), the kits' lamp heads (town-bishops-kit BC.lamp, painted exactly #f4efdf), and dark
// blue-grey glass on walls, lit warm in a random ~40% of 2.6 x 3.1 m cells (a window, an office bay).
vec3 nightGlow(vec3 a, vec3 n, vec3 wp) {
  if (uNight <= 0.0) return vec3(0.0);
  if (max(a.r, max(a.g, a.b)) > 1.0) return a * 0.85 * uNight;
  if (all(lessThan(abs(a - vec3(0.9047, 0.8632, 0.7379)), vec3(0.003)))) return vec3(2.4, 2.0, 1.3) * uNight;
  if (abs(n.y) < 0.35 && a.b > a.r * 1.45 && a.b > a.g * 1.2 && luma(a) < 0.12) {
    vec3 c = floor(wp / vec3(2.6, 3.1, 2.6));
    float h = fract(sin(dot(c, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    if (h < 0.4) {
      // up the storey (cells are a floor high) and along the wall: light pooled under the ceiling, uneven across a bay
      float t = dot(wp.xz, normalize(vec2(-n.z, n.x) + 1e-5)), y = fract(wp.y / 3.1);
      float x = 0.6 * abs(sin(t * 1.2 + h * 40.0));
      return litGlass(y * 1.1 - 0.05, x, fract(h * 53.1)) * (0.36 + 0.66 * fract(h * 17.3)) * uNight;
    }
  }
  return vec3(0.0);
}`;

// Fog to the horizon colour: exponential distance fog plus analytic height fog, capped so far silhouettes survive.
// The fog colour is the sky's horizon colour in the view direction, so terrain melts into the sky dome (sky.js).
export const FOG = /* glsl */`
uniform vec3 uHorizon, uHorizonSun, uSunColor, uAirMid; uniform vec4 uFog; uniform float uFogDesat;
// the haze colour itself: dusty rose all round, gold in a wide lobe under the sun
vec3 horizonBase(vec3 dir) {
  vec2 d = normalize(dir.xz + 1e-5), s = normalize(uSunDir.xz + 1e-5);
  float side = max(dot(d, s), 0.0);
  return mix(uHorizon, uHorizonSun, side * side * (0.3 + 0.7 * side));
}
// sunlight scattered toward the eye by the haze: a glow round the sun (HDR near it, so it blooms)
vec3 sunHaze(vec3 dir) {
  float m = max(dot(normalize(dir), uSunDir), 0.0), m2 = m * m, m4 = m2 * m2, m8 = m4 * m4;
  return uSunColor * (0.7 * m8 * m4 + 0.18 * m4);
}
vec3 horizonColor(vec3 dir) { return horizonBase(dir) + sunHaze(dir); }
vec3 fog(vec3 col, vec3 wp) {
  vec3 v = wp - cameraPosition; float d = length(v), k = uFog.z;
  float fd = 1.0 - exp(-uFog.x * uFog.x * d * d); // squared: next to nothing nearby, thick by the far plane
  float hi = abs(v.y) > 0.01 ? (exp(-k * cameraPosition.y) - exp(-k * wp.y)) / (k * v.y) * d : exp(-k * cameraPosition.y) * d;
  float f = min(1.0 - (1.0 - fd) * exp(-uFog.y * max(hi, 0.0)), uFog.w);
  col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), uFogDesat * f);
  // looking down through the haze you see it lit from above: cooler and bluer than the horizon line, so aerials
  // fade to a soft lavender instead of the orange of the sun-side horizon
  vec3 dir = v / max(d, 1e-3);
  vec3 haze = mix(horizonBase(dir), uAirMid, 0.6 * smoothstep(0.0, -0.25, dir.y)) + sunHaze(dir);
  return mix(col, haze, f);
}`;

// One shared material for anything coloured per vertex (trees, the player, hand-built landmarks). Instanced meshes
// with instance colours multiply them in where the vertex attribute aTint says so. Share it: a new ShaderMaterial
// per object costs a program switch.
export function solidMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { ...U },
    vertexColors: true,
    vertexShader: /* glsl */`
      varying vec3 vCol, vN, vWorld;
      #ifdef USE_INSTANCING_COLOR
      attribute float aTint; // how much the per-instance colour applies (trees: crown 1, trunk 0)
      #endif
      void main() {
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
        m = m * instanceMatrix;
        #endif
        vCol = color;
        #ifdef USE_INSTANCING_COLOR
        vCol *= mix(vec3(1.0), instanceColor, aTint);
        #endif
        vec4 wp = m * vec4(position, 1.0); vWorld = wp.xyz;
        vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * (viewMatrix * wp);
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      varying vec3 vCol, vN, vWorld;
      void main() {
        vec3 n = normalize(vN);
        gl_FragColor = vec4(fog(twoTone(vCol, n, sunShadow(vWorld, n)) + nightGlow(vCol, n, vWorld), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// Paint a geometry with one colour as a vertex attribute (so differently coloured parts can be merged into one mesh).
export function paint(geo, hex) {
  const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}
