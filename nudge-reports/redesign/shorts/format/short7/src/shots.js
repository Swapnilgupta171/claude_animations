// Short 7 "The Truth Behind The Viral Stanley Cup Car Fire".  draw(t, d): t = seconds into the shot; c(line, word) = when it is said.
// Sources (SCRIPTS.md): ABC7 20 Nov 2023 + Scripps (ice, reply, new car; views "tens of millions"), CNBC 23 Dec 2023 (2019 blog order, sales),
// Marketing Dive 14 Nov 2023 (limited colours, Target lines). Never say or show that the video was paid. The cup stays in the cupholder;
// the car is shown burned out, never on fire (she posted it the day after). Generic tumbler: no logo, not the real product shape.
const ABC = 'ABC7, 20 NOV 2023', CNBC = 'CNBC, 23 DEC 2023', MD = 'MARKETING DIVE, NOV 2023';
const B7 = {};
(() => {
  // a car seen from the side, facing right. o.burnt: charred shell, no glass, bare rims. o.col body colour. o.bow: gift bow
  B7.car = (x, y, s, o = {}) => at(x, y, s, o.r || 0, () => {
    const b = o.burnt, col = b ? '#3A3631' : (o.col || C.sky), cd = b ? '#1E1B18' : (o.colD || C.skyD);
    const body = 'M-330,40 L-330,-40 C-326,-70 -300,-80 -250,-84 L-170,-90 L-110,-170 C-96,-186 -80,-190 -60,-190 L120,-190 C150,-190 166,-180 180,-160 L240,-92 L310,-80 C340,-74 350,-50 350,-20 L350,40Z';
    const p = P(body, col, 10); clip(p, () => { dots(-340, -200, 700, 260, 16, cd, (u, v) => v * 1.3 - .25); if (b) { for (let i = 0; i < 7; i++) E(-260 + i * 90, -60 + rnd(i) * 50, 70 + rnd(i + 3) * 50, 40, 'rgba(5,5,5,.45)', 0); } });
    for (const [a, c2] of [[-98, 10], [20, 128]]) { const w = `M${a},-176 L${c2},-176 L${c2 + (c2 > 100 ? 44 : 0)},-100 L${a - (a < 0 ? 50 : 0)},-100Z`; if (b) { P(w, '#141210', 7); L(`M${a + 10},-170 l20,30 l-14,22 l26,18`, 4, '#5B5349'); } else P(w, C.skyL, 7); }
    L('M14,-176 L14,-96', 8); L('M-60,-40 h40 M120,-40 h40', 7, b ? '#141210' : cd);
    for (const wx of [-200, 220]) { if (b) { E(wx, 40, 66, 66, '#2B2722', 9); for (let k = 0; k < 6; k++) at(wx, 40, 1, k * 60, () => L('M0,0 L0,-50', 7, '#6B6359')); E(wx, 40, 18, 18, '#6B6359', 6); } else { E(wx, 40, 72, 72, C.ink, 0); E(wx, 40, 40, 40, '#D9D3C7', 8); E(wx, 40, 14, 14, C.ink, 0); } }
    if (!b) { R(318, -60, 26, 20, 8, C.yellow, 5); R(-334, -60, 18, 26, 6, C.red, 5); }
    if (o.bow) at(10, -200, o.bow, 0, () => { R(-20, 0, 40, 200, 0, C.red, 7); for (const q of [-1, 1]) P(`M0,0 C${q * 60},-90 ${q * 160},-40 ${q * 120},10 C${q * 80},40 ${q * 30},10 0,0Z`, C.red, 9); E(0, 0, 30, 26, C.redD, 8); });
    if (o.cup) at(-30, -120, o.cup, 0, () => B7.cup(0, 0, .34, { col: o.cupCol || C.red }));
  });
  // a generic tumbler: tapered, handle, straw lid. o.ice = see-through with ice; o.shine
  B7.cup = (x, y, s, o = {}) => at(x, y, s, o.r || 0, () => {
    const col = o.col || C.red, cd = o.colD || C.redD;
    L('M100,-170 C200,-170 214,-60 110,-40', 40); L('M100,-170 C200,-170 214,-60 110,-40', 22, cd);
    L('M20,-250 L60,-380 L96,-372', 18); L('M20,-250 L60,-380 L96,-372', 8, o.straw || C.yellow);
    const body = P('M-120,-200 L120,-200 L96,40 Q90,120 60,170 L-60,170 Q-90,120 -96,40Z', o.ice ? 'rgba(255,249,236,.55)' : col, 10);
    if (o.ice) clip(body, () => { ctx.fillStyle = 'rgba(76,188,252,.35)'; ctx.fillRect(-130, -120, 260, 300); for (const [a, b2, r] of [[-50, -60, 10], [30, -80, -8], [-10, 0, 16], [50, 10, -14], [-40, 70, 4], [20, 90, 20]]) at(a, b2, 1, r, () => { R(-34, -30, 68, 60, 10, '#E8F7FF', 6, C.skyD); L('M-20,-14 l14,-6', 4, '#FFFFFF'); }); });
    else clip(body, () => { dots(-130, -210, 260, 400, 14, cd, (u, v) => u * 1.3 - .35); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(-90, -190, 26, 330); });
    P('M-130,-250 L130,-250 L124,-196 L-124,-196Z', o.lid || '#E9EEF2', 9); R(-136, -268, 272, 26, 10, o.lid || '#E9EEF2', 8);
    if (o.shine) K.sparkle(70, -120, 46 * o.shine, o.t || 0, 1, '#FFFFFF');
  });
  B7.phoneUI = (x, y, s, r, fn) => phone(x, y, 380 * s, 680 * s, r, () => { K.fillAll(C.ink); at(0, 0, s, 0, fn); });
  B7.cal = (x, y, s, top, big, r = 0, col = C.red) => at(x, y, s, r, () => { R(-200, -220, 400, 440, 20, '#FFF9EC', 9); R(-200, -220, 400, 120, 20, col, 9); text(top, 0, -158, 64, '#FFF9EC', { sp: 4 }); text(big, 0, 40, 150, C.ink); for (const q of [-1, 1]) R(q * 110 - 14, -250, 28, 70, 12, C.grey, 7); });
  B7.box = (x, y, s, r, label = 'CUPS') => at(x, y, s, r, () => { P('M-160,-60 L160,-60 L160,140 L-160,140Z', C.brown, 9); clip(new Path2D('M-160,-60 L160,-60 L160,140 L-160,140Z'), () => dots(-160, -60, 320, 200, 16, C.brownD, (u) => u - .3)); P('M-160,-60 L-120,-120 L200,-120 L160,-60Z', '#B5764E', 9); R(-40, -60, 80, 200, 0, C.cream, 0); L('M-40,-60 V140 M40,-60 V140', 5); text(label, 0, 60, 52, C.ink); });
  B7.exec = (x, y, s, o = {}) => person({ x, y, s, skin: C.skin[3], hair: 'side', hairCol: C.grey, top: C.navy, topD: C.night, look: o.look || [0, 0], mouth: o.mouth || 'smile', legs: false, armL: [-150, 240, 20], armR: o.armR || [150, 240, 20],
    print: () => { P('M-30,-6 L0,60 L30,-6Z', '#FFF9EC', 5); P('M-10,10 L0,120 L10,10Z', C.red, 4); } });
  B7.woman = (x, y, s, o = {}) => person({ x, y, s, skin: C.skin[0], hair: 'long', hairCol: C.brownD, top: C.yellow, topD: C.yellowD, look: o.look || [0, 0], mouth: o.mouth || 'smile', legs: o.legs ?? false, armL: o.armL || [-150, 240, 20], armR: o.armR || [150, 240, 20], held: o.held, step: o.step });
  B7.chartBar = (x, base, w, h, col, lab, val, o = {}) => { if (h > 0) { const p = R(x - w / 2, base - h, w, h, 10, o.dash ? 'rgba(244,4,20,.25)' : col, 9); if (o.dash) { ctx.setLineDash([26, 16]); R(x - w / 2, base - h, w, h, 10, null, 9); ctx.setLineDash([]); } else clip(p, () => dots(x - w / 2, base - h, w, h, 18, C.redD, (u) => u - .3)); }
    text(lab, x, base + 52, 52, C.ink); if (val && o.k > 0) at(x, base - h - 70, o.k, 0, () => { ctx.font = '900 76px Sign'; const tw = ctx.measureText(val).width + 50; R(-tw / 2, -50, tw, 100, 18, C.yellow, 8); text(val, 0, 6, 76, C.ink); }); };
})();

const SHORT = {
  title: 'The Truth Behind The Viral Stanley Cup Car Fire',
  timing: { lead: .25, gap: .04, tail: 2.0, pause: { s03: .1, s07: .1, s09: .55, s10: .5, s12: .25, s16: .3, s17: .25, s18: .6 } },
  say: {
    s01: 'Her CAR*|BURNED*|DOWN', s02: 'Her CUP*|STILL*|had|ICE*|in it', s03: 'NOVEMBER*|2023*',
    s04: 'A WOMAN*|POSTS*|her|WRECKED*|CAR|on TIKTOK*', s05: 'And|THERE*|in the|CUPHOLDER*|is her|STANLEY*|BARELY*|a SCRATCH*',
    s06: 'TENS*|of MILLIONS*|of people|SEE* it|within|DAYS*', s07: "Then|STANLEY'S*|PRESIDENT*|REPLIES*", s08: "He's|SENDING*|new|CUPS*|And a|NEW*|CAR*",
    s09: 'So was it|an AD?*', s10: 'I found|NOTHING*|that says|the VIDEO|was|PAID* for', s11: "The|REPLY*|though?|That's|MARKETING*|REALLY*|GOOD*|MARKETING",
    s12: 'And|LOOK*|what was|ALREADY*|HAPPENING', s13: 'Back|in 2019*|a SHOPPING*|BLOG*|BOUGHT*|THOUSANDS*|of these|CUPS*|to SELL*|to its|READERS*',
    s14: 'Then came|the|LIMITED*|COLORS*|The|TARGET*|COLLECTIONS', s15: 'CNBC*|says|SALES*|went from|SEVENTY-THREE*|MILLION*|DOLLARS|to a|PROJECTED*|SEVEN* HUNDRED|and FIFTY*',
    s16: 'So maybe|the FIRE*|was LUCK*|Being in|the CUPHOLDER*|WASN\'T*', s17: "You CAN'T*|PLAN*|a FIRE*", s18: 'You CAN*|PLAN*|to be|in the|CAR*' },
  chapters: [[0, 'hook'], ['s03', 'story'], ['s09', 'turn: was it an ad?'], ['s12', 'proof'], ['s16', 'kicker']],
  hits: [[['s01', 'burned'], 6], [['s08', 'car'], 7], [['s09', 'ad'], 6], [['s15', 'fifty'], 8], [['s16', 'wasnt'], 5]],
  music: { bpm: 98, db: -19, modes: [[0, 'dark'], ['s03', 'full'], [['s09', null], 'stop', -.5], ['s10', 'dark'], ['s11', 'drive'], ['s12', 'light'], ['s13', 'full'], ['s16', 'light'], [['s17', null], 'stop', -.2], ['s18', 'full']],
    dark: [[45, 48, 52], [43, 47, 50]] },
  sfx: [
    [['s01', 'burned'], 'boom-hit-soft', -9], [['s02', 'ice'], 'foley-glass-touch', -6], [['s02', 'ice'], 'shimmer-short-bright', -14, .1],
    [['s03', 'november'], 'props-page-turn', -9], [['s03', '2023'], 'impact-light-firm', -9],
    [['s04', 'posts'], 'notification-message-out-clear', -10], [['s05', 'cupholder'], 'writing-marker-draw', -10], [['s05', 'scratch'], 'shimmer-short-sparkle', -10],
    [['s06', 'tens'], 'data-countup-medium', -13], [['s06', 'days'], 'notification-success-pluck', -12],
    [['s07', 'replies'], 'notification-message-in-clear', -9], [['s08', 'cups'], 'impact-medium-soft', -8], [['s08', 'car'], 'celebration-popper', -8],
    [['s09', 'ad'], 'bass-808-short', -8],
    [['s10', 'nothing'], 'props-page-turn', -9], [['s10', 'paid'], 'notification-failure-pluck', -12],
    [['s11', 'marketing'], 'shimmer-medium-sparkle', -11], [['s11', 'really'], 'celebration-applause-small', -16],
    [['s12', 'look'], 'reverse-whoosh-medium-soft', -8],
    [['s13', '2019'], 'impact-light-firm', -10], [['s13', 'bought'], 'money-register', -12], [['s13', 'thousands'], 'pop-small-bubble', -10],
    [['s14', 'limited'], 'pop-medium-in', -10], [['s14', 'colors'], 'pop-small-in', -10], [['s14', 'target'], 'props-shop-bell', -12],
    [['s15', 'sales'], 'data-chart-reveal', -12], [['s15', 'projected'], 'data-bar-grow', -10], [['s15', 'fifty'], 'impact-heavy-soft', -9],
    [['s16', 'luck'], 'move-spin', -11], [['s16', 'wasnt'], 'click-latch-firm', -9],
    [['s17', 'fire'], 'writing-scribble', -11], [['s18', 'car'], 'bass-808-short', -8], [['s18', 'car', 0, 't1'], 'pop-large-bubble', -12, .25],
  ],
  shots: [],
};
const S7 = SHORT.shots;
const dusk = () => { fillBg(C.night); dots(0, 0, W, H, 30, C.navy, (u, v) => v * 1.2 - .2); };

// 01 | "Her car burned down."  hook: the burned-out shell at the roadside, the morning after. No flames, no smoke.
S7.push({ at: 's01', src: ABC, note: 'the burned-out car (the morning after, no flames)', draw: (t, d) => {
  const z = 1.12 - t * .04; K.cam(540, 860, z, () => {
    K.halfBg(C.skyL, '#9FD2F2', (u, v) => v * 1.3 - .2); E(820, 420, 90, 90, '#FFF9EC', 0);
    R(-100, 1000, 1300, 900, 0, '#8C939B', 0); dots(-100, 1000, 1300, 500, 24, '#6B7178', (u, v) => v * 1.2); L('M-100,1000 H1200', 10);
    for (let i = 0; i < 6; i++) L(`M${-100 + i * 240},1180 h120`, 12, '#FFF9EC');
    E(560, 1030, 560, 70, 'rgba(5,5,5,.55)', 0);
    B7.car(540, 960, 1.35, { burnt: true });
  });
  const b = c('s01', 'burned'); if (t > b) K.stamp(540, 420, 'BURNED OUT', -6, (t - b) * 2.4, C.red, 120);
} });
// 02 | "Her cup still had ice in it."  inside: the console, the tumbler in the cupholder, see-through: ice
S7.push({ at: 's02', src: ABC, note: 'close: the cup in the cupholder, ice inside', draw: (t, d) => {
  const ic = c('s02', 'ice'); fillBg('#1E1B18'); dots(0, 0, W, H, 22, '#3A3631', (u, v) => .7 - Math.hypot(u - .5, v - .5));
  for (let i = 0; i < 9; i++) E(rnd(i) * W, rnd(i + 2) * H, 90 + rnd(i + 4) * 160, 60 + rnd(i) * 90, 'rgba(5,5,5,.35)', 0);
  P('M120,1300 L960,1300 L900,1100 L180,1100Z', '#3A3631', 10); E(540, 1100, 230, 60, '#141210', 9);
  const xr = clamp((t - ic + .2) / .25);
  at(540, 1020 + sin(t * 2) * 3, 1.5, 0, () => { B7.cup(0, 0, 1, { col: C.red, ice: xr > .5, shine: t > .3 ? 1 : 0, t }); });
  if (xr > 0) at(830, 460, K.pop(t, ic, .25, 2.4), 8, () => { R(-140, -54, 280, 108, 20, C.sky, 8); text('ICE', 0, 6, 80, '#FFF9EC', { lw: 10 }); });
} });
// 03 | "November 2023."  calendar slam
S7.push({ at: 's03', note: 'calendar: November 2023', draw: (t, d) => {
  K.halfBg(C.cream, C.creamD, (u, v) => v * 1.2 - .3); const nv = c('s03', 'november'), yr = c('s03', '2023');
  const k = K.pop(t, nv - .1, .3, 2.2); B7.cal(540, 680, 1.4 * k, 'NOV', t > yr ? '2023' : '', -3);
  if (t > yr) at(540, 730, K.pop(t, yr, .2, 3) * 1.4, -3, () => { ctx.lineWidth = 14; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.ellipse(0, 0, 170, 90, -.1, 0, TAU); ctx.stroke(); });
} });
// 04 | "A woman posts her wrecked car on TikTok."  our own character films the shell; POST
S7.push({ at: 's04', src: ABC, note: 'she posts the wreck (generic phone)', draw: (t, d) => {
  K.halfBg(C.sky, C.skyD, (u, v) => v - .2); const ps = c('s04', 'posts'), tk = c('s04', 'tiktok');
  R(-20, 1420, 1120, 600, 0, '#8C939B', 0); L('M-20,1420 H1100', 10);
  B7.car(790, 1460, .62, { burnt: true });
  B7.woman(300, 1560, 1.0, { look: [.6, -.6], mouth: 'flat', armR: [150, 120, 40] });
  B7.phoneUI(540, 590, .92, 6, () => { K.fillAll(C.skyL); R(-300, 90, 600, 400, 0, '#8C939B', 0); B7.car(0, 60, .48, { burnt: true }); const u = clamp((t - ps) / .3);
    R(-150, 230, 300, 80, 40, t > tk - .1 ? C.yellow : C.red, 7); text(t > tk - .1 ? 'POSTED' : 'POST', 0, 272, 46, t > tk - .1 ? C.ink : '#FFF9EC');
    if (u > 0 && t < tk - .1) { R(-150, 330, 300 * u, 16, 8, C.yellow, 0); } });
  if (t > tk - .1) at(820, 330, K.pop(t, tk - .1, .25, 2.5), 10, () => { K.heart(0, 0, 2, C.red); });
}, capY: 1090 });
// 05 | "And there, in the cupholder, is her Stanley. Barely a scratch."  the video zooms to the cupholder; marker circle; inspection
S7.push({ at: 's05', src: ABC, note: 'in her video: the cup in the cupholder, barely a scratch', draw: (t, d) => {
  const th = c('s05', 'there'), cp = c('s05', 'cupholder'), st = c('s05', 'stanley'), br = c('s05', 'barely');
  const z = kf(t, [[0, 1], [cp - .1, 1], [cp + .4, 2.3, eOut]]);
  K.halfBg(C.yellow, C.yellowD, (u, v) => v - .2); phone(540, 660, 720, 1000, -2, () => { K.fillAll(C.skyL); K.cam(0, 0, z, () => { R(-500, 140, 1000, 600, 0, '#8C939B', 0); E(30, 170, 380, 40, 'rgba(5,5,5,.5)', 0); B7.car(30, 120, 1.0, { burnt: true, cup: 1 }); }, 0);
    if (t > cp + .3) at(0, -10, K.pop(t, cp + .3, .25), 0, () => { ctx.lineWidth = 14; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.ellipse(0, 0, 170, 200, .05, 0, TAU); ctx.stroke(); });
    if (t > br) for (let i = 0; i < 5; i++) K.sparkle(-120 + rnd(i) * 240, -150 + rnd(i + 4) * 260, 30, t, i, '#FFFFFF'); });
  nudge('aha', 236, 1690, { seed: 1 });
}, capY: 1270 });
// 06 | "Tens of millions of people see it within days."  the post multiplies across phones; days tick
S7.push({ at: 's06', note: 'tens of millions see it, within days', src: 'ABC7, SCRIPPS, NOV 2023', draw: (t, d) => {
  K.halfBg(C.cream, C.creamD, (u, v) => v - .2); K.rays(540, 700, 'rgba(226,169,0,.22)', 22, t * .1); const dy = c('s06', 'days');
  const n = Math.min(30, Math.floor(t * 18)); for (let k = 0; k < n; k++) { const i = k % 6, j = Math.floor(k / 6); at(120 + i * 165 + (j % 2) * 30, 365 + j * 145, K.pop(t, k / 22, .2), (rnd(k) - .5) * 14, () => { K.cached('tile7', 130, 160, 65, 80, () => { R(-52, -66, 104, 132, 14, C.ink, 5); R(-42, -54, 84, 108, 8, C.skyL, 0); at(0, 10, .12, 0, () => B7.car(0, 0, 1, { burnt: true })); K.heart(30, -40, .5, C.red); }); }); }
  at(540, 1080, 1, 0, () => { R(-400, -70, 800, 140, 26, C.ink, 0); text('TENS OF MILLIONS', 0, 6, 70, C.yellow); });
  ['DAY 1', 'DAY 2', 'DAY 3'].forEach((s, i) => { const a = dy - .7 + i * .25; if (t > a) at(250 + i * 290, 1340, K.pop(t, a, .2), (i - 1) * 4, () => { R(-110, -46, 220, 92, 14, '#FFF9EC', 7); text(s, 0, 4, 48, C.ink); }); });
}, capY: 1520 });
// 07 | "Then Stanley's president replies."  a company boss (our generic character) on a phone video, REPLY arrow
S7.push({ at: 's07', src: ABC, note: "the company president's reply video", draw: (t, d) => {
  K.halfBg(C.red, C.redD, (u, v) => v - .1); const rp = c('s07', 'replies');
  B7.phoneUI(540, 700, 1.15, -3, () => { K.fillAll(C.skyL); dots(-200, -360, 400, 720, 20, C.sky, (u, v) => v - .1); R(-200, 160, 400, 200, 0, C.brown, 0); B7.exec(0, 150, .62, { mouth: 'open', look: [0, 0] }); R(-160, -310, 140, 50, 12, C.red, 5); text('REPLY', -90, -284, 32, '#FFF9EC'); });
  if (t > rp - .2) at(540, 290, K.pop(t, rp - .2, .25), 0, () => { R(-250, -58, 500, 116, 24, C.yellow, 9); text('\u21A9 REPLIED', 0, 6, 66, C.ink); });
} });
// 08 | "He's sending new cups. And a new car."  box of cups thuds down; a new car rolls in with a bow
S7.push({ at: 's08', src: ABC, note: 'new cups, then a new car with a bow', draw: (t, d) => {
  K.halfBg(C.sky, C.skyD, (u, v) => v - .15); const cu = c('s08', 'cups'), ca = c('s08', 'car');
  R(-20, 980, 1120, 1000, 0, '#B9C4CF', 0); L('M-20,980 H1100', 10);
  const by = kf(t, [[cu - .35, -500], [cu, 860, eIn]]); at(260, by, 1.25, wobble(t, cu, 20, 7) * 6, () => { B7.box(0, 0, 1.1, 0); for (let i = 0; i < 3; i++) at(-80 + i * 80, -150, .3, 0, () => B7.cup(0, 0, 1, { col: [C.red, C.yellow, C.sky][i] })); });
  if (t > ca - .45) { const x = kf(t, [[ca - .45, 1500], [ca + .1, 740, eOut]]); B7.car(x, 900, 1.0, { col: C.red, colD: C.redD, bow: K.pop(t, ca, .3, 2.4) }); if (t > ca) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = 200 + (t - ca) * 500; K.sparkle(720 + cos(a) * r, 660 + sin(a) * r * .6, 22, t, i, C.yellow); } }
} });
// 09 | TURN "So was it an ad?"  music stops; big Nudge, an AD? sign swings down
S7.push({ at: 's09', note: 'turn: big Nudge, AD?', capY: 1590, draw: (t, d) => {
  fillBg(C.ink); dots(0, 0, W, H, 34, C.redDD, (u, v) => .9 - Math.hypot(u - .5, (v - .42) * 1.6) * 1.05);
  K.spot(540, 860, 520 * outBack(t / .3, 2), C.red, C.redD);
  const ad = c('s09', 'ad'); const sw = t > ad - .2 ? wobble(t, ad - .2, 9, 2.5) * 16 : 0;
  at(540, 0, 1, sw, () => { L('M-60,0 L-60,200 M60,0 L60,200', 6, '#FFF9EC'); at(0, 300, K.pop(t, ad - .25, .3), 0, () => { R(-180, -100, 360, 200, 24, C.yellow, 10); text('AD?', 0, 10, 130, C.ink); }); });
  nudge('big', 480, 1570, { seed: 2, s: .9 + .06 * eOut(t / d) });
} });
// 10 | "I found nothing that says the video was paid for."  Nudge the detective goes through the folder: every page blank
S7.push({ at: 's10', note: 'detective: the folder marked PAID? is empty', draw: (t, d) => {
  K.halfBg(C.cream, C.creamD, (u, v) => v * 1.3 - .4); const nt = c('s10', 'nothing'), pd = c('s10', 'paid');
  at(620, 640, 1, -3, () => { P('M-330,-380 L-30,-380 L0,-290 L330,-290 L330,330 L-330,330Z', '#E2A900', 10); 
    for (let i = 0; i < 4; i++) { const fl = clamp((t - nt - i * .22) / .25); at(-20 + i * 14, 40 - i * 10, 1, -6 + i * 4 - fl * 30, () => { R(-230, -220 + fl * -300, 460, 380, 8, '#FFF9EC', 7); for (let k = 0; k < 6; k++) L(`M-190,${-170 + k * 50 - fl * 300} H190`, 3, 'rgba(76,188,252,.35)'); }); } at(-150, -400, 1, -4, () => { R(-150, -50, 300, 100, 18, C.ink, 0); text('PAID?', 0, 6, 64, C.yellow); }); });
  if (t > pd) K.stamp(620, 700, 'NOTHING FOUND', -10, (t - pd) * 2.4, C.red, 84);
  nudge('detm', 250, 1700, { seed: 3, s: .64 });
} });
// 11 | "The reply, though? That's marketing. Really good marketing."  the trick: orange stage, top hat, marquee
S7.push({ at: 's11', note: 'the trick: the reply is the marketing (top hat, orange)', draw: (t, d) => {
  fillBg(C.orange); K.rays(540, 600, 'rgba(255,249,236,.16)', 20, t * .12); dots(0, 900, W, 1020, 26, '#B32E05', (u, v) => v - .2);
  const mk = c('s11', 'marketing'), rl = c('s11', 'really');
  at(540, 560, 1, 0, () => { R(-380, -150, 760, 300, 30, C.red, 10); for (let i = 0; i < 18; i++) { const a = i / 18, x = -360 + a * 720; E(x, -130, 12, 12, (Math.floor(t * 8) + i) % 2 ? C.yellow : '#FFF9EC', 4); E(x, 130, 12, 12, (Math.floor(t * 8) + i + 1) % 2 ? C.yellow : '#FFF9EC', 4); }
    if (t > mk) at(0, 6, K.pop(t, mk, .25, 2.4), 0, () => text('MARKETING', 0, 0, 120, '#FFF9EC', { lw: 14 })); else text('THE REPLY', 0, 6, 110, '#FFF9EC', { lw: 14 }); });
  B7.phoneUI(760, 1060, .62, 8, () => { K.fillAll(C.skyL); B7.exec(0, 150, .62, { mouth: 'smile' }); });
  if (t > rl) for (let i = 0; i < 7; i++) K.sparkle(150 + rnd(i) * 800, 300 + rnd(i + 3) * 900, 34, t, i, C.yellow);
  nudge('tophat', 236, 1690, { seed: 4 });
} });
// 12 | "And look what was already happening."  rewind: the calendar spins back from 2023 to 2019
S7.push({ at: 's12', note: 'rewind 2023 -> 2019', draw: (t, d) => {
  K.halfBg(C.navy, C.night, (u, v) => v - .1); K.speed(0, 300, W, 14, -t, 'rgba(191,230,254,.4)', 8);
  const lk = c('s12', 'look'), yr = Math.round(2023 - 4 * clamp((t - lk) / (d - .3)));
  B7.cal(540, 700, 1.3, 'BEFORE', String(yr), sin(t * 20) * (yr > 2019 ? 3 : 0), C.skyD);
  at(540, 330, 1, 0, () => { R(-150, -60, 300, 120, 20, C.ink, 7, '#FFF9EC'); text('\u25C0\u25C0', 0, 6, 80, C.yellow); });
} });
// 13a | "Back in 2019, a shopping blog"  a laptop with a generic shopping blog (no name)
S7.push({ at: 's13', src: CNBC, note: '2019: a shopping blog (generic, unnamed)', draw: (t, d) => {
  K.halfBg(C.cream, C.creamD, (u, v) => v * 1.2 - .3); const bl = c('s13', 'blog');
  at(540, 700, 1, -2, () => { R(-420, -300, 840, 520, 26, C.ink, 0); const sc = R(-390, -270, 780, 460, 12, '#FFF9EC', 0);
    clip(sc, () => { R(-390, -270, 780, 80, 0, C.sky, 0); text('SHOPPING BLOG', -120, -228, 48, '#FFF9EC', { lw: 8 }); text('2019', 300, -228, 44, C.yellow, { lw: 8 });
      at(-230, 20, .42, 0, () => B7.cup(0, 0, 1, { col: C.cream, colD: C.creamD })); for (let i = 0; i < 4; i++) R(-60, -130 + i * 60, 380 - i * 60, 26, 10, '#E3D6C1', 0);
      if (t > bl) at(160, 140, K.pop(t, bl, .25), 0, () => { R(-140, -40, 280, 80, 40, C.red, 6); text('BUY', 0, 4, 46, '#FFF9EC'); }); });
    P('M-500,220 L500,220 L540,270 L-540,270Z', '#5B5349', 9); });
} });
// 13b | "bought thousands of these cups to sell to its readers."  pallets of boxes; a crowd of readers
S7.push({ at: ['s13', 'bought'], src: CNBC, note: 'thousands of cups, sold to its readers', draw: (t, d) => {
  K.halfBg(C.sky, C.skyD, (u, v) => v - .2); const th = c('s13', 'thousands'), rd = c('s13', 'readers');
  R(-20, 980, 1120, 1000, 0, '#B9C4CF', 0); L('M-20,980 H1100', 10);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const k = j * 5 + i, a = th - .3 + k * .04; if (t < a) continue; at(150 + i * 195, 880 - j * 150, K.pop(t, a, .2) * .52, 0, () => B7.box(0, 0, 1, 0)); }
  for (let i = 0; i < 9; i++) { const a = rd - .5 + i * .05; if (t < a) continue; person({ x: 70 + i * 118, y: 1330 + (i % 2) * 40, s: .3 * K.pop(t, a, .2), skin: C.skin[i % 6], hair: ['curls', 'short', 'long', 'bun', 'side', 'cap'][i % 6], hairCol: [C.ink, C.brownD, C.yellowD][i % 3], top: [C.red, C.yellow, C.cream, C.navy][i % 4], topD: [C.redD, C.yellowD, C.creamD, C.night][i % 4], legs: false, mouth: 'smile', look: [0, -.6], armL: [-150, 240, 20], armR: [150, 240, 20] }); }
}, capY: 1150 });
// 14 | "Then came the limited colors. The Target collections."  colour drops pop in rows; a store-collection shelf
S7.push({ at: 's14', src: MD, note: 'limited colours, store collections (no logos)', draw: (t, d) => {
  K.halfBg(C.yellow, C.yellowD, (u, v) => v - .2); const lm = c('s14', 'limited'), tg = c('s14', 'target');
  const cols = [[C.red, C.redD], [C.sky, C.skyD], [C.cream, C.creamD], [C.yellow, C.yellowD], [C.ink, '#2B2722'], [C.navy, C.night], [C.orange, '#B32E05'], [C.brown, C.brownD]];
  cols.forEach(([a, b], i) => { const k0 = lm - .1 + i * .09; if (t < k0) return; at(150 + (i % 4) * 260, 450 + Math.floor(i / 4) * 330, K.pop(t, k0, .22) * .55, (rnd(i) - .5) * 10, () => B7.cup(0, 0, 1, { col: a, colD: b })); });
  if (t > tg - .2) at(540, 1000 - (1 - eOut((t - tg + .2) / .3)) * 400, 1, 0, () => { R(-420, -60, 840, 120, 16, C.red, 9); text('STORE COLLECTION', 0, 6, 70, '#FFF9EC'); R(-440, 60, 880, 30, 8, C.brown, 7); });
  if (t > lm) at(850, 260, K.pop(t, lm, .25, 2.4), 10, () => K.burst(0, 0, 130, 'LIMITED', 1, -8, C.red, 44, '#FFF9EC'));
}, capY: 1180 });
// 15a | "CNBC says sales went from seventy-three million dollars"  chart, camera close on the small 2019 bar (CNBC figures)
const chart7 = (t, h19, h23, k19, k23, pr) => { K.halfBg(C.cream, C.creamD, (u, v) => v * 1.3 - .4); L('M60,1040 H1020', 12);
  at(300, 580, 1, -3, () => { R(-200, -60, 400, 120, 20, C.ink, 0); text('SALES', 0, 6, 80, C.yellow); text('ACCORDING TO CNBC', 0, 100, 34, C.grey, { font: 'Body', weight: 800 }); });
  B7.chartBar(300, 1040, 260, h19, C.red, '2019', '$73M', { k: k19 }); B7.chartBar(760, 1040, 260, h23, C.red, '2023', '$750M', { dash: true, k: k23 });
  if (pr) at(760, 1150, 1, 0, () => text('PROJECTED', 0, 0, 40, C.grey, { font: 'Body', weight: 800 })); };
S7.push({ at: 's15', src: CNBC, note: 'chart: 2019 sales, camera close (CNBC figure)', draw: (t, d) => {
  const sl = c('s15', 'sales'), sv = c('s15', 'seventy');
  K.cam(300, 1154, 1.35 + t * .02, () => chart7(t, 66 * eOut(clamp((t - sl) / .4)), 0, K.pop(t, sv, .25), 0, false));
}, capY: 1250 });
// 15b | "to a projected seven hundred and fifty."  the camera pulls back as the dashed (projected) 2023 bar climbs to about ten times
S7.push({ at: ['s15', 'projected'], src: CNBC, note: 'chart: projected 2023, about ten times', punch: false, draw: (t, d) => {
  const fy = c('s15', 'fifty'), z = kf(t, [[0, 1.35 + (CUR.t0 - wt('s15', 'sales')) * .02], [.5, 1, eOut]]), cx = 300, cy = 1154;
  const h = 680 * eOut(clamp(t / (fy + .2)));
  K.cam(cx, cy, z, () => { chart7(t, 66, h, 1, K.pop(t, fy, .3, 2.4), true); });
  if (t > fy) for (let i = 0; i < 6; i++) K.sparkle(620 + rnd(i) * 280, 300 + rnd(i + 2) * 200, 30, t, i, C.yellow);
  nudge(t > fy ? 'aha' : 'skep', 236, 1690, { seed: 6 });
}, capY: 1300 });
// 16 | "So maybe the fire was luck. Being in the cupholder wasn't."  a die tumbles: LUCK; then the cupholder locks into a target: PLANNED
S7.push({ at: 's16', note: 'luck vs. being in the cupholder', draw: (t, d) => {
  const lk = c('s16', 'luck'), bg = c('s16', 'being'), ws = c('s16', 'wasnt');
  if (t < bg - .05) { K.halfBg(C.red, C.redD, (u, v) => v - .1); const r = kf(t, [[0, -200], [lk + .2, 20, eOut]]); at(540, 680 + sin(Math.min(t, lk) * 9) * 30, 1.6, r, () => { R(-110, -110, 220, 220, 34, '#FFF9EC', 10); for (const [a, b] of [[-50, -50], [50, 50], [0, 0], [50, -50], [-50, 50]]) E(a, b, 18, 18, C.ink, 0); });
    if (t > lk) at(540, 380, K.pop(t, lk, .25), -4, () => { R(-150, -56, 300, 112, 20, C.yellow, 9); text('LUCK', 0, 6, 84, C.ink); }); return; }
  K.halfBg(C.sky, C.skyD, (u, v) => v - .2); const u = t - bg;
  at(540, 760, 1, 0, () => { for (const r of [340, 250, 160]) E(0, 0, r, r, null, 16, r === 250 ? C.red : '#FFF9EC'); B7.cup(0, 60, .9, { col: C.red }); });
  at(540, 760, 1 + .04 * bump(t, ws, .3), 0, () => { L('M-420,0 H-360 M360,0 H420 M0,-420 V-360 M0,360 V420', 12, C.ink); });
  if (t > ws) at(540, 1160, K.pop(t, ws, .25, 2.4), -5, () => { R(-180, -56, 360, 112, 20, C.ink, 0); text('NOT LUCK', 0, 6, 80, C.yellow); });
}, capY: 1340 });
// 17 | KICKER "You can't plan a fire. ... You can plan to be in the car."  big detective; behind him every car has the cup in the holder
S7.push({ at: 's17', note: 'kicker: big detective; plan to be in the car', capY: 1600, draw: (t, d) => {
  const fi = c('s17', 'fire'), ca = c('s18', 'car'), pl = c('s18', 'plan'), cn = c('s18', 'can');
  fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .42) * 1.6) * 1.05);
  // the car windows: on "plan" each gets a cup, one by one
  [[120, 280], [960, 300], [110, 700], [980, 760], [140, 1110], [950, 1150]].forEach(([x, y], i) => at(x, y + sin(t * 1.5 + i) * 6, 1, i % 2 ? 6 : -6, () => { B7.car(0, 0, .42, { col: [C.red, C.sky, C.yellow, C.cream, C.skyD, C.red][i], colD: [C.redD, C.skyD, C.yellowD, C.creamD, C.navy, C.redD][i], cup: t > pl + i * .08 ? K.pop(t, pl + i * .08, .2) : 0 }); }));
  K.spot(540, 860, 500 * outBack(t / .35, 2) * (1 + sin(t * 2.4) * .012));
  const mu = kf(t, [[ca - .35, 0], [ca + .05, 1, back]]), look = t < cn - .2 ? 'detR' : 'det';
  nudge(look, 500, 1400, { seed: 5, s: .9, front: (im, g) => {
    const k = 1 / g.scale, tilt = lerp(18, -40, mu) + sin(t * 3) * 1.5, G = [lerp(985, 1021, mu) - 640, lerp(800, 724, mu) + sin(t * 2.4 - .6) * 8 - 1208], a = tilt * Math.PI / 180, lx = G[0] + sin(a) * 265, ly = G[1] - cos(a) * 265;
    ctx.save(); const cp = new Path2D(); cp.arc(lx, ly, 112, 0, TAU); ctx.clip(cp); ctx.fillStyle = mu > .2 ? C.ink : C.skyL; ctx.fillRect(lx - 130, ly - 130, 260, 260);
    if (mu > .2) { const m = 1 + .45 * mu; ctx.translate(lx, ly); ctx.scale(m, m); ctx.translate(-lerp(lx, 851 - 640, mu), -lerp(ly, 521 - 1208, mu)); ctx.drawImage(im, -g.ax * k, -g.ay * k, im.width * k, im.height * k); }
    ctx.restore(); ctx.save(); ctx.globalAlpha = .85; E(lx - 56, ly - 62, 30, 11, '#FFFFFF', 0, null, -.75); ctx.restore();
    gsprite('magnifier', G[0], G[1], 290 / 324, tilt); const gs = GS._sprites.grip; gsprite('grip', G[0], G[1], .92, tilt * .5 - 9, gs[2] === 'R' ? 1 : -1);
    const rs = GS._sprites.relaxed; gsprite('relaxed', 358 - 640, 856 - 1208 + sin(t * 2.4) * 8, .92, sin(t * 3) * 3, rs[2] === 'L' ? 1 : -1);
  } });
  // "can't plan a fire": a planner page with FIRE scribbled out
  if (t < cn - .1) { const k = K.pop(t, .1, .3); at(830, 330, k * .9, 8, () => { R(-150, -110, 300, 220, 14, '#FFF9EC', 8); R(-150, -110, 300, 54, 14, C.red, 8); text('PLAN', 0, -82, 36, '#FFF9EC'); text('FIRE', 0, 30, 70, C.ink); if (t > fi) { const s = clamp((t - fi) / .3); L(`M-110,10 l${220 * s},40 M-110,50 l${220 * s},-40`, 12, C.red); } }); }
  // his own cup, in front, in a cupholder ring
  at(540, 1440, 1, 0, () => { E(0, 40, 230, 50, '#2B2722', 9); at(0, 0, .42 * K.pop(t, ca, .3, 2.4), 0, () => B7.cup(0, 0, 1, { col: C.red, shine: t > ca + .2 ? 1 : 0, t })); });
} });
