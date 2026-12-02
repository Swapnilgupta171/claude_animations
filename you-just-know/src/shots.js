// "You Just Know Why She's Crying" — Soft Paper Cut, intuition kit. All times from L() / Wd(): no typed seconds.
// Arc: noticing (dusk) → the cues → one in five → the weight → feeling WITH vs FOR → the boundary (palette turns warm) → warm café.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, keyframeCamera } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { setPalette, lerpPalette, P, sheet, closedSmooth, softSpot, mix } from './core/paper.js';
import { wall, branch, person, fallingLeaves, dust } from './core/kit.js';
import { thread, innerLight, moodCloud, boundaryRing, moth, insetWindow, windowFrame, lamp, table, mug, phone, cafeSet, librarySet, bedroomSet, floor } from './core/intuition.js';

const HER = { preset: 'girl' };                                   // the one who notices
const STRANGER = { preset: 'woman', phase: 1.7 };

// ───────── compositions ─────────

/** The café: her at the left table facing right, the stranger at the right table facing left. */
function cafe(t, o = {}) {
  cafeSet(t, { lamp: o.lamp ?? 0.8, wx: 360, wy: 230, shelf: false, lx: 160 });
  floor(1480);
  if (o.cloud != null) moodCloud(860, 600 - (o.cloudLift ?? 0) * 60, 0.8, t, { heavy: o.cloud, rain: o.rain ?? 0, light: o.cloudLight ?? 0 });
  person(300, 1000, 0.75, t, { ...HER, ...o.her });
  person(790, 1000, 0.75, t, { ...STRANGER, facing: -1, sad: 1, ...o.stranger });
  if (o.thread) {
    const a = [345, 1050], b = [745, 1050];
    thread(a, b, t, { sag: 70, progress: o.thread, tangle: o.tangle ?? 0, glow: o.glow ?? 0.4, w: 6 });
    if (o.light) innerLight(a[0] - 10, a[1] - 10, 16, t, o.light);
  }
  table(20, 1290, 420, { leg: 420 }); mug(250, 1290, 0.75, t);
  table(640, 1290, 420, { leg: 420 }); mug(760, 1290, 0.75, t, { steam: o.steam ?? true }); phone(930, 1290, 0.9, { faceUp: false });
  if (o.leaves) fallingLeaves(t, { n: o.leaves, wind: 0.2, size: 38 });
}

/** A close portrait of her in the café light, framed by soft-paper branches at the edges (the style's signature). */
function close(t, o = {}) {
  wall(t);
  windowFrame(80, 240, 380, 600, t, { night: o.night ?? false });
  lamp(820, 140, 0.9, t, 0.9);
  if (o.ring) boundaryRing(620, 760, 470, t, o.ring, { warm: true, thick: 22 });
  branch({ x: 1120, y: 620, ang: -2.6, len: 480, leaves: 5, leafL: 150, leafW: 52, seed: 5, z: 0.3, fade: 0.38, sway: 0.025 }, t);
  person(610, 830, 1.15, t, { ...HER, ...o.her });
  if (o.light) innerLight(690, 940, 26, t, o.light);
  if (o.out) thread([690, 940], [1200, 860], t, { sag: 40, progress: o.out, glow: 0.8, w: 7 });
  branch({ x: -40, y: 1960, ang: -1.36, len: 1300, leaves: 9, leafL: 240, leafW: 84, seed: 7, z: 0.85, sway: 0.028, thick: 22, bend: 0.35 }, t);
  branch({ x: 1140, y: 1960, ang: -2.15, len: 640, leaves: 6, leafL: 240, leafW: 84, seed: 10, z: 0.95, sway: 0.03 }, t);
  if (o.leaves) fallingLeaves(t, { n: o.leaves, wind: 0.2, size: 40 });
}

/** A hand (felt mitten with four fingers) wrapped around a mug. grip 0..1 presses the fingers in. */
function gripHand(x, y, s, t, grip) {
  mug(x, y, s, t, { steam: true });
  const k = 1 - grip * 0.18, skin = P.skin;
  for (let f = 0; f < 4; f++) {
    const fy = y - 78 * s + f * 20 * s;
    sheet(closedSmooth([[x - 60 * s, fy - 9 * s], [x + 10 * s * k, fy - 10 * s], [x + 22 * s * k, fy], [x + 10 * s * k, fy + 10 * s], [x - 60 * s, fy + 9 * s]]), skin, { z: 0.7, seed: 600 + f, grain: 0.4, tex: 'paper' });
  }
  sheet(closedSmooth([[x - 150 * s, y - 100 * s], [x - 56 * s, y - 92 * s], [x - 44 * s, y - 10 * s], [x - 150 * s, y - 4 * s]]), skin, { z: 0.68, seed: 610, grain: 0.4, tex: 'paper' });
  sheet(closedSmooth([[x - 300 * s, y - 110 * s], [x - 140 * s, y - 108 * s], [x - 140 * s, y + 4 * s], [x - 300 * s, y + 8 * s]]), P.coatLight, { z: 0.66, seed: 611 });
}

/** The library: five people at a long table, one of them (her) lit from inside. */
function library(t, o = {}) {
  librarySet(t, { lamp: 0.9 });
  floor(1500);
  const xs = [150, 340, 540, 740, 930];
  xs.forEach((x, i) => {
    const me = i === 2;
    if (me && o.light) softSpot(x + 20, 1000, 260, P.cream, 0.3 * o.light);
    person(x, 1080, 0.48, t, me ? { ...HER, flow: 0.3 } : { preset: ['figure', 'man', 'figure', 'woman'][i > 2 ? i - 1 : i], muted: 0.3 + 0.2 * (o.light ?? 0), phase: i * 1.3, flow: 0.2 });
    if (me && o.light) { innerLight(x + 30, 1110, 16, t, o.light * 1.3); }
  });
  // the tiny signals: little cream sparks rise from the others and drift to her
  if (o.signals) xs.forEach((x, i) => {
    if (i === 2) return;
    for (let k = 0; k < 3; k++) {
      const u = clamp((o.signals * 1.6 - k * 0.25 - rnd(i * 3 + k) * 0.2));
      if (u <= 0) continue;
      const sx = lerp(x + 20, xs[2] + 30, eio(u)), sy = lerp(900, 1100, eio(u)) - Math.sin(u * Math.PI) * 160;
      sheet(new Path2D(`M${sx} ${sy - 9} L${sx + 4} ${sy - 3} L${sx + 10} ${sy} L${sx + 4} ${sy + 3} L${sx} ${sy + 9} L${sx - 4} ${sy + 3} L${sx - 10} ${sy} L${sx - 4} ${sy - 3} Z`), P.cream, { z: 0.75, seed: 620 + k, rim: 0.4, grain: 0.2, shadowScale: 0.4 });
    }
  });
  table(40, 1240, 1000, { leg: 400 });
  for (let k = 0; k < 4; k++) sheet(closedSmooth([[120 + k * 240, 1240], [220 + k * 240, 1240], [214 + k * 240, 1226], [126 + k * 240, 1226]]), [P.leaf[1], P.cream, P.leaf[2], P.earth][k], { z: 0.6, seed: 630 + k, rim: 0.6 });
}

/** Her room at night: the stranger's cloud followed her home. */
function room(t, o = {}) {
  bedroomSet(t, { lamp: o.lamp ?? 0.5 });
  floor(1460);
  person(560, 1100, 0.95, t, { ...HER, sad: o.sad ?? 0.7, tilt: -0.05, flow: 0.25, ...o.her });
  if (o.cloud != null) moodCloud(600, 560 + (o.cloudDrop ?? 0) * 60, 1.1, t, { heavy: o.cloud, rain: o.rain ?? 0 });
}

/** The research window: two small figures inside a round window, linked by a thread (with = tangled, for = calm). */
function research(t, o = {}) {
  bedroomSet(t, { lamp: 0.4 }); floor(1460);
  ctx_dim(0.35);
  insetWindow(540, 820, 400, t, (cx, cy) => {
    const pull = o.tangle ?? 0;
    person(cx - 170 + pull * 30, cy + 170, 0.42, t, { ...HER, sad: pull, closed: o.closed, smile: o.smile ?? 0, flow: 0.2 });
    person(cx + 190, cy + 170, 0.42, t, { ...STRANGER, facing: -1, sad: 1 - (o.ease ?? 0), closed: (o.ease ?? 0) > 0.5, smile: o.ease ?? 0 });
    if (o.cloud != null) moodCloud(cx + 190, cy - 110, 0.55, t, { heavy: 1 - (o.ease ?? 0), light: o.ease ?? 0, rain: 0.6 * (1 - (o.ease ?? 0)) });
    if (pull > 0.2) moodCloud(cx - 160, cy - 110, 0.5, t, { heavy: pull, rain: pull * 0.6, seed: 4 });
    thread([cx - 150 + pull * 30, cy + 215], [cx + 170, cy + 215], t, { sag: 40, tangle: pull, glow: 0.4 + (1 - pull) * 0.6, w: 6 });
    innerLight(cx - 140 + pull * 30, cy + 205, 10, t, lerp(1.1, 0.35, pull) * (o.light ?? 1));
  }, { open: o.open ?? 1 });
}
function ctx_dim(a) { ctx.fillStyle = P.wallDeep; ctx.globalAlpha = a; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.globalAlpha = 1; }

// ───────── timeline ─────────
export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t: +t.toFixed(3), type, ...o });
  const at = (w, l) => Wd(w, l);
  const pal = (p) => setPalette(p);

  // S1 · hook: the café. A tear on "crying"; a thread draws from her to the stranger on "why".
  const tCry = at('crying', 0), tWhy = at('why', 1);
  add({
    id: 'S1', at: 0, note: 'café wide · tear on "crying", thread draws on "why"',
    camera: keyframeCamera([{ t: 0, x: 560, y: 980, zoom: 1.0 }, { t: 1, x: 560, y: 960, zoom: 1.08 }]),
    draw: (lt, d, t) => {
      pal('dusk');
      cafe(t, {
        stranger: { tear: clamp((t - tCry + 0.3) / 2.2) },
        cloud: eo(seg(t, tCry, tCry + 1)) * 0.7, rain: 0.3,
        thread: eo(seg(t, tWhy - 0.6, tWhy + 0.6)), light: eo(seg(t, tWhy - 0.2, tWhy + 0.6)) * 0.9, glow: 0.5
      });
    }
  });
  cue(tCry, 'chime', { gain: 0.35 });
  cue(tWhy - 0.3, 'swish', { gain: 0.5 });

  // S2 · close on her: you've never met her; nobody told you. Her eyes stay on the stranger (off-screen right).
  add({
    id: 'S2', at: L(2) - 0.3, note: 'close portrait · she just knows', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 640, y: 820, zoom: 1.12 }, { t: 1, x: 660, y: 780, zoom: 1.22 }]),
    draw: (lt, d, t) => { pal('dusk'); close(t, { light: 0.6 + 0.2 * Math.sin(t), her: { sad: 0.35, blush: 0.6, flow: 0.4 } }); }
  });
  cue(L(2) - 0.3, 'swish', { gain: 0.5 });
  cue(at('nobody', 2), 'tap', { gain: 0.4 });

  // S3 · the cues: the stranger in close-up; windows open on "grips" (hand on cup) and "face" (phone face down);
  //      on "forces" her eyes close into a smile while her brows stay sad: a forced smile.
  const tGrip = at('grips', 3), tFace = at('face', 4), tForce = at('forces', 5);
  add({
    id: 'S3', at: L(3) - 0.3, note: 'the cues · grip window, phone window, forced smile', transitionIn: { type: 'iris', cx: 800, cy: 900, dur: 0.7 },
    camera: keyframeCamera([{ t: 0, x: 600, y: 960, zoom: 1.0 }, { t: 1, x: 620, y: 980, zoom: 1.05 }]),
    capY: 1490,
    draw: (lt, d, t) => {
      pal('dusk');
      wall(t);
      windowFrame(560, 200, 360, 520, t, {});
      lamp(240, 120, 0.8, t, 0.8);
      const forced = t > tForce - 0.1;
      person(720, 1060, 1.05, t, { ...STRANGER, facing: -1, sad: 1, closed: forced, smile: forced ? 1 : 0, blink: forced ? 1 : undefined, tear: forced ? 0 : 0 });
      branch({ x: -60, y: 1960, ang: -1.2, len: 1000, leaves: 8, leafL: 220, leafW: 78, seed: 31, z: 0.85, sway: 0.03 }, t);
      insetWindow(290, 470, 200, t, (cx, cy) => gripHand(cx + 60, cy + 90, 1.25, t, eo(seg(t, tGrip, tGrip + 0.5))), { open: eob(seg(t, tGrip - 0.35, tGrip + 0.35)) });
      insetWindow(300, 960, 170, t, (cx, cy) => { table(cx - 220, cy + 30, 440, { leg: 200 }); phone(cx, cy + 30, 1.6, { faceUp: false }); mug(cx - 120, cy + 30, 0.7, t, { steam: false }); },
        { open: eob(seg(t, tFace - 0.35, tFace + 0.35)) });
    }
  });
  cue(L(3) - 0.3, 'whoosh', { gain: 0.4 });
  cue(tGrip - 0.1, 'tap', { gain: 0.55 });
  cue(tFace - 0.1, 'tap', { gain: 0.55 });
  cue(tForce, 'snip', { gain: 0.4 });

  // S4 · one in five: the library, five people; she is the one lit from inside; tiny signals drift to her.
  const tOne = at('one', 6), tSig = at('signals', 7);
  add({
    id: 'S4', at: L(6) - 0.3, note: 'library · one of five glows on "one in five", signals drift to her', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 540, y: 1000, zoom: 1.08 }, { t: 1, x: 540, y: 1000, zoom: 1.0 }]),
    draw: (lt, d, t) => { pal('dusk'); library(t, { light: eo(seg(t, tOne - 0.2, tOne + 0.6)), signals: seg(t, tSig - 0.8, Le(7) + 0.2) }); }
  });
  cue(L(6) - 0.3, 'swish', { gain: 0.5 });
  cue(tOne, 'chime', { gain: 0.45 });

  // S5 · the weight: home at night; the stranger's cloud followed her and grows heavy.
  const tHeavy = at('heavy', 8), tHome = at('home', 9);
  add({
    id: 'S5', at: L(8) - 0.3, note: 'her room at night · the cloud followed her home', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 560, y: 900, zoom: 1.1 }, { t: 1, x: 560, y: 940, zoom: 1.2 }]),
    draw: (lt, d, t) => { pal(lerpPalette('dusk', 'plum', 0.15)); room(t, { cloud: lerp(0.3, 1, eo(seg(t, tHeavy - 0.4, tHeavy + 0.8))), cloudDrop: eo(seg(t, tHeavy, tHome)), rain: seg(t, tHeavy, tHome + 0.5) }); }
  });
  cue(L(8) - 0.3, 'swish', { gain: 0.45 });
  cue(tHeavy, 'heartbeat', { gain: 0.45 });

  // S6 · the research: a window opens; "with" → the thread knots and pulls her into the rain; "for" → it untangles, her light stays.
  const tEmp = at('empathy', 10), tWith = at('with', 11), tFor = at('for', 12), tStay = at('stay', 12);
  add({
    id: 'S6', at: L(10) - 0.2, note: 'research window · tangled on "with", calm on "for"', transitionIn: { type: 'iris', cx: 540, cy: 820, dur: 0.7 },
    camera: keyframeCamera([{ t: 0, x: 540, y: 860, zoom: 1.0 }, { t: 1, x: 540, y: 840, zoom: 1.06 }]),
    capY: 1500,
    draw: (lt, d, t) => {
      pal(lerpPalette('dusk', 'plum', 0.15));
      const tangle = eo(seg(t, tWith - 0.2, tWith + 0.8)) * (1 - eo(seg(t, tFor - 0.2, tFor + 0.9)));
      research(t, { tangle, ease: eo(seg(t, tStay - 0.4, tStay + 1.0)) * 0.7, cloud: 1, smile: eo(seg(t, tStay, tStay + 0.8)) * 0.6, light: 1 });
    }
  });
  cue(L(10) - 0.2, 'whoosh', { gain: 0.4 });
  cue(tWith, 'rustle', { gain: 0.6 });
  cue(tFor, 'chime', { gain: 0.45 });

  // S7 · the boundary: back to her close-up. A halo grows behind her on "boundary"; the palette turns warm through
  //      "I see you. I care. And I'm still me."; a calm thread reaches out of the halo toward the stranger.
  const tBound = at('boundary', 13), tSee = at('see', 14), tMe = Wd('me', 14);
  add({
    id: 'S7', at: L(13) - 0.3, note: 'boundary halo · palette turns warm · thread reaches out', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 640, y: 860, zoom: 1.12 }, { t: 1, x: 620, y: 880, zoom: 1.02 }]),
    draw: (lt, d, t) => {
      const k = eio(seg(t, tBound - 0.2, tMe + 0.4));
      pal(lerpPalette('dusk', 'red', k));
      close(t, {
        ring: eo(seg(t, tBound - 0.4, tBound + 0.9)), light: 0.7 + 0.5 * k,
        out: eo(seg(t, tSee - 0.2, tSee + 1.0)),
        her: { closed: t > tMe - 0.2, smile: 1, blush: 0.8 + 0.4 * k, flow: 0.45 }, leaves: Math.round(2 + 3 * k)
      });
    }
  });
  cue(L(13) - 0.3, 'swish', { gain: 0.5 });
  cue(tBound, 'chime', { gain: 0.5 });
  cue(tMe, 'chime', { gain: 0.4 });

  // S8 · warm ending: the café again, now warm. Her light is steady, the thread is calm, the stranger's cloud eases and
  //      lifts; the stranger's eyes close into a real smile. Loops to the hook.
  const tOpen = at('open', 16);
  add({
    id: 'S8', at: L(15) - 0.3, note: 'warm café · cloud eases on "protect", real smile on "open", still hold', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 560, y: 960, zoom: 1.1 }, { t: 0.7, x: 560, y: 980, zoom: 1.0 }, { t: 1, x: 560, y: 980, zoom: 1.0 }]),
    draw: (lt, d, t) => {
      pal('red');
      const ease = eo(seg(t, at('protect', 15) - 0.3, tOpen + 0.8));
      cafe(t, {
        lamp: 1, her: { closed: t > tOpen, smile: 1, blush: 1.1 },
        stranger: { sad: 1 - ease, closed: t > tOpen + 0.3, smile: ease, tear: 0 },
        cloud: 0.2 * (1 - ease), cloudLight: ease, cloudLift: ease * 2, thread: 1, light: 1.1, glow: 0.8, leaves: 4
      });
      dust(t, { n: 18, alpha: 0.5 * ease });
    }
  });
  cue(L(15) - 0.3, 'swish', { gain: 0.5 });
  cue(tOpen, 'chime', { gain: 0.6 });

  return { shots, cues };
}
