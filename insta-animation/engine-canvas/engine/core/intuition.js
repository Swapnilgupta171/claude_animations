// Soft Paper Cut: the intuition kit. Symbols for feeling, sensing and boundaries + everyday sets (café, library,
// classroom, bedroom). Everything is a cut sheet in palette tokens, so it re-dyes with the palette turn.
import { ctx, W, H, TAU, clamp, lerp, rnd, eo, eio, plane } from './lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath, smoothTo, wall } from './paper.js';
import { leaf } from './kit.js';

// ═════════════════════════════ symbols ═════════════════════════════

/**
 * A felt thread between two points: the feeling that travels from one person to another.
 * o: { sag (px), tangle 0..1 (knots and loops = overwhelm), progress 0..1 (draws on from a), w (px), color, glow 0..1, z }
 */
export function thread(a, b, t, o = {}) {
  const N = 48, sag = o.sag ?? 60, tg = o.tangle ?? 0, prog = clamp(o.progress ?? 1);
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    let x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * sag + Math.sin(t * 1.4 + u * 6) * 4;
    if (tg > 0) { // loops: a circular wobble whose radius peaks mid-thread
      const r = tg * 46 * Math.sin(u * Math.PI), ph = u * 26 + t * 0.6;
      x += Math.cos(ph) * r; y += Math.sin(ph) * r * 0.8;
    }
    pts.push([x, y]);
  }
  const n = Math.max(2, Math.round(prog * N));
  const col = o.color || P.cream;
  if (o.glow) for (let i = 0; i < n; i += 6) softSpot(pts[i][0], pts[i][1], 34, P.blush, 0.12 * o.glow);
  sheet(ribbon(pts.slice(0, n + 1), o.w ?? 7), col, { z: o.z ?? 0.7, seed: o.seed ?? 300, rim: 0.8, grain: 0.35, shadowScale: 0.6 });
  return pts[n];
}

/** The inner light: a small cream felt sun in the chest, glowing softly. k 0..1.5 = strength. */
export function innerLight(x, y, r, t, k = 1) {
  if (k <= 0) return;
  const pulse = 1 + Math.sin(t * 2.2) * 0.05;
  softSpot(x, y, r * 4.2 * k * pulse, P.cream, 0.32 * Math.min(1, k));
  softSpot(x, y, r * 2.2 * k * pulse, P.blush, 0.28 * Math.min(1, k));
  const p = new Path2D();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, rr = r * k * (i % 2 ? 0.62 : 1) * pulse; i ? p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  p.closePath();
  sheet(p, P.cream, { z: 0.8, seed: 310, rim: 0.8, grain: 0.3, shadowScale: 0.5 });
}

/**
 * A mood cloud: a soft felt cloud above someone. heavy 0..1 darkens and lowers it; rain 0..1 lets drops fall.
 * light 0..1 turns it into a pale, lifting cloud (the feeling eased).
 */
export function moodCloud(x, y, s, t, o = {}) {
  const heavy = o.heavy ?? 0.5, light = o.light ?? 0, bob = Math.sin(t * 0.9 + (o.seed ?? 0)) * 6;
  const col = mix(mix(P.coatLight, P.wallDeep, 0.25 + heavy * 0.35), P.cream, light * 0.75);
  const base = y + bob + heavy * 10, w = 150 * s;
  const clumps = [[-0.72, 0.42], [-0.32, 0.66], [0.12, 0.78], [0.52, 0.56], [0.82, 0.38]].map(([u, r], i) => [x + u * w, base - r * 60 * s * 0.3, r * 70 * s * (0.9 + rnd(i + (o.seed ?? 0)) * 0.2)]);
  const p = new Path2D();
  const x0 = x - w * 1.12, x1 = x + w * 1.12;
  p.moveTo(x0 + 30 * s, base + 18 * s);
  for (let xx = x0; xx <= x1; xx += 4) {
    let top = base;
    for (const [cx, cy, r] of clumps) { const dx = xx - cx; if (Math.abs(dx) < r) top = Math.min(top, cy - Math.sqrt(r * r - dx * dx)); }
    p.lineTo(xx, Math.min(top, base));
  }
  p.quadraticCurveTo(x1 + 4, base + 18 * s, x1 - 30 * s, base + 22 * s);
  p.lineTo(x0 + 30 * s, base + 22 * s); p.closePath();
  sheet(p, col, { z: o.z ?? 0.6, seed: 320 + (o.seed ?? 0), grain: 0.8 });
  const rain = o.rain ?? 0;
  for (let i = 0; i < Math.round(rain * 7); i++) {
    const u = ((t * 0.9 + rnd(i * 3.3)) % 1), dx = (rnd(i * 7.7) - 0.5) * w * 1.6, dy = base + 30 * s + u * 150 * s, r = 5 * s;
    const d = new Path2D(); d.moveTo(x + dx, dy - r * 2.2); d.bezierCurveTo(x + dx + r * 1.2, dy - r * 0.6, x + dx + r, dy + r, x + dx, dy + r); d.bezierCurveTo(x + dx - r, dy + r, x + dx - r * 1.2, dy - r * 0.6, x + dx, dy - r * 2.2);
    sheet(d, mix(col, P.cream, 0.3), { z: (o.z ?? 0.6) + 0.02, seed: 330 + i, rim: 0.5, grain: 0.2, shadowScale: 0.3, alpha: u > 0.8 ? (1 - u) * 5 : 1 });
  }
}

/** A boundary halo: a soft felt ring behind someone. Not a wall — a calm circle that lets the thread through. k grows it. */
export function boundaryRing(x, y, r, t, k = 1, o = {}) {
  if (k <= 0) return;
  const R = r * eo(clamp(k)), th = (o.thick ?? 16) * clamp(k * 1.4);
  softSpot(x, y, R * 1.05, o.warm ? P.blush : P.cream, 0.22 * clamp(k));
  const p = new Path2D();
  for (let i = 0; i <= 72; i++) { const a = (i / 72) * TAU, rr = R + (rnd((i % 72) * 1.7) - 0.5) * 4 + Math.sin(t * 0.8 + i * 0.3) * 1.5; i ? p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  p.closePath();
  for (let i = 72; i >= 0; i--) { const a = (i / 72) * TAU, rr = R - th; i === 72 ? p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  p.closePath();
  sheet(p, o.color || mix(P.cream, P.blush, 0.25), { z: o.z ?? 0.4, seed: 340, rim: 1, grain: 0.5 });
}

/** A small cream moth (a sign, a quiet knowing). */
export function moth(x, y, s, t, o = {}) {
  const f = 0.55 + 0.45 * Math.abs(Math.sin(t * 9 + (o.seed ?? 0)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(s, s);
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side * f, 1);
    sheet(closedSmooth([[0, -4], [22, -26], [40, -20], [36, 0], [18, 8]]), P.cream, { z: 0.75, seed: 350, rim: 0.6, grain: 0.4, shadowScale: 0.5 });
    sheet(closedSmooth([[0, 4], [16, 10], [26, 26], [10, 26]]), mix(P.cream, P.blush, 0.3), { z: 0.76, seed: 351, rim: 0.5, grain: 0.4, shadowScale: 0.5 });
    ctx.restore();
  }
  sheet(ribbon([[0, -12], [0, 0], [0, 18]], (u) => 6 - u * 3), P.hair, { z: 0.77, seed: 352, rim: 0, shadowScale: 0.4 });
  ctx.restore();
}

/** A round window into an inner world: rim + clipped interior drawn by fn(cx, cy, R). open 0..1 grows it (iris). */
export function insetWindow(cx, cy, R, t, fn, o = {}) {
  const k = o.open ?? 1; if (k <= 0) return;
  const r = R * eio(clamp(k));
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
  ctx.fillStyle = o.fill || mix(P.cream, P.wall, 0.35); ctx.fillRect(cx - R - 10, cy - R - 10, R * 2 + 20, R * 2 + 20);
  fn(cx, cy, R);
  ctx.restore();
  const ring = new Path2D();
  for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, rr = r + 20 + (rnd((i % 60) * 2.3) - 0.5) * 5; i ? ring.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : ring.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  ring.closePath(); ring.arc(cx, cy, r, 0, TAU, true);
  sheet(ring, o.ring || P.wallDeep, { z: 0.8, seed: 360 + Math.round(cx) });
}

// ═════════════════════════════ props ═════════════════════════════

/** A window in the wall: frame, panes and what is outside (night sky with moon, or a pale day). */
export function windowFrame(x, y, w, h, t, o = {}) { plane(0.8, () => windowFrame_(x, y, w, h, t, o)); }
function windowFrame_(x, y, w, h, t, o) {
  const night = o.night ?? false, arch = o.arch ?? true;
  const outer = new Path2D();
  if (arch) { outer.moveTo(x, y + h); outer.lineTo(x, y + w / 2); outer.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); outer.lineTo(x + w, y + h); outer.closePath(); }
  else outer.rect(x, y, w, h);
  sheet(outer, shade(P.wallDeep, -0.08), { z: 0.15, seed: 400, grain: 0.8 });
  const m = 18, inner = new Path2D();
  if (arch) { inner.moveTo(x + m, y + h - m); inner.lineTo(x + m, y + w / 2); inner.arc(x + w / 2, y + w / 2, w / 2 - m, Math.PI, 0); inner.lineTo(x + w - m, y + h - m); inner.closePath(); }
  else inner.rect(x + m, y + m, w - 2 * m, h - 2 * m);
  ctx.save(); ctx.clip(inner);
  ctx.fillStyle = night ? shade(P.wallDeep, -0.35) : mix(P.cream, P.wall, 0.45); ctx.fillRect(x, y, w, h);
  if (o.moon !== false) { const mx = x + w * 0.62, my = y + h * 0.3; if (night) softSpot(mx, my, w * 0.4, P.cream, 0.18); sheet(circlePath(mx, my, w * 0.13), P.cream, { z: 0.2, seed: 401 }); }
  if (night) for (let i = 0; i < 7; i++) { ctx.fillStyle = 'rgba(255,240,228,0.7)'; ctx.beginPath(); ctx.arc(x + rnd(i * 3) * w, y + rnd(i * 5) * h * 0.6, 1.6 + rnd(i) * 1.6, 0, TAU); ctx.fill(); }
  if (o.tree !== false) for (let k = 0; k < 2; k++) leaf(x + w * (0.1 + k * 0.7), y + h * 0.95, -1.4 + k * 0.5, w * 0.45, w * 0.16, { z: 0.25, seed: 402 + k, fade: 0.3 });
  ctx.restore();
  // mullions
  sheet(ribbon([[x + w / 2, y + 10], [x + w / 2, y + h - 10]], 12), shade(P.wallDeep, -0.08), { z: 0.22, seed: 403, rim: 0.8 });
  sheet(ribbon([[x + 10, y + h * 0.58], [x + w - 10, y + h * 0.58]], 12), shade(P.wallDeep, -0.08), { z: 0.22, seed: 404, rim: 0.8 });
  // sill
  sheet(closedSmooth([[x - 24, y + h - 4], [x + w + 24, y + h - 4], [x + w + 18, y + h + 22], [x - 18, y + h + 22]]), P.earth, { z: 0.3, seed: 405 });
}

/** A hanging lamp: cord, felt shade and a warm pool of light. on 0..1 */
export function lamp(x, y, s, t, on = 1) { plane(0.88, () => lamp_(x, y, s, t, on)); }
function lamp_(x, y, s, t, on) {
  const sw = Math.sin(t * 0.7) * 0.02;
  ctx.save(); ctx.translate(x, -20); ctx.rotate(sw); ctx.translate(-x, 20);
  sheet(ribbon([[x, -40], [x, y - 60 * s]], 5), P.hair, { z: 0.3, seed: 410, rim: 0 });
  if (on > 0) softSpot(x, y + 120 * s, 380 * s, P.cream, 0.22 * on);
  sheet(closedSmooth([[x - 30 * s, y - 64 * s], [x + 30 * s, y - 64 * s], [x + 96 * s, y + 10 * s], [x - 96 * s, y + 10 * s]]), P.leaf[0], { z: 0.35, seed: 411 });
  if (on > 0) sheet(circlePath(x, y + 14 * s, 24 * s), mix(P.cream, '#FFF6D8', 0.4), { z: 0.34, seed: 412, rim: 0.6, shadowScale: 0.3 });
  ctx.restore();
}

/** A table seen from the side: top plank, front edge, two legs. Returns the tabletop y. */
export function table(x, y, w, o = {}) {
  const leg = o.leg ?? 520;
  for (const lx of [x + 40, x + w - 60]) sheet(ribbon([[lx, y + 30], [lx + (lx < x + w / 2 ? -10 : 10), y + leg]], 26), shade(P.coat, -0.05), { z: o.z ?? 0.55, seed: 420 + Math.round(lx) });
  sheet(closedSmooth([[x, y], [x + w, y], [x + w + 6, y + 34], [x - 6, y + 34]]), o.color || P.earth, { z: (o.z ?? 0.55) + 0.02, seed: 425 });
  return y;
}

/** A mug (cream felt) with soft steam ribbons. */
export function mug(x, y, s, t, o = {}) {
  const col = o.color || P.cream;
  sheet(ribbon([[x + 46 * s, y - 70 * s], [x + 78 * s, y - 60 * s], [x + 76 * s, y - 26 * s], [x + 44 * s, y - 20 * s]], 12 * s), col, { z: 0.62, seed: 430 });
  sheet(closedSmooth([[x - 48 * s, y - 92 * s], [x + 48 * s, y - 92 * s], [x + 42 * s, y], [x - 42 * s, y]]), col, { z: 0.62, seed: 431 });
  sheet(closedSmooth([[x - 48 * s, y - 92 * s], [x + 48 * s, y - 92 * s], [x + 47 * s, y - 72 * s], [x - 47 * s, y - 72 * s]]), o.band || P.leaf[2], { z: 0.63, seed: 432, rim: 0.6 });
  if (o.steam !== false) for (let k = 0; k < 2; k++) {
    const pts = [...Array(7)].map((_, i) => [x + (k ? 14 : -14) * s + Math.sin(t * 1.3 + i * 0.9 + k * 2) * 10 * s, y - 104 * s - i * 22 * s]);
    sheet(ribbon(pts, (u) => 11 * s * (1 - u)), mix(P.cream, P.wall, 0.25), { z: 0.6, seed: 433 + k, rim: 0, shadowScale: 0.3, alpha: 0.8 });
  }
}

/** A phone lying on a table, face down (dark back) or face up (a soft screen glow). */
export function phone(x, y, s, o = {}) {
  const p = new Path2D(); p.roundRect(x - 60 * s, y - 12 * s, 120 * s, 12 * s, 4 * s);
  sheet(p, o.faceUp ? P.cream : P.eye, { z: 0.62, seed: 440, rim: 0.6, grain: 0.3 });
  if (o.faceUp) softSpot(x, y - 14 * s, 60 * s, P.cream, 0.4);
}

/** A shelf of books: a plank and a row of felt spines in the palette, some leaning. */
export function books(x, y, w, seed = 1, o = {}) {
  let bx = x;
  const cols = [P.leaf[0], P.leaf[1], P.leaf[2], P.leaf[3], P.earth, P.coatLight, P.cream];
  let k = 0;
  while (bx < x + w - 30) {
    const bw = 26 + rnd(seed * 7 + k) * 26, bh = 130 + rnd(seed * 3 + k) * 70, lean = rnd(seed + k * 5) > 0.86 ? 0.18 : 0;
    ctx.save(); ctx.translate(bx, y); ctx.rotate(lean);
    const c = cols[Math.floor(rnd(seed * 11 + k * 2.3) * cols.length)];
    sheet(closedSmooth([[0, 0], [bw, 0], [bw, -bh], [0, -bh]].map(([a, b], i) => [a + (i % 2 ? -1 : 1), b])), o.fade ? mix(c, P.wall, o.fade) : c, { z: o.z ?? 0.3, seed: 450 + k, grain: 0.7, rim: 1 });
    ctx.restore();
    bx += bw + 4 + lean * 40; k++;
  }
  sheet(closedSmooth([[x - 20, y], [x + w + 20, y], [x + w + 20, y + 26], [x - 20, y + 26]]), P.earth, { z: (o.z ?? 0.3) + 0.02, seed: 449 });
}

/** A potted plant with felt leaves. */
export function plant(x, y, s, t, o = {}) {
  for (let k = 0; k < 6; k++) leaf(x, y - 60 * s, -Math.PI / 2 + (k - 2.5) * 0.38 + Math.sin(t * 0.8 + k) * 0.04, (110 + rnd(k) * 50) * s, 36 * s, { z: 0.5, seed: 460 + k, color: P.leaf[(k % 3) + 1] });
  sheet(closedSmooth([[x - 58 * s, y - 80 * s], [x + 58 * s, y - 80 * s], [x + 44 * s, y], [x - 44 * s, y]]), P.earth, { z: 0.55, seed: 467 });
}

/** A chair back seen from the side (the person sits in front of it). */
export function chair(x, y, s, o = {}) {
  sheet(closedSmooth([[x, y - 420 * s], [x + 34 * s, y - 420 * s], [x + 30 * s, y + 160 * s], [x - 4 * s, y + 160 * s]]), shade(P.earth, -0.12), { z: o.z ?? 0.4, seed: 470 });
}

// ═════════════════════════════ sets ═════════════════════════════
// Backgrounds only. The shot adds people, props on tables and symbols on top.

/** Café: big arched window, hanging lamps, a back counter with cups. */
export function cafeSet(t, o = {}) { plane(0.8, () => cafeSet_(t, o)); }
function cafeSet_(t, o) {
  wall(t);
  windowFrame(o.wx ?? 620, o.wy ?? 260, 360, 560, t, { night: o.night, moon: o.moon });
  if (o.shelf !== false) {
    books(60, 700, 420, 7, { z: 0.22, fade: 0.25 });
    for (let k = 0; k < 3; k++) mug(110 + k * 140, 520, 0.6, t, { steam: false, z: 0.3 });
    sheet(closedSmooth([[40, 530], [500, 530], [500, 552], [40, 552]]), P.earth, { z: 0.25, seed: 480 });
  }
  lamp(o.lx ?? 300, 180, 0.9, t, o.lamp ?? 1);
  if (o.lamp2 !== false) lamp(860, 120, 0.7, t, o.lamp ?? 1);
}

/** Library: tall shelves on both sides, a reading lamp, a window at the back. */
export function librarySet(t, o = {}) { plane(0.8, () => librarySet_(t, o)); }
function librarySet_(t, o) {
  wall(t);
  windowFrame(400, 200, 280, 460, t, { night: o.night });
  for (let r = 0; r < 4; r++) { books(-20, 420 + r * 300, 330, 20 + r, { z: 0.25, fade: 0.2 }); books(760, 420 + r * 300, 340, 40 + r, { z: 0.25, fade: 0.2 }); }
  lamp(540, 140, 0.8, t, o.lamp ?? 1);
}

/** Classroom: a felt blackboard, a wall clock, a row of windows. */
export function classroomSet(t, o = {}) { plane(0.8, () => classroomSet_(t, o)); }
function classroomSet_(t, o) {
  wall(t);
  const b = new Path2D(); b.roundRect(90, 300, 900, 420, 18);
  sheet(b, shade(P.coat, -0.2), { z: 0.15, seed: 490 });
  for (let k = 0; k < 3; k++) sheet(ribbon([[160 + k * 30, 380 + k * 70], [420 + k * 60, 370 + k * 72], [520 + k * 40, 390 + k * 70]], 5), mix(P.cream, P.coat, 0.4), { z: 0.16, seed: 491 + k, rim: 0, noShadow: true, grain: 0.2 });
  sheet(closedSmooth([[90, 720], [990, 720], [990, 744], [90, 744]]), P.earth, { z: 0.2, seed: 495 });
  sheet(circlePath(900, 190, 58), P.cream, { z: 0.2, seed: 496 });
  const hand = (a, l) => sheet(ribbon([[900, 190], [900 + Math.cos(a) * l, 190 + Math.sin(a) * l]], 6), P.eye, { z: 0.21, seed: 497, rim: 0, shadowScale: 0.3 });
  hand(-Math.PI / 2 + t * 0.02, 44); hand(0.6 + t * 0.002, 30);
}

/** Bedroom at night: window with the moon, curtain, bed edge, a small lamp and a plant. */
export function bedroomSet(t, o = {}) { plane(0.8, () => bedroomSet_(t, o)); }
function bedroomSet_(t, o) {
  wall(t);
  windowFrame(380, 300, 380, 560, t, { night: true });
  sheet(closedSmooth([[330, 250], [440, 250], [410, 600], [440, 920], [330, 920]]), P.leaf[1], { z: 0.35, seed: 500 });
  plant(900, 1000, 0.9, t);
  lamp(200, 300, 0.8, t, o.lamp ?? 0.8);
}

/** Ground strip (floor) in front of a set. */
export function floor(y, o = {}) {
  sheet(closedSmooth([[-60, y], [W + 60, y - 10], [W + 60, H + 60], [-60, H + 60]]), o.color || shade(P.wallDeep, -0.1), { z: 0.3, seed: 510 });
}

// ═════════════════════════════ kit 2 (2026-11-12): discernment, seeing why, walking away ═════════════════════════════

/** A stitched felt scar across the chest. k 0..1 draws it on; heal 0..1 turns the stitches golden and warm (mended). */
export function scar(x, y, s, t, k = 1, heal = 0) {
  if (k <= 0.01) return;
  const pts = [], n = 12, len = 120 * s;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x - len / 2 + u * len, y - 20 * s + u * 40 * s + Math.sin(u * 7) * 6 * s]); }
  const m = Math.max(2, Math.round(clamp(k) * n));
  if (heal > 0.02) softSpot(x, y, 110 * s * (0.6 + heal * 0.6), P.cream, 0.35 * heal);
  sheet(ribbon(pts.slice(0, m + 1), (u) => 12 * s * (1 - Math.abs(u - 0.5))), mix(shade(P.blood, -0.15), P.cream, heal * 0.55), { z: 0.82, seed: 760, rim: 0.6, grain: 0.4, shadowScale: 0.4 });
  for (let i = 1; i < m; i += 2) {
    const [px, py] = pts[i];
    sheet(ribbon([[px - 7 * s, py - 14 * s], [px + 7 * s, py + 14 * s]], 4.5 * s), mix(P.cream, '#FFD98A', heal * 0.7), { z: 0.83, seed: 761 + i, rim: 0.3, grain: 0.2, shadowScale: 0.3 });
  }
}

/** A felt heart with a jagged crack down the middle (hurt, betrayal). */
export function crackedHeart(x, y, s, o = {}) {
  const half = (side) => {
    const p = new Path2D(), d = side * 0.07 * s;
    p.moveTo(x + d, y + s * 0.9);
    if (side < 0) p.bezierCurveTo(x - s * 1.25 + d, y + s * 0.05, x - s * 0.9 + d, y - s * 0.95, x + d, y - s * 0.38);
    else p.bezierCurveTo(x + s * 1.25 + d, y + s * 0.05, x + s * 0.9 + d, y - s * 0.95, x + d, y - s * 0.38);
    [[0.12, -0.1], [-0.1, 0.15], [0.1, 0.42], [-0.06, 0.66]].forEach(([dx, dy]) => p.lineTo(x + dx * s + d, y + dy * s));
    p.closePath();
    sheet(p, o.color || P.blood, { z: o.z ?? 0.55, seed: 770 + side });
  };
  half(-1); half(1);
}

/** Many falling rain drops across a region; `skip(x, y)` returns true where something shelters the rain. */
export function rainField(x0, x1, y0, y1, t, k = 1, o = {}) {
  const n = Math.round(46 * k);
  for (let i = 0; i < n; i++) {
    const sp = 520 + rnd(i * 2.7) * 260, life = (y1 - y0) / sp, u = ((t + rnd(i * 7.3) * life) % life) / life;
    const x = x0 + rnd(i * 3.9) * (x1 - x0) - u * 30, y = y0 + u * (y1 - y0);
    if (o.skip && o.skip(x, y)) continue;
    const L = 26 + rnd(i) * 14;
    sheet(ribbon([[x, y - L], [x - 4, y]], (v) => 3 + v * 4), mix(P.cream, P.wall, 0.25), { z: 0.7, seed: 780 + (i % 9), rim: 0.3, grain: 0.2, shadowScale: 0.3, alpha: u > 0.92 ? (1 - u) * 12 : 1 });
  }
}

/** A felt umbrella: scalloped canopy at (x, y) of half-width r; the handle curves down to (hx, hy). */
export function umbrella(x, y, r, t, hx, hy, o = {}) {
  const col = o.color || P.scarf, sway = Math.sin(t * 1.1) * 0.03;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.translate(-x, -y);
  sheet(ribbon([[x, y - 20], [lerp(x, hx, 0.5), lerp(y, hy, 0.5) - 20], [hx, hy]], 9), P.hair, { z: 0.7, seed: 790, rim: 0.6 });
  const p = new Path2D(); p.moveTo(x - r, y);
  p.bezierCurveTo(x - r, y - r * 0.85, x + r, y - r * 0.85, x + r, y);
  for (let k = 0; k < 5; k++) { const a = x + r - (k + 1) * (2 * r / 5); p.quadraticCurveTo(a + r / 5, y - r * 0.14, a, y); }
  p.closePath();
  sheet(p, col, { z: 0.74, seed: 791 });
  for (let k = 1; k < 5; k++) { const a = x - r + k * (2 * r / 5); sheet(ribbon([[x, y - r * 0.62], [lerp(x, a, 0.5), y - r * 0.4], [a, y - 2]], 3), shade(col, -0.18), { z: 0.75, seed: 792 + k, rim: 0, shadowScale: 0.2 }); }
  sheet(circlePath(x, y - r * 0.66, 9), shade(col, -0.25), { z: 0.76, seed: 797, rim: 0.4 });
  ctx.restore();
}

/** A balance scale: post, base, a beam tipped by `tip` (-1 left down … 1 right down), two pans; fn(side, x, y) draws on each pan. */
export function balance(cx, top, t, tip, fn) {
  const a = tip * 0.26 + Math.sin(t * 1.3) * 0.012, L = 360, hang = 320;
  sheet(closedSmooth([[cx - 160, 1360], [cx + 160, 1360], [cx + 110, 1300], [cx - 110, 1300]]), P.earth, { z: 0.5, seed: 800 });
  sheet(ribbon([[cx, 1310], [cx, top]], (u) => 30 - u * 10), shade(P.earth, -0.12), { z: 0.52, seed: 801 });
  const ends = [-1, 1].map((sd) => [cx + Math.cos(a) * L * sd, top + Math.sin(a) * L * sd]);
  sheet(ribbon([ends[0], [cx, top], ends[1]], 22), shade(P.earth, -0.05), { z: 0.6, seed: 802 });
  sheet(circlePath(cx, top, 26), P.leaf[0], { z: 0.62, seed: 803 });
  ends.forEach(([ex, ey], i) => {
    const px = ex, py = ey + hang;
    for (const dx of [-110, 110]) sheet(ribbon([[ex, ey], [px + dx, py - 6]], 4), P.hair, { z: 0.58, seed: 804 + i, rim: 0, shadowScale: 0.3 });
    fn(i ? 1 : -1, px, py - 8);
    sheet(closedSmooth([[px - 140, py - 8], [px + 140, py - 8], [px + 96, py + 46], [px - 96, py + 46]]), P.leaf[1], { z: 0.64, seed: 806 + i });
  });
}

/** A felt magnifying glass: ring at (x, y) radius r, handle running to (hx, hy). Draw the inside with fn(x, y, r) first. */
export function magnifier(x, y, r, t, hx, hy, fn) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.fillStyle = mix(P.cream, P.wall, 0.3); ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  fn(x, y, r);
  softSpot(x - r * 0.35, y - r * 0.4, r * 0.5, '#FFFFFF', 0.18);
  ctx.restore();
  const a = Math.atan2(hy - y, hx - x), sx = x + Math.cos(a) * (r + 18), sy = y + Math.sin(a) * (r + 18);
  sheet(ribbon([[sx, sy], [hx, hy]], (u) => 34 - u * 8), P.coat, { z: 0.84, seed: 812 });
  const ring = new Path2D(); ring.arc(x, y, r + 22, 0, TAU); ring.arc(x, y, r, 0, TAU, true);
  sheet(ring, P.earth, { z: 0.85, seed: 811 });
}

/** Park bench (front plank drawn by benchFront so people can sit behind it). */
export function benchBack(x0, x1, y) {
  for (let k = 0; k < 2; k++) sheet(closedSmooth([[x0, y - 150 + k * 62], [x1, y - 150 + k * 62], [x1, y - 112 + k * 62], [x0, y - 112 + k * 62]]), shade(P.earth, -0.1), { z: 0.4, seed: 820 + k });
}
export function benchFront(x0, x1, y) {
  for (const lx of [x0 + 50, x1 - 70]) sheet(ribbon([[lx, y + 20], [lx, y + 190]], 24), P.coat, { z: 0.66, seed: 823 + lx });
  sheet(closedSmooth([[x0 - 10, y], [x1 + 10, y], [x1 + 4, y + 44], [x0 - 4, y + 44]]), P.earth, { z: 0.68, seed: 822 });
}

/** A street lamp: post, felt head, a pool of light. on 0..1 */
export function streetLamp(x, ground, top, t, on = 1) {
  if (on > 0) { softSpot(x - 80, top + 60, 300, P.cream, 0.28 * on); softSpot(x - 80, ground, 260, P.cream, 0.18 * on); }
  sheet(ribbon([[x, ground], [x, top - 40]], (u) => 22 - u * 8), P.coat, { z: 0.45, seed: 830 });
  sheet(ribbon([[x + 4, top - 40], [x - 50, top - 52], [x - 80, top - 40]], 10), P.coat, { z: 0.45, seed: 833 });
  sheet(closedSmooth([[x - 120, top + 20], [x - 40, top + 20], [x - 60, top - 36], [x - 100, top - 36]]), P.leaf[0], { z: 0.47, seed: 831 });
  if (on > 0) sheet(circlePath(x - 80, top + 30, 16), mix(P.cream, '#FFF6D8', 0.5), { z: 0.46, seed: 832, rim: 0.4, shadowScale: 0.3 });
}
