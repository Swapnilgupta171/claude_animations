// Short 3 "The new way brands are buying streamers" (Expedia / IShowSpeed): every shot as SH.sNN(t, d).
//   t = seconds into the shot, d = shot length. Needs draw.js + scenes.js loaded first (and ctx set).
//   Beats are SH.cue[sNN] = {name: seconds} from assets/shots.json (word-locked), with fallbacks as fractions of d.
//   No brand logos or brand colours anywhere: "Expedia" only appears in the captions. The real photo (Chin Yu Chu, CC BY-SA)
//   is only ever a card or sticker that moves; it is never animated, never holds a product, never speaks.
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

// 01 | "Expedia sponsored a twelve-hour livestream."   hook: his face on a phone, LIVE, the day runs past in seconds
SH.s01 = (t, d) => {
  const h = SH._, sp = h.c('s01', 'spons', .25 * d), tw = h.c('s01', 'twelve', .4 * d), lv = h.c('s01', 'live', .67 * d);
  const day = ease((t - tw) / (d - tw + .1));                       // 0 = morning, 1 = 12 h later
  h.cam(540, 700, 1.06 - .06 * ease(t / d), () => {
    fillBg(C.sky); ctx.save(); ctx.globalAlpha = clamp(day * 1.3 - .25); fillBg(C.night); ctx.restore();
    dots(0, 0, W, 1100, 30, 'rgba(255,249,236,.35)', (u, v) => v * 1.2 - .1);
    // sun then moon swing over the phone on a 12-hour arc
    const a = Math.PI * (1.05 + day * .95), sx = 540 + cos(a) * 470, sy = 760 + sin(a) * 560;
    if (day < .7) { E(sx, sy, 86, 86, C.yellow, 9); for (let i = 0; i < 8; i++) { const q = i * TAU / 8 + t; L(`M${sx + cos(q) * 110},${sy + sin(q) * 110} L${sx + cos(q) * 140},${sy + sin(q) * 140}`, 9); } }
    if (day > .45) { const b = Math.PI * (1.05 + (day - .45) * 1.2), mx = 540 + cos(b) * 470, my = 760 + sin(b) * 560; E(mx, my, 70, 70, C.cream, 9); E(mx + 30, my - 18, 56, 56, C.night, 0); for (let i = 0; i < 6; i++) star(120 + rnd(i) * 840, 220 + rnd(i + 5) * 300, 12, C.cream, 0); }
    // sea + horizon (it's a travel stream)
    ctx.fillStyle = C.skyD; ctx.fillRect(0, 1060, W, 900); h.waves(0, 1100, W, 520, t, 'rgba(255,249,236,.4)'); L('M-10,1060 H1100', 10);
    P('M-20,1520 C200,1440 520,1460 760,1500 C900,1520 1000,1500 1100,1470 V1960 H-20Z', C.creamD, 10); dots(0, 1460, W, 500, 24, C.creamDD, (u, v) => v * 1.1 - .2);
    // the phone with his face
    const rise = outBack((t + .22) / .42, 1.4), py = 660 + (1 - rise) * 900;
    ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.beginPath(); ctx.roundRect(300, py - 400, 500, 830, 80); ctx.fill();
    phone(540, py, 470, 780, -2 + sin(t * 2) * 1, () => {
      ctx.fillStyle = C.yellow; ctx.fillRect(-260, -420, 520, 840); h.rays(0, 60, C.yellowD, 16, t * .3);
      photo('speed', 0, 400, 500, 0, { shadow: false });
      ctx.fillStyle = 'rgba(5,5,5,.5)'; ctx.fillRect(-235, 300, 470, 90);
      for (let i = 0; i < 4; i++) { const u = ((t * .8 + i / 4) % 1); at(170 + sin(u * 9 + i) * 14, 280 - u * 380, .5 + u * .4, 0, () => P('M0,24 C-44,-4 -26,-38 0,-14 C26,-38 44,-4 0,24Z', C.red, 6)); }
      // the timer: 00:00:00 -> 12:00:00
      const sec = 12 * 3600 * ease((t - tw + .05) / (lv - tw + .55));
      R(-200, 312, 400, 66, 14, C.ink, 0); text(h.hms(Math.min(43200, sec)), 0, 347, 52, sec >= 43199 ? C.yellow : '#FFF9EC', { font: 'Body', weight: 800 });
    });
    h.liveTag(330, py - 330, t, 1, -6);
    // SPONSORED slaps on the corner on "sponsored"
    if (t > sp - .04) { const k = h.pop(t, sp - .04, .24, 2.6); at(700, py - 150, k, 9, () => { R(-190, -46, 380, 92, 12, C.red, 9); R(-176, -34, 352, 68, 8, null, 4, '#FFF9EC'); text('SPONSORED', 0, 4, 52, '#FFF9EC'); }); }
    if (t > tw - .05 && t < lv + .2) { const k = h.pop(t, tw - .05, .3, 2.2); h.burst(860, py + 300, 130, '12 H', k, 10, C.yellow, 64); }
  });
};

// 02 | "And gave him no script."   the script goes into the shredder
SH.s02 = (t, d) => {
  const h = SH._, gv = h.c('s02', 'gave', .14 * d), no = h.c('s02', 'no', .37 * d), sc = h.c('s02', 'script', .54 * d);
  fillBg(C.red); h.rays(540, 520, C.redD, 20, -t * .15); dots(0, 0, W, 1300, 30, C.redDD, (u, v) => Math.hypot(u - .5, v - .4) * 1.4 - .25);
  ctx.fillStyle = C.brown; ctx.fillRect(0, 1260, W, 700); dots(0, 1260, W, 700, 26, C.brownD, (u, v) => v * 1.1 - .1); L('M-10,1260 H1100', 10);
  // the binder: drops in on "gave", fed in from "no"
  const drop = (1 - outBack((t - gv + .2) / .35, 1.5)) * -900, eat = ease((t - no) / (d - no)) * 520, sx = 540, slot = 820;
  const shake = t > no ? sin(t * 70) * 4 : 0;
  ctx.save(); const cp = new Path2D(); cp.rect(0, 0, W, slot); ctx.clip(cp);
  at(sx + shake, 520 + drop + eat, 1, -2, () => { R(-210, -260, 420, 540, 18, '#FFF9EC', 10); R(-210, -260, 60, 540, 14, C.sky, 9); for (let i = 0; i < 7; i++) E(-180, -220 + i * 76, 12, 12, C.ink, 0);
    text('SCRIPT', 30, -150, 74, C.ink); for (let i = 0; i < 6; i++) R(-110, -60 + i * 52, 260 - rnd(i) * 90, 16, 8, C.creamDD, 0); R(-110, 250, 250, 12, 6, C.creamDD, 0); });
  ctx.restore();
  // the shredder
  R(250, slot - 10, 580, 230, 30, C.grey, 11); R(250, slot - 10, 580, 50, 22, C.ink, 9); R(330, slot + 2, 420, 14, 7, '#000', 0);
  E(760, slot + 110, 26, 26, t > no ? ((t * 8) % 1 < .5 ? C.red : C.redD) : C.creamDD, 7); R(300, slot + 80, 260, 40, 12, C.ink, 0);
  for (let i = 0; i < 5; i++) L(`M${300 + i * 56},${slot + 160} v40`, 7);
  // strips out the bottom
  if (t > no + .05) for (let i = 0; i < 11; i++) { const len = Math.min(520, (t - no - .05) * 900 - rnd(i) * 60); if (len <= 0) continue; const x = 320 + i * 40, fl = sin(t * 9 + i) * 10;
    P(`M${x},${slot + 220} q${fl},${len * .5} ${fl * 2},${len} l22,0 q${-fl},${-len * .5} ${-fl * 2 + 0},${-len}Z`, '#FFF9EC', 5); }
  if (t > sc - .03) { const k = h.pop(t, sc - .03, .25, 2.6); h.burst(820, 380, 160, 'SHRED', k, 12, C.yellow, 62); }
};

// 03 | "April 2026."   tear-off calendar
SH.s03 = (t, d) => {
  const h = SH._, ap = h.c('s03', 'april', .04 * d), yr = h.c('s03', 'year', .25 * d);
  fillBg(C.cream); for (let i = 0; i < 12; i++) R(i * 96 - 10, 0, 48, 1300, 0, C.creamD, 0);
  ctx.fillStyle = C.brown; ctx.fillRect(0, 1300, W, 700); dots(0, 1300, W, 700, 26, C.brownD, (u, v) => v); L('M-10,1300 H1100', 10);
  // window with a palm: where this is going
  at(230, 760, 1, 0, () => { const w = R(-150, -260, 300, 440, 14, C.sky, 10); clip(w, () => { E(80, -160, 60, 60, C.yellow, 7); ctx.fillStyle = C.skyD; ctx.fillRect(-160, 40, 320, 200); h.waves(-160, 80, 320, 120, t); h.palm(-40, 190, .55, sin(t * 2)); }); L('M0,-260 V180 M-150,-40 H150', 9); R(-176, 176, 352, 30, 8, C.brown, 8); });
  // the calendar: pages flutter off until APRIL
  const months = ['JAN', 'FEB', 'MAR', 'APRIL'], k = Math.min(3, Math.floor(clamp(t / (ap + .25)) * 3.999)), cx = 690, cy = 680;
  at(cx, cy, 1, 1.5, () => {
    ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.fillRect(-250, -320, 520, 700);
    R(-260, -340, 520, 690, 18, '#FFF9EC', 10); R(-260, -340, 520, 150, 18, C.red, 10); for (const x of [-150, 0, 150]) R(x - 12, -372, 24, 64, 12, C.grey, 7);
    text(months[k], 0, -262, k === 3 ? 104 : 90, '#FFF9EC');
    if (k === 3 && t > yr - .05) { const q = h.pop(t, yr - .05, .3, 2.4); at(0, 30, q, -3, () => text('2026', 0, 0, 190, C.ink)); }
    else if (k < 3) text('20??', 0, 30, 150, C.creamDD);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) R(-215 + c * 62, 170 + r * 62, 46, 46, 6, (k === 3 && r === 0 && c === 2) ? C.yellow : C.creamD, 4);
  });
  // torn pages flying away
  for (let i = 0; i < 3; i++) { const t0 = (i + 1) * (ap + .25) / 4 - .02, u = (t - t0) / .55; if (u < 0 || u > 1) continue; at(cx + u * 520 + i * 30, cy - 200 + u * u * 700, 1 - u * .3, u * 70 + i * 10, () => { R(-250, -180, 500, 360, 10, '#FFF9EC', 8); text(months[i], 0, -60, 90, C.creamDD); }); }
};

// 04 | "They make IShowSpeed their official travel partner,"   a luggage tag with his photo swings onto a suitcase
SH.s04 = (t, d) => {
  const h = SH._, spd = h.c('s04', 'speed', .18 * d), of = h.c('s04', 'official', .59 * d), tr = h.c('s04', 'travel', .7 * d), pa = h.c('s04', 'partner', .87 * d);
  fillBg(C.sky); dots(0, 0, W, 1200, 30, C.skyL, (u, v) => v * 1.2 - .1); h.cloud(860 - t * 20, 330, .7); h.cloud(160 + t * 12, 560, .5);
  // airport floor
  ctx.fillStyle = C.creamD; ctx.fillRect(0, 1500, W, 500); for (let i = 0; i < 8; i++) L(`M${i * 160 - 40},1500 L${i * 200 - 300},1960`, 5, C.creamDD); L('M-10,1500 H1100', 10);
  // suitcase
  at(560, 1720, 1, 0, () => { h.shadow(0, 10, 360, 26); const b = R(-340, -560, 680, 560, 40, C.red, 11); clip(b, () => { dots(-340, -560, 680, 560, 22, C.redD, (u, v) => u * 1.1 - .2); for (const x of [-170, 170]) R(x - 14, -560, 28, 560, 0, C.redD, 0); });
    for (const x of [-170, 170]) L(`M${x},-560 V0`, 6); limb(-110, -560, 0, -700, 110, -560, 34, C.ink, 0); limb(-110, -560, 0, -690, 110, -560, 18, C.grey, 0);
    at(-220, -420, 1, -12, () => { E(0, 0, 70, 50, C.yellow, 7); text('SUN', 0, 3, 34, C.ink); }); at(230, -150, 1, 8, () => { R(-80, -40, 160, 80, 12, C.sky, 7); star(0, 0, 26, '#FFF9EC', 5, 5, .45); });
    for (const x of [-260, 260]) E(x, 18, 26, 26, C.ink, 6); });
  // the tag: swings in on his name, from the handle
  const sw = t < spd - .1 ? -1 : spd - .1, u = sw < 0 ? 0 : clamp((t - sw) / .4), ang = sw < 0 ? -80 : lerp(-80, 0, outBack(u, 1.3)) + wobble(t, sw + .4, 9, 2.5) * 14;
  at(500, -120, 1, ang * .55, () => {
    limb(0, 0, 10, 300, 0, 520, 12, C.brown, 5);
    at(0, 500, 1.22, 0, () => { ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.fillRect(-190, 26, 400, 470); P('M-200,40 L-120,0 L120,0 L200,40 L200,480 L-200,480Z', '#FFF9EC', 10); E(0, 34, 18, 18, C.sky, 7);
      card(0, 230, 300, 300, 0, { bg: C.yellow, rays: 1, shadow: false, frame: false, lw: 7 });
      if (t > tr - .05) { const k = h.pop(t, tr - .05, .22, 2.4); at(0, 418, k, 0, () => text('TRAVEL', 0, 0, 50, C.ink)); }
      if (t > pa - .05) { const k = h.pop(t, pa - .05, .22, 2.4); at(0, 460, k, 0, () => text('PARTNER', 0, 0, 40, C.redD)); }
    });
  });
  h.stamp(800, 820, 'OFFICIAL', 14, (t - of + .04) / .4, C.redD, 66);
};

// 05 | "and send him island hopping across the Caribbean."   his card hops across a drawn sea map
SH.s05 = (t, d) => {
  const h = SH._, sd = h.c('s05', 'send', .09 * d), is = h.c('s05', 'island', .23 * d), cb = h.c('s05', 'carib', .66 * d);
  fillBg(C.sky); dots(0, 0, W, H, 30, C.skyD, (u, v) => .55 - Math.abs(u - .5) * .5 + v * .2); h.waves(0, 320, W, 1300, t);
  const I = [[190, 1060, 1.0], [430, 840, .8], [690, 960, .95], [830, 700, .8]];
  // dotted route
  ctx.setLineDash([22, 22]); for (let i = 0; i < 3; i++) { const [x0, y0] = I[i], [x1, y1] = I[i + 1]; L(`M${x0},${y0 - 60} Q${(x0 + x1) / 2},${Math.min(y0, y1) - 260} ${x1},${y1 - 60}`, 8, '#FFF9EC'); } ctx.setLineDash([]);
  I.forEach(([x, y, s], i) => at(x, y, s, 0, () => { E(0, 20, 170, 66, C.skyL, 0); P('M-150,20 C-140,-40 -60,-70 0,-66 C80,-70 150,-30 150,20 C100,56 -100,56 -150,20Z', C.yellow, 9); dots(-150, -70, 300, 120, 18, C.yellowD, (u, v) => v * 1.2 - .3); h.palm(40 - i * 10, -20, .4, sin(t * 2 + i)); }));
  // compass
  at(150, 420, 1, 0, () => { E(0, 0, 80, 80, '#FFF9EC', 8); star(0, 0, 70, C.red, 6, 4, .25, t * .2); text('N', 0, -108, 40, C.ink); });
  // the hop: from "island" on, one island every ~0.33 s
  const hop = Math.max(0, (t - is) / .36), k = Math.min(3, Math.floor(hop)), u = Math.min(1, hop - k), last = hop >= 3;
  const [x0, y0] = I[k], [x1, y1] = I[Math.min(3, k + 1)], uu = last ? 0 : ease(u);
  const cx = lerp(x0, x1, uu), cy = lerp(y0, y1, uu) - 130 - (last ? 0 : sin(uu * Math.PI) * 220), enter = outBack((t - sd + .1) / .35, 1.6);
  h.shadow(cx, lerp(y0, y1, uu) + 10, 70 * (1 - sin(uu * Math.PI) * .3), 18, .3);
  card(cx, cy + (1 - enter) * 900, 200, 200, sin(t * 6) * 6 + (last ? 0 : (uu - .5) * 20), { round: 1, bg: C.yellow, border: 10, zoom: 1.35, lw: 7 });
  if (t > cb - .05) { const q = h.pop(t, cb - .05, .3, 2.2); at(520, 1420, q, -3, () => { P('M-360,-60 L360,-60 L320,0 L360,60 L-360,60 L-320,0Z', C.red, 9); text('CARIBBEAN', 0, 4, 72, '#FFF9EC'); }); }
};

// 06 | "No script. No required product placement."   the sponsor rule sheet gets struck out
SH.s06 = (t, d) => {
  const h = SH._, sc = h.c('s06', 'script', .08 * d), rq = h.c('s06', 'req', .4 * d), pl = h.c('s06', 'place', .66 * d);
  fillBg(C.navy); dots(0, 0, W, H, 30, C.night, (u, v) => Math.hypot(u - .5, v - .4) * 1.4 - .2);
  at(540, 700, 1, -2, () => {
    ctx.fillStyle = 'rgba(5,5,5,.35)'; ctx.fillRect(-350, -440, 720, 900);
    R(-360, -460, 720, 900, 26, C.brown, 10); R(-320, -400, 640, 810, 8, '#FFF9EC', 8); R(-120, -490, 240, 90, 18, C.grey, 9);
    text('SPONSOR RULES', 0, -320, 62, C.ink); L('M-280,-270 H280', 6);
    const rows = [['SCRIPT', -150, sc], ['PRODUCT', 40, pl - .25], ['PLACEMENT', 120, pl - .25]];
    rows.forEach(([s, y]) => { R(-280, y - 34, 56, 56, 8, null, 6); text(s, -190, y, 64, C.ink, { align: 'left' }); });
    // marker strikes
    const strike = (y, a, w) => { const u = clamp((t - a) / .28); if (u > 0) { L(`M-300,${y + 4} L${-300 + w * u},${y - 6}`, 22, C.red); } return u; };
    const u1 = strike(-150, sc + .02, 560), u2 = strike(40, pl - .2, 600), u3 = strike(120, pl - .02, 640);
    // the hand with the marker rides the stroke
    const [mx, my] = t < pl - .2 ? [-300 + 560 * u1, -160] : t < pl - .02 ? [-300 + 600 * u2, 30] : [-300 + 640 * u3, 110];
    if (t > sc - .1) at(mx + 20, my + 40, 1, 30, () => { R(-16, -120, 32, 120, 8, C.red, 7); R(-16, -150, 32, 34, 6, C.ink, 0); hand(0, 0, C.skin[3], 10, 1); });
  });
  h.stamp(620, 1000, 'NOT REQUIRED', -10, (t - rq + .02) / .4, C.redD, 70);
};

// 07 | "That's from Expedia's own communications boss."   press podium, a generic exec, flashbulbs
SH.s07 = (t, d) => {
  const h = SH._, fr = h.c('s07', 'frm', .09 * d), cm = h.c('s07', 'comms', .44 * d), bs = h.c('s07', 'boss', .62 * d);
  fillBg(C.redD); for (let i = 0; i < 12; i++) { const x = i * 96; P(`M${x},0 C${x + 30},400 ${x - 20},800 ${x + 10},1300 L${x + 96},1300 C${x + 70},800 ${x + 110},400 ${x + 96},0Z`, i % 2 ? C.red : C.redD, 0); L(`M${x},0 C${x + 30},400 ${x - 20},800 ${x + 10},1300`, 5, C.redDD); }
  R(-20, -10, 1120, 150, 0, C.redDD, 10); for (let i = 0; i < 9; i++) E(60 + i * 120, 140, 60, 40, C.redDD, 8);
  ctx.fillStyle = C.navy; ctx.fillRect(0, 1260, W, 700); dots(0, 1260, W, 700, 26, C.night, (u, v) => v); L('M-10,1260 H1100', 10);
  // the exec: our own generic person
  person({ x: 540, y: 690, s: 1.05, legs: false, skin: C.skin[3], hair: 'side', hairCol: C.brownD, top: C.navy, topD: C.night, look: [0, .05], mouth: Math.floor(t * 6) % 3 ? 'smile' : 'open', brow: .3, blink: h.blinkAt(t, .6, 1.9), tilt: sin(t * 1.6) * 3,
    print: () => { P('M-44,-10 L0,70 L44,-10Z', '#FFF9EC', 6); P('M-12,10 L12,10 L8,120 L0,136 L-8,120Z', C.red, 5); },
    armL: [-150, 330, 20, 'none'], armR: [200, 180 + bump(t, bs, .4) * -120, 40, 'open'] });
  // podium + mics
  for (const [x, r] of [[-70, -14], [0, 0], [70, 14]]) at(540 + x, 1000, 1, r, () => { L('M0,0 V-140', 12); R(-22, -190, 44, 60, 18, C.grey, 7); R(-30, -140, 60, 40, 8, [C.sky, C.yellow, C.red][Math.abs(x) / 70], 6); });
  P('M300,960 L780,960 L740,1320 L340,1320Z', C.brown, 10); clip(new Path2D('M300,960 L780,960 L740,1320 L340,1320Z'), () => dots(300, 960, 480, 360, 22, C.brownD, (u, v) => u));
  if (t > cm - .05) { const k = h.pop(t, cm - .05, .3, 2.2); at(540, 1012, k, 0, () => { R(-230, -46, 460, 92, 10, C.yellow, 8); text('COMMUNICATIONS', 0, 4, 46, C.ink); }); }
  if (t > bs - .05) { const k = h.pop(t, bs - .05, .28, 2.6); h.burst(830, 420, 120, 'BOSS', k, 12, '#FFF9EC', 50, C.red); }
  // flashbulbs on the words
  for (const [a, x, y] of [[fr, 180, 520], [fr + .35, 900, 700], [cm, 140, 860], [bs + .1, 950, 960], [d - .5, 260, 380]]) { const u = (t - a) / .2; if (u > 0 && u < 1) { ctx.save(); ctx.globalAlpha = 1 - u; star(x, y, 90 + u * 80, '#FFF9EC', 0, 8, .3); ctx.restore(); } }
};

// 08 | "Sounds insane, right?"   the insane-o-meter pins; small ghost goes wide-eyed
SH.s08 = (t, d) => {
  const h = SH._, ins = h.c('s08', 'insane', .27 * d), rt = h.c('s08', 'right', .78 * d);
  fillBg(C.yellow); h.rays(540, 640, C.yellowD, 22, t * .2); dots(0, 1100, W, 820, 28, C.red, (u, v) => v * 1.05 - .2);
  // the gauge
  at(540, 760, 1, 0, () => {
    ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.arc(14, 20, 400, Math.PI, 0); ctx.fill();
    P('M-400,0 A400,400 0 0 1 400,0 Z', '#FFF9EC', 11);
    const seg = [[C.sky, 0], [C.skyL, 1], [C.yellow, 2], [C.yellowD, 3], [C.red, 4], [C.redD, 5]];
    for (const [c, i] of seg) { const a0 = Math.PI + i * Math.PI / 6, a1 = a0 + Math.PI / 6; const p = new Path2D(); p.arc(0, 0, 360, a0, a1); p.arc(0, 0, 250, a1, a0, true); p.closePath(); paint(p, c, 6); }
    text('SANE', -250, 60, 40, C.ink); text('INSANE', 240, 60, 40, C.redD);
    const v = t < ins ? .12 + sin(t * 9) * .03 : lerp(.12, 1.02, outBack((t - ins) / .3, 2.4)) + (t > ins + .3 ? sin(t * 60) * .02 : 0), a = Math.PI + clamp(v, 0, 1.05) * Math.PI;
    L(`M0,0 L${cos(a) * 330},${sin(a) * 330}`, 26); L(`M0,0 L${cos(a) * 330},${sin(a) * 330}`, 12, C.red); E(0, 0, 40, 40, C.ink, 0); E(0, 0, 18, 18, C.grey, 0);
    R(-330, 40, 660, 100, 16, C.ink, 0); text('INSANE-O-METER', 0, 92, 58, C.yellow);
  });
  if (t > ins + .2) { const k = h.pop(t, ins + .2, .25, 2.6); h.burst(880, 420, 120, '!!!', k, 10, C.red, 76, '#FFF9EC'); }
  if (t > rt - .05) { const k = h.pop(t, rt - .05, .25, 2.4); at(800, 1300, k, -6, () => { P('M-140,-60 H140 V40 H20 L-20,90 L-20,40 H-140Z', '#FFF9EC', 8); text('RIGHT?', 0, -10, 60, C.ink); }); }
  mascot('insane', 236, 1690, 1, 0);
};

// 09 | "You hire a man who's famous for chaos,"   HIRED poster with his photo; the office around it blows up on "chaos"
SH.s09 = (t, d) => {
  const h = SH._, hi = h.c('s09', 'hire', .14 * d), fa = h.c('s09', 'famous', .56 * d), ch = h.c('s09', 'chaos', .81 * d), boom = t > ch;
  const u = clamp((t - ch) / .5);
  fillBg(boom ? C.red : C.cream); if (boom) h.rays(540, 640, C.redD, 20, t * .6); else for (let i = 0; i < 12; i++) R(i * 96 - 10, 0, 48, 1300, 0, C.creamD, 0);
  ctx.fillStyle = C.brown; ctx.fillRect(0, 1280, W, 700); dots(0, 1280, W, 700, 26, C.brownD, (a, b) => b); L('M-10,1280 H1100', 10);
  // office stuff: desk, chair, papers, plant, clock: still, then flying
  const fly = (x, y, vx, vy, spin, fn) => { const q = boom ? (t - ch) : 0; at(x + vx * q, y + vy * q + 900 * q * q, 1, spin * q, fn); };
  fly(220, 1200, -700, -1400, -300, () => { R(-150, -20, 300, 40, 8, C.brown, 8); L('M-120,20 V160 M120,20 V160', 14); });
  fly(860, 1150, 800, -1500, 400, () => { R(-70, -140, 140, 160, 30, C.sky, 8); R(-80, 20, 160, 30, 10, C.skyD, 7); L('M0,50 V140 M-60,150 H60', 10); });
  fly(160, 420, -500, -700, -200, () => { E(0, 0, 70, 70, '#FFF9EC', 8); L('M0,0 V-46 M0,0 L30,10', 7); });
  fly(920, 380, 600, -900, 300, () => { R(-60, -40, 120, 80, 6, C.yellow, 7); });
  for (let i = 0; i < 8; i++) fly(300 + i * 70, 1240, (rnd(i) - .5) * 1800, -1200 - rnd(i + 3) * 1200, (rnd(i + 5) - .5) * 900, () => R(-40, -50, 80, 100, 4, '#FFF9EC', 6));
  // the poster
  const pin = h.pop(t, hi - .2, .32, 1.8), shake = boom ? wobble(t, ch, 30, 4) * 10 : 0;
  at(540, 700 + (1 - pin) * -1100, 1, -2 + shake, () => {
    ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.fillRect(-300, -400, 620, 820);
    R(-310, -420, 620, 820, 14, '#FFF9EC', 10); R(-310, -420, 620, 150, 14, C.ink, 10); text('NOW HIRING', 0, -344, 72, C.yellow);
    card(0, 40, 460, 460, 0, { bg: boom ? C.yellow : C.sky, rays: boom, shadow: false, frame: false, lw: 8 });
    E(0, -410, 20, 20, C.red, 6);
  });
  h.stamp(640, 960, 'HIRED', -12, (t - hi - .15) / .4, C.red, 90);
  if (t > fa - .05) for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t; h.sparkle(540 + cos(a) * 380, 700 + sin(a) * 470, 40, t, i); }
  if (boom) { for (let i = 0; i < 6; i++) h.bolt(540 + cos(i * 1.05 + .3) * (300 + u * 180), 700 + sin(i * 1.05 + .3) * (380 + u * 200), .9 * eOut(u), i * 60 + 20); const k = h.pop(t, ch, .22, 3); h.burst(780, 340, 170, 'CHAOS', k, 10, C.yellow, 66); }
};

// 10 | "and you just... let him go?"   race gate: the latch drops, his card shoots away
SH.s10 = (t, d) => {
  const h = SH._, ju = h.c('s10', 'just', .24 * d), le = h.c('s10', 'let', .44 * d), go = h.c('s10', 'go', .6 * d);
  fillBg(C.sky); dots(0, 0, W, 700, 30, C.skyL, (u, v) => v * 1.3 - .2); h.cloud(800, 300, .7);
  P('M-20,700 L300,600 L520,680 L760,580 L1100,690 V760 H-20Z', C.skyD, 9);
  ctx.fillStyle = C.yellowD; ctx.fillRect(0, 740, W, 1300); L('M-10,740 H1100', 9);
  // the track runs to the horizon
  P('M430,740 L650,740 L1300,1960 L-220,1960Z', C.brown, 10); dots(0, 740, W, 1220, 24, C.brownD, (u, v) => v * .9 - .1);
  for (const q of [-1, 1]) L(`M${540 + q * 30},740 L${540 + q * 300},1960`, 8, '#FFF9EC');
  const gone = t > go - .1, run = clamp((t - go + .1) / .7);
  // his card: behind the gate, then off into the distance
  const cs = gone ? lerp(1, .12, eOut(run)) : 1 + sin(t * 9) * .02, cy = gone ? lerp(900, 700, eOut(run)) : 900;
  if (run < 1) card(540 + (gone ? sin(t * 30) * 10 * (1 - run) : 0), cy, 360 * cs, 360 * cs, gone ? sin(t * 20) * 8 : -3, { round: 1, bg: C.yellow, border: 12 * cs, zoom: 1.3, lw: Math.max(3, 8 * cs) });
  if (gone) { h.speed(0, 300, W, 9, t, '#FFF9EC', 8); for (let i = 0; i < 5; i++) { const q = clamp(run * 1.4 - i * .1); if (q > 0 && q < 1) E(540 + (i - 2) * 90 * (1 + q), 1080 - q * 60, 80 * (1 - q * .5), 54 * (1 - q * .5), C.creamD, 6); } }
  // the gate: two red bars that swing open on "let"
  const op = clamp((t - le) / .28), sw = outBack(op, 1.6) * 80;
  R(150, 520, 40, 760, 8, C.grey, 8); R(890, 520, 40, 760, 8, C.grey, 8); R(130, 470, 820, 70, 14, C.red, 9); text('START', 540, 508, 56, '#FFF9EC');
  for (const q of [-1, 1]) at(540 + q * 360, 1000, 1, q * -sw, () => { for (let i = 0; i < 3; i++) R(q < 0 ? 0 : -360, -180 + i * 120, 360, 40, 14, i % 2 ? '#FFF9EC' : C.red, 8); });
  if (t > ju - .1 && t < le) { const k = h.pop(t, ju - .1, .2, 2); at(540, 1250, k, 0, () => { E(0, 0, 54, 54, C.yellow, 8); L('M-24,0 H24', 10); }); }
  if (t > go - .05) { const k = h.pop(t, go - .05, .26, 2.6); h.burst(800, 360, 120, 'GO!', k, 10, C.yellow, 72); }
};

// 11 | "Well. They also built a war room. That's their word."   dark war room; ghost peeks in and whispers
SH.s11 = (t, d) => {
  const h = SH._, th = h.c('s11', 'they', .22 * d), wr = h.c('s11', 'war', .49 * d), tw = h.c('s11', 'their', .82 * d);
  const lit = t > wr - .05, flick = lit && t < wr + .35 ? ((t * 22) % 1 < .5 ? 0 : 1) : lit ? 1 : 0;
  h.cam(540, 760, 1 + .05 * ease(t / d), () => {
    fillBg(C.night); dots(0, 0, W, H, 30, '#06141F', (u, v) => .9 - Math.hypot(u - .5, v - .45) * 1.2);
    // monitor wall
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = 170 + c * 250, y = 430 + r * 180; R(x - 112, y - 82, 224, 164, 10, C.ink, 8); if (lit || (r + c) % 2) tile(x, y, 200, 142, r * 4 + c, 0, { lw: 4, bare: 1, bg: C.skyD, tint: lit ? null : 'rgba(5,20,35,.45)' }); }
    // red alarm lamp, rotating beam
    const ra = t * 4; ctx.save(); ctx.globalAlpha = .16; ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(540, 150); ctx.arc(540, 150, 1400, ra, ra + .5); ctx.fill(); ctx.restore();
    R(500, 110, 80, 50, 12, C.grey, 7); E(540, 150, 44, 34, C.red, 8);
    // stencil sign, lights up on "war"
    at(540, 830, 1, 0, () => { R(-330, -70, 660, 140, 14, C.ink, 9, flick ? C.yellow : C.grey); ctx.save(); if (flick) { ctx.shadowColor = C.yellow; ctx.shadowBlur = 40; } text('WAR ROOM', 0, 6, 104, flick ? C.yellow : '#273746', { sp: 8 }); ctx.restore(); });
    // map table under a lamp cone
    ctx.save(); ctx.globalAlpha = .22; ctx.fillStyle = '#FFF3C4'; ctx.beginPath(); ctx.moveTo(540, 920); ctx.lineTo(180, 1300); ctx.lineTo(900, 1300); ctx.fill(); ctx.restore();
    P('M150,1260 L930,1260 L1040,1520 L40,1520Z', C.skyD, 10); clip(new Path2D('M150,1260 L930,1260 L1040,1520 L40,1520Z'), () => { h.waves(0, 1290, W, 220, t, 'rgba(255,249,236,.35)', 70); for (const [x, y] of [[400, 1360], [640, 1420], [780, 1320]]) E(x, y, 70, 26, C.yellowD, 6); });
    R(40, 1520, 1000, 70, 0, C.brown, 10);
    for (const [x, y, c] of [[420, 1350, C.red], [660, 1410, C.yellow], [790, 1310, C.red]]) at(x, y - 20 + sin(t * 3 + x) * 4, 1, 0, () => { L('M0,30 V-20', 6); P('M0,-20 L40,-8 L0,4Z', c, 5); });
  });
  if (t > tw - .05) { const k = h.pop(t, tw - .05, .3, 2.2); at(780, 640, k, 8, () => { R(-200, -60, 400, 120, 12, '#FFF9EC', 9); text('THEIR WORD', 0, 6, 54, C.ink); P('M-180,-80 l30,0 -10,34 -24,0z M-136,-80 l30,0 -10,34 -24,0z', C.red, 5); }); }
  mascot('well', 236, 1690, 1, 0);
};

// 12 | "People watching the stream, picking out the safest moments to post on social."
SH.s12 = (t, d) => {
  const h = SH._, st = h.c('s12', 'stream', .22 * d), pk = h.c('s12', 'pick', .33 * d), sf = h.c('s12', 'safe', .46 * d), ps = h.c('s12', 'post', .68 * d), so = h.c('s12', 'social', .77 * d);
  fillBg(C.navy); dots(0, 0, W, H, 30, C.night, (u, v) => .8 - v * .6);
  // the big screen: the stream itself
  at(540, 520, 1, 0, () => { R(-380, -200, 760, 400, 20, C.ink, 10); clip(R(-360, -180, 720, 360, 12, C.yellow, 0), () => { h.rays(0, 40, C.yellowD, 16, t * .4); card(-60, 30, 300, 300, -3 + sin(t * 4) * 3, { bg: C.sky, zoom: 1.2, lw: 6, frame: false, shadow: false }); for (let i = 0; i < 5; i++) { const u = (t * .7 + i / 5) % 1; at(220 + sin(u * 8 + i) * 20, 160 - u * 330, .5 + u * .3, 0, () => P('M0,24 C-44,-4 -26,-38 0,-14 C26,-38 44,-4 0,24Z', C.red, 6)); } });
    h.liveTag(-280, -150, t, .8, -4); R(220, -184, 130, 50, 10, C.ink, 0); text(SH._.hms(3600 * 5 + t * 600), 285, -158, 30, '#FFF9EC', { font: 'Body', weight: 800 }); });
  // the belt of moments, right to left
  const by = 910; R(-20, by + 70, 1120, 54, 26, C.ink, 9); for (let i = 0; i < 14; i++) E(((i * 90 - t * 300) % 1260 + 1260) % 1260 - 80, by + 97, 14, 14, C.grey, 0);
  const pick = 3, grabT = sf - .1;
  for (let i = 0; i < 8; i++) { let x = 1180 - ((t * 300 + i * 190) % 1520); const k = i; if (k === pick) continue; tile(x, by, 150, 120, k + 2, (rnd(i) - .5) * 8, { lw: 5, bare: 1 });
    if (t > pk && rnd(i + 11) > .45) { at(x + 50, by - 50, 1, 0, () => { E(0, 0, 26, 26, C.red, 6); L('M-10,-10 L10,10 M10,-10 L-10,10', 6, '#FFF9EC'); }); } }
  // the picked tile: on the belt, grabbed by the claw, then off into the phone on "post"
  const fixedX = 540; let tx, ty, ts = 1, tr = 0;
  if (t < grabT) { tx = lerp(1100, fixedX, ease(t / grabT)); ty = by; }
  else if (t < ps) { tx = fixedX; ty = by - 220 * ease((t - grabT) / .35); }
  else { const u = ease((t - ps) / .45); tx = lerp(fixedX, 830, u); ty = lerp(by - 220, 1430, u); ts = lerp(1, .55, u); tr = u * 380; }
  // claw
  const clawY = t < pk ? -200 : t < grabT ? lerp(300, by - 120, ease((t - pk) / (grabT - pk))) : t < ps ? ty - 120 : lerp(ty - 120, 140, ease((t - ps) / .3));
  L(`M${fixedX},700 V${clawY}`, 10, C.grey); at(fixedX, clawY, 1, 0, () => { R(-50, -20, 100, 40, 10, C.grey, 7); for (const q of [-1, 1]) L(`M${q * 40},10 q${q * 30},40 ${q * 6},80`, 12); });
  if (t < ps + .45) tile(tx, ty, 150 * ts, 120 * ts, pick + 2, tr, { lw: 5, bare: 1 });
  if (t > sf) { const k = h.pop(t, sf, .24, 2.6); if (t < ps + .1) at(tx + 70, ty - 60, k, 10, () => { R(-70, -32, 140, 64, 14, C.yellow, 7); text('SAFE', 0, 4, 40, C.ink); }); }
  // the crew, backs to us, headsets on
  h.crew(220, 1330, .85, { hair: 'curls', skin: C.skin[2], top: C.red, topD: C.redD, look: [.2, -.9], tilt: sin(t * 2) * 3 });
  h.crew(560, 1380, .85, { hair: 'bun', skin: C.skin[3], top: C.sky, topD: C.skyD, look: [0, -.9], tilt: sin(t * 2 + 1) * 3 });
  // the phone that posts it
  at(860, 1430, 1, 6, () => { R(-120, -200, 240, 400, 30, C.ink, 9); clip(R(-104, -184, 208, 368, 20, '#FFF9EC', 0), () => { if (t > ps + .4) { tile(0, -30, 190, 240, pick + 2, 0, { lw: 4, bare: 1 }); R(-90, 120, 180, 20, 10, C.creamD, 0); } });
    if (t > so - .05) { const k = h.pop(t, so - .05, .3, 2.4); at(80, -200, k, 10, () => { R(-90, -36, 180, 72, 14, C.red, 7); text('POST', 0, 4, 44, '#FFF9EC'); }); for (let i = 0; i < 3; i++) { const u = clamp((t - so - i * .15) / .8); if (u > 0 && u < 1) at(-40 + i * 40, 120 - u * 300, .6, 0, () => P('M0,24 C-44,-4 -26,-38 0,-14 C26,-38 44,-4 0,24Z', C.red, 6)); } } });
};

// 13 | "So why let him run wild?"   big ghost detective; his card ricochets round the frame
SH.s13 = (t, d) => {
  const h = SH._, wy = h.c('s13', 'why', .13 * d), wl = h.c('s13', 'wild', .57 * d);
  h.cam(540, 900, 1 + .04 * t / d, () => {
    fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .45) * 1.6) * 1.05);
    E(540, 900, 480, 480, C.yellow, 12); clip(new Path2D('M60,900 a480,480 0 1 0 960,0 a480,480 0 1 0 -960,0'), () => dots(40, 700, 1000, 700, 28, C.yellowD, (u, v) => v * 1.25 - .2));
    // the card bounces round the top of the frame, faster from "wild"
    const sp = t < wl ? 1 : 1 + (t - wl) * 2.5, q = t * sp * 1.9, tri = v => 1 - Math.abs((v % 2 + 2) % 2 - 1) * 2;
    const cx = 540 + tri(q * .9 + .3) * 360, cy = 520 + tri(q * 1.3) * 260;
    for (let i = 1; i < 4; i++) { const p = q - i * .06, x = 540 + tri(p * .9 + .3) * 360, y = 520 + tri(p * 1.3) * 260; ctx.save(); ctx.globalAlpha = .25 / i; E(x, y, 110, 110, '#FFF9EC', 0); ctx.restore(); }
    card(cx, cy, 220, 220, sin(t * 11) * 14, { round: 1, bg: C.red, border: 10, zoom: 1.35, lw: 7 });
    mascot('why', 430, 1590, 1, 0, { shadow: false });
    if (t > wl) { const k = h.pop(t, wl, .26, 2.6); h.burst(860, 1180, 110, 'WILD', k, 12, C.red, 50, '#FFF9EC'); }
  });
};

// 14 | "Because the stream isn't the ad."   a river of film; THE AD sign swings round to point elsewhere
SH.s14 = (t, d) => {
  const h = SH._, st = h.c('s14', 'stream', .24 * d), is = h.c('s14', 'isnt', .43 * d), ad = h.c('s14', 'ad', .66 * d);
  fillBg(C.skyL); dots(0, 0, W, 700, 30, '#FFF9EC', (u, v) => .7 - v);
  P('M-20,600 C200,560 400,620 600,590 C800,560 950,600 1100,580 V1960 H-20Z', C.yellowD, 9); dots(0, 580, W, 1400, 26, C.brown, (u, v) => .5 - v * .3, .5);
  // the film river: a long strip snaking across, frames scrolling
  const path = 'M-100,700 C300,640 700,980 1180,860', rr = new Path2D(path);
  ctx.lineCap = 'butt'; for (const [w, c] of [[300, C.ink], [270, '#2B2B2B']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(rr); }
  ctx.setLineDash([24, 26]); ctx.lineDashOffset = -t * 160; ctx.lineWidth = 18; ctx.strokeStyle = '#FFF9EC'; ctx.save(); ctx.translate(0, -112); ctx.stroke(rr); ctx.restore(); ctx.save(); ctx.translate(0, 112); ctx.stroke(rr); ctx.restore(); ctx.setLineDash([]);
  const bz = (a, b, c, e, v) => (1 - v) ** 3 * a + 3 * (1 - v) ** 2 * v * b + 3 * (1 - v) * v * v * c + v ** 3 * e;
  for (let i = 0; i < 7; i++) { const v = ((i / 6 + t * .08) % 1.1) - .05, x = bz(-100, 300, 700, 1180, v), y = bz(700, 640, 980, 860, v); tile(x, y, 170, 140, i, (bz(700, 640, 980, 860, v + .01) - y) * 1.5, { lw: 5, bare: 1 }); }
  if (t > st - .05) { const k = h.pop(t, st - .05, .28, 2.2); at(280, 470, k, -4, () => { R(-150, -44, 300, 88, 12, C.ink, 0); text('STREAM', 0, 4, 58, '#FFF9EC'); }); }
  // signpost
  const spin = t < is - .05 ? 0 : outBack((t - is + .05) / .4, 1.8);
  at(700, 1500, 1, 0, () => { R(-16, -560, 32, 600, 6, C.brown, 8); h.shadow(0, 40, 90, 16);
    at(0, -520, [lerp(1, -1, spin), 1], 0, () => { P('M-260,-60 L170,-60 L250,0 L170,60 L-260,60Z', C.red, 10); at(0, 0, [lerp(1, -1, spin) < 0 ? -1 : 1, 1], 0, () => text('THE AD', -30, 4, 66, '#FFF9EC')); });
  });
  // the pointer used to aim at the film; now it aims off-frame
  if (t > ad - .05) { const k = h.pop(t, ad - .05, .26, 2.6); h.burst(900, 1000, 110, 'NOPE', k, -10, C.yellow, 50); }
};

// 15 | "The stream is the mine."   a mine entrance, a cart rolls out
SH.s15 = (t, d) => {
  const h = SH._, st = h.c('s15', 'stream', .09 * d), mn = h.c('s15', 'mine', .6 * d);
  fillBg(C.brownD); dots(0, 0, W, H, 34, C.brown, (u, v) => .6 - Math.hypot(u - .5, v - .45));
  for (let i = 0; i < 14; i++) E(rnd(i) * W, rnd(i + 4) * 1300, 60 + rnd(i + 8) * 70, 40 + rnd(i + 2) * 40, C.brown, 7);
  // tunnel + beams
  P('M200,1300 L200,620 Q200,360 540,360 Q880,360 880,620 L880,1300Z', C.ink, 0);
  dots(200, 360, 680, 940, 26, '#1d1410', (u, v) => 1 - v * .6);
  R(150, 380, 90, 940, 10, C.brown, 10); R(840, 380, 90, 940, 10, C.brown, 10); R(110, 330, 860, 100, 12, C.brown, 10); for (const x of [190, 890]) E(x, 380, 14, 14, C.grey, 5);
  at(540, 300, 1, -2, () => { R(-230, -56, 460, 112, 10, '#FFF9EC', 9); text('THE STREAM', 0, 6, 70, C.ink); });
  // lantern
  at(260, 470, 1, sin(t * 3) * 14, () => { L('M0,0 V60', 6); R(-34, 60, 68, 90, 14, C.yellow, 7); ctx.save(); ctx.globalAlpha = .25; E(0, 105, 140, 140, C.yellow, 0); ctx.restore(); });
  // rails
  ctx.fillStyle = '#4a3020'; ctx.fillRect(0, 1300, W, 700); for (let i = 0; i < 8; i++) { const u = i / 8, y = 1300 + u * u * 700; R(380 - u * 500, y, 320 + u * 1000, 22 + u * 30, 4, C.brown, 6); }
  L('M470,1300 L120,1960 M610,1300 L960,1960', 14, C.grey);
  // cart, rolling out toward us on "mine"
  const u = ease((t - mn + .35) / .9), s = lerp(.55, 1.25, u), cy = lerp(1300, 1700, u);
  at(540 + sin(t * 18) * 3 * u, cy, s, 0, () => { for (let i = 0; i < 5; i++) E(-120 + i * 60, -230 - rnd(i) * 30, 60, 46, C.grey, 7); tile(40, -280, 150, 120, 2, 12, { lw: 5, bare: 1 }); P('M-240,-220 L240,-220 L200,0 L-200,0Z', C.red, 10); clip(new Path2D('M-240,-220 L240,-220 L200,0 L-200,0Z'), () => dots(-240, -220, 480, 220, 18, C.redD, (a, b) => b)); for (const x of [-130, 130]) E(x, 10, 44, 44, C.ink, 7); });
  if (t > mn - .05) { const k = h.pop(t, mn - .05, .26, 2.4); h.burst(830, 600, 110, 'MINE', k, 10, C.yellow, 50); }
};

// 16 | "The clips are the gold."   a gold pan; grit washes off, clip tiles glint gold
SH.s16 = (t, d) => {
  const h = SH._, cl = h.c('s16', 'clips', .11 * d), gd = h.c('s16', 'gold', .54 * d), shine = t > gd - .05;
  fillBg(C.red); h.rays(540, 700, C.redD, 20, t * .25); dots(0, 0, W, H, 30, C.redDD, (u, v) => Math.hypot(u - .5, v - .4) * 1.5 - .3);
  const sw = sin(t * 7) * (shine ? 3 : 14);
  at(540 + sw, 760, 1, sw * .3, () => {
    E(0, 20, 430, 300, 'rgba(5,5,5,.3)', 0); E(0, 0, 440, 300, C.grey, 11); E(0, -10, 370, 240, '#7B746B', 8);
    clip(new Path2D('M-370,-10 a370,240 0 1 0 740,0 a370,240 0 1 0 -740,0'), () => {
      ctx.fillStyle = C.sky; ctx.globalAlpha = .7; ctx.beginPath(); ctx.ellipse(0, -10, 370, 240, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      h.waves(-380, -200, 760, 400, t * 3, 'rgba(255,249,236,.6)', 60);
      const grit = 1 - clamp((t - cl) / (gd - cl + .2)); for (let i = 0; i < 60; i++) if (rnd(i) < grit) E((rnd(i + 1) - .5) * 680 + sin(t * 4 + i) * 10, (rnd(i + 2) - .5) * 400, 12 + rnd(i + 3) * 16, 10 + rnd(i + 4) * 12, C.grey, 4);
      [[-150, -30, 0, -8], [40, 40, 1, 6], [190, -60, 2, -4]].forEach(([x, y, k, r], i) => { const g = h.pop(t, cl + .1 + i * .12, .3, 2); at(x, y, g, r, () => { R(-80, -62, 160, 124, 16, shine ? C.yellow : C.creamDD, 9); tile(0, 0, 130, 96, k + 1, 0, { lw: 4, bare: 1, tint: shine ? 'rgba(252,220,4,.18)' : 'rgba(90,80,70,.4)' }); }); });
    });
    for (const q of [-1, 1]) hand(q * 450, 40, C.skin[1], q * 20, q, 'mitt', 1.3);
  });
  if (shine) for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + t * .6; h.sparkle(540 + cos(a) * 470, 760 + sin(a) * 340, 46, t, i); }
  if (shine) { const k = h.pop(t, gd - .05, .26, 2.6); h.burst(820, 380, 120, 'GOLD', k, 10, C.yellow, 54); }
};

// 17 | "He gets to be chaos for twelve hours."   12-hour clock, his photo at the hub, chaos orbiting
SH.s17 = (t, d) => {
  const h = SH._, ch = h.c('s17', 'chaos', .23 * d), tw = h.c('s17', 'twelve', .47 * d);
  fillBg(C.yellow); h.rays(540, 720, C.yellowD, 24, -t * .3); dots(0, 1200, W, 760, 28, C.red, (u, v) => v * 1.1 - .2);
  at(540, 720, 1, 0, () => {
    E(14, 22, 430, 430, 'rgba(5,5,5,.3)', 0); E(0, 0, 430, 430, '#FFF9EC', 12); E(0, 0, 400, 400, null, 5, C.creamDD);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - Math.PI / 2; text(String(i || 12), cos(a) * 340, sin(a) * 340 + 6, 64, i === 0 && t > tw ? C.red : C.ink); }
    const spin = t * 5 + (t > ch ? (t - ch) * 9 : 0); for (const [l, w, a] of [[300, 18, spin], [200, 26, spin / 12]]) at(0, 0, 1, a * 57.3, () => { L(`M0,30 V${-l}`, w + 12); L(`M0,30 V${-l}`, w, C.red); });
    card(0, 0, 250, 250, sin(t * 3) * 4, { round: 1, bg: C.sky, border: 10, zoom: 1.35, lw: 7, shadow: false });
  });
  if (t > ch - .05) { const items = [h.bolt, (x, y, s, r) => at(x, y, s, r, () => { L('M0,0 m-40,0 a40,40 0 1 1 40,40 a24,24 0 1 1 -10,-30', 12, C.red); }), (x, y, s, r) => star(x, y, 50 * s, C.red, 7, 5, .45, r), (x, y, s, r) => at(x, y, s, r, () => { R(-14, -70, 28, 90, 10, C.ink, 0); E(0, 50, 16, 16, C.ink, 0); })];
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 1.6, k = h.pop(t, ch - .05 + i * .04, .3, 2.2); items[i % 4](540 + cos(a) * 500, 720 + sin(a) * 500, .9 * k, a * 57 + 90); } }
  if (t > tw - .05) { const k = h.pop(t, tw - .05, .3, 2.4); at(540, 1320, k, -3, () => { R(-220, -60, 440, 120, 16, C.ink, 0); text('12 HOURS', 0, 6, 80, C.yellow); }); }
};

// 18 | "They only need the good bits."   a long grey timeline; scissors snip out three bright bits
SH.s18 = (t, d) => {
  const h = SH._, on = h.c('s18', 'only', .1 * d), gd = h.c('s18', 'good', .48 * d);
  fillBg(C.navy); dots(0, 0, W, H, 30, C.night, (u, v) => Math.abs(v - .45) * 1.6 - .1);
  const y = 760, x0 = 60, x1 = 1020, bits = [[.18, .07], [.52, .05], [.8, .08]];
  R(x0, y - 60, x1 - x0, 120, 20, C.grey, 10); for (let i = 0; i <= 12; i++) { const x = lerp(x0 + 20, x1 - 20, i / 12); L(`M${x},${y + 70} v${i % 3 ? 20 : 40}`, 6, '#FFF9EC'); if (i % 3 === 0) text(i + 'H', x, y + 150, 40, '#FFF9EC'); }
  dots(x0, y - 60, x1 - x0, 120, 18, '#4A443C', () => .6);
  bits.forEach(([u, w], i) => { const x = lerp(x0, x1, u), bw = w * (x1 - x0), cut = t > gd - .1 + i * .08, q = cut ? eOut((t - gd + .1 - i * .08) / .45) : 0;
    if (cut) R(x - bw / 2, y - 60, bw, 120, 0, C.ink, 0);
    at(x, y - q * 360 - (i % 2) * q * 80, 1 + q * .6, q * (i - 1) * 12, () => { R(-bw / 2, -60, bw, 120, 10, C.yellow, 9); if (q > .25) tile(0, 0, bw - 14, 104, i * 3 + 1, 0, { lw: 4, bare: 1 }); if (q > .4) for (let k = 0; k < 2; k++) h.sparkle((k - .5) * bw, -80, 22, t, i + k); }); });
  // scissors run along the line
  if (t > on - .1) { const u = clamp((t - on + .1) / (gd + .3 - on)), x = lerp(x0, x1, .1 + u * .75); scissors(x, y + 300, .7, -90 + 0, 10 + Math.abs(sin(t * 18)) * 18, C.red); }
  if (t > gd - .05) { const k = h.pop(t, gd - .05, .26, 2.4); h.burst(820, 330, 110, 'GOOD', k, 10, C.yellow, 52); }
};

// 19 | "Old ads said, book now."   a retro TV ad: starburst, pointing hand, BOOK NOW
SH.s19 = (t, d) => {
  const h = SH._, ol = h.c('s19', 'old', .03 * d), bk = h.c('s19', 'book', .48 * d), nw = h.c('s19', 'now', .59 * d);
  fillBg(C.creamD); for (let i = 0; i < 9; i++) { R(i * 130 - 20, 0, 60, 1300, 0, C.brown, 0); R(i * 130 + 40, 0, 20, 1300, 0, C.yellowD, 0); }
  ctx.fillStyle = C.brownD; ctx.fillRect(0, 1300, W, 700); L('M-10,1300 H1100', 10);
  const pop = h.pop(t, ol - .1, .3, 1.8);
  at(540, 800, pop, 0, () => {
    L('M-200,420 L-260,560 M200,420 L260,560', 16); R(-430, -380, 860, 800, 60, C.brown, 11); dots(-430, -380, 860, 800, 22, C.brownD, (u, v) => u * .8);
    for (const x of [-90, 90]) L(`M${x},-380 L${x * 2.6},-560`, 8); E(-234, -560, 14, 14, C.ink, 0); E(234, -560, 14, 14, C.ink, 0);
    const s = R(-370, -320, 560, 460, 70, C.cream, 9);
    clip(s, () => {
      ctx.fillStyle = C.yellowD; ctx.fillRect(-380, -330, 580, 480); h.rays(-90, -90, 'rgba(244,4,20,.35)', 14, t * 1.5);
      if (t > bk - .06) { const k = h.pop(t, bk - .06, .22, 2.8), fl = t > nw && (t * 6) % 1 < .5; at(-90, -110, k, -8, () => { star(0, 0, 230, fl ? C.red : C.yellow, 9, 13, .7, t * .5); text('BOOK', 0, -34, 84, fl ? '#FFF9EC' : C.ink); if (t > nw - .05) text('NOW!', 0, 50, 84, fl ? '#FFF9EC' : C.red); }); }
      else { text('AND NOW...', -90, -100, 60, C.ink); }
      at(80 + sin(t * 10) * 16, 70, 1, -30, () => hand(0, 0, C.skin[0], 0, -1, 'point', 1.4));
      for (let j = -330; j < 160; j += 8) { ctx.fillStyle = 'rgba(5,5,5,.07)'; ctx.fillRect(-380, j, 580, 3); }
    });
    E(300, -180, 50, 50, C.creamDD, 8); E(300, -40, 50, 50, C.creamDD, 8); for (let i = 0; i < 5; i++) L(`M260,${60 + i * 24} H340`, 6);
  });
};

// 20 | "The new one just looks like a guy having a really good vacation."   outro: big ghost on the beach, sunglasses drop on "vacation"
SH.s20 = (t, d) => {
  const h = SH._, nw = h.c('s20', 'new', .04 * d), lk = h.c('s20', 'looks', .16 * d), gy = h.c('s20', 'guy', .28 * d), rl = h.c('s20', 'really', .42 * d), vc = h.c('s20', 'vac', .58 * d), hit = t > vc;
  const push = 1 + .1 * eOut((t - vc) / .35) - .02 * ease((t - vc - .6) / 1.5);
  h.cam(560, 760, push, () => {
    fillBg(C.sky); dots(0, 0, W, 900, 30, C.skyL, (u, v) => v * 1.2 - .1);
    E(800, 760, 150, 150, C.yellow, 9); ctx.fillStyle = C.skyD; ctx.fillRect(0, 760, W, 500); h.waves(0, 800, W, 420, t, 'rgba(255,249,236,.45)'); L('M-10,760 H1100', 10);
    h.cloud(220 + t * 10, 300, .8); h.cloud(900 - t * 8, 200, .55);
    P('M-20,1180 C240,1100 600,1130 1100,1080 V1960 H-20Z', C.cream, 10); dots(0, 1080, W, 900, 24, C.creamDD, (u, v) => v * 1.1 - .2);
    h.palm(960, 1240, 1.05, sin(t * 1.5));
    // beach umbrella behind him
    at(140, 1400, 1, -8, () => { L('M0,0 V-760', 14); P('M-300,-700 Q0,-980 300,-700 Q225,-740 150,-700 Q75,-740 0,-700 Q-75,-740 -150,-700 Q-225,-740 -300,-700Z', C.red, 10); P('M-150,-700 Q-100,-900 0,-940 Q-60,-860 -75,-722Z M75,-722 Q60,-860 0,-940 Q100,-900 150,-700Z', '#FFF9EC', 0); });
    const ga = t < lk - .05 ? 0 : 1, ph = [ // phone grip (canvas units from the tail tip): raised to us on "new", tilted to look on "looks"
      lerp(330, 360, ga), lerp(-420, -560, h.go(t, nw - .1, .3)), lerp(4, -10, ga)];
    mascot('vac', 470, 1500, 1, 0, { shadow: false, front: () => {
      // sunglasses fall onto his face on "vacation" (after landing the rig draws them)
      const land = vc + .05, fall = clamp((t - (land - .32)) / .32);
      if (t >= land - .32 && t < land) sprite('sunglasses', 92, lerp(-1700, -651, eIn(fall)), 600 / 542, lerp(-40, -14, fall));
      // the phone: his vacation postcard
      at(ph[0], ph[1], 1, ph[2] + sin(t * 2) * 2, () => {
        R(-150, -250, 300, 500, 36, C.ink, 9); clip(R(-132, -232, 264, 464, 24, C.sky, 0), () => { E(70, -150, 46, 46, C.yellow, 6); ctx.fillStyle = C.skyD; ctx.fillRect(-140, 0, 280, 120); ctx.fillStyle = C.creamD; ctx.fillRect(-140, 110, 280, 140); h.palm(90, 160, .35, sin(t * 2));
          card(-20, 20, 170, 170, -4, { round: 1, bg: C.yellow, border: 8, zoom: 1.3, lw: 6, shadow: false }); });
        at(0, 90, 1, 0, () => { P('M-74,140 C-86,96 -30,86 0,102 C40,84 90,106 80,156 C90,206 50,236 0,232 C-50,236 -86,196 -74,140Z', C.ink, 9, C.cream); L('M-40,116 q-6,40 4,72 M0,112 q-6,44 2,80 M40,116 q2,40 2,64', 7, C.cream); });
      });
    } });
    if (hit) { const g = clamp((t - vc - .08) / .3); if (g > 0 && g < 1) at(560, 560, 1, 0, () => { star(0, 0, 60 + g * 40, '#FFF9EC', 6, 4, .2, g); }); }
    if (hit && t < vc + .7) { const k = h.pop(t, vc + .03, .2, 3); at(250, 520, k, -10, () => { star(0, 0, 150, C.yellow, 10, 11, .55); text('AHH', 0, 6, 70, C.ink); }); }
  });
};
// w08 | "Were they worried?"   the same gauge, relabelled
SH.w08 = (t, d) => {
  const h = SH._, ins = h.c('w08', 'worried', .27 * d), rt = 99;
  fillBg(C.yellow); h.rays(540, 640, C.yellowD, 22, t * .2); dots(0, 1100, W, 820, 28, C.red, (u, v) => v * 1.05 - .2);
  // the gauge
  at(540, 760, 1, 0, () => {
    ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.arc(14, 20, 400, Math.PI, 0); ctx.fill();
    P('M-400,0 A400,400 0 0 1 400,0 Z', '#FFF9EC', 11);
    const seg = [[C.sky, 0], [C.skyL, 1], [C.yellow, 2], [C.yellowD, 3], [C.red, 4], [C.redD, 5]];
    for (const [c, i] of seg) { const a0 = Math.PI + i * Math.PI / 6, a1 = a0 + Math.PI / 6; const p = new Path2D(); p.arc(0, 0, 360, a0, a1); p.arc(0, 0, 250, a1, a0, true); p.closePath(); paint(p, c, 6); }
    text('CHILL', -250, 60, 40, C.ink); text('PANIC', 240, 60, 40, C.redD);
    const v = t < ins ? .12 + sin(t * 9) * .03 : lerp(.12, 1.02, outBack((t - ins) / .3, 2.4)) + (t > ins + .3 ? sin(t * 60) * .02 : 0), a = Math.PI + clamp(v, 0, 1.05) * Math.PI;
    L(`M0,0 L${cos(a) * 330},${sin(a) * 330}`, 26); L(`M0,0 L${cos(a) * 330},${sin(a) * 330}`, 12, C.red); E(0, 0, 40, 40, C.ink, 0); E(0, 0, 18, 18, C.grey, 0);
    R(-330, 40, 660, 100, 16, C.ink, 0); text('WORRY-O-METER', 0, 92, 58, C.yellow);
  });
  if (t > ins + .2) { const k = h.pop(t, ins + .2, .25, 2.6); h.burst(880, 420, 120, '!!!', k, 10, C.red, 76, '#FFF9EC'); }
  if (t > rt - .05) { const k = h.pop(t, rt - .05, .25, 2.4); at(800, 1300, k, -6, () => { P('M-140,-60 H140 V40 H20 L-20,90 L-20,40 H-140Z', '#FFF9EC', 8); text('RIGHT?', 0, -10, 60, C.ink); }); }
  mascot('insane', 236, 1690, 1, 0);
};


// ===================== new scenes for the "well-mannered" script (2026-12-24) =====================
// The award is our own joke prop (Nudge's voice says so in the next line); it never claims a real prize.
(() => {
  const h = SH._;
  h.award = (x, y, s, r, plate) => at(x, y, s, r, () => {
    ctx.fillStyle = 'rgba(5,5,5,.26)'; ctx.beginPath(); ctx.roundRect(-300, -380, 640, 840, 26); ctx.fill();
    R(-320, -410, 640, 840, 26, C.yellowD, 11); R(-288, -378, 576, 776, 14, C.yellow, 7);
    for (const [cx, cy] of [[-304, -394], [304, -394], [-304, 414], [304, 414]]) star(cx, cy, 44, C.yellow, 7, 8, .72);
    R(-256, -346, 512, 712, 8, '#FFF9EC', 8);
    card(0, -92, 440, 440, 0, { bg: C.sky, rays: 1, shadow: false, frame: false, lw: 8 });
    if (plate > 0) at(0, 246, plate, 0, () => { R(-236, -84, 472, 168, 12, C.ink, 8); text('BEST', 0, -32, 62, C.yellow); text('MANNERS', 0, 38, 82, '#FFF9EC'); });
  });
  h.rosette = (x, y, s) => at(x, y, s, 0, () => { P('M-50,40 L-86,200 L-36,168 L-4,214 L8,50Z', C.redD, 8); P('M50,40 L86,200 L36,168 L4,214 L-8,50Z', C.red, 8); star(0, 0, 104, C.red, 9, 14, .84); E(0, 0, 62, 62, '#FFF9EC', 7); text('1st', 0, 4, 50, C.ink); });
  h.teacup = (x, y, s, t) => at(x, y, s, 0, () => {
    for (const q of [-1, 1]) L(`M${q * 26},-116 q${14 + sin(t * 1.6 + q) * 8},-34 0,-62 q-14,-28 0,-56`, 7, 'rgba(255,249,236,.75)');
    E(0, 40, 150, 26, '#FFF9EC', 8); limb(92, -60, 170, -66, 96, 0, 18, '#FFF9EC', 7); P('M-104,-90 H104 C104,10 60,40 0,40 C-60,40 -104,10 -104,-90Z', '#FFF9EC', 9); E(0, -90, 104, 20, C.brown, 8); L('M-84,-40 q84,40 168,0', 7, C.sky);
  });
})();

// n01 | "IShowSpeed. The most well-mannered streamer on earth."   Nudge, in a top hat, presents the award
SH.n01 = (t, d) => {
  const h = SH._, w = h.c('n01', 'well', .4 * d); fillBg(C.red);
  h.award(690, 640, 1, 1.5, h.go(t, w - .06, .32));
  h.rosette(960, 330, .95);
  h.teacup(700, 1200, .95, t);
  mascot('host', 200, 1310, .86, 0);
};
// n02 | "Okay, nobody said that."   closer: NOPE lands on the plate, Nudge shrugs
SH.n02 = (t, d) => {
  const h = SH._, no = h.c('n02', 'nobody', .35 * d); fillBg(C.yellow);
  h.award(680, 650, 1.08, -2, 1);
  if (t > no - .05) { const u = eOut((t - no + .05) / .22); ctx.save(); ctx.globalAlpha = clamp(u * 3); at(690, 925, lerp(1.25, 1, u), -8, () => { R(-300, -112, 600, 224, 22, '#FFF9EC', 20, C.red); R(-272, -86, 544, 172, 12, null, 8, C.red); text('NOPE', 0, 10, 180, C.red); }); ctx.restore(); }
  mascot('oops', 170, 1330, .86, 0);
};
// n03 | 'But Expedia did say they picked him for his "extreme curiosity" about other cultures.'   a globe, a lens, the real quote
SH.n03 = (t, d) => {
  const h = SH._, ex = h.c('n03', 'extreme', .55 * d), cu = h.c('n03', 'cult', .85 * d); fillBg(C.sky);
  // the globe on its stand
  P('M420,1010 L660,1010 L720,1080 L360,1080Z', C.brown, 10); R(520, 950, 40, 70, 6, C.brownD, 8);
  L('M250,360 A400,400 0 1 0 830,360', 26, C.ink); L('M250,360 A400,400 0 1 0 830,360', 12, C.yellowD);
  const g = E(540, 620, 330, 330, C.skyD, 11), off = (t * 26) % 760;
  clip(g, () => {
    dots(200, 280, 680, 680, 24, '#1A6FA8', (u, v) => u * 1.1 - .3);
    for (const k of [-1, 0, 1]) at(540 - off + k * 760, 620, 1, 0, () => { P('M-250,-190 C-150,-280 -20,-230 -40,-140 C-60,-70 -150,-80 -140,10 C-130,90 -220,60 -260,-30Z', C.yellow, 8); P('M40,-80 C130,-150 260,-110 250,0 C240,110 170,210 110,160 C60,110 0,20 40,-80Z', '#2E8E5A', 8); P('M-130,130 C-60,100 0,150 -30,220 C-60,280 -160,230 -130,130Z', C.orange, 8); P('M300,-230 C360,-250 420,-200 380,-150 C340,-120 280,-170 300,-230Z', C.red, 8); });
  });
  // his photo as a pin on the globe, with the lens beside it
  at(540, 560, 1, 0, () => { P('M-60,120 L60,120 L0,250Z', C.red, 9); card(0, 0, 290, 290, 0, { round: 1, bg: C.yellow, border: 16, frameCol: C.red, zoom: 1.3, lw: 8, shadow: false }); });
  const m = h.go(t, .1, 1.6), mx = lerp(850, 800, m), my = lerp(420, 470, m);
  at(mx, my, 1, 32, () => { R(-22, 118, 44, 230, 18, C.brown, 9); E(0, 0, 128, 128, 'rgba(191,230,254,.42)', 26); E(0, 0, 128, 128, null, 11, C.yellow); L('M-66,-50 q20,-34 56,-40', 12, '#FFF9EC'); });
  // the clipping with the two words Expedia used
  if (t > ex - .4) { const u = h.go(t, ex - .4, .4); ctx.save(); ctx.globalAlpha = u; at(540, 1120 + (1 - u) * 30, 1, -2, () => {
    ctx.fillStyle = 'rgba(5,5,5,.26)'; ctx.fillRect(-396, -108, 810, 260); P('M-410,-120 L-300,-128 L-120,-118 L90,-130 L280,-119 L408,-126 L402,20 L410,134 L230,126 L20,138 L-200,127 L-404,136 L-398,10Z', '#FFF9EC', 9);
    text('WHY THEY PICKED HIM', 0, -72, 40, C.grey); const q = clamp((t - ex) / .7); if (q > 0) { ctx.fillStyle = C.yellow; ctx.fillRect(-376, -22, 752 * ease(q), 116); }
    text('\u201CEXTREME CURIOSITY\u201D', 0, 38, 62, C.ink); }); ctx.restore(); }
};
// n04 | "This guy."   just his face, big
SH.n04 = (t, d) => {
  const h = SH._; fillBg(C.red); h.rays(540, 700, C.redD, 20, 0);
  for (const [x, y, s, r] of [[130, 420, 1.2, -24], [950, 380, 1.3, 20], [120, 900, 1, -40], [965, 860, 1.05, 36]]) h.bolt(x, y, s, r);
  photo('speed', 540, 1230, 840, 0, { shadow: false });
};
// n19 | "That was the ad."   the vacation clip, close; the AD label lands on it
SH.n19 = (t, d) => {
  const h = SH._, ad = h.c('n19', 'ad', .4 * d); fillBg(C.sky);
  phone(600, 690, 520, 860, 3, () => {
    ctx.fillStyle = C.sky; ctx.fillRect(-280, -450, 560, 900); E(150, -290, 84, 84, C.yellow, 8); h.cloud(-120, -310, .5);
    ctx.fillStyle = C.skyD; ctx.fillRect(-280, 60, 560, 200); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) L(`M${-270 + i * 130 + (j % 2) * 60 + sin(t * 1.2 + j) * 8},${100 + j * 50} q18,-14 36,0 q18,14 36,0`, 6, 'rgba(255,249,236,.6)');
    ctx.fillStyle = C.creamD; ctx.fillRect(-280, 230, 560, 300); L('M-280,230 H280', 7); h.palm(180, 330, .72, sin(t * 1.2));
    card(-50, 60, 330, 330, -3, { round: 1, bg: C.yellow, border: 14, zoom: 1.3, lw: 8, shadow: false });
    R(-220, 330, 440, 26, 13, 'rgba(5,5,5,.35)', 0); R(-220, 330, 150 + 60 * t, 26, 13, C.red, 0);
  });
  if (t > ad - .05) { const u = eOut((t - ad + .05) / .24); ctx.save(); ctx.globalAlpha = clamp(u * 3); at(800, 330, lerp(1.25, 1, u), 9, () => { ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.fillRect(-138, -88, 300, 200); R(-150, -100, 300, 200, 22, C.yellow, 13); R(-128, -78, 256, 156, 12, null, 6); text('AD', 0, 10, 168, C.ink); }); ctx.restore(); }
  mascot('smug', 170, 1330, .9, 0);
};
