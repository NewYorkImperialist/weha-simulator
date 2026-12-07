// daylight.js: the sky follows the real clock in West Hartford. The sun (and at night the moon) is placed from the
// date and time; the light, sky, haze and grade are blended between hand-tuned looks keyed on the sun's elevation
// (noon, afternoon, the golden hour look.js was painted for, sunset, blue hour, night). At night the moon lights the
// town if it is up, the stars come out, and look.js / buildings.js turn the lamps and some of the windows on (uNight).
//
// ?time=HH:MM (West Hartford local, today) pins the clock; ?time=golden pins look.js's own golden-hour sun (the look
// every bench and screenshot before this was taken in, with the clock at 5:10 PM); ?date=YYYY-MM-DD
// picks the day. window.toolkit.daylight: { set('21:30' | null), now(), info } for poking at it live.
//
// The sun moves 1/4 degree a minute: the light is recomputed every 15 s (shadows.js redraws its map when the
// direction changes, so this keeps that to a few redraws a minute), the clock text every second.
import * as THREE from 'three';
import { U, palette } from './look.js';

const LAT = 41.7716, LON = -72.7387, D2R = Math.PI / 180;
const TZ = 'America/New_York';

// ---- astronomy (low precision: a fraction of a degree, plenty for a sky) ------------------------------------------
const days = date => date.getTime() / 86400000 - 10957.5;               // days since J2000.0 (2000-01-01 12:00 UTC)
function altAz(ra, dec, d) {
  const gmst = (280.46061837 + 360.98564736629 * d) % 360, ha = (gmst + LON) * D2R - ra, la = LAT * D2R;
  const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha) * Math.cos(dec), Math.cos(la) * Math.sin(dec) - Math.sin(la) * Math.cos(dec) * Math.cos(ha));
  return [alt / D2R, ((az / D2R) + 360) % 360];
}
function eclToEq(lon, lat, d) {
  const e = (23.439 - 3.6e-7 * d) * D2R, l = lon * D2R, b = lat * D2R;
  const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l));
  const dec = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
  return [ra, dec];
}
export function sunAt(date) {
  const d = days(date), g = (357.529 + 0.98560028 * d) * D2R, q = 280.459 + 0.98564736 * d;
  const L = q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);
  const [ra, dec] = eclToEq(L, 0, d), [alt, az] = altAz(ra, dec, d);
  return { alt, az, lon: L };
}
export function moonAt(date) {
  const d = days(date), Lm = 218.316 + 13.176396 * d, M = (134.963 + 13.064993 * d) * D2R, F = (93.272 + 13.22935 * d) * D2R;
  const lon = Lm + 6.289 * Math.sin(M), lat = 5.128 * Math.sin(F);
  const [ra, dec] = eclToEq(lon, lat, d), [alt, az] = altAz(ra, dec, d);
  const elong = (((lon - sunAt(date).lon) % 360) + 360) % 360, lit = (1 - Math.cos(elong * D2R)) / 2; // 0 new, 1 full
  return { alt, az, lit };
}

// ---- local time ----------------------------------------------------------------------------------------------------
const parts = date => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
  .formatToParts(date).filter(p => p.type !== 'literal').map(p => [p.type, +p.value]));
// the UTC instant of a West Hartford wall-clock time (y, mo, d, h, mi)
function localToDate(y, mo, d, h, mi) {
  const guess = Date.UTC(y, mo - 1, d, h, mi), p = parts(new Date(guess));
  const off = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - guess;   // local minus UTC
  return new Date(guess - off);
}
const clockText = date => new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(date);

// ---- looks, keyed on the sun's elevation (degrees) ----------------------------------------------------------------
// sky colours and the haze (sRGB hex), the light (sunTint, shadeMul, bounce: linear multipliers), the sun/moon colour,
// post grade (exposure, shafts, split tone), night (lamps and windows on), stars.
const G = palette; // the golden hour: look.js's own palette, unchanged
const LOOKS = [
  { h: -18, skyTop: '#03060f', skyMid: '#081024', horizon: '#121a2e', horizonSun: '#151c30', sun: '#000000', sunTint: [0.1, 0.115, 0.18], shadeMul: [0.075, 0.085, 0.14], bounce: [0, 0, 0],
    exposure: 1.12, shafts: 0, shadowTint: [0.97, 0.99, 1.06], highTint: [1.02, 1.0, 0.96], night: 1, stars: 1 },
  { h: -9, skyTop: '#0a1230', skyMid: '#1a2148', horizon: '#2a2a4a', horizonSun: '#43334a', sun: '#000000', sunTint: [0.15, 0.16, 0.25], shadeMul: [0.13, 0.14, 0.23], bounce: [0, 0, 0],
    exposure: 1.08, shafts: 0, shadowTint: [0.97, 0.99, 1.06], highTint: [1.02, 1.0, 0.96], night: 1, stars: 0.55 },
  { h: -4, skyTop: '#1c2850', skyMid: '#454678', horizon: '#6a5878', horizonSun: '#b25e48', sun: '#b0583a', sunTint: [0.3, 0.29, 0.4], shadeMul: [0.25, 0.26, 0.41], bounce: [0.02, 0.01, 0.0],
    exposure: 1.0, shafts: 0, shadowTint: [0.98, 0.98, 1.05], highTint: [1.03, 1.0, 0.95], night: 0.55, stars: 0.08 },
  { h: 0, skyTop: '#34467a', skyMid: '#7a6c96', horizon: '#a57682', horizonSun: '#f07634', sun: '#ff9450', sunTint: [0.92, 0.52, 0.33], shadeMul: [0.33, 0.31, 0.51], bounce: [0.07, 0.03, 0.01],
    exposure: 0.95, shafts: 0.7, shadowTint: [0.985, 0.97, 1.05], highTint: [1.05, 0.99, 0.9], night: 0.12, stars: 0 },
  { h: 4, skyTop: '#46609a', skyMid: '#9089b2', horizon: '#bd8a90', horizonSun: '#ff9746', sun: '#ffb46a', sunTint: [1.22, 0.8, 0.52], shadeMul: [0.4, 0.4, 0.64], bounce: [0.1, 0.05, 0.02],
    exposure: 0.92, shafts: 0.85, shadowTint: [0.985, 0.97, 1.05], highTint: [1.05, 1.0, 0.92], night: 0, stars: 0 },
  { h: 12, skyTop: G.skyTop, skyMid: G.skyMid, horizon: G.horizon, horizonSun: G.horizonSun, sun: G.sun, sunTint: G.sunTint, shadeMul: G.shadeMul, bounce: G.bounce,
    exposure: 0.92, shafts: 0.8, shadowTint: [0.985, 0.97, 1.05], highTint: [1.04, 1.0, 0.93], night: 0, stars: 0 },
  { h: 25, skyTop: '#5179ba', skyMid: '#9db0d2', horizon: '#c6bcb8', horizonSun: '#efc994', sun: '#ffe4b8', sunTint: [1.25, 1.1, 0.9], shadeMul: [0.47, 0.5, 0.69], bounce: [0.09, 0.065, 0.04],
    exposure: 0.92, shafts: 0.55, shadowTint: [0.985, 0.975, 1.04], highTint: [1.02, 1.0, 0.96], night: 0, stars: 0 },
  { h: 50, skyTop: '#4a7cc6', skyMid: '#97b6dc', horizon: '#c7d0d8', horizonSun: '#e9e2d0', sun: '#fff4e2', sunTint: [1.27, 1.2, 1.08], shadeMul: [0.51, 0.55, 0.7], bounce: [0.08, 0.07, 0.05],
    exposure: 0.92, shafts: 0.3, shadowTint: [0.99, 0.99, 1.03], highTint: [1.0, 1.0, 0.98], night: 0, stars: 0 },
];
const COLS = ['skyTop', 'skyMid', 'horizon', 'horizonSun', 'sun'], VECS = ['sunTint', 'shadeMul', 'bounce', 'shadowTint', 'highTint'], NUMS = ['exposure', 'shafts', 'night', 'stars'];
for (const L of LOOKS) for (const k of COLS) L[k] = new THREE.Color(L[k]);   // (linear)
function lookAt(h) {
  let i = 0; while (i < LOOKS.length - 2 && h > LOOKS[i + 1].h) i++;
  const A = LOOKS[i], B = LOOKS[i + 1], t = THREE.MathUtils.smoothstep(h, A.h, B.h), o = {};
  for (const k of COLS) o[k] = A[k].clone().lerp(B[k], t);
  for (const k of VECS) o[k] = A[k].map((v, j) => v + (B[k][j] - v) * t);
  for (const k of NUMS) o[k] = A[k] + (B[k] - A[k]) * t;
  return o;
}
const dirOf = (alt, az) => { const e = alt * D2R, a = az * D2R; return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };

// ---- the driver ----------------------------------------------------------------------------------------------------
export function createDaylight({ clockEl = document.querySelector('#clock b') } = {}) {
  const q = new URLSearchParams(location.search);
  let pin = null;                                                        // [h, mi] West Hartford wall clock, or null: now
  let golden = false;                                                    // ?time=golden: look.js's own fixed sun (12 up, 248 round), no moon
  const setPin = s => {
    golden = s === 'golden'; if (golden) s = '17:10';
    const m = /^(\d{1,2}):?(\d{2})$/.exec(s || '');
    pin = m ? [+m[1], +m[2]] : null;
  };
  setPin(q.get('time'));
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(q.get('date') || '');
  // the instant shown: the pinned wall-clock time on today (or ?date), or now (on ?date's day, at now's clock)
  const when = () => {
    if (!pin && !dm) return new Date();
    const n = parts(new Date()), [y, mo, d] = dm ? [+dm[1], +dm[2], +dm[3]] : [n.year, n.month, n.day];
    return localToDate(y, mo, d, pin ? pin[0] : n.hour, pin ? pin[1] : n.minute);
  };
  const info = { time: '', sun: [0, 0], moon: [0, 0, 0], light: '', night: 0 };

  function apply() {
    const date = when(), sun = golden ? { alt: palette.sunElevation, az: palette.sunAzimuth } : sunAt(date), moon = golden ? { alt: -90, az: 0, lit: 0 } : moonAt(date), o = lookAt(sun.alt);
    // the light comes from the sun down to 9 degrees below the horizon (held at 1 degree up, so the ground is not lit
    // from below: by then the light is flat anyway); after that from the moon if it is up, else from high overhead
    // with no disc. The two swap where the light is flat (sunTint ~ shade), so the swap does not show.
    let dir, disc, glow = o.sun;
    if (sun.alt > -9) { dir = dirOf(Math.max(sun.alt, 1), sun.az); disc = THREE.MathUtils.smoothstep(sun.alt, -2.5, -0.5); info.light = 'sun'; }
    else if (moon.alt > 2) {
      const k = THREE.MathUtils.smoothstep(moon.alt, 2, 12) * (0.35 + 0.65 * moon.lit);
      dir = dirOf(moon.alt, moon.az); disc = 1; glow = new THREE.Color(0.62, 0.68, 0.82).multiplyScalar(0.28 * (0.3 + 0.7 * moon.lit));
      o.sunTint = o.sunTint.map((v, j) => v * (1 + 1.4 * k) + [0.0, 0.01, 0.04][j] * k); info.light = 'moon';
    } else { dir = dirOf(60, 200); disc = 0; glow = new THREE.Color(0, 0, 0); info.light = 'sky'; }
    U.uSunDir.value.copy(dir);
    U.uSunTint.value.set(...o.sunTint); U.uShadeMul.value.set(...o.shadeMul); U.uBounce.value.set(...o.bounce);
    U.uSkyTop.value.copy(o.skyTop); U.uSkyMid.value.copy(o.skyMid); U.uHorizon.value.copy(o.horizon); U.uHorizonSun.value.copy(o.horizonSun);
    // cast shadows: full while the sun is up, gone by -6 (the light is flat); by moonlight, faint and only when it is high
    U.uShadowK.value = info.light === 'sun' ? THREE.MathUtils.smoothstep(sun.alt, -6, 2) : info.light === 'moon' ? 0.5 * THREE.MathUtils.smoothstep(moon.alt, 5, 25) * moon.lit : 0;
    U.uSunColor.value.copy(glow); U.uDisc.value = disc; U.uNight.value = o.night; U.uStars.value = o.stars;
    const S = window.bbPost?.settings;
    if (S) { S.exposure = o.exposure; S.shafts = info.light === 'sun' ? o.shafts : 0; S.shadowTint = o.shadowTint; S.highTint = o.highTint; }
    info.time = clockText(date); info.sun = [+sun.alt.toFixed(1), +sun.az.toFixed(1)]; info.moon = [+moon.alt.toFixed(1), +moon.az.toFixed(1), +moon.lit.toFixed(2)]; info.night = +o.night.toFixed(2);
  }
  let lastLight = -1e9, lastClock = -1e9;
  function update(t = performance.now()) {
    if (window.toolkit && !window.toolkit.daylight) window.toolkit.daylight = api;   // (debug.js makes toolkit after us)
    if (t - lastLight > 15000) { lastLight = t; apply(); }
    if (t - lastClock > 1000) { lastClock = t; if (clockEl) clockEl.textContent = clockText(when()); }
  }
  const api = { info, now: when, set: s => { setPin(s); lastLight = lastClock = -1e9; update(); return info; } };
  apply(); update();
  return { update, ...api };
}
