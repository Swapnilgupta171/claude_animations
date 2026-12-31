// ============ SEGMENT 3: WHY IT KEEPS LANDING (l34-l50) ============
CHAP.push([T_FEED, 'Why it keeps landing']);
// a feed strip: tiles scroll up inside a canvas; tile(i) decides what each tile shows
function feedStrip(c, t, scroll, tileH, tile) {
  const g = c._g, W0 = c.width, H0 = c.height, s = W0 / parseFloat(c.style.width);
  g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, W0, H0);
  const th = tileH * s, first = Math.floor(scroll / tileH);
  for (let i = first; i < first + Math.ceil(H0 / th) + 2; i++) {
    const y = (i * tileH - scroll) * s; tile(g, i, y, W0, th - 6 * s);
  }
}
function drawVid(g, key, x, y, w, h, z = 1) {
  const v = VID[key]; if (!v || v.readyState < 2) { g.fillStyle = '#333'; g.fillRect(x, y, w, h); return; }
  const vw = v.videoWidth, vh = v.videoHeight, sc = Math.max(w / vw, h / vh) * z;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(v, x + w / 2 - vw * sc / 2, y + h / 2 - vh * sc / 2, vw * sc, vh * sc); g.restore();
}
const HUES = ['#7a5cff', '#ff7a59', '#2fbf71', '#3d7bff', '#ff4f9a', '#c9a227', '#19b5c9', '#9a6b4f'];
function plainTile(g, i, y, w, h) { g.fillStyle = HUES[((i * 5) % 8 + 8) % 8]; g.fillRect(0, y, w, h); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(w * .08, y + h * .72, w * .5, h * .06); g.fillRect(w * .08, y + h * .82, w * .32, h * .05); }

// ---- 22. "Here's what your feed is actually watching. You." the feed turns into an eye ----
const T_YTR = Lt('l35') - .15, T_YOU = W('l34', 7);
scene(T_FEED, T_YTR, el => {
  el.style.background = 'radial-gradient(circle at 50% 45%, #2b2140, #0e0b16 75%)';
  const ph = box(el, 700, 70, 520, 940, { borderRadius: '40px', background: '#0c0c0e', border: '6px solid #2a2a2e', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.7)' }, '');
  const strip = vcan(ph, 0, 0, 508, 928, {}, .6);
  const eye = svgEl(ph, 508, 928); eye.style.opacity = 0;
  eye.innerHTML = '<rect width="508" height="928" fill="#0c0c0e"/><g id="lid"><path d="M 30 464 Q 254 220 478 464 Q 254 708 30 464 Z" fill="#f2eadb"/><circle cx="254" cy="464" r="118" fill="#e8382e"/><circle class="pu" cx="254" cy="464" r="58" fill="#0f0f11"/><circle cx="222" cy="430" r="22" fill="#fff"/></g>';
  const lidTop = box(ph, 0, 0, 508, 0, { background: '#0c0c0e', zIndex: 3 }), lidBot = box(ph, 0, 928, 508, 0, { background: '#0c0c0e', zIndex: 3 });
  const you = mk('div', el, { left: '0px', top: '420px', width: '1920px', textAlign: 'center', color: YEL, fontSize: '300px', opacity: 0, zIndex: 5, textShadow: '0 14px 0 rgba(0,0,0,.6)' }, 'cond', 'you.');
  return { ph, strip, eye, lidTop, lidBot, you };
}, (t, c) => {
  for (const k of ['a1', 'b1', 'sx1']) useVid(k, null, vt(k, t));
  feedStrip(c.strip, t, (t - T_FEED) * 260, 470, (g, i, y, w, h) => (i % 3 === 1 ? plainTile(g, i, y, w, h) : drawVid(g, ['a1', 'b1', 'sx1'][((i % 3) + 3) % 3], 0, y, w, h)));
  const we = W('l34', 'watching') - .1; c.eye.style.opacity = r(t, we, we + .35);
  const b = T_YOU - .05, bl = t > b && t < b + .22 ? Math.sin((t - b) / .22 * Math.PI) : 0;
  c.lidTop.style.height = 464 * bl + 'px'; c.lidBot.style.height = 464 * bl + 'px'; c.lidBot.style.top = 928 - 464 * bl + 'px';
  slamAt(c.you, t, T_YOU + .1, 1e9, -3, 1.6);
  tf(c.ph, { s: 1 + .08 * r(t, we, we + 1.2, E.inout) });
}, 'A flip of who watches whom: a phone feed scrolls, then the screen becomes an eye. It blinks on "You." and the word slams.',
  { d: [1, 1.06], p: [[W('l34', 'watching'), .7, 'digital-scan-subtle'], [T_YOU, 1.5, 'cinematic-slam-big']] });
music('drone', T_FEED, T_YOU, { g: .9, pad: true }); music('hit', T_YOU, T_YOU + 1); music('pulse', T_YOU + .2, T_YTR + .1, { every: .6 });

// ---- 23. YouTube's own page: what the recommendations use, one sticker per signal ----
const T_WSJ1 = Lt('l35a') - .15;
whip(T_YTR, 1);
scene(T_YTR, T_WSJ1, el => {
  el.style.background = '#e9e2d4';
  box(el, 0, 0, 1920, 1080, { background: 'repeating-linear-gradient(90deg, rgba(0,0,0,.03) 0 2px, transparent 2px 60px), repeating-linear-gradient(0deg, rgba(0,0,0,.03) 0 2px, transparent 2px 60px)' });
  const pg = page(el, 'pg_youtube_recs', 90, 90, 900, 527);
  const q = quote(el, 'youtube_recs', 120, 500, 980, { padv: 20 });
  const sig = [['what you watch', 'watch'], ['likes', 'likes'], ['dislikes', 'dislikes'], ['subscriptions', 'subscriptions'], ['feedback', 'feedback']].map(([txt, w], i) => ({ el: chip(el, '✓ ' + txt, 1180 + (i % 2) * 60, 140 + i * 165, { fs: 78, bg: i % 2 ? PAPER : YEL }), w }));
  tag(el, 'YouTube, "How YouTube Works: Recommendations" (its own page)');
  return { pg, q, sig };
}, (t, c) => {
  inAt(c.pg, t, T_YTR + .05, { dy: -700, r: -2 });
  inAt(c.q, t, W('l35', 'recommendations') - .1, { dy: 700, r: 1 });
  hlAt(c.q, t, 0, W('l35', 'watch'), Le('l35'));
  c.sig.forEach((s, i) => slamAt(s.el, t, W('l35', s.w) - .05, 1e9, [-3, 2, -2, 3, -1][i], 1.6));
}, 'YouTube\'s own page, then its own sentence, highlighted. Each signal slams in as a checklist sticker on its word.',
  { d: [1, 1.04], p: [[T_YTR + .1, .7, 'foley-paper-slide'], ...['watch', 'likes', 'dislikes', 'subscriptions', 'feedback'].map(w => [W('l35', w), .5, 'writing-marker-tick'])] });
music('groove', T_YTR, T_WSJ1, { drums: false, g: .8 });

// ---- 24. Real people asking: is TikTok secretly listening? (WSJ's video) ----
const T_BORING = Lt('l35b') - .15;
whip(T_WSJ1, -1);
scene(T_WSJ1, T_BORING, el => {
  el.style.background = '#111';
  const bg = blurBg(el);
  const tv = vslot(el, 'wsj1', 170, 90, 1580, 889, { borderRadius: '10px' }); tv.className = 'shot';
  const q = chip(el, 'is it secretly listening?', 520, 820, { fs: 90, bg: RED, c: '#fff' });
  tag(el, 'The Wall Street Journal, "Inside TikTok\'s Algorithm", July 21, 2021');
  return { bg, tv, q };
}, (t, c) => {
  const ts = W('l35a', 'secretly'), ct = 20.2 + (t - ts); useVid('wsj1', c.tv, Math.max(.5, ct)); vdraw(c.bg, 'wsj1', Math.max(.5, ct));
  slamAt(c.q, t, ts - .05, 1e9, -2);
}, 'Real users, in the Journal\'s own video, asking if the app is listening. The question slams in on "secretly".',
  { d: [1, 1.06], p: [[W('l35a', 'people'), .6], [W('l35a', 'secretly'), 1.1, 'impact-medium-soft']] });

// ---- 25. "The answer is more boring. And kind of worse." ----
const T_BOTS = Lt('l36') - .15;
whip(T_BORING, 1);
scene(T_BORING, T_BOTS, el => {
  el.style.background = PAPER;
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 40% 60%, #fff7e6 0%, #e4d6bd 75%)' });
  const g = new Ghost(el);
  const b1 = stamp(el, 'more boring', 980, 260, { fs: 130, c: '#6b5f4d' });
  const b2 = stamp(el, 'kind of worse', 960, 560, { fs: 130, c: RED });
  return { g, b1, b2 };
}, (t, c) => {
  c.g.set(t, { state: t < W('l35b', 'worse') - .2 ? 'skeptic' : 'whisper', x: 560, y: 1150, h: 900, seed: 18 });
  slamAt(c.b1, t, W('l35b', 'boring') - .05, 1e9, -4); slamAt(c.b2, t, W('l35b', 'worse') - .05, 1e9, 3);
}, 'Talking head, eyebrow up: "more boring" in grey, "kind of worse" in red.',
  { d: [1, 1.06], p: [[W('l35b', 'boring'), .9, 'impact-light-firm'], [W('l35b', 'worse'), 1.2, 'impact-medium-firm']] });
music('stop', T_BORING, W('l35b', 'worse') - .1); music('hit', W('l35b', 'worse') - .05, T_BOTS);

// ---- 26. WSJ: a hundred bot accounts, one signal ----
const T_LINGER = Lt('l37') - .1;
flash(T_BOTS);
scene(T_BOTS, T_LINGER, el => {
  el.style.background = '#111';
  const tv = vslot(el, 'wsj2', 0, 0, 1920, 1080, {});
  const sh = box(el, 0, 0, 1920, 1080, { background: 'linear-gradient(transparent 55%, rgba(0,0,0,.75))' });
  const bots = chip(el, '100+ bot accounts', 120, 140, { fs: 96 });
  const one = mk('div', el, { left: '0px', top: '640px', width: '1920px', textAlign: 'center', color: '#fff', fontSize: '190px', opacity: 0, textShadow: '0 10px 0 rgba(0,0,0,.6)' }, 'cond', 'only <span style="color:#ffd43b">one</span> signal');
  tag(el, 'The Wall Street Journal video, July 2021 · bot count: Tubefilter, July 21, 2021 · TikTok, not YouTube');
  return { tv, bots, one };
}, (t, c) => {
  useVid('wsj2', c.tv, .2 + (t - T_BOTS) * .9);
  slamAt(c.bots, t, W('l36', 'hundred') - .05, 1e9, -2);
  const o = W('l36', 'one') - .05; tf(c.one, { o: t >= o ? 1 : 0, s: 1.5 - .5 * r(t, o, o + .14, E.out5) });
}, 'The Journal\'s wall of hundreds of videos, full frame. "100+ bot accounts" sticker, then "only one signal" slams.',
  { d: [1, 1.08], p: [[T_BOTS, 1.0], [W('l36', 'hundred'), .9, 'impact-light-firm'], [W('l36', 'one'), 1.3, 'cinematic-drum-big']] });
music('pulse', T_BOTS, T_LINGER, { every: .6 });

// ---- 27. "How long you linger." a real thumb, a pause counter. "Not a like. Not a follow. A pause." ----
const T_RES = Lt('l39') - .15, T_BTN = Lt('l38') - .12;
scene(T_LINGER, T_RES, el => {
  el.style.background = '#14161c';
  const P = box(el, 0, 0, 1920, 1080, { overflow: 'hidden' }); const ph = pic(P, 'ph_phone_coffee', 0, 0, 1920, 1280);
  tag(P, 'Photo: Pixel.la, CC0');
  const ringS = svgEl(P, 1920, 1080); const arc = ring(ringS, 1000, 560, 150, 150, 0, YEL, 12);
  const pz = chip(P, '+1 pause', 1170, 380, { fs: 90 });
  const tm = mk('div', P, { left: '1170px', top: '500px', font: '700 60px Consolas,monospace', color: '#fff', textShadow: '0 3px 8px #000' }, '', '0.0 s');
  const B = box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, #262a36, #0f1117 80%)' });
  const btn = [['♥', 'like'], ['+', 'follow'], ['❚❚', 'pause']].map(([ic, lab], i) => {
    const b = box(B, 210 + i * 560, 250, 380, 380, { borderRadius: '50%', background: '#2c303c', border: '8px solid #444a58', color: '#fff', fontSize: (i === 2 ? 170 : 220) + 'px', textAlign: 'center', lineHeight: '370px', transformOrigin: '50% 50%' }, 'cond', ic);
    const l = mk('div', B, { left: (210 + i * 560) + 'px', top: '680px', width: '380px', textAlign: 'center', color: '#bbb', fontSize: '84px' }, 'cond', lab);
    return { b, l };
  });
  const svg = svgEl(B, 1920, 1080); const x1 = path(svg, 'M 230 270 L 570 610', RED, 16), x2 = path(svg, 'M 790 270 L 1130 610', RED, 16);
  return { P, ph, arc, pz, tm, B, btn, x1, x2 };
}, (t, c) => {
  const inB = t >= T_BTN; show(c.P, !inB); show(c.B, inB);
  tf(c.ph, { s: 1 + .06 * r(t, T_LINGER, T_BTN), y: -100 });
  const l0 = W('l37', 'linger') - .2; draw(c.arc, r(t, l0, T_BTN, E.lin)); c.tm.textContent = (Math.max(0, t - l0) * 1.4).toFixed(1) + ' s';
  slamAt(c.pz, t, W('l37', 'linger') + .15, 1e9, -3);
  const tl = W('l38', 'like'), tfo = W('l38', 'follow'), tp = W('l38', 'pause');
  c.btn.forEach((o, i) => { const t0 = [tl, tfo, tp][i] - .08; const p = r(t, t0, t0 + .14, E.out5);
    const on = i === 2 && t >= t0; o.b.style.background = on ? YEL : '#2c303c'; o.b.style.color = on ? INK : (t >= t0 ? '#666' : '#fff'); o.b.style.borderColor = on ? '#fff3b0' : '#444a58';
    tf(o.b, { s: t >= t0 ? (i === 2 ? 1.25 - .1 * p + .03 * Math.sin(t * 8) : 1) : .9, o: t >= T_BTN + i * .06 ? 1 : 0, f: on ? 'drop-shadow(0 0 40px #ffd43b)' : 'none' }); o.l.style.color = on ? YEL : '#888'; });
  draw(c.x1, r(t, tl + .1, tl + .3)); draw(c.x2, r(t, tfo + .1, tfo + .3));
}, 'A real thumb resting on a phone: a timer ring draws while the thumb lingers, "+1 pause". Then three buttons: like and follow get crossed out; pause lights up yellow.',
  { d: [1, 1.04], p: [[W('l37', 'linger'), .8, 'time-stopwatch'], [W('l38', 'like'), .7, 'writing-marker-draw'], [W('l38', 'follow'), .7, 'writing-marker-draw'], [W('l38', 'pause'), 1.4, 'impact-medium-firm']] });
fx('click-mouse-firm', T_BTN, -8);
music('stop', W('l38', 'pause') - .05, W('l38', 'pause') + .5); music('groove', Lt('l39') - .3, Lt('l41') - .1, { cow: false, g: .85 });

// ---- 28. Researchers' gaming bots: ~66 videos, then the feed tilts; 2/3 gaming ----
const T_NEXT = Lt('l41') - .12;
whip(T_RES, -1);
scene(T_RES, T_NEXT, el => {
  el.style.background = '#101826';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 30% 40%, #1c2b45, #0b0f18 75%)' });
  const pg = page(el, 'pg_arxiv_baumann', 80, 110, 700, 410, { css: { zIndex: 4 } });
  const ph = box(el, 860, 50, 470, 980, { borderRadius: '34px', background: '#0c0c0e', border: '6px solid #2a2a2e', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.7)' });
  const strip = vcan(ph, 0, 0, 458, 968, {}, .6);
  const cl = mk('div', el, { left: '80px', top: '600px', font: '700 30px Consolas,monospace', color: '#9fb3d1' }, '', 'VIDEOS WATCHED BY A GAMING BOT');
  const cnt = mk('div', el, { left: '80px', top: '640px', color: '#fff', fontSize: '200px' }, 'cond', '0');
  const ons = chip(el, 'the feed tilts →', 80, 880, { fs: 70 });
  const pie = svgEl(el, 420, 420, 1420, 300); pie.innerHTML = '<circle cx="210" cy="210" r="150" fill="none" stroke="#2a3346" stroke-width="80"/><circle class="arc" cx="210" cy="210" r="150" fill="none" stroke="#ffd43b" stroke-width="80" stroke-dasharray="0 1000" transform="rotate(-90 210 210)"/>';
  const pl = mk('div', el, { left: '1420px', top: '440px', width: '420px', textAlign: 'center', color: '#fff', fontSize: '120px' }, 'cond', '0%');
  const pll = mk('div', el, { left: '1380px', top: '740px', width: '500px', textAlign: 'center', color: YEL, fontSize: '64px' }, 'cond', 'of what they saw: gaming');
  tag(el, 'Baumann et al., "Dynamics of Algorithmic Content Amplification on TikTok", arXiv preprint, Mar 2025 · bots, US only · averages');
  return { pg, strip, cnt, ons, pie, pl, pll, cl };
}, (t, c) => {
  inAt(c.pg, t, W('l39', 'researchers') - .1, { dy: -600, r: -2 });
  const a0 = W('l39', 'after') - .1, a1 = WE('l39', 'videos'), onset = W('l39', 'pushing') - .1;
  const n = Math.round(66 * r(t, a0, a1, E.out)); c.cnt.textContent = t < a0 ? '0' : (t < a1 ? n : '~66');
  const speed = t < onset ? 260 : 420, scroll = (t - T_RES) * 260 + Math.max(0, t - onset) * 160;
  for (const k of ['g2a', 'gla', 'glb']) useVid(k, null, vt(k, t));
  feedStrip(c.strip, t, scroll, 300, (g, i, y, w, h) => { const game = (i * 300 - scroll) > 300 && t > onset ? (i % 3 !== 2) : (i % 9 === 4);
    if (game) drawVid(g, ['g2a', 'gla', 'glb'][((i % 3) + 3) % 3], 0, y, w, h, 1.1); else plainTile(g, i, y, w, h); });
  slamAt(c.ons, t, onset, 1e9, -2, 1.4);
  const tt = W('l40', 'two') - .05, p = r(t, tt, tt + .9, E.out);
  c.pie.querySelector('.arc').setAttribute('stroke-dasharray', `${(2 * Math.PI * 150 * .67 * p).toFixed(1)} 1000`);
  c.pl.textContent = '≈' + Math.round(67 * p) + '%'; tf(c.pie, { o: r(t, Lt('l40') - .2, Lt('l40')) }); tf(c.pl, { o: r(t, Lt('l40') - .2, Lt('l40')) }); tf(c.pll, { o: r(t, tt + .5, tt + .8) });
  tf(c.cl, { o: r(t, a0 - .3, a0) }); tf(c.cnt, { o: r(t, a0 - .3, a0) });
}, 'The researchers\' paper slides in; a gaming bot\'s feed scrolls in a phone while a counter runs to ~66; then the feed tilts and game tiles take over. The donut fills to ~67%.',
  { d: [1, 1.03], p: [[W('l39', 'researchers'), .7, 'foley-paper-slide'], [WE('l39', 'videos'), .9, 'data-number-land'], [W('l39', 'pushing'), 1.1, 'impact-medium-soft'], [W('l40', 'two'), .8, 'data-chart-reveal']] });
fx('data-countup-medium', W('l39', 'after'), -10);

// ---- 29. Put that next to the clippers: every copy is a door; one pause floods the feed ----
const T_HEAD2 = Lt('l44') - .1, T_DOORS = Lt('l42') - .12, T_STOP = Lt('l43') - .12;
whip(T_NEXT, 1); whip(T_STOP, -1);
scene(T_NEXT, T_HEAD2, el => {
  el.style.background = '#1a1426';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 40%, #33264a, #120d1b 80%)' });
  // A: clipper tiles slide in
  const A1 = box(el, 0, 0, 1920, 1080, {});
  const cl = [0, 1, 2, 3, 4, 5].map(i => { const p = phone(A1, 120 + i * 290, 170 + (i % 2) * 60, 250, 450); return { p: p.p, cnv: vcan(p.scr, 0, 0, 250, 450, {}, .8) }; });
  const lab = chip(A1, 'the clippers', 700, 760, { fs: 100 });
  // B: doors
  const B = box(el, 0, 0, 1920, 1080, { perspective: '1600px' });
  const doors = []; for (let i = 0; i < 15; i++) { const x = 150 + (i % 5) * 330, y = 90 + Math.floor(i / 5) * 320;
    const fr = box(B, x, y, 290, 290, { background: '#000', border: '8px solid #6b4a33', boxShadow: '0 12px 30px rgba(0,0,0,.5)' });
    const cnv = vcan(fr, 0, 0, 274, 274, {}, .5);
    const d = box(fr, 0, 0, 274, 274, { background: 'linear-gradient(90deg,#a0714d,#8a5e3d)', transformOrigin: '0 50%', zIndex: 2, backfaceVisibility: 'visible' });
    box(d, 30, 26, 214, 100, { border: '5px solid rgba(0,0,0,.18)' }); box(d, 30, 148, 214, 100, { border: '5px solid rgba(0,0,0,.18)' }); box(d, 230, 128, 22, 22, { borderRadius: '50%', background: YEL });
    doors.push({ fr, cnv, d }); }
  const hc = chip(B, 'hundreds of copies', 640, 470, { fs: 100, z: 30 });
  const dr = chip(B, 'every copy = a door', 600, 470, { fs: 100, bg: PAPER, z: 30 });
  // C: the phone that stops on one, then floods
  const C = box(el, 0, 0, 1920, 1080, {});
  const ph = box(C, 720, 60, 480, 960, { borderRadius: '36px', background: '#0c0c0e', border: '6px solid #2a2a2e', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.7)' });
  const strip = vcan(ph, 0, 0, 468, 948, {}, .6);
  const pz = chip(C, '+1 pause', 1260, 300, { fs: 90 });
  const bub = box(C, 1240, 520, 560, 170, { background: '#fff', borderRadius: '30px', color: INK, fontSize: '62px', padding: '30px 36px', boxShadow: '8px 8px 0 rgba(0,0,0,.4)', opacity: 0 }, 'cond', '');
  const more = stamp(C, "here's more", 140, 430, { fs: 110, c: YEL, bg: 'rgba(0,0,0,.4)' });
  const g = new Ghost(el, 30);
  return { A1, cl, lab, B, doors, hc, dr, C, ph, strip, pz, bub, more, g };
}, (t, c) => {
  const inA = t < T_DOORS, inB = t >= T_DOORS && t < T_STOP, inC = t >= T_STOP; show(c.A1, inA); show(c.B, inB); show(c.C, inC);
  if (inA) c.cl.forEach((o, i) => { inAt(o.p, t, T_NEXT + .3 + i * .08, { dx: 1400, dy: 0, r: [-3, 2, -2, 3, -1, 2][i] }); vdraw(o.cnv, i % 2 ? 'a2' : 'a1', vt(i % 2 ? 'a2' : 'a1', t + i), { z: 1.2 }); });
  if (inA) slamAt(c.lab, t, W('l41', 'clippers') - .05, 1e9, -2);
  if (inB) {
    const d0 = W('l42', 'every') - .1;
    c.doors.forEach((o, i) => { const t0 = T_DOORS + .02 * i; o.fr.style.opacity = t >= t0 ? 1 : 0; tf(o.fr, { s: .6 + .4 * r(t, t0, t0 + .25, E.back) });
      const op = r(t, d0 + i * .1, d0 + i * .1 + .45, E.out); o.d.style.transform = `rotateY(${-105 * op}deg)`;
      if (op > 0) vdraw(o.cnv, ['a1', 'b1', 'a2', 'sx1'][i % 4], vt(['a1', 'b1', 'a2', 'sx1'][i % 4], t + i * .4), { z: 1.3 }); });
    slamAt(c.hc, t, W('l42', 'hundreds') - .05, d0 - .15, -3); slamAt(c.dr, t, W('l42', 'door') - .05, 1e9, 2, 1.4);
  }
  if (inC) {
    const st = W('l43', 'stop'), pz = W('l43', 'pause'), mo = W('l43', 'heres');
    const scroll = (Math.min(t, st) - T_STOP) * 900 + 2000;
    for (const k of ['a1', 'b1', 'sx1', 'a2']) useVid(k, null, vt(k, t));
    const flood = r(t, mo - .1, mo + .6, E.inout);
    if (t < mo - .1) feedStrip(c.strip, t, scroll + (t > st ? -Math.sin(clamp((t - st) / .3) * Math.PI) * 30 : 0), 470, (g, i, y, w, h) => (i % 2 ? plainTile(g, i, y, w, h) : drawVid(g, i % 4 === 0 ? 'sx1' : 'a1', 0, y, w, h)));
    else { const g = c.strip._g, W0 = c.strip.width, H0 = c.strip.height, n = flood < .3 ? 2 : flood < .65 ? 4 : 7; g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, W0, H0);
      for (let yy = 0; yy < n * 2; yy++) for (let xx = 0; xx < n; xx++) drawVid(g, (xx + yy) % 2 ? 'sx1' : 'a1', xx * W0 / n + 2, yy * H0 / (n * 2) + 2, W0 / n - 4, H0 / (n * 2) - 4, 1.4); }
    c.ph.style.boxShadow = t > st && t < mo ? '0 0 0 8px #ffd43b, 0 30px 80px rgba(0,0,0,.7)' : '0 30px 80px rgba(0,0,0,.7)';
    slamAt(c.pz, t, pz - .05, mo - .2, -3);
    const ob = W('l43', 'oh') - .1; c.bub.style.opacity = t >= ob && t < mo + .4 ? 1 : 0; tf(c.bub, { s: 1.2 - .2 * r(t, ob, ob + .12, E.out5), r: -2 });
    const msg = 'oh, you like this guy?'; c.bub.textContent = msg.slice(0, Math.ceil(msg.length * r(t, ob, W('l43', 'guy') + .2, E.lin)));
    slamAt(c.more, t, mo - .05, 1e9, -5);
  }
  c.g.set(t, { state: inA ? 'point' : 'think', x: inA ? 1700 : 260, y: 1110, h: inA ? 420 : 380, pop: inA ? T_NEXT + .1 : T_STOP + .2, o: inB ? 0 : 1, seed: 19 });
}, 'Mechanism, felt: the clippers\' phones slide in; then fifteen doors swing open, each onto a live repost; then a feed scrolls, stops on Speed (+1 pause), the feed says "oh, you like this guy?" and floods with him.',
  { d: [1, 1.03], p: [[W('l41', 'clippers'), .8, 'foley-card-slide'], [W('l42', 'hundreds'), .9, 'impact-light-firm'], [W('l42', 'door'), .8, 'props-box-open'], [W('l43', 'stop'), 1.1, 'click-latch-firm'], [W('l43', 'pause'), .8], [W('l43', 'heres'), 1.3, 'impact-medium-hard']] });
for (let i = 0; i < 15; i++) fx('foley-wood-touch', W('l42', 'every') - .1 + i * .1, -16);
fx('keyboard-typing-quick-short', W('l43', 'oh') - .1, -12); for (let i = 0; i < 8; i++) fx('pop-small-bubble', W('l43', 'heres') + i * .07, -12);
music('groove', T_NEXT, T_HEAD2, { mel: true });

// ---- 30. "Then the next part happens in your head." zoom into the ghost's face ----
const T_ZAJ = Lt('l45') - .1;
scene(T_HEAD2, T_ZAJ, el => {
  el.style.background = PAPER;
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 55%, #fff7e6 0%, #e4d6bd 75%)' });
  const g = new Ghost(el);
  return { g };
}, (t, c) => { c.g.set(t, { state: 'think', x: 960, y: 1130, h: 860, seed: 20 }); },
  'Push into the ghost\'s head: the camera dives into the dark of the hood.',
  { d: [1, 1], fn: t => ({ s: K(t, [[T_HEAD2, 1], [W('l44', 'head') - .3, 1.15], [T_ZAJ, 9]], E.in), o: '960px 520px' }) });
fx('reverse-whoosh-medium-soft', T_ZAJ - .9, -6);
music('drone', T_HEAD2, T_ZAJ + .2, { g: .8, pad: true });

// ---- 31. Zajonc, 1968: seeing something again and again tends to make people like it more ----
const T_DEJA = Lt('l46') - .1;
scene(T_ZAJ, T_DEJA, el => {
  el.style.background = '#0f1630';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 40%, #233067, #0a0f22 80%)' });
  const dots = []; for (let i = 0; i < 40; i++) dots.push(box(el, (i * 397) % 1920, (i * 233) % 1080, 6, 6, { borderRadius: '50%', background: 'rgba(255,212,59,.35)' }));
  const yr = mk('div', el, { left: '90px', top: '70px', color: 'rgba(255,212,59,.9)', fontSize: '260px' }, 'cond', '1968');
  const k = card(el, 80, 330, 820, 420, '');
  mk('div', k, { left: '48px', top: '40px', font: '700 26px Consolas,monospace', color: '#6b5f4d' }, '', 'CITATION');
  mk('div', k, { left: '48px', top: '90px', width: '730px', fontSize: '84px', color: '#141414' }, 'cond', 'Robert B. Zajonc');
  mk('div', k, { left: '48px', top: '190px', width: '730px', font: 'italic 34px Georgia,serif', color: '#222', lineHeight: '1.3' }, '', '"Attitudinal Effects of Mere Exposure"');
  mk('div', k, { left: '48px', top: '290px', width: '730px', font: '24px Consolas,monospace', color: '#555', lineHeight: '1.4' }, '', 'Journal of Personality and Social Psychology,<br>vol. 9, no. 2, pt. 2, pp. 1-27 (1968)');
  const reps = [0, 1, 2, 3, 4].map(i => { const p = box(el, 1000 + i * 150, 220 + i * 40, 260, 320, { background: '#fff', padding: '10px' }, 'shot'); pic(p, 'speed2024', 10, 10, 240, 260, { objectPosition: '50% 25%' }); mk('div', p, { left: '10px', top: '276px', width: '240px', textAlign: 'center', font: '700 22px Consolas,monospace', color: '#555' }, '', 'seen ×' + (i + 1)); return p; });
  const mt = box(el, 1020, 820, 800, 50, { background: '#2a3360', borderRadius: '25px', overflow: 'hidden' }); const mf = box(mt, 0, 0, 800, 50, { background: RED, transformOrigin: '0 50%' });
  const ml = mk('div', el, { left: '1020px', top: '890px', color: PAPER, fontSize: '56px' }, 'cond', 'liking ↑ (tends to)');
  tag(el, 'Zajonc, 1968 · replicated in later work (Mrkva & Van Boven, JPSP, 2020) · the size of the effect is debated');
  return { dots, yr, k, reps, mf, ml };
}, (t, c) => {
  c.dots.forEach((d, i) => tf(d, { y: -((t * (10 + i % 7 * 4)) % 1200), x: Math.sin(t + i) * 10 }));
  popAt(c.yr, t, W('l45', '1968') - .05, -3, 1.4);
  inAt(c.k, t, W('l45', 'robert') - .15, { dy: 800, r: -2 });
  const a0 = W('l45', 'seeing'), a1 = W('l45', 'tends');
  c.reps.forEach((p, i) => { const t0 = a0 + i * (a1 - a0) / 5; const q = r(t, t0, t0 + .18, E.back); tf(p, { s: .5 + .5 * q, r: [-6, 4, -3, 5, -2][i], o: t >= t0 ? 1 : 0 }); });
  tf(c.mf, { sx: .08 + .85 * r(t, a0, W('l45', 'more') + .3, E.inout) }); tf(c.ml, { o: r(t, a0, a0 + .3) });
}, 'Inside the head: "1968" slams, a typeset citation (not a journal scan). The same face appears again and again (seen ×1 ... ×5) while a liking meter fills.',
  { d: [1, 1.04], p: [[W('l45', '1968'), 1.0, 'impact-medium-soft'], [W('l45', 'robert'), .7, 'foley-paper-slide'], [W('l45', 'again'), .6], [W('l45', 'more'), .8, 'data-bar-grow']] });
for (let i = 0; i < 5; i++) fx('pop-small-in', W('l45', 'seeing') + i * (W('l45', 'tends') - W('l45', 'seeing')) / 5, -9);
music('groove', T_ZAJ, T_DEJA, { drums: false, g: .8 });

// ---- 32. "It's called the mere exposure effect. I call it déjà feed." a VHS rewind, then the name ----
const T_THREE = Lt('l47') - .12, T_DJ = W('l46', 'deja') - .12;
flash(T_DJ);
scene(T_DEJA, T_THREE, el => {
  el.style.background = '#151020';
  const bg = blurBg(el, 'blur(10px) brightness(.4) saturate(1.6) hue-rotate(20deg)');
  const tear = []; for (let i = 0; i < 9; i++) tear.push(box(el, 0, i * 120, 1920, 14, { background: 'rgba(255,255,255,.18)', opacity: 0 }));
  const me = mk('div', el, { left: '0px', top: '470px', width: '1920px', textAlign: 'center', font: '600 64px Consolas,monospace', color: PAPER }, '', '');
  const rw = mk('div', el, { left: '80px', top: '60px', font: '700 60px Consolas,monospace', color: '#fff', opacity: 0 }, '', '◀◀ REWIND');
  const dj = mk('div', el, { left: '0px', top: '340px', width: '1920px', textAlign: 'center', color: YEL, fontSize: '330px', opacity: 0, textShadow: '-8px 0 0 rgba(255,0,80,.75), 8px 0 0 rgba(0,200,255,.75), 0 16px 0 rgba(0,0,0,.5)' }, 'cond', 'déjà feed');
  const ours = mk('div', el, { left: '0px', top: '720px', width: '1920px', textAlign: 'center', font: '26px Consolas,monospace', color: '#d8c8e8', opacity: 0 }, '', '(our name for it)');
  const g = new Ghost(el, 30);
  return { bg, tear, me, rw, dj, ours, g };
}, (t, c) => {
  const rew = t > T_DJ - .7 && t < T_DJ; const ct = rew ? 8 - (t - (T_DJ - .7)) * 9 : 2 + (t - T_DEJA) * .6;
  vdraw(c.bg, 'a1', loopT(ct, 13.8), { run: !rew && t < T_DJ });
  c.tear.forEach((e, i) => { e.style.opacity = rew ? .8 : 0; tf(e, { y: ((t * 900 + i * 133) % 1080) - i * 120 }); });
  tf(c.rw, { o: rew ? 1 : 0 });
  const msg = 'the mere exposure effect'; c.me.textContent = msg.slice(0, Math.ceil(msg.length * r(t, W('l46', 'mere') - .1, WE('l46', 'effect'), E.lin)));
  tf(c.me, { o: 1 - r(t, T_DJ - .7, T_DJ - .5) });
  tf(c.dj, { o: t >= T_DJ ? 1 : 0, s: 1.7 - .7 * r(t, T_DJ, T_DJ + .16, E.out5) + .02 * Math.sin(t * 20) * r(t, T_DJ, T_DJ + .2) });
  tf(c.ours, { o: r(t, T_DJ + .4, T_DJ + .7) });
  c.g.set(t, { state: 'magic', x: 1660, y: 1110, h: 420, pop: W('l46', 6) - .2, seed: 21 });
}, 'The name lands: "the mere exposure effect" types out, the picture rewinds VHS-style, flash, and "déjà feed" slams with a colour split. Our label, marked as ours.',
  { d: [1, 1.05], p: [[T_DJ, 1.8, 'cinematic-slam-big']] });
fx('reverse-whoosh-long-strong', T_DJ - .75, -5); fx('keyboard-typing-quick-short', W('l46', 'mere') - .1, -12); fx('shimmer-short-sparkle', T_DJ + .3, -8);
music('stop', T_DJ - .75, T_DJ); music('hit', T_DJ, T_DJ + 1);

// ---- 33. "You saw him in a harness. Then fighting a robot. Then crying over a video game." ----
const T_FAV = Lt('l48') - .12;
scene(T_THREE, T_FAV, el => {
  el.style.background = '#1a1a1e';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, #2a2a33, #111114 80%)' });
  const p1 = vslot(el, 'sx1', 60, 160, 580, 640, { borderRadius: '8px' }); p1.className = 'shot';
  const p2 = vslot(el, 'rb2', 670, 160, 580, 640, { borderRadius: '8px' }); p2.className = 'shot';
  const h2 = page(el, 'pg_unboxholics_robot', 700, 640, 520, 300, { css: { zIndex: 5 } });
  const p3 = page(el, 'pg_dexerto_speed_tears', 1280, 160, 580, 640, { top: 0 }); p3._im.style.width = '1100px'; p3._im.style.left = '-180px';
  const labs = ['harness · Shanghai', 'robot · Shenzhen', 'tears · 52-hour GTA 6 run'].map((s, i) => chip(el, s, 80 + i * 610, 100, { fs: 50, bg: [YEL, PAPER, RED][i], c: i === 2 ? '#fff' : INK }));
  const nev = stamp(el, 'never once on purpose', 280, 820, { fs: 120, bg: 'rgba(15,15,17,.75)' });
  tag(el, 'IShowSpeed streams (YouTube, Dec 2026) · Unboxholics, Dec 12, 2026 · Dexerto, Nov 21, 2026 (no game footage)');
  return { p1, p2, h2, p3, labs, nev };
}, (t, c) => {
  const a = W('l47', 'harness') - .15, b = W('l47', 'robot') - .15, d = W('l47', 'crying') - .15;
  useVid('sx1', c.p1, 12 + (t - a)); useVid('rb2', c.p2, .4 + (t - b) * .9, t >= b);
  inAt(c.p1, t, a, { dy: -900, r: -3 }); inAt(c.p2, t, b, { dy: 900, r: 2 }); inAt(c.p3, t, d, { dy: -900, r: 3 });
  inAt(c.h2, t, b + .9, { dx: 400, dy: 0, r: -4 });
  [a, b, d].forEach((t0, i) => slamAt(c.labs[i], t, t0 + .1, 1e9, [-3, 2, -2][i], 1.4));
  slamAt(c.nev, t, W('l47', 'never') - .05, 1e9, -3);
}, 'Three quick slams, one per phrase: the harness (real clip), the robot fight (real clip + headline), the tears (headline only, no game footage). "Never once on purpose" stamped across.',
  { d: [1, 1.05], p: [[W('l47', 'harness'), 1.0, 'impact-medium-soft'], [W('l47', 'robot'), 1.0, 'impact-medium-soft'], [W('l47', 'crying'), 1.0, 'impact-medium-soft'], [W('l47', 'never'), 1.3, 'impact-heavy-firm']] });
music('groove', T_THREE, Lt('l50') - .1, { mel: true });

// ---- 34. "And now your brain files him under: people I know." ----
const T_REPS = Lt('l49') - .12;
scene(T_FAV, T_REPS, el => {
  el.style.background = '#14343a';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 45%, #1f5560, #0d2226 80%)' });
  const ph = box(el, 700, 60, 520, 960, { borderRadius: '40px', background: '#f6f6f6', border: '8px solid #222', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.6)' });
  mk('div', ph, { left: '30px', top: '50px', font: '700 56px Segoe UI,Arial', color: '#111' }, '', 'Favorites');
  const list = box(ph, 0, 150, 520, 800, {});
  const rows = ['Mom', 'Best friend', 'Group chat', 'Grandma', 'Work'].map((n, i) => { const rw = box(list, 0, i * 120, 520, 120, { borderBottom: '1px solid #ddd' }); box(rw, 30, 22, 76, 76, { borderRadius: '50%', background: HUES[i] }); mk('div', rw, { left: '130px', top: '38px', font: '40px Segoe UI,Arial', color: '#111' }, '', n); return rw; });
  const sp = box(ph, 0, 150, 520, 120, { background: '#fff8d6', borderBottom: '1px solid #ddd', zIndex: 3 }); const av = box(sp, 30, 22, 76, 76, { borderRadius: '50%', overflow: 'hidden' }); pic(av, 'speed2024', 0, 0, 76, 76, { objectPosition: '50% 20%' });
  mk('div', sp, { left: '130px', top: '38px', font: '700 40px Segoe UI,Arial', color: '#111' }, '', 'Speed ★');
  const pk = chip(el, 'people I know', 1260, 230, { fs: 90 });
  const g = new Ghost(el, 30);
  const note = mk('div', el, { left: '1260px', top: '360px', font: '24px Consolas,monospace', color: '#bfe3e8' }, '', '(illustration)');
  return { list, sp, pk, g, note };
}, (t, c) => {
  const f = W('l48', 'files') - .1, k = W('l48', 'people') - .1;
  const p = r(t, f, f + .4, E.back); tf(c.sp, { x: (1 - p) * 600, o: t >= f ? 1 : 0 }); tf(c.list, { y: 120 * r(t, f, f + .3, E.out) });
  slamAt(c.pk, t, k, 1e9, -3);
  c.g.set(t, { state: 'think', x: 380, y: 1110, h: 520, seed: 22 });
}, 'A contacts app (illustration): "Speed ★" slides into your favourites, pushing everyone else down. "People I know" sticker.',
  { d: [1, 1.05], p: [[W('l48', 'files'), .9, 'notification-message-in-soft'], [W('l48', 'people'), .8, 'impact-light-firm']] });

// ---- 35. "That's not you becoming a fan. That's reps." ----
const T_BUG = Lt('l50') - .12;
scene(T_REPS, T_BUG, el => {
  el.style.background = '#22252b';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 40%, #3a3f49, #16181c 80%)' });
  box(el, 0, 880, 1920, 200, { background: 'repeating-linear-gradient(45deg, #ffd43b 0 40px, #141414 40px 80px)' });
  const g = new Ghost(el);
  const fan = stamp(el, 'fan', 1250, 200, { fs: 150, c: '#888' });
  const svg = svgEl(el, 1920, 1080); const st = path(svg, 'M 1230 300 L 1560 260', RED, 18);
  const reps = mk('div', el, { left: '1120px', top: '420px', color: YEL, fontSize: '280px', opacity: 0 }, 'cond', 'reps');
  const ctr = mk('div', el, { left: '1130px', top: '720px', font: '700 60px Consolas,monospace', color: '#fff' }, '', '');
  return { g, fan, st, reps, ctr };
}, (t, c) => {
  const rp = W('l49', 'reps', 0) - .05;
  const lift = Math.abs(Math.sin((t - T_REPS) * 5.5));
  c.g.set(t, { state: 'flex', x: 620, y: 900, h: 640, s: 1 + .04 * lift, dy: -20 * lift, seed: 23 });
  slamAt(c.fan, t, W('l49', 'fan') - .05, 1e9, -4, 1.4); draw(c.st, r(t, W('l49', 'fan') + .15, W('l49', 'fan') + .35));
  tf(c.reps, { o: t >= rp ? 1 : 0, s: 1.6 - .6 * r(t, rp, rp + .14, E.out5), r: -3 });
  c.ctr.textContent = t >= rp ? 'REP ' + (1 + Math.floor((t - T_REPS) * 1.75)) : '';
}, 'Gym joke: hazard-stripe floor, the ghost pumps a fist on the beat. "Fan" is crossed out; "reps" slams with a rep counter.',
  { d: [1, 1.04], p: [[W('l49', 'fan'), .8, 'writing-marker-draw'], [W('l49', 'reps'), 1.3, 'impact-heavy-firm']] });

// ---- 36. "Here's the part that should bug you." lights dim, the ghost leans in, a bug crawls across ----
scene(T_BUG, Lt('l51') - .2, el => {
  el.style.background = PAPER;
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 55%, #fff7e6 0%, #e4d6bd 75%)' });
  const g = new Ghost(el);
  const dark = box(el, -1000, -1000, 3920, 3080, { background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 420px, rgba(8,8,10,.94) 640px)', opacity: 0, zIndex: 25 });
  const fine = chip(el, 'fine.', 1350, 260, { fs: 100, bg: PAPER });
  const bug = box(el, 0, 0, 90, 60, { zIndex: 30 });
  box(bug, 15, 10, 60, 40, { borderRadius: '50%', background: '#141414' }); box(bug, 66, 18, 22, 22, { borderRadius: '50%', background: '#141414' });
  for (let i = 0; i < 3; i++) { box(bug, 26 + i * 14, 0, 3, 60, { background: '#141414', transform: 'rotate(' + (i - 1) * 25 + 'deg)' }); }
  return { g, dark, fine, bug };
}, (t, c) => {
  const lean = r(t, W('l50', 'heres') - .2, Le('l50'), E.inout);
  c.g.set(t, { state: t < W('l50', 'heres') ? 'skeptic' : 'whisper', x: 960, y: 1150 + 80 * lean, h: 820 * (1 + .35 * lean), seed: 24 });
  slamAt(c.fine, t, W('l50', 'fine') - .05, W('l50', 'heres') - .2, 4, 1.4);
  tf(c.dark, { o: r(t, W('l50', 'heres') - .1, W('l50', 'part'), E.inout) });
  const b0 = W('l50', 'bug') - .2, bp = (t - b0) / 1.6; tf(c.bug, { x: mix(-120, 2000, bp), y: 840 + Math.sin(t * 25) * 4, o: t >= b0 ? 1 : 0, r: Math.sin(t * 30) * 4 });
}, 'The turn is coming: the ghost leans in, the lights close down to a spot, and a little bug scuttles across on "bug".',
  { d: [1, 1.08], p: [[W('l50', 'fine'), .7], [W('l50', 'heres'), .7], [W('l50', 'bug'), 1.0, 'boom-drop-soft']] });
fx('foley-fabric-slide', W('l50', 'bug') - .2, -10);
music('drone', W('l50', 'heres') - .1, Lt('l51') + .5, { g: 1.0 });
