// Style sheet for Soft Paper Cut, drawn by the style's own kit. Render: node tools/style_sheet.mjs → ../style-sheet.png
import { setCtx, ctx, W, H } from './core/lib.js';
import { initPaper, setPalette, PALETTES, P } from './core/paper.js';
import { wall, branch, girl, disc, birds, foliageBand, fallingLeaves, skinCutaway, heart, frost, leaf } from './core/kit.js';
import { portrait, wide } from './shots.js';

const SW = 2400, SH = 1500;
const out = document.getElementById('cv');
const oc = out.getContext('2d');
const world = document.createElement('canvas'); world.width = W; world.height = H;
const wc = world.getContext('2d');

/** Draw fn into a 1080×1920 world canvas with a palette, then blit the crop (world coords) into the sheet rect. */
function tile(pal, fn, crop, dst, t = 3.2) {
  setCtx(wc); setPalette(pal);
  wc.setTransform(1, 0, 0, 1, 0, 0); wc.clearRect(0, 0, W, H);
  fn(t);
  const [sx, sy, sw, sh] = crop || [0, 0, W, H], [dx, dy, dw, dh] = dst;
  oc.save();
  oc.shadowColor = 'rgba(0,0,0,0.45)'; oc.shadowBlur = 24; oc.shadowOffsetY = 8;
  oc.beginPath(); oc.roundRect(dx, dy, dw, dh, 14); oc.fillStyle = '#000'; oc.fill();
  oc.restore();
  oc.save(); oc.beginPath(); oc.roundRect(dx, dy, dw, dh, 14); oc.clip();
  oc.drawImage(world, sx, sy, sw, sh, dx, dy, dw, dh);
  oc.restore();
}
const text = (s, x, y, font, col = '#F2D2C2', align = 'left') => { oc.font = font; oc.fillStyle = col; oc.textAlign = align; oc.textBaseline = 'alphabetic'; oc.fillText(s, x, y); };
function panel(x, y, w, h, title) {
  oc.save(); oc.strokeStyle = 'rgba(242,161,138,0.45)'; oc.lineWidth = 2; oc.beginPath(); oc.roundRect(x, y, w, h, 22); oc.stroke(); oc.restore();
  text(title, x + 26, y + 50, "700 34px 'Fraunces'");
}

(async () => {
  await Promise.allSettled([document.fonts.load("700 40px 'Fraunces'"), document.fonts.load("400 40px 'Instrument Serif'")]);
  setCtx(wc); initPaper();
  oc.fillStyle = '#2A1214'; oc.fillRect(0, 0, SW, SH);

  // title
  text('Soft Paper Cut', 48, 92, "700 76px 'Fraunces'");
  text('soft-papercut  ·  a gentle felt-paper world  ·  every pixel below is drawn by this style\'s own code', 52, 140, "400 34px 'Instrument Serif'", '#E9A894');

  // hero
  tile('red', (t) => portrait(t, { blush: 1.1, particles: 4 }), [0, 0, W, H], [48, 180, 520, 924]);
  text('signature frame: centred profile, branches frame the edges', 52, 1146, "400 24px 'Instrument Serif'", '#E9A894');
  text('mid leaves soft & faded behind · front leaves dark & sharp', 52, 1180, "400 24px 'Instrument Serif'", '#E9A894');

  // layer stack
  panel(610, 180, 900, 1010, 'Layer stack (back → front)');
  const L = [
    ['Wall (felt grain)', (t) => wall(t), [140, 400, 940, 400]],
    ['Disc + birds', (t) => { wall(t); disc(560, 640, 150); birds(330, 560, 4, t); }, [140, 460, 840, 357]],
    ['Background foliage', (t) => { wall(t); foliageBand(780, { color: P.leaf[3], seed: 1, r: 90, z: 0.2 }); foliageBand(900, { color: P.leaf[2], seed: 2, r: 100, z: 0.3 }); foliageBand(1040, { color: P.leaf[1], seed: 3, r: 120, z: 0.55 }); }, [0, 640, 1080, 460]],
    ['Mid leaves (soft)', (t) => { wall(t); branch({ x: 120, y: 1100, ang: -0.6, len: 900, leaves: 7, leafL: 170, leafW: 60, seed: 3, z: 0.3, fade: 0.32 }, t); }, [80, 520, 940, 400]],
    ['Character', (t) => { wall(t); girl(560, 960, 1.15, t, { blush: 1.1 }); }, [300, 540, 720, 306]],
    ['Scarf & coat', (t) => { wall(t); girl(560, 760, 1.15, t, { blush: 1.1 }); }, [260, 620, 760, 323]],
    ['Front leaves (sharp)', (t) => { wall(t); branch({ x: 80, y: 1200, ang: -0.55, len: 1000, leaves: 7, leafL: 250, leafW: 88, seed: 7, z: 0.9, colors: [P.leafFront, P.leaf[0], P.leaf[1]] }, t); }, [60, 520, 1000, 425]],
    ['Particles', (t) => { wall(t); fallingLeaves(t, { n: 120, size: 70 }); }, [0, 500, 1080, 460]]
  ];
  L.forEach(([name, fn, crop], i) => {
    const cx = 640 + (i % 2) * 435, cy = 260 + Math.floor(i / 2) * 230;
    tile('red', fn, crop, [cx, cy, 400, 170]);
    text(`${i + 1}  ${name}`, cx + 4, cy + 204, "700 24px 'Fraunces'");
  });

  // palette
  panel(1550, 180, 802, 330, 'Palette (red)');
  setPalette('red');
  const RP = PALETTES.red, SWS = [['wall', RP.wall], ['deep', RP.wallDeep], ['leaf0', RP.leaf[0]], ['leaf1', RP.leaf[1]], ['leaf2', RP.leaf[2]], ['leaf3', RP.leaf[3]], ['cream', RP.cream], ['hair', RP.hair], ['coat', RP.coat], ['earth', RP.earth]];
  SWS.forEach(([n, c], i) => {
    const x = 1580 + (i % 5) * 152, y = 250 + Math.floor(i / 5) * 120;
    oc.fillStyle = c; oc.beginPath(); oc.roundRect(x, y, 60, 60, 12); oc.fill();
    text(n, x + 70, y + 26, "700 20px 'Fraunces'"); text(c, x + 70, y + 52, "400 22px 'Instrument Serif'", '#E9A894');
  });
  text('one hue family in 4–5 values + earthy neutrals + one cream', 1580, 488, "400 25px 'Instrument Serif'", '#E9A894');

  // variations
  panel(1550, 540, 802, 650, 'Palette variations (same structure)');
  ['red', 'plum', 'olive', 'dusk'].forEach((p, i) => {
    tile(p, (t) => portrait(t, { blush: 1.1 }), [140, 220, 900, 1600], [1580 + i * 192, 610, 176, 313]);
    text(p, 1580 + i * 192 + 88, 960, "700 24px 'Fraunces'", '#F2D2C2', 'center');
  });
  tile('red', (t) => wide(t, { closed: true, smile: 1, blush: 1.2 }), [0, 660, 1080, 510], [1580, 990, 360, 170]);
  tile('red', (t) => { wall(t); skinCutaway(420, 760, 170, t, { open: 0.9, heat: 0.6, cells: 1.5 }); heart(760, 770, 70); frost(900, 640, 34, 0.3, { z: 0.4 }); frost(180, 600, 26, 1, { z: 0.4 }); }, [100, 552, 880, 415], [1960, 990, 360, 170]);
  text('wide frame', 1580, 1188 - 2, "400 22px 'Instrument Serif'", '#E9A894');
  text('cutaway window (explainers)', 1960, 1188 - 2, "400 22px 'Instrument Serif'", '#E9A894');

  // motion strip
  panel(48, 1230, 2304, 230, 'Motion & rules');
  const rules = [
    'Leaves sway from the stem base (0.02–0.04 rad) · hair & scarf flow with the wind · blink every ~4.3 s · breathe 4.2 s · leaves and felt dust drift down',
    'One soft key light from the top-left: every sheet casts a soft shadow down-right, longer and softer the closer it is · no outlines, no gloss, no neon',
    'Cuts: leaf sweep across the lens · iris window grown from the blush or the disc · plain hard cut · captions on a cream felt tag, one underlined word per line'
  ];
  rules.forEach((r, i) => text('•  ' + r, 80, 1318 + i * 44, "400 30px 'Instrument Serif'", '#F2D2C2'));

  window.__READY = true;
})();
