// NEW METAPHOR: one hook, everybody's bags. A single paper peg on the wall carries a heap of other people's bags
// (totes, a satchel, a shopper: all colours, none of them hers). One more lands; the hook dips a little further. For the "everyone leans on you",
// "you hold it all" moments (Lantern / people-pleaser reels). The proud side: the hook never let one fall.
import { ctx, W, H, clamp, lerp, eio, eo, seg } from '/engine/core/lib.js';
import { wall, P, softSpot } from '/engine/core/paper.js';
import { coatPile } from '/d3-objects/parts/metaphors.js';

export const meta = { title: 'Metaphor: one hook, everybody\'s bags', palette: 'amber', dur: 7, times: [1.5, 5.5], caption: (t) => (t < 3.2 ? 'EVERYONE HANGS IT ON YOU.' : 'AND YOU NEVER DROP ONE.') };

export function draw(t) {
  wall(t);
  softSpot(540, 300, 600, P.cream, 0.14);
  const extra = eo(seg(t, 2.4, 3.2)), settle = extra >= 1 ? Math.exp(-(t - 3.2) * 2) * Math.sin((t - 3.2) * 9) : 0;
  coatPile(540, 330 + extra * 14 + settle * 6, 2.05, t, { n: 6, dip: 0.4 + extra * 0.35 + settle * 0.05, extra });
}
