// Horror Format engine: canvas, palette, math, physics constants, and drawing primitives.
export const W = 1080, H = 1920, FPS = 30;
export let ctx = null;
export function setCtx(c) { ctx = c; }

// Palette tokens matching Digital Horror v1.1
export const C = {
  ink: '#070405',        // Darkest black. Hero body, deepest shadows, caption boxes
  stark: '#2B0B0F',      // Main shadow tone, room base
  dark: '#3D1015',       // Secondary shadow, walls, borders
  blood: '#6E0E1A',      // Mid-dark red, floors and furniture
  deep: '#8A1A22',       // Mid red, lit furniture surfaces
  crimson: '#8F2F35',    // Lighter muted red, highlights on props
  emergency: '#F23B3B',  // Hero head, lamp, icons, moon. The only "loud" color
  glow: '#FF5A5A',       // Lamp bloom, rim light only
  caption: '#F07070',    // Caption text on ink boxes
  ash: '#8C8C8C',        // Neutral grey (HUD text, metadata)
  harsh: '#5C5C5C',      // Dark grey (HUD secondary)
  eye: '#F5E9E9',        // Eye sclera only
  white: '#FFFFFF',
  black: '#000000',
};

// Physics constants (Section 10)
export const PHYS = {
  fps: 30,
  ppm: 400,             // Pixels per meter (Hero 1.7 m ≈ 680 px)
  g_mps2: 9.81,
  g_px: 4.36,           // px/frame^2 at 30 fps
  heroHeightM: 1.7,
  heroMassKg: 70,
  fallSpacing: [1, 3, 5, 7, 9],
  gait: {
    creep: { speed: 0.6, cycleFrames: 45 },
    walk:  { speed: 1.4, cycleFrames: 30 },
    run:   { speed: 3.5, cycleFrames: 21 },
  },
};

// Math & Easing
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
export const eo = (t) => 1 - Math.pow(1 - t, 3);
export const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eob = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const TAU = Math.PI * 2;

// Quadratic physics easing
export const easeFall = (p) => p * p;
export const easeRise = (p) => 1 - (1 - p) * (1 - p);

// Drawing primitives
export function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function circle(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
export function ell(x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
export function line(pts, color, w) {
  if (!pts || pts.length < 2) return;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
export function fillAll(color) { ctx.fillStyle = color; ctx.fillRect(-300, -300, W + 600, H + 600); }

