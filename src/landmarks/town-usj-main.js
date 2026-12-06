// landmarks/town-usj-main.js: University of Saint Joseph, 1678 Asylum Ave (town route): McDonough Hall (1936, the
// Administration and Science Building, with the gold-domed cupola), the Connor Chapel of Our Lady (1965-66), the
// Pope Pius XII Library, the Bruyette Athenaeum and Lynch Hall around the main lawn.
//
// Sources: OSM (w31731296 McDonough, w156738149 chapel, w31705873 library, w31705876 Athenaeum, w31705874 Lynch;
// w31730530 campus), the USJ campus map (usj.edu/campusmap, July 2026: building numbers and names), CT 3D Buildings
// 2023 roof meshes (per-cell heights in each builder), CT ECO Ortho_2023 (roof plans and colours). Ground photos:
// Wikimedia Commons "USJ Campus Promo 431" (McDonough from the lawn: red brick, limestone ground storey, pedimented
// end pavilions, four-column portico, white cupola with a gold dome); historicbuildingsct.com McDonough Hall and
// "The Connor Chapel of Our Lady" (low brick cross with tall narrow windows, a cast-stone coping, an octagonal
// clerestory drum with vertical glazing, a slim lantern and cross). No ground photo of the library, Athenaeum or
// Lynch Hall: walls and windows follow the campus style and the roofs follow the ortho and the CT mesh (guessed).
import { makeUJ, UJ } from './town-usj-kit.js';

// McDonough Hall (CT ct23/856212/0, OSM w31731296). An H: north and south wings with gables to the west lawn
// (ridges 18.0 along x, eaves ~14.9), a spine between (ridge 18.9 along z), a cross gable over the portico (20.8),
// the cupola at (2297, -2036) to 34.4; a one-storey rear wing to the east (6.1). Four storeys, the ground one stone.
export function mcdonough(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2300, -2035);
  const E0 = 14.9, stone = 4.3;
  const skin = [stone, UJ.lime];   // the limestone ground storey (was a skin box 1.5 cm off the brick: it z-fought from ~30 m)
  const north = K.gableHall(fr, 2286.4, -2068.5, 2316.6, -2056.6, { along: 'x', eave: E0, ridge: 18.0, n: 4, skin, dress: e => { e.band(stone, stone + 0.3, 0.12, UJ.lime); } });
  const south = K.gableHall(fr, 2284.1, -2013.3, 2314.4, -2001.6, { along: 'x', eave: E0, ridge: 18.0, n: 4, skin, dress: e => { e.band(stone, stone + 0.3, 0.12, UJ.lime); } });
  K.gableHall(fr, 2289.4, -2056.7, 2308.8, -2013.2, { along: 'z', eave: E0, ridge: 18.9, n: 4, skin, others: [north.r, south.r], dress: e => {
    e.band(stone, stone + 0.3, 0.12, UJ.lime);
    if (e.nx < -0.7) {                                                            // the west front: portico at the middle
      const c = e.len / 2;
      e.box(c - 5.2, c + 5.2, K.foot, E0, -0.1, 0.4, UJ.brick);
      e.box(c - 5.26, c + 5.26, K.foot, stone, -0.1, 0.47, UJ.lime);   // (clear of the brick block's faces)
      K.portico(e, c - 4.4, c + 4.4, 1.6, stone, 12.6, { n: 4, rise: 2.4, r: 0.42, steps: false });
      for (const s of [c - 2.9, c, c + 2.9]) { K.win(e, s, 1.2, 5.3, 7.4, { d: 0.42 }); K.win(e, s, 1.2, 8.8, 10.9, { d: 0.42 }); }
      e.box(c - 1.3, c + 1.3, 0, 3.2, 2.2, 2.27, UJ.door); e.box(c - 1.7, c + 1.7, 3.2, 3.5, 2.1, 2.35, UJ.white);
      for (const s of [c - 3, c + 3]) e.box(s - 0.7, s + 0.7, 1.0, 3.0, 2.2, 2.25, UJ.glass);
    }
  } });
  // cross gable over the portico, ridge 20.8, running west from the spine ridge
  const [cx, cz] = fr.P(2289.2, -2035);
  K.gable([cx, cz], [1, 0], [0, 1], 9, 10.4, E0, 20.8, UJ.slate, UJ.brick, 0.3, [false, false]);
  // the rear one-storey wing (east)
  K.block(fr.rect(2308.6, -2041, 2316.0, -2028.4), 6.1, { n: 1, others: [] });
  // dormers on the spine's slopes and the wings' long sides
  for (const e of K.outerEdges(fr.rect(2289.4, -2056.7, 2308.8, -2013.2), [north.r, south.r])) if (e.len > 30) K.dormers(e, 3, 14, E0, 9.7, 4.0, { n: 2 }), K.dormers(e, e.len - 14, e.len - 3, E0, 9.7, 4.0, { n: 2 });
  K.chimney(...fr.P(2316, -2062.5), 15, 21.6, 1.4, 2.2);
  K.chimney(...fr.P(2286, -2007), 15, 20.0, 1.2, 1.8);
  // the cupola on the spine ridge
  const [tx, tz] = fr.P(2297.5, -2036.2);
  K.cupola(tx, tz, 18.2, 2.3, { base: 4.4, belfry: 5.0, dome: UJ.gold, finial: 3.0, octagon: true });
  return K.mesh();
}

// Connor Chapel of Our Lady (ct23/856211/0, OSM w156738149), 1965-66. A Greek-cross plan: arms 8.1 high (flat,
// coped), lower 5.0 porch/sacristy blocks at the west, an octagonal drum over the crossing rising to ~14 at its
// rim (15.5 at the roof's middle), and the lantern + cross from the mesh's 21.3 spike (the cross reads higher in the
// photo: modelled to 24).
export function chapel(ctx) {
  const K = makeUJ(ctx), { THREE } = ctx, fr = K.frame(2068, -2044);
  const brick = '#a5573f', coping = UJ.lime;
  const arms = [fr.box(2056, -2063, 2074, -2025), fr.box(2050, -2054, 2089, -2034)];
  const slits = e => {                                                           // tall narrow dark windows in groups
    if (e.len < 4) return;
    const c = e.len / 2, n = Math.max(2, Math.min(6, Math.floor(e.len / 2.2)));
    for (let i = 0; i < n; i++) { const s = c + (i - (n - 1) / 2) * 1.25; e.plane(s - 0.3, s + 0.3, 1.0, 6.9, 0.03, '#2c2f3c'); e.box(s - 0.36, s + 0.36, 0.85, 1.0, -0.05, 0.12, coping); }
  };
  for (const [i, r] of arms.entries()) K.block(r, 8.1, { wall: brick, coping, cap: UJ.membraneDark, windows: false, others: [arms[1 - i]].filter(Boolean), dress: slits });
  K.block(fr.box(2046, -2056, 2056, -2034), 5.0, { wall: brick, coping, cap: UJ.membraneDark, windows: false, others: arms, dress: e => {
    if (e.nx < -0.7) { const c = e.len / 2; e.box(c - 2, c + 2, 0, 3.2, 0, 0.06, UJ.glassDark); e.box(c - 2.6, c + 2.6, 3.2, 3.6, -0.1, 1.4, coping); }
  } });
  // octagonal drum with vertical glazing, flat copper roof rising to the lantern
  const [ox, oz] = fr.P(2068.5, -2044.5), R = 7.6;
  K.cyl(ox, oz, R, R, 7.9, 10.2, UJ.lime, 8);
  K.cyl(ox, oz, R - 0.1, R - 0.1, 10.2, 13.6, '#3a404c', 8);
  for (let k = 0; k < 8; k++) for (let j = 1; j < 6; j++) {                       // vertical mullions
    const a = (k + j / 6) * Math.PI / 4 + Math.PI / 8, rr = R * Math.cos(Math.PI / 8) / Math.cos(((j / 6) - 0.5) * Math.PI / 4);
    K.box(ox + Math.sin(a) * rr, 10.2, oz + Math.cos(a) * rr, 0.14, 3.4, 0.14, UJ.lime, a);
  }
  K.cyl(ox, oz, R + 0.25, R + 0.25, 13.6, 14.2, UJ.lime, 8);
  K.cyl(ox, oz, R + 0.2, 1.4, 14.2, 15.6, UJ.copperGreen, 8);
  // the lantern: a slim dark box on a plinth, then the cross
  K.box(ox, 15.5, oz, 1.6, 1.0, 1.6, UJ.lime);
  K.add(new THREE.CylinderGeometry(0.55, 0.75, 4.6, 8).translate(ox, 16.5 + 2.3, oz), '#3b4250');
  K.box(ox, 21.1, oz, 1.2, 0.4, 1.2, UJ.lime);
  K.box(ox, 21.5, oz, 0.18, 2.6, 0.18, UJ.white); K.box(ox, 23.2, oz, 1.2, 0.16, 0.18, UJ.white);
  return K.mesh();
}

// Pope Pius XII Library (ct23/721493/0, OSM w31705873; closed for renovation until 2027 per the campus map). CT 3D:
// a hip-edged three-storey front range along the north (z -1987..-1972: 14.9 at its ridge, ~11-13 at the eaves), a
// flat two-storey reading-room block behind it (7.2) and a lower wing at the south-west (5.8 / 4.3).
export function library(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2270, -1968);
  const front = fr.box(2244, -1992, 2295, -1972);
  K.hall(front, { eave: 11.2, ridge: 14.9, n: 3, bay: 3.0 });
  const back = fr.box(2244, -1972, 2295, -1953.5);
  K.block(back, 7.2, { n: 2, others: [front], bay: 3.4, w: 2.0 });
  const sw = fr.box(2240, -1953.5, 2264, -1940);
  K.block(sw, 5.7, { n: 1, others: [back], bay: 3.0 });
  // the entrance on the north front: a limestone frontispiece with a pediment
  for (const e of K.outerEdges(front)) if (e.nz < -0.7 && e.len > 20) {
    const c = e.len / 2;
    e.box(c - 4, c + 4, K.foot, 11.2, -0.1, 0.35, UJ.lime);
    K.pediment(e, c - 4.3, c + 4.3, 11.2, 1.8, { d: 0.35 });
    e.box(c - 1.4, c + 1.4, 0, 3.2, 0.35, 0.42, UJ.glassDark);
    K.win(e, c, 3.0, 4.5, 9.8, { d: 0.36 });
    K.steps(e, c - 3, c + 3, 0.6, 2.4, UJ.lime);
    K.text(e, c, 3.6, 'POPE PIUS XII LIBRARY', { h: 0.3, col: UJ.charcoal, d: 0.44, w: 7.2 });
  }
  return K.mesh();
}

// Bruyette Athenaeum (ct23/721492/0, OSM w31705876): Hoffman Auditorium and the art museum. CT 3D: a broad
// hip-edged roof at 10.8-11.0 with a flat middle (eaves ~8), the stage house standing to 11.6, a round bay on the
// east (the ortho's little rotunda).
export function athenaeum(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2168, -1970);
  const main = fr.box(2137, -1990, 2185, -1949);
  K.hall(main, { eave: 8.0, ridge: 11.0, n: 2, bay: 3.6, w: 1.5, inset: 5.0 });
  const sw = fr.box(2137, -2000, 2153, -1990);
  K.hall(sw, { eave: 8.0, ridge: 10.9, n: 2, others: [main] });
  // the entrance portico on the south (towards Lynch Hall and Asylum Ave)
  for (const e of K.outerEdges(main)) if (e.nz > 0.7 && e.len > 20) {
    const c = e.len / 2;
    K.portico(e, c - 5, c + 5, 3.0, 0.6, 7.2, { n: 4, rise: 1.8, r: 0.34 });
    e.box(c - 3.5, c + 3.5, 0, 3.0, 0, 0.05, UJ.glassDark);
    K.text(e, c, 8.15, 'BRUYETTE ATHENAEUM', { h: 0.3, col: UJ.charcoal, d: 3.15, w: 8.5 });
  }
  // round bay on the east side
  const [bx, bz] = fr.P(2186.5, -1968);
  K.cyl(bx, bz, 3.2, 3.2, K.foot, 7.6, UJ.brick, 12);
  K.cyl(bx, bz, 3.35, 3.35, 7.6, 8.0, UJ.white, 12);
  K.cyl(bx, bz, 3.4, 0.4, 8.0, 9.6, UJ.slate, 12);
  return K.mesh();
}

// Helen Lynch Hall (OSM w31705874, CT ct23/721491/0). CT 3D: a U open to the north: the main range along the
// south (hip, eaves ~8, ridge 11.0) with two wings back (ridges 11.0 along z at x ~2193 and ~2228), 2.5 storeys.
export function lynch(ctx) {
  const K = makeUJ(ctx), fr = K.frame(2210, -1940);
  const front = fr.box(2185, -1946, 2238, -1930);
  const wW = fr.box(2185, -1960, 2201, -1946), wE = fr.box(2222, -1960, 2238, -1946);
  K.hall(front, { eave: 8.0, ridge: 11.0, n: 2, others: [wW, wE].filter(Boolean) });
  K.hall(wW, { eave: 8.0, ridge: 11.0, n: 2, others: [front] });
  K.hall(wE, { eave: 8.0, ridge: 11.0, n: 2, others: [front] });
  for (const e of K.outerEdges(front)) if (e.nz > 0.7 && e.len > 20) {         // the south front: central pediment
    const c = e.len / 2;
    e.box(c - 4.2, c + 4.2, K.foot, 8.0, -0.1, 0.4, UJ.brick);
    K.pediment(e, c - 4.4, c + 4.4, 8.0, 2.2, { d: 0.4, oculus: 0.55 });
    e.box(c - 1.2, c + 1.2, 0, 3.0, 0.4, 0.48, UJ.door);
    e.box(c - 1.7, c + 1.7, 3.0, 3.4, 0.3, 0.55, UJ.lime);
    K.steps(e, c - 2.5, c + 2.5, 0.5, 2.0, UJ.lime);
    K.dormers(e, 3, c - 5, 8.0, 5, 3.0, { n: 3, w: 1.3, h: 1.3 }); K.dormers(e, c + 5, e.len - 3, 8.0, 5, 3.0, { n: 3, w: 1.3, h: 1.3 });
  }
  return K.mesh();
}
