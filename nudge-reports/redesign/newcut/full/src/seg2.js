// ============ SEGMENT 2: HOW IT GOT TO YOU (l19-l33) ============
CHAP.push([T_JOURNEY, 'How it got to you']);
// ---- 11. HOW A CLIP REACHES YOU (approved v3 scene; line ids moved to v2) ----
const T_DOC = Lt('l24') - .15;
whip(T_JOURNEY, -1);
const GRID = []; for (let rr = 0; rr < 3; rr++) for (let cc = 0; cc < 7; cc++) GRID.push([cc, rr]);
scene(T_JOURNEY, T_DOC, el => {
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
  const src = tag(el, 'Digiday, "WTF is clipping?", May 26, 2025');
  const g = new Ghost(el, 30);
  return { top, thumb, cutA, cutB, chunk, ph, vs, tiles, dim, word, loops, paid, loud, g, src };
}, (t, c) => {
  const tc = W('l20', 'cuts'), tp = W('l20', 'posts');
  if (t < tp) useVid('a1', c.thumb, 4 + (t - T_JOURNEY));
  slamAt(c.loud, t, W('l20', 'loudest') - .05, tp - .25, -3);
  draw(c.cutA, r(t, tc - .05, tc + .12)); draw(c.cutB, r(t, tc + .05, tc + .2));
  const m = r(t, tc + .4, tp, E.inout);
  Object.assign(c.chunk.style, { left: mix(1240, 820, m) + 'px', top: mix(730, 130, m) + 'px', width: mix(28, 280, m) + 'px', height: mix(30, 500, m) + 'px', borderRadius: mix(3, 26, m) + 'px', opacity: t < tp ? 1 : 0 });
  tf(c.top, { o: 1 - r(t, tp - .2, tp + .3), y: -40 * r(t, tp - .2, tp + .3) });
  const a1 = W('l21', 'another'), a2 = W('l21', 5), a3 = W('l21', 7);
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
  const tcl = W('l22', 'people');
  tf(c.dim, { o: r(t, tcl, tcl + .4) * (t >= tcl ? 1 : 0) });
  const wc = W('l22', 'clippers');
  tf(c.word, { o: t >= wc - .05 ? 1 : 0, s: 1.6 - .6 * r(t, wc - .05, wc + .1, E.out5) });
  draw(c.loops[0], r(t, wc + .3, wc + .8));
  slamAt(c.paid, t, W('l23', 'paid') - .05, 1e9, -5);
  show(c.src, t >= W('l23', 'paid') - .05);
  c.g.set(t, { state: 'detect', x: 250, y: 1110, h: 420, pop: tcl - .1, seed: 7 });
}, 'How a clip travels, with the real material: the stream plays, the loudest peak is cut out, one post, then a live wall of reposts (two waves) with a camera pull-back. Everything dims; "clippers"; "it\'s a paid job" stamped.',
  {
    d: [1, 1.03], p: [[W('l19', 'five'), .6], [W('l20', 'cuts'), .9, 'props-scissors'], [W('l20', 'posts'), .9], [W('l21', 'another'), .8], [W('l21', 5), 1.0], [W('l21', 7), 1.0], [W('l22', 'clippers'), 1.3, 'boom-hit-soft'], [W('l23', 'paid'), 1.2, 'impact-medium-firm']],
    fn: t => { const a2 = W('l21', 5), tp = W('l20', 'posts'); if (t >= tp - .2 && t < a2 - .02) return { s: 1 + .5 * r(t, tp - .2, tp + .2, E.inout), o: '960px 380px' }; return { s: t >= a2 - .02 && t < W('l22', 'people') ? K(t, [[a2 - .02, 1.45], [a2 + 1.2, 1.0]], E.out) : 1, o: '960px 380px' }; }
  });
fx('foley-card-slide', T_JOURNEY + .1, -8); fx('notification-message-out-soft', W('l20', 'posts'), -5);
fx('pop-small-in', W('l21', 'another'), -6);
for (const w of [5, 7]) for (let i = 0; i < 11; i++) fx('pop-small-bubble', W('l21', w) + .05 * i, -14);
fx('writing-marker-draw', W('l22', 'clippers') + .3, -8);
music('groove', T_JOURNEY - .05, Lt('l24a') - .1);

// ---- 12. THE RECEIPT: the real Bloomberg story (reprint), ad cropped out ----
const T_ADIN = Lt('l24a') - .15;
whip(T_DOC, 1);
scene(T_DOC, T_ADIN, el => {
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
  const h0 = W('l24', 'bloomberg'), h1 = W('l24', 'reported') + .35;
  c.hl1.style.width = 1340 * r(t, h0, mix(h0, h1, .7), E.inout) + 'px'; c.hl2.style.width = 250 * r(t, mix(h0, h1, .7), h1, E.inout) + 'px';
  const pm = r(t, W('l24', 'mrbeast') - .1, W('l24', 'mrbeast') + .2, E.out5);
  tf(c.mb, { x: (1 - pm) * 800, r: 4 + 8 * (1 - pm), o: t > W('l24', 'mrbeast') - .1 ? 1 : 0 });
  slamAt(c.bv, t, W('l24', 'pays') - .05, 1e9, -3);
}, 'A receipt: the real article (the ad banner cropped out), over a blurred copy of itself. Highlighter on the headline, the camera pushes in, MrBeast slides in, "paid by the view" slams.',
  {
    d: [1, 1.02], p: [[T_DOC + .1, .8, 'foley-paper-slide'], [W('l24', 'mrbeast') - .1, 1.0], [W('l24', 'pays'), 1.2, 'impact-medium-soft'], [W('l24', 'view'), .7]],
    fn: t => ({ s: 1 + .3 * r(t, W('l24', 'mrbeast') - .15, W('l24', 'mrbeast') + .35, E.inout), o: '960px 300px' })
  });
fx('writing-highlighter', W('l24', 'bloomberg'), -4); fx('foley-card-slide', W('l24', 'mrbeast') - .1, -5);

// ---- 13. One Adin Ross campaign: three counters over a live wall of reposts ----
const T_STAGED = Lt('l24b') - .15;
flash(T_ADIN);
scene(T_ADIN, T_STAGED, el => {
  el.style.background = '#160808';
  const wall = []; for (let i = 0; i < 24; i++) { const x = (i % 8) * 240, y = Math.floor(i / 8) * 360; wall.push(vcan(el, x + 4, y + 4, 232, 352, { filter: 'brightness(.55) saturate(1.2)', opacity: 0 }, .5)); }
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, rgba(22,8,8,.25), rgba(22,8,8,.7) 75%)' });
  const head = mk('div', el, { left: '0px', top: '120px', width: '1920px', textAlign: 'center', font: '700 34px Consolas,monospace', color: '#e7c9a7', letterSpacing: '.08em' }, '', 'ONE ADIN ROSS CAMPAIGN · PER BLOOMBERG');
  const cols = [['~500', 'clippers', 'five'], ['~11,000', 'videos', 'eleven'], ['~430M', 'views', 'four']].map(([n, lab, w], i) => {
    const k = box(el, 150 + i * 560, 260, 500, 460, { textAlign: 'center' }, 'paper');
    const big = mk('div', k, { left: '0px', top: '80px', width: '500px', color: i === 2 ? RED : '#141414', fontSize: '170px' }, 'cond', '0');
    mk('div', k, { left: '0px', top: '290px', width: '500px', color: '#555', fontSize: '64px' }, 'cond', lab);
    return { k, big, n, w };
  });
  tag(el, 'Bloomberg, Oct 28, 2025 (via The Spokesman-Review) · figures as reported, rounded');
  return { wall, head, cols };
}, (t, c) => {
  c.wall.forEach((w, i) => { const t0 = W('l24a', 'clippers') + i * .06; w.style.opacity = t >= t0 ? 1 : 0; if (t >= t0) vdraw(w, i % 3 === 0 ? 'a2' : i % 3 === 1 ? 'a1' : 'b1', loopT(t + i * .7, 9), { z: 1 + .1 * (i % 3), flip: i % 2 === 1 }); });
  tf(c.head, { o: r(t, T_ADIN + .1, T_ADIN + .4) });
  const fm = [x => '~' + Math.round(x), x => '~' + Math.round(x).toLocaleString('en-US'), x => '~' + Math.round(x) + 'M'], val = [500, 11000, 430];
  c.cols.forEach((o, i) => { const t0 = W('l24a', o.w) - .1, t1 = WE('l24a', ['clippers', 'videos', 'views'][i]);
    inAt(o.k, t, t0, { dy: 500, r: [-2, 1, 2][i] }); o.big.textContent = fm[i](val[i] * r(t, t0, t1, E.out)); });
}, 'Scale, in three counters on their words (about 500 clippers, 11,000 videos, 430M views), over a wall of reposts that fills in behind.',
  { d: [1, 1.04], p: [[T_ADIN, 1.1], [W('l24a', 'five'), .8, 'foley-card-touch'], [W('l24a', 'eleven'), .8, 'foley-card-touch'], [W('l24a', 'four'), 1.0, 'foley-card-touch'], [WE('l24a', 'views'), 1.2, 'data-number-land']] });
fx('impact-medium-hard', T_ADIN, -6); fx('data-countup-medium', W('l24a', 'five'), -11); fx('data-countup-medium', W('l24a', 'eleven'), -11); fx('data-countup-long', W('l24a', 'four'), -10);
music('groove', T_ADIN, T_STAGED, { mel: true });

// ---- 14. "And streamers know it." our own stream desk; the CLIP IT light flashes on "staged" ----
const T_QUOTE = Lt('l24c') - .15;
whip(T_STAGED, -1);
scene(T_STAGED, T_QUOTE, el => {
  el.style.background = 'radial-gradient(circle at 45% 35%, #3b3450, #15121d 80%)';
  for (let i = 0; i < 6; i++) box(el, 140 + i * 300, 80, 220, 140, { background: 'rgba(255,255,255,.04)', borderRadius: '8px' });
  const sign = box(el, 640, 120, 640, 170, { border: '8px solid #552', borderRadius: '24px', color: '#553', fontSize: '130px', textAlign: 'center', lineHeight: '170px', background: 'rgba(0,0,0,.3)' }, 'cond', 'CLIP IT');
  box(el, 0, 760, 1920, 320, { background: 'linear-gradient(#6b4a33,#4a3222)' }); box(el, 0, 752, 1920, 14, { background: '#8a6446' });
  const g = new Ghost(el, 10);
  const mic = box(el, 1220, 560, 40, 210, { background: '#222', borderRadius: '20px', zIndex: 12 }); box(mic, -10, -10, 60, 90, { background: '#333', borderRadius: '30px' });
  const chat = box(el, 1420, 300, 420, 430, { background: 'rgba(0,0,0,.55)', borderRadius: '10px', overflow: 'hidden', zIndex: 12 });
  const rows = []; for (let i = 0; i < 16; i++) { const rw = box(chat, 16, 0, 388, 22, {}); box(rw, 0, 4, 60 + (i * 37) % 70, 14, { background: ['#ff7a7a', '#7ad0ff', '#ffd43b', '#9cff8a'][i % 4], borderRadius: '7px' }); box(rw, 90 + (i * 37) % 70, 4, 120 + (i * 53) % 150, 14, { background: '#bbb', borderRadius: '7px', opacity: .7 }); rows.push(rw); }
  box(el, 60, 40, 96, 42, { background: RED, color: '#fff', font: '800 24px Arial', textAlign: 'center', lineHeight: '42px', borderRadius: '5px', zIndex: 12 }, '', 'LIVE');
  const pg = page(el, 'pg_tubefilter_n3on', 1180, 150, 680, 452, { css: { zIndex: 14 } });
  const st = stamp(el, 'staged', 140, 380, { fs: 120, c: YEL, z: 20 });
  const made = mk('div', el, { left: '60px', top: '1010px', font: '22px Consolas,monospace', color: '#d8c3a8', zIndex: 13 }, '', 'our own made-up stream, for illustration');
  const src = tag(el, 'Tubefilter, Apr 29, 2026, relaying Business Insider (April 2026)'); src.style.zIndex = 15; src.style.bottom = '80px';
  return { sign, g, chat, rows, pg, st, src };
}, (t, c) => {
  const on = W('l24b', 'staged') - .05, cl = W('l24b', 'clipped');
  const lit = t >= on ? (Math.floor((t - on) * 6) % 2 === 0 || t > cl + .3 ? 1 : .35) : 0;
  Object.assign(c.sign.style, { color: lit ? '#fff' : '#553', borderColor: lit ? RED : '#552', textShadow: lit ? '0 0 30px #ff3b2e, 0 0 60px #ff3b2e' : 'none', boxShadow: lit ? '0 0 60px rgba(255,60,46,.7), inset 0 0 40px rgba(255,60,46,.5)' : 'none', opacity: lit ? lit : 1 });
  c.rows.forEach((rw, i) => { rw.style.top = (((i * 28 - (t - T_STAGED) * 60) % 448 + 448) % 448 - 20) + 'px'; });
  c.g.set(t, { state: t < W('l24b', 'business') ? 'front' : t < on ? 'skeptic' : 'shock', x: 820, y: 900, h: 520, pop: T_STAGED + .05, seed: 14 });
  const pb = W('l24b', 'business') - .1; inAt(c.pg, t, pb, { dx: 800, dy: 0, r: 2 }); if (t > on - .2) tf(c.pg, { o: 1 - r(t, on - .2, on + .1), x: 0, r: 2 });
  show(c.src, t >= pb);
  slamAt(c.st, t, on, 1e9, -6);
}, 'Our own made-up stream desk (labelled): the ghost streams, chat scrolls. The real Tubefilter story slides in on "Business Insider"; a "CLIP IT" neon light flickers on "staged" and stays on.',
  { d: [1, 1.05], p: [[W('l24b', 'business'), .7, 'foley-paper-slide'], [W('l24b', 'staged'), 1.3, 'mechanical-switch-heavy'], [W('l24b', 'clipped'), .8]] });
fx('digital-blip-subtle', W('l24b', 'staged') + .15, -8); fx('digital-blip-subtle', W('l24b', 'staged') + .32, -8);
music('groove', T_STAGED, Le('l24c') + .3, { drums: false, g: .9 });

// ---- 15. His words: the real quote, highlighted as it is read ----
const T_SPEEDC = Lt('l25') - .15;
whip(T_QUOTE, 1);
scene(T_QUOTE, T_SPEEDC, el => {
  el.style.background = '#2a2236';
  pic(el, 'pg_tubefilter_n3on', -100, -100, 2120, 1400, { filter: 'blur(26px) brightness(.4) saturate(1.1)' });
  const q = quote(el, 'tubefilter_n3on', 210, 300, 1500, { hl: [[0, .52], [.56, 1]] });
  const who = chip(el, 'a gaming-agency exec, to Business Insider', 230, 170, { fs: 48, bg: PAPER });
  const cf = stamp(el, 'clip farming', 1150, 720, { fs: 96, c: RED, bg: 'rgba(242,234,219,.92)' });
  tag(el, 'Tubefilter, Apr 29, 2026 (SoaR Gaming\'s Mustafa Aijaz, as quoted from Business Insider)');
  const g = new Ghost(el, 30);
  return { q, who, cf, g };
}, (t, c) => {
  inAt(c.q, t, T_QUOTE, { dy: 600, r: -1 });
  hlAt(c.q, t, 0, T_QUOTE + .2, T_QUOTE + .9);
  hlAt(c.q, t, 1, W('l24c', 'audiences'), Le('l24c'));
  slamAt(c.who, t, T_QUOTE + .15, 1e9, -2, 1.3);
  slamAt(c.cf, t, W('l24c', 'farming') - .1, 1e9, 4);
  c.g.set(t, { state: t < W('l24c', 'but') ? 'skeptic' : 'shrug', x: 1720, y: 1110, h: 330, pop: W('l24c', 'but') - .2, seed: 15 });
}, 'The receipt for "staged": the real paragraph, highlighted as it is read; "clip farming" stamped. The ghost shrugs on "people still watch it".',
  { d: [1, 1.05], o: '50% 45%', p: [[T_QUOTE + .1, .8, 'foley-paper-slide'], [W('l24c', 'farming'), 1.1, 'impact-medium-soft'], [W('l24c', 'watch'), .6]] });
fx('writing-highlighter', W('l24c', 'audiences'), -6);

// ---- 16. "Even Speed's streams." Speed, the vendor's campaign card, Expedia's own sponsor card ----
const T_CR = Lt('l26') - .1;
whip(T_SPEEDC, -1);
scene(T_SPEEDC, T_CR, el => {
  el.style.background = '#101425';
  const bg = blurBg(el, 'blur(24px) brightness(.36) saturate(1.3)');
  const pol = box(el, 140, 120, 560, 720, { background: '#fff', padding: '18px' }, 'shot'); pic(pol, 'speed2024', 18, 18, 524, 600, { objectPosition: '50% 25%' });
  mk('div', pol, { left: '18px', top: '640px', width: '524px', font: '18px Consolas,monospace', color: '#555', textAlign: 'center' }, '', 'IShowSpeed, 2024 · photo (shorts/photos CREDITS)');
  const k = card(el, 820, 170, 960, 520, '');
  mk('div', k, { left: '48px', top: '40px', font: '700 26px Consolas,monospace', color: '#6b5f4d' }, '', 'LISTED ON A CLIPPING MARKETPLACE');
  mk('div', k, { left: '48px', top: '100px', width: '860px', fontSize: '96px', color: '#141414' }, 'cond', 'Paid clipping campaign');
  const l1 = mk('div', k, { left: '48px', top: '230px', width: '860px', font: '600 38px Segoe UI,Arial', color: '#222' }, '', '▸ clips of <b>one</b> of his streams: <b>Nov 6, 2026</b>');
  const l2 = mk('div', k, { left: '48px', top: '300px', width: '860px', font: '600 38px Segoe UI,Arial', color: '#222' }, '', '▸ sponsored by <b>Expedia</b>');
  const l3 = mk('div', k, { left: '48px', top: '380px', width: '860px', font: '24px Consolas,monospace', color: '#8a7f6c' }, '', '(not the Shanghai stream from the opening)');
  const pd = stamp(el, 'paid', 1490, 560, { fs: 110 });
  const ex = vslot(el, 'eg', 1120, 640, 640, 360, { borderRadius: '6px', zIndex: 27 }); ex.className = 'shot';
  const exl = mk('div', el, { left: '1120px', top: '1008px', font: '20px Consolas,monospace', color: '#ddd', zIndex: 27 }, '', "Expedia's own teaser, Apr 2026");
  tag(el, 'Content Rewards (a clipping marketplace\'s own page) · one source');
  const g = new Ghost(el, 30);
  return { bg, pol, k, l1, l2, l3, pd, ex, exl, g };
}, (t, c) => {
  vdraw(c.bg, 'ex1', vt('ex1', 9 + t - T_SPEEDC));
  inAt(c.pol, t, T_SPEEDC + .05, { dy: 800, r: -4 });
  const tm = W('l25', 'clipping') - .1; inAt(c.k, t, tm, { dx: 1200, dy: 0, r: 1.5 });
  tf(c.l1, { o: r(t, W('l25', 'clips') - .1, W('l25', 'clips') + .15) }); tf(c.l2, { o: r(t, W('l25', 'sponsored') - .1, W('l25', 'sponsored') + .15) }); tf(c.l3, { o: r(t, W('l25', 'streams', 1), W('l25', 'streams', 1) + .3) });
  slamAt(c.pd, t, W('l25', 'paid') - .05, 1e9, -8);
  const te = W('l25', 'expedia') - .15; useVid('eg', c.ex, 16 + (t - te) * .9); inAt(c.ex, t, te, { dy: 500, r: 3 }); show(c.exl, t >= te + .2);
  c.g.set(t, { state: 'point', x: 720, y: 1110, h: 360, pop: Lt('l25') + .1, exit: W('l25', 'clipping') - .2, seed: 16 });
}, 'Speed\'s own paid campaign, said with care: a photo of Speed, then the vendor\'s listing as our own card (its date, Nov 6, says it is not the Shanghai stream), "paid" stamped, and Expedia\'s own teaser card on "Expedia".',
  { d: [1, 1.04], p: [[Lt('l25'), .8], [W('l25', 'clipping'), .8, 'foley-card-slide'], [W('l25', 'paid'), 1.1, 'impact-medium-soft'], [W('l25', 'expedia'), 1.0, 'pop-medium-in']] });
music('groove', T_SPEEDC, T_CR - .1, { cow: false });

// ---- 17. GTA 6 got the same treatment -> the marketplace's numbers -> the big number (approved v3 scene) ----
const T_WHO = Lt('l29') - .15, T_PG = Lt('l27') - .15, T_BIG = W('l28', 'more') - .1;
flash(T_CR); whip(T_PG, -1); flash(T_BIG);
scene(T_CR, T_WHO, el => {
  el.style.background = INK;
  const A1 = box(el, 0, 0, 1920, 1080, {});
  const bgA = vcan(A1, 0, 0, 1920, 1080, { filter: 'blur(22px) brightness(.38) saturate(1.3)', transform: 'scale(1.1)' }, .25);
  const reps = [[70, 90, -6], [330, 560, 4], [1390, 80, 5], [1640, 540, -4], [80, 560, 3], [1650, 60, -3]].map(([x, y, rr]) => { const p = phone(A1, x, y, 230, 410); const cnv = vcan(p.scr, 0, 0, 230, 410, {}, 1); return { p: p.p, cnv, x, y, rr }; });
  const slot = vslot(A1, 'b1', 600, 0, 720, 1080, { boxShadow: '0 0 80px rgba(0,0,0,.6)' });
  const same = chip(A1, 'same treatment', 640, 820, { fs: 110 });
  const B = box(el, 0, 0, 1920, 1080, {});
  const bgB = vcan(B, 0, 0, 1920, 1080, { filter: 'blur(18px) brightness(.36) saturate(1.4) hue-rotate(-10deg)', transform: 'scale(1.1)' }, .25);
  box(B, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 70% 40%, rgba(232,56,46,.18), rgba(0,0,0,.35) 70%)' });
  const shot = box(B, 260, 80, 1400, 972, { overflow: 'hidden' }, 'shot'); pic(shot, 'pg_contentrewards', 0, 0, 1400, 972);
  const cardB = box(B, 960, 150, 830, 640, { padding: '40px' }, 'paper');
  const hdr = mk('div', cardB, { left: '44px', top: '40px', width: '740px', font: '700 24px Consolas,monospace', color: '#6b5f4d', lineHeight: '1.4' }, '', 'PER THE MARKETPLACE\'S OWN PAGE<br>NOV 22, 2026 · 3 DAYS AFTER LAUNCH');
  const row = (y, big, small, col) => { const w = box(cardB, 44, y, 760, 200, {}); mk('div', w, { left: '0px', top: '0px', color: col, fontSize: '150px' }, 'cond', big); mk('div', w, { left: '0px', top: '140px', font: '600 30px Segoe UI,Arial', color: '#333' }, '', small); return w; };
  const r1 = row(150, '13', 'GTA 6 clipping campaigns', '#141414');
  const r2 = row(370, '0', 'approved clips', '#141414');
  const C = box(el, 0, 0, 1920, 1080, { background: '#120707' });
  const wall = []; for (let i = 0; i < 8; i++) { const x = (i % 4) * 480, y = Math.floor(i / 4) * 540; wall.push(vcan(C, x + 6, y + 6, 468, 528, { filter: 'brightness(.5) saturate(1.3)' }, .5)); }
  box(C, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, rgba(20,6,6,.55), rgba(20,6,6,.85) 75%)' });
  const big = mk('div', C, { left: '0px', top: '300px', width: '1920px', textAlign: 'center', color: YEL, fontSize: '330px', textShadow: '0 12px 0 rgba(0,0,0,.5)' }, 'cond', '0');
  const sub = mk('div', C, { left: '0px', top: '640px', width: '1920px', textAlign: 'center', color: PAPER, fontSize: '64px' }, 'cond', 'views · 13 GTA 6 campaigns · first 3 days');
  tag(el, 'Content Rewards (a clipping marketplace), its own page, Dec 2026 · one source');
  return { A1, bgA, reps, slot, same, B, bgB, shot, card: cardB, hdr, r1, r2, C, wall, big, sub };
}, (t, c) => {
  const inA = t < T_PG, inB = t >= T_PG && t < T_BIG, inC = t >= T_BIG;
  show(c.A1, inA); show(c.B, inB); show(c.C, inC);
  const ct = loopT(t - T_CR + 1.5, 9.5);
  if (inA) {
    useVid('b1', c.slot, ct); vdraw(c.bgA, 'b1', ct);
    const ts = W('l26', 'same') - .05;
    c.reps.forEach((e, i) => { const t0 = ts + .06 * i, p = r(t, t0, t0 + .25, E.back); tf(e.p, { s: .4 + .6 * p, r: e.rr, o: t >= t0 ? 1 : 0 }); if (t >= t0) vdraw(e.cnv, 'b1', ct, { z: 1 + .15 * (i % 3), flip: i % 2 === 1 }); });
    slamAt(c.same, t, ts, 1e9, -3);
  }
  if (inB) {
    vdraw(c.bgB, 'b1', ct);
    const pin = r(t, T_PG, T_PG + .3, E.out5), mv = r(t, Lt('l27') + .2, Lt('l27') + .7, E.inout);
    tf(c.shot, { y: (1 - pin) * 300, x: -230 * mv, s: 1 - .42 * mv, r: -2 * mv });
    tf(c.card, { o: r(t, Lt('l27') + .4, Lt('l27') + .7), y: 30 * (1 - r(t, Lt('l27') + .4, Lt('l27') + .8)), r: 1 });
    tf(c.hdr, { o: r(t, W('l27', 'three') - .1, W('l27', 'three') + .2) });
    const n1 = W('l27', 'thirteen'); tf(c.r1, { o: t >= n1 - .1 ? 1 : 0, s: 1.5 - .5 * r(t, n1 - .1, n1 + .05, E.out5) });
    const n2 = W('l27', 'over'), p2 = r(t, n2, n2 + 1.1, E.out);
    tf(c.r2, { o: r(t, n2 - .1, n2 + .1) }); c.r2.firstChild.textContent = Math.round(13494 * p2).toLocaleString('en-US');
  }
  if (inC) {
    c.wall.forEach((w, i) => vdraw(w, 'b1', loopT(ct + i * .37, 9.5), { z: 1 + .1 * (i % 3), flip: i % 2 === 1 }));
    const n3 = W('l28', 'more'), p3 = r(t, n3, W('l28', 'views') + .25, E.out);
    c.big.textContent = (153.9 * p3).toFixed(1) + 'M';
    tf(c.big, { s: 1 + .08 * r(t, W('l28', 'views') + .25, W('l28', 'views') + .35) * (1 - r(t, W('l28', 'views') + .35, W('l28', 'views') + .7)) });
    tf(c.sub, { o: r(t, W('l28', 'views'), W('l28', 'views') + .25) });
  }
}, 'GTA 6 gets the same treatment: the clip and its reposts fly in. Whip to the marketplace\'s own page, then its numbers on a card over the live game clip. The big number gets the full screen, counting up over a live wall of the clip.',
  { d: [1, 1.03], p: [[T_CR, 1.1], [W('l26', 'same'), 1.1, 'impact-medium-soft'], [W('l27', 'thirteen'), .9, 'data-tick'], [W('l27', 'over') + 1.1, .9, 'data-number-land'], [T_BIG, 1.4], [W('l28', 'views') + .25, 1.2, 'cinematic-slam-big']] });
fx('impact-medium-hard', T_CR, -5); fx('pop-small-bubble', W('l26', 'same'), -8); fx('foley-paper-slide', T_PG, -5); fx('foley-card-touch', Lt('l27') + .4, -6);
fx('data-countup-medium', W('l27', 'over'), -9); fx('cinematic-drum-big', T_BIG, -5); fx('data-countup-long', W('l28', 'more'), -8);
music('groove', T_CR, T_BIG - .05, { mel: true }); music('riser', T_BIG - 1.3, T_BIG - .02, { g: .9 }); music('groove', T_BIG, W('l30', 'and') - .1, { mel: true });

// ---- 18. Who was paying? Not Rockstar. "I didn't find one." (approved v3 scene) ----
const T_DIST = Lt('l31') - .15, T_NOTE = W('l30', 'and');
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
  const ts = [W('l29', 'streamer'), W('l29', 'clipping'), W('l29', 'music'), W('l30', 'not')];
  const away = r(t, T_NOTE - .3, T_NOTE + .15, E.inout);
  c.cards.forEach((k, i) => { const p = r(t, ts[i] - .08, ts[i] + .16, E.out5); tf(k, { y: (1 - p) * -90 - away * 700, s: 1.25 - .25 * p, r: [-2, 1.5, -1, 2][i], o: (t >= ts[i] - .08 ? 1 : 0) }); });
  tf(c.head, { o: r(t, T_WHO, T_WHO + .3) * (1 - away) });
  const sx = W('l30', 'rockstar') + .15; draw(c.x1, r(t, sx, sx + .15)); draw(c.x2, r(t, sx + .15, sx + .3));
  c.svg.style.transform = `translateY(${-away * 700}px)`;
  tf(c.not, { o: r(t, sx + .3, sx + .45) * (1 - away), y: -away * 700 });
  tf(c.note, { o: r(t, T_NOTE, T_NOTE + .25), y: 40 * (1 - r(t, T_NOTE, T_NOTE + .35)), r: 1.5 });
  const msg = 'Looked for: a credible report that Rockstar or Take-Two pays clippers.\n\nFound:';
  const n = Math.floor(msg.length * r(t, W('l30', 'looking'), W('l30', 'clips') + .1, E.lin));
  c.typed.innerHTML = msg.slice(0, n).replace(/\n/g, '<br>') + (t > T_NOTE && n < msg.length && (t * 3 % 1) < .5 ? '▌' : '');
  slamAt(c.st, t, W('l30', 'find'), 1e9, -6, 1.8);
  c.g.set(t, { state: t < W('l30', 'didnt') ? 'detect' : 'confused', x: 560, y: 1110, h: 640, pop: T_NOTE - .1, seed: 8 });
}, 'The marketplace\'s list of who paid slams in card by card on each word. "Rockstar" is struck out. Then the honest beat: the case note types live and gets stamped "no report found".',
  { d: [1, 1.04], p: [[W('l29', 'streamer'), .7, 'foley-card-touch'], [W('l29', 'clipping'), .7, 'foley-card-touch'], [W('l29', 'music'), .7, 'foley-card-touch'], [W('l30', 'not'), .8, 'foley-card-touch'], [W('l30', 'rockstar') + .15, .9], [W('l30', 'find'), 1.3, 'mechanical-latch-heavy']] });
fx('writing-marker-draw', W('l30', 'rockstar') + .15, -6); fx('keyboard-typing-quick-medium', W('l30', 'looking'), -11); fx('pop-medium-in', T_NOTE - .1, -10);
music('groove', T_NOTE - .1, T_DIST, { drums: false, cow: false, g: .9 });

// ---- 19. Not villains. Distributors. The real soda machine. (approved v3 scene) ----
const T_DOG = Lt('l32') - .2, T_SODA = W('l31', 'like') - .1;
whip(T_DIST, -1); whip(T_SODA, 1);
scene(T_DIST, T_DOG, el => {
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
  tf(c.w1, { o: r(t, W('l31', 'clippers'), W('l31', 'clippers') + .15) });
  draw(c.strike, r(t, W('l31', 'villains') + .05, W('l31', 'villains') + .3));
  const d0 = W('l31', 'distributors') - .05;
  tf(c.w2, { o: t >= d0 ? 1 : 0, s: 1.4 - .4 * r(t, d0, d0 + .14, E.out5) });
  show(c.photo, t >= T_SODA);
  if (t < T_SODA) c.g.set(t, { state: 'front', x: 1700, y: 1110, h: 400, pop: T_DIST + .05, seed: 9 }); else c.g.hide();
  tf(c.soda, { s: K(t, [[T_SODA, 1.0], [T_DOG, 1.1]], E.lin), x: K(t, [[T_SODA, 0], [T_DOG, -40]], E.lin) });
  slamAt(c.job, t, W('l31', 'its') - .05, 1e9, -3);
  c.g2.set(t, { state: 'cap', x: 1560, y: 1110, h: 560, pop: W('l31', 'its') - .1, seed: 10, flip: true });
}, 'One opinion, said plainly: "villains" struck out, "distributors" slammed. Whip to the real soda-machine photo; the ghost pops in wearing a delivery cap for the punchline.',
  { d: [1, 1.04], p: [[W('l31', 'villains') + .05, .8, 'writing-marker-draw'], [W('l31', 'distributors') - .05, 1.2, 'impact-medium-soft'], [W('l31', 'its') - .05, 1.0]] });
fx('pop-medium-bubble', W('l31', 'its') - .1, -6);
music('groove', T_DIST, T_DOG + .1);

// ---- 20. "Oh, and hold on to that dog." the clip freezes and gets pinned ----
const T_LOT = Lt('l33') - .15;
whip(T_DOG, -1);
scene(T_DOG, T_LOT, el => {
  el.style.background = '#1b2a3a';
  const bg = blurBg(el, 'blur(24px) brightness(.42) saturate(1.3)');
  box(el, 0, 0, 1920, 1080, { background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.03) 0 2px, transparent 2px 6px)' });
  const pol = box(el, 620, 70, 680, 940, { background: '#fff', transformOrigin: '50% 6%' }, 'shot');
  const slot = vslot(pol, 'b1', 20, 20, 640, 820, {});
  const cap = mk('div', pol, { left: '20px', top: '858px', width: '640px', textAlign: 'center', fontSize: '54px', color: '#141414' }, 'cond', 'EXHIBIT A: THE DOG');
  const pin = box(el, 930, 40, 60, 60, { borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #ff8a7a, #c4140c)', boxShadow: '0 6px 10px rgba(0,0,0,.5)', zIndex: 30 });
  box(pin, 27, 50, 6, 40, { background: '#aaa', zIndex: -1 });
  const ch = chip(el, 'remember him', 1320, 760, { fs: 84 });
  const g = new Ghost(el, 30);
  return { bg, pol, slot, cap, pin, ch, g };
}, (t, c) => {
  const fz = W('l32', 'hold') - .05, ct = 3 + Math.min(t, fz) - T_DOG;
  useVid('b1', c.slot, ct, t < fz); vdraw(c.bg, 'b1', ct, { run: t < fz });
  c.slot.style.filter = t >= fz ? 'saturate(.55) contrast(1.1)' : 'none';
  const pp = r(t, fz, fz + .18, E.in); tf(c.pin, { y: -300 * (1 - pp), o: t >= fz ? 1 : 0 });
  const sw = t > fz + .18 ? Math.sin((t - fz - .18) * 9) * 4 * Math.exp(-(t - fz - .18) * 2.5) : 0;
  tf(c.pol, { r: -1.5 + sw, y: 30 * (1 - r(t, T_DOG, T_DOG + .3, E.out5)) });
  slamAt(c.ch, t, W('l32', 'coming') - .05, 1e9, 4);
  c.g.set(t, { state: 'whisper', x: 300, y: 1110, h: 480, pop: T_DOG + .15, seed: 17 });
}, 'A plant for later: the dog clip plays, then freezes on "hold on" and a red pin stabs it to the board. "Exhibit A".',
  { d: [1, 1.05], p: [[W('l32', 'hold'), 1.3, 'mechanical-latch-heavy'], [W('l32', 'coming'), .7]] });
fx('mechanical-shutter-light', W('l32', 'hold') - .05, -6);
music('stop', W('l32', 'hold') - .05, W('l32', 'coming')); music('pulse', W('l32', 'coming'), T_LOT, { every: .9 });

// ---- 21. "Thirteen thousand clips is a lot of clips." pull back across a wall of thousands; one is yours ----
const T_FEED = Lt('l34') - .2;
scene(T_LOT, T_FEED, el => {
  el.style.background = '#0d0f16';
  const COLS = 24, ROWS = 14, TW = 80, TH = 77;
  const can = vcan(el, 0, 0, 1920, 1080, {}, .75); const W0 = { COLS, ROWS, TW, TH };
  const hi = box(el, 11 * TW, 7 * TH, TW, TH, { border: '6px solid ' + YEL, boxShadow: '0 0 40px #ffd43b', opacity: 0, zIndex: 5 });
  const you = chip(el, 'your feed', 11 * TW - 90, 7 * TH - 110, { fs: 64, z: 6 });
  const cnt = mk('div', el, { left: '0px', top: '380px', width: '1920px', textAlign: 'center', color: YEL, fontSize: '260px', textShadow: '0 10px 0 rgba(0,0,0,.6)', zIndex: 4 }, 'cond', '0');
  const sub = mk('div', el, { left: '0px', top: '640px', width: '1920px', textAlign: 'center', color: PAPER, fontSize: '60px', zIndex: 4 }, 'cond', 'approved clips · one marketplace · GTA 6');
  const dim = box(el, 0, 0, 1920, 1080, { background: 'rgba(5,6,10,.7)', opacity: 0, zIndex: 3 });
  return { can, W0, hi, you, cnt, sub, dim };
}, (t, c) => {
  // draw the wall onto one canvas: every tile is a live frame of one of the clips
  const g = c.can._g, { COLS, ROWS, TW, TH } = c.W0, s = .75; g.fillStyle = '#0d0f16'; g.fillRect(0, 0, c.can.width, c.can.height);
  const keys = ['b1', 'a1', 'a2', 'b1', 'sx1'];
  for (const k of keys) useVid(k, null, vt(k, t * 1 + keys.indexOf(k)));
  for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) {
    const v = VID[keys[(rr * 7 + cc * 3) % 5]]; if (!v || v.readyState < 2) continue;
    const vw = v.videoWidth, vh = v.videoHeight, sc = Math.max(TW / vw, TH / vh) * 1.6;
    g.save(); g.beginPath(); g.rect((cc * TW + 2) * s, (rr * TH + 2) * s, (TW - 4) * s, (TH - 4) * s); g.clip();
    g.drawImage(v, (cc * TW + TW / 2 - vw * sc / 2) * s, (rr * TH + TH / 2 - vh * sc / 2) * s, vw * sc * s, vh * sc * s); g.restore();
  }
  const n0 = W('l33', 'thirteen'), q = W('l33', 'so') - .1;
  count(c.cnt, t, n0, WE('l33', 'clips'), 13494);
  tf(c.cnt, { o: r(t, n0 - .1, n0 + .1) * (1 - r(t, q, q + .3)) }); tf(c.sub, { o: r(t, n0 + .3, n0 + .6) * (1 - r(t, q, q + .3)) });
  tf(c.dim, { o: r(t, n0 - .1, n0 + .2) * (1 - r(t, q, q + .3)) + .55 * r(t, W('l33', 'land'), W('l33', 'land') + .3) });
  c.hi.style.zIndex = 5; tf(c.hi, { o: r(t, q, q + .2) }); slamAt(c.you, t, W('l33', 'your') - .05, 1e9, -3, 1.4);
}, 'Pull back: the wall of live reposts zooms out to thousands of tiles; the count rolls to 13,494. Then everything dims except one tile, outlined in yellow: "your feed".',
  { d: [1, 1], p: [[W('l33', 'thirteen'), .8, 'data-countup-long'], [W('l33', 'so'), .9, 'mechanical-switch-heavy'], [W('l33', 'your'), .8]],
    fn: t => { const q = W('l33', 'so') - .1; return { s: K(t, [[T_LOT, 3.2], [W('l33', 'lot'), 1.0], [q, 1.0], [Le('l33') + .3, 2.2]], E.inout), o: (11.5 * 80) + 'px ' + (7.5 * 77) + 'px' }; } });
music('drone', T_LOT, T_FEED + .2, { g: 1.0, pad: true }); music('riser', Le('l33') - 1.2, T_FEED + .1, { g: .8 });

