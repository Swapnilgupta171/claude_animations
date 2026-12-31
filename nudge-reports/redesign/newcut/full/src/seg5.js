// ============ SEGMENT 5: THE TEST (l63-l95) ============
const T_GAME = Lt('l63') - .2;
CHAP.push([T_GAME, 'The test']);
// the game-show set: red, a sunburst that pulses on the beat (100 BPM)
function showSet(el, base = '#d3281f') {
  el.style.background = `radial-gradient(circle at 30% 45%, ${base} 0%, #8e130f 55%, #3a0806 100%)`;
  return box(el, -480, -960, 2880, 2880, { background: 'repeating-conic-gradient(from 0deg, rgba(255,212,59,.10) 0deg 8deg, rgba(0,0,0,0) 8deg 20deg)', transformOrigin: '50% 50%' });
}
function setPulse(rays, t, t0) { const ph = loopT(t - t0, .6) / .6; tf(rays, { r: t * 9, s: 1 + .03 * Math.exp(-ph * 6) }); }
function roundCard(el, n, sub) {
  const k = box(el, 560, 250, 800, 520, { textAlign: 'center', borderRadius: '18px', zIndex: 20 }, 'paper');
  mk('div', k, { left: '0px', top: '70px', width: '800px', font: '700 40px Consolas,monospace', color: '#6b5f4d' }, '', 'ROUND');
  mk('div', k, { left: '0px', top: '110px', width: '800px', fontSize: '300px', color: RED }, 'cond', String(n));
  mk('div', k, { left: '0px', top: '400px', width: '800px', fontSize: '70px', color: INK }, 'cond', sub);
  return k;
}
// the timer + the two answer buttons; a question line, 3 s of ticking, then the answer slams
function quizBits(el) {
  const tm = box(el, 830, 120, 260, 260, { zIndex: 20 });
  const tsvg = svgEl(tm, 260, 260); const bg = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); bg.setAttribute('cx', 130); bg.setAttribute('cy', 130); bg.setAttribute('r', 108); bg.setAttribute('fill', '#141414'); tsvg.appendChild(bg);
  const arc = path(tsvg, 'M 130 22 A 108 108 0 1 1 129.9 22', YEL, 18); arc._L = 680; arc.style.strokeDasharray = 680;
  const num = mk('div', tm, { left: '0px', top: '50px', width: '260px', textAlign: 'center', color: '#fff', fontSize: '180px' }, 'cond', '3');
  const b1 = box(el, 380, 560, 520, 170, { background: PAPER, color: '#141414', fontSize: '110px', textAlign: 'center', lineHeight: '180px', borderRadius: '16px', boxShadow: '0 12px 0 #b8a98e', zIndex: 20, transformOrigin: '50% 50%' }, 'cond', 'organic');
  const b2 = box(el, 1020, 560, 560, 170, { background: YEL, color: '#141414', fontSize: '110px', textAlign: 'center', lineHeight: '180px', borderRadius: '16px', boxShadow: '0 12px 0 #b38f10', zIndex: 20, transformOrigin: '50% 50%' }, 'cond', 'marketing?');
  return { tm, arc, num, b1, b2 };
}
function quizRun(c, t, q, ta, pick) {   // q: question line id, ta: answer time, pick 0/1/2 (2 = both)
  const o1 = W(q, 'organic'), o2 = W(q, 'marketing'), ts = Le(q) + .05, pt = r(t, ts, ta - .1, E.lin);
  [[c.b1, o1, 0], [c.b2, o2, 1]].forEach(([b, tt, i]) => { const p = r(t, tt - .05, tt + .12, E.out5); const win = t >= ta && (pick === 2 || pick === i), lose = t >= ta && !win;
    tf(b, { o: t >= tt - .05 ? (lose ? .25 : 1) : 0, s: (1.5 - .5 * p) * (win ? 1.12 + .03 * Math.sin(t * 9) : 1) * (t > ts && t < ta ? 1 + .02 * Math.sin(t * 20) : 1), r: i ? 2 : -2 }); });
  tf(c.tm, { o: (t >= ts - .1 ? 1 : 0) * (1 - r(t, ta, ta + .2)), s: 1 + .15 * (1 - r(t, ts - .1, ts + .1)) + (pt > .66 ? .05 * Math.sin(t * 30) : 0) });
  draw(c.arc, 1 - pt); c.num.textContent = String(Math.max(1, 3 - Math.floor(pt * 3)));
}
function quizCues(q, ta) {
  const ts = Le(q) + .05; music('tick', ts, ta - .1, { n: 3 }); music('stop', ts, ta);
  fx('time-alarm', ta - .12, -14); fx('pop-large-in', W(q, 'organic') - .05, -9); fx('pop-large-in', W(q, 'marketing') - .05, -9);
}

// ---- 43. THE GAME: three rounds, three seconds each ----
const T_R1 = Lt('l65') - .15;
flash(T_GAME); whip(T_GAME, -1);
scene(T_GAME, T_R1, el => {
  const rays = showSet(el); const g = new Ghost(el, 30);
  const cards = [0, 1, 2].map(i => { const k = box(el, 960 + i * 290, 160, 250, 340, { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: '10px' }, 'paper'); mk('div', k, { position: 'relative', fontSize: '150px', color: RED }, 'cond', '?'); mk('div', k, { position: 'relative', font: '700 24px Consolas,monospace', color: '#6b5f4d' }, '', 'ROUND ' + (i + 1)); return k; });
  const sec = chip(el, '3 seconds each', 1080, 560, { fs: 70, bg: PAPER });
  const b1 = box(el, 930, 760, 420, 130, { background: PAPER, color: '#141414', fontSize: '84px', textAlign: 'center', lineHeight: '138px', borderRadius: '12px', boxShadow: '0 10px 0 #b8a98e' }, 'cond', 'organic');
  const b2 = box(el, 1400, 760, 470, 130, { background: YEL, color: '#141414', fontSize: '84px', textAlign: 'center', lineHeight: '138px', borderRadius: '12px', boxShadow: '0 10px 0 #b38f10' }, 'cond', 'marketing?');
  return { rays, g, cards, sec, b1, b2 };
}, (t, c) => {
  setPulse(c.rays, t, T_GAME);
  c.g.set(t, { state: 'host', x: 470, y: 1100, h: 720, pop: T_GAME + .15, seed: 40 });
  const td = W('l63', 'three'); c.cards.forEach((k, i) => { const t0 = td + i * .14, p = r(t, t0, t0 + .3, E.out5); tf(k, { x: (1 - p) * 900, r: (1 - p) * 25 + [-3, 1, 3][i], o: t >= t0 ? 1 : 0 }); });
  slamAt(c.sec, t, W('l63', 'seconds') - .05, 1e9, -3);
  const o1 = W('l64', 'organic'), o2 = W('l64', 'marketing');
  [[c.b1, o1], [c.b2, o2]].forEach(([b, tt]) => { const p = r(t, tt - .05, tt + .12, E.out5); tf(b, { o: t >= tt - .05 ? 1 : 0, s: 1.5 - .5 * p, r: b === c.b1 ? -2 : 2 }); });
}, 'Game on: red set, sunburst pulsing on the beat, the ghost as host in a bow tie. Three round cards deal in, "3 seconds each", the two answer buttons slam.',
  { d: [1, 1.04], p: [[T_GAME + .1, 1.2, 'sting-playful-short'], [W('l63', 'three'), .8, 'foley-card-slide'], [W('l63', 'seconds'), .8], [W('l64', 'organic'), 1.0, 'pop-large-in'], [W('l64', 'marketing'), 1.0, 'pop-large-in']] });
music('game', T_GAME, Lt('l67') + .9);

// ---- 44. Round 1, 2020: a guy, a skateboard, a bottle of juice, "Dreams" (described, our drawing) ----
const T_Q1 = Lt('l67') - .15;
scene(T_R1, T_Q1, el => {
  el.style.background = '#f3d9a4';
  box(el, 0, 0, 1920, 640, { background: 'linear-gradient(#ffb36b, #ffd9a0 70%, #f3d9a4)' });
  const sun = box(el, 1400, 140, 260, 260, { borderRadius: '50%', background: '#ffef9a', boxShadow: '0 0 120px #fff3b0' });
  const hills = box(el, -200, 430, 2400, 300, { borderRadius: '50% 50% 0 0', background: '#c9a46a' });
  const road = box(el, 0, 700, 1920, 380, { background: '#4a4a52' });
  const dash = box(el, 0, 870, 4000, 16, { background: 'repeating-linear-gradient(90deg, #f2eadb 0 120px, transparent 120px 240px)' });
  const posts = box(el, 0, 560, 4000, 150, { background: 'repeating-linear-gradient(90deg, transparent 0 380px, #6b4a33 380px 396px, transparent 396px 400px)' });
  const rider = box(el, 520, 330, 500, 520, { zIndex: 10 });
  const g = new Ghost(rider, 3);
  const board = box(rider, 60, 470, 380, 34, { background: '#c0392b', borderRadius: '17px', border: '5px solid #111', zIndex: 5 });
  [80, 300].forEach(x => box(rider, x, 496, 50, 50, { borderRadius: '50%', background: '#f2eadb', border: '6px solid #111', zIndex: 4 }));
  const bot = box(rider, 380, 160, 70, 150, { background: 'linear-gradient(90deg,#7a0d1a,#c0172b,#7a0d1a)', borderRadius: '20px 20px 10px 10px', border: '4px solid #111', zIndex: 6 });
  mk('div', bot, { left: '0px', top: '60px', width: '62px', textAlign: 'center', color: '#fff', font: '900 13px Arial' }, '', 'JUICE');
  const notes = [0, 1, 2, 3, 4].map(i => mk('div', el, { left: '0px', top: '0px', color: INK, fontSize: '70px', opacity: 0, zIndex: 12 }, '', i % 2 ? '♪' : '♫'));
  const R1 = roundCard(el, 1, '2020');
  const lab = [['skateboard', 1180, 380, -3], ['cranberry juice', 1100, 160, 2], ['“Dreams” · Fleetwood Mac', 1080, 520, -2]].map(([s, x, y, rr]) => ({ el: chip(el, s, x, y, { fs: 64, bg: PAPER }), rr }));
  const ill = mk('div', el, { left: '140px', top: '90px', font: '24px Consolas,monospace', color: '#6b4a33' }, '', '(our drawing of what the video shows)');
  tag(el, 'ABC7 News, Oct 7, 2020 · the original video was posted by Nathan Apodaca on TikTok');
  return { sun, dash, posts, rider, g, board, bot, notes, R1, lab, ill };
}, (t, c) => {
  const cardOut = Lt('l66') - .1;
  tf(c.R1, { o: t < cardOut + .3 ? 1 : 0, s: 1.6 - .6 * r(t, T_R1 + .02, T_R1 + .18, E.out5), r: -3, y: -1200 * r(t, cardOut, cardOut + .3, E.in) });
  const sp = (t - T_R1) * 520; tf(c.dash, { x: -(sp % 240) }); tf(c.posts, { x: -((sp * .6) % 400) });
  const bob = Math.sin(t * 6) * 6; tf(c.rider, { y: bob, x: Math.sin(t * .8) * 30, r: Math.sin(t * 1.3) * 2 });
  c.g.set(t, { state: 'front', x: 250, y: 470, h: 440, seed: 41, talk: false });
  const sip = W('l66', 'drinking'); tf(c.bot, { r: -60 * r(t, sip - .1, sip + .3) * (1 - r(t, sip + 1.2, sip + 1.5)), x: -150 * r(t, sip - .1, sip + .3) * (1 - r(t, sip + 1.2, sip + 1.5)), y: -60 * r(t, sip - .1, sip + .3) * (1 - r(t, sip + 1.2, sip + 1.5)) });
  const ls = W('l66', 'lipsyncing') - .1; c.notes.forEach((n, i) => { const t0 = ls + i * .4, p = (t - t0) / 2; tf(n, { o: p > 0 && p < 1 ? 1 - p : 0, x: 800 + i * 40 + p * 200, y: 380 - p * 300, r: Math.sin(t * 4 + i) * 15 }); });
  [W('l66', 'skateboards'), W('l66', 'ocean'), W('l66', 'fleetwood')].forEach((tt, i) => slamAt(c.lab[i].el, t, tt - .05, 1e9, c.lab[i].rr, 1.4));
  tf(c.ill, { o: r(t, cardOut, cardOut + .3) });
}, 'Round 1 card slams, then the clip described as a quick drawing (marked as ours): the ghost cruises on a skateboard down a sunset road, sips a juice bottle, music notes float. A label lands on each word.',
  { d: [1, 1.05], p: [[T_R1, 1.3, 'impact-heavy-firm'], [W('l65', '2020'), .8], [W('l66', 'skateboards'), .7, 'pop-medium-in'], [W('l66', 'ocean'), .7, 'pop-medium-in'], [W('l66', 'fleetwood'), .7, 'pop-medium-in']] });
fx('foley-wood-slide', Lt('l66') - .1, -10);

// ---- 45/46. Question 1, the timer, "Organic." + "just his own video" ----
const T_TRUCK = Lt('l69') - .15;
scene(T_Q1, T_TRUCK, el => {
  const rays = showSet(el); const q = quizBits(el); const g = new Ghost(el, 30);
  const ans = stamp(el, 'organic', 620, 300, { fs: 220, c: GREEN, bg: 'rgba(242,234,219,.95)', z: 35 });
  const own = chip(el, 'just his own video', 700, 820, { fs: 80, bg: PAPER, z: 36 });
  const src = chip(el, 'as reported · ABC7, Oct 7, 2020', 640, 930, { fs: 40, bg: INK, c: PAPER, z: 36 });
  return { rays, q, g, ans, own, src };
}, (t, c) => {
  setPulse(c.rays, t, T_Q1); const ta = Lt('l68');
  quizRun(c.q, t, 'l67', ta, 0);
  slamAt(c.ans, t, ta - .05, 1e9, -6, 2.2); slamAt(c.own, t, W('l68', 'own') - .05, 1e9, 2); slamAt(c.src, t, W('l68', 'far') - .05, 1e9, -1, 1.2);
  c.g.set(t, { state: t < ta ? 'think' : 'aha', x: 200, y: 1110, h: 440, seed: 42 });
}, 'The question, three ticking seconds (the music cuts to a tick), then the answer slams: ORGANIC. "Just his own video", sourced.',
  { d: [1, 1.04], p: [[Lt('l68'), 1.8, 'cinematic-slam-big'], [W('l68', 'own'), .7]] });
quizCues('l67', Lt('l68')); music('hit', Lt('l68') - .05, Lt('l69')); music('groove', Lt('l68') + .8, Lt('l73') - .2, { g: .85 });

// ---- 47. The brand showed up after: a new truck, full of juice (ABC7's footage) ----
const T_CEO = Lt('l70') - .12;
whip(T_TRUCK, 1);
scene(T_TRUCK, T_CEO, el => {
  const bg = blurBg(el);
  const tv = vslot(el, 'os', 100, 90, 1200, 675, { borderRadius: '8px' }); tv.className = 'shot';
  const q = quote(el, 'abc7_oceanspray', 1000, 610, 860, { padv: 6, css: { zIndex: 5 } });
  const af = stamp(el, 'after', 1340, 120, { fs: 150, c: YEL, bg: 'rgba(15,15,17,.75)' });
  tag(el, 'ABC7 News footage and article, Oct 7, 2020');
  return { bg, tv, q, af };
}, (t, c) => {
  const ct = 0.3 + (t - T_TRUCK); useVid('os', c.tv, ct); vdraw(c.bg, 'os', ct);
  inAt(c.tv, t, T_TRUCK, { dy: -800, r: -2 });
  slamAt(c.af, t, W('l69', 'after') - .05, 1e9, 4);
  inAt(c.q, t, W('l69', 'truck') - .2, { dx: 900, dy: 0, r: 2 }); hlAt(c.q, t, 0, W('l69', 'truck'), WE('l69', 'juice'));
}, 'ABC7\'s footage of the truck, "AFTER" stamped, the ABC7 sentence about the truck full of juice highlighted as it is said.',
  { d: [1, 1.05], p: [[W('l69', 'after'), 1.1, 'impact-medium-firm'], [W('l69', 'truck'), .7, 'foley-paper-slide'], [W('l69', 'juice'), .6, 'props-splash']] });

// ---- 48. Their CEO did the skateboard thing too ----
const T_STREAMS = Lt('l71') - .12;
whip(T_CEO, -1);
scene(T_CEO, T_STREAMS, el => {
  el.style.background = '#ffcf8a';
  box(el, 0, 0, 1920, 1080, { background: 'linear-gradient(#ff9e5e, #ffd9a0 65%, #4a4a52 65%)' });
  const dash = box(el, 0, 860, 4000, 16, { background: 'repeating-linear-gradient(90deg, #f2eadb 0 120px, transparent 120px 240px)' });
  const rider = box(el, 0, 0, 1920, 1080, {});
  const g = new Ghost(rider, 3);
  const suit = box(rider, 0, 0, 1, 1, {});
  const board = box(rider, 760, 780, 420, 36, { background: '#2a6bd1', borderRadius: '18px', border: '5px solid #111' });
  const tie = null;
  const ceo = chip(el, 'the CEO. too.', 1240, 200, { fs: 100 });
  const not = mk('div', el, { left: '1240px', top: '340px', font: '24px Consolas,monospace', color: '#3a2a1a' }, '', '(our ghost standing in for him)');
  tag(el, 'Ocean Spray\'s CEO posted his own version · ABC7, Oct 7, 2020');
  return { dash, rider, g, board, tie, ceo, not };
}, (t, c) => {
  tf(c.dash, { x: -(((t - T_CEO) * 700) % 240) });
  const wob = Math.sin(t * 5) * 3; tf(c.rider, { x: Math.sin(t * .9) * 40, r: wob * .5, y: Math.abs(Math.sin(t * 6)) * -6 });
  c.g.set(t, { state: 'front', x: 965, y: 800, h: 520, seed: 43, talk: false });
  slamAt(c.ceo, t, W('l70', 'ceo') - .05, 1e9, -3); tf(c.not, { o: r(t, W('l70', 'ceo') + .2, W('l70', 'ceo') + .5) });
}, 'Gag beat: the ghost rides the skateboard ("the CEO. too."), marked as a stand-in.',
  { d: [1, 1.06], p: [[W('l70', 'ceo'), 1.0, 'impact-light-firm'], [W('l70', 'skateboard'), .6, 'move-bounce']] });

// ---- 49. "Dreams": over eight million on-demand US streams in one week ----
const T_EASY = Lt('l72') - .12;
whip(T_STREAMS, 1);
scene(T_STREAMS, T_EASY, el => {
  el.style.background = '#1a1230';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 30% 50%, #4a2f7a, #120c22 75%)' });
  const rec = box(el, 140, 160, 760, 760, { borderRadius: '50%', background: 'repeating-radial-gradient(circle, #111 0 6px, #1b1b1b 6px 9px)', boxShadow: '0 30px 80px rgba(0,0,0,.7)' });
  const lbl = box(rec, 250, 250, 260, 260, { borderRadius: '50%', background: RED, color: '#fff', textAlign: 'center' });
  mk('div', lbl, { left: '0px', top: '70px', width: '260px', textAlign: 'center', fontSize: '74px', color: '#fff' }, 'cond', 'DREAMS');
  mk('div', lbl, { left: '0px', top: '150px', width: '260px', textAlign: 'center', font: '700 20px Consolas,monospace', color: '#fff' }, '', 'FLEETWOOD MAC');
  box(rec, 368, 368, 24, 24, { borderRadius: '50%', background: '#000' });
  const big = mk('div', el, { left: '980px', top: '260px', color: YEL, fontSize: '260px' }, 'cond', '0');
  const l1 = mk('div', el, { left: '990px', top: '520px', width: '860px', color: PAPER, fontSize: '70px' }, 'cond', 'on-demand streams · US');
  const wk = stamp(el, 'one week', 1000, 680, { fs: 110, c: YEL });
  tag(el, 'Billboard figures, via ABC7 News, Oct 2020');
  return { rec, big, l1, wk };
}, (t, c) => {
  tf(c.rec, { r: (t - T_STREAMS) * 200, s: 1 + .02 * Math.exp(-(loopT(t, .6) / .6) * 6) });
  const e = W('l71', 'eight') - .1; const v = 8 * r(t, e - .6, WE('l71', 'million'), E.out);
  c.big.textContent = t < WE('l71', 'million') ? Math.floor(v) + 'M' : '8M+';
  tf(c.l1, { o: r(t, W('l71', 'streams') - .2, W('l71', 'streams')) }); slamAt(c.wk, t, W('l71', 'week') - .05, 1e9, -4);
}, 'A spinning "Dreams" record; a counter rolls to 8M+ (on-demand US streams) and "one week" is stamped. Billboard via ABC7.',
  { d: [1, 1.04], p: [[W('l71', 'eight'), 1.0, 'data-number-land'], [W('l71', 'week'), 1.1, 'impact-medium-firm']] });
fx('data-countup-short', W('l71', 'eight') - .7, -10);

// ---- 50. "Easy one. The brand came second. Remember that." ----
const T_R2 = Lt('l73') - .15;
scene(T_EASY, T_R2, el => {
  el.style.background = PAPER;
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, #fff7e6, #e4d6bd 80%)' });
  const v1 = box(el, 300, 300, 520, 300, { borderRadius: '14px', background: GREEN, color: '#fff', fontSize: '90px', textAlign: 'center', lineHeight: '300px', boxShadow: '0 12px 0 rgba(0,0,0,.25)' }, 'cond', '1. video');
  const v2 = box(el, 1100, 300, 520, 300, { borderRadius: '14px', background: RED, color: '#fff', fontSize: '90px', textAlign: 'center', lineHeight: '300px', boxShadow: '0 12px 0 rgba(0,0,0,.25)' }, 'cond', '2. brand');
  const svg = svgEl(el, 1920, 1080); const ar = path(svg, 'M 840 450 L 1080 450 M 1040 410 L 1080 450 L 1040 490', INK, 14);
  const note = box(el, 700, 680, 520, 260, { background: '#fff27a', boxShadow: '6px 10px 20px rgba(0,0,0,.25)', color: INK, fontSize: '90px', textAlign: 'center', lineHeight: '260px', transformOrigin: '50% 0' }, 'cond', 'remember');
  const pin = box(el, 945, 668, 30, 30, { borderRadius: '50%', background: RED, zIndex: 3 });
  const g = new Ghost(el, 30);
  return { v1, v2, ar, note, pin, g };
}, (t, c) => {
  inAt(c.v1, t, W('l72', 'brand') - .3, { dy: -700, r: -2 }); inAt(c.v2, t, W('l72', 'second') - .1, { dy: -700, r: 2 }); draw(c.ar, r(t, W('l72', 'second'), W('l72', 'second') + .3));
  const rm = W('l72', 'remember') - .1; tf(c.note, { o: t >= rm ? 1 : 0, r: -3 + 4 * Math.exp(-(t - rm) * 4) * Math.sin((t - rm) * 14), s: 1.3 - .3 * r(t, rm, rm + .14, E.out5) }); tf(c.pin, { o: t >= rm + .1 ? 1 : 0 });
  c.g.set(t, { state: 'point', x: 1680, y: 1110, h: 440, seed: 44 });
}, 'The rule from round 1, pinned: "1. video → 2. brand", and a sticky note "remember".',
  { d: [1, 1.04], p: [[W('l72', 'second'), .8, 'foley-card-slide'], [W('l72', 'remember'), 1.0, 'click-snap-firm']] });

// ---- 51. Round 2: a Short, MrBeast and Druski, a ridiculous dunk, posted like any fan account; a game character in frame ----
const T_Q2 = Lt('l76') - .15;
flash(T_R2);
scene(T_R2, T_Q2, el => {
  const rays = showSet(el, '#2a55c9'); el.style.background = 'radial-gradient(circle at 30% 45%, #2a55c9 0%, #13307a 55%, #081236 100%)';
  const R2 = roundCard(el, 2, '');
  const ph = phone(el, 700, 60, 520, 924);
  const court = box(ph.scr, 0, 0, 520, 924, { background: 'linear-gradient(#253a6e, #1a2848 55%, #c98a4a 55%, #b37639)' });
  const hoop = box(court, 300, 140, 160, 120, {}); box(hoop, 0, 0, 160, 100, { border: '6px solid #fff', background: 'rgba(255,255,255,.12)' }); box(hoop, 40, 96, 80, 10, { background: '#ff6a2b', borderRadius: '5px' });
  box(court, 375, 250, 10, 300, { background: '#999' });
  const p1 = box(court, 110, 420, 120, 260, { borderRadius: '60px 60px 20px 20px', background: '#3d7bff', border: '5px solid #111' }); const p1l = mk('div', court, { left: '70px', top: '700px', width: '200px', textAlign: 'center', font: '700 24px Consolas,monospace', color: '#fff' }, '', 'MRBEAST');
  const p2 = box(court, 280, 420, 120, 260, { borderRadius: '60px 60px 20px 20px', background: '#ffb020', border: '5px solid #111' }); const p2l = mk('div', court, { left: '240px', top: '700px', width: '200px', textAlign: 'center', font: '700 24px Consolas,monospace', color: '#fff' }, '', 'DRUSKI');
  const ball = box(court, 0, 0, 56, 56, { borderRadius: '50%', background: '#ff7a1a', border: '4px solid #111' });
  const ch = box(court, 30, 250, 90, 120, { zIndex: 3 }); box(ch, 10, 30, 70, 90, { borderRadius: '30px 30px 10px 10px', background: '#9b3b2b', border: '4px solid #111' }); box(ch, 18, 0, 54, 44, { borderRadius: '50%', background: '#e7b07a', border: '4px solid #111' }); box(ch, 66, 40, 30, 12, { background: '#ddd', border: '3px solid #111', transform: 'rotate(-30deg)' });
  const svg = svgEl(ph.scr, 520, 924); const circ = ring(svg, 75, 310, 80, 95, -8, YEL, 8);
  const handle = mk('div', ph.foot, { left: '62px', top: '2px', font: '700 22px Segoe UI,Arial', color: '#fff', zIndex: 4 }, '', '@a_fan_account');
  const ill = mk('div', el, { left: '1250px', top: '880px', font: '24px Consolas,monospace', color: '#cfe0ff' }, '', '(our drawing · not the real Short)');
  const short = chip(el, 'a Short', 1260, 140, { fs: 90 }); const fan = chip(el, 'posted like a fan', 1260, 300, { fs: 80, bg: PAPER });
  const gc = chip(el, 'a video-game character', 120, 300, { fs: 64, bg: YEL });
  const g = new Ghost(el, 30);
  return { rays, R2, ph, p1, p2, ball, ch, circ, ill, short, fan, gc, g };
}, (t, c) => {
  setPulse(c.rays, t, T_R2);
  const out = Lt('l74') - .1; tf(c.R2, { o: t < out + .3 ? 1 : 0, s: 1.6 - .6 * r(t, T_R2 + .02, T_R2 + .18, E.out5), r: 3, y: -1200 * r(t, out, out + .3, E.in) });
  inAt(c.ph.p, t, out + .05, { dy: 1100, r: 3 });
  const dk = W('l74', 'dunk') - .4, dp = r(t, dk, dk + .7, E.inout);
  tf(c.p2, { y: -260 * Math.sin(Math.PI * clamp((t - dk) / .9)), x: 30 * dp });
  const bx = mix(300, 352, dp), by = mix(420, 200, Math.sin(Math.PI * .5 * dp)) + (t > dk + .7 ? (t - dk - .7) * 600 : 0);
  tf(c.ball, { x: bx, y: Math.min(by, 640), r: t * 400 });
  tf(c.p1, { r: Math.sin(t * 7) * 3 });
  tf(c.ch, { o: t >= W('l75', 'character') - .5 ? 1 : 0 }); draw(c.circ, r(t, W('l75', 'character') - .1, W('l75', 'character') + .3));
  slamAt(c.short, t, W('l74', 'short') - .05, 1e9, -2); slamAt(c.fan, t, W('l74', 'fan') - .05, 1e9, 2); slamAt(c.gc, t, W('l75', 'video') - .05, 1e9, -3);
  tf(c.ill, { o: r(t, out + .3, out + .6) });
  c.g.set(t, { state: 'detect', x: 1700, y: 1110, h: 420, pop: Lt('l75') - .2, seed: 45 });
}, 'Round 2 (blue set): the Short shown as our own labelled drawing: two figures named MrBeast and Druski, a silly dunk, posted from a "fan account". Then a game character pops into the frame and gets circled.',
  { d: [1, 1.04], p: [[T_R2, 1.3, 'impact-heavy-firm'], [W('l74', 'short'), .7], [W('l74', 'dunk'), 1.1, 'boom-hit-medium'], [W('l74', 'fan'), .7], [W('l75', 'character'), .9, 'writing-marker-draw']] });
music('game', T_R2, Lt('l76') + .9, { g: .9 });

// ---- 52. Question 2 → "Marketing." ----
const T_BLOOM = Lt('l78') - .15;
scene(T_Q2, T_BLOOM, el => {
  const rays = showSet(el, '#2a55c9'); el.style.background = 'radial-gradient(circle at 30% 45%, #2a55c9 0%, #13307a 55%, #081236 100%)';
  const q = quizBits(el); const g = new Ghost(el, 30);
  const ans = stamp(el, 'marketing', 560, 300, { fs: 220, c: RED, bg: 'rgba(242,234,219,.95)', z: 35 });
  return { rays, q, g, ans };
}, (t, c) => {
  setPulse(c.rays, t, T_Q2); const ta = Lt('l77');
  quizRun(c.q, t, 'l76', ta, 1); slamAt(c.ans, t, ta - .05, 1e9, 5, 2.2);
  c.g.set(t, { state: t < ta ? 'think' : 'shock', x: 200, y: 1110, h: 440, seed: 46 });
}, 'Question 2, three seconds, then MARKETING slams.', { d: [1, 1.04], p: [[Lt('l77'), 1.8, 'cinematic-slam-big']] });
quizCues('l76', Lt('l77')); music('hit', Lt('l77') - .05, T_BLOOM + .3);

// ---- 53. Bloomberg: the game character was a requirement; the game came from a MrBeast sponsor ----
const T_CAPT = Lt('l79') - .15;
whip(T_BLOOM, 1);
scene(T_BLOOM, T_CAPT, el => {
  const bg = blurBg(el);
  const pb = page(el, 'pg_spokesman', 90, 110, 820, 620);
  const req = stamp(el, 'required', 220, 640, { fs: 140, c: RED, bg: 'rgba(242,234,219,.9)' });
  const tv = vslot(el, 'km1', 980, 240, 860, 484, { borderRadius: '8px' }); tv.className = 'shot';
  const tl = chip(el, "the game's own trailer (PlayStation)", 990, 760, { fs: 44, bg: PAPER });
  const sp = chip(el, 'a MrBeast sponsor · per Bloomberg', 990, 850, { fs: 54 });
  tag(el, 'Bloomberg, Oct 28, 2025 (via The Spokesman-Review) · King of Meat trailer, PlayStation · not the Short');
  return { bg, pb, req, tv, tl, sp };
}, (t, c) => {
  const kt = W('l78', 'game', 1) - .3; useVid('km1', c.tv, 2 + Math.max(0, t - kt)); vdraw(c.bg, 'km1', 2 + Math.max(0, t - kt));
  inAt(c.pb, t, T_BLOOM + .15, { dy: 800, r: 1 });
  slamAt(c.req, t, W('l78', 'requirement') - .05, 1e9, -8, 2);
  inAt(c.tv, t, kt, { dx: 900, dy: 0, r: 2 }); slamAt(c.tl, t, kt + .3, 1e9, -1, 1.2); slamAt(c.sp, t, W('l78', 'sponsors') - .05, 1e9, 2);
}, 'Bloomberg\'s reporting (via the Spokesman-Review): the character was "REQUIRED". The game\'s own trailer comes in, labelled as such, with "a MrBeast sponsor · per Bloomberg".',
  { d: [1, 1.04], p: [[T_BLOOM + .1, .8, 'foley-paper-slide'], [W('l78', 'requirement'), 1.4, 'mechanical-latch-heavy'], [W('l78', 'game', 1), .8, 'foley-card-slide'], [W('l78', 'sponsors'), .8, 'impact-light-firm']] });
music('drone', T_BLOOM, T_CAPT, { g: .9 }); music('pulse', T_BLOOM + .4, Lt('l81') - .1, { every: .6 });

// ---- 54. The instructions even suggested a caption (typed into a brief) ----
const T_BRIEF = Lt('l80') - .12;
scene(T_CAPT, T_BRIEF, el => {
  el.style.background = '#2b2d36';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 40%, #3b3e4c, #1a1b22 80%)' });
  const doc = box(el, 260, 110, 1400, 820, { background: '#fbf9f3', borderRadius: '10px' }, 'shot');
  mk('div', doc, { left: '60px', top: '50px', font: '700 30px Consolas,monospace', color: '#6b5f4d' }, '', 'CLIPPING CAMPAIGN · INSTRUCTIONS');
  ['✓ include the game character in frame', '✓ post it like a fan would'].forEach((s, i) => mk('div', doc, { left: '60px', top: (130 + i * 70) + 'px', font: '40px Segoe UI,Arial', color: '#333' }, '', s));
  mk('div', doc, { left: '60px', top: '330px', font: '700 34px Segoe UI,Arial', color: RED }, '', 'Suggested caption:');
  const cap = mk('div', doc, { left: '60px', top: '400px', width: '1280px', font: 'italic 70px Georgia,serif', color: '#141414', lineHeight: '1.2' }, '', '');
  mk('div', doc, { left: '60px', top: '720px', font: '24px Consolas,monospace', color: '#888' }, '', 'our mock-up of a brief · the caption wording as reported by Bloomberg');
  const g = new Ghost(el, 30);
  return { doc, cap, g };
}, (t, c) => {
  inAt(c.doc, t, T_CAPT, { dy: 900, r: -1 });
  const a = W('l79', 'no') - .1, b = WE('l79', 'hoop'); const msg = '“No way MrBeast got Druski dunking on an 11.5m hoop.”';
  const n = Math.ceil(msg.length * r(t, a, b, E.lin)); c.cap.textContent = msg.slice(0, n);
  if ((t * 2 % 1) < .5 && t < b + .5) c.cap.textContent += '▌';
  c.g.set(t, { state: 'skeptic', x: 1720, y: 1110, h: 400, pop: W('l79', 'caption'), seed: 47 });
}, 'A campaign brief (our mock-up): the suggested caption types itself out, word for word as Bloomberg reported it.',
  { d: [1, 1.05], p: [[W('l79', 'caption'), .8, 'foley-paper-touch'], [WE('l79', 'hoop'), .7, 'keyboard-return-firm']] });
fx('keyboard-typing-steady-medium', W('l79', 'no') - .1, -10);

// ---- 55. "It looked like a superfan. It was a brief." ----
const T_PARA = Lt('l81') - .12;
scene(T_BRIEF, T_PARA, el => {
  el.style.background = '#2b2d36';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 40%, #3b3e4c, #1a1b22 80%)' });
  const brief = box(el, 560, 140, 800, 800, { background: '#fbf9f3', borderRadius: '10px' }, 'shot');
  mk('div', brief, { left: '0px', top: '300px', width: '800px', textAlign: 'center', fontSize: '200px', color: RED }, 'cond', 'a brief');
  const fan = box(el, 560, 140, 800, 800, { background: 'linear-gradient(135deg,#ff4f9a,#7a5cff)', borderRadius: '10px', transformOrigin: '100% 0', zIndex: 3 });
  box(fan, 300, 140, 200, 200, { borderRadius: '50%', background: '#fff' }); mk('div', fan, { left: '0px', top: '380px', width: '800px', textAlign: 'center', fontSize: '140px', color: '#fff' }, 'cond', 'superfan ♥');
  mk('div', fan, { left: '0px', top: '560px', width: '800px', textAlign: 'center', font: '600 40px Segoe UI,Arial', color: '#fff' }, '', '@a_fan_account');
  return { fan };
}, (t, c) => {
  const pe = W('l80', 'was', 1) - .2, p = r(t, pe, pe + .5, E.in);
  tf(c.fan, { r: 70 * p, x: 300 * p, y: -200 * p, o: 1 - r(t, pe + .35, pe + .5) });
}, 'The fan account peels away like a sticker to show what was under it: a brief.',
  { d: [1, 1.06], p: [[W('l80', 'was', 1), 1.3, 'impact-medium-hard']] });
fx('props-tape', W('l80', 'was', 1) - .25, -6);

// ---- 56. "So now you're paranoid. Good. Hold on to that." ----
const T_R3 = Lt('l82') - .15;
scene(T_PARA, T_R3, el => {
  el.style.background = PAPER;
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 55%, #fff7e6, #e4d6bd 75%)' });
  const g = new Ghost(el);
  const p = stamp(el, 'paranoid', 1130, 240, { fs: 140, c: RED });
  const gd = chip(el, 'good.', 1240, 520, { fs: 120 });
  const eyes = [0, 1, 2, 3, 4, 5].map(i => mk('div', el, { left: (100 + (i * 311) % 1700) + 'px', top: (80 + (i * 173) % 300) + 'px', fontSize: '70px', opacity: 0 }, '', '👀'));
  return { g, p, gd, eyes };
}, (t, c) => {
  c.g.set(t, { state: 'glasses', x: 640, y: 1150, h: 860, seed: 48 });
  slamAt(c.p, t, W('l81', 'paranoid') - .05, 1e9, -4); slamAt(c.gd, t, W('l81', 'good') - .05, 1e9, 3);
  c.eyes.forEach((e, i) => tf(e, { o: t > W('l81', 'paranoid') + i * .08 ? .8 : 0, x: Math.sin(t * 3 + i) * 10 }));
}, 'Shades on: "paranoid" stamped, "good." Little eyes peek in around the frame.',
  { d: [1, 1.07], p: [[W('l81', 'paranoid'), 1.0, 'impact-medium-soft'], [W('l81', 'good'), .8, 'pop-medium-in']] });
music('stop', W('l81', 'good') - .05, T_R3);

// ---- 57. Round 3. The mean one. (red light) ----
const T_FIRE = Lt('l83') - .12;
flash(T_R3);
scene(T_R3, T_FIRE, el => {
  el.style.background = '#1a0505';
  const al = box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, rgba(255,40,30,.8), rgba(60,0,0,.95) 70%)' });
  const R3 = roundCard(el, 3, 'the mean one');
  return { al, R3 };
}, (t, c) => {
  tf(c.al, { o: .45 + .55 * Math.abs(Math.sin((t - T_R3) * 6)) });
  tf(c.R3, { s: 1.6 - .6 * r(t, T_R3 + .02, T_R3 + .18, E.out5), r: Math.sin(t * 30) * r(t, W('l82', 'mean'), W('l82', 'mean') + .1) * 2 - 2, o: 1 });
}, 'Round 3 under a red alarm light: "the mean one".', { d: [1, 1.05], p: [[T_R3, 1.5, 'impact-heavy-hard'], [W('l82', 'mean'), 1.0]] });
fx('time-alarm', T_R3 + .05, -10);

// ---- 58. Nov 2023: a burned-out car, a Stanley cup with ice still in it; tens of millions of views; Stanley's president replies ----
const T_Q3 = Lt('l86') - .15;
scene(T_FIRE, T_Q3, el => {
  const bg = blurBg(el, 'blur(22px) brightness(.38) saturate(1.3) sepia(.3)');
  const tv = vslot(el, 'st', 100, 80, 1200, 675, { borderRadius: '8px' }); tv.className = 'shot';
  const dt = chip(el, 'Nov 2023', 120, 40, { fs: 70, bg: RED, c: '#fff' });
  const ice = stamp(el, 'still has ice', 1180, 160, { fs: 110, c: '#9be7ff', bg: 'rgba(15,15,17,.8)' });
  const vw = box(el, 1330, 420, 520, 250, { background: 'rgba(15,15,17,.85)', borderRadius: '14px', opacity: 0 });
  mk('div', vw, { left: '0px', top: '30px', width: '520px', textAlign: 'center', font: '700 26px Consolas,monospace', color: '#aaa' }, '', 'VIEWS, WITHIN DAYS');
  const roll = mk('div', vw, { left: '0px', top: '80px', width: '520px', textAlign: 'center', color: YEL, fontSize: '110px' }, 'cond', '');
  const q = quote(el, 'scripps_stanley', 300, 770, 1320, { padv: 4, hl: [[.38, .7]] });
  tag(el, 'ABC7 News report, Nov 20, 2023 (the TikTok shown inside it) · Scripps News, Nov 18, 2023');
  return { bg, tv, dt, ice, vw, roll, q };
}, (t, c) => {
  const ct = .2 + (t - T_FIRE) * .9; useVid('st', c.tv, ct); vdraw(c.bg, 'st', ct);
  slamAt(c.dt, t, W('l83', 'november') - .05, 1e9, -2); slamAt(c.ice, t, W('l83', 'ice') - .05, 1e9, 3);
  const tv0 = Lt('l84') - .1; tf(c.vw, { o: t >= tv0 ? 1 : 0, s: 1.3 - .3 * r(t, tv0, tv0 + .14, E.out5) });
  c.roll.textContent = t < WE('l84', 'millions') ? String(Math.floor((t * 7919) % 90000000)).replace(/\B(?=(\d{3})+(?!\d))/g, ',').replace(/\d/g, d => '█') : 'tens of millions';
  if (t >= WE('l84', 'millions')) c.roll.style.fontSize = '72px'; else c.roll.style.fontSize = '110px';
  inAt(c.q, t, Lt('l85') - .1, { dy: 500, r: -1 }); hlAt(c.q, t, 0, W('l85', 'offers') - .2, Le('l85'));
}, 'The news footage of the burned car; "Nov 2023", "still has ice". A view counter spins (blanked digits, no number) then reads "tens of millions". Scripps\' quote of the reply, "we\'d love to replace your vehicle", highlighted.',
  { d: [1, 1.04], p: [[W('l83', 'november'), .8], [W('l83', 'ice'), 1.1, 'foley-glass-touch'], [Lt('l84'), .8, 'data-countup-short'], [W('l85', 'replies'), .7, 'notification-message-in-clear']] });
music('drone', T_FIRE, T_Q3, { g: .9, pad: true }); music('pulse', Lt('l84') - .2, T_Q3, { every: .6 });

// ---- 59. Question 3 (a longer wait) → "Both." ----
const T_SAME = Lt('l88') - .15;
scene(T_Q3, T_SAME, el => {
  const rays = showSet(el, '#a01010'); const q = quizBits(el); const g = new Ghost(el, 30);
  const ans = stamp(el, 'both', 700, 280, { fs: 260, c: YEL, bg: 'rgba(15,15,17,.9)', z: 35 });
  return { rays, q, g, ans };
}, (t, c) => {
  setPulse(c.rays, t, T_Q3); const ta = Lt('l87');
  quizRun(c.q, t, 'l86', ta, 2); slamAt(c.ans, t, ta - .05, 1e9, -4, 2.4);
  c.g.set(t, { state: t < ta ? 'confused' : 'shrug', x: 200, y: 1110, h: 440, seed: 49 });
}, 'Question 3, a longer wait, then BOTH lights up both buttons.', { d: [1, 1.04], p: [[Lt('l87'), 2.0, 'cinematic-slam-massive']] });
quizCues('l86', Lt('l87')); music('hit', Lt('l87') - .05, T_SAME);

// ---- 60. "Nothing reported shows it was paid. It looks exactly like round one." ----
const T_CUP = Lt('l89') - .12;
whip(T_SAME, 1);
scene(T_SAME, T_CUP, el => {
  el.style.background = PAPER;
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, #fff7e6, #e4d6bd 80%)' });
  const L = box(el, 140, 140, 760, 620, {}, 'paper'); const R = box(el, 1020, 140, 760, 620, {}, 'paper');
  [[L, 'ROUND 1', 'ph_cranberry_harvest'], [R, 'ROUND 3', 'ph_stanley_shop']].forEach(([k, n, ph]) => { mk('div', k, { left: '30px', top: '20px', font: '700 30px Consolas,monospace', color: '#6b5f4d' }, '', n); pic(k, ph, 30, 70, 700, 300); });
  const rows = [['a real person', 'person'], ['the brand shows up second', 'brand']].map(([s, w], i) => [L, R].map(k => mk('div', k, { left: '30px', top: (400 + i * 100) + 'px', width: '700px', fontSize: '64px', color: INK, opacity: 0 }, 'cond', '✓ ' + s)));
  const np = chip(el, 'nothing reported shows it was paid', 330, 820, { fs: 70, bg: YEL });
  const eq = mk('div', el, { left: '905px', top: '360px', fontSize: '160px', color: RED, opacity: 0 }, 'cond', '=');
  tag(el, 'Photos: Lance Cheung / USDA (public domain) · ishmael daro, CC BY 2.0 · illustrative, not the cup or car in the story');
  return { L, R, rows, np, eq };
}, (t, c) => {
  slamAt(c.np, t, W('l88', 'nothing') - .05, 1e9, -1, 1.3);
  inAt(c.L, t, W('l88', 'looks') - .3, { dx: -900, dy: 0, r: -2 }); inAt(c.R, t, W('l88', 'looks') - .15, { dx: 900, dy: 0, r: 2 });
  tf(c.eq, { o: t >= W('l88', 'exactly') ? 1 : 0, s: 1.5 - .5 * r(t, W('l88', 'exactly'), W('l88', 'exactly') + .14, E.out5) });
  const w = [W('l88', 'real'), W('l88', 'brand')]; c.rows.forEach((pair, i) => pair.forEach(e => tf(e, { o: t >= w[i] - .05 ? 1 : 0, x: (1 - r(t, w[i] - .05, w[i] + .2, E.out5)) * -40 })));
}, 'Side by side: round 1 and round 3 cards, the same two ticks on each ("a real person", "the brand shows up second"), an equals sign between.',
  { d: [1, 1.04], p: [[W('l88', 'nothing'), .7], [W('l88', 'exactly'), 1.0, 'impact-medium-soft'], [W('l88', 'real'), .6, 'writing-marker-tick'], [W('l88', 'brand'), .6, 'writing-marker-tick']] });
music('groove', T_SAME, Lt('l94') - .1, { drums: false, g: .8 });

// ---- 61. "But look under the cup." Years earlier: The Buy Guide, a wholesale order; new colors ----
const T_DROPS = Lt('l91') - .12;
whip(T_CUP, -1);
scene(T_CUP, T_DROPS, el => {
  el.style.background = '#efe6d6';
  const ph = pic(el, 'ph_stanley_shop', 0, 0, 1920, 1080, { filter: 'brightness(.85)' });
  const cup = box(el, 760, 160, 400, 620, { zIndex: 20 });
  box(cup, 40, 60, 320, 560, { background: 'linear-gradient(90deg,#4f9a8c,#8fd3c3 40%,#5fb1a0 60%,#3f7f73)', borderRadius: '30px 30px 60px 60px', border: '6px solid #111' });
  box(cup, 20, 0, 360, 80, { background: '#ddd', borderRadius: '20px', border: '6px solid #111' }); box(cup, 340, 160, 80, 260, { border: '20px solid #5fb1a0', borderLeft: '0', borderRadius: '0 60px 60px 0' });
  const yrs = chip(el, 'years earlier', 120, 120, { fs: 90 });
  const q = quote(el, 'cnbc_stanley', 220, 560, 1480, { padv: 0, css: { zIndex: 25 } });
  const bg2 = chip(el, 'The Buy Guide · a Utah shopping blog', 120, 250, { fs: 54, bg: PAPER });
  const so = stamp(el, 'sold out', 1300, 140, { fs: 120, c: RED, bg: 'rgba(242,234,219,.9)' });
  const cols = [0, 1, 2, 3, 4, 5].map(i => box(el, 1150 + i * 110, 380, 90, 160, { background: HUES[i], borderRadius: '14px 14px 26px 26px', border: '5px solid #111', opacity: 0, zIndex: 22 }));
  tag(el, 'CNBC Make It, Dec 23, 2023 · photo: ishmael daro, CC BY 2.0 (a shop shelf, not the cup in the story)');
  return { ph, cup, yrs, q, bg2, so, cols };
}, (t, c) => {
  const up = W('l89', 'under') - .1; tf(c.cup, { y: -900 * r(t, up, up + .5, E.in), r: 8 * r(t, up, up + .5) });
  tf(c.ph, { s: 1.15 - .15 * r(t, up, up + 1, E.out) });
  slamAt(c.yrs, t, W('l90', 'years') - .05, 1e9, -3); slamAt(c.bg2, t, W('l90', 'buy') - .1, 1e9, 2, 1.3);
  inAt(c.q, t, W('l90', 'ordered') - .2, { dy: 600, r: -1 }); hlAt(c.q, t, 0, W('l90', 'ordered'), WE('l90', 'wholesale'));
  slamAt(c.so, t, W('l90', 'sold') - .05, 1e9, 6);
  c.cols.forEach((k, i) => { const t0 = W('l90', 'colors') - .3 + i * .07; tf(k, { o: t >= t0 ? 1 : 0, y: (1 - r(t, t0, t0 + .25, E.back)) * -200 }); });
}, 'The cup lifts off a store shelf: "years earlier". The Buy Guide, CNBC\'s paragraph about the wholesale order highlighted, "sold out", and a row of new colours drops in.',
  { d: [1, 1.04], p: [[W('l89', 'under'), 1.0, 'reverse-whoosh-short-strong'], [W('l90', 'years'), .8], [W('l90', 'sold'), 1.1, 'impact-medium-firm'], [W('l90', 'colors'), .8, 'pop-medium-in']] });
for (let i = 0; i < 6; i++) fx('pop-small-in', W('l90', 'colors') - .3 + i * .07, -12);

// ---- 62. Limited color drops; collabs with Target and Starbucks ----
const T_DESERET = Lt('l93') - .12;
scene(T_DROPS, T_DESERET, el => {
  el.style.background = '#1d2633';
  const ph = pic(el, 'ph_stanley_limit2', 0, 0, 1920, 1080, { filter: 'blur(14px) brightness(.45)' });
  const sign = page(el, 'ph_stanley_limit2', 100, 110, 700, 520);
  const cal = box(el, 900, 90, 900, 560, { background: '#fff', borderRadius: '10px' }, 'shot');
  mk('div', cal, { left: '0px', top: '0px', width: '900px', height: '90px', background: RED, color: '#fff', fontSize: '64px', textAlign: 'center', lineHeight: '96px' }, 'cond', 'DROP CALENDAR');
  const days = []; for (let i = 0; i < 21; i++) { const d = box(cal, 30 + (i % 7) * 122, 110 + Math.floor(i / 7) * 145, 110, 130, { background: '#f2f2f2', borderRadius: '6px', color: '#999', font: '700 26px Consolas', padding: '6px' }, '', String(i + 1)); days.push(d); }
  const q = quote(el, 'marketingdive_stanley', 310, 690, 1300, { padv: 4, hl: [[0, .5], [.5, 1]] });
  const cb = chip(el, 'collabs: Target · Starbucks', 1050, 590, { fs: 60 });
  tag(el, 'Marketing Dive, Nov 14, 2023 · CNBC, Dec 23, 2023 · photo: PK-WIKI, CC BY 4.0 (2024)');
  return { ph, sign, cal, days, q, cb };
}, (t, c) => {
  inAt(c.sign, t, T_DROPS, { dy: -800, r: -3 }); inAt(c.cal, t, W('l91', 'drops') - .3, { dx: 1000, dy: 0, r: 2 });
  c.days.forEach((d, i) => { const on = [2, 6, 9, 13, 17, 20].includes(i), t0 = W('l91', 'drops') + i * .03; d.style.background = on && t >= t0 ? YEL : '#f2f2f2'; d.style.color = on && t >= t0 ? INK : '#999'; if (on && t >= t0) d.textContent = '● drop'; });
  slamAt(c.cb, t, W('l91', 'collabs') - .05, 1e9, -2);
  inAt(c.q, t, W('l91', 'limited') - .2, { dy: 600, r: -1 }); hlAt(c.q, t, 0, W('l91', 'limited'), W('l91', 'collabs')); hlAt(c.q, t, 1, W('l91', 'collabs'), Le('l91'));
}, 'Limit signs and a drop calendar filling with yellow "drop" days; Marketing Dive\'s paragraph highlighted; "collabs: Target · Starbucks".',
  { d: [1, 1.04], p: [[W('l91', 'drops'), .8, 'foley-paper-slide'], [W('l91', 'collabs'), .8, 'impact-light-firm']] });
for (let i = 0; i < 6; i++) fx('click-toggle-on-soft', W('l91', 'drops') + [2, 6, 9, 13, 17, 20][i] * .03, -12);

// ---- 63. The reply to the fire: Deseret News, "a successful marketing maneuver" ----
const T_SPARK = Lt('l94') - .12;
whip(T_DESERET, 1);
scene(T_DESERET, T_SPARK, el => {
  el.style.background = '#2a1f1a';
  pic(el, 'pg_deseret_stanley', -100, -100, 2120, 1400, { filter: 'blur(26px) brightness(.4)' });
  const pg = page(el, 'pg_deseret_stanley', 110, 120, 760, 480);
  const q = quote(el, 'deseret_stanley', 520, 600, 1300, { padv: 4, hl: [[.25, .5]] });
  const mm = stamp(el, 'marketing', 1100, 180, { fs: 140, c: YEL, bg: 'rgba(15,15,17,.8)' });
  tag(el, 'Deseret News, Nov 18, 2023');
  return { pg, q, mm };
}, (t, c) => {
  inAt(c.pg, t, T_DESERET, { dy: -800, r: -2 });
  inAt(c.q, t, W('l93', 'deseret') - .1, { dy: 600, r: 1 }); hlAt(c.q, t, 0, W('l93', 'successful') - .1, Le('l93'));
  slamAt(c.mm, t, W('l93', 'marketing') - .05, 1e9, -4);
}, 'Deseret News\' own sentence: the reply was "a successful marketing maneuver", highlighted.',
  { d: [1, 1.05], p: [[W('l93', 'deseret'), .7, 'foley-paper-slide'], [W('l93', 'marketing'), 1.1, 'impact-medium-firm']] });

// ---- 64. "The spark was real. The fuel was marketing." → round one and round three look the same in your feed ----
const T_BACK = Lt('l96') - .2;
scene(T_SPARK, T_BACK, el => {
  el.style.background = '#120c0a';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 60%, #3a1d10, #0d0806 80%)' });
  const spark = box(el, 420, 460, 160, 160, {});
  const rays = []; for (let i = 0; i < 10; i++) rays.push(box(spark, 76, -40, 8, 120, { background: YEL, transformOrigin: '4px 120px', transform: `rotate(${i * 36}deg)`, borderRadius: '4px' }));
  const s1 = chip(el, 'the spark: real', 280, 720, { fs: 70, bg: PAPER });
  const can = box(el, 1250, 330, 280, 380, { background: 'linear-gradient(90deg,#a01010,#e8382e 45%,#a01010)', borderRadius: '24px', border: '7px solid #111' });
  box(can, 180, -60, 70, 80, { background: '#ddd', border: '6px solid #111', borderRadius: '8px' });
  mk('div', can, { left: '0px', top: '120px', width: '266px', textAlign: 'center', color: '#fff', fontSize: '60px' }, 'cond', 'FUEL');
  const lbls = ['drops', 'collabs', 'the reply'].map((s, i) => chip(el, s, 1580, 330 + i * 120, { fs: 54, bg: YEL }));
  const s2 = chip(el, 'the fuel: marketing', 1150, 760, { fs: 70, bg: RED, c: '#fff' });
  const fire = box(el, 300, 200, 1400, 700, { background: 'radial-gradient(ellipse at 50% 100%, rgba(255,160,40,.9), rgba(255,60,20,.6) 40%, transparent 70%)', opacity: 0 });
  // B: two phones merge
  const B = box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, #2a2a33, #0f0f12 80%)', zIndex: 28 });
  const pA = phone(B, 360, 120, 440, 780), pB = phone(B, 1120, 120, 440, 780);
  const ca = vcan(pA.scr, 0, 0, 440, 780, {}, .6), cb2 = vcan(pB.scr, 0, 0, 440, 780, {}, .6);
  const la = chip(B, 'round 1', 430, 50, { fs: 60, bg: GREEN, c: '#fff' }), lb = chip(B, 'round 3', 1190, 50, { fs: 60, bg: RED, c: '#fff' });
  const same = stamp(B, 'exactly the same', 520, 900, { fs: 110, c: YEL, bg: 'rgba(15,15,17,.85)' });
  const mean = chip(B, 'that\'s why it\'s mean', 1180, 940, { fs: 54, bg: PAPER });
  return { spark, rays, s1, can, lbls, s2, fire, B, pA, pB, ca, cb2, la, lb, same, mean };
}, (t, c) => {
  const tB = Lt('l95') - .1; show(c.B, t >= tB);
  const sp = W('l94', 'spark'); tf(c.spark, { o: t >= sp - .1 ? 1 : 0, s: 1 + .3 * Math.abs(Math.sin(t * 14)), r: t * 200 });
  slamAt(c.s1, t, W('l94', 'real') - .05, 1e9, -2);
  const fu = W('l94', 'fuel'); inAt(c.can, t, fu - .2, { dx: 900, dy: 0, r: 10 }); c.lbls.forEach((l, i) => slamAt(l, t, fu + .15 + i * .12, 1e9, [-3, 2, -1][i], 1.3));
  slamAt(c.s2, t, W('l94', 'marketing') - .05, 1e9, 2); tf(c.fire, { o: r(t, W('l94', 'marketing'), W('l94', 'marketing') + .4) * (.75 + .25 * Math.sin(t * 17)) });
  if (t >= tB) {
    vdraw(c.ca, 'os', vt('os', 5 + t)); vdraw(c.cb2, 'st', vt('st', 4 + t));
    const m = r(t, W('l95', 'look') - .2, W('l95', 'look') + .5, E.inout);
    tf(c.pA.p, { x: 380 * m, r: -4 * (1 - m) }); tf(c.pB.p, { x: -380 * m, r: 4 * (1 - m), o: 1 - .5 * m });
    tf(c.la, { o: 1 - m }); tf(c.lb, { o: 1 - m });
    slamAt(c.same, t, W('l95', 'exactly') - .05, 1e9, -3); slamAt(c.mean, t, W('l95', 'mean') - .05, W('l95', 'feed') - .1, 2, 1.3);
  }
}, 'A spark (real) and a fuel can labelled drops / collabs / the reply (marketing) — the flame catches. Then the two rounds as two phones slide into one: "exactly the same".',
  { d: [1, 1.04], p: [[W('l94', 'spark'), .8, 'digital-blip-clear'], [W('l94', 'fuel'), .9, 'foley-plastic-touch'], [W('l94', 'marketing'), 1.3, 'boom-drop-medium'], [W('l95', 'look'), .6, 'swipe-medium-firm'], [W('l95', 'exactly'), 1.2, 'impact-heavy-firm']] });
music('hit', W('l94', 'marketing') - .05, W('l94', 'marketing') + 1); music('drone', Lt('l95') - .1, T_BACK + .4, { g: 1 });
