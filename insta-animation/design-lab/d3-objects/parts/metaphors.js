// D3 parts: new feeling-metaphors as everyday paper objects (none of them in the engine yet).
//   teacup(x, y, s, t, o)    filled to the brim: the tea surface domes above the rim; o.drop 0..1 (a drop falls in), o.ripple 0..1
//   coatPile(x, y, s, t, o)  one wall hook carrying everybody's coats; o.n coats, o.dip (hook bends), o.extra 0..1 (one more lands)
//   kettle(x, y, s, t, o)    holding it in: o.press 0..1 (lid rattles, puffs squeeze out), o.release 0..1 (lid lifts, steam flows)
// Every piece is a cut sheet. No faces, nothing red.
import { ctx, TAU, clamp, lerp, rnd, eo, eio } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from '/engine/core/paper.js';
import { cutPoly } from '/d3-objects/parts/sort_objects.js';

const ell = (x, y, rx, ry) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, TAU); return p; };

// ─────────────── TEACUP, FILLED TO THE BRIM ───────────────
export function teacup(x, y, s, t, o = {}) {
  const cup = o.cup || mix(P.cream, '#FFFFFF', 0.2), band = o.band || mix(P.leaf[2], P.cream, 0.45), tea = o.tea || mix('#C98A4E', P.cream, 0.12);
  const rx = 190 * s, ry = 58 * s, h = 190 * s;   // y = the rim's centre
  // the saucer
  sheet(ell(x, y + h + 6 * s, 330 * s, 92 * s), shade(cup, -0.04), { z: 0.5, seed: 1901, tex: 'paper', grain: 0.5 });
  sheet(ell(x, y + h - 2 * s, 220 * s, 56 * s), shade(cup, -0.12), { z: 0.505, seed: 1902, tex: 'paper', grain: 0.5, rim: 0.8, noShadow: true });
  // the handle (a felt ring on the right)
  const hp = new Path2D(); hp.ellipse(x + rx + 18 * s, y + h * 0.38, 62 * s, 74 * s, 0, 0, TAU); hp.moveTo(x + rx + 18 * s + 34 * s, y + h * 0.38); hp.ellipse(x + rx + 18 * s, y + h * 0.38, 34 * s, 46 * s, 0, 0, TAU, true);
  sheet(hp, shade(cup, -0.03), { z: 0.52, seed: 1903 });
  // the bowl: rim ellipse down into a rounded foot
  const bowl = new Path2D(); bowl.moveTo(x - rx, y); bowl.bezierCurveTo(x - rx, y + h * 0.75, x - rx * 0.55, y + h, x, y + h); bowl.bezierCurveTo(x + rx * 0.55, y + h, x + rx, y + h * 0.75, x + rx, y); bowl.ellipse(x, y, rx, ry, 0, 0, Math.PI, false); bowl.closePath();
  sheet(bowl, cup, { z: 0.54, seed: 1904, tex: 'paper', grain: 0.55 });
  ctx.save(); ctx.clip(bowl);
  sheet(cutPoly([[x - rx - 10, y + h * 0.18], [x + rx + 10, y + h * 0.18], [x + rx + 10, y + h * 0.34], [x - rx - 10, y + h * 0.34]], 2), band, { z: 0.55, seed: 1905, rim: 0.8, shadowScale: 0.3 });
  ctx.restore();
  // the rim: the cup's lip, a pale ring all round (so the tea reads as sitting IN a cup, right up to the top)
  sheet(ell(x, y, rx, ry), shade(cup, 0.08), { z: 0.55, seed: 1906, tex: 'paper', grain: 0.5, rim: 1, noShadow: true });
  // the tea: domed just above the lip, trembling. Round 2: a lighter tea, a paler meniscus band where it swells over the
  // lip, and the lamp reflected in it, so "to the brim" reads on a phone. The proud side: not one drop spills.
  const trem = Math.sin(t * 7) * 1.5 * s * (o.tremble ?? 1), dome = 14 * s + (o.ripple ?? 0) * 6 * s;
  // lip ring (rx, ry) > the meniscus (the tea's swollen edge, paler, thickest at the front where it bulges over the lip)
  // > the surface, its centre raised a little (the dome)
  // (round 2, take 2: a pale band UNDER the tea read as the side of a disc, a lid. So the tea fills the lip ring, its front
  // edge swells just over the lip, and the meniscus is a pale line ON the tea along that edge.)
  const tx = rx - 8 * s, ty = ry - 3 * s, tcy = y + 1 * s - dome * 0.05 + trem * 0.3, surf = ell(x, tcy, tx, ty);
  sheet(surf, tea, { z: 0.565, seed: 1907, grain: 0.6, rim: 1.2, shadowScale: 0.35 });
  ctx.save(); ctx.clip(surf);
  const arc = [...Array(13)].map((_, i) => { const a = Math.PI * (0.06 + 0.88 * i / 12); return [x + Math.cos(a) * (tx - 5 * s), tcy + Math.sin(a) * (ty - 4 * s)]; });
  sheet(ribbon(arc, (u) => (4 + 9 * Math.sin(Math.PI * u)) * s), mix(tea, P.cream, 0.66), { z: 0.567, seed: 1909, rim: 0, grain: 0.4, noShadow: true });   // the meniscus line
  softSpot(x + rx * 0.3, tcy - ty * 0.6, rx * 0.8, shade(tea, -0.25), 0.3);   // deeper toward the far side, lighter in the middle
  softSpot(x, tcy, rx * 0.5, shade(tea, 0.15), 0.25);
  // the lamp, reflected: a little pale lampshade shape (a felt cut, not a gradient) with a soft halo
  const lx = x - rx * 0.36, ly = tcy - ty * 0.18;
  softSpot(lx, ly, 70 * s, '#FFF4DC', 0.4);
  sheet(cutPoly([[lx - 22 * s, ly - 14 * s], [lx + 22 * s, ly - 14 * s], [lx + 34 * s, ly + 12 * s], [lx - 34 * s, ly + 12 * s]], 6 * s), mix('#FFF4DC', tea, 0.12), { z: 0.57, seed: 1908, rim: 0.4, grain: 0.3, noShadow: true });
  sheet(ribbon([[x - tx * 0.75, tcy + ty * 0.55], [x - tx * 0.3, tcy + ty * 0.86], [x + tx * 0.2, tcy + ty * 0.9]], (u) => 7 * s * Math.sin(Math.PI * u) + 1), mix(tea, '#FFF4DC', 0.5), { z: 0.57, seed: 1911, rim: 0, grain: 0.3, noShadow: true });   // the near edge catching the light
  const rp = o.ripple ?? 0;
  if (rp > 0 && rp < 1) for (let k = 0; k < 3; k++) {
    const q = clamp(rp * 1.4 - k * 0.2); if (q <= 0 || q >= 1) continue;
    const r1 = q * rx * 0.95, w = 7 * s * (1 - q);
    const ring = new Path2D(); ring.ellipse(x, y - dome * 0.35, r1 + w, (r1 + w) * ry / rx, 0, 0, TAU); ring.ellipse(x, y - dome * 0.35, Math.max(1, r1 - w), Math.max(1, r1 - w) * ry / rx, 0, 0, TAU, true);
    sheet(ring, shade(tea, 0.18), { z: 0.57, seed: 1910 + k, rim: 0, grain: 0.3, noShadow: true, alpha: 1 });
  }
  ctx.restore();
  // the drop: falls from above, a small felt teardrop
  const d = o.drop ?? 0;
  if (d > 0 && d < 1) {
    const dy = lerp(y - 620 * s, y - dome * 0.4, d * d), r = 16 * s;
    sheet(closedSmooth([[x, dy - r * 2.4], [x + r, dy - r * 0.3], [x + r * 0.7, dy + r * 0.7], [x, dy + r], [x - r * 0.7, dy + r * 0.7], [x - r, dy - r * 0.3]]), shade(tea, 0.1), { z: 0.7, seed: 1920, rim: 0.8, grain: 0.4 });
  }
  return { rimY: y, rx };
}

// ─────────────── ONE HOOK, EVERYBODY'S BAGS ───────────────
/** One bag hung by its handle loop at 0,0. kind 0 tote, 1 round, 2 satchel with a flap, 3 tall shopper. */
function bag(kind, col, seed, k) {
  const hd = shade(col, -0.18), L = [260, 230, 250, 300][kind];
  // the handle: a felt loop from the hook down to the bag's shoulders
  const hw = [70, 52, 80, 58][kind];
  sheet(ribbon([[-hw, L * 0.42], [-hw * 0.7, L * 0.12], [0, -4], [hw * 0.7, L * 0.12], [hw, L * 0.42]], 16), hd, { z: 0.5, seed: seed });
  const y0 = L * 0.4;
  if (kind === 0) sheet(cutPoly([[-120, y0], [120, y0], [140, y0 + 250], [-140, y0 + 250]], 18), col, { z: 0.52, seed: seed + 1 });
  if (kind === 1) sheet(closedSmooth([[-118, y0 + 10], [0, y0 - 10], [118, y0 + 10], [130, y0 + 120], [70, y0 + 205], [-70, y0 + 205], [-130, y0 + 120]]), col, { z: 0.52, seed: seed + 1 });
  if (kind === 2) {
    sheet(cutPoly([[-140, y0], [140, y0], [140, y0 + 190], [-140, y0 + 190]], 26), col, { z: 0.52, seed: seed + 1 });
    sheet(cutPoly([[-144, y0 - 4], [144, y0 - 4], [130, y0 + 110], [0, y0 + 130], [-130, y0 + 110]], 24), shade(col, 0.1), { z: 0.53, seed: seed + 2, rim: 1.2 });
    sheet(circlePath(0, y0 + 112, 12), mix(P.earth, '#E8C77A', 0.4), { z: 0.54, seed: seed + 3, rim: 0.6 });
  }
  if (kind === 3) sheet(cutPoly([[-95, y0], [95, y0], [110, y0 + 330], [-110, y0 + 330]], 14), col, { z: 0.52, seed: seed + 1 });
  if (kind !== 2) sheet(cutPoly([[-60, y0 + 30], [60, y0 + 30], [56, y0 + 54], [-56, y0 + 54]], 8), shade(col, 0.12), { z: 0.53, seed: seed + 4, rim: 0.8, alpha: 1 });   // a stitched-on pocket strip
}
export function coatPile(x, y, s, t, o = {}) {
  const n = o.n ?? 6, dip = o.dip ?? 0.5, extra = clamp(o.extra ?? 0);
  const cols = o.colors || [P.leaf[1], mix(P.cream, P.earth, 0.35), P.coatLight, P.leaf[3], mix(P.coat, P.earth, 0.4), P.leaf[2], P.cream];
  const bend = 0.12 + dip * 0.3, k = Math.sin(t * 0.9) * 0.02, all = n + (extra > 0 ? 1 : 0);
  sheet(ell(x, y, 40 * s, 40 * s), shade(P.earth, -0.3), { z: 0.4, seed: 1950 });   // the peg in the wall
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // fanned out from the one hook: outer bags first, the newest one lands in front
  const fan = [-0.5, 0.48, -0.28, 0.3, -0.08, 0.12, 0.0];
  for (let i = 0; i < all; i++) {
    const isNew = i === n, drop = isNew ? (1 - eo(extra)) * -800 : 0;
    ctx.save(); ctx.translate(0, 26 + drop); ctx.rotate(fan[i % fan.length] + bend * 0.15 + k * (i % 2 ? 1 : -1));
    bag([2, 3, 0, 1, 3, 0, 2][i % 7], cols[i % cols.length], 1960 + i * 10, k);
    ctx.restore();
  }
  // the hook's arm, curving up over all the loops
  ctx.rotate(bend);
  sheet(ribbon([[0, 0], [44, 8], [76, -12], [80, -50]], 22), shade(P.earth, -0.35), { z: 0.6, seed: 1951 });
  ctx.restore();
}

// ─────────────── THE KETTLE ───────────────
export function kettle(x, y, s, t, o = {}) {
  const press = clamp(o.press ?? 0), rel = clamp(o.release ?? 0), body = o.color || mix(P.cream, P.leaf[3], 0.25), dark = o.dark || mix(P.coat, P.earth, 0.3);
  const w = 180 * s, h = 250 * s;   // y = the base
  // a little trivet under it
  sheet(cutPoly([[x - w * 1.05, y + 4 * s], [x + w * 1.05, y + 4 * s], [x + w * 0.95, y + 34 * s], [x - w * 0.95, y + 34 * s]], 8 * s), dark, { z: 0.45, seed: 2001 });
  const shake = press * (1 - rel) * Math.sin(t * 31) * 4 * s;
  ctx.save(); ctx.translate(x + shake * 0.3, y);
  // the spout (behind the body, on the left), the handle arch over the top
  sheet(ribbon([[-w * 0.7, -h * 0.35], [-w * 1.02, -h * 0.55], [-w * 1.22, -h * 0.82]], (u) => lerp(58, 30, u) * s), shade(body, -0.06), { z: 0.5, seed: 2002 });
  const hp = new Path2D(); hp.ellipse(0, -h * 0.98, w * 0.66, h * 0.4, 0, Math.PI, 0); hp.ellipse(0, -h * 0.98, w * 0.66 - 26 * s, h * 0.4 - 26 * s, 0, 0, Math.PI, true); hp.closePath();
  sheet(hp, dark, { z: 0.5, seed: 2003 });
  // the round belly
  sheet(closedSmooth([[-w * 0.86, -4 * s], [-w * 1.02, -h * 0.3], [-w * 0.86, -h * 0.66], [-w * 0.46, -h * 0.92], [w * 0.46, -h * 0.92], [w * 0.86, -h * 0.66], [w * 1.02, -h * 0.3], [w * 0.86, -4 * s]]), body, { z: 0.55, seed: 2004, grain: 0.7 });
  softSpot(-w * 0.4, -h * 0.6, 120 * s, '#FFF6EE', 0.18);
  sheet(cutPoly([[-w * 0.9, -2 * s], [w * 0.9, -2 * s], [w * 0.88, -18 * s], [-w * 0.88, -18 * s]], 6 * s), dark, { z: 0.56, seed: 2005 });
  // the lid: rattles while she holds it in, lifts when she lets it out
  const lift = rel * 46 * s, tilt = rel * -0.35 + press * (1 - rel) * Math.sin(t * 23) * 0.05;
  ctx.save(); ctx.translate(w * 0.36, -h * 0.9 - lift); ctx.rotate(tilt); ctx.translate(-w * 0.36, 0);
  sheet(closedSmooth([[-w * 0.44, 4 * s], [-w * 0.34, -26 * s], [w * 0.34, -26 * s], [w * 0.44, 4 * s]]), shade(body, -0.05), { z: 0.57, seed: 2006 });
  sheet(ell(0, -34 * s, 22 * s, 14 * s), dark, { z: 0.58, seed: 2007 });
  ctx.restore();
  // steam: pressed = short tight puffs squeezing out at the spout; released = one long soft ribbon rising and drifting
  const steam = mix(P.cream, P.wall, 0.15);
  if (press * (1 - rel) > 0.02) for (let i = 0; i < 3; i++) {
    const ph = (t * 1.6 + i / 3) % 1, px = -w * 1.24 - ph * 70 * s, py = -h * 0.86 - ph * 60 * s, r = (14 + ph * 22) * s * press * (1 - rel);
    sheet(ell(px, py, r, r * 0.8), steam, { z: 0.6, seed: 2010 + i, rim: 0.5, grain: 0.3, shadowScale: 0.3 });
  }
  if (rel > 0.02) {
    // three soft curling wisps (the engine mug's steam language, bigger and slower), with a pale haze behind them
    softSpot(20 * s, -h * 1.0 - lift - 260 * s * rel, 260 * s * rel, P.cream, 0.12 * rel);
    for (let k = 0; k < 3; k++) {
      const n = 12, len = (520 + k * 120) * s * rel, pts = [...Array(n)].map((_, i) => { const u = i / (n - 1); return [(k - 1) * 46 * s + Math.sin(t * 0.8 + u * 5 + k * 2.1) * (10 + 70 * u) * s + u * 40 * s, -h * 1.0 - lift - 10 * s - u * len]; });
      sheet(ribbon(pts, (u) => (22 + 40 * Math.sin(Math.PI * Math.min(1, u * 1.15))) * s * (1 - u * 0.45)), mix(steam, P.wall, 0.18 + 0.14 * k), { z: 0.62, seed: 2020 + k, rim: 0.8, grain: 0.5, tex: 'paper', shadowScale: 0.3 });
    }
  }
  ctx.restore();
}
