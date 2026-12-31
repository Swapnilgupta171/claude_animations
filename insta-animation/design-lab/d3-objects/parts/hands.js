// D3 parts: close-up paper hands. Mitten-simple (one rounded palm + a thumb lobe), never fingers.
// Every piece is a cut sheet (paper.js sheet()), so it takes the felt grain, the soft rim and the tinted drop shadow.
import { ctx, TAU, clamp, lerp } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth } from '/engine/core/paper.js';

/**
 * One mitten hand. (x, y) = the wrist. ang = the way the hand points (0 = fingers up, +ve turns clockwise).
 * s = scale (s 1 ≈ 250 px long). o: { side: 1 right hand (thumb on the left of the screen when palm faces us) | -1 left,
 *   sleeve: colour, cuff: colour, sleeveLen (px, the sleeve runs back from the wrist), sleeveW, skin, z, seed,
 *   bend 0..1 (the hand cups: the tip curls toward the palm side), thumb 0..1 (0 tucked, 1 open), flat: true (no thumb) }
 */
export function hand(x, y, ang, s = 1, o = {}) {
  const side = o.side ?? 1, z = o.z ?? 0.8, seed = o.seed ?? 900;
  const skin = o.skin || P.skin, L = 250 * s, w = 150 * s, bend = o.bend ?? 0, th = o.thumb ?? 0.6;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  // the sleeve: a broad felt tube running back from the wrist, with a turned cuff
  if (o.sleeve !== false) {
    const sl = o.sleeveLen ?? 600 * s, sw = o.sleeveW ?? w * 1.18, col = o.sleeve || P.coat;
    sheet(closedSmooth([[-sw * 0.52, 20 * s], [sw * 0.52, 20 * s], [sw * 0.62, sl], [-sw * 0.62, sl]]), col, { z: z - 0.03, seed: seed + 1 });
  }
  ctx.save(); ctx.scale(side, 1);
  // the thumb: a smaller lobe on the inside edge; th 0 lies along the palm, 1 stands out.
  // o.thumbFront: drawn over the palm's edge instead of behind it (a clearer thumb for close-ups)
  const drawThumb = () => {
    const a = lerp(-0.12, -0.7, th);
    ctx.save(); ctx.translate(-w * 0.44, -L * 0.16); ctx.rotate(a);
    const tl = (o.thumbFront ? 116 : 100) * s, tw = (o.thumbFront ? 66 : 62) * s;
    const tp = closedSmooth([[-tw * 0.5, 30 * s], [-tw * 0.56, -tl * 0.5], [-tw * 0.2, -tl], [tw * 0.3, -tl * 0.96], [tw * 0.5, -tl * 0.45], [tw * 0.55, 30 * s]]);
    sheet(tp, o.thumbFront ? shade(skin, -0.02) : shade(skin, 0.02), { z: o.thumbFront ? z + 0.01 : z - 0.01, seed: seed + 4, grain: 0.7, rim: 1.2 });
    if (o.thumbFront) { ctx.save(); ctx.clip(tp); softSpot(0, -tl * 0.82, tw * 0.6, P.blush, 0.18); ctx.restore(); }
    ctx.restore();
  };
  if (!o.flat && !o.thumbFront) drawThumb();
  // palm: a soft rounded paddle, slightly wider at the knuckles; bend pulls the tip in (a cupping hand)
  const tipX = bend * 26 * s, tipY = -L * (1 - 0.16 * bend);
  const palm = [
    [-w * 0.42, 10 * s], [-w * 0.5, -L * 0.42], [-w * 0.46 + tipX * 0.5, -L * 0.78], [-w * 0.26 + tipX, tipY + 10 * s],
    [tipX + w * 0.04, tipY], [w * 0.3 + tipX, tipY + 18 * s], [w * 0.48 + tipX * 0.5, -L * 0.72], [w * 0.5, -L * 0.36], [w * 0.4, 10 * s]
  ];
  sheet(closedSmooth(palm), skin, { z, seed: seed + 3, grain: 0.7 });
  // a soft blush at the knuckles and heel of the hand: felt dyed warmer, no lines
  ctx.save(); ctx.clip(closedSmooth(palm));
  softSpot(0, -L * 0.15, w * 0.55, P.blush, 0.16);
  softSpot(tipX * 0.6, tipY + 40 * s, w * 0.5, P.blush, 0.12 + 0.1 * bend);
  ctx.restore();
  if (!o.flat && o.thumbFront) drawThumb();
  ctx.restore();
  if (o.sleeve !== false) {
    const sw = o.sleeveW ?? w * 1.18, col = o.sleeve || P.coat;
    sheet(closedSmooth([[-sw * 0.56, -6 * s], [sw * 0.56, -6 * s], [sw * 0.6, 58 * s], [-sw * 0.6, 58 * s]]), o.cuff || shade(col, 0.1), { z: z + 0.03, seed: seed + 2, rim: 1.4 });
  }
  ctx.restore();
}

/** Two hands cupping something at (x, y): they come from below-left and below-right and curve in. open 0 closed cup .. 1 parted. */
export function cupHands(x, y, s, t, open = 0, o = {}) {
  const gap = lerp(70, 190, open) * s, breathe = Math.sin(t * 1.1) * 3;
  hand(x - gap, y + 120 * s + breathe, lerp(0.42, 0.62, open), s, { ...o, side: 1, bend: 0.8, thumb: 0.2, seed: 920 });
  hand(x + gap, y + 120 * s + breathe, -lerp(0.42, 0.62, open), s, { ...o, side: -1, bend: 0.8, thumb: 0.2, seed: 940 });
}

/** A thumb on its own (for holding a card or cup: the palm goes behind the object, the thumb is drawn over it).
 *  (x, y) = its root, ang = the way it points (0 = up). */
export function thumb(x, y, ang, s = 1, o = {}) {
  const skin = o.skin || P.skin, tl = 100 * s, tw = 64 * s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  sheet(closedSmooth([[-tw * 0.5, 20 * s], [-tw * 0.56, -tl * 0.5], [-tw * 0.2, -tl], [tw * 0.3, -tl * 0.96], [tw * 0.5, -tl * 0.45], [tw * 0.55, 20 * s]]), shade(skin, 0.02), { z: o.z ?? 0.95, seed: o.seed ?? 980, grain: 0.7, rim: 1.2 });
  ctx.save(); ctx.clip(closedSmooth([[-tw * 0.5, 20 * s], [-tw * 0.56, -tl * 0.5], [-tw * 0.2, -tl], [tw * 0.3, -tl * 0.96], [tw * 0.5, -tl * 0.45], [tw * 0.55, 20 * s]]));
  softSpot(0, -tl * 0.8, tw * 0.6, P.blush, 0.14); ctx.restore();
  ctx.restore();
}
