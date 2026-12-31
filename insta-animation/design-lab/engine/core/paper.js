// Soft Paper Cut: the material. Felt / matte cardstock sheets with grain, a soft rim and a soft drop shadow.
// Every visible shape in this style goes through sheet(): there are no flat fills and no outlines.
import { ctx, W, H, TAU, clamp, lerp, rnd, CAM, plane } from './lib.js';

// ───────────────────────────── palettes ─────────────────────────────
// Analogous warm family (one hue, 4-5 values) + earthy neutrals for the character's coat and hair.
// Variations swap the hue family; the structure (values, neutrals, cream disc/skin) stays the same.
export const PALETTES = {
  red: {
    name: 'red',
    wall: '#C94C50', wallDeep: '#A52F38', wallLight: '#D45E5E',
    leaf: ['#A52F38', '#C94C50', '#E47769', '#F2A18A'],   // dark → light
    leafFront: '#8E2630',
    cream: '#F6D9C5', skin: '#F4D3BE', blush: '#E47769',
    hair: '#4B3431', hairLight: '#776B5B',
    coat: '#554B3E', coatLight: '#6A5E4E', earth: '#B7A18B',
    scarf: '#C73E40', scarfDark: '#A52F38', scarfLight: '#D9585A',
    shadow: [72, 12, 20],          // rgb of the cast shadow (a deep version of the wall, never black)
    eye: '#2B1A1A', blood: '#B3263A', bloodLight: '#E8535A',
    text: '#5A2026', textHi: '#B3263A', card: '#F6D9C5'
  },
  plum: {
    name: 'plum',
    wall: '#8F4E8E', wallDeep: '#6C3470', wallLight: '#9E5E9C',
    leaf: ['#5E2D66', '#844690', '#B477B4', '#D9A6CF'],
    leafFront: '#4E2356',
    cream: '#F4DDE6', skin: '#F2D5CF', blush: '#D67A9A',
    hair: '#3E2C36', hairLight: '#6E5A66',
    coat: '#4E4552', coatLight: '#655A68', earth: '#A8939F',
    scarf: '#B04C8E', scarfDark: '#86386E', scarfLight: '#C566A3',
    shadow: [48, 14, 50],
    eye: '#251822', blood: '#A0306E', bloodLight: '#D6609A',
    text: '#4A1E44', textHi: '#9A2E6E', card: '#F4DDE6'
  },
  olive: {
    name: 'olive',
    wall: '#8A8A45', wallDeep: '#6B6C31', wallLight: '#9A9A55',
    leaf: ['#55602A', '#7A8636', '#A3A957', '#CBCB8C'],
    leafFront: '#454F22',
    cream: '#F1E7C8', skin: '#F2D8BE', blush: '#D98A6A',
    hair: '#45362A', hairLight: '#776B5B',
    coat: '#5B4E3C', coatLight: '#706250', earth: '#B7A18B',
    scarf: '#A4A23C', scarfDark: '#7E7D2C', scarfLight: '#BDBA52',
    shadow: [40, 42, 14],
    eye: '#231C14', blood: '#A8463A', bloodLight: '#D9705E',
    text: '#3E3A16', textHi: '#7E5A1C', card: '#F1E7C8'
  },
  dusk: {
    name: 'dusk',
    wall: '#3F6AA3', wallDeep: '#2C4E84', wallLight: '#5079B0',
    leaf: ['#22407A', '#3A62A6', '#6E92CE', '#AFC5E8'],
    leafFront: '#1C3466',
    cream: '#E6EEF8', skin: '#F2D8C8', blush: '#E08A8E',
    hair: '#2C2A3A', hairLight: '#5E5E74',
    coat: '#3E4A58', coatLight: '#55627A', earth: '#9AA6B8',
    scarf: '#3D65AA', scarfDark: '#2C4E84', scarfLight: '#557DC0',
    shadow: [12, 22, 50],
    eye: '#161A26', blood: '#B0405A', bloodLight: '#E07088',
    text: '#1C2A4A', textHi: '#2C4E9A', card: '#E6EEF8'
  },
  // added 2026-11-12: new opening tones (teal, ink, rose) and a golden warm ending (amber)
  teal: {
    name: 'teal',
    wall: '#2F7F7B', wallDeep: '#1F5E5C', wallLight: '#3F8F8A',
    leaf: ['#1B4F4E', '#2E7470', '#62A39C', '#A6D3C9'],
    leafFront: '#163F3F',
    cream: '#E9F3EC', skin: '#F2D8C6', blush: '#E58F86',
    hair: '#24302F', hairLight: '#56625F',
    coat: '#3B4A48', coatLight: '#51625F', earth: '#A3AE9F',
    scarf: '#2F8A80', scarfDark: '#1F5E5C', scarfLight: '#4AA397',
    shadow: [10, 38, 36],
    eye: '#14201F', blood: '#B34A4A', bloodLight: '#E07A72',
    text: '#173A38', textHi: '#1F6E66', card: '#E9F3EC'
  },
  amber: {
    name: 'amber',
    wall: '#C98A3A', wallDeep: '#A66A26', wallLight: '#D69A4C',
    leaf: ['#8A4E1C', '#B9772E', '#E0A65A', '#F2CB8E'],
    leafFront: '#74401A',
    cream: '#FBEBD2', skin: '#F4D6BC', blush: '#E4876A',
    hair: '#4A3324', hairLight: '#7A644E',
    coat: '#5C4632', coatLight: '#735A42', earth: '#C2A27E',
    scarf: '#C2562E', scarfDark: '#9A3F22', scarfLight: '#D9714A',
    shadow: [74, 40, 10],
    eye: '#2A1A10', blood: '#B6402E', bloodLight: '#E3735A',
    text: '#5A3412', textHi: '#A0461E', card: '#FBEBD2'
  },
  ink: {
    name: 'ink',
    wall: '#4A5260', wallDeep: '#363C48', wallLight: '#5A6372',
    leaf: ['#2C323D', '#454E5E', '#7A8597', '#B8C0CC'],
    leafFront: '#232832',
    cream: '#ECEEF1', skin: '#EBD5CA', blush: '#D98C8C',
    hair: '#22242A', hairLight: '#555A66',
    coat: '#3A3F4A', coatLight: '#505668', earth: '#9A9EA8',
    scarf: '#5E6B82', scarfDark: '#454E5E', scarfLight: '#7A8AA4',
    shadow: [16, 18, 24],
    eye: '#15171C', blood: '#A84A55', bloodLight: '#D97A84',
    text: '#22262E', textHi: '#4A5A7A', card: '#ECEEF1'
  },
  rose: {
    name: 'rose',
    wall: '#C4777F', wallDeep: '#A35A64', wallLight: '#D08A90',
    leaf: ['#874250', '#B0616C', '#DB9AA0', '#F2C9C8'],
    leafFront: '#723644',
    cream: '#FBE8E2', skin: '#F4D8CC', blush: '#E0797E',
    hair: '#4A2E33', hairLight: '#7A5E62',
    coat: '#5E4A4E', coatLight: '#766066', earth: '#C2A49C',
    scarf: '#C9555F', scarfDark: '#A3404C', scarfLight: '#DD7078',
    shadow: [70, 24, 32],
    eye: '#2A1619', blood: '#B03446', bloodLight: '#E26070',
    text: '#5A2430', textHi: '#A8344A', card: '#FBE8E2'
  }
};

// ── 2026-11-26 fundamentals (60-30-10 + value): research/motion-fundamentals/FUNDAMENTALS.md Part 2 ──
// 1. ONE accent everywhere: Wren's scarf and the caption's key word wear the brand red in every COOL palette, so the 10 %
//    accent is on screen from the first frame and sits on the hero (complementary to the cool wall, warm against cool).
//    Warm palettes (red, rose, amber) keep their own scarf; there the warm turn keeps the wall back (see warmTurn) instead.
// 2. Value: coats are one step darker so the figure separates from a mid-value wall (the squint test).
const ACCENT = { scarf: '#C94C50', scarfDark: '#A52F38', scarfLight: '#D9585A', textHi: '#B3263A' };
for (const name of ['dusk', 'teal', 'ink', 'plum', 'olive']) Object.assign(PALETTES[name], ACCENT);
for (const pal of Object.values(PALETTES)) { pal.coat = mix(pal.coat, '#0E0A10', 0.22); pal.coatLight = mix(pal.coatLight, '#0E0A10', 0.16); }
/** The warm turn (2026-11-26): the ACCENT and skin warm fully, the ENVIRONMENT only part of the way (env 0..1, default 0.75),
 *  so the end is warmer without the whole frame turning one colour (which flattened Wren into the wall). */
const ENV_KEYS = new Set(['wall', 'wallDeep', 'wallLight', 'leaf', 'leafFront', 'coat', 'coatLight', 'earth', 'shadow', 'hair', 'hairLight']);
export function warmTurn(a, b, k, env = 0.75) {
  const A = typeof a === 'string' ? PALETTES[a] : a, B = typeof b === 'string' ? PALETTES[b] : b;
  if (k <= 0) return A;
  const full = lerpPalette(A, B, k), part = lerpPalette(A, B, k * env), out = { ...full, name: full.name };
  for (const key of ENV_KEYS) out[key] = part[key];
  return out;
}

export let P = PALETTES.red;
export function setPalette(name) { P = typeof name === 'object' && name ? name : (PALETTES[name] || PALETTES.red); return P; }
/** Blend two palettes (names or objects) — the "palette turn": cool pain → warm resolution, k 0..1. */
export function lerpPalette(a, b, k) {
  const A = typeof a === 'string' ? PALETTES[a] : a, B = typeof b === 'string' ? PALETTES[b] : b;
  if (k <= 0) return A; if (k >= 1) return B;
  const out = { name: `${A.name}>${B.name}` };
  for (const key of Object.keys(A)) {
    const x = A[key], y = B[key];
    if (typeof x === 'string' && x[0] === '#') out[key] = mix(x, y, k);
    else if (Array.isArray(x) && typeof x[0] === 'string') out[key] = x.map((c, i) => mix(c, y[i], k));
    else if (Array.isArray(x)) out[key] = x.map((v, i) => lerp(v, y[i], k));
    else out[key] = k < 0.5 ? x : y;
  }
  return out;
}

// ───────────────────────────── colour helpers ─────────────────────────────
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }   // declarations (hoisted): the palette set-up above uses mix()
function rgbHex(r) { return '#' + r.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); }
/** Mix two hex colours. Used to fade far sheets toward the wall (atmospheric depth without blur). */
export function mix(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A.map((v, i) => lerp(v, B[i], t))); }
export function shade(a, k) { return k >= 0 ? mix(a, '#FFF6EE', k) : mix(a, '#200A0C', -k); }
export const shadowRGBA = (a) => `rgba(${P.shadow[0]},${P.shadow[1]},${P.shadow[2]},${a})`;

// ───────────────────────────── grain textures ─────────────────────────────
// Two deterministic tiles: a heavy felt (fibre pills + mottle) and a fine paper tooth.
// Each is split into a darkening tile and a lightening tile so it works on any hue without blend modes.
let TEX = null;
function valueNoise(x, y, s, N) {
  // periodic over the tile (N / s cells) so the tile repeats without seams
  const C = Math.max(1, Math.round(N / s));
  const xi = Math.floor(x / s), yi = Math.floor(y / s), fx = x / s - xi, fy = y / s - yi;
  const h = (a, b) => rnd((((a % C) + C) % C) * 131 + ((((b % C) + C) % C)) * 17 + s * 7.7);
  const sm = (t) => t * t * (3 - 2 * t);
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return lerp(lerp(a, b, sm(fx)), lerp(c, d, sm(fx)), sm(fy));
}
function makeTile(kind) {
  const N = 512, dark = document.createElement('canvas'), light = document.createElement('canvas');
  dark.width = dark.height = light.width = light.height = N;
  const dc = dark.getContext('2d'), lc = light.getContext('2d');
  const di = dc.createImageData(N, N), li = lc.createImageData(N, N);
  const felt = kind === 'felt';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    const white = rnd(x * 7.13 + y * 311.7 + (felt ? 0 : 99)) - 0.5;
    const mottle = (valueNoise(x, y, 64, N) - 0.5) * 0.5 + (valueNoise(x, y, 8, N) - 0.5) * 0.6 + (valueNoise(x, y, 2, N) - 0.5) * (felt ? 0.9 : 0.4);
    let v = white * (felt ? 0.55 : 0.35) + mottle * (felt ? 0.55 : 0.35);
    // felt pills: tiny bright specks
    if (felt && rnd(x * 3.1 + y * 77.7 + 5) > 0.992) v += 0.7;
    for (const [img, sign] of [[di, -1], [li, 1]]) {
      const a = clamp(v * sign, 0, 1);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = sign > 0 ? 255 : 0;
      img.data[i + 3] = Math.round(a * 255);
    }
  }
  dc.putImageData(di, 0, 0); lc.putImageData(li, 0, 0);
  // a few short fibres
  if (felt) {
    for (let k = 0; k < 700; k++) {
      const x = rnd(k * 3.7) * N, y = rnd(k * 9.1) * N, a = rnd(k * 1.3) * TAU, l = 3 + rnd(k * 5.5) * 7;
      const c = k % 2 ? lc : dc;
      c.strokeStyle = k % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.3)';
      c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
  }
  return { dark: ctx.createPattern(dark, 'repeat'), light: ctx.createPattern(light, 'repeat') };
}
export function initPaper() { TEX = { felt: makeTile('felt'), paper: makeTile('paper') }; }

/** Grain inside the current clip. amt 0..1. ox/oy offset the tile so neighbouring sheets never share grain. */
function grain(kind, amt, ox, oy) {
  const T = TEX[kind];
  const m = new DOMMatrix().translateSelf(ox, oy);
  T.dark.setTransform(m); T.light.setTransform(m);
  ctx.globalAlpha = amt * 0.42; ctx.fillStyle = T.dark; ctx.fillRect(-4000, -4000, 8000, 8000);
  ctx.globalAlpha = amt * 0.34; ctx.fillStyle = T.light; ctx.fillRect(-4000, -4000, 8000, 8000);
  ctx.globalAlpha = 1;
}

// ───────────────────────────── the sheet ─────────────────────────────
// z = depth 0 (wall) .. 1 (closest foreground). Shadow offset and softness grow with z; key light is top-left.
export function shadowFor(z) {
  return { dx: 2 + 9 * z, dy: 3 + 13 * z, blur: 6 + 26 * z, a: 0.26 + 0.24 * z };
}
/**
 * Draw one cut sheet: soft drop shadow → fill → grain → lit top-left rim / dark bottom-right rim.
 * path: Path2D in the current transform. opts: { z, tex: 'felt'|'paper', grain, seed, rim, noShadow, alpha }
 */
export function sheet(path, fill, o = {}) {
  const z = o.z ?? 0.5, sh = shadowFor(z), sc = (o.shadowScale ?? 1) * (CAM.on ? CAM.zoom : 1);   // kit 3: shadows grow with the camera, so close-ups stay tactile
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (!o.noShadow) {
    ctx.shadowColor = shadowRGBA(sh.a * (o.shadowA ?? 1));
    ctx.shadowBlur = sh.blur * sc; ctx.shadowOffsetX = sh.dx * sc; ctx.shadowOffsetY = sh.dy * sc;
  }
  ctx.fillStyle = fill; ctx.fill(path);
  ctx.restore();
  if (o.alpha != null && o.alpha < 0.98) return;
  ctx.save();
  ctx.clip(path);
  const seed = o.seed ?? 0;
  grain(o.tex || 'felt', o.grain ?? 0.85, rnd(seed) * 256, rnd(seed + 9) * 256);
  // rims: a cut edge catches the light on the key side and rolls into shade on the other
  const r = o.rim ?? 1.6;
  if (r > 0) {
    ctx.translate(r, r); ctx.lineWidth = r * 2;
    ctx.strokeStyle = 'rgba(255,244,236,0.30)'; ctx.stroke(path);
    ctx.translate(-2 * r, -2 * r);
    ctx.strokeStyle = shadowRGBA(0.30); ctx.stroke(path);
  }
  ctx.restore();
}

/** The wall: plain textured felt with a soft top-left light and a gentle vignette. */
export function wall(t = 0, o = {}) { plane(0.8, () => wall_(t, o)); }
function wall_(t, o) {
  ctx.fillStyle = o.color || P.wall; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.save();
  ctx.beginPath(); ctx.rect(-200, -200, W + 400, H + 400); ctx.clip();
  grain('felt', o.grain ?? 0.9, 13, 71);
  const g = ctx.createRadialGradient(W * 0.3, H * 0.22, 80, W * 0.5, H * 0.55, H * 0.95);
  g.addColorStop(0, 'rgba(255,236,224,0.13)'); g.addColorStop(0.55, 'rgba(255,236,224,0)'); g.addColorStop(1, shadowRGBA(0.28));
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.restore();
}

/** WORLD (lab): plain felt wall from x0 to x1 with a soft light pool per bay (no vignette seams). */
export function wallSpan(x0, x1, o = {}) {
  ctx.fillStyle = o.color || P.wall; ctx.fillRect(x0, -200, x1 - x0, H + 400);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, -200, x1 - x0, H + 400); ctx.clip();
  grain('felt', o.grain ?? 0.9, 13, 71);
  for (const bx of o.pools || []) { const g = ctx.createRadialGradient(bx, 420, 60, bx, 700, 900); g.addColorStop(0, 'rgba(255,236,224,0.14)'); g.addColorStop(1, 'rgba(255,236,224,0)'); ctx.fillStyle = g; ctx.fillRect(bx - 1000, -200, 2000, H + 400); }
  const v = ctx.createLinearGradient(0, 0, 0, H); v.addColorStop(0, shadowRGBA(0.22)); v.addColorStop(0.25, 'rgba(0,0,0,0)'); v.addColorStop(0.8, 'rgba(0,0,0,0)'); v.addColorStop(1, shadowRGBA(0.25));
  ctx.fillStyle = v; ctx.fillRect(x0, -200, x1 - x0, H + 400);
  ctx.restore();
}

/** Soft spray of colour (blush, a glow on the wall). Not a sheet: felt dyed softer in one spot. */
export function softSpot(x, y, r, color, a = 0.7) {
  const [R, G, B] = hexRgb(color);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${R},${G},${B},${a})`); g.addColorStop(0.55, `rgba(${R},${G},${B},${a * 0.55})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

// ───────────────────────────── path builders ─────────────────────────────
/** A tapered ribbon along a polyline (stems, hair strands, scarf tails). widths: function u→w or number. */
export function ribbon(pts, widths) {
  const n = pts.length, wf = typeof widths === 'function' ? widths : () => widths;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const w = wf(i / (n - 1)) / 2;
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  const p = new Path2D();
  smoothTo(p, L, true);
  const Rr = R.reverse();
  p.lineTo(Rr[0][0], Rr[0][1]);
  smoothTo(p, Rr, false);
  p.closePath();
  return p;
}
/** Catmull-Rom-ish smooth polyline into a Path2D. */
export function smoothTo(p, pts, move) {
  if (move) p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
}
export function closedSmooth(pts) {
  const p = new Path2D(), n = pts.length;
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  p.closePath();
  return p;
}
export function circlePath(x, y, r) { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; }
