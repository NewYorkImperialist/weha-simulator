// landmarks/center-a-seven-south-main.js: 7 South Main Street (OSM w88236369), the two-storey shop block south of the
// Bruegger's corner: Warhammer, The Brownstone (pizza), Acure Eco Salon, The Blue Elephant Trail (Thai).
//
// From the 2019 drone photo of the Center (Flickr, looking east) and the Esri / USGS 2016 LiDAR: a red-brown brick
// two-storey block with white cornices and a flat roof at about 7.3 m; along South Main a pale grey shingled false
// mansard rises to about 9.8 m (the LiDAR ridge 3-4 m back from the street), with a chimney on the rear wall. Shopfronts
// on South Main in dark frames under awnings; second-floor sash windows in pairs.
import { makeCenterKit, CA, board, letters } from './center-a-kit.js';
import { windows } from './blue-back-kit.js';

export default function sevenSouthMain(ctx) {
  const kit = makeCenterKit(ctx), { ring, foot } = kit;
  const H = 7.3, SH = 3.9, MT = 9.8, MD = 3.6;   // flat roof, shop storey, mansard top, mansard depth
  const E = kit.edges();
  const eMain = kit.edgeNear(-32.3, 8.5, E), eRear = kit.edgeNear(-52, 10.8, E);

  kit.prism(ring, foot, H, CA.brick);
  kit.cap(ring, H + 0.02, CA.roof, 0.3);

  for (const e of E) {
    if (e === eMain) {
      e.box(-0.1, e.len + 0.1, foot, 0.4, -0.3, 0.12, CA.castStone);
      // four shops, north to south, each with its own sign colour and awning
      const shops = [
        { s0: 0.4, s1: 6.6, sign: CA.signDark, text: '#c8b26a', awn: null },        // Warhammer
        { s0: 6.9, s1: 13.6, sign: '#5a2f22', text: CA.cream, awn: CA.awnGreen },     // The Brownstone
        { s0: 13.9, s1: 20.6, sign: CA.cream, text: CA.green, awn: null },            // Acure Eco Salon
        { s0: 20.9, s1: e.len - 0.4, sign: '#24406a', text: '#d9c48a', awn: '#26365a' }, // The Blue Elephant Trail
      ];
      for (const sh of shops) {
        const { s0, s1 } = sh;
        e.box(s0, s1, 0.4, 0.75, 0, 0.12, CA.dark);
        e.plane(s0 + 0.15, s1 - 0.15, 0.75, SH - 1.1, 0.1, CA.shopGlass);
        const n = Math.max(2, Math.round((s1 - s0) / 1.7));
        for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; e.box(s - 0.06, s + 0.06, 0.4, SH - 0.95, 0, 0.16, CA.dark); }
        e.box(s0, s1, SH - 1.1, SH - 0.95, 0, 0.16, CA.dark);
        e.plane(s1 - 1.6, s1 - 0.5, 0, 2.3, 0.12, '#4b4f57');
        board(e, s0 + 0.15, s1 - 0.15, SH - 0.85, SH - 0.2, 0.14, sh.sign, CA.dark);
        letters(e, s0 + 0.8, s1 - 0.8, SH - 0.66, SH - 0.38, 0.2, sh.text);
        if (sh.awn) {
          e.box(s0 + 0.2, s1 - 0.2, SH - 1.15, SH - 1.0, 0, 1.3, sh.awn, 0.45);
          e.box(s0 + 0.2, s1 - 0.2, SH - 1.75, SH - 1.2, 1.17, 1.25, sh.awn);
        }
      }
      // brick piers between the shops
      for (const s of [0, 6.75, 13.75, 20.75, e.len]) e.box(s - 0.3, s + 0.3, 0.4, SH, -0.2, 0.2, CA.brick);
      e.box(-0.15, e.len + 0.15, SH - 0.05, SH + 0.3, -0.3, 0.26, CA.white);     // shop cornice
      windows(e, 0.8, e.len - 0.8, [[SH + 0.75, SH + 2.55]], { bay: 2.35, w: 1.05, frame: CA.white, sill: CA.castStone, head: CA.castStone, glass: CA.glassUp });
      e.box(-0.25, e.len + 0.25, H - 0.35, H + 0.05, -0.3, 0.42, CA.white);     // cornice under the mansard
      // the false mansard: a pale grey slope from the cornice back to the ridge, a short drop behind
      const A = e.at(-0.2, 0.25), B = e.at(e.len + 0.2, 0.25), C = e.at(e.len + 0.2, -MD), D = e.at(-0.2, -MD);
      kit.poly([[A[0], H + 0.05, A[1]], [B[0], H + 0.05, B[1]], [C[0], MT, C[1]], [D[0], MT, D[1]]], CA.slateLight, [e.at(e.len / 2, -MD)[0], H - 1, e.at(e.len / 2, -MD)[1]]);
      const C2 = e.at(e.len + 0.2, -MD - 0.6), D2 = e.at(-0.2, -MD - 0.6);
      kit.poly([[D[0], MT, D[1]], [C[0], MT, C[1]], [C2[0], MT - 0.15, C2[1]], [D2[0], MT - 0.15, D2[1]]], CA.slateLight, [e.at(e.len / 2, -2)[0], H - 3, e.at(e.len / 2, -2)[1]]);
      kit.poly([[D2[0], MT - 0.15, D2[1]], [C2[0], MT - 0.15, C2[1]], [C2[0], H, C2[1]], [D2[0], H, D2[1]]], CA.roof, [e.at(e.len / 2, 0)[0], H, e.at(e.len / 2, 0)[1]]);
      // the end walls of the mansard, brick
      for (const s of [-0.2, e.len + 0.2]) {
        const p = e.at(s, 0.25), q = e.at(s, -MD - 0.6), r = e.at(s, -MD);
        kit.poly([[p[0], H, p[1]], [r[0], MT, r[1]], [q[0], MT - 0.15, q[1]], [q[0], H, q[1]]], CA.brick, [e.at(e.len / 2, -2)[0], H, e.at(e.len / 2, -2)[1]]);
      }
    } else if (e === eRear) {
      // rear on the parking lot: plain brick, a back door and service windows, the chimney (drone photo)
      e.box(-0.1, e.len + 0.1, foot, 0.4, -0.3, 0.1, CA.castStone);
      windows(e, 1.5, e.len - 1.5, [[1.0, 2.6], [SH + 0.75, SH + 2.4]], { bay: 3.4, w: 1.0, mullion: false, frame: CA.white, sill: CA.castStone, head: CA.castStone, glass: CA.glassUp });
      e.box(-0.2, e.len + 0.2, H - 0.3, H + 0.05, -0.3, 0.3, CA.white);
      const c = e.len * 0.62; e.box(c - 0.6, c + 0.6, 2, H + 1.6, -0.6, 0.35, CA.brick);
    } else {
      e.box(-0.15, e.len + 0.15, H - 0.2, H + 0.08, -0.3, 0.12, CA.castStone);  // coping on the party walls
    }
  }
  return kit.mesh();
}
