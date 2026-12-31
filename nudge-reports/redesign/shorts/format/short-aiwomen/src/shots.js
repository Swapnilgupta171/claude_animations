// ============ the Short: "She Isn't Real. She's a Hair Oil Ad." ============
// Every shot is { id, t0, t1, note, draw() } on the global clock T. Times come from the voice (wt = a word's start).
// Facts on screen only from SCRIPT.md's basis column and research/ai-humans/NOTES.md. Our own cards say they are ours.
const SHOTS = [], CHAP = [];
const REEL_CREDIT = 'KAM REDLAWSK (@kamredlawsk), INSTAGRAM, 21 DEC 2026';
const PAGE = 'MUSE-VIDEO-2.PAGES.DEV (THE CREATOR\'S PAGE)';
const TW = 474, TH = 842, TILE = [[44, 122], [562, 122], [44, 1002], [562, 1002]], STRIP_Y = 982;
// where things are in each freeze frame, as fractions of the tile (checked on tmp/check_marks.jpg)
const HANDS = [[.30, .15, .30, .10], [.50, .13, .30, .10], [.40, .17, .30, .10], [.48, .15, .30, .10]];
const BOTTLE = [[.925, .78, .065, .11], null, [.89, .79, .07, .12], [.93, .76, .06, .1]];

function storm(t) {         // a cartoon rain cloud for "bad hair day"
  at(0, 0, 1, 0, () => {
    for (let i = 0; i < 6; i++) { const y = ((t * 900 + i * 53) % 160); L(`M${-90 + i * 36},${40 + y} l-8,26`, 7, C.sky); }
    P('M-150,40 C-210,40 -210,-30 -140,-34 C-130,-100 -40,-110 -16,-62 C20,-110 110,-90 106,-28 C170,-30 180,40 120,40Z', '#8FA3B5', 9);
    at(30, 66, .55, 8 + sin(t * 30) * 4, () => P('M-20,-90 L40,-90 L10,-20 L50,-20 L-30,100 L-6,10 L-46,10Z', C.yellow, 9));
  });
}
function tileFrame(x, y, w, h, fn, o = {}) {
  const p = new Path2D(); p.roundRect(x, y, w, h, 26);
  ctx.save(); ctx.fillStyle = 'rgba(5,5,5,.4)'; ctx.translate(10, 14); ctx.fill(p); ctx.restore();
  ctx.save(); ctx.clip(p); fn(); ctx.restore();
  paint(p, null, o.lw || 12, o.col || C.ink); if (o.inner !== false) { const q = new Path2D(); q.roundRect(x + 9, y + 9, w - 18, h - 18, 18); paint(q, null, 4, o.inner || C.paper); }
}
function halftone(x, y, w, h, a = .35) { dots(x, y, w, h, 16, `rgba(5,5,5,${a})`, (u, v) => v * 1.1 - .35); }
function ink(t) { fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .95 - Math.hypot(u - .5, (v - .5) * 1.5) * 1.1); }
// the creator's page, as OUR typeset card (a real capture can replace it: put assets/img/page_muse.jpg and rebuild)
function pageCard(hi, adK) {
  ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.fillRect(-416, -372, 860, 790);
  R(-430, -390, 860, 780, 14, '#FFFDF6', 10);
  R(-430, -390, 860, 92, 14, C.ink, 0); R(-430, -320, 860, 22, 0, C.ink, 0);
  text("THE CREATOR'S PAGE", -400, -344, 40, C.paper, { align: 'left', font: 'Body', weight: 800, sp: 2 });
  at(330, -344, 1, 3, () => { R(-82, -28, 164, 56, 10, C.yellow, 5, C.paper); text('OUR CARD', 0, 2, 26, C.ink, { font: 'Body', weight: 800 }); });
  if (IM.page_muse && IM.page_muse.width) { clip(new Path2D('M-430,-298 h860 v618 h-860z'), () => img('page_muse', -430, -298, 860, 618)); }
  else {
    at(-260, -222, 1, -2, () => { R(-150, -38, 300, 76, 12, C.yellow, 6); text('Hair oil ad, India', 0, 3, 34, C.ink, { font: 'Body', weight: 800 }); });
    // the one line we show word for word; the rest of the prompt is not shown (grey bars)
    if (hi > 0) { ctx.save(); ctx.globalAlpha = .9; P(`M-392,-148 L${-392 + 790 * hi},-152 L${-392 + 790 * hi},-6 L-392,-2Z`, C.yellow, 0); ctx.restore(); }
    text('“Humidity has declared war', -380, -112, 50, C.ink, { align: 'left', font: 'Body', weight: 800 });
    text('on my hair”', -380, -46, 50, C.ink, { align: 'left', font: 'Body', weight: 800 });
    [[620, 40], [700, 98], [540, 156], [660, 214]].forEach(([w, y]) => R(-380, y, w, 26, 13, '#D9D2C4', 0));
    text('(the rest of the prompt is not shown here)', -380, 270, 26, C.grey, { align: 'left', font: 'Body', weight: 800 });
  }
  R(-430, 320, 860, 70, 0, C.ink, 0); R(-430, 318, 860, 72, 14, null, 10);
  text('Typeset by us from the page. Not a screenshot.', 0, 356, 30, C.paper, { font: 'Body', weight: 800 });
  if (adK > 0) stamp(250, -222, 'AD', -10, adK, C.red, 84);
}
// the stranger's post (our own drawing): bedroom, ceiling fan, metal bottle, hands in her hair
function feedPost(t, w, h, o = {}) {
  fillBg('#F6E3C8'); R(-w, -h, 2 * w, 2 * h, 0, '#F6E3C8', 0);
  dots(-w / 2, -h / 2, w, h, 22, C.creamD, (u, v) => v * .8);
  R(120, -300, 150, 200, 8, C.skyL, 8); L('M195,-300 v200 M120,-200 h150', 6);                               // window
  at(-40, -h / 2 + 40, 1, 0, () => { L('M0,-60 v40', 8); for (let i = 0; i < 3; i++) at(0, -20, [1, .28], t * 540 + i * 120, () => P('M0,0 C40,-14 140,-14 170,0 C140,14 40,14 0,0Z', C.brown, 6)); E(0, -20, 16, 16, C.brownD, 6); });
  R(-w / 2, 230, w, 300, 0, C.brown, 8);                                                                      // desk
  at(205, 150, 1, 0, () => { R(-26, -100, 52, 180, 18, '#B8C2C9', 7); R(-18, -126, 36, 30, 6, '#8C979E', 6); L('M-12,-80 v130', 5, '#E8EEF2'); });   // metal bottle
  person({ x: -20, y: 150, s: .9, legs: false, hair: 'long', hairCol: '#3B2416', skin: C.skin[1], top: C.red, topD: C.redD, look: o.look || [.1, .1], mouth: o.mouth || 'open', brow: .6,
    armL: [-96, -236, -80, 'mitt'], armR: [100, -240, 80, 'mitt'] });
  // the app chrome, generic: no handle, no logo
  E(-w / 2 + 56, -h / 2 + 52, 30, 30, C.sky, 5); R(-w / 2 + 100, -h / 2 + 40, 170, 24, 12, 'rgba(5,5,5,.25)', 0);
  for (let i = 0; i < 3; i++) { const y = 40 + i * 110; E(w / 2 - 58, y, 34, 34, 'rgba(5,5,5,.35)', 0); }
  P(`M${w / 2 - 58},${54} C${w / 2 - 90},34 ${w / 2 - 80},14 ${w / 2 - 58},30 C${w / 2 - 36},14 ${w / 2 - 26},34 ${w / 2 - 58},54Z`, C.red, 4);
  R(-w / 2 + 40, h / 2 - 120, 300, 22, 11, 'rgba(5,5,5,.3)', 0); R(-w / 2 + 40, h / 2 - 84, 220, 22, 11, 'rgba(5,5,5,.2)', 0);
}
function lineupFigure(x, y, n, sk, t) {
  const was = SK; SK = sk;
  person({ x, y, s: .72, legs: true, hair: 'long', hairCol: '#3B2416', skin: C.skin[1], top: C.sky, topD: C.skyD, mouth: 'flat', look: [0, .1], blink: ((t + n * .7) % 3.1) < .12 ? 1 : 0,
    armL: [-70, 150, -30, 'mitt'], armR: [70, 150, 30, 'mitt'] });
  SK = was;
}

function buildShots() {
  const S = (id, t0, t1, note, draw, cap) => { SHOTS.push({ id, t0, t1, note, draw, cap }); };
  const FZ = wt('s02', 'days'), STAMP = wt('s02', 'ai'), SRC0 = 1.2;
  const FLY = CLIP.t0 - .34, FRZ = Lt('s03') - .04;
  const segs = CLIP.segs;
  const panel0 = { cx: 540, cy: 925, w: W * .84, h: H * .84, r: -2.5 };
  // ---------------------------------------------------------------- 1 the hook: the first woman, her own video, full screen
  music('groove', 0, FZ, { drums: false, g: .8 }); music('stop', FZ, FZ + .5); music('hit', STAMP, STAMP + 1);
  music('drone', FZ + .5, CLIP.t1 + .1, { g: .45 });
  fx('pop-small-in', wt('s01', 'bad') - .02, -10); fx('reverse-whoosh-short-soft', FZ - .3, -8); fx('impact-light-firm', FZ, -4); flash(FZ);
  fx('impact-deep-hard', STAMP, -3);
  const hookPanel = (cx, cy, w, h, r, gray, sk) => {
    at(cx, cy, 1, r, () => tileFrame(-w / 2, -h / 2, w, h, () => {
      ctx.filter = gray > 0 ? `grayscale(${gray}) contrast(${1 + .15 * gray})` : 'none';
      reel(0, SRC0 + FZ, -w / 2, -h / 2, w, h, { run: false }); ctx.filter = 'none';
      if (gray > 0) { ctx.globalAlpha = gray; halftone(-w / 2, -h / 2, w, h, .28); ctx.globalAlpha = 1; }
    }, { lw: 14 * sk + 4 }));
  };
  S('hook', 0, FLY, 'Hook: her own video, full screen. Freeze on "days", stamp on "AI".', () => {
    if (T < FZ) {
      reel(0, SRC0 + T, 0, 0, W, H, { z: 1 + .05 * T / FZ });
      const c0 = wt('s01', 'bad') - .05;
      if (T > c0) at(470 + sin(T * 3) * 10, 300, pop(T, c0, .3, 2.4) * .9, sin(T * 4) * 3, () => storm(T));
      slip('VIDEO', REEL_CREDIT);
      return;
    }
    const u = T - FZ, k = outBack(u / .26, 1.6);
    fillBg(C.yellow); rays(540, 900, C.yellowD, 22, T * .15); dots(0, 0, W, H, 30, C.yellowD, (a, b) => b - .3);
    const p = panel0, w = lerp(W, p.w, k), h = lerp(H, p.h, k);
    hookPanel(p.cx, lerp(960, p.cy, k), w, h, p.r * k, clamp(u / .15), k);
    if (u < .5) { at(470, 300 - u * 200, 1 + u * 2, 0, () => { ctx.globalAlpha = clamp(1 - u * 3); storm(T); ctx.globalAlpha = 1; }); }
    if (T > STAMP) stamp(540, 640, 'AI', -12, (T - STAMP) / .3, C.red, 250);
    slip('VIDEO', REEL_CREDIT);
  }, { y: 1590 });
  // ---------------------------------------------------------------- 2+3 the four, one after another, then what matches
  segs.forEach((s, i) => { if (i) fx(i === 1 ? 'pop-medium-in' : 'pop-medium-in', s.t0 - .07, i === 1 ? -7 : -4); });
  fx('impact-light-firm', segs[2].t0 - .05, -6); fx('whoosh-fast-soft', FLY, -7); fx('impact-light-firm', CLIP.t0, -10);
  fx('impact-light-firm', FRZ, -5); flash(FRZ);
  const four = wt('s03', 'four'), sw = wt('s03', 'words'), sh = wt('s03', 'hands'), mb = wt('s03', 'metal');
  [1, 2, 3, 4].forEach(i => fx('tone-step-' + i, four + (i - 1) * .07, -13));
  fx('writing-marker-draw', sh, -9); fx('writing-marker-draw', mb, -9); fx('pop-small-in', mb + .3, -12);
  music('groove', Lt('s03') - .1, Lt('s09') - .25, { g: .9 });
  S('grid', FLY, Lt('s04') - .1, 'The four women, each in her own tile with her own sound; then frozen: same words, same hands, same bottle.', () => {
    ink(T);
    const z = 1 + .035 * go(T, sh - .05, .5) + .05 * go(T, mb - .05, .55), cx = lerp(540, 700, go(T, mb - .05, .55)), cy = lerp(960, 1180, go(T, mb - .05, .55));
    cam(cx, cy, z, () => {
      // the karaoke strip: the shared line, lit by whoever is speaking
      const live = segs.filter(s => T >= s.t0 - .02).pop();
      TILE.forEach(([x, y], i) => {
        const s = segs[i], ap = i === 0 ? CLIP.t0 : s.t0 - .07;
        if (i === 0 && T < CLIP.t0) return;   // the frozen hook is flying in (drawn last, below)
        if (T < ap) {                      // waiting: an empty slot
          const q = new Path2D(); q.roundRect(x, y, TW, TH, 26); ctx.save(); ctx.setLineDash([30, 18]); ctx.lineDashOffset = -T * 60; paint(q, 'rgba(20,52,84,.5)', 7, 'rgba(254,242,225,.45)'); ctx.restore();
          at(x + TW / 2, y + TH / 2, 1 + .06 * sin(T * 5 + i), sin(T * 2 + i) * 4, () => text('?', 0, 0, 260, 'rgba(254,242,225,.25)')); return;
        }
        const k = i === 0 ? 1 : pop(T, ap, .3, 2), talking = T >= s.t0 && T < s.t1 + .05;
        at(x + TW / 2, y + TH / 2, k, 0, () => {
          tileFrame(-TW / 2, -TH / 2, TW, TH, () => {
            if (T < FRZ) reel(i + 1, Math.max(s.src0, s.src0 + T - s.t0), -TW / 2, -TH / 2, TW, TH);
            else { img('w' + (i + 1), -TW / 2, -TH / 2, TW, TH); }
            if (T < FRZ && !talking && T > s.t1) { ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.fillRect(-TW / 2, -TH / 2, TW, TH); }
          }, { col: talking ? C.yellow : C.ink, lw: talking ? 16 : 12 });
          // her number
          const bk = 1 + bump(T, four + i * .07, .25) * .35;
          at(-TW / 2 + 52, -TH / 2 + 52, bk, -6, () => { E(0, 0, 36, 36, talking ? C.yellow : C.paper, 7); text(String(i + 1), 0, 4, 46, C.ink); });
          if (talking) for (let j = 0; j < 3; j++) { const a = (T * 3 + j / 3) % 1; ctx.globalAlpha = 1 - a; L(`M${TW / 2 - 70 + a * 40},${-TH / 2 + 30 - j * 0} q${18 + a * 24},${22 + a * 10} 0,${44 + a * 20}`, 7, C.yellow); ctx.globalAlpha = 1; }
          if (i === 0) stamp(-80, TH / 2 - 105, 'AI', -12, (T - CLIP.t0 + .02) / .25, C.red, 110);
        });
      });
      if (T < CLIP.t0) {      // the frozen hook flies into tile 1
        const u = ease((T - FLY) / .34), p = panel0, [x, y] = TILE[0];
        const w = lerp(p.w, TW, u), h = lerp(p.h, TH, u), X = lerp(p.cx, x + TW / 2, u), Y = lerp(p.cy, y + TH / 2, u);
        hookPanel(X, Y, w, h, p.r * (1 - u), 1 - u, 1);
        const sk = u < .5 ? 1 - u * 2 : 0; if (sk > .02) stamp(X, Y - lerp(285, 200, u), 'AI', -12, 1, C.red, 250 * sk);   // the stamp lifts off, then lands on the tile
      }
      // what matches, marked on the frozen frames
      TILE.forEach(([x, y], i) => {
        const [hx, hy, rx, ry] = HANDS[i]; marker(x + hx * TW, y + hy * TH, rx * TW, ry * TH, (T - sh - i * .06) / .32, C.red, 12);
        const b = BOTTLE[i]; if (b) marker(x + b[0] * TW, y + b[1] * TH, b[2] * TW, b[3] * TH, (T - mb - i * .05) / .3, C.yellow, 12, .3);
      });
      // red string between the three bottles (the second tile has no metal bottle in shot)
      const st = go(T, mb + .3, .45); if (st > 0) {
        const pts = [0, 2, 3].map(i => [TILE[i][0] + BOTTLE[i][0] * TW, TILE[i][1] + BOTTLE[i][1] * TH]);
        ctx.save(); ctx.setLineDash([22, 14]); ctx.lineCap = 'round'; ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(...pts[0]);
        const a = pts[0], b = pts[1], c = pts[2], seg1 = Math.min(1, st * 2), seg2 = clamp(st * 2 - 1);
        ctx.lineTo(lerp(a[0], b[0], seg1), lerp(a[1], b[1], seg1)); if (seg2 > 0) ctx.lineTo(lerp(b[0], c[0], seg2), lerp(b[1], c[1], seg2)); ctx.stroke(); ctx.restore();
      }
      if (T >= CLIP.t0 - .05 && T < FRZ) {      // the shared line, karaoke
        const n = segs.filter(s => T >= s.t0 - .02).length, words = live.words;
        at(540, STRIP_Y, 1, -1, () => {
          R(-510, -52, 1020, 104, 22, C.ink, 7, C.paper);
          ctx.font = '900 48px Cap'; const ws = words.map(w => w[0].replace(/[?.,]/g, '').toUpperCase()), gw = ws.map(s => ctx.measureText(s).width + 18), tot = gw.reduce((a, b) => a + b, 0), f = Math.min(1, 820 / tot);
          at(-55, 0, f, 0, () => { let X = -tot / 2; ws.forEach((s, j) => { const on = T >= words[j][1] - .02, u = clamp((T - words[j][1]) / .12); at(X + gw[j] / 2, 0, on ? 1 + .12 * (1 - u) : 1, 0, () => text(s, 0, 4, 48, on ? C.yellow : 'rgba(254,242,225,.35)', { font: 'Cap' })); X += gw[j]; }); });
          at(445, 0, 1 + bump(T, live.t0 - .02, .25) * .4, 6, () => { E(0, 0, 50, 50, C.red, 7, C.paper); text('×' + n, 0, 4, 44, C.paper); });
        });
      }
    });
    slip('VIDEO', REEL_CREDIT, 40, 62);
  }, { y: STRIP_Y, size: 96 });
  // ---------------------------------------------------------------- 4+5 the prompt: our typeset card of the creator's page
  const D0 = Lt('s04') - .1, sc5 = wt('s05', 'script'), ad5 = wt('s05', 'ad');
  fx('whoosh-medium-soft', D0 - .12, -8); fx('foley-paper-touch', D0 + .18, -8); fx('writing-highlighter', sc5, -7); fx('impact-medium-soft', ad5, -5);
  S('prompt', D0, Lt('s06') - .08, 'The creator posted the prompt (our typeset card, source named). The line is a hair oil ad script.', () => {
    const t = T - D0;
    fillBg(C.sky); rays(540, 700, C.skyL, 20, T * .08); dots(0, 0, W, H, 30, C.skyD, (u, v) => v * 1.1 - .35);
    const z = 1 + .15 * go(T, sc5 - .12, .55), ty = 0;
    cam(540, 560, z, () => {
      const k = outBack(t / .4, 1.5);
      at(540 + (1 - k) * 260, 662 + ty + (1 - k) * 900, .92, lerp(-14, -1.5, k), () => pageCard(clamp((T - sc5) / .45), (T - ad5) / .3));
    });
    nudge(T < ad5 ? 'det' : 'shock', 200, 1700, .82, { in: D0 + .15, seed: 1 });
    slip('SRC', PAGE);
  }, { y: 1150 });
  // ---------------------------------------------------------------- 6 one text box, no camera, no actor
  const E0 = Lt('s06') - .08, bx = wt('s06', 'box'), cm = wt('s06', 'camera'), ac = wt('s06', 'actor'), LINE6 = '…humidity has declared war on my hair…';
  fx('keyboard-typing-steady-medium', E0 + .05, -14); fx('click-button-medium', wte('s06', 'box') - .05, -8);
  fx('pop-medium-in', cm - .05, -9); fx('swish-medium', cm + .2, -8); fx('pop-medium-in', ac - .05, -9); fx('swish-medium', ac + .2, -8);
  S('textbox', E0, Lt('s07') - .1, 'How: one text prompt, no camera, no actor (the page: a single text prompt, no reference image).', () => {
    const t = T - E0;
    fillBg(C.yellow); rays(540, 760, '#FFE867', 22, -T * .1); dots(0, 0, W, H, 30, C.yellowD, (u, v) => v * 1.1 - .3);
    const k = pop(T, E0, .3, 1.8);
    at(540, 470, k, -1, () => {
      ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.roundRect(-444, -136, 900, 290, 34); ctx.fill();
      R(-460, -150, 920, 290, 34, C.paper, 10);
      at(-330, -150, 1, -3, () => { R(-140, -30, 280, 60, 12, C.ink, 0); text('TEXT PROMPT', 0, 3, 30, C.paper, { font: 'Body', weight: 800, sp: 2 }); });
      const n = Math.floor(clamp((t - .05) / 1.05) * LINE6.length), s = LINE6.slice(0, n);
      ctx.font = '800 50px Body'; const cut = s.length > 22 ? s.lastIndexOf(' ', 22) : -1;
      const l1 = cut > 0 ? s.slice(0, cut) : s, l2 = cut > 0 ? s.slice(cut + 1) : '';
      text(l1, -400, -30, 50, C.ink, { align: 'left', font: 'Body', weight: 800 }); text(l2, -400, 44, 50, C.ink, { align: 'left', font: 'Body', weight: 800 });
      const lw = ctx.measureText(l2 || l1).width; if ((T * 2) % 1 < .6) R(-400 + lw + 6, (l2 ? 44 : -30) - 30, 6, 60, 0, C.ink, 0);
    });
    const bk = 1 + bump(T, wte('s06', 'box') - .05, .22) * -.12;
    at(540, 700, pop(T, E0 + .15, .3, 2) * bk, 0, () => { R(-170, -46, 340, 92, 46, C.red, 8); text('GENERATE', 0, 4, 44, C.paper); });
    at(540, 800, 1, 0, () => { if (T > E0 + .3) { text('“single text prompt … no reference image”', 0, 0, 34, C.ink, { font: 'Body', weight: 800 }); text("the creator's page", 0, 42, 26, C.grey, { font: 'Body', weight: 800 }); } });
    // the camera and the actor, crossed out
    if (T > cm - .05) at(290, 1060, pop(T, cm - .05, .3, 2.2), -6, () => {
      R(-150, -95, 300, 190, 26, C.ink, 9, C.ink); R(-70, -130, 120, 50, 12, C.ink, 8); E(10, 0, 70, 70, C.grey, 9); E(10, 0, 38, 38, C.sky, 7); E(-4, -14, 12, 12, '#fff', 0); E(110, -62, 14, 14, C.red, 0);
      cross(0, 0, 1, (T - cm - .18) / .3);
    });
    if (T > ac - .05) at(790, 1060, pop(T, ac - .05, .3, 2.2), 5, () => {
      person({ x: 0, y: 70, s: .85, legs: false, hair: 'side', top: C.sky, topD: C.skyD, mouth: 'smile', armL: [-110, 200, 20, 'none'], armR: [110, 200, 20, 'none'] });
      cross(0, -40, 1, (T - ac - .18) / .3);
    });
    slip('SRC', PAGE);
  }, { y: 1330 });
  // ---------------------------------------------------------------- 7 the goal, word for word
  const F0 = Lt('s07') - .1, qw = ['looks', 'like', 'a', 'real', 'tiktok', 'not', 'an', 'ad'].map(k => wt('s07', k)), peel = wt('s07', 'not');
  fx('whoosh-fast-soft', F0 - .1, -8); fx('pop-small-in', qw[3], -11); fx('reverse-whoosh-short-soft', peel - .05, -7); fx('writing-pen-write', qw[7], -10);
  S('quote', F0, Lt('s08') - .1, 'The goal, word for word from the page: "Looks like a real TikTok, not an ad."', () => {
    const t = T - F0;
    fillBg(C.red); rays(540, 700, C.redD, 20, T * .1); dots(0, 0, W, H, 30, C.redDD, (u, v) => v * 1.1 - .35);
    at(300, 330, pop(T, F0 + .12, .26, 2.4), -4, () => { R(-180, -40, 360, 80, 12, C.yellow, 7); text('IN THEIR WORDS', 0, 3, 40, C.ink, { font: 'Body', weight: 800, sp: 2 }); });
    const k = outBack(t / .35, 1.6);
    at(540, 720 + (1 - k) * 700, 1, lerp(8, -1.5, k), () => {
      ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.fillRect(-430, -290, 890, 620);
      R(-450, -310, 900, 620, 16, C.paper, 10);
      text('“', -360, -200, 260, C.red);
      const on = i => T >= qw[i] - .02;
      const row = (ids, strs, y, col, size) => { ctx.font = `900 ${size}px Sign`; const ws = strs.map(q => ctx.measureText(q).width), gap = size * .3, tot = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); let X = -tot / 2;
        ids.forEach((i, j) => { const cx = X + ws[j] / 2; X += ws[j] + gap; if (!on(i)) return; const u = clamp((T - qw[i]) / .14); at(cx, y + (1 - u) * 20, lerp(.6, 1, outBack(u, 2.4)), 0, () => text(strs[j], 0, 0, size, typeof col === 'function' ? col(j) : col)); }); return [-tot / 2, tot / 2]; };
      row([0, 1, 2], ['Looks', 'like', 'a'], -110, C.ink, 100);
      if (on(3)) { const u = clamp((T - qw[3]) / .16), s = on(4) ? 'REAL TIKTOK,' : 'REAL'; ctx.font = '900 96px Sign'; const w = ctx.measureText(s).width + 60; at(0, 22, lerp(.6, 1, outBack(u, 2.4)), -2, () => { R(-w / 2, -62, w, 124, 18, C.ink, 0); text(s, 0, 6, 96, C.yellow); }); }
      const [ax, bx2] = row([5, 6, 7], ['not', 'an', 'ad.”'], 160, j => j === 2 ? C.red : C.ink, 100);
      if (on(7)) { const u = clamp((T - qw[7] - .05) / .3); L(`M${ax},${218} q${(bx2 - ax) / 2 * u},${12 * u} ${(bx2 - ax) * u},-4`, 12, C.red); }
      // the AD sticker on the corner peels off on "not an ad"
      const pu = clamp((T - peel) / .6);
      at(350 + pu * 160, -300 + pu * pu * 1500, 1, 12 + pu * 160, () => { if (pu < 1) { R(-80, -46, 160, 92, 14, C.red, 8, C.ink); text('AD', 0, 6, 70, C.paper); } });
    });
    nudge('point', 200, 1700, .82, { in: F0 + .1, seed: 2 });
    slip('SRC', PAGE);
  }, { y: 1150 });
  // ---------------------------------------------------------------- 8 who made them: at least two traced, two not said
  const G0 = Lt('s08') - .1, two = wt('s08', 'two'), made = wt('s08', 'made'), oth = wt('s08', 'other'), nob = wt('s08', 'nobodys');
  fx('pop-medium-in', two - .03, -9); fx('pop-small-in', made, -9); fx('pop-small-in', made + .12, -9); fx('appear-poof', oth, -8); fx('appear-poof', oth + .14, -8);
  S('who', G0, Lt('s09') - .05, 'At least two traced to one creator (Yahoo, 21 Dec 2026); the other two: not said. Our identical drawn figures, not the real women.', () => {
    const t = T - G0;
    fillBg(C.cream); dots(0, 0, W, H, 26, C.creamD, (u, v) => v * 1.1 - .2);
    for (let i = 0; i < 9; i++) { const y = 520 + i * 72; L(`M40,${y} H1040`, i % 2 ? 3 : 6, 'rgba(91,83,73,.5)'); if (i % 2 === 0) text(`${7 - i / 2}'`, 70, y - 22, 30, C.grey, { font: 'Body', weight: 800 }); }
    const unk = n => n >= 3 && T > oth;
    [150, 390, 630, 870].forEach((x, i) => {
      const n = i + 1, k = pop(T, G0 + i * .05, .3, 2);
      at(x, 0, 1, 0, () => at(0, 0, [1, k], 0, () => lineupFigure(0, 700, n, unk(n) && ((T - oth) * 6 % 1 < .5 || T > oth + .35), T)));
      if (n <= 2) { const tk = pop(T, made + (n === 2 ? .12 : 0), .3, 2.4); if (T > made) at(x, 420, tk, wobble(T, made, 12, 3) * 14 - 4, () => { L('M0,-60 L0,-30', 5); R(-100, -30, 200, 96, 10, C.yellow, 7); E(0, -14, 8, 8, C.ink, 0); text('ONE TEXT', 0, 12, 32, C.ink, { font: 'Body', weight: 800 }); text('PROMPT', 0, 46, 32, C.ink, { font: 'Body', weight: 800 }); }); }
      if (unk(n)) { const qk = pop(T, oth + (n === 4 ? .14 : 0), .3, 2.6); at(x, 440 + sin(T * 4 + n) * 8, qk, 0, () => { E(0, 0, 66, 66, C.paper, 8); text('?', 0, 8, 100, C.red); }); }
    });
    if (T > two - .03) at(540, 318, pop(T, two - .03, .3, 2.2), -2, () => { const s = T > oth ? '2 TRACED · 2 NOT SAID' : 'AT LEAST 2 OF 4'; ctx.font = '900 54px Sign'; const w = ctx.measureText(s).width + 70; R(-w / 2, -48, w, 96, 14, C.ink, 0); text(s, 0, 4, 54, T > oth ? C.paper : C.yellow); });
    if (T > oth) nudge('shrug', 200, 1700, .82, { in: oth + .1, seed: 3 });
    slip('SRC', 'YAHOO STYLE CANADA, 21 DEC 2026');
    text('Our drawing, not the real women', 800, 1120, 26, C.grey, { font: 'Body', weight: 800 });
  }, { y: 1225 });
  // ---------------------------------------------------------------- 9 your feed: a stranger in her bedroom
  const H0 = Lt('s09') - .05, tr = wt('s09', 'tried'), ck = wt('s10', 'check');
  music('stop', Lt('s09') - .25, Lt('s09') + .05); music('groove', Lt('s09') + .05, ck, { drums: false, g: .7 }); music('riser', wt('s09', 'everything') - .3, ck);
  fx('swipe-medium-firm', H0, -7); fx('pop-medium-in', tr - .04, -9);
  const PH = { x: 540, y: 590, w: 540, h: 920 };
  const phoneAt = (x, y, s, r, t) => at(x, y, s, r, () => phone(0, 0, PH.w, PH.h, 0, () => {
    const sc = ease((t + .05) / .35);
    at(0, (1 - sc) * PH.h, 1, 0, () => feedPost(T, PH.w, PH.h));
    if (sc < 1) at(0, -sc * PH.h, 1, 0, () => { R(-PH.w, -PH.h, 2 * PH.w, 2 * PH.h, 0, C.skyD, 0); E(0, -60, 120, 120, C.yellow, 8); text('cat video', 0, 150, 40, C.paper, { font: 'Body', weight: 800 }); });
  }));
  S('feed', H0, ck - .03, 'Back to your feed: a stranger in her bedroom (our drawing) says she has tried everything.', () => {
    const t = T - H0;
    fillBg(C.sky); rays(540, 700, C.skyL, 20, -T * .08); dots(0, 0, W, H, 30, C.skyD, (u, v) => v * 1.1 - .35);
    phoneAt(PH.x, PH.y, 1, 2.5, t);
    if (T > tr - .04) at(760, 300, pop(T, tr - .04, .3, 2.4), 4, () => { P('M-230,-70 H230 V70 H-40 L-120,140 L-100,70 H-230Z', C.paper, 9); text("I've tried", 0, -22, 50, C.ink); text('EVERYTHING', 0, 34, 58, C.red); });
    for (let i = 0; i < 5; i++) { const a = ((T - H0) * .7 + i / 5) % 1; if (t > .4) at(790 + sin(a * 9 + i) * 26, 1000 - a * 500, .6 + a * .4, 0, () => { ctx.globalAlpha = 1 - a; P('M0,30 C-60,-10 -40,-60 0,-26 C40,-60 60,-10 0,30Z', C.red, 6); ctx.globalAlpha = 1; }); }
    nudge('detv', 200, 1700, .82, { in: H0 + .15, seed: 4 });
  }, { y: 1150 });
  // ---------------------------------------------------------------- 10 the big-detective ending
  const I0 = ck - .03, ex = wt('s10', 'existing'), END = Le('s10'), tried = wt('s10', 'tried');
  fx('boom-hit-medium', I0, -6); fx('swish-medium', tried - .1, -10); fx('digital-glitch-clear', ex, -8); fx('swish-medium', END + .32, -9); flash(ex);
  music('hit', ex, ex + 1.2, { g: .8 });
  const GX = 450, GY = 1700, GS = .86;
  S('detective', I0, TOTAL, 'Big detective: check she has tried existing. The magnifier finds the pixels, then turns to us.', () => {
    const t = T - I0;
    ink(T);
    const ck2 = outBack(t / .3, 2) * (1 + sin(T * 2.4) * .012);
    if (ck2 > 0) { const p = new Path2D(); p.arc(540, 880, 500 * ck2, 0, TAU); paint(p, C.yellow, 0); clip(p, () => dots(40, 380, 1000, 1000, 28, C.yellowD, (u, v) => v * 1.25 - .2)); paint(p, null, 12, C.ink); }
    // the phone shrinks to the top right
    const pu = ease(t / .4), px = lerp(540, 800, pu), py = lerp(640, 430, pu), ps = lerp(1, .42, pu);
    phoneAt(px, py, ps, lerp(2.5, 9, pu), 9);
    const st = T < END + .3 ? 'bigside' : 'bigsus';
    const up = go(T, tried - .12, .4), eye = go(T, END + .32, .35);
    nudge(st, GX, GY, GS, { in: I0, seed: 5, shadow: false, front: (im, g) => {
      // lens position in rig canvas units (origin = tail tip): low by his side -> over the phone -> at his own eye
      const toC = (sx, sy) => [(sx - GX) / GS, (sy - GY) / GS];
      const low = toC(820, 1330), ph = toC(px - 10, py + 40), ey = [211, -687];
      let lx = lerp(low[0], ph[0], up), ly = lerp(low[1], ph[1], up); lx = lerp(lx, ey[0], eye); ly = lerp(ly, ey[1], eye);
      ly += sin(T * 2.4) * 8;
      const tilt = lerp(-18, -30, up) + eye * 40, a = tilt * Math.PI / 180, gx = lx - sin(a) * 265, gy = ly + cos(a) * 265;
      prop('relaxed', -282, -352 + sin(T * 2.4) * 8, .92, sin(T * 3) * 3, 'L');
      ctx.save(); const c = new Path2D(); c.arc(lx, ly, 112, 0, TAU); ctx.clip(c);
      if (eye > .3) { ctx.fillStyle = C.ink; ctx.fillRect(lx - 130, ly - 130, 260, 260); const m = 1.4; ctx.translate(lx, ly); ctx.scale(m, m); ctx.translate(-ey[0], -ey[1]); ctx.drawImage(im, -g[0], -g[1]); }
      else if (up > .6 && T > ex - .05) {   // through the lens: she is made of pixels
        ctx.fillStyle = C.sky; ctx.fillRect(lx - 130, ly - 130, 260, 260);
        for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const v = rnd(i * 13 + j * 7 + Math.floor(T * 12)); ctx.fillStyle = v < .35 ? C.skin[1] : v < .55 ? '#3B2416' : v < .75 ? C.red : '#F6E3C8'; ctx.fillRect(lx - 126 + i * 28, ly - 126 + j * 28, 27, 27); }
        ctx.fillStyle = 'rgba(76,188,252,.25)'; for (let y = -130; y < 130; y += 10) ctx.fillRect(lx - 130, ly + y + (T * 80 % 10), 260, 3);
        text('AI', lx, ly + 6, 110, C.paper, { lw: 18 });
      } else { ctx.fillStyle = 'rgba(191,230,254,.35)'; ctx.fillRect(lx - 130, ly - 130, 260, 260); }
      ctx.restore();
      ctx.save(); ctx.globalAlpha = .8; E(lx - 56, ly - 62, 30, 11, '#FFFFFF', 0, null, -.75); ctx.restore();
      prop('magnifier', gx, gy, 290 / 324, tilt); prop('grip', gx, gy, .92, tilt * .5 - 9, 'R');
    } });
  }, { y: 1660 });
  CHAP.push([0, 'Hook'], [CLIP.t0, 'The four'], [Lt('s03'), 'Same everything'], [Lt('s04'), 'The prompt'], [Lt('s06'), 'No camera'], [Lt('s07'), 'The goal'], [Lt('s08'), 'Who made them'], [Lt('s09'), 'Your feed'], [I0, 'Detective ending']);
}
