// GROWTH PHASE (2026-12-19, Felt Sense 45-day push; decisions in felt-sense-growth/decisions.md, series in SERIES.md).
// Everything here is OFF unless a project asks for it, so older reels render exactly as before:
//   • scene "star"          Wren's star moment: a slow close-up push onto her chest; the star dims, tightens (paper layers
//                           fold in around it) or glows (a big warm glow). Dim and tight close a dark vignette in from the edges.
//                           beats star_dim / star_tight / star_glow / star_open, or options.state (runs by itself, no word needed)
//   • script "end_tag"      FELT SENSE #NN · NAME stitches itself in after the last line, with the honesty chip under it,
//                           and the end sound (one swappable file, see growth.json + tools/mix.py) plays with it
//   • script "door_card"    a paper card folds out with a line or question and holds (Door reels: long enough to screenshot)
// Hook-ins (all guarded): spec.js registers GROWTH_SCENES / GROWTH_BEATS / GROWTH_CUES; main.js calls setGrowth, drawGrowth,
// growthHidesCaption, growthTextAt and growthCues.
import { ctx, W, H, TAU, clamp, lerp, rnd, eo, eio, eob, seg, QA } from './core/lib.js';
import { P, sheet, closedSmooth, softSpot, mix, shade, circlePath, ribbon } from './core/paper.js';
import { wall, branch, person } from './core/kit.js';
import { windowFrame, lamp } from './core/intuition.js';
import { T } from './core/timing.js';
import { CAPLOOK } from './core/captions.js';

// ───────── locked look (the same in every palette, so people learn to recognise it) ─────────
const BRAND = { red: '#B3263A', redDeep: '#8E1C2E', cream: '#F6D9C5', ink: '#4A1820', gold: '#FFD58A', warm: '#FFB866' };
const LABELS = { ours: 'OUR NAME FOR IT', term: 'A PSYCHOLOGY TERM' };
export const HONESTY_LABELS = Object.values(LABELS);
const KICKERS = { qa: 'A QUESTION TO ASK', st: 'SAY THIS INSTEAD', sc: 'STAR CHECK', dt: 'DO THIS TONIGHT' };
const F = (px, w = 700) => `${w} ${px}px '${CAPLOOK.family}', serif`;
const rrect = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
/** A soft-cornered card with a slightly wobbly hand-cut edge, centred on 0,0. */
function cutCard(hw, hh, seed, wob = 5) {
  const pts = [], N = 30;
  for (let i = 0; i < N; i++) {
    const u = i / N, side = Math.floor(u * 4), f = (u * 4) % 1, j = (rnd(i * 3.1 + seed) - 0.5) * wob;
    const C = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], a = C[side], b = C[(side + 1) % 4];
    pts.push([lerp(a[0], b[0], f) + j, lerp(a[1], b[1], f) + j]);
  }
  return closedSmooth(pts);
}
/** Text with letter spacing (canvas letterSpacing is not everywhere): returns the drawn width. */
function spaced(txt, x, y, sp, align = 'center', reveal = 1, pop = 0) {
  const chars = [...txt], ws = chars.map((c) => ctx.measureText(c).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let cx = align === 'center' ? x - tw / 2 : x;
  const n = reveal * chars.length;
  chars.forEach((c, i) => {
    const k = clamp(n - i);
    if (k > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(k * 2);
      const s = 1 + pop * (1 - eob(k)) * 0.5;
      ctx.translate(cx + ws[i] / 2, y); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.fillText(c, 0, 0); ctx.restore();
    }
    cx += ws[i] + sp;
  });
  return tw;
}
/** Points along a rounded rectangle outline (for the stitch line that sews itself in). */
function rectPts(hw, hh, r, n = 160) {
  const L = 4 * (hw + hh) * 2 - (8 - TAU) * r, out = [];
  const segs = [];
  const add = (fn, len) => segs.push({ fn, len });
  add((u) => [-hw + r + u * (2 * hw - 2 * r), -hh], 2 * hw - 2 * r);
  add((u) => { const a = -Math.PI / 2 + u * Math.PI / 2; return [hw - r + Math.cos(a) * r, -hh + r + Math.sin(a) * r]; }, Math.PI * r / 2);
  add((u) => [hw, -hh + r + u * (2 * hh - 2 * r)], 2 * hh - 2 * r);
  add((u) => { const a = u * Math.PI / 2; return [hw - r + Math.cos(a) * r, hh - r + Math.sin(a) * r]; }, Math.PI * r / 2);
  add((u) => [hw - r - u * (2 * hw - 2 * r), hh], 2 * hw - 2 * r);
  add((u) => { const a = Math.PI / 2 + u * Math.PI / 2; return [-hw + r + Math.cos(a) * r, hh - r + Math.sin(a) * r]; }, Math.PI * r / 2);
  add((u) => [-hw, hh - r - u * (2 * hh - 2 * r)], 2 * hh - 2 * r);
  add((u) => { const a = Math.PI + u * Math.PI / 2; return [-hw + r + Math.cos(a) * r, -hh + r + Math.sin(a) * r]; }, Math.PI * r / 2);
  const tot = segs.reduce((a, s) => a + s.len, 0);
  for (let i = 0; i <= n; i++) {
    let d = (i / n) * tot;
    for (const s of segs) { if (d <= s.len + 1e-6) { out.push(s.fn(clamp(d / s.len))); break; } d -= s.len; }
  }
  return out.length ? out : [[0, 0]];
}
function stitch(pts, k, color, w = 4) {
  const n = Math.max(1, Math.floor(clamp(k) * (pts.length - 1)));
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash([16, 11]);
  ctx.beginPath(); pts.slice(0, n + 1).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  ctx.restore();
  return pts[n];
}

// ═════════════════════════ 1. THE STAR MOMENT (scene "star") ═════════════════════════
// The fixed beat: ~3 s on Wren's chest. World coordinates match the portrait scene (Wren at x 610, chest star at 690, 940).
const STAR_Y = 940;
const starX = (f) => (f > 0 ? 610 : 470) + 80 * f;
/** Auto state from options.state: values 0..1 for dim, tight, glow at shot time lt. */
function autoState(S, lt) {
  const st = S.opt('state', 'none'), at = +S.opt('at', 0.6), from = S.opt('from', 'on');
  const o = { dim: from === 'dim' ? 1 : 0, tight: from === 'tight' ? 1 : 0, glow: from === 'glow' ? 1 : 0 };
  const k = (a, d = 1.1) => eio(seg(lt, a, a + d));
  if (st === 'dim') { o.dim = Math.max(o.dim, k(at, 1.3)); o.glow *= 1 - k(at); o.tight *= 1 - k(at); }
  else if (st === 'tight') { o.tight = Math.max(o.tight, k(at, 1.0)); o.dim = Math.max(o.dim * (1 - k(at)), 0.35 * k(at)); o.glow *= 1 - k(at); }
  else if (st === 'glow') { const g = k(at, 1.4); o.glow = Math.max(o.glow, g); o.dim *= 1 - g; o.tight *= 1 - g; }
  else if (st === 'cycle') {   // dim → tight → glow (a Star Check that shows all three readings)
    const d = +S.opt('step', 1.4), a = k(at, 0.8), b = k(at + d, 0.7), c = k(at + 2 * d, 0.9);
    o.dim = a * (1 - b) + 0.35 * b * (1 - c); o.tight = b * (1 - c); o.glow = c;
  }
  return o;
}
/** Paper layers folding in around the star: k 0 open … 1 closed tight. */
function foldLayers(x, y, r, k, t, f) {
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
/** The star itself (a bigger, state-aware cousin of innerLight). */
function bigStar(x, y, r, t, s) {
  const { dim, tight, glow } = s, pulse = 1 + Math.sin(t * 2.2) * 0.05 * (1 - dim * 0.8);
  const flick = dim > 0.3 ? 1 - 0.18 * dim * (0.5 + 0.5 * Math.sin(t * 13) * Math.sin(t * 5.3)) : 1;
  const k = (1 - 0.75 * dim) * (1 - 0.35 * tight) * flick;
  // glow: layered, getting much bigger than light_bright (decision 2026-12-19)
  if (glow > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    softSpot(x, y, r * (6 + 10 * glow) * pulse, BRAND.warm, 0.22 * glow);
    softSpot(x, y, r * (3 + 4 * glow) * pulse, BRAND.gold, 0.38 * glow);
    ctx.restore();
    // felt rays, slowly turning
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
}
/** Screen-space vignette closing in (v 0..1) around the star's screen position; glow adds a warm wash instead. */
function screenFx(sx, sy, v, glow) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (v > 0.01) {
    const inner = lerp(1150, 250, v), outer = lerp(1700, 980, v), dark = shade(P.wallDeep, -0.55);
    const n = parseInt(dark.slice(1), 16), R = (n >> 16) & 255, G = (n >> 8) & 255, B = n & 255;
    const g = ctx.createRadialGradient(sx, sy, inner, sx, sy, outer);
    g.addColorStop(0, `rgba(${R},${G},${B},0)`); g.addColorStop(0.6, `rgba(${R},${G},${B},${0.62 * v})`); g.addColorStop(1, `rgba(${R},${G},${B},${0.92 * v})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (glow > 0.01) {
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 900);
    g.addColorStop(0, `rgba(255,214,150,${0.34 * glow})`); g.addColorStop(0.45, `rgba(255,190,120,${0.16 * glow})`); g.addColorStop(1, 'rgba(255,170,100,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
export const GROWTH_SCENES = {
  star: {
    desc: 'STAR MOMENT (growth phase, about 3 s; use it as its own shot of 1 line): a slow close-up push onto Wren\'s chest so her star reads on a phone. The star DIMS (light going out), goes TIGHT (paper layers fold in around it) or GLOWS (a big warm glow with felt rays). Dim and tight close a dark vignette in from the frame edges; glow opens it and warms the frame. Drive it with the beats star_dim / star_tight / star_glow / star_open on words, or with options.state, which runs by itself (no word needed: for the quiet seconds of a Star Check). The camera is fixed: the director does not move it. "facing": -1 turns her left.',
    slots: { me: 'Wren (cast "girl")' },
    options: {
      state: 'runs by itself: "dim", "tight", "glow", "cycle" (dim, then tight, then glow) or "none" (default; use beats)',
      at: 'seconds into the shot when options.state starts (default 0.6)',
      step: 'cycle only: seconds per reading (default 1.4)',
      from: 'state at the first frame: "on" (default), "dim", "tight" or "glow"',
      push: 'how far the camera pushes in: 0.3 gentle … 1 (default 1)',
      night: 'night window behind her (default false)'
    },
    beats: ['star_dim', 'star_tight', 'star_glow', 'star_open'],
    focus: (S) => [starX(S.look('me').facing ?? 1), STAR_Y],
    eye: (S) => [starX(S.look('me').facing ?? 1), STAR_Y],
    /** fixed camera (spec.js uses it instead of the director's): push from mid-close to the chest over the whole shot */
    camera(S, d) {
      const f = S.look('me').facing ?? 1, wx = starX(f), wy = STAR_Y, push = clamp(+S.opt('push', 1), 0, 1);
      const Z0 = 1.9, Z1 = lerp(Z0, 3.15, push), Y0 = 760, Y1 = lerp(Y0, 560, push);
      return (lt) => {
        const k = eio(clamp(lt / Math.max(1, d))), Z = lerp(Z0, Z1, k), sy = lerp(Y0, Y1, k);
        return { zoom: Z, panX: wx - 540, panY: wy - 960 - (sy - 960) / Z, x: wx, y: wy };
      };
    },
    /** sound cues for options.state (the beats bring their own) */
    cues(S, at) {
      const st = S.opt('state', 'none'), a = at + +S.opt('at', 0.6), d = +S.opt('step', 1.4);
      const C = { dim: [['heartbeat', 0.35, 0]], tight: [['rustle', 0.5, 0]], glow: [['chime', 0.45, 0]], cycle: [['heartbeat', 0.3, 0], ['rustle', 0.5, d], ['chime', 0.45, 2 * d]] }[st] || [];
      return C.map(([type, gain, dt]) => ({ t: +(a + dt).toFixed(3), type, gain }));
    },
    draw(t, S) {
      const f = S.look('me').facing ?? 1, x = f > 0 ? 610 : 470, cx = starX(f);
      const lt = t - (S.at ?? 0), au = autoState(S, lt);
      const st = {
        dim: clamp(Math.max(au.dim, S.v('scene', 'sdim', 0))), tight: clamp(Math.max(au.tight, S.v('scene', 'stight', 0))),
        glow: clamp(Math.max(au.glow, S.v('scene', 'sglow', 0)))
      };
      wall(t);
      windowFrame(f > 0 ? 80 : 620, 240, 380, 600, t, { night: S.opt('night', false) });
      lamp(f > 0 ? 820 : 260, 140, 0.9, t, 0.9);
      branch({ x: f > 0 ? 1120 : -40, y: 620, ang: f > 0 ? -2.6 : -0.54, len: 480, leaves: 5, leafL: 150, leafW: 52, seed: 5, z: 0.3, fade: 0.38, sway: 0.025 }, t);
      const nf = QA.faces ? QA.faces.length : 0;
      S.body('me', x, 1430, f, () => {
        person(x, 830, 1.15, t, { ...S.look('me'), ...S.pose('me') });
        foldLayers(cx, STAR_Y, 26, st.tight, t, f);
        bigStar(cx, STAR_Y, 26, t, st);
      });
      // this shot is framed on the chest on purpose: her face leaving the top of the frame is not a framing fault (QA)
      if (QA.faces && QA.faces.length > nf) QA.faces.length = nf;
      const m = ctx.getTransform(), sp = m.transformPoint(new DOMPoint(cx, STAR_Y));
      screenFx(sp.x, sp.y, Math.max(st.dim, st.tight) * (1 - st.glow), st.glow);
    }
  }
};
export const GROWTH_BEATS = {
  star_dim:   { scope: 'scene', set: [['sdim', 1, 1.3, 'io'], ['stight', 0, 0.9], ['sglow', 0, 0.9]], doc: 'star moment: the star dims and the frame darkens from the edges (light going missing)' },
  star_tight: { scope: 'scene', set: [['stight', 1, 1.0], ['sdim', 0.35, 1.0], ['sglow', 0, 0.8]], doc: 'star moment: paper layers fold in around the star, the frame darkens from the edges (bracing, holding in)' },
  star_glow:  { scope: 'scene', set: [['sglow', 1, 1.4, 'io'], ['sdim', 0, 1.0], ['stight', 0, 1.0]], lead: 0.25, doc: 'star moment: a big warm glow with felt rays, the vignette opens (seen, safe, a yes)' },
  star_open:  { scope: 'scene', set: [['sdim', 0, 1.0], ['stight', 0, 1.0], ['sglow', 0, 1.0]], doc: 'star moment: back to the plain star (the layers open, the frame clears)' }
};
export const GROWTH_CUES = { star_dim: ['heartbeat', 0.35], star_tight: ['rustle', 0.5], star_glow: ['chime', 0.45], star_open: ['swish', 0.4] };

// ═════════════════════════ 2. END TAG + 3. DOOR CARD (overlays, script.json) ═════════════════════════
let tag = null, cards = [];
/**
 * script.json:
 *   "end_tag": { "no": 7, "name": "THE 2 AM PARAGRAPH", "label": "ours" | "term", "after": 0.6, "hold": 4.8 }
 *   "door_card": { "text": "WHOSE JOB IS IT | TO KEEP EVERYONE *CALM?", "line": 1, "until": null, "kicker": "...",
 *                  "instead": "SORRY I'M LATE.", "instead_line": 0, "caption": false }   (or a list of them)
 * The end tag lengthens the reel to lastLineEnd + after + hold (default 0.6 + 4.8 s, the end sound is 5.6 s).
 */
export function setGrowth(script) {
  tag = null; cards = [];
  const n = T.lines.length;
  if (script.end_tag && n) {
    const e = script.end_tag, s = T.lines[n - 1].end + +(e.after ?? 0.6), hold = +(e.hold ?? 4.8);
    const lab = LABELS[e.label] || (HONESTY_LABELS.includes(String(e.label || '').toUpperCase()) ? String(e.label).toUpperCase() : null);
    tag = { s, no: String(e.no ?? '00').padStart(2, '0'), name: String(e.name || 'NAME').toUpperCase(), label: lab };
    T.dur = Math.max(T.dur, s + hold);
  }
  const list = Array.isArray(script.door_card) ? script.door_card : script.door_card ? [script.door_card] : [];
  list.forEach((c, i) => {
    const li = clamp(+(c.line ?? 1), 0, n - 1), s = Math.max(0, T.lines[li].start - 0.15);
    const nxt = list[i + 1], u = c.until != null ? +c.until : nxt ? +(nxt.line ?? n - 1) : null;
    const e = u != null && T.lines[u] ? T.lines[u].start - 0.2 : 1e9;
    const il = c.instead ? clamp(+(c.instead_line ?? Math.max(0, li - 1)), 0, n - 1) : null;
    cards.push({
      s, e, i, rows: String(c.text || '').split('|').map((r) => r.trim()).filter(Boolean),
      kicker: c.kicker != null ? String(c.kicker) : (c.instead ? 'TRY THIS' : KICKERS[script.series] || ''),
      instead: c.instead ? { text: String(c.instead).toUpperCase(), s: il === li ? s - 1.2 : Math.max(0, T.lines[il].start - 0.1) } : null,
      caption: !!c.caption
    });
  });
}
export const growthInfo = () => ({ tag, cards });
export function growthCues() {
  return tag ? [{ t: +tag.s.toFixed(3), type: 'endsound', gain: 1 }] : [];
}
const cardAt = (t) => cards.find((c) => t >= c.s && t < c.e) || null;
const insteadAt = (t) => cards.find((c) => c.instead && t >= c.instead.s && t < c.e) || null;
/** The caption is hidden under the end tag and under a door card (unless the card says "caption": true). */
export function growthHidesCaption(t) {
  if (tag && t >= tag.s - 0.05) return true;
  const c = cardAt(t); return !!(c && !c.caption);
}
/** qa text budget: pieces of text these overlays put on screen at t. */
export function growthTextAt(t) {
  if (tag && t >= tag.s) return 1;
  return (cardAt(t) ? 1 : 0) + (insteadAt(t) ? 1 : 0);
}
export function drawGrowth(t) {
  if (!tag || t < tag.s) { drawInstead(t); drawDoorCard(t); }
  drawEndTag(t);
}

function dimFrame(a) { if (a <= 0.01) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.fillStyle = P.wallDeep; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// ── the end tag: a brand-red felt strip drops in, a cream stitch sews round it, the letters are stitched on one by one,
// then the honesty chip is pinned under it. Fixed colours (BRAND), the reel's caption font.
function drawEndTag(t) {
  if (!tag || t < tag.s) return;
  const lt = t - tag.s;
  dimFrame(0.55 * eo(seg(lt, 0, 0.7)));
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const inK = eob(seg(lt, 0, 0.55)), y = lerp(560, 800, inK), rot = lerp(-0.08, -0.018, inK) + Math.sin(t * 0.8) * 0.003;
  // measure the rows: "FELT SENSE #07" over the NAME; one line when it fits big enough
  const one = `FELT SENSE #${tag.no} · ${tag.name}`;
  ctx.font = F(76); const oneW = ctx.measureText(one).width + 22 * one.length;
  const single = oneW < 820;
  ctx.font = F(92); const nameW = ctx.measureText(tag.name).width + 6 * tag.name.length, nameFit = Math.min(1, 800 / nameW);
  const hw = 470, hh = single ? 105 : 160;
  ctx.translate(540, y); ctx.rotate(rot); ctx.scale(lerp(0.9, 1, inK), lerp(0.9, 1, inK));
  ctx.globalAlpha = clamp(lt / 0.12);
  sheet(cutCard(hw, hh, 31, 6), BRAND.red, { z: 0.92, seed: 7301, grain: 0.6, tex: 'felt', rim: 0.6 });
  // the stitch sews round the strip
  const sk = eio(seg(lt, 0.2, 1.3));
  const needle = stitch(rectPts(hw - 24, hh - 24, 22), sk, BRAND.cream, 4.5);
  if (sk > 0 && sk < 1) sheet(circlePath(needle[0], needle[1], 7), '#E8E0D8', { z: 0.96, seed: 7302, rim: 0.4, shadowScale: 0.4 });
  // the letters are stitched on
  ctx.fillStyle = BRAND.cream; ctx.textBaseline = 'middle';
  if (single) {
    ctx.font = F(76); spaced(one, 0, 6, 22 * Math.min(1, 820 / oneW), 'center', eo(seg(lt, 0.35, 1.5)), 1);
  } else {
    ctx.font = F(54); spaced(`FELT SENSE #${tag.no}`, 0, -hh * 0.42, 14, 'center', eo(seg(lt, 0.3, 0.95)), 1);
    const dk = eob(seg(lt, 0.9, 1.15));
    if (dk > 0) sheet(circlePath(0, -hh * 0.1, 8 * dk), BRAND.cream, { z: 0.95, seed: 7303, rim: 0.3, shadowScale: 0.3 });
    ctx.save(); ctx.translate(0, hh * 0.33); ctx.scale(nameFit, nameFit);
    ctx.font = F(92); spaced(tag.name, 0, 0, 6, 'center', eo(seg(lt, 0.95, 1.9)), 1);
    ctx.restore();
  }
  ctx.restore();
  // the honesty chip, pinned under the strip
  if (tag.label) {
    const ck = eob(seg(lt, 1.6, 2.15));
    if (ck > 0) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.translate(540, lerp(y + hh + 160, y + hh + 70, ck)); ctx.rotate(0.012 + Math.sin(t * 0.9) * 0.003); ctx.globalAlpha = clamp(ck * 1.5);
      ctx.font = F(40); const cw = ctx.measureText(tag.label).width + 6 * tag.label.length + 90;
      sheet(rrect(-cw / 2, -40, cw, 80, 40), BRAND.cream, { z: 0.9, seed: 7310, grain: 0.5, tex: 'paper', rim: 0.5 });
      sheet(circlePath(-cw / 2 + 34, 0, 9), BRAND.red, { z: 0.93, seed: 7311, rim: 0.5, shadowScale: 0.4 });
      ctx.fillStyle = BRAND.ink; ctx.textBaseline = 'middle'; spaced(tag.label, 14, 3, 6, 'center');
      ctx.restore();
    }
  }
}

// ── the Door card: a cream paper card folded in half along its middle slides up, then its top half opens out. Kicker on a
// red felt pill at the top, the line in the caption font (one *word in the accent colour, with its cut underline), a small
// FELT SENSE · THE DOOR mark at the bottom. It then holds still enough for a screenshot.
function drawDoorCard(t) {
  const c = cardAt(t);
  if (!c) return;
  const lt = t - c.s, out = c.e < 1e8 ? seg(t, c.e - 0.3, c.e) : 0;
  dimFrame(0.5 * eo(seg(lt, 0, 0.5)) * (1 - out));
  const rows = c.rows.map((r) => r.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = F(84); const sp = 24, lh = 104;
  const widths = rows.map((r) => r.reduce((a, w) => a + ctx.measureText(w.txt).width, 0) + sp * (r.length - 1));
  const fit = Math.min(1, 760 / Math.max(1, ...widths));
  const hw = 450, top = c.kicker ? 150 : 90, hh = Math.max(250, (top + rows.length * lh * fit + 130) / 2), cy = c.instead ? 900 : 820;
  const slide = eob(seg(lt, 0, 0.4)), unfold = eio(seg(lt, 0.3, 1.0));
  ctx.translate(540, lerp(cy + 700, cy, slide) - out * out * 900); ctx.rotate(-0.012 + Math.sin(t * 0.7) * 0.002);
  const face = () => {
    sheet(cutCard(hw, hh, 41 + c.i), P.card, { z: 0.9, seed: 7401 + c.i, grain: 0.55, tex: 'paper' });
    ctx.save(); ctx.strokeStyle = shade(P.card, -0.12); ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.globalAlpha = 0.6;
    ctx.stroke(rrect(-hw + 26, -hh + 26, 2 * hw - 52, 2 * hh - 52, 18)); ctx.restore();
    if (c.kicker) {
      ctx.font = F(36); const kw = ctx.measureText(c.kicker).width + 5 * c.kicker.length + 70;
      sheet(rrect(-kw / 2, -hh + 46, kw, 66, 33), BRAND.red, { z: 0.93, seed: 7420, grain: 0.5, tex: 'felt', rim: 0.5 });
      ctx.fillStyle = BRAND.cream; ctx.textBaseline = 'middle'; spaced(c.kicker, 0, -hh + 81, 5, 'center');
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
    ctx.font = F(28); ctx.fillStyle = P.text; ctx.globalAlpha = 0.6; ctx.textBaseline = 'middle'; spaced('FELT SENSE · THE DOOR', 0, hh - 56, 6, 'center'); ctx.globalAlpha = 1;
  };
  const crease = 0;
  // bottom half: always the front
  ctx.save(); ctx.beginPath(); ctx.rect(-hw - 60, crease, 2 * hw + 120, hh + 80); ctx.clip(); face(); ctx.restore();
  // top half: rotates about the crease from folded down (back side showing) to open
  const sy = lerp(-1, 1, unfold);
  ctx.save(); ctx.translate(0, crease); ctx.scale(1, Math.abs(sy) < 0.02 ? 0.02 * Math.sign(sy || 1) : sy); ctx.translate(0, -crease);
  ctx.beginPath(); ctx.rect(-hw - 60, -hh - 80, 2 * hw + 120, hh + 80 + crease); ctx.clip();
  if (sy > 0) face(); else sheet(cutCard(hw, hh, 41 + c.i), shade(P.card, -0.1), { z: 0.93, seed: 7402 + c.i, grain: 0.6, tex: 'paper' });
  ctx.restore();
  if (unfold < 1) { ctx.save(); ctx.globalAlpha = 0.35 * (1 - Math.abs(sy)); ctx.fillStyle = P.wallDeep; ctx.fillRect(-hw, -hh * Math.max(0, sy) - 2, 2 * hw, hh * Math.abs(sy) + 4); ctx.restore(); }
  // the fold line stays faintly visible on the open card
  ctx.save(); ctx.globalAlpha = 0.18 * unfold; ctx.strokeStyle = P.wallDeep; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-hw + 8, crease); ctx.lineTo(hw - 8, crease); ctx.stroke(); ctx.restore();
  ctx.restore();
}
// ── Say This Instead: the old line on a small paper strip; a red felt strip crosses it out as the card folds in.
function drawInstead(t) {
  const c = insteadAt(t);
  if (!c) return;
  const ins = c.instead, lt = t - ins.s, out = c.e < 1e8 ? seg(t, c.e - 0.3, c.e) : 0, open = t >= c.s;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const k = eob(seg(lt, 0, 0.45)), y = open ? lerp(560, 330, eio(seg(t, c.s, c.s + 0.6))) : 560;
  ctx.translate(540, lerp(y - 300, y, k) - out * out * 600); ctx.rotate(0.02);
  ctx.globalAlpha = (open ? lerp(1, 0.75, seg(t, c.s, c.s + 0.6)) : 1) * clamp(k * 2);
  ctx.font = F(62); const tw = ctx.measureText(ins.text).width + 3 * ins.text.length, fit = Math.min(1, 800 / tw), hw = (tw * fit) / 2 + 60;
  const kick = 'INSTEAD OF';
  sheet(cutCard(hw, 82, 51), shade(P.card, -0.04), { z: 0.85, seed: 7450, grain: 0.6, tex: 'paper' });
  ctx.fillStyle = P.text; ctx.textBaseline = 'middle'; ctx.font = F(30); ctx.globalAlpha *= 0.75; spaced(kick, 0, -44, 5, 'center'); ctx.globalAlpha /= 0.75;
  ctx.save(); ctx.scale(fit, fit); ctx.font = F(62); spaced(ins.text, 0, 18, 3, 'center'); ctx.restore();
  // the cross-out: a torn red felt strip sweeps across
  const xk = eio(seg(t, c.s - 0.35, c.s + 0.1));
  if (xk > 0) { const L = (hw * 2 + 20) * xk; sheet(closedSmooth([[-hw - 10, 14], [-hw - 10 + L, 4], [-hw - 10 + L, 22], [-hw - 10, 30]]), BRAND.red, { z: 0.9, seed: 7451, rim: 0.4, shadowScale: 0.4 }); }
  ctx.restore();
}
