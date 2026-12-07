// nav-debug.js: the car graph (data/tiles/weha-town/nav.json, tools/build_nav.py) drawn over the world, for checking it.
// Only with ?nav=1: main.js / town-world.js import this module and fetch nav.json only then, so the default page pays
// nothing. Three draw calls: edges as lines coloured by class (light lines are ramps), chevrons along one-way edges in
// the direction of travel, and a dot just short of each edge end that has a control (red signal, yellow stop, cyan
// yield, magenta all-way stop). toolkit.nav holds the decoded graph.
import * as THREE from 'three';

const CLASS_COLOR = { motorway: 0x3d8bff, motorway_link: 0x8fc0ff, trunk: 0xff3b2f, trunk_link: 0xff9a94, primary: 0xff6a1a,
  primary_link: 0xffb48a, secondary: 0xffa31a, secondary_link: 0xffd08a, tertiary: 0xffe23d, tertiary_link: 0xfff1a0,
  unclassified: 0xd8d8d8, residential: 0xffffff, living_street: 0xc8ffc8, service: 0x9a9a9a, road: 0xbbbbbb };
const CTL_COLOR = [0, 0xff2020, 0xffd400, 0x20e0ff, 0xff40ff];
const LIFT = 1.2; // metres above the ground (or the deck line) so the lines clear the road surface

export function decodeNav(J) {
  const W = J.edge_fields.length, nodes = [], edges = [];
  for (let i = 0; i < J.nodes.length; i += 2) nodes.push([J.nodes[i] / 10, J.nodes[i + 1] / 10]);
  let g = 0;
  for (let i = 0; i < J.edges.length; i += W) {
    const [a, b, cls, name, flags, lf, lb, mph, layer, ca, cb, n] = J.edges.slice(i, i + W);
    const pts = [nodes[a]];
    let [x, z] = [Math.round(nodes[a][0] * 10), Math.round(nodes[a][1] * 10)];
    for (let k = 0; k < n; k++, g += 2) { x += J.geom[g]; z += J.geom[g + 1]; pts.push([x / 10, z / 10]); }
    pts.push(nodes[b]);
    edges.push({ a, b, cls: J.classes[cls], name: name >= 0 ? J.names[name] : null, oneway: !!(flags & 1), bridge: !!(flags & 2),
      tunnel: !!(flags & 4), roundabout: !!(flags & 8), link: !!(flags & 16), lanes: [lf, lb], mph, layer, ctl: [ca, cb], pts });
  }
  return { nodes, edges, stats: J.stats };
}

// toLocal: town metres -> this world's frame; heightAt: ground height in this world's frame; inside(x, z): optional, in
// the local frame: draw only edges with a point inside (the Center-only world has ground only in its own box)
export async function showNav({ scene, heightAt, toLocal = (x, z) => [x, z], inside = null, url = 'data/tiles/weha-town/nav.json' }) {
  const res = await fetch(url);
  if (!res.ok) { console.warn('nav: could not load', url); return null; }
  const nav = decodeNav(await res.json());
  const line = [], lineC = [], chev = [], chevC = [], dot = [], dotC = [], c = new THREE.Color();
  for (const e of nav.edges) {
    const P = e.pts.map(([x, z]) => toLocal(x, z));
    if (inside && !P.some(p => inside(...p))) continue;
    // a bridge or tunnel: straight between its ends' heights (the ground under it is the road it crosses)
    const ya = heightAt(...P[0]), yb = heightAt(...P[P.length - 1]);
    const L = [0]; for (let k = 1; k < P.length; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
    const total = L[L.length - 1] || 1;
    const Y = P.map((p, k) => (e.bridge || e.tunnel || e.layer ? ya + (yb - ya) * L[k] / total : heightAt(...p)) + LIFT + (e.cls.startsWith('motorway') ? 0.3 : 0));
    c.setHex(CLASS_COLOR[e.cls] ?? 0xffffff);
    for (let k = 1; k < P.length; k++) { line.push(P[k - 1][0], Y[k - 1], P[k - 1][1], P[k][0], Y[k], P[k][1]); lineC.push(c.r, c.g, c.b, c.r, c.g, c.b); }
    const at = s => { let k = 1; while (k < L.length - 1 && L[k] < s) k++; const u = (s - L[k - 1]) / ((L[k] - L[k - 1]) || 1);
      const dx = P[k][0] - P[k - 1][0], dz = P[k][1] - P[k - 1][1], d = Math.hypot(dx, dz) || 1;
      return [P[k - 1][0] + dx * u, Y[k - 1] + (Y[k] - Y[k - 1]) * u, P[k - 1][1] + dz * u, dx / d, dz / d]; };
    if (e.oneway) for (let s = Math.min(20, total / 2); s < total; s += 40) { // chevrons pointing the way traffic goes
      const [x, y, z, dx, dz] = at(s), h = 2.5, w = 2;
      chev.push(x - dx * h + dz * w, y, z - dz * h - dx * w, x, y, z, x, y, z, x - dx * h - dz * w, y, z - dz * h + dx * w);
      for (let k = 0; k < 4; k++) chevC.push(c.r, c.g, c.b);
    }
    for (const [end, s] of [[0, Math.min(6, total / 3)], [1, Math.max(total - 6, total * 2 / 3)]]) {
      if (!e.ctl[end]) continue;
      const [x, y, z] = at(s); dot.push(x, y + 0.5, z); c.setHex(CTL_COLOR[e.ctl[end]]); dotC.push(c.r, c.g, c.b);
    }
  }
  const geo = (pos, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; };
  const group = new THREE.Group(); group.name = 'nav-debug';
  const lm = new THREE.LineBasicMaterial({ vertexColors: true, depthTest: true, fog: false });
  group.add(new THREE.LineSegments(geo(line, lineC), lm), new THREE.LineSegments(geo(chev, chevC), lm),
    new THREE.Points(geo(dot, dotC), new THREE.PointsMaterial({ vertexColors: true, size: 7, sizeAttenuation: false, depthTest: false, fog: false })));
  group.children.forEach(o => { o.frustumCulled = false; o.renderOrder = 10; });
  scene.add(group);
  const legend = document.createElement('div');
  legend.style.cssText = 'position:fixed;right:8px;bottom:28px;z-index:20;font:11px/1.35 system-ui,sans-serif;color:#fff;background:#000a;padding:6px 8px;border-radius:6px;pointer-events:none';
  const sw = (hex, t, dotted) => `<span style="display:inline-block;width:${dotted ? 8 : 14}px;height:${dotted ? 8 : 3}px;${dotted ? 'border-radius:50%;' : ''}background:#${hex.toString(16).padStart(6, '0')};margin-right:5px;vertical-align:middle"></span>${t}`;
  legend.innerHTML = `<b>nav graph</b> ${nav.edges.length} edges, ${nav.nodes.length} junctions<br>` +
    [['motorway', 'motorway'], ['trunk', 'trunk'], ['primary', 'primary'], ['secondary', 'secondary'], ['tertiary', 'tertiary'], ['residential', 'residential'], ['service', 'service']]
      .map(([k, t]) => sw(CLASS_COLOR[k], t)).join('<br>') + '<br>(light: ramps; chevrons: one-way)<br>' +
    [[1, 'signal'], [2, 'stop'], [3, 'yield'], [4, 'all-way stop']].map(([k, t]) => sw(CTL_COLOR[k], t, true)).join('<br>');
  document.body.appendChild(legend);
  if (globalThis.toolkit) globalThis.toolkit.nav = { ...nav, group, legend };
  console.info('nav: overlay', nav.stats);
  return { nav, group };
}
