// TYPE hero: THE ENVELOPE, close (same family as lantern_hero). 2 AM: a fat envelope stuffed with paragraphs stands on the
// table in front of the other unsent ones, its flap straining. Hurt: she writes it all and never sends it.
// Then her own hands come in and hold it at the sides, thumbs over the edges; the flap swings open and one page rises,
// and warm light opens out from it. Proud side: when she does speak, it is real.
// Serves TY (type reel: hurt -> proud side) and the SR reveal of "Envelope".
import { ctx, W, H, clamp, lerp, eio, eo, seg } from '/engine/core/lib.js';
import { wall, P, sheet, mix, shade, softSpot, ribbon } from '/engine/core/paper.js';
import { envelope, cutPoly, contact, WARM, GOLD } from '/d3-objects/parts/sort_objects.js';
import { hand, thumb } from '/d3-objects/parts/hands.js';

export const meta = { title: 'Envelope hero: the 2 AM paragraphs', palette: 'plum', dur: 8, times: [1.5, 4.0, 6.8], caption: (t) => (t < 2.9 ? 'SHE WRITES IT ALL AT 2 AM.' : t < 5.0 ? 'AND NEVER SENDS IT.' : 'WHEN SHE SPEAKS, IT\'S REAL.') };

function darkEdges(v) {
  if (v <= 0.01) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(540, 860, 220, 540, 900, 1150), d = P.shadow;
  g.addColorStop(0, `rgba(${d[0]},${d[1]},${d[2]},0)`); g.addColorStop(1, `rgba(${d[0]},${d[1]},${d[2]},${0.86 * v})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

export function draw(t) {
  const come = eio(seg(t, 2.7, 4.3)), open = eio(seg(t, 4.6, 6.4)), warm = eio(seg(t, 5.2, 7.2));
  wall(t);
  // the table, as in the lantern hero
  const top = 1120, front = 1390, tcol = mix(P.earth, P.coat, 0.45);
  sheet(cutPoly([[-60, top], [W + 60, top], [W + 60, front], [-60, front]], 4), tcol, { z: 0.42, seed: 2201 });
  sheet(cutPoly([[-60, front - 4], [W + 60, front - 4], [W + 60, front + 64], [-60, front + 64]], 4), shade(tcol, -0.2), { z: 0.44, seed: 2202, rim: 1.4 });
  sheet(cutPoly([[-60, front + 60], [W + 60, front + 60], [W + 60, H + 60], [-60, H + 60]], 4), shade(P.wallDeep, -0.25), { z: 0.3, seed: 2203 });
  // a cold 2 AM pool (a phone screen's worth of light) that turns warm as the page comes out
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.save(); ctx.translate(540, 1250); ctx.scale(1, 0.28); softSpot(0, 0, lerp(380, 760, warm), mix(P.cream, GOLD, warm), lerp(0.1, 0.24, warm)); ctx.restore();
  softSpot(540, 700, 820, WARM, 0.16 * warm);
  ctx.restore();
  // the other unsent ones, leaning behind it like a bundle
  const br = Math.sin(t * 1.0) * 3;
  envelope(330, 1235, 1.75, t, { open: 0, pages: 0, lean: -0.2, bulge: 0.3, color: mix(P.cream, P.leaf[3], 0.45) });
  envelope(760, 1235, 1.75, t, { open: 0, pages: 0, lean: 0.18, bulge: 0.3, color: mix(P.cream, P.earth, 0.5) });
  // her hands: palms behind the fat envelope's sides (they slide in from below), thumbs drawn over its edges afterwards
  const s = 2.25, hw = 150 * s, base = 1262, dx = (1 - come) * 300, dy = (1 - come) * 640;
  const sleeve = mix(P.coatLight, P.leaf[1], 0.35);
  if (come > 0.001) for (const sx of [-1, 1]) hand(540 + sx * (hw + 30) + sx * dx, base + 70 + dy + br, -sx * 0.16, 1.45, { side: sx > 0 ? -1 : 1, sleeve, sleeveLen: 1000, flat: true, seed: sx > 0 ? 2250 : 2230, z: 0.6 });
  // the fat one: straining (the flap breathes a little) until she opens it; then one page rises right up
  const strain = (1 - open) * (0.12 + 0.1 * Math.sin(t * 1.6));
  const E = envelope(540, base + br * 0.3, s, t, { open: open > 0.01 ? open : strain, flapBack: open > 0.01, pages: 3, rise: open > 0.01 ? 230 : 40, bulge: 1.1, lean: 0 });
  // twine round the bundle until it opens (it slips off as the flap lifts)
  if (open < 0.05) { const ty = base - 210 * s * 0.42 + br * 0.3; sheet(ribbon([[540 - hw - 18, ty], [540, ty + 16], [540 + hw + 18, ty]], 14), mix(P.earth, P.cream, 0.3), { z: 0.66, seed: 2260, rim: 0.6 }); }
  // the light the real words give off, once it is open
  if (warm > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; softSpot(540, E.top + 220, 420, GOLD, 0.2 * warm); ctx.restore(); }
  if (come > 0.001) for (const sx of [-1, 1]) thumb(540 + sx * (hw + 22) + sx * dx, base - 150 + dy + br, -sx * 1.0, 1.4, { seed: sx > 0 ? 2271 : 2270, z: 0.8 });
  darkEdges(1 - warm * 0.85);
}
