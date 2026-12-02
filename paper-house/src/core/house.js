// Paper-house design kit (Ember Teal): wallpaper, light, emotion shapes, rings, lantern, gaze circle.
// Colour code used all film: anger = rust shards, sadness = teal drops, worry = violet tissue.
import { ctx, W, H, TAU, lerp, clamp, seg, eo, eio, eob, rnd, stepped } from './lib.js';
import { mix, rgba, sheet } from './toolkit.js';

export const EM = {
  void: '#081A2B', deep: '#0C2036', night: ['#10334C', '#1B4B68', '#245B7A'],
  wall: '#8A5A3C', wallPat: '#74492F', wood: '#4A2E22', cloth: '#E8D6B0',
  lamp: '#FFC45E', glow: '#F4DDA6', rim: '#F2A65A',
  anger: '#E2573F', sad: '#7CC6C8', worry: '#8E5FB0', paper: '#E8D6B0', ink: '#050E1A'
};
export const rectP = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
export const circP = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
export const ringP = (x, y, ro, ri) => { const p = new Path2D(); p.arc(x, y, ro, 0, TAU); p.moveTo(x + ri, y); p.arc(x, y, ri, 0, TAU); return p; };
export const polyP = (pts) => { const p = new Path2D(); p.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) p.lineTo(...pts[i]); p.closePath(); return p; };

// patterned paper wall: small diamonds in a half-drop grid
export function wallpaper(x, y, w, h, base, pat, cell = 96) {
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = pat;
  for (let j = 0; j * cell < h + cell; j++) for (let i = -1; i * cell < w + cell; i++) {
    const cx = x + i * cell + (j % 2 ? cell / 2 : 0), cy = y + j * cell;
    ctx.beginPath(); ctx.moveTo(cx, cy - 18); ctx.lineTo(cx + 12, cy); ctx.lineTo(cx, cy + 18); ctx.lineTo(cx - 12, cy); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
export function glow(x, y, r, col, a) {
  if (a <= 0.001) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
export function cone(x, y, w0, w1, h, col, a) {
  if (a <= 0.001) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w0 / 2, y); ctx.lineTo(x + w0 / 2, y); ctx.lineTo(x + w1 / 2, y + h); ctx.lineTo(x - w1 / 2, y + h); ctx.closePath(); ctx.fill(); ctx.restore();
}

// ---------- emotion shapes (stepped at 12 fps) ----------
export function shards(x, y, s, t, col = EM.anger, n = 11) {
  const q = stepped(t, 12);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rnd(i) * 0.5, r0 = 14 * s;
    const len = (46 + rnd(i * 3.1) * 70) * s * (0.88 + 0.12 * Math.sin(q * 6 + i * 2));
    ctx.fillStyle = mix(col, '#FFFFFF', rnd(i * 7.7) * 0.18);
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a - 0.12) * r0, y + Math.sin(a - 0.12) * r0);
    ctx.lineTo(x + Math.cos(a) * (r0 + len), y + Math.sin(a) * (r0 + len));
    ctx.lineTo(x + Math.cos(a + 0.12) * r0, y + Math.sin(a + 0.12) * r0);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 20 * s, 0, TAU); ctx.fill();
}
export function drops(x, y, s, t, col = EM.sad, n = 7) {
  const q = stepped(t, 12);
  for (let i = 0; i < n; i++) {
    const ph = (q * 0.9 + rnd(i) * 4) % 3, px = x + (i - (n - 1) / 2) * 26 * s, py = y + (ph / 3) * 150 * s - 50 * s;
    ctx.fillStyle = rgba(col, 1 - ph / 3 * 0.8);
    ctx.beginPath(); ctx.arc(px, py + 4 * s, 9 * s, 0, TAU); ctx.moveTo(px - 8 * s, py + 1 * s); ctx.lineTo(px, py - 18 * s); ctx.lineTo(px + 8 * s, py + 1 * s); ctx.fill();
  }
}
export function tissue(x, y, s, t, col = EM.worry, a = 0.55) {
  const q = stepped(t, 12);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = rgba(col, a);
    ctx.beginPath(); ctx.ellipse(x + Math.cos(q * 0.7 + i * 1.3) * 40 * s, y + Math.sin(q * 0.6 + i * 1.9) * 28 * s, (50 + rnd(i) * 30) * s, (36 + rnd(i + 9) * 20) * s, q * 0.1 + i, 0, TAU); ctx.fill();
  }
}
// expanding paper rings = sound
export function rings(x, y, t, t0, col, R = 260, n = 3, life = 1.3) {
  const q = stepped(t, 12);
  for (let k = 0; k < n; k++) {
    const p = (q - t0 - k * 0.25) / life;
    if (p <= 0 || p >= 1) continue;
    const r = R * eo(p);
    ctx.fillStyle = rgba(col, 0.85 * (1 - p)); ctx.fill(ringP(x, y, r + 6, Math.max(1, r - 6)), 'evenodd');
  }
}

// ---------- table things ----------
export function fork(x, y, rot, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const p = new Path2D();
  p.moveTo(-90, -5); p.lineTo(20, -4); p.lineTo(32, -14); p.lineTo(32, 14); p.lineTo(20, 4); p.lineTo(-90, 5); p.closePath();
  for (const k of [-10, 0, 10]) p.rect(32, k - 2.5, 40, 5);
  sheet(p, '#C8D0D8', 0.4, 'nonzero', 0.25, 1 / s);
  ctx.restore();
}
export function plate(x, y, w) {
  const p = new Path2D(); p.ellipse(x, y, w / 2, w * 0.13, 0, 0, TAU);
  sheet(p, '#F4EBD3', 0.3, 'nonzero', 0.2);
  ctx.fillStyle = 'rgba(120,90,60,0.18)'; ctx.beginPath(); ctx.ellipse(x, y, w * 0.34, w * 0.085, 0, 0, TAU); ctx.fill();
}
export function clockFace(x, y, r, t) {
  sheet(ringP(x, y, r, r * 0.86), '#4A2E22', 0.4);
  ctx.fillStyle = '#E8D6B0'; ctx.beginPath(); ctx.arc(x, y, r * 0.86, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#4A2E22'; ctx.lineCap = 'round';
  const m = Math.floor(t) * 0.1047, h = 1.2;
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(h) * r * 0.5, y - Math.cos(h) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(m) * r * 0.75, y - Math.cos(m) * r * 0.75); ctx.stroke();
  ctx.fillStyle = '#4A2E22'; ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill();
}
export function pictureFrame(x, y, w, h, hills = true) {
  sheet(rectP(x - w / 2, y - h / 2, w, h), EM.wood, 0.35);
  ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2 + 16, y - h / 2 + 16, w - 32, h - 32); ctx.clip();
  ctx.fillStyle = mix(EM.night[2], EM.lamp, 0.35); ctx.fillRect(x - w / 2, y - h / 2, w, h);
  if (hills) {
    ctx.fillStyle = '#5E4A3C'; ctx.beginPath(); ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x - w * 0.15, y); ctx.lineTo(x + w * 0.2, y + h * 0.3); ctx.lineTo(x + w / 2, y - h * 0.05); ctx.lineTo(x + w / 2, y + h / 2); ctx.fill();
  }
  ctx.restore();
}

// ---------- the lantern (the child's attention), cap, hand ----------
export function lantern(x, y, s, o = {}) {
  const { lit = 1, capY = null } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0.01) glow(0, -45, 170, EM.lamp, 0.4 * lit);
  const b = new Path2D(); b.moveTo(-30, -90); b.lineTo(30, -90); b.bezierCurveTo(46, -60, 46, -20, 28, 0); b.lineTo(-28, 0); b.bezierCurveTo(-46, -20, -46, -60, -30, -90); b.closePath();
  sheet(b, mix('#7A5A3A', EM.lamp, lit), 0.4, 'nonzero', 0.25, 1 / s);
  ctx.strokeStyle = 'rgba(74,46,34,0.4)'; ctx.lineWidth = 3;
  for (const k of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(k * 0.7, -90); ctx.bezierCurveTo(k * 2, -60, k * 2, -20, k * 0.9, 0); ctx.stroke(); }
  ctx.fillStyle = '#4A2E22'; ctx.fillRect(-26, 0, 52, 8); ctx.fillRect(-26, -96, 52, 8);
  ctx.strokeStyle = '#4A2E22'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, -96, 20, Math.PI, TAU); ctx.stroke();
  if (capY != null) { sheet(polyP([[-40, -92 + capY], [40, -92 + capY], [16, -134 + capY], [-16, -134 + capY]]), '#4A2E22', 0.7, 'nonzero', 0.2, 1 / s); }
  ctx.restore();
}
// a huge near-black adult hand pinching something at (x, y), entering from the top edge
export function giantHand(x, y, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const p = new Path2D();
  p.moveTo(-90, -1100); p.lineTo(90, -1100); p.lineTo(110, -260);
  p.bezierCurveTo(120, -200, 80, -150, 40, -130); p.lineTo(14, 40); p.lineTo(-2, 40); p.lineTo(-6, -90);
  p.lineTo(-14, 36); p.lineTo(-34, 30); p.lineTo(-46, -130);
  p.bezierCurveTo(-100, -150, -120, -200, -110, -260); p.closePath();
  sheet(p, EM.ink, 1.0, 'nonzero', 0.08);
  ctx.restore();
}
// the gaze: a warm circle of attention that shows what is hidden underneath
export function gaze(x, y, r, lx, ly, hidden, t, a = 1) {
  if (a <= 0.01 || r < 2) return;
  const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
  if (d > r + 4) {
    const al = Math.asin(clamp(r / d, 0, 1)), tl = Math.sqrt(Math.max(0, d * d - r * r));
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const g = ctx.createLinearGradient(lx, ly, x, y); g.addColorStop(0, rgba(EM.lamp, 0.35 * a)); g.addColorStop(1, rgba(EM.lamp, 0.05 * a));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx, ly);
    ctx.lineTo(lx + Math.cos(th - al) * tl, ly + Math.sin(th - al) * tl); ctx.lineTo(lx + Math.cos(th + al) * tl, ly + Math.sin(th + al) * tl); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = a; ctx.clip(circP(x, y, r));
  ctx.fillStyle = mix(EM.void, EM.deep, 0.3); ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  if (hidden) hidden(x, y, r);
  ctx.restore();
  ctx.fillStyle = rgba(EM.glow, 0.9 * a); ctx.fill(ringP(x, y, r + 6, r - 1), 'evenodd');
  glow(x, y, r * 1.5, EM.lamp, 0.22 * a);
}
