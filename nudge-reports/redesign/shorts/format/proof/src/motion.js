// REUSABLE: timing helpers, camera, acting clip tiles, mascot + prop drawing, timed captions, frame capture. Needs draw.js.
const FPS = 30, WH = '#FFF9EC';
const GI = {}, SP = {}; let META, TL;
// keyframes: kf(t, [[t0,v0],[t1,v1,easing],...])
const kf = (t, a) => { if (t <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (t < a[i][0]) { const [t0, v0] = a[i - 1], [t1, v1, e = ease] = a[i]; return lerp(v0, v1, e((t - t0) / (t1 - t0))); } return a[a.length - 1][1]; };
const step = (t, a) => { let v = a[0][1]; for (const [k, x] of a) if (t >= k) v = x; return v; };
const lin = u => clamp(u), eIn = u => clamp(u) ** 3, eOut = u => 1 - (1 - clamp(u)) ** 3, back = u => outBack(u, 2.2);
const blinks = (t, ts) => ts.some(b => t >= b && t < b + .12) ? 1 : 0;
const bump = (t, t0, d = .35) => t < t0 || t > t0 + d ? 0 : sin((t - t0) / d * Math.PI);                   // one up-and-down
const wobble = (t, t0, f = 26, d = 7) => t < t0 ? 0 : sin((t - t0) * f) * Math.exp(-(t - t0) * d);          // decaying shake after a hit
function push(fx, fy, z, fn, r = 0, dx = 0, dy = 0) { ctx.save(); ctx.translate(fx + dx, fy + dy); ctx.rotate(r * Math.PI / 180); ctx.scale(z, z); ctx.translate(-fx, -fy); fn(); ctx.restore(); }
// zoom between a detail (cx,cy filling the frame at z0) and the whole frame; u=0 detail, u=1 full frame. Use for zoom-through cuts.
function zoomTo(cx, cy, z0, u, r, fn) { const z = Math.exp(lerp(Math.log(z0), 0, u)), w = (1 / z - 1 / z0) / (1 - 1 / z0); ctx.save(); ctx.translate(540, 960); ctx.rotate(r * (1 - u) * Math.PI / 180); ctx.scale(z, z); ctx.translate(-lerp(cx, 540, w), -lerp(cy, 960, w)); fn(); ctx.restore(); }
function liveTile(x, y, w, h, k, r, t, o = {}) {       // draw.js tile() with head bob + blinks
  const m = MOMENTS[((k % 8) + 8) % 8], s = { ...m }, q = k * 1.7 + (o.seed || 0);
  m.tilt = (s.tilt || 0) + sin(t * 7 + q) * 5; if (!s.blink && (t * .7 + rnd(q)) % 1 < .07) m.blink = 1;
  tile(x, y, w, h, k, r, o); for (const a in m) if (!(a in s)) delete m[a]; Object.assign(m, s);
}
const heart = (x, y, s, r = 0) => at(x, y, s, r, () => P('M0,24 C-44,-4 -26,-38 0,-14 C26,-38 44,-4 0,24Z', C.red, 6));

// ---- mascot. Bodies are pre-rendered rig frames (ghosts.py) keyed <shot>_<frame>; hands and props are sprites moved here.
// Inside front/behind callbacks the origin is the tail tip and units are rig canvas units (tail tip = 640,1208).
function sprite(n, x, y, s, r, flip = 1) { const p = META.s[n]; at(x, y, [s * flip, s], r, () => ctx.drawImage(SP[n], -p[0], -p[1])); }
function hnd(n, side, cx, cy, r = 0, s = .92) { sprite(n, cx - 640, cy - 1208, s, r, META.s[n][2] === side ? 1 : -1); }
function mascot(shot, t, x, y, s, r, o = {}) {        // o: sq squash, shadow floor-y, filter, front(im,g,k)
  let n = Math.round(t * FPS); while (!GI[shot + '_' + n] && n > 0) n--; const key = shot + '_' + n, im = GI[key], g = META.g[key], sq = o.sq || 0; if (!im) throw Error('no ghost frame ' + shot + ' ' + t);
  if (o.shadow) { ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.ellipse(x, o.shadow, 190 * s * (1 - clamp((o.shadow - y) / 500)), 22 * s, 0, 0, TAU); ctx.fill(); }
  ctx.save(); if (o.filter) ctx.filter = o.filter;
  at(x, y, [s * (1 + sq), s * (1 - sq)], r, () => { const k = 1 / g[2]; ctx.drawImage(im, -g[0] * k, -g[1] * k, im.width * k, im.height * k); if (o.front) o.front(im, g, k); });
  ctx.restore();
}

// ---- captions: caps = [[from, to, [[text, wordIndex],...], keyIndex, x, y?],...]; each word pops on its spoken time (TL.words)
function captions(t, caps) {
  for (const [a, b, ws, key, x, y = CAP_Y] of caps) { if (t < a || t >= b) continue;
    const size = 104; ctx.font = `900 ${size}px Cap`; const gap = size * .36, w = ws.map(q => ctx.measureText(q[0]).width), tot = w.reduce((p, q) => p + q, 0) + gap * (ws.length - 1), f = Math.min(1, 790 / tot);
    at(x, y, f * (1 - eIn((t - b + .07) / .07) * .25), 0, () => { let X = -tot / 2; ws.forEach(([q, i], j) => { const t0 = TL.words[i][1] - .035, u = (t - t0) / .16, cx = X + w[j] / 2; X += w[j] + gap; if (u < 0) return; const s = lerp(.55, 1, outBack(u, 2.6));
      if (j === key) at(cx, 0, s * (1 + bump(t, t0 + .16, .2) * .04), -2.2 - (1 - clamp(u)) * 8, () => { R(-w[j] / 2 - 24, -size * .57, w[j] + 48, size * 1.12, 22, C.ink, 5, C.paper); text(q, 0, 4, size, C.yellow, { font: 'Cap' }); });
      else at(cx, (1 - clamp(u)) * 24, s, 0, () => text(q, 0, 4, size, C.paper, { font: 'Cap', lw: 26 })); }); });
  }
}

// ---- capture. A show defines scene(t), SHOTS (mascot shot names) and BLUR (time ranges with motion blur).
let MAIN, OFF;
async function load(meta, tl) {
  META = meta; TL = tl; for (const f of ['900 40px Sign', '900 40px Cap', '800 40px Body']) await document.fonts.load(f);
  for (const n in meta.s) { const i = new Image(); i.src = '../assets/sprites/' + n + '.png'; await i.decode(); SP[n] = i; }
  MAIN = document.getElementById('c').getContext('2d'); const o = document.createElement('canvas'); o.width = W; o.height = H; OFF = o.getContext('2d'); ctx = MAIN;
}
async function frame(n, fmt = 'image/jpeg') {
  for (const k in GI) if (Math.abs(+k.split('_')[1] - n) > 4) delete GI[k];
  await Promise.all(SHOTS.flatMap(s => [n - 1, n, n + 1].map(async q => { const k = s + '_' + q; if (!META.g[k] || GI[k]) return; const i = new Image(); i.src = '../assets/g/' + k + '.png'; await i.decode(); GI[k] = i; })));
  const t = n / FPS, bl = BLUR.some(([a, b]) => t >= a && t < b) ? 14 : 1;
  if (bl === 1) { ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); scene(t); } else for (let i = 0; i < bl; i++) { ctx = OFF; ctx.setTransform(1, 0, 0, 1, 0, 0); scene(t + i / bl * .55 / FPS); MAIN.setTransform(1, 0, 0, 1, 0, 0); MAIN.globalAlpha = 1 / (i + 1); MAIN.drawImage(OFF.canvas, 0, 0); MAIN.globalAlpha = 1; }
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); finish(); return MAIN.canvas.toDataURL(fmt, .96);
}
