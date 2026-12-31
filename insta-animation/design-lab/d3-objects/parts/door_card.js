// D3 parts: the LOCKED Door card face, drawn in the world (so hands can hold it, a pillow can carry it).
// This is a COPY of the card face in engine/growth.js drawDoorCard (same cut edge, dashed inner border, red felt kicker
// pill, caption font, *accent word with its cut underline, small FELT SENSE · THE DOOR mark). Only the placement is new:
// growth.js draws it as a screen overlay; here it is a sheet in the scene. If growth.js changes, re-copy face().
import { ctx, TAU, clamp, lerp, rnd } from '/engine/core/lib.js';
import { P, sheet, shade, closedSmooth } from '/engine/core/paper.js';
import { CAPLOOK } from '/engine/core/captions.js';

const BRAND = { red: '#B3263A', cream: '#F6D9C5' };
const F = (px, w = 700) => `${w} ${px}px '${CAPLOOK.family}', serif`;
const rrect = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
function cutCard(hw, hh, seed, wob = 5) {
  const pts = [], N = 30;
  for (let i = 0; i < N; i++) {
    const u = i / N, side = Math.floor(u * 4), f = (u * 4) % 1, j = (rnd(i * 3.1 + seed) - 0.5) * wob;
    const C = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], a = C[side], b = C[(side + 1) % 4];
    pts.push([lerp(a[0], b[0], f) + j, lerp(a[1], b[1], f) + j]);
  }
  return closedSmooth(pts);
}
function spaced(txt, x, y, sp) {
  const chars = [...txt], ws = chars.map((c) => ctx.measureText(c).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let cx = x - tw / 2;
  chars.forEach((c, i) => { ctx.save(); ctx.translate(cx + ws[i] / 2, y); ctx.textAlign = 'center'; ctx.fillText(c, 0, 0); ctx.restore(); cx += ws[i] + sp; });
}

/** Measure the card for text "ROW ONE | ROW *TWO" → { hw, hh }. */
export function doorCardSize(text, kicker = 'A QUESTION TO ASK') {
  const rows = String(text).split('|').map((r) => r.trim()).filter(Boolean);
  ctx.save(); ctx.font = F(84);
  const widths = rows.map((r) => r.split(/\s+/).reduce((a, w) => a + ctx.measureText(w.replace('*', '')).width, 0) + 24 * (r.split(/\s+/).length - 1));
  ctx.restore();
  const fit = Math.min(1, 760 / Math.max(1, ...widths)), top = kicker ? 150 : 90;
  return { hw: 450, hh: Math.max(250, (top + rows.length * 104 * fit + 130) / 2) };
}

/** The card face centred on 0,0 in the current transform. o: { kicker, seed, z } */
export function doorCard(text, o = {}) {
  const kicker = o.kicker ?? 'A QUESTION TO ASK', i = o.seed ?? 0;
  const rows = String(text).split('|').map((r) => r.trim()).filter(Boolean).map((r) => r.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })));
  ctx.font = F(84); const sp = 24, lh = 104;
  const widths = rows.map((r) => r.reduce((a, w) => a + ctx.measureText(w.txt).width, 0) + sp * (r.length - 1));
  const fit = Math.min(1, 760 / Math.max(1, ...widths));
  const { hw, hh } = doorCardSize(text, kicker), top = kicker ? 150 : 90;
  sheet(cutCard(hw, hh, 41 + i), P.card, { z: o.z ?? 0.9, seed: 7401 + i, grain: 0.55, tex: 'paper' });
  ctx.save(); ctx.strokeStyle = shade(P.card, -0.12); ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.globalAlpha = 0.6;
  ctx.stroke(rrect(-hw + 26, -hh + 26, 2 * hw - 52, 2 * hh - 52, 18)); ctx.restore();
  if (kicker) {
    ctx.font = F(36); const kw = ctx.measureText(kicker).width + 5 * kicker.length + 70;
    sheet(rrect(-kw / 2, -hh + 46, kw, 66, 33), BRAND.red, { z: 0.93, seed: 7420, grain: 0.5, tex: 'felt', rim: 0.5 });
    ctx.fillStyle = BRAND.cream; ctx.textBaseline = 'middle'; spaced(kicker, 0, -hh + 81, 5);
  }
  ctx.font = F(84); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const y0 = -hh + top + (lh * fit) / 2 + 10;
  rows.forEach((r, ri) => {
    ctx.save(); ctx.translate(0, y0 + ri * lh * fit); ctx.scale(fit, fit);
    let x = -widths[ri] / 2;
    r.forEach((w, wi) => {
      const ww = ctx.measureText(w.txt).width;
      if (w.hi) sheet(closedSmooth([[x - 6, 36], [x + ww + 6, 32], [x + ww + 4, 48], [x - 4, 50]]), P.textHi, { z: 0.92, seed: 7430 + ri * 10 + wi, rim: 0, shadowScale: 0.3 });
      ctx.fillStyle = w.hi ? P.textHi : P.text; ctx.fillText(w.txt, x, 4);
      x += ww + sp;
    });
    ctx.restore();
  });
  ctx.font = F(28); ctx.fillStyle = P.text; ctx.globalAlpha = 0.6; ctx.textBaseline = 'middle'; spaced('FELT SENSE · THE DOOR', 0, hh - 56, 6); ctx.globalAlpha = 1;
  return { hw, hh };
}
