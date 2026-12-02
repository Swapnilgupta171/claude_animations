// "Why Does Everyone Tell YOU Their Problems?" — Soft Paper Cut, intuition kit. All times from L() / Wd().
// Arc: everyone confides in her (dusk) → she listens, catches it → contagion → storms stack up → boundary halo,
//      sorting "mine / not mine" (palette turns warm) → rest, say no → warm circle of friends, she stays kind.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, keyframeCamera } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { setPalette, lerpPalette, P, sheet, closedSmooth, softSpot, mix } from './core/paper.js';
import { wall, branch, person, fallingLeaves, dust } from './core/kit.js';
import { thread, innerLight, moodCloud, boundaryRing, insetWindow, windowFrame, lamp, table, mug, phone, cafeSet, bedroomSet, floor } from './core/intuition.js';

const HER = { preset: 'girl' };
const chest = (x, y, s, f = 1) => [x + 62 * s * f, y + 70 * s];

// the circle of people who confide in her: [preset, x, y, s, facing, extra]
const CIRCLE = [
  ['woman', 175, 1060, 0.56, 1, { phase: 0.7 }],
  ['boy', 250, 760, 0.42, 1, { phase: 2.1, muted: 0.15 }],
  ['man', 885, 990, 0.6, -1, { phase: 1.3 }],
  ['elder', 905, 1270, 0.5, -1, { phase: 3.1, muted: 0.1 }]
];
const ME = [520, 1010, 0.72];

/** The circle: her in the middle, friends around, each with a cloud and a thread into her chest. */
function circle(t, o = {}) {
  cafeSet(t, { lamp: o.lamp ?? 0.7, wx: 360, wy: 200, shelf: false, lx: 140 });
  floor(1500);
  const me = chest(...ME);
  if (o.ring) boundaryRing(me[0] - 20, 840, 300, t, o.ring, { warm: true, thick: 16 });
  CIRCLE.forEach(([preset, x, y, s, f, extra], i) => {
    const pop = o.pop ? o.pop[i] ?? 1 : 1;
    if (pop <= 0) return;
    const k = eob(clamp(pop));
    const cl = o.clouds ?? 0.7;
    if (cl > 0) moodCloud(x + (f < 0 ? -20 : 20), y - 460 * s, 0.75 * s / 0.6 * k, t, { heavy: cl * (1 - (o.ease ?? 0)), light: o.ease ?? 0, rain: (o.rain ?? 0.3) * (1 - (o.ease ?? 0)), seed: i * 3 });
    person(x, y, s * k, t, { preset, facing: f, sad: (o.sad ?? 0.6) * (1 - (o.ease ?? 0)), closed: (o.ease ?? 0) > 0.6, smile: o.ease ?? 0, ...extra });
  });
  person(ME[0], ME[1], ME[2], t, { ...HER, ...o.her });
  if (o.threads) CIRCLE.forEach(([, x, y, s, f], i) => {
    const pop = o.pop ? o.pop[i] ?? 1 : 1;
    if (pop < 0.6) return;
    thread(chest(x, y, s, f), me, t, { sag: 40 + i * 12, progress: o.threads * clamp((pop - 0.6) / 0.4), tangle: o.tangle ?? 0, glow: o.glow ?? 0.3, w: 5, seed: 300 + i });
  });
  if (o.light) innerLight(me[0] - 6, me[1] - 6, 16, t, o.light);
  table(-20, 1330, 300, { leg: 300 }); mug(150, 1330, 0.6, t);
  table(760, 1360, 360, { leg: 300 }); mug(880, 1360, 0.6, t, { steam: false });
  if (o.leaves) fallingLeaves(t, { n: o.leaves, wind: 0.2, size: 36 });
}

/** Close portrait of her (signature frame): window, lamp, branches at the edges. */
function close(t, o = {}) {
  wall(t);
  windowFrame(80, 240, 380, 600, t, { night: o.night ?? false });
  lamp(820, 140, 0.9, t, 0.9);
  if (o.ring) boundaryRing(620, 760, 470, t, o.ring, { warm: true, thick: 22 });
  branch({ x: 1120, y: 620, ang: -2.6, len: 480, leaves: 5, leafL: 150, leafW: 52, seed: 5, z: 0.3, fade: 0.38, sway: 0.025 }, t);
  if (o.clouds) o.clouds.forEach(([dx, dy, s, c], i) => moodCloud(610 + dx, 330 + dy, s, t, { heavy: c.heavy ?? 0.7, light: c.light ?? 0, rain: c.rain ?? 0, seed: i * 5 }));
  person(610, 830, 1.15, t, { ...HER, ...o.her });
  if (o.light) innerLight(690, 940, 26, t, o.light);
  if (o.in) thread([1200, 880], [690, 940], t, { sag: 40, progress: o.in, glow: 0.5, w: 7 });
  branch({ x: -40, y: 1960, ang: -1.36, len: 1300, leaves: 9, leafL: 240, leafW: 84, seed: 7, z: 0.85, sway: 0.028, thick: 22, bend: 0.35 }, t);
  branch({ x: 1140, y: 1960, ang: -2.15, len: 640, leaves: 6, leafL: 240, leafW: 84, seed: 10, z: 0.95, sway: 0.03 }, t);
  if (o.wall) { // a dark felt wall that slides in and back out ("not walls")
    const x = lerp(W + 60, 560, o.wall);
    sheet(closedSmooth([[x, -40], [x + 700, -40], [x + 700, H + 40], [x, H + 40]]), mix(P.coat, P.wallDeep, 0.5), { z: 1, seed: 640 });
  }
  if (o.leaves) fallingLeaves(t, { n: o.leaves, wind: 0.2, size: 40 });
}

/** Her room. o.clouds: list of cloud specs stacked above her; o.rest: eyes closed by the lamp with a mug. */
function room(t, o = {}) {
  bedroomSet(t, { lamp: o.lamp ?? 0.5 });
  floor(1460);
  if (o.clouds) o.clouds.forEach(([dx, dy, s, c], i) => moodCloud(560 + dx, 560 + dy, s, t, { heavy: c.heavy ?? 0.8, rain: c.rain ?? 0.4, light: c.light ?? 0, seed: i * 7 }));
  person(560, 1100, 0.95, t, { ...HER, flow: 0.25, ...o.her });
  if (o.light != null) innerLight(620, 1160, 18, t, o.light);
  if (o.table) { table(640, 1300, 380, { leg: 300 }); mug(760, 1300, 0.7, t); phone(900, 1300, 0.9, { faceUp: o.phoneUp }); }
}

// ───────── timeline ─────────
export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t: +t.toFixed(3), type, ...o });
  const at = (w, l) => Wd(w, l);
  const pal = (p) => setPalette(p);

  // S1 · the circle: on "everyone" threads reach her from all around; then friends, coworkers, strangers pop in.
  const tEvery = at('everyone', 0), tFr = at('friends', 1), tCo = at('coworkers', 1), tStr = at('strangers', 1);
  add({
    id: 'S1', at: 0, note: 'circle · threads converge on "everyone"; friends/coworkers/strangers pop in',
    camera: keyframeCamera([{ t: 0, x: 540, y: 980, zoom: 1.1 }, { t: 1, x: 540, y: 960, zoom: 1.0 }]),
    draw: (lt, d, t) => {
      pal('dusk');
      const p0 = eo(seg(t, 0.1, 0.6)), pF = seg(t, tFr - 0.2, tFr + 0.3), pC = seg(t, tCo - 0.2, tCo + 0.3), pS = seg(t, tStr - 0.2, tStr + 0.3);
      circle(t, { pop: [Math.max(p0, pF), pF, Math.max(p0, pC), pS], threads: eo(seg(t, tEvery - 0.3, tEvery + 0.9)), clouds: 0.6, light: 0.6 });
    }
  });
  cue(tEvery, 'swish', { gain: 0.5 });
  [tFr, tCo, tStr].forEach((x) => cue(x, 'tap', { gain: 0.45 }));

  // S2 · close on her: she actually listens (a thread arrives from off-screen and settles in her chest)
  const tListen = at('listen', 2);
  add({
    id: 'S2', at: L(2) - 0.3, note: 'close · she listens, a thread arrives', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 640, y: 820, zoom: 1.1 }, { t: 1, x: 660, y: 800, zoom: 1.2 }]),
    draw: (lt, d, t) => { pal('dusk'); close(t, { in: eo(seg(t, tListen - 0.8, tListen + 0.4)), light: 0.8, her: { tilt: 0.05, blush: 0.7 } }); }
  });
  cue(L(2) - 0.3, 'swish', { gain: 0.45 });

  // S3 · the pause before "I'm fine": the man, his eyes drop for a beat, then a forced smile with sad brows.
  const tPause = at('pause', 3), tFine = Le(3) - 0.5;
  add({
    id: 'S3', at: L(3) - 0.2, note: 'man close · the pause, then "I\'m fine" forced smile', transitionIn: { type: 'iris', cx: 620, cy: 820, dur: 0.6 },
    camera: keyframeCamera([{ t: 0, x: 560, y: 860, zoom: 1.04 }, { t: 1, x: 560, y: 840, zoom: 1.12 }]),
    draw: (lt, d, t) => {
      pal('dusk');
      wall(t); windowFrame(140, 220, 340, 520, t, {}); lamp(860, 120, 0.8, t, 0.8);
      const down = t > tPause - 0.1 && t < tFine;
      person(560, 900, 1.1, t, { preset: 'man', facing: -1, sad: 1, blink: down ? 0.45 : undefined, closed: t >= tFine, smile: t >= tFine ? 1 : 0 });
      moodCloud(560, 340, 0.9, t, { heavy: 0.8, rain: 0.4 });
      branch({ x: 1140, y: 1960, ang: -2.1, len: 900, leaves: 8, leafL: 230, leafW: 80, seed: 41, z: 0.9, sway: 0.03 }, t);
    }
  });
  cue(tPause, 'tap', { gain: 0.4 });

  // S4 · his sadness becomes hers: a cloud forms over her head, brows fall.
  const tOwn = at('own', 4);
  add({
    id: 'S4', at: L(4) - 0.15, note: 'her close · a cloud forms above her on "own"', transitionIn: { type: 'leaves', dur: 0.7 },
    camera: keyframeCamera([{ t: 0, x: 640, y: 780, zoom: 1.12 }, { t: 1, x: 640, y: 760, zoom: 1.2 }]),
    draw: (lt, d, t) => { pal('dusk'); const k = eo(seg(t, tOwn - 0.6, tOwn + 0.4)); close(t, { clouds: k > 0.02 ? [[-10, 40 - 30 * k, 0.6 + 0.4 * k, { heavy: 0.8, rain: 0.4 * k }]] : null, light: 0.8 - 0.3 * k, her: { sad: 0.9 * k, blink: 0 } }); }
  });
  cue(tOwn, 'heartbeat', { gain: 0.45 });

  // S5 · emotional contagion: inside a window, a little cloud travels along the thread from him to her.
  const tCont = at('contagion', 5), tDeep = at('deeply', 6);
  add({
    id: 'S5', at: L(5) - 0.2, note: 'window · cloud travels along the thread on "contagion"; thread thickens on "deeply"', transitionIn: { type: 'iris', cx: 540, cy: 820, dur: 0.6 },
    camera: keyframeCamera([{ t: 0, x: 540, y: 860, zoom: 1.0 }, { t: 1, x: 540, y: 840, zoom: 1.05 }]),
    capY: 1500,
    draw: (lt, d, t) => {
      pal('dusk');
      wall(t); ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 0.3; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      insetWindow(540, 820, 400, t, (cx, cy) => {
        const u = eio(seg(t, tCont - 0.5, tCont + 1.4)), deep = eo(seg(t, tDeep - 0.3, tDeep + 0.6));
        person(cx - 170, cy + 170, 0.42, t, { ...HER, sad: u * 0.8 });
        person(cx + 190, cy + 170, 0.42, t, { preset: 'man', facing: -1, sad: 1 - u * 0.4 });
        thread([cx - 140, cy + 215], [cx + 165, cy + 215], t, { sag: 40, glow: 0.4 + deep, w: 5 + deep * 5 });
        moodCloud(lerp(cx + 190, cx - 160, u), cy - 110 + Math.sin(u * Math.PI) * -60, 0.5, t, { heavy: 0.8, rain: 0.4 });
        innerLight(cx - 140, cy + 205, 10 + deep * 6, t, 1 + deep * 0.4);
      }, { open: 1 });
    }
  });
  cue(L(5) - 0.2, 'whoosh', { gain: 0.4 });
  cue(tCont, 'swish', { gain: 0.45 });
  cue(tDeep, 'chime', { gain: 0.35 });

  // S6 · storms stack up at home: three clouds, rain; on "heavy" her light dims (heavy and empty).
  const tStorm = at('storms', 7), tHeavy = at('heavy', 8);
  add({
    id: 'S6', at: L(7) - 0.3, note: 'her room · clouds stack on "storms", light dims on "heavy"', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 560, y: 880, zoom: 1.12 }, { t: 1, x: 560, y: 940, zoom: 1.2 }]),
    draw: (lt, d, t) => {
      pal(lerpPalette('dusk', 'plum', 0.15));
      const a = eo(seg(t, tStorm - 0.5, tStorm + 0.3)), b = eo(seg(t, tStorm, tStorm + 0.8)), c = eo(seg(t, tStorm + 0.4, tStorm + 1.2)), h = eo(seg(t, tHeavy - 0.3, tHeavy + 0.8));
      const cl = [];
      if (a > 0.02) cl.push([-150, 40 + 40 * h, 0.7 * a, { heavy: 0.8 + 0.2 * h, rain: 0.5 }]);
      if (b > 0.02) cl.push([150, 10 + 40 * h, 0.75 * b, { heavy: 0.8 + 0.2 * h, rain: 0.5 }]);
      if (c > 0.02) cl.push([0, -110 + 40 * h, 0.9 * c, { heavy: 0.9 + 0.1 * h, rain: 0.7 }]);
      room(t, { clouds: cl, light: lerp(0.9, 0.2, h), her: { sad: 0.5 + 0.5 * h, tilt: -0.06 * h } });
    }
  });
  cue(L(7) - 0.3, 'swish', { gain: 0.45 });
  cue(tStorm, 'rustle', { gain: 0.6 });
  cue(tHeavy, 'heartbeat', { gain: 0.5 });

  // S7 · boundaries: a halo grows; "Not walls": a dark wall slides in and back out; the palette starts to warm.
  const tBound = at('boundaries', 9), tNot = at('not', 10), tWalls = at('walls', 10);
  add({
    id: 'S7', at: L(9) - 0.3, note: 'close · halo on "boundaries"; a wall slides in on "not", out on "walls"', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 640, y: 840, zoom: 1.1 }, { t: 1, x: 620, y: 860, zoom: 1.02 }]),
    draw: (lt, d, t) => {
      const k = eio(seg(t, tBound, Le(10) + 0.4)) * 0.45;
      pal(lerpPalette('dusk', 'red', k));
      const wl = t < tWalls + 0.1 ? eo(seg(t, tNot - 0.25, tNot + 0.3)) : 1 - eio(seg(t, tWalls + 0.1, tWalls + 0.6));
      close(t, { ring: eo(seg(t, tBound - 0.4, tBound + 0.9)), light: 0.6 + 0.4 * k, her: { blink: 0, blush: 0.8 }, wall: wl * 0.62 });
    }
  });
  cue(tBound, 'chime', { gain: 0.5 });
  cue(tNot - 0.2, 'thud', { gain: 0.5 });
  cue(tWalls + 0.1, 'swish', { gain: 0.45 });

  // S8 · "Is this feeling mine?": three clouds above her; two drift away (not hers), one small one stays and eases.
  const tMine = at('mine', 11), tPick = at('pick', 11);
  add({
    id: 'S8', at: L(11) - 0.25, note: 'close · on "mine" clouds sort: two drift away, hers stays and eases',
    camera: keyframeCamera([{ t: 0, x: 620, y: 760, zoom: 1.05 }, { t: 1, x: 620, y: 760, zoom: 1.1 }]),
    draw: (lt, d, t) => {
      pal(lerpPalette('dusk', 'red', 0.5));
      const go = eio(seg(t, tMine, tPick + 0.9));
      close(t, {
        ring: 1, light: 1,
        clouds: [[-250 - go * 700, 150 - go * 160, 0.85, { heavy: 0.8, rain: 0.3 }], [250 + go * 700, 120 - go * 140, 0.9, { heavy: 0.8, rain: 0.3 }], [0, 40, 0.7, { heavy: 0.5 * (1 - go), light: go * 0.8 }]],
        her: { blink: t < tMine ? 0 : undefined, tilt: 0.04 * go }
      });
    }
  });
  cue(tMine, 'whoosh', { gain: 0.4 });

  // S9 · rest after people; say no: her room, warm lamp; eyes close; the phone turns face down on "no".
  const tRest = at('rest', 12), tNo = at('no', 12);
  add({
    id: 'S9', at: L(12) - 0.3, note: 'room, warmer · rests by the lamp; phone turns face down on "no"', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 580, y: 960, zoom: 1.12 }, { t: 1, x: 600, y: 980, zoom: 1.04 }]),
    draw: (lt, d, t) => { pal(lerpPalette('dusk', 'red', 0.7)); room(t, { lamp: 1, table: true, phoneUp: t < tNo, light: 1.1, her: { closed: t > tRest + 0.2, smile: 0.6, blush: 1 } }); }
  });
  cue(L(12) - 0.3, 'swish', { gain: 0.45 });
  cue(tNo, 'tap', { gain: 0.5 });

  // S10 · warm circle: friends around again, clouds eased, calm threads; the halo stays; she smiles. Loops to the hook.
  const tKind = at('kind', 14);
  add({
    id: 'S10', at: L(13) - 0.3, note: 'warm circle · clouds ease, halo behind her, smile on "kind"', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 540, y: 960, zoom: 1.12 }, { t: 0.7, x: 540, y: 960, zoom: 1.0 }, { t: 1, x: 540, y: 960, zoom: 1.0 }]),
    draw: (lt, d, t) => {
      pal('red');
      const ease = eo(seg(t, L(13), tKind + 0.5));
      circle(t, { threads: 1, clouds: 0.5, ease, ring: 1, light: 1.2, glow: 0.7, lamp: 1, leaves: 4, her: { closed: t > tKind, smile: 1, blush: 1.1 } });
      dust(t, { n: 16, alpha: 0.5 * ease });
    }
  });
  cue(L(13) - 0.3, 'swish', { gain: 0.5 });
  cue(tKind, 'chime', { gain: 0.6 });

  return { shots, cues };
}
