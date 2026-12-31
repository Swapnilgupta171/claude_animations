// ============ engine (from the approved v3 cut3.js: camera, whips, flashes, live-video canvases) ============
// Full version: assets load by relative URL (served), every sound cue is registered here for mix.py.
const STAGE = document.getElementById('stage');
const TL = window.TIMELINE, LINE = {}; TL.lines.forEach(l => LINE[l.id] = l);
const TOTAL = TL.total;
const VIS = []; TL.lines.forEach(l => l.vis.forEach(v => VIS.push(v)));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const E = {
  lin: x => x, out: x => 1 - Math.pow(1 - x, 3), inout: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  in: x => x * x * x, back: x => { const c = 1.7, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  out5: x => 1 - Math.pow(1 - x, 5),
};
const r = (t, a, b, e = E.out) => e(clamp((t - a) / Math.max(1e-6, b - a)));   // 0..1 ramp
const mix = (a, b, p) => a + (b - a) * p;
function K(t, keys, e = E.inout) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return mix(v0, v1, (keys[i][2] || e)(clamp((t - t0) / (t1 - t0)))); }
  return keys[keys.length - 1][1];
}
const Lt = id => LINE[id].t0, Le = id => LINE[id].t0 + LINE[id].dur;
const norm = s => s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
function W(id, k, n = 0) {     // time of a word in a line: by index, or by prefix (n = which match)
  const l = LINE[id]; if (typeof k === 'number') return l.words[Math.min(k, l.words.length - 1)][1];
  const ws = l.words.filter(w => norm(w[0]).startsWith(k)); const w = ws[Math.min(n, ws.length - 1)];
  if (!w) { console.warn('word?', id, k); return l.t0; } return w[1];
}
function WE(id, k, n = 0) {    // end time of a word
  const l = LINE[id]; if (typeof k === 'number') return l.words[Math.min(k, l.words.length - 1)][2];
  const ws = l.words.filter(w => norm(w[0]).startsWith(k)); const w = ws[Math.min(n, ws.length - 1)]; return w ? w[2] : Le(id);
}
function mk(tag, parent, css = {}, cls = '', html = '') {
  const e = document.createElement(tag); if (cls) e.className = cls; Object.assign(e.style, css); if (html) e.innerHTML = html; parent.appendChild(e); return e;
}
const px = v => typeof v === 'number' ? v + 'px' : v;
function box(parent, x, y, w, h, css = {}, cls = '', html = '') { return mk('div', parent, Object.assign({ left: px(x), top: px(y), width: px(w), height: px(h) }, css), cls, html); }
const IMG = k => 'assets/img/' + k + '.jpg';
function pic(parent, key, x, y, w, h, css = {}) { const e = mk('img', parent, Object.assign({ left: px(x), top: px(y), width: px(w), height: px(h), objectFit: 'cover' }, css)); e.dataset.k = key; e.draggable = false; return e; }
function tf(el, o) {
  el.style.transform = `translate(${o.x || 0}px,${o.y || 0}px) rotate(${o.r || 0}deg) scale(${o.sx ?? o.s ?? 1},${o.sy ?? o.s ?? 1})`;
  if (o.o !== undefined) el.style.opacity = o.o;
  if (o.f !== undefined) el.style.filter = o.f;
}
const show = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };

const WORLD = mk('div', STAGE, { left: 0, top: 0, width: '1920px', height: '1080px' });
const FLASH = mk('div', STAGE, { left: 0, top: 0, width: '1920px', height: '1080px', background: '#fff', opacity: 0, zIndex: 45, pointerEvents: 'none' });
const HOLD = mk('div', STAGE, { left: 0, top: 0, width: '4px', height: '4px', opacity: 0, overflow: 'hidden' });
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute"><filter id="mb" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur id="mbb" stdDeviation="0 0"/></filter></svg>');
const MBB = document.getElementById('mbb');
// every cue the mix needs: whip pans, flash frames, camera punches (optionally with a sound), plain sounds, music sections
const CUES = { whip: [], flash: [], punch: [], sfx: [], music: [] };
const whip = (t, dir = 1) => CUES.whip.push([t, dir]);
const flash = t => CUES.flash.push(t);
const fx = (name, t, g = -6) => CUES.sfx.push([name, t, g]);
const music = (kind, t0, t1, o = {}) => CUES.music.push([kind, t0, t1, o]);

// --- videos: one element per clip, re-parented into whichever slot is live; canvases copy frames from them ---
const VID = {}, VLEN = {};
function vslot(parent, key, x, y, w, h, css = {}) { return box(parent, x, y, w, h, Object.assign({ overflow: 'hidden', background: '#000' }, css)); }
let PLAYING = false;
const VUSE = {}, DRAWS = [];
function useVid(key, slot, ct, run = true) { if (!slot && VUSE[key]) return; if (VUSE[key] && VUSE[key].slot && !slot) return; VUSE[key] = { slot, ct, run }; }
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
    if (!u) { if (!v.paused) v.pause(); if (v.parentNode !== HOLD) HOLD.appendChild(v); continue; }
    const host = u.slot || HOLD; if (v.parentNode !== host) host.appendChild(v);
    const ct = clamp(u.ct, 0, (v.duration || VLEN[k] || 99) - 0.05);
    const live = PLAYING && u.run && !scrub;
    if (!live) { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - ct) > 0.03) v.currentTime = ct; }
    else { if (Math.abs(v.currentTime - ct) > 0.25) v.currentTime = ct; if (v.paused) v.play().catch(() => { }); }
  }
}
const loopT = (t, len) => ((t % len) + len) % len;
// clip lengths (s), so loops wrap at the right place
Object.assign(VLEN, { a1: 14, a2: 11, b1: 9.5, sx1: 17, sx2: 11, rb1: 14, rb2: 18, ex1: 38, ex2: 8, eg: 18.4, g2a: 12, g2b: 12, g2c: 2, g2d: 6.8, gla: 8.4, glb: 5.6, glc: 4.2, gld: 9.5, wsj1: 22, wsj2: 28.5, os: 20, st: 24, km1: 30, km2: 23 });
const vt = (k, t) => loopT(t, VLEN[k] - .1);

// --- the ghost: sprite swap + lip sync from the visemes + blink + idle float ---
const GM = window.GHOSTMETA, BODY_H = 736;
const GURL = (st, m) => `assets/ghost/${st}_${m}.webp`;
function mouthAt(t) {
  let lo = 0, hi = VIS.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (VIS[m][1] <= t) lo = m + 1; else if (VIS[m][0] > t) hi = m - 1; else { const s = VIS[m][2]; return ({ rest: 'closed', smile: 'small', frown: 'small' })[s] || s; } }
  return 'closed';
}
const GUSED = new Set();
class Ghost {
  constructor(parent, z = 20) { this.el = mk('div', parent, { left: 0, top: 0, zIndex: z, transformOrigin: '50% 100%' }, 'ghost'); this.img = mk('img', this.el); this.key = ''; }
  set(t, o) {  // o: state x y(bottom) h o flip r talk pop(t) exit(t) s blink
    const st = o.state || 'front', m = GM[st], sc = (o.h || 600) / BODY_H, w = m.w * sc, h = m.h * sc;
    GUSED.add(st);
    let mouth = (o.talk === false) ? 'closed' : mouthAt(t);
    if (mouth === 'closed' && ((t + (o.seed || 0)) % 3.7) < 0.13) mouth = 'blink';
    if (o.blink) mouth = 'blink';
    const key = st + '_' + mouth; if (key !== this.key) { this.img.src = GURL(st, mouth); this.key = key; }
    let pop = 1, dy = 0, op = o.o ?? 1;
    if (o.pop !== undefined) { const p = clamp((t - o.pop) / .38); pop = t < o.pop ? 0 : E.back(p); dy += (1 - E.out(p)) * 160; op *= t < o.pop ? 0 : 1; }
    if (o.exit !== undefined && t > o.exit) { const p = E.in(clamp((t - o.exit) / .3)); dy += p * (h + 200); }
    const bob = Math.sin(t * 2.3 + (o.seed || 0)) * 7 * sc, rot = (o.r || 0) + Math.sin(t * 1.6 + (o.seed || 0)) * 1.3;
    Object.assign(this.el.style, { width: w + 'px', height: h + 'px', left: (o.x - w / 2) + 'px', top: (o.y - h) + 'px', opacity: op, visibility: op > 0 ? 'visible' : 'hidden', filter: o.f || 'none' });
    this.el.style.transform = `translateY(${dy + bob + (o.dy || 0)}px) rotate(${rot}deg) scale(${(o.flip ? -1 : 1) * pop * (o.s || 1)},${pop * (o.s || 1)})`;
  }
  hide() { this.el.style.visibility = 'hidden'; }
}

// --- small reusable pieces ---
function tag(parent, text) { return mk('div', parent, {}, 'tag', text); }
function phone(parent, x, y, w, h) {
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
function ring(svg, cx, cy, rx, ry, rot = -8, stroke = '#e8382e', width = 8) {
  let d = ''; for (let i = 0; i <= 64; i++) { const a = (i / 60) * Math.PI * 2 - 1.2, j = 1 + Math.sin(i * 1.7) * .03; const xx = cx + Math.cos(a) * rx * j, yy = cy + Math.sin(a) * ry * j; d += (i ? 'L' : 'M') + xx.toFixed(1) + ' ' + yy.toFixed(1); }
  const p = path(svg, d, stroke, width); p.setAttribute('transform', `rotate(${rot} ${cx} ${cy})`); return p;
}
const fmtHMS = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
const INK = '#0f0f11', PAPER = '#f2eadb', RED = '#e8382e', YEL = '#ffd43b', BLUE = '#3d7bff', GREEN = '#2fbf71';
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
// a full-bleed blurred live copy of a clip: the house background (never bare black)
function blurBg(parent, f = 'blur(22px) brightness(.38) saturate(1.3)') { return vcan(parent, 0, 0, 1920, 1080, { filter: f, transform: 'scale(1.1)' }, .25); }
// a page capture in a card
function page(parent, key, x, y, w, h, o = {}) {
  const c = box(parent, x, y, w, h, Object.assign({ overflow: 'hidden', background: '#fff', transformOrigin: '50% 50%' }, o.css || {}), 'shot');
  const im = pic(c, key, 0, -(o.top || 0), w, o.ih || 'auto', { objectFit: 'fill', height: 'auto' }); im.style.width = w + 'px'; c._im = im; return c;
}
// a quote close-up, cropped to its paragraph, with a highlighter that sweeps on the spoken words
const QM = window.QUOTES || {};
function quote(parent, k, x, y, w, o = {}) {
  const q = QM[k], s = w / q.w, padv = o.padv ?? 34, [bx, by, bw, bh] = q.box.map(v => v * s);
  const top = Math.max(0, by - padv), hgt = Math.min(q.h * s - top, bh + 2 * padv);
  const c = box(parent, x, y, w, hgt, Object.assign({ overflow: 'hidden', background: '#fff', transformOrigin: '50% 50%' }, o.css || {}), 'shot');
  pic(c, 'pq_' + k, 0, -top, w, q.h * s, { objectFit: 'fill' });
  const hls = (o.hl || [[0, 1]]).map(([a, b]) => box(c, bx - 6, by - top + bh * a, 0, bh * (b - a), { background: 'rgba(255,212,59,.55)', mixBlendMode: 'multiply' }));
  c._hl = hls; c._bw = bw + 12; c._h = hgt; return c;
}
function hlAt(c, t, i, t0, t1) { c._hl[i].style.width = c._bw * r(t, t0, t1, E.inout) + 'px'; }
// a counter that rolls on its words
function count(el, t, t0, t1, v, fmt = x => Math.round(x).toLocaleString('en-US')) { el.textContent = fmt(v * r(t, t0, t1, E.out)); }
// a paper card with typeset text
function card(parent, x, y, w, h, html, css = {}) { return box(parent, x, y, w, h, Object.assign({ padding: '40px 48px', transformOrigin: '50% 50%' }, css), 'paper', html); }
// slide/drop in: el arrives at t0 from (dx, dy), with a small rotation
function inAt(el, t, t0, o = {}) {
  const p = r(t, t0, t0 + (o.d || .32), o.e || E.out5);
  tf(el, { x: (1 - p) * (o.dx || 0), y: (1 - p) * (o.dy ?? 700), r: (o.r || 0) + (1 - p) * (o.rr || 6), s: o.s ?? 1, o: t >= t0 ? (o.o ?? 1) : 0 });
  return p;
}
// pop in (scale from big), stays
function popAt(el, t, t0, rot = 0, big = 1.5) { tf(el, { o: t >= t0 ? 1 : 0, s: big - (big - 1) * r(t, t0, t0 + .14, E.out5), r: rot }); }

// ============ scenes ============
const SC = [];
function scene(t0, t1, build, update, note, cam = {}) {
  const el = mk('div', WORLD, {}, 'scene');
  const cv = mk('div', el, { left: 0, top: 0, width: '1920px', height: '1080px', transformOrigin: cam.o || '50% 50%' });
  const s = { t0, t1, el, cv, note, cam };
  s.P = (cam.p || []).map(p => Array.isArray(p) ? p : [p, 1]); s.P.forEach(p => CUES.punch.push(p));
  s.ctx = build(cv) || {}; s.update = update; SC.push(s); return s;
}
function camApply(s, t) {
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
const CHAP = [];   // [t, name]: the chapter list the review page reads (window.CHAPTERS)
