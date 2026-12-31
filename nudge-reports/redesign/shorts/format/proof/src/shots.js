// Five animated shots, ported from the approved look (../../src/scenes.js). All take absolute time t; beat times are the consts above each shot.
const T2 = 1.8, T3 = 4.75, T4 = 6.95, T5 = 9.75, END = 14.2;      // shot starts
// ---------------------------------------------------------------- 1 bedroom
function bedroom(t) {
  const buzz = t > 1.42 ? wobble(t, 1.42, 60, 5) : 0, gone = t >= T2, z = kf(t, [[0, 1], [1.45, 1.07, lin], [T2 + .35, 1.2, eIn]]);
  push(510, 820, z, () => {
    fillBg(C.navy); dots(0, 0, W, 1100, 26, C.night, (u, v) => .95 - v * 1.1 + Math.abs(u - .5) * .5);
    at(790, 548, 1, 0, () => {
      const w = R(-190, -210, 380, 420, 16, '#0E3A63', 10);
      clip(w, () => { E(60, -90, 74, 74, C.yellow, 0); E(28, -108, 62, 62, '#0E3A63', 0);
        for (let i = 0; i < 9; i++) star(-160 + rnd(i) * 320, -180 + rnd(i + 20) * 210, 6 + 5 * Math.abs(sin(t * 3 + i)), C.cream, 0);
        [[-190, 60, 90], [-108, 120, 70], [-44, 20, 84], [34, 90, 76], [104, 40, 96]].forEach(([x, y, q], k) => { R(x, y, q, 300, 0, C.night, 7); for (let a = 0; a < 6; a++) if (rnd(k * 9 + a) > .4) R(x + 16 + (a % 2) * 32, y + 20 + (a >> 1) * 44, 18, 22, 0, C.yellow, 0); }); });
      L('M0,-210 V210 M-190,0 H190', 10); R(-216, 206, 432, 34, 8, C.brown, 9);
    });
    at(170, 590, 1, -4, () => { R(-84, -110, 168, 220, 6, C.sky, 8); star(0, -20, 62, C.yellow, 7, 5, .45); R(-56, 58, 112, 16, 4, C.ink, 0); });
    P('M96,1150 L96,742 Q96,690 150,690 L880,690 Q934,690 934,742 L934,1150Z', C.brown, 10); L('M150,752 H880', 6, C.brownD); R(150, 780, 730, 300, 20, C.brownD, 0);
    P('M190,1010 C170,850 220,826 350,834 C420,838 440,870 430,1000Z', C.cream, 9); P('M600,1010 C590,850 640,826 770,834 C850,838 870,880 850,1000Z', C.cream, 9);
    // phone light: flickers with every scroll, flares when he turns up
    const fl = (t * 2.3) % 1; ctx.save(); ctx.globalAlpha = t > 1.42 ? kf(t, [[1.42, .2], [1.5, .75], [1.8, .55], [2.1, 0]]) : .16 + .1 * (fl < .3 ? 1 - fl / .3 : 0); ctx.fillStyle = t > 1.42 ? C.yellow : '#FFF3C4'; ctx.beginPath(); ctx.moveTo(510, 1020); ctx.lineTo(180, 420); ctx.lineTo(850, 420); ctx.fill(); ctx.restore();
    const wow = t > 1.5, up = kf(t, [[1.42, 0], [1.56, 1, back]]), flick = fl < .25 ? sin(fl * 4 * Math.PI) : 0;
    const ex = gone ? kf(t, [[T2, 0], [T2 + .25, 1]]) : 0, wx = lerp(52, 176, ex), wy = lerp(196, 120, ex);
    person({ x: 510 + buzz * 4, y: 836 - up * 14, s: 1.18, legs: false, skin: C.skin[4], hair: 'curls', hairCol: C.ink, top: C.yellow, topD: C.yellowD, hood: true, look: wow ? [0, gone ? -.4 : .8] : [sin(t * 2.4) * .3, .95 - flick * .3], mouth: wow ? 'o' : 'flat', lid: wow ? 0 : .38, wide: wow ? 1.22 : 1, brow: wow ? 1.7 : -.4,
      blink: blinks(t, [.62]), tilt: wow ? -2 : 3 + sin(t * 1.9) * 2, armL: [-wx, wy, 70, ex ? 'open' : 'none', -20], armR: [wx, wy, 70, ex ? 'open' : 'none', 20] });
    if (!gone) at(510 + buzz * 9, 1056 - up * 20, 1, sin(t) * 1.2 + buzz * 7, () => { R(-66, -100, 132, 190, 20, C.ink, 8); E(0, -66, 11, 11, C.grey, 0); hand(-70, 14, C.skin[4], 20, -1); hand(70, 14 - flick * 26, C.skin[4], 20 - flick * 14, 1); });
    const du = P('M-20,1960 L-20,1200 C60,1090 210,1066 330,1090 C420,1050 610,1050 700,1090 C830,1064 990,1090 1100,1200 L1100,1960Z', C.red, 11);
    clip(du, () => {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) star(80 + i * 200 + (j % 2) * 100, 1190 + j * 118, 24, C.yellow, 0, 4, .3, .2);
      dots(0, 1060, W, 900, 24, C.redDD, (u, v) => v * 1.15 - .25 + Math.abs(u - .5) * .35, .8);
      L('M330,1096 C300,1240 340,1500 280,1900', 9); L('M700,1096 C740,1260 700,1480 770,1900', 9); L('M160,1160 C190,1300 150,1420 176,1560', 6); L('M900,1150 C880,1290 920,1400 890,1500', 6);
    });
    cat(t, t > 1.5);
    // empty search bar: shakes its head on "never", the magnifier hunts on "searched"
    const no = t > .5 && t < 1 ? sin((t - .5) * 38) * 16 * (1 - (t - .5) * 2) : 0, pop = kf(t, [[-.1, .7], [.16, 1, back]]);
    at(500 + no, 270, pop, -2 + sin(t * 1.7) * .6 + no * .08, () => {
      P('M-10,150 L30,150 L16,214Z', C.paper, 9); R(-420, -74, 840, 236, 40, C.paper, 10); R(-392, -48, 784, 104, 52, '#FFFFFF', 8);
      if ((t * 1.9) % 1 < .55) R(-268, -34, 8, 62, 0, C.ink, 0);
      at(kf(t, [[.85, 0], [1.02, 610], [1.2, 330], [1.42, 0]]), 0, 1, 0, () => { E(-334, -4, 23, 23, '#FFFFFF', 9); L('M-317,14 l20,20', 11); });
      text('no recent searches', -372, 110, 42, t > .5 && t < 1.42 ? C.red : C.grey, { align: 'left', font: 'Body', weight: 800 });
    });
  }, 0, buzz * 3, 0);
}
function cat(t, awake) {
  const ear = blinks(t, [.35, .5, 1.45, 1.58]);
  at(610, 1452, 1.15, 0, () => {
    const br = 1 + sin(t * 3) * .022; ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.ellipse(6, 92, 236, 26, 0, 0, TAU); ctx.fill();
    at(0, 90, [1, br], 0, () => { P('M-214,0 C-236,-130 -110,-178 20,-168 C160,-160 236,-90 220,0Z', C.cream, 9); for (const [x, k] of [[-10, 1], [54, .9], [116, .74]]) P(`M${x},${-168 * k - 2} q22,34 6,${72 * k}`, null, 16, C.brown); });
    const d = `M208,70 C250,96 60,116 -30,${92 - Math.max(0, sin(t * 4) * 26)}`; P(d, null, 46); P(d, null, 30, C.cream);
    at(-150, 22 - (awake ? 10 : 0), 1, awake ? 2 : -6, () => { const e = ear * 14;
      P(`M-84,20 L${-92 - e},${-92 + e} L-40,-56 Q0,-66 40,-56 L92,-92 L84,20 Q60,74 0,74 Q-60,74 -84,20Z`, C.cream, 9); P('M-18,-60 l18,36 l18,-36z', C.brown, 0);
      L('M-54,10 q16,16 32,0', 7); if (awake) { E(38, 6, 19, 17, WH, 6); E(40, 1, 7, 11, C.ink, 0); } else L('M22,10 q16,16 32,0', 7);
      P('M-9,28 h18 l-9,11z', C.red, 5); L('M0,40 q-12,14 -22,4 M0,40 q12,14 22,4', 5); });
  });
}

// ---------------------------------------------------------------- 2 feed
const BURST = 2.7, FEED = 3.4, ANY = 3.72;     // he bursts out, tiles, extra tiles
function feedBg(t) {
  fillBg(C.yellow); ctx.fillStyle = C.yellowD; const sp = t * .22 + kf(t, [[BURST, 0], [BURST + .5, .35, eOut]]);
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + sp; ctx.beginPath(); ctx.moveTo(520, 640); ctx.arc(520, 640, 1900, a, a + TAU / 36); ctx.fill(); }
  dots(0, 1050, W, 900, 28, C.red, (u, v) => v * 1.05 - .15);
}
function feedCard(k) {     // what you do watch: a cat, a pizza (each card 870 tall)
  if (k === 0) { ctx.fillStyle = C.red; ctx.fillRect(-270, -435, 540, 871); dots(-270, 0, 540, 418, 26, C.redD, (u, v) => v);
    at(0, 20, 2.1, 0, () => { P('M-84,20 L-92,-92 L-40,-56 Q0,-66 40,-56 L92,-92 L84,20 Q60,74 0,74 Q-60,74 -84,20Z', C.cream, 7); P('M-18,-60 l18,36 l18,-36z', C.brown, 0); for (const q of [-1, 1]) { E(36 * q, 4, 17, 20, WH, 5); E(34 * q, 6, 8, 13, C.ink, 0); } P('M-9,28 h18 l-9,11z', C.ink, 3); L('M0,40 q-12,14 -22,4 M0,40 q12,14 22,4', 5); }); }
  else { ctx.fillStyle = C.navy; ctx.fillRect(-270, -435, 540, 871); dots(-270, -422, 540, 840, 26, C.skyD, (u, v) => .8 - v);
    at(0, 0, 1.25, 12, () => { P('M-160,-120 Q0,-210 160,-120 L0,220Z', C.yellow, 9); P('M-176,-108 Q0,-206 176,-108 L150,-160 Q0,-250 -150,-160Z', C.brown, 9); for (const [x, y] of [[-56, -70], [50, -84], [0, 10], [20, 96]]) E(x, y, 28, 28, C.red, 7); }); }
}
function feed(t) {
  const B = BURST, land = kf(t, [[2.14, 0], [2.26, 1, eOut], [2.4, 1], [2.56, 2, eOut]]);
  // phone flies out of the bed, flips face-up and lands (match move from the bedroom)
  const f = clamp((t - T2) / .36), fe = ease(f), sc = lerp(.22, 1, outBack(f, 1.1)), flip = -cos(Math.PI * clamp(fe * 1.15)), jig = wobble(t, B, 34, 8);
  const py = lerp(1056, 610, fe) - sin(fe * Math.PI) * 150, burst = t >= B, bu = (t - B) / .3, blast = eOut((t - B) / .45);
  [[118, 330, 4, -12, 210, 0], [930, 300, 3, 10, 220, .07], [106, 780, 6, 9, 190, .14], [968, 760, 1, -9, 200, .21]].forEach(([x, y, k, r, w, d], i) => { const u = (t - FEED - d) / .3; if (u <= 0) return; const e = eOut(u);
    at(lerp(520, x, e), lerp(610, y, e) - sin(e * Math.PI) * 120 + sin(t * 2.4 + i * 1.7) * 9, lerp(.2, 1, back(u)), lerp(-160 * (i % 2 ? 1 : -1), 0, e), () => liveTile(0, 0, w, w * 1.5, k, r + sin(t * 2 + i) * 3, t, { shadow: 1 })); });
  const wob = sin(t * 3.4) * 2.2 + jig * 5, hop = burst ? -Math.abs(sin((t - B) * 5.2)) * 14 : 0;
  at(520, py, 1, 0, () => {
    if (f >= 1) { ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.beginPath(); ctx.roundRect(-262, -442, 580, 940, 90); ctx.fill(); }
    at(0, 0, [sc * Math.max(.04, Math.abs(flip)), sc], (1 - fe) * -24 + jig * 2.5, () => {
      if (flip < 0) { R(-281, -451, 562, 902, 74, C.ink, 9); R(-262, -432, 524, 864, 62, null, 3, C.grey); R(-222, -396, 190, 190, 46, '#1B1714', 8, C.grey); E(-170, -344, 34, 34, C.skyD, 8); E(-92, -266, 34, 34, C.skyD, 8); star(20, 60, 60, C.grey, 0); return; }
      phone(0, 0, 530, 870, 0, () => {
        for (let k = 0; k < 2; k++) at(0, (k - land) * 870, 1, 0, () => feedCard(k));
        at(0, (2 - land) * 870, 1, 0, () => { ctx.fillStyle = C.skyD; ctx.fillRect(-300, -435, 600, 880); dots(-280, -422, 560, 860, 26, C.sky, (u, v) => 1.1 - v * 1.1);
          R(-250, 330, 330, 26, 13, 'rgba(255,249,236,.85)', 0); R(-250, 372, 220, 22, 11, 'rgba(255,249,236,.55)', 0);
          if (!burst) streamer({ x: 0, y: 130, s: 1.02, legs: false, mouth: 'smirk', look: [0, .1], tilt: sin(t * 9) * 3, armL: [-150, 330, 20, 'none'], armR: [150, 330, 20, 'none'] }); });
      });
    });
  });
  if (burst) {
    const s = lerp(1.02, 1.5, outBack(bu, 2.4)), y = lerp(740, 640, outBack(bu, 1.6)) + hop, rot = 4 * clamp(bu) + wob, cocky = t > 4.0, ax = 226, ay = -190 + sin((t - B) * 6.5) * 14;
    ctx.save(); const cp = new Path2D(); cp.rect(0, 0, W, 760); cp.roundRect(255, 175, 530, 870, 50); ctx.clip(cp);
    streamer({ x: 520, y, s, rot, legs: false, mouth: cocky ? 'smirk' : 'yell', wide: cocky ? 1 : 1.2, brow: cocky ? .4 : 1, blink: blinks(t, [3.2]), lid: cocky ? .3 : 0, look: step(t, [[0, [.1, .1]], [3.4, [-.8, -.2]], [3.62, [.8, -.2]], [4.0, [-.45, .9]]]), tilt: cocky ? -5 : 0, armL: [-190, 104, -20, 'none'], armR: [ax, ay, 70, 'none'] });
    ctx.restore();
    at(520, y, s, rot, () => { for (let i = 3; i >= 0; i--) R(-206, 46 + i * 27, 66 - (i === 3 ? 10 : 0), 34, 17, C.skin[0], 6); hand(ax, ay - 10, C.skin[0], 14 + sin((t - B) * 13) * 18, 1, 'open', 1.35); });
    if (t < B + .7) for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + rnd(i), q = 260 + rnd(i + 5) * 560, g = t - B; at(520 + cos(a) * (230 + q * blast), 600 + sin(a) * (300 + q * blast) + g * g * 900, 1 - clamp((g - .35) / .35), g * 500 * (rnd(i) - .5), () => P(i % 3 ? 'M-22,18 L4,-30 L26,14Z' : 'M-14,14 L-6,-20 L16,-10 L12,18Z', i % 2 ? C.skyL : WH, 6)); }
  }
  if (land > 1.6) { heart(724, 800, 1 + (bump(t, 2.95, .25) + bump(t, 3.9, .25)) * .5); P('M696,868 h56 q8,0 8,8 v24 q0,8 -8,8 h-30 l-18,16 v-16 h-8 q-8,0 -8,-8 v-24 q0,-8 8,-8z', WH, 6); P('M696,998 q4,-34 32,-32 v-16 l30,28 -30,26 v-16 q-20,-2 -32,10z', WH, 6); }
  [[600, 1560, 2, -14, 0], [806, 1500, 5, 9, .13]].forEach(([x, y, k, r, d]) => { const u = (t - ANY - d) / .24; if (u <= 0) return; const h = 1 - eIn(u); liveTile(x, y - h * 700, 196, 270, k, r + h * 40 + wobble(t, ANY + d + .24, 24, 8) * 6, t, { shadow: 1 }); });
}
function feedGhost(t) {
  const B = BURST, x = kf(t, [[2.2, -240], [2.46, 236, back]]), hop = bump(t, B, .34) * 90 + bump(t, 3.62, .2) * 24, sq = wobble(t, 2.42, 20, 8) * .06 + wobble(t, B + .32, 24, 9) * .09 + wobble(t, 3.6, 24, 9) * .05;
  const y = 1690 - hop + sin(t * 3) * 5, r = kf(t, [[2.2, 16], [2.5, 0], [B, 0], [B + .08, -9], [B + .5, -3], [3.62, 4], [4.4, 2]]), u = kf(t, [[B, 0], [B + .1, 1, back]]);
  mascot('feed', t, x, y, .42, r, { sq, shadow: 1706, front: () => {
    if (t >= 3.62) { const p = kf(t, [[3.62, 0], [3.76, 1, back], [4.36, 1], [4.46, 0]]); hnd('relaxed', 'L', lerp(400, 480, p), 875, p * 10); hnd(t > 3.7 && t < 4.42 ? 'pointing' : 'relaxed', 'R', lerp(900, 985, p), lerp(860, 720 + sin(t * 9) * 8, p), 0); }
    else { const h = u > .3 ? 'shrug' : 'relaxed'; hnd(h, 'L', 358 - u * 60, 856 - u * 170, -u * 20 + sin(t * 4) * 4); hnd(h, 'R', 924 + u * 50, 857 - u * 170, u * 20 + sin(t * 4 + 1) * 4); } } });
}

// ---------------------------------------------------------------- 3 stream
const ON = 5.14, ONE = 5.36, STR = 5.68;      // lights, "one", "stream"
function star3(t) {   // the streamer's state, shared by the room and the camera screen
  const rest = [150, 232, 40, 'none'];
  if (t < ON) return { mouth: 'flat', lid: .5, look: [0, .6], brow: -.6, tilt: 8, armL: [-150, 250, 20, 'none'], armR: rest, dy: 26 };
  const p = eOut((t - ON) / .16), b = sin(t * 11) * 9;
  if (t < ONE) return { mouth: 'smile', wide: 1.1, brow: 1, look: [0, 0], tilt: lerp(8, -3, p), dy: lerp(26, -16, outBack(p)), armL: [lerp(-150, -190, p), lerp(250, 40, p), 60, 'open', -12], armR: rest };
  if (t < STR) { const q = back((t - ONE) / .16); return { mouth: 'yell', wide: 1.2, brow: 1.4, look: [-.4, -.4], tilt: -7, dy: -8, armL: [-206, lerp(40, -120, q), 60, 'point', -6], armR: rest }; }
  const q = eOut((t - STR) / .18); return { mouth: Math.floor(t * 8) % 3 ? 'open' : 'yell', wide: 1.1, brow: 1, blink: blinks(t, [6.3]), look: [sin(t * 3) * .5, .1], tilt: -4 + sin(t * 5) * 6, dy: b * .8, armL: [-lerp(206, 220, q), lerp(-120, -30, q) + b * 2, 60, 'open', -12 + b * 1.5], armR: [150, 232 + b * .4, 40, 'none'] };
}
function stream(t) {
  const on = t >= ON, s3 = star3(t);
  fillBg(C.redD);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const x = i * 168 - 30, y = j * 168 + 20; if ((i + j) % 2) { P(`M${x},${y} h160 v160 h-160z`, '#C20410', 0); P(`M${x},${y} l80,80 l-80,80z`, C.redDD, 0); P(`M${x},${y} l80,80 l80,-80z`, '#DB0512', 0); } else P(`M${x},${y} h160 v160 h-160z`, '#A8020D', 0); }
  dots(0, 0, W, 1100, 26, C.redDD, (u, v) => Math.hypot(u - .45, v - .5) * 1.7 - .5 - (on ? .12 * Math.abs(sin(t * 5.5)) : 0));
  L('M40,150 H1040', 26); L('M40,150 H1040', 12, on ? C.yellow : C.grey);
  at(206, 452, 1, 0, () => { R(-160, 0, 300, 26, 4, C.brown, 8); P('M-120,0 v-26 q-40,-6 -40,-60 h20 M-60,0 v-26 q40,-6 40,-60 h-20', null, 9); P('M-136,-96 h92 q0,72 -46,74 q-46,-2 -46,-74z', C.yellow, 8); R(-108, -22, 36, 22, 3, C.yellowD, 7);
    P('M40,0 l8,-54 h62 l8,54z', C.sky, 8); P('M78,-54 C40,-90 30,-130 44,-150 C70,-130 78,-100 78,-54 C80,-110 96,-140 126,-140 C126,-104 108,-80 78,-54Z', '#2E8E5A', 7); });
  const rr = 318 * lerp(.93, 1, on ? back((t - ON) / .22) : 1);
  if (on) E(520, 560, 360 + 26 * sin(t * 5), 360 + 26 * sin(t * 5), 'rgba(255,243,196,.18)', 0); E(520, 560, rr, rr, null, 62); E(520, 560, rr, rr, null, 42, on ? '#FFF6D6' : C.grey);
  push(520, 1000, 1, () => { P('M286,1000 C270,640 330,560 520,560 C710,560 770,640 754,1000Z', C.ink, 10); P('M322,1000 C312,680 350,606 420,592 L420,1000Z', C.yellow, 0); P('M718,1000 C728,680 690,606 620,592 L620,1000Z', C.yellow, 0); }, on ? sin(t * 5) * 2 : 0);
  streamer({ x: 520, y: 760 + s3.dy, s: 1.36, legs: false, ...s3 });
  const mic = kf(t, [[ON, 240], [ON + .24, 0, back]]) + sin(t * 6) * 3;
  at(mic, mic * -.4, 1, 0, () => { limb(1100, 620, 960, 470, 800, 640, 14, C.grey, 7); limb(800, 640, 760, 700, 706, 740, 14, C.grey, 7); at(676, 768, 1, 52, () => { R(-34, -66, 68, 112, 32, C.grey, 9); L('M-34,-24 H34 M-34,-2 H34', 5); R(-24, 46, 48, 40, 6, C.ink, 7); }); });
  P('M-20,1010 H1100 V1096 H-20Z', C.brown, 10); L('M0,1050 H1080', 5, C.brownD);
  P('M330,1010 l28,-44 h330 l28,44z', C.ink, 8); for (let j = 0; j < 2; j++) for (let i = 0; i < 11; i++) R(368 + i * 28 - j * 3, 976 + j * 16, 20, 10, 2, on ? ((i + j + Math.floor(t * 9)) % 4 === 1 ? C.yellow : C.sky) : C.grey, 0);
  at(178, 1010, 1, 0, () => { R(-38, -124, 76, 124, 12, C.sky, 8); P('M-38,-90 h76 v46 h-76z', WH, 6); E(0, -124, 32, 8, '#E9EEF2', 6); });
  at(934, 1010, 1, 0, () => { P('M-118,-190 h236 v150 h-236z', C.ink, 9); R(-100, -174, 200, 118, 4, C.skyD, 0); liveTile(-40, -115, 72, 100, 3, 0, t, { lw: 4, bare: 1 }); const c = on ? t * 90 : 0; clip(new Path2D('M10,-172 h88 v114 h-88z'), () => { for (let i = 0; i < 7; i++) R(14, -190 + i * 26 - (c % 26), 40 + rnd(i + Math.floor(c / 26)) * 38, 12, 6, WH, 0); }); R(-14, -40, 28, 40, 0, C.ink, 7); });
  ctx.fillStyle = C.sky; ctx.fillRect(0, 1096, W, 900); dots(0, 1130, W, 490, 28, C.skyD, (u, v) => .95 - v * 1.1);
  for (const x of [-30, 960]) { R(x, 1096, 150, 560, 0, C.brown, 10); for (let i = 0; i < 3; i++) { R(x + 16, 1124 + i * 176, 118, 150, 6, C.brownD, 7); E(x + 75, 1199 + i * 176, 13, 13, C.yellow, 6); } }
  P('M-20,1656 H1100 V1960 H-20Z', C.skyD, 10); E(560, 1840, 560, 150, C.red, 10); E(560, 1840, 470, 112, null, 14, C.yellow); dots(0, 1656, W, 300, 26, C.navy, (u, v) => v * 1.1 - .35); L('M-10,1100 H1100', 14, C.yellow); L('M-10,1112 H1100', 6);
  L('M210,1100 C230,1420 190,1500 330,1640', 18); L('M210,1100 C230,1420 190,1500 330,1640', 7, C.red);
  if (!on) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#2A3358'; ctx.fillRect(-60, -60, W + 120, H + 120); ctx.restore(); const g = ctx.createRadialGradient(934, 890, 40, 934, 890, 420); g.addColorStop(0, 'rgba(76,188,252,.5)'); g.addColorStop(1, 'rgba(76,188,252,0)'); ctx.fillStyle = g; ctx.fillRect(400, 400, 700, 900); }
  camera3(t, s3, on);
  const lv = on && (t > ON + .3 || Math.floor((t - ON) * 22) % 2 === 0);
  at(174, 262, 1 + bump(t, ONE, .2) * .1, -3, () => { R(-116, -52, 232, 104, 24, lv ? C.red : C.grey, 10); R(-104, -40, 208, 80, 16, null, 4, lv ? WH : '#8d857a'); if (!lv || (t * 2.2) % 1 < .65) E(-62, 0, 14, 14, WH, 0); text('LIVE', 26, 3, 56, lv ? WH : '#8d857a'); });
  for (let i = 0; i < 14; i++) { const g = t - STR - i * .085; if (g < 0) continue; const x = 900 + sin(g * 5 + i) * 34 + (rnd(i) - .5) * 120, y = 830 - g * 620, s = back(g / .18) * (.9 + rnd(i + 3) * .7) * (1 - clamp((g - .9) / .3)); if (s <= 0) continue; if (i % 3 === 2) star(x, y, 40 * s, C.yellow, 6, 5, .5, g); else heart(x, y, s, sin(g * 6 + i) * 14); }
}
function camera3(t, s3, on) {
  at(600, 1500 + wobble(t, ON, 24, 8) * 10, 1, 3, () => {
    for (const [w, c] of [[44, C.ink], [24, C.grey]]) L('M0,120 L-150,440 M0,120 L20,470 M0,120 L180,440', w, c);
    R(-90, -284, 220, 76, 16, C.yellowD, 10); clip(R(-300, -230, 600, 380, 40, C.yellow, 11), () => dots(-300, -40, 600, 190, 18, C.yellowD, (u, v) => v * 1.1 - .1)); E(240, -258, 34, on ? 16 : 22, C.red, 9);
    const p = R(-262, -190, 420, 296, 16, on ? C.redD : '#15110E', 9);
    clip(p, () => { if (!on) return text('STANDBY', -52, -40, 44, C.grey, { font: 'Body', weight: 800 }); dots(-262, -190, 420, 300, 18, C.redDD, (u, v) => v); E(16, -58, 118, 118, null, 16, '#FFF6D6'); streamer({ x: 16, y: 20 + s3.dy * .4, s: .56, legs: false, ...s3 }); });
    if (on) { if ((t * 2) % 1 < .6) E(-222, -150, 13, 13, C.red, 5); text('REC', -164, -149, 28, WH, { font: 'Body', weight: 800 }); }
    for (let i = 0; i < 3; i++) at(226, -120 + i * 82, 1, on ? t * 90 : 0, () => { E(0, 0, 26, 26, C.grey, 8); L('M0,-20 V-6', 5); });
  });
}

// ---------------------------------------------------------------- 4 factory. The strip speeds up; every closing of the blades frees one tile (CUT(n)).
const dist = t => { const u = Math.max(0, t - T4); return 300 * u + 145 * u * u; }, BLX = 694;
const CUT = n => T4 + (-300 + Math.sqrt(90000 + 580 * (216 + 190 * n))) / 290, KS = [5, 0, 1, 2, 3, 4, 6, 5, 7, 0, 2, 1, 3, 6, 4, 5];
const HEAP = [[560, 1500, 12], [728, 1490, -12], [890, 1506, 10], [650, 1368, 7], [810, 1366, -9], [476, 1390, -10], [960, 1376, 14], [724, 1262, 4], [560, 1290, -14]];
const HEAP0 = [[60, 1650, 0, 6], [640, 1636, 1, 6], [470, 1640, 4, -8], [806, 1640, 3, -5], [950, 1650, 5, 12]];
const RAIN = [...Array(26)].map((_, i) => { const x = [90, 420, 700, 980, 250, 560, 850][i % 7] + (rnd(i) - .5) * 90, row = Math.floor(i / 7); return { t: 8.62 + i * .036, x, y: (x < 380 ? 1690 - row * 38 : 1560 - row * 96) + rnd(i + 9) * 26, k: i * 3 + 1, r: (rnd(i + 4) - .5) * 50 }; });
const BONK = 8.95;      // a tile lands on the mascot's head
function factory(t) {
  fillBg(C.skyL); dots(0, 0, W, 1200, 28, C.sky, (u, v) => .95 - v * .9);
  for (const x of [90, 900]) at(x, 330, 1, 0, () => { R(-110, -150, 220, 260, 10, WH, 8); L('M0,-150 V110 M-110,-20 H110', 7); });
  limb(-20, 150, 540, 130, 1100, 150, 34, C.yellow, 8); limb(760, 150, 770, 260, 760, 420, 28, C.yellow, 8);
  R(0, 1050, W, 900, 0, C.skyD, 0); dots(0, 1050, W, 900, 28, C.navy, (u, v) => v * 1.1 - .1); L('M-10,1050 H1100', 10);
  const d = dist(t), y = 470; let n0 = 0; while (CUT(n0) <= t) n0++;
  const X = n => 573 + d - 190 * n, end = X(n0) + 95;
  ctx.fillStyle = C.ink; ctx.fillRect(100, y - 118, end - 100, 236);
  clip(new Path2D(`M100,${y - 130} H${end} v260 H100z`), () => { for (let n = n0; X(n) > -100; n++) liveTile(X(n), y, 172, 172, KS[n % 16], 0, t, { lw: 5, bare: 1, seed: n }); for (let i = -2; i < 22; i++) for (const q of [-1, 1]) R(100 + i * 42 + (d % 42), y + q * 103 - 9, 22, 18, 4, C.paper, 0); });
  at(120, 470, 1, 0, () => { at(0, 0, 1, d * .27, () => { E(0, 0, 214, 214, C.red, 11); E(0, 0, 186, 186, C.redD, 7); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; E(cos(a) * 112, sin(a) * 112, 48, 48, C.skyL, 9); } }); E(0, 0, 60, 60, C.yellow, 9); });
  at(230, 726, 1, -3 + sin(t * 8) * 1.2, () => { R(-196, -46, 392, 92, 12, C.paper, 9); text('ONE STREAM', 0, 3, 47); });
  let near = 9; for (let n = 0; n < 16; n++) { const g = t - CUT(n); if (Math.abs(g) < Math.abs(near)) near = g; }
  scissors(BLX, 610 + (near > 0 ? wobble(near, 0, 40, 14) * 14 : 0), 1.28, 0, near > 0 ? 3 + 25 * eOut(near / .13) : 3 + 25 * clamp(-near / .1), C.red);
  if (near >= 0 && near < .12) for (let i = 0; i < 6; i++) at(BLX, 470, 1, i * 60 + 30, () => P(`M-7,${-60 - near * 700} L0,${-110 - near * 900} L7,${-60 - near * 700}Z`, C.yellow, 5));
  belt(120, 1130, 936, 1, d / 160);       // the same man on every tile
  for (let i = 0; i < 7; i++) { const x = 190 + ((i * 172 + d * .9) % 1204); if (x < 1170) at(x, 932, [1, Math.min(1, (x - 180) / 30)], 0, () => liveTile(0, -82 - Math.abs(sin(t * 10 + i)) * 5, 150, 164, i * 3 + 1, (rnd(i) - .5) * 10, t, { lw: 6, bare: 1 })); }
  belt(-60, 1000, 1716, -1, d / 160);
}
function factoryPile(t) {     // in front of the mascot
  let jolt = 0; for (let n = 0; n < 9; n++) jolt += wobble(t, CUT(n) + .5, 30, 10);
  const fly = HEAP.map(([x, y, r], n) => [n, (t - CUT(n)) / .5, x, y, r]).filter(q => q[1] > 0);
  for (const [n, g, x, y, r] of [...fly].reverse()) if (g >= 1) { const w = wobble(t, CUT(n) + .5, 26, 9); at(x, y + 80, [1 + w * .12, 1 - w * .12], 0, () => liveTile(0, -80, 164, 176, KS[n], r, t, { lw: 7, bare: 1, seed: n })); }
  HEAP0.forEach(([x, y, k, r]) => liveTile(x, y + jolt * 4, 164, 176, k, r, t, { lw: 7, bare: 1 }));
  RAIN.forEach((q, i) => { const g = (t - q.t) / .3; if (g <= 0) return; const e = clamp(g); liveTile(q.x, lerp(-140, q.y, eIn(e) * .4 + e * .6), 164, 176, q.k, q.r + (1 - e) * 120 * (i % 2 ? 1 : -1) + wobble(t, q.t + .3, 26, 9) * 8, t, { lw: 7, bare: 1, seed: i }); });
  for (const [n, u, x, y, r] of fly) if (u < 1) liveTile(lerp(BLX + 95, x, u), lerp(470, y, u * u) - sin(u * Math.PI) * 170, 168, 172, KS[n], r + (1 - u) * 400 * (n % 2 ? 1 : -1), t, { lw: 6, bare: 1, shadow: 1, seed: n });
}
function factoryGhost(t) {
  const h2 = BONK, sq = wobble(t, 7.46, 22, 7) * .07 + wobble(t, 8.62, 22, 7) * .05 + (t > h2 ? wobble(t, h2, 20, 6) * .16 + .03 : 0), r = -6 + kf(t, [[7.44, 0], [7.52, -6], [7.9, 4], [8.6, 4], [8.7, -4], [h2, -4], [h2 + .06, 10], [h2 + .4, 5]]), hop = bump(t, 7.46, .26) * 46;
  const u = kf(t, [[7.44, 0], [7.54, 1, back], [8.0, 1], [8.12, .25], [8.6, .25], [8.68, 1.15, back], [9.1, 1.1], [9.25, .1]]), h = u > .5 ? 'shrug' : 'relaxed';
  mascot('fact', t, 236, 1712 - hop + sin(t * 3) * 4, .42, r, { sq, front: () => { hnd(h, 'L', 358 - u * 50, 856 - u * 200, -u * 16 + sin(t * 7) * 5); hnd(h, 'R', 924 + u * 40, 857 - u * 200, u * 16 - sin(t * 7) * 5);
    const g = (t - h2 + .3) / .3; if (g > 0) { const e = clamp(g); at(20, 60 - 1208 - (1 - e) * 2600 - bump(t, h2, .2) * 60, 1 / .42, 0, () => liveTile(0, 0, 150, 160, 2, 12 + (1 - e) * 200 + wobble(t, h2, 18, 6) * 10, t, { lw: 7, bare: 1 })); } } });
}

// ---------------------------------------------------------------- 5 who
const LIGHT = 10.28, HAT = 10.6, SNIP = 13.0, STRIPCUT = 12.02;
const arm5 = d => { L(d, 132, C.cream); L(d, 118); };
const grip5 = (x, y, r, s, o) => { scissors(x, y, s, r, o, C.red); at(x, y, s, r, () => { P('M-92,96 C-104,40 -34,52 -6,72 C30,48 104,44 96,104 C110,180 66,238 6,240 C-60,240 -104,180 -92,96Z', C.ink, 8, C.cream); L('M-52,92 q-6,40 6,72 M-6,86 q-6,42 4,78 M44,88 q2,38 2,66', 7, C.cream); }); };
function whoBg(t) {
  fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .42) * 1.6) * 1.05);
  [[80, 700, 3], [250, 330, 5], [858, 300, 1], [1004, 760, 0]].forEach(([x, h, k], i) => {
    const loose = i === 3 && t > STRIPCUT, piece = (a, b) => { R(-74, a, 148, b - a, 0, '#1B1714', 6, '#3b352e'); for (let y = 66 + (h % 130) / 2; y < h - 50; y += 134) if (y > a + 40 && y < b - 40) liveTile(0, y, 104, 116, k + Math.round(y / 134), 0, t, { lw: 3, bare: 1 }); for (let y = 14; y < h - 10; y += 34) if (y > a && y < b) for (const q of [-1, 1]) R(q * 63 - 6, y, 12, 16, 3, C.cream, 0); };
    at(x, -40, 1, sin(t * 1.9 + i) * 3 + wobble(t, T5, 14, 4) * 5, () => { const hh = loose ? 520 : h; piece(0, hh); P(`M-76,${hh - 26} l152,40 v30 h-152z`, C.ink, 0); L(`M-74,${hh - 26} l148,38`, 6, C.cream); });
    const g = t - STRIPCUT; if (loose && g < 1) at(x + g * 30, -40 + g * g * 2600, 1, g * 34, () => piece(520, h));
  });
  const s = t >= LIGHT ? outBack((t - LIGHT) / .3, 2) * (1 + sin(t * 2.4) * .012) : 0;
  if (s > 0) { const p = new Path2D(); p.arc(540, 860, 500 * s, 0, TAU); paint(p, C.yellow, 0); clip(p, () => dots(40, 700, 1000, 700, 28, C.yellowD, (u, v) => v * 1.25 - .2)); paint(p, null, 12, C.ink); }
  // sneaky scissor hands: they duck when he looks their way
  const l = kf(t, [[10.5, 0], [10.86, 1], [10.96, 1], [11.04, 0], [11.3, 0], [11.55, 1], [SNIP + .1, 1], [SNIP + .25, 0]]), r = kf(t, [[10.6, 0], [10.9, 1], [11.24, 1], [11.32, 0], [11.5, 0], [11.75, 1], [SNIP + .1, 1], [SNIP + .25, 0]]);
  const sn = i => { const q = (t * (t > 11.9 ? 3.4 : 1.7) + i * .4) % 1; return 5 + 22 * (q < .75 ? q / .75 : (1 - q) / .25); };
  if (l > 0) at((l - 1) * 330, (1 - l) * 60, 1, 0, () => { arm5('M-90,1250 L-6,1130'); grip5(44, 972, 2, .9, sn(0)); });
  if (r > 0) at((1 - r) * 330, 0, 1, 0, () => { arm5('M1180,560 L1120,520'); grip5(1000, 500, -80, .84, Math.abs(t - STRIPCUT) < .1 ? 3 : sn(1)); });
}
function whoGhost(t) {
  const x = 480 + kf(t, [[10.96, 0], [11.08, -14], [11.26, -14], [11.38, 16], [11.54, 16], [11.66, 0]]), y = 1476 + kf(t, [[9.95, 900], [10.4, 0, back]]) + sin(t * 2.4) * 7;
  const sq = wobble(t, 10.38, 16, 7) * .05 + wobble(t, HAT, 19, 7) * .1 - wobble(t, SNIP + .05, 24, 7) * .08 + wobble(t, 13.62, 20, 8) * .04;
  const r = kf(t, [[10.9, 0], [11.06, -4], [11.26, -4], [11.38, 4], [11.54, 4], [11.7, 0], [11.9, 0], [12.05, 3], [12.9, 3], [SNIP + .06, -5], [13.6, -2], [13.75, 1]]);
  const mu = kf(t, [[11.78, 0], [11.98, 1, back], [12.72, 1], [12.9, 0]]), tilt = lerp(18, -40, mu) + sin(t * 3) * 1.5, shock = kf(t, [[SNIP + .03, 0], [SNIP + .12, 1, back], [13.55, 1], [13.72, 0]]);
  mascot('who', t, x, y, 1, r, { sq, filter: t >= LIGHT ? '' : 'brightness(.16)', front: (im, g, k) => {
    const v = t - SNIP - .02; if (v >= 0 && v < .9) sprite('beard', 752 - 640 + v * 60, 691 - 1208 + v * v * 2100 - v * 120, 272 / 440, -8 - v * 130);      // beard, cut loose
    if (t > HAT - .3) { const u = (t - HAT + .3) / .3, fall = (1 - Math.min(1, u * u)) * -1250, j = bump(t, SNIP + .04, .36); sprite('fedora', 0, 222 - 1208 + fall - bump(t, HAT, .22) * 70 - j * 120, 600 / 796, -13 + wobble(t, HAT, 18, 6) * 9 + j * 12 - (1 - clamp(u)) * 40); }
    const lh = kf(t, [[11.6, 0], [11.75, 1, back], [12.6, 1], [12.75, 0]]); hnd(shock > .3 ? 'shrug' : lh > .3 ? 'presenting' : 'relaxed', 'L', 358 - lh * 20 - shock * 30, 856 - lh * 40 - shock * 260 + sin(t * 2.4) * 8, sin(t * 3) * 3 - lh * 8);
    // magnifier: rises to his eye on "cutting"; the lens really enlarges what is behind it
    const G = [lerp(985, 1021, mu) + shock * 20 - 640, lerp(800, 724, mu) + sin(t * 2.4 - .6) * 8 - shock * 60 - 1208], a = tilt * Math.PI / 180, lx = G[0] + sin(a) * 265, ly = G[1] - cos(a) * 265;
    ctx.save(); const c = new Path2D(); c.arc(lx, ly, 112, 0, TAU); ctx.clip(c); ctx.fillStyle = mu > .2 ? C.ink : C.sky; ctx.fillRect(lx - 130, ly - 130, 260, 260);
    if (mu > .2) { const m = 1 + .38 * mu; ctx.translate(lx, ly); ctx.scale(m, m); ctx.translate(-lerp(lx, 851 - 640, mu), -lerp(ly, 521 - 1208, mu)); ctx.drawImage(im, -g[0] * k, -g[1] * k, im.width * k, im.height * k); }
    ctx.restore(); ctx.save(); if (mu > .2) { ctx.globalAlpha = .14; E(lx, ly, 112, 112, C.sky, 0); } ctx.globalAlpha = .85; E(lx - 56, ly - 62, 30, 11, '#FFFFFF', 0, null, -.75); ctx.restore();
    sprite('magnifier', G[0], G[1], 290 / 324, tilt); hnd('grip', 'R', G[0] + 640, G[1] + 1208, tilt * .5 - 9);
  } });
}
function whoFront(t) {
  [[70, 1800, 4, -14], [262, 1816, 1, 8], [452, 1796, 6, -6], [646, 1818, 2, 11], [836, 1800, 0, -9], [1016, 1812, 5, 12], [150, 1900, 3, 6], [360, 1906, 0, -10], [560, 1900, 7, 5], [752, 1908, 1, -7], [950, 1902, 4, 9]].forEach(([x, y, k, r], i) => liveTile(x, y + kf(t, [[10.0 + i * .02, 400], [10.3 + i * .02, 0, back]]), 176, 190, k, r, t, { lw: 7, bare: 1 }));
  // the last cut: comes for the beard from the left, after the line is finished
  const e = kf(t, [[12.66, 0], [12.92, 1], [SNIP + .1, 1], [SNIP + .34, 0, eIn]]); if (e > 0) at((e - 1) * 620, (1 - e) * 120, 1, 0, () => { arm5('M-420,1240 L190,1135'); grip5(352, 1108, 77, .95, kf(t, [[12.7, 24], [12.93, 30], [SNIP, 3, eIn]])); });
}
