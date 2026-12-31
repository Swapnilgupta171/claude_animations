// Future Sense: Core Math, Curves, and Canvas Context
export const W = 1080, H = 1920, FPS = 30;
export let ctx = null;
export function setCtx(c) { ctx = c; }

export const TAU = Math.PI * 2;
// QA hooks: the qa tool hides front occluders to measure what covers a face; people register their face boxes.
export const QA = { hideFront: false, faces: [], probe: null, symbols: null };

// ---------- kit 3: depth planes (multiplane camera) ----------
// CAM is the live camera of the shot being drawn (set by main.js renderShot for kit-3 shots only).
// pan = how far the view centre has moved from the frame centre, in subject-plane pixels.
export const CAM = { on: false, panX: 0, panY: 0, zoom: 1, depth: 0 };
/** Tag carried on a person spec so the probe knows which cast slot a drawn person is (set by S.look in spec.js). */
export const WHO = Symbol('who');
/** Parallax factor for a sheet depth z (0 wall .. 1 closest): 1 = subject plane, <1 lags behind, >1 runs ahead. */
export const pOf = (z) => 1 + (z - 0.5) * 0.76;
/**
 * Draw fn on a depth plane. p < 1 = far (moves and zooms less than the subject), p > 1 = near (moves and zooms more).
 * Outside a kit-3 shot, or inside another plane, it just runs fn (so old videos are untouched and planes never stack).
 * Far planes can never show a frame edge; near planes are limited to 40 px of extra slide.
 */
export function plane(p, fn) {
  if (!CAM.on || CAM.depth || Math.abs(p - 1) < 0.01) return fn();
  const Z = CAM.zoom, Zp = Math.max(1, 1 + (Z - 1) * p), k = Zp / Z;
  const ex = p > 1 ? clamp(CAM.panX * (p - 1), -40, 40) : CAM.panX * (p - 1);
  const ey = p > 1 ? clamp(CAM.panY * (p - 1), -40, 40) : CAM.panY * (p - 1);
  CAM.depth = 1; ctx.save();
  ctx.translate(W / 2 + CAM.panX, H / 2 + CAM.panY); ctx.scale(k, k); ctx.translate(-W / 2 - CAM.panX - ex, -H / 2 - CAM.panY - ey);
  if (p < 0.97) ctx.filter = haze(p);   // 2026-11-26: far planes are paler and lighter (depth by value, FUNDAMENTALS.md Part 2 / 4b)
  try { return fn(); } finally { ctx.restore(); CAM.depth = 0; }
}

/** Atmospheric depth (2026-11-26): the farther a plane (p < 1), the lighter and less saturated it is drawn. HAZE.k scales it (0 = off). */
export const HAZE = { k: 1 };
export function haze(p) {
  const a = Math.min(1, Math.max(0, (1 - p) / 0.6)) * HAZE.k;
  return a > 0.01 ? `brightness(${(1 + 0.1 * a).toFixed(3)}) saturate(${(1 - 0.3 * a).toFixed(3)})` : 'none';
}
/** A softer back-ease (2026-11-26): ~4 % overshoot instead of eob's ~10 %. Symbols pop 1.0 -> 1.04 -> 1.0 (calm style). */
export const eobs = (t) => { const p = Math.min(1, Math.max(0, t)), c1 = 0.9, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };

// ---------- math & interpolation ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));

// Ease Out (Cubic) - swift impact settling
export const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);

// Ease In Out (Cubic) - organic continuous drift
export const eio = (t) => {
  const p = clamp(t);
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
};

// Ease Out Bounce / Spring settling for cut paper physical impact
export const eob = (t) => {
  const p = clamp(t);
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};

// Swift spring simulation (OneTake style snappy / smooth motion)
export function swiftSpring(p, bounce = 0.18) {
  const t = clamp(p);
  const w = 2 * Math.PI * 1.5;
  const decay = Math.exp(-t * (1 - bounce) * 9);
  return 1 - decay * Math.cos(w * t);
}

// Deterministic hash / noise generator
export const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Stepped time quantizer for stop-motion 12fps animation
export const stepped = (t, fps = 12) => Math.floor(t * fps) / fps;

// Shared hero state for carry principle across shots
export const heroState = {
  x: 540,
  y: 1300,
  scale: 1.0,
  lantern: 'calm'
};

// Keyframed camera generator helper (ensures zoom >= 1)
export function keyframeCamera(kfs) {
  if (Array.isArray(kfs)) {
    return (lt, d) => {
      const u = d > 0 ? clamp(lt / d) : 0;
      if (!kfs.length) return { x: 540, y: 960, zoom: 1, rot: 0 };
      if (kfs.length === 1) return { x: 540, y: 960, zoom: 1, rot: 0, ...kfs[0] };
      let i = 0;
      while (i < kfs.length - 1 && (kfs[i + 1].t ?? 1) <= u) i++;
      const k0 = kfs[i], k1 = kfs[Math.min(i + 1, kfs.length - 1)];
      const span = (k1.t ?? 1) - (k0.t ?? 0);
      const segU = span > 1e-6 ? clamp((u - (k0.t ?? 0)) / span) : 0;
      const easeFn = k1.ease || k0.ease || eio;
      const p = easeFn(segU);
      return {
        x: lerp(k0.x ?? 540, k1.x ?? 540, p),
        y: lerp(k0.y ?? 960, k1.y ?? 960, p),
        zoom: Math.max(1, lerp(k0.zoom ?? 1, k1.zoom ?? 1, p)),
        rot: lerp(k0.rot ?? 0, k1.rot ?? 0, p)
      };
    };
  }
  const from = kfs.from || kfs.start || {};
  const to = kfs.to || kfs.end || {};
  const easeFn = kfs.ease || eio;
  return (lt, d) => {
    const u = d > 0 ? clamp(lt / d) : 0;
    const p = easeFn(u);
    return {
      x: lerp(from.x ?? 540, to.x ?? 540, p),
      y: lerp(from.y ?? 960, to.y ?? 960, p),
      zoom: Math.max(1, lerp(from.zoom ?? 1, to.zoom ?? 1, p)),
      rot: lerp(from.rot ?? 0, to.rot ?? 0, p)
    };
  };
}
export const keyframedCamera = keyframeCamera;

// ---------- drawing primitives ----------
export function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function circle(x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ell(x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function line(pts, color, w = 2, dash = []) {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dash.length) ctx.setLineDash(dash);
  ctx.stroke();
  ctx.restore();
}

export function poly(pts, fill, stroke, strokeW = 2) {
  if (!pts || pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = strokeW; ctx.stroke(); }
}

// Prop tracking for QA audit mode
export const drawnProps = new Set();
export function markProp(name) { drawnProps.add(name); }
export function clearDrawnProps() { drawnProps.clear(); }
export function getDrawnProps() { return Array.from(drawnProps); }


