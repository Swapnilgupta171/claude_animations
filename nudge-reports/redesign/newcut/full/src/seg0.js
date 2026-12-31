// ============ SEGMENT 0: COLD OPEN (l01-l12): the approved v3 scenes, unchanged ============
CHAP.push([0, 'Cold open']);
// ---- 1. the real Speed clip, full frame. Its own sound only until the narration starts. ----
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
fx('swipe-fast-soft', T_SWIPE1 - .05, -3); fx('foley-paper-slide', W('l02', 'eleven') - .1, -12);
music('riser', .6, Lt('l01'), { g: .8 }); music('hit', Lt('l01'), Lt('l01') + 1.2);

// ---- 2. swipe up (like a feed) to the GTA 6 dog clip, with a live blurred copy behind ----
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

// ---- 3. split -> "seen it" stamps -> FREEZE + THE GHOST CUTS IN ----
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
fx('click-latch-firm', W('l05', 'both') - .05, -6); fx('click-latch-firm', W('l05', 'these') - .05, -6);
fx('impact-heavy-firm', T_FREEZE, -4); fx('pop-large-in', T_FREEZE + .12, -6);
music('groove', Lt('l01'), T_FREEZE + .5, { cow: false, g: .85 }); music('stop', T_FREEZE, W('l06', 'honest') + .2);
CHAP.push([T_FREEZE, 'Mascot cuts in']);

// ---- 4. the stream, measured: 5:39:54 vs the seconds you saw ----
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
fx('data-progress-short', W('l08', 'five'), -9); fx('move-zoom-in', W('l09', 'saw'), -6);
music('groove', W('l06', 'honest') + .2, Lt('l13') - .6);

// ---- 5. GTA 6: never played it ----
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

// ---- 6. "Me neither. I'm a voice in your head." ----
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

// ---- 7. "So why does your brain already know them?" Real headlines land over the live clips ----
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
fx('foley-paper-slide', T_KNOW + .1, -5); fx('foley-paper-slide', W('l12', 'your') - .1, -5);

// ============ SEGMENT 1: CLICK CONFIRMATION (l13-l18) ============
CHAP.push([T_TITLE, 'Click confirmation']);
// ---- 8. TITLE over the live clips, then the ghost introduces itself ----
const T_PATH = Lt('l15') - .12;
flash(T_TITLE);
scene(T_TITLE, T_PATH, el => {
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
  const sa = W('l13', 'ishowspeed') - .25, sb = W('l13', 'gta') - .1;
  tf(c.a, { o: t >= sa ? 1 : 0, s: 1.8 - .8 * r(t, sa, sa + .14, E.out5) }); tf(c.b, { o: t >= sb ? 1 : 0, s: 1.8 - .8 * r(t, sb, sb + .14, E.out5) });
  const up = r(t, Lt('l14') - .3, Lt('l14') + .2, E.inout);
  tf(c.T, { y: -230 * up, s: 1 - .42 * up });
  const st = t < W('l14', 'wait') ? 'front' : t < W('l14', 'why') ? 'shock' : 'confused';
  c.g.set(t, { state: st, x: 960, y: 1080, h: 560, pop: Lt('l14') - .15, seed: 6 });
  tf(c.name, { o: t > W('l14', 'hunch') && t < W('l14', 'wait') ? 1 : 0, r: -3 });
}, 'Title over both clips, still playing. Each name slams on the word, with a hit. Then the title steps back and the ghost introduces itself.',
  { d: [1, 1.05], p: [[T_TITLE, 1.0], [W('l13', 'ishowspeed') - .25, 1.4], [W('l13', 'gta') - .1, 1.4], [W('l14', 'wait'), .8]] });
fx('cinematic-slam-big', T_TITLE, -5); fx('cinematic-drum-big', W('l13', 'ishowspeed') - .25, -6); fx('cinematic-drum-big', W('l13', 'gta') - .1, -5);
fx('pop-medium-in', Lt('l14') - .15, -9);
music('riser', T_TITLE - 1.6, T_TITLE - .05, { g: 1 }); music('drone', T_TITLE, W('l13', 'ishowspeed') - .25, { g: 1.2, pad: true });
music('groove', W('l13', 'ishowspeed') - .25, Lt('l16') - .2);

// ---- 9. "We're going to follow one clip, from the stream to your thumb." a dotted route, detective hat on ----
const T_GAMEF = Lt('l16') - .15;
whip(T_PATH, -1);
scene(T_PATH, T_GAMEF, el => {
  el.style.background = '#1d2230';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 40%, #2d3550, #12151f 75%)' });
  // a map grid
  for (let i = 0; i < 14; i++) box(el, i * 150, 0, 2, 1080, { background: 'rgba(255,255,255,.05)' });
  for (let i = 0; i < 8; i++) box(el, 0, i * 150, 1920, 2, { background: 'rgba(255,255,255,.05)' });
  const st = vslot(el, 'a1', 120, 150, 560, 315, { borderRadius: '6px' }); st.className = 'shot';
  box(st, 14, 14, 64, 28, { background: RED, color: '#fff', font: '800 17px Arial', textAlign: 'center', lineHeight: '28px', borderRadius: '4px', zIndex: 3 }, '', 'LIVE');
  const l1 = mk('div', el, { left: '120px', top: '480px', color: PAPER, fontSize: '54px' }, 'cond', 'the stream');
  const ph = box(el, 1330, 330, 470, 700, { overflow: 'hidden', borderRadius: '10px' }, 'shot'); pic(ph, 'ph_phone_hand', -300, 0, 1050, 700);
  const l2 = mk('div', el, { left: '1380px', top: '250px', color: YEL, fontSize: '54px' }, 'cond', 'your thumb');
  const svg = svgEl(el, 1920, 1080);
  const route = path(svg, 'M 690 320 C 900 330, 860 700, 1080 640 S 1250 420, 1330 560', YEL, 8); route.setAttribute('stroke-dasharray', '22 18'); route._dash = true;
  const dot = box(el, 0, 0, 34, 34, { borderRadius: '50%', background: YEL, boxShadow: '0 0 30px #ffd43b', zIndex: 5 });
  const g = new Ghost(el, 30);
  return { st, l1, ph, l2, route, dot, g };
}, (t, c) => {
  useVid('a1', c.st, 3 + (t - T_PATH));
  inAt(c.st, t, T_PATH, { dy: -500, r: -2 }); inAt(c.ph, t, W('l15', 'stream') + .1, { dy: 900, r: 3 });
  popAt(c.l1, t, W('l15', 'stream'), -3); popAt(c.l2, t, W('l15', 'thumb') - .05, 3);
  const p = r(t, W('l15', 'follow'), W('l15', 'thumb') + .2, E.inout);
  c.route.style.strokeDasharray = `22 18`; c.route.style.clipPath = `inset(0 ${100 - p * 100}% 0 0)`;
  const L = c.route.getTotalLength ? c.route.getTotalLength() : 1000, pt = c.route.getPointAtLength ? c.route.getPointAtLength(L * p) : { x: 0, y: 0 };
  tf(c.dot, { x: pt.x - 17, y: pt.y - 17, o: p > 0 && p < 1 ? 1 : 0 });
  c.g.set(t, { state: t < W('l15', 'one') ? 'front' : 'detect', x: 960, y: 1110, h: 470, pop: T_PATH + .05, seed: 7 });
}, 'The promise as a map: a dotted route draws from the live stream to a real hand holding a phone. The detective hat goes on with "one clip".',
  { d: [1, 1.05], p: [[W('l15', 'one'), 1.0, 'appear-poof'], [W('l15', 'thumb'), .9, 'impact-light-soft']] });
fx('writing-marker-draw', W('l15', 'follow'), -12);

// ---- 10. "Then you're playing a game. Three rounds." the game flashes up; "round three is mean"; "Let's go." ----
const T_JOURNEY = Le('l18') + .32;
flash(T_GAMEF);
scene(T_GAMEF, T_JOURNEY, el => {
  el.style.background = 'radial-gradient(circle at 30% 45%, #d3281f 0%, #8e130f 55%, #3a0806 100%)';
  const rays = box(el, -480, -960, 2880, 2880, { background: 'repeating-conic-gradient(from 0deg, rgba(255,212,59,.10) 0deg 8deg, rgba(0,0,0,0) 8deg 20deg)', transformOrigin: '50% 50%' });
  const cards = [0, 1, 2].map(i => { const k = box(el, 900 + i * 300, 200, 260, 350, { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: '10px' }, 'paper'); const q = mk('div', k, { position: 'relative', fontSize: '150px', color: RED }, 'cond', '?'); mk('div', k, { position: 'relative', font: '700 24px Consolas,monospace', color: '#6b5f4d' }, '', 'ROUND ' + (i + 1)); return k; });
  const b1 = box(el, 870, 680, 420, 130, { background: PAPER, color: '#141414', fontSize: '84px', textAlign: 'center', lineHeight: '138px', borderRadius: '12px', boxShadow: '0 10px 0 #b8a98e' }, 'cond', 'organic');
  const b2 = box(el, 1340, 680, 470, 130, { background: YEL, color: '#141414', fontSize: '84px', textAlign: 'center', lineHeight: '138px', borderRadius: '12px', boxShadow: '0 10px 0 #b38f10' }, 'cond', 'marketing?');
  const mean = stamp(el, 'mean', 1500, 150, { fs: 80, c: '#fff', bg: RED, css: { border: '7px solid #fff' } });
  const g = new Ghost(el, 30);
  return { rays, cards, b1, b2, mean, g };
}, (t, c) => {
  tf(c.rays, { r: t * 9 });
  const td = W('l16', 'three'); c.cards.forEach((k, i) => { const t0 = td + i * .14, p = r(t, t0, t0 + .3, E.out5);
    const m3 = i === 2 ? r(t, W('l17', 'mean') - .1, W('l17', 'mean') + .1) : 0;
    tf(k, { x: (1 - p) * 900 + (i === 2 ? Math.sin(t * 60) * 6 * m3 : 0), r: (1 - p) * 25 + [-3, 1, 3][i] + (i === 2 ? 6 * m3 : 0), s: 1 + .12 * m3, o: t >= t0 ? (i < 2 ? 1 - .5 * r(t, Lt('l17'), Lt('l17') + .3) : 1) : 0 });
    if (i === 2) k.style.background = m3 > .5 ? '#ffb8ae' : PAPER; });
  const o1 = W('l16', 'organic'), o2 = W('l16', 'marketing');
  [[c.b1, o1], [c.b2, o2]].forEach(([b, tt]) => { const p = r(t, tt - .05, tt + .12, E.out5); tf(b, { o: t >= tt - .05 ? 1 - .7 * r(t, Lt('l17'), Lt('l17') + .3) : 0, s: 1.5 - .5 * p, r: b === c.b1 ? -2 : 2 }); });
  slamAt(c.mean, t, W('l17', 'mean') - .05, 1e9, 8);
  const go = W('l18', 'go');
  c.g.set(t, { state: t < Lt('l17') ? 'host' : t < W('l17', 'warning') ? 'skeptic' : 'point', x: 450, y: 1100 + 700 * r(t, go + .05, go + .35, E.in), h: 720 * (1 - .4 * r(t, Lt('l18'), go + .2)), pop: T_GAMEF + .12, seed: 8 });
}, 'A flash of the game to come: red sunburst, three round cards deal in, the two answers slam. Round three shakes and goes red ("mean"); the ghost wags a finger, then drops out on "Let\'s go".',
  { d: [1, 1.04], p: [[T_GAMEF + .1, 1.0], [W('l16', 'three'), .8], [W('l16', 'organic') - .05, 1.0], [W('l16', 'marketing') - .05, 1.0], [W('l17', 'mean'), 1.3, 'impact-medium-firm'], [W('l18', 'go'), .8]] });
fx('sting-playful-short', T_GAMEF + .1, -6); for (let i = 0; i < 3; i++) fx('foley-card-slide', W('l16', 'three') + i * .14, -7);
fx('impact-medium-firm', W('l16', 'organic') - .05, -6); fx('impact-medium-firm', W('l16', 'marketing') - .05, -6);
fx('swish-soft', W('l18', 'go') + .05, -6);
music('game', Lt('l16') - .15, T_JOURNEY - .1, { g: .9 });

