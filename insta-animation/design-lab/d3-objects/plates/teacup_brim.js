// NEW METAPHOR: filled to the brim. Two mitten hands carry a teacup on its saucer, the tea domed right up over the rim.
// One more drop falls in (one more favour, one more thing): rings spread, it trembles... and nothing spills.
// Hurt: "one more thing". Proud side: she holds a full cup steadier than anyone. For NI/TY reels on people-pleasing, capacity.
import { ctx, W, H, clamp, lerp, eio, eo, seg } from '/engine/core/lib.js';
import { wall, P, mix, shade, softSpot, sheet, closedSmooth } from '/engine/core/paper.js';
import { cutPoly } from '/d3-objects/parts/sort_objects.js';
import { teacup } from '/d3-objects/parts/metaphors.js';
import { hand } from '/d3-objects/parts/hands.js';

export const meta = { title: 'Metaphor: the teacup filled to the brim', palette: 'olive', dur: 7, times: [2.6, 5.2], caption: (t) => (t < 4.1 ? 'JUST ONE MORE THING.' : 'AND STILL, NOTHING SPILLS.') };

export function draw(t) {
  wall(t);
  softSpot(330, 420, 700, P.cream, 0.12);
  // round 2: the lamp the tea reflects, hanging in the empty top left (its warm light falls on the cup)
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; softSpot(250, 250, 760, '#FFB866', 0.16); softSpot(250, 330, 300, '#FFD58A', 0.22); ctx.restore();
  sheet(cutPoly([[60, -80], [420, -80], [470, 260], [10, 260]], 16), mix(P.cream, '#FFD58A', 0.3), { z: 0.6, seed: 2140, tex: 'paper', grain: 0.6 });
  sheet(closedSmooth([[14, 254], [240, 236], [466, 254], [440, 290], [240, 300], [40, 290]]), mix('#FFD58A', '#FFF4DC', 0.5), { z: 0.61, seed: 2141, rim: 0.6, grain: 0.4, shadowScale: 0.4 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; softSpot(240, 300, 240, '#FFD58A', 0.3); ctx.restore();
  const br = Math.sin(t * 1.0) * 5, cx = 540, cy = 760 + br, S = 1.7;
  const drop = seg(t, 3.0, 4.0), ripple = seg(t, 4.0, 6.0), shake = drop >= 1 ? Math.exp(-(t - 4) * 2.5) : 0;
  const sleeve = mix(P.leaf[3], P.cream, 0.25);   // round 2: lighter sleeves (oatmeal-olive knit)
  teacup(cx + Math.sin(t * 30) * 3 * shake, cy, S, t, { drop, ripple: ripple > 0 ? ripple : 0, tremble: 0.6 + 2 * shake });
  // two hands cupped round the bowl (warming them on it), sleeves running out of the bottom corners
  hand(cx - 255 * S / 1.5, cy + 330 * S / 1.5, 0.22, 1.35 * S / 1.5, { side: 1, sleeve, sleeveLen: 1100, bend: 0.65, thumb: 0.15, seed: 2101, z: 0.6 });
  hand(cx + 255 * S / 1.5, cy + 330 * S / 1.5, -0.22, 1.35 * S / 1.5, { side: -1, sleeve, sleeveLen: 1100, bend: 0.65, thumb: 0.15, seed: 2121, z: 0.6 });
}
