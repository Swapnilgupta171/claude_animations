// Short 8 "This MrBeast Clip Had One Weird Rule".  draw(t, d): t = seconds into the shot; c(line, word) = when it is said.
// Source (SCRIPTS.md): Bloomberg, 28 Oct 2025, read in the Spokesman-Review reprint: the Druski dunk clip, the 11.5 ft hoop, the King of Meat
// character under the clip as a campaign requirement, Amazon's game, one of his sponsors, a clip account. Never say hidden or undisclosed.
// MrBeast appears only as the CC BY photo cut-out (Tyren Redd), moved and tilted as a sticker, never animated; credit slip on every shot with it.
// Druski and the game character are our own generic drawings: no likeness, no game art, no platform or store logos.
const BB = 'BLOOMBERG, 28 OCT 2025', PHC = ['PHOTO Tyren Redd', 'CC BY 4.0, cut out'];
const B8 = { img: null };
(() => {
  // the photo sticker: centre x, y; width w
  B8.beast = (x, y, w, r = 0) => { const im = B8.img; if (!im) return; const h = w * im.height / im.width; at(x, y, 1, r, () => { ctx.save(); ctx.shadowColor = 'rgba(5,5,5,.35)'; ctx.shadowOffsetY = 10; ctx.shadowBlur = 0; ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }); };
  // a basketball hoop: base at x, y (floor), rim at height hh (units), s scale
  B8.hoop = (x, y, s, hh = 620, o = {}) => at(x, y, s, 0, () => {
    R(-14, -hh - 60, 28, hh + 60, 6, C.grey, 7); R(-60, -6, 120, 20, 8, C.ink, 0);
    R(-150, -hh - 200, 160, 190, 10, '#FFF9EC', 8); R(-110, -hh - 140, 80, 70, 4, null, 6, C.red);
    E(-190, -hh, 60, 14, null, 10, C.orange); for (let i = 0; i < 5; i++) L(`M${-240 + i * 25},${-hh + 8} l${8 - i * 2},70`, 4, '#FFF9EC');
    if (o.tape) { const u = o.tape; L(`M60,0 V${-hh * u}`, 14, C.yellow); for (let k = 0; k < 12; k++) if (k / 11.5 <= u) L(`M60,${-k * hh / 11.5} h26`, 5); }
  });
  // the comedian (our generic drawing, no likeness): jump 0..1
  B8.comic = (x, y, s, jump = 0, o = {}) => { const j = Math.sin(clamp(jump) * Math.PI); y -= 515 * s; person({ x, y: y - j * 260 * s, s, skin: C.skin[4], hair: 'short', hairCol: C.ink, top: C.sky, topD: C.skyD, look: o.look || [.6, -.6], mouth: o.mouth || 'open',
    legs: true, step: j * 2, armL: [-150, 200, 20], armR: j > .2 ? [120, -260, -20] : [150, 240, 20] }); if (j > .2) E(x + 120 * s, y - j * 260 * s - 300 * s, 46 * s, 46 * s, C.orange, 7); };
  // our own little game hero (NOT the game's art): a round ham with a bone, helmet and boots
  B8.hero = (x, y, s, t, o = {}) => at(x, y, s, o.r || 0, () => {
    const st = Math.sin(t * 22) * (o.air ? 0 : 1);
    for (const q of [-1, 1]) R(q * 24 - 16 + st * q * 8, 40, 32, 40, 8, C.ink, 0);
    P('M-60,20 C-70,-50 -30,-80 10,-74 C60,-70 76,-20 60,30 C46,62 -46,62 -60,20Z', C.brown, 8); clip(new Path2D('M-60,20 C-70,-50 -30,-80 10,-74 C60,-70 76,-20 60,30 C46,62 -46,62 -60,20Z'), () => dots(-70, -80, 150, 140, 12, C.brownD, (u) => u - .3));
    L('M40,-50 L84,-96', 18, '#FFF9EC'); E(90, -104, 14, 14, '#FFF9EC', 6); E(80, -110, 12, 12, '#FFF9EC', 6);
    P('M-50,-50 C-46,-96 40,-100 44,-50Z', C.grey, 7); E(10, -10, 12, 14, '#FFF9EC', 5); E(14, -9, 5, 6, C.ink, 0);
  });
  // the scrolling game strip in a box w x hh (origin top-left); crates stream left; the hero hops them
  B8.game = (t, w, hh, o = {}) => { R(0, 0, w, hh, 0, o.bg || C.skyL, 0); dots(0, 0, w, hh, 18, o.dot || '#9FD2F2', (u, v) => v - .3);
    const g = hh * .78, sp = w * .55, per = .9; R(0, g, w, hh - g, 0, C.brown, 0); L(`M0,${g} H${w}`, 6);
    for (let i = -1; i < 4; i++) { const x = ((i * per * sp - t * sp) % (4 * per * sp) + 4 * per * sp) % (4 * per * sp) - 40; R(x, g - 54, 54, 54, 6, C.yellowD, 6); L(`M${x + 6},${g - 48} l42,42 M${x + 48},${g - 48} l-42,42`, 4); }
    const ph = (t % per) / per, air = ph > .55; const jy = air ? Math.sin((ph - .55) / .45 * Math.PI) * hh * .28 : 0;
    B8.hero(w * .3, g - 46 - jy, hh / 330, t, { air }); };
  // a vertical Short: the clip on top, the game strip below; no platform logos; generic side buttons
  B8.short = (x, y, w, r, t, o = {}) => { const hh = w * 16 / 9; phone(x, y, w, hh, r, () => {
    const top = -hh / 2, split = top + hh * (o.split || .58);
    at(0, 0, 1, 0, () => { R(-w / 2, top, w, split - top, 0, C.creamD, 0); dots(-w / 2, top, w, split - top, 16, C.creamDD, (u, v) => v - .2); if (o.clip) o.clip(-w / 2, top, w, split - top); });
    at(-w / 2, split, 1, 0, () => B8.game(o.gt ?? t, w, top + hh - split, o));
    if (o.ui !== false) { for (const [k, yy] of [['h', -.06], ['c', .06], ['s', .18]]) at(w / 2 - 50, yy * hh, 1, 0, () => { E(0, 0, 30, 30, 'rgba(5,5,5,.4)', 0); if (k === 'h') K.heart(0, 4, .55, '#FFF9EC'); else if (k === 'c') R(-16, -12, 32, 24, 8, '#FFF9EC', 0); else P('M-14,10 L14,-2 L-14,-14Z', '#FFF9EC', 0); });
      R(-w / 2 + 24, hh / 2 - 130, 200, 22, 10, 'rgba(255,249,236,.8)', 0); E(-w / 2 + 40, hh / 2 - 170, 22, 22, C.red, 4); R(-w / 2 + 72, hh / 2 - 182, 150, 22, 10, 'rgba(255,249,236,.9)', 0); }
  }); return hh; };
  // the clip itself in a box (x0, y0, w, h): sticker left, hoop right, comedian jumping
  B8.clipScene = (t, x0, y0, w, h, o = {}) => { R(x0, y0 + h * .78, w, h * .22, 0, '#D9B98A', 0); L(`M${x0},${y0 + h * .78} H${x0 + w}`, 5);
    B8.hoop(x0 + w * .84, y0 + h * .8, h / 900, 620); B8.comic(x0 + w * .56, y0 + h * .8, h / 1300, o.jump ?? ((t * .7) % 1 > .5 ? ((t * .7) % 1 - .5) * 2 : 0), { look: [.8, -.6] });
    B8.beast(x0 + w * .22, y0 + h * .55, w * .38, -4); };
  B8.label = (x, y, txt, r = 0, size = 30) => at(x, y, 1, r, () => { ctx.font = `800 ${size}px Body`; const tw = ctx.measureText(txt).width + 28; R(-tw / 2, -size * .8, tw, size * 1.6, 8, '#FFF9EC', 5); text(txt, 0, 2, size, C.ink, { font: 'Body', weight: 800 }); });
})();

const SHORT = {
  title: 'This MrBeast Clip Had One Weird Rule',
  load: async () => { const i = new Image(); i.src = 'photo/mrbeast_cut.png'; await i.decode(); B8.img = i; },
  timing: { lead: .25, gap: .04, tail: 2.0, pause: { s02: .08, s05: .1, s08: .45, s13: .3, s14: .3, s15: .45, s16: .2, s17: .35, s18: .55 } },
  say: {
    s01: 'MRBEAST*|DARES*|a COMEDIAN*|to DUNK*', s02: 'But|LOOK*|UNDER*|the CLIP*', s03: "It's a|YOUTUBE*|SHORT*",
    s04: 'MRBEAST*|DRUSKI*|and a|HOOP*|ELEVEN*|and a HALF*|FEET*|HIGH*', s05: "POSTED*|by SOME*|ACCOUNT*|you DON'T*|FOLLOW*",
    s06: "And|UNDERNEATH*|there's a|LITTLE*|VIDEO GAME*|CHARACTER*|JUMPING*|over STUFF*",
    s07: "You've|SEEN* that|a THOUSAND*|TIMES*|It's just|THERE*|to KEEP*|your EYES*|BUSY*|RIGHT?*", s08: 'BLOOMBERG*|LOOKED*|into it',
    s09: "The GAME*|is CALLED|KING*|of MEAT*|It's|AMAZON'S*", s10: 'And it was|ONE*|of his|SPONSORS*', s11: 'PUTTING* it|THERE*|was a|REQUIREMENT*',
    s12: 'It was|in the|INSTRUCTIONS*|for the|PEOPLE*|MAKING*|the CLIPS*', s13: "Was it|LABELED*|as an AD?*|The STORY*|DOESN'T*|SAY*",
    s14: 'So WHY*|PUT* it|DOWN*|THERE?', s15: 'BECAUSE*|you CAME*|for the|DUNK*', s16: "You'd|ARGUE*|with an AD*|You DON'T*|ARGUE|with|WALLPAPER*",
    s17: "NEXT* TIME|there's a|GAME*|UNDER*|the CLIP*", s18: "ASK*|WHO'S*|PLAYING*" },
  chapters: [[0, 'hook'], ['s03', 'the clip'], ['s07', 'turn: just filler?'], ['s08', 'what Bloomberg found'], ['s14', 'why'], ['s17', 'kicker']],
  hits: [[['s01', 'dunk'], 6], [['s07', 'right'], 5], [['s11', 'requirement'], 7], [['s16', 'wallpaper'], 5]],
  music: { bpm: 104, db: -19, modes: [[0, 'drive'], ['s03', 'full'], ['s07', 'light'], [['s07', 'right'], 'stop', -.1], ['s08', 'dark'], ['s09', 'full'], ['s13', 'dark'], [['s15', null], 'stop', -.4], ['s15', 'light'], ['s17', 'dark'], [['s18', null], 'stop', -.3], ['s18', 'full']] },
  sfx: [
    [['s01', 'dares'], 'whoosh-fast-medium', -11], [['s01', 'dunk'], 'boom-hit-soft', -9],
    [['s02', 'look'], 'swipe-medium-soft', -9], [['s02', 'clip'], 'digital-blip-clear', -12],
    [['s03', 'short'], 'pop-medium-in', -10], [['s04', 'hoop'], 'move-bounce', -10], [['s04', 'eleven'], 'props-tape', -10], [['s04', 'high'], 'impact-light-firm', -10],
    [['s05', 'account'], 'notification-message-in-soft', -12], [['s05', 'follow'], 'click-button-soft', -12],
    [['s06', 'underneath'], 'swipe-fast-soft', -10], [['s06', 'jumping'], 'move-spring', -12], [['s06', 'stuff'], 'pop-small-bubble', -12],
    [['s07', 'thousand'], 'data-countup-short', -14], [['s07', 'busy'], 'move-spin', -13], [['s07', 'right'], 'bass-808-short', -9],
    [['s08', 'bloomberg'], 'props-page-turn', -9], [['s08', 'looked'], 'digital-scan-subtle', -13],
    [['s09', 'king'], 'notification-success-fanfare', -14], [['s09', 'amazons'], 'impact-medium-soft', -9],
    [['s10', 'sponsors'], 'click-snap-firm', -10], [['s11', 'requirement'], 'impact-heavy-soft', -9],
    [['s12', 'instructions'], 'foley-paper-slide', -9], [['s12', 'clips'], 'notification-message-out-soft', -13],
    [['s13', 'ad'], 'notification-attention-soft', -12], [['s13', 'doesnt'], 'notification-failure-wobble', -12],
    [['s14', 'down'], 'reverse-whoosh-medium-soft', -9], [['s15', 'dunk'], 'boom-hit-soft', -10],
    [['s16', 'argue'], 'notification-error-soft', -13], [['s16', 'wallpaper'], 'shimmer-medium-soft', -12],
    [['s17', 'game'], 'digital-blip-subtle', -12], [['s18', 'playing'], 'bass-808-short', -8], [['s18', 'playing', 0, 't1'], 'pop-large-bubble', -12, .25],
  ],
  shots: [],
};
const S8 = SHORT.shots;

// 01 | "MrBeast dares a comedian to dunk."  hook: the clip fills the frame; the comedian jumps on "dunk"
S8.push({ at: 's01', src: BB, credit: PHC, note: 'the clip: MrBeast photo, our comedian, the hoop; dunk', draw: (t, d) => {
  K.halfBg(C.red, C.redD, (u, v) => v - .15); K.rays(540, 600, 'rgba(255,249,236,.12)', 18, t * .2);
  const dk = c('s01', 'dunk'), dr = c('s01', 'dares');
  R(-20, 1000, 1120, 1000, 0, '#D9B98A', 0); dots(-20, 1000, 1120, 400, 22, C.creamDD, (u, v) => v); L('M-20,1000 H1100', 10);
  B8.hoop(880, 1010, .72, 620); B8.comic(560, 1010, .95, clamp((t - dk + .25) / .7), { look: [.8, -.6], mouth: t > dk ? 'yell' : 'open' });
  at(250, 560 + bump(t, dr, .3) * -30, 1, 0, () => B8.beast(0, 0, 400, -5 + wobble(t, dr, 20, 6) * 5));
  if (t > dk + .1) K.burst(800, 760, 120, 'DUNK!', K.pop(t, dk + .1, .25, 2.4), 8, C.yellow, 50);
} });
// 02 | "But look under the clip."  pull back: it's a phone; camera tilts down to the strip under it
S8.push({ at: 's02', src: BB, credit: PHC, note: 'pull back to the phone; tilt down to what is under the clip', draw: (t, d) => {
  fillBg(C.ink); dots(0, 0, W, H, 30, C.night, (u, v) => .8 - v); const lk = c('s02', 'look'), cl = c('s02', 'clip');
  const z = kf(t, [[0, 1.5], [lk, 1.05, eOut]]), ty = kf(t, [[lk, 0], [cl, -260, ease]]);
  K.cam(540, 760, z, () => { at(0, ty, 1, 0, () => B8.short(540, 900, 560, 0, t, { clip: (x0, y0, w, h) => B8.clipScene(t, x0, y0, w, h) })); });
  if (t > cl) at(540, 938, K.pop(t, cl, .25), 0, () => { ctx.lineWidth = 14; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.ellipse(0, 0, 330, 210, 0, 0, TAU); ctx.stroke(); });
}, capY: 1520 });
// 03 | "It's a YouTube Short."  the whole Short, straight on, a SHORT tag
S8.push({ at: 's03', src: BB, credit: PHC, note: 'a vertical Short (no platform logos)', draw: (t, d) => {
  K.halfBg(C.sky, C.skyD, (u, v) => v - .2); const sh = c('s03', 'short');
  B8.short(540, 680, 420 * K.pop(t, 0, .3, 1.6), 3, t, { clip: (x0, y0, w, h) => B8.clipScene(t, x0, y0, w, h) });
  if (t > sh) at(200, 600, K.pop(t, sh, .25, 2.4), -8, () => { R(-120, -50, 240, 100, 20, C.red, 9); text('SHORT', 0, 6, 60, '#FFF9EC'); });
}, capY: 1180 });
// 04 | "MrBeast, Druski, and a hoop eleven and a half feet high."  roll call: sticker, our comedian, then a tape measures the hoop
S8.push({ at: 's04', src: BB, credit: PHC, note: 'roll call; tape measures the hoop: 11.5 ft (a normal rim is 10 ft)', draw: (t, d) => {
  K.halfBg(C.yellow, C.yellowD, (u, v) => v - .2); const mb = c('s04', 'mrbeast'), dr = c('s04', 'druski'), ho = c('s04', 'hoop'), el = c('s04', 'eleven'), hi = c('s04', 'high');
  R(-20, 1040, 1120, 900, 0, '#D9B98A', 0); L('M-20,1040 H1100', 10);
  at(190, 660, K.pop(t, mb - .1, .25), -6, () => B8.beast(0, 0, 290)); B8.label(190, 860, 'MRBEAST', -4);
  if (t > dr - .1) { B8.comic(470, 1040, .62 * K.pop(t, dr - .1, .25), 0, { look: [.6, 0], mouth: 'smile' }); B8.label(470, 1075, 'OUR DRAWING', 3, 24); }
  if (t > ho - .1) { const tp = clamp((t - el) / (hi - el + .2)); at(760, 1040, K.pop(t, ho - .1, .25), 0, () => B8.hoop(0, 0, .95, 640, { tape: tp }));
    L('M580,' + (1040 - 640 * .95 / 11.5 * 10) + ' h360', 6, C.grey); if (tp > .2) at(880, 1040 - 640 * .95 / 11.5 * 10 + 34, 1, 0, () => text('10 FT RIM', 0, 0, 28, C.grey, { font: 'Body', weight: 800 }));
    if (t > hi) at(390, 400, K.pop(t, hi, .25, 2.4), -4, () => { R(-140, -54, 280, 108, 20, C.ink, 0); text('11.5 FT', 0, 6, 70, C.yellow); }); }
}, capY: 1180 });
// 05 | "Posted by some account you don't follow."  account card; the FOLLOW button stays unpressed; Nudge skeptical
S8.push({ at: 's05', src: BB, note: 'posted by a clip account you do not follow', draw: (t, d) => {
  K.halfBg(C.cream, C.creamD, (u, v) => v * 1.3 - .4); const ac = c('s05', 'account'), fo = c('s05', 'follow');
  at(540, 640, K.pop(t, 0, .3), -2, () => { R(-380, -170, 760, 340, 30, '#FFF9EC', 10); E(-250, -40, 80, 80, C.sky, 8); text('?', -250, -34, 90, '#FFF9EC', { lw: 8 });
    R(-140, -90, 380, 40, 18, C.creamD, 0); R(-140, -20, 260, 30, 14, C.creamD, 0); text('CLIP ACCOUNT', 30, -68, 34, C.ink, { font: 'Body', weight: 800 });
    const pr = t > fo ? 1 + .06 * bump(t, fo, .3) : 1; at(160, 80, pr, 0, () => { R(-120, -38, 240, 76, 38, C.red, 7); text('FOLLOW', 0, 4, 40, '#FFF9EC'); });
    if (t > fo + .2) at(160, 80, K.pop(t, fo + .2, .25), 0, () => { L('M-140,-50 L140,50', 12, C.ink); }); });
  nudge('skep', 236, 1690, { seed: 1 });
} });
// 06 | "And underneath, there's a little video game character, jumping over stuff."  the strip, big: our hero hops crates
S8.push({ at: 's06', note: 'the strip under the clip, big (our drawing, not the game art)', draw: (t, d) => {
  fillBg(C.navy); dots(0, 0, W, H, 30, C.night, (u, v) => v - .2); const li = c('s06', 'little'), ju = c('s06', 'jumping');
  at(540, 330, 1, 0, () => { R(-460, -70, 920, 140, 0, C.creamD, 0); text('THE CLIP', 0, 6, 50, C.grey); });
  at(80, 420, 1, 0, () => { R(-6, -6, 932, 632, 16, C.ink, 0); B8.game(t, 920, 620); });
  if (t > li) B8.label(760, 1090, 'OUR DRAWING, NOT THE GAME ART', -3, 26);
  if (t > ju) for (let i = 0; i < 3; i++) K.sparkle(420 + i * 80, 500 + rnd(i) * 80, 22, t, i, C.yellow);
}, capY: 1250 });
// 07a | "You've seen that a thousand times. It's just there to keep your eyes busy."  a wall of Shorts, all with filler under the clip
S8.push({ at: 's07', note: 'a wall of Shorts, all with something under the clip', draw: (t, d) => {
  K.halfBg(C.red, C.redD, (u, v) => v - .15); const th = c('s07', 'thousand'), bz = c('s07', 'busy');
  const z = 1.15 - t * .06; K.cam(540, 700, z, () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const k = j * 5 + i, a = th - .4 + k * .03; if (t < a) continue;
    at(120 + i * 210, 300 + j * 300, K.pop(t, a, .2) * .36, (rnd(k) - .5) * 8, () => { phone(0, 0, 440, 760, 0, () => { K.fillAll(C.creamD); R(-220, 0, 440, 380, 0, [C.skyL, C.cream, C.yellow, C.skyL][k % 4], 0);
      if (k % 3 === 0) B8.hero(-60, 220, 1, t + k); else if (k % 3 === 1) { for (let m = 0; m < 5; m++) R(-160 + m * 66, 120 + (m % 2) * 40, 56, 160, 12, [C.red, C.sky, C.yellow, C.orange, C.cream][m], 6); } else E(0, 200, 110, 110, C.sky, 8); E(0, -200, 90, 90, C.grey, 0); }); }); } });
  if (t > bz) for (let i = 0; i < 2; i++) at(380 + i * 320, 1340, 1, 0, () => { E(0, 0, 90, 70, '#FFF9EC', 9); at(0, 0, 1, (t - bz) * 720 + i * 90, () => { E(34, 0, 28, 28, C.ink, 0); }); });
}, capY: 1150 });
// 07b | "Right?"  turn: big Nudge, a question hanging
S8.push({ at: ['s07', 'right'], note: 'turn: big Nudge asks "right?"', capY: 1590, draw: (t, d) => {
  fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .42) * 1.6) * 1.05);
  K.spot(540, 860, 520 * outBack(t / .3, 2), C.yellow, C.yellowD);
  nudge('big', 480, 1560, { seed: 2, s: .92 + .05 * eOut(t / d) });
  at(860, 360, K.pop(t, .05, .3, 2.4), 10, () => K.bubble(0, 0, 220, 150, '?', 1, 110, -1));
} });
// 08 | "Bloomberg looked into it."  a report on the desk; the detective scans it
S8.push({ at: 's08', src: BB, note: 'the detective reads the report', draw: (t, d) => {
  K.halfBg(C.cream, C.creamD, (u, v) => v * 1.3 - .4); const lk = c('s08', 'looked');
  at(600, 620, 1, 3, () => { R(-300, -380, 600, 760, 12, '#FFF9EC', 9); R(-300, -380, 600, 110, 12, C.ink, 0); text('THE REPORT', 0, -322, 56, '#FFF9EC');
    for (let k = 0; k < 9; k++) R(-240, -220 + k * 62, 480 - (k % 3) * 90, 26, 12, C.creamD, 0); text(BB, 0, 330, 30, C.grey, { font: 'Body', weight: 800 });
    if (t > lk) { const y = -200 + ((t - lk) * 360) % 520; R(-260, y - 20, 520, 50, 14, 'rgba(255,214,10,.45)', 0); } });
  nudge('detm', 250, 1700, { seed: 3, s: .64 });
} });
// 09 | "The game is called King of Meat. It's Amazon's."  title marquee with our hero; owner tag
S8.push({ at: 's09', src: BB, note: 'the game: King of Meat (our drawing); it is Amazon\'s (text only, no logo)', draw: (t, d) => {
  fillBg(C.orange); K.rays(540, 620, 'rgba(255,249,236,.16)', 20, t * .15); dots(0, 900, W, 1020, 26, '#B32E05', (u, v) => v - .2);
  const kg = c('s09', 'king'), am = c('s09', 'amazons');
  at(540, 420, K.pop(t, kg - .15, .3), -3, () => { R(-400, -110, 800, 220, 30, C.ink, 10); text('KING OF MEAT', 0, 8, 100, C.yellow, { lw: 0 }); for (let i = 0; i < 16; i++) E(-380 + i * 50.6, -96, 9, 9, (Math.floor(t * 8) + i) % 2 ? C.yellow : '#FFF9EC', 0); });
  B8.hero(540, 800 + Math.sin(t * 6) * -20, 2.6, t, { air: true });
  B8.label(540, 990, 'OUR DRAWING, NOT THE GAME ART', 0, 26);
  if (t > am) at(800, 640, K.pop(t, am, .25, 2.4), 10, () => { R(-150, -64, 300, 128, 16, '#FFF9EC', 9); text("OWNER", 0, -24, 30, C.grey, { font: 'Body', weight: 800 }); text('AMAZON', 0, 22, 54, C.ink); L('M-150,-20 l-40,0', 8); });
}, capY: 1180 });
// 10 | "And it was one of his sponsors."  the sticker and the game card tied together with a SPONSOR ribbon
S8.push({ at: 's10', src: BB, credit: PHC, note: 'the game was one of his sponsors', draw: (t, d) => {
  K.halfBg(C.sky, C.skyD, (u, v) => v - .2); const on = c('s10', 'one'), sp = c('s10', 'sponsors');
  B8.beast(290, 620, 380, -4);
  at(800, 600, 1, 5, () => { R(-150, -190, 300, 380, 20, C.ink, 9); B8.hero(0, 30, 1.6, t, { air: true }); text('THE GAME', 0, 150, 36, C.yellow); });
  const u = clamp((t - on) / .4); if (u > 0) { ctx.save(); ctx.setLineDash([26, 16]); L(`M460,620 L${460 + 190 * u},${620 - 10 * u}`, 12, C.red); ctx.restore(); }
  if (t > sp) at(545, 560, K.pop(t, sp, .25, 2.4), -6, () => { R(-150, -48, 300, 96, 16, C.red, 9); text('SPONSOR', 0, 6, 54, '#FFF9EC'); });
} });
// 11 | "Putting it there was a requirement."  a checklist: the box ticks, REQUIRED stamp
S8.push({ at: 's11', src: BB, note: 'the campaign rule: game under the clip, required', draw: (t, d) => {
  K.halfBg(C.yellow, C.yellowD, (u, v) => v - .2); const th = c('s11', 'there'), rq = c('s11', 'requirement');
  at(540, 650, 1, -2, () => { R(-340, -420, 680, 840, 20, C.brown, 9); R(-300, -360, 600, 760, 8, '#FFF9EC', 7); R(-90, -450, 180, 70, 16, C.grey, 8);
    text('CLIP RULES', 0, -290, 56, C.ink);
    [['THE CLIP ON TOP', 1], ['THE GAME UNDER IT', 2]].forEach(([s2, k], i) => { const y = -170 + i * 140; R(-250, y - 36, 72, 72, 10, '#FFF9EC', 7); text(s2, 40, y, 34, C.ink, { font: 'Body', weight: 800 });
      const tk = k === 1 ? .1 : th; if (t > tk) { const u = clamp((t - tk) / .2); L(`M-236,${y} l${18 * Math.min(1, u * 2)},${20 * Math.min(1, u * 2)} l${u > .5 ? 34 * (u - .5) * 2 : 0},${u > .5 ? -50 * (u - .5) * 2 : 0}`, 12, C.red); } }); });
  if (t > rq) K.stamp(540, 900, 'REQUIRED', -10, (t - rq) * 2.4, C.red, 110);
} });
// 12 | "It was in the instructions for the people making the clips."  three clippers at laptops; the sheet slides to each
S8.push({ at: 's12', src: BB, note: 'the instructions reach the clippers', draw: (t, d) => {
  K.halfBg(C.navy, C.night, (u, v) => v - .1); const ins = c('s12', 'instructions'), pe = c('s12', 'people');
  R(-20, 1020, 1120, 900, 0, C.brown, 0); L('M-20,1020 H1100', 10);
  [[200, C.skin[1], 'bun', C.red], [540, C.skin[3], 'cap', C.yellow], [880, C.skin[5], 'curls', C.cream]].forEach(([x, sk, hr, top], i) => { const k = K.pop(t, i * .08, .25); person({ x, y: 820, s: .62 * k, skin: sk, hair: hr, hairCol: [C.ink, C.red, C.brownD][i], top, topD: [C.redD, C.yellowD, C.creamD][i], legs: false, mouth: 'flat', look: [0, .6], armL: [-120, 220, 10], armR: [120, 220, 10] });
    at(x, 1010, k * 1.3, 0, () => { P('M-120,0 L120,0 L100,-140 L-100,-140Z', C.grey, 7); E(0, -70, 16, 16, '#FFF9EC', 0); }); });
  for (let i = 0; i < 3; i++) { const a = ins + i * .25, u = eOut(clamp((t - a) / .4)); if (t < a) continue; at(lerp(540, [200, 540, 880][i], u), lerp(330, 1080, u), .9, lerp(0, 8 - i * 8, u), () => { R(-80, -100, 160, 200, 8, '#FFF9EC', 6); for (let k = 0; k < 5; k++) L(`M-56,${-64 + k * 32} h${100 - (k % 2) * 30}`, 5, C.grey); R(-56, 50, 50, 30, 4, C.yellow, 4); }); }
}, capY: 1250 });
// 13 | "Was it labeled as an ad? The story doesn't say."  a Short with an empty label slot; the report shrugs: not said
S8.push({ at: 's13', src: BB, note: 'labeled as an ad? the story does not say (no claim either way)', draw: (t, d) => {
  K.halfBg(C.red, C.redD, (u, v) => v - .15); const lb = c('s13', 'labeled'), ds = c('s13', 'doesnt');
  B8.short(380, 700, 380, -3, t, { clip: (x0, y0, w, h) => B8.clipScene(t, x0, y0, w, h), ui: false });
  if (t > lb) at(380, 360, K.pop(t, lb, .25), -3, () => { ctx.save(); ctx.setLineDash([16, 12]); R(-120, -40, 240, 80, 14, 'rgba(255,249,236,.85)', 6); ctx.restore(); text('AD?', 0, 6, 46, C.grey); });
  if (t > ds - .3) at(820, 760, K.pop(t, ds - .3, .3), 6, () => { R(-170, -230, 340, 460, 12, '#FFF9EC', 9); R(-170, -230, 340, 80, 12, C.ink, 0); text('THE STORY', 0, -190, 40, '#FFF9EC'); for (let k = 0; k < 5; k++) R(-130, -110 + k * 50, 260 - (k % 2) * 60, 20, 10, C.creamD, 0);
    if (t > ds) at(0, 150, K.pop(t, ds, .25, 2.4), 0, () => { R(-120, -50, 240, 100, 18, C.yellow, 8); text('NOT SAID', 0, 6, 46, C.ink); }); });
}, capY: 1250 });
// 14 | "So why put it down there?"  dark; a big arrow drops onto the strip
S8.push({ at: 's14', note: 'why down there? arrow onto the strip', draw: (t, d) => {
  fillBg(C.ink); dots(0, 0, W, H, 30, C.navy, (u, v) => .8 - v); const dn = c('s14', 'down');
  at(540, 900, 1, 0, () => { R(-480, -330, 960, 300, 20, C.creamD, 0); text('THE CLIP', 0, -180, 60, C.grey); R(-486, 6, 972, 432, 20, C.ink, 0); at(-480, 12, 1, 0, () => B8.game(t, 960, 420)); });
  const ay = kf(t, [[dn - .3, -300], [dn, 760, eIn]]); at(540, ay + bump(t, dn, .25) * 20, 1, 0, () => { P('M-50,-200 L50,-200 L50,-40 L120,-40 L0,90 L-120,-40 L-50,-40Z', C.yellow, 10); });
}, capY: 1500 });
// 15 | "Because you came for the dunk."  your eyes lock on the top; the strip moves in the corner of your eye
S8.push({ at: 's15', src: BB, credit: PHC, note: 'you look at the dunk; the strip runs in the corner of your eye', draw: (t, d) => {
  K.halfBg(C.yellow, C.yellowD, (u, v) => v - .2); const dk = c('s15', 'dunk');
  B8.short(540, 830, 470, 0, t, { clip: (x0, y0, w, h) => B8.clipScene(t, x0, y0, w, h, { jump: clamp((t - dk + .2) / .6) }), ui: false });
  for (const q of [-1, 1]) at(540 + q * 110, 330, .8, 0, () => { E(0, 0, 80, 60, '#FFF9EC', 9); E(0, 22, 30, 30, C.ink, 0); });
  ctx.save(); ctx.setLineDash([18, 14]); L('M480,370 L430,560 M600,370 L650,560', 6, C.ink); ctx.restore();
}, capY: 1330 });
// 16 | "You'd argue with an ad. You don't argue with wallpaper."  split: an AD gets a frown and a reply; the wallpaper pattern goes unnoticed
S8.push({ at: 's16', note: 'an ad gets argued with; wallpaper does not', draw: (t, d) => {
  const ar = c('s16', 'argue'), wp = c('s16', 'wallpaper'), dn = c('s16', 'dont');
  if (t < dn - .1) { K.halfBg(C.sky, C.skyD, (u, v) => v - .2);
    at(540, 560, 1, -3, () => { R(-220, -160, 440, 320, 20, '#FFF9EC', 10); text('AD', 0, 10, 160, C.red, { lw: 0 }); });
    person({ x: 330, y: 960, s: .5, skin: C.skin[2], hair: 'long', hairCol: C.ink, top: C.red, topD: C.redD, legs: false, mouth: t > ar ? 'yell' : 'flat', look: [.6, -.6], brow: -1, armL: [-150, 240, 20], armR: [150, -40, -30, 'point'] });
    if (t > ar) K.bubble(760, 880, 300, 130, 'NOPE!', K.pop(t, ar, .25), 60, -1); return; }
  fillBg(C.cream); for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) at(90 + i * 180 + (j % 2) * 90, 220 + j * 180, .45, 0, () => B8.hero(0, 0, 1, t * .2 + i + j, { air: true }));
  ctx.fillStyle = 'rgba(254,242,225,.55)'; ctx.fillRect(0, 0, W, H);
  person({ x: 540, y: 1020, s: .55, skin: C.skin[2], hair: 'long', hairCol: C.ink, top: C.red, topD: C.redD, legs: false, mouth: 'smile', look: [0, 0], armL: [-150, 240, 20], armR: [150, 240, 20] });
  if (t > wp) at(540, 380, K.pop(t, wp, .25), -3, () => { R(-220, -50, 440, 100, 18, C.ink, 0); text('WALLPAPER', 0, 6, 60, C.yellow); });
}, capY: 1250 });
// 17 | KICKER "Next time there's a game under the clip, ... ask who's playing."  big detective; the magnifier comes up on "playing"
S8.push({ at: 's17', note: 'kicker: big detective; ask who is playing', capY: 1600, draw: (t, d) => {
  const ga = c('s17', 'game'), as = c('s18', 'ask'), pl = c('s18', 'playing');
  fillBg(C.ink); dots(0, 0, W, H, 34, C.navy, (u, v) => .9 - Math.hypot(u - .5, (v - .42) * 1.6) * 1.05);
  // the strip runs behind him, top
  [[0, 210], [0, 1150]].forEach(([x, y], i) => at(x, y, 1, 0, () => { R(0, 0, W, 170, 0, C.ink, 0); ctx.globalAlpha = .55; B8.game(t + i, W, 170, { bg: C.navy, dot: C.night }); ctx.globalAlpha = 1; }));
  K.spot(540, 860, 500 * outBack(t / .35, 2) * (1 + sin(t * 2.4) * .012));
  const mu = kf(t, [[pl - .35, 0], [pl + .05, 1, back]]), look = t < as - .2 ? 'detR' : 'det';
  nudge(look, 500, 1400, { seed: 5, s: .9, front: (im, g) => {
    const k = 1 / g.scale, tilt = lerp(18, -40, mu) + sin(t * 3) * 1.5, G = [lerp(985, 1021, mu) - 640, lerp(800, 724, mu) + sin(t * 2.4 - .6) * 8 - 1208], a = tilt * Math.PI / 180, lx = G[0] + sin(a) * 265, ly = G[1] - cos(a) * 265;
    ctx.save(); const cp = new Path2D(); cp.arc(lx, ly, 112, 0, TAU); ctx.clip(cp); ctx.fillStyle = mu > .2 ? C.ink : C.skyL; ctx.fillRect(lx - 130, ly - 130, 260, 260);
    if (mu > .2) { const m = 1 + .45 * mu; ctx.translate(lx, ly); ctx.scale(m, m); ctx.translate(-lerp(lx, 851 - 640, mu), -lerp(ly, 521 - 1208, mu)); ctx.drawImage(im, -g.ax * k, -g.ay * k, im.width * k, im.height * k); }
    ctx.restore(); ctx.save(); ctx.globalAlpha = .85; E(lx - 56, ly - 62, 30, 11, '#FFFFFF', 0, null, -.75); ctx.restore();
    gsprite('magnifier', G[0], G[1], 290 / 324, tilt); const gs = GS._sprites.grip; gsprite('grip', G[0], G[1], .92, tilt * .5 - 9, gs[2] === 'R' ? 1 : -1);
    const rs = GS._sprites.relaxed; gsprite('relaxed', 358 - 640, 856 - 1208 + sin(t * 2.4) * 8, .92, sin(t * 3) * 3, rs[2] === 'L' ? 1 : -1);
  } });
  if (t > ga) at(180, 330, K.pop(t, ga, .25) * .9, -8, () => { R(-140, -100, 280, 200, 16, C.ink, 8, C.yellow); B8.hero(0, 20, 1, t, {}); text('?', 90, -50, 70, C.yellow); });
} });
