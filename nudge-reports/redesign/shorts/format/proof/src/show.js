// This sample's edit: shot order, transitions, caption table. Replace this file (and shots.js) for another video.
const SHOTS = ['feed', 'fact', 'who'];
const BLUR = [[T2, T2 + .2], [T3, T3 + .28], [6.76, T4 + .2], [T5 + .06, T5 + .5]];
const CAPS = [
  [0, 1.33, [['You', 0], ['NEVER', 1], ['searched', 2]], 1, 500], [1.33, T2 + .12, [['for', 3], ['HIM', 4]], 1, 500],
  [2.54, 3.13, [['He', 5], ['IS', 6]], 1, 560], [3.13, 3.66, [['in', 7], ['your', 8], ['FEED', 9]], 2, 560], [3.66, T3 - .1, [['ANYWAY', 10]], 0, 560],
  [5.3, 6.7, [['ONE', 11], ['stream', 12]], 0, 500], [7.4, 8.24, [['HUNDREDS', 13]], 0, 500], [8.24, T5 - .3, [['of', 14], ['little', 15], ['CLIPS', 16]], 2, 500],
  [10.4, 11.56, [['So...', 17]], 9, 540, 1590], [11.56, 11.91, [['who', 18], ['is', 19]], 9, 540, 1590], [11.91, 12.92, [['CUTTING', 20], ['them?', 21]], 0, 540, 1590]];
const SL = x => 1190 - (x + 60) * .408;      // the slice line across the frame
function factoryShot(t) {
  const u = eOut((t - T4) / .5), sh = wobble(t, BONK, 40, 8) * 8;
  zoomTo(573 + dist(t) - 190, 470, 8.2, u, 0, () => push(540, 960, kf(t, [[T4, 1], [T4 + .5, 1.012], [T5, 1.05, lin]]), () => { factory(t); factoryGhost(t); factoryPile(t); }, 0, 0, sh));
}
function scene(t) {
  if (t < T2 + .42) bedroom(t);
  if (t >= T2 && t < T3 + .3) {                       // 1>2 the phone itself flies and flips; yellow opens behind it
    const u = ease((t - T3) / .28), z = 1 + kf(t, [[BURST, 0], [BURST + .12, .06, eOut], [T3, .1, lin]]), sh = wobble(t, BURST, 44, 8) * 14;
    ctx.save(); ctx.translate(0, -H * u);
    ctx.save(); if (t < T2 + .42) { const c = new Path2D(); c.arc(520, 760, eIn((t - T2 - .02) / .38) * 1500 + 60 * clamp((t - T2) * 20), 0, TAU); ctx.clip(c); } feedBg(t); ctx.restore();
    push(520, 700, z, () => feed(t), 0, sh, sh * .6); if (t > 2.18) feedGhost(t); ctx.restore();
  }
  if (t >= T3 && t < T4) {                            // 2>3 swipe up like a feed; 3>4 zoom through the camera screen
    const u = ease((t - T3) / .28), zi = clamp((t - 6.5) / .45), sh = wobble(t, ONE, 40, 9) * 8;
    ctx.save(); ctx.translate(0, H * (1 - u)); zoomTo(618, 1459, 6.9, 1 - zi ** 3, -3, () => push(520, 700, kf(t, [[ON, 1], [6.5, 1.05, lin]]), () => stream(t), 0, sh, 0)); ctx.restore();
  }
  if (t >= T4 && t < T5) factoryShot(t);
  if (t >= T5) {
    const z = kf(t, [[11.5, 1], [11.95, 1.03], [12.07, 1.1, eOut], [12.9, 1.13, lin], [SNIP + .1, 1.02, eOut], [END, 1.05, lin]]), sh = wobble(t, LIGHT, 40, 9) * 8 + wobble(t, HAT, 44, 9) * 12 + wobble(t, SNIP, 46, 8) * 12;
    push(520, 860, z, () => { whoBg(t); if (t >= 9.97) whoGhost(t); whoFront(t); }, 0, 0, sh);
    if (t < T5 + .5) { const u = clamp((t - T5 - .01) / .38) ** 2;      // 4>5 the factory picture is cut in two and falls away
      for (const q of [-1, 1]) at(540 + q * u * 160, 940 + q * u * 1500, 1, q * u * 16, () => { ctx.translate(-540, -940); ctx.save(); ctx.clip(new Path2D(`M-400,${q < 0 ? -300 : 2300} H1500 V${SL(1500)} L-400,${SL(-400)}Z`)); factoryShot(t); ctx.restore(); L(`M-400,${SL(-400)} L1500,${SL(1500)}`, 16, C.cream); }); }
  }
  if (t > 9.44 && t < T5 + .06) { const x = lerp(-420, 760, ease((t - 9.44) / .3)), e = Math.min(1140, x + 640); if (t > 9.6 && t < T5 + .06) L(`M-60,1190 L${e},${SL(e)}`, 12, WH); scissors(x, SL(x), 3, 67.8, kf(t, [[9.44, 26], [9.6, 24], [T5 - .02, 2, eIn]]), C.red); }
  captions(t, CAPS);
}
