// Look-frame scenes. Each is a function of t (seconds into the scene) so the proof clip can reuse it.
const SC = {};
const fillBg = c => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };

// 1 ---------------------------------------------------------------- bedroom, night. No mascot.
SC.bedroom = t => {
  fillBg(C.navy);
  dots(0, 0, W, 1100, 26, C.night, (u, v) => .95 - v * 1.1 + Math.abs(u - .5) * .5);
  // window
  at(790, 548, 1, 0, () => {
    const w = R(-190, -210, 380, 420, 16, '#0E3A63', 10);
    clip(w, () => {
      E(60, -90, 74, 74, C.yellow, 0); E(28, -108, 62, 62, '#0E3A63', 0);
      for (let i = 0; i < 9; i++) star(-160 + rnd(i) * 320, -180 + rnd(i + 20) * 210, 9, C.cream, 0);
      [[-190, 60, 90], [-108, 120, 70], [-44, 20, 84], [34, 90, 76], [104, 40, 96]].forEach(([x, y, q], k) => { R(x, y, q, 300, 0, C.night, 7); for (let a = 0; a < 6; a++) if (rnd(k * 9 + a) > .4) R(x + 16 + (a % 2) * 32, y + 20 + (a >> 1) * 44, 18, 22, 0, C.yellow, 0); });
    });
    L('M0,-210 V210 M-190,0 H190', 10); R(-216, 206, 432, 34, 8, C.brown, 9);
  });
  // posters + lamp
  at(170, 590, 1, -4, () => { R(-84, -110, 168, 220, 6, C.sky, 8); star(0, -20, 62, C.yellow, 7, 5, .45); R(-56, 58, 112, 16, 4, C.ink, 0); });
  // headboard + pillows
  P('M96,1150 L96,742 Q96,690 150,690 L880,690 Q934,690 934,742 L934,1150Z', C.brown, 10); L('M150,752 H880', 6, C.brownD); R(150, 780, 730, 300, 20, C.brownD, 0);
  P('M190,1010 C170,850 220,826 350,834 C420,838 440,870 430,1000Z', C.cream, 9); P('M600,1010 C590,850 640,826 770,834 C850,838 870,880 850,1000Z', C.cream, 9);
  // phone light
  ctx.save(); ctx.globalAlpha = .2; ctx.fillStyle = '#FFF3C4'; ctx.beginPath(); ctx.moveTo(510, 1010); ctx.lineTo(180, 420); ctx.lineTo(850, 420); ctx.fill(); ctx.restore();
  person({ x: 510, y: 836, s: 1.18, legs: false, skin: C.skin[4], hair: 'curls', hairCol: C.ink, top: C.yellow, topD: C.yellowD, hood: true, look: [0, .95], mouth: 'flat', lid: .38, brow: -.4, tilt: 3 + sin(t * 1.3),
    armL: [-52, 196, 70, 'none'], armR: [52, 196, 70, 'none'] });
  at(510, 1056, 1, sin(t) * 1.2, () => { R(-66, -100, 132, 190, 20, C.ink, 8); E(0, -66, 11, 11, C.grey, 0); hand(-70, 14, C.skin[4], 20, -1); hand(70, 14, C.skin[4], 20, 1); });
  // duvet
  const du = P('M-20,1960 L-20,1200 C60,1090 210,1066 330,1090 C420,1050 610,1050 700,1090 C830,1064 990,1090 1100,1200 L1100,1960Z', C.red, 11);
  clip(du, () => {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) star(80 + i * 200 + (j % 2) * 100, 1190 + j * 118, 24, C.yellow, 0, 4, .3, .2);
    dots(0, 1060, W, 900, 24, C.redDD, (u, v) => v * 1.15 - .25 + Math.abs(u - .5) * .35, .8);
    L('M330,1096 C300,1240 340,1500 280,1900', 9); L('M700,1096 C740,1260 700,1480 770,1900', 9); L('M160,1160 C190,1300 150,1420 176,1560', 6); L('M900,1150 C880,1290 920,1400 890,1500', 6);
  });
  // the cat does not care either
  at(610, 1452, 1.15, 0, () => {
    const br = 1 + sin(t * 2) * .012; ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.ellipse(6, 92, 236, 26, 0, 0, TAU); ctx.fill();
    at(0, 90, [1, br], 0, () => { P('M-214,0 C-236,-130 -110,-178 20,-168 C160,-160 236,-90 220,0Z', C.cream, 9);
      for (const [x, k] of [[-10, 1], [54, .9], [116, .74]]) P(`M${x},${-168 * k - 2} q22,34 6,${72 * k}`, null, 16, C.brown); });
    P('M208,70 C250,96 60,116 -30,92', null, 46); P('M208,70 C250,96 60,116 -30,92', null, 30, C.cream);
    at(-150, 22, 1, -6, () => { P('M-84,20 L-92,-92 L-40,-56 Q0,-66 40,-56 L92,-92 L84,20 Q60,74 0,74 Q-60,74 -84,20Z', C.cream, 9); P('M-18,-60 l18,36 l18,-36z', C.brown, 0); L('M-54,10 q16,16 32,0 M22,10 q16,16 32,0', 7); P('M-9,28 h18 l-9,11z', C.red, 5); L('M0,40 q-12,14 -22,4 M0,40 q12,14 22,4', 5); });
  });
  // the empty search bar: the actual point of the shot
  at(500, 270, 1, -2 + sin(t * 1.7) * .6, () => {
    P('M-10,150 L30,150 L16,214Z', C.paper, 9);
    R(-420, -74, 840, 236, 40, C.paper, 10); R(-392, -48, 784, 104, 52, '#FFFFFF', 8);
    E(-334, -4, 23, 23, null, 9); L('M-317,14 l20,20', 11);
    if ((t * 1.6) % 1 < .6) R(-268, -34, 8, 62, 0, C.ink, 0);
    text('no recent searches', -372, 110, 42, C.grey, { align: 'left', font: 'Body', weight: 800 });
  });
};

// 2 ---------------------------------------------------------------- the feed: he climbs out of the phone
SC.feed = t => {
  fillBg(C.yellow);
  ctx.fillStyle = C.yellowD; for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + t * .05; ctx.beginPath(); ctx.moveTo(520, 640); ctx.arc(520, 640, 1800, a, a + TAU / 36); ctx.fill(); }
  dots(0, 1050, W, 900, 28, C.red, (u, v) => v * 1.05 - .15);
  const fl = i => sin(t * 1.8 + i * 1.7) * 9;
  [[118, 330, 4, -12, 210], [930, 300, 3, 10, 220], [106, 780, 6, 9, 190], [968, 760, 1, -9, 200]].forEach(([x, y, k, r, w], i) => tile(x, y + fl(i), w, w * 1.5, k, r, { shadow: 1 }));
  const y0 = 610;
  ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.beginPath(); ctx.roundRect(258, 168, 580, 940, 90); ctx.fill();
  phone(520, y0, 530, 870, 0, () => {
    ctx.fillStyle = C.skyD; ctx.fillRect(-300, -500, 600, 1000); dots(-280, -450, 560, 900, 26, C.sky, (u, v) => 1.1 - v * 1.1);
    
    R(-250, 330, 330, 26, 13, 'rgba(255,249,236,.85)', 0); R(-250, 372, 220, 22, 11, 'rgba(255,249,236,.55)', 0);
  });
  // body stays inside the glass, the top half does not
  const wob = sin(t * 3) * 1.6;
  ctx.save(); const cp = new Path2D(); cp.rect(0, 0, W, 760); cp.roundRect(255, 175, 530, 870, 50); ctx.clip(cp);
  streamer({ x: 520, y: 640, s: 1.5, rot: 4 + wob, legs: false, mouth: 'yell', wide: 1.2, brow: 1, look: [.1, .2], armL: [-190, 104, -20, 'none'], armR: [226, -190, 70, 'none'] });
  ctx.restore();
  at(520, 640, 1.5, 4 + wob, () => { for (let i = 3; i >= 0; i--) R(-206, 46 + i * 27, 66 - (i === 3 ? 10 : 0), 34, 17, C.skin[0], 6); hand(226, -200, C.skin[0], 14 + sin(t * 9) * 14, 1, 'open', 1.35); });
  // like stack inside the phone
  [[724, 800], [724, 890], [724, 980]].forEach(([x, y], i) => { if (i === 0) P(`M${x},${y + 24} C${x - 44},${y - 4} ${x - 26},${y - 38} ${x},${y - 14} C${x + 26},${y - 38} ${x + 44},${y - 4} ${x},${y + 24}Z`, C.red, 6); else if (i === 1) P(`M${x - 28},${y - 22} h56 q8,0 8,8 v24 q0,8 -8,8 h-30 l-18,16 v-16 h-8 q-8,0 -8,-8 v-24 q0,-8 8,-8z`, '#FFF9EC', 6); else P(`M${x - 28},${y + 18} q4,-34 32,-32 v-16 l30,28 -30,26 v-16 q-20,-2 -32,10z`, '#FFF9EC', 6); });
  [[600, 1560, 2, -14], [806, 1500, 5, 9]].forEach(([x, y, k, r]) => tile(x, y, 196, 270, k, r, { shadow: 1 }));
};

// 3 ---------------------------------------------------------------- the streamer's room. No mascot.
SC.stream = t => {
  fillBg(C.redD);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const x = i * 168 - 30, y = j * 168 + 20; if ((i + j) % 2) { P(`M${x},${y} h160 v160 h-160z`, '#C20410', 0); P(`M${x},${y} l80,80 l-80,80z`, C.redDD, 0); P(`M${x},${y} l80,80 l80,-80z`, '#DB0512', 0); } else { P(`M${x},${y} h160 v160 h-160z`, '#A8020D', 0); } }
  dots(0, 0, W, 1100, 26, C.redDD, (u, v) => Math.hypot(u - .45, v - .5) * 1.7 - .5);
  // neon + shelf
  L('M40,150 H1040', 26); L('M40,150 H1040', 12, C.yellow);
  at(206, 452, 1, 0, () => { R(-160, 0, 300, 26, 4, C.brown, 8); P('M-120,0 v-26 q-40,-6 -40,-60 h20 M-60,0 v-26 q40,-6 40,-60 h-20', null, 9); P('M-136,-96 h92 q0,72 -46,74 q-46,-2 -46,-74z', C.yellow, 8); R(-108, -22, 36, 22, 3, C.yellowD, 7);
    P('M40,0 l8,-54 h62 l8,54z', C.sky, 8); P('M78,-54 C40,-90 30,-130 44,-150 C70,-130 78,-100 78,-54 C80,-110 96,-140 126,-140 C126,-104 108,-80 78,-54Z', '#2E8E5A', 0); L('M78,-54 C40,-90 30,-130 44,-150 C70,-130 78,-100 78,-54 C80,-110 96,-140 126,-140 C126,-104 108,-80 78,-54', 7); });
  // ring light glow
  E(520, 560, 360, 360, 'rgba(255,243,196,.16)', 0); E(520, 560, 318, 318, null, 62); E(520, 560, 318, 318, null, 42, '#FFF6D6');
  // chair
  P('M286,1000 C270,640 330,560 520,560 C710,560 770,640 754,1000Z', C.ink, 10); P('M322,1000 C312,680 350,606 420,592 L420,1000Z', C.yellow, 0); P('M718,1000 C728,680 690,606 620,592 L620,1000Z', C.yellow, 0);
  const b = sin(t * 5) * 6;
  streamer({ x: 520, y: 760 + b * .5, s: 1.36, legs: false, mouth: Math.floor(t * 7) % 3 ? 'open' : 'yell', brow: 1, look: [.35, .3], tilt: -5 + sin(t * 2.4) * 4, armL: [-216, -30 + b, 60, 'open', -12], armR: [150, 232, 40, 'none'] });
  // boom mic
  limb(1100, 620, 960, 470, 800, 640, 14, C.grey, 7); limb(800, 640, 760, 700, 706, 740, 14, C.grey, 7);
  at(676, 768, 1, 52, () => { R(-34, -66, 68, 112, 32, C.grey, 9); L('M-34,-24 H34 M-34,-2 H34', 5); R(-24, 46, 48, 40, 6, C.ink, 7); });
  // desk + keyboard + can (blank label)
  P('M-20,1010 H1100 V1096 H-20Z', C.brown, 10); L('M0,1050 H1080', 5, C.brownD);
  P('M330,1010 l28,-44 h330 l28,44z', C.ink, 8); for (let j = 0; j < 2; j++) for (let i = 0; i < 11; i++) R(368 + i * 28 - j * 3, 976 + j * 16, 20, 10, 2, i % 4 === 1 ? C.yellow : C.sky, 0);
  at(178, 1010, 1, 0, () => { R(-38, -124, 76, 124, 12, C.sky, 8); P('M-38,-90 h76 v46 h-76z', '#FFF9EC', 6); E(0, -124, 32, 8, '#E9EEF2', 6); });
  at(934, 1010, 1, 0, () => { P('M-118,-190 h236 v150 h-236z', C.ink, 9); R(-100, -174, 200, 118, 4, C.skyD, 0); tile(-40, -115, 72, 100, 3, 0, { lw: 4, bare: 1 }); for (let i = 0; i < 4; i++) R(14, -160 + i * 26, 50 + rnd(i) * 26, 12, 6, '#FFF9EC', 0); R(-14, -40, 28, 40, 0, C.ink, 7); });
  // front of the desk
  ctx.fillStyle = C.sky; ctx.fillRect(0, 1096, W, 900); dots(0, 1130, W, 490, 28, C.skyD, (u, v) => .95 - v * 1.1);
  for (const x of [-30, 960]) { R(x, 1096, 150, 560, 0, C.brown, 10); for (let i = 0; i < 3; i++) { R(x + 16, 1124 + i * 176, 118, 150, 6, C.brownD, 7); E(x + 75, 1199 + i * 176, 13, 13, C.yellow, 6); } }
  P('M-20,1656 H1100 V1960 H-20Z', C.skyD, 10); E(560, 1840, 560, 150, C.red, 10); E(560, 1840, 470, 112, null, 14, C.yellow); dots(0, 1656, W, 300, 26, C.navy, (u, v) => v * 1.1 - .35); L('M-10,1100 H1100', 14, C.yellow); L('M-10,1112 H1100', 6);
  L('M210,1100 C230,1420 190,1500 330,1640', 18); L('M210,1100 C230,1420 190,1500 330,1640', 7, C.red);
  // the camera in front of us, watching
  at(600, 1500, 1, 3, () => {
    for (const [w, c] of [[44, C.ink], [24, C.grey]]) L('M0,120 L-150,440 M0,120 L20,470 M0,120 L180,440', w, c);
    R(-90, -284, 220, 76, 16, C.yellowD, 10); R(-300, -230, 600, 380, 40, C.yellow, 11); clip(R(-300, -230, 600, 380, 40, null, 0), () => dots(-300, -40, 600, 190, 18, C.yellowD, (u, v) => v * 1.1 - .1)); E(240, -258, 34, 22, C.red, 9);
    const p = R(-262, -190, 420, 296, 16, C.redD, 9);
    clip(p, () => { dots(-262, -190, 420, 300, 18, C.redDD, (u, v) => v); E(16, -58, 118, 118, null, 16, '#FFF6D6'); streamer({ x: 16, y: 20, s: .56, legs: false, mouth: Math.floor(t * 7) % 3 ? 'open' : 'yell', brow: 1, tilt: -5, armL: [-216, -30, 60, 'open'], armR: [150, 300, 20, 'none'] }); });
    if ((t * 1.4) % 1 < .7) E(-222, -150, 13, 13, C.red, 5); text('REC', -164, -149, 28, '#FFF9EC', { font: 'Body', weight: 800 });
    for (let i = 0; i < 3; i++) E(226, -120 + i * 82, 26, 26, C.grey, 8);
  });
  at(174, 262, 1, -3, () => { R(-116, -52, 232, 104, 24, C.red, 10); R(-104, -40, 208, 80, 16, null, 4, '#FFF9EC'); E(-62, 0, 14, 14, '#FFF9EC', 0); text('LIVE', 26, 3, 56, '#FFF9EC'); });
};

// 4 ---------------------------------------------------------------- the clip factory (mechanism scene)
function belt(x0, x1, y, dir, t) {
  R(x0, y, x1 - x0, 64, 32, C.ink, 9); R(x0 + 10, y + 10, x1 - x0 - 20, 44, 22, C.grey, 0);
  for (let x = x0 + 36; x < x1 - 20; x += 92) at(x, y + 32, 1, t * 160 * dir, () => { E(0, 0, 19, 19, C.yellow, 7); L('M-12,0 H12', 6); });
}
SC.factory = t => {
  fillBg(C.skyL);
  dots(0, 0, W, 1200, 28, C.sky, (u, v) => .95 - v * .9);
  // back wall: windows and pipes
  for (const x of [90, 900]) at(x, 330, 1, 0, () => { R(-110, -150, 220, 260, 10, '#FFF9EC', 8); L('M0,-150 V110 M-110,-20 H110', 7); });
  limb(-20, 150, 540, 130, 1100, 150, 34, C.yellow, 8); limb(760, 150, 770, 260, 760, 420, 28, C.yellow, 8);
  R(0, 1050, W, 900, 0, C.skyD, 0); dots(0, 1050, W, 900, 28, C.navy, (u, v) => v * 1.1 - .1); L('M-10,1050 H1100', 10);
  // the strip: one long stream, being fed to the blades
  const off = (t * 130) % 190;
  at(0, 0, 1, 0, () => {
    const y = 470;
    R(100, y - 118, 566, 236, 0, C.ink, 0);
    clip(new Path2D(`M100,${y - 130} h560 v260 h-560z`), () => {
      for (let i = -1; i < 4; i++) { const x = 210 + i * 190 + off - 30; tile(x, y, 172, 172, 3 - i + Math.floor(t * 130 / 190) * 0, 0, { lw: 5, bare: 1 }); }
      for (let i = -2; i < 15; i++) for (const q of [-1, 1]) R(100 + i * 42 + (off % 42), y + q * 103 - 9, 22, 18, 4, C.paper, 0);
    });
  });
  // the reel
  at(120, 470, 1, 0, () => { at(0, 0, 1, t * 40, () => { E(0, 0, 214, 214, C.red, 11); E(0, 0, 186, 186, C.redD, 7); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; E(cos(a) * 112, sin(a) * 112, 48, 48, C.skyL, 9); } });
    E(0, 0, 60, 60, C.yellow, 9); });
  at(230, 726, 1, -3, () => { R(-196, -46, 392, 92, 12, C.paper, 9); text('ONE STREAM', 0, 3, 47); });
  // giant scissors with hands
  const open = 7 + 21 * Math.abs(sin(t * 5.2));
  scissors(694, 610, 1.28, 0, open, C.red);
  // cut clips tumbling
  [[800, 440, 5, 14, 1], [902, 590, 0, 32, 1], [858, 772, 7, -18, 1]].forEach(([x, y, k, r], i) => tile(x + sin(t * 3 + i) * 6, y + sin(t * 4 + i * 2) * 12, 158, 158, k, r + sin(t * 3 + i) * 7, { lw: 6, bare: 1, shadow: 1 }));
  // belts: everything on them is the same man
  belt(120, 1130, 936, 1, t);
  for (let i = 0; i < 7; i++) { const x = 190 + ((i * 172 + t * 150) % 1130); tile(x, 850, 150, 164, i * 3 + 1, (rnd(i) - .5) * 10, { lw: 6, bare: 1 }); }
  belt(-60, 1000, 1716, -1, t);
};
SC.factoryFront = t => {   // drawn after the mascot, so he sits in the pile
  const heap = [[470, 1640, 4, -8], [640, 1636, 1, 6], [560, 1500, 6, 12], [806, 1640, 3, -5], [728, 1490, 0, -12], [650, 1368, 5, 7], [890, 1506, 2, 10], [60, 1650, 0, 6], [810, 1370, 7, -9], [950, 1650, 5, 12]];
  heap.sort((a, b) => a[1] - b[1]).forEach(([x, y, k, r], i) => tile(x, y + sin(t * 9 + i) * 2, 164, 176, k, r, { lw: 7, bare: 1 }));
};

// 5 ---------------------------------------------------------------- the big moment
SC.who = t => {
  fillBg(C.ink);
  dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .42) * 1.6) * 1.05);
  // hanging strips
  [[80, 700, 3], [250, 330, 5], [858, 300, 1], [1004, 760, 0]].forEach(([x, h, k], i) => at(x, -40, 1, sin(t * 1.3 + i) * 2.4, () => {
    R(-74, 0, 148, h, 0, '#1B1714', 6, '#3b352e'); for (let y = 66 + (h % 130) / 2; y < h - 50; y += 134) tile(0, y, 104, 116, k + Math.round(y / 134), 0, { lw: 3, bare: 1 });
    for (let y = 14; y < h - 10; y += 34) for (const q of [-1, 1]) R(q * 63 - 6, y, 12, 16, 3, C.cream, 0);
    P(`M-76,${h - 26} l152,40 v30 h-152z`, C.ink, 0); L(`M-74,${h - 26} l148,38`, 6, C.cream);
  }));
  const s = 1 + sin(t * 1.4) * .012;
  E(540, 860, 500 * s, 500 * s, C.yellow, 0);
  const spot = new Path2D(); spot.arc(540, 860, 500 * s, 0, TAU); clip(spot, () => dots(40, 700, 1000, 700, 28, C.yellowD, (u, v) => v * 1.25 - .2)); paint(spot, null, 12, C.ink);
  // hands cutting the strips, behind the mascot so no blade crosses his face
  const snip = i => 9 + 14 * Math.abs(sin(t * 6 + i * 1.3));
  const arm = (d, w = 118) => { L(d, w + 14, C.cream); L(d, w); };
  const grip = (x, y, r, s, i) => { scissors(x, y, s, r, snip(i), C.red); at(x, y, s, r, () => { P('M-92,96 C-104,40 -34,52 -6,72 C30,48 104,44 96,104 C110,180 66,238 6,240 C-60,240 -104,180 -92,96Z', C.ink, 8, C.cream); L('M-52,92 q-6,40 6,72 M-6,86 q-6,42 4,78 M44,88 q2,38 2,66', 7, C.cream); }); };
  arm('M-90,1250 L-6,1130'); grip(44, 972, 2, .9, 0);
  arm('M1180,560 L1120,520'); grip(1000, 500, -80, .84, 1);
};
SC.whoFront = t => {   // what they leave behind
  for (const [x, y, k, r] of [[70, 1800, 4, -14], [262, 1816, 1, 8], [452, 1796, 6, -6], [646, 1818, 2, 11], [836, 1800, 0, -9], [1016, 1812, 5, 12], [150, 1900, 3, 6], [360, 1906, 0, -10], [560, 1900, 7, 5], [752, 1908, 1, -7], [950, 1902, 4, 9]]) tile(x, y, 176, 190, k, r, { lw: 7, bare: 1 });
};

// 6 ---------------------------------------------------------------- outdoor story scene
SC.roadside = t => {
  fillBg(C.sky);
  dots(0, 0, W, 900, 30, C.skyL, (u, v) => v * 1.25 - .15);
  const cloud = (x, y, s) => at(x, y, s, 0, () => P('M-150,40 C-210,40 -210,-30 -140,-34 C-130,-100 -40,-110 -16,-62 C20,-110 110,-90 106,-28 C170,-30 180,40 120,40Z', '#FFF9EC', 9));
  cloud(860 + t * 8, 300, .9); cloud(230 + t * 5, 420, .6);
  P('M-20,820 C160,720 330,760 480,790 C660,700 900,720 1100,800 V1000 H-20Z', C.yellowD, 9); dots(0, 740, W, 220, 20, C.brown, (u, v) => v * .9 - .3);
  at(900, 500, 1.15, t * 9, () => {
    ctx.fillStyle = '#FFF3A8'; ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i * TAU / 24, r = i % 2 ? 150 : 206; ctx.lineTo(cos(a) * r, sin(a) * r - 20); } ctx.fill();
  });
  // pole wires
  L('M980,860 V360', 26); L('M980,860 V360', 10, C.brown); L('M910,410 H1050', 20); L('M910,410 H1050', 7, C.brown); L('M912,410 Q560,520 -20,400 M1048,410 Q1070,420 1100,424', 5);
  ctx.fillStyle = C.grey; ctx.fillRect(0, 900, W, 1100); L('M-10,900 H1100', 10); dots(0, 900, W, 1040, 28, C.ink, (u, v) => v * .95 - .2, .6);
  for (let i = 0; i < 4; i++) P(`M${-60 + i * 330},1430 h200 l-40,46 h-200z`, C.yellow, 0);
  // smoke
  for (let i = 5; i >= 0; i--) { const u = ((t * .22 + i / 6) % 1); at(300 + sin(u * 7 + i) * 34, 600 - u * 400, (.5 + u * .8) * (1 - ease((u - .72) / .28) * .75), 0, () => P('M-70,30 C-120,20 -110,-50 -56,-50 C-40,-96 40,-96 56,-46 C110,-50 116,24 66,32Z', '#4A443E', 8)); }
  // the burned car
  at(310, 930, 1.12, 0, () => {
    ctx.fillStyle = 'rgba(5,5,5,.45)'; ctx.beginPath(); ctx.ellipse(10, 34, 400, 32, 0, 0, TAU); ctx.fill();
    P('M-330,0 C-350,-90 -330,-150 -250,-160 L-170,-176 C-130,-280 -70,-312 40,-312 C140,-312 190,-270 226,-172 C300,-164 350,-140 346,-60 L336,0Z', '#3A342E', 11);
    P('M-140,-178 C-108,-252 -74,-280 14,-282 L14,-176Z', '#15110E', 8); P('M44,-176 L44,-282 C120,-280 158,-250 186,-172Z', '#15110E', 8);
    clip(new Path2D('M-330,0 C-350,-90 -330,-150 -250,-160 L-170,-176 C-130,-280 -70,-312 40,-312 C140,-312 190,-270 226,-172 C300,-164 350,-140 346,-60 L336,0Z'), () => { dots(-340, -170, 690, 180, 17, C.ink, (u, v) => .3 + v * .6); P('M-260,-160 q30,40 60,10 q20,60 60,12 q40,40 70,-34z', C.brown, 0); P('M210,-168 q10,50 50,20 q20,40 60,0 l-20,-30z', C.brown, 0); });
    L('M28,-172 V-8', 7); L('M-120,-172 C-130,-90 -120,-40 -112,-8', 7); R(56, -140, 44, 14, 6, C.ink, 5);
    P('M-344,-96 l44,-8 l-2,40 l-40,6z', C.grey, 7); L('M-332,-88 l22,18 M-318,-96 l-6,34', 4);
    for (const x of [-206, 214]) { P(`M${x - 74},24 C${x - 80},-70 ${x + 80},-70 ${x + 74},24 C${x + 60},40 ${x - 60},40 ${x - 74},24Z`, C.ink, 9); E(x, -14, 30, 28, C.grey, 7); }
  });
  // her, holding up the survivor
  const h = sin(t * 6) * 5;
  person({ x: 716, y: 800, s: 1.12, skin: C.skin[2], hair: 'long', hairCol: '#2A1710', top: C.yellow, topD: C.yellowD, pants: C.skyD, mouth: 'open', wide: 1.2, brow: 1.4, look: [.7, -.7], tilt: 7,
    armL: [-196, 40, 30, 'none'], armR: [176, -150 + h, 40, 'none'] });
  at(716, 800, 1.12, 0, () => { at(-200, -30, 1, -7, () => { R(-52, -96, 104, 188, 20, C.red, 8); R(-40, -84, 46, 60, 12, C.ink, 5); E(-17, -68, 10, 10, C.sky, 4); E(-17, -42, 10, 10, C.sky, 4); star(12, 40, 20, C.yellow, 5, 5, .45); }); hand(-206, 52, C.skin[2], 10, -1, 'mitt', 1.15); });
  at(916, 520 + h * 1.1, 1, 6, () => {   // generic tumbler: our own drawing, no brand shape or logo
    P('M58,-70 C146,-74 146,84 44,80', null, 36); P('M58,-70 C146,-74 146,84 44,80', null, 19, C.redD);
    for (const [x, y, r] of [[-38, -176, 12], [26, -182, -14], [-6, -206, 30]]) at(x, y, 1, r, () => { R(-25, -25, 50, 50, 9, '#E6F6FF', 7); L('M-10,-10 l12,0', 5, '#FFFFFF'); });
    const cup = 'M-78,-160 H78 L64,0 L46,128 Q0,140 -46,128 L-64,0Z'; P(cup, C.red, 10); clip(new Path2D(cup), () => { dots(0, -160, 90, 300, 13, C.redDD, u => u * 1.2 - .2); R(-54, -138, 15, 200, 8, '#FFF9EC', 0); P('M-90,60 q50,26 90,4 q50,-20 90,8 v80 h-180z', '#3A342E', 0); });
    P(cup, null, 10); R(-90, -178, 180, 34, 14, '#FFF9EC', 9);
  });
  at(716, 800, 1.12, 0, () => hand(184, -196 + h, C.skin[2], -10, 1, 'mitt', 1.1));
  star(1010, 340, 34, '#FFF9EC', 7); star(800, 372, 24, '#FFF9EC', 6);
};

// 7 ---------------------------------------------------------------- "alleged" treatment: a courtroom sketch
SC.alleged = t => {
  fillBg('#C99C66');
  dots(0, 0, W, H, 22, C.brown, (u, v) => .5 * rnd(Math.floor(u * 49) * 7 + Math.floor(v * 87)) - .12, .8);
  dots(0, 1050, W, 900, 30, C.brownD, (u, v) => v * 1.1 - .2);
  R(-20, -20, 1120, 130, 0, C.brownD, 10); L('M0,86 H1080', 5, C.brown);
  at(760, 1420, 1, 6, () => { R(-150, -110, 300, 210, 4, C.paper, 7); for (let i = 0; i < 5; i++) R(-120, -70 + i * 32, 240 - rnd(i) * 90, 12, 6, C.creamDD, 0); E(0, -104, 16, 16, C.red, 6); });
  at(500, 676, .86, -1.2, () => {
    ctx.fillStyle = 'rgba(5,5,5,.35)'; ctx.fillRect(-414, -420, 860, 880);
    R(-430, -436, 860, 872, 6, '#F6E7CB', 9);
    clip(new Path2D('M-430,-436 h860 v872 h-860z'), () => {
      SK = true;
      L('M-430,250 H430', 8); L('M-200,-436 V250', 5);
      // ring light + clipper filming himself
      E(-338, -230, 70, 70, '#fff', 8); E(-338, -230, 44, 44, '#fff', 6); L('M-338,-158 V330', 9);
      person({ x: -160, y: 44, s: 1.02, legs: false, hair: 'cap', hood: true, mouth: 'smile', look: [.8, .1], armL: [-150, 190, 20, 'none'], armR: [128, 70, 50, 'none'] });
      at(-18, 102, 1, 8, () => { R(-40, -70, 80, 136, 12, C.ink, 7); }); hand(-24, 128, '#fff', 10, 1);
      // the sleeve from outside the frame with the brief
      at(0, 0, 1, sin(t * 2) * .8, () => {
        P('M440,-20 L320,-8 L320,92 L440,116Z', C.ink, 8); R(290, -14, 40, 112, 6, '#fff', 7); hand(258, 12, '#fff', -80, 1, 'mitt', 1.5);
        at(212, -196, 1, 4, () => { R(-192, -150, 384, 316, 6, '#fffdf6', 8); SK = false; text('INSTRUCTIONS', 0, -112, 32, '#2b2722', { sp: 4 }); L('M-150,-86 H150', 4, '#2b2722');
          ['\u201cDo NOT make', 'the videos feel', 'like ads or', 'promotions\u201d'].forEach((q, i) => text(q, 0, -44 + i * 52, 44, C.redD, { font: 'Body', weight: 800 })); SK = true; });
      });
      at(222, 196, 1, -8, () => { E(0, 0, 74, 74, '#fff', 8); E(0, 0, 58, 58, null, 5); text('$1', 0, 4, 64, '#2b2722'); });
      SK = false; text('per 1,000 views', 222, 308, 38, '#2b2722', { font: 'Body', weight: 800 });
      // pencil shading, corner
      ctx.save(); ctx.globalAlpha = .3; ctx.strokeStyle = '#2b2722'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.moveTo(-430 + i * 9, 262 + rnd(i) * 10); ctx.lineTo(-470 + i * 9, 330 + rnd(i + 50) * 22); ctx.stroke(); } ctx.restore();
    });
    R(-430, 352, 860, 84, 0, C.ink, 9); text('Claims in a lawsuit. Not proven in court.', 0, 396, 40, C.paper, { font: 'Body', weight: 800 });
    for (const x of [-396, 396]) { E(x, -404, 21, 21, C.red, 8); E(x - 6, -410, 6, 6, '#FFF9EC', 0); }
  });
  allegedTape(286, 336, 500, -7);
};

// 8 ---------------------------------------------------------------- proof as people, not a chart
SC.lineup = t => {
  fillBg(C.paper);
  for (let i = 0; i < 7; i++) L(`M-10,${190 + i * 118} H1100`, 5, C.creamDD);
  dots(0, 0, W, 1000, 28, C.creamD, (u, v) => Math.abs(u - .5) * 1.7 - .25);
  R(-20, 1010, 1120, 950, 0, C.skyD, 10); dots(0, 1010, W, 900, 28, C.navy, (u, v) => v * 1.1 - .1);
  ctx.save(); ctx.globalAlpha = .75; P('M400,-20 H616 L720,1010 H330Z', '#FFF3A8', 0); ctx.restore(); E(524, 1424, 250, 46, C.yellow, 0);
  at(500, 350, 1, -1, () => { L('M-300,-60 V-400 M300,-60 V-400', 8); R(-400, -62, 800, 124, 14, C.ink, 9); R(-386, -48, 772, 96, 8, null, 4, C.yellow); text('VIDEOS WITH AFFILIATE LINKS', 0, 3, 43, C.paper); });
  const sign = (hid) => { R(-62, -46, 124, 92, 8, hid ? C.creamD : C.yellow, 8); text('AD', 0, 4, 62, C.ink); };
  const cast = [
    ['curls', C.ink, 5, C.red, C.redD, 'whistle', [.9, -.6]], ['side', C.brown, 0, C.sky, C.skyD, 'smirk', [-.9, 0]], ['bun', '#2A1710', 1, C.yellow, C.yellowD, 'whistle', [.4, -.9]], ['beanie', C.red, 3, C.navy, C.night, 'flat', [.9, 0]], ['short', C.ink, 4, C.red, C.redD, 'smirk', [-.8, -.4]],
    ['cap', C.sky, 2, C.yellow, C.yellowD, 'whistle', [-.7, -.8]], ['long', C.yellowD, 0, C.red, C.redD, 'smirk', [.9, .1]], ['short', '#2A1710', 1, C.sky, C.skyD, 'smile', [0, .1]], ['bald', C.ink, 4, C.navy, C.night, 'whistle', [.8, -.7]], ['curls', C.brown, 3, C.yellow, C.yellowD, 'flat', [-.9, 0]]];
  const draw = (i, x, y, s) => { const [hair, hc, sk, top, topD, mouth, look] = cast[i], ok = i === 7, b = sin(t * 2.2 + i * 1.9) * 4;
    person({ x, y: y + b, s, legs: i > 4, hair, hairCol: hc, skin: C.skin[sk], top, topD, mouth, look, lid: ok ? 0 : .22, brow: ok ? .6 : 0, pants: i % 2 ? C.ink : C.brownD,
      handsBehind: !ok,
      armL: ok ? [-80, 112, 60, 'none'] : [-70, 176, -60, 'none'], armR: ok ? [80, 112, 60, 'none'] : [70, 176, -60, 'none'], held: ok ? k => { if (k === 'front') { at(0, 82, 1.35, -3, () => sign(false)); hand(-86, 108, C.skin[sk], 10, -1); hand(86, 108, C.skin[sk], 10, 1); } } : null }); };
  for (let i = 0; i < 5; i++) draw(i, 116 + i * 204, 652, .74);
  R(-20, 1010, 1120, 40, 0, C.sky, 9); E(524, 1424, 250, 46, C.yellow, 0);
  // nine labels, dropped on the floor
  [[120, 1500, -16], [330, 1530, 9], [760, 1510, -7], [946, 1540, 15], [196, 1640, 12], [420, 1670, -11], [640, 1636, 6], [860, 1672, -14], [560, 1780, 10]].forEach(([x, y, r], i) => at(x, y, [1.32, .92], r, () => { ctx.fillStyle = 'rgba(5,5,5,.35)'; ctx.fillRect(-56, -34, 130, 94); sign(true); }));
  for (const i of [5, 6, 8, 9, 7]) draw(i, 116 + (i - 5) * 204, 930, .93);
};
