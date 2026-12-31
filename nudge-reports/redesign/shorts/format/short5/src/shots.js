// Short 5 "How To Make An Ad That Doesn't Look Like One" (the Polymarket lawsuit): every shot as SH.sNN(t, d).
//   t = seconds into the shot, d = shot length. Needs draw.js + scenes.js loaded first (and ctx set). Beats: SH.cue[sNN] from assets/shots.json.
//   Everything the lawsuit claims is a dashed colourless sketch under ALLEGED tape with the "Claims in a lawsuit" strip. No logos, brand colours, real interfaces or real people; no court named.
const SH = { cue: {} };
(() => {
  const h = SH._ = {};
  h.pop = (t, t0, dur = .26, k = 2) => t <= t0 ? .0001 : Math.max(.0001, outBack((t - t0) / dur, k));
  h.go = (t, t0, dur = .3) => ease((t - t0) / dur);
  h.c = (id, name, dflt) => (SH.cue[id] && SH.cue[id][name] !== undefined) ? SH.cue[id][name] : dflt;
  h.blinkAt = (t, ...ts) => ts.some(b => t >= b && t < b + .12) ? 1 : 0;
  h.shadow = (x, y, rx, ry, a = .35) => { ctx.fillStyle = `rgba(5,5,5,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); };
  h.rays = (x, y, col, n = 18, a0 = 0) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 2600, a, a + TAU / n / 2); ctx.fill(); } };
  h.cam = (cx, cy, s, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
  h.cloud = (x, y, s) => at(x, y, s, 0, () => P('M-150,40 C-210,40 -210,-30 -140,-34 C-130,-100 -40,-110 -16,-62 C20,-110 110,-90 106,-28 C170,-30 180,40 120,40Z', '#FFF9EC', 9));
  h.sparkle = (x, y, r, t, k = 0) => { const s = .6 + .4 * Math.abs(sin(t * 5 + k)); star(x, y, r * s, '#FFF9EC', 6, 4, .3, t * .5 + k); };
  h.speed = (x0, y0, x1, n, t, col = '#FFF9EC', lw = 10) => { for (let i = 0; i < n; i++) { const y = y0 + rnd(i) * 900, len = 160 + rnd(i + 9) * 260, x = x1 - ((t * 2600 + rnd(i + 3) * 2000) % (x1 - x0 + len)); L(`M${x},${y} h${len}`, lw, col); } };
  h.stamp = (x, y, txt, r, u, col = C.red, size = 92) => { if (u <= 0) return; const k = lerp(2.2, 1, eOut(u / .7)); ctx.save(); ctx.globalAlpha *= clamp(u * 4); at(x, y, k, r, () => { ctx.font = `900 ${size}px Sign`; const w = ctx.measureText(txt).width + 70; R(-w / 2, -size * .72, w, size * 1.44, 14, 'rgba(255,249,236,.55)', 14, col); R(-w / 2 + 16, -size * .72 + 16, w - 32, size * 1.44 - 32, 8, null, 5, col); text(txt, 0, 6, size, col); }); ctx.restore(); };
  h.burst = (x, y, r, txt, k, rot = -8, fill = C.yellow, size = 60, col = C.ink) => at(x, y, k, rot, () => { star(0, 0, r, fill, 9, 11, .6); text(txt, 0, 6, size, col); });
  h.bolt = (x, y, s, r, col = C.yellow) => at(x, y, s, r, () => P('M-20,-90 L40,-90 L10,-20 L50,-20 L-30,100 L-6,10 L-46,10Z', col, 8));
  h.palm = (x, y, s, sway = 0) => at(x, y, s, 0, () => {
    limb(0, 0, -30, -200, 30 + sway * 20, -420, 44, C.brown, 8); for (let i = 0; i < 7; i++) L(`M${-22 + i * 2},${-60 * i - 30} q26,-6 48,0`, 5, C.brownD);
    at(30 + sway * 20, -430, 1, sway * 6, () => { for (const [a, l] of [[-160, 230], [-120, 250], [-60, 240], [-20, 230], [20, 200], [-90, 200]]) at(0, 0, 1, a, () => P(`M0,0 C${l * .4},-60 ${l * .8},-40 ${l},30 C${l * .7},-10 ${l * .35},-10 0,14Z`, '#2E8E5A', 8)); E(-10, 16, 22, 22, C.brown, 7); E(18, 22, 22, 22, C.brownD, 7); });
  });
  h.waves = (x0, y0, w, hh, t, col = 'rgba(255,249,236,.55)', step = 110) => { for (let j = 0; j < hh / step; j++) for (let i = -1; i < w / 160 + 1; i++) { const x = x0 + i * 160 + ((j % 2) * 80 + t * 30) % 160, y = y0 + j * step; L(`M${x},${y} q20,-16 40,0 q20,16 40,0`, 6, col); } };
  // the generic war-room worker: our own people, no likenesses
  h.crew = (x, y, s, o = {}) => person({ x, y, s, legs: false, skin: o.skin || C.skin[0], hair: o.hair || 'short', hairCol: o.hairCol || C.ink, top: o.top || C.navy, topD: o.topD || C.night,
    look: o.look || [0, -.6], mouth: o.mouth || 'flat', brow: o.brow || 0, blink: o.blink || 0, tilt: o.tilt || 0,
    headgear: () => { limb(-104, -130, 0, -330, 104, -130, 14, C.grey, 6); R(-130, -160, 40, 74, 16, C.ink, 7); R(90, -160, 40, 74, 16, C.ink, 7); limb(110, -100, 110, -40, 40, -40, 8, C.grey, 4); E(36, -40, 12, 10, C.ink, 4); },
    armL: o.armL || [-120, 250, 20, 'none'], armR: o.armR || [120, 250, 20, 'none'] });
  h.liveTag = (x, y, t, s = 1, r = -4) => at(x, y, s, r, () => { R(-80, -36, 160, 72, 16, C.ink, 7, C.cream); R(-68, -26, 136, 52, 10, (t * 1.6) % 1 < .7 ? C.red : C.redD, 0); text('LIVE', 0, 3, 42, '#FFF9EC'); });
  const pad2 = n => String(Math.floor(n)).padStart(2, '0');
  h.hms = sec => `${pad2(sec / 3600)}:${pad2(sec / 60 % 60)}:${pad2(sec % 60)}`;
})();

// ---- Short 5 helpers: the AD character, the evidence board (ALLEGED treatment), sketch props, a generic betting site
(() => {
  const h = SH._, INK = '#2b2722';
  h.INK = INK;
  h.heart = (x, y, s, col = C.red) => at(x, y, s, 0, () => P('M0,30 C-60,-10 -40,-60 0,-26 C40,-60 60,-10 0,30Z', col, 6));
  h.coin = (x, y, s, r = 0) => at(x, y, s, r, () => { E(0, 0, 40, 40, C.yellow, 7); E(0, 0, 26, 26, null, 4, C.yellowD); text('$', 0, 3, 40, C.yellowD); });
  h.bubble = (x, y, w, hh, txt, k, size = 64, tail = -1, fill = '#FFF9EC', col = C.ink) => at(x, y, k, 0, () => { P(`M${-w / 2},${-hh / 2} H${w / 2} V${hh / 2} H${tail * -40 + 30} L${tail * 80},${hh / 2 + 70} L${tail * -40 - 30},${hh / 2} H${-w / 2}Z`, fill, 9); text(txt, 0, 4, size, col); });
  // The AD: our own character, a red box with "AD" on its belly. o.dis 0..1 drops the disguise on (cap, glasses, nose, moustache).
  h.adGuy = (x, y, s, t, o = {}) => at(x, y + (o.bob === undefined ? Math.abs(sin(t * 9)) * -14 : o.bob), s, o.r || 0, () => {
    const st = o.walk ? sin(t * 12) * 26 : 0, lk = o.look || [0, 0];
    for (const q of [-1, 1]) { limb(q * 54, 140, q * 62 + st * q * .4, 220, q * 66 + st * q, 296, 34, C.ink, 0); E(q * 66 + st * q + q * 14, 306, 40, 20, '#FFF9EC', 7); }
    const aL = o.armL || [-210, 60, -30], aR = o.armR || [210, 60, 30];
    limb(-126, -10, (-126 + aL[0]) / 2 + aL[2], (-10 + aL[1]) / 2 + 30, aL[0], aL[1], 26, C.ink, 0); E(aL[0], aL[1], 26, 26, '#FFF9EC', 7);
    limb(126, -10, (126 + aR[0]) / 2 + aR[2], (-10 + aR[1]) / 2 + 30, aR[0], aR[1], 26, C.ink, 0);
    if (o.mega) at(aR[0] + 10, aR[1] - 20, 1, -20, () => { P('M-20,-30 L120,-90 L120,90 L-20,30Z', C.yellow, 9); E(120, 0, 22, 90, C.yellowD, 9); R(-50, -24, 40, 48, 8, C.ink, 0); });
    E(aR[0], aR[1], 26, 26, '#FFF9EC', 7);
    const b = R(-130, -170, 260, 320, 46, C.red, 10); clip(b, () => dots(-130, -170, 260, 320, 18, C.redD, (u, v) => u * 1.2 - .3 + v * .2));
    text('AD', 0, 74, 150, '#FFF9EC', { lw: 16 });
    for (const q of [-1, 1]) { E(q * 48, -92, 28, 34, '#FFF9EC', 7); E(q * 48 + lk[0] * 10, -88 + lk[1] * 12, 12, 16, C.ink, 0); L(`M${q * 48 - 30},${-140 - (o.angry ? -q * 10 : 0)} q30,-14 60,${o.angry ? q * 16 : 0}`, 10); }
    const m = o.mouth || 'smile';
    if (m === 'yell') { const q = P('M-46,-40 q46,-10 92,0 q-4,54 -46,56 q-42,-2 -46,-56z', C.ink, 6); clip(q, () => E(0, 8, 28, 16, '#FF8A8A', 0)); }
    else if (m === 'o') E(0, -24, 16, 20, C.ink, 5);
    else L('M-34,-34 q34,26 68,0', 8);
    const dz = o.dis || 0;
    if (dz > 0) at(0, -460 * (1 - outBack(dz, 1.6)), 1, 0, () => {
      P('M-128,-160 C-128,-270 128,-270 128,-160Z', C.sky, 9); P('M60,-170 C120,-188 230,-178 236,-150 C190,-140 100,-144 60,-150Z', C.sky, 9); E(0, -262, 12, 9, C.sky, 6);
      for (const q of [-1, 1]) E(q * 48, -92, 42, 42, 'rgba(191,230,254,.35)', 9); L('M-8,-96 q8,-8 16,0', 8);
      E(0, -50, 24, 28, C.skin[0], 7); P('M-70,-26 C-50,-50 -14,-40 0,-30 C14,-40 50,-50 70,-26 C50,-16 20,-14 0,-22 C-20,-14 -50,-16 -70,-26Z', C.brownD, 6);
    });
  });
  // cork evidence board background
  h.cork = (t) => { fillBg('#C99C66'); dots(0, 0, W, H, 22, C.brown, (u, v) => .5 * rnd(Math.floor(u * 49) * 7 + Math.floor(v * 87)) - .12, .8); dots(0, 1100, W, 820, 30, C.brownD, (u, v) => v * 1.1 - .2);
    const n = +((Object.keys(SH.cue)[0] || 's0').slice(1)), j = (a, k) => a + (rnd(n * 13 + k) - .5) * 90, v = n % 4;
    const notes = [[j(170, 1), j(1520, 2), -8 + n % 5 * 3, ['?', '!', '?', '!'][v]], [j(520, 3), j(1640, 4), 5 - n % 3 * 4, ''], [j(880, 5), j(1500, 6), 9 - n % 4 * 4, ['?', 'WHO?', '?!', 'WHY?'][(n + 1) % 4]]];
    L(`M${notes[0][0]},${notes[0][1] - 50} Q345,${1600 + sin(t * 2) * 10} ${notes[1][0]},${notes[1][1] - 50} Q700,${1560 + sin(t * 2 + 1) * 10} ${notes[2][0]},${notes[2][1] - 50}`, 6, C.red);
    notes.forEach(([x, y, r, q], i) => at(x, y, 1, r + sin(t * 1.5 + i) * 1.5, () => { ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.fillRect(-100, -70, 210, 170);
      if (i === 1) { R(-110, -90, 220, 200, 4, '#FFF9EC', 7); R(-90, -70, 180, 130, 0, [C.skyL, C.yellow, C.cream][n % 3], 0); if (n % 3 === 1) { E(0, 0, 50, 50, '#FFF9EC', 7); text('?', 0, 6, 70, C.ink); } else if (n % 3 === 2) at(0, 0, .35, 0, () => h.guide(0, 0, 1, 0, 0, 'GUIDE')); else at(0, 10, .3, 0, () => h.adGuy(0, 0, 1, 0, { bob: 0, dis: 1 })); }
      else { R(-100, -80, 200, 160, 4, (i + n) % 3 ? C.yellow : C.cream, 7); if (q) text(q, 0, 10, q.length > 2 ? 52 : 100, C.ink); }
      E(0, i === 1 ? -80 : -70, 16, 16, C.red, 6); })); };
  // the ALLEGED board: sketch panel (dashed, no colour) + strip "Claims in a lawsuit. Not proven in court." + yellow ALLEGED tape
  h.board = (t, fn, o = {}) => {
    h.cork(t);
    at(540, o.y || 690, o.s || .9, o.r === undefined ? -1.2 : o.r, () => {
      ctx.fillStyle = 'rgba(5,5,5,.35)'; ctx.fillRect(-414, -420, 860, 880);
      R(-430, -436, 860, 872, 6, '#F6E7CB', 9);
      clip(new Path2D('M-430,-436 h860 v788 h-860z'), () => { SK = true; fn(); SK = false; });
      R(-430, 352, 860, 84, 0, C.ink, 9); text('Claims in a lawsuit. Not proven in court.', 0, 396, 40, C.paper, { font: 'Body', weight: 800 });
      for (const x of [-396, 396]) { E(x, -404, 21, 21, C.red, 8); E(x - 6, -410, 6, 6, '#FFF9EC', 0); }
    });
    const k = o.tapeAt === undefined ? 1 : h.pop(t, o.tapeAt, .22, 2.2);
    at(o.tx || 300, o.ty || 345, k, 0, () => allegedTape(0, 0, 500, o.tr || -7));
  };
  h.shade = (x0, y0, n = 30) => { ctx.save(); ctx.globalAlpha = .3; ctx.strokeStyle = INK; ctx.lineWidth = 3; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * 9, y0 + rnd(i) * 10); ctx.lineTo(x0 - 40 + i * 9, y0 + 68 + rnd(i + 50) * 22); ctx.stroke(); } ctx.restore(); };
  // the guide booklet (sketch when SK): closed or opened (op 0..1)
  h.guide = (x, y, s, r, op = 0, title = 'GUIDE') => at(x, y, s, r, () => {
    if (op < .5) { const sx = 1 - op * 2; at(0, 0, [Math.max(.05, sx), 1], 0, () => { R(-150, -200, 300, 400, 10, '#fff', 9); R(-150, -200, 30, 400, 0, null, 7); text(title, 15, -100, 56, INK, { sp: 3 }); L('M-90,-50 H120', 5); for (let i = 0; i < 3; i++) L(`M-70,${20 + i * 44} H${100 - i * 30}`, 5); }); }
    else { const k = (op - .5) * 2; R(-300 * k, -200, 300 * k, 400, 10, '#fff', 9); R(0, -200, 300, 400, 10, '#fff', 9); for (let i = 0; i < 5; i++) { L(`M${-260 * k},${-130 + i * 60} H${-40 * k}`, 5); L(`M40,${-130 + i * 60} H${260 - (i % 2) * 60}`, 5); } }
  });
  // a sketch phone frame; fn draws the screen (screen box -w/2..w/2, -hh/2..hh/2)
  h.sphone = (x, y, w, hh, r, fn) => at(x, y, 1, r, () => { R(-w / 2 - 22, -hh / 2 - 22, w + 44, hh + 44, 40, '#fff', 9); const p = new Path2D(); p.roundRect(-w / 2, -hh / 2, w, hh, 24); paint(p, '#fff', 6); clip(p, fn); R(-50, -hh / 2 - 14, 100, 10, 5, null, 4); });
  // generic betting site: a screen with dice, chips and an up/down chart (no brand, no real interface)
  h.site = (x, y, s, t, o = {}) => at(x, y, s, o.r || 0, () => {
    ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.roundRect(-380, -270, 780, 560, 30); ctx.fill();
    R(-400, -290, 800, 560, 30, C.ink, 10); const sc = R(-372, -262, 744, 470, 18, C.cream, 0);
    clip(sc, () => {
      dots(-372, -262, 744, 470, 24, C.creamD, (u, v) => v);
      R(-372, -262, 744, 70, 0, C.yellow, 6); text('BETTING SITE', 0, -225, 46, C.ink, { sp: 3 });
      // chart that wiggles
      let d = 'M-330,120'; for (let i = 0; i <= 12; i++) d += ` L${-330 + i * 30},${60 - i * 8 + sin(i * 1.7 + t * 3) * 34}`; L(d, 9, C.red);
      P('M-40,-40 l30,-40 l30,40z', C.red, 5); P('M-40,10 l30,40 l30,-40z', C.skyD, 5);
      at(160, -40, 1, 10 + sin(t * 4) * 8, () => { R(-60, -60, 120, 120, 22, '#FFF9EC', 8); for (const [a, b] of [[-30, -30], [30, 30], [0, 0], [30, -30], [-30, 30]]) E(a, b, 11, 11, C.ink, 0); });
      at(290, 40, 1, -14 + sin(t * 4 + 1) * 8, () => { R(-46, -46, 92, 92, 18, C.red, 8); for (const [a, b] of [[-20, -20], [20, 20]]) E(a, b, 10, 10, '#FFF9EC', 0); });
      for (let i = 0; i < 4; i++) at(120 + i * 26, 150 - i * 16, 1, 0, () => { E(0, 0, 52, 18, [C.red, C.sky, C.yellow, C.red][i], 6); });
    });
    R(-60, 270, 120, 60, 0, C.ink, 0); R(-180, 320, 360, 30, 12, C.ink, 0);
  });
  // a sketched view counter
  h.views = (x, y, v, s = 1) => at(x, y, s, 0, () => { R(-150, -60, 300, 120, 16, '#fff', 8); text(Math.round(v).toLocaleString('en-US'), 0, -8, 66, INK, { font: 'Body', weight: 800 }); text('VIEWS', 0, 40, 26, INK, { font: 'Body', weight: 800, sp: 4 }); });
  // a rule page: number scrawled big
  h.rule = (t, d, n, from) => {
    h.cork(t);
    const u = clamp(t / .22), k = outBack(u, 1.8), [fx, fy, fr] = from;
    at(540 + fx * (1 - k), 700 + fy * (1 - k), 1 + .25 * (1 - u), fr * (1 - k) + (n % 2 ? -3 : 4), () => {
      ctx.fillStyle = 'rgba(5,5,5,.35)'; ctx.fillRect(-330, -360, 680, 760);
      SK = true; R(-350, -380, 700, 760, 6, '#fff', 9);
      for (let i = 0; i < 9; i++) L(`M-300,${-220 + i * 66} H300`, 3, 'rgba(76,188,252,.35)');
      SK = false;
      text('RULE', 0, -230, 110, h.INK, { sp: 14 });
      const w = clamp((t - .12) / .3); ctx.save(); ctx.beginPath(); ctx.rect(-350, -150, 700 * w, 420); ctx.clip(); text(String(n), 0, 70, 380, h.INK); ctx.restore();
      SK = true; L(`M-200,240 q${200 * w},${-30 * w} ${400 * w},0`, 9); SK = false;
      E(0, -350, 24, 24, C.red, 8);
    });
    if (t > .05) { const kp = h.pop(t, .05, .22, 2); at(300, 345, kp, 0, () => allegedTape(0, 0, 500, -7)); }
    // pencil scribbling the number
    if (t < .5) at(540 + 160 * clamp((t - .12) / .3), 760 + sin(t * 60) * 20, 1, 30, () => { R(-14, -170, 28, 170, 4, C.yellow, 6); P('M-14,0 L14,0 L0,36Z', C.creamDD, 6); });
  };
  h.cal = (x, y, s, top, big, sub, r = 0, col = C.red) => at(x, y, s, r, () => { R(-200, -220, 400, 440, 20, '#FFF9EC', 9); R(-200, -220, 400, 120, 20, col, 9); text(top, 0, -158, 64, '#FFF9EC', { sp: 4 }); text(big, 0, 30, 150, C.ink); if (sub) text(sub, 0, 150, 40, C.grey, { font: 'Body', weight: 800 }); for (const q of [-1, 1]) R(q * 110 - 14, -250, 28, 70, 12, C.grey, 7); });
})();

// 01 | "Want to make an ad that doesn't look like an ad?"   the loud AD yells BUY NOW; on "doesn't" the disguise drops and the world calms down
SH.s01 = (t, d) => {
  const h = SH._, mk = h.c('s01', 'make', .15 * d), ad = h.c('s01', 'ad', .3 * d), dn = h.c('s01', 'doesnt', .46 * d), lk = h.c('s01', 'look', .64 * d), a2 = h.c('s01', 'ad2', .78 * d);
  const calm = t > dn;
  if (!calm) { fillBg(C.red); h.rays(540, 760, C.redD, 20, t * .6); dots(0, 0, W, H, 30, C.yellow, (u, v) => v * .8 - .3, .5); }
  else { fillBg(C.skyL); h.rays(540, 760, '#D8F0FF', 20, t * .08); dots(0, 1200, W, 720, 28, C.sky, (u, v) => v); }
  const k = h.pop(t + .3, 0, .3, 2), dz = calm ? clamp((t - dn) / .35) : 0;
  if (!calm) { // shouting BUY NOW at us, speed lines
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t, r = 520 + ((t * 900 + i * 90) % 300); L(`M${540 + cos(a) * r},${760 + sin(a) * r} l${cos(a) * 80},${sin(a) * 80}`, 12, '#FFF9EC'); }
    if (t > ad - .1) { const q = h.pop(t, ad - .1, .22, 2.6); h.burst(560, 330, 210, 'BUY NOW!', q * (1 + .05 * sin(t * 30)), -6, C.yellow, 48); }
  }
  h.adGuy(540, 820, 1.5 * k, t, { mega: !calm, mouth: calm ? 'smile' : 'yell', angry: !calm, dis: dz, bob: calm ? sin(t * 3) * 6 : undefined, armR: calm ? [230, -120, 40] : [230, -60, 20], look: calm ? [.6, -.2] : [0, 0] });
  if (calm && t > lk - .1) { const q = h.pop(t, lk - .1, .25, 2.4); h.bubble(760, 300, 420, 120, 'hey guys :)', q, 58, -1); }
  if (calm && t < dn + .4) for (let i = 0; i < 6; i++) { const u = (t - dn) / .4; at(540 + cos(i) * u * 500, 700 + sin(i) * u * 500, 1 - u, i * 40, () => star(0, 0, 40, C.yellow, 6)); }
  if (t > a2) { const q = h.pop(t, a2, .22, 2.6); at(230, 420, q, -12, () => { E(0, 0, 80, 80, C.yellow, 9); text('?', 0, 8, 110, C.ink); }); }
};

// 02 | "There are instructions."   a sketched booklet slams onto a desk under a lamp
SH.s02 = (t, d) => {
  const h = SH._, ins = h.c('s02', 'inst', .3 * d);
  fillBg(C.navy); dots(0, 0, W, H, 32, C.night, (u, v) => .9 - v * .6);
  ctx.save(); ctx.globalAlpha = .85; P('M380,-20 H700 L960,1250 H120Z', '#FFF3A8', 0); ctx.restore();
  at(540, 60, 1, sin(t * 2) * 3, () => { L('M0,-80 V60', 12); P('M-160,200 L-70,50 L70,50 L160,200Z', C.red, 9); E(0, 200, 160, 26, '#FFF9EC', 8); });
  ctx.fillStyle = C.brown; ctx.fillRect(0, 1250, W, 700); dots(0, 1250, W, 700, 24, C.brownD, (u, v) => v); L('M-10,1250 H1100', 10);
  h.shadow(540, 1180, 330 * clamp((t + .1) / .3), 40, .4);
  const fall = 1 - eOut((t + .05) / .22), y = 830 - fall * 900, land = Math.max(0, t - .17);
  at(540, y, [1 + wobble(t, .17, 30, 10) * .06, 1 - wobble(t, .17, 30, 10) * .06], -4 + fall * 20, () => {
    SK = true; R(-280, -330, 560, 660, 10, '#fff', 10); R(-280, -330, 46, 660, 0, null, 8); SK = false;
    text('INSTRUCTIONS', 23, -210, 64, h.INK, { sp: 4 });
    SK = true; L('M-180,-150 H220', 6);
    // a little diagram: box + arrow + happy face (step 1, 2, 3)
    for (let i = 0; i < 3; i++) { R(-200 + i * 150, -60, 110, 110, 10, '#fff', 6); text(String(i + 1), -145 + i * 150, -20, 50, h.INK); if (i < 2) L(`M${-82 + i * 150},-5 l24,0`, 5); }
    for (let i = 0; i < 4; i++) L(`M-200,${120 + i * 50} H${200 - i * 50}`, 5);
    SK = false;
  });
  if (t > .17) for (let i = 0; i < 4; i++) { const u = (t - .17 - i * .05) / .6; if (u > 0 && u < 1) at(320 + i * 140 + u * 120 * (i % 2 ? 1 : -1), 600 - u * 500, 1, u * 300 + i * 40, () => { SK = true; R(-50, -64, 100, 128, 6, '#fff', 5); SK = false; }); }
  if (t > .17 && t < .5) for (let i = 0; i < 7; i++) { const u = (t - .17) / .33; ctx.save(); ctx.globalAlpha = 1 - u; E(540 + (i - 3) * 110 * (1 + u), 1180 - sin(i) * 20 * u, 40 + u * 40, 24 + u * 20, '#E8DCC4', 0); ctx.restore(); }
  if (t > ins + .2) { const q = h.pop(t, ins + .2, .25, 2.4); at(880, 340, q, 12, () => { E(0, 0, 76, 76, C.yellow, 9); text('!', 0, 8, 100, C.ink); }); }
};

// 03 | "They're in a lawsuit."   the booklet is clipped onto a tall tied stack of legal paper. Small ghost, surprised
SH.s03 = (t, d) => {
  const h = SH._, lw = h.c('s03', 'law', .25 * d);
  fillBg(C.yellow); h.rays(540, 700, C.yellowD, 20, t * .2); dots(0, 1100, W, 820, 28, C.orange, (u, v) => v * 1.05 - .2);
  const rise = eOut((t + .1) / .35);
  at(560, 1150 + (1 - rise) * 700, 1, 0, () => {
    h.shadow(0, 20, 330, 40, .35);
    for (let i = 0; i < 14; i++) R(-280 + rnd(i) * 16, -i * 42 - 40, 560, 42, 6, i % 2 ? '#FFF9EC' : C.cream, 7);
    R(-290, -650, 580, 60, 6, '#FFF9EC', 8);
    for (const x of [-120, 120]) R(x - 16, -660, 32, 670, 0, C.red, 6);
    at(0, -620, 1, -4, () => { R(-250, -150, 500, 300, 10, '#FFF9EC', 9); text('LAWSUIT', 0, -60, 100, C.ink, { sp: 6 }); for (let i = 0; i < 3; i++) R(-190, 10 + i * 36, 380 - i * 80, 16, 6, C.creamDD, 0); });
    // the sketched booklet clipped on, swinging
    const cl = h.pop(t, lw - .05, .22, 2.4);
    at(370, -860 + (1 - cl) * -500, 1, 8 + wobble(t, lw + .1, 18, 5) * 10, () => { SK = true; R(-110, -140, 220, 280, 8, '#fff', 8); text('INSTRUCTIONS', 0, -80, 30, h.INK, { sp: 2 }); for (let i = 0; i < 3; i++) L(`M-70,${-20 + i * 40} H${70 - i * 20}`, 5); SK = false; P('M-30,-170 L-30,-110 Q-30,-90 -10,-90 Q10,-90 10,-110 L10,-160', null, 9, C.grey); });
  });
  if (t > lw) { const q = h.pop(t, lw, .22, 2.6); h.burst(170, 250, 110, 'FILED', q, -10, C.red, 46, '#FFF9EC'); }
  mascot('law', 210, 1730, 1, 0);
};

// 04 | "June 2026."   a wall calendar: months flip, JUNE lands, 2026 stamps
SH.s04 = (t, d) => {
  const h = SH._, jn = h.c('s04', 'june', .05 * d), yr = h.c('s04', 'yr', .25 * d);
  fillBg(C.cream); for (let i = 0; i < 12; i++) R(i * 96 - 10, 0, 48, 1920, 0, C.creamD, 0);
  ctx.fillStyle = C.brown; ctx.fillRect(0, 1380, W, 600); dots(0, 1380, W, 600, 24, C.brownD, (u, v) => v); L('M-10,1380 H1100', 10);
  L('M540,200 V260', 8); E(540, 200, 16, 16, C.grey, 6);
  const months = ['MAR', 'APR', 'MAY'], fl = Math.min(3, Math.floor(t / .12));
  h.cal(540, 720, 1.6, 'JUNE', '2026', '', 0, C.red);
  for (let i = fl; i < 3; i++) h.cal(540, 720, 1.6, months[i], '', '', 0, C.skyD);
  if (fl < 3) { const u = (t % .12) / .12; at(540, 720 - 352 * 1.6 * u * .5, 1, 0, () => {}); }
  for (let i = 0; i < 3; i++) { const u = (t - i * .12) / .35; if (u > 0 && u < 1) at(540 + (i - 1) * 300 * u, 360 - u * 300 + u * u * 900, 1.6 * (1 - u * .4), (i - 1) * 60 * u, () => { R(-200, -110, 400, 220, 10, C.skyD, 8); text(months[i], 0, 0, 64, '#FFF9EC'); }); }
  if (t > yr) { const u = clamp((t - yr) / .3); ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(540, 770, 300, 150, -.08, -2.2, -2.2 + TAU * 1.05 * u); ctx.stroke(); ctx.restore(); }
  at(540, 1560, 1, 0, () => { R(-300, -70, 600, 140, 14, C.ink, 8, '#FFF9EC'); text('THE LAWSUIT IS FILED', 0, 4, 46, C.yellow); });
  for (let i = 0; i < 3; i++) h.sparkle(160 + i * 380, 1500 + (i % 2) * 120, 26, t, i);
};

// 05 | "A consumer group sues the betting site Polymarket."   marchers with a filing; it flies to a generic betting-site screen
SH.s05 = (t, d) => {
  const h = SH._, cs = h.c('s05', 'cons', .03 * d), su = h.c('s05', 'sues', .28 * d), bt = h.c('s05', 'bet', .43 * d), pl = h.c('s05', 'poly', .61 * d);
  if (t < bt) {
    fillBg(C.sky); h.rays(540, 900, C.skyL, 22, t * .1); dots(0, 1250, W, 700, 26, C.skyD, (u, v) => v);
    ctx.fillStyle = C.skyD; ctx.fillRect(0, 1250, W, 700); L('M-10,1250 H1100', 10);
    const mx = 90 + t * 50;
    // banner
    at(330 + mx, 520, 1, sin(t * 5) * 2, () => { L('M-300,0 V300 M300,0 V300', 10); R(-330, -80, 660, 140, 12, C.yellow, 9); text('CONSUMER GROUP', 0, -8, 64, C.ink); });
    for (let i = 0; i < 5; i++) { const x = 60 + i * 150 + mx, st = sin(t * 9 + i * 1.3); person({ x, y: 1000 + Math.abs(st) * -16 + (i % 2) * 40, s: .52, skin: C.skin[(i * 2 + 1) % 6], hair: ['bun', 'short', 'curls', 'cap', 'side'][i], hairCol: i % 2 ? C.brown : C.ink, top: [C.red, C.cream, C.navy, C.yellow, C.red][i], topD: C.ink, step: st, mouth: t > su && i === 2 ? 'open' : 'smile', look: [.6, 0],
      armL: [-140, 250, 20, 'none'], armR: i === 2 ? [150, -60, 40] : [140, 250, 20, 'none'],
      held: l => { if (l === 'front' && i === 2 && t < su) at(160, -130, 1, -20, () => { R(-30, -120, 60, 240, 26, '#FFF9EC', 8); L('M-30,-60 h60 M-30,40 h60', 5, C.red); }); } }); }
    if (t > su - .05) { const u = (t - su + .05) / .35; at(lerp(420 + mx, 1300, eIn(u)), lerp(860, 500, u), 1, u * 300, () => { R(-120, -150, 240, 300, 8, '#FFF9EC', 8); text('LAWSUIT', 0, -90, 40, C.ink); for (let i = 0; i < 4; i++) R(-90, -30 + i * 40, 180 - i * 30, 14, 6, C.creamDD, 0); }); for (let i = 0; i < 6; i++) L(`M${200 + i * 30},${700 + i * 40} h${-180 - i * 20}`, 8, '#FFF9EC'); }
    if (t > su) { const q = h.pop(t, su, .2, 2.6); h.burst(820, 320, 130, 'SUES', q, 10, C.red, 66, '#FFF9EC'); }
  } else {
    const tt = t - bt; fillBg(C.yellow); h.rays(540, 700, C.yellowD, 20, -t * .2); dots(0, 1200, W, 720, 28, C.orange, (u, v) => v * 1.05 - .2);
    const hit = t > pl - .1, sh = hit ? wobble(t, pl - .1, 40, 8) * 14 : 0;
    h.site(540 + sh, 720, 1.1 * h.pop(tt + .25, 0, .25, 2), t);
    if (hit) { const u = clamp((t - pl + .1) / .18); at(lerp(1400, 760, eOut(u)), lerp(300, 820, eOut(u)), 1, lerp(80, 12, u), () => { R(-150, -190, 300, 380, 8, '#FFF9EC', 9); text('LAWSUIT', 0, -120, 54, C.ink); for (let i = 0; i < 5; i++) R(-110, -50 + i * 46, 220 - (i % 3) * 40, 16, 6, C.creamDD, 0); E(0, -175, 20, 20, C.red, 7); }); }
    if (hit) for (let i = 0; i < 8; i++) { const u = (t - pl) / .4; if (u > 0 && u < 1) L(`M${760 + cos(i * .8) * (120 + u * 200)},${820 + sin(i * .8) * (120 + u * 200)} l${cos(i * .8) * 50},${sin(i * .8) * 50}`, 10, C.ink); }
  }
};

// 06 | "It claims people were paid a dollar per thousand views to post clips."   ALLEGED board: the poster, $1, 1,000 views, clips fly out
SH.s06 = (t, d) => {
  const h = SH._, cl = h.c('s06', 'claims', .02 * d), pd = h.c('s06', 'paid', .22 * d), dl = h.c('s06', 'dollar', .31 * d), th = h.c('s06', 'thou', .45 * d), vw = h.c('s06', 'views', .57 * d), ps = h.c('s06', 'post', .71 * d);
  h.board(t, () => {
    L('M-430,250 H430', 8);
    E(-338, -250, 70, 70, '#fff', 8); E(-338, -250, 44, 44, '#fff', 6); L('M-338,-178 V250', 9);
    person({ x: -150, y: 40 + sin(t * 3) * 4, s: .95, legs: false, hair: 'cap', hood: true, mouth: t > pd ? 'open' : 'smile', look: [.8, .1], blink: h.blinkAt(t, 1.2), armL: [-150, 190, 20, 'none'], armR: [128, 60, 50, 'none'] });
    at(-14, 96, 1, 8, () => { R(-44, -76, 88, 146, 12, '#fff', 7); P('M-12,-20 L18,0 L-12,20Z', C.ink, 3); }); hand(-20, 122, '#fff', 10, 1);
    // the coin
    if (t > pd - .05) { const q = h.pop(t, pd - .05, .26, 2.2); at(230, -230, q, sin(t * 3) * 6, () => { E(0, 0, 90, 90, '#fff', 8); E(0, 0, 70, 70, null, 5); text('$1', 0, 4, 78, h.INK); }); }
    if (t > th - .05) { const v = 1000 * ease((t - th) / (vw - th + .1)); h.views(230, -20, v, h.pop(t, th - .05, .22, 2)); }
    if (t > ps - .05) for (let i = 0; i < 3; i++) { const u = clamp((t - ps + .05 - i * .12) / .5); if (u > 0) at(lerp(-10, 120 + i * 110, eOut(u)), lerp(80, 190 - i * 10, eOut(u)) - sin(u * Math.PI) * 120, .8 * u + .2, (i - 1) * 8, () => { R(-46, -64, 92, 128, 10, '#fff', 6); P('M-12,-16 L16,0 L-12,16Z', C.ink, 3); }); }
    h.shade(-430, 262, 40);
  }, { tapeAt: cl });
};

// 07 | "And it claims they got a guide."   ALLEGED board: a sleeve hands the poster a GUIDE; it opens
SH.s07 = (t, d) => {
  const h = SH._, gt = h.c('s07', 'got', .4 * d), gd = h.c('s07', 'guide', .52 * d);
  h.cam(540, 700, 1 + .05 * t / d, () => h.board(t, () => {
    L('M-430,250 H430', 8); h.shade(-430, 262, 40);
    person({ x: -230, y: 60, s: .8, legs: false, hair: 'cap', hood: true, mouth: t > gd ? 'o' : 'smile', look: [.9, -.4], wide: t > gd ? 1.2 : 1, blink: h.blinkAt(t, .4), armL: [-150, 190, 20, 'none'], armR: [190, -20, 30] });
    // the sleeve from the right with the guide
    const u = eOut((t - .1) / .5), op = clamp((t - gd) / .35);
    at(lerp(500, 120, u), 0, 1, 0, () => { P('M330,-90 L180,-70 L180,40 L330,70Z', '#fff', 8); hand(150, -16, '#fff', -80, 1, 'mitt', 1.5); });
    h.guide(lerp(560, 120, u) + op * 40, -120, .9 + op * .1, -6 + op * 6, op, 'GUIDE');
    if (op > .6) for (let i = 0; i < 4; i++) { const q = (t * 1.4 + i / 4) % 1; L(`M${160 + cos(i * 1.6) * (180 + q * 60)},${-120 + sin(i * 1.6) * (180 + q * 60)} l${cos(i * 1.6) * 30},${sin(i * 1.6) * 30}`, 6); }
  }, { r: 1.2 }));
};

// 08, 10, 12 | "Rule one / two / three."   a sketch page slaps onto the cork
SH.s08 = (t, d) => SH._.rule(t, d, 1, [700, -200, 40]);
SH.s10 = (t, d) => SH._.rule(t, d, 2, [-700, 100, -40]);
SH.s12 = (t, d) => SH._.rule(t, d, 3, [0, -1200, 12]);

// 09 | "Make a profile that feels, quote, 'authentic and trustworthy.'"   ALLEGED board: a sketch phone builds a profile; the exact words land
SH.s09 = (t, d) => {
  const h = SH._, pf = h.c('s09', 'profile', .12 * d), fe = h.c('s09', 'feels', .23 * d), qt = h.c('s09', 'quote', .36 * d), au = h.c('s09', 'auth', .53 * d), tr = h.c('s09', 'trust', .67 * d);
  h.board(t, () => {
    h.sphone(-120, -40, 380, 560, -3, () => {
      const g = clamp((t - pf + .1) / .5);
      if (g > 0) { ctx.save(); ctx.beginPath(); ctx.arc(0, -150, 80, -Math.PI / 2, -Math.PI / 2 + TAU * g); ctx.lineWidth = 7; ctx.strokeStyle = h.INK; ctx.setLineDash([30, 8]); ctx.stroke(); ctx.restore(); }
      if (g >= 1) { E(0, -170, 30, 30, '#fff', 6); P('M-50,-100 Q0,-150 50,-100', null, 6); }
      for (let i = 0; i < 4; i++) { const k = clamp((t - pf - .3 - i * .18) / .2); if (k > 0) L(`M-140,${-30 + i * 44} H${-140 + (i === 0 ? 220 : 280 - i * 30) * k}`, i === 0 ? 10 : 6); }
      if (t > fe) { const k = h.pop(t, fe, .2, 2.4); at(0, 200, k, 0, () => { R(-120, -34, 240, 68, 34, '#fff', 7); text('FOLLOW', 0, 3, 34, h.INK); }); }
    });
    if (t > qt - .05) { const k = h.pop(t, qt - .05, .26, 2); at(170, 40, k, 5, () => {
      R(-230, -200, 460, 400, 6, '#fffdf6', 8); SK = false; text('\u201c', -170, -120, 150, C.redD);
      const ws = [['authentic', au, -40], ['and', au + .3, 30], ['trustworthy\u201d', tr, 100]];
      for (const [w, a, y] of ws) if (t > a - .05) at(0, y, h.pop(t, a - .05, .2, 2.4), 0, () => text(w, 0, 0, w === 'and' ? 48 : 64, C.redD, { font: 'Body', weight: 800 }));
      SK = true; }); }
    h.shade(-430, 262, 30);
  }, {});
};

// 11 | "Warm it up for three days, so it looks like a normal person."   ALLEGED board: thermometer + DAY 1-2-3; then zoom to a feed of ordinary posts
SH.s11 = (t, d) => {
  const h = SH._, wm = h.c('s11', 'warm', .02 * d), th = h.c('s11', 'three', .17 * d), dy = h.c('s11', 'days', .24 * d), lk = h.c('s11', 'looks', .5 * d), nm = h.c('s11', 'normal', .62 * d);
  const z = t < lk ? 1 : 1 + .5 * eOut((t - lk) / .3);
  h.board(t, () => {
    h.cam(-90, -40, z, () => {
      h.sphone(-90, -40, 330, 500, 2, () => {
        // ordinary posts appear day by day: a cat, a lunch, a sunset
        const posts = [[-80, -130, 'cat'], [80, -130, 'food'], [-80, 40, 'sun'], [80, 40, 'cat']];
        posts.forEach(([x, y, k], i) => { const a = i < 3 ? dy + i * .25 : lk; if (t > a) at(x, y, h.pop(t, a, .2, 2.4), 0, () => {
          R(-70, -70, 140, 140, 8, '#fff', 5);
          if (k === 'cat') { E(0, 14, 42, 34, '#fff', 5); P('M-36,-10 L-28,-44 L-10,-22Z M36,-10 L28,-44 L10,-22Z', '#fff', 5); E(-12, 8, 5, 6, C.ink, 0); E(12, 8, 5, 6, C.ink, 0); }
          else if (k === 'food') { E(0, 10, 50, 20, '#fff', 5); E(0, 0, 36, 20, '#fff', 5); }
          else { E(0, 20, 30, 30, '#fff', 5); L('M-70,30 H70', 5); for (let j = 0; j < 5; j++) L(`M${cos(j * .8 + 3.5) * 40},${20 + sin(j * .8 + 3.5) * 40} l${cos(j * .8 + 3.5) * 16},${sin(j * .8 + 3.5) * 16}`, 4); }
          h.heart(48, 52, .35, '#fff'); }); });
        if (t > nm - .05) { const k = h.pop(t, nm - .05, .22, 2.4); at(0, 190, k, -4, () => { R(-130, -36, 260, 72, 12, '#fff', 7); SK = false; text('just a guy :)', 0, 3, 36, h.INK, { font: 'Body', weight: 800 }); SK = true; }); }
      });
    });
    if (t < lk) { // thermometer
    at(240, -20, 1, 0, () => { R(-30, -260, 60, 440, 30, '#fff', 8); E(0, 200, 56, 56, '#fff', 8); const f = clamp((t - wm) / (dy + .6 - wm)); ctx.save(); ctx.globalAlpha = .8; R(-16, 180 - 420 * f, 32, 420 * f, 16, h.INK, 0); E(0, 200, 40, 40, h.INK, 0); ctx.restore(); for (let i = 0; i < 6; i++) L(`M30,${-200 + i * 70} h26`, 5); });
    // DAY 1-2-3 strip
    for (let i = 0; i < 3; i++) { const a = dy + i * .25; at(-300 + i * 170, 300, 1, 0, () => { R(-70, -40, 140, 80, 8, '#fff', 6); SK = false; text('DAY ' + (i + 1), 0, 3, 34, h.INK, { font: 'Body', weight: 800 }); SK = true; if (t > a) at(52, -34, h.pop(t, a, .2, 2.6), 0, () => L('M-20,0 l14,16 l26,-34', 9)); }); } }
  }, {});
};

// 13 | "Quote. [whispers] 'Do NOT make the videos feel like ads or promotions.'"   the guide opens; then the exact-words card, word by word
SH.s13 = (t, d) => {
  const h = SH._, qt = h.c('s13', 'quote', 0), dO = h.c('s13', 'do', .18 * d), no = h.c('s13', 'no', .25 * d), vd = h.c('s13', 'videos', .4 * d), fl = h.c('s13', 'feel', .52 * d), ad = h.c('s13', 'ads', .62 * d), pr = h.c('s13', 'promo', .72 * d);
  if (t < dO - .02) {
    h.cork(t);
    SK = true; h.guide(540, 760, 1.5, -3, clamp((t + .3) / .4), 'GUIDE'); SK = false;
    const k = h.pop(t, qt, .25, 2.4); at(380, 420, k, -8, () => text('\u201c', 0, 120, 420, C.redD)); at(720, 420, k, 8, () => text('\u201d', 0, 120, 420, C.redD));
    at(300, 345, 1, 0, () => allegedTape(0, 0, 500, -7));
    at(540 + 260 * clamp(t / .6), 870, 1, 20, () => { R(-14, -170, 28, 170, 4, C.yellow, 6); P('M-14,0 L14,0 L0,36Z', C.creamDD, 6); });
  } else {
    h.board(t, () => {
      // a creator's video in the corner, sketched, getting a big NOT-AN-AD cross on "ads"
      at(-40, -20, 1, 2, () => {
        R(-330, -330, 660, 560, 6, '#fffdf6', 8); SK = false; text('INSTRUCTIONS', 0, -280, 34, h.INK, { sp: 5 }); SK = true; L('M-270,-250 H270', 4);
        const ws = [['\u201cDo', dO, -270, -170], ['NOT', no, -70, -170], ['make', no + .25, 150, -170], ['the videos', vd, -150, -80], ['feel like', fl, 150, -80], ['ads', ad, -210, 10], ['or', ad + .3, -100, 10], ['promotions\u201d', pr, 150, 10]];
        SK = false;
        for (const [w, a, x, y] of ws) if (t > a - .04) at(x, y, h.pop(t, a - .04, .2, 2.6) * (w === 'NOT' ? 1.15 : 1), w === 'NOT' ? -3 : 0, () => text(w, 0, 0, w === 'NOT' ? 80 : (w.length > 9 ? 54 : 60), C.redD, { font: 'Body', weight: 800 }));
        if (t > ad) { const u = clamp((t - ad) / .2); ctx.save(); ctx.globalAlpha = .9; ctx.strokeStyle = h.INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(-210, 10, 66 * u + 1, 46 * u + 1, -.1, 0, TAU * u); ctx.stroke(); ctx.restore(); }
        SK = true;
        // tiny sketched video tiles at the bottom of the card
        for (let i = 0; i < 4; i++) at(-210 + i * 140, 150, 1, (i - 1.5) * 3, () => { R(-56, -40, 112, 80, 8, '#fff', 5); P('M-10,-14 L14,0 L-10,14Z', C.ink, 3); });
      });
      h.shade(-430, 262, 30);
    }, { y: 680 });
    mascot('wsp', 200, 1720, 1, 0);
  }
};

// 14 | "Now, those are allegations."   the ghost unrolls a long ALLEGED tape across the three pinned rules
SH.s14 = (t, d) => {
  const h = SH._, al = h.c('s14', 'alleg', .48 * d);
  h.cork(t);
  for (let i = 0; i < 3; i++) at(220 + i * 320, 520 + (i % 2) * 40, h.pop(t + .3, i * .05, .2, 2), (i - 1) * 6, () => { SK = true; R(-130, -170, 260, 340, 6, '#fff', 8); SK = false; text('RULE', 0, -110, 40, h.INK, { sp: 6 }); text(String(i + 1), 0, 20, 150, h.INK); E(0, -160, 18, 18, C.red, 7); });
  // the tape unrolls from his hand across the cards
  const u = eOut((t - al + .35) / .45), x1 = lerp(780, -100, u);
  if (u > 0) { at(0, 0, 1, 0, () => { ctx.save(); ctx.beginPath(); ctx.rect(x1, 560, 1200, 160); ctx.clip(); allegedTape(540, 640, 1300, -4); ctx.restore(); }); E(x1, 640 + (540 - x1) * Math.tan(4 * Math.PI / 180), 60, 60, C.yellow, 8); E(x1, 640 + (540 - x1) * Math.tan(4 * Math.PI / 180), 22, 22, C.yellowD, 6); }
  mascot('alg', 800, 1600, 1, 0);
};

// 15 | "Nothing's been proven in court."   generic balance scales wobble level; NOT PROVEN stamp
SH.s15 = (t, d) => {
  const h = SH._, pv = h.c('s15', 'proven', .3 * d);
  fillBg(C.navy); dots(0, 0, W, H, 32, C.night, (u, v) => .3 + Math.hypot(u - .5, v - .45) * .9);
  ctx.save(); ctx.globalAlpha = .5; E(540, 700, 420, 420, C.skyD, 0); ctx.restore();
  const tilt = sin(t * 5) * 9 * Math.exp(-t * .8);
  at(540, 1260, 1, 0, () => { P('M-200,0 L200,0 L140,-60 L-140,-60Z', C.yellowD, 9); R(-24, -700, 48, 650, 10, C.yellow, 9); E(0, -720, 44, 44, C.yellow, 9); });
  at(540, 600, 1, tilt, () => {
    R(-380, -18, 760, 36, 16, C.yellow, 9);
    for (const q of [-1, 1]) at(q * 350, 0, 1, -tilt, () => { L('M0,0 L-120,280 M0,0 L120,280', 6); P('M-170,280 Q0,380 170,280Z', C.yellow, 9); });
  });
  for (const [q, lab] of [[-1, 'CLAIMS'], [1, '?']]) { const x = 540 + q * 350 * cos(tilt * Math.PI / 180), y = 600 + q * 350 * sin(tilt * Math.PI / 180) + 250; at(x, y, 1, 0, () => { if (q < 0) { SK = true; R(-90, -60, 180, 80, 6, '#fff', 6); SK = false; text(lab, 0, -20, 36, h.INK); } else { E(0, -30, 40, 40, '#FFF9EC', 7); text('?', 0, -26, 56, C.ink); } }); }
  if (t > pv - .05) h.stamp(540, 1000, 'NOT PROVEN', -8, (t - pv + .05) / .3, C.red, 100);
};

// 16 | "Polymarket says it's auditing its promotional content."   the generic site; a big AUDIT magnifier sweeps a row of promo clips
SH.s16 = (t, d) => {
  const h = SH._, sy = h.c('s16', 'says', .12 * d), au = h.c('s16', 'audit', .27 * d), ct = h.c('s16', 'content', .66 * d);
  fillBg(C.sky); h.rays(540, 600, C.skyL, 22, t * .12); dots(0, 1150, W, 770, 28, C.skyD, (u, v) => v);
  h.site(540, 610, .9, t);
  if (t > sy) { const k = h.pop(t, sy, .24, 2.4); at(830, 330, k, 8, () => { h.bubble(0, 0, 330, 110, 'STATEMENT', 1, 50, -1); }); }
  // promo clips on a belt
  for (let i = 0; i < 7; i++) { const x = ((i * 190 - t * 160) % 1330 + 1330) % 1330 - 120; at(x, 1050, 1, 0, () => { R(-80, -110, 160, 220, 14, [C.red, C.yellow, C.cream, C.skyD][i % 4], 7); P('M-20,-26 L26,0 L-20,26Z', '#FFF9EC', 5); R(-60, 70, 120, 20, 8, C.ink, 0); }); }
  L('M-10,1180 H1100', 12);
  if (t > au - .1) { const u = (t - au) * .9, mx = 220 + ((u * 600) % 700), k = h.pop(t, au - .1, .25, 2);
    at(mx, 1050, k, 0, () => { E(0, 0, 150, 150, 'rgba(255,249,236,.35)', 22); E(0, 0, 150, 150, null, 8, '#FFF9EC'); limb(110, 110, 140, 140, 220, 240, 44, C.brown, 9); at(240, 270, 1, -10, () => { R(-80, -34, 160, 68, 12, C.yellow, 7); text('AUDIT', 0, 3, 40, C.ink); }); }); }
  if (t > ct) { const k = h.pop(t, ct, .22, 2.6); for (let i = 0; i < 3; i++) at(200 + i * 340, 1380, k, (i - 1) * 6, () => { E(0, 0, 60, 60, '#FFF9EC', 8); text('?', 0, 6, 70, C.ink); }); }
};

// 17 | "[curious] But why would anyone bother with all that?"   big detective on the red spot; the profile, DAY 1-3 and the guide orbit him
SH.s17 = (t, d) => {
  const h = SH._, wy = h.c('s17', 'why', .03 * d), bo = h.c('s17', 'bother', .37 * d), th = h.c('s17', 'that', .65 * d);
  h.cam(540, 900, 1 + .05 * t / d, () => {
    fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .45) * 1.6) * 1.05);
    E(540, 900, 480, 480, C.red, 12); clip(new Path2D('M60,900 a480,480 0 1 0 960,0 a480,480 0 1 0 -960,0'), () => dots(40, 700, 1000, 700, 28, C.redD, (u, v) => v * 1.25 - .2));
    const sp = t < bo ? .9 : .9 + (t - bo) * 2.2;
    const items = [(x, y) => { SK = true; R(-90, -120, 180, 240, 20, '#fff', 7); E(0, -50, 34, 34, '#fff', 5); L('M-50,10 H50 M-50,40 H30', 5); SK = false; },
      (x, y) => { SK = true; R(-110, -50, 220, 100, 8, '#fff', 6); SK = false; text('DAY 1-2-3', 0, 3, 34, h.INK, { font: 'Body', weight: 800 }); },
      (x, y) => { SK = true; h.guide(0, 0, .45, 0, 0, 'GUIDE'); SK = false; }];
    items.forEach((f, i) => { const a = t * sp + i * TAU / 3, x = 540 + cos(a) * 420, y = 760 + sin(a) * 260; if (sin(a) < 0 || true) at(x, y, h.pop(t + .3, i * .06, .2, 2), sin(t * 3 + i) * 10, () => f()); });
    mascot('why', 430, 1600, 1, 0, { shadow: false });
    if (t > th) { const k = h.pop(t, th, .26, 2.6); h.burst(860, 1180, 105, 'WHY?', k, 12, C.yellow, 48); }
  });
};

// 18 | "Because you've got a guard up for ads."   a viewer on the couch; the loud AD marches in and bonks off a shield
SH.s18 = (t, d) => {
  const h = SH._, gd = h.c('s18', 'guard', .27 * d), up = h.c('s18', 'up', .49 * d), ad = h.c('s18', 'ads', .59 * d);
  fillBg(C.cream); for (let i = 0; i < 12; i++) R(i * 96 - 10, 0, 48, 1300, 0, C.creamD, 0);
  ctx.fillStyle = C.brown; ctx.fillRect(0, 1300, W, 700); dots(0, 1300, W, 700, 24, C.brownD, (u, v) => v); L('M-10,1300 H1100', 10);
  // couch + viewer
  R(40, 1020, 560, 300, 40, C.skyD, 9); R(20, 1100, 90, 260, 30, C.sky, 9); R(530, 1100, 90, 260, 30, C.sky, 9);
  person({ x: 310, y: 1000, s: .7, skin: C.skin[3], hair: 'bun', hairCol: C.brownD, top: C.yellow, topD: C.yellowD, legs: false, look: t > gd ? [.9, 0] : [.3, .6], mouth: t > up ? 'smirk' : 'flat', brow: t > gd ? -1 : 0, angry: t > gd && t < up + .3, blink: h.blinkAt(t, .2),
    armL: [-140, 200, 20], armR: [120, 160, 20], held: l => { if (l === 'front') at(60, 150, 1, -10, () => { R(-46, -76, 92, 152, 14, C.ink, 7); R(-34, -62, 68, 124, 8, C.skyL, 0); }); } });
  // shield pops up on "guard"
  if (t > gd - .05) { const k = h.pop(t, gd - .05, .25, 2.2); at(640, 920, k, 0, () => { P('M-150,-210 L150,-210 L150,0 C150,140 60,200 0,240 C-60,200 -150,140 -150,0Z', C.sky, 10); P('M-110,-170 L110,-170 L110,0 C110,110 40,160 0,190 C-40,160 -110,110 -110,0Z', C.skyD, 0); E(0, 0, 90, 90, '#FFF9EC', 9); text('AD', 0, 6, 70, C.ink); L('M-64,-64 L64,64', 18, C.red); }); }
  // the AD marches in from the right, bonks on "up"
  const hit = up, bx = t < hit ? lerp(1300, 900, ease(t / hit)) : 900 + 320 * eOut((t - hit) / .5), r = t < hit ? 0 : 30 * eOut((t - hit) / .5);
  h.adGuy(bx, 900 - (t > hit ? sin(clamp((t - hit) / .5) * Math.PI) * 160 : 0), .9, t, { mega: true, walk: t < hit, mouth: t < hit ? 'yell' : 'o', r, armR: [-220, -60, 20], look: [-.8, 0] });
  if (t < hit && t > .2) h.bubble(860, 420, 360, 110, 'BUY NOW!', 1, 54, 1, C.yellow);
  if (t > hit) { const k = h.pop(t, hit, .2, 2.6); h.burst(780, 640, 110, 'BONK', k, -8, C.yellow, 52); for (let i = 0; i < 3; i++) star(950 + cos(t * 6 + i * 2) * 90, 640 + sin(t * 6 + i * 2) * 30, 26, C.yellow, 6); }
};

// 19 | "You don't have one for some random guy on your feed."   the shield drops; on "random" cut to the feed: a random guy with cereal waves, hearts
SH.s19 = (t, d) => {
  const h = SH._, dn = h.c('s19', 'dont', .02 * d), rd = h.c('s19', 'random', .33 * d), gy = h.c('s19', 'guy', .45 * d), fd = h.c('s19', 'feed', .68 * d);
  if (t < rd) {
    fillBg(C.cream); for (let i = 0; i < 12; i++) R(i * 96 - 10, 0, 48, 1300, 0, C.creamD, 0);
    ctx.fillStyle = C.brown; ctx.fillRect(0, 1300, W, 700); dots(0, 1300, W, 700, 24, C.brownD, (u, v) => v); L('M-10,1300 H1100', 10);
    R(240, 1020, 600, 300, 40, C.skyD, 9);
    person({ x: 540, y: 940, s: .82, skin: C.skin[3], hair: 'bun', hairCol: C.brownD, top: C.yellow, topD: C.yellowD, legs: false, look: [0, .7], mouth: 'smile', cheek: true, blink: h.blinkAt(t, .5),
      armL: [-100, 180, 20], armR: [100, 180, 20], held: l => { if (l === 'front') at(0, 150, 1, 0, () => { R(-56, -86, 112, 172, 14, C.ink, 7); R(-44, -72, 88, 144, 8, C.skyL, 0); }); } });
    // the shield slides away and down
    const u = eIn(clamp(t / .5)); at(900 + u * 200, 900 + u * 700, 1 - u * .3, u * 60, () => { P('M-150,-210 L150,-210 L150,0 C150,140 60,200 0,240 C-60,200 -150,140 -150,0Z', C.sky, 10); E(0, 0, 90, 90, '#FFF9EC', 9); text('AD', 0, 6, 70, C.ink); L('M-64,-64 L64,64', 18, C.red); });
    ctx.save(); ctx.globalAlpha = .3 + .1 * sin(t * 8); E(540, 960, 200, 160, '#BFE6FE', 0); ctx.restore();
  } else {
    fillBg(C.yellow); h.rays(540, 760, C.yellowD, 22, t * .15);
    const sc = 140 * eOut((t - fd) / .5);
    phone(540, 760, 620, 1000, 0, () => {
      fillBg('#EFE6D6');
      const card = (y, k) => {
        R(-290, y - 290, 580, 580, 18, '#FFF9EC', 6);
        if (k === 0) { const pp = R(-270, y - 270, 540, 420, 12, C.sky, 6); clip(pp, () => { dots(-270, y - 270, 540, 420, 22, C.skyD, (a, b) => b); person({ x: 0, y: y + 0, s: .62, skin: C.skin[1], hair: 'cap', hairCol: C.red, top: C.cream, topD: C.creamDD, legs: false, mouth: Math.floor(t * 6) % 2 ? 'open' : 'smile', look: [0, 0], tilt: sin(t * 6) * 5, blink: h.blinkAt(t - rd, .6),
          armL: [-130, 200, 20, 'none'], armR: [170, -150 + sin(t * 14) * 20, 40, 'open'], held: l => { if (l === 'front') at(-90, 220, 1, 0, () => { P('M-90,-20 Q0,90 90,-20Z', '#FFF9EC', 7); for (let i = 0; i < 5; i++) E(-60 + i * 30, -24, 14, 10, C.yellowD, 4); }); } }); }); }
        else { const pp = R(-270, y - 270, 540, 420, 12, C.red, 6); clip(pp, () => dots(-270, y - 270, 540, 420, 22, C.redD, (a, b) => b)); }
        E(-240, y + 200, 26, 26, C.yellow, 5); R(-200, y + 186, 200, 24, 8, '#B8A98F', 0);
        h.heart(220, y + 200, .7, k === 0 && t > fd ? C.red : '#D8CDB8');
      };
      card(-80 - sc, 0); card(540 - sc, 1);
    });
    if (t > gy) { const k = h.pop(t, gy, .22, 2.4); at(220, 360, k, -8, () => { R(-150, -44, 300, 88, 16, C.ink, 7, '#FFF9EC'); text('random guy', 0, 4, 46, '#FFF9EC'); }); }
    if (t > fd) for (let i = 0; i < 5; i++) { const u = ((t - fd) * .9 + i / 5) % 1; h.heart(760 + sin(u * 9 + i) * 40, 1100 - u * 600, .6 + u * .4); }
    // a thumb taps like
    if (t > fd - .2) { const k = clamp((t - fd + .2) / .2); at(860 - 40 * k, 1500 - 100 * k, 1.2, -20, () => { limb(0, 40, 20, 200, 40, 420, 80, C.skin[3], 9); hand(0, 0, C.skin[3], 0, 1, 'point', 1.4); }); }
  }
};

// 20 | "You skip ads."   the AD yells inside a phone; a thumb taps SKIP and he is flung out
SH.s20 = (t, d) => {
  const h = SH._, sk = h.c('s20', 'skip', .14 * d), ad = h.c('s20', 'ads', .34 * d);
  fillBg(C.red); h.rays(540, 760, C.redD, 20, t * .3);
  const out = t > sk + .05, u = out ? eIn(clamp((t - sk - .05) / .45)) : 0;
  phone(540, 760, 620, 1000, 0, () => {
    fillBg(C.yellow); h.rays(0, -40, C.yellowD, 18, t * .5);
    if (!out || u < .3) h.adGuy(0, 0 - u * 300, 1.1 * (1 - u), t, { mega: true, mouth: 'yell', angry: true, armR: [220, -60, 20] });
    if (out) { const k = h.pop(t, sk + .3, .25, 2.4); at(0, -60, k, -4, () => { R(-220, -70, 440, 140, 18, C.ink, 8, '#FFF9EC'); text('SKIPPED', 0, 6, 76, C.yellow); }); }
    // our own skip pill (no copied player)
    at(150, 380, 1 - bump(t, sk, .2) * .12, 0, () => { R(-150, -50, 300, 100, 50, C.ink, 7, '#FFF9EC'); text('SKIP', -30, 4, 52, '#FFF9EC'); P('M60,-24 L96,0 L60,24Z M96,-24 L132,0 L96,24Z', '#FFF9EC', 0); });
  });
  if (out) h.adGuy(540 + u * 900, 760 - sin(u * Math.PI) * 600 - u * 200, .9 + u * .5, t, { mouth: 'o', r: u * 540, armL: [-210, -120, -30], armR: [210, -120, 30] });
  // thumb taps SKIP
  const tk = t < sk ? ease(t / sk) : 1 - ease((t - sk - .25) / .3);
  at(780 - 60 * tk, 1500 - 300 * tk, 1.2, -20, () => { limb(0, 40, 20, 200, 40, 420, 80, C.skin[0], 9); hand(0, 0, C.skin[0], 0, 1, 'point', 1.4); });
  if (t > sk) { const k = h.pop(t, sk, .2, 2.8); h.burst(250, 330, 120, 'SKIP!', k, -10, '#FFF9EC', 52, C.red); }
};

// 21 | outro "[amused] Nobody skips a normal person."   big ghost, amused; the disguised AD strolls in waving; the ghost points at him, smug
SH.s21 = (t, d) => {
  const h = SH._, nb = h.c('s21', 'nobody', 0), sk = h.c('s21', 'skips', .17 * d), nm = h.c('s21', 'normal', .29 * d), ps = h.c('s21', 'person', .41 * d);
  const push = 1 + .08 * eOut((t - ps) / .35) - .02 * ease((t - ps - .6) / 1.5);
  h.cam(540, 900, push, () => {
    fillBg(C.sky); h.rays(540, 760, C.skyL, 24, t * .1); dots(0, 0, W, H, 30, C.skyD, (u, v) => v * 1.1 - .3);
    // the disguised AD strolls in from the right, waving "hey guys :)"
    const u = eOut((t - nm + .4) / .6), x = lerp(1350, 910, u);
    if (u > 0) { h.adGuy(x, 760, .75, t, { dis: 1, walk: u < .98, mouth: 'smile', bob: sin(t * 3) * 6, look: [-.6, 0], armR: [210, -150 + sin(t * 10) * 30, 40] }); if (t > ps + .2) { const k = h.pop(t, ps + .2, .22, 2.4); h.bubble(800, 330, 360, 100, 'hey guys :)', k, 50, -1); } }
    mascot('out', 330, 1560, 1, 0, { shadow: false });
    if (t > ps) { const k = h.pop(t, ps, .26, 3); at(240, 330, k * .85, -8, () => { star(0, 0, 200, C.yellow, 10, 12, .66); text('TOTALLY', 0, -30, 46, C.ink); text('NORMAL', 0, 30, 50, C.red); }); }
  });
};
