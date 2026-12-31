// ============ SEGMENT 4: THE TURN (l51-l62) ============
const T_TURN = Lt('l51') - .2;
CHAP.push([T_TURN, 'The turn']);
// ---- 37. Three identical phones. Only the hunch can lift the hidden labels: brand / paid clipper / fan ----
const T_WRAP = Lt('l56a') - .15, PX = [250, 770, 1290];
flash(T_TURN);
scene(T_TURN, T_WRAP, el => {
  el.style.background = '#1b1e26';
  for (let i = 0; i < 9; i++) { const y = 140 + i * 95; box(el, 0, y, 1920, i % 2 ? 2 : 4, { background: i % 2 ? '#262a35' : '#323846' }); }
  box(el, 0, 960, 1920, 120, { background: 'linear-gradient(#12141a,#0b0c10)' });
  const head = mk('div', el, { left: '0px', top: '40px', width: '1920px', textAlign: 'center', color: PAPER, fontSize: '80px', opacity: 0 }, 'cond', 'who posted this?');
  const labs = [['brand', RED, '#fff'], ['paid clipper', YEL, INK], ['fan', GREEN, '#fff']].map(([txt, bg, c], i) => box(el, PX[i] + 20, 300, 340, 100, { background: bg, color: c, fontSize: '70px', textAlign: 'center', lineHeight: '108px', borderRadius: '10px 10px 0 0', boxShadow: '0 -6px 0 rgba(0,0,0,.25) inset' }, 'cond', txt));
  const phones = PX.map(x => { const p = phone(el, x, 220, 380, 680); const cnv = vcan(p.scr, 0, 0, 380, 680, {}, .8);
    const cap = mk('div', p.foot, { left: '62px', top: '28px', font: '600 22px Segoe UI,Arial', color: '#fff', zIndex: 4, background: '#0c0c0e', padding: '2px 6px' }, '', 'posted by ???'); return { p: p.p, cnv, cap }; });
  // overlays for the evidence
  const ex = vslot(el, 'eg', 360, 150, 1200, 675, { borderRadius: '8px', zIndex: 30 }); ex.className = 'shot';
  const pub = stamp(el, 'public', 1260, 640, { fs: 120, c: GREEN, z: 31, bg: 'rgba(242,234,219,.92)' });
  const hd = page(el, 'pg_hoteldive_expedia', 1240, 110, 620, 410, { css: { zIndex: 31 } });
  const dq = quote(el, 'digiday_expedia', 210, 640, 1500, { css: { zIndex: 30 }, padv: 10 });
  const vend = chip(el, 'vendor page · one source', 720, 140, { fs: 46, bg: PAPER, z: 30 });
  const free = chip(el, 'for free · all day', 1300, 140, { fs: 46, bg: PAPER, z: 30 });
  const same = [['same face', 280, 420, -4], ['same few seconds', 760, 560, 3], ['they look the same', 520, 760, -2]].map(([s, x, y, rr]) => ({ el: stamp(el, s, x, y, { fs: 96, c: YEL, bg: 'rgba(15,15,17,.8)', z: 32 }), rr }));
  const tg = tag(el, ''); const g = new Ghost(el, 34);
  return { head, labs, phones, ex, pub, hd, dq, vend, free, same, tg, g };
}, (t, c) => {
  const ct = vt('sx1', 1 + (t - T_TURN));
  c.phones.forEach((o, i) => { inAt(o.p, t, T_TURN + .15 + i * .12, { dy: 800, r: [-1, 0, 1][i] }); vdraw(o.cnv, 'sx1', ct, { z: 1.25, ax: .45 }); });
  const wq = W('l51', 'who'); tf(c.head, { o: r(t, wq - .1, wq + .1), s: 1.3 - .3 * r(t, wq - .1, wq + .05, E.out5) });
  // the evidence for "brand": Expedia's own teaser and the trade-press story
  const e0 = W('l52', 'expedia') - .15, e1 = Lt('l53') - .1;
  const onE = t >= e0 && t < e1; show(c.ex, onE); if (onE) { useVid('eg', c.ex, 15.6 + (t - e0) * .8); inAt(c.ex, t, e0, { dy: 900, r: -1 }); }
  show(c.hd, t >= W('l52', 'announced') - .1 && t < e1); inAt(c.hd, t, W('l52', 'announced') - .1, { dx: 900, dy: 0, r: 3 });
  slamAt(c.pub, t, W('l52', 'nothing') - .05, e1 - .1, -6);
  show(c.dq, t >= Lt('l53') && t < Lt('l54') - .1); inAt(c.dq, t, Lt('l53'), { dy: 600, r: -1 }); hlAt(c.dq, t, 0, W('l53', 'war') - .3, WE('l53', 'room') + .2);
  // the labels lift on their words, then drop back
  const up = [W('l53', 'war') - .1, W('l54', 'paid') - .1, W('l55', 'fans') - .1], down = W('l56', 'same') - .1;
  c.labs.forEach((l, i) => { const u = r(t, up[i], up[i] + .25, E.back) * (1 - r(t, down + i * .08, down + i * .08 + .25, E.in)); tf(l, { y: -150 * u, o: t > T_TURN + .5 ? 1 : 0 }); });
  slamAt(c.vend, t, W('l54', 'clipping') - .05, Lt('l55') - .1, -2, 1.3); slamAt(c.free, t, W('l55', 'free') - .05, Lt('l56') - .1, 2, 1.3);
  const sw = [W('l56', 'same'), W('l56', 'same', 1), W('l56', 'look')];
  c.same.forEach((s, i) => slamAt(s.el, t, sw[i] - .05, 1e9, s.rr));
  const src = t < e0 ? '' : t < Lt('l53') ? 'Expedia x IShowSpeed, announced Apr 29, 2026 · Marketing Dive / Hotel Dive, May 5, 2026' : t < Lt('l54') ? 'Digiday, May 11, 2026' : t < Lt('l55') ? 'Content Rewards (a clipping marketplace\'s own page)' : '';
  if (c.tg._s !== src) { c.tg.textContent = src; c.tg.style.display = src ? 'block' : 'none'; c.tg._s = src; }
  c.g.set(t, { state: 'detect', x: 140, y: 1110, h: 380, pop: T_TURN + .6, seed: 30, flip: true });
}, 'One screen for the whole argument: three identical phones play the same Speed clip. The evidence for each poster comes in (Expedia\'s own teaser and the press: "public"; Digiday\'s "war room"; the vendor page; fans), and a hidden label lifts behind each phone: brand, paid clipper, fan. Then the labels drop: same face, same few seconds.',
  { d: [1, 1.03], p: [[T_TURN, 1.0], [W('l51', 'who'), .8], [W('l52', 'expedia'), .9, 'foley-card-slide'], [W('l52', 'nothing'), 1.1, 'impact-medium-soft'], [W('l53', 'war'), 1.0, 'mechanical-switch-heavy'], [W('l54', 'paid'), 1.0, 'mechanical-switch-heavy'], [W('l55', 'fans'), 1.0, 'mechanical-switch-heavy'], [W('l56', 'same'), .9, 'impact-light-firm'], [W('l56', 'same', 1), .9, 'impact-light-firm'], [W('l56', 'look'), 1.1, 'impact-medium-firm']] });
fx('boom-drop-soft', T_TURN + .05, -4); fx('writing-highlighter', W('l53', 'war') - .3, -7); fx('mechanical-slider-heavy', W('l56', 'same') - .1, -8);
music('drone', T_TURN + .05, T_WRAP, { g: 1.1 }); music('pulse', Lt('l51') + .2, Lt('l53'), { every: 1.2 }); music('pulse', Lt('l53'), T_WRAP, { every: .6 });

// ---- 38. TheWrap: "designed to look like fan-made content". Not a bug. The product. ----
const T_RULES = Lt('l57') - .15;
whip(T_WRAP, 1);
scene(T_WRAP, T_RULES, el => {
  el.style.background = '#2a1f1a';
  pic(el, 'pg_thewrap_clipping', -100, -100, 2120, 1400, { filter: 'blur(26px) brightness(.4)' });
  const pg = page(el, 'pg_thewrap_clipping', 90, 140, 760, 504);
  const k = card(el, 920, 170, 900, 560, '');
  mk('div', k, { left: '48px', top: '40px', font: '700 26px Consolas,monospace', color: '#6b5f4d' }, '', 'THEWRAP, ON PAID CLIPS:');
  const hl = box(k, 44, 112, 0, 150, { background: 'rgba(255,212,59,.55)' });
  const q = mk('div', k, { left: '48px', top: '110px', width: '800px', font: 'italic 56px Georgia,serif', color: '#141414', lineHeight: '1.15' }, '', '');
  const nb = stamp(el, 'not a bug', 300, 760, { fs: 110, c: '#888', bg: 'rgba(15,15,17,.7)' });
  const pr = stamp(el, 'the product', 1080, 780, { fs: 130, c: YEL, bg: 'rgba(15,15,17,.7)' });
  const bug = box(el, 0, 0, 90, 60, { zIndex: 30 });
  box(bug, 15, 10, 60, 40, { borderRadius: '50%', background: '#141414' }); box(bug, 66, 18, 22, 22, { borderRadius: '50%', background: '#141414' });
  tag(el, 'TheWrap, Kayla Cobb, Mar 27, 2026 (quote typeset by us; the article is subscriber-only)');
  const g = new Ghost(el, 30);
  return { pg, k, q, hl, nb, pr, bug, g };
}, (t, c) => {
  inAt(c.pg, t, T_WRAP + .05, { dy: -800, r: -3 }); inAt(c.k, t, W('l56a', 'described') - .1, { dx: 1200, dy: 0, r: 1 });
  const msg = '“…designed to look like fan-made content”'; c.q.textContent = msg.slice(0, Math.ceil(msg.length * r(t, W('l56a', 'designed') - .2, WE('l56a', 'content'), E.lin)));
  c.hl.style.width = 800 * r(t, W('l56a', 'designed'), WE('l56a', 'content'), E.inout) + 'px';
  slamAt(c.nb, t, W('l56a', 'bug') - .05, 1e9, -4); slamAt(c.pr, t, W('l56a', 'product') - .05, 1e9, 3);
  const b0 = W('l56a', 'not') - .3; tf(c.bug, { x: mix(-120, 760, r(t, b0, W('l56a', 'bug') + .1, E.lin)), y: 980 + Math.sin(t * 25) * 4, o: t >= b0 && t < W('l56a', 'product') ? 1 : 0 });
  c.g.set(t, { state: t < W('l56a', 'bug') ? 'skeptic' : 'brand', x: 1780, y: 1110, h: 340, pop: W('l56a', 'bug') - .4, seed: 31 });
}, 'TheWrap\'s headline, then its phrase typed out on our own card (the article is subscriber-only) and highlighted. "Not a bug" (a bug runs in), "the product" stamped.',
  { d: [1, 1.04], p: [[W('l56a', 'described'), .8, 'foley-paper-slide'], [W('l56a', 'bug'), .9, 'impact-light-firm'], [W('l56a', 'product'), 1.3, 'impact-medium-hard']] });
fx('keyboard-typing-quick-medium', W('l56a', 'designed') - .2, -12);
music('groove', T_WRAP, T_RULES, { drums: false, g: .85 });

// ---- 39. The rules: US (FTC) and Canada (Competition Bureau) ----
const T_PRINCE = Lt('l58') - .15;
whip(T_RULES, -1);
scene(T_RULES, T_PRINCE, el => {
  el.style.background = '#1c2233';
  const L = box(el, 0, 0, 960, 1080, { overflow: 'hidden', background: '#1d2a4f' });
  for (let i = 0; i < 13; i++) box(L, 0, i * 84, 960, 42, { background: 'rgba(178,34,52,.22)' });
  box(L, 0, 0, 420, 460, { background: 'rgba(60,59,110,.55)' });
  const R = box(el, 960, 0, 960, 1080, { overflow: 'hidden', background: '#f4f0ea' });
  box(R, 0, 0, 240, 1080, { background: 'rgba(214,40,40,.85)' }); box(R, 720, 0, 240, 1080, { background: 'rgba(214,40,40,.85)' });
  mk('div', R, { left: '240px', top: '180px', width: '480px', textAlign: 'center', color: 'rgba(214,40,40,.85)', fontSize: '360px', lineHeight: '1' }, '', '✦');
  const ad = stamp(el, '#ad', 760, 70, { fs: 140, c: YEL, bg: 'rgba(15,15,17,.85)', z: 30 });
  const us = card(el, 90, 330, 780, 430, ''); mk('div', us, { left: '48px', top: '40px', font: '700 28px Consolas,monospace', color: '#6b5f4d' }, '', 'UNITED STATES · FTC');
  mk('div', us, { left: '48px', top: '100px', width: '690px', fontSize: '84px', color: '#141414' }, 'cond', 'paid posts have to say so');
  const hm = mk('div', us, { left: '48px', top: '280px', width: '690px', font: 'italic 50px Georgia,serif', color: RED }, '', 'make it “hard to miss”');
  const ca = page(el, 'pg_canada_release', 1030, 300, 820, 513);
  const same = chip(el, 'same thing', 1350, 840, { fs: 90 });
  tag(el, 'FTC, "Disclosures 101 for Social Media Influencers" (2019) · Competition Bureau Canada, release, Dec 19, 2019');
  return { ad, us, hm, ca, same };
}, (t, c) => {
  slamAt(c.ad, t, W('l57', 'tell') - .05, 1e9, -4);
  inAt(c.us, t, W('l57', 'ftc') - .15, { dy: 800, r: -2 }); tf(c.hm, { o: r(t, W('l57', 'hard') - .1, W('l57', 'hard') + .15) });
  inAt(c.ca, t, W('l57', 'canada') - .1, { dy: -800, r: 2 }); slamAt(c.same, t, W('l57', 'same') - .05, 1e9, -3);
}, 'The rules, both countries: a "#ad" sticker on "tell you", the FTC\'s "hard to miss" on a US card, then the Competition Bureau\'s real release on the Canadian side. "Same thing."',
  { d: [1, 1.04], p: [[W('l57', 'tell'), 1.0, 'impact-medium-soft'], [W('l57', 'ftc'), .8, 'foley-card-slide'], [W('l57', 'canada'), .8, 'foley-paper-slide'], [W('l57', 'same'), .8, 'impact-light-firm']] });
music('groove', T_RULES, Lt('l59') - .15, { cow: false, g: .85 });

// ---- 40. Princeton: ~500,000 videos, roughly 9 in 10 affiliate promotions not disclosed (2017 data) ----
const T_POLY = Lt('l59') - .15;
whip(T_PRINCE, 1);
scene(T_PRINCE, T_POLY, el => {
  el.style.background = '#14161c';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 35%, #2a2f3d, #0f1117 80%)' });
  const cnt = mk('div', el, { left: '0px', top: '60px', width: '1920px', textAlign: 'center', color: PAPER, fontSize: '150px' }, 'cond', '0');
  const cl = mk('div', el, { left: '0px', top: '200px', width: '1920px', textAlign: 'center', font: '700 30px Consolas,monospace', color: '#9aa3b5' }, '', 'YOUTUBE VIDEOS STUDIED (ABOUT)');
  const tiles = []; for (let i = 0; i < 10; i++) { const k = box(el, 135 + i * 168, 300, 148, 260, { borderRadius: '14px', background: '#2a2f3d', border: '4px solid #3b4252', overflow: 'hidden' });
    const cv = vcan(k, 0, 0, 140, 252, {}, .6); const lb = box(k, 0, 200, 140, 52, { background: i === 9 ? GREEN : RED, color: '#fff', fontSize: '32px', textAlign: 'center', lineHeight: '56px', opacity: 0 }, 'cond', i === 9 ? '#ad' : 'no label'); tiles.push({ k, cv, lb }); }
  const nine = chip(el, '≈ 9 in 10 not disclosed', 560, 600, { fs: 90, bg: RED, c: '#fff' });
  const q = quote(el, 'cnbc_princeton', 340, 760, 1240, { padv: 10 });
  const d17 = stamp(el, '2017 data', 1480, 600, { fs: 80, c: YEL });
  tag(el, 'CNBC, Mar 27, 2018, on Mathur, Narayanan & Chetty (Princeton) · affiliate links only · data from 2017');
  return { cnt, cl, tiles, nine, q, d17 };
}, (t, c) => {
  count(c.cnt, t, W('l58', 'half') - .1, WE('l58', 'million'), 500000);
  c.tiles.forEach((o, i) => { const t0 = W('l58', 'youtube') - .2 + i * .05; tf(o.k, { o: t >= t0 ? 1 : 0, s: .6 + .4 * r(t, t0, t0 + .25, E.back) }); if (t >= t0) vdraw(o.cv, ['a1', 'b1', 'sx1', 'a2', 'g2a'][i % 5], vt(['a1', 'b1', 'sx1', 'a2', 'g2a'][i % 5], t + i), { z: 1.2 });
    const t1 = W('l58', 'nine') + i * .07; tf(o.lb, { o: t >= t1 ? 1 : 0 }); o.k.style.borderColor = t >= t1 ? (i === 9 ? GREEN : RED) : '#3b4252'; });
  slamAt(c.nine, t, W('l58', 'disclosed') - .1, 1e9, -2);
  inAt(c.q, t, W('l58', 'disclosed') + .2, { dy: 500, r: -1 }); hlAt(c.q, t, 0, W('l58', 'disclosed') + .4, W('l58', 'that') + .2);
  slamAt(c.d17, t, W('l58', '2017') - .05, 1e9, 6);
}, 'The gap: a counter to ~500,000 videos, ten tiles; nine get a red "no label", one green "#ad". The CNBC sentence ("only about 10 percent") highlighted; "2017 data" stamped.',
  { d: [1, 1.03], p: [[W('l58', 'half'), .7, 'data-countup-medium'], [W('l58', 'nine'), 1.0], [W('l58', 'disclosed'), 1.1, 'impact-medium-firm'], [W('l58', '2017'), .8, 'impact-light-firm']] });
for (let i = 0; i < 10; i++) fx(i === 9 ? 'notification-success-pluck' : 'click-toggle-off-firm', W('l58', 'nine') + i * .07, -12);

// ---- 41. The Polymarket lawsuit: allegations, typeset, stamped ----
const T_SKIP = Lt('l60') - .15;
whip(T_POLY, -1);
scene(T_POLY, T_SKIP, el => {
  el.style.background = '#1e1a16';
  pic(el, 'pg_kelleydrye_polymarket', -100, -100, 2120, 1400, { filter: 'blur(26px) brightness(.35)' });
  const pg = page(el, 'pg_kelleydrye_polymarket', 80, 90, 700, 410);
  const doc = box(el, 860, 60, 980, 960, { background: '#fbf9f3', padding: '50px', transformOrigin: '50% 50%' }, 'shot');
  for (let i = 0; i < 24; i++) mk('div', doc, { left: '0px', top: (60 + i * 38) + 'px', width: '40px', textAlign: 'right', font: '16px Georgia,serif', color: '#aaa' }, '', String(i + 1));
  mk('div', doc, { left: '70px', top: '50px', width: '850px', font: '700 26px Georgia,serif', color: '#222', textAlign: 'center', lineHeight: '1.4' }, '', 'SUPERIOR COURT OF THE DISTRICT OF COLUMBIA<br>NACA v. Blockratize, Inc. (Polymarket)<br><span style="font-weight:400;font-size:22px">Case 2026-CAB-004388 · First Amended Complaint, ¶115</span>');
  const q1 = mk('div', doc, { left: '90px', top: '300px', width: '820px', font: '40px Georgia,serif', color: '#141414', lineHeight: '1.35' }, '', 'Clippers were told: <span class="h1">“Content must feel natural and native to the platform”</span>');
  const q2 = mk('div', doc, { left: '90px', top: '520px', width: '820px', font: '40px Georgia,serif', color: '#141414', lineHeight: '1.35' }, '', 'and: <span class="h2">“Do NOT make the videos feel like ads or promotions”</span>');
  const al = stamp(el, 'alleged', 1000, 720, { fs: 140, c: RED, css: { mixBlendMode: 'multiply' } });
  const np = stamp(el, 'nothing proven', 220, 700, { fs: 96, c: YEL, bg: 'rgba(15,15,17,.8)' });
  tag(el, 'Kelley Drye, Jun 28, 2026 · NACA\'s case page (complaint wording) · motion to dismiss pending, no ruling found as of Dec 2026');
  const g = new Ghost(el, 30);
  return { pg, doc, q1, q2, al, np, g };
}, (t, c) => {
  inAt(c.pg, t, T_POLY + .05, { dy: -800, r: -3 }); inAt(c.doc, t, W('l59', 'lawsuit') - .2, { dx: 1200, dy: 0, r: 1.5 });
  const h1 = r(t, W('l59', 'natural') - .4, W('l59', 'natural') + .4), h2 = r(t, W('l59', 'ads') - .5, W('l59', 'ads') + .3);
  c.q1.querySelector('.h1').style.background = `linear-gradient(90deg, rgba(255,212,59,.7) ${h1 * 100}%, transparent ${h1 * 100}%)`;
  c.q2.querySelector('.h2').style.background = `linear-gradient(90deg, rgba(255,212,59,.7) ${h2 * 100}%, transparent ${h2 * 100}%)`;
  slamAt(c.al, t, W('l59', 'alleges') - .05, 1e9, -12, 2); if (t > W('l59', 'allegations') - .05) tf(c.al, { s: 1 + .15 * Math.exp(-(t - W('l59', 'allegations')) * 6), r: -12, o: 1 });
  slamAt(c.np, t, W('l59', 'proven') - .05, 1e9, -3);
  c.g.set(t, { state: 'skeptic', x: 430, y: 1110, h: 380, pop: W('l59', 'allegations') - .3, seed: 32 });
}, 'An allegation called an allegation: the law firm\'s write-up, then the complaint\'s own words typeset as a court page, highlighted as they are read. "ALLEGED" stamped (and stamped again on "allegations"); "nothing proven".',
  { d: [1, 1.03], p: [[W('l59', 'lawsuit'), .8, 'foley-paper-slide'], [W('l59', 'alleges'), 1.4, 'mechanical-latch-heavy'], [W('l59', 'allegations'), .9, 'mechanical-latch-light'], [W('l59', 'proven'), 1.0, 'impact-medium-soft']] });
fx('writing-highlighter', W('l59', 'natural') - .4, -8); fx('writing-highlighter', W('l59', 'ads') - .5, -8);
music('drone', T_POLY, T_SKIP, { g: 1 }); music('pulse', T_POLY, T_SKIP, { every: .9 });

// ---- 42. Ads used to be the thing you skip. Now: the logo in the corner, the can on the desk. "Let's see if you can tell." ----
const T_TEST = Le('l62') + .3;
whip(T_SKIP, 1);
scene(T_SKIP, T_TEST, el => {
  el.style.background = '#1b1e26';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 40% 45%, #2b3040, #111318 80%)' });
  const ph = phone(el, 700, 130, 420, 746); ph.p.style.zIndex = 5;
  const ad = box(ph.scr, 0, 0, 420, 746, { background: 'linear-gradient(160deg,#ffd43b,#ffb020)', zIndex: 2 });
  mk('div', ad, { left: '0px', top: '240px', width: '420px', textAlign: 'center', color: '#141414', fontSize: '160px' }, 'cond', 'AD');
  mk('div', ad, { left: '0px', top: '400px', width: '420px', textAlign: 'center', color: '#141414', font: '600 26px Segoe UI,Arial' }, '', 'the old kind');
  const skip = box(ad, 230, 590, 160, 56, { background: 'rgba(0,0,0,.75)', color: '#fff', font: '600 26px Segoe UI,Arial', textAlign: 'center', lineHeight: '56px', zIndex: 3 }, '', 'Skip ▸');
  const stream = box(ph.scr, 0, 0, 420, 746, { background: 'radial-gradient(circle at 45% 35%, #3b3450, #1b1825)', zIndex: 1, overflow: 'hidden' });
  box(stream, 0, 560, 420, 186, { background: '#5a3d2b' }); box(stream, 0, 556, 420, 8, { background: '#7a5640' });
  box(stream, 18, 18, 70, 32, { background: RED, color: '#fff', font: '800 18px Arial', textAlign: 'center', lineHeight: '32px', borderRadius: '4px' }, '', 'LIVE');
  const sg = new Ghost(stream, 3);
  const logo = box(stream, 270, 18, 130, 60, { background: '#fff', borderRadius: '30px', color: RED, font: '900 32px Arial', textAlign: 'center', lineHeight: '60px', zIndex: 6 }, '', 'fizz<span style="font-size:14px;vertical-align:top">™</span>');
  const can = box(stream, 300, 440, 70, 124, { borderRadius: '10px', background: 'linear-gradient(90deg,#a8161a,#e8382e 40%,#ff6a5e 55%,#b81d20)', border: '4px solid #111', zIndex: 8 });
  box(can, 0, 0, 62, 13, { background: 'linear-gradient(90deg,#999,#eee,#999)', borderRadius: '7px 7px 0 0' });
  mk('div', can, { left: '0px', top: '44px', width: '62px', textAlign: 'center', color: '#fff', font: '900 18px Arial' }, '', 'fizz');
  const ssvg = svgEl(stream, 420, 746); const l1 = ring(ssvg, 335, 48, 84, 46, -6, YEL, 7), l2 = ring(ssvg, 335, 502, 66, 90, 4, YEL, 7);
  const cur = svgEl(el, 40, 56, 0, 0); const cp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); cp.setAttribute('d', 'M2 2 L2 44 L13 34 L21 52 L28 49 L20 31 L36 31 Z'); cp.setAttribute('fill', '#fff'); cp.setAttribute('stroke', '#000'); cp.setAttribute('stroke-width', '3'); cur.appendChild(cp); cur.style.zIndex = 30;
  const w1 = chip(el, 'the logo in the corner', 1180, 200, { fs: 64 }); const w2 = chip(el, 'the can on the desk', 1180, 600, { fs: 64, bg: PAPER });
  const made = mk('div', el, { left: '700px', top: '900px', font: '22px Consolas,monospace', color: '#8a8f9c', opacity: 0 }, '', '"fizz" is a made-up brand, for illustration');
  const old = chip(el, 'the thing you skip', 160, 260, { fs: 64, bg: PAPER });
  const g = new Ghost(el, 20);
  return { ph, ad, skip, stream, sg, logo, can, l1, l2, cur, w1, w2, made, old, g };
}, (t, c) => {
  const tk = W('l60', 'skip'), tS = Lt('l61') - .15;
  tf(c.ph.p, { y: 40 * (1 - r(t, T_SKIP, T_SKIP + .3, E.out5)), x: -330 * r(t, Lt('l62') - .3, Lt('l62') + .2, E.inout) });
  const fall = r(t, tk + .15, tk + .45, E.in);
  show(c.ad, t < tk + .5); tf(c.ad, { y: 800 * fall, r: 12 * fall });
  const cx = K(t, [[T_SKIP + .2, 1300], [tk - .1, 1150]], E.inout), cy = K(t, [[T_SKIP + .2, 1000], [tk - .1, 770]], E.inout);
  show(c.cur, t >= T_SKIP + .2 && t < tk + .5); tf(c.cur, { x: cx, y: cy, s: t > tk && t < tk + .12 ? .85 : 1 });
  c.skip.style.filter = t > tk ? 'brightness(1.8)' : 'none';
  slamAt(c.old, t, W('l60', 'thing') - .05, tk + .4, -3, 1.4);
  const sw = r(t, tS, tS + .3, E.inout); show(c.stream, t >= tS - .4); tf(c.stream, { y: 746 * (1 - sw) });
  c.sg.set(t, { state: 'front', x: 175, y: 600, h: 380, seed: 11, talk: false });
  const tl = W('l61', 'logo'), tc = W('l61', 'can');
  tf(c.logo, { o: t >= tl - .1 ? 1 : 0, s: 1 + .4 * (1 - r(t, tl - .1, tl + .1, E.out)) });
  draw(c.l1, r(t, tl + .25, tl + .6));
  const pc = r(t, tc - .4, tc - .05, E.out5); tf(c.can, { x: (1 - pc) * 300, o: t > tc - .4 ? 1 : 0 });
  draw(c.l2, r(t, tc + .3, tc + .7));
  slamAt(c.w1, t, tl - .05, Lt('l62') - .2, -2, 1.3); slamAt(c.w2, t, tc - .05, Lt('l62') - .2, 2, 1.3);
  tf(c.made, { o: r(t, tl, tl + .3) * (1 - r(t, Lt('l62') - .3, Lt('l62'))) });
  c.g.set(t, { state: 'host', x: 1350, y: 1100, h: 760, pop: Lt('l62') - .15, seed: 33 });
}, 'Ads used to be skippable: an AD fills the phone, a cursor hits "Skip", it drops. The feed swipes to our own made-up stream: a logo, then a can, each circled. Then the ghost steps in wearing a game-show bow tie.',
  { d: [1, 1.04], p: [[W('l60', 'skip'), .8, 'click-mouse-firm'], [W('l61', 'logo'), .9, 'pop-small-in'], [W('l61', 'can'), .9, 'foley-glass-touch'], [Lt('l62') - .1, 1.0, 'pop-large-in'], [W('l62', 'tell'), .8]] });
fx('swish-soft', W('l60', 'skip') + .15, -8); fx('swipe-fast-soft', Lt('l61') - .15, -6); fx('writing-marker-draw', W('l61', 'logo') + .25, -10); fx('foley-glass-slide', W('l61', 'can') - .45, -6);
music('groove', T_SKIP, Lt('l62') - .2, { cow: false, g: .8 }); music('riser', Lt('l62') - .4, T_TEST, { g: .9 });
