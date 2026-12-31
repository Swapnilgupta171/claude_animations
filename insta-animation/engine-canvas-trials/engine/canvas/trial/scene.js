// Drawings for the follow / New Year trial reels (2026-12-27). Private to engine-canvas-trials.
import {ctx, QA, clamp, eio} from '../../core/lib.js';
import {T} from '../../core/timing.js';
import {P, wall, sheet, mix, shade, closedSmooth, circlePath, ribbon, softSpot} from '../../core/paper.js';
import {lamp} from '../../core/intuition.js';
import {sitter} from '../wren.js';
import {secondPerson} from '../name/scene.js';
import {handPath} from '../arms.js';

const cream = '#F6D9C5', ink = '#5A2026';
const ease = (t, a, b) => eio(clamp((t - a) / (b - a)));
const at = (x, y, a, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); try { fn(); } finally { ctx.restore(); } };
const cut = (p, c, seed, z = .5, extra = {}) => sheet(Array.isArray(p) ? closedSmooth(p) : p, c, {seed, z, shadowScale: .8, ...extra});
const box = (x, y, w, h, r, c, seed, z = .5, extra = {}) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); cut(p, c, seed, z, extra); };
const oval = (x, y, rx, ry, c, seed, z = .5) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); cut(p, c, seed, z); };
const hand = (x, y, a, s, seed, flip = 1) => at(x, y, a, () => { ctx.scale(flip * s, s); cut(new Path2D(handPath(0)), P.skin, seed, .8); });
const text = (s, x, y, size, color = ink) => {
  ctx.font = '700 ' + size + 'px Fraunces'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y);
};
/** Seconds (absolute) at which `word` is spoken in `line`; the line start if Whisper spelled it differently. */
function cue(line, word) {
  const n = w => String(w).toLowerCase().replace(/[^a-z']/g, '');
  const hit = T.words.find(w => w.line === line && n(w.w).startsWith(n(word)));
  return hit ? hit.s : T.lines[line].start;
}
const lines = (x, y, w, n, gap, seed, color) => {
  for (let j = 0; j < n; j++) box(x, y + j * gap, w * [1, .82, .93, .66, .9, .74][j % 6], 14, 7, color, seed + j, .62, {shadowScale: .15});
};

// ---- the proof card: a real insights screenshot, mounted on paper ----
function proof(lt, d, abs, o) {
  const img = window.TRIAL_IMAGES?.[o.image];
  if (!img) throw Error('missing trial image ' + o.image);
  wall(abs, {color: P.wall});
  softSpot(540, 860, 700, P.cream, .25);
  const w = 390, h = w * img.height / img.width, x = 540 - w / 2, y = 560;
  const grow = 1 + .28 * ease(lt, 1.8, 2.8), foot = y + h + 30;   // larger once the hook card has gone
  at(540, foot, -.012 + .012 * ease(lt, 0, 1.4), () => {
    ctx.scale(grow, grow); ctx.translate(-540, -foot);
    box(x - 30, y - 30, w + 60, h + 60, 34, cream, 901, .85);
    ctx.save();
    const p = new Path2D(); p.roundRect(x, y, w, h, 18); ctx.clip(p);
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
    box(465, y - 58, 150, 54, 6, mix(P.earth, P.cream, .5), 902, .9);
  });
}

// ---- A2: at the dinner table, then the word under "tired" ----
function wordCard(x, y, word, size, tilt, seed, w = 430) {
  at(x, y, tilt, () => {
    box(-w / 2, -74, w, 148, 22, cream, seed, .85);
    text(word, 0, 4, size);
  });
}
function tired(lt, d, abs, o) {
  const mode = o.mode || 'ask';
  wall(abs, {color: P.wall});
  lamp(540, 210, 1.6, abs, 1);
  softSpot(540, 640, 520, P.cream, .22);
  box(-60, 700, 300, 14, 6, P.wallDeep, 910, .25);
  box(830, 640, 320, 14, 6, P.wallDeep, 911, .25);
  const ask = mode === 'ask' ? ease(abs, T.lines[1].start - .2, T.lines[1].start + 1.2) : 0;
  if (mode === 'ask') secondPerson(885 - 25 * ask, 930, .9, abs, {male: true, sad: .25, look: -.7, smile: .2, tilt: -.05});
  const slump = mode === 'ask' ? ease(lt, 1.2, 4) : 1;
  const x = mode === 'ask' ? 450 : 540;
  sitter(x, 860, 1.22, abs, {sad: .25 + .4 * slump, smile: .55 * (1 - slump), tired: .35 + .45 * slump, glow: .55, tilt: -.05 + .09 * slump});
  oval(540, 1640, 880, 530, P.earth, 915, .7);
  oval(540, 1616, 880, 530, mix(P.earth, P.cream, .36), 916, .72);
  oval(540, 1290, 250, 70, P.card, 917, .74);
  oval(540, 1288, 180, 46, mix(P.cream, P.earth, .35), 918, .75);
  if (mode === 'word') {
    const up = ease(lt, .2, 1.1);
    wordCard(540, 1340 - 170 * up, 'tired', 86, -.02, 920);
    QA.canvasLabels++;
  }
  if (mode === 'under') {
    const a = cue(o.line, 'lonely'), b = cue(o.line, 'unseen'), c = cue(o.line, 'let');
    const word = abs >= c - .15 ? 'let down' : abs >= b - .15 ? 'unseen' : 'lonely';
    const out = ease(abs, a - .35, a + .45);
    const pop = 1 - ease(abs, word === 'let down' ? c - .15 : word === 'unseen' ? b - .15 : a - .35, (word === 'let down' ? c : word === 'unseen' ? b : a) + .25);
    wordCard(540 + 12 * pop, 1130 + 122 * out, word, 76, .035 * out, 921, 410);
    wordCard(540 - 26 * out, 1130 - 30 * out, 'tired', 62, -.05 * out, 920, 340);
    QA.canvasLabels++;
  }
}

// ---- A2: asked to hide what they feel ----
function film(lt, d, abs) {
  wall(abs, {color: mix(P.wallDeep, P.coat, .35)});
  const flick = .2 + .07 * Math.sin(abs * 3.1) + .05 * Math.sin(abs * 7.3);
  box(-60, 190, 1200, 30, 10, P.wallDeep, 930, .2);
  secondPerson(215, 900, .74, abs, {sad: .45, smile: 0, look: .12, coat: P.leaf[0]});
  secondPerson(865, 920, .74, abs + 2, {sad: .45, smile: 0, look: -.12, coat: P.coatLight, older: true});
  sitter(540, 930, .9, abs, {sad: .42, smile: .05, glow: .48});
  for (const [x, seed] of [[215, 931], [540, 932], [865, 933]]) {
    box(x - 172, 1280, 344, 800, 90, mix(P.earth, P.coat, .6), seed, .9);
    box(x - 140, 1314, 280, 90, 44, mix(P.earth, P.coat, .45), seed + 10, .92);
  }
  softSpot(540, 1500, 900, P.cream, flick * .8);
}

// ---- B1 / A4: two of her on one bench ----
function bench(lt, d, abs, o) {
  const mode = o.mode || 'list';
  wall(abs, {color: mix(P.wall, P.cream, .15)});
  oval(820, 340, 112, 112, P.cream, 940, .14);
  cut(new Path2D('M-80 900 Q260 660 560 830 Q850 640 1180 780 V2000 H-80Z'), mix(P.leaf[2], P.cream, .2), 941, .2);
  for (let j = 0; j < 3; j++) box(20, 930 + j * 92, 1040, 62, 14, P.earth, 942 + j, .35);
  const turn = mode === 'list' ? ease(abs, T.lines[o.line ?? 1].start - .1, T.lines[o.line ?? 1].start + 1) : 1;
  const near = mode === 'close' ? ease(lt, .3, 3) : mode === 'friend' ? .45 : 0;
  const lx = 318 + 40 * near, rx = 762 - 46 * near;
  // the earlier her: tired, a little smaller, eyes down
  sitter(lx, 905, .93, abs + 1.7, {sad: .75 - .45 * near, smile: .3 * near, tired: .8 - .5 * near, glow: .5 + .5 * near, tilt: -.04 + .08 * near});
  // the one here now turns toward her
  at(rx, 885, 0, () => {
    ctx.scale(-1, 1);
    sitter(0, 0, 1, abs, {turn: .55 * turn, sad: .2, smile: .25 + .45 * turn, glow: .7 + .5 * near});
  });
  box(-40, 1330, 1160, 74, 18, P.earth, 946, .8);
  for (const x of [130, 930]) box(x - 24, 1390, 48, 620, 12, P.hair, 947, .75);
  if (mode === 'list') {
    at(rx - 70, 1200 + 6 * Math.sin(abs), -.08 + .1 * turn, () => {
      box(-130, -165, 260, 330, 16, P.card, 950, .86);
      lines(-92, -110, 185, 6, 46, 951, mix(P.earth, P.wall, .4));
    });
    hand(rx - 8, 1350, -.5, .9, 958, -1);
  }
  if (mode === 'close') {
    const hx = rx - 160 - 150 * near;
    cut(ribbon([[rx - 90, 1130], [hx + 60, 1190]], 82), P.coatLight, 959, .82);
    hand(hx + 62, 1192, .1, 1.05, 960, -1);
  }
}

// ---- A4: her friend's page is sharp, her own is not ----
function page(x, y, a, blur, seed) {
  at(x, y, a, () => {
    box(-170, -225, 340, 450, 18, P.card, seed, .86);
    ctx.save();
    if (blur > .2) ctx.filter = `blur(${blur.toFixed(1)}px)`;
    const c = mix(P.earth, P.coat, .35);
    for (let j = 0; j < 7; j++) { ctx.fillStyle = c; ctx.fillRect(-126, -170 + j * 54, 252 * [1, .84, .95, .6, .9, .78, .5][j], 16); }
    ctx.restore();
  });
}
function pages(lt, d, abs, o) {
  const back = o.mode === 'stepback';
  wall(abs, {color: P.wall});
  lamp(210, 230, 1.35, abs, 1);
  const k = back ? ease(abs, cue(o.line, 'stepped') - .2, cue(o.line, 'stepped') + 1.5) : 0;
  const z = 1.13 - .13 * k;
  ctx.save(); ctx.translate(540, 960); ctx.scale(back ? z : 1, back ? z : 1); ctx.translate(-540, -960);
  sitter(540, 790, 1.1, abs, {sad: .35 - .25 * k, smile: .15 + .4 * k, glow: .6 + .6 * k, tilt: back ? -.02 : .07});
  box(-90, 1240, 1260, 800, 30, mix(P.earth, P.cream, .25), 965, .72);
  box(-90, 1230, 1260, 34, 8, P.earth, 966, .74);
  if (!back) {
    page(838, 1110, .11, 11, 968);
    page(400, 1150, -.06, 0, 967);
    hand(232, 1292, .5, 1.05, 970);
    hand(572, 1300, -.5, 1.05, 971, -1);
  } else {
    at(290, 1110, 0, () => { ctx.scale(.84, .84); page(0, 0, -.08, 0, 967); });
    at(790, 1110, 0, () => { ctx.scale(.84, .84); page(0, 0, .08, 11 * (1 - k), 968); });
  }
  ctx.restore();
}

// ---- B1: a test that went badly, then one more evening with it ----
function testDesk(lt, d, abs, o) {
  const study = o.mode === 'study';
  const k = study ? ease(lt, .5, 3) : 0;
  wall(abs, {color: mix(P.wall, P.wallDeep, .2 * (1 - k))});
  at(832, 300, 0, () => {
    oval(0, 0, 118, 118, P.wallDeep, 975, .25);
    oval(0, 0, 102, 102, P.cream, 976, .28);
    const turn = study ? lt * .75 : .3;
    at(0, 0, turn, () => box(-6, -82, 12, 88, 6, P.leafFront, 977, .4));
    at(0, 0, turn / 8 + 1.9, () => box(-7, -56, 14, 62, 7, P.coatLight, 978, .42));
  });
  lamp(215, 260, 1.5, abs, .4 + .6 * k);
  softSpot(330, 900, 600, P.cream, .05 + .28 * k);
  sitter(560, 830, 1.22, abs, {sad: study ? .25 * (1 - k) : .75, tired: study ? .25 : .7, smile: .3 * k, glow: .48 + .7 * k, tilt: study ? .02 : .1});
  box(-90, 1230, 1260, 800, 30, mix(P.earth, P.cream, .25), 980, .72);
  box(-90, 1220, 1260, 34, 8, P.earth, 981, .74);
  at(470, 1140, -.05, () => {
    box(-200, -90, 400, 250, 14, P.card, 982, .86);
    lines(-160, -50, 300, 4, 48, 983, mix(P.earth, P.wall, .35));
    if (!study) for (let j = 0; j < 3; j++) {
      const show = ease(lt, .5 + .5 * j, .9 + .5 * j);
      if (show > 0) at(150, -38 + j * 62, 0, () => {
        ctx.scale(show, show);
        for (const a of [.785, -.785]) at(0, 0, a, () => box(-28, -6, 56, 12, 6, P.coat, 988 + j, .9));
      });
    }
  });
  for (let j = 0; j < (study ? 3 : 1); j++) box(830, 1190 - 44 * j, 260, 40, 8, [P.leaf[1], P.leaf[2], P.leaf[0]][j], 992 + j, .82);
  const wr = study ? 14 * Math.sin(abs * 5) * (1 - ease(lt, d - 1, d)) : 0;
  if (study) at(640 + wr, 1150, .5, () => box(-12, -130, 24, 190, 10, P.hair, 995, .9));
  hand(690 + wr, 1215, -.35, 1.05, 996, -1);
}

// ---- B4: a doorway with no door, then one she fits ----
function door(lt, d, abs, o) {
  const fit = o.mode === 'fit';
  wall(abs, {color: P.wall});
  box(318, 330, 484, 1190, 24, P.wallDeep, 1000, .4);
  box(346, 360, 428, 1160, 12, mix(P.cream, P.earth, fit ? .45 : .12), 1001, .3);
  if (!fit) {
    softSpot(560, 900, 560, P.cream, .4);
    for (let j = 0; j < 3; j++) {
      const p = ((lt * .2 + j * .34) % 1), x = 860 - 640 * p;
      ctx.save();
      const clip = new Path2D(); clip.rect(346, 360, 428, 1160); ctx.clip(clip);
      secondPerson(x, 900 + 30 * j, .66, abs + j, {male: j === 1, older: j === 2, sad: .5, smile: 0, look: -.5, coat: [P.leaf[0], P.coatLight, P.coat][j]});
      ctx.restore();
    }
  } else {
    const k = ease(lt, .3, Math.max(1.5, d - 1.2));
    const w = 424, x = 348 + 250 * (1 - k);
    box(x, 364, w, 1150, 12, mix(P.earth, P.coat, .25), 1002, .9);
    box(x + 56, 440, w - 112, 380, 18, mix(P.earth, P.cream, .2), 1003, .92);
    box(x + 56, 900, w - 112, 500, 18, mix(P.earth, P.cream, .2), 1004, .92);
    oval(x + 64, 858, 26, 26, P.cream, 1005, .95);
  }
  box(-90, 1505, 1260, 560, 20, mix(P.earth, P.cream, .35), 1006, .6);
  const k = fit ? ease(lt, .3, Math.max(1.5, d - 1.2)) : 0;
  sitter(fit ? 830 - 40 * k : 190, 1010, .84, abs, {turn: fit ? 0 : .5, sad: fit ? .12 : .55, smile: fit ? .65 * k : .15, glow: fit ? .7 + .7 * k : .5});
  if (fit) hand(700 - 130 * k, 1180, -.2, 1.1, 1008);
}

// ---- B4: a year of resolutions; starting something grows ----
function year(lt, d, abs, o) {
  const grow = o.mode === 'start';
  wall(abs, {color: mix(P.wall, P.cream, .12)});
  if (!grow) {
    box(250, 300, 580, 620, 30, P.wallDeep, 1020, .35);
    const step = Math.min(11, Math.floor(clamp(lt / Math.max(1, d - .5)) * 12));
    for (let j = 0; j < 12; j++) {
      const c = j % 4, r = Math.floor(j / 4), x = 290 + c * 132, y = 390 + r * 165;
      box(x, y, 104, 128, 14, j <= step ? cream : mix(P.wall, P.cream, .2), 1030 + j, j <= step ? .7 : .4);
      if (j <= step) oval(x + 52, y + 66, 17, 17, P.earth, 1050 + j, .8);
    }
    for (const x of [380, 700]) box(x - 11, 270, 22, 70, 10, P.hair, 1021, .5);
    sitter(540, 1240, 1.02, abs, {sad: .1, smile: .3, glow: .75, tilt: -.05});
  } else {
    const k = ease(lt, .3, Math.max(2, d - 1));
    softSpot(330, 760, 420, P.cream, .15 + .25 * k);
    sitter(720, 860, 1.06, abs, {turn: .45, sad: .1, smile: .2 + .55 * k, glow: .7 + .65 * k});
    box(-90, 1230, 1260, 800, 30, mix(P.earth, P.cream, .25), 1060, .72);
    const top = 1070 - 430 * k;
    cut(ribbon([[300, 1110], [292, 900 + 100 * (1 - k)], [308, top]], 20), P.leaf[0], 1061, .8);
    for (let j = 0; j < 5; j++) {
      const show = ease(k, .12 + .17 * j, .3 + .17 * j), side = j % 2 ? 1 : -1;
      if (show > 0) at(300, 1040 - 92 * j, side * -.55, () => { ctx.scale(show, show); oval(side * 66, 0, 68, 30, P.leaf[j % 3], 1062 + j, .86); });
    }
    cut(new Path2D('M186 1105 H414 L382 1296 Q376 1316 356 1316 H244 Q224 1316 218 1296Z'), P.earth, 1070, .9);
    box(170, 1090, 260, 50, 16, mix(P.earth, P.cream, .25), 1071, .92);
    hand(560, 1262, -.15, 1.05, 1072, -1);
  }
}

const scenes = {'TR-PROOF': proof, 'TR-TIRED': tired, 'TR-FILM': film, 'TR-BENCH': bench, 'TR-PAGES': pages, 'TR-TEST': testDesk, 'TR-DOOR': door, 'TR-YEAR': year};
export function trial(id, lt, d, abs, opt) {
  if (!scenes[id]) throw Error('Unknown trial scene ' + id);
  scenes[id](lt, d, abs, opt);
}
