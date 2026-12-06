// hud.js: the title screen and the in-game HUD around the 3D view (styles: hud.css; markup: index.html).
// Runs on import (main.js imports it first), so it serves both the default world and ?data=weha-town.
//
//   title     index.html's #loading is the title screen and the loading bar. main.js adds .done when the world is up;
//             then PLAY (or Enter / Space) starts the game: body.in-game shows the HUD, the camera is the player's
//             again and the arrival banner runs once. While the title is up the game gets no keys. Behind it the
//             camera drifts slowly over the spawn (toolkit.freeCam; the default world only).
//             ?title=0 skips it; an automated browser (navigator.webdriver) skips it too unless ?title=1, so screenshot
//             tools see the world, as before.
//   place     setPlace(name, area): the place under the round minimap (two lines: the building or street, the area).
//             town-world.js writes #place directly; the area line then stays at its default.
//   hint      one compact key chip, faded a few seconds after the first move.
//   gear      a small settings sheet: the controls and the full credits.
//   credits   main.js / town-world.js write the full line into #credit; on desktop it is kept to one line beside the
//             key chip: as many whole credits as fit, then "more in ⚙" (the sheet always shows the full list).
// Nothing here runs per frame except the title drift (only while the title is up) and setPlace's change check.
const $ = id => document.getElementById(id);
const root = document.documentElement, body = document.body;
const params = new URLSearchParams(location.search);
const coarse = !!(matchMedia?.('(pointer: coarse)').matches && navigator.maxTouchPoints > 0) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
root.classList.toggle('coarse', coarse);
const small = () => root.classList.toggle('small', Math.min(innerWidth, innerHeight) < 520);
small(); addEventListener('resize', small);

const loading = $('loading'), playBtn = $('play'), sub = $('title-sub');
const skipTitle = params.get('title') === '0' || (navigator.webdriver && params.get('title') !== '1');
let state = 'loading'; // loading -> ready (the title, waiting for PLAY) -> play

// ---- the title's subtitle: the spawn's name once main.js (or town-world.js) writes it into #arrive
const arrive = $('arrive');
const readArrive = () => {
  const t = arrive.querySelector('b')?.textContent, s = arrive.querySelector('i')?.textContent;
  if (!t) return;
  sub.textContent = t;
  if (s) { sub.append(' '); const i = document.createElement('i'); i.textContent = '· ' + s; sub.append(i); }
};
new MutationObserver(readArrive).observe(arrive, { childList: true, subtree: true, characterData: true });

// ---- keys: nothing reaches the game while the title is up; Enter or Space plays
addEventListener('keydown', e => {
  if (state === 'play') return;
  e.stopImmediatePropagation();
  if (state === 'ready' && !e.repeat && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); play(); }
}, true);
addEventListener('keyup', e => { if (state !== 'play') e.stopImmediatePropagation(); }, true);

// ---- the drift behind the title: a slow, high arc over the spawn, looking along the camera's start direction
let drift = 0, t0 = 0, home = null;
const driftFrame = t => {
  const tk = window.toolkit;
  if (state !== 'ready' || !tk?.player || !tk.heightAt) { drift = 0; return; }
  if (!home) {
    const p = tk.player.pos, s = tk.player.state ?? {}, yaw = s.camYaw ?? 0;
    home = { x: p.x, z: p.z, fx: -Math.sin(yaw), fz: -Math.cos(yaw) };
    t0 = t;
  }
  const k = (t - t0) / 1000, a = Math.sin(k * 0.05) * 0.45; // +-26 degrees, a full sweep in ~2 minutes
  const fx = home.fx * Math.cos(a) - home.fz * Math.sin(a), fz = home.fx * Math.sin(a) + home.fz * Math.cos(a);
  const at = [home.x + home.fx * 40, 0, home.z + home.fz * 40];
  at[1] = tk.heightAt(at[0], at[2]) + 6;
  const cx = at[0] - fx * 95, cz = at[2] - fz * 95;
  const lift = innerHeight > innerWidth ? 58 : 30; // upright phones: higher, so the street fills the tall frame, not the sky
  tk.freeCam = { pos: [cx, Math.max(tk.heightAt(cx, cz) + lift + 4, at[1] + lift), cz], at };
  drift = requestAnimationFrame(driftFrame);
};

// ---- ready and play
const ready = () => {
  if (state !== 'loading' || loading.classList.contains('error')) return;
  state = 'ready';
  if (skipTitle) { play(true); return; }
  loading.classList.add('ready');
  if (window.toolkit && 'freeCam' in window.toolkit) drift = requestAnimationFrame(driftFrame);
  if (!coarse) playBtn.focus({ preventScroll: true });
};
function play(quiet = false) {
  if (state !== 'ready') return;
  state = 'play';
  cancelAnimationFrame(drift); if (window.toolkit && home) window.toolkit.freeCam = null;
  loading.classList.add('off'); body.classList.add('in-game');
  if (!quiet && arrive.querySelector('b')?.textContent) { arrive.classList.remove('show'); void arrive.offsetWidth; arrive.classList.add('show'); }
  if (!quiet && !coarse) $('view').requestPointerLock?.()?.catch?.(() => {});
  armHint();
}
playBtn.addEventListener('click', e => { e.stopPropagation(); play(); });
new MutationObserver(() => { if (loading.classList.contains('done')) ready(); }).observe(loading, { attributes: true, attributeFilter: ['class'] });
if (loading.classList.contains('done')) ready();

// ---- the hint chip: fades 3 s after the first move (a movement key, or a touch on the view)
const hint = $('hint');
let hintArmed = false;
function armHint() {
  if (hintArmed) return; hintArmed = true;
  const MOVE = /^(Key[WASD]|Arrow|Space|ShiftLeft|ShiftRight|KeyB)/;
  const done = () => { removeEventListener('keydown', onKey); $('view').removeEventListener('pointerdown', onTouch); setTimeout(() => { hint.classList.add('gone'); body.classList.add('hint-gone'); }, 3000); };
  const onKey = e => { if (MOVE.test(e.code)) done(); };
  const onTouch = e => { if (e.pointerType !== 'mouse') done(); };
  addEventListener('keydown', onKey); $('view').addEventListener('pointerdown', onTouch);
}

// ---- the place label
const placeEl = $('place'), areaEl = $('place-area');
areaEl.textContent = 'West Hartford';
export function setPlace(name, area) {
  if (placeEl.textContent !== name) placeEl.textContent = name;
  if (areaEl.textContent !== (area || '')) areaEl.textContent = area || '';
}

// ---- the gear and its sheet
const gear = document.createElement('button');
gear.id = 'gear'; gear.type = 'button'; gear.setAttribute('aria-label', 'Settings and controls');
gear.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.6"/></svg>';
const sheet = document.createElement('div');
sheet.id = 'sheet'; sheet.className = 'hidden'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Controls');
sheet.innerHTML = `<h2>Controls</h2>
<dl class="k"><dt><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></dt><dd>Walk (arrows too)</dd><dt><kbd>⇧</kbd></dt><dd>Run</dd><dt><kbd>Space</kbd></dt><dd>Jump</dd>
<dt><kbd>B</kbd></dt><dd>Get on or off the bike</dd><dt><kbd>M</kbd></dt><dd>Map</dd><dt>Click</dt><dd>Look around (Esc lets go)</dd><dt>Wheel</dt><dd>Zoom</dd></dl>
<dl class="t"><dt>Left thumb</dt><dd>Walk; push past the rim to run</dd><dt>Right thumb</dt><dd>Look around</dd><dt>Two fingers</dt><dd>Zoom</dd><dt>Buttons</dt><dd>Jump, bike</dd><dt>Minimap</dt><dd>Tap for the full map</dd></dl>
<h2>About</h2><p class="credits"></p><p>Unofficial fan project; not affiliated with the Town of West Hartford. Built on Matthew Yu's Stanford Simulator toolkit.</p>
<button class="btn" type="button">Back to the game</button>`;
body.append(gear, sheet);
const openSheet = on => {
  sheet.classList.toggle('hidden', !on);
  body.classList.toggle('sheet-open', on);
  if (on) { sheet.querySelector('.credits').textContent = creditFull(); if (document.pointerLockElement) document.exitPointerLock(); }
};
gear.addEventListener('click', e => { e.stopPropagation(); openSheet(sheet.classList.contains('hidden')); });
sheet.querySelector('.btn').addEventListener('click', e => { e.stopPropagation(); openSheet(false); });
for (const el of [gear, sheet]) for (const ev of ['pointerdown', 'mousedown', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
addEventListener('keydown', e => { if (e.code === 'Escape' && !sheet.classList.contains('hidden')) openSheet(false); });

// ---- the credits line: one line, clear of the key chip (bottom left); the rest behind the gear
const credit = $('credit');
let creditText = credit.textContent, shown = null; // shown: what fitCredit last wrote (its own writes are not new credits)
const creditFull = () => creditText;
function fitCredit() {
  if (coarse) return; // phones: #credit-mini and the sheet
  const hintBox = hint.getBoundingClientRect(), hintOn = body.classList.contains('in-game') && !hint.classList.contains('gone') && hintBox.width > 0;
  const room = innerWidth - 20 - (hintOn ? hintBox.right + 18 : 0);
  credit.style.maxWidth = `${Math.max(120, room)}px`;
  const parts = creditText.split(' · ');
  let text = '';
  for (let n = parts.length; n >= 1; n--) {
    text = parts.slice(0, n).join(' · ') + (n < parts.length ? ' · more in ⚙' : '');
    credit.textContent = text;
    if (credit.scrollWidth <= room || n === 1) break;
  }
  shown = text;
}
new MutationObserver(() => { if (credit.textContent === shown) return; creditText = credit.textContent; fitCredit(); }).observe(credit, { childList: true, characterData: true, subtree: true });
new MutationObserver(fitCredit).observe(body, { attributes: true, attributeFilter: ['class'] });
addEventListener('resize', fitCredit);
fitCredit();
