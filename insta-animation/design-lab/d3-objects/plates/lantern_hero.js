// TYPE hero: THE LANTERN, close. Alone on the table at night, flame low (she lights every room; nobody checks on her).
// Then two mitten hands come in from below and cup round the glass: someone checks on her. The flame rises and steadies,
// the light opens out across the table. Serves TY (type reel: hurt → proud side) and the SR reveal of "Lantern".
import { ctx, W, H, clamp, lerp, eio, eo, seg } from '/engine/core/lib.js';
import { wall, P, sheet, mix, shade, softSpot } from '/engine/core/paper.js';
import { lantern, cutPoly, WARM, GOLD } from '/d3-objects/parts/sort_objects.js';
import { hand } from '/d3-objects/parts/hands.js';

export const meta = { title: 'Lantern hero: someone checks on her', palette: 'dusk', dur: 8, times: [1.5, 4.0, 6.5], caption: (t) => (t < 3.0 ? 'SHE LIGHTS EVERY ROOM.' : t < 5.0 ? 'WHO CHECKS ON HER?' : 'TONIGHT, SOMEONE DID.') };

function darkEdges(v) {
  if (v <= 0.01) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(540, 860, 220, 540, 900, 1150), d = P.shadow;
  g.addColorStop(0, `rgba(${d[0]},${d[1]},${d[2]},0)`); g.addColorStop(1, `rgba(${d[0]},${d[1]},${d[2]},${0.88 * v})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

export function draw(t) {
  const come = eio(seg(t, 2.4, 4.2)), rise = eio(seg(t, 3.8, 6.0));
  const light = lerp(0.3 + Math.sin(t * 3.1) * 0.05, 1, rise);
  wall(t);
  // the table: a deep felt plank, its front lip low in the frame
  const top = 1120, front = 1390, tcol = mix(P.earth, P.coat, 0.45);
  sheet(cutPoly([[-60, top], [W + 60, top], [W + 60, front], [-60, front]], 4), tcol, { z: 0.42, seed: 1701 });
  sheet(cutPoly([[-60, front - 4], [W + 60, front - 4], [W + 60, front + 64], [-60, front + 64]], 4), shade(tcol, -0.2), { z: 0.44, seed: 1702, rim: 1.4 });
  sheet(cutPoly([[-60, front + 60], [W + 60, front + 60], [W + 60, H + 60], [-60, H + 60]], 4), shade(P.wallDeep, -0.25), { z: 0.3, seed: 1703 });
  // the light pool on the table grows as she brightens
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.save(); ctx.translate(540, 1250); ctx.scale(1, 0.28); softSpot(0, 0, lerp(300, 720, light), GOLD, 0.22 * light); ctx.restore();
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; softSpot(540, 820, 760, WARM, 0.14 * rise); ctx.restore();
  const L = lantern(540, 1250, 2.05, t, { light });
  // the hands: someone else's (oatmeal knit sleeves), sliding in from below and resting on the glass
  const s = 1.45, br = Math.sin(t * 1.0) * 4, dx = (1 - come) * 380, dy = (1 - come) * 520;
  const sleeve = mix(P.earth, P.cream, 0.35);
  if (come > 0.001) {
    hand(540 - L.w - 95 - dx, 1070 + dy + br, 0.32, s, { side: 1, sleeve, sleeveLen: 900, bend: 0.55, thumb: 0.35, seed: 1720, z: 0.7 });
    hand(540 + L.w + 95 + dx, 1070 + dy - br, -0.32, s, { side: -1, sleeve, sleeveLen: 900, bend: 0.55, thumb: 0.35, seed: 1740, z: 0.7 });
  }
  // the warm light lands on the hands too
  if (come > 0.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; softSpot(540, 900, 520, WARM, 0.12 * rise); ctx.restore(); }
  darkEdges(1 - rise * 0.85);
}
