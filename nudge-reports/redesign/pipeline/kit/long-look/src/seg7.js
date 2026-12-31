// ============ SEGMENT 7: THE QUESTION (l105-l108) ============
CHAP.push([T_Q, 'The question']);
// ---- 75. "A face you never searched for. On your feed. Again." the wall closes in ----
const T_ARROWS = Lt('l106') - .12;
scene(T_Q, T_ARROWS, el => {
  el.style.background = '#0d0b12';
  const wall = vcan(el, 0, 0, 1920, 1080, {}, .5);
  const ag = mk('div', el, { left: '0px', top: '420px', width: '1920px', textAlign: 'center', color: YEL, fontSize: '240px', opacity: 0, textShadow: '0 14px 0 rgba(0,0,0,.6)', zIndex: 5 }, 'cond', 'again.');
  const ns = chip(el, 'never searched', 120, 120, { fs: 70, bg: PAPER, z: 6 });
  return { wall, ag, ns };
}, (t, c) => {
  const g = c.wall._g, Wc = c.wall.width, Hc = c.wall.height, z = 1 + 1.6 * r(t, T_Q, T_ARROWS, E.in);
  g.fillStyle = '#0d0b12'; g.fillRect(0, 0, Wc, Hc);
  useVid('a1', null, vt('a1', t)); useVid('sx1', null, vt('sx1', t));
  const n = 7, tw = Wc / n * z, th = Hc / n * z, ox = Wc / 2 - tw * n / 2, oy = Hc / 2 - th * n / 2;
  for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) drawVid(g, (xx + yy) % 2 ? 'sx1' : 'a1', ox + xx * tw + 3, oy + yy * th + 3, tw - 6, th - 6, 1.2);
  slamAt(c.ns, t, W('l105', 'never') - .05, 1e9, -2); slamAt(c.ag, t, W('l105', 'again') - .05, 1e9, -2);
}, 'The wall of the same face closes in on you; "again." slams.',
  { d: [1, 1.02], p: [[W('l105', 'face'), .6], [W('l105', 'again'), 1.4, 'cinematic-drum-big']] });
music('drone', T_Q, Le('l108') + 1, { g: 1.0, pad: true });

// ---- 76. "Did you find it? Or did it find you?" ----
const T_WATCH = Lt('l107') - .12;
scene(T_ARROWS, T_WATCH, el => {
  el.style.background = '#14161c';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, #2a2f3d, #0f1117 80%)' });
  const you = box(el, 160, 380, 420, 320, { borderRadius: '20px', background: PAPER, color: INK, fontSize: '130px', textAlign: 'center', lineHeight: '330px' }, 'cond', 'you');
  const it = box(el, 1340, 380, 420, 320, { borderRadius: '20px', background: RED, color: '#fff', fontSize: '130px', textAlign: 'center', lineHeight: '330px' }, 'cond', 'it');
  const svg = svgEl(el, 1920, 1080);
  const a1 = path(svg, 'M 620 470 L 1300 470 M 1250 430 L 1300 470 L 1250 510', YEL, 16), a2 = path(svg, 'M 1300 620 L 620 620 M 670 580 L 620 620 L 670 660', RED, 16);
  return { you, it, a1, a2 };
}, (t, c) => {
  draw(c.a1, r(t, W('l106', 'find') - .1, W('l106', 'find') + .3)); draw(c.a2, r(t, W('l106', 'find', 1) - .1, W('l106', 'find', 1) + .3));
  c.a1.style.opacity = t > W('l106', 'or') ? .25 : 1;
  tf(c.it, { s: 1 + .1 * r(t, W('l106', 'find', 1), W('l106', 'find', 1) + .2) });
}, 'Two arrows: you → it, then it → you (the first fades).',
  { d: [1, 1.05], p: [[W('l106', 'find'), .7, 'swipe-medium-soft'], [W('l106', 'find', 1), 1.0, 'swipe-medium-firm']] });

// ---- 77. "Are you watching... or is the algorithm making you?" ----
const T_END = Lt('l108') - .12;
scene(T_WATCH, T_END, el => {
  el.style.background = '#0b0910';
  const eye = svgEl(el, 1920, 1080); eye.style.opacity = .35;
  eye.innerHTML = '<path d="M 260 540 Q 960 140 1660 540 Q 960 940 260 540 Z" fill="#f2eadb"/><circle cx="960" cy="540" r="280" fill="#e8382e"/><circle class="pu" cx="960" cy="540" r="130" fill="#0f0f11"/>';
  const g = new Ghost(el, 30);
  const w1 = chip(el, 'watching...', 160, 160, { fs: 90, bg: PAPER }); const w2 = chip(el, 'or is it making you?', 1060, 820, { fs: 90, bg: RED, c: '#fff' });
  return { eye, g, w1, w2 };
}, (t, c) => {
  const pu = c.eye.querySelector('.pu'); pu.setAttribute('r', 130 + 60 * r(t, W('l107', 'making') - .2, W('l107', 'making') + .4));
  c.g.set(t, { state: 'magic', x: 960, y: 1130, h: 900, seed: 55 });
  slamAt(c.w1, t, W('l107', 'watching') - .05, 1e9, -3); slamAt(c.w2, t, W('l107', 'making') - .05, 1e9, 2);
}, 'The question, straight to camera: the ghost in its top hat, full size, over a huge eye whose pupil widens on "making".',
  { d: [1, 1.1], p: [[W('l107', 'watching'), .7], [W('l107', 'making'), 1.2, 'boom-hit-soft']] });

// ---- 78. "Anyway. You're still here. So I guess it worked." wink → end card (cream, not black) ----
scene(T_END, TOTAL + 1, el => {
  el.style.background = PAPER;
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 55%, #fff7e6, #e4d6bd 75%)' });
  const g = new Ghost(el, 30);
  const w = chip(el, 'it worked.', 1180, 300, { fs: 120 });
  const card = box(el, 0, 0, 1920, 1080, { background: PAPER, opacity: 0, zIndex: 40 });
  mk('div', card, { left: '0px', top: '360px', width: '1920px', textAlign: 'center', font: '700 34px Consolas,monospace', color: '#6b5f4d' }, '', 'WHY THE ALGORITHM KEEPS SHOWING YOU');
  mk('div', card, { left: '0px', top: '420px', width: '1920px', textAlign: 'center', fontSize: '150px', color: INK }, 'cond', 'IShowSpeed <span style="color:#e8382e">&amp;</span> GTA 6');
  mk('div', card, { left: '0px', top: '640px', width: '1920px', textAlign: 'center', font: '24px Consolas,monospace', color: '#8a7f6d' }, '', 'sources in the description');
  return { g, w, card };
}, (t, c) => {
  const wk = WE('l108', 'worked') + .1;
  c.g.set(t, { state: 'magic', x: 640, y: 1150, h: 860, seed: 56, blink: t > wk && t < wk + .35, r: t > wk ? -4 : 0 });
  slamAt(c.w, t, W('l108', 'worked') - .05, 1e9, -3);
  tf(c.card, { o: r(t, TOTAL - 1.6, TOTAL - .9, E.inout) });
}, 'Dry button: "it worked." The ghost winks, then fade to a cream title card (not black).',
  { d: [1, 1.05], p: [[W('l108', 'worked'), 1.0, 'impact-light-firm']] });
fx('shimmer-short-bright', WE('l108', 'worked') + .1, -8); music('hit', W('l108', 'worked') - .05, TOTAL);
