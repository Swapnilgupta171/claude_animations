// Shorts preview kit: timeline from voice/voice.json, word-locked cues, captions, Nudge sprites with lip sync,
// the sound mix built in the browser (voice + Wyzowl SFX + a bed made in code), and frame drawing at any time T.
// Load order: draw.js, kit.js, shots.js (defines SHORT), player.js.
// A new voice (ElevenLabs) only needs voice/<id>.wav + voice/voice.json in the same shape: reload and everything retimes.
'use strict';
const FPS = 30, SR = 48000;
const KIT_SFX = '/studio/sfx/wyzowl/';
var TL = { lines: [], words: [], vis: [] }, TOTAL = 0, SHOTS = [], CAPS = [], ACC = [], HITS = [], SCRIPT = {}, CHAPTERS = [], SFXLIST = [];
const GS = {}, GI = {};             // ghost sprite meta + images
let CUR = null;                     // shot being drawn
const fillBg = c => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
const eOut = u => 1 - (1 - clamp(u)) ** 3, eIn = u => clamp(u) ** 3;
const bump = (t, t0, d = .35) => t < t0 || t > t0 + d ? 0 : sin((t - t0) / d * Math.PI);
const wobble = (t, t0, f = 26, d = 7) => t < t0 ? 0 : sin((t - t0) * f) * Math.exp(-(t - t0) * d);
// keyframes: kf(t, [[t0, v0], [t1, v1, easeFn], ...])
function kf(t, keys) { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, va] = keys[i - 1], [b, vb, e = ease] = keys[i]; if (t <= b) return lerp(va, vb, e((t - a) / Math.max(1e-6, b - a))); } return keys[keys.length - 1][1]; }
const back = u => outBack(u, 1.8);

// ------------------------------------------------------------------ helpers shared by the shots
const K = {};
K.pop = (t, t0, dur = .26, k = 2) => t <= t0 ? .0001 : Math.max(.0001, outBack((t - t0) / dur, k));
K.go = (t, t0, dur = .3) => ease((t - t0) / dur);
K.shadow = (x, y, rx, ry, a = .35) => { ctx.fillStyle = `rgba(5,5,5,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); };
K.rays = (x, y, col, n = 18, a0 = 0) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 2600, a, a + TAU / n / 2); ctx.fill(); } };
K.cam = (cx, cy, s, fn, r = 0) => { ctx.save(); ctx.translate(cx, cy); if (r) ctx.rotate(r * Math.PI / 180); ctx.scale(s, s); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
K.sparkle = (x, y, r, t, k = 0, col = '#FFF9EC') => { const s = .6 + .4 * Math.abs(sin(t * 5 + k)); star(x, y, r * s, col, 6, 4, .3, t * .5 + k); };
K.speed = (x0, y0, x1, n, t, col = '#FFF9EC', lw = 10, hh = 900) => { for (let i = 0; i < n; i++) { const y = y0 + rnd(i) * hh, len = 160 + rnd(i + 9) * 260, x = x1 - ((t * 2600 + rnd(i + 3) * 2000) % (x1 - x0 + len)); L(`M${x},${y} h${len}`, lw, col); } };
K.vspeed = (x0, y0, w, n, t, col = 'rgba(255,249,236,.6)', lw = 8, dir = -1, v = 2600) => { for (let i = 0; i < n; i++) { const x = x0 + rnd(i) * w, len = 140 + rnd(i + 9) * 260, y = ((dir < 0 ? -1 : 1) * t * v + rnd(i + 3) * 2400) % 2400; L(`M${x},${dir < 0 ? 2100 - ((y + 2400) % 2400) : y - 200} v${len}`, lw, col); } };
K.stamp = (x, y, txt, r, u, col = C.red, size = 92) => { if (u <= 0) return; const k = lerp(2.2, 1, eOut(u / .7)); ctx.save(); ctx.globalAlpha *= clamp(u * 4); at(x, y, k, r, () => { ctx.font = `900 ${size}px Sign`; const w = ctx.measureText(txt).width + 70; R(-w / 2, -size * .72, w, size * 1.44, 14, 'rgba(255,249,236,.6)', 14, col); R(-w / 2 + 16, -size * .72 + 16, w - 32, size * 1.44 - 32, 8, null, 5, col); text(txt, 0, 6, size, col); }); ctx.restore(); };
K.burst = (x, y, r, txt, k, rot = -8, fill = C.yellow, size = 60, col = C.ink) => at(x, y, k, rot, () => { star(0, 0, r, fill, 9, 11, .6); text(txt, 0, 6, size, col); });
K.heart = (x, y, s, col = C.red) => at(x, y, s, 0, () => P('M0,30 C-60,-10 -40,-60 0,-26 C40,-60 60,-10 0,30Z', col, 6));
K.bubble = (x, y, w, hh, txt, k, size = 64, tail = -1, fill = '#FFF9EC', col = C.ink) => at(x, y, k, 0, () => { P(`M${-w / 2},${-hh / 2} H${w / 2} V${hh / 2} H${tail * -40 + 30} L${tail * 80},${hh / 2 + 70} L${tail * -40 - 30},${hh / 2} H${-w / 2}Z`, fill, 9); if (txt) text(txt, 0, 4, size, col); });
K.thought = (x, y, w, hh, k, fn, tx = -1) => at(x, y, k, 0, () => { E(tx * w * .32, hh * .62, 22, 18, '#FFF9EC', 7); E(tx * w * .42, hh * .82, 13, 11, '#FFF9EC', 6);
  const p = new Path2D(); const n = 9; for (let i = 0; i <= n; i++) { const a = i / n * TAU; p.ellipse(cos(a) * w * .42, sin(a) * hh * .36, w * .2, hh * .2, 0, 0, TAU); } ctx.fillStyle = '#FFF9EC'; ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(p); ctx.fill(p); if (fn) fn(); });
K.halfBg = (col, dcol, f = (u, v) => v * 1.05 - .25, step = 26) => { fillBg(col); dots(0, 0, W, H, step, dcol, f); };
K.spot = (x, y, r, col = C.yellow, dcol = C.yellowD, lw = 12) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); paint(p, col, 0); clip(p, () => dots(x - r, y - r * .2, r * 2, r * 1.4, 28, dcol, (u, v) => v * 1.25 - .2)); paint(p, null, lw, C.ink); };
K.fillAll = col => { ctx.fillStyle = col; ctx.fillRect(-4000, -4000, 8000, 8000); };
// draw fn once into an offscreen canvas (origin at ox, oy) and reuse it: for crowds of identical things
const KC = {};
K.cached = (key, w, h, ox, oy, fn) => { let cv = KC[key]; if (!cv) { cv = KC[key] = document.createElement('canvas'); cv.width = w; cv.height = h; const keep = ctx; ctx = cv.getContext('2d'); ctx.translate(ox, oy); try { fn(); } finally { ctx = keep; } } ctx.drawImage(cv, -ox, -oy); };
K.n = v => Math.round(v).toLocaleString('en-US');

// ------------------------------------------------------------------ timeline
const letters = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function lineOf(id) { const l = TL.lines.find(q => q.id === id); if (!l) throw Error('no line ' + id); return l; }
// absolute start (or end) time of the k-th word of a line that starts with prefix
function wt(id, pre, k = 0, edge = 't0') {
  const l = lineOf(id); if (pre == null) return l[edge === 't1' ? 'end' : 't0'];
  const ws = l.words.filter(w => letters(w.w).startsWith(letters(pre)));
  if (!ws[k]) throw Error(`no word "${pre}" #${k} in ${id}`); return ws[k][edge];
}
const at0 = spec => typeof spec === 'number' ? spec : Array.isArray(spec) ? wt(...spec) : wt(spec, null);
async function buildTimeline() {
  const V = await (await fetch('voice/voice.json', { cache: 'no-store' })).json(), cfg = SHORT.timing || {};
  let t = cfg.lead ?? .25; TL = { lines: [], words: [], vis: [] };
  for (const r of V) {
    t += (cfg.pause || {})[r.id] || 0;
    const ws = r.words.map(([w, a, b]) => ({ w, t0: +(t + a).toFixed(3), t1: +(t + b).toFixed(3), line: r.id }));
    TL.lines.push({ id: r.id, t0: +t.toFixed(3), dur: r.dur, end: ws.length ? ws[ws.length - 1].t1 : t + r.dur, text: r.text, words: ws, wav: `voice/${r.id}.wav` });
    TL.words.push(...ws); for (const [a, b, m] of r.visemes) TL.vis.push([t + a, t + b, m]);
    SCRIPT[r.id] = r.text; t += r.dur + (cfg.gap ?? .04);
  }
  TOTAL = +(t + (cfg.tail ?? 1.6)).toFixed(3);
  // shots: each starts just before its first word (frame-snapped); the first starts at 0
  SHOTS = SHORT.shots.map((s, i) => ({ ...s, i, t0: i === 0 ? 0 : Math.round((at0(s.at) - .06) * FPS) / FPS }));
  SHOTS.forEach((s, i) => { s.d = (i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL) - s.t0; });
  CHAPTERS = (SHORT.chapters || [[SHORT.shots[0].at, 'Short']]).map(([a, n]) => [a === 0 ? 0 : Math.max(0, at0(a) - .06), n]);
  HITS = (SHORT.hits || []).map(([sp, amp]) => [at0(sp), amp]);
  buildCaptions();
}
function shotAt(T) { let i = SHOTS.length - 1; while (i > 0 && T < SHOTS[i].t0 - 1e-4) i--; return SHOTS[i]; }
// inside a shot: time of a word relative to the shot start
const c = (id, pre, k = 0, edge = 't0') => wt(id, pre, k, edge) - CUR.t0;

// ------------------------------------------------------------------ captions: 1-3 words, key word yellow on an ink slab
function autoGroups(ws) { const g = []; for (let i = 0; i < ws.length;) { const n = ws.length - i === 3 ? 3 : Math.min(2, ws.length - i); g.push(ws.slice(i, i + n).map(w => w.w).join(' ')); i += n; } return g.join('|'); }
function buildCaptions() {
  CAPS = []; ACC = [];
  for (const l of TL.lines) {
    let spec = (SHORT.say || {})[l.id]; const ws = l.words;
    if (spec) { const n = spec.split('|').join(' ').split(' ').filter(Boolean).length; if (n !== ws.length) { console.warn('caption words differ', l.id, n, ws.length); spec = null; } }
    if (!spec) spec = autoGroups(ws);
    let k = 0;
    for (const g of spec.split('|')) {
      const q = g.split(' ').filter(Boolean).map(x => { const w = ws[k++], hot = x.endsWith('*'); if (hot) ACC.push(w.t0); return { s: hot ? x.slice(0, -1) : x, hot, t0: w.t0, t1: w.t1 }; });
      CAPS.push({ q, line: l.id, a: q[0].t0 - .04, last: q[q.length - 1].t1 });
    }
  }
  CAPS.forEach((cp, i) => { const n = CAPS[i + 1]; cp.b = Math.min(n ? n.a : 1e9, cp.last + (n ? .55 : 1.2)); });
}
function captions(T, s) {
  if (s.cap === false) return;
  for (const cp of CAPS) {
    if (T < cp.a || T >= cp.b) continue; const size = s.capSize || 104, y = s.capY || CAP_Y, x = s.capX || 540;
    ctx.font = `900 ${size}px Cap`; const gap = size * .36, w = cp.q.map(q => ctx.measureText(q.s).width), tot = w.reduce((a, b) => a + b, 0) + gap * (w.length - 1), f = Math.min(1, (s.capW || 790) / tot);
    at(x, y, f, 0, () => { let X = -tot / 2; cp.q.forEach((q, j) => { const t0 = q.t0 - .035, u = (T - t0) / .15, cx = X + w[j] / 2; X += w[j] + gap; if (u < 0) return; const k = lerp(.55, 1, outBack(u, 2.6));
      if (q.hot) at(cx, 0, k * (1 + bump(T, t0 + .16, .2) * .04), -2.2 - (1 - clamp(u)) * 8, () => { R(-w[j] / 2 - 24, -size * .57, w[j] + 48, size * 1.12, 22, C.ink, 5, C.paper); text(q.s, 0, 4, size, C.yellow, { font: 'Cap' }); });
      else at(cx, (1 - clamp(u)) * 24, k, 0, () => text(q.s, 0, 4, size, C.paper, { font: 'Cap', lw: 26 })); }); });
  }
}

// ------------------------------------------------------------------ Nudge: sprite swap + lip sync from the visemes
const MOUTHS = { closed: 1, mbp: 1, small: 1, wide: 1, O: 1, teeth: 1, fv: 1 };
function mouthAt(T) {
  const V = TL.vis; let lo = 0, hi = V.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (V[m][1] <= T) lo = m + 1; else if (V[m][0] > T) hi = m - 1; else { const s = V[m][2]; return MOUTHS[s] ? s : s === 'smile' || s === 'frown' ? 'small' : 'closed'; } }
  return 'closed';
}
async function loadGhosts() {
  const meta = await (await fetch('assets/ghost/ghost.json', { cache: 'no-store' })).json(); Object.assign(GS, meta.states); GS._sprites = meta.sprites || {};
  const jobs = [];
  for (const st in meta.states) for (const m of [...Object.keys(MOUTHS), 'blink']) { const im = new Image(); im.src = `assets/ghost/${st}_${m}.webp`; GI[st + '_' + m] = im; jobs.push(im.decode()); }
  for (const n in GS._sprites) { const im = new Image(); im.src = `assets/ghost/sp_${n}.webp`; GI['sp_' + n] = im; jobs.push(im.decode()); }
  await Promise.all(jobs);
}
// x, y = where his tail tip lands. o: s (extra scale), r, talk (false = mouth shut), front(img, meta) drawn in rig canvas units from the tail tip,
// hop (stressed-word hop amount), shadow, alpha, seed (blink phase)
function nudge(st, x, y, o = {}) {
  const g = GS[st]; if (!g) throw Error('no ghost state ' + st);
  const T = CUR ? CUR.T : 0; let m = o.talk === false ? 'closed' : mouthAt(T);
  if (o.mouth) m = o.mouth;
  if (m === 'closed' && (((T + (o.seed || 0)) % 3.3) < .12 || o.blink)) m = 'blink';
  const im = GI[st + '_' + m], s = o.s || 1;
  let hop = 0, sq = o.sq || 0, tilt = 0; const amp = o.hop ?? (g.scale > .8 ? .35 : 1);
  ACC.forEach((a, i) => { hop += bump(T, a - .03, .24) * 22 * amp; sq += wobble(T, a + .17, 24, 10) * .06 * amp; tilt += bump(T, a - .03, .4) * (i % 2 ? 2.2 : -2.2) * amp; });
  const fl = o.float === false ? 0 : sin(T * 2.3 + (o.seed || 0)) * 7 * s;
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 16, 170 * g.scale * s * (1 - hop / 90), 22 * g.scale * s, 0, 0, TAU); ctx.fill(); }
  ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; if (o.filter) ctx.filter = o.filter;
  at(x, y - hop + fl, [(1 + sq) * s * (o.flip ? -1 : 1), (1 - sq) * s], tilt + (o.r || 0), () => { ctx.drawImage(im, -g.ax, -g.ay); if (o.front) at(0, 0, g.scale, 0, () => o.front(im, g)); });
  ctx.restore();
}
// a rig sprite (hand, prop) in rig canvas units; pivot from the sprite meta
function gsprite(n, x, y, s = 1, r = 0, flip = 1) { const p = GS._sprites[n]; at(x, y, [s * flip, s], r, () => ctx.drawImage(GI['sp_' + n], -p[0], -p[1])); }

// ------------------------------------------------------------------ one frame
function drawAt(T) {
  const s = shotAt(T); CUR = s; s.T = T; const t = T - s.t0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; SK = false; fillBg(C.ink);
  let sx = 0, sy = 0, z = (s.i && s.punch !== false) ? 1 + .06 * Math.exp(-t * 14) : 1;
  for (const [a, amp] of HITS) if (T >= a && T < a + .8 && T >= s.t0) { sx += wobble(T, a, 46, 9) * amp; sy += wobble(T, a, 38, 9) * amp * 1.4; z += .02 * Math.exp(-(T - a) * 8); }
  ctx.save(); ctx.translate(540 + sx, 860 + sy); ctx.scale(z, z); ctx.translate(-540, -860);
  s.draw(Math.max(0, t), s.d, s); ctx.restore();
  if (s.src) { const p = SHOTS[s.i - 1], same = p && p.src === s.src, u = same ? 1 : outBack((t - .25) / .28, 1.4); if (same || t > .25) { ctx.save(); ctx.translate(-760 * (1 - u), 0); source(s.src); ctx.restore(); } }
  if (s.credit) credit(s.credit, t);
  captions(T, s);
  if (s.over) s.over(Math.max(0, t), s.d, s);
  ctx.setTransform(1, 0, 0, 1, 0, 0); finish();
}
// photo credit slip (bottom left above the title zone is covered, so it sits under the source label zone, top right of the main picture)
function credit(lines, t) { const u = outBack((t - .3) / .3, 1.4); if (t < .3) return; at(1030 + (1 - u) * 400, 300, 1, 1.5, () => { ctx.font = '800 26px Body'; const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 36; R(-w, -26, w, 32 * lines.length + 22, 6, 'rgba(254,242,225,.94)', 4); lines.forEach((l, i) => text(l, -w + 18, 2 + i * 32, 26, C.ink, { font: 'Body', weight: 800, align: 'left' })); }); }

// ------------------------------------------------------------------ sound: voice + SFX + bed, mixed offline, loudness-normalised, served to an <audio>
async function fetchBuf(ac, url) { const r = await fetch(url); if (!r.ok) throw Error('missing ' + url); return ac.decodeAudioData(await r.arrayBuffer()); }
const dB = x => Math.pow(10, x / 20);
function noiseBuf(ac, sec) { const b = ac.createBuffer(1, Math.ceil(sec * SR), SR), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd(i * .713 + 3.1) * 2 - 1; return b; }
function bed(ac, out) {
  const M = SHORT.music || {}, bpm = M.bpm || 100, beat = 60 / bpm, modes = (M.modes || [[0, 'full']]).map(([a, m, off = 0]) => [at0(a) + off, m]);
  const mode = t => { let v = modes[0][1]; for (const [a, m] of modes) if (t >= a - 1e-3) v = m; return v; };
  const nz = noiseBuf(ac, 1), bus = ac.createGain(); bus.gain.value = dB(M.db ?? -19); bus.connect(out);
  // duck under the voice
  const duck = ac.createGain(); duck.connect(bus); duck.gain.setValueAtTime(1, 0);
  for (const l of TL.lines) { duck.gain.setTargetAtTime(M.duck ?? .55, l.t0 - .05, .05); duck.gain.setTargetAtTime(1, l.t0 + l.dur, .25); }
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + a + d); };
  const kick = (t, v = 1) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + .13); env(g, t, .004, .95 * v, .32); o.connect(g).connect(duck); o.start(t); o.stop(t + .4); };
  const noise = (t, f, q, type, peak, d) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nz; fl.type = type; fl.frequency.value = f; fl.Q.value = q; env(g, t, .002, peak, d); s.connect(fl).connect(g).connect(duck); s.start(t, rnd(t) * .5); s.stop(t + d + .05); };
  const tone = (t, f, type, peak, d, lp = 1800, a = .006) => { const o = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain(); o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = lp; env(g, t, a, peak, d); o.connect(fl).connect(g).connect(duck); o.start(t); o.stop(t + a + d + .05); };
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const prog = M.prog || [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];     // Am F C G
  const dark = M.dark || [[50, 53, 57], [46, 50, 53]];                                  // Dm Bb
  for (let i = 0, t = 0; t < TOTAL - .6; i++, t = i * beat / 2) {
    const md = mode(t), bar = Math.floor(i / 8), e8 = i % 8, ch = (md === 'dark' ? dark : prog)[bar % (md === 'dark' ? dark.length : prog.length)];
    if (md === 'stop') continue;
    if (md === 'full' || md === 'drive') { if (e8 === 0 || e8 === 4 || (md === 'drive' && e8 === 6)) kick(t); if (e8 === 2 || e8 === 6) noise(t, 1900, .9, 'bandpass', .5, .13); noise(t, 8000, .7, 'highpass', e8 % 2 ? .1 : .16, .035); }
    if (md === 'light') { noise(t, 8000, .7, 'highpass', e8 % 2 ? .07 : .12, .03); if (e8 === 0) kick(t, .5); }
    if (md !== 'dark' && (e8 === 0 || e8 === 3 || e8 === 6)) tone(t, hz(ch[0] - 24), 'triangle', .55, beat * .9, 420);
    if (md === 'dark' && e8 === 0) { tone(t, hz(ch[0] - 24), 'sine', .6, beat * 3.6, 300, .08); for (const n of ch) tone(t, hz(n), 'sawtooth', .05, beat * 3.8, 700, .5); }
    if ((md === 'full' || md === 'light' || md === 'drive') && e8 % 2 === 0) tone(t, hz(ch[(i / 2) % 3 | 0] + 12), 'square', .07, beat * .45, 2400);
  }
}
async function buildSfx(ac, out) {
  const kit = await (await fetch(KIT_SFX + 'sounds.json')).json(), byId = {}; for (const s of kit.sounds) byId[s.id] = s;
  SFXLIST = [];
  const bufs = {};
  for (const [sp, id, db = -8, off = 0, rate = 1] of SHORT.sfx || []) {
    const s = byId[id]; if (!s) { console.warn('no sfx', id); continue; }
    bufs[id] = bufs[id] || fetchBuf(ac, KIT_SFX + s.file);
    const t = at0(sp) + off - (s.sync ? s.sync.at : 0) / rate; SFXLIST.push({ t: Math.max(0, t), id, db, rate, at: at0(sp) + off });
  }
  for (const q of SFXLIST) { const b = await bufs[q.id], src = ac.createBufferSource(), g = ac.createGain(); src.buffer = b; src.playbackRate.value = q.rate; g.gain.value = dB(q.db); src.connect(g).connect(out); src.start(q.t); }
}
// BS.1770 integrated loudness (48 kHz K-weighting, 400 ms blocks, gated)
function lufs(buf) {
  const chs = [], n = buf.length;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const x = buf.getChannelData(c), y = new Float32Array(n);
    const f = (b, a, inp, o) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const v = b[0] * inp[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2; x2 = x1; x1 = inp[i]; y2 = y1; y1 = v; o[i] = v; } };
    const t = new Float32Array(n); f([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, t); f([1, -2, 1], [1, -1.99004745483398, .99007225036621], t, y); chs.push(y);
  }
  const blk = Math.round(.4 * SR), hop = Math.round(.1 * SR), z = [];
  for (let s = 0; s + blk <= n; s += hop) { let e = 0; for (const y of chs) { let a = 0; for (let i = s; i < s + blk; i++) a += y[i] * y[i]; e += a / blk; } z.push(e); }
  const L = e => -.691 + 10 * Math.log10(e + 1e-12), g1 = z.filter(e => L(e) > -70), m1 = g1.reduce((a, b) => a + b, 0) / g1.length, g2 = g1.filter(e => L(e) > L(m1) - 10);
  return L(g2.reduce((a, b) => a + b, 0) / g2.length);
}
function toWav(buf) {
  const nc = buf.numberOfChannels, n = buf.length, dv = new DataView(new ArrayBuffer(44 + n * nc * 2)), ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); dv.setUint32(4, 36 + n * nc * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, nc, true); dv.setUint32(24, SR, true); dv.setUint32(28, SR * nc * 2, true); dv.setUint16(32, nc * 2, true); dv.setUint16(34, 16, true); ws(36, 'data'); dv.setUint32(40, n * nc * 2, true);
  const ch = [...Array(nc)].map((_, c) => buf.getChannelData(c)); let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < nc; c++) { dv.setInt16(o, Math.max(-1, Math.min(1, ch[c][i])) * 32767, true); o += 2; }
  return new Blob([dv], { type: 'audio/wav' });
}
var MIX = { lufs: null, gain: null };
async function buildMix(progress = () => {}) {
  const ac = new OfflineAudioContext(2, Math.ceil(TOTAL * SR), SR), master = ac.createGain(); master.connect(ac.destination);
  progress('voice'); const vg = ac.createGain(); vg.gain.value = dB(SHORT.voiceDb ?? 0); vg.connect(master);
  for (const l of TL.lines) { const b = await fetchBuf(ac, l.wav), s = ac.createBufferSource(); s.buffer = b; s.connect(vg); s.start(l.t0); }
  progress('sound effects'); await buildSfx(ac, master);
  progress('music'); bed(ac, master);
  progress('mixing'); const buf = await ac.startRendering();
  const now = lufs(buf), g = dB((SHORT.target ?? -15) - now); MIX = { before: now, gain: g };
  for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) { const v = d[i] * g, a = Math.abs(v); d[i] = a > .72 ? Math.sign(v) * (.72 + .15 * Math.tanh((a - .72) / .15)) : v; } }
  MIX.after = lufs(buf); let pk = 0; for (let c = 0; c < 2; c++) for (const v of buf.getChannelData(c)) pk = Math.max(pk, Math.abs(v)); MIX.peak = 20 * Math.log10(pk);
  return toWav(buf);
}
async function loadFonts() {     // FontFace from bytes: works in hidden tabs and headless capture too
  const get = async u => (await fetch(u)).arrayBuffer(), arch = await get('../assets/fonts/Archivo.ttf'), inter = await get('../assets/fonts/Inter-ExtraBold.otf');
  for (const [n, b, d] of [['Sign', arch, { weight: '100 900', stretch: '62% 125%' }], ['Cap', arch, { weight: '100 900', stretch: '62% 125%' }], ['Body', inter, { weight: '800' }]]) { const f = new FontFace(n, b.slice(0), d); await f.load(); document.fonts.add(f); }
}
