// ============ engine (v3: camera, whips, flashes, live-video canvases) ============
const STAGE = document.getElementById('stage');
const TL = window.TIMELINE, LINE = {}; TL.lines.forEach(l => LINE[l.id] = l);
const TOTAL = TL.total;
const A = {};                       // asset key -> blob url
const VIS = []; TL.lines.forEach(l => l.vis.forEach(v => VIS.push(v)));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const E = {
  lin: x => x, out: x => 1 - Math.pow(1 - x, 3), inout: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  in: x => x * x * x, back: x => { const c = 1.7, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  out5: x => 1 - Math.pow(1 - x, 5),
};
const r = (t, a, b, e = E.out) => e(clamp((t - a) / Math.max(1e-6, b - a)));   // 0..1 ramp
const mix = (a, b, p) => a + (b - a) * p;
function K(t, keys, e = E.inout) {   // keys [[t, v], ...] -> value
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return mix(v0, v1, (keys[i][2] || e)(clamp((t - t0) / (t1 - t0)))); }
  return keys[keys.length - 1][1];
}
const Lt = id => LINE[id].t0, Le = id => LINE[id].t0 + LINE[id].dur;
function W(id, k) {             // time of a word in a line: by index or by prefix
  const l = LINE[id]; if (typeof k === 'number') return l.words[Math.min(k, l.words.length - 1)][1];
  const w = l.words.find(w => w[0].toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(k)); if (!w) { console.warn('word?', id, k); return l.t0; } return w[1];
}
function mk(tag, parent, css = {}, cls = '', html = '') {
  const e = document.createElement(tag); if (cls) e.className = cls; Object.assign(e.style, css); if (html) e.innerHTML = html; parent.appendChild(e); return e;
}
const px = v => typeof v === 'number' ? v + 'px' : v;
function box(parent, x, y, w, h, css = {}, cls = '', html = '') { return mk('div', parent, Object.assign({ left: px(x), top: px(y), width: px(w), height: px(h) }, css), cls, html); }
function pic(parent, key, x, y, w, h, css = {}) { const e = mk('img', parent, Object.assign({ left: px(x), top: px(y), width: px(w), height: px(h), objectFit: 'cover' }, css)); e.dataset.k = key; if (A[key]) e.src = A[key]; e.draggable = false; return e; }
function tf(el, o) {                 // o: x y s sx sy r o f
  el.style.transform = `translate(${o.x || 0}px,${o.y || 0}px) rotate(${o.r || 0}deg) scale(${o.sx ?? o.s ?? 1},${o.sy ?? o.s ?? 1})`;
  if (o.o !== undefined) el.style.opacity = o.o;
  if (o.f !== undefined) el.style.filter = o.f;
}
const show = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };

// the world: every scene lives in here, so a whip pan or a flash moves everything at once
const WORLD = mk('div', STAGE, { left: 0, top: 0, width: '1920px', height: '1080px' });
const FLASH = mk('div', STAGE, { left: 0, top: 0, width: '1920px', height: '1080px', background: '#fff', opacity: 0, zIndex: 45, pointerEvents: 'none' });
const HOLD = mk('div', STAGE, { left: 0, top: 0, width: '4px', height: '4px', opacity: 0, overflow: 'hidden' });   // videos that only feed canvases
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute"><filter id="mb" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur id="mbb" stdDeviation="0 0"/></filter></svg>');
const MBB = document.getElementById('mbb');
const CUES = { whip: [], flash: [], punch: [] };
const whip = (t, dir = 1) => CUES.whip.push([t, dir]);
const flash = t => CUES.flash.push(t);

// --- videos: one element per clip, re-parented into whichever slot is live; canvases copy frames from them ---
const VID = {};
function vslot(parent, key, x, y, w, h, css = {}) { return box(parent, x, y, w, h, Object.assign({ overflow: 'hidden', background: '#000' }, css)); }
let PLAYING = false;
const VUSE = {}, DRAWS = [];
function useVid(key, slot, ct, run = true) { if (!slot && VUSE[key]) return; VUSE[key] = { slot, ct, run }; }
function vcan(parent, x, y, w, h, css = {}, res = 1) {
  const c = mk('canvas', parent, Object.assign({ left: px(x), top: px(y), width: px(w), height: px(h) }, css));
  c.width = Math.round(w * res); c.height = Math.round(h * res); c._g = c.getContext('2d'); return c;
}
function vdraw(c, key, ct, o = {}) { useVid(key, null, ct, o.run !== false); DRAWS.push([c, key, o]); }
function flushDraws() {
  for (const [c, key, o] of DRAWS) {
    const v = VID[key]; if (!v || v.readyState < 2) continue;
    const vw = v.videoWidth, vh = v.videoHeight, cw = c.width, ch = c.height, sc = Math.max(cw / vw, ch / vh) * (o.z || 1);
    const dw = vw * sc, dh = vh * sc, dx = (cw - dw) * (o.ax ?? .5), dy = (ch - dh) * (o.ay ?? .5), g = c._g;
    g.save(); if (o.flip) { g.translate(cw, 0); g.scale(-1, 1); } g.drawImage(v, dx, dy, dw, dh); g.restore();
  }
  DRAWS.length = 0;
}
function syncVids(scrub) {
  for (const k in VID) {
    const v = VID[k], u = VUSE[k];
    if (!u) { if (!v.paused) v.pause(); continue; }
    const host = u.slot || HOLD; if (v.parentNode !== host) host.appendChild(v);
    const ct = clamp(u.ct, 0, (v.duration || 99) - 0.05);
    const live = PLAYING && u.run && !scrub;
    if (!live) { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - ct) > 0.03) v.currentTime = ct; }
    else { if (Math.abs(v.currentTime - ct) > 0.25) v.currentTime = ct; if (v.paused) v.play().catch(() => { }); }
  }
}
const loopT = (t, len) => ((t % len) + len) % len;

// --- the ghost: sprite swap + lip sync from the visemes + blink + idle float ---
const GM = window.GHOSTMETA, BODY_H = 736;
function mouthAt(t) {
  let lo = 0, hi = VIS.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (VIS[m][1] <= t) lo = m + 1; else if (VIS[m][0] > t) hi = m - 1; else { const s = VIS[m][2]; return ({ rest: 'closed', smile: 'small', frown: 'small' })[s] || s; } }
  return 'closed';
}
class Ghost {
  constructor(parent, z = 20) { this.el = mk('div', parent, { left: 0, top: 0, zIndex: z, transformOrigin: '50% 100%' }, 'ghost'); this.img = mk('img', this.el); this.key = ''; }
  set(t, o) {  // o: state x y(bottom) h o flip r talk pop(t) exit(t) s
    const st = o.state || 'front', m = GM[st], sc = (o.h || 600) / BODY_H, w = m.w * sc, h = m.h * sc;
    let mouth = (o.talk === false) ? 'closed' : mouthAt(t);
    if (mouth === 'closed' && ((t + (o.seed || 0)) % 3.7) < 0.13) mouth = 'blink';
    const key = 'g_' + st + '_' + mouth; if (key !== this.key) { this.img.src = A[key]; this.key = key; }
    let pop = 1, dy = 0, op = o.o ?? 1;
    if (o.pop !== undefined) { const p = clamp((t - o.pop) / .38); pop = t < o.pop ? 0 : E.back(p); dy += (1 - E.out(p)) * 160; op *= t < o.pop ? 0 : 1; }
    if (o.exit !== undefined && t > o.exit) { const p = E.in(clamp((t - o.exit) / .3)); dy += p * (h + 200); }
    const bob = Math.sin(t * 2.3 + (o.seed || 0)) * 7 * sc, rot = (o.r || 0) + Math.sin(t * 1.6 + (o.seed || 0)) * 1.3;
    Object.assign(this.el.style, { width: w + 'px', height: h + 'px', left: (o.x - w / 2) + 'px', top: (o.y - h) + 'px', opacity: op, visibility: op > 0 ? 'visible' : 'hidden', filter: o.f || 'none' });
    this.el.style.transform = `translateY(${dy + bob}px) rotate(${rot}deg) scale(${(o.flip ? -1 : 1) * pop * (o.s || 1)},${pop * (o.s || 1)})`;
  }
  hide() { this.el.style.visibility = 'hidden'; }
}

// --- small reusable pieces ---
function tag(parent, text) { return mk('div', parent, {}, 'tag', text); }
function phone(parent, x, y, w, h) {   // a feed post: rounded frame + content slot + footer
  const p = box(parent, x, y, w, h, { borderRadius: '26px', background: '#0c0c0e', border: '3px solid #2a2a2e', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,.5)', transformOrigin: '50% 50%' });
  const scr = box(p, 0, 0, '100%', '100%', { overflow: 'hidden' });
  const foot = box(p, 0, h - 92, '100%', 92, { background: 'linear-gradient(transparent,rgba(0,0,0,.85))', zIndex: 3 });
  box(foot, 18, 30, 34, 34, { borderRadius: '50%', background: '#555' });
  box(foot, 62, 36, w * .42, 10, { borderRadius: '5px', background: '#9a9a9a' });
  box(foot, 62, 54, w * .28, 8, { borderRadius: '4px', background: '#666' });
  return { p, scr, foot };
}
function svgEl(parent, w, h, x = 0, y = 0) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', w); s.setAttribute('height', h); s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  Object.assign(s.style, { left: px(x), top: px(y), overflow: 'visible' }); parent.appendChild(s); return s;
}
function path(svg, d, stroke = '#e8382e', width = 9) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', stroke);
  p.setAttribute('stroke-width', width); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); svg.appendChild(p);
  const L = 4000; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p._L = L; return p;
}
function draw(p, prog) { p.style.strokeDashoffset = p._L * (1 - clamp(prog)); }
function ring(svg, cx, cy, rx, ry, rot = -8, stroke = '#e8382e', width = 8) {   // hand-drawn marker loop
  let d = ''; for (let i = 0; i <= 64; i++) { const a = (i / 60) * Math.PI * 2 - 1.2, j = 1 + Math.sin(i * 1.7) * .03; const xx = cx + Math.cos(a) * rx * j, yy = cy + Math.sin(a) * ry * j; d += (i ? 'L' : 'M') + xx.toFixed(1) + ' ' + yy.toFixed(1); }
  const p = path(svg, d, stroke, width); p.setAttribute('transform', `rotate(${rot} ${cx} ${cy})`); return p;
}
const fmtHMS = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
const INK = '#0f0f11', PAPER = '#f2eadb', RED = '#e8382e', YEL = '#ffd43b';
// a word that slams in (sticker label) and a rubber stamp
function chip(parent, html, x, y, o = {}) {
  return mk('div', parent, Object.assign({ left: px(x), top: px(y), background: o.bg || YEL, color: o.c || INK, fontSize: (o.fs || 64) + 'px', padding: '12px 24px 4px', whiteSpace: 'nowrap', boxShadow: '7px 7px 0 rgba(0,0,0,.55)', transformOrigin: '50% 50%', opacity: 0, zIndex: o.z || 25 }, o.css || {}), 'cond', html);
}
function stamp(parent, html, x, y, o = {}) {
  return mk('div', parent, Object.assign({ left: px(x), top: px(y), border: '9px solid ' + (o.c || RED), color: o.c || RED, fontSize: (o.fs || 90) + 'px', padding: '10px 28px 2px', whiteSpace: 'nowrap', transformOrigin: '50% 50%', opacity: 0, zIndex: o.z || 26, background: o.bg || 'transparent', mixBlendMode: o.blend || 'normal' }, o.css || {}), 'cond', html);
}
function slamAt(el, t, t0, t1 = 1e9, rot = -2, big = 1.7) {
  if (t < t0 - .01 || t > t1 + .16) { el.style.opacity = 0; return; }
  const p = r(t, t0, t0 + .14, E.out5), q = r(t, t1, t1 + .15, E.in);
  tf(el, { s: (big - (big - 1) * p) * (1 - .25 * q), r: rot, o: 1 - q, y: 40 * q });
}

// ============ scenes ============
const SC = [];
function scene(t0, t1, build, update, note, cam = {}) {
  const el = mk('div', WORLD, {}, 'scene');
  const cv = mk('div', el, { left: 0, top: 0, width: '1920px', height: '1080px', transformOrigin: cam.o || '50% 50%' });
  const s = { t0, t1, el, cv, note, cam };
  s.P = (cam.p || []).map(p => Array.isArray(p) ? p : [p, 1]); s.P.forEach(p => CUES.punch.push(p));
  s.ctx = build(cv) || {}; s.update = update; SC.push(s); return s;
}
function camApply(s, t) {   // slow drift + punch-ins with a short shake, so nothing ever sits dead still
  const c = s.cam, u = clamp((t - s.t0) / Math.max(.1, s.t1 - s.t0));
  let sc = mix(c.d ? c.d[0] : 1, c.d ? c.d[1] : 1.035, u), x = 0, y = 0;
  for (const [p, amp] of s.P) {
    const dt = t - p; if (dt < 0 || dt > .7) continue;
    const k = Math.exp(-dt * 7.5) * amp, atk = clamp(dt / .045);
    sc *= 1 + .065 * k * atk; x += Math.sin(dt * 72) * 11 * k; y += Math.cos(dt * 57) * 8 * k;
  }
  let o = c.o || '50% 50%';
  if (c.fn) { const f = c.fn(t, s.ctx) || {}; sc *= f.s ?? 1; x += f.x || 0; y += f.y || 0; if (f.o) o = f.o; }
  s.cv.style.transformOrigin = o;
  s.cv.style.transform = `translate(${x}px,${y}px) scale(${sc})`;
}

// ---- 1. COLD OPEN A: the real Speed clip, full frame. Its own sound only until the narration starts. ----
const T_SWIPE1 = Lt('l03') - .28;
scene(0, T_SWIPE1 + .36, el => {
  el.style.background = '#000';
  const slot = vslot(el, 'a1', 0, 0, 1920, 1080, { transformOrigin: '50% 62%' });
  const tower = pic(el, 'jinmao', 0, 0, 1920, 2560, { objectFit: 'fill' });
  const ft = chip(el, '1,100 ft up', 140, 170, { fs: 120 });
  const live = box(el, 48, 40, 96, 42, { background: RED, color: '#fff', font: '800 24px Arial', textAlign: 'center', lineHeight: '42px', borderRadius: '5px' }, '', 'LIVE');
  const md = chip(el, 'live · in Mandarin', 1150, 800, { fs: 60, bg: PAPER });
  const t1 = tag(el, 'IShowSpeed · YouTube live · Shanghai · Dec 7, 2026'), t2 = tag(el, 'Jin Mao Tower, Shanghai · photo: Reinhold Möller, CC BY-SA 4.0');
  return { slot, tower, ft, live, md, t1, t2 };
}, (t, c, s) => {
  useVid('a1', c.slot, t);
  const tw0 = W('l02', 'eleven') - .05, tw1 = W('l02', 'safety') - .04, onT = t >= tw0 && t < tw1;
  show(c.tower, onT); show(c.live, !onT);
  tf(c.tower, { y: K(t, [[tw0, -1480], [tw1, -300]], E.inout), s: K(t, [[tw0, 1.08], [tw1, 1.0]]) });
  tf(c.slot, { s: t >= tw1 ? K(t, [[tw1, 1.5], [W('l02', 'opening') - .02, 1.38], [W('l02', 'opening'), 1.0]], E.lin) : 1 });
  slamAt(c.ft, t, W('l02', 'shanghai') - .05, tw1 - .12, -3);
  slamAt(c.md, t, W('l02', 'mandarin') - .05, T_SWIPE1 - .05, 2);
  show(c.t1, !onT); show(c.t2, onT);
  tf(s.el, { y: -1080 * r(t, T_SWIPE1, T_SWIPE1 + .36, E.inout) });
}, 'Cold open: the real clip, full frame, its own sound for the first 2 s only. Narration mutes it. Real tower photo on "eleven hundred feet", a hard punch-in on the harness, stickers on the facts.',
  { d: [1, 1.03], p: [[Lt('l01'), 1, 'impact-light-firm'], [W('l02', 'shanghai'), .7], [W('l02', 'safety'), 1.3, 'boom-hit-soft'], [W('l02', 'mandarin'), .8]] });

// ---- 2. COLD OPEN B: swipe up (like a feed) to the GTA 6 dog clip, with a live blurred copy behind ----
const T_SPLIT = Lt('l05') - .25;
scene(T_SWIPE1, T_SPLIT, el => {
  el.style.background = '#000';
  const bg = vcan(el, 0, 0, 1920, 1080, { filter: 'blur(22px) brightness(.45) saturate(1.3)', transform: 'scale(1.1)' }, .25);
  const slot = vslot(el, 'b1', 555, 0, 810, 1080, { boxShadow: '0 0 80px rgba(0,0,0,.6)' });
  const g6 = chip(el, 'GTA 6', 1420, 160, { fs: 110, bg: RED, c: '#fff' });
  const dog = chip(el, 'dog · jet ski · rescue', 1240, 780, { fs: 58, bg: PAPER });
  tag(el, 'GTA 6 (Rockstar Games) · clip posted by @SourceVI on X · Nov 19, 2026');
  return { bg, slot, g6, dog };
}, (t, c, s) => {
  const ct = t - T_SWIPE1 + .2; useVid('b1', c.slot, ct); vdraw(c.bg, 'b1', ct);
  tf(c.slot, { s: 1 + .1 * r(t, W('l04', 'dog') - .05, W('l04', 'dog') + .12, E.out5) - .1 * r(t, W('l04', 'save'), W('l04', 'save') + .3) });
  slamAt(c.g6, t, W('l04', 'gta') - .05, T_SPLIT - .05, 3);
  slamAt(c.dog, t, W('l04', 'dog') - .05, T_SPLIT - .05, -2);
  tf(s.el, { y: 1080 * (1 - r(t, T_SWIPE1, T_SWIPE1 + .36, E.inout)) });
}, 'Swipe up, the way the viewer met these clips: on a feed. The clip stays vertical with a live blurred copy behind. Punch on "dog".',
  { d: [1, 1.04], p: [[W('l04', 'sea'), .6], [W('l04', 'dog'), 1.1, 'impact-light-firm'], [W('l04', 'save'), .7]] });

// ---- 3. SPLIT -> "seen it" stamps -> FREEZE + THE GHOST CUTS IN ----
const T_FREEZE = Lt('l06') - .33, T_BAR = Le('l07') + .1;
flash(T_FREEZE);
scene(T_SPLIT, T_BAR, el => {
  el.style.background = '#000';
  const L = vslot(el, 'a1', 0, 0, 957, 1080), R = vslot(el, 'b1', 963, 0, 957, 1080);
  const s1 = stamp(el, 'seen it', 250, 430, { fs: 110, c: YEL }), s2 = stamp(el, 'seen it', 1230, 430, { fs: 110, c: YEL });
  const nw = stamp(el, 'never watched it', 90, 760, { fs: 96, bg: 'rgba(0,0,0,.35)' });
  const g = new Ghost(el);
  return { L, R, s1, s2, nw, g };
}, (t, c) => {
  const fz = t >= T_FREEZE, tc = Math.min(t, T_FREEZE);
  useVid('a1', c.L, 9.6 + (tc - T_SPLIT), !fz); useVid('b1', c.R, 6.0 + (tc - T_SPLIT), !fz);
  const g = r(t, T_FREEZE, T_FREEZE + .2), f = `grayscale(${g}) brightness(${1 - .55 * g}) contrast(${1 + .1 * g})`;
  const sl = r(t, T_SPLIT, T_SPLIT + .28, E.out5);
  c.L.style.filter = f; c.R.style.filter = f;
  tf(c.L, { x: -500 * (1 - sl), s: 1 - .03 * g }); tf(c.R, { x: 500 * (1 - sl), s: 1 - .03 * g });
  slamAt(c.s1, t, W('l05', 'both') - .05, T_FREEZE - .02, -6); slamAt(c.s2, t, W('l05', 'these') - .05, T_FREEZE - .02, 5);
  slamAt(c.nw, t, W('l07', 'watched') - .05, 1e9, -4);
  const look = t > W('l07', 'never') - .3;
  c.g.set(t, { state: 'skeptic', x: look ? 1240 : 960, y: 1150, h: 900, pop: T_FREEZE + .12, flip: look, seed: 1 });
}, 'Both clips slide in side by side and get a "seen it" stamp each. Then a freeze, a flash, grey: the ghost interrupts, big and close, and stamps the stream "never watched it".',
  { d: [1, 1.05], p: [[W('l05', 'both'), .7], [W('l05', 'these'), .7], [T_FREEZE, 1.6], [W('l06', 'honest'), .6], [W('l07', 'watched'), 1.0, 'impact-medium-soft']] });

// ---- 4. THE STREAM, MEASURED: 5:39:54 vs the seconds you saw (live stream behind) ----
const T_GTA1 = Le('l09') + .35;
whip(T_BAR, 1);
scene(T_BAR, T_GTA1, el => {
  el.style.background = INK;
  const bg = vcan(el, 0, 0, 1920, 1080, { filter: 'blur(20px) brightness(.32) saturate(1.2)', transform: 'scale(1.1)' }, .25);
  const thumb = vslot(el, 'a1', 480, 90, 960, 540, { borderRadius: '6px' }); thumb.className = 'shot';
  box(thumb, 22, 22, 74, 34, { background: RED, color: '#fff', font: '800 20px Arial', textAlign: 'center', lineHeight: '34px', borderRadius: '4px', zIndex: 3 }, '', 'LIVE');
  mk('div', el, { left: '480px', top: '646px', width: '960px', font: '26px Segoe UI,Arial', color: '#ddd' }, '', 'irl stream in China 🇨🇳 Shanghai  ·  IShowSpeed');
  const track = box(el, 160, 770, 1600, 30, { background: '#2b2b30', borderRadius: '4px', transformOrigin: '0 50%' });
  const fill = box(track, 0, 0, 1600, 30, { background: RED, transformOrigin: '0 50%', borderRadius: '4px' });
  const seen = box(track, 1600 * 41.5 / 20394, -6, 1600 * 9 / 20394, 42, { background: YEL, opacity: 0 });
  mk('div', el, { left: '160px', top: '820px', font: '700 30px Consolas,monospace', color: '#999' }, '', '0:00:00');
  const l1 = mk('div', el, { left: '1360px', top: '815px', width: '400px', textAlign: 'right', font: '700 56px Consolas,monospace', color: PAPER }, '', '0:00:00');
  const lab = chip(el, 'the part you saw', 760, 660, { fs: 64 });
  tag(el, 'Stream length: YouTube, 5 h 39 min 54 s');
  const g = new Ghost(el);
  return { bg, track, fill, seen, l1, lab, thumb, g };
}, (t, c) => {
  const ct = 2 + (t - T_BAR); useVid('a1', c.thumb, ct); vdraw(c.bg, 'a1', ct);
  const f0 = W('l08', 'five'), f1 = Le('l08') + .2, p = r(t, f0, f1, E.inout);
  tf(c.fill, { sx: p }); c.l1.textContent = fmtHMS(20394 * p);
  const z0 = W('l09', 'saw'), z = r(t, z0, z0 + .8, E.inout), zoom = Math.pow(150, z), ox = 1600 * (41.5 + 4.5) / 20394;
  c.track.style.transformOrigin = ox + 'px 50%'; tf(c.track, { sx: zoom, x: (800 - ox) * z });
  tf(c.seen, { o: r(t, z0 + .4, z0 + .6) });
  tf(c.thumb, { o: 1 - .7 * z, y: -30 * z });
  slamAt(c.lab, t, z0 + .7, 1e9, -2);
  c.g.set(t, { state: 'shock', x: 1700, y: 1100, h: 340, flip: true, pop: W('l09', 'few') - .1, seed: 2 });
}, 'Real numbers: the stream plays live in the frame and behind it; its length fills the bar to 5:39:54. On "a few seconds" the bar zooms ~150x to the sliver you actually saw.',
  { d: [1.02, 1.07], p: [[W('l08', 'five'), .8], [Le('l08') + .2, 1.0, 'data-number-land'], [W('l09', 'few'), 1.3, 'impact-light-firm']] });

// ---- 5. GTA 6: never played it (the clip keeps playing) ----
const T_HEAD = Le('l10') + .25;
whip(T_GTA1, -1);
scene(T_GTA1, T_HEAD, el => {
  el.style.background = INK;
  const bg = vcan(el, 0, 0, 1920, 1080, { filter: 'blur(22px) brightness(.35) saturate(1.3)', transform: 'scale(1.1)' }, .25);
  const card = vslot(el, 'b1', 250, 70, 600, 800, { borderRadius: '8px' }); card.className = 'shot';
  mk('div', el, { left: '250px', top: '900px', width: '600px', font: '600 26px Consolas,monospace', color: '#ccc', textAlign: 'center' }, '', 'GTA 6 · out Nov 19, 2026');
  const np = stamp(el, 'never played it', 210, 420, { fs: 92, bg: 'rgba(0,0,0,.35)' });
  const g = new Ghost(el);
  return { bg, card, np, g };
}, (t, c) => {
  const ct = 1 + (t - T_GTA1); useVid('b1', c.card, ct); vdraw(c.bg, 'b1', ct);
  tf(c.card, { r: -2 });
  slamAt(c.np, t, W('l10', 'played') - .05, 1e9, -7);
  c.g.set(t, { state: 'front', x: 1360, y: 1090, h: 700, pop: T_GTA1 + .1, seed: 3 });
}, 'The game clip keeps playing beside the ghost (presenter mode). "Never played it" stamped on the clip.',
  { d: [1, 1.05], p: [[W('l10', 'never'), .7], [W('l10', 'played'), 1.1, 'impact-medium-soft']] });

// ---- 6. "Me neither. I'm a voice in your head." The ghost alone, close. ----
const T_KNOW = Le('l11') + .3;
scene(T_HEAD, T_KNOW, el => {
  el.style.background = PAPER;
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 60%, #fff7e6 0%, #e9dcc4 70%)' });
  const rays = box(el, -480, -960, 2880, 2880, { background: 'repeating-conic-gradient(from 0deg, rgba(232,56,46,.06) 0deg 8deg, rgba(0,0,0,0) 8deg 20deg)' });
  const g = new Ghost(el);
  const foot = mk('div', el, { left: '1240px', top: '960px', font: '24px Consolas,monospace', color: '#6b5f4d' }, '', '*has never owned a console');
  return { g, foot, rays };
}, (t, c) => {
  const pin = W('l11', 'ps5'), s = 1 + .2 * r(t, pin - .05, pin + .12, E.out5);
  tf(c.rays, { r: t * 8 });
  c.g.set(t, { state: 'whisper', x: 960, y: 1180, h: 980 * s, seed: 4 });
  tf(c.foot, { o: r(t, pin + .3, pin + .5) });
}, 'The one pure talking-head beat: cream, warm, close, a slow sunburst. Hard punch-in on the joke (PS5) and a deadpan footnote.',
  { d: [1, 1.06], p: [[T_HEAD + .02, .9], [W('l11', 'head'), .6], [W('l11', 'ps5'), 1.2, 'impact-light-firm']] });

// ---- 7. "So why does your brain already know them?" Real headlines land, over the live clips ----
const T_TITLE = Le('l12') + .35;
whip(T_KNOW, 1);
scene(T_KNOW, T_TITLE, el => {
  el.style.background = '#16161a';
  const bgL = vcan(el, 0, 0, 960, 1080, { filter: 'blur(16px) brightness(.32)' }, .25), bgR = vcan(el, 960, 0, 960, 1080, { filter: 'blur(16px) brightness(.32)' }, .25);
  const a = box(el, 110, 120, 960, 666, { overflow: 'hidden' }, 'shot'); pic(a, 'pg_earlygame', 0, 0, 960, 666, { objectPosition: 'top' });
  const b = box(el, 850, 300, 960, 666, { overflow: 'hidden' }, 'shot'); pic(b, 'pg_gameinformer', 0, 0, 960, 666, { objectPosition: 'top' });
  const la = mk('div', el, { left: '110px', top: '800px', font: '22px Consolas,monospace', color: '#bbb' }, '', 'EarlyGame · Dec 7, 2026');
  const lb = mk('div', el, { left: '850px', top: '980px', font: '22px Consolas,monospace', color: '#bbb' }, '', 'Game Informer · Nov 25, 2026');
  const g = new Ghost(el);
  return { bgL, bgR, a, b, la, lb, g };
}, (t, c) => {
  vdraw(c.bgL, 'a2', loopT(t - T_KNOW, 10.8)); vdraw(c.bgR, 'b1', loopT(t - T_KNOW + 3, 9.5));
  const ta = T_KNOW + .1, tb = W('l12', 'your') - .1;
  [[c.a, ta, -3], [c.b, tb, 2.5]].forEach(([e, t0, rot]) => { const p = r(t, t0, t0 + .3, E.out5); tf(e, { y: (1 - p) * 900, r: rot + (1 - p) * 6, o: t >= t0 ? 1 : 0 }); });
  tf(c.la, { o: r(t, ta + .3, ta + .5) }); tf(c.lb, { o: r(t, tb + .3, tb + .5) });
  c.g.set(t, { state: 'think', x: 1730, y: 1110, h: 330, pop: W('l12', 'brain') - .2, seed: 5, flip: true });
}, 'Real headlines slam onto the screen over the two clips (blurred, still moving): you know these stories because they were everywhere.',
  { d: [1, 1.06], p: [[T_KNOW + .2, .9, 'impact-light-soft'], [W('l12', 'your'), .9, 'impact-light-soft'], [W('l12', 'know'), .6]] });

// ---- 8. TITLE over the live clips. Then the ghost introduces itself and puts on the hat. ----
const T_CLIP = Le('l15') + .6;
flash(T_TITLE);
scene(T_TITLE, T_CLIP, el => {
  el.style.background = '#000';
  const L = vslot(el, 'a2', 0, 0, 960, 1080, { filter: 'grayscale(.3) brightness(.4)' });
  const R = vslot(el, 'b1', 960, 0, 960, 1080, { filter: 'grayscale(.3) brightness(.4)' });
  const T = box(el, 0, 0, 1920, 1080, { transformOrigin: '50% 30%' });
  const top = mk('div', T, { left: '0px', top: '300px', width: '1920px', textAlign: 'center', color: PAPER, fontSize: '58px', letterSpacing: '.06em' }, 'cond', 'Why the algorithm keeps showing you');
  const a = mk('div', T, { left: '0px', top: '380px', width: '1920px', textAlign: 'center', color: YEL, fontSize: '230px', transformOrigin: '50% 50%' }, 'cond', 'IShowSpeed');
  const b = mk('div', T, { left: '0px', top: '600px', width: '1920px', textAlign: 'center', color: '#fff', fontSize: '230px', transformOrigin: '50% 50%' }, 'cond', '<span style="color:' + RED + '">&amp;</span> GTA 6');
  const name = box(el, 1150, 690, 300, 58, { background: RED, color: PAPER, fontSize: '40px', textAlign: 'center', lineHeight: '62px' }, 'cond', 'your hunch');
  const g = new Ghost(el, 30);
  return { L, R, T, a, b, top, name, g };
}, (t, c) => {
  useVid('a2', c.L, loopT(t - T_TITLE, 10.8)); useVid('b1', c.R, loopT(t - T_TITLE + 2, 9.5));
  tf(c.top, { o: r(t, W('l13', 'algorithm') - .1, W('l13', 'algorithm') + .2), y: 20 * (1 - r(t, W('l13', 'algorithm') - .1, W('l13', 'algorithm') + .3)) });
  const sa = W('l13', 'speed') - .25, sb = W('l13', 'gta') - .1;
  tf(c.a, { o: t >= sa ? 1 : 0, s: 1.8 - .8 * r(t, sa, sa + .14, E.out5) }); tf(c.b, { o: t >= sb ? 1 : 0, s: 1.8 - .8 * r(t, sb, sb + .14, E.out5) });
  const up = r(t, Lt('l14') - .3, Lt('l14') + .2, E.inout);
  tf(c.T, { y: -230 * up, s: 1 - .42 * up });
  const st = t < W('l14', 'wait') ? 'front' : t < W('l14', 'why') ? 'shock' : t < Lt('l15') ? 'confused' : 'detect';
  c.g.set(t, { state: st, x: 960, y: 1080, h: 560, pop: Lt('l14') - .15, exit: Le('l15') + .3, seed: 6 });
  tf(c.name, { o: t > W('l14', 'hunch') && t < Lt('l15') ? 1 : 0, r: -3 });
}, 'Title over both clips, still playing. Each name slams on the word, with a hit. Then the title steps back and the ghost introduces itself; on "let\'s find out" it pops into the detective hat and drops out.',
  { d: [1, 1.05], p: [[T_TITLE, 1.0], [W('l13', 'speed') - .25, 1.4], [W('l13', 'gta') - .1, 1.4], [W('l14', 'wait'), .8], [Lt('l15'), .8]] });

// ---- 9. HOW A CLIP REACHES YOU: stream -> cut -> post -> everyone posts (a live wall) ----
const T_DOC = Lt('l21') - .15;
whip(T_CLIP, -1);
const GRID = []; for (let rr = 0; rr < 3; rr++) for (let cc = 0; cc < 7; cc++) GRID.push([cc, rr]);
scene(T_CLIP, T_DOC, el => {
  el.style.background = INK;
  const top = box(el, 0, 0, 1920, 1080, {});
  const thumb = vslot(top, 'a1', 600, 80, 720, 405, { borderRadius: '6px' }); thumb.className = 'shot';
  box(thumb, 18, 18, 64, 30, { background: RED, color: '#fff', font: '800 18px Arial', textAlign: 'center', lineHeight: '30px', borderRadius: '4px', zIndex: 3 }, '', 'LIVE');
  const cvw = mk('canvas', top, { left: '160px', top: '560px' }); cvw.width = 1600; cvw.height = 150;
  const x2 = cvw.getContext('2d'); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const x = i * 4; let h = 10 + rnd() * 40 + (rnd() > .93 ? rnd() * 60 : 0); if (Math.abs(x - 1090) < 14) h = 140; x2.fillStyle = Math.abs(x - 1090) < 14 ? '#ffd43b' : '#4a4a52'; x2.fillRect(x, 150 - h, 2.5, h); }
  box(top, 160, 730, 1600, 30, { background: RED, borderRadius: '4px' });
  mk('div', top, { left: '160px', top: '778px', font: '700 30px Consolas,monospace', color: '#888' }, '', '0:00:00');
  mk('div', top, { left: '1460px', top: '778px', width: '300px', textAlign: 'right', font: '700 30px Consolas,monospace', color: PAPER }, '', '5:39:54');
  const loud = chip(top, 'the loudest few seconds', 1080, 470, { fs: 48 });
  const svg = svgEl(top, 1920, 1080);
  const cutA = path(svg, 'M 1240 690 L 1240 800', YEL, 6), cutB = path(svg, 'M 1268 690 L 1268 800', YEL, 6);
  const chunk = box(el, 1240, 730, 28, 30, { background: YEL, borderRadius: '3px' });
  const ph = phone(el, 820, 130, 280, 500);
  const vs = vslot(ph.scr, 'a1', -170, 0, 620, 500, {});
  const tiles = GRID.map(([cc, rr], i) => {
    const p = phone(el, 0, 0, 200, 356); const cnv = vcan(p.scr, 0, 0, 200, 356, {}, 1);
    if (i % 3 === 1) box(p.scr, 20, 40, 160, 26, { background: '#fff', borderRadius: '4px', opacity: .9 });
    if (i % 4 === 2) box(p.scr, 20, 250, 120, 22, { background: YEL, borderRadius: '4px', opacity: .9 });
    return { p: p.p, cnv, key: i % 2 ? 'a2' : 'a1', z: [1, 1.35, 1.15, 1.6][i % 4], flip: i % 5 === 3, ax: [.5, .45, .55, .5][i % 4] };
  });
  const dim = box(el, 0, 0, 1920, 1080, { background: 'rgba(10,10,12,.72)' });
  const word = mk('div', el, { left: '0px', top: '330px', width: '1920px', textAlign: 'center', color: PAPER, fontSize: '250px' }, 'cond', 'clippers');
  const svg2 = svgEl(el, 1920, 1080); const loops = [ring(svg2, 960, 400, 460, 150, -3, YEL, 9)];
  const paid = stamp(el, "it's a paid job", 560, 650, { fs: 110, c: YEL });
  const g = new Ghost(el, 30);
  return { top, thumb, cutA, cutB, chunk, ph, vs, tiles, dim, word, loops, paid, loud, g };
}, (t, c) => {
  const tc = W('l17', 'cuts'), tp = W('l17', 'posts');
  if (t < tp) useVid('a1', c.thumb, 4 + (t - T_CLIP));
  slamAt(c.loud, t, W('l17', 'loudest') - .05, tp - .25, -3);
  draw(c.cutA, r(t, tc - .05, tc + .12)); draw(c.cutB, r(t, tc + .05, tc + .2));
  const m = r(t, tc + .4, tp, E.inout);
  Object.assign(c.chunk.style, { left: mix(1240, 820, m) + 'px', top: mix(730, 130, m) + 'px', width: mix(28, 280, m) + 'px', height: mix(30, 500, m) + 'px', borderRadius: mix(3, 26, m) + 'px', opacity: t < tp ? 1 : 0 });
  tf(c.top, { o: 1 - r(t, tp - .2, tp + .3), y: -40 * r(t, tp - .2, tp + .3) });
  const a1 = W('l18', 'another'), a2 = W('l18', 5), a3 = W('l18', 7);
  const shrink = r(t, a1 - .15, a1 + .3, E.inout);
  show(c.ph.p, t >= tp && t < a2 + .2);
  if (t >= tp) useVid('a1', c.vs, 2 + loopT(t - tp, 6));
  tf(c.ph.p, { s: 1 - .29 * shrink, x: -280 * shrink, o: t >= tp ? 1 : 0 });
  const wallCt = { a1: 3 + loopT(t - a1, 8), a2: 1 + loopT(t - a1, 9) };
  c.tiles.forEach((e, i) => {
    const [cc, rr] = GRID[i]; let t0 = (i % 2 ? a3 : a2) + .025 * i; if (i === 10) t0 = a1;
    const x = 75 + cc * 250, y = 30 + rr * 350 + (cc % 2 ? 30 : 0);
    e.p.style.left = x + 'px'; e.p.style.top = y + 'px';
    if (i === 10 && t >= a1 && t < a2) { e.p.style.left = '1080px'; e.p.style.top = '210px'; }
    const p = r(t, t0, t0 + .28, E.back); tf(e.p, { s: .3 + .7 * p, o: t >= t0 ? 1 : 0 });
    if (t >= t0) vdraw(e.cnv, e.key, wallCt[e.key], { z: e.z, flip: e.flip, ax: e.ax });
  });
  const tcl = W('l19', 'people');
  tf(c.dim, { o: r(t, tcl, tcl + .4) * (t >= tcl ? 1 : 0) });
  const wc = W('l19', 'clippers');
  tf(c.word, { o: t >= wc - .05 ? 1 : 0, s: 1.6 - .6 * r(t, wc - .05, wc + .1, E.out5) });
  draw(c.loops[0], r(t, wc + .3, wc + .8));
  slamAt(c.paid, t, W('l20', 'paid') - .05, 1e9, -5);
  c.g.set(t, { state: 'detect', x: 250, y: 1110, h: 420, pop: tcl - .1, seed: 7 });
}, 'How a clip travels, with the real material: the stream plays, the loudest peak is cut out, one post, then a live wall of reposts (two waves) with a camera pull-back. Everything dims; "clippers"; "it\'s a paid job" stamped.',
  {
    d: [1, 1.03], p: [[W('l16', 'five'), .6], [W('l17', 'cuts'), .9, 'props-scissors'], [W('l17', 'posts'), .9], [W('l18', 'another'), .8], [W('l18', 5), 1.0], [W('l18', 7), 1.0], [W('l19', 'clippers'), 1.3, 'boom-hit-soft'], [W('l20', 'paid'), 1.2, 'impact-medium-firm']],
    fn: t => { const a2 = W('l18', 5), tp = W('l17', 'posts'); if (t >= tp - .2 && t < a2 - .02) return { s: 1 + .5 * r(t, tp - .2, tp + .2, E.inout), o: '960px 380px' }; return { s: t >= a2 - .02 && t < W('l19', 'people') ? K(t, [[a2 - .02, 1.45], [a2 + 1.2, 1.0]], E.out) : 1, o: '960px 380px' }; }
  });

// ---- 10. THE RECEIPT: the real Bloomberg story (reprint), ad cropped out, over a blurred copy of itself ----
const T_CR = Lt('l22') - .1;
whip(T_DOC, 1);
scene(T_DOC, T_CR, el => {
  el.style.background = '#1a1a1e';
  pic(el, 'pg_spok_body', -100, -300, 2120, 1780, { filter: 'blur(26px) brightness(.38) saturate(1.1)' });
  const doc = box(el, 210, 60, 1500, 1060, { overflow: 'hidden', background: '#fff' }, 'shot');
  pic(doc, 'pg_spok_mast', 50, 12, 1400, 150);
  box(doc, 0, 168, 1500, 3, { background: '#111' });
  pic(doc, 'pg_spok_body', 0, 178, 1500, 1259);
  const hl1 = box(doc, 44, 228, 0, 52, { background: 'rgba(255,212,59,.6)', mixBlendMode: 'multiply' });
  const hl2 = box(doc, 44, 285, 0, 52, { background: 'rgba(255,212,59,.6)', mixBlendMode: 'multiply' });
  const mb = box(el, 1250, 390, 400, 500, { background: '#fff', zIndex: 5 }, 'shot');
  pic(mb, 'mrbeast', 14, 14, 372, 420);
  mk('div', mb, { left: '14px', top: '444px', width: '372px', font: '16px Consolas,monospace', color: '#555' }, '', 'MrBeast, 2026 · photo: Tyren Redd, CC BY 4.0');
  const bv = chip(el, 'paid by the view', 330, 760, { fs: 92, bg: RED, c: '#fff' });
  tag(el, 'Bloomberg, Oct 28, 2025 · reprinted by The Spokesman-Review');
  return { doc, hl1, hl2, mb, bv };
}, (t, c) => {
  const p = r(t, T_DOC, T_DOC + .35, E.out5);
  tf(c.doc, { y: (1 - p) * 700, r: -1 });
  const h0 = W('l21', 'bloomberg'), h1 = W('l21', 'reported') + .35;
  c.hl1.style.width = 1340 * r(t, h0, mix(h0, h1, .7), E.inout) + 'px'; c.hl2.style.width = 250 * r(t, mix(h0, h1, .7), h1, E.inout) + 'px';
  const pm = r(t, W('l21', 'mister') - .1, W('l21', 'mister') + .2, E.out5);
  tf(c.mb, { x: (1 - pm) * 800, r: 4 + 8 * (1 - pm), o: t > W('l21', 'mister') - .1 ? 1 : 0 });
  slamAt(c.bv, t, W('l21', 'pays') - .05, 1e9, -3);
}, 'A receipt: the real article (the ad banner cropped out), over a blurred copy of itself. Highlighter on the headline at "Bloomberg reported", then the camera pushes into the headline, MrBeast slides in, "paid by the view" slams.',
  {
    d: [1, 1.02], p: [[T_DOC + .1, .8, 'foley-paper-slide'], [W('l21', 'mister') - .1, 1.0], [W('l21', 'pays'), 1.2, 'impact-medium-soft'], [W('l21', 'view'), .7]],
    fn: t => ({ s: 1 + .3 * r(t, W('l21', 'mister') - .15, W('l21', 'mister') + .35, E.inout), o: '960px 300px' })
  });

// ---- 11. GTA 6 got the same treatment -> the marketplace's page and numbers -> the big number over a live wall ----
const T_WHO = Lt('l25') - .15, T_PG = Lt('l23') - .15, T_BIG = W('l24', 'more') - .1;
flash(T_CR); whip(T_PG, -1); flash(T_BIG);
scene(T_CR, T_WHO, el => {
  el.style.background = INK;
  // a) "GTA 6? Same treatment." the clip, then its reposts
  const A1 = box(el, 0, 0, 1920, 1080, {});
  const bgA = vcan(A1, 0, 0, 1920, 1080, { filter: 'blur(22px) brightness(.38) saturate(1.3)', transform: 'scale(1.1)' }, .25);
  const reps = [[70, 90, -6], [330, 560, 4], [1390, 80, 5], [1640, 540, -4], [80, 560, 3], [1650, 60, -3]].map(([x, y, rr]) => { const p = phone(A1, x, y, 230, 410); const cnv = vcan(p.scr, 0, 0, 230, 410, {}, 1); return { p: p.p, cnv, x, y, rr }; });
  const slot = vslot(A1, 'b1', 600, 0, 720, 1080, { boxShadow: '0 0 80px rgba(0,0,0,.6)' });
  const same = chip(A1, 'same treatment', 640, 820, { fs: 110 });
  // b) the page, then its numbers on a card, over the live game clip
  const B = box(el, 0, 0, 1920, 1080, {});
  const bgB = vcan(B, 0, 0, 1920, 1080, { filter: 'blur(18px) brightness(.36) saturate(1.4) hue-rotate(-10deg)', transform: 'scale(1.1)' }, .25);
  box(B, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 70% 40%, rgba(232,56,46,.18), rgba(0,0,0,.35) 70%)' });
  const shot = box(B, 260, 80, 1400, 972, { overflow: 'hidden' }, 'shot'); pic(shot, 'pg_contentrewards', 0, 0, 1400, 972);
  const card = box(B, 960, 150, 830, 640, { padding: '40px' }, 'paper');
  const hdr = mk('div', card, { left: '44px', top: '40px', width: '740px', font: '700 24px Consolas,monospace', color: '#6b5f4d', lineHeight: '1.4' }, '', 'PER THE MARKETPLACE\'S OWN PAGE<br>NOV 22, 2026 · 3 DAYS AFTER LAUNCH');
  const row = (y, big, small, col) => { const w = box(card, 44, y, 760, 200, {}); mk('div', w, { left: '0px', top: '0px', color: col, fontSize: '150px' }, 'cond', big); mk('div', w, { left: '0px', top: '140px', font: '600 30px Segoe UI,Arial', color: '#333' }, '', small); return w; };
  const r1 = row(150, '13', 'GTA 6 clipping campaigns', '#141414');
  const r2 = row(370, '0', 'approved clips', '#141414');
  // c) the big number, over a live wall of the clip
  const C = box(el, 0, 0, 1920, 1080, { background: '#120707' });
  const wall = []; for (let i = 0; i < 8; i++) { const x = (i % 4) * 480, y = Math.floor(i / 4) * 540; wall.push(vcan(C, x + 6, y + 6, 468, 528, { filter: 'brightness(.5) saturate(1.3)' }, .5)); }
  box(C, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, rgba(20,6,6,.55), rgba(20,6,6,.85) 75%)' });
  const big = mk('div', C, { left: '0px', top: '300px', width: '1920px', textAlign: 'center', color: YEL, fontSize: '330px', textShadow: '0 12px 0 rgba(0,0,0,.5)' }, 'cond', '0');
  const sub = mk('div', C, { left: '0px', top: '640px', width: '1920px', textAlign: 'center', color: PAPER, fontSize: '64px' }, 'cond', 'views · 13 GTA 6 campaigns · first 3 days');
  const src = tag(el, 'Content Rewards (a clipping marketplace), its own page, Dec 2026 · one source');
  return { A1, bgA, reps, slot, same, B, bgB, shot, card, hdr, r1, r2, C, wall, big, sub };
}, (t, c) => {
  const inA = t < T_PG, inB = t >= T_PG && t < T_BIG, inC = t >= T_BIG;
  show(c.A1, inA); show(c.B, inB); show(c.C, inC);
  const ct = loopT(t - T_CR + 1.5, 9.5);
  if (inA) {
    useVid('b1', c.slot, ct); vdraw(c.bgA, 'b1', ct);
    const ts = W('l22', 'same') - .05;
    c.reps.forEach((e, i) => { const t0 = ts + .06 * i, p = r(t, t0, t0 + .25, E.back); tf(e.p, { s: .4 + .6 * p, r: e.rr, o: t >= t0 ? 1 : 0 }); if (t >= t0) vdraw(e.cnv, 'b1', ct, { z: 1 + .15 * (i % 3), flip: i % 2 === 1 }); });
    slamAt(c.same, t, ts, 1e9, -3);
  }
  if (inB) {
    vdraw(c.bgB, 'b1', ct);
    const pin = r(t, T_PG, T_PG + .3, E.out5), mv = r(t, Lt('l23') + .2, Lt('l23') + .7, E.inout);
    tf(c.shot, { y: (1 - pin) * 300, x: -230 * mv, s: 1 - .42 * mv, r: -2 * mv });
    tf(c.card, { o: r(t, Lt('l23') + .4, Lt('l23') + .7), y: 30 * (1 - r(t, Lt('l23') + .4, Lt('l23') + .8)), r: 1 });
    tf(c.hdr, { o: r(t, W('l23', 'three') - .1, W('l23', 'three') + .2) });
    const n1 = W('l23', '13'); tf(c.r1, { o: t >= n1 - .1 ? 1 : 0, s: 1.5 - .5 * r(t, n1 - .1, n1 + .05, E.out5) });
    const n2 = W('l23', 'over'), p2 = r(t, n2, n2 + 1.1, E.out);
    tf(c.r2, { o: r(t, n2 - .1, n2 + .1) }); c.r2.firstChild.textContent = Math.round(13494 * p2).toLocaleString('en-US');
  }
  if (inC) {
    c.wall.forEach((w, i) => vdraw(w, 'b1', loopT(ct + i * .37, 9.5), { z: 1 + .1 * (i % 3), flip: i % 2 === 1 }));
    const n3 = W('l24', 'more'), p3 = r(t, n3, W('l24', 'views') + .25, E.out);
    c.big.textContent = (153.9 * p3).toFixed(1) + 'M';
    tf(c.big, { s: 1 + .08 * r(t, W('l24', 'views') + .25, W('l24', 'views') + .35) * (1 - r(t, W('l24', 'views') + .35, W('l24', 'views') + .7)) });
    tf(c.sub, { o: r(t, W('l24', 'views'), W('l24', 'views') + .25) });
  }
}, 'GTA 6 gets the same treatment: the clip and its reposts fly in. Whip to the marketplace\'s own page (who says it), then its numbers on a card over the live game clip. The big number gets the full screen, counting up over a live wall of the clip.',
  {
    d: [1, 1.03], p: [[T_CR, 1.1], [W('l22', 'same'), 1.1, 'impact-medium-soft'], [W('l23', '13'), .9, 'data-tick'], [W('l23', 'over') + 1.1, .9, 'data-number-land'], [T_BIG, 1.4], [W('l24', 'views') + .25, 1.2, 'cinematic-slam-big']]
  });

// ---- 12. Who was paying? Not Rockstar. "I looked. I didn't find one." ----
const T_DIST = Lt('l28') - .15;
whip(T_WHO, 1);
scene(T_WHO, T_DIST, el => {
  el.style.background = INK;
  pic(el, 'pg_contentrewards', -100, -100, 2120, 1472, { filter: 'blur(24px) brightness(.3) saturate(1.2)' });
  const head = mk('div', el, { left: '160px', top: '120px', font: '700 30px Consolas,monospace', color: '#ccc' }, '', 'WHO WAS PAYING FOR GTA 6 CLIPS? (per the marketplace)');
  const names = ['streamer<br>teams', 'clipping<br>agencies', 'music<br>teams', 'Rockstar'];
  const cards = names.map((n, i) => { const k = box(el, 160 + i * 410, 230, 370, 300, { display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }, 'paper'); mk('div', k, { position: 'relative', fontSize: '78px', color: i === 3 ? '#777' : '#141414' }, 'cond', n); return k; });
  const svg = svgEl(el, 1920, 1080);
  const x1 = path(svg, 'M 1420 290 L 1740 470', RED, 14), x2 = path(svg, 'M 1740 290 L 1420 470', RED, 14);
  const not = mk('div', el, { left: '1460px', top: '560px', color: RED, fontSize: '96px', fontStyle: 'italic' }, 'cond', 'not them');
  const note = box(el, 1000, 250, 760, 560, { padding: '44px' }, 'paper');
  mk('div', note, { left: '44px', top: '36px', font: '700 26px Consolas,monospace', color: RED }, '', 'CASE NOTE · DEC 2026');
  const typed = mk('div', note, { left: '44px', top: '100px', width: '670px', font: '30px Consolas,monospace', color: '#141414', lineHeight: '1.45' });
  const st = stamp(note, 'no report found', 110, 370, { fs: 70, css: { border: '7px solid ' + RED } });
  const g = new Ghost(el, 30);
  return { head, cards, x1, x2, not, note, typed, st, g, svg };
}, (t, c) => {
  const ts = [W('l25', 'streamer'), W('l25', 'clipping'), W('l25', 'music'), W('l26', 'not')];
  const away = r(t, Lt('l27') - .3, Lt('l27') + .15, E.inout);
  c.cards.forEach((k, i) => { const p = r(t, ts[i] - .08, ts[i] + .16, E.out5); tf(k, { y: (1 - p) * -90 - away * 700, s: 1.25 - .25 * p, r: [-2, 1.5, -1, 2][i], o: (t >= ts[i] - .08 ? 1 : 0) }); });
  tf(c.head, { o: r(t, T_WHO, T_WHO + .3) * (1 - away) });
  const sx = W('l26', 'rockstar') + .15; draw(c.x1, r(t, sx, sx + .15)); draw(c.x2, r(t, sx + .15, sx + .3));
  c.svg.style.transform = `translateY(${-away * 700}px)`;
  tf(c.not, { o: r(t, sx + .3, sx + .45) * (1 - away), y: -away * 700 });
  tf(c.note, { o: r(t, Lt('l27'), Lt('l27') + .25), y: 40 * (1 - r(t, Lt('l27'), Lt('l27') + .35)), r: 1.5 });
  const msg = 'Looked for: a credible report that Rockstar or Take-Two pays clippers.\n\nFound:';
  const n = Math.floor(msg.length * r(t, W('l27', 'looking'), W('l27', 'clips') + .1, E.lin));
  c.typed.innerHTML = msg.slice(0, n).replace(/\n/g, '<br>') + (t > Lt('l27') && n < msg.length && (t * 3 % 1) < .5 ? '▌' : '');
  slamAt(c.st, t, W('l27', 'find'), 1e9, -6, 1.8);
  c.g.set(t, { state: t < W('l27', 'didnt') ? 'detect' : 'confused', x: 560, y: 1110, h: 640, pop: Lt('l27') - .1, seed: 8 });
}, 'The marketplace\'s list of who paid slams in card by card on each word, over a blurred copy of its page. "Rockstar" is struck out. Then the honest beat: the case note types live and gets stamped "no report found".',
  { d: [1, 1.04], p: [[W('l25', 'streamer'), .7, 'foley-card-touch'], [W('l25', 'clipping'), .7, 'foley-card-touch'], [W('l25', 'music'), .7, 'foley-card-touch'], [W('l26', 'not'), .8, 'foley-card-touch'], [W('l26', 'rockstar') + .15, .9], [W('l27', 'find'), 1.3, 'mechanical-latch-heavy']] });

// ---- 13. Not villains. Distributors. The real soda machine. ----
const T_TURN = Lt('l30') - .25;
whip(T_DIST, -1); whip(Lt('l29') - .1, 1);
scene(T_DIST, T_TURN, el => {
  el.style.background = PAPER;
  const w1 = mk('div', el, { left: '0px', top: '250px', width: '1920px', textAlign: 'center', color: '#141414', fontSize: '230px' }, 'cond', 'villains');
  const w2 = mk('div', el, { left: '0px', top: '520px', width: '1920px', textAlign: 'center', color: RED, fontSize: '230px', transformOrigin: '50% 50%' }, 'cond', 'distributors');
  const svg = svgEl(el, 1920, 1080); const strike = path(svg, 'M 640 360 C 900 340, 1100 380, 1290 345', RED, 18);
  const g = new Ghost(el, 30);
  const photo = box(el, 0, 0, 1920, 1080, { overflow: 'hidden' }); const soda = pic(photo, 'soda', -40, -60, 2000, 1553, { objectFit: 'fill' });
  tag(photo, 'Soda machines, AMC Century City, Los Angeles · photo: Alexis Doine, CC0');
  const job = chip(photo, "it's a job", 200, 760, { fs: 120 });
  const g2 = new Ghost(photo, 30);
  return { w1, w2, strike, g, photo, soda, g2, job };
}, (t, c) => {
  tf(c.w1, { o: r(t, W('l28', 'clippers'), W('l28', 'clippers') + .15) });
  draw(c.strike, r(t, W('l28', 'villains') + .05, W('l28', 'villains') + .3));
  const d0 = W('l28', 'distributors') - .05;
  tf(c.w2, { o: t >= d0 ? 1 : 0, s: 1.4 - .4 * r(t, d0, d0 + .14, E.out5) });
  const ph = Lt('l29') - .1; show(c.photo, t >= ph);
  if (t < ph) c.g.set(t, { state: 'front', x: 1700, y: 1110, h: 400, pop: T_DIST + .05, seed: 9 }); else c.g.hide();
  tf(c.soda, { s: K(t, [[ph, 1.0], [T_TURN, 1.1]], E.lin), x: K(t, [[ph, 0], [T_TURN, -40]], E.lin) });
  slamAt(c.job, t, W('l29', 'its') - .05, 1e9, -3);
  c.g2.set(t, { state: 'cap', x: 1560, y: 1110, h: 560, pop: W('l29', 'its') - .1, seed: 10, flip: true });
}, 'One opinion, said plainly: "villains" struck out, "distributors" slammed. Whip to the real soda-machine photo; the ghost pops in wearing a delivery cap for the punchline.',
  { d: [1, 1.04], p: [[W('l28', 'villains') + .05, .8, 'writing-marker-draw'], [W('l28', 'distributors') - .05, 1.2, 'impact-medium-soft'], [W('l29', 'its') - .05, 1.0]] });

// ---- 14. THE TURN, one screen: the clip, a line-up of three suspects, the old ad, the new kind ----
const T_STREAM = Lt('l34') - .1, T_GAME = Lt('l35') - .2;
const SX = [900, 1250, 1600], SUS = [['fan', '1 · a fan?'], ['clipper', '2 · a paid clipper?'], ['brand', '3 · a brand?']];
scene(T_TURN, T_GAME, el => {
  el.style.background = '#1b1e26';
  // line-up wall: height lines and marks
  for (let i = 0; i < 9; i++) { const y = 180 + i * 85; box(el, 650, y, 1270, i % 2 ? 2 : 4, { background: i % 2 ? '#2c313d' : '#3a404e' }); if (!(i % 2)) mk('div', el, { left: '1850px', top: (y - 40) + 'px', color: '#4d5464', fontSize: '34px' }, 'cond', (8 - i / 2) + "'"); }
  box(el, 0, 905, 1920, 175, { background: 'linear-gradient(#12141a,#0b0c10)' });
  const head = mk('div', el, { left: '650px', top: '60px', color: PAPER, fontSize: '72px', opacity: 0 }, 'cond', 'who posted this?');
  const beams = SX.map(x => box(el, x - 230, 0, 460, 920, { background: 'linear-gradient(rgba(255,236,190,0),rgba(255,236,190,.26))', clipPath: 'polygon(38% 0,62% 0,100% 100%,0 100%)', opacity: 0 }));
  const lines = svgEl(el, 1920, 1080);
  const dl = SX.map(x => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', `M 575 520 L ${x - 140} 640`); p.setAttribute('stroke', YEL); p.setAttribute('stroke-width', 5); p.setAttribute('stroke-dasharray', '16 12'); p.setAttribute('fill', 'none'); p.style.opacity = 0; lines.appendChild(p); return p; });
  const sus = SUS.map(([st]) => new Ghost(el, 10));
  const plates = SUS.map(([, txt], i) => box(el, SX[i] - 160, 925, 320, 76, { background: PAPER, color: INK, fontSize: '36px', textAlign: 'center', lineHeight: '84px', opacity: 0, transformOrigin: '50% 50%' }, 'cond', txt));
  // the phone with the real clip
  const ph = phone(el, 150, 150, 420, 746);
  const clip = vslot(ph.scr, 'a1', -453, 0, 1326, 746, {});
  const cap = mk('div', ph.foot, { left: '62px', top: '30px', font: '600 22px Segoe UI,Arial', color: '#fff', opacity: 0, zIndex: 4, background: '#0c0c0e' }, '', 'posted by ???');
  const q = box(ph.foot, 18, 30, 34, 34, { borderRadius: '50%', background: RED, color: '#fff', font: '800 24px Arial', textAlign: 'center', lineHeight: '34px', opacity: 0, zIndex: 4 }, '', '?');
  // the old kind of ad
  const ad = box(ph.scr, 0, 0, 420, 746, { background: 'linear-gradient(160deg,#ffd43b,#ffb020)', zIndex: 2 });
  mk('div', ad, { left: '0px', top: '240px', width: '420px', textAlign: 'center', color: '#141414', fontSize: '160px' }, 'cond', 'AD');
  mk('div', ad, { left: '0px', top: '400px', width: '420px', textAlign: 'center', color: '#141414', font: '600 26px Segoe UI,Arial' }, '', 'the old kind');
  const skip = box(ad, 230, 590, 160, 56, { background: 'rgba(0,0,0,.75)', color: '#fff', font: '600 26px Segoe UI,Arial', textAlign: 'center', lineHeight: '56px' }, '', 'Skip ▸');
  // the new kind: our own made-up stream, inside the same phone
  const stream = box(ph.scr, 0, 0, 420, 746, { background: 'radial-gradient(circle at 45% 35%, #3b3450, #1b1825)', zIndex: 1, overflow: 'hidden' });
  box(stream, 0, 560, 420, 186, { background: '#5a3d2b' }); box(stream, 0, 556, 420, 8, { background: '#7a5640' });
  box(stream, 18, 18, 70, 32, { background: RED, color: '#fff', font: '800 18px Arial', textAlign: 'center', lineHeight: '32px', borderRadius: '4px' }, '', 'LIVE');
  const sg = new Ghost(stream, 3);
  const logo = box(stream, 270, 18, 130, 60, { background: '#fff', borderRadius: '30px', color: RED, font: '900 32px Arial', textAlign: 'center', lineHeight: '60px', zIndex: 6 }, '', 'fizz<span style="font-size:14px;vertical-align:top">™</span>');
  const can = box(stream, 300, 440, 70, 124, { borderRadius: '10px', background: 'linear-gradient(90deg,#a8161a,#e8382e 40%,#ff6a5e 55%,#b81d20)', border: '4px solid #111', zIndex: 8 });
  box(can, 0, 0, 62, 13, { background: 'linear-gradient(90deg,#999,#eee,#999)', borderRadius: '7px 7px 0 0' });
  mk('div', can, { left: '0px', top: '44px', width: '62px', textAlign: 'center', color: '#fff', font: '900 18px Arial' }, '', 'fizz');
  const ssvg = svgEl(stream, 420, 746); const l1 = ring(ssvg, 335, 48, 84, 46, -6, YEL, 7), l2 = ring(ssvg, 335, 502, 66, 90, 4, YEL, 7);
  stream.style.zIndex = 1; skip.style.zIndex = 3;
  const cur = svgEl(el, 40, 56, 0, 0); const cp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); cp.setAttribute('d', 'M2 2 L2 44 L13 34 L21 52 L28 49 L20 31 L36 31 Z'); cp.setAttribute('fill', '#fff'); cp.setAttribute('stroke', '#000'); cp.setAttribute('stroke-width', '3'); cur.appendChild(cp); cur.style.zIndex = 30;
  const made = mk('div', el, { left: '150px', top: '915px', font: '22px Consolas,monospace', color: '#8a8f9c', opacity: 0 }, '', '"fizz" is a made-up brand, for illustration');
  return { head, beams, dl, sus, plates, ph, clip, cap, q, ad, skip, stream, sg, logo, can, l1, l2, cur, made };
}, (t, c) => {
  const tA = Lt('l33') - .1, tk = W('l33', 'skip'), tS = Lt('l34') - .15;
  // the phone
  tf(c.ph.p, { o: r(t, T_TURN + .15, T_TURN + .9, E.inout), y: 30 * (1 - r(t, T_TURN + .15, T_TURN + .9)) });
  if (t < tS) useVid('a1', c.clip, 2 + loopT(t - T_TURN, 9));
  const wq = W('l31', 'who');
  tf(c.q, { o: t >= wq ? 1 : 0, s: 1.6 - .6 * r(t, wq, wq + .12, E.out5) }); tf(c.cap, { o: t >= wq ? 1 : 0 });
  tf(c.head, { o: r(t, wq, wq + .15) * (1 - r(t, tA - .1, tA + .1)), s: 1.3 - .3 * r(t, wq, wq + .12, E.out5) });
  // the line-up: silhouettes step in on "can't tell", each one lit on its word
  const tin = W('l31', 'cant') - .05, lit = [W('l32', 'fan'), W('l32', 'paid'), W('l32', 'brand')].map(x => x - .05);
  const dimAll = r(t, tA, tA + .3) * (1 - r(t, W('l34', 'logo') - .1, W('l34', 'logo') + .2));
  c.sus.forEach((g, i) => {
    const on = r(t, lit[i], lit[i] + .15);
    const brandBack = i === 2 ? r(t, W('l34', 'logo') - .1, W('l34', 'logo') + .2) : 0;
    const light = Math.max(on * (1 - .7 * r(t, tA, tA + .3)), brandBack);
    g.set(t, { state: SUS[i][0], x: SX[i], y: 905, h: 520, pop: tin + i * .1, seed: 20 + i, talk: false, f: `brightness(${mix(.08, 1, light)})`, s: 1 + .06 * brandBack, flip: i === 2 && brandBack > .5 });
    tf(c.beams[i], { o: Math.max(on * (1 - r(t, tA, tA + .3)), brandBack) });
    tf(c.plates[i], { o: t >= lit[i] ? (1 - .6 * dimAll) : 0, s: 1.5 - .5 * r(t, lit[i], lit[i] + .12, E.out5), r: [-2, 1, -1][i] });
    c.dl[i].style.opacity = t >= lit[i] ? (1 - .8 * dimAll) * r(t, lit[i], lit[i] + .1) : 0;
  });
  // the old kind of ad, skipped
  const fall = r(t, tk + .15, tk + .45, E.in);
  show(c.ad, t >= tA && t < tk + .5); tf(c.ad, { y: 800 * fall, r: 12 * fall });
  const cx = K(t, [[tA + .2, 900], [tk - .1, 450]], E.inout), cy = K(t, [[tA + .2, 1000], [tk - .1, 770]], E.inout);
  show(c.cur, t >= tA + .2 && t < tk + .5); tf(c.cur, { x: cx, y: cy, s: t > tk && t < tk + .12 ? .85 : 1 });
  tf(c.skip, { f: t > tk ? 'brightness(1.8)' : 'none' });
  // the new kind: the feed swipes to our own made-up stream; a logo, then a can
  const sw = r(t, tS, tS + .3, E.inout); show(c.stream, t >= tS); tf(c.stream, { y: 746 * (1 - sw) });
  if (t >= tS) { tf(c.clip, { y: -746 * sw }); } else tf(c.clip, { y: 0 });
  c.sg.set(t, { state: 'front', x: 175, y: 600, h: 380, seed: 11 });
  const tl = W('l34', 'logo'), tc = W('l34', 'can');
  tf(c.logo, { o: t >= tl - .1 ? 1 : 0, s: 1 + .4 * (1 - r(t, tl - .1, tl + .1, E.out)) });
  draw(c.l1, r(t, tl + .25, tl + .6));
  const pc = r(t, tc - .4, tc - .05, E.out5); tf(c.can, { x: (1 - pc) * 300, o: t > tc - .4 ? 1 : 0 });
  draw(c.l2, r(t, tc + .3, tc + .7));
  tf(c.made, { o: r(t, tl, tl + .3) });
}, 'The turn, in one screen. Music drops. The real clip in a phone; on "can\'t tell" three silhouettes step into a line-up; each is lit on its word (fan, paid clipper, brand). The old ad drops in the same phone and gets skipped. Then the feed swipes to our own made-up stream: a logo, a can, and suspect 3 steps back into the light.',
  {
    d: [1, 1.05], p: [[W('l30', 'weird'), .8], [W('l31', 'who'), .7], [W('l32', 'fan'), .8], [W('l32', 'paid'), .8], [W('l32', 'brand'), .8], [W('l33', 'skip'), .8], [W('l34', 'logo'), .9], [W('l34', 'can'), .9]],
    fn: t => ({ s: 1 + .06 * r(t, Lt('l34') - .15, Lt('l34') + .5, E.inout), o: '360px 520px' })
  });

// ---- 15. THE GAME, TEASED ----
flash(T_GAME); whip(T_GAME, -1);
scene(T_GAME, TOTAL + 1, el => {
  el.style.background = 'radial-gradient(circle at 30% 45%, #d3281f 0%, #8e130f 55%, #3a0806 100%)';
  const rays = box(el, -480, -960, 2880, 2880, { background: 'repeating-conic-gradient(from 0deg, rgba(255,212,59,.10) 0deg 8deg, rgba(0,0,0,0) 8deg 20deg)', transformOrigin: '50% 50%' });
  const g = new Ghost(el, 30);
  const cards = [0, 1, 2].map(i => { const k = box(el, 960 + i * 290, 260, 250, 340, { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: '10px' }, 'paper'); mk('div', k, { position: 'relative', fontSize: '150px', color: RED }, 'cond', '?'); mk('div', k, { position: 'relative', font: '700 24px Consolas,monospace', color: '#6b5f4d' }, '', 'ROUND ' + (i + 1)); return k; });
  const tm = box(el, 1305, 70, 160, 160, {});
  const tsvg = svgEl(tm, 160, 160); const bg = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); bg.setAttribute('cx', 80); bg.setAttribute('cy', 80); bg.setAttribute('r', 66); bg.setAttribute('fill', '#141414'); tsvg.appendChild(bg);
  const arc = path(tsvg, 'M 80 14 A 66 66 0 1 1 79.9 14', YEL, 12); arc._L = 415; arc.style.strokeDasharray = 415;
  const num = mk('div', tm, { left: '0px', top: '30px', width: '160px', textAlign: 'center', color: '#fff', fontSize: '110px' }, 'cond', '3');
  const b1 = box(el, 930, 700, 420, 130, { background: PAPER, color: '#141414', fontSize: '84px', textAlign: 'center', lineHeight: '138px', borderRadius: '12px', boxShadow: '0 10px 0 #b8a98e' }, 'cond', 'organic');
  const b2 = box(el, 1400, 700, 470, 130, { background: YEL, color: '#141414', fontSize: '84px', textAlign: 'center', lineHeight: '138px', borderRadius: '12px', boxShadow: '0 10px 0 #b38f10' }, 'cond', 'marketing?');
  const black = box(el, 0, 0, 1920, 1080, { background: '#000', zIndex: 40 });
  mk('div', black, { left: '0px', top: '500px', width: '1920px', textAlign: 'center', font: '26px Consolas,monospace', color: '#777' }, '', 'end of the 2-minute preview · the game starts here');
  return { rays, g, cards, tm, arc, num, b1, b2, black };
}, (t, c) => {
  const beat = 60 / 100, ph = loopT(t - T_GAME, beat) / beat;
  tf(c.rays, { r: t * 9, s: 1 + .03 * Math.exp(-ph * 6) });
  c.g.set(t, { state: 'magic', x: 470, y: 1100, h: 700, pop: T_GAME + .15, seed: 12, r: t > W('l38', 'hunch') ? -4 : 0 });
  const td = W('l36', 'three'); c.cards.forEach((k, i) => { const t0 = td + i * .14, p = r(t, t0, t0 + .3, E.out5); tf(k, { x: (1 - p) * 900, r: (1 - p) * 25 + [-3, 1, 3][i], o: t >= t0 ? 1 : 0 }); });
  const ts = W('l36', 6), pt = r(t, ts, ts + 1.6, E.lin);
  tf(c.tm, { o: (t >= ts - .1 ? 1 : 0) * (1 - r(t, ts + 1.9, ts + 2.2)), s: 1 + .2 * (1 - r(t, ts - .1, ts + .1)) });
  draw(c.arc, 1 - pt); c.num.textContent = String(Math.max(1, 3 - Math.floor(pt * 3)));
  const o1 = W('l37', 'organic'), o2 = W('l37', 'marketing');
  [[c.b1, o1], [c.b2, o2]].forEach(([b, tt]) => { const p = r(t, tt - .05, tt + .12, E.out5); tf(b, { o: t >= tt - .05 ? 1 : 0, s: 1.5 - .5 * p, r: b === c.b1 ? -2 : 2 }); });
  tf(c.black, { o: r(t, TOTAL - 1.6, TOTAL - .9, E.inout) });
}, 'Fun on purpose: red, a sunburst pulsing on the beat, the ghost as a game-show host. Three round cards deal in, a 3-second timer runs once, the two answers slam in.',
  { d: [1, 1.04], p: [[T_GAME + .1, 1.0], [W('l36', 'three'), .8], [W('l36', 6), .7], [W('l37', 'organic') - .05, 1.1], [W('l37', 'marketing') - .05, 1.1], [W('l38', 'hunch'), .7]] });

// ============ player ============
const NOTES = SC.map(s => [s.t0, s.note]);
const audio = new Audio();
let CC = true;
function worldFx(t) {   // whip pans (horizontal motion blur) and flash frames
  let wx = 0, wb = 0;
  for (const [T, dir] of CUES.whip) {
    const d = t - T; if (d <= -.13 || d >= .16) continue;
    if (d < 0) { const p = E.in((d + .13) / .13); wx = -dir * 760 * p; wb = p; } else { const p = 1 - E.out(d / .16); wx = dir * 760 * p; wb = p; }
  }
  WORLD.style.transform = wx ? `translateX(${wx}px)` : '';
  if (wb > .03) { MBB.setAttribute('stdDeviation', `${(70 * wb).toFixed(1)} 0`); WORLD.style.filter = 'url(#mb)'; } else WORLD.style.filter = '';
  let fo = 0; for (const T of CUES.flash) { const d = t - T; if (d >= -.02 && d < .2) fo = Math.max(fo, .9 * (1 - clamp(d / .2))); }
  FLASH.style.opacity = fo;
}
function render(t, scrub = false) {
  for (const k in VUSE) delete VUSE[k];
  DRAWS.length = 0;
  for (const s of SC) { const on = t >= s.t0 && t < s.t1; s.el.style.display = on ? 'block' : 'none'; if (on) { s.update(t, s.ctx, s); camApply(s, t); } }
  worldFx(t);
  syncVids(scrub); flushDraws();
  document.getElementById('fill').style.width = (100 * t / TOTAL) + '%';
  const m = Math.floor(t / 60), sec = (t % 60).toFixed(1).padStart(4, '0');
  document.getElementById('time').textContent = `${m}:${sec} / ${Math.floor(TOTAL / 60)}:${String(Math.round(TOTAL % 60)).padStart(2, '0')}`;
  let note = ''; NOTES.forEach(([t0, n]) => { if (t >= t0) note = n; }); const ne = document.getElementById('note'); if (ne._n !== note) { ne.textContent = note; ne.title = note; ne._n = note; }
  let cc = ''; TL.lines.forEach(l => { if (t >= l.t0 - .1 && t < l.t0 + l.dur + .3) cc = SCRIPT[l.id] || ''; }); document.getElementById('cc').textContent = CC ? cc : '';
  const gr = document.getElementById('grain'); gr.style.backgroundPosition = `${(t * 997) % 300}px ${(t * 571) % 300}px`;
}
function fit() {
  const w = document.getElementById('wrap'), W0 = w.clientWidth - 20, H0 = w.clientHeight - 20, s = Math.min(W0 / 1920, H0 / 1080);
  const f = document.getElementById('frame'); f.style.width = 1920 * s + 'px'; f.style.height = 1080 * s + 'px'; STAGE.style.transform = `scale(${s})`;
}
async function blobify(uri) { const b = await (await fetch(uri)).blob(); return URL.createObjectURL(b); }
async function boot() {
  for (const k in window.ASSETS) A[k] = await blobify(window.ASSETS[k]);
  await Promise.all([...document.querySelectorAll('img[data-k]')].map(i => new Promise(res => { i.onload = i.onerror = res; i.src = A[i.dataset.k]; })));
  for (const k of ['a1', 'a2', 'b1']) { const v = document.createElement('video'); v.src = A['v_' + k]; v.muted = true; v.playsInline = true; v.preload = 'auto'; Object.assign(v.style, { width: '100%', height: '100%', objectFit: 'cover', left: 0, top: 0 }); VID[k] = v; await new Promise(res => { v.onloadeddata = res; v.load(); }); }
  audio.src = A['mix']; audio.preload = 'auto';
  await Promise.all(Object.keys(A).filter(k => k.startsWith('g_')).map(k => new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = A[k]; })));
  document.getElementById('loading').remove();
  fit(); window.addEventListener('resize', fit);
  const bar = document.getElementById('bar');
  [[0, 'cold open'], [T_FREEZE, 'ghost cuts in'], [T_TITLE, 'title'], [T_CLIP, 'how a clip travels'], [T_DOC, 'receipt'], [T_CR, 'GTA 6 numbers'], [T_WHO, 'who paid'], [T_DIST, 'distributors'], [T_TURN, 'the turn'], [T_GAME, 'the game']]
    .forEach(([t, n]) => mk('div', bar, { left: (100 * t / TOTAL) + '%' }, 'sec', n));
  const seekTo = e => { const b = bar.getBoundingClientRect(); audio.currentTime = clamp((e.clientX - b.left) / b.width) * TOTAL; render(audio.currentTime, true); };
  bar.onmousedown = e => { seekTo(e); const mv = ev => seekTo(ev); window.addEventListener('mousemove', mv); window.addEventListener('mouseup', () => window.removeEventListener('mousemove', mv), { once: true }); };
  const pp = document.getElementById('pp');
  const toggle = () => { if (audio.paused) { if (audio.currentTime >= TOTAL - .05) audio.currentTime = 0; audio.play(); } else audio.pause(); };
  pp.onclick = toggle; document.getElementById('frame').onclick = toggle;
  document.getElementById('ccb').onclick = e => { CC = !CC; e.target.textContent = 'Lines: ' + (CC ? 'on' : 'off'); render(audio.currentTime, true); };
  window.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); toggle(); } if (e.code === 'ArrowRight') audio.currentTime += 5; if (e.code === 'ArrowLeft') audio.currentTime -= 5; });
  audio.onplay = () => { PLAYING = true; pp.textContent = '❚❚ Pause'; }; audio.onpause = () => { PLAYING = false; pp.textContent = '▶ Play'; render(audio.currentTime, true); };
  const loop = () => { if (!audio.paused) render(audio.currentTime); requestAnimationFrame(loop); }; loop();
  render(0, true);
  window.__ready = true;
}
// for the storyboard capture: render a still at time t, wait for the videos to land, then draw again
window.__seek = async t => {
  audio.pause(); PLAYING = false; audio.currentTime = t; render(t, true);
  await Promise.all(Object.values(VID).map(v => v.seeking ? new Promise(res => v.addEventListener('seeked', res, { once: true })) : 0));
  render(t, true);
  await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
};
window.__cues = () => ({ whip: CUES.whip, flash: CUES.flash, punch: CUES.punch, T: { T_SWIPE1, T_SPLIT, T_FREEZE, T_BAR, T_GTA1, T_HEAD, T_KNOW, T_TITLE, T_CLIP, T_DOC, T_CR, T_PG, T_BIG, T_WHO, T_DIST, T_TURN, T_STREAM, T_GAME, TOTAL } });
const SCRIPT = /*SCRIPTTEXT*/;
boot();
