// Soft Paper Cut captions: word-synced chunks on a cream felt tag pinned to the wall.
// One highlight word per chunk, in the palette's deep accent, sitting on a small cut-paper underline.
import { ctx, clamp, lerp, seg, eob, rnd, TAU } from './lib.js';
import { T, lineWords } from './timing.js';
import { P, sheet, closedSmooth, circlePath } from './paper.js';

export const CAPLOOK = { font: "700 70px 'Fraunces', serif", y: 1470, maxW: 960, family: 'Fraunces' };

// 2026-12-06 (owner: change the font every 5 reels so Instagram does not see repeats): script.json "caption_font" = any font
// family the render PC has (Fraunces is bundled; Windows fonts work by name). Used by the caption, hook card, banner and cards.
// Tested rotation: Fraunces, Georgia, Segoe Print, Constantia, Bookman Old Style, Candara.
export function setCaptionFont(script) {
  const fam = script.caption_font || 'Fraunces', size = +(script.caption_size || 70);
  CAPLOOK.family = fam; CAPLOOK.font = `700 ${size}px '${fam}', serif`;
}
const F = (px) => `700 ${px}px '${CAPLOOK.family}', serif`;

let caps = [];

function autoChunks(text) {
  const ws = text.toUpperCase().split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) {
    const n = ws.length - i === 4 ? 2 : Math.min(3, ws.length - i);
    out.push(ws.slice(i, i + n));
    i += n;
  }
  return out.map((c) => {
    const k = c.reduce((b, w, j) => (w.replace(/[^A-Z]/g, '').length > c[b].replace(/[^A-Z]/g, '').length ? j : b), 0);
    return c.map((w, j) => (j === k ? '*' + w : w)).join(' ');
  });
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i);
    if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      const first = nm(c.split(/\s+/)[0]);
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      acc += counts[j];
      from = idx;
      caps.push({
        line: i,
        s: caps.length ? ws[idx].s - 0.05 : 0,   // the first caption is on screen from frame 0 (the hook must read at once)
        // each word knows when it is spoken: words light up as the voice reaches them (karaoke), the key word gets its underline then
        words: c.split(/\s+/).map((w, m) => ({ txt: w.replace('*', ''), hi: w.startsWith('*'), t: ws[Math.min(ws.length - 1, idx + m)].s }))
      });
    });
  });

  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur;
  });
  return caps;
}

export const captionList = () => caps;
/** qa (2026-11-26): how many separate pieces of text are on screen at t from this module (caption, chapter note, hook card). */
export function textItemsAt(t) {
  return (caps.some((c) => t >= c.s && t < c.e) ? 1 : 0) + (chapters.some((c) => t >= c.s && t < c.e) ? 1 : 0) + (hook && t < hook.until ? 1 : 0);
}

/** Draw the caption active at t. capY overrides the band position for a shot (keep within y 1250-1550). */
export function drawCaption(t, capY = null) {
  const c = caps.find((c) => t >= c.s && t < c.e);
  if (!c) return;
  const lt = t - c.s;
  const k = eob(seg(lt, 0, 0.26));
  const sc = lerp(0.82, 1, k), rise = lerp(26, 0, k), rot = lerp(-0.035, (rnd(c.s * 10) - 0.5) * 0.02, k);
  ctx.save();
  ctx.translate(540, (capY ?? CAPLOOK.y) + rise); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = CAPLOOK.font; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const sp = 28, ws = c.words.map((w) => ctx.measureText(w.txt).width);
  const tw = ws.reduce((a, b) => a + b, 0) + sp * (c.words.length - 1);
  const fit = Math.min(1, (CAPLOOK.maxW - 110) / tw); ctx.scale(fit, fit);
  const hw = tw / 2 + 52, hh = 62;
  // the tag: a soft-cornered felt card with a slightly wobbly hand-cut edge
  const pts = [];
  const N = 22;
  for (let i = 0; i < N; i++) {
    const u = i / N, side = Math.floor(u * 4), f = (u * 4) % 1, j = (rnd(i * 3.7 + c.s) - 0.5) * 4;
    const P4 = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], a = P4[side], b = P4[(side + 1) % 4];
    pts.push([lerp(a[0], b[0], f) + j, lerp(a[1], b[1], f) + j]);
  }
  sheet(closedSmooth(pts), P.card, { z: 0.85, seed: Math.round(c.s * 100), grain: 0.55, tex: 'paper' });
  let x = -tw / 2;
  c.words.forEach((w, i) => {
    const said = t >= w.t - 0.04 || i === 0;
    if (w.hi && said) {   // the underline is cut in as the word is spoken
      const g = eob(seg(t, w.t - 0.04, w.t + 0.24)), uw = (ws[i] + 8) * g;
      const u = new Path2D(); const y0 = 30;
      u.moveTo(x - 4, y0); u.lineTo(x - 4 + uw, y0 - 3); u.lineTo(x - 6 + uw, y0 + 9); u.lineTo(x - 2, y0 + 11); u.closePath();
      if (uw > 6) sheet(u, P.blush, { z: 0.3, seed: 77 + i, rim: 0.6, grain: 0.4, shadowScale: 0.3 });
    }
    ctx.save();
    if (w.hi && said) { const pop = 1 + 0.05 * Math.sin(Math.PI * seg(t, w.t - 0.04, w.t + 0.3)); ctx.translate(x + ws[i] / 2, 4); ctx.scale(pop, pop); ctx.translate(-x - ws[i] / 2, -4); }
    // 2026-11-26 (fundamentals: legibility): every word of the chunk is solid from the start; the voice is marked by the
    // underline + accent colour on the key word, never by greying out the words still to come (grey on cream failed the squint test)
    ctx.globalAlpha = 1;
    ctx.fillStyle = w.hi && said ? P.textHi : P.text;
    ctx.fillText(w.txt, x, 4);
    ctx.restore();
    x += ws[i] + sp;
  });
  ctx.restore();
}

// ── chapter note: a small handwritten note pinned at the top that names where we are in the argument ("so you learned…").
// It stays while consecutive shots share the same "chapter" text and only slides in when the text changes.
let chapters = [];
// 2026-11-26 (fundamentals: max 2 text items per frame): the chapter note is OFF unless scenes.json says "chapter_tags": true.
// "chapter" stays useful as a planning label (the director still reads it); it is just not drawn.
export function setChapters(list) { chapters = list || []; }
export const chapterList = () => chapters;
export function drawChapter(t) {
  const c = chapters.find((c) => t >= c.s && t < c.e);
  if (!c) return;
  const k = eob(seg(t - c.s, 0, 0.45)), out = seg(t, c.e - 0.3, c.e), y = lerp(-140, 200, k) - out * out * 340;
  ctx.save();
  ctx.font = "400 60px 'Instrument Serif', serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.min(900, ctx.measureText(c.text).width + 110), h = 104;
  ctx.translate(540, y); ctx.rotate(-0.018 + Math.sin(t * 0.9) * 0.004);
  const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, 10);
  sheet(p, P.card, { z: 0.8, seed: 990, tex: 'paper', grain: 0.6 });
  sheet(circlePath(0, -h / 2 + 4, 10), P.blood, { z: 0.85, seed: 991, rim: 0.5 });
  ctx.fillStyle = P.text; ctx.fillText(c.text, 0, 6, w - 70);
  ctx.restore();
}

// ── hook card (2026-11-20): the reel's claim, big, on screen from frame 0. Half the viewers decide in the first seconds,
// and the karaoke caption shows only 1-3 words at a time. script.json: "hook_card": "YOU'RE NOT | STAYING FOR *THEM"
// ("|" = new line, one "*" word in the accent colour), "hook_card_t": seconds it stays (default 2.2).
let hook = null;
export function setHookCard(script) {
  hook = script.hook_card ? { lines: String(script.hook_card).split('|').map((s) => s.trim()).filter(Boolean), until: +(script.hook_card_t ?? 2.2) } : null;
}
export function drawHookCard(t) {
  if (!hook || t >= hook.until) return;
  const out = seg(t, hook.until - 0.35, hook.until), y = (banner ? 450 : 330) - out * out * 520;
  ctx.save();
  ctx.font = F(100); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const rows = hook.lines.map((l) => l.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })));
  const sp = 30, lh = 118;
  const widths = rows.map((r) => r.reduce((a, w) => a + ctx.measureText(w.txt).width, 0) + sp * (r.length - 1));
  const tw = Math.max(...widths), fit = Math.min(1, 860 / tw);
  ctx.translate(540, y); ctx.rotate(-0.022 + Math.sin(t * 1.1) * 0.004); ctx.scale(fit * (1 + 0.012 * Math.sin(t * 2.2)), fit * (1 + 0.012 * Math.sin(t * 2.2)));
  const hw = tw / 2 + 70, hh = (rows.length * lh) / 2 + 46, pts = [], N = 26;
  for (let i = 0; i < N; i++) {
    const u = i / N, side = Math.floor(u * 4), f = (u * 4) % 1, j = (rnd(i * 5.3) - 0.5) * 6;
    const P4 = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], a = P4[side], b = P4[(side + 1) % 4];
    pts.push([lerp(a[0], b[0], f) + j, lerp(a[1], b[1], f) + j]);
  }
  sheet(closedSmooth(pts), P.card, { z: 0.9, seed: 4242, grain: 0.55, tex: 'paper' });
  sheet(circlePath(0, -hh + 12, 13), P.blood, { z: 0.95, seed: 4243, rim: 0.5 });
  rows.forEach((r, ri) => {
    let x = -widths[ri] / 2; const yy = (ri - (rows.length - 1) / 2) * lh + 6;
    r.forEach((w) => {
      const ww = ctx.measureText(w.txt).width;
      if (w.hi) sheet(closedSmooth([[x - 6, yy + 40], [x + ww + 6, yy + 36], [x + ww + 4, yy + 52], [x - 4, yy + 54]]), P.textHi, { z: 0.92, seed: 4250 + ri, rim: 0, shadowScale: 0.3 });
      ctx.fillStyle = w.hi ? P.textHi : P.text; ctx.fillText(w.txt, x, yy);
      x += ww + sp;
    });
  });
  ctx.restore();
}

// ── Type B (2026-12-06, owner): "READ THE CAPTION ↓" banner at the top for the whole reel, and an ending of 4 numbered
// face-down cards (the 4 tactics are in the caption; the reel never shows them). script.json:
//   "banner": "READ THE CAPTION"   (drawn with a bouncing down arrow, below Instagram's top bar)
//   "cards_at": 9                  (line index: the cards are dealt as that line starts and stay to the end)
let banner = null, cards = null;
export function setTypeB(script) {
  banner = script.banner ? String(script.banner) : null;
  const ci = script.cards_at;
  cards = ci != null && T.lines[ci] ? { s: Math.max(0, T.lines[ci].start - 0.25) } : null;
}
export const cardsInfo = () => cards;
export function drawBanner(t) {
  if (!banner) return;
  ctx.save();
  ctx.font = F(60); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const tw = Math.min(ctx.measureText(banner).width, 700), aw = 44, gap = 24, w = tw + aw + gap + 100, h = 118;
  const pulse = 1 + 0.018 * Math.sin(t * 3.1);
  ctx.translate(540, 232); ctx.rotate(-0.012 + Math.sin(t * 0.8) * 0.003); ctx.scale(pulse, pulse);
  const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, 52);
  sheet(p, P.blood, { z: 0.9, seed: 7001, grain: 0.45, rim: 0.6 });
  ctx.fillStyle = P.card; ctx.fillText(banner, -w / 2 + 50, 4, 700);
  // the arrow: a small cut-paper down arrow that bounces toward the caption
  const ax = -w / 2 + 48 + tw + gap + aw / 2, ay = 4 + Math.abs(Math.sin(t * 3.4)) * 9;
  const a = new Path2D();
  a.moveTo(ax - 8, ay - 24); a.lineTo(ax + 8, ay - 24); a.lineTo(ax + 8, ay); a.lineTo(ax + 20, ay); a.lineTo(ax, ay + 24); a.lineTo(ax - 20, ay); a.lineTo(ax - 8, ay); a.closePath();
  sheet(a, P.card, { z: 0.95, seed: 7002, rim: 0.4, shadowScale: 0.3 });
  ctx.restore();
}
export function drawCards(t) {
  if (!cards || t < cards.s) return;
  const lt = t - cards.s;
  ctx.save();
  ctx.globalAlpha = 0.62 * eob(seg(lt, 0, 0.6)); ctx.fillStyle = P.wallDeep; ctx.fillRect(0, 0, 1080, 1920); ctx.globalAlpha = 1;
  const cw = 330, chh = 440, pos = [[305, 680], [775, 680], [305, 1160], [775, 1160]];
  pos.forEach(([x, y], k) => {
    const d = eob(seg(lt, 0.15 + k * 0.22, 0.75 + k * 0.22));
    if (d <= 0) return;
    // the tease: one card at a time lifts a little, as if it is about to turn
    const tease = Math.max(0, Math.sin((lt - 1.6 - k * 0.9) * (Math.PI / 1.8))) * (lt > 1.6 ? 1 : 0);
    const rot = (rnd(k * 9.1) - 0.5) * 0.09 + (1 - d) * (k % 2 ? 0.5 : -0.5) + Math.sin(t * 0.9 + k) * 0.006;
    ctx.save();
    ctx.translate(lerp(540, x, d), lerp(2300, y, d) - tease * 26 + Math.sin(t * 1.2 + k * 1.7) * 4);
    ctx.rotate(rot); ctx.scale(1 + tease * 0.03, 1 + tease * 0.03);
    const c = new Path2D(); c.roundRect(-cw / 2, -chh / 2, cw, chh, 26);
    sheet(c, P.blood, { z: 0.9 + tease * 0.05, seed: 7100 + k, grain: 0.55, tex: 'felt', rim: 0.6 });
    const inner = new Path2D(); inner.roundRect(-cw / 2 + 22, -chh / 2 + 22, cw - 44, chh - 44, 16);
    ctx.save(); ctx.strokeStyle = P.card; ctx.globalAlpha = 0.55; ctx.lineWidth = 5; ctx.setLineDash([16, 12]); ctx.stroke(inner); ctx.restore();
    sheet(circlePath(0, 0, 92), P.card, { z: 0.93, seed: 7110 + k, grain: 0.5, tex: 'paper', shadowScale: 0.4 });
    ctx.font = F(120); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = P.blood;
    ctx.fillText(String(k + 1), 0, 8);
    ctx.restore();
  });
  ctx.restore();
}
