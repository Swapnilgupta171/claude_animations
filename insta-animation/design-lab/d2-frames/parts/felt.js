// D2 parts: small helpers for framings & places. Everything still goes through paper.js sheet().
import { ctx, CAM, W, H, TAU, clamp, lerp, rnd, plane, eio } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, closedSmooth, circlePath } from '/engine/core/paper.js';

/**
 * Run a plate under a kit-3 style camera (same maths as engine/main.js renderShot for v3 shots), so plane(p, fn)
 * gives real parallax: far layers lag, near layers lead. cam = { panX, panY, zoom, rot }.
 */
export function withCam(cam, fn) {
  const Z = Math.max(1, cam.zoom ?? 1), mx = 540 * (1 - 1 / Z), my = 960 * (1 - 1 / Z);
  const px = clamp(cam.panX || 0, -mx, mx), py = clamp(cam.panY || 0, -my, my);
  Object.assign(CAM, { on: true, panX: px, panY: py, zoom: Z, depth: 0 });
  ctx.save();
  ctx.translate(540, 960); ctx.rotate(cam.rot || 0); ctx.scale(Z, Z); ctx.translate(-540 - px, -960 - py);
  try { fn(); } finally { ctx.restore(); CAM.on = false; CAM.depth = 0; }
}

/** A hand-cut polygon: straight edges, softly rounded corners (r px), each corner nudged a hair (never ruler-perfect). */
export function cut(pts, r = 10, seed = 0, jit = 2) {
  const q = pts.map(([x, y], i) => [x + (rnd(seed + i * 3.1) - 0.5) * jit, y + (rnd(seed + i * 7.3) - 0.5) * jit]);
  const n = q.length, p = new Path2D();
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(q[n - 1], q[0]);
  p.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; p.arcTo(a[0], a[1], b[0], b[1], r); }
  p.closePath();
  return p;
}
export const rect = (x, y, w, h, r = 10, seed = 0) => cut([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, seed);
export function ellPath(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; }

/**
 * Felt light: light is a paler cut piece laid on the surface it falls on (not a glow). base = colour of that surface,
 * k = how much paler. A faint dye spot inside keeps the centre brightest.
 */
export function lightPiece(path, base, k = 0.35, o = {}) {
  sheet(path, mix(base, o.tint || P.cream, k), { z: o.z ?? 0.08, seed: o.seed ?? 900, noShadow: true, rim: o.rim ?? 0.8, grain: o.grain ?? 0.7, tex: 'felt' });
  if (o.spot) { ctx.save(); ctx.clip(path); softSpot(o.spot[0], o.spot[1], o.spot[2], o.tint || P.cream, o.spotA ?? 0.25); ctx.restore(); }
}

/** A flat felt shadow piece (a person's shadow on the floor): a darker cut of the floor colour, no drop shadow of its own. */
export function shadowPiece(path, base, k = 0.3, seed = 950) {
  sheet(path, shade(base, -k), { z: 0.02, seed, noShadow: true, rim: 0.4, grain: 0.8 });
}

/** Night wall: the palette wall pushed down a value step (for 2 AM rooms) with grain + vignette, on plane p. */
export function nightWall(t, k = 0.35, p = 0.8) {
  plane(p, () => {
    ctx.fillStyle = shade(P.wallDeep, -k * 0.6); ctx.fillRect(-300, -300, W + 600, H + 600);
    sheet(rect(-300, -300, W + 600, H + 600, 0), shade(P.wallDeep, -k * 0.6), { z: 0, noShadow: true, rim: 0, grain: 0.9, seed: 7 });
  });
}

/** Paper dust motes inside a light shaft only (felt specks, very calm). */
export function motes(x0, y0, x1, y1, t, n = 10, a = 0.5) {
  for (let i = 0; i < n; i++) {
    const x = x0 + ((rnd(i * 3.3) * (x1 - x0) + t * (5 + rnd(i) * 6)) % (x1 - x0));
    const y = y0 + ((rnd(i * 5.1) * (y1 - y0) - t * (4 + rnd(i * 2) * 5) + (y1 - y0) * 9) % (y1 - y0));
    const al = a * (0.4 + 0.6 * Math.sin(t * 0.9 + i * 1.7) ** 2);
    ctx.fillStyle = `rgba(255,244,230,${al})`; ctx.beginPath(); ctx.arc(x, y, 1.8 + rnd(i * 6) * 2, 0, TAU); ctx.fill();
  }
}

/** Smoothstep window for timing inside a plate. */
export const win = (t, a, b) => eio(clamp((t - a) / (b - a)));
export { mix, shade, softSpot, closedSmooth, circlePath, sheet, P, lerp, clamp, rnd, TAU };
