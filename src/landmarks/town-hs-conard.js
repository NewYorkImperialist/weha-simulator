// landmarks/town-hs-conard.js: Conard High School, 110 Beechwood Rd (town route).
//
// Sources: OSM (school area w43439080, building r2201608, entrances incl. the main door node, pitches, track
// r7311700, the Beechwood Rd driveways); the CT 2023 3D Buildings roof mesh sampled over footprint ct23/856452/0
// (heights below); CT ECO 2023 orthoimagery (roof layout and colours: white membrane with solar arrays on the 1957
// classroom cross and the gym, dark gravel on the low southern blocks, the brown metal hip roof of the entry pavilion,
// the curved walk canopy and the brown entrance canopy at the drop-off loop, the stadium); We-Ha's "From the West
// Hartford Archives: Conard High School" (Richard Butterfield's 1957 building: a three-storey curtain-wall classroom
// bar, white end walls, ribbed gym boxes; 1998 renovation added the larger entrance, a math wing, library and gym)
// and its 2015 photo of the brick sign on Beechwood Rd (red brick, cast-stone cap, red "CONARD High School" panel).
// No current ground photo of the facades was found (the We-Ha "current view" is Google Street View: not used), so
// wall colours and window rhythm of the 1998 parts are a best guess: red brick with ribbon windows.
//
// Grid turned 2 degrees; t east, s south, origin at the footprint's north-west corner. Parts (t, s m, roof m):
//   classroom bar 44-66 x 0-103, 15.2 | west arm 0-44 x 45-67, 12.2 | east arm 66-102 x 44-67, 12.2 | plant 102-118 x
//   40-57, 9.2 | east block 94-119 x 57-108, 8.2 | link 45-73 x 103-121, 7.2 | south-west block 2-60 x 121-159, 7.2
//   (courtyard) | gym 60-174 x 99-160, 12.2 | south blocks 10-131 x 159-215, 6.2-7.5 | entry pavilion 53-63 x 173-186
import { makeHS, HS } from './town-hs-kit.js';

const O = [354.207, 2768.380], DEG = -2;
const C = { brick: '#9b4c39', spandrel: '#d8d3c6', endWall: '#e9e5dc', roofWhite: '#e4e3de' };

export function conardMain(ctx) {
  const K = makeHS(ctx), F = K.frame(O, DEG), R = F.rect, at = F.xz;
  const ry = -DEG * Math.PI / 180;
  const B = (t0, t1, s0, s1, h, kind, opts = {}) => { const b = K.block(R(t0, t1, s0, s1), h, { wall: C.brick, ...opts }); b.kind = kind; return b; };
  const white = { roof: C.roofWhite }, dark = { roof: HS.roofDark }, grey = { roof: HS.roofGravel };
  B(43.6, 66, 0, 103, 15.2, 'bar', white);
  B(0, 43.8, 45.5, 67.3, 12.2, 'arm', white);
  B(66, 102.4, 44.2, 67, 12.2, 'arm', white);
  B(102.4, 117.5, 40.5, 56.7, 9.2, 'plant', dark);
  B(94.3, 118.6, 56.7, 108.4, 8.2, 'low', dark);
  B(45.2, 73.2, 103, 121.3, 7.2, 'low', dark);
  // south-west block round its small courtyard
  B(2.3, 41.5, 121.3, 159, 7.2, 'low', grey);
  B(41.5, 60.3, 121.3, 135.8, 7.2, 'low', grey);
  B(41.5, 60.3, 148.2, 159, 7.2, 'low', grey);
  B(53.9, 60.3, 135.8, 148.2, 7.2, 'low', grey);
  // gym block and its low aisles
  B(118.6, 172.4, 99.4, 159.7, 12.2, 'gym', white);
  B(60.3, 118.6, 130.5, 159.7, 12.2, 'gym', white);
  B(60.3, 118.6, 108.4, 130.5, 6.2, 'low', dark);
  B(172.4, 179.5, 118.4, 166.8, 6.5, 'low', white);
  // south blocks (library / offices / music, 1998), round a light well
  B(10, 41, 159, 192.8, 7.2, 'south', dark);
  B(41, 56.2, 159, 186.2, 7.2, 'south', dark);
  B(9, 13, 187, 195, 9, 'shaft', dark); B(23, 27, 187, 195, 9, 'shaft', dark); B(36, 40, 187, 195, 9, 'shaft', dark);
  B(69, 80.4, 159.7, 204.6, 6.2, 'south', dark);
  B(80.4, 87.9, 159.7, 170.9, 6.2, 'south', dark);
  B(80.4, 87.9, 199.5, 204.6, 6.2, 'south', dark);
  B(87.9, 106.7, 159.7, 204.6, 6.2, 'south', dark);
  B(106.7, 115.3, 159.7, 215, 7.5, 'south', dark);
  B(115.3, 131.2, 178, 215, 7.5, 'south', dark);
  B(114, 131.2, 177, 188.5, 8.5, 'south', dark);
  B(62.4, 69, 159.7, 202, 5.4, 'glass', dark);          // glazed entry hall running south to the loop

  const facing = E => {
    const dt = E.nx * F.u[0] + E.nz * F.u[1], ds = E.nx * F.v[0] + E.nz * F.v[1];
    return Math.abs(dt) > Math.abs(ds) ? (dt > 0 ? 'e' : 'w') : (ds > 0 ? 's' : 'n');
  };
  // continuous ribbon window per floor with a light spandrel band (the 1957 curtain-wall look)
  const curtain = (E, runs, y0, y1) => { for (const [r0, r1] of runs) if (r1 - r0 > 2) { E.box(r0 + 0.3, r1 - 0.3, y0 - 0.9, y0 - 0.15, -0.1, 0.06, C.spandrel); K.ribbon(E, r0 + 0.5, r1 - 0.5, y0, y1, { bay: 1.4 }); } };
  const groups = (E, runs, y0, y1, grp = 5, gap = 1.4) => {
    for (const [r0, r1] of runs) {
      if (r1 - r0 < 3) continue;
      const n = Math.max(1, Math.round((r1 - r0 - gap) / (grp + gap))), w = (r1 - r0 - gap) / n;
      for (let i = 0; i < n; i++) K.ribbon(E, r0 + gap + i * w, r0 + (i + 1) * w, y0, y1, { bay: 1.6 });
    }
  };
  K.buildBlocks((E, b, runsAt) => {
    const f = facing(E);
    if (b.kind === 'bar' || b.kind === 'arm') {
      // long sides: curtain-wall ribbons; the short ends: plain white panel walls, as in the 1957 photos
      const ends = b.kind === 'bar' ? (f === 'n' || f === 's') : (f === 'e' || f === 'w');
      if (ends) { for (const [r0, r1] of runsAt(b.h - 1)) E.box(r0 + 0.2, r1 - 0.2, 0.9, b.h - 0.8, -0.1, 0.05, C.endWall); return; }
      const fl = b.kind === 'bar' ? [[1.3, 3.4], [5.6, 7.7], [9.9, 12.0]] : [[1.4, 3.6], [6.0, 8.6]];
      for (const [y0, y1] of fl) curtain(E, runsAt(y1), y0, y1);
    } else if (b.kind === 'low' || b.kind === 'south') {
      groups(E, runsAt(3.0), 1.1, 2.9);
    } else if (b.kind === 'gym') {
      for (const [r0, r1] of runsAt(11)) if (r1 - r0 > 6) { E.box(r0 + 0.3, r1 - 0.3, 6.4, 7.0, -0.1, 0.08, HS.coping); groups(E, [[r0 + 1, r1 - 1]], 9.0, 10.6, 7, 2); }
    } else if (b.kind === 'plant') {
      for (const [r0, r1] of runsAt(8)) if (r1 - r0 > 3) E.plane(r0 + 1, r1 - 1, 5.5, 7.6, 0.03, '#7d7f80');   // louvres
    } else if (b.kind === 'glass') {
      for (const [r0, r1] of runsAt(4.6)) K.ribbon(E, r0 + 0.2, r1 - 0.2, 0.2, 4.6, { bay: 1.5 });
    }
  });

  // solar arrays on the white roofs (dark panels in rows, tilted a little)
  const solar = (t0, t1, s0, s1, y) => { for (let s = s0; s < s1 - 1.6; s += 2.4) { const [x, z] = at((t0 + t1) / 2, s + 0.8); K.add(new ctx.THREE.BoxGeometry(t1 - t0, 0.08, 1.7).rotateX(-0.18).rotateY(ry).translate(x, y + 0.45, z), HS.solar); } };
  solar(47, 63, 4, 30, 15.2); solar(47, 63, 38, 60, 15.2); solar(47, 63, 70, 96, 15.2);
  solar(8, 22, 50, 62, 12.2); solar(70, 98, 49, 62, 12.2);
  solar(68, 112, 136, 156, 12.2); solar(122, 168, 104, 156, 12.2);
  // cooling units on the plant room, rooftop units on the low blocks
  for (const [t, s] of [[106, 44], [106, 50], [113, 44], [113, 50]]) { const [x, z] = at(t, s); K.rtu(x, z, 9.25, 2.4, 2.4, 1.6, ry); }
  for (const [t, s, y] of [[100, 70, 8.2], [110, 90, 8.2], [20, 130, 7.2], [30, 150, 7.2], [20, 175, 7.2], [95, 180, 6.2], [72, 115, 6.2], [125, 200, 7.5], [80, 125, 6.2]]) { const [x, z] = at(t, s); K.rtu(x, z, y + 0.05, 2.6, 1.7, 1.2, ry); }

  // the entry pavilion: brick walls under a brown standing-seam hip roof, glass on its south and west faces
  {
    const r = R(52.6, 62.4, 173, 185.6);
    K.prism(r, K.foot, 5.6, C.brick);
    K.hip(K.insetRing(r, -0.5), 5.6, 8.4, 4.4, HS.brownMetal);
    for (const e of K.edges(r)) { const f = facing(e); if (f === 's' || f === 'w') K.ribbon(e, 1, e.len - 1, 0.3, 4.6, { bay: 1.3 }); }
  }
  // the curved walk canopy from the entry hall round to the brown canopy at the drop-off
  {
    const c = [84, 192], rad = 11.5, n = 8;
    for (let i = 0; i < n; i++) {
      const th = Math.PI - (i + 0.5) / n * Math.PI / 2, len = 2 * rad * Math.sin(Math.PI / 4 / n) + 0.2;
      const [x, z] = at(c[0] + rad * Math.cos(th), c[1] + rad * Math.sin(th));
      const yaw = ry - Math.atan2(Math.cos(th), -Math.sin(th));
      K.box(x, 3.6, z, len, 0.35, 2.6, '#55585c', yaw);
      if (i % 2 === 0) K.box(x, K.foot, z, 0.22, 3.6 - K.foot, 0.22, HS.steel, yaw);
    }
    // the brown entrance canopy over the doors at the loop, on four posts
    const [x, z] = at(83.1, 208);
    K.box(x, 4.2, z, 12.6, 0.45, 6.6, HS.brownMetal, ry);
    K.box(x, 4.08, z, 12.4, 0.12, 6.4, HS.soffit, ry);
    for (const [dt, ds] of [[-5.8, 2.9], [5.8, 2.9], [-5.8, -2.9], [5.8, -2.9]]) { const [px, pz] = at(83.1 + dt, 208 + ds); K.cyl(px, pz, 0.18, 0.18, K.foot, 4.2, HS.white, 8); }
  }
  // the name over the entrance hall, white letters on the south face of the pavilion's neighbour
  {
    const e = K.edges(R(87.9, 106.7, 159.7, 204.6)).find(e => facing(e) === 's');
    if (e) K.letters(e, 'CONARD HIGH SCHOOL', e.len / 2, 4.3, 0.55, HS.white, 0.02, 0.09);
  }
  // the brick sign on Beechwood Rd by the main drive (We-Ha 2015 photo): brick, cast-stone cap, red panel
  {
    const x = 471, z = 3109, g = K.gy(x, z), yaw = 0.32;
    K.box(x, g - 0.3, z, 4.6, 1.9, 0.6, C.brick, yaw);
    K.box(x, g + 1.6, z, 4.9, 0.18, 0.75, '#c8bfae', yaw);
    for (const sd of [1, -1]) {
      // panel on both faces: local z is the face normal after rotateY(yaw)
      const g2 = new ctx.THREE.PlaneGeometry(3.6, 0.85).rotateY(sd > 0 ? 0 : Math.PI).translate(0, 0, sd * 0.31).rotateY(yaw).translate(x, g + 0.95, z);
      K.add(g2, HS.red);
    }
  }
  // flagpole on the drop-off loop island (position a guess)
  K.flagpole(...at(60, 213), 11);
  return K.mesh();
}

// The football stadium east of the school, keyed by the press box footprint ct23/732630/0 (4 x 8 m, 5.7 m measured):
// home stands west of the field with the press box at their back, visitors' bleachers east, light poles, scoreboard.
export function conardStadium(ctx) {
  const K = makeHS(ctx), F = K.frame([540, 2900], -1), u = F.u, ry = 1 * Math.PI / 180;
  K.bleachers([553.3, 2970.4], [-u[0], -u[1]], 51, 12.6, 4.4, { rows: 17 });
  {
    const [x, z] = [544, 2972], g = K.gy(x, z), [t, s] = F.ts(x, z);
    K.box(x, g - 0.4, z, 4, 6.1, 8, HS.panel, ry);
    K.box(x, g + 5.7, z, 4.5, 0.25, 8.5, HS.roofDark, ry);
    for (const e of K.edges(F.rect(t - 2, t + 2, s - 4, s + 4))) if (e.nx * u[0] + e.nz * u[1] > 0.7) { e.plane(0.3, e.len - 0.3, g + 4.0, g + 5.2, 0.03, HS.glass); K.letters(e, 'CONARD', e.len / 2, g + 3.1, 0.6, HS.red, 0.02, 0.1); }
  }
  K.bleachers([646.5, 2964], [u[0], u[1]], 30, 9.5, 3.4, { rows: 12 });
  const mid = [597.6, 2967];
  for (const [x, z] of [[547, 2928], [547, 3002], [646, 2924], [646, 2997]]) K.lightPole(x, z, 24, mid);
  K.scoreboard(601, 3049, [601, 2960], { W: 8.5, H: 3.2, top: 8.5, head: 'CONARD', headCol: HS.red });
  return K.mesh();
}

// The gabled team / concession house east of the track (OSM w167456373; CT 2023: eave 3.9 m, ridge 5.6 m, 33 deg).
export function conardTeamHouse(ctx) {
  const K = makeHS(ctx), r = ctx.building.rings[0];
  let best = 0, bi = 0;
  for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > best) { best = l; bi = i; } }
  const p0 = r[bi], p1 = r[(bi + 1) % r.length], ul = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u = [(p1[0] - p0[0]) / ul, (p1[1] - p0[1]) / ul], v = [-u[1], u[0]];
  let s0 = 1e9, s1 = -1e9; for (const p of r) { const s = (p[0] - p0[0]) * v[0] + (p[1] - p0[1]) * v[1]; s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
  const W = s1 - s0, o = [p0[0] + v[0] * (s0 + W / 2), p0[1] + v[1] * (s0 + W / 2)];
  const ring = [[p0[0] + v[0] * s0, p0[1] + v[1] * s0], [p1[0] + v[0] * s0, p1[1] + v[1] * s0], [p1[0] + v[0] * s1, p1[1] + v[1] * s1], [p0[0] + v[0] * s1, p0[1] + v[1] * s1]];
  const rr = K.pos(ring);
  K.prism(rr, K.foot, 3.9, '#8f5444');
  K.gable(o, u, v, ul, W, 3.9, 5.6, '#6f7a86', '#8f5444', 0.4);
  for (const e of K.edges(rr)) if (e.len > 8) { e.plane(e.len / 2 - 0.55, e.len / 2 + 0.55, 0, 2.2, 0.03, HS.door); K.punched(e, 1, e.len / 2 - 1.5, 1.2, 2.3, { bay: 3, w: 1.2 }); K.punched(e, e.len / 2 + 1.5, e.len - 1, 1.2, 2.3, { bay: 3, w: 1.2 }); }
  return K.mesh();
}

// Baseball dugouts at the diamond north of the stadium (CT 2023 footprints, 3.0-3.1 m): facing the field.
const dugoutAt = facing => ctx => {
  const K = makeHS(ctx), [x0, z0, x1, z1] = ctx.building.box, L = Math.max(x1 - x0, z1 - z0);
  K.dugout((x0 + x1) / 2, (z0 + z1) / 2, facing, Math.max(6, L - 0.5), 2.6, { roof: HS.green });
  return K.mesh();
};
export const conardDugout1B = dugoutAt([0.1, -1]);   // ct23/732563/0, along the first-base line
export const conardDugout3B = dugoutAt([1, 0.1]);    // ct23/732554/0, along the third-base line

export const PROBE = [['x+000_z+002', 'ct23/856452/0', 'conardMain'], ['x+000_z+002', 'ct23/732630/0', 'conardStadium'],
  ['x+000_z+002', 'w167456373', 'conardTeamHouse'], ['x+000_z+002', 'ct23/732563/0', 'conardDugout1B'], ['x+000_z+002', 'ct23/732554/0', 'conardDugout3B']];
