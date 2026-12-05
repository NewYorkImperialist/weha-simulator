// landmarks/blue-back-barnes.js: the Barnes & Noble / cinema / Crate & Barrel block of Blue Back Square (OSM w138368403),
// between the library plaza (north), Isham Road (east), Memorial Road (south) and South Main Street (west).
//
// From photos (Wikimedia Commons, 2008-2012): a three-storey block in orange-red brick over a cast-stone shop storey
// with black awnings; tall framed windows on the second floor and square blind panels on the third; a deep cream
// cornice. At the plaza corner a cast-stone rotunda: glass between piers for two storeys, a plain drum carrying the
// shop sign, a heavily projecting crown. A buff-brick bay steps forward on the plaza side; Crate & Barrel is a white
// rendered box at the Isham / Memorial corner; the cinema's vertical blade sign hangs over Isham Road.
import { BB, makeKit, storefront, windows, cornice } from './blue-back-kit.js';

export default function blueBackBarnes(ctx) {
  const kit = makeKit(ctx), { ring, foot } = kit;
  const H = 15.6, SH = 5.2;                          // cornice line, shop storey height
  const near = (x, z) => ring.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(ring[b][0] - x, ring[b][1] - z) ? i : b), 0);

  // footprint corners we dress specially (looked up by position, so a re-fetched map with the same outline still works)
  const iRot0 = near(97, 140), iRot1 = near(106, 148), iSE = near(116, 188);
  const C = [99.6, 146.8], R = 7.4;                  // rotunda centre and radius

  // the core mass, with the chamfered plaza corner replaced by the rotunda's centre
  const core = [];
  for (let i = 0; i < ring.length; i++) {
    if (i > iRot0 && i < iRot1) { if (i === iRot0 + 1) core.push(C); continue; }
    core.push(ring[i]);
  }
  kit.prism(core, foot, H, BB.brick);
  kit.cap(core, H + 0.05, BB.roof, 0.4);

  // Crate & Barrel: a white rendered box at the SE corner, a little taller than the brick
  const E = kit.edges();
  const eIsham = E[iRot1], eMem = E[iSE];
  const cb = 14;                                      // its frontage on each street
  {
    const a = eIsham.at(eIsham.len - cb, -12), b = eIsham.at(eIsham.len - cb), c = eIsham.at(eIsham.len), d = eMem.at(cb), e = eMem.at(cb, -12);
    kit.prism([a, b, c, d, e], foot, H + 1.6, BB.stucco);
    kit.cap([a, b, c, d, e], H + 1.65, BB.roof, 0.5);
  }

  E.forEach((e, i) => {
    if (i > iRot0 && i < iRot1) return;              // inside the rotunda
    if (e.len < 1.5) return;
    const isIsham = i === iRot1, isMem = i === iSE;
    let s0 = 0, s1 = e.len;
    if (i === iRot0) s1 = e.len - 2.6;               // stop short of the drum
    if (isIsham) s0 = 2.4;
    const buffBay = e.len < 9 && e.az < 139 && e.ax > 69 && e.ax < 82; // the stepped buff bay on the plaza side
    const shopEnd = isIsham ? e.len - cb : s1, shopStart = isMem ? cb : s0;

    if (buffBay) {
      e.box(-0.15, e.len + 0.15, foot, H, -0.3, 0.06, BB.buff);
      e.box(0, e.len, foot, 0.5, -0.3, 0.14, BB.stone);
      if (e.len > 5) {                                // the big three-light window and the square panels above
        e.plane(e.len / 2 - 2.6, e.len / 2 + 2.6, 6.2, 10.2, 0.09, BB.glassUp);
        for (const k of [-1, 0, 1]) e.box(e.len / 2 + k * 1.75 - 0.06, e.len / 2 + k * 1.75 + 0.06, 6.2, 10.2, 0.06, 0.14, BB.frame);
        e.box(e.len / 2 - 2.6, e.len / 2 + 2.6, 8.6, 8.7, 0.06, 0.14, BB.frame);
        e.box(e.len / 2 - 2.9, e.len / 2 + 2.9, 5.9, 6.2, 0, 0.2, BB.stone);
        for (const k of [-1, 0, 1]) e.plane(e.len / 2 + k * 1.75 - 0.75, e.len / 2 + k * 1.75 + 0.75, 11.4, 13.6, 0.09, BB.glassUp);
        e.plane(e.len / 2 - 2.2, e.len / 2 + 2.2, 1.0, 4.2, 0.09, BB.glass);
      }
      e.box(-0.3, e.len + 0.3, SH, SH + 0.4, -0.3, 0.25, BB.stone);
      cornice(e, H - 0.6, { proj: 0.6, frieze: 0.6 });
      return;
    }

    // shop storey along every street face
    if (shopEnd - shopStart > 3) {
      storefront(e, shopStart, shopEnd, { h: SH, bay: e.len > 30 ? 6.5 : 5.5, awning: BB.dark, awnEvery: isIsham ? 1 : 2, signEvery: 3, foot });
      // upper floors: tall framed windows, then square blind panels with a cast-stone grid
      windows(e, shopStart, shopEnd, [[6.3, 10.3]], { bay: 4.3, w: 2.3 });
      windows(e, shopStart, shopEnd, [[11.5, 13.9]], { bay: 4.3, w: 2.3, glass: '#8f8a8a', mullion: true, head: null });
    }
    if (isIsham) {                                    // Crate & Barrel on Isham: blank white upper wall, deep glazed entrance
      const a = e.len - cb;
      e.box(a - 0.1, e.len + 0.1, foot, H + 1.6, -0.3, 0.06, BB.stucco);
      e.plane(a + 2.5, e.len - 2.5, 0.2, 5.6, 0.09, BB.glass);
      e.box(a + 2.2, e.len - 2.2, 5.6, 6.3, -0.2, 0.9, BB.stucco);
      e.box(a + 1, e.len - 1, 11.2, 12.3, 0.06, 0.12, BB.sign);   // text-free sign board high on the white wall
      e.box(a - 0.3, e.len + 0.4, H + 1.4, H + 2.0, -0.3, 0.35, BB.stucco);
      // the cinema's vertical blade sign, north of Crate & Barrel
      const sb = a - 3;
      e.box(sb - 0.25, sb + 0.25, 7.0, 14.5, 0.06, 1.7, '#7d2b2b');
      e.box(sb - 0.3, sb + 0.3, 6.8, 7.0, 0.06, 1.8, BB.stone);
      e.box(sb - 0.3, sb + 0.3, 14.5, 14.7, 0.06, 1.8, BB.stone);
    }
    if (isMem) {                                      // Crate & Barrel's Memorial Road side
      e.box(-0.1, cb + 0.1, foot, H + 1.6, -0.3, 0.06, BB.stucco);
      e.plane(2.5, cb - 2.5, 0.2, 4.8, 0.09, BB.glass);
      e.box(-0.4, cb + 0.1, H + 1.4, H + 2.0, -0.3, 0.35, BB.stucco);
      for (const k of [0.3, 0.7]) e.plane(cb * k - 0.8, cb * k + 0.8, 8, 10.5, 0.09, BB.glassUp);
    }
    // shop-storey string course and cornice on the brick parts
    const c0 = isMem ? cb : (isIsham ? s0 : null), c1 = isIsham ? e.len - cb : (i === iRot0 ? s1 : null);
    cornice(e, H - 0.6, { s0: c0, s1: c1, proj: 0.75, frieze: 0.8 });
    if (e.len < 5) e.box(0, e.len, foot, 0.45, -0.3, 0.1, BB.stone); // short jogs still get the base course
  });

  // ---- the rotunda --------------------------------------------------------------------------------------------------
  const [cx, cz] = C, seg = 16;
  kit.cyl(cx, cz, R + 0.2, R + 0.2, foot, 0.5, BB.stone, seg);              // plinth
  kit.cyl(cx, cz, R - 0.25, R - 0.25, 0.5, 11, BB.glass, seg);              // two storeys of glass
  kit.cyl(cx, cz, R + 0.12, R + 0.12, 5.1, 5.9, BB.stone, seg);             // floor band
  kit.cyl(cx, cz, R + 0.15, R + 0.15, 10.8, 15.4, '#d4c6aa', seg);           // the sign drum
  kit.cyl(cx, cz, R + 0.3, R + 0.3, 12.5, 13.9, BB.sign, 8, true, Math.PI * 0.75 - 0.6, 1.2); // text-free sign band facing the plaza corner
  kit.cyl(cx, cz, R + 0.4, R + 1.3, 15.4, 16.1, BB.stone, seg);             // crown, flaring out
  kit.cyl(cx, cz, R + 1.3, R + 1.3, 16.1, 16.6, BB.stone, seg);
  kit.cyl(cx, cz, R + 0.9, R + 0.9, 16.6, 16.9, BB.stone, seg);
  kit.cyl(cx, cz, R + 0.6, R + 0.6, 16.9, 17.0, BB.roof, seg);
  for (let k = 0; k < 6; k++) {                                             // broad piers between the glass bays
    const th = Math.PI * 0.75 + (k - 2.5) * 0.5;
    if (Math.abs(th - Math.PI * 0.75) > 1.75) continue;                    // the back half is inside the block
    const px = cx + Math.sin(th) * R, pz = cz + Math.cos(th) * R;
    kit.box(px, 0.5, pz, 1.4, 10.3, 0.7, BB.stone, th);
    kit.box(cx + Math.sin(th) * (R + 0.75), 15.6, cz + Math.cos(th) * (R + 0.75), 0.5, 0.5, 1.2, BB.stone, th); // crown brackets
  }
  // entrance canopy on the drum, facing the corner
  { const th = Math.PI * 0.75, px = cx + Math.sin(th) * (R + 1.2), pz = cz + Math.cos(th) * (R + 1.2);
    kit.box(px, 4.4, pz, 4.2, 0.35, 2.4, BB.dark, th); }

  // ---- the cinema: a taller brick mass over the west half -------------------------------------------------------
  const cin = [[22, 152], [58, 147], [62, 190], [24, 196]];
  kit.prism(cin, H - 0.5, 19.2, BB.brick);
  kit.cap(cin, 19.25, BB.roof, 0.3);
  for (const e of kit.edges(cin)) e.box(-0.4, e.len + 0.4, 18.6, 19.6, -0.3, 0.3, BB.stone);
  return kit.mesh();
}
