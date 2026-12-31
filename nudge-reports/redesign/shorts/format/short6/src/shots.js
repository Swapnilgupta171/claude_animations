// Short 6 "Why TikTok Figures You Out in 2 Hours" (WSJ's 100 bots, via Tubefilter, 21 Jul 2021).
// Every shot draw(t, d): t = seconds into the shot. c(line, word) = when that word is said, in shot time.
// No app logos or real interface: the phone, feed and sign-up card are our own generic drawings. Numbers only from the source:
// 100 bots, birthday + location, under two hours, 93% of 224 videos, about half an hour after the first rewatch.
const SRC6 = 'WSJ TEST, VIA TUBEFILTER, JUL 2021';
const B6 = {};
(() => {
  // our bot: a soft box body, a screen face. mask 0..1 = the "person" disguise sitting over the screen face.
  B6.bot = (x, y, s, o = {}) => at(x, y, s, o.r || 0, () => {
    const col = o.col || C.sky, cd = o.colD || C.skyD, t = o.t || 0;
    if (o.legs !== false) for (const q of [-1, 1]) { limb(q * 34, 100, q * 38, 150, q * 40, 196, 30, C.ink, 0); E(q * 44, 202, 34, 16, '#FFF9EC', 6); }
    const b = R(-74, -6, 148, 120, 44, col, 8); clip(b, () => dots(-74, -6, 148, 120, 15, cd, (u, v) => u * 1.2 - .3 + v * .2));
    if (o.phone) { const ph = o.phone === true ? 0 : o.phone; at(58, 40 - ph * 40, 1, -12, () => { R(-26, -46, 52, 92, 10, C.ink, 6); R(-18, -36, 36, 70, 6, o.glow || C.skyL, 0); }); E(46, 66 - ph * 40, 20, 20, '#FFF9EC', 6); }
    L('M0,-150 L0,-196', 7); E(0, -204, 13, 13, o.bulb || C.red, 6);
    const hd = R(-80, -158, 160, 150, 42, '#E9EEF2', 9);
    clip(hd, () => dots(-80, -158, 160, 150, 14, 'rgba(91,83,73,.35)', (u, v) => u - .35));
    const sc = R(-60, -140, 120, 112, 26, C.night, 6);
    clip(sc, () => {
      const lk = o.look || [0, 0], ex = lk[0] * 10, ey = lk[1] * 8, ec = o.eye || '#7FE3FF';
      if (o.eyes === 'heart') for (const q of [-1, 1]) K.heart(q * 26 + ex, -92 + ey, .42, C.red);
      else if (o.blink) for (const q of [-1, 1]) L(`M${q * 26 - 12 + ex},${-88 + ey} h24`, 7, ec);
      else for (const q of [-1, 1]) R(q * 26 - 9 + ex, -106 + ey, 18, 30, 8, ec, 0);
      const m = o.mood || 'flat';
      if (m === 'happy') L(`M${-20 + ex},${-60 + ey} q20,14 40,0`, 6, ec); else if (m === 'sad') L(`M${-18 + ex},${-54 + ey} q18,-12 36,0`, 6, ec); else if (m === 'o') E(ex, -58 + ey, 9, 11, null, 5, ec); else L(`M${-16 + ex},${-58 + ey} h32`, 6, ec);
      ctx.globalAlpha = .12; for (let i = -140; i < -28; i += 8) { ctx.fillStyle = '#7FE3FF'; ctx.fillRect(-60, i, 120, 3); } ctx.globalAlpha = 1;
    });
    const mk = o.mask || 0;
    if (mk > 0) at(0, -84 - (1 - mk) * 260, 1, (1 - mk) * -50, () => {     // the disguise: a skin face with hair, held over the screen
      const sk = o.skin || C.skin[0]; R(-70, -70, 140, 132, 40, sk, 8);
      if (!SK) clip(new Path2D('M-70,-70 h140 v132 h-140z'), () => dots(10, -70, 60, 132, 11, 'rgba(110,1,9,.28)', u => u * 1.05 - .2));
      P(o.hair || 'M-74,-20 C-84,-96 84,-96 74,-20 C60,-52 30,-56 0,-50 C-30,-56 -60,-52 -74,-20Z', o.hairCol || C.ink, 8);
      for (const q of [-1, 1]) { E(q * 26, 0, 11, 14, C.ink, 0); } L('M-18,30 q18,12 36,0', 6);
    });
  });
  // feed post card: kind picks the little picture
  const POST = { dance: C.yellow, cat: C.sky, food: C.red, car: C.cream, astro: C.navy, sad: '#5E6C80', game: C.redD, plant: C.skyL, ball: C.yellowD };
  B6.icon = (kind, s, t = 0) => at(0, 0, s, 0, () => {
    if (kind === 'dance') { const sw = sin(t * 9) * 18; E(0, -96, 30, 30, C.skin[1], 7); L(`M0,-64 L${sw * .3},20`, 16); limb(0, -44, -60, -60 + sw, -96, -110 - sw, 14, C.ink, 0); limb(0, -44, 60, -30 - sw, 100, -100 + sw, 14, C.ink, 0); limb(0, 20, -40, 60, -60 + sw, 110, 14, C.ink, 0); limb(0, 20, 40, 60, 66, 110, 14, C.ink, 0); text('\u266A', 92, -40, 70, C.ink); text('\u266B', -96, -10, 60, C.redD); }
    else if (kind === 'cat') { P('M-80,-30 L-70,-110 L-26,-70 L26,-70 L70,-110 L80,-30 C80,40 40,70 0,70 C-40,70 -80,40 -80,-30Z', '#FFF9EC', 8); E(-30, -20, 9, 13, C.ink, 0); E(30, -20, 9, 13, C.ink, 0); P('M-10,8 h20 l-10,10z', C.red, 4); L('M-60,10 h-50 M60,10 h50', 5); }
    else if (kind === 'food') { E(0, 30, 110, 34, C.cream, 8); P('M-90,10 C-90,-80 90,-80 90,10Z', C.yellowD, 8); R(-96, 4, 192, 26, 10, C.brownD, 7); for (const q of [-50, 0, 50]) E(q, -36, 8, 5, '#FFF9EC', 0); }
    else if (kind === 'car') { P('M-120,20 L-110,-20 L-60,-30 L-30,-70 L50,-70 L80,-30 L120,-20 L124,20Z', C.red, 8); E(-66, 30, 26, 26, C.ink, 6); E(66, 30, 26, 26, C.ink, 6); R(-20, -60, 60, 28, 6, C.skyL, 5); }
    else if (kind === 'astro') { P('M20,-90 A80,80 0 1,0 20,70 A62,62 0 1,1 20,-90Z', C.yellow, 8); for (const [a, b, r] of [[80, -80, 22], [110, 10, 14], [-100, 70, 12], [60, 90, 10]]) star(a, b, r, '#FFF9EC', 5); E(0, 0, 130, 130, null, 4, 'rgba(255,249,236,.4)'); }
    else if (kind === 'sad') { P('M-90,-10 C-120,-10 -120,-60 -84,-60 C-80,-110 -10,-120 6,-80 C30,-110 100,-100 96,-50 C130,-46 126,-10 96,-10Z', '#AEB8C6', 8); for (let i = 0; i < 5; i++) { const y = ((t * 220 + i * 47) % 120); L(`M${-70 + i * 34},${10 + y} l-6,22`, 7, C.skyL); } }
    else if (kind === 'game') { R(-110, -50, 220, 110, 50, C.ink, 7, '#FFF9EC'); R(-74, -10, 50, 14, 4, '#FFF9EC', 0); R(-56, -28, 14, 50, 4, '#FFF9EC', 0); E(50, -8, 12, 12, C.yellow, 0); E(76, 14, 12, 12, C.sky, 0); }
    else if (kind === 'plant') { R(-50, 10, 100, 80, 10, C.brown, 8); for (const r of [-40, 0, 40]) at(0, 10, 1, r, () => P('M0,0 C-40,-60 -20,-120 0,-130 C20,-120 40,-60 0,0Z', '#2E8E5A', 7)); }
    else if (kind === 'ball') { E(0, 0, 90, 90, '#FFF9EC', 8); P('M0,-36 L34,-12 L22,30 L-22,30 L-34,-12Z', C.ink, 0); L('M0,-36 V-90 M34,-12 L84,-30 M22,30 L50,74 M-22,30 L-50,74 M-34,-12 L-84,-30', 6); }
  });
  B6.post = (x, y, w, hh, kind, t = 0, o = {}) => at(x, y, 1, o.r || 0, () => {
    const p = R(-w / 2, -hh / 2, w, hh, 18, POST[kind] || C.cream, 7);
    clip(p, () => { dots(-w / 2, -hh / 2, w, hh, 22, 'rgba(5,5,5,.14)', (a, b) => b - .2); at(0, -hh * .06, Math.min(w, hh) / 300, 0, () => B6.icon(kind, 1, t));
      ctx.fillStyle = 'rgba(5,5,5,.5)'; ctx.fillRect(-w / 2, hh / 2 - 16, w, 16); ctx.fillStyle = C.red; ctx.fillRect(-w / 2, hh / 2 - 16, w * clamp(o.prog ?? .3), 16); });
    R(-w / 2, -hh / 2, w, hh, 18, null, 7);
  });
  // our generic phone with a vertical feed. scroll = how far the feed has moved, in posts
  B6.feed = (x, y, w, hh, kinds, scroll, t, o = {}) => phone(x, y, w, hh, o.r || 0, () => {
    K.fillAll(C.ink); const ph = hh, k = Math.floor(scroll), f = scroll - k;
    for (let j = -1; j <= 1; j++) { const kind = kinds[((k + j) % kinds.length + kinds.length) % kinds.length]; B6.post(0, (j - f) * ph, w, ph, kind, t, { prog: o.prog?.(k + j) ?? .25 }); }
    if (o.blur) for (let i = 0; i < 9; i++) L(`M${-w / 2 + 20 + rnd(i) * (w - 40)},${-hh / 2 + rnd(i + 4) * hh} v${120 + rnd(i + 2) * 200}`, 8, 'rgba(255,249,236,.35)');
  });
  // a sign-up card (our design): rows of fields
  B6.card = (x, y, s, r, fn) => at(x, y, s, r, () => { ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.roundRect(-360, -440, 740, 900, 36); ctx.fill(); R(-380, -460, 740, 900, 36, '#FFF9EC', 10); fn(); });
  B6.chip = (x, y, w, txt, on, k = 1) => at(x, y, k, 0, () => { R(-w / 2, -40, w, 80, 40, on ? C.yellow : '#FFF9EC', 7); text(txt, 0, 3, 40, on ? C.ink : C.grey, { font: 'Body', weight: 800 }); });
  B6.cursor = (x, y, s = 1) => at(x, y, s, -18, () => P('M0,0 L0,90 L22,68 L40,108 L58,100 L40,60 L72,60Z', '#FFF9EC', 7));
  B6.thumb = (x, y, s, r) => at(x, y, s, r, () => { limb(0, 0, 10, 200, 0, 420, 120, C.skin[1], 9); P('M-50,-20 C-60,-120 -30,-170 0,-170 C30,-170 56,-120 50,-20Z', C.skin[1], 9); R(-30, -160, 60, 60, 22, '#F7CFA6', 5); });
  B6.clock = (x, y, r, a, o = {}) => at(x, y, 1, 0, () => {   // a: hand angle in turns
    for (const q of [-1, 1]) at(q * r * .62, -r * .86, 1, q * 30, () => R(-30, -30, 60, 50, 12, C.red, 8)); R(-30, -r - 50, 60, 50, 10, C.grey, 8);
    E(0, 0, r, r, '#FFF9EC', 12); if (o.fill) { ctx.fillStyle = o.fillCol || 'rgba(244,4,20,.25)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 14, -Math.PI / 2, -Math.PI / 2 + o.fill * TAU); ctx.fill(); }
    for (let i = 0; i < 12; i++) at(0, 0, 1, i * 30, () => L(`M0,${-r + 22} v${i % 3 ? 18 : 34}`, i % 3 ? 6 : 10));
    at(0, 0, 1, a * 360, () => L(`M0,20 V${-r + 40}`, 14, o.hand || C.red)); E(0, 0, 18, 18, C.ink, 0);
  });
})();

const SHORT = {
  title: 'Why TikTok Figures You Out in 2 Hours',
  timing: { lead: .25, gap: .04, tail: 1.9, pause: { s07: .12, s11: .35, s13: .2, s14: .5, s15: .55, s16: .3, s17: .7 } },
  // * = the yellow key word. Groups are 1-3 words, in spoken order.
  say: {
    s01: 'A HUNDRED*|FAKE* people|joined|TIKTOK*', s02: 'NONE* of them|SAID*|what they|LIKED*',
    s03: 'They were|BOTS*|made by the|WALL STREET JOURNAL*|in 2021*', s04: 'Each one|had a|SECRET*',
    s05: 'This one|likes|DANCE*|That one|likes|ASTROLOGY*', s06: 'All TikTok|GOT*|was a|BIRTHDAY*|and a|LOCATION*',
    s07: 'Then they|SCROLLED*', s08: 'When a bot|saw its|THING*|it SLOWED*|DOWN|WATCHED* it|AGAIN*', s09: 'EVERYTHING*|ELSE?|SWIPE*',
    s10: 'And the app|could|WORK OUT*|a NEW*|USER|in UNDER*|TWO HOURS*', s11: 'One bot|was set|to LINGER*|on SAD*|VIDEOS',
    s12: 'About|HALF*|an HOUR*|after its|FIRST*|REWATCH*|93%*|of its|FEED*|was|DEPRESSION*|and mental|HEALTH*|STRUGGLES*',
    s13: "TikTok|SAID*|bots|AREN'T*|like|REAL*|PEOPLE|because|real people|like LOTS*|of THINGS*|FAIR*",
    s14: 'But LOOK*|at what|GAVE* them|AWAY*', s15: "They DIDN'T*|tell it|ANYTHING*|They just|SLOWED*|DOWN*",
    s16: 'You|STAYED*|for this|WHOLE*|VIDEO', s17: 'It|NOTICED*' },
  chapters: [[0, 'hook'], ['s03', 'story'], ['s11', 'the sad bot'], ['s13', 'reply'], ['s14', 'turn'], ['s16', 'kicker']],
  hits: [[['s01', 'fake'], 6], [['s03', 'bots'], 7], [['s09', 'swipe'], 9], [['s12', '93'], 8], [['s15', 'slowed'], 5]],
  music: { bpm: 102, db: -19, modes: [[0, 'full'], ['s07', 'drive'], ['s11', 'dark'], ['s13', 'light'], [['s14', null], 'stop', -.55], ['s15', 'dark'], ['s16', 'light'], [['s17', 'it'], 'stop']] },
  sfx: [
    [['s01', 'hundred'], 'pop-small-bubble', -10], [['s01', 'fake'], 'digital-glitch-clear', -9], [['s01', 'tiktok'], 'notification-message-in-clear', -12],
    [['s02', 'liked'], 'click-tap-medium', -8],
    [['s03', 'bots'], 'appear-poof', -8], [['s03', 'wall'], 'whoosh-medium-soft', -13], [['s03', '2021'], 'impact-light-firm', -10],
    [['s04', 'secret'], 'mechanical-lock-light', -6],
    [['s05', 'dance'], 'pop-medium-in', -10], [['s05', 'astrology'], 'shimmer-short-sparkle', -10],
    [['s06', 'birthday'], 'click-toggle-on-medium', -9], [['s06', 'location'], 'pop-medium-bubble', -9],
    [['s07', 'scrolled'], 'swipe-fast-soft', -6],
    [['s08', 'thing'], 'digital-blip-clear', -12], [['s08', 'slowed'], 'transform-shrink', -11], [['s08', 'again'], 'move-spin', -11],
    [['s09', 'swipe'], 'whoosh-fast-hard', -5],
    [['s10', 'work'], 'time-clock-fast', -16], [['s10', 'hours'], 'notification-success-pluck', -10],
    [['s11', 'sad'], 'props-drip', -12],
    [['s12', 'half'], 'time-clock', -16], [['s12', '93'], 'data-countup-medium', -12],
    [['s13', 'arent'], 'impact-light-soft', -10], [['s13', 'lots'], 'pop-small-in', -11], [['s13', 'fair'], 'click-snap-soft', -9],
    [['s14', 'look'], 'boom-hit-soft', -10],
    [['s15', 'anything'], 'writing-marker-tick', -10], [['s15', 'slowed'], 'data-bar-grow', -10],
    [['s16', 'whole'], 'data-progress-short', -12], [['s17', 'noticed'], 'bass-808-short', -8], [['s17', 'noticed', 0, 't1'], 'notification-message-in-soft', -14, .35],
  ],
  shots: [],
};

// 01 | "A hundred fake people joined TikTok."  a hundred people fill the frame; on "fake" they glitch to screens; on "TikTok" every one lifts a phone
SHORT.shots.push({ at: 's01', note: '100 people in a grid, glitch on "fake", phones up', draw: (t, d) => {
  K.halfBg(C.red, C.redD, (u, v) => v * 1.1 - .15); K.rays(540, 640, 'rgba(110,1,9,.22)', 22, t * .06);
  const hu = c('s01', 'hundred'), fk = c('s01', 'fake'), jn = c('s01', 'joined'), tk = c('s01', 'tiktok');
  const glitch = (t > fk && t < fk + .3) || (t > fk + .45 && t < fk + .52);
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) {
    const n = j * 10 + i, a = (i + j) * .012 - .1, k = K.pop(t, a, .22, 2.2); if (t < a) continue;
    const x = 78 + i * 97 + (j % 2) * 46, y = 330 + j * 76, ph = clamp((t - tk - n * .004) / .18);
    const v = n % 20, mk = glitch && rnd(n + Math.floor(t * 30)) > .25 ? 0 : 1, pp = ph > .5 ? 1 : 0;
    at(x, y, k * (.86 + j * .03), (rnd(n) - .5) * 8, () => K.cached(`hk${v}_${mk}_${pp}`, 96, 136, 48, 88, () => B6.bot(0, 0, .36, { mask: mk, skin: C.skin[v % 6], hairCol: [C.ink, C.brownD, C.yellowD, C.ink, C.redD][v % 5], col: [C.sky, C.yellow, C.cream, C.skyD][v % 4], colD: [C.skyD, C.yellowD, C.creamD, C.navy][v % 4], legs: false, phone: pp ? 1 : false, glow: C.yellow, look: [0, 0] })));
  }
  if (glitch) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? 'rgba(76,188,252,.35)' : 'rgba(244,4,20,.35)'; ctx.fillRect(0, 280 + rnd(i + Math.floor(t * 40)) * 800, W, 18 + rnd(i * 3) * 40); } ctx.restore(); }
  const ct = clamp(t / .5); at(540, 1430, K.pop(t, .05, .3), -4, () => { R(-250, -130, 500, 260, 34, C.yellow, 11); text(String(Math.round(ct * 100)), 0, 14, 220, C.ink); });
} });
// 02 | "None of them said what they liked."  the interests card: every chip stays empty, a hand taps SKIP
SHORT.shots.push({ at: 's02', note: 'interests card, nothing picked, SKIP', draw: (t, d) => {
  K.halfBg(C.sky, C.skyD); const lk = c('s02', 'liked');
  B6.card(540, 670, .94, -2, () => {
    text('WHAT DO YOU LIKE?', -10, -380, 60, C.ink);
    const ch = [['MUSIC', -190, -240], ['SPORTS', 150, -240], ['FOOD', -210, -120], ['GAMES', 120, -120], ['PETS', -220, 0], ['ART', 70, 0], ['TRAVEL', -170, 120], ['MOVIES', 170, 120]];
    ch.forEach(([s, x, y], i) => B6.chip(x, y, s.length * 30 + 90, s, false, K.pop(t, .04 * i, .2)));
    at(0, 300, 1 - bump(t, lk, .18) * .08, 0, () => { R(-200, -56, 400, 112, 56, C.ink, 8); text('SKIP', 0, 4, 64, '#FFF9EC'); });
    const u = kf(t, [[0, 0], [.5, .4], [lk - .2, .7], [lk, 1]]); B6.cursor(lerp(-120, 60, u) + sin(t * 7) * 8 * (1 - u), lerp(-60, 300, u) + cos(t * 5) * 10 * (1 - u), 1.1);
  });
} });
// 03 | "They were bots, made by the Wall Street Journal in 2021."  the face comes off: a screen. Pull back to the test lab line-up.
SHORT.shots.push({ at: 's03', src: SRC6, note: 'mask off: a bot; pull back to the line-up; 2021', draw: (t, d) => {
  const bt = c('s03', 'bots'), wl = c('s03', 'wall'), yr = c('s03', '2021');
  K.halfBg(C.yellow, C.yellowD, (u, v) => v * 1.2 - .3); K.rays(540, 640, 'rgba(226,169,0,.35)', 20, -t * .08);
  const z = kf(t, [[0, 1.55], [wl - .1, 1.55], [wl + .5, .82, eOut]]);
  K.cam(540, 1180, z, () => {
    R(-1500, 1190, 4080, 900, 0, C.brown, 0); dots(-1500, 1190, 4080, 400, 26, C.brownD, (u, v) => v * 1.3 - .1); L('M-1500,1190 H2580', 10);
    for (const [x, k] of [[-280, 2], [80, 3], [1000, 4], [1360, 5]]) B6.bot(x, 1040, .95, { col: [C.red, C.cream, C.sky, C.yellowD][k % 4], colD: [C.redD, C.creamD, C.skyD, C.brownD][k % 4], look: [x < 540 ? .8 : -.8, 0], blink: rnd(k + Math.floor(t * 2)) > .85 });
    const off = clamp((t - bt + .05) / .35);
    B6.bot(540, 1040, 1.25, { mask: 1 - off, col: C.sky, look: [0, 0], mood: off > .9 ? 'o' : 'flat', blink: t > bt + 1.2 && t < bt + 1.32 });
    for (const [x, n] of [[-280, 'BOT 07'], [80, 'BOT 31'], [540, 'BOT 52'], [1000, 'BOT 76'], [1360, 'BOT 99']]) at(x, 1140, 1, 0, () => { R(-90, 30, 180, 56, 10, '#FFF9EC', 6); text(n, 0, 60, 34, C.ink, { font: 'Body', weight: 800 }); });
  });
  if (t > bt) at(540, 330, 1, 0, () => K.stamp(0, 30, 'TEST ACCOUNT', -6, (t - bt) * 2.2, C.red, 72));
  at(890, 1350, K.pop(t, yr - .05, .25, 2.4), 8, () => { R(-120, -110, 240, 220, 20, '#FFF9EC', 9); R(-120, -110, 240, 66, 20, C.red, 9); text('2021', 0, 30, 84, C.ink); });
} });
// 04 | "Each one had a secret."  one bot, eyes darting; a sealed envelope locks shut over its head
SHORT.shots.push({ at: 's04', src: SRC6, note: 'one bot keeps a sealed secret', draw: (t, d) => {
  K.halfBg(C.navy, C.night, (u, v) => .9 - Math.hypot(u - .5, v - .45) * 1.6, 30); const sc = c('s04', 'secret');
  K.spot(540, 860, 430, '#1B4A73', C.navy, 0);
  B6.bot(540, 1030, 1.5, { col: C.yellow, colD: C.yellowD, look: [kf(t, [[0, -.8], [.3, .8], [.55, -.8], [.8, 0]]), 0], mood: 'flat' });
  const k = K.pop(t, sc - .25, .3, 2); at(540 + sin(t * 3) * 6, 430 + sin(t * 2) * 10, k, -4, () => { R(-200, -120, 400, 240, 14, '#FFF9EC', 9); L('M-200,-120 L0,30 L200,-120', 8); E(0, 30, 52, 52, C.red, 8); text('?', 0, 34, 66, '#FFF9EC'); });
  const lk = clamp((t - sc) / .15); at(540, 600 - (1 - lk) * 60, K.pop(t, sc, .2, 2.6), 0, () => { R(-56, -20, 112, 90, 14, C.yellow, 8); L('M-34,-20 V-50 A34,34 0 0,1 34,-50 V-20', 14); E(0, 22, 12, 12, C.ink, 0); });
} });
// 05 | "This one likes dance. That one likes astrology."  split frame: two bots, two private worlds
SHORT.shots.push({ at: 's05', src: SRC6, note: 'split: dance bot / astrology bot', draw: (t, d) => {
  const dn = c('s05', 'dance'), th = c('s05', 'that'), as = c('s05', 'astrology');
  const sp = kf(t, [[th - .2, 1080], [th + .05, 540, eOut]]);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, sp, H); ctx.clip(); K.halfBg(C.red, C.redD, (u, v) => v - .1);
  B6.bot(sp / 2 + 10, 1090, 1.2, { col: C.yellow, colD: C.yellowD, look: [.4, -.8], mood: t > dn ? 'happy' : 'flat', r: t > dn ? sin(t * 9) * 5 : 0 });
  K.thought(sp / 2 + 20, 560, 470, 430, K.pop(t, dn - .2, .3), () => B6.icon('dance', 1.15, t), 0); ctx.restore();
  if (sp < 1079) { ctx.save(); ctx.beginPath(); ctx.rect(sp, 0, W - sp, H); ctx.clip(); K.halfBg(C.night, C.navy, (u, v) => v - .1);
    for (let i = 0; i < 14; i++) K.sparkle(sp + rnd(i) * 540, 180 + rnd(i + 7) * 1300, 14, t, i);
    B6.bot(sp + 270, 1090, 1.2, { col: C.sky, colD: C.skyD, look: [-.3, -.8], eyes: t > as ? 'heart' : null });
    K.thought(sp + 270, 560, 470, 430, K.pop(t, as - .2, .3), () => B6.icon('astro', 1.2, t), 0); ctx.restore(); L(`M${sp},0 V${H}`, 12); }
} });
// 06 | "All TikTok got was a birthday and a location."  the sign-up card: only two fields filled, the rest blank. Nudge squints at it.
SHORT.shots.push({ at: 's06', src: SRC6, note: 'sign-up card: birthday + location only; Nudge skeptical', draw: (t, d) => {
  K.halfBg(C.cream, C.creamD, (u, v) => v * 1.2 - .3); const bd = c('s06', 'birthday'), lc = c('s06', 'location'), gt = c('s06', 'got');
  B6.card(560, 700, .9, 1.5, () => {
    R(-380, -460, 740, 130, 36, C.red, 10); text('NEW ACCOUNT', -10, -392, 64, '#FFF9EC');
    const row = (y, lab, on, k, fn) => { R(-320, y - 70, 620, 140, 20, on ? '#FFF9EC' : '#EFE3D0', 6); text(lab, -290, y - 36, 30, C.grey, { font: 'Body', weight: 800, align: 'left' }); if (fn) fn(k); else L(`M-280,${y + 22} h200`, 8, '#CDBBA0'); };
    row(-230, 'BIRTHDAY', t > bd, 0, () => { if (t < bd) return L('M-280,-208 h200', 8, '#CDBBA0'); const k = K.pop(t, bd, .25); at(-190, -206, k, 0, () => text('\u2022\u2022 / \u2022\u2022 / \u2022\u2022\u2022\u2022', 0, 0, 48, C.ink, { font: 'Body', weight: 800 })); at(200, -230, k, -8, () => { R(-46, -10, 92, 60, 8, C.red, 6); R(-46, -10, 92, 18, 6, '#FFF9EC', 0); for (const q of [-24, 0, 24]) { L(`M${q},-10 v-26`, 7); E(q, -44, 7, 11, C.yellow, 4); } }); });
    row(-60, 'LOCATION', t > lc, 0, () => { if (t < lc) return L('M-280,-38 h200', 8, '#CDBBA0'); const k = K.pop(t, lc, .25); at(-150, -38, k, 0, () => { R(-130, -30, 300, 74, 10, C.skyL, 5); L('M-120,30 q60,-40 120,-10 t160,-20', 6, C.skyD); }); at(190, -40 - (1 - clamp((t - lc) / .2)) * 120, 1, 0, () => P('M0,40 C-40,-6 -40,-50 0,-50 C40,-50 40,-6 0,40Z', C.red, 7)); });
    row(110, 'INTERESTS', false); row(280, 'WHAT YOU WATCH', false);
    if (t > gt) { ctx.globalAlpha = clamp((t - lc - .3) / .3); text('\u2014 nothing \u2014', 0, 136, 40, C.redD, { font: 'Body', weight: 800 }); text('\u2014 nothing \u2014', 0, 306, 40, C.redD, { font: 'Body', weight: 800 }); ctx.globalAlpha = 1; }
  });
  nudge('skep', 236, 1690, { seed: 1 });
} });
// 07 | "Then they scrolled."  three bots, thumbs flicking in sync
SHORT.shots.push({ at: 's07', note: 'three bots scroll in sync', draw: (t, d) => {
  K.halfBg(C.sky, C.skyD, (u, v) => v - .2); K.vspeed(0, 0, W, 16, t, 'rgba(255,249,236,.5)', 9, -1, 3000);
  [[230, 1080, C.red, C.redD], [540, 1000, C.yellow, C.yellowD], [850, 1080, C.cream, C.creamD]].forEach(([x, y, col, cd], i) => {
    B6.bot(x, y, 1.0, { col, colD: cd, look: [.3, .9], legs: true });
    B6.feed(x + 30, y - 470, 190, 300, ['cat', 'food', 'car', 'game', 'plant'], t * 7 + i, t, { blur: true });
  });
} });
// 08 | "When a bot saw its thing, it slowed down. Watched it again."  the feed brakes on the dance post; replay loop x2
SHORT.shots.push({ at: 's08', src: SRC6, note: 'feed brakes on its thing; watched twice', draw: (t, d) => {
  K.halfBg(C.yellow, C.yellowD, (u, v) => v * 1.1 - .2); const th = c('s08', 'thing'), sl = c('s08', 'slowed'), ag = c('s08', 'again'), wa = c('s08', 'watched');
  const kinds = ['cat', 'food', 'car', 'game', 'dance', 'plant'];
  const sc = t < th - .5 ? t * 6 : kf(t, [[th - .5, (th - .5) * 6], [sl + .3, 4 + Math.ceil((th - .5) * 6 / 6) * 6, eOut]]);
  const target = 4 + Math.ceil((th - .5) * 6 / 6) * 6;
  const prog = n => n % 6 === 4 ? (t < wa ? clamp((t - sl) / (wa - sl)) : ((t - wa) / .9) % 1) : .3;
  B6.feed(560, 700, 520, 860, kinds, Math.min(sc, target), t, { blur: t < sl, prog });
  B6.bot(170, 1500, 1.1, { col: C.red, colD: C.redD, look: [.8, -.9], eyes: t > sl ? 'heart' : null, mood: t > sl ? 'happy' : 'flat', legs: false });
  if (t > ag - .1) at(830, 380, K.pop(t, ag - .1, .25), 0, () => { at(0, 0, 1, -(t - ag) * 300, () => { ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 70, .3, 5.6); ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#FFF9EC'; ctx.stroke(); P('M70,-40 l40,40 l-56,10z', '#FFF9EC', 6); }); R(30, 50, 110, 70, 14, C.red, 7); text('\u00D72', 85, 88, 50, '#FFF9EC'); });
} });
// 09 | "Everything else? Swipe."  the one whip of the Short: posts get flicked off the screen
SHORT.shots.push({ at: 's09', src: SRC6, note: 'everything else gets swiped (the whip)', draw: (t, d) => {
  const sw = c('s09', 'swipe');
  K.halfBg(C.red, C.redD, (u, v) => v - .2); K.rays(540, 760, 'rgba(110,1,9,.25)', 24, t * .1);
  const flick = (i, x, y, kind, r) => { const t0 = .1 + i * .16, u = t > sw ? eIn((t - sw - i * .03) / .3) : 0, off = eIn(clamp((t - t0 - .25) / .2)) * (i < 3 ? 1 : 0);
    if (t < t0) return; at(x + off * 900 * (i % 2 ? 1 : -1) + u * 300 * (i % 2 ? 1 : -1), y - off * 300 - u * 1400, K.pop(t, t0, .2), r + off * 40 * (i % 2 ? 1 : -1), () => B6.post(0, 0, 300, 400, kind, t)); };
  [['cat', 300, 600, -8], ['car', 780, 520, 9], ['food', 520, 760, -3], ['game', 260, 900, 7], ['plant', 800, 900, -6], ['ball', 540, 620, 3]].forEach(([k, x, y, r], i) => flick(i, x, y, k, r));
  if (t > sw - .3) { const u = kf(t, [[sw - .3, 0], [sw, .3], [sw + .25, 1, eIn]]); B6.thumb(620, 1700 - u * 900, 1, -8 + u * 10); if (t > sw) K.vspeed(0, 0, W, 22, t, 'rgba(255,249,236,.7)', 12, -1, 4000); }
} });
// 10 | "And the app could work out a new user in under two hours."  stopwatch races; the profile fills to LIKES: DANCE before two hours
SHORT.shots.push({ at: 's10', src: SRC6, note: 'stopwatch under two hours; profile solved; Nudge impressed', draw: (t, d) => {
  K.halfBg(C.night, C.navy, (u, v) => .95 - v, 28); const wk = c('s10', 'work'), hr = c('s10', 'hours'), un = c('s10', 'under');
  const run = clamp((t - wk + .2) / (hr - wk + .2)), turns = run * 1.92;
  B6.clock(330, 640, 230, turns, { fill: Math.min(1, turns / 2) * .999 });
  at(760, 600, 1, 3, () => { R(-180, -250, 360, 500, 30, '#FFF9EC', 9); E(0, -140, 70, 70, C.skyL, 8); B6.bot(0, -100, .42, { col: C.sky, legs: false, look: [0, 0] });
    text('NEW USER', 0, -20, 40, C.ink); R(-140, 30, 280, 36, 18, '#EFE3D0', 5); R(-140, 30, 280 * clamp(run * 1.05), 36, 18, C.red, 5);
    if (t > hr - .15) at(0, 150, K.pop(t, hr - .15, .3, 2.4), -5, () => { R(-150, -50, 300, 100, 20, C.yellow, 8); text('\u266A DANCE', 0, 4, 52, C.ink); }); else text('LIKES: ???', 0, 150, 44, C.grey, { font: 'Body', weight: 800 }); });
  if (t > un) at(780, 1000, K.pop(t, un, .25, 2.4), -6, () => { R(-170, -64, 340, 128, 24, C.red, 9); text('< 2 HRS', 0, 6, 78, '#FFF9EC'); });
  nudge('aha', 236, 1690, { seed: 2 });
} });
// 11 | "One bot was set to linger on sad videos."  calm: one bot alone at night, a small rain cloud over its phone. Slow push only.
SHORT.shots.push({ at: 's11', src: SRC6, note: 'one bot, alone, sad videos (calm, slow push)', punch: false, draw: (t, d) => {
  const z = 1 + t * .025; K.cam(540, 900, z, () => {
    K.halfBg('#1A2A40', C.night, (u, v) => .9 - v * .9, 30); for (let i = 0; i < 26; i++) { const y = (t * 380 + rnd(i) * 1900) % 1900; L(`M${rnd(i + 3) * W},${y} l-14,46`, 4, 'rgba(191,230,254,.25)'); }
    R(-20, 1380, 1120, 600, 0, '#13202F', 0); L('M-20,1380 H1100', 8, '#2B3D55');
    R(150, 1250, 780, 44, 12, C.brownD, 8); for (const x of [210, 870]) R(x - 14, 1280, 28, 120, 6, C.brownD, 7);
    B6.bot(540, 1130, 1.7, { col: '#5E6C80', colD: '#3E4A5C', look: [.3, .8], mood: 'sad', phone: true, glow: '#AEB8C6', legs: true });
    at(640, 640 + sin(t * 1.4) * 8, 1.3, 0, () => B6.icon('sad', 1, t));
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(600, 1000, 10, 600, 1000, 360); g.addColorStop(0, 'rgba(174,184,198,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(200, 600, 800, 800); ctx.restore();
  });
} });
// 12 | "About half an hour after its first rewatch,"  a timeline: REWATCH pin, then the clock sweeps thirty minutes
SHORT.shots.push({ at: 's12', src: SRC6, note: 'first rewatch, then about 30 minutes', punch: false, draw: (t, d) => {
  K.halfBg('#1A2A40', C.night, (u, v) => .9 - v * .9, 30); const rw = c('s12', 'rewatch'), hf = c('s12', 'half');
  const sweep = clamp((t - hf) / 1.4);
  B6.clock(540, 600, 260, .5 * sweep, { fill: sweep * .5, fillCol: 'rgba(174,184,198,.45)', hand: '#5E6C80' });
  L('M120,1000 H860', 12, '#AEB8C6'); at(160, 1000, K.pop(t, .05, .25), 0, () => { E(0, 0, 30, 30, C.yellow, 8); text('START', 0, 70, 34, '#AEB8C6', { font: 'Body', weight: 800 }); });
  const px = lerp(160, 800, sweep); L(`M160,1000 H${px}`, 12, C.yellow);
  if (t > rw - .1) at(160, 900, K.pop(t, rw - .1, .25), 0, () => { R(-110, -50, 220, 90, 16, '#FFF9EC', 7); text('REWATCH', 0, -4, 36, C.ink, { font: 'Body', weight: 800 }); });
  at(800, 1000, K.pop(t, hf + 1.2, .25), 0, () => { E(0, 0, 30, 30, '#AEB8C6', 8); text('ABOUT 30 MIN', -40, -70, 44, '#FFF9EC'); });
} });
// 13 | "93% of its feed was depression and mental health struggles."  real numbers as a picture: 224 videos, 93% turn grey
SHORT.shots.push({ at: ['s12', '93'], src: SRC6, note: '224 tiles, 93% go grey (the real figure)', draw: (t, d) => {
  K.halfBg('#24364F', C.night, (u, v) => v - .1, 30);
  const cols = 14, rows = 16, n = 224, grey = 208, run = clamp((t - .05) / .9), shown = Math.round(run * grey);
  const order = [...Array(n).keys()].sort((a, b) => rnd(a * 3.1) - rnd(b * 3.1)), isGrey = new Set(order.slice(0, shown));
  phone(540, 650, 560, 700, 0, () => { K.fillAll(C.ink);
    for (let k = 0; k < n; k++) { const i = k % cols, j = Math.floor(k / cols), x = -280 + 4 + i * 40, y = -350 + 4 + j * 43.5, g = isGrey.has(k);
      ctx.fillStyle = g ? '#5E6C80' : [C.yellow, C.red, C.sky, C.cream, C.yellowD][k % 5]; ctx.fillRect(x, y, 34, 37); if (g) { ctx.fillStyle = '#AEB8C6'; ctx.fillRect(x + 9, y + 12, 16, 7); } }
  });
  at(540, 1180, 1, 0, () => { const v = Math.round(run * 93); R(-210, -96, 420, 160, 26, '#FFF9EC', 9); text(v + '%', -20, -14, 120, C.ink); });
  text('OF 224 VIDEOS IN ITS FEED', 540, 1290, 40, '#AEB8C6', { font: 'Body', weight: 800 });
}, capY: 1440 });
// 14 | "TikTok said bots aren't like real people,"  the app's reply, as reported: a bot and a person, an unequal sign lands between
SHORT.shots.push({ at: 's13', src: SRC6, note: "the app's reply: bots aren't real people", draw: (t, d) => {
  K.halfBg(C.cream, C.creamD, (u, v) => v * 1.3 - .4); const ar = c('s13', 'arent'), sd = c('s13', 'said');
  at(540, 330, K.pop(t, sd - .1, .25), -2, () => { R(-330, -70, 660, 140, 22, C.ink, 0); text("THE APP'S REPLY", 0, 4, 60, C.yellow); P('M-40,70 L0,120 L40,70Z', C.ink, 0); });
  B6.bot(290, 1000, 1.2, { col: C.sky, look: [.8, -.2], mood: 'flat' });
  person({ x: 790, y: 830, s: .8, skin: C.skin[2], hair: 'curls', hairCol: C.ink, top: C.red, topD: C.redD, look: [-.8, 0], mouth: 'smile', legs: true, armL: [-150, 240, 20], armR: [150, 240, 20] });
  at(540, 800, K.pop(t, ar - .05, .25, 2.6), 0, () => { E(0, 0, 100, 100, C.yellow, 9); L('M-50,-20 H50 M-50,20 H50', 14); L('M30,-60 L-30,60', 14, C.red); });
} });
// 15 | "because real people like lots of things. Fair."  a real person's head overflows with interests; Nudge shrugs: fair
SHORT.shots.push({ at: ['s13', 'because'], src: SRC6, note: 'real people like lots of things; Nudge: fair', draw: (t, d) => {
  K.halfBg(C.sky, C.skyD, (u, v) => v - .15); K.rays(540, 600, 'rgba(255,249,236,.14)', 18, t * .05); const lt = c('s13', 'lots'), fr = c('s13', 'fair');
  person({ x: 600, y: 1080, s: .95, skin: C.skin[2], hair: 'curls', hairCol: C.ink, top: C.red, topD: C.redD, look: [0, -.8], mouth: t > lt ? 'open' : 'smile', wide: t > lt ? 1.15 : 1, legs: false, armL: [-150, 240, 20], armR: [150, 240, 20] });
  const items = ['dance', 'cat', 'food', 'ball', 'game', 'astro', 'plant', 'car'];
  items.forEach((k, i) => { const a = -Math.PI / 2 + (i - 3.5) * .36, rr = 380 + (i % 2) * 90, k0 = lt - .4 + i * .07; if (t < k0) return;
    const u = K.pop(t, k0, .3, 2); at(600 + cos(a) * rr * u, 780 + sin(a) * rr * u + sin(t * 3 + i) * 8, .9, (i - 3.5) * 6, () => { R(-82, -82, 164, 164, 26, '#FFF9EC', 7); B6.icon(k, .42, t); }); });
  if (t > fr - .15) nudge('shrug', 236 + (1 - eOut((t - fr + .15) / .25)) * -300, 1690, { seed: 3 });
} });
// 16 | THE TURN "But look at what gave them away."  music stops; Nudge the detective leans into the scroll log with his magnifier
SHORT.shots.push({ at: 's14', note: 'turn: detective reads the scroll log', draw: (t, d) => {
  K.halfBg(C.ink, C.navy, (u, v) => .85 - Math.hypot(u - .55, v - .45) * 1.3, 32); const lk = c('s14', 'look');
  at(700, 640, 1, 3, () => { R(-250, -420, 500, 840, 12, '#FFF9EC', 9); text('SCROLL LOG', 0, -360, 52, C.ink);
    for (let i = 0; i < 9; i++) { const y = -270 + i * 72, long = i === 5; R(-200, y, 70, 52, 8, [C.red, C.sky, C.yellow, C.cream, C.skyD, C.yellow, C.red, C.cream, C.sky][i], 5); R(-110, y + 12, long ? 300 : 30 + rnd(i) * 30, 28, 14, long ? C.red : '#CDBBA0', 0); } });
  nudge('detm', 280 + kf(t, [[0, -40], [lk + .3, 0, eOut]]), 1700, { seed: 4, s: .64 });
  if (t > lk + .4) at(860, 760, K.pop(t, lk + .4, .3), 0, () => { ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.ellipse(0, 0, 220, 70, -.05, 0, TAU); ctx.stroke(); });
}, capY: 1150 });
// 17 | "They didn't tell it anything."  callback: the interests card from shot 2, stamped NOTHING
SHORT.shots.push({ at: 's15', src: SRC6, note: 'callback: told it nothing', draw: (t, d) => {
  K.halfBg(C.sky, C.skyD); const an = c('s15', 'anything');
  B6.card(540, 700, .86, 2, () => { text('WHAT DO YOU LIKE?', -10, -380, 60, C.ink);
    [['MUSIC', -190, -240], ['SPORTS', 150, -240], ['FOOD', -210, -120], ['GAMES', 120, -120], ['PETS', -220, 0], ['ART', 70, 0], ['TRAVEL', -170, 120], ['MOVIES', 170, 120]].forEach(([s, x, y]) => B6.chip(x, y, s.length * 30 + 90, s, false));
    R(-200, 244, 400, 112, 56, C.ink, 8); text('SKIP', 0, 304, 64, '#FFF9EC'); });
  if (t > an) K.stamp(540, 700, 'TOLD IT NOTHING', -12, (t - an) * 2.4, C.red, 84);
} });
// 18 | "They just slowed down."  the clue: watch time per post. One bar towers, rising in slow motion.
SHORT.shots.push({ at: ['s15', 'they', 1], src: SRC6, note: 'the clue: one long watch time', draw: (t, d) => {
  K.halfBg(C.yellow, C.yellowD, (u, v) => v * 1.2 - .3); const sl = c('s15', 'slowed');
  R(90, 260, 900, 840, 30, '#FFF9EC', 10); text('TIME SPENT ON EACH VIDEO', 540, 330, 44, C.ink, { font: 'Body', weight: 800 });
  L('M160,1000 H920', 10); const kinds = ['cat', 'food', 'car', 'dance', 'game', 'plant', 'ball'];
  kinds.forEach((k, i) => { const x = 210 + i * 110, big = k === 'dance', hh = big ? 560 * eOut(clamp((t - sl + .1) / 1.4)) : 40 + rnd(i * 5) * 40;
    R(x - 36, 1000 - hh, 72, hh, 8, big ? C.red : C.creamDD, 6); at(x, 1050, .2, 0, () => B6.icon(k, 1, t)); });
  if (t > sl + .6) at(300, 560, K.pop(t, sl + .6, .3), -6, () => { R(-120, -40, 240, 80, 14, C.ink, 0); text('THE TELL', 0, 4, 46, C.yellow); L('M120,10 q60,0 90,30', 8); });
} });
// 19 | KICKER "You stayed for this whole video. ... It noticed."  big detective; the progress bar fills; on "noticed" the magnifier comes up to his eye
SHORT.shots.push({ at: 's16', note: 'kicker: big detective; you stayed; it noticed', capY: 1600, draw: (t, d) => {
  const st = c('s16', 'stayed'), wh = c('s16', 'whole'), nt = c('s17', 'noticed'), it = c('s17', 'it');
  fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .42) * 1.6) * 1.05);
  // tiles of the feed, watching: their eyes open and turn to you on "noticed"
  const tiles = [[90, 260], [990, 300], [70, 620], [1010, 680], [110, 1000], [980, 1060]];
  tiles.forEach(([x, y], i) => at(x, y + sin(t * 1.6 + i) * 8, 1, (i % 2 ? 6 : -6), () => { R(-70, -90, 140, 180, 16, [C.red, C.sky, C.yellow, C.cream, C.skyD, C.red][i], 6);
    const op = clamp((t - nt - i * .04) / .12); if (op > 0) for (const q of [-1, 1]) { E(q * 28, -10, 22, 22 * op, '#FFF9EC', 5); E(q * 28 + (i % 2 ? -8 : 8) * (1 - op) , -6, 9, 9 * op, C.ink, 0); } }));
  K.spot(540, 860, 500 * outBack(t / .35, 2) * (1 + sin(t * 2.4) * .012));
  const mu = kf(t, [[nt - .35, 0], [nt + .05, 1, back]]), look = t < it - .2 ? 'detR' : 'det';
  nudge(look, 500, 1400, { seed: 5, s: .9, front: (im, g) => {
    const k = 1 / g.scale, tilt = lerp(18, -40, mu) + sin(t * 3) * 1.5, G = [lerp(985, 1021, mu) - 640, lerp(800, 724, mu) + sin(t * 2.4 - .6) * 8 - 1208], a = tilt * Math.PI / 180, lx = G[0] + sin(a) * 265, ly = G[1] - cos(a) * 265;
    ctx.save(); const cp = new Path2D(); cp.arc(lx, ly, 112, 0, TAU); ctx.clip(cp); ctx.fillStyle = mu > .2 ? C.ink : C.skyL; ctx.fillRect(lx - 130, ly - 130, 260, 260);
    if (mu > .2) { const m = 1 + .45 * mu; ctx.translate(lx, ly); ctx.scale(m, m); ctx.translate(-lerp(lx, 851 - 640, mu), -lerp(ly, 521 - 1208, mu)); ctx.drawImage(im, -g.ax * k, -g.ay * k, im.width * k, im.height * k); }
    ctx.restore(); ctx.save(); ctx.globalAlpha = .85; E(lx - 56, ly - 62, 30, 11, '#FFFFFF', 0, null, -.75); ctx.restore();
    gsprite('magnifier', G[0], G[1], 290 / 324, tilt); const gs = GS._sprites.grip; gsprite('grip', G[0], G[1], .92, tilt * .5 - 9, gs[2] === 'R' ? 1 : -1);
    const rs = GS._sprites.relaxed; gsprite('relaxed', 358 - 640, 856 - 1208 + sin(t * 2.4) * 8, .92, sin(t * 3) * 3, rs[2] === 'L' ? 1 : -1);
  } });
  // the progress bar of THIS video
  at(540, 1430, 1, 0, () => { R(-380, -46, 760, 92, 46, '#FFF9EC', 8); const f = t < st ? .55 : kf(t, [[st, .55], [wh + .4, 1, eOut]]); R(-366, -32, 732 * f, 64, 32, C.red, 0); text('THIS VIDEO', -340, 4, 40, '#FFF9EC', { font: 'Body', weight: 800, align: 'left', lw: 8 }); if (f > .99) at(340, 0, K.pop(t, wh + .45, .25, 2.6), 0, () => { E(0, 0, 46, 46, C.yellow, 7); L('M-20,0 l12,14 l24,-28', 9); }); });
} });
