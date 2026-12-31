// Props and sets for the front cast (design lab d1-faces). All cut sheets in palette tokens.
// Props are drawn in the person's body units (front() spec.prop), centred on the pose's prop point.
import { ctx, W, H, TAU, clamp, lerp, rnd } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from '/engine/core/paper.js';

/** A mug seen from the front, held at chest height (handle hidden by the hand). */
export function mugFront(x, y, s, t, o = {}) {
  const col = o.color || P.cream;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.steam !== false) for (let k = 0; k < 2; k++) {
    const pts = [...Array(o.steamN ?? 8)].map((_, i) => [(k ? 16 : -16) + Math.sin(t * 1.1 + i * 0.9 + k * 2) * 11, -78 - i * 26]);
    sheet(ribbon(pts, (u) => 13 * (1 - u)), mix(P.cream, P.wall, 0.2), { z: 0.6, seed: 433 + k, rim: 0, shadowScale: 0.3, alpha: 0.75 });
  }
  sheet(closedSmooth([[-62, -70], [62, -70], [58, 40], [46, 66], [-46, 66], [-58, 40]]), col, { z: 0.7, seed: 431 });
  sheet(closedSmooth([[-62, -70], [62, -70], [61, -46], [-61, -46]]), o.band || P.leaf[2], { z: 0.71, seed: 432, rim: 0.6 });
  sheet(closedSmooth([[-56, -76], [56, -76], [62, -66], [-62, -66]]), shade(col, -0.12), { z: 0.69, seed: 434, rim: 0.4, shadowScale: 0.3 });
  ctx.restore();
}

/** A phone held up in two hands, back to us; its screen light spills up past the top edge. */
export function phoneHeld(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot ?? -0.04);
  const glow = o.glow ?? 1;
  if (glow > 0) softSpot(0, -120, 150, P.cream, 0.22 * glow);
  const p = new Path2D(); p.roundRect(-56, -104, 112, 208, 20);
  sheet(p, mix(P.eye, P.coat, 0.4), { z: 0.72, seed: 440, rim: 1, grain: 0.5 });
  sheet(circlePath(-30, -78, 9), shade(mix(P.eye, P.coat, 0.4), 0.15), { z: 0.73, seed: 441, rim: 0.4, shadowScale: 0.3 });
  ctx.restore();
}

/** A phone lying on a table, face down. */
export function phoneDown(x, y, s) {
  const p = new Path2D(); p.roundRect(x - 70 * s, y - 14 * s, 140 * s, 14 * s, 5 * s);
  sheet(p, mix(P.eye, P.coat, 0.3), { z: 0.62, seed: 442, rim: 0.6, grain: 0.3 });
}

/** A table seen from the front: the top is a band across the frame (front edge + top surface). */
export function tableFront(y, o = {}) {
  const top = o.color || P.earth;
  sheet(closedSmooth([[-80, y], [W + 80, y], [W + 80, y + 46], [-80, y + 46]]), shade(top, 0.06), { z: 0.62, seed: 520 });
  sheet(closedSmooth([[-80, y + 40], [W + 80, y + 40], [W + 80, H + 80], [-80, H + 80]]), shade(top, -0.18), { z: 0.64, seed: 521 });
}

/** A bed headboard + pillow + blanket band for a front view of someone sitting up in bed. */
export function bedBack(x, y, w, o = {}) {
  const hb = new Path2D(); hb.roundRect(x - w / 2, y, w, 520, [90, 90, 0, 0]);
  sheet(hb, shade(P.wallDeep, -0.1), { z: 0.3, seed: 530 });
  const inset = new Path2D(); inset.roundRect(x - w / 2 + 34, y + 34, w - 68, 480, [64, 64, 0, 0]);
  sheet(inset, shade(P.wallDeep, -0.02), { z: 0.31, seed: 534, rim: 1 });
  // two pillows, soft and lumpy, low behind the shoulders
  for (const sd of [-1, 1]) sheet(closedSmooth([[x + sd * 40, y + 330], [x + sd * 120, y + 290], [x + sd * 330, y + 296], [x + sd * 400, y + 350], [x + sd * 380, y + 470], [x + sd * 60, y + 480]]), mix(P.cream, P.wall, 0.45), { z: 0.36, seed: 531 + sd });
}
export function blanket(y, t, o = {}) {
  const col = o.color || P.leaf[2];
  const pts = [[-80, y + 20]];
  for (let i = 0; i <= 12; i++) { const xx = -80 + i * (W + 160) / 12, knee = (o.knee ?? 0) * Math.exp(-Math.pow((xx - (o.kneeX ?? W / 2)) / 220, 2)); pts.push([xx, y + Math.sin(i * 1.3 + 0.5) * 18 + Math.sin(t * 0.5 + i) * 2 - knee]); }
  pts.push([W + 80, H + 80], [-80, H + 80]);
  sheet(closedSmooth(pts), col, { z: 0.66, seed: 532 });
  sheet(ribbon([[-60, y + 60], [W * 0.4, y + 40], [W + 60, y + 70]], 14), shade(col, 0.12), { z: 0.67, seed: 533, rim: 0.6, noShadow: true, grain: 0.4 });
}

/** A low night window (rectangular, two panes) with a moon or a city glow. */
export function nightWindow(x, y, w, h, t, o = {}) {
  const outer = new Path2D(); outer.roundRect(x, y, w, h, 14);
  sheet(outer, shade(P.wallDeep, -0.08), { z: 0.15, seed: 540 });
  const m = 16, inner = new Path2D(); inner.rect(x + m, y + m, w - 2 * m, h - 2 * m);
  ctx.save(); ctx.clip(inner);
  ctx.fillStyle = shade(P.wallDeep, -0.38); ctx.fillRect(x, y, w, h);
  if (o.moon !== false) { softSpot(x + w * 0.68, y + h * 0.3, w * 0.35, P.cream, 0.16); sheet(circlePath(x + w * 0.68, y + h * 0.3, w * 0.11), P.cream, { z: 0.2, seed: 541 }); }
  if (o.city) for (let i = 0; i < 6; i++) {
    const bw = w * (0.12 + rnd(i * 3) * 0.1), bh = h * (0.18 + rnd(i * 7) * 0.25), bx = x + m + i * (w - 2 * m) / 6;
    sheet(closedSmooth([[bx, y + h], [bx, y + h - bh], [bx + bw, y + h - bh], [bx + bw, y + h]]), shade(P.wallDeep, -0.25), { z: 0.18, seed: 542 + i, rim: 0.6 });
    for (let j = 0; j < 3; j++) if (rnd(i * 11 + j) > 0.55) { ctx.fillStyle = mix(P.cream, '#FFE9B0', 0.4); ctx.globalAlpha = 0.6; ctx.fillRect(bx + bw * 0.3, y + h - bh + 16 + j * 26, 7, 9); ctx.globalAlpha = 1; }
  }
  for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,240,228,0.65)'; ctx.beginPath(); ctx.arc(x + rnd(i * 3 + 1) * w, y + rnd(i * 5 + 2) * h * 0.5, 1.5 + rnd(i) * 1.5, 0, TAU); ctx.fill(); }
  ctx.restore();
  sheet(ribbon([[x + w / 2, y + 8], [x + w / 2, y + h - 8]], 12), shade(P.wallDeep, -0.08), { z: 0.22, seed: 547, rim: 0.8 });
  sheet(closedSmooth([[x - 22, y + h - 4], [x + w + 22, y + h - 4], [x + w + 16, y + h + 22], [x - 16, y + h + 22]]), P.earth, { z: 0.3, seed: 548 });
}

/** A hanging felt string of small paper lights (warm ending dressing; not a red object). */
export function fairyLights(x0, y0, x1, y1, t, k = 1) {
  const pts = [];
  for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * 70]); }
  sheet(ribbon(pts, 3), P.hair, { z: 0.3, seed: 560, rim: 0, shadowScale: 0.4 });
  for (let i = 1; i < 20; i += 2) {
    const [px, py] = pts[i], a = 0.6 + 0.4 * Math.sin(t * 1.3 + i);
    softSpot(px, py + 14, 40, '#FFD58A', 0.22 * k * a);
    sheet(circlePath(px, py + 12, 9), mix(P.cream, '#FFE2A0', 0.5), { z: 0.32, seed: 561 + i, rim: 0.5, shadowScale: 0.4 });
  }
}
