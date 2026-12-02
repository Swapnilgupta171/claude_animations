// Shared papercut toolkit for The Moon Illusion (Cobalt Violet). Pure functions of t; no randomness except rnd(i).
import { ctx, W, H, TAU, lerp, clamp, eio, rnd, stepped } from './lib.js';
import { applyPaperGrain } from './kit.js';

export const CV = {
  void: '#070D26',
  sky: ['#0F1F6B', '#2547D0', '#4F7BF2'],
  ridge: ['#6B55C2', '#4D3B9E', '#2B2F7E'],
  peach: '#D9A08A',
  pale: '#CFE0FA',
  lens: '#9A8BE0'
};

// ---------- colour + keyframe helpers ----------
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, u) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join('');
};
export const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
export const sorted = (k) => k.slice().sort((a, b) => a[0] - b[0]);
// keys: [time, value, ease?], eased between neighbours, held outside
export function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i], [t0, v0] = keys[i - 1];
    if (t <= t1) return lerp(v0, v1, (e || eio)(t1 > t0 ? (t - t0) / (t1 - t0) : 1));
  }
  return keys[keys.length - 1][1];
}

// Shadow scale: set below 1 while drawing a miniature (e.g. a room seen through a window) so shadows stay proportional.
export let SS = 1;
export const setSS = (v) => { SS = v; };
// One sheet of cut cardstock: lit bevel on the upper-left edge, shadow cast down-right. k scales the bevel for scaled contexts.
export function sheet(p, base, z = 0.4, rule = 'nonzero', rim = 0.2, k = 1) {
  ctx.save();
  ctx.shadowColor = 'rgba(7,13,38,0.5)';
  ctx.shadowBlur = (4 + 18 * z) * SS;
  ctx.shadowOffsetX = (3 + 6 * z) * SS;
  ctx.shadowOffsetY = (5 + 10 * z) * SS;
  ctx.fillStyle = mix(base, '#ffffff', rim);
  ctx.fill(p, rule);
  ctx.restore();
  ctx.save();
  ctx.clip(p, rule);
  ctx.translate(2.2 * k * SS, 3.2 * k * SS);
  ctx.fillStyle = base;
  ctx.fill(p, rule);
  ctx.restore();
}

// ---------- landscape ----------
function makeRidge(seed, base, amp, step = 64) {
  const pts = [];
  for (let x = -96; x <= W + 96; x += step) {
    const i = (x + 96) / step;
    pts.push([x, base + (rnd(seed + i * 1.7) - 0.5) * amp + Math.sin(x * 0.004 + seed) * amp * 0.35]);
  }
  return pts;
}
export const RIDGES = {
  far: makeRidge(11, 990, 110, 72),
  mid: makeRidge(37, 1050, 90, 60),
  near: makeRidge(71, 1120, 70, 56),
  fg: makeRidge(97, 1375, 60, 52)
};
export const ridgeY = (pts, x) => {
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) { const u = (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return lerp(pts[i - 1][1], pts[i][1], u); }
  }
  return pts[pts.length - 1][1];
};
export function ridgePath(pts) {
  const p = new Path2D();
  p.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts) p.lineTo(x, y);
  p.lineTo(W + 96, 2800); p.lineTo(-96, 2800); p.closePath();
  return p;
}
export function tree(x, y, h) {
  const p = new Path2D();
  p.moveTo(x - h * 0.28, y); p.lineTo(x - h * 0.05, y - h * 0.45); p.lineTo(x - h * 0.2, y - h * 0.45);
  p.lineTo(x, y - h); p.lineTo(x + h * 0.2, y - h * 0.45); p.lineTo(x + h * 0.05, y - h * 0.45); p.lineTo(x + h * 0.28, y);
  p.closePath();
  return p;
}
export function roof(x, y, w, h) {
  const p = new Path2D();
  p.moveTo(x - w / 2, y); p.lineTo(x - w / 2, y - h * 0.55); p.lineTo(x - w * 0.62, y - h * 0.55);
  p.lineTo(x, y - h); p.lineTo(x + w * 0.62, y - h * 0.55); p.lineTo(x + w / 2, y - h * 0.55); p.lineTo(x + w / 2, y);
  p.closePath();
  return p;
}
const FG_COL = mix(CV.ridge[2], CV.void, 0.5);
// Four ridge sheets + pines. oy lifts/sinks the whole horizon.
export function landscape(t, oy = 0, pines = true) {
  const sw = (i) => [Math.sin(t * 0.9 + rnd(i) * 6.28) * 0.9, Math.cos(t * 0.7 + rnd(i + 50) * 6.28) * 0.5];
  const lay = (i, fn) => { const [sx, sy] = sw(i); ctx.save(); ctx.translate(sx, oy + sy); fn(); ctx.restore(); };
  lay(2, () => sheet(ridgePath(RIDGES.far), CV.ridge[0], 0.25));
  lay(3, () => sheet(ridgePath(RIDGES.mid), CV.ridge[1], 0.4));
  lay(4, () => {
    sheet(ridgePath(RIDGES.near), CV.ridge[2], 0.55);
    if (pines) for (const [x, h] of [[96, 118], [152, 92], [905, 104], [962, 130], [1018, 88]]) sheet(tree(x, ridgeY(RIDGES.near, x) + 6, h), CV.ridge[2], 0.55);
  });
  lay(8, () => {
    if (pines) for (const [x, h] of [[70, 260], [150, 190], [940, 210], [1010, 280]]) sheet(tree(x, ridgeY(RIDGES.fg, x) + 8, h), FG_COL, 0.7);
    sheet(ridgePath(RIDGES.fg), FG_COL, 0.7);
  });
}

// ---------- sky ----------
export function drawSky(dark = 0, bottom = 1300) {
  const g = ctx.createLinearGradient(0, 0, 0, bottom);
  g.addColorStop(0, mix(CV.sky[0], CV.void, dark));
  g.addColorStop(0.55, mix(CV.sky[1], CV.void, dark));
  g.addColorStop(1, mix(CV.sky[2], CV.void, dark));
  ctx.fillStyle = g;
  ctx.fillRect(-20, -20, W + 40, H + 40);
}
const STARS = Array.from({ length: 70 }, (_, i) => ({ x: rnd(i * 3.1 + 1) * W, y: rnd(i * 5.7 + 2) * 1500, r: 3.2 + rnd(i * 2.3) * 2, a: 0.35 + rnd(i * 7.9) * 0.65 }));
export function drawStars(t, vis = 1) {
  const ts3 = stepped(t, 3);
  for (let i = 0; i < STARS.length; i++) {
    const s = STARS[i];
    ctx.fillStyle = rgba(CV.pale, vis * s.a * (0.7 + 0.3 * Math.sin(ts3 * 2.1 + i)));
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
  }
}

// ---------- the disc and its roles ----------
const CRATERS = [[-0.35, -0.25, 0.2], [0.3, 0.1, 0.28], [-0.05, 0.45, 0.15], [0.45, -0.35, 0.12], [-0.45, 0.25, 0.1]];
export function moonDisc(x, y, r, col, o = {}) {
  const { glow = 0.22, craters = true, z = 0.1 } = o;
  if (glow > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const gl = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 1.6);
    gl.addColorStop(0, rgba(col, glow)); gl.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
  const m = new Path2D(); m.arc(x, y, r, 0, TAU);
  sheet(m, col, z, 'nonzero', 0.28);
  if (craters) {
    ctx.save(); ctx.clip(m);
    ctx.fillStyle = mix(col, CV.ridge[0], 0.3);
    for (const [dx, dy, rr] of CRATERS) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
}
export function coinDisc(x, y, r, tone = 0) {
  const base = mix('#C5CFEF', CV.ridge[2], tone);
  const c = new Path2D(); c.arc(x, y, r, 0, TAU);
  sheet(c, base, 0.6, 'nonzero', 0.3);
  const ring = new Path2D(); ring.arc(x, y, r * 0.8, 0, TAU); ring.moveTo(x + r * 0.7, y); ring.arc(x, y, r * 0.7, 0, TAU);
  ctx.fillStyle = mix(base, CV.ridge[2], 0.4); ctx.fill(ring, 'evenodd');
  const cr = new Path2D(); cr.arc(x - r * 0.08, y, r * 0.38, 0, TAU); cr.moveTo(x + r * 0.2, y); cr.arc(x + r * 0.08, y, r * 0.32, 0, TAU);
  ctx.fillStyle = mix(base, CV.ridge[2], 0.28); ctx.fill(cr, 'evenodd');   // tiny crescent emboss
}

// ---------- aperture frame + finishing grain ----------
const FRAME = (() => {
  const p = new Path2D();
  p.rect(-80, -80, W + 160, H + 160);
  const N = 120;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * TAU, n = (rnd(i * 2.7) - 0.5) * 40 + Math.sin(a * 5) * 16;
    const x = 540 + Math.cos(a) * (528 + n), y = 960 + Math.sin(a) * (915 + n * 1.2);
    i ? p.lineTo(x, y) : p.moveTo(x, y);
  }
  p.closePath();
  return p;
})();
export function drawFrame() { sheet(FRAME, CV.void, 1.0, 'evenodd', 0.1); }
export function finish() { applyPaperGrain(0.10); }
