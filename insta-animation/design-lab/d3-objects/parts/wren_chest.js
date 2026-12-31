// D3 parts: Wren's chest seen FRONT-ON at close-up scale (scarf knot, long hair over the shoulders, coat, the star).
// The engine only has a profile rig; this is a second camera for close-ups (Star Check, hand-on-chest moments).
// Brand red lives on the scarf only (P.scarf in the cool palettes is the brand accent).
import { ctx, W, H, TAU, clamp, lerp } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth } from '/engine/core/paper.js';
import { cutPoly } from '/d3-objects/parts/sort_objects.js';

const GOLD = '#FFD58A', WARM = '#FFB866';

/** The star (same family as growth.js bigStar: a 16-point cream felt star). glow 0..1, dim 0..1. */
export function star(x, y, r, t, glow = 0, dim = 0) {
  const pulse = 1 + Math.sin(t * 2.2) * 0.05;
  if (glow > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    softSpot(x, y, r * (6 + 10 * glow) * pulse, WARM, 0.22 * glow);
    softSpot(x, y, r * (3 + 4 * glow) * pulse, GOLD, 0.36 * glow);
    ctx.restore();
    // seven wide felt petals (cut slivers with grain), slowly turning; they grow out with the glow
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + t * 0.08 - Math.PI / 2 + 0.26, L = r * (1.6 + 2.8 * glow) * (i % 2 ? 0.72 : 1), d = 0.2 + 0.06 * glow;
      const r0 = r * 1.05, P0 = [x + Math.cos(a - d) * r0, y + Math.sin(a - d) * r0], P2 = [x + Math.cos(a + d) * r0, y + Math.sin(a + d) * r0];
      const tip = [x + Math.cos(a) * (r0 + L), y + Math.sin(a) * (r0 + L)], m = (q, k) => [lerp(q[0], tip[0], k), lerp(q[1], tip[1], k)];
      sheet(closedSmooth([P0, m(P0, 0.55), tip, m(P2, 0.55), P2]), i % 2 ? mix(GOLD, P.cream, 0.55) : mix(GOLD, P.cream, 0.2), { z: 0.8, seed: 900 + i, rim: 0.8, grain: 0.6, tex: 'paper', shadowScale: 0.5 });
    }
  }
  const k = 1 - 0.7 * dim;
  softSpot(x, y, r * 4 * k * pulse, P.cream, 0.3 * k);
  softSpot(x, y, r * 2.2 * k * pulse, P.blush, 0.26 * k);
  const rr = r * (1 - 0.25 * dim + 0.45 * glow) * pulse, p = new Path2D();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU - Math.PI / 2, q = rr * (i % 2 ? 0.6 : 1); i ? p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : p.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  p.closePath();
  sheet(p, glow > 0.01 ? mix(P.cream, '#FFF4DC', glow) : mix(P.cream, shade(P.wallDeep, 0.05), 0.6 * dim), { z: 0.86, seed: 310, rim: 0.8, grain: 0.3, shadowScale: 0.5 });
}

/** The coat colour for front close-ups: one value step under the wall, never near-black (so hair and coat separate). */
export const chestCoat = () => mix(P.coatLight, P.wallDeep, 0.25);

/**
 * Wren's chest, front-on. cx = the body's centre line; top = the middle of the scarf roll. Returns the star's position
 * (her left chest, beside the knot). o: { breathe 0..1, tailSway 0..1, coat }
 */
export function wrenChest(cx, top, t, o = {}) {
  const br = Math.sin(t * 1.05) * 6 * (o.breathe ?? 1), coat = o.coat || chestCoat();
  // hair, the back mass (only the outer edges show past the shoulders)
  sheet(closedSmooth([[cx - 250, -120], [cx + 250, -120], [cx + 380, top + 200], [cx + 400, top + 700], [cx + 300, top + 860], [cx - 300, top + 860], [cx - 400, top + 700], [cx - 380, top + 200]]), shade(P.hair, -0.04), { z: 0.36, seed: 601 });
  // her face, bowed, chin tucked into the scarf (no neck at all): cheeks, blush, eyes closed
  const fc = closedSmooth([[cx - 150, -60], [cx + 150, -60], [cx + 196, top - 300], [cx + 200, top - 170], [cx + 140, top - 40], [cx, top + 10], [cx - 140, top - 40], [cx - 200, top - 170], [cx - 196, top - 300]]);
  sheet(fc, P.skin, { z: 0.44, seed: 606, grain: 0.6 });
  softSpot(cx - 105, top - 150, 62, P.blush, 0.32); softSpot(cx + 105, top - 150, 62, P.blush, 0.32);
  const ey = top - 250;
  for (const sg of [-1, 1]) sheet(ribbon([[cx + sg * 118, ey - 2], [cx + sg * 92, ey + 9], [cx + sg * 62, ey + 2]], (u) => 9 * Math.sin(Math.PI * u) + 2), P.eye, { z: 0.46, seed: 607 + sg, rim: 0, grain: 0.2, shadowScale: 0.3 });
  // the coat: sloping shoulders, wall visible beyond them
  const sh = top + 40 + br * 0.4;
  sheet(closedSmooth([[cx - 200, sh - 30], [cx + 200, sh - 30], [cx + 470, sh + 110], [cx + 560, sh + 420], [cx + 600, H + 140], [cx - 600, H + 140], [cx - 560, sh + 420], [cx - 470, sh + 110]]), coat, { z: 0.46, seed: 603 });
  // the coat opening: one soft darker fold down the middle
  // (a cut quad: closedSmooth on this long thin shape overshot far above the scarf, round 2 fix)
  sheet(cutPoly([[cx - 40, sh + 60], [cx + 40, sh + 60], [cx + 70, H + 100], [cx - 30, H + 100]], 30), shade(coat, -0.1), { z: 0.48, seed: 604, rim: 1 });
  // the hair over the top of her head (a soft parted crown at the frame edge)
  sheet(closedSmooth([[cx - 270, -200], [cx + 270, -200], [cx + 236, top - 290], [cx + 140, top - 345], [cx + 10, top - 338], [cx - 130, top - 365], [cx - 236, top - 300]]), P.hair, { z: 0.47, seed: 608 });
  // front hair: two long soft falls over the shoulders (wide at the top, a rounded tip), a lighter strand on each
  for (const sgn of [-1, 1]) {
    const x0 = cx + sgn * 230, X = (d) => x0 + sgn * d;
    sheet(closedSmooth([[X(-40), -120], [X(70), -120], [X(120), top - 40], [X(220), top + 200], [X(270), top + 520], [X(240), top + 720], [X(190), top + 640], [X(120), top + 300], [X(30), top + 60], [X(-30), top - 120]]), P.hair, { z: 0.56, seed: 610 + sgn });
    sheet(ribbon([[X(60), top - 60], [X(140), top + 200], [X(200), top + 470], [X(215), top + 600]], (u) => lerp(14, 4, u)), P.hairLight, { z: 0.57, seed: 612 + sgn, rim: 0.5, alpha: 0.85 });
  }
  // the scarf: the roll round the neck and one long tail over her right shoulder (screen left), like the profile rig.
  // The only red in the frame.
  const sw = Math.sin(t * 0.8) * 10 * (o.tailSway ?? 1);
  const tl = o.tailLen ?? 1;   // round 2: close-ups can shorten the tail so it ends clear of a folded arm
  const tail = [[cx - 170, top + 20], [cx - 205 + sw * 0.3, top + 20 + 240 * tl], [cx - 215 + sw * 0.7, top + 20 + 500 * tl], [cx - 205 + sw, top + 20 + 740 * tl]];
  sheet(ribbon([[cx - 60, top + 40], [cx - 70, top + 240], [cx - 60 + sw * 0.5, top + 420]].map(([a, b]) => [a, top + (b - top) * Math.min(1, tl * 1.1)]), (u) => lerp(110, 124, u)), P.scarfDark, { z: 0.6, seed: 620 });
  sheet(ribbon(tail, (u) => lerp(150, 176, u)), P.scarf, { z: 0.62, seed: 623 });
  // the lighter strand: a solid felt strip (was a 55% see-through sheet, which lost its grain and read flat)
  sheet(ribbon(tail.slice(1).map(([a, b]) => [a + 44, b]), (u) => lerp(40, 56, u)), mix(P.scarf, P.scarfLight, 0.5), { z: 0.63, seed: 624, rim: 0.6 });
  sheet(closedSmooth([[tail[3][0] - 90, tail[3][1] - 36], [tail[3][0] + 92, tail[3][1] - 40], [tail[3][0] + 94, tail[3][1] + 4], [tail[3][0] - 92, tail[3][1] + 8]]), P.scarfDark, { z: 0.64, seed: 625, rim: 0.8 });
  sheet(closedSmooth([[cx - 280, top - 60], [cx - 80, top - 110], [cx + 140, top - 102], [cx + 290, top - 36], [cx + 285, top + 70], [cx + 110, top + 112], [cx - 110, top + 112], [cx - 290, top + 66]]), P.scarf, { z: 0.66, seed: 621 });
  sheet(closedSmooth([[cx - 278, top + 20], [cx - 80, top + 58], [cx + 140, top + 56], [cx + 276, top + 14], [cx + 272, top + 76], [cx + 110, top + 114], [cx - 110, top + 114], [cx - 286, top + 70]]), P.scarfDark, { z: 0.67, seed: 622, rim: 1.2 });
  return [cx + 120, top + 340 + br * 0.6];
}
