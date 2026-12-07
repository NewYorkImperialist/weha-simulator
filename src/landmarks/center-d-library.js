// landmarks/center-d-library.js: the Noah Webster Memorial Library, 20 South Main Street (OSM w146536144), the town's
// main public library, east of South Main with the Noah Webster statue in its plaza to the south-west (the statue is
// built in town-hall.js at (17.4, 122.6); nothing here touches the plaza).
//
// From the photos (Wikimedia Commons, Aug 2008: "Noah Webster Memorial Library facade", "... and Noah Webster statue",
// "Outside the library at Blue Back Square"):
// - West front on South Main: a two-storey red-brick Georgian pavilion under a slate gable whose end is a full white
//   pediment with a round louvred oculus; a white semicircular porch of four columns carries a black iron balcony
//   railing, NOAH WEBSTER MEMORIAL / WEST HARTFORD PUBLIC LIBRARY on its frieze, an arched fanlight door, three curved
//   steps. Tall white-framed 12-pane windows, a white belt course at the first floor, a white cornice.
// - One-storey brick wings either side, each with one big Palladian (arched) window, white cornice, flat roof.
// - Behind, the large flat-roofed brick additions, white cornice, tall round-arched windows on the south side, a small
//   white-pedimented entrance on the south plaza, and on the Blue Back side (east, where the ground falls ~5 m) three
//   storeys with white-framed windows and white pergola colonnades in the plaza.
// LiDAR (USGS 2016, absolute m): pavilion eaves 10.0, ridge 13.4 (chimney 14.7 at its east end); wings 6.6; the main
// flat roof 7.4 everywhere; the east block on the Blue Back side 2.7 (ground there -5.3).
import { makeCD } from './center-d-kit.js';

const BRICK = '#8e4536', BRICK2 = '#84402f', WHITE = '#f0ebe0', SLATE = '#5d5a63', GLASS = '#3b4656', GLASS2 = '#4f5d70',
  ROOF = '#6b676b', DARK = '#2b2a2e', STONE = '#d8cfbf', DOOR = '#e9e3d6';

export default function library(ctx) {
  const K = makeCD(ctx), { Y, foot } = K;
  const ring = K.ring;
  // ---- the parts (world x, z). Front edge of the old library runs (27.9,110.7) -> (31.5,80.9).
  const F0 = [27.9, 110.7], F1 = [31.5, 80.9];
  const fl = Math.hypot(F1[0] - F0[0], F1[1] - F0[1]), u = [(F1[0] - F0[0]) / fl, (F1[1] - F0[1]) / fl], n = [u[1], -u[0]]; // n: outward (west)
  const P = (s, d) => [F0[0] + u[0] * s + n[0] * d, F0[1] + u[1] * s + n[1] * d];
  const wings = [F0, F1, [39.7, 82.1], [45, 82.1], [45, 112.39], [43.1, 112.2]];
  const main = [[39.7, 82.1], [40.9, 72.4], [79.5, 77.72], [79.5, 115.36], [72.6, 115.4], [72, 122], [67.7, 125.3], [41.9, 121.9], [43.1, 112.2], [45, 112.39], [45, 82.1]];
  const east = [[79.5, 77.72], [83.7, 78.3], [89.6, 76.8], [97, 107.5], [93.8, 112], [81.4, 115.3], [79.5, 115.36]];
  const PS0 = 6, PS1 = 22.5, PD = 23.5;                       // pavilion: along the front s 6..22.5, 23.5 m deep
  const pav = [P(PS0, 0.35), P(PS1, 0.35), P(PS1, -PD), P(PS0, -PD)];

  const G = 0.0;                                                // ground at the west front (abs)
  const yW = Y(6.6), yM = Y(7.4), yE = Y(2.7), yPe = Y(10.0), yPr = Y(13.4);

  // ---- massing
  K.prism(wings, foot, yW, BRICK); K.cap(wings, yW + 0.02, ROOF, 0.3);
  K.prism(main, foot, yM, BRICK2); K.cap(main, yM + 0.02, ROOF, 0.35);
  K.prism(east, foot, yE, BRICK); K.cap(east, yE + 0.02, ROOF, 0.3);
  K.prism(pav, foot, yPe, BRICK);

  // ---- the wings: base course, Palladian windows on the front, cornice
  for (const e of K.outerEdges(wings, [pav, main])) {
    e.band(foot, Y(G + 0.5), 0.08, STONE, 0);
    const runs = e.len > 25 ? [[-0.45, PS0], [PS1, e.len + 0.45]] : [[-0.45, e.len + 0.45]];   // the front: not across the pavilion
    for (const [a, b] of runs) {
      e.box(a + 0.2, b - 0.2, yW - 0.75, yW - 0.15, -0.3, 0.3, WHITE);          // frieze + cornice
      e.box(a, b, yW - 0.15, yW + 0.1, -0.3, 0.55, WHITE);
    }
    if (e.len > 25) {                                                            // the front: one window each side
      for (const c of [PS0 / 2, (PS1 + e.len) / 2]) K.archWindow(e, c, 2.1, Y(G + 1.0), Y(G + 3.4), { frame: WHITE, side: 0.55 });
    } else if (e.len > 6) {
      e.bays(1, e.len - 1, 6, c => K.archWindow(e, c, 1.8, Y(G + 1.0), Y(G + 3.3), { frame: WHITE }));
    }
  }

  // ---- the pavilion (two storeys, gable to the west with a full pediment)
  {
    const pe = K.edges(pav);
    const front = pe[0], back = pe[2];
    for (const e of [pe[1], pe[3]]) {                                            // side walls above the wings
      e.box(-0.1, e.len + 0.1, yPe - 0.8, yPe - 0.2, -0.3, 0.3, WHITE);
      e.box(-0.1, e.len + 0.1, Y(G + 5.7), Y(G + 6.0), -0.3, 0.12, WHITE);
      e.bays(2, e.len - 9, 4.2, c => K.sash(e, c, 1.2, Y(G + 7.0), Y(G + 8.9), { frame: WHITE }));
    }
    back.box(-0.1, back.len + 0.1, yPe - 0.8, yPe - 0.2, -0.3, 0.3, WHITE);
    const e = front, L = e.len, mid = L / 2;
    e.band(foot, Y(G + 0.45), 0.1, STONE, 0.1);
    e.box(-0.2, L + 0.2, Y(G + 5.7), Y(G + 6.0), -0.3, 0.12, WHITE);             // belt course
    // windows: ground floor tall 12-pane with a panel, first floor 6-pane; the centre bay gets the triple window
    for (const c of [mid - 5.2, mid + 5.2]) {
      K.sash(e, c, 1.35, Y(G + 0.9), Y(G + 4.6), { frame: WHITE });
      e.box(c - 0.62, c + 0.62, Y(G + 2.5), Y(G + 2.95), 0, 0.09, WHITE);         // the panel between the sashes
      K.sash(e, c, 1.2, Y(G + 6.9), Y(G + 8.7), { frame: WHITE });
    }
    for (const c of [mid - 1.25, mid, mid + 1.25]) K.sash(e, c, 1.0, Y(G + 6.7), Y(G + 8.7), { frame: WHITE, head: false });
    e.box(mid - 2.0, mid + 2.0, Y(G + 8.8), Y(G + 9.1), -0.1, 0.14, WHITE);
    // the semicircular porch: steps, four columns, a curved entablature, the iron balcony railing on top
    const [cx, cz] = e.at(mid, 0), out = [e.nx, e.nz], R = 2.35, a0 = Math.atan2(-out[1], out[0]); // a0: towards the street
    const half = (r, y0, y1, col, open = false) => {
      // CylinderGeometry measures theta from +z toward +x; the outward half-disc is centred on the normal direction
      const th = Math.atan2(out[0], out[1]) - Math.PI / 2;
      K.cyl(cx, cz, r, r, y0, y1, col, 16, open, th, Math.PI);
    };
    half(3.3, foot, Y(G + 0.2), STONE); half(3.0, Y(G + 0.2), Y(G + 0.4), STONE); half(2.75, Y(G + 0.4), Y(G + 0.6), STONE);
    for (const t of [0.12, 0.38, 0.62, 0.88]) {
      const a = a0 + (t - 0.5) * Math.PI;
      // the porch half-circle sweeps from one wall side to the other through the normal
      const dx = out[0] * Math.cos((t - 0.5) * Math.PI) - out[1] * Math.sin((t - 0.5) * Math.PI);
      const dz = out[1] * Math.cos((t - 0.5) * Math.PI) + out[0] * Math.sin((t - 0.5) * Math.PI);
      void a; K.column(cx + dx * (R - 0.1), cz + dz * (R - 0.1), 0.24, Y(G + 0.6), Y(G + 4.5), WHITE);
    }
    for (const sd of [-1, 1]) e.box(mid + sd * 2.35 - 0.35, mid + sd * 2.35 + 0.35, Y(G + 0.6), Y(G + 4.5), 0, 0.25, WHITE); // pilasters
    half(R + 0.15, Y(G + 4.5), Y(G + 5.35), WHITE);                               // entablature (lettered frieze)
    half(R + 0.35, Y(G + 5.35), Y(G + 5.55), WHITE);
    half(R + 0.1, Y(G + 5.55), Y(G + 6.5), DARK, true);                           // balcony railing
    // door: white surround, fanlight
    e.box(mid - 1.35, mid + 1.35, Y(G + 0.6), Y(G + 4.4), 0, 0.12, DOOR);
    e.plane(mid - 0.85, mid + 0.85, Y(G + 0.6), Y(G + 2.9), 0.14, '#4a4640');
    e.arch(mid, 1.7, Y(G + 3.0), Y(G + 3.0), 0.14, GLASS);
    // cornice under the pediment and the pediment itself (raking cornices, brick tympanum, oculus)
    e.box(-0.35, L + 0.35, yPe - 0.8, yPe - 0.2, -0.3, 0.35, WHITE);
    e.box(-0.6, L + 0.6, yPe - 0.2, yPe + 0.05, -0.3, 0.65, WHITE);
    const W = L, h = yPr - yPe;
    // tympanum sits on the wall plane; raking cornices run up both sides
    const T = (s, y, d) => { const [x, z] = e.at(s, d); return [x, y, z]; };
    K.tri(T(0, yPe + 0.05, 0), T(W, yPe + 0.05, 0), T(mid, yPr - 0.1, 0), BRICK, [e.nx, 0, e.nz]);
    for (const sd of [0, 1]) {
      const sA = sd ? W + 0.6 : -0.6, yA = yPe + 0.05;
      const top = T(mid, yPr + 0.35, 0.65), topIn = T(mid, yPr + 0.35, -0.2);
      K.quad(T(sA, yA, 0.65), top, T(mid, yPr - 0.2, 0.65), T(sA, yA - 0.35, 0.65), WHITE, [e.nx, 0, e.nz]);  // face
      K.quad(T(sA, yA, -0.2), topIn, top, T(sA, yA, 0.65), WHITE, [0, 1, 0]);                                 // top
    }
    const [ox, oz] = e.at(mid, 0.06);
    K.add(new K.THREE.CircleGeometry(0.75, 16).rotateY(Math.atan2(e.nx, e.nz)).translate(ox, yPe + h * 0.42, oz), WHITE);
    const [ix, iz] = e.at(mid, 0.1);
    K.add(new K.THREE.CircleGeometry(0.55, 16).rotateY(Math.atan2(e.nx, e.nz)).translate(ix, yPe + h * 0.42, iz), '#c9c2b4');
    // the slate gable roof, ridge running east from the pediment
    const o = P((PS0 + PS1) / 2, 0.35), v = [u[0], u[1]], along = [-n[0], -n[1]];
    K.gable(o, along, v, PD + 0.35, PS1 - PS0, yPe + 0.05, yPr, SLATE, BRICK, 0.35, [false, true]);
    // chimney at the east end of the ridge
    const cxy = P((PS0 + PS1) / 2, -PD + 2.5);
    K.box(cxy[0], Y(10.5), cxy[1], 1.4, Y(14.7) - Y(10.5), 0.9, BRICK, Math.atan2(u[0], u[1]));
    K.box(cxy[0], Y(14.7), cxy[1], 1.6, 0.18, 1.1, STONE, Math.atan2(u[0], u[1]));
  }

  // ---- the main block (flat roof, white cornice): arched windows on the south, sash rows elsewhere
  for (const e of K.outerEdges(main, [wings, pav])) {
    const overEast = e.nx > 0.9 && K.inside(...e.at(e.len / 2, 1.5), east);   // (only the wall over the east block's roof)
    const g0 = Math.min(ctx.heightAt(e.ax, e.az), ctx.heightAt(e.bx, e.bz));
    if (!overEast) e.band(foot, Y(g0 + 0.5), 0.08, STONE, 0);
    e.box(-0.2, e.len + 0.2, yM - 0.7, yM - 0.15, -0.3, 0.25, WHITE);
    e.box(-0.35, e.len + 0.35, yM - 0.15, yM + 0.35, -0.3, 0.45, WHITE);           // cornice / parapet cap
    if (e.len < 3) continue;
    const south = e.nz > 0.7, north = e.nz < -0.7;
    if (south) {
      // tall round-headed windows with white surrounds; the white pedimented entrance near the east end
      const gS = ctx.heightAt(...e.at(e.len / 2, 1));
      e.bays(8.5, e.len - 1.5, 4.3, c => K.archWindow(e, c, 1.7, Y(gS + 1.4), Y(gS + 4.8), { frame: WHITE, key: true }));
      e.box(-0.1, e.len + 0.1, Y(gS + 6.2), Y(gS + 6.45), -0.2, 0.1, WHITE);
    } else if (north) {
      const gN = ctx.heightAt(...e.at(e.len / 2, 1));
      e.bays(4, e.len - 3, 4.0, c => { K.sash(e, c, 1.3, Y(gN + 1.3), Y(gN + 3.4), { frame: WHITE }); if (Y(gN + 8.0) < yM - 1) K.sash(e, c, 1.3, Y(gN + 5.4), Y(gN + 7.4), { frame: WHITE }); });
    } else if (e.len > 4) {
      const gx = ctx.heightAt(...e.at(e.len / 2, 1.5));
      const rows = [[gx + 1.2, gx + 3.2], [gx + 5.0, gx + 7.0], [gx + 8.6, gx + 10.4]].filter(([a, b]) => Y(b) < yM - 0.9 && (!overEast || Y(a) > Y(3.0)));
      e.bays(1.5, e.len - 1.5, 3.8, c => rows.forEach(([a, b]) => K.sash(e, c, 1.3, Y(a), Y(b), { frame: WHITE })));
    }
  }
  // the small white-pedimented south entrance (the plaza door left of the statue in the 2008 photo)
  {
    const e = K.edges(main).find(f => f.len > 20 && f.nz > 0.7);
    if (e) {
      const c = 4.2, gS = ctx.heightAt(...e.at(c, 2)), y0 = Y(gS), yT = Y(gS + 4.2);
      e.box(c - 2.6, c + 2.6, foot, yT, -0.1, 2.6, WHITE);                       // porch block
      e.plane(c - 1.8, c + 1.8, y0 + 0.2, y0 + 3.2, 2.62, '#58646f');            // glazed doors (multi-pane)
      for (const t of [-1.2, -0.4, 0.4, 1.2]) e.box(c + t - 0.03, c + t + 0.03, y0 + 0.2, y0 + 3.2, 2.6, 2.68, WHITE);
      e.box(c - 1.8, c + 1.8, y0 + 1.7, y0 + 1.76, 2.6, 2.68, WHITE);
      e.box(c - 2.9, c + 2.9, yT, yT + 0.25, -0.1, 2.9, WHITE);
      const T = (s, y, d) => { const [x, z] = e.at(s, d); return [x, y, z]; };
      K.tri(T(c - 2.9, yT + 0.25, 2.9), T(c + 2.9, yT + 0.25, 2.9), T(c, yT + 1.8, 2.9), WHITE, [e.nx, 0, e.nz]);
      for (const sd of [-1, 1]) K.quad(T(c, yT + 1.8, 2.95), T(c + sd * 3.05, yT + 0.2, 2.95), T(c + sd * 3.05, yT + 0.2, -0.1), T(c, yT + 1.8, -0.1), SLATE, [sd * e.ux, 1, sd * e.uz]);
    }
  }

  // ---- the east block on the Blue Back side: two storeys under the main block's three, white cornice, pergolas
  for (const e of K.outerEdges(east, [main])) {
    const g0 = Math.min(ctx.heightAt(e.ax, e.az), ctx.heightAt(e.bx, e.bz));
    e.band(foot, Y(g0 + 0.5), 0.08, STONE, 0);
    e.box(-0.2, e.len + 0.2, yE - 0.7, yE - 0.15, -0.3, 0.25, WHITE);
    e.box(-0.35, e.len + 0.35, yE - 0.15, yE + 0.35, -0.3, 0.45, WHITE);
    if (e.len < 3) continue;
    const gm = ctx.heightAt(...e.at(e.len / 2, 1.5));
    e.bays(1.5, e.len - 1.5, 3.6, c => {
      K.sash(e, c, 1.4, Y(gm + 1.0), Y(gm + 3.0), { frame: WHITE, glass: GLASS2 });
      if (Y(gm + 6.2) < yE - 0.8) K.sash(e, c, 1.4, Y(gm + 4.3), Y(gm + 6.2), { frame: WHITE, glass: GLASS2 });
    });
    // white pergola colonnade on the plaza side (south-east face, toward Barnes & Noble)
    if (e.len > 10 && e.nz > 0.5) {
      const y0 = Y(gm), y1 = Y(gm + 3.3);
      for (let s = 1.5; s <= e.len - 1.5; s += (e.len - 3) / Math.round((e.len - 3) / 4.4)) for (const d of [1.2, 3.6]) { const [x, z] = e.at(s, d); K.column(x, z, 0.2, y0, y1, WHITE, 8); }
      for (const d of [1.2, 3.6]) e.box(1.1, e.len - 1.1, y1, y1 + 0.35, d - 0.15, d + 0.15, WHITE);
      for (let s = 1.5; s <= e.len - 1.5; s += 1.15) e.box(s - 0.07, s + 0.07, y1 + 0.35, y1 + 0.55, 0.6, 4.2, WHITE);
    }
  }
  // the brick chimney stack on the Blue Back side (2008 photo, far right)
  K.box(84.5, foot, 112.3, 1.6, Y(9.6) - foot, 1.6, BRICK2);
  K.box(84.5, Y(9.6), 112.3, 1.9, 0.25, 1.9, STONE);
  // rooftop units on the flat roofs (seen in the aerial)
  for (const [x, z, w, d] of [[56, 79, 2, 3], [70, 84, 3, 2], [64, 108, 2.5, 2.5], [52, 118, 2, 2.5], [86, 94, 2.4, 3], [90, 100, 2, 2]]) {
    const yy = (x > 79.5 ? yE : yM) + 0.02; K.box(x, yy, z, w, 1.3, d, '#9a9894');
  }
  return K.mesh();
}
