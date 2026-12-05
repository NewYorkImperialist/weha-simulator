// touch.js: phone and tablet controls. Adapted from Stanford Simulator's touch.js (Matthew Yu, used with permission).
//
// Left half of the screen: a floating stick, born where the thumb lands (deflection is speed; pushing past the rim
// sprints; on the bike: push to pedal, sideways to steer, pull back to brake). Right half: drag to look. Two fingers:
// pinch to zoom. Bottom right: Jump (a hop on the bike) and above it Bike (on / off; it sends 'weha:bike', player.js
// answers with 'weha:riding' so the button can show the state).
// Nothing here runs per frame: pointer events write transforms and call the player API.

const coarse = () => !!(window.matchMedia?.('(pointer: coarse)').matches && navigator.maxTouchPoints > 0);
// A phone or tablet: a touch-first device, or an iPad calling itself a Mac.
export const isMobile = () => coarse() || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));

const ICON = { jump: '<path d="M12 20V5M5.5 11.5L12 5l6.5 6.5"/>',
  bike: '<circle cx="5.5" cy="16" r="3.6"/><circle cx="18.5" cy="16" r="3.6"/><path d="M5.5 16l3.6-6.5h6.8L18.5 16M9.1 9.5L12 16h-6.5M15.9 9.5l-1-3h-2.4M7.5 7h3"/>' };
const NAME = { jump: 'Jump', bike: 'Bike' };

// api: { canvas, look(dx, dy) in mouse counts, setMove(x, y) x right / y forward 0..1, setSprint(on), jump(), zoomBy(k) }
export function createTouch(api) {
  const { canvas } = api, root = document.documentElement;
  const hud = document.createElement('div'); hud.className = 'touch-hud off';
  hud.innerHTML = `<div class="touch-stick"><i></i></div><div class="touch-btns">${Object.keys(ICON).map(k =>
    `<button class="touch-btn" data-k="${k}" aria-label="${NAME[k]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg></button>`).join('')}</div>`;
  document.body.append(hud);
  const stickEl = hud.firstChild, knob = stickEl.firstChild;

  let on = false;
  const setOn = v => { if (v === on) return; on = v; root.classList.toggle('touch', v); hud.classList.toggle('off', !v); if (!v) dropAll(); };

  // ---- stick, look, pinch: every touch on the canvas is one of the three
  const R = 54;                 // stick radius in CSS px: full deflection
  const P = new Map();          // pointerId -> { x, y } for the look / pinch fingers
  const stick = { id: -1, ox: 0, oy: 0, t: 0, far: false, sprint: false };
  let pinch = 0;                // last distance between the two pinch fingers (0: not pinching)
  // mouse counts per CSS px: a thumb's sweep turns ~130 degrees on a phone, a little less per px on a tablet
  const lookGain = () => 2.6 * Math.min(1, Math.max(0.6, 430 / Math.min(innerWidth, innerHeight)));
  const placeStick = (kx, ky) => { stickEl.style.transform = `translate3d(${stick.ox - R}px, ${stick.oy - R}px, 0)`; knob.style.transform = `translate3d(${kx}px, ${ky}px, 0)`; };
  const sprint = v => { if (v !== stick.sprint) { stick.sprint = v; api.setSprint(v); stickEl.classList.toggle('run', v); } };
  const endStick = () => { if (stick.id < 0) return; stick.id = -1; sprint(false); api.setMove(0, 0); stickEl.classList.remove('on'); };
  const dropAll = () => { endStick(); P.clear(); pinch = 0; };
  const dist2 = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };

  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    setOn(true);
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    // a second finger on the stick's side while the stick hasn't moved yet: the two are a pinch, not a stick and a look
    if (stick.id >= 0 && !stick.far && P.size === 0 && e.clientX < innerWidth / 2 && e.timeStamp - stick.t < 300) { P.set(stick.id, { x: stick.ox, y: stick.oy }); endStick(); }
    if (stick.id < 0 && P.size === 0 && e.clientX < innerWidth / 2) {
      Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, t: e.timeStamp, far: false });
      placeStick(0, 0); stickEl.classList.add('on'); return;
    }
    P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pinch = P.size === 2 ? dist2() : 0;
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId === stick.id) {
      let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, d = Math.hypot(dx, dy);
      if (d > R * 1.6) { const k = 1 - R * 1.6 / d; stick.ox += dx * k; stick.oy += dy * k; dx -= dx * k; dy -= dy * k; d = R * 1.6; } // the base trails a thumb that runs off
      if (d > R * 0.3) stick.far = true;
      const m = Math.min(1, d / R), dead = 0.14, g = m <= dead ? 0 : (m - dead) / (1 - dead), u = d > 1e-3 ? g / d : 0;
      sprint(stick.sprint ? d > R * 0.92 : d > R * 1.08);
      api.setMove(dx * u, -dy * u);
      const c = d > R ? R / d : 1; placeStick(dx * c, dy * c);
      return;
    }
    const p = P.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (P.size >= 2) { const d = dist2(); if (pinch > 0 && d > 0) api.zoomBy(pinch / d); pinch = d; return; }
    const g = lookGain(); api.look(dx * g, dy * g);
  });
  const up = e => { if (e.pointerId === stick.id) endStick(); else if (P.delete(e.pointerId)) pinch = 0; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('lostpointercapture', up);
  // a tap on the canvas must not also arrive as a mouse click (which would ask for pointer lock), and the page never
  // scrolls, zooms or selects under a thumb
  canvas.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  hud.addEventListener('touchstart', e => { if (e.cancelable && e.target.closest('.touch-btn')) e.preventDefault(); }, { passive: false });
  for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, e => e.preventDefault(), { passive: false }); // iOS page pinch
  hud.addEventListener('contextmenu', e => e.preventDefault());

  // ---- buttons act on the press
  hud.addEventListener('pointerdown', e => {
    const b = e.target.closest('.touch-btn'); if (!b) return;
    try { b.setPointerCapture(e.pointerId); } catch {}
    b.classList.add('on');
    if (b.dataset.k === 'jump') api.jump();
    if (b.dataset.k === 'bike') dispatchEvent(new Event('weha:bike'));
  });
  addEventListener('weha:riding', e => hud.querySelector('[data-k=bike]')?.classList.toggle('lit', !!e.detail));
  const btnUp = e => e.target.closest?.('.touch-btn')?.classList.remove('on');
  hud.addEventListener('pointerup', btnUp); hud.addEventListener('pointercancel', btnUp); hud.addEventListener('lostpointercapture', btnUp);

  // ---- touch mode: from the start on a touch-first device, else at the first real touch (a hybrid laptop);
  // a mouse taking the pointer lock hands the screen back to the keyboard
  addEventListener('touchstart', () => setOn(true), { passive: true, capture: true });
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) setOn(false); });
  addEventListener('blur', dropAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) dropAll(); });
  if (coarse()) setOn(true);

  return { get on() { return on; }, hud };
}

// The drawing context can be taken away (a phone under memory pressure). Without this the canvas just goes black for
// good. The world cannot be rebuilt in place, so the way back is a reload: at once if the context returns (the first
// time), else on a tap.
export function guardContext(canvas) {
  let el = null, n = 0;
  try { n = +sessionStorage.getItem('bb.lost') || 0; } catch {}
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    try { sessionStorage.setItem('bb.lost', String(n + 1)); } catch {}
    if (el) return;
    el = document.createElement('button'); el.className = 'gl-lost';
    el.innerHTML = '<span><b>The picture was lost</b><i>Tap to reload</i></span>';
    el.addEventListener('click', () => location.reload());
    document.body.append(el);
  });
  canvas.addEventListener('webglcontextrestored', () => { if (n < 1) location.reload(); }); // not twice in a row: no reload loops
}
