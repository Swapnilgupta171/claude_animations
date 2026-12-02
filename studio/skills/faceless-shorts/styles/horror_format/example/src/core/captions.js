// Captions for Horror Format:
// Centered text, short clauses (2-4 words), sentence case, #F07070 on an ink box (#070405)
// with a 1px #3D1015 border and 12px rounded corners. Highlight word in #F23B3B.
import { ctx, C, clamp, lerp, seg, eo, rr } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAPLOOK = {
  font: '800 56px Inter',
  y: 1560,
  maxW: 860,
  fg: C.caption,
  hi: C.emergency,
  boxFill: 'rgba(7, 4, 5, 0.92)',
  boxBorder: C.dark,
};

let caps = [];

function autoChunks(text) {
  const ws = text.split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) {
    const n = ws.length - i === 4 ? 2 : Math.min(3, ws.length - i);
    out.push(ws.slice(i, i + n));
    i += n;
  }
  return out.map((c) => {
    // choose longest word for highlight
    const k = c.reduce((b, w, j) => (w.replace(/[^a-zA-Z]/g, '').length > c[b].replace(/[^a-zA-Z]/g, '').length ? j : b), 0);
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
      acc += counts[j]; from = idx;
      caps.push({
        line: i,
        s: ws[idx].s - 0.05,
        words: c.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') }))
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

/** Draw one caption box centered at (x, y) */
export function drawCaptionBox(words, x, y, alpha = 1) {
  if (alpha <= 0 || !words || !words.length) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = CAPLOOK.font;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const sp = 16;
  const ws = words.map((w) => ctx.measureText(w.txt).width);
  const tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const padX = 36, padY = 22;
  const boxW = tw + padX * 2, boxH = 56 + padY * 2;

  // Render ink box with dark border
  ctx.save();
  ctx.translate(x, y);
  rr(-boxW / 2, -boxH / 2, boxW, boxH, 12);
  ctx.fillStyle = CAPLOOK.boxFill;
  ctx.fill();
  ctx.strokeStyle = CAPLOOK.boxBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Render words
  let cx = -tw / 2;
  words.forEach((w, i) => {
    ctx.fillStyle = w.hi ? CAPLOOK.hi : CAPLOOK.fg;
    ctx.fillText(w.txt, cx, 2);
    cx += ws[i] + sp;
  });
  ctx.restore();
  ctx.restore();
}

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e);
  if (!c) return;
  const lt = t - c.s;
  const rem = c.e - t;
  // fade in 0.15s, fade out 0.15s
  const alpha = Math.min(eo(seg(lt, 0, 0.15)), eo(seg(rem, 0, 0.15)));
  drawCaptionBox(c.words, 540, CAPLOOK.y, alpha);
}

