// Soft Paper Cut: kit sheet (cast, expressions, intuition symbols, sets, palette turn).
// Render: node tools/style_sheet.mjs kitsheet.html ../kit-sheet.png
import { setCtx, W, H } from './core/lib.js';
import { initPaper, setPalette, lerpPalette, P } from './core/paper.js';
import { wall, person } from './core/kit.js';
import { thread, innerLight, moodCloud, boundaryRing, moth, insetWindow, cafeSet, librarySet, classroomSet, bedroomSet, table, mug, phone, floor } from './core/intuition.js';

const SW = 2400, SH = 2050;
const oc = document.getElementById('cv').getContext('2d');
const world = document.createElement('canvas'); world.width = W; world.height = H;
const wc = world.getContext('2d');

function tile(pal, fn, crop, dst, t = 3.2) {
  setCtx(wc); setPalette(pal);
  wc.setTransform(1, 0, 0, 1, 0, 0); wc.clearRect(0, 0, W, H);
  fn(t);
  const [sx, sy, sw, sh] = crop, [dx, dy, dw, dh] = dst;
  oc.save(); oc.shadowColor = 'rgba(0,0,0,0.45)'; oc.shadowBlur = 20; oc.shadowOffsetY = 6;
  oc.beginPath(); oc.roundRect(dx, dy, dw, dh, 12); oc.fillStyle = '#000'; oc.fill(); oc.restore();
  oc.save(); oc.beginPath(); oc.roundRect(dx, dy, dw, dh, 12); oc.clip(); oc.drawImage(world, sx, sy, sw, sh, dx, dy, dw, dh); oc.restore();
}
const text = (s, x, y, font, col = '#F2D2C2', al = 'left') => { oc.font = font; oc.fillStyle = col; oc.textAlign = al; oc.fillText(s, x, y); };
const H2 = "700 40px 'Fraunces'", LB = "700 24px 'Fraunces'", NOTE = "400 26px 'Instrument Serif'";
const bust = (preset, pose = {}) => (t) => { wall(t); person(560, 1040, 1.25, t, { preset, ...pose }); };
const BUST = [180, 520, 760, 760];

(async () => {
  await Promise.allSettled([document.fonts.load("700 40px 'Fraunces'"), document.fonts.load("400 40px 'Instrument Serif'")]);
  setCtx(wc); initPaper();
  oc.fillStyle = '#2A1214'; oc.fillRect(0, 0, SW, SH);
  text('Soft Paper Cut · intuition kit', 48, 84, "700 64px 'Fraunces'");
  text('one profile rig, many people · symbols for feeling and sensing · everyday sets · the palette turn', 52, 128, NOTE, '#E9A894');

  // 1. cast
  text('Cast  ·  person(x, y, s, t, { preset })', 48, 200, H2);
  const cast = [['girl', 'red'], ['bob', 'red'], ['woman', 'red'], ['man', 'red'], ['boy', 'red'], ['man', 'dusk'], ['boy', 'dusk'], ['bearded', 'red']];
  cast.forEach(([p, pal], i) => { tile(pal, bust(p, { phase: i }), BUST, [48 + i * 290, 225, 270, 270]); text(p + (pal === 'red' ? '' : ' · ' + pal), 48 + i * 290 + 135, 528, LB, '#F2D2C2', 'center'); });

  // 2. expressions
  text('Expressions & poses', 48, 600, H2);
  const ex = [['sad', { sad: 1, blink: 0 }], ['tear', { sad: 0.8, tear: 0.55, blink: 0 }], ['closed · smile', { closed: true, smile: 1 }], ['looking up', { tilt: 0.14, blink: 0 }], ['wind', { flow: 1.8, blink: 0 }], ['facing left', { facing: -1, blink: 0 }]];
  ex.forEach(([n, pose], i) => {
    const crop = pose.facing === -1 ? [140, 520, 760, 760] : BUST;
    tile('dusk', (t) => { wall(t); person(pose.facing === -1 ? 520 : 560, 1040, 1.25, t, { preset: 'girl', ...pose }); }, crop, [48 + i * 300, 625, 280, 280]);
    text(n, 48 + i * 300 + 140, 938, LB, '#F2D2C2', 'center');
  });
  tile('dusk', (t) => { wall(t); person(560, 1040, 1.25, t, { preset: 'man', sad: 1, blink: 0, tear: 0.6 }); }, BUST, [1848, 625, 280, 280]);
  text('man · tear', 1988, 938, LB, '#F2D2C2', 'center');

  // 3. symbols
  text('Intuition symbols', 48, 1010, H2);
  const S = [
    ['thread (calm)', (t) => { wall(t); thread([180, 900], [900, 860], t, { sag: 90, glow: 0.6 }); }, [100, 700, 900, 400]],
    ['thread (tangled)', (t) => { wall(t); thread([180, 900], [900, 860], t, { sag: 60, tangle: 1 }); }, [100, 700, 900, 400]],
    ['inner light', (t) => { wall(t); innerLight(540, 900, 46, t, 1.2); }, [240, 766, 600, 268]],
    ['mood cloud (heavy, rain)', (t) => { wall(t); moodCloud(540, 840, 1.2, t, { heavy: 1, rain: 1 }); }, [190, 720, 700, 312]],
    ['mood cloud (eased)', (t) => { wall(t); moodCloud(540, 860, 1.2, t, { heavy: 0, light: 1 }); }, [190, 720, 700, 312]],
    ['boundary halo', (t) => { wall(t); boundaryRing(540, 860, 140, t, 1, { warm: true, thick: 10 }); person(548, 905, 0.36, t, { preset: 'girl', closed: true, smile: 1 }); }, [190, 704, 700, 312]],
    ['moth (a sign)', (t) => { wall(t); moth(540, 900, 2.6, t); }, [240, 766, 600, 268]],
    ['inner-world window', (t) => { wall(t); insetWindow(540, 860, 125, t, (cx, cy) => { thread([cx - 120, cy + 20], [cx + 120, cy - 10], t, { sag: 30, tangle: 0.5, w: 5 }); innerLight(cx, cy - 50, 18, t, 1); }); }, [190, 704, 700, 312]]
  ];
  S.forEach(([n, fn, crop], i) => {
    const col = i % 4, row = Math.floor(i / 4), dw = 560, dh = dw * crop[3] / crop[2];
    tile('red', fn, crop, [48 + col * 590, 1035 + row * 300, dw, Math.min(dh, 250)]);
    text(n, 48 + col * 590 + 4, 1035 + row * 300 + 278, LB);
  });

  // 4. sets
  text('Sets  ·  cafeSet · librarySet · classroomSet · bedroomSet', 48, 1660, H2);
  const sets = [
    ['café', 'dusk', (t) => { cafeSet(t); floor(1500); table(560, 1180, 460); mug(700, 1180, 0.8, t); phone(880, 1180, 0.9); person(420, 1000, 0.85, t, { preset: 'woman', facing: 1 }); }],
    ['library', 'olive', (t) => { librarySet(t); floor(1520); table(250, 1220, 600); person(540, 1060, 0.85, t, { preset: 'boy' }); }],
    ['classroom', 'plum', (t) => { classroomSet(t); floor(1480); table(140, 1200, 360); table(600, 1200, 360); person(320, 1050, 0.75, t, { preset: 'figure', phase: 2 }); person(780, 1050, 0.75, t, { preset: 'bob' }); }],
    ['bedroom (night)', 'dusk', (t) => { bedroomSet(t); floor(1460); person(560, 1180, 0.9, t, { preset: 'girl', closed: true, smile: 0.6 }); }]
  ];
  sets.forEach(([n, pal, fn], i) => { tile(pal, fn, [0, 80, 1080, 1440], [48 + i * 590, 1685, 255, 340]); text(n, 48 + i * 590 + 268, 1720, LB); text(pal + ' palette', 48 + i * 590 + 268, 1754, NOTE, '#E9A894'); });

  // palette turn: the same café re-dyed from dusk to red (lerpPalette)
  text('palette turn', 2086, 1800, LB);
  [0, 0.25, 0.5, 0.75, 1].forEach((k, i) => tile(lerpPalette('dusk', 'red', k), (t) => { cafeSet(t); floor(1500); }, [0, 80, 1080, 1440], [2086 + i * 60, 1820, 54, 72]));
  text('dusk → red', 2086, 1924, NOTE, '#E9A894');
  window.__READY = true;
})();
