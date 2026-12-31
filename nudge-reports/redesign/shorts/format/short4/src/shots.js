// Short 4 "Nobody Tells You It's an Ad" (affiliate-link disclosure, Princeton study): every shot as SH.sNN(t, d).
//   t = seconds into the shot, d = shot length. Needs draw.js + scenes.js loaded first (and ctx set). Beats: SH.cue[sNN] from assets/shots.json.
//   No logos or copied interfaces: generic video page, generic pin board. Every person is our own cast. Figures only as SCRIPTS.md and its notes give them.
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

// ---- Short 4 helpers: our own generic creator, blender, link icon, video page, tallies
(() => {
  const h = SH._;
  // the recurring creator (our own cast, nobody real): curls, red hoodie
  h.creator = (x, y, s, o = {}) => person({ x, y, s, skin: C.skin[2], hair: 'curls', hairCol: C.ink, top: C.red, topD: C.redD, hood: true, legs: false, ...o });
  // a generic blender, origin at the bottom centre, about 470 units tall
  h.blender = (x, y, s, r, t, o = {}) => at(x, y, s, r, () => {
    const spin = o.spin === undefined ? 1 : o.spin, jig = spin ? sin(t * 70) * 2.2 * spin : 0;
    at(jig, 0, 1, 0, () => {
      h.shadow(0, 6, 150, 20, .3);
      P('M-120,0 L-100,-130 L100,-130 L120,0Z', o.base || C.skyD, 9);
      E(0, -66, 30, 30, C.cream, 7); L(`M0,-66 L${cos(t * 3) * 20},${-66 + sin(t * 3) * 20}`, 6);
      const jar = P('M-96,-140 L-80,-430 L80,-430 L96,-140Z', 'rgba(191,230,254,.8)', 9);
      clip(jar, () => {
        const lvl = -260 + sin(t * 9) * 8 * spin; ctx.fillStyle = o.juice || C.yellow; ctx.beginPath(); ctx.moveTo(-120, -130); ctx.lineTo(-120, lvl);
        for (let i = -120; i <= 120; i += 20) ctx.lineTo(i, lvl + sin(i * .05 + t * 14 * spin) * 10 * spin); ctx.lineTo(120, -130); ctx.fill();
        dots(-100, -440, 200, 300, 18, 'rgba(255,249,236,.5)', (u, v) => .8 - u * 1.5);
        at(0, -168, [1, .35], 0, () => { for (let i = 0; i < 2; i++) at(0, 0, 1, t * 900 * spin + i * 90, () => R(-60, -9, 120, 18, 9, C.grey, 4)); });
      });
      L('M-60,-400 L-56,-180', 9, 'rgba(255,249,236,.85)');
      P('M88,-380 C170,-380 170,-200 92,-190', null, 22); P('M88,-380 C150,-380 150,-210 92,-200', null, 10, o.base || C.skyD);
      R(-100, -460, 200, 44, 14, C.ink, 7); R(-30, -486, 60, 30, 8, C.ink, 6);
    });
  });
  // a chain-link icon
  h.link = (x, y, s, r = -45, col = C.sky) => at(x, y, s, r, () => { for (const q of [-1, 1]) { R(q * 34 - 46, -26, 92, 52, 26, null, 26); R(q * 34 - 46, -26, 92, 52, 26, null, 12, col); } });
  // a zipper across a mouth (centred at x, y, w wide)
  h.zip = (x, y, w, u = 1) => { if (u <= 0) return; const ww = w * clamp(u); R(x - w / 2, y - 11, ww, 22, 6, '#C9CED3', 5); for (let i = x - w / 2 + 8; i < x - w / 2 + ww - 6; i += 12) L(`M${i},${y - 11} v22`, 3); if (u > .9) R(x + w / 2 - 6, y - 16, 22, 32, 5, C.yellow, 5); };
  // tape cross over a mouth
  h.tape = (x, y, w, u = 1) => { if (u <= 0) return; at(x, y, outBack(u, 2), 0, () => { at(0, 0, 1, 14, () => R(-w / 2, -12, w, 24, 2, '#E8DCC4', 4)); at(0, 0, 1, -14, () => R(-w / 2, -12, w, 24, 2, '#E8DCC4', 4)); }); };
  // a row of n slots (10 by default): the first `hot` light up in colA, the rest colB, filling as u goes 0..1
  h.tally = (cx, y, n, hot, u, colA, colB, o = {}) => {
    const sw = o.w || 66, gap = o.gap || 12, tot = n * sw + (n - 1) * gap;
    for (let i = 0; i < n; i++) { const k = clamp(u * n - i), x = cx - tot / 2 + i * (sw + gap) + sw / 2;
      R(x - sw / 2, y - sw / 2, sw, sw, 12, '#2B2B2B', 6);
      if (k > 0) at(x, y, lerp(.4, 1, outBack(k, 2.4)), 0, () => { R(-sw / 2, -sw / 2, sw, sw, 12, i < hot ? colA : colB, 6); if (o.icon) o.icon(i < hot, sw); }); }
  };
  // a generic video page (no real interface): player, title bars, channel row, description box. Drawn with its top-left at (x, y), w wide.
  // returns the y of the description box top. o.hl (0..1) highlights the link line; o.player(w, ph) draws inside the player.
  h.page = (x, y, w, t, o = {}) => {
    const ph = w * .56;
    const pl = R(x, y, w, ph, 18, o.pbg || C.redD, 7);
    clip(pl, () => { if (o.player) at(x + w / 2, y + ph / 2, 1, 0, () => o.player(w, ph)); else { dots(x, y, w, ph, 26, 'rgba(5,5,5,.25)', (u, v) => v); } });
    R(x + 16, y + ph - 26, w - 32, 10, 5, 'rgba(255,249,236,.4)', 0); R(x + 16, y + ph - 26, (w - 32) * (.25 + (t * .05) % .6), 10, 5, C.red, 0);
    let yy = y + ph + 34;
    R(x, yy, w * .86, 30, 10, o.ink || '#FFF9EC', 0); R(x, yy + 44, w * .52, 30, 10, o.ink || '#FFF9EC', 0); yy += 110;
    E(x + 34, yy + 30, 32, 32, C.yellow, 6); R(x + 84, yy + 14, w * .3, 22, 8, o.dim || '#9DB3C2', 0); R(x + w - 190, yy + 6, 190, 50, 25, o.dim || '#9DB3C2', 0); yy += 96;
    const dy = yy, dh = o.dh || 380;
    R(x, dy, w, dh, 22, o.dbg || '#22384F', 0);
    text('DESCRIPTION', x + 26, dy + 40, 32, o.dlab || '#9DB3C2', { align: 'left', font: 'Body', weight: 800 });
    const rows = [.92, .78, .85, 0, .6, .7];
    rows.forEach((v, i) => { const ry = dy + 94 + i * 46; if (v) R(x + 26, ry, (w - 52) * v, 20, 8, o.dim || '#6F8AA3', 0);
      else { if (o.hl) { ctx.save(); ctx.globalAlpha = .9; R(x + 14, ry - 16, (w - 28) * clamp(o.hl), 52, 10, C.yellow, 0); ctx.restore(); } h.link(x + 52, ry + 10, .34, -45, C.sky); R(x + 92, ry, (w - 52) * .55, 20, 8, C.sky, 0); } });
    return dy;
  };
  h.bubble = (x, y, w, hh, txt, k, size = 64, tail = -1, fill = '#FFF9EC') => at(x, y, k, 0, () => { P(`M${-w / 2},${-hh / 2} H${w / 2} V${hh / 2} H${tail * -40 + 30} L${tail * 80},${hh / 2 + 70} L${tail * -40 - 30},${hh / 2} H${-w / 2}Z`, fill, 9); text(txt, 0, 4, size, C.ink); });
  h.heart = (x, y, s, col = C.red) => at(x, y, s, 0, () => P('M0,30 C-60,-10 -40,-60 0,-26 C40,-60 60,-10 0,30Z', col, 6));
  h.coin = (x, y, s, r = 0) => at(x, y, s, r, () => { E(0, 0, 40, 40, C.yellow, 7); E(0, 0, 26, 26, null, 4, C.yellowD); text('$', 0, 3, 40, C.yellowD); });
  h.counter = (x, y, val, n, size = 96, col = C.ink) => { const s = Math.round(val).toLocaleString('en-US'); text(s, x, y, size, col, { font: 'Body', weight: 800 }); };
})();

// 01 | "About nine out of ten. That's how many didn't tell you."   a wall of ten videos; nine get zipped mouths, one waves an AD flag
SH.s01 = (t, d) => {
  const h = SH._, nn = h.c('s01', 'nine', .12 * d), tn = h.c('s01', 'ten', .3 * d), dn = h.c('s01', 'didnt', .67 * d);
  h.cam(540, 700, 1.04 - .04 * ease(t / d), () => {
    fillBg(C.navy); dots(0, 0, W, H, 32, C.night, (u, v) => .3 + Math.hypot(u - .5, v - .4) * .9);
    // ten thumbnails, 5 x 2
    for (let i = 0; i < 10; i++) {
      const col = i % 5, row = Math.floor(i / 5), x = 130 + col * 205, y = 470 + row * 360, k = h.pop(t + .3, i * .025, .24, 2.2);
      const quiet = i !== 6, zipU = quiet ? clamp((t - nn - (i < 6 ? i : i - 1) * .045) / .16) : 0, glow = !quiet && t > tn;
      at(x, y + sin(t * 2.3 + i) * 4, k, (i % 3 - 1) * 2.2, () => {
        if (glow) { ctx.save(); ctx.globalAlpha = .55 + .2 * sin(t * 12); E(0, 0, 150, 200, C.yellow, 0); ctx.restore(); }
        ctx.fillStyle = 'rgba(5,5,5,.35)'; ctx.beginPath(); ctx.roundRect(-82, -132, 180, 280, 18); ctx.fill();
        const bg = [C.red, C.sky, C.yellow, C.cream, C.skyD][(i * 3) % 5], p = R(-90, -140, 180, 280, 18, bg, 7);
        clip(p, () => {
          dots(-90, -140, 180, 280, 16, 'rgba(5,5,5,.14)', (u, v) => v - .2);
          const sk = C.skin[(i * 2 + 1) % 6], hair = ['curls', 'long', 'short', 'bun', 'side', 'cap'][i % 6], top = [C.red, C.sky, C.yellow, C.cream, C.navy][(i + 2) % 5];
          const raise = glow ? -40 * outBack((t - tn) / .3) : 0;
          person({ x: 0, y: 40, s: .34, skin: sk, hair, hairCol: i % 4 === 1 ? C.brown : C.ink, top: top === bg ? C.ink : top, topD: C.ink, legs: false,
            mouth: quiet && zipU > 0 ? 'flat' : (glow ? 'open' : 'smile'), wide: zipU >= 1 ? 1.2 : 1, look: zipU >= 1 ? [(i % 2 ? 1 : -1) * .7, 0] : [0, 0],
            armL: [-150, 260, 20, 'none'], armR: [170, -90 + raise, 40],
            held: l => { if (l !== 'front') return; if (glow) { L(`M170,${-90 + raise} V${-300 + raise}`, 10); at(170, -300 + raise, 1, sin(t * 14) * 8, () => { P('M0,0 L150,10 L140,80 L0,90Z', C.red, 8); text('AD', 70, 46, 60, '#FFF9EC'); }); }
              else at(186, -150, 1, 8, () => { R(-50, -70, 100, 130, 14, [C.yellow, C.sky, C.cream][i % 3], 7); R(-30, -40, 60, 18, 6, C.ink, 0); }); } });
          h.zip(0, 40 - 46 * .34, 58, zipU);
          ctx.fillStyle = 'rgba(5,5,5,.55)'; ctx.fillRect(-90, 112, 180, 28); ctx.fillStyle = C.red; ctx.fillRect(-90, 112, 40 + rnd(i) * 120, 28);
        });
        R(-90, -140, 180, 280, 18, null, 7);
        if (zipU >= 1 && t > dn) { const q = h.pop(t, dn + i * .02, .2, 2.5); at(62, -110, q, 10, () => { E(0, 0, 30, 30, C.ink, 5, '#FFF9EC'); text('?', 0, 3, 40, '#FFF9EC'); }); }
      });
    }
    // the tally: 9 red, 1 yellow
    h.tally(540, 1300, 10, 9, clamp((t - nn + .05) / .45), C.red, C.yellow, { w: 80, gap: 14 });
    if (t > tn - .05) { const k = h.pop(t, tn - .05, .26, 2.4) * 1.25; at(540, 1470, k, -3, () => { R(-230, -62, 460, 124, 20, C.ink, 8, '#FFF9EC'); text('9', -110, 6, 104, C.red); text('/', -20, 6, 104, '#FFF9EC'); text('10', 90, 6, 104, C.yellow); }); }
  });
};

// 02 | "Princeton researchers went through half a million YouTube videos,"   a night archive; tapes stream past, the counter climbs to 515,999
SH.s02 = (t, d) => {
  const h = SH._, wt = h.c('s02', 'went', .29 * d), hf = h.c('s02', 'half', .43 * d), vd = h.c('s02', 'vids', .84 * d);
  fillBg(C.brownD); dots(0, 0, W, 1250, 30, C.brown, (u, v) => .9 - v);
  // shelves of tapes scrolling up behind
  const sp = t < wt ? 30 : 30 + (t - wt) * 900;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 560, W, 700); ctx.clip();
  for (let r = -1; r < 6; r++) { const y = 600 + r * 170 - ((t * sp) % 170 + 170) % 170 + 170; R(40, y + 110, 1000, 26, 4, C.brown, 7);
    for (let i = 0; i < 12; i++) { const x = 60 + i * 82; R(x, y, 64, 110, 8, [C.red, C.sky, C.yellow, C.cream][(i + r * 3 + 40) % 4], 6); R(x + 10, y + 16, 44, 26, 4, '#FFF9EC', 0); } }
  ctx.restore(); L('M0,560 H1080', 9);
  ctx.fillStyle = 'rgba(5,5,5,.2)'; ctx.fillRect(0, 560, W, 700);
  // the counter board
  const k = h.pop(t + .3, 0, .3, 2);
  at(540, 400, k, 0, () => {
    ctx.fillStyle = 'rgba(5,5,5,.35)'; ctx.beginPath(); ctx.roundRect(-410, -110, 840, 240, 30); ctx.fill();
    R(-420, -120, 840, 240, 30, C.ink, 9, C.cream); R(-390, -96, 780, 150, 16, '#1A1A1A', 0);
    const v = 515999 * ease((t - wt) / (vd - wt + .05)) ** .7, s = Math.round(v).toLocaleString('en-US');
    text(s, 0, -20, 124, t >= vd ? C.yellow : '#FFF9EC', { font: 'Body', weight: 800 });
    text('VIDEOS CHECKED', 0, 88, 44, C.cream, { sp: 4 });
    if (t > vd) { const q = h.pop(t, vd, .25, 2.6); h.burst(380, -130, 96, 'HALF A MILLION', q * .9, 8, C.yellow, 30); }
  });
  // desk + two researchers in front (our own people), papers flying
  ctx.fillStyle = C.brown; ctx.fillRect(0, 1250, W, 700); dots(0, 1250, W, 700, 24, C.brownD, (u, v) => v); L('M-10,1250 H1100', 10);
  const leanA = sin(t * 3) * 3, flip = Math.floor((t - wt) * 6);
  person({ x: 300, y: 1360, s: .62, skin: C.skin[3], hair: 'bun', hairCol: C.brown, top: C.cream, topD: C.creamDD, legs: false, tilt: leanA, look: [.5, -.8], mouth: t > hf ? 'o' : 'flat', blink: h.blinkAt(t, .4, 2.1),
    headgear: () => { R(-80, -146, 64, 44, 14, null, 7); R(16, -146, 64, 44, 14, null, 7); L('M-16,-126 h32', 6); },
    armL: [-120, 220, 20, 'none'], armR: [170, -40, 40], held: l => { if (l === 'front' && t > wt) at(170, -110, 1, -10 + (flip % 2) * 18, () => { R(-46, -70, 92, 140, 10, [C.red, C.sky, C.yellow][((flip % 3) + 3) % 3], 7); R(-30, -46, 60, 34, 4, '#FFF9EC', 0); }); } });
  person({ x: 790, y: 1380, s: .6, flip: 1, skin: C.skin[4], hair: 'short', hairCol: C.ink, top: C.sky, topD: C.skyD, legs: false, tilt: -leanA, look: [.5, -.9], mouth: t > vd ? 'open' : 'flat', blink: h.blinkAt(t, 1.2),
    armL: [-120, 220, 20, 'none'], armR: [150, 150, 30] });
  // a stack on the desk that grows
  for (let i = 0; i < Math.min(9, Math.max(0, (t - wt) * 6)); i++) R(500 + (i % 2) * 6, 1230 - i * 30, 90, 26, 4, [C.red, C.sky, C.yellow][i % 3], 6);
  for (let i = 0; i < 6; i++) { const u = ((t - wt) * .9 + i / 6) % 1; if (t > wt) at(200 + rnd(i) * 700, 1240 - u * 700, 1, u * 400 + i * 50, () => R(-30, -40, 60, 80, 6, '#FFF9EC', 5)); }
};

// 03 | "looking for one thing. Affiliate links."   a magnifier sweeps a sea of tiny videos; under the lens the link glows
SH.s03 = (t, d) => {
  const h = SH._, on = h.c('s03', 'one', .19 * d), af = h.c('s03', 'aff', .64 * d), lk = h.c('s03', 'links', .75 * d);
  fillBg(C.yellow); h.rays(540, 660, C.yellowD, 20, t * .15);
  const sea = () => { for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) { const x = 92 + c * 128, y = 320 + r * 92; R(x - 52, y - 36, 104, 72, 10, [C.red, C.sky, C.cream, C.skyD, C.redD][(r * 3 + c * 7) % 5], 5); P(`M${x - 10},${y - 14} L${x + 14},${y} L${x - 10},${y + 14}Z`, '#FFF9EC', 0); } };
  sea();
  // magnifier path: sweeps, then lands on one tile on "Affiliate"
  const sw = clamp(t / af), mx = t < af ? 260 + sin(sw * 5.4) * 300 + sw * 120 : 620, my = t < af ? 560 + cos(sw * 3.7) * 220 : 680, lens = new Path2D(); lens.ellipse(mx, my, 210, 210, 0, 0, TAU);
  const land = h.pop(t, af - .05, .3, 2);
  ctx.save(); ctx.clip(lens); fillBg(C.cream);
  at(mx, my, 1, 0, () => {
    // zoomed in: one video with its description; the link line glows
    R(-170, -170, 340, 170, 14, C.redD, 6); P('M-20,-110 L30,-84 L-20,-58Z', '#FFF9EC', 0);
    for (let i = 0; i < 3; i++) R(-170, 30 + i * 44, 300 - i * 50, 20, 8, '#9DB3C2', 0);
    if (t > af - .05) { ctx.save(); ctx.globalAlpha = clamp((t - af) / .2) * (.7 + .3 * sin(t * 14)); R(-186, 140, 372, 60, 12, C.sky, 0); ctx.restore(); h.link(-130, 170, .5 * land, -45, C.yellow); R(-80, 160, 220 * clamp((t - af) / .25), 22, 8, C.ink, 0); }
  });
  ctx.restore();
  E(mx, my, 210, 210, null, 22); E(mx, my, 210, 210, null, 8, '#FFF9EC');
  limb(mx + 150, my + 150, mx + 210, my + 210, mx + 300, my + 330, 44, C.brown, 9);
  E(mx - 80, my - 90, 40, 22, 'rgba(255,249,236,.6)', 0, null, -.6);
  if (t > on && t < af) { const k = h.pop(t, on, .24, 2.6); at(880, 300, k, 10, () => { star(0, 0, 90, C.red, 8, 11, .6); text('1', 0, 6, 80, '#FFF9EC'); }); }
  if (t > lk - .05) { const k = h.pop(t, lk - .05, .26, 2.4); at(540, 1030, k, -3, () => { R(-330, -56, 660, 112, 18, C.ink, 8, '#FFF9EC'); h.link(-260, 0, .5, -45, C.sky); text('3,472 HAD THEM', 40, 6, 64, C.yellow); }); }
};

// 04 | "That's when you click, you buy, and the creator gets a cut."   the machine: click -> bag -> pie, a slice slides to the creator
SH.s04 = (t, d) => {
  const h = SH._, ck = h.c('s04', 'click', .23 * d), by = h.c('s04', 'buy', .36 * d), cr = h.c('s04', 'creator', .6 * d), ct = h.c('s04', 'cut', .79 * d);
  fillBg(C.sky); dots(0, 0, W, H, 30, C.skyL, (u, v) => .6 - v * .5);
  // pipes connecting the three stations, flow lights travel along after each beat
  const pipe = (d0, a) => { const p = new Path2D(d0); ctx.lineCap = 'round'; ctx.lineWidth = 50; ctx.strokeStyle = C.ink; ctx.stroke(p); ctx.lineWidth = 32; ctx.strokeStyle = C.skyD; ctx.stroke(p); if (a > 0) { ctx.setLineDash([26, 30]); ctx.lineDashOffset = -t * 300; ctx.lineWidth = 14; ctx.strokeStyle = C.yellow; ctx.stroke(p); ctx.setLineDash([]); } };
  pipe('M330,470 C330,600 540,560 540,690', t - ck); pipe('M540,760 C540,880 330,860 330,940', t - by);
  // 1: the link button + cursor
  const press = t > ck && t < ck + .15;
  at(330, 400, press ? .92 : 1, -3, () => { R(-190, -70, 380, 140, 30, C.ink, 0); R(-190, -80 + (press ? 10 : 0), 380, 140, 30, '#FFF9EC', 9); h.link(-110, -10 + (press ? 10 : 0), .6, -45, C.sky); text('LINK', 50, -6 + (press ? 10 : 0), 70, C.ink); });
  const cu = t < ck ? 1 - ease(t / ck) : 0; at(420 + cu * 260, 430 + cu * 160 + (press ? 10 : 0), 1, -20, () => P('M0,0 L0,110 L28,84 L48,130 L70,120 L50,76 L88,74Z', '#FFF9EC', 8));
  if (t > ck) { const k = h.pop(t, ck, .2, 2.6); if (t < ck + .5) at(480, 330, k, 0, () => { for (let i = 0; i < 6; i++) L(`M${cos(i) * 40},${sin(i) * 40} L${cos(i) * 80},${sin(i) * 80}`, 8, C.yellow); }); }
  // 2: shopping bag drops on "buy"
  const bu = t < by ? 0 : outBack((t - by) / .3, 1.8); if (t > by - .02) at(540, 760 - (1 - bu) * 260, 1, sin(t * 6) * 3, () => {
    P('M-110,-120 L110,-120 L130,90 L-130,90Z', C.red, 9); dots(-120, -120, 250, 210, 16, C.redD, (u, v) => u - .2); L('M-50,-120 C-50,-200 50,-200 50,-120', 12); text('BUY', 0, -10, 70, '#FFF9EC'); });
  // 3: the pie; a knife cuts on "cut" and the slice slides to the creator
  const pie = () => { E(0, 0, 210, 90, C.brown, 9); E(0, -18, 200, 80, C.yellowD, 9); dots(-200, -100, 400, 170, 22, C.brown, (u, v) => .4); for (let i = 0; i < 6; i++) L(`M${cos(i * 1.05) * 60},${-18 + sin(i * 1.05) * 24} L${cos(i * 1.05) * 150},${-18 + sin(i * 1.05) * 60}`, 6, C.brownD); };
  at(330, 1040, 1, 0, () => {
    pie(); const cu2 = clamp((t - ct + .15) / .2);
    if (cu2 > 0 && cu2 < 1.5 && t < ct + .45) at(60, -150 + cu2 * 100, 1, -60, () => { R(-14, -120, 28, 170, 8, '#E9EEF2', 7); R(-20, 40, 40, 90, 12, C.ink, 6); });
  });
  if (t > cr - .1) { const k = h.pop(t, cr - .1, .3, 2); h.creator(740, 1420, .72 * k, { look: t > ct ? [-.7, .4] : [-.6, -.2], mouth: t > ct + .2 ? 'open' : 'smile', blink: h.blinkAt(t, cr + .6), armL: [-150, 160, -40], armR: [150, 200, 20] }); }
  if (t > ct) { const u = ease((t - ct) / .45), sx = lerp(400, 640, u), sy = lerp(1020, 1530, u) - sin(u * Math.PI) * 200;
    at(sx, sy, 1, u * 30, () => { P('M0,0 L110,-30 L110,10 L0,40Z', C.yellowD, 8); P('M0,0 L110,-30 L110,-10 L0,18Z', C.brown, 6); }); }
  if (t > ct + .4) { const k = h.pop(t, ct + .4, .25, 2.6); h.burst(880, 1000, 90, 'CUT!', k, 10, C.yellow, 50); }
  text('', 0, 0, 10);
};

// 05 | "Getting a cut is fine. You're just supposed to say so."   the creator eats his slice (FINE), then flips a sign: I GET A CUT
SH.s05 = (t, d) => {
  const h = SH._, cu = h.c('s05', 'cut', .14 * d), fn = h.c('s05', 'fine', .24 * d), js = h.c('s05', 'just', .52 * d), sy = h.c('s05', 'say', .68 * d);
  fillBg(C.cream); for (let i = 0; i < 12; i++) R(i * 96 - 10, 0, 48, 1300, 0, C.creamD, 0);
  // ring light behind him (a creator's room)
  E(640, 560, 300, 300, null, 40, C.ink); E(640, 560, 300, 300, null, 26, '#FFF9EC'); L('M640,860 V1100', 12);
  ctx.fillStyle = C.brown; ctx.fillRect(0, 1060, W, 900); dots(0, 1060, W, 900, 26, C.brownD, (a, b) => b); L('M-10,1060 H1100', 10);
  const flipU = clamp((t - js) / .25), sign = t > js - .02;
  h.creator(640, 640 + sin(t * 4) * 4, .8, { look: t < fn ? [0, .2] : [-.6, .1], mouth: t > cu && t < fn ? (Math.floor(t * 8) % 2 ? 'open' : 'smile') : (sign ? 'smirk' : 'smile'), cheek: true, blink: h.blinkAt(t, .2, js - .1),
    armL: sign ? [-130, 120, 30] : [-130, 40, 20], armR: sign ? [150, 120, 30] : [140, 0, 30],
    held: l => { if (l !== 'front') return;
      if (!sign) at(150, -20, 1, -10, () => { E(0, 20, 100, 30, '#FFF9EC', 7); if (t < fn + .3) { P('M-40,10 L60,-20 L60,14 L-40,30Z', C.yellowD, 7); } });
      else at(15, 150, [Math.max(.04, Math.abs(cos(flipU * Math.PI))) * (flipU < .5 ? -1 : 1), 1], 0, () => { R(-230, -100, 460, 200, 18, flipU < .5 ? C.creamDD : '#FFF9EC', 9); if (flipU >= .5) { text('I GET', 0, -40, 70, C.ink); text('A CUT', 0, 48, 82, C.red); } }); } });
  if (t > fn - .03 && t < js) { h.stamp(840, 360, 'FINE', 12, (t - fn + .03) / .3, C.skyD, 110); }
  if (t > sy) { const k = h.pop(t, sy, .22, 2.6); for (let i = 0; i < 3; i++) at(360 - i * 30, 300 - i * 40, k, -20, () => L(`M0,0 l${-40 - i * 10},-20`, 9)); }
  mascot('fine', 236, 1690, 1, 0);
};

// 06 | "So of the videos that had those links, how many said it in the description?"   a generic video page scrolls to its description
SH.s06 = (t, d) => {
  const h = SH._, vd = h.c('s06', 'videos', .12 * d), lk = h.c('s06', 'links', .36 * d), mn = h.c('s06', 'many', .57 * d), ds = h.c('s06', 'desc', .77 * d);
  fillBg(C.navy); dots(0, 0, W, H, 30, C.night, (u, v) => .9 - v * .6);
  const sc = 300 * ease((t - mn + .3) / .6);
  const fr = R(110, 290, 860, 780, 40, C.ink, 10); R(122, 302, 836, 756, 32, '#0F1C2B', 0);
  clip(R(130, 310, 820, 740, 28, null, 0), () => {
    const dy = h.page(170, 340 - sc, 740, t, { hl: t > ds ? clamp((t - ds) / .3) : 0, player: (w, ph) => {
      fillBg(C.redD); h.rays(0, 40, C.red, 14, t * .2); h.creator(0, 60, .5, { look: [0, 0], mouth: Math.floor(t * 7) % 2 ? 'open' : 'smile', armL: [-140, 200, 20, 'none'], armR: [150, -80, 40], held: l => l === 'front' && h.blender(170, 40, .38, 0, t, { spin: 0 }) });
      if (t > lk - .05) { const k = h.pop(t, lk - .05, .25, 2.4); at(260, -110, k, 8, () => { R(-80, -34, 160, 68, 14, '#FFF9EC', 6); h.link(-40, 0, .32, -45, C.sky); text('LINK', 30, 3, 36, C.ink); }); } } });
    if (t > ds) { ctx.save(); ctx.globalAlpha = .35 * clamp((t - ds) / .2); ctx.fillStyle = C.ink; ctx.fillRect(130, 310, 820, dy - 310); ctx.restore(); }
  });
  if (t > mn - .1) h.tally(540, 1320, 10, 0, clamp((t - mn + .1) / .4), C.red, '#3A4F66', { w: 76, gap: 14, icon: (hot, sw) => text('?', 0, 3, sw * .7, '#FFF9EC') });
  if (t > mn - .05) { const k = h.pop(t, mn - .05, .25, 2.6); at(900, 300, k, 12, () => { E(0, 0, 70, 70, C.yellow, 9); text('?', 0, 6, 90, C.ink); }); }
  if (t > ds - .05) { const k = h.pop(t, ds - .05, .26, 2.2); at(160, 990 - sc * 0, k, -14, () => { E(0, 0, 70, 70, null, 18); E(0, 0, 70, 70, null, 7, '#FFF9EC'); limb(50, 50, 70, 70, 110, 120, 30, C.brown, 7); }); }
};

// 07 | "[whispers] About one in ten."   ten creators, nine with taped mouths; ONE holds up an AD sign
SH.s07 = (t, d) => {
  const h = SH._, on = h.c('s07', 'one', .27 * d), tn = h.c('s07', 'ten', .5 * d);
  fillBg(C.yellow); dots(0, 0, W, H, 30, C.yellowD, (u, v) => v * 1.1 - .2);
  for (let i = 0; i < 10; i++) {
    const col = i % 5, row = Math.floor(i / 5), x = 140 + col * 200, y = 520 + row * 330, hero = i === 3, up = hero && t > on;
    const k = h.pop(t + .3, i * .02, .2, 2);
    at(0, 0, 1, 0, () => { ctx.save(); if (!hero && t > on) ctx.globalAlpha = .55;
      person({ x, y: y + (up ? -30 * outBack((t - on) / .3) : 0), s: .36 * k, skin: C.skin[(i * 5 + 2) % 6], hair: ['side', 'curls', 'cap', 'long', 'bun'][i % 5], hairCol: i % 3 ? C.ink : C.brown, top: [C.red, C.sky, C.navy, C.cream, C.brown][(i * 2) % 5], topD: C.ink, legs: false,
        mouth: hero ? (up ? 'open' : 'smile') : 'flat', look: hero ? [0, 0] : [(i % 2 ? .8 : -.8), .3], blink: h.blinkAt(t, .3 + i * .07),
        armL: [-130, 250, 20, 'none'], armR: hero ? [150, -170, 40] : [130, 250, 20, 'none'],
        held: l => { if (l === 'front' && hero) { L('M150,-170 V-360', 10); at(150, -420, 1, sin(t * 12) * 6, () => { R(-110, -70, 220, 140, 16, C.red, 9); text('AD', 0, 6, 92, '#FFF9EC'); }); } } });
      if (!hero) h.tape(x, y - 46 * .36 * k, 70, clamp((t + .3 - i * .02) / .2));
      ctx.restore(); });
    if (hero && up) { ctx.save(); ctx.globalAlpha = .5; ctx.globalCompositeOperation = 'destination-over'; ctx.restore(); }
  }
  h.tally(540, 1030, 10, 1, clamp((t - on + .05) / .4), C.red, '#6B6258', { w: 64, gap: 14 });
  if (t > tn - .05) { const k = h.pop(t, tn - .05, .24, 2.4); at(290, 330, k, -5, () => { R(-200, -66, 400, 132, 20, C.ink, 8, '#FFF9EC'); text('10.49%', 0, -10, 70, C.yellow, { font: 'Body', weight: 800 }); text('SAID SO', 0, 44, 32, '#FFF9EC', { font: 'Body', weight: 800 }); }); }
  mascot('whisp', 236, 1690, 1, 0);
};

// 08 | "On Pinterest, seven percent."   a cork pin board of 100 cards; seven flip to AD
SH.s08 = (t, d) => {
  const h = SH._, pn = h.c('s08', 'pin', .12 * d), sv = h.c('s08', 'seven', .5 * d), pc = h.c('s08', 'pct', .65 * d);
  fillBg(C.cream); for (let i = 0; i < 12; i++) R(i * 96 - 10, 0, 48, 1920, 0, C.creamD, 0);
  // the board
  R(70, 300, 940, 720, 20, C.brownD, 12); const bd = R(100, 330, 880, 660, 8, '#C98352', 6);
  clip(bd, () => dots(100, 330, 880, 660, 14, C.brown, (u, v) => .45 + rnd(u * 99 + v * 7) * .3));
  const hot = [12, 27, 41, 58, 64, 83, 96];
  for (let i = 0; i < 100; i++) {
    const c = i % 10, r = Math.floor(i / 10), x = 150 + c * 87, y = 360 + r * 64, k = h.pop(t + .4, (c + r) * .018, .18, 2.2), j = hot.indexOf(i);
    const fl = j >= 0 ? clamp((t - sv - j * .05) / .14) : 0;
    at(x, y + 22, k, (rnd(i) - .5) * 10, () => {
      at(0, 0, [Math.max(.06, Math.abs(cos(fl * Math.PI))), 1], 0, () => { R(-34, -24, 68, 52, 5, fl > .5 ? C.yellow : '#FFF9EC', 4); if (fl > .5) text('AD', 0, 3, 34, C.red); else { R(-24, -14, 48, 16, 3, ['#9DB3C2', C.skyL, C.creamDD][i % 3], 0); R(-24, 8, 30, 8, 3, '#B8A98F', 0); } });
      E(0, -24, 9, 9, C.red, 4);
    });
  }
  if (t > pc - .05) { const k = h.pop(t, pc - .05, .26, 2.4); at(540, 1380, k * 1.3, 8, () => { star(0, 0, 130, C.yellow, 10, 12, .7); text('7%', 0, -6, 104, C.ink); text('7.03%', 0, 66, 32, C.ink, { font: 'Body', weight: 800 }); }); }
};

// 09 | "Now, that's 2017 data."   a dusty file box stamped 2017 slides off the shelf; dust puffs
SH.s09 = (t, d) => {
  const h = SH._, yr = h.c('s09', 'year', .3 * d), dt = h.c('s09', 'data', .58 * d);
  fillBg(C.skyD); dots(0, 0, W, H, 30, C.navy, (u, v) => .3 + v * .5);
  for (const y of [560, 1000]) { R(40, y, 1000, 34, 4, C.brown, 8); for (let i = 0; i < 4; i++) { const x = 120 + i * 240; if (y === 1000 && i === 1) continue; R(x - 90, y - 220, 180, 220, 10, C.creamDD, 8); R(x - 50, y - 170, 100, 50, 6, '#FFF9EC', 5); text(['2014', '2015', '2016', '2018', '2019', '2020', '2021'][(y === 560 ? 0 : 4) + i] || '', x, y - 144, 34, C.grey, { font: 'Body', weight: 800 }); } }
  // cobweb
  L('M1080,270 L900,270 M1080,270 L1080,450 M1080,270 L940,400', 4, 'rgba(255,249,236,.6)'); L('M960,270 q40,40 120,40 M1000,270 q30,60 80,90', 3, 'rgba(255,249,236,.5)');
  // the 2017 box slides forward + grows
  const u = eOut((t - yr + .1) / .4), bx = 360, by = 1000 - 220 + 110;
  at(bx + u * 180, by + u * -40, 1 + u * .9, -u * 6, () => {
    R(-90, -110, 180, 220, 10, C.cream, 8); dots(-90, -110, 180, 220, 14, 'rgba(110,90,60,.3)', (a, b) => .5);
    R(-60, -70, 120, 56, 6, '#FFF9EC', 5); text('2017', 0, -40, 44, C.ink, { font: 'Body', weight: 800 });
    if (t > yr) R(-80, 10, 160, 4, 2, C.creamDD, 0);
  });
  if (t > yr) for (let i = 0; i < 9; i++) { const q = (t - yr) / .9; if (q < 1) { ctx.save(); ctx.globalAlpha = .7 * (1 - q); E(bx + 180 + cos(i * .7) * q * 300, by - 60 + sin(i * .7) * q * 140 - q * 60, 40 + q * 60, 40 + q * 60, '#E8DCC4', 0); ctx.restore(); } }
  if (t > dt - .05) { const k = h.pop(t, dt - .05, .26, 2.4); at(540, 1330, k, -4, () => { R(-360, -60, 720, 120, 16, '#FFF9EC', 8); text('COLLECTED AUG-SEP 2017', 0, 4, 46, C.ink); }); }
};

// 10 | "And they only read the text, so maybe some people said it out loud."   a scanner reads the text only; the video above speaks: ?
SH.s10 = (t, d) => {
  const h = SH._, on = h.c('s10', 'only', .1 * d), tx = h.c('s10', 'text', .26 * d), mb = h.c('s10', 'maybe', .45 * d), sd = h.c('s10', 'said', .7 * d), ld = h.c('s10', 'loud', .83 * d);
  fillBg(C.night); dots(0, 0, W, H, 32, C.navy, (u, v) => .8 - v * .4);
  // video on top: a creator talking (only from "said" do we hear him)
  const talk = t > sd, shake = talk ? sin(t * 40) * 2 : 0;
  at(540 + shake, 470, 1 + (t > mb ? .04 * ease((t - mb) / .4) : 0), 0, () => {
    const p = R(-400, -200, 800, 400, 24, C.redD, 9); clip(p, () => { h.rays(0, 60, C.red, 14, t * .2); h.creator(0, 90, .62, { look: [0, 0], mouth: talk ? (Math.floor(t * 9) % 2 ? 'open' : 'o') : 'smile', blink: h.blinkAt(t, .8, 2.6), armL: [-150, 220, 20, 'none'], armR: [150, -60, 40], held: l => l === 'front' && h.blender(170, 60, .35, 0, t, { spin: 0 }) }); });
    // speaker icon: muted until "said"
    at(330, 150, 1, 0, () => { R(-50, -40, 100, 80, 14, C.ink, 5, '#FFF9EC'); P('M-30,-12 L-14,-12 L6,-30 L6,30 L-14,12 L-30,12Z', '#FFF9EC', 0); if (!talk) L('M14,-20 L40,20 M40,-20 L14,20', 7, C.red); else for (let i = 0; i < 2; i++) L(`M${18 + i * 12},-16 q12,16 0,32`, 5, '#FFF9EC'); });
    if (talk) for (let i = 0; i < 3; i++) { const q = ((t - sd) * 1.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - q; E(120, -40, 60 + q * 220, 60 + q * 220, null, 10, C.yellow); ctx.restore(); }
  });
  // description text below; a scanner beam runs down it
  R(140, 720, 800, 330, 22, '#22384F', 0); text('DESCRIPTION', 170, 760, 32, '#9DB3C2', { align: 'left', font: 'Body', weight: 800 });
  for (let i = 0; i < 5; i++) R(170, 800 + i * 46, [700, 560, 640, 480, 600][i], 20, 8, '#6F8AA3', 0);
  const sy = 790 + 230 * clamp((t - on) / (mb - on)); if (t > on - .1 && t < mb + .4) { ctx.save(); ctx.globalAlpha = .6; R(150, sy - 16, 780, 32, 10, C.sky, 0); ctx.restore(); L(`M140,${sy} H940`, 6, C.skyL); }
  if (t > tx - .05) h.stamp(540, 1330, 'TEXT ONLY', -6, (t - tx + .05) / .3, C.yellow, 88);
  if (t > ld - .05) { const k = h.pop(t, ld - .05, .26, 2.6); at(880, 300, k, 12, () => { E(0, 0, 80, 80, C.yellow, 9); text('?', 0, 8, 110, C.ink); }); }
};

// 11 | "But why would anyone leave it out?"   big detective on the red spot; a description slip with a blank where the disclosure should be
SH.s11 = (t, d) => {
  const h = SH._, wy = h.c('s11', 'why', .12 * d), lv = h.c('s11', 'leave', .44 * d), ot = h.c('s11', 'out', .76 * d);
  h.cam(540, 900, 1 + .05 * t / d, () => {
    fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .45) * 1.6) * 1.05);
    E(540, 900, 480, 480, C.red, 12); clip(new Path2D('M60,900 a480,480 0 1 0 960,0 a480,480 0 1 0 -960,0'), () => dots(40, 700, 1000, 700, 28, C.redD, (u, v) => v * 1.25 - .2));
    // the slip floats around the top
    const q = t * 1.4, sx = 540 + sin(q * 1.3) * 260, sy = 470 + sin(q * 2.1) * 80;
    at(sx, sy, 1, sin(t * 3) * 10, () => {
      ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.fillRect(-150, -90, 320, 210);
      R(-170, -110, 320, 210, 10, '#FFF9EC', 8); text('DESCRIPTION', -150, -76, 26, C.grey, { align: 'left', font: 'Body', weight: 800 });
      for (let i = 0; i < 3; i++) R(-150, -40 + i * 40, [260, 200, 230][i], 16, 6, '#9DB3C2', 0);
      ctx.setLineDash([14, 10]); R(-150, 80, 270, 0, 0, null, 5, C.red); ctx.setLineDash([]); R(-156, 66, 282, 30, 8, null, 5, t > lv ? C.red : '#9DB3C2');
      if (t > lv) { const k = h.pop(t, lv, .22, 2.6); at(150, 80, k, 0, () => { E(0, 0, 34, 34, C.red, 6); text('?', 0, 4, 46, '#FFF9EC'); }); }
    });
    mascot('why', 430, 1590, 1, 0, { shadow: false });
    if (t > ot) { const k = h.pop(t, ot, .26, 2.6); h.burst(870, 1150, 105, 'WHY?', k, 12, C.yellow, 48); }
  });
};

// 12 | "Because 'I love this' is a recommendation."   he hugs the blender, hearts; a RECOMMENDATION rosette pins on
SH.s12 = (t, d) => {
  const h = SH._, lv = h.c('s12', 'love', .27 * d), rc = h.c('s12', 'rec', .64 * d);
  fillBg(C.sky); h.rays(540, 640, C.skyL, 22, t * .12); dots(0, 1100, W, 820, 28, C.skyD, (u, v) => v * 1.05 - .1);
  for (let i = 0; i < 7; i++) { const u = ((t * .45 + i / 7) % 1); if (t > lv - .2) h.heart(150 + rnd(i) * 780, 1000 - u * 700, .7 + rnd(i + 3) * .5, i % 2 ? C.red : '#FFF9EC'); }
  const hug = 1 + bump(t, lv, .4) * .05;
  at(540, 0, hug, 0, () => {});
  h.creator(450, 620 + sin(t * 3) * 6, .92, { look: [.6, .2], mouth: t > lv ? 'open' : 'smile', cheek: true, tilt: 6 + sin(t * 3) * 3, blink: h.blinkAt(t, .3, 2.2),
    armL: [-60, 200, -60], armR: [330, 140, -30], held: l => { if (l === 'back') h.blender(260, 340, .9, 4, t, { spin: 0 }); } });
  // heart eyes over his eyes once he says "love"
  if (t > lv) { const k = h.pop(t, lv, .2, 2.6); for (const q of [-1, 1]) h.heart(450 + q * 42 * .92 + 5, 620 - 122 * .92, .5 * k, C.red); }
  if (t > lv - .08) { const k = h.pop(t, lv - .08, .24, 2.4); h.bubble(660, 300, 520, 140, 'I LOVE THIS', k, 72, -1); }
  if (t > rc - .05) { const k = h.pop(t, rc - .05, .26, 2.4); at(820, 820, k, -8, () => {
    for (const q of [-1, 1]) P(`M${q * 30},40 L${q * 70},190 L${q * 20},160 L0,200Z`, C.red, 7);
    star(0, 0, 120, C.yellow, 9, 14, .8); E(0, 0, 80, 80, '#FFF9EC', 7); text('RECOMMEND', 0, -10, 26, C.ink, { font: 'Body', weight: 800 }); text('ATION', 0, 22, 26, C.ink, { font: 'Body', weight: 800 }); }); }
};

// 13 | "'I love this, and I get paid if you buy it' is a sales pitch."   same creator, same blender: price tag, coins, SALES PITCH banner
SH.s13 = (t, d) => {
  const h = SH._, lv = h.c('s13', 'love', .04 * d), pd = h.c('s13', 'paid', .34 * d), by = h.c('s13', 'buy', .47 * d), sl = h.c('s13', 'sales', .71 * d), pt = h.c('s13', 'pitch', .82 * d);
  fillBg(C.yellow); h.rays(540, 640, C.yellowD, 22, t * .25); dots(0, 1100, W, 820, 28, C.red, (u, v) => v * 1.05 - .2);
  // coins fly into his hoodie pocket from "buy"
  if (t > by) for (let i = 0; i < 10; i++) { const u = (t - by - i * .08) / .5; if (u > 0 && u < 1) h.coin(lerp(700, 470, u) + sin(i) * 40, lerp(300, 900, u) - sin(u * Math.PI) * 200, .8, u * 400); }
  const pitch = t > sl;
  h.creator(450, 620, .92, { look: pitch ? [0, 0] : [.6, .2], mouth: pitch ? 'yell' : (t > pd ? 'smirk' : 'open'), cheek: true, wide: pitch ? 1.25 : 1, brow: pitch ? 1 : 0, blink: h.blinkAt(t, 1.0),
    armL: pitch ? [-200, -60, 40, 'open'] : [-60, 200, -60], armR: [330, 140, -30], held: l => { if (l === 'back') h.blender(260, 340, .9, 4, t, { spin: pitch ? 1 : 0 }); } });
  // price tag swings down from the blender on "paid"
  if (t > pd - .05) { const u = (t - pd + .05), sw = 30 * Math.exp(-u * 3) * sin(u * 12); L(`M${710},${560} L${790 + sw * 2},${700}`, 6);
    at(790 + sw * 2, 700, h.pop(t, pd - .05, .25, 2), sw, () => { P('M-80,-50 L60,-50 L110,0 L60,50 L-80,50Z', C.red, 8); E(70, 0, 10, 10, C.yellow, 5); text('$$$', -10, 5, 54, '#FFF9EC'); }); }
  // banner on "sales"; a hard stamp on "pitch"
  if (pitch) { const k = h.pop(t, sl - .03, .25, 2); at(540, 320, k, -3, () => { P('M-420,-70 L420,-70 L380,0 L420,70 L-420,70 L-380,0Z', C.red, 10); text('SALES PITCH', 0, 6, 92, '#FFF9EC'); }); }
  if (t > pt) { const k = h.pop(t, pt, .2, 3); h.burst(180, 560, 100, '$', k, -10, '#FFF9EC', 90, C.red); }
};

// 14 | "Same blender."   two identical blenders, an equals sign stamps between them
SH.s14 = (t, d) => {
  const h = SH._, sm = h.c('s14', 'same', .06 * d), bl = h.c('s14', 'blender', .25 * d);
  fillBg(C.cream); for (let i = 0; i < 12; i++) R(i * 96 - 10, 0, 48, 1920, 0, C.creamD, 0);
  R(0, 960, W, 960, 0, C.brown, 0); dots(0, 960, W, 960, 26, C.brownD, (u, v) => v); L('M-10,960 H1100', 10);
  const k = h.pop(t + .2, 0, .25, 2);
  for (const [x, lab, col] of [[270, 'RECOMMENDATION', C.sky], [810, 'SALES PITCH', C.red]]) {
    h.blender(x, 960, .95 * k, 0, t, { spin: t > bl ? 1 : 0 });
    at(x, 1040, 1, x < 540 ? -3 : 3, () => { ctx.font = '900 40px Sign'; const w = ctx.measureText(lab).width + 50; R(-w / 2, -36, w, 72, 12, col, 7); text(lab, 0, 4, 40, '#FFF9EC'); });
  }
  if (t > sm) { const q = h.pop(t, sm, .22, 2.8); at(540, 700, q, 0, () => { R(-80, -70, 160, 46, 10, C.ink, 0); R(-80, 24, 160, 46, 10, C.ink, 0); R(-74, -64, 148, 34, 8, C.yellow, 0); R(-74, 30, 148, 34, 8, C.yellow, 0); }); }
  for (let i = 0; i < 6; i++) if (t > bl) L(`M${270 + (i % 2 ? 1 : -1) * (140 + i * 4)},${600 + i * 40} l${(i % 2 ? 1 : -1) * 30},0`, 6);
};

// 15 | "So before you trust somebody's favorite blender,"   a viewer in bed, phone light on the face; the trust meter fills
SH.s15 = (t, d) => {
  const h = SH._, tr = h.c('s15', 'trust', .25 * d), fv = h.c('s15', 'fav', .55 * d), bl = h.c('s15', 'blender', .7 * d);
  fillBg(C.night); dots(0, 0, W, H, 32, C.navy, (u, v) => .7 - v * .3);
  for (let i = 0; i < 10; i++) star(80 + rnd(i) * 900, 120 + rnd(i + 4) * 200, 10, C.cream, 0);
  // the phone, big
  phone(470, 640, 560, 720, -3, () => {
    fillBg(C.redD); h.rays(0, 40, C.red, 14, t * .2);
    h.creator(-30, 120, .7, { look: [0, 0], mouth: Math.floor(t * 7) % 2 ? 'open' : 'smile', cheek: true, blink: h.blinkAt(t, 1.1), armL: [-150, 220, 20, 'none'], armR: [150, -60, 40], held: l => l === 'front' && h.blender(190, 80, .45, 0, t, { spin: 0 }) });
    for (let i = 0; i < 4; i++) { const u = ((t * .7 + i / 4) % 1); h.heart(200 + sin(u * 9 + i) * 20, 240 - u * 420, .5 + u * .4); }
    if (t > fv - .05) { const k = h.pop(t, fv - .05, .25, 2.4); at(-160, -240, k, -8, () => { R(-120, -40, 240, 80, 14, C.yellow, 7); text('MY FAVE', 0, 4, 44, C.ink); }); }
  });
  // trust meter
  at(930, 640, 1, 0, () => { R(-46, -330, 92, 660, 30, C.ink, 8, '#FFF9EC'); const f = clamp((t - tr + .1) / (bl - tr + .2)); R(-34, 318 - 636 * f, 68, 636 * f, 22, f > .8 ? C.yellow : C.sky, 0); text('TRUST', 0, -380, 40, '#FFF9EC'); });
  // the viewer in bed, lit by the phone
  ctx.fillStyle = C.navy; ctx.fillRect(0, 1240, W, 700); P('M-20,1300 C200,1240 500,1260 1100,1230 V1960 H-20Z', C.skyD, 10); dots(0, 1240, W, 700, 24, C.navy, (u, v) => v);
  ctx.save(); ctx.globalAlpha = .25 + .05 * sin(t * 7); E(360, 1330, 300, 220, '#BFE6FE', 0); ctx.restore();
  person({ x: 360, y: 1440, s: .72, skin: C.skin[0], hair: 'bun', hairCol: C.brownD, top: C.cream, topD: C.creamDD, legs: false, look: [.5, -1], mouth: t > fv ? 'smile' : 'flat', blink: h.blinkAt(t, .6), armL: [-140, 260, 20, 'none'], armR: [140, 260, 20, 'none'] });
};

// 16 | "scroll down. Read the description."   a thumb drags the page down to the description; the link line is highlighted
SH.s16 = (t, d) => {
  const h = SH._, sc0 = h.c('s16', 'scroll', .04 * d), dn = h.c('s16', 'down', .12 * d), rd = h.c('s16', 'read', .4 * d), ds = h.c('s16', 'desc', .63 * d);
  fillBg(C.yellow); h.rays(540, 640, C.yellowD, 20, -t * .2);
  const sc = 520 * eOut((t - sc0) / .6);
  let dy = 0;
  phone(540, 660, 640, 760, 0, () => {
    fillBg('#0F1C2B');
    dy = h.page(-290, -360 - sc, 580, t, { dh: 440, hl: t > rd ? clamp((t - rd) / .35) : 0, player: (w, ph) => { fillBg(C.redD); h.creator(0, 60, .45, { look: [0, 0], armL: [-150, 220, 20, 'none'], armR: [150, -60, 40], held: l => l === 'front' && h.blender(170, 40, .35, 0, t, { spin: 0 }) }); } });
  });
  // the thumb (our mitten) dragging up
  const ty = t < sc0 ? 1100 : 1100 - 380 * eOut((t - sc0) / .6), tk = t > sc0 + .8 ? 1 - ease((t - sc0 - .8) / .3) : 1;
  if (tk > 0) at(760, ty + (1 - tk) * 300, 1.3, -20, () => { limb(0, 40, 20, 200, 40, 420, 80, C.skin[3], 9); hand(0, 0, C.skin[3], 0, 1, 'point', 1.4); });
  if (t > ds - .05) { const k = h.pop(t, ds - .05, .26, 2.2); at(300, 820, k, -12, () => { E(0, 0, 110, 110, 'rgba(255,249,236,.25)', 22); E(0, 0, 110, 110, null, 8, '#FFF9EC'); limb(80, 80, 110, 110, 170, 190, 40, C.brown, 8); }); }
  if (t > dn) { const k = h.pop(t, dn, .2, 2.6); if (t < rd) at(950, 1000, k, 0, () => { for (let i = 0; i < 3; i++) P(`M-40,${-90 + i * 50 + ((t * 120) % 50)} L0,${-50 + i * 50 + ((t * 120) % 50)} L40,${-90 + i * 50 + ((t * 120) % 50)}`, null, 14); }); }
};

// 17 | outro "[mischievously] Yeah. ... Mine too."   big ghost, a blender peeking from behind him; he points down at his own description
SH.s17 = (t, d) => {
  const h = SH._, ye = h.c('s17', 'yeah', .03 * d), mn = h.c('s17', 'mine', .25 * d), to = h.c('s17', 'too', .35 * d);
  const push = 1 + .08 * eOut((t - mn) / .35) - .02 * ease((t - mn - .6) / 1.5);
  h.cam(540, 900, push, () => {
    fillBg(C.sky); h.rays(540, 760, C.skyL, 24, t * .1); dots(0, 0, W, H, 30, C.skyD, (u, v) => v * 1.1 - .3);
    // the blender he was hiding: peeks out behind him, slides back on "Mine"
    const pk = t < mn ? eOut((t - ye - .25) / .4) : 1 - eOut((t - mn) / .3);
    if (pk > 0) h.blender(780 + pk * 110, 1300, .9, 14 + pk * 6, t, { spin: 0 });
    mascot('mine', 470, 1500, 1, 0, { shadow: false });
    if (t > ye + .3 && t < mn) { const k = h.pop(t, ye + .3, .2, 2.6); at(900, 620, k, 10, () => { star(0, 0, 70, '#FFF9EC', 7, 4, .3); }); }
    // arrows bounce down to the description
    if (t > mn) { const k = h.pop(t, mn, .25, 2.6); for (let i = 0; i < 3; i++) { const b = (t * 2.4 + i / 3) % 1; at(900, 1080 + i * 120 + b * 30, k, 0, () => P('M-60,-40 L0,20 L60,-40', null, 26, C.ink)); at(900, 1080 + i * 120 + b * 30, k, 0, () => P('M-60,-40 L0,20 L60,-40', null, 12, C.yellow)); } }
    if (t > to) { const k = h.pop(t, to, .22, 3); at(820, 420, k, -10, () => { star(0, 0, 160, C.yellow, 10, 12, .62); text('READ', 0, -24, 64, C.ink); text('IT TOO', 0, 40, 52, C.red); }); }
  });
};
