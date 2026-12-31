// Short 2 "He Drank Juice on a Skateboard... and Got a Truck": every shot as SH.sNN(t, d).
//   t = seconds into the shot, d = shot length. Needs draw.js + scenes.js loaded first (and ctx set).
//   Beats are SH.cue[sNN] = {name: seconds} from assets/shots.json (word-locked), with fallbacks as fractions of d.
//   Everything here is our own drawing: a generic juice bottle (no brand shape, no logo), a generic pickup,
//   and Nathan drawn as our own warm character (long dark hair, plaid shirt), never a likeness.
const SH = { cue: {} };
const PHOTO = { used: new Set() };            // no photos in this Short
async function loadPhotos() {}
function credits() {}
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
  h.note = (x, y, s, r, col = C.yellow) => at(x, y, s, r, () => { L('M18,-10 V-110 L70,-92 V-62 L18,-80', 12); E(0, 0, 30, 22, col, 7, C.ink, -.4); });
  h.speed = (x0, y0, x1, n, t, col = '#FFF9EC', lw = 10) => { for (let i = 0; i < n; i++) { const y = y0 + rnd(i) * 900, len = 160 + rnd(i + 9) * 260, x = x1 - ((t * 2600 + rnd(i + 3) * 2000) % (x1 - x0 + len)); L(`M${x},${y} h${len}`, lw, col); } };
  h.dust = (x, y, s, u) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < 5; i++) { const k = (.5 + u * .9) * (1 - ease((u - .65) / .35) * .9); at(x + (i - 2) * 70 * (1 + u) * s, y - u * 60 * s - rnd(i) * 40 * s, s * k * (.7 + rnd(i + 4) * .5), 0, () => E(0, 0, 70, 52, C.creamD, 7)); } };
  h.stamp = (x, y, txt, r, u, col = C.red, size = 92) => { if (u <= 0) return; const k = lerp(2.2, 1, eOut(u / .7)); ctx.save(); ctx.globalAlpha *= clamp(u * 4); at(x, y, k, r, () => { ctx.font = `900 ${size}px Sign`; const w = ctx.measureText(txt).width + 70; R(-w / 2, -size * .72, w, size * 1.44, 14, null, 14, col); R(-w / 2 + 16, -size * .72 + 16, w - 32, size * 1.44 - 32, 8, null, 5, col); text(txt, 0, 6, size, col); }); ctx.restore(); };
  // ------------------------------------------------------------ Nathan: our own drawing, warm and simple
  const NATE = { skin: C.skin[1], hair: 'long', hairCol: '#24150D', top: C.red, topD: C.redD, pants: C.navy, shoes: '#FFF9EC', cheek: 1,
    print: () => { for (let i = -150; i < 170; i += 46) L(`M${i},-20 V330`, 12, 'rgba(110,1,9,.5)'); for (let j = 36; j < 330; j += 54) L(`M-140,${j} H140`, 9, 'rgba(110,1,9,.38)'); P('M-44,-14 L0,62 L44,-14Z', '#FFF9EC', 6); } };
  h.nate = o => person({ ...NATE, ...o });
  // the juice bottle: generic, round shoulders, plain cream label that just says JUICE
  h.bottle = (x, y, s = 1, r = 0, o = {}) => at(x, y, s, r, () => {
    const body = 'M-50,118 Q-56,132 -40,134 H40 Q56,132 50,118 L52,-28 Q52,-62 24,-82 L22,-116 H-22 L-24,-82 Q-52,-62 -52,-28Z';
    const b = new Path2D(body); paint(b, '#E9F4FA', 0);
    const lv = o.level === undefined ? 1 : o.level; clip(b, () => { R(-60, lerp(130, -76, lv), 120, 220, 0, C.red, 0); dots(-60, -80, 120, 220, 12, C.redDD, u => u * 1.2 - .25); R(-38, -64, 13, 170, 6, 'rgba(255,249,236,.6)', 0); });
    paint(b, null, 8); R(-55, -12, 110, 76, 8, '#FFF9EC', 6); text(o.label || 'JUICE', 0, 27, 31, C.redD, { sp: 1 });
    if (!o.nocap) { R(-29, -140, 58, 30, 9, o.cap || C.sky, 7); for (let i = -16; i <= 16; i += 8) L(`M${i},-135 v20`, 3); }
    if (o.face) o.face();
  });
  h.board = (x, y, s = 1, r = 0, spin = 0, col = C.yellow) => at(x, y, s, r, () => {
    for (const q of [-1, 1]) { R(q * 134 - 34, 0, 68, 24, 6, C.grey, 6); at(q * 134, 46, 1, spin, () => { E(0, 0, 27, 27, C.red, 7); L('M-14,0 H14', 5); }); }
    P('M-214,-2 Q-244,-6 -240,-22 Q-230,-32 -204,-24 L204,-24 Q230,-32 240,-22 Q244,-6 214,-2Z', col, 8); L('M-180,-13 H180', 4, C.yellowD);
  });
  // a generic pickup, side view, facing left. Origin = ground under the middle. About 940 long at s = 1.
  h.deck = (x, y, s = 1, r = 0) => at(x, y, s, r, () => { for (const q of [-1, 1]) for (const p of [-1, 1]) R(q * 66 - 16, p * 150 - 26, 32, 52, 10, C.red, 6); const d = 'M-60,-190 Q-60,-240 0,-240 Q60,-240 60,-190 L60,190 Q60,240 0,240 Q-60,240 -60,190Z'; P(d, C.yellow, 9); P('M-44,-180 Q-44,-220 0,-220 Q44,-220 44,-180 L44,180 Q44,220 0,220 Q-44,220 -44,180Z', C.ink, 0); dots(-44, -220, 88, 440, 10, 'rgba(91,83,73,.9)', () => .5); for (const p of [-1, 1]) for (const q of [-1, 1]) E(q * 22, p * 150, 6, 6, C.grey, 0); });
  h.truck = (x, y, s = 1, o = {}) => at(x, y, s, o.r || 0, () => {
    ctx.translate(0, -62); const col = o.col || C.sky, cd = o.colD || C.skyD, sp = o.spin || 0;
    h.shadow(10, 62, 500, 30, .32);
    if (o.cargo) o.cargo();
    const body = 'M-460,-40 Q-474,-150 -430,-170 L-300,-188 L-226,-330 Q-212,-352 -176,-352 L18,-352 Q48,-352 54,-322 L62,-196 L446,-196 Q466,-196 466,-176 L466,-60 Q466,-40 446,-40Z';
    const b = P(body, col, 11); clip(b, () => { dots(-470, -360, 940, 330, 16, cd, (u, v) => v * 1.25 - .35); if (o.tint) { ctx.fillStyle = o.tint; ctx.fillRect(-480, -360, 960, 340); } });
    P('M-206,-200 L-150,-322 L6,-322 L12,-200Z', '#E6F6FF', 8); L('M-150,-322 L-120,-200', 10, 'rgba(255,255,255,.7)'); L('M-72,-322 L-70,-200', 8);
    R(70, -218, 392, 28, 6, cd, 8); L('M62,-196 V-48', 7); L('M-80,-196 V-50', 6); R(-58, -170, 44, 13, 6, C.ink, 0);
    E(-444, -134, 17, 24, C.yellow, 6); R(-482, -86, 64, 36, 12, C.grey, 7); R(434, -86, 52, 36, 12, C.grey, 7); R(448, -170, 16, 36, 6, C.red, 5);
    if (o.tailgateDown) { P('M446,-176 L606,-150 L606,-122 L446,-140Z', cd, 8); }
    for (const wx of [-286, 304]) { P(`M${wx - 118},-40 Q${wx - 112},-150 ${wx},-150 Q${wx + 112},-150 ${wx + 118},-40Z`, C.ink, 0); at(wx, -20, 1, sp, () => { E(0, 0, 84, 84, C.ink, 8); E(0, 0, 48, 48, C.grey, 7); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; E(cos(a) * 28, sin(a) * 28, 7, 7, C.ink, 0); } }); }
    if (o.front) o.front();
  });
  // bottles stacked in a truck bed (drawn inside the truck's own coordinates, behind the bed wall)
  h.cargo = (n, t, t0, gap = .1) => { for (let i = 0; i < n; i++) { const row = i % 3, col = Math.floor(i / 3), bx = 110 + col * 74 + row * 22 + (rnd(i) - .5) * 10, by = -230 - row * 54, a = t0 + i * gap; if (t < a) continue; const u = clamp((t - a) / .3), fall = (1 - outBack(u, 1.6)) * -520; h.bottle(bx, by + fall, .62, (rnd(i + 7) - .5) * 26 + (1 - u) * 40); } };
  // a comic juice splat: one silhouette with a thick ink outline, drawn offscreen so it can be translucent as a whole
  let OC, OR; h.splat = (x, y, s, r, alpha) => { if (!OC) { OC = document.createElement('canvas'); OR = document.createElement('canvas'); OC.width = OC.height = OR.width = OR.height = 800; }
    // silhouette: a lumpy puddle plus tapered splash spikes (pointing up and out, never down at the mouth) and a few loose drops
    const spikes = [[-2.9, 150, 22], [-2.35, 190, 26], [-1.75, 140, 18], [-1.2, 205, 28], [-.6, 165, 22], [-.05, 175, 20], [2.95, 165, 20]], drops = [[-2.35, 245, 16], [-1.2, 262, 18], [-.05, 228, 13], [-2.9, 200, 12]];
    const sil = () => { const c = ctx; c.beginPath(); const n = 10; for (let i = 0; i <= n; i++) { const a = i * TAU / n, q = .82 + rnd(i % n * 3.7) * .3, px = cos(a) * 112 * q, py = sin(a) * 78 * q; if (!i) c.moveTo(px, py); else { const a0 = (i - .5) * TAU / n; c.quadraticCurveTo(cos(a0) * 132, sin(a0) * 96, px, py); } } c.closePath(); c.fill();
      for (const [a, len, w] of spikes) { const bx = cos(a) * 80, by = sin(a) * 58, tx = cos(a) * len, ty = sin(a) * len * .8, nx = -sin(a), ny = cos(a); c.beginPath(); c.moveTo(bx + nx * w * 1.7, by + ny * w * 1.7); c.quadraticCurveTo((bx + tx) / 2 + nx * w * .5, (by + ty) / 2 + ny * w * .5, tx + nx * w * .6, ty + ny * w * .6); c.arc(tx, ty, w * .6, a + Math.PI / 2, a - Math.PI / 2, true); c.quadraticCurveTo((bx + tx) / 2 - nx * w * .5, (by + ty) / 2 - ny * w * .5, bx - nx * w * 1.7, by - ny * w * 1.7); c.closePath(); c.fill(); }
      for (const [a, d, rr] of drops) { c.beginPath(); c.arc(cos(a) * d, sin(a) * d * .8, rr, 0, TAU); c.fill(); } };
    const keep = ctx;
    ctx = OC.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 800, 800); ctx.translate(400, 400); ctx.fillStyle = JU_; sil();
    ctx = OR.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 800, 800); ctx.translate(400, 400); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = C.ink; ctx.strokeStyle = C.ink; ctx.lineWidth = 2 * 10 / s; ctx.lineJoin = 'round';
    ctx.shadowColor = C.ink; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) { ctx.save(); ctx.translate(dx * 9 / s, dy * 9 / s); sil(); ctx.restore(); }
    ctx.globalCompositeOperation = 'destination-out'; sil(); ctx.globalCompositeOperation = 'source-over';
    ctx = keep;
    at(x, y, s, r, () => { ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(OC, -400, -400); ctx.restore(); ctx.drawImage(OR, -400, -400);
      E(-46, -28, 32, 13, '#FFFFFF', 0, null, -.4); E(12, -46, 11, 7, '#FFFFFF', 0); for (const [a, len] of [[-2.35, 190], [-1.2, 205]]) E(cos(a) * len * .8 - 6, sin(a) * len * .64 - 6, 7, 5, '#FFFFFF', 0); }); };
  const JU_ = '#FF7A93';
  // a vertical phone video of him rolling along: used on every screen in this Short
  h.clip_ = (w, hh, t, k = 0, o = {}) => {
    const bg = [C.sky, C.yellow, C.skyL, '#FFF3A8'][k % 4], s = hh / 1060, run = t * 220 + k * 300;
    ctx.fillStyle = bg; ctx.fillRect(-w / 2 - 2, -hh / 2 - 2, w + 4, hh + 4); dots(-w / 2, -hh / 2, w, hh * .6, Math.max(8, w / 16), 'rgba(255,249,236,.5)', (u, v) => .9 - v);
    E(w * .26, -hh * .3, hh * .09, hh * .09, '#FFF9EC', 5 * s * 2);
    const hy = hh * .1; P(`M${-w / 2 - 10},${hy} ` + Array.from({ length: 8 }, (_, i) => `Q${-w / 2 + i * w / 6 + w / 12 - (run * .3 % (w / 6))},${hy - hh * .07} ${-w / 2 + (i + 1) * w / 6 - (run * .3 % (w / 6))},${hy}`).join(' ') + ` V${hh / 2 + 10} H${-w / 2 - 10}Z`, C.yellowD, Math.max(3, 8 * s * 2));
    const ry = hh * .3; ctx.fillStyle = C.grey; ctx.fillRect(-w / 2 - 2, ry, w + 4, hh); L(`M${-w / 2},${ry} H${w / 2}`, Math.max(3, 8 * s * 2));
    for (let i = -1; i < 5; i++) R(-w / 2 + ((i * w * .45 - run) % (w * 1.8) + w * 1.8) % (w * 1.8) - w * .4, ry + hh * .1, w * .2, hh * .025, 4, C.yellow, 0);
    const b = sin(t * 7 + k) * 6 * s, feet = ry + hh * .06 + b;
    h.nate({ x: 0, y: feet - 520 * s * 1.0, s: s, legs: true, look: o.look || [.2, -.1], mouth: o.mouth || 'smile', tilt: sin(t * 3 + k) * 4, blink: o.blink || 0,
      armL: [-196, 120 + sin(t * 4) * 16, 30, 'mitt'], armR: o.sip ? [70, -26, 50, 'none'] : [176, 170, 30, 'none'],
      held: q => { if (q === 'front') { if (o.sip) { h.bottle(108, 30, .72, -54); hand(112, 50, C.skin[1], 10, 1); } else { h.bottle(186, 150, .66, 8); hand(180, 196, C.skin[1], 0, 1); } } } });
    h.board(0, feet + 24 * s, s, 0, t * 900);
    if (o.rec !== false) { E(-w / 2 + w * .1, -hh / 2 + w * .1, w * .03, w * .03, (t * 1.5) % 1 < .6 ? C.red : 'rgba(0,0,0,0)', 0); }
  };
  h.phoneTab = (x, y, label, u, r = -3) => { if (u <= 0) return; at(x, y, outBack(u, 2), r, () => { ctx.font = '900 54px Sign'; const w = ctx.measureText(label).width + 70; R(-w / 2, -48, w, 96, 16, C.yellow, 9); text(label, 0, 4, 54, C.ink); }); };
  h.redX = (x, y, s, u) => { if (u <= 0) return; at(x, y, lerp(1.8, 1, eOut(u / .5)), -8, () => { ctx.save(); ctx.globalAlpha = clamp(u * 5); E(0, 0, 190, 190, null, 50); E(0, 0, 190, 190, null, 30, C.red); L('M-130,130 L130,-130', 50); L('M-130,130 L130,-130', 30, C.red); ctx.restore(); }); };
})();

// 01 | "His car broke down."
SH.s01 = (t, d) => {
  const h = SH._, br = h.c('s01', 'broke', .38 * d), dn = h.c('s01', 'down', .5 * d), gone = t > br;
  h.cam(470, 900, 1 + .05 * t / d, () => {
    fillBg(C.sky); dots(0, 0, W, 1000, 30, C.skyL, (u, v) => v * 1.25 - .1);
    h.cloud(820 + t * 14, 330, .9); h.cloud(220 + t * 8, 480, .6);
    E(160, 300, 90, 90, '#FFF3A8', 9);
    P('M-20,860 C160,770 330,800 480,830 C660,760 900,770 1100,840 V1000 H-20Z', C.yellowD, 9); dots(0, 780, W, 220, 20, C.brown, (u, v) => v * .9 - .3);
    ctx.fillStyle = C.grey; ctx.fillRect(0, 930, W, 1100); L('M-10,930 H1100', 10); dots(0, 930, W, 1000, 28, C.ink, (u, v) => v * .9 - .25, .5);
    for (let i = 0; i < 4; i++) P(`M${-80 + i * 330},1420 h210 l-40,48 h-210z`, C.yellow, 0);
    // the little old car: sputters, then gives up
    const jit = t < br ? sin(t * 47) * 4 : wobble(t, br, 30, 6) * 14, sag = gone ? ease((t - br) / .2) * 12 : 0;
    at(450 + jit, 1110 + sag * .5, 1.0, gone ? -1.2 * ease((t - br) / .2) : 0, () => {
      h.shadow(0, 8, 330, 26, .4);
      const car = 'M-300,-40 Q-316,-120 -270,-140 L-180,-156 L-120,-262 Q-104,-286 -60,-286 L120,-286 Q164,-286 186,-250 L234,-156 Q300,-150 304,-80 L300,-40Z';
      const b = P(car, C.red, 11); clip(b, () => { dots(-310, -300, 620, 260, 15, C.redD, (u, v) => v * 1.2 - .3); P('M-260,-80 q20,-26 50,-6 q16,-20 40,0z', C.brown, 0); E(210, -100, 22, 16, C.brown, 0); });
      P('M-110,-160 L-74,-250 L20,-250 L20,-160Z', '#E6F6FF', 8); P('M48,-160 L48,-250 L128,-250 Q150,-250 162,-226 L190,-160Z', '#E6F6FF', 8); L('M34,-160 V-46', 7);
      E(-292, -104, 14, 20, C.yellow, 6); R(-322, -64, 50, 28, 10, C.grey, 7); R(276, -64, 44, 28, 10, C.grey, 7);
      // the hood pops on "broke"
      const hp = gone ? outBack(clamp((t - br) / .25), 2.4) : 0;
      at(-176, -154, 1, -38 * hp, () => P('M0,0 L-116,8 Q-128,4 -120,-6 L-4,-14Z', C.redD, 8));
      for (const wx of [-170, 184]) { P(`M${wx - 82},-40 Q${wx - 78},-118 ${wx},-118 Q${wx + 78},-118 ${wx + 82},-40Z`, C.ink, 0); E(wx, -20, 62, 62, C.ink, 7); E(wx, -20, 30, 30, C.grey, 6); }
      if (gone) for (let i = 0; i < 7; i++) { const u = ((t - br) * .9 + i / 7) % 1, k = (t - br) * 3 > i / 7 ? 1 : 0; if (!k) continue; at(-230 + sin(u * 6 + i) * 40 - u * 40, -170 - u * 300, (.4 + u * .9) * (1 - ease((u - .7) / .3) * .8), 0, () => P('M-70,30 C-120,20 -110,-50 -56,-50 C-40,-96 40,-96 56,-46 C110,-50 116,24 66,32Z', '#DCD6CC', 8)); }
      if (gone && t < br + .5) { const k = h.pop(t, br, .18, 3); at(-120, -330, k, -8, () => { star(0, 0, 150, C.yellow, 9, 9, .55); text('CLUNK', 0, 6, 62, C.ink); }); }
    });
    // him: hands on head when it dies
    const u = h.go(t, br + .05, .22);
    h.nate({ x: 840, y: 1110 - 518 * .74 - 40, s: .74, legs: true, look: gone ? [-.6, .2] : [-.8, .1], mouth: gone ? 'o' : 'flat', wide: gone ? 1.2 : 1, brow: gone ? 1.4 : 0, tilt: gone ? -6 : 0, blink: h.blinkAt(t, .2),
      armL: [lerp(-142, -112, u), lerp(260, -170, u), lerp(20, 70, u), u > .5 ? 'mitt' : 'none', 30], armR: [lerp(142, 112, u), lerp(260, -170, u), lerp(20, 70, u), u > .5 ? 'mitt' : 'none', 30] });
  });
};

// 02 | "So he took a skateboard, and a bottle of juice."
SH.s02 = (t, d) => {
  const h = SH._, bd = h.c('s02', 'board', .16 * d), bt = h.c('s02', 'bottle', .5 * d), ju = h.c('s02', 'juice', .65 * d);
  fillBg(C.yellow); h.rays(540, 560, C.yellowD, 20, t * .12);
  dots(0, 0, W, 1100, 30, 'rgba(226,169,0,.6)', (u, v) => Math.hypot(u - .5, v - .35) * 1.5 - .2);
  R(-20, 1180, 1120, 800, 0, C.red, 10); dots(0, 1180, W, 760, 28, C.redD, (u, v) => v * 1.1 - .1);
  const ub = h.go(t, bd - .12, .24), uj = h.go(t, bt - .1, .26), pb = h.pop(t, bd - .05, .3, 2.4), pj = h.pop(t, bt, .3, 2.4);
  const look = t < bd - .2 ? [0, .05] : t < bt - .1 ? [-.85, -.6] : t < ju + .3 ? [.85, -.5] : [0, .05];
  h.nate({ x: 540, y: 790 + bump(t, bd, .3) * -16 + bump(t, bt, .3) * -16, s: 1.3, legs: false, look, mouth: t > ju ? 'open' : t > bd ? 'smile' : 'flat', brow: t > bd ? .8 : 0, tilt: t < bd ? 0 : t < bt ? -5 : t < ju + .3 ? 5 : 0, blink: h.blinkAt(t, .15, 2.4),
    armL: [lerp(-142, -230, ub), lerp(260, -150, ub), lerp(20, 60, ub), 'none'], armR: [lerp(142, 230, uj), lerp(260, -110, uj), lerp(20, 60, uj), 'none'],
    held: q => { if (q !== 'front') return;
      if (t > bd - .05) { at(-236, -190, pb, -10 + sin(t * 3) * 3, () => h.deck(0, 0, 1)); hand(-236, -150, C.skin[1], -20, -1); }
      if (t > bt) { at(236, -150, pj, 10 + sin(t * 3.4) * 3, () => h.bottle(0, -60, 1.05, 0)); hand(236, -110, C.skin[1], 10, 1); } } });
  if (t > bd) for (let i = 0; i < 3; i++) h.sparkle(140 + i * 90, 300 + i * 70, 34 - i * 6, t, i);
  if (t > bt) for (let i = 0; i < 3; i++) h.sparkle(940 - i * 90, 280 + i * 80, 34 - i * 6, t, i + 3);
};

// 03 | "It's 2020. Nathan Apodaca films himself rolling down the road,"
SH.s03 = (t, d) => {
  const h = SH._, yr = h.c('s03', 'year', .1 * d), na = h.c('s03', 'nate', .34 * d), fi = h.c('s03', 'films', .53 * d), ro = h.c('s03', 'roll', .7 * d);
  const pan = ease((t - na + .1) / .9) * 420;
  fillBg(C.sky); dots(0, 0, W, 760, 30, C.skyL, (u, v) => v * 1.3 - .2);
  h.cloud(760 - pan * .15, 300, .8); h.cloud(160 - pan * .15, 420, .55);
  P('M-20,700 L120,600 L230,660 L380,560 L520,690 L700,590 L860,680 L1000,600 L1100,660 V760 H-20Z', C.brown, 9); clip(new Path2D('M-20,700 L120,600 L230,660 L380,560 L520,690 L700,590 L860,680 L1000,600 L1100,660 V760 H-20Z'), () => dots(0, 560, W, 200, 16, C.brownD, (u, v) => v * 1.2 - .2));
  ctx.fillStyle = C.yellowD; ctx.fillRect(0, 740, W, 1300); dots(0, 740, W, 1200, 26, C.brown, (u, v) => v * .9 - .25, .7); L('M-10,740 H1100', 9);
  // the road runs to the horizon; dashes come at us
  P('M470,740 L610,740 L1180,1960 L-100,1960Z', C.grey, 10); dots(0, 740, W, 1220, 26, C.ink, (u, v) => v * .7 - .1, .45);
  for (let i = 0; i < 7; i++) { const u = ((t * .55 + i / 7) % 1), y0 = 740 + u * u * 1220, y1 = 740 + Math.min(1, u + .05) ** 2 * 1220, wx = q => 6 + 40 * q; P(`M${540 - wx(u)},${y0} L${540 + wx(u)},${y0} L${540 + wx(u + .05)},${y1} L${540 - wx(u + .05)},${y1}Z`, C.yellow, 0); }
  // the year, on a calendar sign by the road
  if (t > yr - .05) { const k = h.pop(t, yr - .05, .34, 2.2); at(300 - pan * 1.7, 600 + (1 - k) * 200, k, -4 + wobble(t, yr, 14, 5) * 6, () => {
    R(-14, 0, 28, 420, 4, C.brown, 8); R(-190, -240, 380, 300, 18, '#FFF9EC', 10); R(-190, -240, 380, 80, 18, C.red, 10); for (const x of [-110, 0, 110]) { R(x - 10, -262, 20, 46, 10, C.grey, 6); }
    text('YEAR', 0, -198, 40, '#FFF9EC', { sp: 6 }); text('2020', 0, -60, 150, C.ink); }); }
  // he rolls in, phone out, filming himself
  if (t > na - .3) {
    const u = eOut((t - na + .3) / .75), x = lerp(1340, 620, u), b = sin(t * 9) * 5, s = .86, feet = 1080 + b;
    for (let i = 0; i < 4; i++) L(`M${x + 230 + i * 30},${720 + i * 90} h${120 + rnd(i) * 140}`, 9, '#FFF9EC');
    h.shadow(x, feet + 70, 230, 22, .35);
    h.nate({ x, y: feet - 518 * s, s, legs: true, look: [.75, -.45], mouth: t > fi ? 'smile' : 'flat', tilt: -6 + sin(t * 4) * 2, brow: .4, blink: h.blinkAt(t, 2.4),
      armL: [-210, 140 + sin(t * 5) * 20, 30, 'mitt'], armR: [210, -150, 50, 'none'],
      held: q => { if (q !== 'front') return; at(232, -214, 1, -14, () => { R(-46, -82, 92, 164, 16, C.ink, 7); R(-36, -70, 72, 130, 10, '#2A4A6E', 0); if (t > fi && (t * 2) % 1 < .6) E(-20, -54, 8, 8, C.red, 0); }); hand(214, -150, C.skin[1], -10, 1); } });
    h.board(x, feet + 24 * s, s, -2 + sin(t * 9) * 1, t * 800);
  }
};

// 04 | "drinking Ocean Spray, with Fleetwood Mac playing."   the selfie screen: we see what his phone saw
SH.s04 = (t, d) => {
  const h = SH._, dr = h.c('s04', 'drink', .02), mu = h.c('s04', 'music', .52 * d), sipping = t > dr - .02 && t < mu - .1;
  fillBg(C.navy); dots(0, 0, W, H, 30, C.night, (u, v) => Math.hypot(u - .5, v - .4) * 1.6 - .2);
  // notes come out once the music is named
  for (let i = 0; i < 9; i++) { const a = mu - .2 + i * .09; if (t < a) continue; const u = (t - a) * .5, side = i % 2 ? 1 : -1; h.note(540 + side * (380 + rnd(i) * 80) + sin(t * 3 + i) * 20, 1100 - u * 700 - rnd(i + 3) * 300, .9 * h.pop(t, a, .25), sin(t * 4 + i) * 12, [C.yellow, '#FFF9EC', C.red][i % 3]); }
  const nod = t > mu ? sin((t - mu) * 8.4) * 5 : 0;
  phone(540, 770 + nod * .6, 740, 1110, -1.5 + nod * .2, () => {
    ctx.fillStyle = C.sky; ctx.fillRect(-380, -570, 760, 1140); dots(-380, -570, 760, 700, 22, C.skyL, (u, v) => 1 - v * 1.2);
    for (let i = 0; i < 3; i++) at(((i * 380 - t * 260) % 1140 + 1140) % 1140 - 520, -300 + i * 90, .55, 0, () => h.cloud(0, 0, 1));
    const s = 2.0;
    h.nate({ x: 10, y: 300, s, legs: false, look: sipping ? [0, 0] : [.05, .1], blink: sipping ? 1 : h.blinkAt(t, 2.2), mouth: sipping ? 'flat' : 'smile', brow: sipping ? .6 : .8, tilt: nod - 3,
      armL: [-150, 330, 20, 'none'], armR: sipping ? [70, -26, 50, 'none'] : [160, 230, 40, 'none'],
      held: q => { if (q !== 'front') return; if (sipping) { h.bottle(116, 30, .8, -54, { level: lerp(1, .78, clamp((t - dr) / 1.2)) }); hand(120, 52, C.skin[1], 10, 1); } else { h.bottle(200, 120, .8, 8, { level: .78 }); hand(196, 170, C.skin[1], 0, 1); } } });
    // what a phone camera shows
    E(-292, -484, 14, 14, (t * 1.4) % 1 < .65 ? C.red : 'rgba(0,0,0,0)', 0); text('REC', -228, -482, 32, '#FFF9EC', { font: 'Body', weight: 800, lw: 6 });
    L('M-330,-420 v-60 h60 M330,-420 v-60 h-60 M-330,330 v60 h60 M330,330 v60 h-60', 7, 'rgba(255,249,236,.8)');
  });
};

// 05 | "That's it. That's the whole video."   one little screen, it ends, it loops. The ghost shrugs.
SH.s05 = (t, d) => {
  const h = SH._, it = h.c('s05', 'it', .22 * d), wh = h.c('s05', 'whole', .6 * d);
  fillBg(C.paper); for (let i = 0; i < 9; i++) L(`M-10,${170 + i * 118} H1100`, 5, C.creamDD); dots(0, 0, W, 1200, 28, C.creamD, (u, v) => Math.abs(u - .5) * 1.6 - .3);
  R(-20, 1330, 1120, 700, 0, C.brown, 10); dots(0, 1330, W, 600, 28, C.brownD, (u, v) => v * 1.1); L('M-10,1366 H1100', 6, C.brownD);
  // stand
  L('M640,1040 L560,1330 M640,1040 L720,1330 M640,1040 V1330', 22); L('M640,1040 L560,1330 M640,1040 L720,1330 M640,1040 V1330', 9, C.grey);
  const loop = t > it, tt = loop ? t - it : t;
  phone(640, 640 + bump(t, it, .3) * -20, 420, 700, 2, () => {
    h.clip_(420, 700, tt + 1.4, 0, {});
    const p = loop ? clamp(tt / 1.6) : clamp(.82 + t / it * .18);
    R(-190, 318, 380, 12, 6, 'rgba(255,249,236,.5)', 0); R(-190, 318, 380 * p, 12, 6, C.red, 0); E(-190 + 380 * p, 324, 14, 14, C.red, 4, '#FFF9EC');
    if (loop && t < it + .7) { const k = h.pop(t, it, .25, 2.4); ctx.save(); ctx.globalAlpha = 1 - clamp((t - it - .45) / .25); ctx.fillStyle = 'rgba(5,5,5,.45)'; ctx.fillRect(-220, -360, 440, 720);
      at(0, 0, k, (t - it) * -300, () => { L('M-70,-20 A80,80 0 1 1 -40,60', 26, '#FFF9EC'); P('M-104,-40 L-40,-36 L-76,16Z', '#FFF9EC', 0); }); ctx.restore(); }
  });
  if (t > wh - .05) { const k = h.pop(t, wh - .05, .3, 2.4); at(870, 300, k, 10, () => { star(0, 0, 120, C.yellow, 9, 12, .62, t * .4); text("THAT'S", 0, -18, 38, C.ink); text('IT', 0, 26, 44, C.ink); }); }
  mascot('shrug', 236, 1690, 1, 0);
};

// 06 | "And it goes everywhere."   copies of the clip pop up on phones all over the frame
SH.s06 = (t, d) => {
  const h = SH._, ev = h.c('s06', 'every', .4 * d);
  fillBg(C.red); h.rays(540, 860, C.redD, 22, t * -.25); dots(0, 0, W, H, 30, C.redDD, (u, v) => Math.hypot(u - .5, v - .45) * 1.6 - .25);
  const spots = [[540, 680, 380, 0, 0, 0], [180, 360, 210, -10, 1, .12], [900, 330, 220, 9, 2, .2], [150, 960, 200, 8, 3, .3], [930, 920, 210, -7, 1, .36], [330, 1500, 220, -6, 2, .44], [770, 1540, 230, 7, 3, .5],
    [540, 270, 150, 4, 2, .6], [70, 1320, 170, 12, 0, .64], [1010, 1310, 170, -12, 3, .68], [540, 1800, 190, -3, 1, .72], [330, 640, 140, 14, 1, .76], [780, 1150, 150, -14, 0, .8], [180, 1760, 150, 6, 2, .84], [920, 1760, 150, -6, 0, .88]];
  spots.forEach(([x, y, w, r, k, a], i) => { const t0 = a < .5 ? a : ev + (a - .58) * 1.2; if (t < t0) return; const s = h.pop(t, t0, .24, 2.6);
    at(x + sin(t * 2 + i) * 6, y + sin(t * 2.6 + i) * 8, s, r + sin(t * 3 + i) * 2, () => { h.shadow(14, w * .9 + 20, w * .45, 16, .3); phone(0, 0, w, w * 1.72, 0, () => h.clip_(w, w * 1.72, t + i * .37, k, { rec: false })); }); });
};

// 07 | "In one week, that old song gets more than eight million streams in the US."
SH.s07 = (t, d) => {
  const h = SH._, wk = h.c('s07', 'week', .1 * d), old = h.c('s07', 'old', .25 * d), ei = h.c('s07', 'eight', .48 * d), st = h.c('s07', 'streams', .62 * d), us = h.c('s07', 'us', .85 * d);
  fillBg(C.navy); dots(0, 0, W, H, 30, C.night, (u, v) => .9 - v * .8);
  // one week, day by day
  const days = 'MTWTFSS';
  at(540, 400, 1, 0, () => { text('ONE WEEK', 0, -96, 46, '#FFF9EC', { sp: 8 });
    for (let i = 0; i < 7; i++) { const a = wk + .05 + i * .22, on = t > a, k = on ? 1 + bump(t, a, .22) * .14 : 1; at(-372 + i * 124, 0, k, 0, () => { R(-54, -54, 108, 108, 14, on ? C.yellow : C.night, 8, C.ink); text(days[i], 0, 4, 54, on ? C.ink : C.grey); if (on) L('M-26,30 l14,14 l30,-36', 9, C.redD); }); } });
  // the counter
  const v = t < ei ? 0 : 8e6 * eOut((t - ei) / Math.max(.4, st - ei + .25)), more = t > st + .2;
  at(540, 690, 1 + bump(t, st + .2, .25) * .06, 0, () => { R(-440, -104, 880, 208, 26, C.ink, 10, C.ink); R(-422, -86, 844, 172, 18, '#1B1714', 0);
    text(Math.round(v).toLocaleString('en-US') + (more ? '+' : ''), 0, 8, 128, C.yellow, { font: 'Cap' }); });
  at(540, 860, 1, -1.5, () => { R(-250, -42, 500, 84, 10, C.red, 8); text('US STREAMS', 0, 4, 50, '#FFF9EC', { sp: 4 }); });
  // the record player: dusty until "old", then it spins
  const spin = t > old, sp = spin ? (t - old) * 5.4 : 0;
  at(540, 1480, 1, 0, () => {
    R(-470, -250, 940, 470, 30, C.brown, 11); clip(R(-470, -250, 940, 470, 30, null, 0), () => dots(-470, -250, 940, 470, 26, C.brownD, (u, v) => v * 1.1 - .2));
    R(-450, -232, 900, 360, 20, C.brownD, 7);
    E(-90, -50, 330, 160, C.ink, 9); for (let r = 300; r > 120; r -= 30) E(-90, -50, r, r * .485, null, 3, '#2E2A26');
    at(-90, -50, [1, .485], 0, () => { ctx.save(); ctx.rotate(sp); ctx.strokeStyle = 'rgba(255,249,236,.35)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 250, -.5, .4); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 190, 2.6, 3.3); ctx.stroke(); ctx.restore(); });
    E(-90, -50, 96, 46, C.red, 7); E(-90, -50, 10, 6, C.ink, 0);
    L('M330,-180 L290,40 L120,-30', 22); L('M330,-180 L290,40 L120,-30', 9, C.grey); E(330, -180, 40, 40, C.grey, 8); R(92, -52, 56, 40, 8, C.ink, 0);
    for (let i = 0; i < 3; i++) E(-300 + i * 80, 170, 22, 22, C.yellow, 6);
    if (!spin || t < old + .7) { const u = clamp((t - old) / .7); ctx.save(); ctx.globalAlpha = 1 - u; for (let i = 0; i < 26; i++) E(-90 + (rnd(i) - .5) * 560 + u * 500 * (rnd(i + 2) - .3), -50 + (rnd(i + 9) - .5) * 260 - u * 300 * rnd(i + 5), 9 + rnd(i) * 8, 9 + rnd(i) * 8, '#BFB2A0', 0); ctx.restore();
      if (!spin) { L('M-460,-240 q60,40 40,130 M-460,-240 q90,10 140,60 M-460,-240 l90,70', 4, 'rgba(255,249,236,.7)'); L('M-420,-160 q40,-40 60,-60 M-350,-120 q14,-50 24,-80', 3, 'rgba(255,249,236,.6)'); } }
    if (spin && t < old + .8) { const u = (t - old) / .8; for (let i = 0; i < 4; i++) at(-90 + (i - 1.5) * 160 * (1 + u), -120 - u * 240, (.5 + u) * (1 - u * .8), 0, () => E(0, 0, 80, 56, '#D9CCB8', 6)); }
  });
  if (spin) for (let i = 0; i < 7; i++) { const a = old + .2 + i * .35; if (t < a) continue; const u = (t - a) * .6; h.note(300 + rnd(i) * 360 + sin(t * 3 + i) * 30, 1290 - Math.min(u * 300, 170), .8 * h.pop(t, a, .2), sin(t * 4 + i) * 10, [C.yellow, '#FFF9EC', C.sky][i % 3]); }
};

// 08 | "Now the brand shows up. And they don't send a coupon."
SH.s08 = (t, d) => {
  const h = SH._, br = h.c('s08', 'brand', .14 * d), sn = h.c('s08', 'send', .72 * d), dn = h.c('s08', 'dont', .63 * d), cp = h.c('s08', 'coupon', .82 * d);
  fillBg(C.yellow); for (let y = 150; y < 1100; y += 64) { L(`M-10,${y} H1100`, 6, C.yellowD); }
  dots(0, 0, W, 1100, 28, C.yellowD, (u, v) => Math.abs(u - .5) * 1.8 - .4);
  // porch lamp
  at(150, 470, 1, 0, () => { R(-14, -40, 28, 60, 6, C.ink, 0); P('M-50,20 h100 l-20,120 h-60z', '#FFF3A8', 8); R(-60, 130, 120, 24, 8, C.ink, 0); });
  // the door, knocked on "brand"
  const kn = wobble(t, br, 40, 7) * 7 + wobble(t, br + .22, 40, 7) * 7;
  R(310, 250, 460, 800, 10, C.brown, 12);
  at(540 + kn, 650, 1, 0, () => { R(-200, -380, 400, 780, 10, C.red, 10); clip(R(-200, -380, 400, 780, 10, null, 0), () => dots(-200, -380, 400, 780, 22, C.redD, (u, v) => u * 1.1 - .3));
    R(-150, -320, 300, 260, 8, null, 7); R(-150, -20, 300, 340, 8, null, 7); E(0, -230, 22, 22, '#E6F6FF', 6); E(140, 40, 22, 22, C.yellow, 7); R(-70, 130, 140, 30, 6, C.yellowD, 6); });
  if (t > br - .03 && t < br + .7) { ctx.save(); ctx.globalAlpha = 1 - clamp((t - br - .5) / .2); for (const [q, a] of [[-1, 0], [1, .22]]) { const k = h.pop(t, br + a, .16, 3); at(540 + q * 330, 380 + a * 300, k, q * 8, () => { for (let i = -1; i <= 1; i++) L(`M${-q * 60},${i * 50} l${-q * 60},${i * 20}`, 12); text('KNOCK', q * 10, 0, 62, C.ink, { lw: 14, stroke: '#FFF9EC' }); }); } ctx.restore(); }
  // porch floor + mat
  ctx.fillStyle = C.brown; ctx.fillRect(0, 1050, W, 900); for (let y = 1090; y < 1960; y += 90) L(`M-10,${y} H1100`, 6, C.brownD); L('M-10,1050 H1100', 10);
  P('M300,1060 L780,1060 L840,1300 L240,1300Z', C.redD, 9); for (let i = 0; i < 6; i++) L(`M${330 + i * 85},1070 L${290 + i * 100},1290`, 6, C.redDD);
  // the coupon slides out under the door, then gets a big NO
  if (t > dn - .1) { const u = eOut((t - dn + .1) / .4); at(540, lerp(1040, 1480, u), lerp(.4, 1, u), lerp(0, -8, u), () => { h.shadow(10, 130, 330, 20, .3);
    P('M-330,-150 H330 V150 H-330Z', '#FFF9EC', 9); ctx.setLineDash([22, 14]); R(-300, -120, 600, 240, 10, null, 6, C.grey); ctx.setLineDash([]);
    text('COUPON', 0, 6, 120, C.ink); scissors(-300, -150, .32, -90, 18, C.red); }); }
  h.redX(540, 1480, 1, (t - cp - .1));
};

// 09 | "They send a truck."   it skids in; he drops his jaw
SH.s09 = (t, d) => {
  const h = SH._, tr = h.c('s09', 'truck', .35 * d), arr = tr - .06, u = eOut(clamp(t / arr)), stop = t > arr;
  fillBg(C.skyL); dots(0, 0, W, 900, 30, C.sky, (u_, v) => .9 - v);
  // his house, left, him in the doorway
  R(-40, 300, 520, 640, 0, C.yellow, 10); for (let y = 340; y < 940; y += 56) L(`M-40,${y} H480`, 5, C.yellowD); P('M-60,320 L220,140 L520,320Z', C.redD, 10);
  R(150, 520, 220, 420, 8, C.red, 9); R(160, 530, 200, 400, 6, C.ink, 0);
  h.nate({ x: 262, y: 680, s: .5, legs: true, look: [.9, .2], mouth: stop ? 'yell' : 'flat', wide: stop ? 1.35 : 1, brow: stop ? 1.6 : .2, tilt: stop ? -6 : 0, armL: stop ? [-150, -120, 60, 'open'] : [-142, 260, 20, 'none'], armR: stop ? [150, -120, 60, 'open'] : [142, 260, 20, 'none'] });
  R(-40, 930, 1120, 30, 0, C.creamDD, 8); ctx.fillStyle = C.grey; ctx.fillRect(0, 960, W, 1000); L('M-10,960 H1100', 10); dots(0, 960, W, 1000, 28, C.ink, (u_, v) => v * .8 - .2, .5);
  for (let i = 0; i < 4; i++) P(`M${-60 + i * 330},1560 h210 l-40,46 h-210z`, '#FFF9EC', 0);
  // the truck
  const x = lerp(1700, 600, u), tilt = stop ? -wobble(t, arr, 18, 6) * 3 : 1.5;
  if (!stop || t < arr + .3) for (let i = 0; i < 6; i++) L(`M${x + 480 + i * 40},${820 + i * 70} h${200 + rnd(i) * 260}`, 12, '#FFF9EC');
  h.dust(x + 420, 1300, 1, clamp((t - arr + .3) / 1.0)); h.dust(x - 320, 1300, .8, clamp((t - arr) / .9));
  h.truck(x, 1300, .92, { r: tilt, spin: stop ? 0 : -t * 30, front: () => { if (stop && t < arr + .6) { const k = h.pop(t, arr, .2, 3); at(-520, -420, k, -10, () => { star(0, 0, 170, C.yellow, 9, 10, .55); text('SKRRT', 0, 6, 64, C.ink); }); } } });
};

// 10 | "Brand new, with the back full of juice."
SH.s10 = (t, d) => {
  const h = SH._, nw = h.c('s10', 'new', .1 * d), bk = h.c('s10', 'back', .43 * d), fu = h.c('s10', 'full', .53 * d), ju = h.c('s10', 'juice', .64 * d);
  fillBg(C.yellow); h.rays(540, 640, C.yellowD, 22, t * .1);
  ctx.fillStyle = C.grey; ctx.fillRect(0, 1180, W, 900); L('M-10,1180 H1100', 10); dots(0, 1180, W, 760, 28, C.ink, (u, v) => v * .8 - .1, .5);
  const pan = ease((t - bk + .45) / .6), x = lerp(960, 250, pan), s = 1.45;
  h.truck(x, 1240, s, { cargo: () => h.cargo(15, t, bk - .15, .06), front: () => {
    const k = h.pop(t, nw - .05, .3, 2.6); if (t > nw - .05) at(-330, -220, k, -6 + sin(t * 4) * 3, () => { for (const q of [-1, 1]) P(`M0,0 C${q * 60},-90 ${q * 150},-60 ${q * 120},10 C${q * 90},50 ${q * 40},20 0,0Z`, C.red, 8); P('M-10,0 L-60,120 L-30,110 L-20,140 Z', C.red, 7); P('M10,0 L60,120 L30,110 L20,140 Z', C.red, 7); E(0, 0, 30, 26, C.redD, 8);
      L('M20,10 L70,150', 5); at(80, 190, 1, 12, () => { R(-60, -36, 120, 72, 10, '#FFF9EC', 7); E(-40, 0, 8, 8, C.ink, 0); text('NEW', 10, 4, 40, C.ink); }); });
  } });
  if (t > nw) for (let i = 0; i < 4; i++) h.sparkle(x - 520 + i * 70 * s, 620 + (i % 2) * 90, 40, t, i);
  if (t > ju) for (let i = 0; i < 5; i++) h.sparkle(x + 180 + i * 110, 700 - (i % 2) * 120, 46, t, i + 2);
};

// 11 | "So why a truck?"   the detective, a question mark, a toy truck driving round it
SH.s11 = (t, d) => {
  const h = SH._, wy = h.c('s11', 'why', .17 * d), tk = h.c('s11', 'truck', .5 * d);
  h.cam(540, 900, 1 + .04 * t / d, () => {
    fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .45) * 1.6) * 1.05);
    for (let i = 0; i < 5; i++) { const x = 90 + i * 225, len = 180 + rnd(i) * 260; at(x, -10, 1, sin(t * 1.6 + i) * 4, () => { L(`M0,0 V${len}`, 5, C.creamDD); h.bottle(0, len + 150, .7, 0); }); }
    E(540, 900, 480, 480, C.yellow, 12); clip(new Path2D('M60,900 a480,480 0 1 0 960,0 a480,480 0 1 0 -960,0'), () => dots(40, 700, 1000, 700, 28, C.yellowD, (u, v) => v * 1.25 - .2));
    mascot('why', 430, 1590, 1, 0, { shadow: false });
    if (t > wy - .05) { const k = h.pop(t, wy - .05, .3, 2.4); at(800, 500, k, 8 + sin(t * 3) * 3, () => {
      const q = 'M-110,-90 C-110,-230 130,-230 130,-80 C130,10 20,20 20,100 L20,140';
      L(q, 96); L(q, 62, '#FFF9EC'); E(20, 250, 46, 46, '#FFF9EC', 12);
      if (t > tk - .25) { const p = new Path2D(q), u = clamp((t - tk + .25) / .9), pts = [[-110, -90], [-110, -230], [130, -230], [130, -80]]; const bz = (a, b, c, e, v) => (1 - v) ** 3 * a + 3 * (1 - v) ** 2 * v * b + 3 * (1 - v) * v * v * c + v ** 3 * e;
        const px = bz(-110, -110, 130, 130, u), py = bz(-90, -230, -230, -80, u), px2 = bz(-110, -110, 130, 130, u + .02), py2 = bz(-90, -230, -230, -80, u + .02); at(px, py - 30, .2, Math.atan2(py2 - py, px2 - px) * 180 / Math.PI + 180, () => h.truck(0, 0, 1, { spin: t * 20 })); } }); }
  });
};

// 12 | "Because a thank-you that big is another video."   the card grows; pull back: it was all inside a phone
SH.s12 = (t, d) => {
  const h = SH._, th = h.c('s12', 'thanks', .18 * d), bg = h.c('s12', 'big', .42 * d), vd = h.c('s12', 'video', .72 * d), e = eOut((t - vd + .12) / .45);
  const inner = () => {
    fillBg(C.sky); dots(0, 0, W, 1000, 30, C.skyL, (u, v) => v * 1.2 - .15); h.cloud(800, 300, .8);
    ctx.fillStyle = C.grey; ctx.fillRect(0, 1040, W, 900); L('M-10,1040 H1100', 10);
    h.truck(600, 1180, 1.02, {});
    const k = t > th - .05 ? h.pop(t, th - .05, .3, 2.2) * lerp(1, 1.45, outBack(clamp((t - bg) / .35), 2)) : 0;
    if (k > 0) at(380, 1060, k, -6 + sin(t * 2) * 1.5, () => { R(-240, -560, 480, 560, 16, '#FFF9EC', 11); R(-210, -530, 420, 500, 10, null, 5, C.red);
      text('THANK', 0, -400, 96, C.red); text('YOU', 0, -290, 110, C.red); P('M0,-110 C-80,-170 -110,-230 -60,-250 C-30,-262 -6,-236 0,-214 C6,-236 30,-262 60,-250 C110,-230 80,-170 0,-110Z', C.red, 8); });
  };
  if (e <= .001) { inner(); return; }
  fillBg(C.navy); dots(0, 0, W, H, 30, C.night, (u, v) => Math.hypot(u - .5, v - .45) * 1.5 - .1);
  const k = lerp(1, .56, e), cx = 540, cy = 700;
  at(cx, cy, k, lerp(0, -3, e), () => { ctx.translate(-540, -960);
    const p = new Path2D(); p.roundRect(-20, 120, 1120, 1680, 90); ctx.save(); ctx.clip(p); inner(); ctx.restore();
    paint(p, null, 70, C.ink); R(-20, 120, 1120, 1680, 90, null, 10, '#5B5349');
    E(80, 230, 22, 22, (t * 1.4) % 1 < .6 ? C.red : C.redDD, 0); text('REC', 160, 232, 48, '#FFF9EC', { font: 'Body', weight: 800, lw: 10 });
    const pk = h.pop(t, vd + .2, .3, 2.6); at(540, 960, pk, 0, () => { E(0, 0, 150, 150, 'rgba(254,242,225,.92)', 12); P('M-46,-80 L90,0 L-46,80Z', C.ink, 6); });
  });
  // the crew filming it
  if (e > .3) { const k = h.pop(t, vd + .05, .3, 2); at(900, 1560, k, 0, () => { L('M0,0 L-90,300 M0,0 L10,320 M0,0 L110,300', 22); L('M0,0 L-90,300 M0,0 L10,320 M0,0 L110,300', 9, C.grey); R(-120, -110, 240, 150, 20, C.yellow, 9); E(-150, -36, 54, 54, C.ink, 9); E(-150, -36, 30, 30, C.skyD, 6); E(80, -76, 14, 14, C.red, 5); }); }
};

// 13 | "The first one was his."
SH.s13 = (t, d) => {
  const h = SH._, fi = h.c('s13', 'first', .3 * d), hs = h.c('s13', 'his', .6 * d);
  fillBg(C.cream); dots(0, 0, W, H, 28, C.creamD, (u, v) => .9 - Math.hypot(u - .4, v - .4) * 1.4);
  for (let i = 0; i < 14; i++) L(`M${-200 + i * 110},-20 L${200 + i * 110},1980`, 3, 'rgba(217,185,138,.5)');
  // where the second one will go: an empty dashed slot
  at(880, 1360, 1, 6, () => { ctx.setLineDash([30, 18]); R(-150, -260, 300, 520, 40, null, 9, C.creamDD); ctx.setLineDash([]); text('?', 0, 10, 150, C.creamDD); });
  const sw = sin(t * 2) * 1.2;
  phone(470, 700, 480, 820, -3 + sw, () => h.clip_(480, 820, t + 3, 1, {}));
  h.phoneTab(430, 250, 'VIDEO 1', clamp((t - fi + .05) / .3), -6);
  h.stamp(640, 1010, 'HIS', -12, t - hs + .02, C.red, 120);
};

// 14 | "The second one has a hero, and the hero is a juice company."
SH.s14 = (t, d) => {
  const h = SH._, sc = h.c('s14', 'second', .06 * d), he = h.c('s14', 'hero', .24 * d), h2 = h.c('s14', 'hero2', .5 * d), ju = h.c('s14', 'juice', .7 * d), lit = t > h2 - .05;
  fillBg(C.red); h.rays(540, 700, C.redD, 24, t * .18); dots(0, 0, W, H, 30, C.redDD, (u, v) => Math.hypot(u - .5, v - .4) * 1.5 - .2);
  h.cam(540, 700, 1 + .07 * ease(t / d), () => {
    phone(540, 700, 640, 960, 2, () => {
      ctx.fillStyle = lit ? C.skyD : C.night; ctx.fillRect(-340, -500, 680, 1000); dots(-340, -500, 680, 1000, 24, lit ? C.sky : C.navy, (u, v) => 1 - v);
      ctx.fillStyle = C.grey; ctx.fillRect(-340, 300, 680, 300); L('M-340,300 H340', 7);
      h.truck(40, 380, .62, { tint: lit ? null : 'rgba(11,33,56,.55)' });
      // spotlight
      if (t > he - .1) { ctx.save(); ctx.globalAlpha = (lit ? .5 : .32) * clamp((t - he + .1) / .2); P('M60,-520 H180 L330,130 H-80Z', '#FFF3A8', 0); ctx.restore(); }
      // him, off to the side, applauding
      const cl = lit ? Math.abs(sin(t * 12)) : 0;
      h.nate({ x: -230, y: 140, s: .36, legs: true, look: [.9, -.3], mouth: lit ? 'open' : 'flat', brow: lit ? 1 : 0, armL: lit ? [-40 + cl * -40, 120, 40, 'mitt'] : [-142, 260, 20, 'none'], armR: lit ? [40 + cl * 40, 120, 40, 'mitt'] : [142, 260, 20, 'none'] });
      // the hero: a silhouette first, then the light comes on
      if (t > he - .05) { const k = h.pop(t, he - .05, .3, 2), fl = sin(t * 9) * 10, flex = lit ? clamp((t - h2) / .25) : 0, hop = t > ju ? bump(t, ju, .35) * 50 + bump(t, ju + .5, .35) * 30 : 0;
        at(120, 60 - hop, k * 1.12, 0, () => {
          P(`M-56,-70 C-130,0 -150,120 ${-170 + fl},230 L${150 + fl},230 C130,120 110,0 56,-70Z`, lit ? C.red : C.ink, 8);
          for (const q of [-1, 1]) { const ex = q * 120, ey = lerp(40, -130, flex); limb(q * 50, -10, q * 110, lerp(20, 30, flex), ex, ey, 34, lit ? '#E9F4FA' : C.ink, 7); E(ex, ey, 28, 28, lit ? '#FFF9EC' : C.ink, 7); }
          if (lit) h.bottle(0, 0, 1, 0, { face: () => { P('M-54,-60 C-30,-78 30,-78 54,-60 L52,-34 C30,-46 -30,-46 -52,-34Z', C.ink, 0); E(-22, -52, 11, 8, '#FFF9EC', 0); E(22, -52, 11, 8, '#FFF9EC', 0); } });
          else P('M-50,118 Q-56,132 -40,134 H40 Q56,132 50,118 L52,-28 Q52,-62 24,-82 L22,-116 H-22 L-24,-82 Q-52,-62 -52,-28Z', C.ink, 0);
          if (lit) { const st = h.pop(t, ju - .05, .25, 2.6); if (t > ju - .05) at(0, 190, st, 0, () => { star(0, 0, 70, C.yellow, 7, 5, .45); }); }
        });
        if (lit) for (let i = 0; i < 5; i++) h.sparkle(-200 + i * 110 + 120, -300 + (i % 2) * 70, 30, t, i);
      }
    });
    h.phoneTab(540, 230, 'VIDEO 2', clamp((t - sc + .05) / .3), 3);
  });
};

// 15 | "Even their CEO joined in."   a man in a suit, wobbling down the office on a skateboard
SH.s15 = (t, d) => {
  const h = SH._, ce = h.c('s15', 'ceo', .3 * d), jo = h.c('s15', 'joined', .45 * d), scroll = t * 520;
  fillBg(C.skyL); dots(0, 0, W, 1100, 28, C.sky, (u, v) => .75 - v * .8);
  for (let i = -1; i < 4; i++) { const x = ((i * 480 - scroll) % 1440 + 1440) % 1440 - 300;
    at(x, 520, 1, 0, () => { R(-170, -220, 340, 360, 10, C.navy, 10); clip(R(-170, -220, 340, 360, 10, null, 0), () => { for (let j = 0; j < 5; j++) R(-150 + j * 70, -80 - rnd(j + i * 7) * 140, 54, 300, 0, C.skyD, 5); }); L('M0,-220 V140 M-170,-40 H170', 9);
      if (i === 1) { R(250, -160, 70, 300, 30, C.brown, 8); } }); }
  // CEO door sign drifts past on "CEO"
  if (t > ce - .2) { const x = 1250 - (t - ce + .2) * 520 * 1.1; at(x, 330, 1, -2, () => { R(-120, -46, 240, 92, 10, C.yellow, 8); text('CEO', 0, 4, 64, C.ink, { sp: 6 }); }); }
  ctx.fillStyle = C.brown; ctx.fillRect(0, 900, W, 1100); for (let i = 0; i < 12; i++) { const x = ((i * 130 - scroll * 1.3) % 1560 + 1560) % 1560 - 200; L(`M${x},900 L${x - 300},1960`, 6, C.brownD); } L('M-10,900 H1100', 10);
  for (let i = 0; i < 3; i++) { const x = ((i * 600 - scroll * 1.1 + 200) % 1800 + 1800) % 1800 - 300; at(x, 900, 1, 0, () => { R(-60, -150, 120, 150, 14, C.red, 8); for (const q of [-1, 0, 1]) P(`M${q * 30},-150 C${q * 60},-260 ${q * 20},-300 ${q * 10},-320`, null, 22, C.ink); }); }
  // the man: our own generic exec, grey hair, glasses, tie flapping
  const wob = sin(t * 7) * 9 + wobble(t, jo, 14, 3) * 16, b = sin(t * 11) * 4, s = .82, feet = 1240 + b;
  for (let i = 0; i < 4; i++) L(`M${80 - i * 20},${700 + i * 110} h${-140 - rnd(i) * 120}`, 9, '#FFF9EC');
  h.shadow(540, feet + 70, 240, 22, .35);
  at(540, feet, 1, wob * .4, () => {
    person({ x: 0, y: -518 * s, s, legs: true, skin: C.skin[3], hair: 'side', hairCol: '#BDB6AE', top: '#2A4A6E', topD: C.night, pants: C.navy, shoes: C.ink, mouth: t > jo ? 'open' : 'o', wide: 1.25, brow: 1.3, look: [-.3, -.2], tilt: -wob * .6,
      print: () => { P('M-46,-10 L0,170 L46,-10Z', '#FFF9EC', 6); at(0, 24, 1, 30 + sin(t * 16) * 14, () => P('M-14,0 h28 l-6,22 l14,92 l-22,26 l-22,-26 l14,-92z', C.red, 6)); L('M-60,-8 L-4,176 V300 M60,-8 L4,176', 7); },
      headgear: () => { for (const q of [-1, 1]) E(q * 42, -122, 36, 30, null, 7); L('M-6,-124 H6', 6); },
      armL: [-260, -60 + sin(t * 9) * 60, 30, 'open'], armR: [250, -120 - sin(t * 9) * 50, 40, 'none'],
      held: q => { if (q === 'front') { h.bottle(262, -180 - sin(t * 9) * 50, .7, 20 + sin(t * 9) * 10); hand(256, -130 - sin(t * 9) * 50, C.skin[3], 10, 1); } } });
    h.board(0, 22 * s, s, 0, t * 900);
  });
};

// 16 | "You can't plan the first video."   the plan tears off the board
SH.s16 = (t, d) => {
  const h = SH._, ca = h.c('s16', 'cant', .1 * d), off = t > ca;
  fillBg(C.brown); dots(0, 0, W, H, 16, C.brownD, (u, v) => .25 + rnd(Math.floor(u * 60) + Math.floor(v * 100) * 61) * .5);
  R(40, 170, 1000, 1150, 16, null, 30, C.brownD);
  // the sticky note left behind
  at(540, 650, 1, 4, () => { R(-180, -170, 360, 340, 6, C.yellow, 8); text('???', 0, 10, 130, C.ink); });
  // the plan
  const u = off ? (t - ca) : 0, fx = 540 + u * 260 + sin(u * 7) * 60 * u, fy = 640 + u * u * 1100 - u * 120, fr = 4 + u * 160 + sin(u * 9) * 20;
  at(fx, fy, 1 - u * .15, fr, () => { h.shadow(12, 30, 0, 0, 0); R(-300, -380, 600, 760, 6, '#FFF9EC', 9); text('THE PLAN', 0, -300, 64, C.ink, { sp: 4 }); L('M-240,-250 H240', 6);
    text('VIDEO 1', -230, -180, 50, C.redD, { align: 'left' }); for (let i = 0; i < 4; i++) { R(-240, -90 + i * 100, 50, 50, 6, null, 6); R(-170, -76 + i * 100, 280 - rnd(i) * 120, 20, 10, C.creamDD, 0); } if (off) P('M-300,-380 l60,40 l-40,30 l50,40 l-70,30Z', C.brown, 0); });
  for (const [x, y] of [[262, 282], [818, 282], [262, 1000], [818, 1000]]) { E(x, y, 22, 22, C.red, 7); E(x - 6, y - 6, 6, 6, '#FFF9EC', 0); if (off) P(`M${x - 18},${y + 18} l30,6 l-14,24z`, '#FFF9EC', 5); }
  if (off && t < ca + .4) { const k = h.pop(t, ca, .18, 3); at(830, 300, k, 10, () => { star(0, 0, 120, C.yellow, 8, 10, .55); text('RRIP', 0, 5, 54, C.ink); }); }
  R(-20, 1330, 1120, 700, 0, C.brownD, 10); dots(0, 1330, W, 600, 26, C.ink, (u, v) => v - .2, .5);
  mascot('plan', 220, 1700, 1, 0);
};

// 17 | "But you can be very, very fast with the second."
SH.s17 = (t, d) => {
  const h = SH._, v1 = h.c('s17', 'v1', .19 * d), v2 = h.c('s17', 'v2', .38 * d), fa = h.c('s17', 'fast', .54 * d), se = h.c('s17', 'second', .78 * d);
  fillBg(C.red); dots(0, 0, W, H, 30, C.redD, (u, v) => .9 - Math.hypot(u - .5, v - .35) * 1.2);
  const rate = t < v1 ? 1.2 : t < v2 ? 4 : t < fa ? 9 : 16;
  if (t > v1) h.speed(-200, 100, 1300, 10 + (t > v2 ? 8 : 0), t, 'rgba(255,249,236,.5)', 8);
  // stopwatch
  const ang = t * rate + (t > v1 ? (t - v1) * 3 : 0) + (t > v2 ? (t - v2) * 6 : 0) + (t > fa ? (t - fa) * 9 : 0), sh = t > v2 ? sin(t * 60) * (t > fa ? 6 : 3) : 0;
  at(540 + sh, 640, 1 + bump(t, v1, .2) * .05 + bump(t, v2, .2) * .07, sh * .3, () => {
    R(-50, -330, 100, 60, 12, C.grey, 9); R(-70, -360, 140, 40, 14, C.ink, 0); at(200, -230, 1, 40, () => R(-30, -60 + (bump(t, v1, .15) + bump(t, v2, .15)) * 22, 60, 60, 10, C.red, 8));
    E(0, 0, 290, 290, '#FFF9EC', 14); E(0, 0, 250, 250, null, 5, C.creamDD); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; L(`M${cos(a) * 210},${sin(a) * 210} L${cos(a) * 240},${sin(a) * 240}`, i % 3 ? 6 : 12); }
    if (t > v2) { ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 200, ang - Math.PI / 2 - .9, ang - Math.PI / 2); ctx.fill(); ctx.restore(); }
    at(0, 0, 1, ang * 180 / Math.PI, () => { L('M0,30 V-210', 16, C.red); }); E(0, 0, 26, 26, C.ink, 0);
  });
  if (t > v1 - .03 && t < v2) { const k = h.pop(t, v1 - .03, .2, 3); at(240, 300, k, -10, () => text('VERY', 0, 0, 80, C.yellow, { lw: 18 })); }
  if (t > v2 - .03 && t < fa) { const k = h.pop(t, v2 - .03, .2, 3); at(840, 330, k, 10, () => text('VERY', 0, 0, 96, C.yellow, { lw: 20 })); }
  // the truck blasts through on "fast"; on "second" the flag says what it carries
  ctx.fillStyle = C.grey; ctx.fillRect(0, 1250, W, 800); L('M-10,1250 H1100', 10); for (let i = 0; i < 5; i++) P(`M${((i * 300 - t * (t > fa ? 2400 : 400)) % 1500 + 1500) % 1500 - 200},1560 h180 l-30,40 h-180z`, '#FFF9EC', 0);
  const u = clamp((t - fa + .15) / .5), x = t < fa - .15 ? 2000 : t < se ? lerp(1700, -900, eIn(u) * .3 + u * .7) : lerp(1800, 600, eOut((t - se + .05) / .4));
  if (t > fa - .15) { if (t < se + .2) for (let i = 0; i < 7; i++) L(`M${x + 520 + i * 30},${1080 + i * 50} h${300 + rnd(i) * 300}`, 14, '#FFF9EC');
    h.truck(x, 1560, .78, { spin: -t * 40, r: t > se ? -wobble(t, se + .35, 16, 6) * 3 : 0, cargo: () => { L('M300,-196 V-560', 12); at(300, -560, 1, 0, () => { const f = sin(t * 18) * 14; P(`M0,0 L330,${20 + f} L320,${160 + f} L0,150Z`, C.yellow, 9); text('VIDEO 2', 160, 80 + f, 64, C.ink); }); h.cargo(9, t, 0, 0); } }); }
};

// 18 | "He got a truck."   whispered: sunset, he sits on the tailgate with his juice
SH.s18 = (t, d) => {
  const h = SH._;
  h.cam(620, 900, 1.04 - .04 * t / d, () => {
    fillBg(C.yellow); dots(0, 0, W, 1000, 30, C.yellowD, (u, v) => v * 1.3 - .2);
    E(380, 860, 260, 260, '#FFF3A8', 0); E(380, 860, 200, 200, '#FFF9EC', 0);
    P('M-20,880 L160,760 L300,840 L520,720 L760,850 L960,760 L1100,830 V1000 H-20Z', C.redD, 9); P('M-20,940 C200,900 500,960 800,910 C950,890 1040,900 1100,910 V1000 H-20Z', C.redDD, 0);
    ctx.fillStyle = C.brown; ctx.fillRect(0, 960, W, 1100); L('M-10,960 H1100', 10); dots(0, 960, W, 1000, 26, C.brownD, (u, v) => v - .2);
    h.truck(330, 1300, 1.05, { tailgateDown: true, col: C.sky, colD: C.skyD, cargo: () => h.cargo(12, 9, 0, 0) });
    h.board(980, 1300, .9, -70, 0);
    // him on the tailgate (truck coords: tailgate at x 446..606, y -176), legs dangling
    at(330, 1300, 1.05, 0, () => { ctx.translate(0, -62); const sx = 540, sy = -400, s = .5;
      at(sx, sy, s, 0, () => { for (const q of [-1, 1]) { limb(q * 46, 250, q * 80 + 60, 300, q * 60 + 70, 470 + sin(t * 3 + q) * 12, 52, C.navy, 8); P(`M${q * 60 + 40},470 q-2,44 4,46 l70,0 q10,-34 -26,-38 l-8,-14z`, '#FFF9EC', 8); } });
      h.nate({ x: sx, y: sy, s, legs: false, look: [-.5, -.1], lid: .35, mouth: 'smile', tilt: -4 + sin(t * 1.5), blink: h.blinkAt(t, .7),
        armL: [-110, 230, 40, 'mitt'], armR: [70, -26, 50, 'none'], held: q => { if (q === 'front') { h.bottle(108, 30, .78, -54, { level: .4 }); hand(112, 52, C.skin[1], 10, 1); } } });
    });
    for (let i = 0; i < 3; i++) h.sparkle(160 + i * 300, 300 + (i % 2) * 80, 22, t * .5, i);
  });
};

// 19 | "They got me, saying Ocean Spray. Twice."   the outro: the bottle sprays him on "Twice"
SH.s19 = (t, d) => {
  const h = SH._, me = h.c('s19', 'me', .12 * d), oc = h.c('s19', 'ocean', .28 * d), spr = h.c('s19', 'spray', .39 * d), tw = h.c('s19', 'twice', .51 * d), hit = t > tw;
  const push = 1 + .14 * eOut((t - tw) / .3) - .03 * ease((t - tw - .6) / 1.2);
  h.cam(600, 760, push, () => {
    fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .42) * 1.6) * 1.05);
    for (let i = 0; i < 4; i++) { const x = [70, 250, 830, 1010][i], len = [520, 200, 160, 560][i]; at(x, -10, 1, sin(t * 1.4 + i) * 3 + (hit ? wobble(t, tw, 14, 4) * 6 : 0), () => { L(`M0,0 V${len}`, 5, C.creamDD); h.bottle(0, len + 150, .72, 0); }); }
    E(540, 860, 500, 500, C.yellow, 12); clip(new Path2D('M40,860 a500,500 0 1 0 1000,0 a500,500 0 1 0 -1000,0'), () => dots(40, 700, 1000, 700, 28, C.yellowD, (u, v) => v * 1.25 - .2));
    // chalk tally: how many times he has said it
    at(860, 300, 1, 4 + sin(t * 1.3) * 1.5, () => { R(-150, -110, 300, 220, 12, '#1F2A24', 10, C.brown); R(-136, -96, 272, 192, 6, null, 6, C.brownD);
      text('SAID IT', 0, -50, 40, '#EFE9DC', { sp: 3 }); L('M-60,-10 V70', 10, '#EFE9DC'); const u = clamp((t - spr - .05) / .2); if (u > 0) L(`M-10,-10 V${-10 + 80 * u}`, 10, '#EFE9DC'); });
    // ghost, hat, bottle, spray
    const sq = hit ? wobble(t, tw + .02, 22, 6) * .06 : 0, G = (() => { // bottle grip, canvas units from the tail tip
      const k = [[0, 330, -350, 0], [me, 320, -370, 5], [oc - .1, 320, -370, 5], [oc + .25, 300, -560, -14], [tw - .02, 300, -560, -14], [tw + .12, 340, -520, 8], [tw + .6, 330, -420, 2]];
      let a = k[0]; for (const q of k) if (t >= q[0]) a = q; const i = k.indexOf(a), b = k[i + 1] || a, u = b === a ? 0 : ease((t - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; })();
    mascot('who', 480, 1476, 1, 0, { shadow: false, sq, front: () => {
      // juice: a comic splash across his face (translucent cranberry pink, thick outline, white shine), dripping off the hood edge. Canvas units from the tail tip.
      const JU = '#FF7A93', drip = (x, y, len, w = 20) => { if (len <= 2) return; P(`M${x - w},${y} C${x - w},${y + len * .6} ${x - w * 1.6},${y + len} ${x},${y + len + w * 1.1} C${x + w * 1.6},${y + len} ${x + w},${y + len * .6} ${x + w},${y}Z`, JU, 8); L(`M${x - w * .4},${y + 10} V${y + len * .75}`, 6, '#FFFFFF'); };
      if (hit) { const cu = t - tw, g = eOut(cu / .14), sag = Math.min(40, Math.max(0, cu - .2) * 30);
        for (const [x, y, len, d0] of [[-255, -850, 170, .3], [-170, -700, 120, .5], [300, -800, 190, .35], [245, -690, 110, .6]]) drip(x, y + sag, Math.min(len, Math.max(0, cu - d0) * 130));
        h.splat(30, -800 + sag, lerp(.4, 1.55, g) - .1 * ease((cu - .14) / .3), -6, .72);
        if (cu < .5) for (let i = 0; i < 7; i++) { const a = -2.9 + i * .45, q = eOut(cu / .5); at(30 + cos(a) * (300 + 300 * q), -800 + sin(a) * (220 + 240 * q) + q * q * 220, (1 - q) * .9 + .15, a * 57 + 90, () => drip(0, -30, 34, 18)); } }
      // the hat: on his head, knocked off on "Twice"
      const hu = hit ? (t - tw) : 0, back = t - tw - 1.25, HY = 222 - 1208;
      if (!hit) sprite('fedora', 0, HY - bump(t, me, .2) * 40, 600 / 796, -13 - wobble(t, me, 18, 6) * 4);
      else if (hu < .8) sprite('fedora', hu * -300, HY - hu * 1300 + hu * hu * 600, 600 / 796, -13 - hu * 300);
      else if (back > 0) { const u = clamp(back / .22), sqz = wobble(t, tw + 1.47, 26, 8); at(30, lerp(HY - 1500, HY + 40, eIn(u)), 1, 0, () => sprite('fedora', 0, 0, 600 / 796 * (1 + sqz * .08), lerp(-60, -30, u) + sqz * 6)); if (u >= 1) for (const [x, d0, len] of [[-150, .24, 120], [90, .34, 90], [250, .28, 140]]) drip(30 + x, HY + 60 + x * .25, Math.min(len, Math.max(0, back - d0) * 220), 18); }
      // bottle in his hand
      const [gx, gy, gr] = G, rec = hit ? wobble(t, tw, 30, 7) * 10 : 0;
      at(gx, gy, 1, gr + rec, () => { h.bottle(0, -60, 1.15, 0, { nocap: hit, level: hit ? .55 : 1 }); P('M-74,-6 C-86,-50 -30,-60 0,-44 C40,-62 90,-40 80,10 C90,60 50,90 0,86 C-50,90 -86,50 -74,-6Z', C.ink, 9, C.cream); L('M-40,-30 q-6,40 4,72 M0,-34 q-6,44 2,80 M40,-30 q2,40 2,64', 7, C.cream); });
      if (hit) { const cu = t - tw; at(gx + cu * 260, gy - 230 - cu * 1100 + cu * cu * 1800, 1, cu * 900, () => R(-33, -17, 66, 34, 9, C.sky, 7));
        if (cu < .42) { const a = (gr + rec - 90) * Math.PI / 180, nx = gx + sin((gr + rec) * Math.PI / 180) * 230, ny = gy - cos((gr + rec) * Math.PI / 180) * 230, tx = 60, ty = -720, w = 1 - cu / .42;
          ctx.save(); ctx.lineCap = 'round'; for (const [lw, c] of [[110 * w + 30, C.ink], [88 * w + 18, '#FF7A93'], [24 * w + 6, '#FFFFFF']]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(nx, ny); ctx.quadraticCurveTo((nx + tx) / 2 + 40, (ny + ty) / 2 - 120, tx, ty); ctx.stroke(); } ctx.restore();
        } }
    } });
    if (hit && t < tw + .5) { const k = h.pop(t, tw, .16, 3); at(330, 380, k, -10, () => { star(0, 0, 170, '#FFF9EC', 10, 11, .55); text('SPLSH', 0, 6, 66, C.red); }); }
  });
};
