// Short 1 "Why IShowSpeed is everywhere you look": every shot as SH.sNN(t, d).
//   t = seconds into the shot, d = shot length. Needs draw.js + scenes.js loaded first (and ctx set).
//   Each function draws the full scene INCLUDING the mascot at the right depth, through one hook:
//     mascot(key, x, y, scale, rot, opts)   tail tip at x,y
//   Replace window.mascot to feed lip-synced rig frames; by default it draws the still ghost PNG for that key.
//   Captions, source label and finish() are NOT drawn here: see ../shots.json for text and anchors.
//   Beats inside a shot are fractions of d, or SH.cue[sNN] = {name: seconds} overrides them.
const SH = { cue: {} };
window.mascot = window.mascot || ((key, x, y, s, r, o) => ghost(key, x, y, s, r, o));
(() => {
  const GREEN = '#2E8E5A', GREEND = '#1C6640';
  const h = SH._ = { GREEN, GREEND };
  h.pop = (t, t0, dur = .26, k = 2) => t <= t0 ? .0001 : Math.max(.0001, outBack((t - t0) / dur, k));
  h.go = (t, t0, dur = .3) => ease((t - t0) / dur);
  h.at0 = (id, name, dflt) => (SH.cue[id] && SH.cue[id][name] !== undefined) ? SH.cue[id][name] : dflt;
  h.blinkAt = (t, ...ts) => ts.some(b => t >= b && t < b + .12) ? 1 : 0;
  h.shadow = (x, y, rx, ry, a = .35) => { ctx.fillStyle = `rgba(5,5,5,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); };
  h.rays = (x, y, col, n = 18, a0 = 0) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 2400, a, a + TAU / n / 2); ctx.fill(); } };
  h.cam = (cx, cy, s, fn) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
  h.kid = o => person({ skin: C.skin[4], hair: 'curls', hairCol: C.ink, top: C.yellow, topD: C.yellowD, hood: true, pants: C.skyD, ...o });
  h.bags = () => { for (const q of [-1, 1]) { L(`M${q * 42 - 24},-80 q24,20 48,0`, 7, '#7A3B4A'); L(`M${q * 42 - 16},-68 q16,12 32,0`, 5, '#7A3B4A'); L(`M${q * 42 + q * 22},-128 l${-q * 9},5 M${q * 42 + q * 20},-112 l${-q * 9},-2`, 3, C.red); } };
  h.clipper = o => person({ skin: C.skin[3], hair: 'beanie', hairCol: C.redD, top: C.navy, topD: C.night, hood: true, pants: C.grey, ...o, headgear: () => { h.bags(); if (o.headgear) o.headgear(); } });
  h.suit = o => person({ top: '#2A4A6E', topD: C.night, pants: C.navy, shoes: C.ink, ...o, print: () => { P('M-46,-10 L0,170 L46,-10Z', '#FFF9EC', 6); P('M-14,24 h28 l-6,22 l14,92 l-22,26 l-22,-26 l14,-92z', o.tie || C.red, 6); L('M-60,-8 L-4,176 V300 M60,-8 L4,176', 7); E(0, 214, 6, 6, C.ink, 0); E(0, 254, 6, 6, C.ink, 0); } });
  h.strip = (x, y, n, tw, k0, rot = 0, o = {}) => at(x, y, 1, rot, () => { const w = n * (tw + 16) + 16, H_ = tw + 74; R(-w / 2, -H_ / 2, w, H_, 4, '#1B1714', 7);
    for (let i = 0; i < n; i++) if (!(o.skip && o.skip.includes(i))) tile(-w / 2 + 16 + tw / 2 + i * (tw + 16), 0, tw, tw, Array.isArray(k0) ? k0[i] : k0 + i, 0, { lw: 5, bare: 1 });
    for (let u = -w / 2 + 16; u < w / 2 - 20; u += 36) for (const q of [-1, 1]) R(u, q * (H_ / 2 - 17) - 7, 18, 14, 3, C.paper, 0); });
  h.can = (x, y, s, col = C.sky, r = 0) => at(x, y, s, r, () => { R(-38, -124, 76, 124, 12, col, 8); P('M-38,-90 h76 v46 h-76z', '#FFF9EC', 6); E(0, -124, 32, 8, '#E9EEF2', 6); });
  h.zig = (x, y, len, r, k = 1) => at(x, y, k, r, () => P(`M-9,0 L0,${-len} L9,0Z`, C.ink, 0));
  h.legsRun = (ph, col, shoe) => { for (const q of [1, -1]) { const a = sin(ph + (q > 0 ? 0 : Math.PI)), b = cos(ph + (q > 0 ? 0 : Math.PI)), fx = q * 30 + a * 140, fy = 452 - Math.max(0, b) * 110; limb(q * 48, 258, q * 48 + a * 60 + 40, 350, fx, fy, 54, col, 8); at(fx, fy, 1, a * -22, () => P('M-34,2 q-2,44 4,46 l74,0 q10,-34 -26,-38 l-8,-14z', shoe, 8)); } };
})();

// 01 | "You never searched for IShowSpeed."
SH.s01 = (t, d) => {
  const h = SH._, a = h.at0('s01', 'type', .3 * d), b = h.at0('s01', 'zero', .8 * d), name = 'IShowSpeed';
  h.cam(510, 700, 1 + .035 * t / d, () => {
    SC.bedroom(t);
    [[700, 1310], [752, 1256]].forEach(([x, y], i) => { const u = (t * .5 + i * .5) % 1; ctx.save(); ctx.globalAlpha = 1 - u; text(i ? 'Z' : 'z', 300 + u * 40 + i * 30, 1330 - u * 90 - i * 30, 60 + i * 20, C.cream, { lw: 14 }); ctx.restore(); });
    at(500, 270, 1, -2 + sin(t * 1.7) * .6, () => {
      R(-420, -74, 840, 236, 40, C.paper, 10); R(-392, -48, 784, 104, 52, '#FFFFFF', 8); E(-334, -4, 23, 23, null, 9); L('M-317,14 l20,20', 11);
      const n = Math.round(clamp((t - a) / Math.max(.2, (b - a) * .85)) * name.length), s = name.slice(0, n);
      let w = 0; if (n) w = text(s, -268, 6, 62, C.ink, { align: 'left', font: 'Body', weight: 800 });
      if (t < b && (n && n < name.length || (t * 2.4) % 1 < .6)) R(-262 + w, -32, 8, 62, 0, C.ink, 0);
      text('times you searched this:', -372, 110, 42, C.grey, { align: 'left', font: 'Body', weight: 800 });
      at(268, 110, .72 + .28 * h.pop(t, b, .24, 3), 3, () => { R(-46, -40, 92, 80, 16, t >= b ? C.red : C.creamDD, 7); text('0', 0, 4, 66, '#FFF9EC'); });
    });
  });
};

// 02 | "So why do you know his face?"
SH.s02 = (t, d) => {
  const h = SH._, jump = h.pop(t, 0, .34, 2.4);
  const T = tile; tile = (x, y, ...a) => { if (y < 1300) T(x, y, ...a); };   // the loose clips on the floor would hide behind his head
  try { h.cam(520, 700, 1.16 - .16 * jump, () => SC.feed(t)); } finally { tile = T; }
  const k = outBack(t / .42, 1.6), back = sin(t * 2.2) * 1.5;
  for (const [x, y, l, r] of [[545, 1330, 60, -44], [628, 1292, 66, -16], [724, 1286, 66, 10], [812, 1316, 60, 38]]) h.zig(x, y, l, r, h.pop(t, .3, .2) * (1 + .12 * sin(t * 14)));
  at(690, 1740 + (1 - k) * 420, 1.62, -4 - (1 - k) * 8 + back, () => { // the kid from behind, jolted
    const bd = P('M-64,-10 C-170,14 -196,70 -204,240 L204,240 C196,70 170,14 64,-10Z', C.yellow, 8); clip(bd, () => dots(0, 0, 210, 250, 12, C.yellowD, u => u * 1.3 - .3)); paint(bd, null, 8);
    const hd = P('M-88,-6 C-104,86 104,86 88,-6 C60,-34 -60,-34 -88,-6Z', C.yellowD, 8); L('M-60,14 Q0,50 60,14', 5);
    for (const q of [-1, 1]) E(q * 112, -112, 24, 30, C.skin[4], 8);
    const fl = 1 + .1 * Math.exp(-t * 4) * sin(t * 30), hc = [[-78, -120, 44], [-84, -186, 48], [-34, -240, 52], [34, -240, 52], [84, -186, 48], [78, -120, 44], [-46, -70, 42], [0, -58, 44], [46, -70, 42]];
    for (const [a, b, r] of hc) E(a * fl, b * fl, r + 5, r + 5, C.cream, 0); for (const [a, b, r] of hc) E(a * fl, b * fl, r, r, C.ink, 0);
    R(-90, -220, 180, 160, 60, C.ink, 0); L('M-70,-190 q20,-24 44,-6 M20,-222 q26,-10 40,14 M-56,-124 q18,-20 38,-2 M38,-140 q20,-14 34,6 M-14,-172 q16,-14 30,2 M-8,-100 q18,-16 34,0', 6, '#5a5147');
  });
  mascot('feed', 236, 1690 + (1 - outBack((t - .25) / .35)) * 620, 1, 0);
};

// 03 | "His Shanghai stream ran more than five and a half hours."
SH.s03 = (t, d) => {
  const h = SH._, u = clamp(t / d), five = h.at0('s03', 'five', .58 * d), dx = -t * 12;
  fillBg(C.navy); dots(0, 0, W, 900, 28, C.night, (a, v) => 1 - v * 1.2);
  E(850, 330 - u * 20, 120, 120, C.yellow, 9);
  for (let i = 0; i < 24; i++) if (Math.hypot(rnd(i) * W - 850, rnd(i + 40) * 380 - 160) > 150) star(rnd(i) * W, 160 + rnd(i + 40) * 380, 6 + 5 * Math.abs(sin(t * 3 + i)), C.cream, 0);
  const win = (x, y, w, hh, n) => { for (let j = 0; j * 34 < hh - 30; j++) for (let i = 0; i * 26 < w - 24; i++) if (rnd(n * 31 + j * 7 + i) > .45) R(x + 14 + i * 26, y + 20 + j * 34, 12, 18, 0, rnd(j + i * 3 + n + (rnd(i * j + n) > .85 ? Math.floor(t * 2) : 0)) > .3 ? C.yellow : C.sky, 0); };
  at(dx, 0, 1, 0, () => {
    [[-30, 560, 130], [90, 640, 90], [400, 590, 110], [900, 600, 120], [1000, 520, 130], [500, 680, 130], [640, 640, 90]].forEach(([x, y, w], n) => { const bl = R(x, y, w, 420, 0, C.skyD, 8); clip(bl, () => dots(x, y, w, 330, 15, C.night, (a, v) => a * .7 - .1)); paint(bl, null, 8); win(x, y, w, 300, n); });
    L('M270,330 V420', 16); L('M232,900 L262,430 M308,900 L278,430 M270,420 V900', 22); L('M270,330 V420', 7, C.red); L('M232,900 L262,430 M308,900 L278,430 M270,420 V900', 9, C.creamDD);
    E(270, 760, 70, 70, C.red, 9); E(270, 560, 50, 50, C.red, 9); E(270, 430, 24, 24, C.red, 7); for (const [y, r] of [[760, 62], [560, 43]]) L(`M${270 - r},${y} H${270 + r}`, 7, C.yellow);
    P('M712,900 L730,420 L800,380 L826,900Z', '#0E3A63', 9); P('M744,450 l42,-18 l3,52 l-48,0z', C.yellow, 7); win(728, 500, 90, 330, 9);
    P('M590,900 C560,700 640,600 600,470 Q640,440 668,476 C700,600 640,720 680,900Z', C.sky, 9); L('M584,820 q50,-30 90,-10 M588,720 q40,-34 70,-20 M610,630 q30,-24 60,-10 M612,550 q24,-20 56,-10', 6);
  });
  R(-20, 880, 1120, 1100, 0, '#0E3A63', 9); dots(0, 880, W, 1040, 28, C.night, (a, v) => v * .9 + .05);
  const road = P('M470,884 C840,940 900,1010 560,1080 C120,1170 80,1330 330,1470 C520,1580 560,1700 470,1960 L1180,1960 C1120,1560 640,1420 620,1300 C600,1200 1000,1150 990,1010 C980,900 760,890 560,884Z', C.red, 12);
  clip(road, () => dots(0, 880, W, 1060, 26, C.redDD, a => a * .8 - .1)); paint(road, null, 12);
  ctx.save(); ctx.setLineDash([90, 60]); ctx.lineDashOffset = t * 520; ctx.lineCap = 'butt'; ctx.lineWidth = 14; ctx.strokeStyle = C.yellow; ctx.stroke(new Path2D('M516,886 C900,930 960,1010 760,1080 C330,1190 270,1300 500,1420 C740,1550 800,1700 800,1950')); ctx.restore();
  const sign = (x, y, s, n, t0) => at(x, y, [s, s * h.pop(t, t0, .22)], 0, () => { h.shadow(0, 0, 60, 10, .4); L('M0,0 V-120', 20); L('M0,0 V-120', 8, C.creamDD); at(0, -160, 1, n % 2 ? -4 : 4, () => { R(-88, -52, 176, 104, 14, C.paper, 9); text(n + ' h', 0, 5, 74, C.ink); }); });
  sign(452, 946, .5, 1, .1 * d); sign(912, 1010, .66, 2, .26 * d);
  const ph = t * 13, X = 640, Y = 1470 - Math.abs(sin(ph)) * 22, S = .8, wv = sin(ph) * 40;
  h.shadow(X + 20, 1866, 230 - Math.abs(sin(ph)) * 40, 26);
  at(X, Y, S, 6, () => { h.legsRun(ph, C.ink, '#FFF9EC'); limb(160, -30, 210, -100, 262, -170, 12, C.grey, 7); });
  streamer({ x: X, y: Y, s: S, rot: 6, legs: false, mouth: u > .55 ? 'open' : 'yell', tilt: 6 + sin(ph) * 3, look: [.7, -.4], brow: .6, armL: [-186 + wv, 150 - wv, -30], armR: [166, -10, 50] });
  at(X + 226, Y - 152, .9, 14, () => { R(-44, -78, 88, 150, 14, C.ink, 7, C.cream); E(0, 0, 16, 16, C.red, 5); });
  for (let i = 0; i < 3; i++) { const v = (t * 1.8 + i / 3) % 1; if (u > .25) at(X - 130 - v * 130, Y - 150 + v * v * 120 - i * 16, .85 * (1 - v * .4), -50, () => P('M0,-30 C20,0 22,22 0,24 C-22,22 -20,0 0,-30Z', C.sky, 7)); }
  at(236, 1430, h.pop(t, five, .3, 2.4), -4 + sin(t * 9) * 1.2, () => { L('M0,60 V300', 22); L('M0,60 V300', 9, C.creamDD); R(-150, -92, 300, 184, 20, C.paper, 11); text('5 h', 0, 8, 140, C.red); });
  const sec = Math.round(20394 * ease(t / (d * .82))), f = n => String(n).padStart(2, '0');
  at(280, 256, 1, -2, () => { R(-216, -56, 476, 112, 26, C.ink, 8, C.cream); R(-200, -40, 154, 80, 16, (t * 1.6) % 1 < .7 ? C.red : C.redD, 0); text('LIVE', -123, 3, 52, '#FFF9EC'); text(`${Math.floor(sec / 3600)}:${f(Math.floor(sec / 60) % 60)}:${f(sec % 60)}`, 104, 3, 62, C.yellow, { font: 'Body', weight: 800 }); });
};

// 04 | "You didn't sit through that. You didn't have to."
SH.s04 = (t, d) => {
  const h = SH._, rip = h.at0('s04', 'rip', .62 * d), S_ = '#FFF9EC';
  const seat = (x, y, s, o = {}) => at(x, y, s, 0, () => {
    const b = P('M-150,300 C-168,40 -150,-40 0,-44 C150,-40 168,40 150,300Z', C.red, 10); clip(b, () => dots(-150, -40, 310, 340, 18, C.redDD, (u, v) => u * .8 + v * .4 - .3)); paint(b, null, 10); L('M-104,270 C-116,60 -104,10 0,6 C104,10 116,60 104,270', 6, C.redD);
    if (o.mid) o.mid(); P('M-160,320 C-160,250 160,250 160,320 L156,400 L-156,400Z', C.red, 10); if (o.front) o.front(); for (const q of [-1, 1]) R(q * 172 - 26, 200, 52, 210, 18, C.brown, 9); });
  const web = (x, y, r, a0, a1, g = 1) => { r *= g; if (r < 8) return; const n = 4; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); L(`M${x},${y} L${x + cos(a) * r},${y + sin(a) * r}`, 4, S_); } for (let k = 1; k < 5; k++) { let p = ''; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), q = r * k / 5, am = lerp(a0, a1, (i - .5) / n); p += i ? `Q${x + cos(am) * q * .86},${y + sin(am) * q * .86} ${x + cos(a) * q},${y + sin(a) * q}` : `M${x + cos(a) * q},${y + sin(a) * q}`; } L(p, 3.5, S_); } };
  const popcorn = (x, y, s, r) => at(x, y, s, r, () => { for (let i = 0; i < 9; i++) E(-56 + (i % 5) * 28, -72 - (i > 4 ? 24 : 0) + (i % 2) * 8 + (i > 4 ? 0 : 6), 21, 19, i % 3 ? S_ : C.yellow, 6); const p = P('M-76,-62 H76 L56,84 H-56Z', S_, 9); clip(p, () => { for (let i = -2; i < 3; i++) P(`M${i * 46 - 12},-62 h24 l-4,150 h-16z`, C.red, 0); }); P('M-76,-62 H76 L56,84 H-56Z', null, 9); });
  fillBg('#2B0508'); dots(0, 0, W, 1000, 30, C.redDD, (u, v) => .25 + v * .6);
  for (const x of [-10, 930]) { P(`M${x},0 h170 q-24,480 0,960 h-170 q24,-480 0,-960z`, C.redDD, 9); L(`M${x + 58},0 q-20,480 0,960 M${x + 114},0 q-20,480 0,960`, 7, '#3d0205'); }
  ctx.fillStyle = `rgba(255,243,196,${.18 + .05 * sin(t * 23) * sin(t * 7)})`; ctx.beginPath(); ctx.moveTo(500, 300); ctx.lineTo(580, 300); ctx.lineTo(1500, -60); ctx.lineTo(-420, -60); ctx.fill();
  R(430, 250, 220, 110, 10, C.brown, 9); E(540, 304, 34, 34, '#FFF6D6', 8);
  const hr = Math.min(5, 1 + Math.floor(t / (d * .1)));
  at(800, 450, 1 + .12 * Math.exp(-((t % (d * .1)) * 14)) * (hr < 5 ? 1 : 0), 3, () => { R(-140, -56, 280, 112, 14, C.ink, 9, C.yellow); text('HOUR ' + hr, 0, 5, 58, C.yellow); });
  R(-20, 930, 1120, 1020, 0, '#3d0a0e', 9);
  const y = 640, g = ease(t / (d * .45)), chew = Math.max(0, sin(t * 16)) * 14;
  seat(200, y, .98, { mid: () => mascot('cinema', 34, 396, 1, sin(t * 1.4) * 2, { shadow: false }), front: () => popcorn(6, 268, 1.05, -4) });
  seat(886, y, .98, { mid: () => at(0, 130, 1, 7 + sin(t * 2) * 2, () => { // the one who never left
      R(-14, -20, 28, 200, 8, S_, 7); for (const w of [18, 7]) for (let i = 0; i < 3; i++) L(`M-76,${60 + i * 38} Q0,${30 + i * 38} 76,${60 + i * 38}`, w, w > 9 ? C.ink : S_);
      P(`M-54,-62 L-52,${-18 + chew} Q0,${-2 + chew} 52,${-18 + chew} L54,-62Z`, S_, 9);
      P('M-86,-120 C-92,-220 92,-220 86,-120 C84,-86 62,-74 56,-62 L52,-42 H-52 L-56,-62 C-62,-74 -84,-86 -86,-120Z', S_, 9);
      for (const q of [-1, 1]) R(q * 40 - 34, -148, 68, 50, 10, q < 0 ? C.red : C.sky, 8); L('M-8,-128 h16', 8); P('M-10,-76 L0,-92 L10,-76Z', C.ink, 0); L('M-24,-58 V-42 M-8,-58 V-42 M8,-58 V-42 M24,-58 V-42', 5); L(`M-24,${-36 + chew} v12 M-8,${-34 + chew} v14 M8,${-34 + chew} v14 M24,${-36 + chew} v12`, 5); }), front: () => popcorn(-10, 262, 1.05, 6) });
  for (let i = 0; i < 2; i++) { const v = (t * 1.3 + i * .5) % 1; E(886 + 40 * i - 20 + v * 30, 826 - v * 130 + v * v * 60, 14, 12, i ? S_ : C.yellow, 5); }
  seat(543, y, .98, { front: () => { web(-146, -10, 200, 0, Math.PI / 2, g); web(146, 300, 160, Math.PI, Math.PI * 1.5, g);
    at(6, 130, 1, -5, () => { R(-112, -78, 224, 156, 8, C.paper, 8); text('RESERVED', 0, -34, 32, C.ink); text('YOU', 0, 30, 84, C.red); });
    const sy = 150 + 70 * ease((t - d * .3) / .6) + sin(t * 3) * 6; if (t > d * .25) { L(`M122,-30 V${sy}`, 4, S_); at(122, sy, .72, sin(t * 6) * 8, () => { for (const [w, c] of [[13, C.cream], [5, C.ink]]) L('M20,-6 l22,-18 M22,4 l26,2 M-20,-6 l-22,-18 M-22,4 l-26,2 M14,14 l18,16 M-14,14 l-18,16', w, c); E(0, 0, 25, 23, C.ink, 4, C.cream); E(-8, -2, 5, 6, S_, 0); E(8, -2, 5, 6, S_, 0); }); } } });
  for (const x of [30, 540, 1050]) at(x, 1330, 1.45, 0, () => { const b = P('M-160,460 C-178,40 -160,-40 0,-44 C160,-40 178,40 160,460Z', C.redD, 9); clip(b, () => dots(-160, -44, 330, 460, 17, C.redDD, (u, v) => v * 1.3 - .1)); paint(b, null, 9); L('M-112,440 C-124,60 -110,12 0,8 C110,12 124,60 112,440', 5, C.redDD); });
  web(70, 1290, 300, .15, 1.45, g); web(1010, 1294, 230, Math.PI - 1.45, Math.PI - .15, g);
  // your ticket, no longer needed
  const r = ease((t - rip) / .28), in_ = h.pop(t, .12, .28), fall = Math.max(0, t - rip - .3), shake = t < rip ? sin(t * 40) * (t > rip - .3 ? 3 : 0) : 0;
  const half = q => at(540 + q * r * 74, 1540 + fall * fall * 260, 1.45 * in_, 4 + shake + q * r * 17, () => { const j = 'L4,-40 L-12,-24 L8,-6 L-10,12 L8,30 L-4,52';
    const p = P(q < 0 ? `M-150,-50 L4,-60 ${j} L-140,64Z` : `M4,-60 ${j} L150,44 L138,-74Z`, C.yellow, r > 0 ? 9 : 0); clip(p, () => { L('M108,-90 L120,80', 5); text('ADMIT YOU', -16, 4, 36, C.ink); }); });
  if (r <= 0) at(540, 1540, 1.45 * in_, 4 + shake, () => P('M-150,-50 L138,-74 L150,44 L-140,64Z', C.yellow, 18)); half(-1); half(1);
};

// 05 | "Somebody else did."
SH.s05 = (t, d) => {
  const h = SH._;
  h.cam(540, 800, 1 + .05 * ease(t / d), () => { SC.who(t); mascot('who', 480, 1476 + (1 - outBack(t / .3, 1.4)) * 300, 1, 0, { shadow: false }); });
  at(0, (1 - outBack((t - .1) / .35)) * 260, 1, 0, () => SC.whoFront(t));
};

// 06 | "They cut out a few seconds, the loudest few, and posted it."
SH.s06 = (t, d) => {
  const h = SH._, loud = h.at0('s06', 'loud', .42 * d), post = h.at0('s06', 'post', .78 * d), S_ = '#FFF9EC';
  fillBg(C.night); dots(0, 0, W, 1100, 28, C.skyD, (u, v) => 1.05 + .06 * sin(t * 9) - Math.hypot(u - .5, v - .42) * 1.9);
  L('M-10,214 Q540,280 1100,200', 7, C.creamDD); [[90, 230, 2, -4], [250, 246, 5, 3], [900, 226, 1, 4]].forEach(([x, y, k, r]) => at(x, y, 1, r + sin(t * 2 + x) * 2, () => { R(-56, 0, 112, 330, 0, '#1B1714', 6, '#3b352e'); for (let i = 0; i < 3; i++) tile(0, 62 + i * 104, 84, 90, k + i, 0, { lw: 4, bare: 1 }); R(-14, -18, 28, 40, 4, C.yellow, 6); }));
  at(972, 660, 1, 0, () => { R(-80, -46, 160, 92, 12, C.ink, 8, C.grey); text((t * 2) % 1 < .6 ? '3:14' : '3 14', 0, 4, 58, C.red, { font: 'Body', weight: 800 }); });
  h.can(92, 1000, 1.1, C.sky); h.can(186, 1000, 1.1, C.yellow); h.can(138, 862, 1.1, C.red, sin(t * 7) * 1.5); h.can(980, 1000, 1.1, C.yellow);
  const sn = Math.abs(sin((t - loud) * 9)), cutting = t > loud - .35 && t < loud + .5, up = t > post ? Math.pow((t - post) / .4, 2) * 1300 : 0;
  h.clipper({ x: 540, y: 610 + sin(t * 3) * 3, s: 1.5, legs: false, look: [sin(t * 2.2) * .35, up ? -.9 : .75], wide: 1.12 + (t > loud ? .1 : 0), mouth: t > loud ? 'smirk' : 'flat', brow: .8, tilt: -3 + sin(t * 2) * 1.5, blink: h.blinkAt(t, .5, 1.9), armL: [-176, 176, 60, 'none'], armR: [176, 176, 60, 'none'] });
  R(-20, 1000, 1120, 960, 0, C.brown, 10); dots(0, 1000, W, 900, 28, C.brownD, (u, v) => v * 1.1 + .1);
  h.strip(540 - 192 * 2 * (1 - ease(t / (loud * .9))) * .5, 876, 5, 176, [4, 7, 0, 4, 7], 0, { skip: t > loud - .2 ? [2] : [] });
  if (t > loud - .2) { const k = h.pop(t, loud - .2, .26, 2.6), sh = t < post ? sin(t * 45) * 4 : 0;
    if (up) for (const q of [-90, 0, 90]) L(`M${540 + q},${1000 - up * .3} V${900 - up * .8}`, 14, C.yellow);
    at(540 + sh, 862 - up, k, up ? 0 : sin(t * 30) * 1.5, () => { let p = ''; const w = 1 + .05 * sin(t * 26); for (let i = 0; i < 28; i++) { const a = i * TAU / 28, r = (i % 2 ? 170 : 214) * w; p += (i ? 'L' : 'M') + cos(a) * r + ',' + sin(a) * r * .96; } P(p + 'Z', C.yellow, 9); tile(0, 0, 240, 250, 0, -3, { lw: 9, bare: 1 }); }); }
  hand(210, 906, C.skin[3], -20, -1, 'mitt', 1.9);
  scissors(790, 966, .7, -12 - (cutting ? 14 : 0), cutting ? 4 + 22 * sn : 14, C.red); hand(820, 1052, C.skin[3], 10, 1, 'mitt', 1.7);
  at(540, 1500, 1, 0, () => { R(-478, -236, 956, 476, 26, C.ink, 10, C.cream); for (let i = 0; i < 22; i++) L(`M${-430 + i * 41},-150 v${i % 5 ? 14 : 26}`, 4, C.grey);
    R(-450, -110, 900, 320, 12, '#12304C', 0); const z = h.pop(t, loud, .24); if (t > loud) at(32, 50, [z, 1], 0, () => R(-118, -172, 236, 344, 14, C.redD, 9, C.yellow));
    for (let i = 0; i < 44; i++) { const l = i >= 18 && i <= 28, H_ = (l ? 80 + 56 * rnd(i) : 8 + 22 * rnd(i)) * (1 + .16 * sin(t * 18 + i * 1.7)); R(-438 + i * 20, 50 - H_, 12, H_ * 2, 6, l ? C.yellow : C.sky, 0); }
    text('quiet', -276, -52, 46, C.sky, { font: 'Body', weight: 800 }); text('quiet', 300, -52, 46, C.sky, { font: 'Body', weight: 800 }); if (t > loud) at(32, -180, z, 0, () => text('LOUD', 0, 0, 62, C.yellow));
    const px = -440 + 880 * clamp(t / (d * .95)); L(`M${px},-140 V206`, 7, S_); P(`M${px - 16},-160 h32 l-16,26z`, S_, 4); });
};

// 07 | "Then another account did it. Then another."   camera pulls out of a phone, twice
SH.s07 = (t, d) => {
  const h = SH._, p1 = h.at0('s07', 'one', .1 * d), p2 = h.at0('s07', 'two', .6 * d);
  const LV = [
    { bg: C.sky, d: C.skyD, p: { skin: C.skin[0], hair: 'long', hairCol: C.ink, top: C.red, topD: C.redD, mouth: 'open' } },
    { bg: C.yellow, d: C.yellowD, p: { skin: C.skin[5], hair: 'short', hairCol: C.ink, top: C.sky, topD: C.skyD, mouth: 'smile' } },
    { bg: '#FFF9EC', d: C.creamD, clip: 1, p: { mouth: 'smirk' } }];
  const lvl = n => { const V = LV[n]; if (!V) { ctx.fillStyle = C.red; ctx.fillRect(0, 0, W, H); tile(540 + sin(t * 30) * 8, 860, 1200, 1900, 0, sin(t * 11) * 2, { bare: 1 }); return; }
    ctx.fillStyle = V.bg; ctx.fillRect(0, 0, W, H); h.rays(540, 590, V.d, 16, .1 + t * .1); dots(0, 1000, W, 920, 30, V.d, (u, v) => v * 1.1 - .1);
    const b = sin(t * 5 + n * 2) * 6;
    (V.clip ? h.clipper : person)({ x: 540, y: 1660 + b, s: 1.45, legs: false, look: [0, -1], brow: 1, tilt: sin(t * 3 + n) * 3, armL: [-226, -440, -90, 'none'], armR: [226, -440, -90, 'none'], ...V.p });
    phone(540, 590, 600, 960, 0, () => { ctx.save(); ctx.translate(-300, -480); ctx.scale(600 / W, 600 / W); lvl(n + 1); ctx.restore(); });
    const sk = V.clip ? C.skin[3] : V.p.skin; hand(216, 960, sk, 24, -1, 'mitt', 1.9); hand(864, 960, sk, 24, 1, 'mitt', 1.9); };
  const z = 2 - outBack((t - p1) / .34, 1.2) * (t > p1 ? 1 : 0) - outBack((t - p2) / .34, 1.2) * (t > p2 ? 1 : 0);
  h.cam(540, 247.5, Math.pow(1.8, z), () => lvl(0));
};

// 08 | "They're called clippers. And this can be a paid job."
SH.s08 = (t, d) => {
  const h = SH._, card = h.at0('s08', 'card', .68 * d), walk = ease(t / (d * .42)), wk = walk < 1, ph = t * 12, x = lerp(930, 590, walk), bob = wk ? -Math.abs(sin(ph)) * 16 : sin(t * 3) * 2;
  fillBg(C.yellow); h.rays(620, 560, C.yellowD, 20, .06 + t * .04);
  P('M-20,300 L330,220 V1040 H-20Z', C.sky, 10); for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) P(`M${6 + i * 106},${342 - i * 25 + j * 118} l80,-19 v84 l-80,19z`, (i + j) % 3 ? C.skyD : C.skyL, 6);
  P('M850,330 L1100,390 V1040 H850Z', C.sky, 10); for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) P(`M${880 + i * 104},${394 + i * 25 + j * 124} l78,19 v84 l-78,-19z`, (i + j) % 2 ? C.skyD : C.skyL, 6);
  R(-20, 1036, 1120, 920, 0, C.grey, 10); dots(0, 1036, W, 880, 28, C.ink, (u, v) => v * 1.0 - .02, .8); L('M-10,1240 H1100', 8);
  h.shadow(x, 1060, 210, 24);
  at(x - 590, bob, 1, 0, () => {
    if (wk) at(590, 520, [-1.04, 1.04], 0, () => h.legsRun(ph * .8, C.grey, '#FFF9EC'));
    h.clipper({ x: 590, y: 520, s: 1.04, look: wk ? [-.8, 0] : [0, 0], mouth: t > card ? 'open' : 'smile', brow: .8, wide: 1.1, step: .6, legs: !wk, blink: h.blinkAt(t, d * .5, d * .9), tilt: wk ? -4 : sin(t * 3) * 2, armL: [-196, 246, 10], armR: [172, -36, 50],
      held: k => { if (k === 'back') scissors(236, -62, .82, 38, 6 + (t > card ? 12 * Math.abs(sin(t * 10)) : 0), C.red); if (k === 'front') at(0, 0, 1, sin(ph) * (wk ? 6 : 1), () => { P('M-18,6 h36 l-8,26 l20,120 l-30,36 l-30,-36 l20,-120z', C.red, 8); L('M-10,70 l30,24 M-12,112 l34,26', 7, C.yellow); }); } });
    at(386, 782, 1, wk ? sin(ph) * 8 : sin(t * 2) * 2, () => { at(-2, 98, 1, -5, () => { L('M-34,-74 V-104 H34 V-74', 20); L('M-34,-74 V-104 H34 V-74', 7, C.creamDD); R(-124, -74, 248, 164, 14, C.brown, 10); L('M-124,-6 H124', 7); R(-22, -20, 44, 34, 6, C.yellow, 7); });
      at(-94, 160, 1, 14 + sin(t * 7) * 8, () => { P('M-40,-20 L-54,130 L30,144 L34,-10Z', '#1B1714', 7); tile(-10, 56, 66, 74, 2, 6, { lw: 4, bare: 1 }); }); });
    hand(386, 782, C.skin[3], 0, -1);
  });
  const k = clamp((t - card) / .3), drop = (1 - outBack(k, 1.6)) * 900, sw = 3 + Math.exp(-(t - card) * 4) * sin((t - card) * 16) * 9 * (t > card ? 1 : 0);
  if (t > card) at(690, 1510 + drop, 1, sw, () => { L('M0,-190 C-30,-240 40,-260 30,-290', 14); L('M0,-190 C-30,-240 40,-260 30,-290', 5, C.red); ctx.fillStyle = 'rgba(5,5,5,.35)'; ctx.fillRect(-254, -178, 540, 398);
    R(-270, -200, 540, 400, 26, C.paper, 11); P('M-270,-110 V-174 q0,-26 26,-26 H244 q26,0 26,26 V-110Z', C.red, 9); text('STAFF', 0, -150, 50, '#FFF9EC', { sp: 8 });
    const f = R(-240, -78, 200, 244, 12, C.sky, 8); clip(f, () => h.clipper({ x: -140, y: 118, s: .78, legs: false, look: [0, 0], mouth: 'flat' }));
    text('CLIPPER', 112, -40, 56, C.ink); text('Tool: scissors', -16, 34, 36, C.grey, { align: 'left', font: 'Body', weight: 800 }); text('Sleep: later', -16, 86, 36, C.grey, { align: 'left', font: 'Body', weight: 800 }); for (let i = 0; i < 20; i++) R(-14 + i * 13, 122, rnd(i) > .5 ? 8 : 4, 46, 0, C.ink, 0); });
  mascot('job', 210, 1700 + (1 - outBack((t - .15) / .3)) * 640, 1, 0);
};

// 09 | "Digiday says marketers usually pay one to five dollars per thousand views."
SH.s09 = (t, d) => {
  const h = SH._, one = h.at0('s09', 'one', .47 * d), five = h.at0('s09', 'five', .56 * d), per = h.at0('s09', 'per', .72 * d);
  const eye = (x, y, r, a) => { E(x, y, r, r, '#FFF9EC', 5); E(x + cos(a) * r * .4, y + sin(a) * r * .4, r * .45, r * .45, [C.sky, C.brown, h.GREEN][Math.floor(rnd(x + y) * 3)], 4); E(x + cos(a) * r * .45, y + sin(a) * r * .45, r * .2, r * .2, C.ink, 0); };
  const bill = (x, y, s, r, v) => at(x, y, s, r, () => { R(-96, -48, 192, 96, 8, '#CFE9C9', 8); R(-82, -34, 164, 68, 4, null, 4, h.GREEND); E(0, 0, 32, 32, '#FFF9EC', 5); text('$' + v, 0, 3, 40, h.GREEND); });
  const lookA = i => rnd(i) * 6 + .9 * sin(Math.floor(t * 2.4 + rnd(i + 5)) * 2.1);
  fillBg(C.skyL); dots(0, 200, W, 860, 28, C.sky, (u, v) => .8 - v * .5);
  for (const y of [470, 680]) R(-20, y, 1120, 24, 0, C.brown, 8);
  const jar = (x, y, s, n) => at(x, y, s, 0, () => { R(-56, -128, 112, 126, 18, '#E6F6FF', 8); for (let i = 0; i < 8; i++) eye(-32 + (i % 3) * 32, -24 - Math.floor(i / 3) * 34, 15, lookA(i + n)); R(-50, -152, 100, 28, 6, C.red, 7); });
  [[90, 470, 1], [230, 470, .85], [880, 470, .85], [1000, 470, 1], [90, 680, .9], [996, 680, .95]].forEach((a, i) => jar(...a, i * 5));
  for (let i = 0; i < 10; i++) P(`M${-30 + i * 114},-10 h114 v130 q-57,${56 + sin(t * 2 + i) * 6} -114,0z`, i % 2 ? '#FFF9EC' : C.red, 9);
  const b1 = outBack((t - one) / .3, 1.4), b5 = outBack((t - five) / .3, 1.4), w1 = t > one ? b1 : 0, w5 = t > five ? b5 : 0;
  const tilt = 9 - 5 * w1 - 8 * w5 + sin(t * 3) * .6, yL = 800 - sin(tilt * Math.PI / 180) * -300 * -1, dyR = sin(tilt * Math.PI / 180) * 300; // + = right side up
  const act = t > one - .3 && t < five + .5;
  h.suit({ x: 540, y: 700 + sin(t * 2.4) * 3, s: 1.16, legs: false, skin: C.skin[1], hair: 'side', hairCol: C.brownD, mouth: act ? 'smirk' : (Math.floor(t * 3) % 4 ? 'smile' : 'flat'), lid: .2, look: t < one - .3 ? [-.8, .5] : [.8, .5], brow: .4 + (act ? .5 : 0), tie: C.yellow, blink: h.blinkAt(t, .9, 2.0, 3.9), tilt: t < one ? -4 : 4, armL: [-168, 240, 30], armR: [196, 60 + (act ? 40 * sin(t * 8) : 40), 40, 'none'] });
  R(-20, 1020, 1120, 50, 0, C.brown, 10); R(-20, 1066, 1120, 880, 0, C.redD, 10); for (let i = 0; i < 6; i++) { R(-10 + i * 190, 1240, 160, 700, 10, C.red, 8); dots(-10 + i * 190, 1240, 160, 680, 22, C.redDD, (u, v) => v * 1.1); }
  L('M540,990 V800', 38); L('M540,990 V800', 20, C.yellow); P('M440,1022 q100,-60 200,0z', C.yellow, 9);
  at(540, 800, 1, -tilt, () => { L('M-300,0 H300', 34); L('M-300,0 H300', 16, C.yellow); E(0, 0, 30, 30, C.red, 9); });
  const pan = (x, y0, y) => { L(`M${x},${y0} L${x - 118},${y} M${x},${y0} L${x + 118},${y}`, 6); P(`M${x - 150},${y} H${x + 150} Q${x + 110},${y + 48} ${x},${y + 48} Q${x - 110},${y + 48} ${x - 150},${y}Z`, C.yellow, 9); };
  const pl = Math.min(962, 916 + dyR), pr = Math.min(962, 916 - dyR);
  pan(240, 800 + dyR, pl);
  at(240, pl - 4, 1, sin(t * 3) * .5, () => { R(-108, -208, 216, 206, 26, '#E6F6FF', 9); const g = new Path2D(); g.roundRect(-104, -204, 208, 198, 22); clip(g, () => { for (let i = 0; i < 26; i++) eye(-88 + (i % 6) * 36 + (Math.floor(i / 6) % 2) * 12, -26 - Math.floor(i / 6) * 36, 20, lookA(i)); }); R(-98, -240, 196, 40, 8, C.red, 8); at(0, -66, 1 + .14 * Math.max(0, 1 - Math.abs(t - per - .3) / .2), -3, () => { R(-116, -40, 232, 80, 8, C.paper, 7); text('1,000 VIEWS', 0, 3, 30, C.ink); }); });
  pan(840, 800 - dyR, pr);
  if (t > one) bill(800, pr - 32 - (1 - b1) * 260, .92, -8, 1);
  if (t > five) bill(864, pr - 86 - (1 - b5) * 260, .96, 7, 5);
  const hy = t < one - .4 ? 760 : t < five + .3 ? 730 + 34 * Math.abs(sin((t - one) * 7)) : 740; hand(776, hy, C.skin[1], 60, 1, 'mitt', 1.3);
  const k = h.pop(t, one - .25, .3); 
  at(690, 1500 + (1 - Math.min(1, k)) * 600, 1, 2.5, () => { L('M-170,190 L-210,330 M170,190 L210,330', 26); L('M-170,190 L-210,330 M170,190 L210,330', 10, C.brown); R(-262, -206, 524, 412, 14, C.brown, 11); R(-232, -176, 464, 352, 6, '#1C2B26', 7); text('USUAL RATE', 0, -118, 46, C.creamD, { sp: 4 });
    text('$1', -150, -10, 112, C.yellow); if (t > five - .16) text('to', -26, -4, 70, C.yellow); if (t > five) at(108, -10, h.pop(t, five, .22, 3), 0, () => text('$5', 0, 0, 112, C.yellow)); if (t > per) text('per 1,000 views', 0, 102, 48, C.paper, { font: 'Body', weight: 800 }); });
  mascot('pay', 210, 1704 + (1 - outBack((t - .2) / .3)) * 640, 1, 0);
};

// 10 | "MrBeast? Bloomberg says he has more than a thousand of them."
SH.s10 = (t, d) => {
  const h = SH._, crowd = h.at0('s10', 'crowd', .3 * d), back = ease((t - crowd + .1) / .55), up = i => (1 - outBack((t - crowd - i * .09) / .4, 1.3)) * 520;
  h.cam(500, 1560, 1.5 - .5 * back, () => {
    fillBg(C.yellow); h.rays(540, 420, C.yellowD, 18, .05 + t * .05);
    at(0, Math.max(0, up(0)) * 1.2, 1, 0, () => P('M-300,430 Q540,330 1400,430 V1100 H-300Z', C.brown, 9));
    if (t > crowd - .1) {
      for (let r = 0; r < 4; r++) for (let i = 0; i < 46 - r * 7; i++) { const n = 46 - r * 7, x = (i + .5 + (r % 2) * .4) * W / n, y = 402 + r * 32 - 34 * sin(x / W * Math.PI) * .9 + Math.max(0, up(r * .5)) + 5 * sin(t * 9 + i * 1.3 + r), q = 8 + r * 2.6, o = .12 * sin(t * 14 + i); L(`M${x + q},${y} l${q * (.3 - o)},${-q * 2.6} M${x + q},${y} l${q * (1.1 + o)},${-q * 2.4}`, 2.5, '#E9EEF2'); E(x, y, q, q * 1.15, C.skin[(i * 7 + r) % 6], 3); P(`M${x - q},${y - 2} q${q},${-q * 2.4} ${q * 2},0z`, [C.redD, C.navy, C.sky, C.red][(i * 3 + r) % 4], 3); }
      const hairs = ['beanie', 'cap', 'short', 'curls', 'beanie', 'bun', 'side', 'beanie', 'long'], cols = [C.redD, C.sky, C.ink, C.brownD, C.navy, '#2A1710', C.brown, C.red, C.yellowD], tops = [[C.red, C.redD], [C.skyD, C.navy], [C.sky, C.skyD], [C.navy, C.night], ['#FFF9EC', C.creamDD]];
      [[532, .16, 15], [600, .24, 11], [700, .32, 9], [820, .42, 7], [975, .54, 5]].forEach(([y0, s, n], r) => { for (let i = 0; i < n; i++) { const x = (i + .5) * W / n + (r % 2 ? 24 : -14), k = (i * 5 + r * 3) % 9, tp = tops[(i * 3 + r) % 5], y = y0 + up(1 + r) + 10 * s * 2 * sin(t * 8 + i * 1.9 + r);
        if (r === 4 && i === 3) { mascot('crowd', x, y + 130, 1.7, sin(t * 5) * 5, { shadow: false }); continue; }
        person({ x, y, s, legs: false, hair: hairs[k], hairCol: cols[k], skin: C.skin[(i + r * 2) % 6], top: tp[0], topD: tp[1], mouth: ['yell', 'open', 'smile'][(i + r + Math.floor(t * 4)) % 3], look: [(540 - x) / 700, .4], brow: .6, armL: [-140, 240, 20, 'none'], armR: [138, -120 - 30 * rnd(i + r), 34, 'none'], held: q => { if (q === 'front') { scissors(150, -190, .62, 12 - 24 * rnd(i * 3 + r), 5 + 18 * Math.abs(sin(t * 8 + i * 2.3 + r)), C.red); hand(142, -120, C.skin[(i + r * 2) % 6], 0, 1, 'mitt', 1.2); } } }); } });
    }
    R(-300, 1056, 1700, 900, 0, C.brown, 11); R(-300, 1056, 1700, 190, 0, C.redD, 11); for (let i = -3; i < 15; i++) E(40 + i * 92, 1236, 17, 17, C.yellow, 6);
    dots(-300, 1250, 1700, 700, 28, C.brownD, (u, v) => .3 + v * .7); for (let i = 0; i < 6; i++) L(`M${540 + (i - 2.5) * 150},1256 L${540 + (i - 2.5) * 330},1940`, 6, C.brownD);
    h.shadow(520, 1880, 380, 34, .45); // the chair: only a name on the back, never a face
    at(-40, 0, 1, 0, () => {
      L('M330,1700 L770,1900 M790,1700 L350,1900', 40); L('M330,1700 L770,1900 M790,1700 L350,1900', 20, C.creamDD);
      const m = outBack((t - crowd + .25) / .3), sh = t > crowd ? sin(t * 38) * 2.5 : 0;
      at(948, 1440 + (1 - m) * 420, 1, 0, () => { limb(-88, 200, 52, 120, 0, 0, 74, C.navy, 11); at(-4, -40, 1, 26 + sh, () => { P('M-34,30 L-86,-120 H86 L34,30Z', C.red, 10); E(0, -120, 88, 24, C.redDD, 9); R(-30, 26, 60, 44, 8, C.ink, 7); if (t > crowd) for (let i = 0; i < 3; i++) { const v = (t * 2.4 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - v; L(`M${-60 - v * 50},${-170 - v * 90} Q0,${-210 - v * 120} ${60 + v * 50},${-170 - v * 90}`, 11, '#FFF9EC'); ctx.restore(); } }); hand(-4, 4, C.skin[3], 10, 1, 'mitt', 1.7); });
      R(300, 1660, 520, 60, 12, C.ink, 10); for (const x of [306, 814]) { L(`M${x},1330 V1750`, 42); L(`M${x},1330 V1750`, 22, C.creamDD); }
      const c = P('M286,1376 Q560,1400 834,1376 V1622 Q560,1646 286,1622Z', C.ink, 12, C.cream); clip(c, () => dots(286, 1376, 550, 270, 18, C.navy, (u, v) => v * .9 - .1)); paint(c, null, 12, C.cream); at(560, 1510, .7 + .3 * h.pop(t, .02, .22, 2.4), 0, () => text('MrBeast', 0, 0, 104, C.yellow)); });
  });
};

// 11 | "And the guy who runs one big clipping company still edits for Speed."
SH.s11 = (t, d) => {
  const h = SH._, still = h.at0('s11', 'still', .6 * d), box = h.at0('s11', 'box', .72 * d), speed = h.at0('s11', 'speed', .81 * d), sn = Math.abs(sin(t * 8));
  fillBg(C.redD); dots(0, 0, W, 1100, 28, C.redDD, (u, v) => v * .9);
  at(540, 560, 1, 0, () => { const w = R(-440, -230, 880, 640, 8, C.sky, 12); clip(w, () => { dots(-440, -230, 880, 500, 26, C.skyL, (u, v) => v * 1.1 - .1); [[-430, 60, 130], [-290, -20, 110], [-170, 110, 120], [150, 90, 120], [250, -60, 110], [350, 40, 130]].forEach(([x, y, q], n) => { R(x, y, q, 500, 0, C.skyD, 8); for (let i = 0; i < 12; i++) R(x + 20 + (i % 3) * 30, y + 24 + Math.floor(i / 3) * 52, 18, 28, 0, rnd(i + n * 9 + Math.floor(t * .8 + rnd(i))) > .4 ? C.yellow : C.navy, 0); }); }); L('M-220,-230 V400 M220,-230 V400', 10); R(-440, -230, 880, 640, 8, null, 12); });
  P('M330,1000 C300,520 360,400 600,396 C840,400 900,520 870,1000Z', C.brown, 11); for (const [x, y] of [[440, 500], [760, 500], [390, 640], [810, 640]]) E(x, y, 11, 11, C.brownD, 5);
  const busy = t > still;   // first he poses like a boss, then he gets back to cutting
  h.suit({ x: 600, y: 720 + sin(t * 2.5) * 3, s: 1.3, legs: false, skin: C.skin[2], hair: 'short', hairCol: C.ink, mouth: busy ? 'smirk' : 'smile', look: busy ? [-.35 + .3 * sin(t * 3), .95] : [0, 0], brow: busy ? .8 : .3, lid: busy ? 0 : .25, tilt: busy ? -6 + sin(t * 4) * 2 : 2, blink: h.blinkAt(t, .7, 1.8, 3.5), armL: [-150, 176, 50, 'none'], armR: [150, 170, 50, 'none'] });
  P('M-20,980 H1100 V1066 H-20Z', C.brown, 11); R(-20, 1066, 1120, 880, 0, C.brownD, 10); const pn = R(60, 1250, 960, 760, 12, C.brown, 9); clip(pn, () => dots(60, 1250, 960, 660, 26, C.ink, (u, v) => v * .9 - .1, .7)); paint(pn, null, 9);
  const e = busy ? outBack((t - still) / .3, 1.3) : 0, sl = (Math.max(0, t - still) * 90) % 144;
  if (e > 0) at(0, (1 - e) * 60, [1, Math.max(.01, e)], 0, () => { ctx.save(); const c = new Path2D(); c.rect(70, 780, 760, 300); ctx.clip(c); h.strip(500 + sl - 72, 930, 7, 128, 7 - Math.floor(Math.max(0, t - still) * 90 / 144), -1.2); ctx.restore(); L('M72,836 V1040 M828,820 V1024', 8); });
  if (busy) scissors(790, 960, .66, -58, 4 + 20 * sn, C.yellow); hand(busy ? 866 : 740, busy ? 1004 : 986, C.skin[2], -20, 1, 'mitt', 1.7); hand(400, 988, C.skin[2], 10, -1, 'mitt', 1.7);
  at(196, busy ? 780 : 930, 1, -3, () => { P('M-160,48 L-138,-48 H138 L160,48Z', C.yellow, 9); text('FOUNDER', 0, 5, 50, C.ink); });
  at(990, 980, 1, 0, () => { R(-56, -34, 112, 34, 4, C.ink, 7); P('M-30,-34 q0,-60 30,-60 q30,0 30,60z', C.yellow, 8); at(0, -120, .34, 180, () => scissors(0, 0, 1, 0, 16, C.yellow)); });
  at(690, 1500, 1, 0, () => { R(-250, -130, 500, 260, 14, C.yellow, 11); R(-228, -108, 456, 216, 8, null, 5); for (const [x, y] of [[-206, -86], [206, -86], [-206, 86], [206, 86]]) E(x, y, 9, 9, C.brown, 4); text('BIG CLIPPING', 0, -34, 52, C.ink); text('COMPANY', 0, 34, 52, C.ink); });
  const bx = t > box ? (1 - outBack((t - box) / .32, 1.2)) * 800 : 800, jig = t > speed ? Math.exp(-(t - speed) * 6) * sin((t - speed) * 40) * 3 : 0;
  if (t > box) at(690 + bx, 1540, 1, 2 + jig, () => { [[-150, -180, 0, -14], [-60, -204, 5, -4], [40, -200, 3, 7], [140, -176, 6, 15]].forEach(([x, y, k, r], i) => tile(x, y + sin(t * 7 + i) * 5, 150, 168, k, r, { lw: 7, bare: 1 })); ctx.fillStyle = 'rgba(5,5,5,.35)'; ctx.fillRect(-234, -110, 510, 340); const bx_ = R(-250, -130, 500, 340, 8, C.creamDD, 11); clip(bx_, () => dots(-250, -84, 500, 290, 20, C.brown, (u, v) => v * .7 + u * .3 - .35, .7)); paint(bx_, null, 11); R(-266, -140, 532, 56, 8, C.creamD, 10); R(-190, -50, 380, 200, 8, C.paper, 8); if (t > speed - .05) at(0, 20, h.pop(t, speed - .05, .22, 3), 0, () => text('SPEED', 0, 0, 92, C.red)); text('to edit', 0, 106, 48, C.ink, { font: 'Body', weight: 800 }); });
  mascot('peek', 220, 1726 + (1 - outBack((t - .1) / .35)) * 640, .92, -6);
};

// 12 | "So why does it work?"   the one extreme close-up
SH.s12 = (t, d) => {
  const h = SH._, a = h.at0('s12', 'lens', .15 * d), g = outBack((t - a) / .45, 1.3), S = 1.12, ax = 270, ay = 2050, ex = ax + 368 * S, ey = ay - 1217 * S;
  h.cam(620, 760, 1 + .07 * ease(t / d), () => {
    fillBg(C.ink); dots(-60, -60, W + 120, H + 120, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .42) * 1.6) * .9);
    E(560, 800, 700, 700, C.yellow, 12); const sp = new Path2D(); sp.arc(560, 800, 694, 0, TAU); clip(sp, () => dots(-140, 700, 1400, 900, 28, C.yellowD, (u, v) => v * 1.25 - .2));
    mascot('close', ax, ay, S, 0, { shadow: false });
    if (t > a) { const cx = ex + 40 + (1 - g) * 760, cy = ey + 6 + (1 - g) * 300 + sin(t * 2) * 5, r = 280, z = 1.62 + .12 * sin(t * 1.8);
      L(`M${cx + 150},${cy + 250} L${cx + 270},${cy + 540}`, 84); L(`M${cx + 150},${cy + 250} L${cx + 270},${cy + 540}`, 58, C.yellowD);
      const lens = new Path2D(); lens.arc(cx, cy, r, 0, TAU);
      // the magnified eye is vector, so it stays sharp; it trails the lens until the lens settles
      clip(lens, () => { ctx.fillStyle = '#0B1820'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); const qx = cx - (cx - ex - 40) * z, bl = h.blinkAt(t, d * .72), k = z / 1.62;
        if (bl) L(`M${qx - 210},${cy + 30} q210,110 420,0`, 26, C.cream); else { E(qx, cy + 6, 216 * k, 322 * k, '#F3F1EA', 0); E(qx + 14 * sin(t * 2.6), cy + 30, 98 * k, 146 * k, C.ink, 0); E(qx + 14 * sin(t * 2.6) + 34, cy - 30, 22, 32, '#FFFFFF', 0); }
        ctx.fillStyle = 'rgba(76,188,252,.13)'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); });
      paint(lens, null, 66); paint(lens, null, 42, C.yellow); L(`M${cx - 210},${cy - 60} A220,220 0 0 1 ${cx - 90},${cy - 200}`, 24, '#FFFFFF'); }
  });
};

// 13 | "Because you never see a campaign."
SH.s13 = (t, d) => {
  const h = SH._, G = h.GREEN, GD = h.GREEND, duck = h.at0('s13', 'duck', .45 * d), dk = ease((t - duck) / .2), up = t > duck - .12 && t < duck + .7;
  const leaf = (x, y, s, r, c = G) => at(x, y, s, r, () => { P('M0,0 C-30,-34 -20,-80 0,-104 C20,-80 30,-34 0,0Z', c, 7); L('M0,-6 V-76', 4); });
  const hedge = (y, amp, H_, c, dc, seed) => { let p = `M-40,${y + H_} L-40,${y}`; for (let i = 0; i < 9; i++) p += ` q68,${-amp - rnd(i + seed) * 40} 134,${(rnd(i + seed + 4) - .5) * 20}`; const q = P(p + ` V${y + H_}Z`, c, 11); clip(q, () => { dots(0, y - 60, W, H_ + 60, 28, dc, (u, v) => v * 1.2 - .05); for (let i = 0; i < 34; i++) { const x = rnd(i + seed) * W, yy = y + 20 + rnd(i + seed + 60) * H_; L(`M${x},${yy} q16,-24 34,-4 q18,-18 32,6`, 6, dc); } }); };
  const sh = t > duck && t < duck + .5 ? sin(t * 60) * 7 : sin(t * 2) * 2;
  fillBg(C.sky); dots(0, 0, W, 700, 30, C.skyL, (u, v) => v * 1.3 - .1);
  const cl = (x, y, s) => at(x, y, s, 0, () => P('M-150,40 C-210,40 -210,-30 -140,-34 C-130,-100 -40,-110 -16,-62 C20,-110 110,-90 106,-28 C170,-30 180,40 120,40Z', '#FFF9EC', 9)); cl(200 + t * 14, 250, .7); cl(860 + t * 10, 330, .9);
  at(500, 400 + dk * 420, 1, -4 + sin(t * 3) * 1.2 + dk * 6, () => { L('M-300,60 V400 M300,60 V400', 26); R(-400, -120, 800, 230, 12, C.paper, 12); R(-380, -100, 760, 190, 6, null, 6, C.red); text('CAMPAIGN', 0, 0, 122, C.red); });
  for (const [x, y, s, r] of [[170, 570, 1.4, -20], [290, 588, 1.5, 14], [430, 584, 1.3, -8], [570, 578, 1.5, 12], [710, 576, 1.4, -14], [830, 560, 1.5, 20], [80, 600, 1.4, -30], [930, 590, 1.4, 24]]) leaf(x, y, s, r + sh, rnd(x) > .5 ? G : GD);
  hedge(600, 60, 460, G, GD, 3);
  for (const [x, y, l] of [[92, 730, .9], [930, 690, -.8]]) { const o = 1 - clamp(dk * 1.02 - (t > duck + .55 ? ease((t - duck - .55) / .15) * .6 : 0), 0, .94); at(x, y, [1, Math.max(.08, o)], 0, () => { E(0, 0, 92, 50, C.ink, 7); for (const q of [-1, 1]) { E(q * 32, 0, 23, 27, '#FFF9EC', 5); E(q * 32 + l * 9 + sin(t * 4 + x) * 4, 9, 10, 13, C.ink, 0); } }); }
  at(960 + dk * 160, 850, 1, sin(t * 5) * 3, () => { P('M60,-18 L-90,-66 V66 L60,18Z', C.red, 9); E(-90, 0, 20, 66, C.redDD, 8); });
  R(-20, 1040, 1120, 900, 0, C.yellowD, 10); dots(0, 1040, W, 600, 28, C.brown, (u, v) => v * 1.1 - .2);
  h.shadow(540, 1068, 440, 24); for (const x of [200, 880]) { L(`M${x},750 V1066`, 34); L(`M${x},750 V1066`, 14, C.grey); }
  for (const y of [790, 850]) R(130, y, 820, 44, 10, C.brown, 9);
  mascot('bench', 330, 985, .82, sin(t * 2) * 2, { shadow: false });
  h.kid({ x: 690, y: 700, s: .92, legs: false, look: up ? [-.6, -.9] : [0, .95], mouth: up ? 'o' : 'smile', lid: up ? 0 : .3, brow: up ? 1 : 0, tilt: up ? -8 : 4, armL: [-46, 190, 70, 'none'], armR: [46, 190, 70, 'none'] });
  at(690, 880, .84, sin(t * 3) * 1.5, () => { R(-62, -86, 124, 164, 18, C.ink, 8); E(0, -56, 10, 10, C.grey, 0); hand(-66, 14, C.skin[4], 20, -1); hand(66, 14, C.skin[4], 20, 1); });
  R(120, 946, 840, 48, 10, C.brown, 9); for (const q of [-1, 1]) { const x = 690 + q * 48; limb(x, 962, x + q * 6, 1000, x + q * 4, 1032, 46, C.skyD, 8); P(`M${x + q * 4 - 32},1026 q-2,36 4,38 l66,0 q10,-30 -24,-32z`, '#FFF9EC', 8); }
  // foreground: the people whose idea this was, from behind
  const lo = dk * 110;
  [[280, 1670, 1.45, C.skin[0], C.brownD], [830, 1690, 1.5, C.skin[4], C.ink]].forEach(([x, y, s, c, hr], n) => at(x, y + lo + sin(t * 3 + n) * 5, s, sin(t * 2 + n * 2) * 3 + (n ? -1 : 1) * dk * 5, () => { P('M-62,-10 C-150,10 -168,60 -172,260 L172,260 C168,60 150,10 62,-10Z', '#2A4A6E', 8); P('M-56,-10 Q0,34 56,-10 L48,24 Q0,54 -48,24Z', '#FFF9EC', 6); E(-98, -112, 20, 26, c, 7); E(98, -112, 20, 26, c, 7); P('M-94,-130 C-96,-215 -62,-236 0,-236 C62,-236 96,-215 94,-130 C93,-60 60,-14 0,-14 C-60,-14 -93,-60 -94,-130Z', c, 8); P('M-98,-116 C-108,-250 108,-250 98,-116 C80,-70 -80,-70 -98,-116Z', hr, 8);
    R(-104, -186, 208, 26, 8, C.brown, 7); for (const [a, r] of [[-76, -34], [-34, -12], [10, 6], [54, 20], [86, 40]]) leaf(a, -172, .95, r + sh, a % 4 ? G : GD); }));
  at(556, 1610 + lo * .5, 1, 5 + sin(t * 3) * 2, () => { R(-134, -160, 268, 300, 14, C.brown, 9); R(-114, -128, 228, 250, 4, C.paper, 6); R(-44, -178, 88, 36, 8, C.grey, 7); text('THE PLAN', 0, -84, 36, C.ink); text('look', 0, -14, 54, C.red, { font: 'Body', weight: 800 }); text('casual', 0, 44, 54, C.red, { font: 'Body', weight: 800 }); L('M-66,82 q66,20 132,0', 5, C.red); });
  hedge(1800, 60, 260, GD, '#0E3D25', 11);
};

// 14 | "You see one face, on five different accounts, before lunch."
SH.s14 = (t, d) => {
  const h = SH._, on = [1, 2, 3, 4, 5].map(i => h.at0('s14', 'p' + i, d * (.08 + i * .1))), lunch = h.at0('s14', 'lunch', .8 * d);
  fillBg('#FFF9EC'); for (let i = 0; i < 10; i++) for (let j = 0; j < 17; j++) { if (i % 2 && j % 2) { ctx.fillStyle = C.red; ctx.fillRect(i * 120 - 60, j * 120 - 60, 120, 120); } else if (i % 2 || j % 2) { ctx.fillStyle = '#F9A79D'; ctx.fillRect(i * 120 - 60, j * 120 - 60, 120, 120); } }
  dots(0, 0, W, H, 30, C.redDD, (u, v) => Math.hypot(u - .5, (v - .45) * 1.3) * 1.1 - .45, .6);
  h.shadow(556, 900, 196, 190, .3); E(540, 880, 190, 190, C.skyL, 10); E(540, 880, 144, 144, '#FFF9EC', 7);
  let jolt = 0; for (const o of on) if (t > o) jolt += Math.exp(-(t - o) * 9) * sin((t - o) * 50);
  at(540, 876, .98, -8 + jolt * 5, () => { P('M-104,-88 L112,-96 L-96,112Z', C.brown, 9); P('M-86,-74 L80,-80 L-80,80Z', C.creamD, 0); P('M126,-66 L122,116 L-64,124Z', C.brown, 9); P('M108,-30 L104,98 L-26,104Z', C.creamD, 0); const s = 'M118,-92 q-20,30 -46,52 q-16,34 -52,54 q-26,40 -62,54 q-20,28 -46,40'; L(s, 22); L(s, 10, '#5DBB63'); });
  const ph = (n, x, y, r, ax, ay, sk, col) => { if (t < on[n - 1]) return; const g = outBack((t - on[n - 1]) / .28, 1.5), ox = (1 - g) * (ax - x) * 1.6, oy = (1 - g) * (ay < 0 ? -760 : 220);
    at(ox, oy + sin(t * 6 + n) * 3, 1, 0, () => { limb(ax, ay, (ax + x) / 2 + (x < 540 ? -40 : x > 540 ? 40 : 0), (ay + y) / 2, x, y + 60, 88, col, 12); at(x, y, 1, r + sin(t * 5 + n * 2) * 1.2, () => { ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.beginPath(); ctx.roundRect(-116, -186, 264, 412, 34); ctx.fill(); phone(0, 0, 226, 376, 0, () => { ctx.fillStyle = C.red; ctx.fillRect(-200, -300, 400, 600); tile(sin(t * 24 + n) * 3, 20, 246, 360, 0, sin(t * 9 + n) * 2, { bare: 1, lw: 0 }); ctx.fillStyle = C.ink; ctx.fillRect(-120, -190, 240, 62); text('ACCOUNT ' + n, 0, -154, 33, C.yellow); }); hand(-68, 200, sk, 30, -1, 'mitt', 1.35); hand(72, 196, sk, 30, 1, 'mitt', 1.35); }); }); };
  ph(1, 186, 440, -9, 60, -80, C.skin[3], C.sky); ph(3, 890, 440, 9, 1030, -80, C.skin[5], C.yellow); ph(2, 540, 390, 1, 540, -120, C.skin[1], C.navy); ph(4, 172, 872, -13, -160, 1130, C.skin[4], C.sky); ph(5, 908, 872, 13, 1240, 1130, C.skin[0], C.ink);
  // the kid from above: reaching for lunch, then not
  const rec = ease((t - on[0]) / .2), hy = -300 + rec * 60 + jolt * 8, hx = 110 + rec * 80;
  at(540, 1640, 1.2, 0, () => { const b = P('M-300,190 C-290,20 -160,-30 0,-30 C160,-30 290,20 300,190 L300,330 H-300Z', C.yellow, 10); clip(b, () => dots(40, -20, 270, 350, 15, C.yellowD, u => u * 1.2 - .2)); paint(b, null, 10);
    for (const q of [-1, 1]) { limb(q * 236, 60, q * 330, -110, q * (hx + 10), hy + 30, 80, C.yellow, 10); hand(q * hx, hy, C.skin[4], -14, q, 'open', 1.5); }
    at(jolt * 6, 0, 1, sin(t * 4) * 4 + jolt * 6, () => { for (let i = 0; i < 11; i++) { const a = i * TAU / 11; E(cos(a) * 100, sin(a) * 92 - 10, 52, 52, C.ink, 6); } E(0, -10, 112, 104, C.ink, 0); L('M-50,-50 q24,-26 50,-4 M20,-64 q30,-8 42,18 M-70,10 q18,-22 40,-4 M10,0 q24,-20 46,0 M-20,52 q24,-18 46,2', 6, '#5a5147'); }); });
  const lp = t > lunch ? 1 + .16 * Math.exp(-(t - lunch) * 5) * Math.abs(sin((t - lunch) * 14)) : 1;
  at(942, 1452, lp * .86, 6, () => { h.shadow(10, 14, 118, 118, .3); E(0, 0, 118, 118, C.yellow, 11); E(0, 0, 90, 90, '#FFF9EC', 7); for (let i = 0; i < 12; i++) at(0, 0, 1, i * 30, () => R(-3, -82, 6, i % 3 ? 10 : 18, 0, C.ink, 0)); const m = -150 + 114 * clamp(t / lunch); at(0, 0, 1, -30 + m / 12 + 2, () => L('M0,0 V-46', 13)); at(0, 0, 1, m, () => L('M0,0 V-70', 8)); E(0, 0, 10, 10, C.red, 4); });
  at(134, 1452, lp * .86, -8, () => { h.shadow(10, 14, 120, 90, .3); R(-116, -86, 232, 172, 26, C.skyD, 10); R(-94, -64, 188, 128, 16, C.sky, 6); text('LUNCH', 0, -16, 48, C.paper, { lw: 12 }); text('not yet', 0, 36, 40, C.ink, { font: 'Body', weight: 800 }); });
};

// 15 | "And your brain goes... huh. Everyone's watching this guy."
SH.s15 = (t, d) => {
  const h = SH._, huh = h.at0('s15', 'huh', .28 * d), all = h.at0('s15', 'all', .47 * d), op = outBack((t - .12) / .3, 1.5), X = 560, Y = 1290 + sin(t * 2) * 3, S = 2.5;
  fillBg(C.skyD); h.rays(560, 760, C.sky, 18, .08 + t * .05); dots(0, 0, W, H, 32, C.navy, (u, v) => v * 1.0 - .3);
  const k = clamp(op, 0, 1.2);
  const lid = () => at(lerp(X, 930, k), lerp(700, 330, k), lerp(1.36, .9, clamp(k)), 48 * k, () => { for (const [a, b, r] of [[-190, 0, 90], [-130, -90, 100], [0, -130, 110], [120, -90, 100], [180, 0, 90]]) E(a, b, r, r, C.ink, 10, C.cream); R(-220, -90, 420, 110, 50, C.ink, 0); E(-6, 30, 226, 40, C.redD, 9); });
  if (k > .4) lid();
  for (const [a, b, r] of [[-96, -150, 40], [-100, -96, 36], [96, -150, 40], [100, -96, 36]]) E(X + a * S, Y + b * S, r * S * .9, r * S * .9, C.ink, 9);
  at(X, Y, S, 0, () => { const b = P('M-70,-6 C-128,6 -160,40 -170,120 L-170,300 L170,300 L170,120 C160,40 128,6 70,-6 Q0,34 -70,-6Z', C.yellow, 5); clip(b, () => dots(20, 0, 160, 260, 9, C.yellowD, u => u * 1.2 - .2)); paint(b, null, 5); P('M-78,-10 Q-60,48 0,52 Q60,48 78,-10 Q40,24 0,24 Q-40,24 -78,-10Z', C.yellowD, 4); L('M-22,46 v46 M22,46 v40', 4, '#FFF9EC'); });
  at(X, Y, S, 0, () => { face({ skin: C.skin[4], look: [.15 + sin(t * 1.5) * .15, t > huh ? -.9 : .1], mouth: 'none', brow: t > huh ? .9 : .2, lid: t > huh ? 0 : .25, blink: h.blinkAt(t, huh - .12, d * .8) });
    if (t > huh && t < all + .1) E(4, -44, 15, 18 * h.pop(t, huh, .14), C.ink, 5); else L(t > all ? 'M-24,-44 q26,18 56,-8' : 'M-22,-44 h46', 7); });
  ctx.save(); ctx.translate(0, 790); ctx.scale(1, Math.max(.01, Math.min(1.04, k))); ctx.translate(0, -790); // the office rises as the lid lifts
  const room = P('M250,300 H872 V742 Q561,850 250,742Z', C.redD, 12); clip(room, () => { dots(250, 330, 622, 480, 20, C.redDD, (u, v) => v * .9); });
  R(238, 280, 646, 40, 12, C.brown, 10);
  const nOn = clamp(Math.floor((t - .35) / Math.max(.08, (all - .45) / 5)) + 1, 0, 5);
  for (let i = 0; i < 5; i++) { const x = 318 + i * 121, lit = i < nOn; R(x - 54, 340, 108, 124, 10, C.ink, 7, C.cream); if (lit) tile(x, 402, 92, 108, 0, 0, { lw: 0, bare: 1 }); else L(`M${x - 24},402 h48`, 5, C.grey); }
  const wr = t > .35 && t < all + .5;
  h.kid({ x: 400, y: 630 + Math.abs(sin(t * 6)) * -5, s: .56, legs: false, look: [.7, -.3], mouth: t > all ? 'yell' : 'open', brow: 1, tilt: sin(t * 5) * 4, armL: [-130, 200, 30, 'none'], armR: [190, 10 + (wr ? sin(t * 18) * 22 : 0), 30, 'point', 40], headgear: () => { P('M-96,-140 Q0,-200 96,-140 L104,-116 Q0,-168 -104,-116Z', h.GREEN, 7); } });
  at(690, 600, 1, 2, () => { R(-160, -114, 320, 218, 10, '#1C2B26', 10, C.creamDD); for (let i = 0; i < Math.min(4, nOn); i++) L(`M${-98 + i * 36},-84 v70`, 9, C.paper); if (nOn > 4) { L('M-116,-24 L30,-74', 9, C.paper); text('= 5', 98, -46, 58, C.paper); } if (t > all) at(0, 46, h.pop(t, all, .24, 2.6), 0, () => text('= EVERYONE', 0, 0, 41, C.yellow)); });
  ctx.restore();
  P('M236,736 Q561,856 886,736 L886,790 Q561,908 236,790Z', C.skin[4], 11);
  if (k <= .4) lid();
  mascot('brain', 218, 1720 + (1 - outBack((t - .3) / .3)) * 640, 1, 0);
};

// 16 / 17: the same doorstep gag, twice. h.parcel is an open box; back() draws what stands inside it.
SH._.parcel = (x, y, w, H_, lab, back) => { const h = SH._;
  for (const q of [-1, 1]) P(`M${x + q * w / 2},${y - H_} L${x + q * (w / 2 + 70)},${y - H_ - 60} L${x + q * (w / 2 + 40)},${y - H_ + 66} L${x + q * w / 2},${y - H_ + 90}Z`, C.creamDD, 9);
  R(x - w / 2 + 6, y - H_ - 6, w - 12, 60, 0, C.brownD, 8); back();
  const b = R(x - w / 2, y - H_, w, H_, 6, '#D39A62', 11); clip(b, () => dots(x - w / 2, y - H_, w, H_, 20, C.brown, (u, v) => u * .8 + v * .4 - .4)); paint(b, null, 11); R(x - 32, y - H_, 64, H_, 0, C.creamD, 6); if (lab) lab(); };
SH._.bricks = (a, b) => { fillBg(a); for (let j = 0; j < 12; j++) for (let i = -1; i < 8; i++) if (rnd(i * 5 + j * 3) > .55) R(i * 160 + (j % 2) * 80, j * 92, 150, 82, 6, b, 0); };

// 16 | "You didn't find him."
SH.s16 = (t, d) => {
  const h = SH._, p = h.at0('s16', 'pop', .3 * d), g = t > p ? spring((t - p) * 1.4, 11, 6) : 0, sk = t < p ? sin(t * 50) * 3 * clamp(t / p) : 0;
  h.bricks(C.creamD, C.creamDD); dots(0, 0, W, 1060, 28, C.brown, (u, v) => .35 - v * .5, .6);
  R(110, 230, 470, 850, 10, C.brownD, 12); R(140, 262, 410, 820, 4, C.yellow, 9); dots(140, 262, 410, 800, 24, C.yellowD, (u, v) => .9 - v);
  P('M580,232 L690,280 V1090 L580,1080Z', C.red, 10); E(664, 700, 14, 18, C.yellow, 6);
  R(-20, 1056, 1120, 900, 0, C.skyD, 11); R(-20, 1056, 1120, 40, 0, C.sky, 11); P('M0,1250 H1080 L1140,1960 H-60Z', C.sky, 10); L('M-20,1470 H1100', 8); dots(0, 1250, W, 680, 28, C.skyD, (u, v) => v * 1.0 - .2);
  h.shadow(330, 1076, 190, 18);
  const sc = sin(t * 3.4) * 7; // sweeping the horizon, the wrong one
  h.kid({ x: 330, y: 600, s: .9, look: [-.95, -.1], mouth: 'flat', brow: .3, tilt: -5 + sc * .4, pants: C.brownD, shoes: C.ink, armL: [-128, -96 + sc, 50, 'none'], armR: [60, 190, 60, 'none'],
    headgear: () => { P('M-150,-172 Q0,-216 150,-172 Q130,-140 0,-160 Q-130,-140 -150,-172Z', C.creamD, 9); P('M-92,-178 C-96,-300 96,-300 92,-178 Q0,-206 -92,-178Z', C.creamD, 9); L('M-92,-190 Q0,-216 92,-190', 14, C.red); } });
  at(238, 492 + sc, 1, -4 + sc, () => { R(-108, -30, 84, 56, 10, C.ink, 7); R(-34, -22, 60, 42, 8, C.grey, 7); E(-108, -2, 13, 29, C.sky, 6); }); hand(214, 520 + sc, C.skin[4], -30, -1, 'mitt', 1.1);
  at(350, 830, 1, 4 + sin(t * 4) * 1.5, () => { P('M-150,-84 L-50,-104 L50,-84 L150,-104 V80 L50,100 L-50,80 L-150,100Z', C.paper, 9); L('M-50,-104 V80 M50,-84 V100', 5, C.creamDD); L('M-110,54 q50,-70 90,-20 q40,40 80,-40', 7, C.red); text('?', 98, -24, 90, C.red); hand(-146, 30, C.skin[4], 20, -1); hand(146, 30, C.skin[4], 20, 1); });
  h.shadow(830, 1080, 230, 20);
  at(sk, 0, 1, 0, () => h.parcel(816, 1076, 360, 250, () => { at(818, 966, 1, -3, () => { R(-140, -66, 280, 132, 8, C.paper, 8); text('TO: YOU', 0, -20, 56, C.ink); text('ordered: no', 0, 34, 40, C.red, { font: 'Body', weight: 800 }); }); },
    () => { if (t <= p) return; ctx.save(); const c = new Path2D(); c.rect(400, 0, 700, 850); ctx.clip(c); const y = 696 + (1 - g) * 420, wv = sin(t * 12) * 16;
      streamer({ x: 816, y, s: .88, legs: false, mouth: 'yell', brow: 1, wide: 1.15, tilt: 5 + sin(t * 7) * 5, look: [-.8, .1], armL: [-150, -190 + wv, 0, 'open'], armR: [170, -170 - wv, 40, 'open'] }); ctx.restore(); }));
  if (t > p) for (let i = 0; i < 12; i++) { const a = -Math.PI * (.12 + .76 * rnd(i)), v = 620 + 420 * rnd(i + 7), q = t - p; at(816 + cos(a) * v * q * 1.1, 780 + sin(a) * v * q * 1.3 + 620 * q * q, 1, i * 40 + q * 400, () => R(-16, -9, 32, 18, 3, [C.yellow, C.red, C.sky][i % 3], 5)); }
  at(700, 1420, 1, 0, () => { h.shadow(0, 100, 260, 22, .3); P('M-230,80 L-190,-70 H190 L230,80Z', C.brown, 10); L('M-204,62 L-172,-54 H172 L204,62Z', 5, C.creamDD); text('WELCOME', 0, 10, 60, C.cream); });
  mascot('sneak', 226, 1716, .86, sin(t * 5) * 2);
  at(640, 1766, 1, 0, () => { L('M-20,-230 L30,0 H200', 34); L('M-20,-230 L30,0 H200', 14, C.red); L('M-70,-230 H30', 34); L('M-70,-230 H30', 14, C.red); E(20, 14, 38, 38, C.ink, 9); E(20, 14, 14, 14, C.yellow, 5); });
};

// 17 | "You got delivered."   starts on the kid's shot-1 pose, pulls back to show the box
SH.s17 = (t, d) => {
  const h = SH._, out = h.at0('s17', 'out', .15 * d), lab = h.at0('s17', 'label', .3 * d), b = ease((t - out) / .4), roll = (1 - outBack((t - out) / .6, .9)) * 60;
  const z = lerp(1.85, 1, b), cx = lerp(690, 540, b), cy = lerp(1190, 960, b);
  ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-cx, -cy);
  h.bricks(C.redD, '#C20410'); dots(0, 0, W, 900, 28, C.redDD, (u, v) => .8 - v);
  at(600, 440, 1, 0, () => { R(-330, -300, 660, 720, 70, C.ink, 12, C.cream); const p = R(-294, -262, 588, 690, 44, C.yellow, 8); clip(p, () => { h.rays(0, 20, C.yellowD, 16, .1 + t * .2); }); });
  const wv = sin(t * 10) * 14;
  streamer({ x: 600, y: 520 + Math.abs(sin(t * 7)) * -10, s: 1.1, legs: false, mouth: 'yell', brow: 1.2, wide: 1.2, look: [0, .9], armL: [-176, -110 + wv, 0, 'open', -20], armR: [176, -110 - wv, 0, 'open', -20] });
  R(-20, 850, 1120, 1100, 0, C.grey, 11); dots(0, 850, W, 1060, 28, C.ink, (u, v) => v * 1.0 - .1, .8); R(-20, 850, 1120, 54, 0, C.creamDD, 11);
  const mat = P('M330,904 H890 L1010,1960 H150Z', C.sky, 9); clip(mat, () => dots(150, 904, 860, 1040, 26, C.skyD, (u, v) => v * .9 - .15)); paint(mat, null, 9);
  at(roll, 0, 1, 0, () => {
    h.shadow(690, 1732, 330, 34, .45);
    L('M414,1130 L436,1700 H930', 40); L('M414,1130 L436,1700 H930', 18, C.red);
    h.parcel(690, 1672, 440, 330, () => { if (t > lab) at(690, 1536, h.pop(t, lab, .22, 2.6), -2.5, () => { R(-186, -112, 372, 224, 10, C.paper, 9); text('CONTENTS', 0, -74, 38, C.grey, { font: 'Body', weight: 800 }); text('1 VIEW', 0, 4, 86, C.red); text('still scrolling', 0, 78, 42, C.ink, { font: 'Body', weight: 800 }); }); },
      () => { h.kid({ x: 690, y: 1210, s: 1.08, legs: false, look: [0, .95], mouth: 'flat', lid: .38, brow: -.4, tilt: 3 + sin(t * 1.3), blink: h.blinkAt(t, d * .8), armL: [-56, 130, 70, 'none'], armR: [56, 130, 70, 'none'] });
        at(690, 1310, .88, sin(t) * 1.2, () => { R(-66, -86, 132, 176, 20, C.ink, 8); E(0, -56, 11, 11, C.grey, 0); hand(-70, 14, C.skin[4], 20, -1); hand(70, 14, C.skin[4], 20, 1); }); });
    for (const x of [470, 620]) at(x, 1726, 1, roll * 2, () => { E(0, 0, 40, 40, C.ink, 9); E(0, 0, 15, 15, C.yellow, 5); L('M-26,0 H26', 5, C.yellow); });
  });
  mascot('courier', 216, 1730, .86, 0);
  ctx.restore();
};
