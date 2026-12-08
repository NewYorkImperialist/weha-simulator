// main.js: load one baked campus (data/<name>.json, pick it with ?data=<name>; default: weha-town, the streamed town around the Center),
// build the world in stages while the HTML loading bar moves, then run the loop.
//
// The world, in drawing terms: sky dome, terrain (one mesh + far plane), building chunks (one draw call per 250 m),
// landmarks, tree cells (one InstancedMesh per prototype per cell), the player. Everything shares the uniforms and
// shader chunks in look.js.
import * as THREE from 'three';
import { makeHeightField, buildTerrain } from './terrain.js';
import { paintGround } from './ground.js';
import { buildBuildings } from './buildings.js';
import { buildTrees } from './trees.js';
import { buildSky } from './sky.js';
import { createPlayer } from './player.js';
import { installDebug } from './debug.js';
import { createTouch, guardContext, isMobile } from './touch.js';
import { buildStreets } from './streets.js';
import { createPost } from './post.js';
import { createDaylight } from './daylight.js';
import { createShadows } from './shadows.js';
import { U } from './look.js';
import { LANDMARKS, buildLandmarks, clearTreesOf, blocksOf } from './landmarks/index.js';
import { toPts, inside, area } from './geom.js';
import { createMinimap } from './minimap.js';
import { runTownWorld } from './town-world.js';
import { buildGrass } from './grass.js';
import { buildPoolsCourts, poolClock } from './pools-courts.js';
import { setPlace } from './hud.js'; // title screen and HUD (runs on import)

const $ = id => document.getElementById(id);
const bar = (p, text) => { $('bar').style.transform = `scaleX(${p})`; if (text) $('status').textContent = text; };
const tick = () => new Promise(r => setTimeout(r, 0)); // let the bar paint between build stages
const fail = msg => { $('status').textContent = msg; $('loading').classList.add('error'); throw new Error(msg); };

async function load(name) { // streamed, so the bar moves while the file downloads
  const url = `data/${encodeURIComponent(name)}.json`, pre = window.__prefetch?.[url]; // (index.html starts it before the modules load)
  if (pre) delete window.__prefetch[url];
  const res = await (pre || fetch(url)).catch(() => null);
  if (!res || !res.ok) fail(`Could not load data/${name}.json. Run tools/fetch_campus.py first (see README).`);
  const total = +res.headers.get('Content-Length') || 0, reader = res.body.getReader(), parts = [];
  for (let got = 0; ;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    if (total) bar(0.4 * got / total);
  }
  return JSON.parse(await new Blob(parts).text());
}

async function main() {
  const canvas = $('view');
  if (!canvas.getContext('webgl2')) fail('This needs WebGL 2. Try a recent Chrome, Firefox or Safari.');
  const name = new URLSearchParams(location.search).get('data') || 'weha-town'; // default: the whole town around the Center (?data=weha = Center only)
  if (name === 'weha-town') { await runTownWorld({ canvas, bar }); return; }
  bar(0.02, `Loading ${name}`);
  const data = await load(name);
  const credits = data.credits || [];
  $('credit').textContent = [...(credits.some(c => c.includes('OpenStreetMap')) ? [] : ['© OpenStreetMap contributors']), ...credits].join(' · ');
  const slow = setTimeout(() => bar(0.6, 'Still building: big campuses take a while'), 12000);

  const mobile = isMobile();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); // post.js does the AA (FXAA)
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.75 : 2)); // phones: 3x screens cost too much fill rate
  guardContext(canvas);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.3, 9000);

  bar(0.45, 'Terrain and ground'); await tick();
  const field = makeHeightField(data.terrain), { heightAt } = field;
  const ground = paintGround(data, field, renderer);
  scene.add(buildTerrain(field, ground.texture));

  bar(0.6, 'Buildings'); await tick();
  const buildings = buildBuildings(data, heightAt, new Set(Object.keys(LANDMARKS)));
  const landmarks = buildLandmarks(buildings.records, heightAt);
  scene.add(buildings.group, landmarks.group);
  const pools = buildPoolsCourts(data.areas, heightAt); // swimming pools and tennis / basketball / pickleball courts
  scene.add(pools.group);

  bar(0.8, 'Trees and sky'); await tick();
  const trees = buildTrees(data, heightAt, buildings, ground, undefined, undefined, { clearTrees: clearTreesOf(buildings.records) }); // (landmark keep-outs)
  const sky = buildSky();
  scene.add(trees.group, sky.mesh);
  const grass = buildGrass({ data, field, ground, landmarks: landmarks.group, mobile }); // blades and leaves near the player
  scene.add(grass.mesh);
  const streets = await buildStreets({ data, name, heightAt, buildings, mobile });
  scene.add(streets.group);
  const blocks = blocksOf(buildings.records, heightAt), obstacles = { at: (x, z) => { const b = blocks.at(x, z); return b.length ? [...pools.colliders.at(x, z), ...b] : pools.colliders.at(x, z); } };
  const player = createPlayer({ camera, dom: canvas, heightAt, buildings, obstacles }); // pools, court fences and landmark blocks (hedges) block too
  scene.add(player.rig);
  // sun shadows (shadows.js): casters are meshes with castShadow; the player rig (and anything with userData.avatar)
  // casts through its own fine map. The starter capsule doesn't set castShadow itself, so give it one here unless the
  // rig already chose (a real avatar sets castShadow on the meshes it wants casting).
  landmarks.group.traverse(o => { if (o.isMesh) o.castShadow = true; });
  { let any = false; player.rig.traverse(o => { if (o.castShadow) any = true; }); if (!any) player.rig.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
  const shadows = createShadows({ renderer, scene, camera, sunDir: U.uSunDir.value, heightAt, dynamic: [player.rig], mobile });
  const post = createPost({ renderer, scene, camera, mobile, before: () => shadows.render(player.pos) });
  const daylight = createDaylight(); // the sun, sky and lamps follow the real clock in West Hartford (?time=HH:MM pins it)
  createTouch({ canvas, look: player.turn, setMove: player.setMove, setSprint: player.setSprint, jump: player.jump, zoomBy: player.zoomBy });
  // spawn at data.spawn (a recognisable spot) or the origin, or the nearest point outside every building
  const sp = data.spawn || { x: 0, z: 0 };
  for (let k = 0, a = 0; k < 400; k++, a += 0.7) {
    const r = k * 0.8, x = sp.x + Math.cos(a) * r, z = sp.z + Math.sin(a) * r;
    if (!buildings.grid.at(x, z).some(b => inside(b.rings, x, z))) { player.go(x, z); break; }
  }
  if (sp.yaw !== undefined) player.look(sp.yaw, sp.pitch ?? -0.1);
  if (sp.title) { // a title card on arrival, so you know where you are
    $('arrive').innerHTML = `<b></b><i></i>`; $('arrive').firstChild.textContent = sp.title; $('arrive').lastChild.textContent = sp.sub || '';
    setTimeout(() => $('arrive').classList.add('gone'), 4500);
  }

  // place names: the smallest named area under the player, at most 4 times a second
  // named streets as segments, for "which street am I on"
  const streetSegs = [];
  for (const p of data.paths) if (p.n && p.k === 'road') for (let i = 0; i + 3 < p.p.length; i += 2) streetSegs.push([p.p[i], p.p[i + 1], p.p[i + 2], p.p[i + 3], p.w / 2 + 5, p.n]);
  const streetAt = (x, z) => {
    let best = null, bd = Infinity;
    for (const [ax, az, bx, bz, r, n] of streetSegs) {
      const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L));
      const d = Math.hypot(x - ax - t * dx, z - az - t * dz);
      if (d < r && d < bd) { bd = d; best = n; }
    }
    return best;
  };
  const named = data.areas.filter(a => a.name).map(a => ({ name: a.name, rings: a.rings.map(toPts) })).map(a => ({ ...a, size: Math.abs(area(a.rings[0])) })).sort((a, b) => a.size - b.size);
  let placeAt = 0;
  const place = t => {
    if (t - placeAt < 250) return; placeAt = t;
    const p = player.pos, b = buildings.grid.at(p.x, p.z).find(b => b.name && inside(b.rings, p.x, p.z));
    const here = b?.name || streetAt(p.x, p.z), area = named.find(a => inside(a.rings, p.x, p.z))?.name;
    const town = Math.hypot(p.x - sp.x, p.z - sp.z) < 450 ? 'West Hartford Center' : 'West Hartford'; // the spawn is the Center
    setPlace(here || area || town, here ? area || town : area ? town : '');
  };

  const resize = () => {
    const w = innerWidth || 1280, h = innerHeight || 800; // a hidden pane can report 0x0
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); post.resize(w, h);
  };
  addEventListener('resize', resize); resize();

  const frame = dt => {
    player.update(dt);
    const fc = window.toolkit?.freeCam; // debug: a free camera { pos: [x, y, z], at: [x, y, z] }
    if (fc) { camera.position.set(...fc.pos); camera.lookAt(...fc.at); }
    daylight.update();
    sky.update(camera.position); trees.update(camera.position); grass.update(dt, player.pos, camera); poolClock.value += dt;
    place(performance.now());
    streets.update?.(camera.position);
    minimap.update();
    post.render(dt);
  };
  const minimap = createMinimap({ data, player, camera, mobile }); // round map top-left; M or a tap opens the full map
  const info = { name, mobile, buildings: buildings.stats, landmarks: landmarks.stats, pools: pools.stats, trees: trees.stats, grass: grass.info, shadows: shadows.info };
  installDebug({ renderer, frame, player, heightAt, info });
  window.toolkit.map = minimap;
  if (name === 'weha' && new URLSearchParams(location.search).get('nav') === '1') { // debug: the car graph, in this frame (town -> Center: town-world.js)
    const [s, w, n, e] = data.bbox, hx = (e - w) * 111320 * Math.cos(data.center[0] * Math.PI / 180) / 2, hz = (n - s) * 110574 / 2;
    import('./nav-debug.js').then(m => m.showNav({ scene, heightAt, toLocal: (x, z) => [1.0000169090553184 * x - 1273.1944730060666, z - 119.97279000036858],
      inside: (x, z) => Math.abs(x) <= hx && Math.abs(z) <= hz }));
  }
  window.toolkit.shadows = shadows; // shadows.info.force = true redraws the sun map every frame (bench the worst case)
  console.info('toolkit: built', info);

  let last = performance.now();
  renderer.setAnimationLoop(t => { frame(Math.min(0.1, (t - last) / 1000)); last = t; });
  clearTimeout(slow);
  bar(1, '');
  $('loading').classList.add('done');
}

main().catch(e => { console.error(e); if (!$('loading').classList.contains('error')) fail(`Something went wrong: ${e.message}`); });
