// Wren's chest star, copied from engine/growth.js (bigStar + foldLayers are not exported there) so the front rig can
// draw the same star in every state. Unchanged look; only exported and given a `seep` helper (light through a hand).
import { ctx, TAU, clamp, lerp, eob } from '/engine/core/lib.js';
import { P, sheet, closedSmooth, softSpot, mix, shade, ribbon } from '/engine/core/paper.js';

export const BRAND = { red: '#B3263A', redDeep: '#8E1C2E', cream: '#F6D9C5', ink: '#4A1820', gold: '#FFD58A', warm: '#FFB866' };

/** Paper layers folding in around the star: k 0 open ... 1 closed tight (anxious). */
export function foldLayers(x, y, r, k, t) {
  if (k <= 0.01) return;
  const cols = [shade(P.coat, -0.06), mix(BRAND.red, P.coat, 0.35), shade(P.coatLight, -0.1), mix(BRAND.cream, P.coat, 0.55), shade(P.coat, 0.08), mix(BRAND.red, P.wallDeep, 0.45), shade(P.coatLight, 0.02)];
  const n = 7, e = eob(clamp(k));
  for (let i = 0; i < n; i++) {
    const kk = clamp(e * 1.15 - i * 0.025), a0 = (i / n) * TAU + 0.35 + (1 - kk) * 0.55 * (i % 2 ? 1 : -1);
    const tremble = k > 0.6 ? Math.sin(t * 9 + i * 2.1) * 0.012 * k : 0;
    const a = a0 + tremble, tip = lerp(r * 5.2, r * 1.08, kk), base = tip + r * lerp(1.6, 3.1, kk), wid = r * lerp(0.9, 1.75, kk);
    const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    const P0 = [x + ca * tip, y + sa * tip], P1 = [x + ca * base + px * wid, y + sa * base + py * wid], P2 = [x + ca * (base + r * 0.9), y + sa * (base + r * 0.9)], P3 = [x + ca * base - px * wid, y + sa * base - py * wid];
    const mid = (p, q, s) => [(p[0] + q[0]) / 2 + px * s, (p[1] + q[1]) / 2 + py * s];
    sheet(closedSmooth([P0, mid(P0, P1, r * 0.15), P1, P2, P3, mid(P3, P0, -r * 0.15)]), cols[i % cols.length], { z: 0.82 + i * 0.004, seed: 880 + i, grain: 0.7, tex: i % 3 ? 'felt' : 'paper', alpha: clamp(kk * 3) });
  }
}

/** The star. s = { dim, tight, glow } each 0..1. */
export function chestStar(x, y, r, t, s = {}) {
  const dim = s.dim ?? 0, tight = s.tight ?? 0, glow = s.glow ?? 0;
  const pulse = 1 + Math.sin(t * 2.2) * 0.05 * (1 - dim * 0.8);
  const flick = dim > 0.3 ? 1 - 0.18 * dim * (0.5 + 0.5 * Math.sin(t * 13) * Math.sin(t * 5.3)) : 1;
  const k = (1 - 0.75 * dim) * (1 - 0.35 * tight) * flick;
  if (glow > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    softSpot(x, y, r * (6 + 10 * glow) * pulse, BRAND.warm, 0.22 * glow);
    softSpot(x, y, r * (3 + 4 * glow) * pulse, BRAND.gold, 0.38 * glow);
    ctx.restore();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + t * 0.12, L = r * (2.2 + 3.6 * glow) * (i % 2 ? 0.72 : 1);
      const pts = [[x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4], [x + Math.cos(a) * (r * 1.4 + L), y + Math.sin(a) * (r * 1.4 + L)]];
      sheet(ribbon(pts, (u) => r * 0.32 * (1 - u) * glow), mix(BRAND.gold, BRAND.cream, 0.4), { z: 0.78, seed: 900 + i, rim: 0.3, grain: 0.3, shadowScale: 0.25, alpha: 0.75 * glow });
    }
  }
  softSpot(x, y, r * 4.2 * k * pulse, P.cream, 0.32 * k);
  softSpot(x, y, r * 2.2 * k * pulse, P.blush, 0.28 * k * (1 - glow * 0.5));
  const rr = r * (1 - 0.28 * dim - 0.22 * tight + 0.55 * glow) * pulse;
  const p = new Path2D();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU - Math.PI / 2, q = rr * (i % 2 ? 0.6 : 1); i ? p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : p.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  p.closePath();
  const col = glow > 0.01 ? mix(P.cream, '#FFF4DC', glow) : mix(P.cream, shade(P.wallDeep, 0.05), 0.62 * dim);
  sheet(p, col, { z: 0.86, seed: 310, rim: 0.8, grain: 0.3, shadowScale: 0.5 });
  if (tight > 0.01) foldLayers(x, y, r, tight, t);
}

/** Light seeping out around a hand that covers the star (drawn after the hand). */
export function seep(x, y, r, t, k = 1) {
  if (k <= 0.01) return;
  const pulse = 1 + Math.sin(t * 2.2) * 0.06;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  softSpot(x, y, r * 5.5 * pulse, BRAND.warm, 0.16 * k);
  softSpot(x, y, r * 2.6 * pulse, BRAND.gold, 0.22 * k);
  ctx.restore();
}
