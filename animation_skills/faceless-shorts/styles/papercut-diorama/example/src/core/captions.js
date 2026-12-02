// Glowing Cut-Paper Strip Captions: Responsive word-synced subtitles
import { ctx, clamp, lerp, seg, eob, rnd, TAU } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAPLOOK = {
  font: "700 72px 'Fraunces', serif",
  y: 1545,
  maxW: 940,
  // Deep indigo cut-paper strip (matches paper-lantern shadow-box palette)
  cardFill: '#0d1326',
  // Warm amber foil top-rim (the backlight bleeding through)
  paperEdge: 'rgba(255, 184, 98, 0.80)',
  // Off-white text — warm paper fibre tone
  textDefault: '#E8DCC8',
  // Amber highlight word — same as the chest lantern glow
  textHighlight: '#FFD285',
  amberGlow: '#FFB862'
};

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

/** Draw caption formatted as a glowing cut-paper strip */
export function drawCaption(t, capYOverride = null) {
  const c = caps.find((c) => t >= c.s && t < c.e);
  if (!c) return;

  const lt = t - c.s;
  // Dynamic physical spring entrance
  const sc = lt < 0.22 ? lerp(0.65, 1, eob(seg(lt, 0, 0.22))) : 1;
  const rise = lt < 0.22 ? lerp(35, 0, eob(seg(lt, 0, 0.22))) : 0;

  const y = capYOverride != null ? capYOverride : CAPLOOK.y;
  renderPaperCaptionStrip(c.words, 540, y + rise, sc);
}

function renderPaperCaptionStrip(words, x, y, sc = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  ctx.font = CAPLOOK.font;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const sp = 26;
  const ws = words.map((w) => ctx.measureText(w.txt).width);
  const tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const padX = 72;
  const padY = 36;
  const minW = 520;
  const bannerW = Math.max(tw + padX * 2, minW);
  const hw = bannerW / 2;
  const hh = 44 + padY;

  // Fit to screen width if text exceeds safe area
  const fit = Math.min(1, CAPLOOK.maxW / (bannerW + 60));
  ctx.scale(fit, fit);

  // 1. Warm amber backlight glow emanating from behind the paper strip
  ctx.save();
  ctx.shadowColor = 'rgba(255, 184, 98, 0.55)';
  ctx.shadowBlur = 35;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = 'rgba(255, 184, 98, 0.15)';
  ctx.beginPath();
  ctx.roundRect(-hw - 10, -hh - 8, (hw + 10) * 2, (hh + 8) * 2, 16);
  ctx.fill();
  ctx.restore();

  // 2. Physical drop shadow from cut cardstock layer
  ctx.save();
  ctx.shadowColor = 'rgba(2, 4, 10, 0.85)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 14;

  // 3. Cut-paper banner with swallowtail ends (燕尾) and deckled sawtooth edges
  ctx.beginPath();
  const step = 20;
  // Top edge
  ctx.moveTo(-hw, -hh);
  for (let px = -hw; px <= hw; px += step) {
    ctx.lineTo(px, -hh + (rnd(px + 43) - 0.5) * 3);
  }
  // Right swallowtail notch
  ctx.lineTo(hw + 26, 0);
  ctx.lineTo(hw, hh);
  // Bottom edge
  for (let px = hw; px >= -hw; px -= step) {
    ctx.lineTo(px, hh + (rnd(px + 91) - 0.5) * 3);
  }
  // Left swallowtail notch
  ctx.lineTo(-hw - 26, 0);
  ctx.closePath();

  ctx.fillStyle = CAPLOOK.cardFill;
  ctx.fill();
  ctx.restore();

  // 4. Gold foil flecks on the card
  ctx.save();
  for (let k = 0; k < 24; k++) {
    const gx = -hw + 40 + rnd(k * 7.1) * (hw * 2 - 80);
    const gy = -hh + 15 + rnd(k * 3.3) * (hh * 2 - 30);
    ctx.fillStyle = `rgba(255, 210, 133, ${0.2 + rnd(k * 9.2) * 0.4})`;
    ctx.beginPath();
    ctx.arc(gx, gy, 1.2 + rnd(k * 4.1) * 2.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // 5. Subtle gold rim highlight along top edge
  ctx.save();
  ctx.strokeStyle = CAPLOOK.paperEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-hw, -hh + 2);
  for (let px = -hw; px <= hw; px += step) {
    ctx.lineTo(px, -hh + 2 + (rnd(px + 43) - 0.5) * 3);
  }
  ctx.stroke();
  ctx.restore();

  // 5. Render words (highlight word radiates amber heat)
  let curX = -tw / 2;
  words.forEach((w, i) => {
    if (w.hi) {
      // Radiant amber glow for highlight word
      ctx.save();
      ctx.shadowColor = CAPLOOK.amberGlow;
      ctx.shadowBlur = 24;
      ctx.fillStyle = CAPLOOK.textHighlight;
      ctx.fillText(w.txt, curX, 4);
      ctx.fillText(w.txt, curX, 4); // double pass for extra bloom
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = CAPLOOK.textDefault;
      ctx.fillText(w.txt, curX, 4);
      ctx.restore();
    }
    curX += ws[i] + sp;
  });

  ctx.restore();
}

