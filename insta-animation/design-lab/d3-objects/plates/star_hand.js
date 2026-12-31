// STAR CHECK close-up: Wren front-on at chest scale, her own mitten hand resting over the star. Light leaks warm round the
// edges of the hand (the viewer copies the gesture). Then the hand lifts away and the star is there, glowing.
// Round 2: the camera is closer and lower. The top of the frame sits at the scarf, so only her chin tucked into it shows
// (faces belong to Designer 1). Her other arm is folded across her middle and fills the lower third. Clearer thumb.
import { ctx, W, H, clamp, lerp, eio, eo, seg } from '/engine/core/lib.js';
import { wall, P, softSpot, shade, sheet, ribbon } from '/engine/core/paper.js';
import { wrenChest, star, chestCoat } from '/d3-objects/parts/wren_chest.js';
import { hand } from '/d3-objects/parts/hands.js';

export const meta = { title: 'Star Check: hand over the star', palette: 'teal', dur: 7, times: [2.2, 6.2], caption: 'PUT YOUR HAND HERE.' };

const K = 1.3;   // the close-up: the whole chest rig drawn 1.3x, anchored at the frame's top centre

export function draw(t) {
  wall(t);
  ctx.save(); ctx.translate(540, 0); ctx.scale(K, K); ctx.translate(-540, 0);
  const coat = chestCoat(), br = Math.sin(t * 1.05) * 5;
  const [sx, sy] = wrenChest(540, 130, t, { tailLen: 0.7 });
  const lift = eio(seg(t, 3.9, 5.4)), glow = lerp(0.42 + Math.sin(t * 1.6) * 0.06, 1, eio(seg(t, 4.6, 6.2)));
  star(sx, sy, 38, t, glow);
  // her right hand over the star: settles in, rests (rising with the breath), then slides off down-left
  const settle = eo(seg(t, 0, 0.9));
  const s = 1.45, ang = 0.62, L = 250 * s;
  const wx = sx - Math.sin(ang) * L * 0.52 - lerp(60, 0, settle) - lift * 520, wy = sy + Math.cos(ang) * L * 0.52 + lerp(90, 0, settle) + br + lift * 420;
  if (lift < 0.999) hand(wx, wy, ang + lift * 0.25, s, { side: 1, sleeve: shade(coat, 0.1), sleeveLen: 1100, seed: 960, thumb: 0.75, bend: 0.12, thumbFront: true, z: 0.82 });
  // her left arm, folded across her middle (holding herself), over the right sleeve: the forearm from screen right,
  // the hand resting on her other side
  const fy = 985 + br * 0.5;
  sheet(ribbon([[1040, fy + 140], [860, fy + 50], [640, fy + 8], [400, fy - 2]], (u) => lerp(260, 200, u)), shade(coat, 0.07), { z: 0.86, seed: 970 });
  sheet(ribbon([[1040, fy + 214], [840, fy + 136], [640, fy + 104]], (u) => lerp(40, 14, u)), shade(coat, -0.08), { z: 0.865, seed: 971, rim: 0, grain: 0.6, noShadow: true });
  hand(372, fy - 4, -1.5, 0.95, { side: -1, sleeve: false, seed: 980, thumb: 0.12, bend: 0.25, thumbFront: true, z: 0.87 });
  sheet(ribbon([[420, fy - 100], [424, fy + 98]], 58), shade(coat, 0.16), { z: 0.88, seed: 972, rim: 1.2 });   // the turned cuff
  // light leaking out round the hand's edges (warm, additive, soft)
  if (lift < 0.9) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const k = (1 - lift) * (0.7 + Math.sin(t * 1.6) * 0.15);
    softSpot(sx + 160, sy - 30, 150, '#FFD58A', 0.34 * k);
    softSpot(sx - 10, sy - 190, 140, '#FFD58A', 0.26 * k);
    softSpot(sx + 140, sy + 130, 120, '#FFB866', 0.24 * k);
    ctx.restore();
  }
  ctx.restore();
}
