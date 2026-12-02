// SYMBOLS: felt metaphor props that BUILD on a spoken word: a battery that drains bar by bar, a gold ring stitched around
// someone, a name tag that gets crossed out, a seed that grows into a flower. They work in every scene.
// Why: viral explainer reels hold attention because the MEANING changes every ~2 s while the camera stays calm
// (see studio/REFERENCE-REELS.md). Beats change a scene; symbols add a new idea on top of any scene.
//
// In scenes.json a shot lists them under "symbols":
//   { "show": "battery", "on": "drained", "at": "me", "to": 0.15 }   the first entry for a show+at: it appears and builds
//   { "show": "battery", "on": "rest",    "at": "me", "to": 1 }      the same show+at again: an update (it refills, bar by bar)
// at = a cast slot (the symbol places itself around that person), a scene point, or an area (AREAS below). Default "me".
// To add a symbol: add it to SYMBOLS (doc, place, build seconds, cue, updates, draw), then run node tools/catalog.mjs.
import { ctx, W, H, TAU, clamp, lerp, rnd, eo, eio, eobs as eob, QA } from './core/lib.js';   // 2026-11-26: symbols pop with the soft ~4 % overshoot
import { P, sheet, closedSmooth, softSpot, mix, shade, circlePath, ribbon } from './core/paper.js';
import { leaf } from './core/kit.js';
import { thread } from './core/intuition.js';

/** Free areas of the SCREEN a symbol can sit in instead of on a person (symbols are drawn on the screen, over the camera,
 *  so they keep a readable size and never leave the frame; on a person they follow that person's place on screen). */
export const AREAS = { top: [540, 480], left: [290, 820], right: [790, 820], center: [540, 820], low: [540, 1240] };
/** Fields an update entry may change. */
export const UPDATE_FIELDS = ['to', 'label', 'cross', 'gone', 'tick', 'cut', 'mend'];

const GOLD = () => mix(P.cream, '#F2B544', 0.62);
const SAND = () => mix(P.cream, '#E2A85A', 0.55);
const FONT = (px) => `700 ${px}px 'Fraunces', serif`;
function textW(s, px) { ctx.save(); ctx.font = FONT(px); const w = ctx.measureText(s).width; ctx.restore(); return w; }
/** A bubble label that is too wide for one line breaks at the space nearest its middle (2026-11-29: long labels were squeezed thin). */
function bubbleLines(s, px) {
  if (textW(s, px) <= 620 - px * 1.8 || !s.includes(' ')) return [s];
  const mid = s.length / 2; let best = -1;
  for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return [s.slice(0, best), s.slice(best + 1)];
}
function bubbleBox(s, px) { const L = bubbleLines(s, px); return [Math.min(720, Math.max(...L.map((l) => textW(l, px))) + px * 1.8), px * (L.length > 1 ? 3.5 : 2.3), L]; }
function text(s, x, y, px, color, maxW, align = 'center') {
  ctx.save(); ctx.font = FONT(px); ctx.textAlign = align; ctx.textBaseline = 'middle';
  const w = ctx.measureText(s).width, k = Math.min(1, maxW / Math.max(1, w));
  ctx.translate(x, y); ctx.scale(k, 1); ctx.fillStyle = color; ctx.fillText(s, 0, px * 0.06); ctx.restore();
}
const poly = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
const rrect = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
/** A stitched red X drawn on in two strokes (k 0..1). */
function stitchX(cx, cy, w, h, k, seed = 900) {
  const strokes = [[[cx - w / 2, cy - h / 2], [cx + w / 2, cy + h / 2]], [[cx + w / 2, cy - h / 2], [cx - w / 2, cy + h / 2]]];
  strokes.forEach(([a, b], i) => {
    const u = eo(clamp(k * 2 - i)); if (u < 0.02) return;
    const pts = []; for (let j = 0; j <= 8; j++) { const v = (j / 8) * u; pts.push([lerp(a[0], b[0], v) + Math.sin(j * 1.7 + i) * 3, lerp(a[1], b[1], v)]); }
    sheet(ribbon(pts, (v) => 15 * (1 - Math.abs(v - 0.5) * 0.6)), P.blood, { z: 0.92, seed: seed + i, rim: 0.8, grain: 0.35, shadowScale: 0.45 });
  });
}
/** A gold check mark drawn on (k 0..1). */
function tickMark(x, y, s, k) {
  const pts = [[x - 0.5 * s, y], [x - 0.12 * s, y + 0.38 * s], [x + 0.6 * s, y - 0.5 * s]];
  const u = eo(clamp(k)), L1 = 0.4, out = [pts[0]];
  if (u < L1) out.push([lerp(pts[0][0], pts[1][0], u / L1), lerp(pts[0][1], pts[1][1], u / L1)]);
  else out.push(pts[1], [lerp(pts[1][0], pts[2][0], (u - L1) / (1 - L1)), lerp(pts[1][1], pts[2][1], (u - L1) / (1 - L1))]);
  sheet(ribbon(out, 0.2 * s), GOLD(), { z: 0.9, seed: 930, rim: 0.6, grain: 0.3, shadowScale: 0.4 });
}
function heartPath(x, y, s, side = 0, crack = 0) {   // side 0 = whole; -1 / 1 = one half with a jagged edge
  const p = new Path2D(), d = side * crack * 0.42 * s;
  if (!side) {
    p.moveTo(x, y + s * 0.9);
    p.bezierCurveTo(x - s * 1.25, y + s * 0.05, x - s * 0.9, y - s * 0.95, x, y - s * 0.38);
    p.bezierCurveTo(x + s * 0.9, y - s * 0.95, x + s * 1.25, y + s * 0.05, x, y + s * 0.9);
    p.closePath(); return p;
  }
  p.moveTo(x + d, y + s * 0.9);
  if (side < 0) p.bezierCurveTo(x - s * 1.25 + d, y + s * 0.05, x - s * 0.9 + d, y - s * 0.95, x + d, y - s * 0.38);
  else p.bezierCurveTo(x + s * 1.25 + d, y + s * 0.05, x + s * 0.9 + d, y - s * 0.95, x + d, y - s * 0.38);
  [[0.13, -0.12], [-0.1, 0.12], [0.11, 0.4], [-0.07, 0.64]].forEach(([dx, dy]) => p.lineTo(x + dx * s + d, y + dy * s));
  p.closePath(); return p;
}
function scissors(x, y, s, open, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  for (const side of [-1, 1]) {
    ctx.save(); ctx.rotate(side * open * 0.45);
    sheet(closedSmooth([[0, -6], [70, -9], [120, 0], [70, 8], [0, 6]]), mix(P.cream, P.coatLight, 0.25), { z: 0.93, seed: 940 + side, rim: 0.8, grain: 0.3 });
    const ring = new Path2D(); ring.arc(-44, side * 14, 24, 0, TAU); ring.arc(-44, side * 14, 12, 0, TAU, true);
    sheet(ring, P.blood, { z: 0.93, seed: 942 + side, rim: 0.8, grain: 0.4 });
    ctx.restore();
  }
  sheet(circlePath(0, 0, 6), P.eye, { z: 0.94, seed: 945, rim: 0 });
  ctx.restore();
}

// Places around a person. a = { x, y (face centre), cx, cy (chest), h (face scale, ~300 px in a close portrait), f (facing ±1) }.
// w, h = the symbol's box. Head geometry (people.js): the head top is ~0.52 h above the face centre, the nose ~0.3 h in front,
// and long hair falls BEHIND the head down to the shoulders (~1.2 h back): so "back" is a last resort and "above" comes first.
const PLACE = {
  above:      (a, w, h) => [a.x - 0.1 * a.h * a.f, a.y - 0.74 * a.h - h / 2],
  aboveFront: (a, w, h) => [a.x + a.f * (0.3 * a.h + w / 2), a.y - 0.62 * a.h - h / 2],
  aboveBack:  (a, w, h) => [a.x - a.f * (0.5 * a.h + w / 2), a.y - 0.66 * a.h - h / 2],
  front:      (a, w, h) => [a.x + a.f * (0.7 * a.h + w / 2), a.y - 0.4 * a.h],
  back:       (a, w, h) => [a.x - a.f * (1.3 * a.h + w / 2), a.y - 0.3 * a.h],
  speech:     (a, w, h) => [a.x + 0.4 * a.h * a.f, a.y - 0.7 * a.h - h / 2],
  chest:      (a) => [a.cx - 0.35 * a.h * a.f, a.cy + 0.5 * a.h],
  around:     (a) => [a.x - 0.15 * a.h * a.f, a.y + 0.8 * a.h],
  low:        (a, w, h) => [a.x + a.f * (0.85 * a.h + w / 2), a.y + 2.2 * a.h],
  lowBack:    (a, w, h) => [a.x - a.f * (1.25 * a.h + w / 2), a.y + 2.2 * a.h],
  // list cards (x = centre, y = centre of the FIRST card): above the head, or in a column on either side
  list:       (a, w, h) => [W / 2, Math.max(330 + 56, a.y - 0.74 * a.h - h + 56)],
  listLeft:   () => [310, 330 + 56],
  listRight:  () => [770, 330 + 56]
};
/** Where each symbol may go around a person, best first. The planner takes the first one that lands on empty wall. */
const CANDIDATES = {
  battery: ['above', 'aboveBack', 'aboveFront', 'front', 'back'], heart: ['above', 'aboveFront', 'aboveBack', 'front', 'back'],
  hourglass: ['above', 'aboveBack', 'aboveFront', 'back', 'front'], clock: ['above', 'aboveBack', 'aboveFront', 'back', 'front'],
  dots: ['above', 'aboveBack', 'aboveFront'], bubble: ['speech', 'aboveFront', 'above'], flower: ['low', 'lowBack'], card: ['list', 'listLeft', 'listRight']
};
/** The box a symbol takes, in U (its size unit): [w, h, dy], dy = how far the box centre sits below the symbol's point. */
function boxOf(sym, U) {
  const lab = String((sym.ev.find((e) => e.label) || {}).label || '').toUpperCase();
  switch (sym.type) {
    case 'battery': return [2.25, 1.1, 0];
    case 'heart': return [1.7, 1.3, 0];
    case 'hourglass': return [1.75, 2.8, 0];
    case 'clock': return [2.3, 1.9, 0];
    case 'dots': return [2.7, 2.1, 0];
    case 'flower': return [1.7, 3.3, -1.45];
    case 'bubble': { const q = Math.max(54, 0.44 * U), [bw, bh] = bubbleBox(lab, q); return [bw / U, bh / U + 0.5, 0.25]; }
    case 'card': return [600 / U, (sym.groupN * 134 - 22) / U, 0];
    case 'tag': {   // only the big hanging sign (on an area) is placed; a tag on a person stays pinned to their coat
      if (sym.anchor.slot) return null;
      const labs = sym.ev.filter((e) => e.label).map((e) => String(e.label).toUpperCase()), q = 76;
      return [Math.min(860, Math.max(...labs.map((l) => textW(l, q))) + q * 1.6) / U, (q * 2.1) / U, 0];
    }
    default: return null;   // ring, jar, spotlight, thread, tag: they belong around or on the person
  }
}
export const PLACES = Object.keys(PLACE);

/**
 * Every symbol: doc (for MAKE-A-VIDEO / catalog), place (default spot around a person), build (seconds to build),
 * cue [sound, gain], updates (fields a later entry may change), def (defaults), draw(x, y, U, st, t, a).
 * U = size unit in px (~100 near a close portrait). st = { k build 0..1, age s, lvl, label, prev, flip, cross, gone, tick, cut, mend }.
 * a = the person anchor (null when the symbol sits on a point or area).
 */
export const SYMBOLS = {
  battery: {
    doc: 'a felt battery beside the head. "to": charge 0-1 (default 0.2; red when low, gold when full). Update "to" and it drains or refills bar by bar (drained, exhausted, recharging, your energy)',
    place: 'above', build: 0.6, cue: ['tap', 0.45], updates: ['to', 'gone'], def: { to: 0.2 },
    draw(x, y, U, st, t) {
      const s = lerp(0.4, 1, eob(st.k)), w = 2.0 * U * s, h = 1.0 * U * s, lvl = clamp(st.lvl);
      if (lvl > 0.9) softSpot(x, y, 1.6 * U, GOLD(), 0.35 * (lvl - 0.9) * 10);
      sheet(rrect(x + w / 2 - 2, y - h * 0.22, 0.16 * U * s, h * 0.44, 5), P.cream, { z: 0.82, seed: 801 });
      sheet(rrect(x - w / 2, y - h / 2, w, h, 0.16 * U * s), P.cream, { z: 0.82, seed: 800 });
      sheet(rrect(x - w / 2 + 0.1 * U * s, y - h / 2 + 0.1 * U * s, w - 0.2 * U * s, h - 0.2 * U * s, 0.08 * U * s), shade(P.wallDeep, -0.15), { z: 0.83, seed: 802, rim: 0.6, shadowScale: 0.2 });
      const n = Math.round(lvl * 5), bw = (w - 0.32 * U * s) / 5, col = lvl <= 0.25 ? P.blood : lvl < 0.7 ? mix(P.blood, GOLD(), 0.6) : GOLD();
      const blink = lvl <= 0.25 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 3.2)) : 1;
      for (let i = 0; i < n; i++) sheet(rrect(x - w / 2 + 0.16 * U * s + i * bw + 3, y - h / 2 + 0.17 * U * s, bw - 6, h - 0.34 * U * s, 4), col, { z: 0.84, seed: 803 + i, rim: 0.5, grain: 0.3, shadowScale: 0.2, alpha: blink < 0.99 ? blink : undefined });
    }
  },
  ring: {
    doc: 'a gold stitched ring draws itself around the person, then glows (protecting your energy, a kind boundary, your own space)',
    place: 'around', build: 1.3, cue: ['chime', 0.45], updates: ['gone'], wide: true,
    draw(x, y, U, st, t, a) {
      // the ring stays centred on the person and shrinks (never below 0.8 h) so the whole ring fits in the frame
      x = clamp(x, 0.8 * (a ? a.h : 2 * U) + 30, W - 0.8 * (a ? a.h : 2 * U) - 30);
      const R = Math.max(a ? 0.8 * a.h : U, Math.min(a ? 1.45 * a.h : 2.6 * U, x - 30, W - x - 30, y - 250)) * (1 + 0.01 * Math.sin(t * 1.4)), k = eio(st.k) * (1 - eio(st.gone));
      if (k < 0.01) return;
      if (st.k >= 1) softSpot(x, y, R * 1.05, GOLD(), 0.18 * (1 - st.gone));
      const N = Math.max(3, Math.round(96 * k)), a0 = -Math.PI / 2, pts = [];
      for (let i = 0; i <= N; i++) { const an = a0 + (i / 96) * TAU; pts.push([x + Math.cos(an) * R, y + Math.sin(an) * R]); }
      sheet(ribbon(pts, 0.15 * U), GOLD(), { z: 0.88, seed: 810, rim: 0.8, grain: 0.35, shadowScale: 0.5 });
      for (let i = 2; i < N; i += 6) { const an = a0 + (i / 96) * TAU, c = Math.cos(an), n = Math.sin(an), r0 = R - 0.11 * U, r1 = R + 0.11 * U;
        sheet(ribbon([[x + c * r0, y + n * r0], [x + c * r1, y + n * r1]], 0.045 * U), P.cream, { z: 0.89, seed: 811 + i, rim: 0, grain: 0.2, shadowScale: 0.2 }); }
    }
  },
  jar: {
    doc: 'a glass jar lowers over the person (behind glass, detached, cut off from everyone). "gone" lifts it off',
    place: 'around', build: 0.9, cue: ['thud', 0.45], updates: ['gone'], goneUp: true, wide: true,
    draw(x, y, U, st, t, a) {
      const hw = Math.min(a ? 1.25 * a.h : 2.2 * U, W / 2 - 50); x = clamp(x, hw + 40, W - hw - 40); const top = a ? y - 1.75 * a.h : y - 2.4 * U, bot = a ? y + 1.5 * a.h : y + 2.6 * U;
      const dy = -(1 - eob(st.k)) * (bot + 200) - eio(st.gone) * (bot + 300);
      ctx.save(); ctx.translate(0, dy);
      const sh = top + hw * 0.55;
      const p = new Path2D();
      p.moveTo(x - hw, bot); p.lineTo(x - hw, sh); p.bezierCurveTo(x - hw, top - hw * 0.05, x + hw, top - hw * 0.05, x + hw, sh); p.lineTo(x + hw, bot);
      p.ellipse(x, bot, hw, hw * 0.12, 0, 0, Math.PI, false); p.closePath();
      sheet(p, P.cream, { z: 0.9, alpha: 0.2, noShadow: true });
      ctx.save(); ctx.strokeStyle = 'rgba(255,248,240,0.75)'; ctx.lineWidth = 5; ctx.stroke(p); ctx.restore();
      sheet(ribbon([[x - hw * 0.72, sh + 30], [x - hw * 0.74, bot - 80]], 0.14 * U), '#FFFFFF', { z: 0.9, alpha: 0.35, noShadow: true });
      sheet(ribbon([[x - hw * 0.5, top + hw * 0.18], [x - hw * 0.15, top + hw * 0.04]], 0.08 * U), '#FFFFFF', { z: 0.9, alpha: 0.45, noShadow: true });
      sheet(circlePath(x, top + 0.02 * U, 0.22 * U), P.cream, { z: 0.91, seed: 820 });
      const rim = new Path2D(); rim.ellipse(x, bot, hw, hw * 0.12, 0, 0, TAU);
      ctx.save(); ctx.strokeStyle = 'rgba(255,248,240,0.6)'; ctx.lineWidth = 6; ctx.stroke(rim); ctx.restore();
      ctx.restore();
    }
  },
  tag: {
    doc: 'a paper tag pinned on the person with "label" (what people call them: TOO SENSITIVE, THE STRONG ONE). "cross": true stitches a red X over it, "gone": true tears it off, a new "label" flips it over. At "top" (or another area) it is a big hanging sign',
    place: 'chest', build: 0.7, cue: ['tap', 0.45], updates: ['label', 'cross', 'gone'],
    draw(x, y, U, st, t, a) {
      const big = !a, px = big ? 76 * U / 135 : Math.max(52, 0.42 * U), lab = st.flip < 0.5 ? st.prev ?? st.label : st.label;
      const w = Math.min(big ? 860 * U / 135 : 560, Math.max(textW(st.label || '', px), textW(st.prev || '', px)) + px * (big ? 1.6 : 2.4)), h = px * (big ? 2.1 : 1.9);
      const sway = Math.sin(t * 1.5 + x) * 0.025, flipS = Math.abs(Math.cos(st.flip * Math.PI)) * 0.9 + 0.1;
      ctx.save();
      if (big) {
        const drop = (1 - eob(st.k)) * -(y + h + 200);
        ctx.translate(x, y + drop); ctx.rotate(sway * 0.6);
        for (const sx of [-w * 0.36, w * 0.36]) sheet(ribbon([[sx, -h / 2], [sx * 0.9, -y - 400]], 5), mix(P.cream, P.earth, 0.4), { z: 0.86, seed: 830, rim: 0, grain: 0.2, shadowScale: 0.4 });
        ctx.scale(1, flipS);
        sheet(rrect(-w / 2, -h / 2, w, h, 14), P.card, { z: 0.88, seed: 831, tex: 'paper', grain: 0.6 });
        const L = bubbleLines(String(lab || ''), px);
        L.forEach((l, i) => text(l, 0, (i - (L.length - 1) / 2) * px * 1.12, px, P.text, w - px));
        if (st.cross > 0) stitchX(0, 0, w * 0.8, h * 0.8, st.cross, 832);
      } else {
        const sw = (1 - eob(st.k)) * -0.9 + sway, sc = lerp(0.5, 1, eob(st.k));
        sheet(circlePath(x, y - h / 2 - 0.35 * U, 0.09 * U), P.blood, { z: 0.9, seed: 833, rim: 0.6 });
        ctx.translate(x, y - h / 2 - 0.35 * U); ctx.rotate(sw); ctx.scale(sc, sc * flipS);
        sheet(ribbon([[0, 0], [0, 0.36 * U]], 4), mix(P.cream, P.earth, 0.4), { z: 0.88, seed: 834, rim: 0, grain: 0.2, shadowScale: 0.3 });
        ctx.translate(0, 0.35 * U + h / 2);
        const c = h * 0.3;
        sheet(poly([[-w / 2 + c, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c]]), P.card, { z: 0.89, seed: 835, tex: 'paper', grain: 0.6 });
        sheet(circlePath(-w / 2 + c * 0.9, 0, h * 0.11), shade(P.card, -0.25), { z: 0.9, seed: 836, rim: 0, shadowScale: 0.2 });
        text(lab || '', c * 0.75, 0, px, P.text, w - c * 2.2);
        if (st.cross > 0) stitchX(c * 0.5, 0, w * 0.72, h * 0.85, st.cross, 837);
      }
      ctx.restore();
    }
  },
  bubble: {
    doc: 'a speech bubble with "label" (I\'M FINE, IT\'S NOTHING). "cross" / "gone" / a new "label" work like the tag',
    place: 'speech', build: 0.45, cue: ['tap', 0.45], updates: ['label', 'cross', 'gone'],
    draw(x, y, U, st, t, a) {
      const px = a ? Math.max(54, 0.44 * U) : 64, lab = st.flip < 0.5 ? st.prev ?? st.label : st.label;
      const [w, h] = bubbleBox(String(st.label || ''), px), L = bubbleLines(String(lab || ''), px), s = lerp(0.3, 1, eob(st.k)) * (Math.abs(Math.cos(st.flip * Math.PI)) * 0.85 + 0.15);
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      let tx = 0, ty = h / 2 + 0.5 * U;
      if (a) { const dx = a.x - x, dy = a.y - y, l = Math.hypot(dx, dy) || 1; tx = (dx / l) * (w * 0.35); ty = Math.max(h * 0.4, (dy / l) * h) + 0.45 * U; }
      sheet(poly([[tx * 0.3 - 0.22 * U, h * 0.3], [tx * 0.3 + 0.22 * U, h * 0.3], [tx, ty]]), P.card, { z: 0.88, seed: 840 });
      const pts = []; for (let i = 0; i < 20; i++) { const an = (i / 20) * TAU; pts.push([Math.cos(an) * w / 2 * (1 + (rnd(i + 3) - 0.5) * 0.03), Math.sin(an) * h / 2]); }
      sheet(closedSmooth(pts), P.card, { z: 0.89, seed: 841, tex: 'paper', grain: 0.6 });
      L.forEach((l, i) => text(l, 0, (i - (L.length - 1) / 2) * px * 1.12, px, P.text, w - px));
      if (st.cross > 0) stitchX(0, 0, w * 0.7, h * 0.8, st.cross, 842);
      ctx.restore();
    }
  },
  heart: {
    doc: 'a felt heart that beats. "to": 0 cracks it in two (hurt, heartbreak); then "mend": true pulls it back together with gold stitches (healing)',
    place: 'above', build: 0.5, cue: ['heartbeat', 0.5], updates: ['to', 'mend', 'gone'], def: { to: 1 },
    draw(x, y, U, st, t) {
      const crack = clamp(1 - st.lvl) * (1 - eio(st.mend)), beat = crack < 0.05 ? 1 + 0.06 * Math.max(0, Math.sin(t * TAU * 1.1)) ** 6 : 1;
      const s = 0.62 * U * lerp(0.3, 1, eob(st.k)) * beat;
      if (st.mend > 0) softSpot(x, y, 1.5 * U, GOLD(), 0.4 * eio(st.mend));
      if (crack < 0.02 && st.mend <= 0) { sheet(heartPath(x, y, s), P.blood, { z: 0.86, seed: 850 }); return; }
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(x, y + s * 0.9); ctx.rotate(side * crack * 0.22); ctx.translate(-x, -y - s * 0.9);
        sheet(heartPath(x, y, s, side, Math.max(crack, 0.04)), P.blood, { z: 0.86, seed: 851 + side });
        ctx.restore();
      }
      if (st.mend > 0) for (let i = 0; i < 3; i++) {
        const u = clamp(st.mend * 3 - i); if (u <= 0) continue;
        const yy = y - s * 0.1 + i * s * 0.33;
        sheet(ribbon([[x - s * 0.22 * u, yy - s * 0.08], [x + s * 0.22 * u, yy + s * 0.08]], 0.07 * U), GOLD(), { z: 0.88, seed: 855 + i, rim: 0.4, grain: 0.2, shadowScale: 0.3 });
      }
    }
  },
  flower: {
    doc: 'a seed drops and grows into a flower over about 2.5 s (healing, growth, survival, a new start)',
    place: 'low', build: 2.6, cue: ['chime', 0.4], updates: ['gone'],
    draw(x, y, U0, st, t) {
      const U = U0 * 1.3, drop = eo(clamp(st.age / 0.35)), g = eio(clamp((st.age - 0.35) / 2.1)), sway = Math.sin(t * 1.1) * 0.06 * g;
      sheet(closedSmooth([[x - 0.75 * U, y + 0.1 * U], [x - 0.3 * U, y - 0.22 * U], [x + 0.35 * U, y - 0.2 * U], [x + 0.75 * U, y + 0.1 * U], [x, y + 0.24 * U]]), P.earth, { z: 0.8, seed: 860 });
      if (g < 0.02) { sheet(circlePath(x, lerp(y - 2.2 * U, y - 0.2 * U, drop), 0.1 * U), shade(P.earth, -0.3), { z: 0.82, seed: 861 }); return; }
      const Hs = 1.9 * U * g, top = [x + Math.sin(sway) * Hs, y - 0.12 * U - Math.cos(sway) * Hs], pts = [];
      for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([lerp(x, top[0], u) + Math.sin(u * Math.PI) * 0.12 * U, lerp(y - 0.12 * U, top[1], u)]); }
      sheet(ribbon(pts, (u) => lerp(0.11, 0.06, u) * U), P.leaf[0], { z: 0.82, seed: 862, rim: 0.6 });
      const lg = clamp((g - 0.25) / 0.4);
      if (lg > 0) { leaf(pts[3][0], pts[3][1], -0.5, 0.8 * U * lg, 0.28 * U * lg, { z: 0.83, seed: 863, color: P.leaf[1] }); leaf(pts[5][0], pts[5][1], Math.PI + 0.5, 0.7 * U * lg, 0.25 * U * lg, { z: 0.83, seed: 864, color: P.leaf[1] }); }
      const b = eob(clamp((g - 0.62) / 0.38));
      if (b > 0.01) {
        softSpot(top[0], top[1], 1.2 * U * b, GOLD(), 0.3 * b);
        for (let i = 0; i < 6; i++) { const an = (i / 6) * TAU + t * 0.05; ctx.save(); ctx.translate(top[0], top[1]); ctx.rotate(an);
          sheet(closedSmooth([[0, 0], [0.22 * U * b, -0.18 * U * b], [0.5 * U * b, 0], [0.22 * U * b, 0.18 * U * b]]), i % 2 ? P.blush : shade(P.blush, 0.15), { z: 0.84, seed: 865 + i, rim: 0.6, grain: 0.4 }); ctx.restore(); }
        sheet(circlePath(top[0], top[1], 0.15 * U * b), GOLD(), { z: 0.85, seed: 872, rim: 0.6 });
      } else sheet(circlePath(top[0], top[1], 0.08 * U), P.leaf[1], { z: 0.83, seed: 873 });
    }
  },
  hourglass: {
    doc: 'an hourglass; its sand runs while the shot plays (time, waiting, years going by)',
    place: 'above', build: 0.5, cue: ['tap', 0.4], updates: ['gone'],
    draw(x, y, U, st, t) {
      const s = lerp(0.4, 1, eob(st.k)) * 1.3, hh = 1.0 * U * s, hw = 0.55 * U * s, dr = clamp(st.age / 5);
      const bulb = (sg) => closedSmooth([[x - hw * 0.9, y + sg * hh * 0.86], [x + hw * 0.9, y + sg * hh * 0.86], [x + hw * 0.75, y + sg * hh * 0.4], [x + 0.06 * U * s, y + sg * 0.03 * U], [x - 0.06 * U * s, y + sg * 0.03 * U], [x - hw * 0.75, y + sg * hh * 0.4]]);
      for (const sg of [-1, 1]) sheet(bulb(sg), P.cream, { z: 0.83, alpha: 0.35, noShadow: true });
      const tl = 1 - dr;
      if (tl > 0.02) sheet(poly([[x - hw * 0.7 * tl, y - hh * 0.75 * tl - 0.04 * U], [x + hw * 0.7 * tl, y - hh * 0.75 * tl - 0.04 * U], [x, y - 0.03 * U]]), SAND(), { z: 0.84, seed: 880, rim: 0.4, shadowScale: 0.2 });
      if (dr > 0.02) sheet(closedSmooth([[x - hw * 0.85, y + hh * 0.84], [x + hw * 0.85, y + hh * 0.84], [x + hw * 0.4 * dr, y + hh * (0.84 - 0.5 * dr)], [x, y + hh * (0.84 - 0.62 * dr)], [x - hw * 0.4 * dr, y + hh * (0.84 - 0.5 * dr)]]), SAND(), { z: 0.84, seed: 881, rim: 0.4, shadowScale: 0.2 });
      if (dr < 1) sheet(ribbon([[x, y], [x, y + hh * (0.84 - 0.62 * dr)]], 0.04 * U * s), SAND(), { z: 0.84, seed: 882, rim: 0, shadowScale: 0.2 });
      for (const sg of [-1, 1]) sheet(rrect(x - hw * 1.1, y + sg * hh - 0.09 * U * s, hw * 2.2, 0.18 * U * s, 0.06 * U * s), shade(P.earth, -0.2), { z: 0.85, seed: 883 + sg });
      for (const sx of [-1, 1]) sheet(ribbon([[x + sx * hw * 0.98, y - hh], [x + sx * hw * 0.98, y + hh]], 0.07 * U * s), shade(P.earth, -0.1), { z: 0.85, seed: 886 + sx, rim: 0.4 });
    }
  },
  clock: {
    doc: 'a clock whose hands race ("to": speed, default 1; an update "to": 0 stops it) (pressure, deadlines, time slipping)',
    place: 'above', build: 0.5, cue: ['tap', 0.4], updates: ['to', 'gone'], def: { to: 1 },
    draw(x, y, U, st, t) {
      const r = 0.85 * U * lerp(0.4, 1, eob(st.k)), sp = st.lvl;
      sheet(circlePath(x, y, r), P.cream, { z: 0.84, seed: 890 });
      for (let h = 0; h < 12; h++) { const an = h * Math.PI / 6, r0 = h % 3 ? 0.84 * r : 0.76 * r;
        sheet(ribbon([[x + Math.cos(an) * r0, y + Math.sin(an) * r0], [x + Math.cos(an) * 0.92 * r, y + Math.sin(an) * 0.92 * r]], h % 3 ? 0.03 * r : 0.06 * r), P.earth, { z: 0.85, seed: 891 + h, rim: 0, shadowScale: 0.2 }); }
      const m = -Math.PI / 2 + st.spin * 5.5, hr = -Math.PI / 2 + 0.7 + st.spin * 0.45;
      for (const [an, l, w] of [[m, 0.72, 0.07], [hr, 0.5, 0.11]]) sheet(ribbon([[x, y], [x + Math.cos(an) * l * r, y + Math.sin(an) * l * r]], w * r), P.eye, { z: 0.86, seed: 905, rim: 0, shadowScale: 0.3 });
      sheet(circlePath(x, y, 0.1 * r), P.blood, { z: 0.87, seed: 906, rim: 0 });
      if (sp > 0.5) for (const sg of [-1, 1]) sheet(ribbon([[x + sg * r * 1.1, y - r * 0.5], [x + sg * r * 1.3, y - r * 0.7]], 0.05 * r), P.cream, { z: 0.85, seed: 907 + sg, rim: 0, alpha: 0.5 + 0.5 * Math.abs(Math.sin(t * 9)) });
    }
  },
  dots: {
    doc: 'dots appear and join up one line at a time, then glow gold (noticing, connecting the dots, you just know)',
    place: 'above', build: 2.0, cue: ['chime', 0.4], updates: ['gone'],
    draw(x, y, U, st, t) {
      const N = 7, R = 1.25 * U, pts = [];
      for (let i = 0; i < N; i++) { const an = -Math.PI / 2 + (i / N) * TAU + (rnd(i * 3.1) - 0.5) * 0.6, r = R * (0.55 + rnd(i * 5.3) * 0.5); pts.push([x + Math.cos(an) * r, y + Math.sin(an) * r * 0.75]); }
      const order = [0, 2, 4, 6, 1, 3, 5, 0], k = st.k, glow = clamp((k - 0.85) / 0.15);
      if (glow > 0) softSpot(x, y, 1.6 * U, GOLD(), 0.4 * glow);
      const lk = clamp((k - 0.3) / 0.55) * (order.length - 1);
      for (let j = 0; j < order.length - 1; j++) {
        const u = clamp(lk - j); if (u <= 0) break;
        const a = pts[order[j]], b = pts[order[j + 1]];
        sheet(ribbon([a, [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]], 0.05 * U), mix(P.cream, GOLD(), glow), { z: 0.84, seed: 910 + j, rim: 0, grain: 0.2, shadowScale: 0.3 });
      }
      pts.forEach((p, i) => { const u = eob(clamp((k - (i / N) * 0.3) / 0.12)); if (u > 0.01) sheet(circlePath(p[0], p[1], 0.11 * U * u), mix(P.cream, GOLD(), glow), { z: 0.85, seed: 920 + i, rim: 0.6, grain: 0.3, shadowScale: 0.4 }); });
      if (glow > 0) sheet(circlePath(x, y, 0.16 * U * eob(glow)), GOLD(), { z: 0.86, seed: 928, rim: 0.6 });
    }
  },
  spotlight: {
    doc: 'a beam of light from above falls on the person and everything else dims (being seen, finally noticed, all eyes on you)',
    place: 'around', build: 0.6, cue: ['whoosh', 0.4], updates: ['gone'], fades: true, wide: true,
    draw(x, y, U, st, t, a) {
      const k = eio(st.k) * (1 - eio(st.gone)); if (k < 0.01) return;
      const bw = a ? 1.5 * a.h : 2.4 * U, gy = a ? y + 1.6 * a.h : y + 2.2 * U;
      const cone = new Path2D(); cone.moveTo(x - bw * 0.22, -400); cone.lineTo(x + bw * 0.22, -400); cone.lineTo(x + bw, gy); cone.ellipse(x, gy, bw, bw * 0.16, 0, 0, Math.PI, false); cone.closePath();
      ctx.save();
      const dim = new Path2D(); dim.rect(-400, -400, W + 800, H + 800); dim.addPath(cone);
      ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 0.5 * k; ctx.fill(dim, 'evenodd');
      const g = ctx.createLinearGradient(0, -400, 0, gy); g.addColorStop(0, 'rgba(255,246,228,0.32)'); g.addColorStop(1, 'rgba(255,246,228,0.08)');
      ctx.globalAlpha = k; ctx.fillStyle = g; ctx.fill(cone);
      ctx.restore();
      softSpot(x, gy, bw * 1.1, P.cream, 0.3 * k);
    }
  },
  card: {
    doc: 'a list card with "label". Several cards in one shot stack into a list, one per word (what helps, the signs). To change a card, repeat it with the SAME label plus "tick": true (a gold check) or "cross": true (struck through)',
    place: 'list', build: 0.5, cue: ['tap', 0.45], updates: ['tick', 'cross', 'gone'], wide: true,
    draw(x, y, U, st, t, a, sym) {
      const px = 50, w = Math.min(600, Math.max(420, textW(st.label || '', px) + 170)), h = 112, sc = sym.sc || 1, yy = y + sym.index * (h + 22) * sc;
      const drop = (1 - eob(st.k)) * -40, pop = lerp(0.55, 1, eob(st.k)), rot = (sym.index % 2 ? 0.02 : -0.018) + Math.sin(t * 1.2 + sym.index) * 0.004;
      ctx.save(); ctx.translate(x, yy + drop); ctx.rotate(rot); ctx.scale(pop * sc, pop * sc * (Math.abs(Math.cos(st.flip * Math.PI)) * 0.9 + 0.1));
      sheet(rrect(-w / 2, -h / 2, w, h, 16), P.card, { z: 0.87, seed: 940 + sym.index, tex: 'paper', grain: 0.6 });
      sheet(circlePath(0, -h / 2 + 10, 9), P.blood, { z: 0.89, seed: 948, rim: 0.5 });
      sheet(rrect(-w / 2 + 28, -24, 48, 48, 10), shade(P.card, -0.12), { z: 0.875, seed: 949, rim: 0.6, shadowScale: 0.2 });
      if (st.tick > 0) tickMark(-w / 2 + 52, 0, 56, st.tick);
      const lab = st.flip < 0.5 ? st.prev ?? st.label : st.label;
      text(lab || '', -w / 2 + 100, 0, px, P.text, w - 128, 'left');
      if (st.cross > 0) { const u = eo(st.cross); sheet(ribbon([[-w / 2 + 92, 2], [-w / 2 + 92 + (w - 118) * u, -2]], 10), P.blood, { z: 0.9, seed: 950, rim: 0.5, grain: 0.3, shadowScale: 0.3 }); }
      ctx.restore();
    }
  },
  thread: {
    doc: 'a thread from the person\'s chest out of the frame (a tie to someone, a group, a habit). "cut": true brings scissors that snip it, and it falls (cutting someone off, letting go)',
    place: 'chest', build: 0.9, cue: ['swish', 0.4], updates: ['cut', 'gone'],
    draw(x, y, U, st, t, a) {
      const A = a ? [a.cx, a.cy] : [x - 2.8 * U, y], B = a ? [a.f > 0 ? -120 : W + 120, a.cy - 0.7 * a.h] : [x + 2.8 * U, y - 0.4 * U];
      const M = [lerp(A[0], B[0], 0.5), lerp(A[1], B[1], 0.5) + 30], cut = st.cut;
      if (cut <= 0.35) {
        thread(A, B, t, { progress: eo(st.k), sag: 40, w: 0.05 * (a ? a.h : 100), z: 0.86, seed: 960 });
        if (cut > 0) scissors(lerp(M[0], B[0], 0.5) + (M[0] - lerp(M[0], B[0], 0.5)) * eo(cut / 0.35), M[1] - 10, (a ? a.h : 100) / 240, 1, Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI);
        return;
      }
      const u = clamp((cut - 0.35) / 0.65), fall = u * u * 900;
      thread(A, [lerp(M[0], A[0], eio(u) * 0.6), M[1] + 40 * u], t, { sag: 30 * (1 - u), w: 0.05 * (a ? a.h : 100), z: 0.86, seed: 961 });
      thread([M[0], M[1] + fall], [B[0], B[1] + fall * 0.6], t, { sag: 40 + 120 * u, w: 0.05 * (a ? a.h : 100), z: 0.86, seed: 962 });
      if (u < 0.6) scissors(M[0], M[1] - 10, (a ? a.h : 100) / 240, lerp(0.1, 0.8, u * 2), Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI);
    }
  }
};

/**
 * Turn a shot's "symbols" list into timed symbols. wordAt(word, nth) → seconds; isSlot(name) true for cast slots;
 * points = the scene's named points. Throws clear errors (lint.py catches most of them earlier).
 */
export function planSymbols(shot, wordAt, isSlot, points, tag) {
  const list = [], byKey = {};
  for (const e of shot.symbols || []) {
    const def = SYMBOLS[e.show];
    if (!def) throw new Error(`${tag}: symbol "${e.show}" unknown. Use one of: ${Object.keys(SYMBOLS).join(', ')}`);
    if (!e.on) throw new Error(`${tag}: symbol "${e.show}" needs "on": a word spoken in this shot`);
    const at = e.at || 'me', key = e.show === 'card' ? `card@${at}#${String(e.id || e.label || '').toUpperCase()}` : `${e.show}@${at}`;   // each card is its own item
    const t = wordAt(e.on, e.nth || 1) + (e.delay || 0) - 0.12;
    if (byKey[key]) { byKey[key].ev.push({ t, ...pick(e) }); continue; }
    let anchor;
    if (isSlot(at)) anchor = { slot: at };
    else if (points[at]) anchor = { p: points[at] };
    else if (AREAS[at]) anchor = { p: AREAS[at], area: true };
    else throw new Error(`${tag}: symbol "${e.show}" at "${at}": not a cast slot, scene point or area. Use a cast slot, one of the scene's points (${Object.keys(points).join(', ') || 'none'}) or an area (${Object.keys(AREAS).join(', ')})`);
    const sym = { type: e.show, def, at, anchor, place: e.place && PLACE[e.place] ? e.place : def.place, t0: t, ev: [{ t, ...(def.def || {}), ...pick(e) }], key };
    byKey[key] = sym; list.push(sym);
  }
  list.forEach((s) => s.ev.sort((a, b) => a.t - b.t));
  // list cards stack in the order they appear
  const groups = {};
  const cards = list.filter((s) => s.type === 'card').sort((a, b) => a.t0 - b.t0);
  cards.forEach((s) => { s.index = groups[s.at] = (groups[s.at] ?? -1) + 1; });
  cards.forEach((s) => { s.groupN = groups[s.at] + 1; s.lead = cards.find((o) => o.at === s.at && o.index === 0); });
  list.forEach((s) => { s.fixedPlace = !!s.place && s.place !== s.def.place; s.end = (s.ev.find((e) => e.gone) || { t: 1e9 }).t + 0.9; });
  return list;
}

/**
 * Find empty space for every symbol before the shot plays. busy(x0, y0, x1, y1) → 0..1 share of that box (frame
 * coordinates, no camera) already covered by the scene: people, windows, plants, furniture, the caption band, the chapter note.
 * still(slot) → the person's anchor without a camera. A symbol takes the first candidate place that lands on empty wall and
 * avoids other symbols on screen at the same time. A "place" given by hand is kept.
 */
export function arrangeSymbols(list, busy, still) {
  const taken = [];   // [box, from, to]
  const clash = (b, s) => {
    let o = 0;
    for (const [q, f, e] of taken) if (f < s.end && s.t0 < e) {
      const ix = Math.max(0, Math.min(b[2], q[2]) - Math.max(b[0], q[0])), iy = Math.max(0, Math.min(b[3], q[3]) - Math.max(b[1], q[1]));
      o = Math.max(o, (ix * iy) / ((b[2] - b[0]) * (b[3] - b[1])));
    }
    return o;
  };
  const edge = (b) => {
    const w = b[2] - b[0], h = b[3] - b[1], ix = Math.max(0, Math.min(b[2], W - 30) - Math.max(b[0], 30)), iy = Math.max(0, Math.min(b[3], 1385) - Math.max(b[1], 280));
    return 1 - (ix * iy) / (w * h);
  };
  for (const sym of list.slice().sort((a, b) => a.t0 - b.t0)) {
    if (sym.type === 'card' && sym.lead !== sym) continue;
    const a = sym.anchor.slot ? still(sym.anchor.slot) : null;
    if (sym.anchor.slot && !a) continue;
    const U = a ? clamp(a.h / 300, 0.95, 1.45) * 125 : 135, bx = boxOf(sym, U);
    if (!bx) continue;
    sym.rel = bx;
    const opts = [];
    // a symbol on an area may also shrink (to 70 %) when the scene leaves no empty wall there
    for (const ks of a || sym.type === 'card' ? [1] : [1, 0.7]) {
      const [bw, bh, bdy] = bx.map((v) => v * U * ks), pen = (1 - ks) * 0.5;
      if (a) {
        const names = sym.fixedPlace ? [sym.place] : CANDIDATES[sym.type] || [sym.place];
        names.forEach((n, r) => { if (!PLACE[n]) return; const [x, y] = PLACE[n](a, bw, bh); opts.push({ place: n, off: [0, 0], x, y, rank: r * 0.07, bw, bh, bdy, ks }); });
      } else {
        const [px, py] = sym.anchor.p, c0 = sym.type === 'card' ? -300 + 56 : 0;
        [[0, 0], [0, -90], [0, 90], [-150, 0], [150, 0], [-150, -90], [150, -90], [0, -170], [0, 170], [-150, 90], [150, 90]].forEach(([dx, dy]) =>
          opts.push({ place: sym.place, off: [dx, dy], x: px + dx, y: py + dy + c0, rank: Math.hypot(dx, dy) / 900 + pen, bw, bh, bdy, ks }));
      }
    }
    let best = null;
    for (const o of opts) {
      const { bw, bh, bdy } = o, cy = sym.type === 'card' ? o.y - 56 + bh / 2 : o.y + bdy;
      const b = [o.x - bw / 2, cy - bh / 2, o.x + bw / 2, cy + bh / 2];
      o.busy = busy(...b); o.box = b; o.score = o.busy + 1.5 * edge(b) + clash(b, sym) + o.rank;
      if (!best || o.score < best.score) best = o;
    }
    if (!best) continue;
    sym.place = best.place; sym.off = best.off; sym.score = +best.score.toFixed(2); sym.busy = best.busy; sym.ks = best.ks;
    taken.push([best.box, sym.t0, sym.end]);
  }
  for (const c of list) if (c.type === 'card' && c.lead && c.lead !== c) { c.place = c.lead.place; c.off = c.lead.off; c.rel = c.lead.rel; c.busy = c.lead.busy; }
}
function pick(e) { const o = {}; for (const k of UPDATE_FIELDS) if (e[k] != null) o[k] = e[k]; if (e.sound != null) o.sound = e.sound; return o; }

/** The state of one symbol at time t (null before it appears or after it is gone). */
/** 2026-11-26 (collage look, optional): scenes.json "hand_hold": 6 or 9 builds symbols in held steps (stop-motion), one element at a time. */
export const HOLD = { frames: 0 };
function stateAt(sym, t) {
  const age = t - sym.t0;
  if (age < 0) return null;
  const ka = HOLD.frames > 1 ? Math.floor(age * 30 / HOLD.frames) * HOLD.frames / 30 : age;   // held steps only while it builds
  const st = { age, k: clamp(ka / sym.def.build), lvl: 1, label: '', prev: null, flip: 1, cross: 0, gone: 0, tick: 0, cut: 0, mend: 0, spin: 0 };
  sym.ev.forEach((e, i) => {
    if (t < e.t) return;
    const u = t - e.t;
    if (e.to != null) {
      if (i === 0) st.lvl = e.to;
      else { const from = st.lvl; st.lvl = lerp(from, e.to, eio(clamp(u / 1.1))); }
    }
    if (e.label != null) { const L = String(e.label).toUpperCase(); if (i > 0 && L !== st.label) { st.prev = st.label; st.flip = clamp(u / 0.45); } st.label = L; }
    if (e.cross) st.cross = clamp(u / 0.55);
    if (e.gone) st.gone = clamp(u / 0.9);
    if (e.tick) st.tick = clamp(u / 0.45);
    if (e.cut) st.cut = clamp(u / 1.5);
    if (e.mend) st.mend = clamp(u / 1.1);
  });
  if (sym.type === 'clock') {   // the hands advance by the integral of the speed (so changing speed never jumps)
    let spin = 0, sp = 0, prevT = sym.t0;
    for (const e of sym.ev) { if (e.t > t) break; spin += sp * (e.t - prevT); prevT = e.t; if (e.to != null) sp = e.to; }
    st.spin = spin + sp * (t - prevT);
  }
  if (st.gone >= 1) return null;
  return st;
}

/**
 * Draw a shot's symbols in SCREEN coordinates (the caller resets the transform). anchorOf(slot) → the person's live anchor
 * on screen { x, y, cx, cy, h, f } or null; proj([x, y]) maps a scene point to the screen (for scene points).
 */
export function drawSymbols(list, t, anchorOf, proj) {
  for (const sym of list) {
    const st = stateAt(sym, t); if (!st) continue;
    let a = null, x, y, U;
    const card = sym.type === 'card';
    if (sym.anchor.slot) {
      a = anchorOf(sym.anchor.slot); if (!a) continue;
      U = clamp(a.h / 300, 0.95, 1.45) * 125;
      const r = sym.rel || [1, 1, 0];
      [x, y] = PLACE[sym.place](a, r[0] * U, r[1] * U);
    } else {
      [x, y] = sym.anchor.area ? sym.anchor.p : proj(sym.anchor.p); U = 135 * (sym.ks || 1);
      if (sym.off) { x += sym.off[0]; y += sym.off[1]; }
      if (card) y += -300 + 56;
    }
    sym.sc = 1;
    if (card) {   // a list above the head shrinks to the room that is really there (the camera may have moved in)
      const stackH = (sym.lead || sym).groupN * 134 - 22;
      if (a && sym.place === 'list') { sym.sc = clamp((a.y - 0.62 * a.h - 330) / stackH, 0.55, 1); y = 330 + 56 * sym.sc; }
      x = clamp(x, 40 + 300 * sym.sc, W - 40 - 300 * sym.sc); y = Math.max(330 + 56 * sym.sc, y);
    }
    else if (sym.rel) {   // keep the whole box inside the frame, below the chapter note and above the caption
      const hw = sym.rel[0] * U / 2, hh = sym.rel[1] * U / 2, dy = sym.rel[2] * U;
      x = clamp(x, 40 + hw, W - 40 - hw); y = clamp(y + dy, 285 + hh, 1385 - hh) - dy;
    } else { x = clamp(x, 170, W - 170); y = clamp(y, 300, 1330); }
    if (QA.symbols && sym.rel && !(card && sym.index)) {   // qa: where this symbol sits on screen (a card list reports the whole stack)
      const w = sym.rel[0] * U * sym.sc, h = sym.rel[1] * U * sym.sc, cy = card ? y - 56 * sym.sc + h / 2 : y + sym.rel[2] * U;
      QA.symbols.push({ type: sym.type, text: !!st.label, box: [x - w / 2, cy - h / 2, x + w / 2, cy + h / 2] });
    }
    if (sym.rel && sym.busy > 0.18 && !(card && sym.index)) {   // no empty wall here: a soft wall-coloured backing lifts the symbol off the busy scene
      const w = sym.rel[0] * U * sym.sc, h = sym.rel[1] * U * sym.sc, cy = card ? y - 56 * sym.sc + h / 2 : y + sym.rel[2] * U;
      softSpot(x, cy, Math.max(w, h) * 0.72, P.wall, 0.8 * clamp(st.k * 3) * (1 - st.gone));
    }
    ctx.save();
    if (st.gone > 0 && !sym.def.goneUp && !sym.def.fades && sym.type !== 'ring') {   // gone: the paper falls out of the frame
      const g = st.gone; ctx.translate(x, y); ctx.rotate(g * 0.6 * (rnd(sym.t0) > 0.5 ? 1 : -1)); ctx.translate(-x, -y + g * g * 1500);
    }
    try { sym.def.draw(x, y, U, st, t, a, sym); } finally { ctx.restore(); }
  }
}
