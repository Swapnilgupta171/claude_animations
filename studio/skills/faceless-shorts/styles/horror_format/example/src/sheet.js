// The Horror Format style sheet, rendered with the style's own kit.
// Matches refrence_style_horror.jpg exactly.
import { ctx, C } from './core/lib.js';
import { startBoard, panel, frame, cell, small, swatches, rules } from './core/board.js';
import * as K from './core/kit.js';

const cv = document.getElementById('cv');
await document.fonts.load('900 40px Inter');
await document.fonts.load('800 40px Inter');

startBoard(cv, {
  title: 'DIGITAL HORROR: VIDEO STYLE SHEET',
  author: 'MADE BY: R.E.D. SYSTEMS - 202X\nVERSION: 1.0',
  bg: C.ink,
  lineCol: C.dark,
  head: C.emergency,
  font: 'Inter'
});

// ════════════ 1 · HERO FRAME ════════════
let b = panel(20, 75, 620, 525, 1, 'HERO FRAME');
frame(b.x + 4, b.y, 240, () => {
  K.livingRoom({ lampOn: true });
  K.person({
    x: 520,
    y: K.GROUND,
    h: 700,
    dir: 1,
    mood: 'worried',
    look: [0.8, -0.2],
    arms: { L: [-15, 25], R: [30, 20] },
    rim: true
  });
  K.cctvOverlay(0);
});

small('A STICK HERO WITH\nREACTIVE EYES', b.x + 270, b.y + 40, 'left', 16, C.caption);
small('FLAT, SHADOWED\nROOMS', b.x + 270, b.y + 130, 'left', 16, C.caption);
small('RED LAMP AS\nKEY LIGHT', b.x + 270, b.y + 220, 'left', 16, C.caption);
small('The lights failed.', b.x + 270, b.y + 320, 'left', 18, C.emergency);

// ════════════ 2 · PALETTE ════════════
b = panel(660, 75, 580, 525, 2, 'PALETTE');
const swatchList = [
  ['DEEP', C.deep],
  ['BLOOD', C.blood],
  ['INK', C.ink],
  ['STARK', C.stark],
  ['DARK', C.dark],
  ['CRIMSON', C.crimson],
  ['EMERGENCY', C.emergency],
  ['HARSH', C.harsh],
];
const yy = swatches(b, swatchList);
small('STARK SHADOWS + EMERGENCY RED', b.x + 10, yy + 15, 'left', 17, C.emergency);

// 6 Expressions
['calm', 'happy', 'worried', 'scared', 'determined', 'sleepy'].forEach((m, i) => {
  cell(b.x + 45 + i * 88, yy + 95, 0.32, () => K.bigHead(0, 0, 95, { mood: m }), m.toUpperCase(), 58, C.ash);
});

// ════════════ 3 · PROPS & ICONS ════════════
b = panel(1260, 75, 640, 525, 3, 'PROPS & ICONS');
const gx = (col) => b.x + 60 + col * 140;
const gy = (row) => b.y + 65 + row * 115;

// Row 1
cell(gx(0), gy(0), 0.7, () => K.cctvCamera(0, 0), null);
cell(gx(1), gy(0), 0.7, () => K.smartphone(0, 0), null);
cell(gx(2), gy(0), 0.7, () => K.laptop(0, 0), null);
cell(gx(3), gy(0), 0.7, () => K.usbDrive(0, 0), null);

// Row 2
cell(gx(0), gy(1), 0.7, () => K.monitor(0, 0), null);
cell(gx(1), gy(1), 0.7, () => K.radio(0, 0), null);
cell(gx(2), gy(1), 0.7, () => K.folder(0, 0), null);
cell(gx(3), gy(1), 0.7, () => K.envelope(0, 0), null);

// Row 3
cell(gx(0), gy(2), 0.7, () => K.warningTriangle(0, 0), null);
cell(gx(1), gy(2), 0.7, () => K.antennaTower(0, 0), null);
cell(gx(2), gy(2), 0.7, () => K.audioWaveform(0, 0), null);
cell(gx(3), gy(2), 0.7, () => K.eyeIcon(0, 0), null);

small('Keep icons minimal and recognizable.', b.x + b.w / 2, b.y + b.h - 15, 'center', 16, C.ash);

// ════════════ 4 · SCENES ════════════
b = panel(20, 620, 800, 440, 4, 'SCENES');
const sw = 210, sx = (i) => b.x + 20 + i * (sw + 45);

frame(sx(0), b.y, sw, () => {
  K.livingRoom({});
  K.person({ x: 520, y: K.GROUND, h: 680, dir: 1, mood: 'calm' });
  K.cctvOverlay(0);
});
frame(sx(1), b.y, sw, () => {
  K.hallway({ openB: 0.35 });
  K.person({ x: 500, y: K.GROUND, h: 680, dir: 1, walk: 1.2, mood: 'scared' });
  K.cctvOverlay(10);
});
frame(sx(2), b.y, sw, () => {
  K.bedroom({});
  K.bigHead(540, 950, 220, { mood: 'worried', look: [0.5, -0.3] });
  K.cctvOverlay(20);
});

[
  '1. A LIVING ROOM\n(STATIC SHOT)',
  '2. A HALLWAY\n(SIDE PROFILE WALK)',
  '3. A BEDROOM\n(CLOSE-UP ON CHARACTER)'
].forEach((t, i) => small(t, sx(i) + sw / 2, b.y + (sw * 16) / 9 + 18, 'center', 12, C.caption));

// ════════════ 5 · CAPTIONS ════════════
b = panel(840, 620, 480, 440, 5, 'CAPTIONS');
const captionsSample = [
  [{ txt: 'Lock the door.' }],
  [{ txt: 'Then hide.' }],
  [{ txt: 'Day three.' }]
];

captionsSample.forEach((cap, i) => {
  cell(b.x + b.w / 2, b.y + 70 + i * 95, 0.7, () => {
    ctx.font = '800 48px Inter';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    const txt = cap[0].txt;
    const tw = ctx.measureText(txt).width;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.roundRect(-tw / 2 - 25, -35, tw + 50, 70, 10);
    ctx.fill();
    ctx.strokeStyle = C.dark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = C.caption;
    ctx.fillText(txt, 0, 2);
  }, null);
});

small('CENTRED TEXT', b.x + 80, b.y + b.h - 20, 'center', 14, C.ash);
small('SHORT CLAUSES', b.x + b.w - 80, b.y + b.h - 20, 'center', 14, C.ash);

// ════════════ 6 · RULES ════════════
b = panel(1340, 620, 560, 440, 6, 'RULES');
rules(b, [
  'ONE ANOMALY PER EPISODE',
  'EYES REACT, THEN ACT',
  'USE CCTV LAYOUT FOR TENSION',
  'LIMITED PALETTE: RED & BLACK',
  'NO TRADITIONAL JUMP SCARES',
  'END WITH UNRESOLVED QUESTION'
], b.y + 24, 15, 52);

window.SHEET_READY = true;

