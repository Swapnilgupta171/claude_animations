// NEW METAPHOR: holding it in. A paper kettle on its trivet, lid rattling, small tight puffs squeezing out of the spout.
// Then the lid lifts and one long soft ribbon of steam rises and drifts: letting it out is not boiling over.
// For "you swallow it to keep the peace" reels and a Door / Do This Tonight close ("you're allowed to let it out").
import { ctx, W, H, clamp, lerp, eio, eo, seg } from '/engine/core/lib.js';
import { wall, P, sheet, mix, shade, softSpot } from '/engine/core/paper.js';
import { kettle } from '/d3-objects/parts/metaphors.js';
import { cutPoly } from '/d3-objects/parts/sort_objects.js';

export const meta = { title: 'Metaphor: the kettle holding it in', palette: 'ink', dur: 8, times: [2.0, 6.5], caption: (t) => (t < 4.2 ? 'YOU HOLD IT IN.' : 'YOU CAN LET IT OUT.') };

export function draw(t) {
  wall(t);
  const rel = eio(seg(t, 4.0, 6.0)), press = eio(seg(t, 0, 1.2));
  // a kitchen counter: a felt plank, warm under-light from the hob
  const top = 1180, col = mix(P.earth, P.coat, 0.35);
  sheet(cutPoly([[-60, top], [W + 60, top], [W + 60, H + 60], [-60, H + 60]], 4), col, { z: 0.4, seed: 2201 });
  sheet(cutPoly([[-60, top - 4], [W + 60, top - 4], [W + 60, top + 40], [-60, top + 40]], 4), shade(col, 0.12), { z: 0.42, seed: 2202, rim: 1.2 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; softSpot(540, 1160, 380, '#FFB866', 0.16 * (1 - rel * 0.5)); ctx.restore();
  kettle(560, 1150, 1.9, t, { press, release: rel, color: mix(P.cream, '#E8D9B8', 0.5) });
}
