// landmarks/town-home.js: a 1956 two-storey centre-hall colonial with an attached one-storey two-car garage wing, and
// its lot (driveway, front walk, beds, foundation shrubs, a small ornamental tree, an arborvitae row, a rear retaining
// wall). Town route only (keyed on its CT 2023 footprint id in index.js).
//
// Measured (CT 2023 3D Buildings roof mesh, CT ECO 2023 DSM/DEM and 3-inch orthoimagery, in town metres):
// - main block: walls ~11.8 x 8.8 m, gabled, ridge parallel to the street (runs ~12 deg west of north), eave 5.25 m
//   at the roof edge, ridge 8.1 m, pitch ~32 deg; exterior brick chimney centred on the south gable end.
// - garage wing to the north, set back ~1.4 m from the main front: ridge 4.94 m, eave 2.83 m, ridge parallel to the
//   main ridge; a rear cross-gabled bump (ridge 4.35 m) on its west side; a small chimney on its east slope.
// - ground: front lawn level (~41.8 m NAVD88); the back yard drops ~1.4 m beyond a curved stone retaining wall.
// Owner-provided (front): pale butter-yellow clapboard, white trim and shutters, 5 evenly spaced 6-over-6 windows
// upstairs, 2 + door + 2 downstairs (door slightly left of centre, white storm door, coach lamps), garage front: a
// small window, a dark grey-blue side door, a lamp, two white single-car doors with arched-top windows. The front was
// matched to an owner-supplied reference view. Guessed: the side and back windows and doors, the rear details.
import { makeBC } from './town-bishops-kit.js';

const C = {
  siding: '#e9dc7e', sidingLine: '#d8ca6e', trim: '#f2f0e8', shutter: '#eceae3', roof: '#6e625b', roofLine: '#5f544e',
  found: '#a7a299', glass: '#3b4553', brick: '#93503d', brickCap: '#7e4434', door: '#f4f2ec', sideDoor: '#4a5868',
  lampBlack: '#25262a', lampGlass: '#f0d79a', asphalt: '#6b6966', asphaltEdge: '#6a6b6d', flag: ['#a49a8b', '#9a8f80',
    '#b0a596', '#8f877c'], mulch: '#4b3a2e', stoneWall: '#8f877c', stoneCap: '#a09789',
  shrub: ['#3f5a32', '#4a6438', '#36512e', '#557040'], gold: '#b9a63e', redLeaf: '#7d3d2f', arbor: '#2f4a2c',
  trunk: '#5a4636', leaf: ['#5f7a3a', '#6b8442', '#56713a'],
};

export default function home(ctx) {
  const K = makeBC(ctx), { THREE } = ctx;
  // House frame: a runs along the front from the main block's south-east roof corner northward, b runs back (west).
  const F = K.axes([302.1, -1986.3], [-0.2073, -0.9784]);
  const W = (a, b) => F.xz(a, b);
  const gyA = (a, b) => { const [x, z] = W(a, b); return K.gy(x, z); };
  const rect = (a0, a1, b0, b1) => K.rect(F, a0, a1, b0, b1);
  // an edge frame on the wall line between (a0, b0) and (a1, b1), facing away from (ac, bc). The kit's frames are only
  // right-handed with side +1, so turn the line around (not the side) when it would face inward. E.sA(a, b) -> s.
  function wallE(a0, b0, a1, b1, ac, bc) {
    let [x0, z0] = W(a0, b0), [x1, z1] = W(a1, b1);
    const [xc, zc] = W(ac, bc);
    let E = K.frame(x0, z0, x1, z1, 1);
    if (E.nx * ((x0 + x1) / 2 - xc) + E.nz * ((z0 + z1) / 2 - zc) < 0) { [x0, z0, x1, z1] = [x1, z1, x0, z0]; E = K.frame(x0, z0, x1, z1, 1); }
    E.sA = (a, b) => { const [x, z] = W(a, b); return (x - E.ax) * E.ux + (z - E.az) * E.uz; };
    return E;
  }
  const foot = K.foot;

  // ---- massing ------------------------------------------------------------------------------------------------------
  // main block walls (roof outline a 0..12.06, b 0..9.28; 0.25 m eaves, 0.15 m rakes)
  const MA0 = 0.15, MA1 = 11.95, MB0 = 0.25, MB1 = 9.03, MEAVE = 5.42, MRIDGE = 8.1, MRC = (MB0 + MB1) / 2;
  K.prism(rect(MA0, MA1, MB0, MB1), foot, MEAVE, C.siding);
  K.gable(W(MA0, MRC), F.u, F.v, MA1 - MA0, MB1 - MB0, MEAVE, MRIDGE, C.roof, C.siding, 0.25);
  // garage wing (roof outline a 12.06..22.38, b 1.4..8.75)
  const GA0 = 11.9, GA1 = 22.2, GB0 = 1.65, GB1 = 8.55, GEAVE = 2.97, GRIDGE = 4.94, GRC = (GB0 + GB1) / 2;
  K.prism(rect(GA0, GA1, GB0, GB1), foot, GEAVE, C.siding);
  K.gable(W(GA0 + 0.1, GRC), F.u, F.v, GA1 - GA0 - 0.1, GB1 - GB0, GEAVE, GRIDGE, C.roof, C.siding, 0.25, [false, true]);
  // rear cross-gabled bump on the wing's west side (outline a 14.25..19.85, b ..12.0), ridge east-west
  const RA0 = 14.4, RA1 = 19.7, RB1 = 11.8, REAVE = 2.98, RRIDGE = 4.35;
  K.prism(rect(RA0, RA1, GB1 - 0.3, RB1), foot, REAVE, C.siding);
  K.gable(W((RA0 + RA1) / 2, 6.2), F.v, F.u, RB1 - 6.2, RA1 - RA0, REAVE, RRIDGE, C.roof, C.siding, 0.22, [false, true]);

  // ---- wall dressing --------------------------------------------------------------------------------------------------
  // clapboard lines, foundation, corner boards and frieze on every wall run (wall runs listed by hand: the parts overlap)
  function dress(E, top, { corners = true, lines = true } = {}) {
    E.box(-0.06, E.len + 0.06, foot, 0.45, -0.15, 0.05, C.found);
    if (lines) for (let y = 0.75; y < top - 0.3; y += 0.3) E.box(0, E.len, y - 0.02, y, -0.05, 0.018, C.sidingLine);
    if (corners) { E.box(-0.04, 0.16, 0.45, top - 0.13, -0.1, 0.05, C.trim); E.box(E.len - 0.16, E.len + 0.04, 0.45, top - 0.13, -0.1, 0.05, C.trim); }
    E.box(0, E.len, top - 0.4, top - 0.13, -0.1, 0.045, C.trim);   // frieze, kept under the roof's underside
  }
  const front = wallE(MA0, MB0, MA1, MB0, 6, 4.6), back = wallE(MA0, MB1, MA1, MB1, 6, 4.6);
  const south = wallE(MA0, MB0, MA0, MB1, 6, 4.6), northUp = wallE(MA1, MB0, MA1, MB1, 6, 4.6);
  const gFront = wallE(GA0, GB0, GA1, GB0, 17, 5), gNorth = wallE(GA1, GB0, GA1, GB1, 17, 5);
  const gBackS = wallE(MA1, GB1, RA0, GB1, 17, 5), gBackN = wallE(RA1, GB1, GA1, GB1, 17, 5);
  const rWest = wallE(RA0, RB1, RA1, RB1, 17, 9), rS = wallE(RA0, GB1, RA0, RB1, 17, 9), rN = wallE(RA1, GB1, RA1, RB1, 17, 9);
  for (const E of [front, back, south]) dress(E, MEAVE);
  for (const E of [gFront, gNorth, gBackS, gBackN]) dress(E, GEAVE);
  for (const E of [rWest, rS, rN]) dress(E, REAVE);
  // the main block's north gable shows above the wing roof: rake trim only
  // gable-end rakes (fascia boards) on the main block's two gable ends and the wing's north end
  function rake(E, eave, ridge, half) {
    const L = E.len, c = L / 2;
    const g = new THREE.Shape(); g.moveTo(-0.3, 0); g.lineTo(c, ridge - eave + 0.02); g.lineTo(L + 0.3, 0); g.lineTo(L + 0.3, -0.22); g.lineTo(c, ridge - eave - 0.22); g.lineTo(-0.3, -0.22); g.closePath();
    const geo = new THREE.ExtrudeGeometry(g, { depth: 0.06, bevelEnabled: false });
    const B = new THREE.Matrix4().makeBasis(new THREE.Vector3(E.ux, 0, E.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-E.nx, 0, -E.nz)).setPosition(E.ax + E.nx * 0.22, eave, E.az + E.nz * 0.22);
    // mirror check: the basis may be left-handed; ExtrudeGeometry is closed so either winding renders with DoubleSide
    K.add(geo.applyMatrix4(B), C.trim);
  }
  rake(south, MEAVE, MRIDGE); rake(northUp, MEAVE, MRIDGE); rake(gNorth, GEAVE, GRIDGE); rake(rWest, REAVE, RRIDGE);

  // ---- windows, shutters, doors -------------------------------------------------------------------------------------
  // a 6-over-6 double-hung sash: frame, glass, two vertical muntins, the meeting rail and a bar across each sash
  function sixSix(E, c, w, y0, y1, { shutters = true, panesH = 3 } = {}) {
    E.box(c - w / 2 - 0.1, c + w / 2 + 0.1, y0 - 0.1, y1 + 0.1, -0.08, 0.05, C.trim);
    E.plane(c - w / 2, c + w / 2, y0, y1, 0.065, C.glass);
    for (let k = 1; k < panesH; k++) { const s = c - w / 2 + (w * k) / panesH; E.box(s - 0.025, s + 0.025, y0, y1, 0.03, 0.085, C.trim); }
    const ym = (y0 + y1) / 2;
    E.box(c - w / 2, c + w / 2, ym - 0.04, ym + 0.04, 0.03, 0.09, C.trim);
    for (const yy of [(y0 + ym) / 2, (ym + y1) / 2]) E.box(c - w / 2, c + w / 2, yy - 0.02, yy + 0.02, 0.03, 0.085, C.trim);
    E.box(c - w / 2 - 0.16, c + w / 2 + 0.16, y0 - 0.17, y0 - 0.08, -0.08, 0.12, C.trim);  // sill
    E.box(c - w / 2 - 0.14, c + w / 2 + 0.14, y1 + 0.1, y1 + 0.22, -0.08, 0.08, C.trim);   // head casing
    if (shutters) for (const sd of [-1, 1]) {
      const s0 = c + sd * (w / 2 + 0.12), s1 = s0 + sd * 0.42, lo = Math.min(s0, s1), hi = Math.max(s0, s1);
      E.box(lo, hi, y0 - 0.08, y1 + 0.08, 0.02, 0.07, C.shutter);
      for (let y = y0 + 0.12; y < y1; y += 0.16) E.box(lo + 0.05, hi - 0.05, y - 0.012, y + 0.012, 0.07, 0.085, '#d9d7cf');  // louvres
    }
  }
  function coachLamp(E, s, y) {
    E.box(s - 0.05, s + 0.05, y - 0.1, y + 0.1, 0, 0.12, C.lampBlack);
    E.box(s - 0.11, s + 0.11, y - 0.05, y + 0.32, 0.12, 0.34, C.lampGlass);
    E.box(s - 0.14, s + 0.14, y + 0.32, y + 0.4, 0.1, 0.36, C.lampBlack);
    E.box(s - 0.12, s + 0.12, y - 0.1, y - 0.05, 0.12, 0.34, C.lampBlack);
  }
  const UP0 = 3.6, UP1 = 4.95, GR0 = 1.3, GR1 = 2.7, WW = 0.85;
  // front of the main block: 5 upstairs; downstairs 2 + door + 2, the door under the 3rd upstairs window (left of
  // centre) and a wider gap between bays 3 and 4 (positions fitted to the owner's reference view)
  const sOf = a => front.sA(a, MB0);
  const upA = [1.2, 3.35, 5.45, 8.35, 10.65];
  for (const a of upA) sixSix(front, sOf(a), WW, UP0, UP1);
  for (const i of [0, 1, 3, 4]) sixSix(front, sOf(upA[i]), WW, GR0, GR1);
  const dA = sOf(upA[2]);
  front.box(dA - 0.78, dA + 0.78, 0.45, 2.95, -0.1, 0.07, C.trim);          // surround with pilasters
  front.box(dA - 0.9, dA + 0.9, 2.95, 3.15, -0.1, 0.16, C.trim);            // flat cornice head
  // white six-panel door seen through a white full-view storm door
  front.plane(dA - 0.48, dA + 0.48, 0.55, 2.62, 0.075, C.door);
  for (const [y0, y1] of [[0.68, 1.35], [1.45, 2.05], [2.13, 2.5]]) for (const sd of [-1, 1])
    front.box(dA + sd * 0.22 - 0.16, dA + sd * 0.22 + 0.16, y0, y1, 0.07, 0.095, '#e6e3dc');
  front.box(dA - 0.5, dA + 0.5, 0.55, 0.68, 0.09, 0.15, C.door);             // storm door frame: bottom, sides, top
  for (const sd of [-1, 1]) front.box(dA + sd * 0.45 - 0.05, dA + sd * 0.45 + 0.05, 0.55, 2.64, 0.09, 0.15, C.door);
  front.box(dA - 0.5, dA + 0.5, 2.54, 2.64, 0.09, 0.15, C.door);
  front.box(dA - 0.4, dA + 0.4, 1.5, 1.56, 0.09, 0.14, C.door);              // its mid rail
  front.plane(dA - 0.2, dA + 0.2, 2.13, 2.45, 0.135, '#2e3540');            // the small dark window up top
  coachLamp(front, dA - 0.98, 1.85); coachLamp(front, dA + 0.98, 1.85);
  // stoop: two flagstone steps
  front.box(dA - 1.0, dA + 1.0, foot, 0.42, 0, 1.25, C.flag[0]);
  front.box(dA - 1.1, dA + 1.1, foot, 0.2, 1.25, 1.75, C.flag[1]);

  // south gable end: exterior brick chimney centred on the ridge, one window each side per floor (sides guessed)
  const sS = b => south.sA(MA0, b);
  for (const b of [2.0, 7.3]) { sixSix(south, sS(b), WW, UP0, UP1); sixSix(south, sS(b), WW, GR0, GR1); }
  const ch = sS(MRC);
  south.box(ch - 0.85, ch + 0.85, foot, 5.6, 0, 0.95, C.brick);              // wide base to the shoulder
  south.box(ch - 0.95, ch + 0.95, 5.6, 5.75, -0.05, 1.0, C.brickCap, 0);
  south.box(ch - 0.5, ch + 0.5, 5.75, MRIDGE + 0.75, 0.1, 0.85, C.brick);   // stack, just above the ridge
  south.box(ch - 0.58, ch + 0.58, MRIDGE + 0.62, MRIDGE + 0.8, 0.04, 0.92, C.brickCap);

  // back of the main block (guessed): 5 upstairs, kitchen windows + a back door downstairs
  const sB = a => back.sA(a, MB1);
  for (const a of upA) sixSix(back, sB(a), WW, UP0, UP1, { shutters: false });
  for (const a of [upA[0], upA[1], upA[4]]) sixSix(back, sB(a), WW, GR0, GR1, { shutters: false });
  back.box(sB(upA[3]) - 0.55, sB(upA[3]) + 0.55, 0.45, 2.7, -0.08, 0.06, C.trim);
  back.plane(sB(upA[3]) - 0.45, sB(upA[3]) + 0.45, 0.5, 2.6, 0.07, '#8d8a82');
  sixSix(back, sB(upA[2]), 1.3, GR0 + 0.2, GR1, { shutters: false, panesH: 4 });
  // the main block's north gable, above the wing roof (guessed: a window each side upstairs)
  const sN = b => northUp.sA(MA1, b);
  for (const b of [2.1, 7.6]) sixSix(northUp, sN(b), 0.7, UP0 + 0.1, UP1, { shutters: false });

  // garage wing front: a small window, the side door, a lamp, two white single-car doors with an arched top line
  const gw = a => gFront.sA(a, GB0);
  sixSix(gFront, gw(12.95), 0.6, 1.25, 2.15, { shutters: false, panesH: 2 });
  const sd = gw(15.2);
  gFront.box(sd - 0.55, sd + 0.55, 0.3, 2.35, -0.08, 0.06, C.trim);
  gFront.plane(sd - 0.45, sd + 0.45, 0.32, 2.25, 0.07, C.sideDoor);
  gFront.box(sd - 0.4, sd + 0.4, 1.55, 2.1, 0.07, 0.085, '#3a4654');
  coachLamp(gFront, gw(15.9), 1.75);
  function garageDoor(c, w, h) {
    const rise = 0.22, seg = 8;
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - rise);
    for (let i = 1; i < seg; i++) { const t = i / seg, x = w / 2 - w * t; sh.lineTo(x, h - rise + rise * Math.sin(Math.PI * t)); }
    sh.lineTo(-w / 2, h - rise); sh.closePath();
    const B = new THREE.Matrix4().makeBasis(new THREE.Vector3(-gFront.ux, 0, -gFront.uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(gFront.nx, 0, gFront.nz)).setPosition(gFront.ax, 0, gFront.az);
    const outline = (d, col, grow) => { const g = new THREE.ShapeGeometry(sh, 1); g.scale((w + grow * 2) / w, (h + grow) / h, 1); K.add(g.translate(-c, 0.02, d).applyMatrix4(B), col); };
    outline(0.03, C.trim, 0.14);     // casing
    outline(0.06, C.door, 0);        // the door
    // sections (seams) and raised panels, 4 across x 4 up
    for (let k = 1; k <= 3; k++) gFront.box(c - w / 2 + 0.03, c + w / 2 - 0.03, k * (h - rise) / 4 - 0.012, k * (h - rise) / 4 + 0.012, 0.06, 0.075, '#d3d0c8');
    for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) {
      const s = c - w / 2 + (w * (i + 0.5)) / 4, y0 = k * (h - rise) / 4 + 0.09, y1 = (k + 1) * (h - rise) / 4 - 0.09;
      gFront.box(s - w / 8 + 0.08, s + w / 8 - 0.08, y0, y1, 0.06, 0.09, '#f7f6f1');
    }
  }
  garageDoor(gw(17.3), 2.45, 2.15); garageDoor(gw(20.05), 2.45, 2.15);
  // wing north end and back (guessed): a window each
  const sGN = b => gNorth.sA(GA1, b);
  sixSix(gNorth, sGN(5.1), 0.75, 1.2, 2.3, { shutters: false });
  sixSix(rWest, rWest.len / 2, 1.5, 1.0, 2.3, { shutters: false, panesH: 4 });
  // wing chimney on the east slope near the ridge
  { const [x, z] = W(16.7, 4.35); K.box(x, GRIDGE - 1.0, z, 0.6, 1.6, 0.6, C.brick, -Math.atan2(F.u[1], F.u[0])); }
  // little plumbing vents on the main roof's back slope
  for (const a of [5.9, 8.6]) { const [x, z] = W(a, 6.2); K.cyl(x, z, 0.06, 0.06, MRIDGE - 1.2, MRIDGE - 0.75, '#3c3a3a', 6); }

  // ---- lot ------------------------------------------------------------------------------------------------------------
  // a flat polygon draped on the ground: clip a 1 m grid to the ring, lift every vertex above the terrain
  function drape(ring, col, lift = 0.05, cell = 1.0) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const P = [];
    const clipHalf = (poly, k, lim, keepAbove) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ia = keepAbove ? a[k] >= lim : a[k] <= lim, ib = keepAbove ? b[k] >= lim : b[k] <= lim; if (ia) out.push(a); if (ia !== ib) { const f = (lim - a[k]) / (b[k] - a[k]); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } } return out; };
    for (let x = x0; x < x1; x += cell) for (let z = z0; z < z1; z += cell) {
      let q = ring;
      q = clipHalf(q, 0, x, true); if (q.length < 3) continue; q = clipHalf(q, 0, x + cell, false); if (q.length < 3) continue;
      q = clipHalf(q, 1, z, true); if (q.length < 3) continue; q = clipHalf(q, 1, z + cell, false); if (q.length < 3) continue;
      const v = q.map(([px, pz]) => [px, K.gy(px, pz) + lift, pz]);
      for (let i = 1; i < v.length - 1; i++) P.push(...v[0], ...v[i + 1], ...v[i]);
    }
    if (!P.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    if (g.attributes.normal.getY(0) < 0) { for (let k = 0; k < P.length; k += 9) for (let c = 0; c < 3; c++) { const t = P[k + 3 + c]; P[k + 3 + c] = P[k + 6 + c]; P[k + 6 + c] = t; } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); }
    K.add(g, col);
  }
  // driveway (ortho 2023): from the garage doors east to the curb, flaring out to the north at the street
  drape([W(14.9, GB0 - 0.02), [301.5, -2001.3], [306.0, -2002.4], [309.5, -2003.2], [313.5, -2003.7], [317.4, -2003.9],
    [313.2, -2008.4], [310.6, -2011.2], [308.0, -2009.8], [305.0, -2009.0], [301.0, -2008.3], W(22.3, GB0 - 0.02)], C.asphalt, 0.05);
  // front walk (flagstones): from the driveway, curving along the front beds to the stoop
  const walk = [[299.9, -2001.2], [301.9, -1999.4], [302.9, -1997.2], [303.25, -1994.6], [303.1, -1992.8]];
  { let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < walk.length - 1; i++) {
      const [ax, az] = walk[i], [bx, bz] = walk[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux;
      for (let t = 0; t < L - 0.05; t += 0.62) for (const side of [-1, 1]) {
        const t0 = t + 0.03 + rnd() * 0.05, t1 = Math.min(L, t + 0.58), s0 = side < 0 ? -0.62 : 0.03, s1 = side < 0 ? -0.03 : 0.62;
        const q = [[t0, s0], [t1, s0 + rnd() * 0.05], [t1, s1], [t0, s1 - rnd() * 0.05]].map(([tt, ss]) => [ax + ux * tt + nx * ss, az + uz * tt + nz * ss]);
        drape(q, C.flag[Math.floor(rnd() * 4)], 0.06, 2);
      }
    }
    // the last bit from the walk's end to the stoop
    drape([W(4.7, -1.75), W(6.4, -1.75), W(6.4, -2.75), W(4.7, -2.75)], C.flag[2], 0.06, 2);
  }
  // mulch beds along the front of the main block and the wing's south end
  drape([W(0.0, MB0 - 0.05), W(4.5, MB0 - 0.05), W(4.5, -1.9), W(0.0, -1.9)], C.mulch, 0.035);
  drape([W(6.6, MB0 - 0.05), W(12.0, MB0 - 0.05), W(12.2, -1.9), W(6.6, -1.9)], C.mulch, 0.035);
  drape([W(12.0, GB0 - 0.05), W(14.6, GB0 - 0.05), W(14.6, 0.4), W(12.0, -0.2)], C.mulch, 0.035);
  const blob = (x, z, r, h, col, y0 = null) => { const g = new THREE.IcosahedronGeometry(1, 1); g.scale(r, h / 2, r); K.add(g.translate(x, (y0 ?? K.gy(x, z)) + h / 2 - 0.08, z), col); };
  // foundation shrubs (yews / boxwood) under the front windows
  { let k = 0; for (const a of [0.7, 1.9, 3.1, 4.1, 7.0, 10.0, 11.2]) { const [x, z] = W(a, -0.75); blob(x, z, 0.55, 0.95, C.shrub[k++ % 4]); }
    for (const a of [12.5, 13.7]) { const [x, z] = W(a, 1.0); blob(x, z, 0.45, 0.8, C.shrub[k++ % 4]); } }
  blob(303.8, -1988.3, 0.8, 1.15, C.shrub[2]);     // the corner shrub (ortho: a round shrub at the south-east corner)
  blob(302.5, -1989.1, 0.6, 0.95, C.redLeaf);       // one muted burgundy
  // multi-stem ornamental tree on the lawn off the main block's left (south) corner (owner's reference view)
  { const x = 307.6, z = -1987.2, y = K.gy(x, z);
    for (const [dx, dz, lean] of [[0, 0, 0], [0.25, 0.15, 0.5], [-0.2, 0.2, -0.5]]) K.cyl(x + dx, z + dz, 0.07, 0.05, y - 0.1, y + 2.6, C.trunk, 5);
    blob(x, z, 1.9, 2.4, C.leaf[1], y + 2.0); blob(x + 0.8, z - 0.5, 1.3, 1.8, C.leaf[0], y + 2.9); blob(x - 0.7, z + 0.4, 1.2, 1.7, C.leaf[2], y + 3.4); blob(x + 0.1, z + 0.2, 1.0, 1.3, C.leaf[0], y + 4.2); }
  // the small ornamental tree in the bed right of the door (ortho: a dark crown at the wall)
  { const [x, z] = W(8.5, -1.3), y = K.gy(x, z);
    K.cyl(x, z, 0.09, 0.06, y - 0.1, y + 1.4, C.trunk, 6);
    blob(x, z, 1.3, 1.6, C.leaf[0], y + 1.2); blob(x + 0.5, z - 0.4, 0.9, 1.2, C.leaf[1], y + 2.1); blob(x - 0.4, z + 0.3, 0.8, 1.1, C.leaf[2], y + 2.3); }
  // mid-lawn shrub cluster (ortho) with a small conifer in front
  blob(309.4, -1999.6, 1.5, 0.9, C.shrub[1]); blob(310.4, -2000.5, 1.0, 0.75, C.shrub[3]); blob(308.4, -2000.4, 0.9, 0.7, C.shrub[0]);
  blob(311.5, -1999.2, 0.35, 1.0, C.shrub[2]);     // the small upright shrub in front, toward the street
  // arborvitae row along the south side of the front lawn (ortho shadows + DSM ~3 m)
  for (let i = 0; i < 16; i++) { const t = i / 15, x = 294.6 + (311.8 - 294.6) * t, z = -1982.4 + (-1985.2 + 1982.4) * t, y = K.gy(x, z), h = 2.8 + ((i * 37) % 7) * 0.08;
    K.cyl(x, z, 0.5, 0.05, y - 0.1, y + h, C.arbor, 7); }
  // conifers along the north lot line, west of the driveway's north edge (ortho tops, DSM 4-5 m)
  for (let i = 0; i < 7; i++) { const t = i / 6, x = 287.0 + (297.0 - 287.0) * t, z = -2011.3 + (-2012.2 + 2011.3) * t, y = K.gy(x, z), h = 4.2 + ((i * 53) % 5) * 0.15;
    K.cyl(x, z, 0.65, 0.06, y - 0.1, y + h, C.arbor, 7); }
  // curved stone retaining wall behind the house: the back yard sits ~1.4 m lower (DEM)
  const wall = [[288.4, -2010.8], [285.6, -2009.0], [283.9, -2006.2], [283.4, -2002.0], [283.5, -1998.0], [284.2, -1994.5]];
  for (let i = 0; i < wall.length - 1; i++) {
    const [ax, az] = wall[i], [bx, bz] = wall[i + 1], L = Math.hypot(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2;
    const ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux;   // n points east (house side) for this winding
    const hiY = Math.max(K.gy(mx + nx * 0.8, mz + nz * 0.8), K.gy(mx, mz) + 0.45) + 0.12, loY = Math.min(K.gy(mx - nx * 0.8, mz - nz * 0.8), K.gy(mx, mz)) - 0.3;
    const ry = -Math.atan2(uz, ux);
    K.box(mx, loY, mz, L + 0.1, hiY - loY, 0.45, C.stoneWall, ry);
    K.box(mx, hiY, mz, L + 0.12, 0.08, 0.55, C.stoneCap, ry);
  }
  return K.mesh();
}
