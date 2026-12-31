// ============ engine: clock helpers, reel video slots, Nudge (mascot), captions, sound cues ============
// Loads after draw.js (the approved Shorts drawing vocabulary). One 1080x1920 canvas, drawn every frame from the
// audio clock T. Everything timed is derived from assets/timeline.json (built from voice/voice.json by timing.py).
const TL = window.TIMELINE, LINE = {}; TL.lines.forEach(l => LINE[l.id] = l);
const TOTAL = TL.total, CLIP = TL.clip, GM = window.GHOSTMETA;
const SCRIPT = {}; TL.lines.forEach(l => SCRIPT[l.id] = l.text);
let T = 0, PLAYING = false, SCRUB = false;
const eOut = u => 1 - (1 - clamp(u)) ** 3, eIn = u => clamp(u) ** 3;
const bump = (t, t0, d = .35) => t < t0 || t > t0 + d ? 0 : sin((t - t0) / d * Math.PI);
const wobble = (t, t0, f = 26, d = 7) => t < t0 ? 0 : sin((t - t0) * f) * Math.exp(-(t - t0) * d);
const pop = (t, t0, dur = .26, k = 2) => t <= t0 ? .0001 : Math.max(.0001, outBack((t - t0) / dur, k));
const go = (t, t0, dur = .3) => ease((t - t0) / dur);
const Lt = id => LINE[id].t0, Le = id => LINE[id].t0 + LINE[id].dur;
const norm = s => s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
function wt(id, k, n = 0) {    // start time of a word in a line: index or prefix (n = which match)
  const l = LINE[id]; if (typeof k === 'number') return l.words[Math.min(k, l.words.length - 1)][1];
  const ws = l.words.filter(w => norm(w[0]).startsWith(k)); const w = ws[Math.min(n, ws.length - 1)];
  if (!w) { console.warn('word?', id, k); return l.t0; } return w[1];
}
function wte(id, k, n = 0) {
  const l = LINE[id]; if (typeof k === 'number') return l.words[Math.min(k, l.words.length - 1)][2];
  const ws = l.words.filter(w => norm(w[0]).startsWith(k)); const w = ws[Math.min(n, ws.length - 1)]; return w ? w[2] : Le(id);
}
function kf(t, keys) {           // [[t, v, easing?], ...]
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i]; return lerp(v0, v1, (e || ease)(clamp((t - t0) / (t1 - t0)))); }
  return keys[keys.length - 1][1];
}
const back = u => outBack(u, 1.8);

// ---------- sound cues (read by capture.py -> tmp/cues.json -> mix.py) ----------
const CUES = { sfx: [], music: [], flash: [] };
const fx = (name, t, g = -6) => CUES.sfx.push([name, +t.toFixed(3), g]);
const music = (kind, t0, t1, o = {}) => CUES.music.push([kind, +t0.toFixed(3), +t1.toFixed(3), o]);
const flash = t => CUES.flash.push(t);

// ---------- pictures ----------
const IM = {};
function img(key, x, y, w, h, o = {}) {          // cover-fit a still into a box
  const im = IM[key]; if (!im || !im.width) { R(x, y, w, h, 0, '#222', 0); return; }
  const sc = Math.max(w / im.width, h / im.height) * (o.z || 1), dw = im.width * sc, dh = im.height * sc;
  ctx.drawImage(im, x + (w - dw) * (o.ax ?? .5), y + (h - dh) * (o.ay ?? .5), dw, dh);
}

// ---------- the reel: five <video> elements of the same file, each one a "slot" with its own play head ----------
// slot 0 = the hook, slots 1-4 = the four women in the grid. A scene says which source time it wants this frame.
const VIDS = [], WANT = {}, LASTF = [];
function want(i, src, run = true) { WANT[i] = { src, run }; }
function reel(i, src, x, y, w, h, o = {}) {
  want(i, src, o.run !== false);
  const v = VIDS[i]; let fr = v;
  if (!v || v.readyState < 2 || v.seeking) { fr = LASTF[i]; if (!fr) { R(x, y, w, h, 0, '#1a1a1a', 0); return; } }   // mid-seek: keep the last good frame
  else { const c = LASTF[i] || (LASTF[i] = Object.assign(document.createElement('canvas'), { width: 360, height: 640 })); c.getContext('2d').drawImage(v, 0, 0, 360, 640); }
  const vw = 720, vh = 1280, sc = Math.max(w / vw, h / vh) * (o.z || 1), dw = vw * sc, dh = vh * sc;
  ctx.drawImage(fr, x + (w - dw) * (o.ax ?? .5), y + (h - dh) * (o.ay ?? .5), dw, dh);
}
function syncVids() {
  VIDS.forEach((v, i) => {
    const u = WANT[i];
    if (!u) { if (!v.paused) v.pause(); return; }
    const tgt = clamp(u.src, 0, (v.duration || 43.6) - .05), live = PLAYING && u.run && !SCRUB;
    if (live) { if (v.paused) { v.currentTime = tgt; v.play().catch(() => {}); } else if (Math.abs(v.currentTime - tgt) > .2) v.currentTime = tgt; }
    else { if (!v.paused) v.pause(); if (!v.seeking && Math.abs(v.currentTime - tgt) > .02) v.currentTime = tgt; }
  });
}

// ---------- Nudge, the mascot: sprite per state x mouth; mouth from the visemes at T, blinks, a hop on key words ----------
const ACC = [];                                  // key-word times (captions fill this) -> hops
function mouthAt(t) {
  for (const l of TL.lines) { if (t < l.t0 - .03 || t > l.t0 + l.dur + .03) continue; for (const [a, b, m] of l.vis) if (t >= a && t < b) return m; }
  return 'closed';
}
function nudge(st, x, y, s = 1, o = {}) {
  const g = GM[st]; if (!g) throw Error('no ghost state ' + st);
  let m = o.mouth || (o.mute ? 'closed' : mouthAt(T));
  if (m === 'closed' && ((T + (o.seed || 0)) % 3.3) < .13) m = 'blink';
  const im = IM['g_' + st + '_' + m]; if (!im) return;
  const big = g[2] >= 1 ? .4 : 1;
  let hop = 0, sq = o.sq || 0, tilt = o.r || 0;
  if (o.hop !== false) ACC.forEach((a, i) => { hop += bump(T, a - .03, .24) * 24 * big; sq += wobble(T, a + .17, 24, 10) * .06 * big; tilt += bump(T, a - .03, .4) * (i % 2 ? 2.2 : -2.2) * big; });
  const k = o.in === undefined ? 1 : pop(T, o.in, .32, 2.2), dy = (1 - Math.min(1, k)) * 420 + sin(T * 2.3 + (o.seed || 0)) * 6;
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.beginPath(); ctx.ellipse(x, y + 14, 150 * s * (1 - hop / 90), 20 * s, 0, 0, TAU); ctx.fill(); }
  at(x, y - hop + dy, [s * (1 + sq), s * (1 - sq)], tilt, () => {
    if (o.back) at(0, 0, g[2], 0, o.back);
    ctx.drawImage(im, -g[0], -g[1]);
    if (o.front) at(0, 0, g[2], 0, () => o.front(im, g));
  });
}
function prop(n, cx, cy, s = 1, r = 0, side) {   // hands / magnifier, in rig canvas units (origin = tail tip)
  const p = GM._props[n], im = IM['x_' + n]; if (!im) return;
  const flip = side && p[2] && p[2] !== side ? -1 : 1;
  at(cx, cy, [s * flip, s], r, () => ctx.drawImage(im, -p[0], -p[1]));
}

// ---------- captions: 1-3 words, cream with ink outline, key word yellow on an ink slab; pop as each word is said ----------
// line id -> groups split by |, * marks the key word, _N hides the next N words (the picture carries them)
const SAY = {
  s01: "She's not|having a|bad HAIR* day", s02: "She's not|having any|DAYS*|She's AI*",
  s03: 'FOUR* women|same WORDS*|same HANDS*|same metal BOTTLE*', s04: 'And a|CREATOR*|posted the|PROMPT*',
  s05: "It's a|SCRIPT*|for a|hair oil AD*", s06: 'ONE* text box|NO* camera|NO* actor', s07: 'The GOAL*|in their WORDS*|_8',
  s08: "At least|TWO*|of these|women|were MADE*|that way|the OTHER* two?|NOBODY'S* said",
  s09: 'So when|a STRANGER*|in her|BEDROOM*|tells you|she\'s tried|EVERYTHING*', s10: "check|she's tried|EXISTING*",
};
let CAPS = [];
function capSetup(capAt) {
  CAPS = [];
  for (const l of TL.lines) {
    const ws = l.words; let k = 0;
    for (const g of SAY[l.id].split('|')) {
      if (g.startsWith('_')) { k += +g.slice(1); continue; }
      const q = g.split(' ').map(x => { const w = ws[k++], hot = x.endsWith('*'); if (!w) throw Error('caption words ' + l.id); if (hot) ACC.push(w[1]); return { s: hot ? x.slice(0, -1) : x, hot, t0: w[1], t1: w[2] }; });
      CAPS.push({ q, id: l.id, a: q[0].t0 - .04, last: q[q.length - 1].t1 });
    }
    if (k !== ws.length) throw Error('caption count ' + l.id + ' ' + k + ' vs ' + ws.length);
  }
  CAPS.forEach((c, i) => { const n = CAPS[i + 1]; c.b = Math.min(n ? n.a : 1e9, c.last + (n && n.id === c.id ? .6 : .45)); c.pos = capAt(c.id, c.a); });
}
function captions() {
  for (const c of CAPS) {
    if (T < c.a || T >= c.b || !c.pos) continue; const { x = 540, y = 1150, size = 104 } = c.pos;
    ctx.font = `900 ${size}px Cap`; const gap = size * .36, w = c.q.map(q => ctx.measureText(q.s).width), tot = w.reduce((a, b) => a + b, 0) + gap * (w.length - 1), f = Math.min(1, 820 / tot);
    at(x, y, f, 0, () => { let X = -tot / 2; c.q.forEach((q, j) => { const t0 = q.t0 - .035, u = (T - t0) / .15, cx = X + w[j] / 2; X += w[j] + gap; if (u < 0) return; const s = lerp(.55, 1, outBack(u, 2.6));
      if (q.hot) at(cx, 0, s * (1 + bump(T, t0 + .16, .2) * .04), -2.2 - (1 - clamp(u)) * 8, () => { R(-w[j] / 2 - 24, -size * .57, w[j] + 48, size * 1.12, 22, C.ink, 5, C.paper); text(q.s, 0, 4, size, C.yellow, { font: 'Cap' }); });
      else at(cx, (1 - clamp(u)) * 24, s, 0, () => text(q.s, 0, 4, size, C.paper, { font: 'Cap', lw: 26 })); }); });
  }
}
// a slip like the source label, for our own notes on screen ("OUR CARD", "VIDEO")
function slip(tag, s, x = 56, y = 226, r = -1.2, tagCol = C.ink) {
  at(x, y, 1, r, () => {
    ctx.font = '800 32px Body'; const tw = ctx.measureText(tag).width + 34, sw = ctx.measureText(s).width, fs = Math.min(32, 32 * (1000 - x - tw - 44) / sw), w = sw * fs / 32 + tw + 44;
    P(`M0,-32 L${w},-34 l-9,11 9,11 -9,11 9,11 -9,11 9,11 L0,34Z`, C.paper, 5);
    R(0, -33, tw, 67, 0, tagCol, 5); text(tag, tw / 2, 2, 28, C.paper, { font: 'Body', weight: 800 });
    text(s, tw + 18, 2, fs, C.ink, { align: 'left', font: 'Body', weight: 800 });
  });
}
const rays = (x, y, col, n = 18, a0 = 0) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 2600, a, a + TAU / n / 2); ctx.fill(); } };
const fillBg = c => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
const cam = (cx, cy, s, fn, dx = 0, dy = 0) => { ctx.save(); ctx.translate(cx + dx, cy + dy); ctx.scale(s, s); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
function stamp(x, y, txt, r, u, col = C.red, size = 92) {
  if (u <= 0) return; const k = lerp(2.4, 1, eOut(u / .6)); ctx.save(); ctx.globalAlpha *= clamp(u * 5);
  at(x, y, k, r, () => { ctx.font = `900 ${size}px Sign`; const w = ctx.measureText(txt).width + 70; R(-w / 2, -size * .72, w, size * 1.44, 16, 'rgba(255,249,236,.6)', 16, col); R(-w / 2 + 18, -size * .72 + 18, w - 36, size * 1.44 - 36, 8, null, 6, col); text(txt, 0, 8, size, col); });
  ctx.restore();
}
function marker(x, y, rx, ry, u, col = C.red, lw = 12, rot = -.12) {   // a hand-drawn ring that draws itself (u 0..1)
  if (u <= 0) return; const n = 40, end = 1.12 * clamp(u);
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
  for (let i = 0; i <= n; i++) { const a = -2.2 + i / n * end * TAU, w = 1 + .07 * sin(i * 1.7); const px = x + cos(a + rot) * rx * w, py = y + sin(a + rot) * ry * w * (1 + .05 * i / n); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke(); ctx.restore();
}
function cross(x, y, s, u) {     // a red X slashing in, two strokes
  if (u <= 0) return; const a = clamp(u / .5), b = clamp((u - .45) / .5);
  at(x, y, s, 0, () => { ctx.lineCap = 'round'; for (const [p, col, lw] of [[a, C.ink, 46], [a, C.red, 30]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-120, -120); ctx.lineTo(-120 + 240 * p, -120 + 240 * p); ctx.stroke(); }
    if (b > 0) for (const [col, lw] of [[C.ink, 46], [C.red, 30]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(120, -120); ctx.lineTo(120 - 240 * b, -120 + 240 * b); ctx.stroke(); } });
}
