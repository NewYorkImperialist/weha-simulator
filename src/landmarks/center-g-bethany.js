// landmarks/center-g-bethany.js: Bethany Lutheran Church, 1655 Boulevard at South Main Street (OSM relation r12166388:
// an outer ring round a small inner courtyard). Congregation established 1944.
//
// From the church's own front photo (blcwh.org home page, "BLC_Outside"): a mid-century red brick church; the nave's
// tall front gable faces South Main with a pointed-arch recess in cast stone framing a large traceried pointed window,
// a pointed stone doorway with dark wood doors and steps below, and a cross on the peak; a square brick bell tower to
// the left (north) with an open pointed belfry under stone gables; a low flat-roofed wing with three pointed windows
// and a stone-framed side door; lower gabled wings behind. Esri: grey shingle roofs round the courtyard.
// LiDAR (2016; ground about -4.8): nave ridge 5.5-6.3 running east-west, eaves about 1.0-2.6; tower 8.1; north wing
// ridge 3.4 east-west; east wing ridge 3.1 north-south; the west link about 0.3 (flat).
import { makeCG, CG } from './center-g-kit.js';

const BRICK = '#a5503a', STONE = '#ddd4c2', ROOF = '#6b7172', GLASS = '#41505c', WOOD = '#6a3426';

export default function bethany(ctx) {
  const G = makeCG(ctx), { Y, foot } = G;
  const F = G.axes([-138, 645.1], [1, -0.115]);               // t east from the South Main front, s north from the south wall
  const R = (t0, t1, s0, s1) => G.rect(F, t0, t1, s0, s1);
  const gableBlock = (t0, t1, s0, s1, eave, ridge, along, ends = [true, true]) => {
    G.prism(R(t0, t1, s0, s1), foot, eave, BRICK);
    const o = along ? F.xz(t0, (s0 + s1) / 2) : F.xz((t0 + t1) / 2, s0);
    G.gable(o, along ? F.u : F.v, along ? F.v : F.u, along ? t1 - t0 : s1 - s0, along ? s1 - s0 : t1 - t0, eave, ridge, ROOF, BRICK, 0.45, ends);
    const E = G.edges(R(t0, t1, s0, s1));
    for (const e of E) { e.box(-0.05, e.len + 0.05, foot, 0.5, -0.2, 0.07, STONE); e.box(-0.02, e.len + 0.02, eave - 0.3, eave, -0.2, 0.08, STONE); }
    return E;
  };
  const pointed = (e, c, w, y0, ys, d = 0.04, frame = STONE, glass = GLASS) => {
    // a pointed (lancet) window: rectangle + two arcs meeting at the top, in a stone surround
    const sh = (r, h0) => { const S = new G.THREE.Shape(); S.moveTo(-r, 0); S.lineTo(r, 0); S.lineTo(r, h0);
      for (let i = 1; i <= 6; i++) { const a = i / 6 * Math.PI / 3; S.lineTo(r - 2 * r * (1 - Math.cos(a)), h0 + 2 * r * Math.sin(a)); }
      for (let i = 5; i >= 0; i--) { const a = i / 6 * Math.PI / 3; S.lineTo(-r + 2 * r * (1 - Math.cos(a)), h0 + 2 * r * Math.sin(a)); }
      S.closePath(); return new G.THREE.ShapeGeometry(S, 1); };
    const place = (g, dd) => { const B = new G.THREE.Matrix4().makeBasis(new G.THREE.Vector3(-e.ux, 0, -e.uz), new G.THREE.Vector3(0, 1, 0), new G.THREE.Vector3(e.nx, 0, e.nz)).setPosition(e.ax, 0, e.az); return g.translate(-c, y0, dd).applyMatrix4(B); };
    G.add(place(sh(w / 2 + 0.22, ys - y0 + 0.05).translate(0, -0.15, 0), d), frame);
    G.add(place(sh(w / 2, ys - y0), d + 0.03), glass);
  };

  // ---- nave: front gable to South Main ---------------------------------------------------------------------------
  const nE = gableBlock(-2.5, 31, 0, 12.5, Y(1.6), Y(6.1), true);
  const front = nE.find(e => e.nx < -0.8);
  if (front) {
    const e = front, c = e.len / 2;
    // the tall pointed recess in cast stone, with the traceried window inside it
    pointed(e, c, 6.2, 4.6, 7.6, 0.05, STONE, '#8f4434');
    pointed(e, c, 4.6, 5.0, 7.6, 0.12, '#8f4434', '#8f4434');
    e.box(c - 3.3, c + 3.3, 4.3, 4.7, 0, 0.35, STONE);                 // sill shelf under the recess
    pointed(e, c, 3.0, 5.0, 6.6, 0.16, STONE, GLASS);
    for (const k of [-0.5, 0.5]) e.box(c + k - 0.04, c + k + 0.04, 5.0, 7.4, 0.18, 0.24, STONE);
    e.box(c - 1.5, c + 1.5, 5.9, 5.98, 0.18, 0.24, STONE);
    // doorway: pointed stone surround, dark wood doors, a landing and steps
    pointed(e, c, 2.4, 0.6, 2.9, 0.08, STONE, WOOD);
    e.box(c - 0.03, c + 0.03, 0.6, 3.5, 0.12, 0.16, '#3e2219');
    for (const s of [-1.9, 1.9]) { e.box(c + s - 0.12, c + s + 0.12, 1.8, 2.6, 0.1, 0.3, '#3a3a3e'); const [x, z] = e.at(c + s, 0.32); G.cyl(x, z, 0.12, 0.12, 2.0, 2.45, '#fbf0d6', 6); }
    for (let i = 0; i < 5; i++) e.box(c - 2.8 + i * 0.12, c + 2.8 - i * 0.12, foot, 0.6 - i * 0.12, 0, 3.2 - i * 0.5, '#cfc8bc');
    // stone coping up both rakes and the cross on the peak
    const h = Y(6.1) - Y(1.6), half = e.len / 2;
    for (const sd of [-1, 1]) for (let i = 0; i < 10; i++) { const s0 = c + sd * half * i / 10, s1 = c + sd * half * (i + 1) / 10, ya = Y(6.1) - h * i / 10;
      e.box(Math.min(s0, s1), Math.max(s0, s1), ya - h / 10 - 0.05, ya + 0.12, 0.0, 0.25, STONE); }
    e.box(c - 0.1, c + 0.1, Y(6.1), Y(6.1) + 2.0, -0.1, 0.12, STONE);
    e.box(c - 0.55, c + 0.55, Y(6.1) + 1.25, Y(6.1) + 1.45, -0.1, 0.12, STONE);
  }
  // nave side walls: tall pointed windows between brick buttresses
  for (const e of nE) if (Math.abs(e.nx) < 0.5) {
    e.bays(2.5, e.len - 2.5, 4.2, c => { pointed(e, c, 1.3, 1.4, Y(1.6) - 1.5); e.box(c - 2.15, c - 1.75, foot, Y(1.6) - 0.6, -0.1, 0.45, BRICK); });
  }
  // ---- the west link wing (flat, three pointed windows, side door) and the bell tower ----------------------------
  {
    const r = R(-0.5, 8, 12.5, 26), y = Y(0.3);
    G.prism(r, foot, y, BRICK); G.cap(r, y + 0.02, CG.roof);
    for (const e of G.outerEdges(r, [R(-2.5, 31, 0, 12.5)])) {
      e.box(-0.1, e.len + 0.1, y - 0.3, y + 0.1, -0.2, 0.15, STONE); e.box(-0.05, e.len + 0.05, foot, 0.5, -0.2, 0.07, STONE);
      if (e.nx < -0.8) {
        for (const c of [e.len * 0.18, e.len * 0.32, e.len * 0.46]) pointed(e, c, 1.0, 1.0, 2.7);
        const c = e.len * 0.78;
        e.box(c - 1.2, c + 1.2, 0.5, 3.0, 0, 0.18, STONE); e.plane(c - 0.8, c + 0.8, 0.5, 2.6, 0.2, '#3b3f45');
        pointed(e, c, 0.7, 3.3, 3.6, 0.1, STONE, '#5b6066');
      } else if (e.len > 4) e.bays(0.8, e.len - 0.8, 2.6, c => pointed(e, c, 0.9, 1.0, 2.5));
    }
    // tower: brick shaft, stone band, open belfry with four pointed stone gables and a small pyramid
    const T = R(-1.8, 2.2, 13.2, 17.2), yb = Y(5.4), yt = Y(8.1);
    G.prism(T, foot, yb, BRICK);
    for (const e of G.edges(T)) {
      e.box(-0.12, e.len + 0.12, yb - 0.35, yb, -0.2, 0.15, STONE);
      e.box(-0.12, e.len + 0.12, Y(0.6), Y(0.6) + 0.25, -0.2, 0.12, STONE);
      // corner piers of the belfry
      e.box(-0.05, 0.55, yb, yt - 1.0, -0.5, 0.0, BRICK); e.box(e.len - 0.55, e.len + 0.05, yb, yt - 1.0, -0.5, 0.0, BRICK);
      pointed(e, e.len / 2, e.len - 0.9, yb + 0.2, yt - 2.2, -0.45, STONE, '#26262a');
      // the stone gable over each face
      const P3 = (s, y) => { const [x, z] = e.at(s, 0.05); return [x, y, z]; };
      G.tri(P3(-0.15, yt - 1.0), P3(e.len + 0.15, yt - 1.0), P3(e.len / 2, yt + 0.6), STONE, [e.nx, 0, e.nz]);
      e.box(-0.15, e.len + 0.15, yt - 1.1, yt - 0.9, -0.3, 0.12, STONE);
    }
    G.hip(T, yt - 1.0, yt + 0.6, 1.95, '#a9a59c');
    const [bx, bz] = F.xz(0.2, 15.2); G.cyl(bx, bz, 0.55, 0.3, yb + 0.3, yb + 1.2, '#3b3a35', 10);
  }
  // ---- the north wing (ridge east-west, gable end to South Main) and the east wing (ridge north-south) -----------
  const wN = gableBlock(2.5, 27.5, 26, 39, Y(0.5), Y(3.4), true);
  const wE = gableBlock(17, 30, 12.5, 26, Y(0.8), Y(3.1), false, [false, true]);
  for (const e of [...wN, ...wE]) {
    if (e.len < 3) continue;
    e.bays(1.2, e.len - 1.2, 3.0, c => pointed(e, c, 1.0, 1.1, Math.min(2.9, Y(0.5) - 1.2)));
  }
  return G.mesh();
}
