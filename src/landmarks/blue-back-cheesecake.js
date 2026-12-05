// landmarks/blue-back-cheesecake.js: the Cheesecake Factory block of Blue Back Square (OSM w88854462), east of Isham
// Road between the library plaza and Memorial Road, running back to Raymond Road.
//
// From older photos (Wikimedia Commons 2008, Flickr 2009) and the project's 2018 Street View capture
// Knq7JSYQ3jdJ9rWbYARZRA: orange-red brick, broad floor-height glazed bays, cream vertical strips and horizontal
// spandrels, plus a strongly glazed ground floor at the Isham-facing block. The south end, at Memorial Road, is buff
// with a projecting corner pavilion whose top floor has round-arched windows. Shopfronts with awnings run along both streets.
import { BB, makeKit, storefront, windows, piers, cornice } from './blue-back-kit.js';

export default function blueBackCheesecake(ctx) {
  const kit = makeKit(ctx), { ring, foot } = kit;
  const SH = 5.0, FL = 3.4, H = SH + 4 * FL + 0.2;    // shop storey, upper floor height, cornice line (~18.8 m)
  const near = (x, z) => ring.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(ring[b][0] - x, ring[b][1] - z) ? i : b), 0);
  const iIsham = near(139, 184), iMem = near(222, 163);  // edge starting there: Isham Rd face, Memorial Rd face
  const E = kit.edges();
  const eI = E[iIsham], eM = E[iMem];
  const PAV = 13, BUFF = 30;                            // corner pavilion size, buff frontage on Isham from the corner

  kit.prism(ring, foot, H, BB.brick);
  kit.cap(ring, H + 0.05, BB.roof, 0.4);
  const floors = k => [SH + 0.9 + k * FL, SH + 0.9 + k * FL + 2.1];

  E.forEach((e, i) => {
    if (e.len < 2) { e.box(0, e.len, foot, 0.45, -0.3, 0.1, BB.stone); return; }
    const isI = i === iIsham, isM = i === iMem, street = isI || isM || e.len > 40;
    // buff cladding: the first BUFF m of the Isham face (from the Memorial corner), the last 40 m of the Memorial face
    const b0 = isI ? 0 : isM ? Math.max(0, e.len - 40) : 0, b1 = isI ? BUFF : isM ? e.len : 0;
    if (b1 > b0) e.box(b0 - (isM ? 0 : 0.1), b1 + (isM ? 0.1 : 0), foot, H, -0.3, 0.07, BB.buff);
    const s0 = isI ? PAV : 0, s1 = isM ? e.len - PAV : e.len;
    if (street) {
      storefront(e, s0, s1, { h: SH, bay: 6.2, awning: isI ? BB.awnGreen : BB.awnRed, awnEvery: 2, signEvery: 2, foot });
    } else {
      e.box(-0.1, e.len + 0.1, foot, 0.45, -0.3, 0.1, BB.stone);
      e.box(-0.1, e.len + 0.1, SH - 0.2, SH + 0.3, -0.3, 0.2, BB.stone);
    }
    if (isI) {
      // buff stretch: paired punched windows with cast-stone heads
      windows(e, s0, BUFF, [0, 1, 2, 3].map(floors), { bay: 2.6, w: 1.5, off: 0.07 });
      e.box(s0, BUFF, H - 4.2, H - 3.9, -0.2, 0.18, BB.stone);
      // The Street View shows the Isham facade as a contemporary brick-and-glass wall: broad dark window fields,
      // buff vertical strips at the brick pier lines, and a light horizontal spandrel at each floor. Keep the glazed
      // bays individually framed so the facade reads clearly at street distance without a photo texture.
      const g0 = BUFF + 0.6, g1 = e.len;
      piers(e, g0, g1, 5.4, SH + 0.3, H - 0.4, BB.brick, 0.9, 0.3);
      e.bays(g0, g1, 5.4, (c, bw) => {
        const a = c - bw / 2 + 0.48, b = c + bw / 2 - 0.48;
        for (let k = 0; k < 4; k++) {
          const y0 = SH + k * FL + 0.55, y1 = SH + (k + 1) * FL - 0.5;
          e.plane(a, b, y0, y1, 0.05, BB.glassUp);
          // Heavy dark mullions and a cross rail make the large reflective panels read from the sidewalk.
          e.box(c - 0.055, c + 0.055, y0, y1, 0.03, 0.13, BB.dark);
          e.box(a, b, y0 + (y1 - y0) * 0.57, y0 + (y1 - y0) * 0.57 + 0.075, 0.03, 0.13, BB.dark);
          if (k < 3) e.box(c - bw / 2 + 0.1, c + bw / 2 - 0.1, SH + (k + 1) * FL - 0.48,
            SH + (k + 1) * FL - 0.12, -0.08, 0.18, BB.stone);
        }
      });
      // Fine pale strips on the outward brick piers echo the light vertical panel joints in the reference.
      piers(e, g0, g1, 5.4, SH + 0.4, H - 0.5, BB.stone, 0.2, 0.4);
      e.box(g0, g1, SH + 3 * FL, SH + 3 * FL + 0.35, -0.2, 0.36, BB.stone);
      // the Cheesecake Factory entrance: a tall cast-stone surround with a scrolled crest (painted, text-free)
      const ce = e.len - 9;
      e.box(ce - 2.6, ce + 2.6, 0, 6.4, 0, 0.5, BB.stone);
      e.plane(ce - 1.6, ce + 1.6, 0.1, 4.2, 0.52, '#3a2a26');
      e.box(ce - 3.2, ce + 3.2, 6.4, 7.1, 0, 0.8, BB.stone);
      e.box(ce - 2.2, ce + 2.2, 7.1, 7.6, 0, 0.6, BB.stone);
      e.box(ce - 3.4, ce + 3.4, 7.9, 8.8, 0, 0.12, BB.sign);       // sign board above the crest
    } else if (isM) {
      const bb0 = Math.max(0, e.len - 40);
      windows(e, 0, bb0, [0, 1, 2, 3].map(floors), { bay: 3.6, w: 1.7 });
      windows(e, bb0, s1, [0, 1, 2, 3].map(floors), { bay: 2.6, w: 1.5, off: 0.07 });
      piers(e, 0, bb0, 7.2, SH + 0.3, H - 0.6, BB.brick, 0.8, 0.22);
      e.box(bb0, s1, H - 4.2, H - 3.9, -0.2, 0.18, BB.stone);
    } else if (street) {
      windows(e, 0.5, e.len - 0.5, [0, 1, 2, 3].map(floors), { bay: 3.6, w: 1.7 });
    } else {
      windows(e, 1, e.len - 1, [0, 1, 2, 3].map(floors), { bay: 4.5, w: 1.4, mullion: false });
    }
    cornice(e, H - 0.7, { proj: 0.75, frieze: 0.8, s0: isI ? PAV : null, s1: isM ? e.len - PAV : null, col: BB.stone });
  });

  // ---- the hipped slate roof over the red-brick north end --------------------------------------------------------
  {
    const a = eI.at(BUFF + 1, 0), b = eI.at(eI.len, 0), c = eI.at(eI.len, -22), d = eI.at(BUFF + 1, -22);
    kit.hip(kit.insetRing([a, b, c, d], 0.9), H - 0.05, H + 2.9, 2.6, BB.slate);
  }

  // ---- the buff corner pavilion at Isham / Memorial --------------------------------------------------------------
  {
    const P = 0.5, PH = H + 2.6;                       // it stands 0.5 m proud and rises above the cornice
    const c0 = eI.at(0, P), c1 = eI.at(PAV, P), c2 = eI.at(PAV, -PAV), c3 = eM.at(eM.len - PAV, P);
    const corner = [c0[0] + eM.nx * P, c0[1] + eM.nz * P];
    const pav = [corner, c1, c2, c3];
    kit.prism(pav, foot, PH, BB.buff);
    kit.cap(pav, PH + 0.05, BB.roof, 0.4);
    const pe = kit.edges(pav);
    for (const e of pe) {
      const front = e.len > PAV - 1 && !(Math.hypot(e.ax - c2[0], e.az - c2[1]) < 1 || Math.hypot(e.bx - c2[0], e.bz - c2[1]) < 1);
      if (!front) continue;
      storefront(e, 0.8, e.len - 0.8, { h: SH, bay: 6, awning: BB.awnGreen, awnEvery: 1, signEvery: 1, pier: BB.stone, foot });
      windows(e, 0.8, e.len - 0.8, [0, 1, 2].map(floors), { bay: 3.1, w: 2.0 });
      // the top floor: three round-arched windows under a cornice
      const yT = SH + 3 * FL + 0.6;
      e.bays(0.8, e.len - 0.8, 4, (c) => {
        e.arch(c, 2.4, yT, yT + 2.4, 0.06, BB.glassUp);
        e.box(c - 1.4, c + 1.4, yT - 0.25, yT, -0.1, 0.16, BB.stone);
        e.box(c - 0.06, c + 0.06, yT, yT + 3.5, 0.04, 0.11, BB.frame);
      });
      e.box(-0.3, e.len + 0.3, yT - 0.75, yT - 0.4, -0.2, 0.25, BB.stone);
      e.box(-0.6, e.len + 0.6, PH - 0.6, PH, -0.3, 0.25, BB.stone);
      e.box(-0.9, e.len + 0.9, PH, PH + 0.45, -0.3, 0.9, BB.stone);
      e.box(-0.7, e.len + 0.7, PH + 0.45, PH + 0.65, -0.3, 0.55, BB.stone);
      // corner quoins: slim cast-stone strips up both ends
      e.box(-0.05, 0.9, SH, PH - 0.6, -0.2, 0.16, BB.stone);
      e.box(e.len - 0.9, e.len + 0.05, SH, PH - 0.6, -0.2, 0.16, BB.stone);
    }
  }
  return kit.mesh();
}
