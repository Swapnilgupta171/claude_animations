// ============ engine ============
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
function tf(el, o) {                 // o: x y s sx sy r o blur
  el.style.transform = `translate(${o.x || 0}px,${o.y || 0}px) rotate(${o.r || 0}deg) scale(${o.sx ?? o.s ?? 1},${o.sy ?? o.s ?? 1})`;
  if (o.o !== undefined) el.style.opacity = o.o;
  if (o.f !== undefined) el.style.filter = o.f;
}
const show = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };

// --- videos: one element per clip, re-parented into whichever slot is live ---
const VID = {};
function vslot(parent, key, x, y, w, h, css = {}) { return box(parent, x, y, w, h, Object.assign({ overflow: 'hidden', background: '#000' }, css)); }
let PLAYING = false;
const VUSE = {};                     // per frame: key -> {slot, ct, run}
function useVid(key, slot, ct, run = true) { VUSE[key] = { slot, ct, run }; }
function syncVids(scrub) {
  for (const k in VID) {
    const v = VID[k], u = VUSE[k];
    if (!u) { if (!v.paused) v.pause(); continue; }
    if (v.parentNode !== u.slot) { u.slot.appendChild(v); }
    const ct = clamp(u.ct, 0, (v.duration || 99) - 0.05);
    const live = PLAYING && u.run && !scrub;
    if (!live) { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - ct) > 0.03) v.currentTime = ct; }
    else { if (Math.abs(v.currentTime - ct) > 0.25) v.currentTime = ct; if (v.paused) v.play().catch(() => { }); }
  }
}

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
    Object.assign(this.el.style, { width: w + 'px', height: h + 'px', left: (o.x - w / 2) + 'px', top: (o.y - h) + 'px', opacity: op, visibility: op > 0 ? 'visible' : 'hidden' });
    this.el.style.transform = `translateY(${dy + bob}px) rotate(${rot}deg) scale(${(o.flip ? -1 : 1) * pop * (o.s || 1)},${pop * (o.s || 1)})`;
  }
  hide() { this.el.style.visibility = 'hidden'; }
}

// --- small reusable pieces ---
function tag(parent, text) { return mk('div', parent, {}, 'tag', text); }
function phone(parent, x, y, w, h) {   // a feed post: rounded frame + content slot + footer
  const p = box(parent, x, y, w, h, { borderRadius: '26px', background: '#0c0c0e', border: '3px solid #2a2a2e', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,.5)', transformOrigin: '50% 50%' });
  const scr = box(p, 0, 0, '100%', '100%', { overflow: 'hidden' });
  const foot = box(p, 0, h - 92, '100%', 92, { background: 'linear-gradient(transparent,rgba(0,0,0,.85))' });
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
  const L = p.getTotalLength ? 4000 : 4000; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p._L = L; return p;
}
function draw(p, prog) { p.style.strokeDashoffset = p._L * (1 - clamp(prog)); }
function ring(svg, cx, cy, rx, ry, rot = -8, stroke = '#e8382e', width = 8) {   // hand-drawn marker loop
  let d = ''; for (let i = 0; i <= 64; i++) { const a = (i / 60) * Math.PI * 2 - 1.2, j = 1 + Math.sin(i * 1.7) * .03; const xx = cx + Math.cos(a) * rx * j, yy = cy + Math.sin(a) * ry * j; d += (i ? 'L' : 'M') + xx.toFixed(1) + ' ' + yy.toFixed(1); }
  const p = path(svg, d, stroke, width); p.setAttribute('transform', `rotate(${rot} ${cx} ${cy})`); return p;
}
const fmtHMS = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };

// ============ the cut ============
const SC = [];
function scene(t0, t1, build, update, note) { const el = mk('div', STAGE, {}, 'scene'); const s = { t0, t1, el, note }; s.ctx = build(el) || {}; s.update = update; SC.push(s); return s; }
const INK = '#0f0f11', PAPER = '#f2eadb', RED = '#e8382e', YEL = '#ffd43b';

// ---- 1. COLD OPEN A: the real Speed clip, full frame. One cutaway: the real tower. ----
const T_SWIPE1 = 11.25, T_SPLIT = 19.62, T_FREEZE = 22.72;
scene(0, T_SWIPE1 + .36, el => {
  el.style.background = '#000';
  const slot = vslot(el, 'a1', 0, 0, 1920, 1080);
  const tower = pic(el, 'jinmao', 0, 0, 1920, 2560, { objectFit: 'fill' });
  const t1 = tag(el, 'IShowSpeed · YouTube live · Shanghai · Dec 7, 2026');
  const t2 = tag(el, 'Jin Mao Tower, Shanghai · photo: Reinhold Möller, CC BY-SA 4.0');
  return { slot, tower, t1, t2 };
}, (t, c, s) => {
  useVid('a1', c.slot, t);
  const tw0 = W('l02', 'eleven') - .05, tw1 = W('l02', 'in') + .05;   // "Eleven hundred feet above Shanghai"
  const onT = t >= tw0 && t < tw1; show(c.tower, onT);
  tf(c.tower, { y: K(t, [[tw0, -1480], [tw1, -260]], E.inout), s: K(t, [[tw0, 1.04], [tw1, 1.0]]) });
  show(c.t1, !onT); show(c.t2, onT);
  tf(s.el, { y: -1080 * r(t, T_SWIPE1, T_SWIPE1 + .36, E.inout) });
}, 'Cold open. Real footage, full frame, nothing on top but a source tag. The clip plays with its own sound before the voice speaks. One 1.5 s cutaway to a real photo of the tower on "eleven hundred feet".');

// ---- 2. COLD OPEN B: swipe up (like a feed) to the GTA 6 dog clip ----
scene(T_SWIPE1, T_SPLIT, el => {
  el.style.background = '#000';
  pic(el, 'b1_f1', -100, -100, 2120, 1280, { filter: 'blur(38px) brightness(.42) saturate(1.2)' });
  const slot = vslot(el, 'b1', 555, 0, 810, 1080, { boxShadow: '0 0 80px rgba(0,0,0,.6)' });
  tag(el, 'GTA 6 (Rockstar Games) · clip posted by @SourceVI on X · Nov 19, 2026');
  return { slot };
}, (t, c, s) => {
  useVid('b1', c.slot, t - T_SWIPE1 + .2);
  tf(s.el, { y: 1080 * (1 - r(t, T_SWIPE1, T_SWIPE1 + .36, E.inout)) });
}, 'Swipe up, the way the viewer met these clips: on a feed. The vertical clip stays vertical, with a blurred copy behind it.');

// ---- 3. SPLIT + FREEZE + THE GHOST CUTS IN ----
const T_BAR = Le('l07') + .12;
scene(T_SPLIT, T_BAR, el => {
  el.style.background = '#000';
  const L = vslot(el, 'a1', 0, 0, 957, 1080), R = vslot(el, 'b1', 963, 0, 957, 1080);
  const veil = box(el, 0, 0, 1920, 1080, { background: 'rgba(15,15,17,0)' });
  const g = new Ghost(el);
  return { L, R, veil, g };
}, (t, c) => {
  const fz = t >= T_FREEZE, tc = Math.min(t, T_FREEZE);
  useVid('a1', c.L, 9.6 + (tc - T_SPLIT), !fz); useVid('b1', c.R, 4.6 + (tc - T_SPLIT), !fz);
  const g = r(t, T_FREEZE, T_FREEZE + .25);
  const f = `grayscale(${g}) brightness(${1 - .5 * g}) contrast(${1 + .1 * g})`;
  c.L.style.filter = f; c.R.style.filter = f;
  tf(c.L, { s: 1 - .03 * g }); tf(c.R, { s: 1 - .03 * g });
  const look = t > W('l07', 'never') - .3;
  c.g.set(t, { state: 'skeptic', x: look ? 1180 : 960, y: 1150, h: 900, pop: T_FREEZE + .15, flip: look, seed: 1 });
}, 'Both clips freeze and drain to grey: the ghost interrupts. It is big and close, and it turns to look at the stream it is talking about.');

// ---- 4. THE STREAM, MEASURED: 5:39:54 vs the seconds you saw ----
const T_GTA1 = Le('l09') + .55;
scene(T_BAR, T_GTA1, el => {
  el.style.background = INK;
  const thumb = box(el, 480, 90, 960, 540, { overflow: 'hidden', borderRadius: '6px' }, 'shot');
  pic(thumb, 'a1_f1', 0, 0, 960, 540);
  box(thumb, 22, 22, 74, 34, { background: RED, color: '#fff', font: '800 20px Arial', textAlign: 'center', lineHeight: '34px', borderRadius: '4px' }, '', 'LIVE');
  mk('div', el, { left: '480px', top: '646px', width: '960px', font: '26px Segoe UI,Arial', color: '#bbb' }, '', 'irl stream in China 🇨🇳 Shanghai  ·  IShowSpeed');
  const grp = box(el, 160, 770, 1600, 30, {});
  const track = box(grp, 0, 0, 1600, 30, { background: '#2b2b30', borderRadius: '4px', transformOrigin: '0 50%' });
  const fill = box(track, 0, 0, 1600, 30, { background: RED, transformOrigin: '0 50%', borderRadius: '4px' });
  const seen = box(track, 1600 * 41.5 / 20394, -6, 1600 * 9 / 20394, 42, { background: YEL, opacity: 0 });
  const l0 = mk('div', el, { left: '160px', top: '820px', font: '700 30px Consolas,monospace', color: '#888' }, '', '0:00:00');
  const l1 = mk('div', el, { left: '1460px', top: '820px', width: '300px', textAlign: 'right', font: '700 46px Consolas,monospace', color: PAPER }, '', '0:00:00');
  const lab = mk('div', el, { left: '0px', top: '690px', width: '1920px', textAlign: 'center', color: YEL }, 'cond', '<span style="font-size:64px">the part you saw</span>');
  const src = tag(el, 'Stream length: YouTube, 5 h 39 min 54 s');
  const g = new Ghost(el);
  return { track, fill, seen, l1, lab, thumb, g, src };
}, (t, c) => {
  const f0 = W('l08', 'five'), f1 = Le('l08') + .25, p = r(t, f0, f1, E.inout);
  tf(c.fill, { sx: p }); c.l1.textContent = fmtHMS(20394 * p);
  // "You saw a few seconds": the bar zooms ~150x around the part that reached you
  const z0 = W('l09', 'saw'), z = r(t, z0, z0 + 1.1, E.inout), zoom = Math.pow(150, z);
  const ox = 1600 * (41.5 + 4.5) / 20394;
  c.track.style.transformOrigin = ox + 'px 50%'; tf(c.track, { sx: zoom, x: (800 - ox) * z });
  tf(c.seen, { o: r(t, z0 + .5, z0 + .8) });
  tf(c.thumb, { o: 1 - .75 * z, y: -30 * z });
  tf(c.lab, { o: r(t, z0 + .9, z0 + 1.2), y: 14 * (1 - r(t, z0 + .9, z0 + 1.2)) });
  c.g.set(t, { state: 'shock', x: 1700, y: 1100, h: 330, flip: true, pop: W('l09', 'few') - .1, seed: 2 });
}, 'Real numbers instead of a drawing: the stream\'s length fills the bar and counts to 5:39:54. On "a few seconds" the bar zooms about 150x until the sliver you actually saw becomes visible. The ghost only peeks in to react.');

// ---- 5. GTA 6: never played it ----
const T_HEAD = Le('l10') + .3;
scene(T_GTA1, T_HEAD, el => {
  el.style.background = INK;
  const card = box(el, 250, 70, 600, 800, { overflow: 'hidden', borderRadius: '8px' }, 'shot');
  pic(card, 'b1_f2', 0, 0, 600, 800);
  const cap = mk('div', el, { left: '250px', top: '900px', width: '600px', font: '600 26px Consolas,monospace', color: '#aaa', textAlign: 'center' }, '', 'GTA 6 · out Nov 19, 2026');
  const g = new Ghost(el);
  return { card, g };
}, (t, c) => {
  tf(c.card, { r: -2, s: K(t, [[T_GTA1, 1.0], [T_HEAD, 1.04]], E.lin), x: 0 });
  c.g.set(t, { state: 'front', x: 1360, y: 1090, h: 700, pop: T_GTA1 + .1, seed: 3 });
}, 'A real frame from the game beside the ghost, now talking to camera like a presenter.');

// ---- 6. "Me neither. I'm a voice in your head." The ghost alone, close. ----
const T_KNOW = Le('l11') + .35;
scene(T_HEAD, T_KNOW, el => {
  el.style.background = PAPER;
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 60%, #fff7e6 0%, #e9dcc4 70%)' });
  const g = new Ghost(el);
  const foot = mk('div', el, { left: '1240px', top: '960px', font: '24px Consolas,monospace', color: '#6b5f4d' }, '', '*has never owned a console');
  return { g, foot };
}, (t, c) => {
  const pin = W('l11', 'ps5'), s = 1 + .2 * r(t, pin - .05, pin + .12, E.out5);
  c.g.set(t, { state: 'whisper', x: 960, y: 1180, h: 980 * s, seed: 4 });
  tf(c.foot, { o: r(t, pin + .3, pin + .5) });
}, 'The one pure "talking head" beat: cream, warm, close. A hard punch-in on the joke (PS5), and a deadpan footnote.');

// ---- 7. "So why does your brain already know them?" Real headlines land on the desk ----
const T_TITLE = Le('l12') + .5;
scene(T_KNOW, T_TITLE, el => {
  el.style.background = '#16161a';
  const a = box(el, 110, 120, 960, 666, { overflow: 'hidden' }, 'shot'); pic(a, 'pg_earlygame', 0, 0, 960, 666, { objectPosition: 'top' });
  const b = box(el, 850, 300, 960, 666, { overflow: 'hidden' }, 'shot'); pic(b, 'pg_gameinformer', 0, 0, 960, 666, { objectPosition: 'top' });
  const la = mk('div', el, { left: '110px', top: '800px', font: '22px Consolas,monospace', color: '#999' }, '', 'EarlyGame · Dec 7, 2026');
  const lb = mk('div', el, { left: '850px', top: '980px', font: '22px Consolas,monospace', color: '#999' }, '', 'Game Informer · Nov 25, 2026');
  const g = new Ghost(el);
  return { a, b, la, lb, g };
}, (t, c) => {
  const ta = T_KNOW + .1, tb = W('l12', 'your') - .1;
  [[c.a, ta, -3], [c.b, tb, 2.5]].forEach(([e, t0, rot]) => { const p = r(t, t0, t0 + .4, E.out5); tf(e, { y: (1 - p) * 900, r: rot + (1 - p) * 6, o: t >= t0 ? 1 : 0, s: 1 + .02 * r(t, t0, T_TITLE, E.lin) }); });
  tf(c.la, { o: r(t, ta + .3, ta + .5) }); tf(c.lb, { o: r(t, tb + .3, tb + .5) });
  c.g.set(t, { state: 'think', x: 1730, y: 1110, h: 330, pop: W('l12', 'brain') - .2, seed: 5, flip: true });
}, 'Real headlines, not drawings. They fall onto the desk: you know these stories because they were everywhere, not because you watched.');

// ---- 8. TITLE. Held still. Then the ghost introduces itself and puts on the hat. ----
const T_CLIP = Le('l15') + .95;
scene(T_TITLE, T_CLIP, el => {
  el.style.background = '#000';
  const L = pic(el, 'a1_f1', 0, 0, 960, 1080, { filter: 'grayscale(.35) brightness(.42)' });
  const R = pic(el, 'b1_f2', 960, 0, 960, 1080, { filter: 'grayscale(.35) brightness(.42)' });
  const T = box(el, 0, 0, 1920, 1080, { transformOrigin: '50% 30%' });
  const top = mk('div', T, { left: '0px', top: '300px', width: '1920px', textAlign: 'center', color: PAPER, fontSize: '54px', letterSpacing: '.06em' }, 'cond', 'Why the algorithm keeps showing you');
  const a = mk('div', T, { left: '0px', top: '380px', width: '1920px', textAlign: 'center', color: YEL, fontSize: '230px' }, 'cond', 'IShowSpeed');
  const b = mk('div', T, { left: '0px', top: '600px', width: '1920px', textAlign: 'center', color: '#fff', fontSize: '230px' }, 'cond', '<span style="color:' + RED + '">&amp;</span> GTA 6');
  const name = box(el, 1150, 690, 300, 58, { background: RED, color: PAPER, fontSize: '40px', textAlign: 'center', lineHeight: '62px' }, 'cond', 'your hunch');
  const g = new Ghost(el, 30);
  return { L, R, T, a, b, top, name, g };
}, (t, c) => {
  const s = K(t, [[T_TITLE, 1.0], [T_CLIP, 1.06]], E.lin); tf(c.L, { s }); tf(c.R, { s });
  tf(c.a, { o: t >= W('l13', 'speed') - .25 ? 1 : 0 }); tf(c.b, { o: t >= W('l13', 'and') ? 1 : 0 });
  const up = r(t, Lt('l14') - .3, Lt('l14') + .2, E.inout);
  tf(c.T, { y: -230 * up, s: 1 - .42 * up });
  const st = t < W('l14', 'wait') ? 'front' : t < W('l14', 'why') ? 'shock' : t < Lt('l15') ? 'confused' : 'detect';
  c.g.set(t, { state: st, x: 960, y: 1080, h: 560, pop: Lt('l14') - .15, exit: Le('l15') + .45, seed: 6 });
  tf(c.name, { o: t > W('l14', 'hunch') && t < Lt('l15') ? 1 : 0, r: -3 });
}, 'Title, held still over two real frames. Serious. Then the title steps back and the ghost introduces itself; on "let\'s find out" it pops into the detective hat and leaves.');

// ---- 9. HOW A CLIP REACHES YOU: stream -> cut -> post -> everyone posts ----
const T_DOC = Lt('l20') - .1;
const GRID = []; for (let rr = 0; rr < 3; rr++) for (let cc = 0; cc < 7; cc++) GRID.push([cc, rr]);
scene(T_CLIP, T_DOC, el => {
  el.style.background = INK;
  const top = box(el, 0, 0, 1920, 1080, {});
  const thumb = box(top, 600, 80, 720, 405, { overflow: 'hidden', borderRadius: '6px' }, 'shot'); pic(thumb, 'a1_f1', 0, 0, 720, 405);
  box(thumb, 18, 18, 64, 30, { background: RED, color: '#fff', font: '800 18px Arial', textAlign: 'center', lineHeight: '30px', borderRadius: '4px' }, '', 'LIVE');
  const cv = mk('canvas', top, { left: '160px', top: '560px' }); cv.width = 1600; cv.height = 150;
  const x2 = cv.getContext('2d'); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const x = i * 4; let h = 10 + rnd() * 40 + (rnd() > .93 ? rnd() * 60 : 0); if (Math.abs(x - 1090) < 14) h = 140; x2.fillStyle = Math.abs(x - 1090) < 14 ? '#ffd43b' : '#4a4a52'; x2.fillRect(x, 150 - h, 2.5, h); }
  const bar = box(top, 160, 730, 1600, 30, { background: RED, borderRadius: '4px' });
  mk('div', top, { left: '160px', top: '778px', font: '700 30px Consolas,monospace', color: '#888' }, '', '0:00:00');
  mk('div', top, { left: '1460px', top: '778px', width: '300px', textAlign: 'right', font: '700 30px Consolas,monospace', color: PAPER }, '', '5:39:54');
  const svg = svgEl(top, 1920, 1080);
  const cutA = path(svg, 'M 1240 690 L 1240 800', YEL, 6), cutB = path(svg, 'M 1268 690 L 1268 800', YEL, 6);
  const chunk = box(el, 1240, 730, 28, 30, { background: YEL, borderRadius: '3px' });
  const ph = phone(el, 820, 130, 280, 500);
  const vs = box(ph.scr, -170, 0, 620, 500, {});
  const tiles = GRID.map(([cc, rr], i) => { const p = phone(el, 0, 0, 200, 356); pic(p.scr, ['a1_f1', 'a1_f2', 'a1_f3'][i % 3], i % 2 ? -230 : -200, 0, 632, 356, { transform: i % 4 === 1 ? 'scale(1.35)' : '' }); if (i % 3 === 1) box(p.scr, 20, 40, 160, 26, { background: '#fff', borderRadius: '4px', opacity: .9 }); return p.p; });
  const dim = box(el, 0, 0, 1920, 1080, { background: 'rgba(10,10,12,.72)' });
  const word = mk('div', el, { left: '0px', top: '380px', width: '1920px', textAlign: 'center', color: PAPER, fontSize: '250px' }, 'cond', 'clippers');
  const svg2 = svgEl(el, 1920, 1080); const loops = [ring(svg2, 960, 450, 460, 150, -3, YEL, 9)];
  const g = new Ghost(el, 30);
  return { top, thumb, cutA, cutB, chunk, ph, vs, tiles, dim, word, loops, g };
}, (t, c) => {
  const tc = W('l17', 'cuts'), tp = W('l17', 'posts');
  draw(c.cutA, r(t, tc - .05, tc + .12)); draw(c.cutB, r(t, tc + .05, tc + .2));
  // the chunk lifts out and becomes a post
  const m = r(t, tc + .45, tp, E.inout);
  Object.assign(c.chunk.style, { left: mix(1240, 820, m) + 'px', top: mix(730, 130, m) + 'px', width: mix(28, 280, m) + 'px', height: mix(30, 500, m) + 'px', borderRadius: mix(3, 26, m) + 'px', opacity: t < tp ? 1 : 0 });
  tf(c.top, { o: 1 - r(t, tp - .2, tp + .3), y: -40 * r(t, tp - .2, tp + .3) });
  // feed: one post -> another -> everyone
  const a1 = W('l18', 'another'), a2 = W('l18', 5);
  const shrink = r(t, a1 - .15, a1 + .35, E.inout);
  show(c.ph.p, t >= tp && t < a2 + .2);
  useVid('a1', c.vs, 2 + ((t - tp) % 4));
  tf(c.ph.p, { s: 1 - .29 * shrink, x: -280 * shrink, o: t >= tp ? 1 : 0 });
  c.tiles.forEach((e, i) => {
    const [cc, rr] = GRID[i]; let t0 = a2 + .03 * i; if (i === 10) t0 = a1;   // the "another account" post lands first
    const x = 75 + cc * 250, y = 30 + rr * 350 + (cc % 2 ? 30 : 0);
    e.style.left = x + 'px'; e.style.top = y + 'px';
    const p = r(t, t0, t0 + .3, E.back); tf(e, { s: .3 + .7 * p, o: t >= t0 ? 1 : 0 });
  });
  if (t >= a1 && t < a2) { c.tiles[10].style.left = '1080px'; c.tiles[10].style.top = '210px'; }
  const tcl = W('l19', 'people');
  tf(c.dim, { o: r(t, tcl, tcl + .5) * (t >= tcl ? 1 : 0) });
  tf(c.word, { o: r(t, W('l19', 'clippers') - .05, W('l19', 'clippers') + .15), s: 1 + .03 * r(t, W('l19', 'clippers'), T_DOC, E.lin) });
  draw(c.loops[0], r(t, W('l19', 'clippers') + .35, W('l19', 'clippers') + .9));
  c.g.set(t, { state: 'detect', x: 250, y: 1110, h: 420, pop: tcl - .1, seed: 7 });
}, 'How a clip travels, shown with the real material: the real stream, its length, the loudest peak cut out, one post, then a wall of posts (the one deliberately busy moment). Then everything dims and one word holds.');

// ---- 10. THE RECEIPT: the real Bloomberg story (reprint) ----
const T_CR = Lt('l22') - .1;
scene(T_DOC, T_CR, el => {
  el.style.background = '#1a1a1e';
  const doc = box(el, 210, 70, 1500, 1042, { overflow: 'hidden', transformOrigin: '30% 40%' }, 'shot');
  pic(doc, 'pg_spokesman', 0, 0, 1500, 1042);
  const hl = box(doc, 30, 412, 0, 52, { background: 'rgba(255,212,59,.55)', mixBlendMode: 'multiply' });
  const mb = box(el, 1330, 330, 430, 560, { padding: '16px 16px 70px', background: '#fff' }, 'shot');
  pic(mb, 'mrbeast', 16, 16, 398, 474);
  mk('div', mb, { left: '16px', top: '500px', width: '398px', font: '18px Consolas,monospace', color: '#555' }, '', 'MrBeast, 2026 · photo: Tyren Redd, CC BY 4.0');
  const src = tag(el, 'Bloomberg, Oct 28, 2025 · reprinted by The Spokesman-Review');
  return { doc, hl, mb };
}, (t, c) => {
  const p = r(t, T_DOC, T_DOC + .45, E.out5);
  tf(c.doc, { y: (1 - p) * 700, r: -1, s: K(t, [[T_DOC, 1.0], [T_CR, 1.09]], E.lin) });
  c.hl.style.width = 515 * r(t, W('l21', 'bloomberg'), W('l21', 'reported') + .35, E.inout) + 'px';
  const pm = r(t, W('l21', 'mister') - .1, W('l21', 'mister') + .3, E.out5);
  tf(c.mb, { x: (1 - pm) * 700, r: 4, o: t > W('l21', 'mister') - .1 ? 1 : 0 });
}, 'A receipt, held. The real article, a slow push, and a highlighter on the headline when the voice says "Bloomberg reported". No ghost: the fact speaks.');

// ---- 11. GTA 6 got the same treatment: the marketplace's own page + its numbers ----
const T_WHO = Lt('l25') - .15;
scene(T_CR, T_WHO, el => {
  el.style.background = INK;
  const shot = box(el, 260, 80, 1400, 972, { overflow: 'hidden' }, 'shot'); pic(shot, 'pg_contentrewards', 0, 0, 1400, 972);
  const card = box(el, 960, 120, 830, 820, { padding: '40px' }, 'paper');
  const hdr = mk('div', card, { left: '44px', top: '40px', width: '740px', font: '700 24px Consolas,monospace', color: '#6b5f4d', lineHeight: '1.4' }, '', 'PER THE MARKETPLACE\'S OWN PAGE<br>NOV 22, 2026 · 3 DAYS AFTER LAUNCH');
  const row = (y, big, small, col) => { const w = box(card, 44, y, 760, 200, {}); mk('div', w, { left: '0px', top: '0px', color: col, fontSize: '150px' }, 'cond', big); mk('div', w, { left: '0px', top: '140px', font: '600 30px Segoe UI,Arial', color: '#333' }, '', small); return w; };
  const r1 = row(150, '13', 'GTA 6 clipping campaigns', '#141414');
  const r2 = row(370, '0', 'approved clips', '#141414');
  const r3 = row(590, '0', 'views, about', RED);
  const src = tag(el, 'Content Rewards (a clipping marketplace), its own page, Dec 2026 · one source');
  return { shot, card, hdr, r1, r2, r3 };
}, (t, c) => {
  const pin = r(t, T_CR, T_CR + .45, E.out5);
  const mv = r(t, Lt('l23') - .2, Lt('l23') + .4, E.inout);
  tf(c.shot, { y: (1 - pin) * 900, x: -200 * mv, s: 1 - .42 * mv, r: -2 * mv });
  tf(c.card, { o: r(t, Lt('l23'), Lt('l23') + .3), y: 30 * (1 - r(t, Lt('l23'), Lt('l23') + .4)) });
  tf(c.hdr, { o: r(t, W('l23', 'three') - .1, W('l23', 'three') + .2) });
  tf(c.r1, { o: r(t, W('l23', '13') - .1, W('l23', '13') + .15) });
  const n2 = W('l23', 'over'), p2 = r(t, n2, n2 + 1.1, E.out);
  tf(c.r2, { o: r(t, n2 - .1, n2 + .1) }); c.r2.firstChild.textContent = Math.round(13494 * p2).toLocaleString('en-US');
  const n3 = W('l24', 'more'), p3 = r(t, n3, n3 + 1.4, E.out);
  tf(c.r3, { o: r(t, n3 - .1, n3 + .1) }); c.r3.firstChild.textContent = (153.9 * p3).toFixed(1) + 'M';
}, 'The real page first (so you see who is saying it), then its numbers set as a clean card. Each number lands on the word that says it, then the card holds.');

// ---- 12. Who was paying? Not Rockstar. "I looked. I didn't find one." ----
const T_DIST = Lt('l28') - .15;
scene(T_WHO, T_DIST, el => {
  el.style.background = INK;
  const head = mk('div', el, { left: '160px', top: '120px', font: '700 30px Consolas,monospace', color: '#999' }, '', 'WHO WAS PAYING FOR GTA 6 CLIPS? (per the marketplace)');
  const names = ['streamer<br>teams', 'clipping<br>agencies', 'music<br>teams', 'Rockstar'];
  const cards = names.map((n, i) => { const k = box(el, 160 + i * 410, 230, 370, 300, { display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }, 'paper'); mk('div', k, { position: 'relative', fontSize: '78px', color: i === 3 ? '#777' : '#141414' }, 'cond', n); return k; });
  const svg = svgEl(el, 1920, 1080);
  const x1 = path(svg, 'M 1420 290 L 1740 470', RED, 14), x2 = path(svg, 'M 1740 290 L 1420 470', RED, 14);
  const not = mk('div', el, { left: '1460px', top: '560px', color: RED, fontSize: '96px', fontStyle: 'italic' }, 'cond', 'not them');
  const note = box(el, 1000, 250, 760, 560, { padding: '44px' }, 'paper');
  mk('div', note, { left: '44px', top: '36px', font: '700 26px Consolas,monospace', color: RED }, '', 'CASE NOTE · DEC 2026');
  const typed = mk('div', note, { left: '44px', top: '100px', width: '670px', font: '30px Consolas,monospace', color: '#141414', lineHeight: '1.45' });
  const stamp = mk('div', note, { left: '120px', top: '370px', border: '7px solid ' + RED, color: RED, padding: '6px 24px', fontSize: '70px' }, 'cond', 'no report found');
  const g = new Ghost(el, 30);
  return { head, cards, x1, x2, not, note, typed, stamp, g };
}, (t, c) => {
  const ts = [W('l25', 'streamer'), W('l25', 'clipping'), W('l25', 'music'), W('l26', 'not')];
  const away = r(t, Lt('l27') - .3, Lt('l27') + .2, E.inout);
  c.cards.forEach((k, i) => { const p = r(t, ts[i] - .08, ts[i] + .25, E.out5); tf(k, { y: (1 - p) * -60 - away * 700, r: [-2, 1.5, -1, 2][i], o: (t >= ts[i] - .08 ? p : 0) }); });
  tf(c.head, { o: r(t, T_WHO, T_WHO + .3) * (1 - away) });
  const sx = W('l26', 'rockstar') + .15; draw(c.x1, r(t, sx, sx + .2)); draw(c.x2, r(t, sx + .2, sx + .4));
  const sv = svgEl; c.x1.parentNode.style.transform = `translateY(${-away * 700}px)`;
  tf(c.not, { o: r(t, sx + .4, sx + .6) * (1 - away), y: -away * 700 });
  tf(c.note, { o: r(t, Lt('l27'), Lt('l27') + .3), y: 40 * (1 - r(t, Lt('l27'), Lt('l27') + .4)), r: 1.5 });
  const msg = 'Looked for: a credible report that Rockstar or Take-Two pays clippers.\n\nFound:';
  const n = Math.floor(msg.length * r(t, W('l27', 'looking'), W('l27', 'clips') + .2, E.lin));
  c.typed.innerHTML = msg.slice(0, n).replace(/\n/g, '<br>') + (t > Lt('l27') && n < msg.length && (t * 3 % 1) < .5 ? '▌' : '');
  const st = W('l27', 'find'); tf(c.stamp, { o: t >= st ? 1 : 0, s: 1 + .6 * (1 - r(t, st, st + .15, E.out)), r: -6 });
  c.g.set(t, { state: t < W('l27', 'didnt') ? 'detect' : 'confused', x: 560, y: 1110, h: 640, pop: Lt('l27') - .1, seed: 8 });
}, 'The marketplace\'s list of who paid lands as index cards on each word. "Rockstar" gets struck out. Then an honest beat: the ghost\'s case note, typed live, stamped "no report found".');

// ---- 13. Not villains. Distributors. The real soda machine. ----
const T_TURN = Lt('l30') - .3;
scene(T_DIST, T_TURN, el => {
  el.style.background = PAPER;
  const w1 = mk('div', el, { left: '0px', top: '250px', width: '1920px', textAlign: 'center', color: '#141414', fontSize: '230px' }, 'cond', 'villains');
  const w2 = mk('div', el, { left: '0px', top: '520px', width: '1920px', textAlign: 'center', color: RED, fontSize: '230px' }, 'cond', 'distributors');
  const svg = svgEl(el, 1920, 1080); const strike = path(svg, 'M 640 360 C 900 340, 1100 380, 1290 345', RED, 18);
  const g = new Ghost(el, 30);
  const photo = box(el, 0, 0, 1920, 1080, { overflow: 'hidden' }); const soda = pic(photo, 'soda', -40, -60, 2000, 1553, { objectFit: 'fill' });
  const pt = tag(photo, 'Soda machines, AMC Century City, Los Angeles · photo: Alexis Doine, CC0');
  const g2 = new Ghost(photo, 30);
  return { w1, w2, strike, g, photo, soda, g2 };
}, (t, c) => {
  tf(c.w1, { o: r(t, W('l28', 'clippers'), W('l28', 'clippers') + .2) });
  draw(c.strike, r(t, W('l28', 'villains') + .05, W('l28', 'villains') + .4));
  tf(c.w2, { o: r(t, W('l28', 'distributors') - .05, W('l28', 'distributors') + .15), s: 1 + .25 * (1 - r(t, W('l28', 'distributors') - .05, W('l28', 'distributors') + .2, E.out5)) });
  const ph = Lt('l29') - .1; show(c.photo, t >= ph);
  if (t < ph) c.g.set(t, { state: 'front', x: 1700, y: 1110, h: 400, pop: T_DIST + .05, seed: 9 }); else c.g.hide();
  tf(c.soda, { s: K(t, [[ph, 1.0], [T_TURN, 1.08]], E.lin) });
  c.g2.set(t, { state: 'cap', x: 1560, y: 1110, h: 560, pop: W('l29', 'its') - .1, seed: 10, flip: true });
}, 'One opinion, said plainly: "villains" struck out, "distributors" stamped. Then a real photo holds, with no graphics, until the ghost pops in wearing a delivery cap for the punchline.');

// ---- 14. THE TURN: one post, and you can't tell who put it there ----
const T_STREAM = Lt('l34') - .1;
scene(T_TURN, T_STREAM, el => {
  el.style.background = '#050506';
  const ph = phone(el, 760, 170, 400, 712);
  const img = pic(ph.scr, 'a1_f1', -400, 0, 1266, 712);
  const ad = box(ph.scr, 0, 0, 400, 712, { background: 'linear-gradient(160deg,#ffd43b,#ffb020)' });
  mk('div', ad, { left: '0px', top: '230px', width: '400px', textAlign: 'center', color: '#141414', fontSize: '150px' }, 'cond', 'AD');
  mk('div', ad, { left: '0px', top: '380px', width: '400px', textAlign: 'center', color: '#141414', font: '600 26px Segoe UI,Arial' }, '', 'a regular ad, the old kind');
  const skip = box(ad, 220, 560, 160, 56, { background: 'rgba(0,0,0,.75)', color: '#fff', font: '600 26px Segoe UI,Arial', textAlign: 'center', lineHeight: '56px' }, '', 'Skip ▸');
  const q = box(ph.foot, 18, 30, 34, 34, { borderRadius: '50%', background: '#e8382e', color: '#fff', font: '800 24px Arial', textAlign: 'center', lineHeight: '34px' }, '', '?');
  const who = mk('div', el, { left: '1220px', top: '430px', color: PAPER, fontSize: '110px' }, 'cond', '');
  const cur = svgEl(el, 40, 56, 0, 0); const cp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); cp.setAttribute('d', 'M2 2 L2 44 L13 34 L21 52 L28 49 L20 31 L36 31 Z'); cp.setAttribute('fill', '#fff'); cp.setAttribute('stroke', '#000'); cp.setAttribute('stroke-width', '3'); cur.appendChild(cp);
  return { ph, ad, skip, q, who, cur };
}, (t, c) => {
  tf(c.ph.p, { o: r(t, T_TURN + .2, T_TURN + 1.6, E.inout), s: K(t, [[T_TURN, .94], [Lt('l33'), 1.0]], E.lin) });
  tf(c.q, { o: r(t, W('l31', 'who'), W('l31', 'who') + .2) });
  const opts = [[W('l32', 'fan'), 'A fan?'], [W('l32', 'paid'), 'A paid<br>clipper?'], [W('l32', 'brand'), 'A brand?']];
  let txt = ''; opts.forEach(([tt, s]) => { if (t >= tt - .05) txt = s; }); if (t >= Lt('l33') - .2) txt = '';
  if (c.who._t !== txt) { c.who.innerHTML = txt; c.who._t = txt; }
  const ta = Lt('l33') - .1; show(c.ad, t >= ta && t < T_STREAM);
  const tk = W('l33', 'skip');
  const cx = K(t, [[ta + .2, 1500], [tk - .1, 1135]], E.inout), cy = K(t, [[ta + .2, 980], [tk - .1, 760]], E.inout);
  show(c.cur, t >= ta + .2); tf(c.cur, { x: cx, y: cy, s: t > tk && t < tk + .12 ? .85 : 1 });
  tf(c.skip, { f: t > tk ? 'brightness(1.8)' : 'none' });
}, 'The music drops out. One post on black, nothing else. The question marks land one at a time, always in the same spot. Then the old kind of ad, with a cursor that skips it.');

// ---- 15. The new kind: the ghost's own stream, with a logo and a can ----
const T_GAME = Lt('l35') - .2;
scene(T_STREAM, T_GAME, el => {
  el.style.background = '#050506';
  const fr = box(el, 310, 150, 1300, 732, { overflow: 'hidden', borderRadius: '10px', background: 'radial-gradient(circle at 40% 40%, #3b3450, #1b1825)', border: '4px solid #2a2a2e' });
  box(fr, 0, 600, 1300, 140, { background: '#5a3d2b' }); box(fr, 0, 596, 1300, 10, { background: '#7a5640' });
  box(fr, 24, 22, 74, 34, { background: RED, color: '#fff', font: '800 20px Arial', textAlign: 'center', lineHeight: '34px', borderRadius: '4px' }, '', 'LIVE');
  const g = new Ghost(fr, 5);
  const logo = box(fr, 1130, 24, 140, 70, { background: '#fff', borderRadius: '35px', color: RED, font: '900 36px Arial', textAlign: 'center', lineHeight: '70px', letterSpacing: '-1px' }, '', 'fizz<span style="font-size:16px;vertical-align:top">™</span>');
  const can = box(fr, 900, 470, 86, 150, { borderRadius: '12px', background: 'linear-gradient(90deg,#a8161a,#e8382e 40%,#ff6a5e 55%,#b81d20)', border: '4px solid #111', zIndex: 8 });
  box(can, 0, 0, 78, 16, { background: 'linear-gradient(90deg,#999,#eee,#999)', borderRadius: '8px 8px 0 0' });
  mk('div', can, { left: '0px', top: '52px', width: '78px', textAlign: 'center', color: '#fff', font: '900 22px Arial' }, '', 'fizz');
  const svg = svgEl(fr, 1300, 732); const l1 = ring(svg, 1200, 59, 100, 56, -6, YEL, 8), l2 = ring(svg, 943, 545, 86, 112, 4, YEL, 8);
  const label = mk('div', el, { left: '310px', top: '905px', font: '22px Consolas,monospace', color: '#888' }, '', 'made-up brand, for illustration');
  return { g, logo, can, l1, l2 };
}, (t, c) => {
  const tl = W('l34', 'logo'), tc = W('l34', 'can');
  c.g.set(t, { state: 'dj', x: 650, y: 690, h: 560, seed: 11, flip: t > tc + .2 });
  tf(c.logo, { o: t >= tl - .1 ? 1 : 0, s: 1 + .3 * (1 - r(t, tl - .1, tl + .1, E.out)) });
  draw(c.l1, r(t, tl + .3, tl + .7));
  const pc = r(t, tc - .5, tc - .05, E.out5); tf(c.can, { x: (1 - pc) * 420, o: t > tc - .5 ? 1 : 0 });
  draw(c.l2, r(t, tc + .45, tc + .9));
}, 'The thesis, shown with our own cartoon so no real person is implied: the ghost streams, a logo appears in the corner, a can slides onto the desk. Yellow marker loops point at each.');

// ---- 16. THE GAME, TEASED ----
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
  tf(c.rays, { r: t * 6 });
  c.g.set(t, { state: 'magic', x: 470, y: 1100, h: 700, pop: T_GAME + .15, seed: 12, r: t > W('l38', 'hunch') ? -4 : 0 });
  const td = W('l36', 'three'); c.cards.forEach((k, i) => { const t0 = td + i * .14, p = r(t, t0, t0 + .35, E.out5); tf(k, { x: (1 - p) * 900, r: (1 - p) * 25 + [-3, 1, 3][i], o: t >= t0 ? 1 : 0 }); });
  const ts = W('l36', 6), pt = r(t, ts, ts + 1.6, E.lin);
  tf(c.tm, { o: (t >= ts - .1 ? 1 : 0) * (1 - r(t, ts + 1.9, ts + 2.2)), s: 1 + .2 * (1 - r(t, ts - .1, ts + .1)) });
  draw(c.arc, 1 - pt); c.num.textContent = String(Math.max(1, 3 - Math.floor(pt * 3)));
  const o1 = W('l37', 'organic'), o2 = W('l37', 'marketing');
  [[c.b1, o1], [c.b2, o2]].forEach(([b, tt]) => { const p = r(t, tt - .05, tt + .12, E.out5); tf(b, { o: t >= tt - .05 ? 1 : 0, s: 1.5 - .5 * p, r: b === c.b1 ? -2 : 2 }); });
  tf(c.black, { o: r(t, TOTAL - 1.6, TOTAL - .9, E.inout) });
}, 'Fun on purpose: red, a slow sunburst, the ghost as a game-show host. Three round cards deal in, a 3-second timer runs once, and the two answers slam in. It ends on the promise of the game.');

// ============ player ============
const NOTES = SC.map(s => [s.t0, s.note]);
const audio = new Audio();
let CC = true;
function render(t, scrub = false) {
  for (const k in VUSE) delete VUSE[k];
  for (const s of SC) { const on = t >= s.t0 && t < s.t1; s.el.style.display = on ? 'block' : 'none'; if (on) s.update(t, s.ctx, s); }
  syncVids(scrub);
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
  for (const k of ['a1', 'b1']) { const v = document.createElement('video'); v.src = A['v_' + k]; v.muted = true; v.playsInline = true; v.preload = 'auto'; Object.assign(v.style, { width: '100%', height: '100%', objectFit: 'cover', left: 0, top: 0 }); VID[k] = v; await new Promise(res => { v.onloadeddata = res; v.load(); }); }
  audio.src = A['mix']; audio.preload = 'auto';
  // preload every ghost sprite
  await Promise.all(Object.keys(A).filter(k => k.startsWith('g_') || !k.startsWith('v_')).map(k => new Promise(res => { if (k === 'mix') return res(); const i = new Image(); i.onload = i.onerror = res; i.src = A[k]; })));
  document.getElementById('loading').remove();
  fit(); window.addEventListener('resize', fit);
  // section ticks on the scrub bar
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
// for the storyboard capture: render a still at time t and wait for the videos to land
window.__seek = async t => {
  audio.pause(); PLAYING = false; audio.currentTime = t; render(t, true);
  await Promise.all(Object.values(VID).map(v => v.seeking ? new Promise(res => v.addEventListener('seeked', res, { once: true })) : 0));
  await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
};
const SCRIPT = /*SCRIPTTEXT*/;
boot();
