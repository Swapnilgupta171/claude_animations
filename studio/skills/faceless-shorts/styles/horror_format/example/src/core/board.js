// Style-sheet board (1920x1080) for Horror Format.
// Renders the style's look on one board matching refrence_style_horror.jpg.
import { setCtx, C } from './lib.js';

export const BW = 1920, BH = 1080;
let B = null;
const off = document.createElement('canvas');
off.width = 1080;
off.height = 1920;
const offCtx = off.getContext('2d');

export const board = {
  line: C.stark,
  head: C.emergency,
  accent: C.glow,
  font: 'Inter',
};

export function startBoard(canvas, {
  title = 'DIGITAL HORROR: VIDEO STYLE SHEET',
  author = 'MADE BY: R.E.D. SYSTEMS - 202X\nVERSION: 1.0',
  bg = C.ink,
  lineCol = C.stark,
  head = C.emergency,
  font = 'Inter'
} = {}) {
  B = canvas.getContext('2d');
  setCtx(B);
  B.fillStyle = bg;
  B.fillRect(0, 0, BW, BH);

  // Outer CCTV Monitor Border & Corner Brackets
  B.strokeStyle = lineCol;
  B.lineWidth = 2;
  B.strokeRect(10, 10, BW - 20, BH - 20);

  // Top Title
  B.font = `900 36px ${font}`;
  B.fillStyle = head;
  B.textBaseline = 'alphabetic';
  B.textAlign = 'left';
  B.letterSpacing = '3px';
  B.fillText(title, 24, 48);

  // Author & Version (top-right)
  B.font = '800 16px monospace';
  B.textAlign = 'right';
  B.fillStyle = C.ash;
  B.letterSpacing = '1px';
  const lines = author.split('\n');
  lines.forEach((l, i) => B.fillText(l, BW - 24, 34 + i * 20));
  B.letterSpacing = '0px';

  board.line = lineCol;
  board.head = head;
  board.font = font;
  return B;
}

/** Numbered panel with heading */
export function panel(x, y, w, h, n, label) {
  B.strokeStyle = board.line;
  B.lineWidth = 2;
  B.strokeRect(x + 0.5, y + 0.5, w, h);

  // Panel Header
  B.font = `900 24px ${board.font}`;
  B.fillStyle = board.head;
  B.textAlign = 'left';
  B.letterSpacing = '4px';
  B.fillText(`${n}. ${label}`, x + 16, y + 34);
  B.letterSpacing = '0px';

  // Divider
  B.strokeStyle = board.line;
  B.beginPath();
  B.moveTo(x + 16, y + 46);
  B.lineTo(x + w - 16, y + 46);
  B.stroke();

  return { x: x + 16, y: y + 56, w: w - 32, h: h - 70 };
}

/** Render a 9:16 frame inside a board frame */
export function frame(x, y, w, drawFn) {
  offCtx.setTransform(1, 0, 0, 1, 0, 0);
  offCtx.globalAlpha = 1;
  offCtx.clearRect(0, 0, 1080, 1920);
  setCtx(offCtx);
  offCtx.save();
  drawFn();
  offCtx.restore();
  setCtx(B);

  const h = (w * 16) / 9;
  B.drawImage(off, x, y, w, h);
  B.strokeStyle = board.line;
  B.lineWidth = 2;
  B.strokeRect(x, y, w, h);
  return h;
}

/** Draw a kit component at (cx, cy) */
export function cell(cx, cy, s, drawFn, label, labelY = 90, color = C.ash) {
  B.save();
  B.translate(cx, cy);
  B.scale(s, s);
  drawFn();
  B.restore();
  setCtx(B);
  if (label) small(label, cx, cy + labelY, 'center', 14, color);
}

export function small(text, x, y, align = 'left', size = 15, color = C.ash) {
  B.font = `800 ${size}px Inter`;
  B.fillStyle = color;
  B.textAlign = align;
  B.letterSpacing = '1px';
  text.split('\n').forEach((l, i) => B.fillText(l, x, y + i * (size + 5)));
  B.letterSpacing = '0px';
}

/** Swatches row matching Digital Horror tokens */
export function swatches(box, list) {
  const n = list.length, gap = 8;
  const sw = Math.min(68, (box.w - gap * (n - 1)) / n);
  const tw = n * sw + (n - 1) * gap;
  const x0 = box.x + (box.w - tw) / 2;

  list.forEach(([name, hex], i) => {
    const x = x0 + i * (sw + gap);
    B.fillStyle = hex;
    B.beginPath();
    B.roundRect(x, box.y + 8, sw, sw * 0.85, 6);
    B.fill();
    B.strokeStyle = 'rgba(255,255,255,0.1)';
    B.lineWidth = 1;
    B.stroke();
    small(name + '\n' + hex.toUpperCase(), x + sw / 2, box.y + sw * 0.85 + 28, 'center', 11, C.ash);
  });
  return box.y + sw * 0.85 + 68;
}

/** Numbered rules list */
export function rules(box, list, y0 = box.y + 16, size = 17, step = 48) {
  list.forEach((r, i) => {
    B.beginPath();
    B.arc(box.x + 16, y0 + i * step - 5, 14, 0, Math.PI * 2);
    B.strokeStyle = board.head;
    B.lineWidth = 2;
    B.stroke();
    small(String(i + 1), box.x + 16, y0 + i * step + 1, 'center', 14, board.head);
    small(r, box.x + 44, y0 + i * step, 'left', size, C.caption);
  });
}

