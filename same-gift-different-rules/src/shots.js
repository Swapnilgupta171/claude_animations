// "Male vs Female Empaths: Same Gift, Different Rules" — Soft Paper Cut, intuition kit. All times from L() / Wd().
// Arc: the same sad room (dusk) → she cares for everyone / he goes quiet → same gift, split frame → equal in men and
//      women → childhood rules (plum memory) → hide it / hold it → self-report vs body → he feels as much → both are
//      allowed (palette turns warm) → side by side, same heart.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, keyframeCamera } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { setPalette, lerpPalette, P, sheet, closedSmooth, softSpot, mix, shade, circlePath } from './core/paper.js';
import { wall, branch, person, fallingLeaves, dust, heart } from './core/kit.js';
import { thread, innerLight, moodCloud, boundaryRing, insetWindow, windowFrame, lamp, table, mug, cafeSet, classroomSet, bedroomSet, floor } from './core/intuition.js';

const HER = { preset: 'girl' };
const HIM = { preset: 'man' };

/** A felt patch that slides over a chest light: hiding a feeling. k 0 = open, 1 = covered. */
function patch(x, y, r, k, color) {
  if (k <= 0) return;
  const px = lerp(x - r * 3.2, x, eio(clamp(k)));
  const p = new Path2D(); p.roundRect(px - r * 1.5, y - r * 1.3, r * 3, r * 2.6, r * 0.9);
  sheet(p, color, { z: 0.82, seed: 650, grain: 0.85 });
  for (let i = 0; i < 4; i++) sheet(circlePath(px - r * 1.1 + i * r * 0.72, y - r * 1.05, r * 0.08), shade(color, -0.25), { z: 0.83, seed: 651 + i, rim: 0, shadowScale: 0.2 });
}
/** A felt speech bubble (how much someone *says* they feel). s scales it. */
function bubble(x, y, s, a = 1) {
  if (s <= 0.02) return;
  const p = closedSmooth([[x - 90 * s, y], [x - 60 * s, y - 52 * s], [x + 60 * s, y - 52 * s], [x + 90 * s, y], [x + 50 * s, y + 42 * s], [x - 6 * s, y + 44 * s], [x - 28 * s, y + 80 * s], [x - 40 * s, y + 40 * s], [x - 70 * s, y + 36 * s]]);
  sheet(p, P.cream, { z: 0.6, seed: 660 + Math.round(x), alpha: a < 0.98 ? a : undefined });
  if (a > 0.98) for (let i = 0; i < 3; i++) sheet(circlePath(x - 36 * s + i * 36 * s, y - 4 * s, 8 * s), P.leaf[1], { z: 0.62, seed: 663 + i, rim: 0.4, shadowScale: 0.3 });
}

/** Close portrait. who = HER | HIM; o: facing, light, cover, clouds, ring, tear, ... */
function close(t, who, o = {}) {
  const f = o.facing ?? (who === HIM ? -1 : 1);
  const x = f > 0 ? 600 : 480, cx = x + 80 * f;
  wall(t);
  windowFrame(f > 0 ? 80 : 620, 240, 380, 600, t, { night: o.night ?? false });
  lamp(f > 0 ? 820 : 260, 140, 0.9, t, 0.9);
  if (o.ring) boundaryRing(x + 10 * f, 760, 470, t, o.ring, { warm: true, thick: 22 });
  if (o.clouds) o.clouds.forEach(([dx, dy, s, c], i) => moodCloud(x + dx, 330 + dy, s, t, { heavy: c.heavy ?? 0.7, light: c.light ?? 0, rain: c.rain ?? 0, seed: i * 5 }));
  person(x, 830, 1.15, t, { ...who, facing: f, ...o.pose });
  if (o.light) innerLight(cx, 940, 26, t, o.light);
  if (o.cover) patch(cx, 940, 34, o.cover, who === HIM ? shade(mix(P.leaf[3], P.cream, 0.3), -0.08) : P.coatLight);
  if (o.threads) [[-200, 300], [-260, 700], [-120, 1150]].forEach(([dx, ty], i) => thread([cx, 940], [f > 0 ? W + 80 : -80, ty], t, { sag: 30, progress: clamp(o.threads * 1.4 - i * 0.2), glow: 0.5, w: 6, seed: 670 + i }));
  branch({ x: f > 0 ? -40 : W + 40, y: 1960, ang: f > 0 ? -1.36 : -1.78, len: 1300, leaves: 9, leafL: 240, leafW: 84, seed: 7, z: 0.85, sway: 0.028, thick: 22, bend: f > 0 ? 0.35 : -0.35 }, t);
  branch({ x: f > 0 ? W + 60 : -60, y: 1960, ang: f > 0 ? -2.15 : -0.99, len: 640, leaves: 6, leafL: 240, leafW: 84, seed: 10, z: 0.95, sway: 0.03 }, t);
  if (o.leaves) fallingLeaves(t, { n: o.leaves, wind: 0.2, size: 40 });
}

/** The sad room: a café, someone crying in the middle, her on the left, him on the right. */
function sadRoom(t, o = {}) {
  cafeSet(t, { lamp: 0.7, wx: 360, wy: 200, shelf: false, lx: 160 });
  floor(1500);
  moodCloud(540, 560 - (o.lift ?? 0) * 80, 0.75, t, { heavy: 0.9 * (1 - (o.ease ?? 0)), rain: 0.5 * (1 - (o.ease ?? 0)), light: o.ease ?? 0 });
  person(560, 1000, 0.62, t, { preset: 'woman', sad: 1 - (o.ease ?? 0), tear: o.tear ?? 0, closed: (o.ease ?? 0) > 0.6, smile: o.ease ?? 0, muted: 0.12, phase: 2 });
  const inH = o.inHer ?? 1, inM = o.inHim ?? 1;
  if (inH > 0) person(lerp(-260, 180, eo(inH)), 1030, 0.7, t, { ...HER, ...o.her });
  if (inM > 0) person(lerp(W + 260, 920, eo(inM)), 1020, 0.72, t, { ...HIM, facing: -1, ...o.him });
  if (o.thread) { thread([180 + 44, 1080], [520, 1060], t, { sag: 40, progress: o.thread, glow: 0.5, w: 5 }); thread([920 - 45, 1070], [600, 1060], t, { sag: 40, progress: o.thread, glow: 0.5, w: 5, seed: 302 }); }
  if (o.lights) { innerLight(224, 1075, 14, t, o.lights); innerLight(875, 1065, 14, t, o.lights); }
  table(380, 1300, 360, { leg: 300 }); mug(560, 1300, 0.65, t);
  if (o.hearts) heart(560, 1180, 46 * o.hearts * (1 + 0.06 * Math.max(0, Math.sin(t * TAU)) ** 6));
}

/** Split frame: left = fnL, right = fnR, with a felt divider. */
function split(t, fnL, fnR, div = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip(); ctx.translate(-270, 0); fnL(t); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip(); ctx.translate(270, 0); fnR(t); ctx.restore();
  if (div > 0) { const y = lerp(-H, 0, eob(clamp(div))); sheet(closedSmooth([[W / 2 - 12, y - 40], [W / 2 + 12, y - 40], [W / 2 + 14, y + H + 40], [W / 2 - 14, y + H + 40]]), P.wallDeep, { z: 0.9, seed: 680 }); }
}

// ───────── timeline ─────────
export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t: +t.toFixed(3), type, ...o });
  const at = (w, l) => Wd(w, l);
  const pal = (p) => setPalette(p);
  const PLUM = () => lerpPalette('plum', 'dusk', 0.25);

  // S1 · two empaths walk into the same sad room (she slides in left, he slides in right)
  const tEmp = at('empaths', 0);
  add({
    id: 'S1', at: 0, note: 'sad room · she and he walk in',
    camera: keyframeCamera([{ t: 0, x: 540, y: 980, zoom: 1.08 }, { t: 1, x: 540, y: 960, zoom: 1.0 }]),
    draw: (lt, d, t) => { pal('dusk'); sadRoom(t, { tear: clamp(t / 3), inHer: seg(t, tEmp - 0.4, tEmp + 0.6), inHim: seg(t, tEmp, tEmp + 1.0), lights: eo(seg(t, Le(0) - 0.4, Le(0) + 0.3)) * 0.8 }); }
  });
  cue(tEmp, 'swish', { gain: 0.45 });

  // S2 · she feels everything and starts taking care of everyone (threads reach out to everyone off-screen)
  const tCare = at('care', 1);
  add({
    id: 'S2', at: L(1) - 0.3, note: 'her close · threads go out to everyone on "care"', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 620, y: 820, zoom: 1.1 }, { t: 1, x: 640, y: 800, zoom: 1.16 }]),
    draw: (lt, d, t) => { pal('dusk'); close(t, HER, { light: 1, threads: eo(seg(t, tCare - 0.6, tCare + 0.8)), pose: { blink: 0, tilt: 0.04 } }); }
  });
  cue(tCare, 'chime', { gain: 0.35 });

  // S3 · he feels everything too, and goes completely quiet (a felt patch slides over his light; everything stills)
  const tQuiet = at('quiet', 2);
  add({
    id: 'S3', at: L(2) - 0.25, note: 'his close · patch covers his light on "quiet"', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 460, y: 820, zoom: 1.1 }, { t: 1, x: 440, y: 800, zoom: 1.18 }]),
    draw: (lt, d, t) => {
      pal('dusk');
      const q = eo(seg(t, tQuiet - 0.4, tQuiet + 0.4));
      close(t, HIM, { light: 1, cover: q, clouds: [[0, 0, 0.75, { heavy: 0.6, rain: 0.2 }]], pose: { sad: 0.6, flow: 0.4 * (1 - q), breathe: 1 - 0.8 * q, blink: q > 0.5 ? 0.3 : undefined } });
    }
  });
  cue(tQuiet, 'thud', { gain: 0.45 });

  // S4 · same gift (both lights), different rules (a divider drops between them)
  const tGift = at('gift', 3), tRules = at('rules', 3);
  add({
    id: 'S4', at: L(3) - 0.25, note: 'split · both lights on "gift", divider drops on "rules"',
    draw: (lt, d, t) => {
      pal('dusk');
      const g = eo(seg(t, tGift - 0.3, tGift + 0.4));
      split(t, (tt) => close(tt, HER, { light: 0.4 + 0.8 * g, pose: { blink: 0 } }), (tt) => close(tt, HIM, { light: 0.4 + 0.8 * g, pose: { blink: 0 } }), seg(t, tRules - 0.2, tRules + 0.4));
    }
  });
  cue(tGift, 'chime', { gain: 0.45 });
  cue(tRules, 'thud', { gain: 0.5 });

  // S5 · just as often in men as in women: two rows (women, men); on "often" one in each row lights up
  const tOften = at('often', 4);
  add({
    id: 'S5', at: L(4) - 0.3, note: 'two rows · one woman and one man light up together on "often"', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 540, y: 940, zoom: 1.06 }, { t: 1, x: 540, y: 960, zoom: 1.0 }]),
    draw: (lt, d, t) => {
      pal('dusk'); wall(t);
      const k = eo(seg(t, tOften - 0.3, tOften + 0.5));
      const rows = [[['woman', 'bob', 'girl', 'elder'], 760, 2], [['man', 'bearded', 'man', 'boy'], 1240, 1]];
      rows.forEach(([cast, y, lit], r) => cast.forEach((preset, i) => {
        const x = 170 + i * 250, me = i === lit;
        if (me) softSpot(x + 20, y - 40, 200, P.cream, 0.3 * k);
        person(x, y, 0.42, t, { preset, muted: me ? 0 : 0.15 + 0.2 * k, phase: i + r * 2, flow: 0.2 });
        if (me) innerLight(x + 26, y + 30, 12, t, k * 1.3);
      }));
    }
  });
  cue(tOften, 'chime', { gain: 0.5 });

  // S6 · little boys hear "don't cry" (plum memory): a boy with a tear; a big figure; on "cry" the tear stops, a patch.
  const tCry = at('cry', 5);
  add({
    id: 'S6', at: L(5) - 0.25, note: 'memory · boy with tear; on "cry" the tear stops and a patch covers his light', transitionIn: { type: 'iris', cx: 360, cy: 760, dur: 0.7 },
    camera: keyframeCamera([{ t: 0, x: 480, y: 900, zoom: 1.04 }, { t: 1, x: 460, y: 880, zoom: 1.1 }]),
    draw: (lt, d, t) => {
      pal(PLUM()); classroomSet(t); floor(1480);
      const c = eo(seg(t, tCry - 0.2, tCry + 0.5));
      person(900, 880, 1.0, t, { preset: 'bearded', facing: -1, muted: 0.35, phase: 1, blink: 0 });
      person(340, 1060, 0.85, t, { preset: 'boy', sad: 1 - 0.7 * c, tear: c > 0 ? 0.45 : clamp((t - L(5) + 0.3) / 1.4) * 0.8, blink: 0 });
      innerLight(400, 1110, 16, t, 1 - 0.6 * c); patch(400, 1110, 24, c, P.leaf[2]);
    }
  });
  cue(tCry, 'snip', { gain: 0.45 });

  // S7 · little girls hear "be nice": a child girl holds a forced smile, threads out to two grown-ups' clouds.
  const tNice = at('nice', 6);
  add({
    id: 'S7', at: L(6) - 0.2, note: 'memory · girl child, forced smile on "nice", threads to grown-ups', transitionIn: { type: 'leaves', dur: 0.7 },
    camera: keyframeCamera([{ t: 0, x: 560, y: 900, zoom: 1.04 }, { t: 1, x: 580, y: 880, zoom: 1.1 }]),
    draw: (lt, d, t) => {
      pal(PLUM()); classroomSet(t); floor(1480);
      const n = eo(seg(t, tNice - 0.2, tNice + 0.5));
      [[820, 900, 0.85, 'woman'], [700, 760, 0.6, 'elder']].forEach(([x, y, s, p], i) => { moodCloud(x - 20, y - 300 * s, 0.5, t, { heavy: 0.8, rain: 0.3, seed: i }); person(x, y, s, t, { preset: p, facing: -1, sad: 0.8, muted: 0.25, phase: i * 2 }); });
      person(330, 1080, 0.85, t, { preset: 'child', closed: n > 0.3, smile: n, sad: 0.8, blink: 0 });
      [[820, 900, 0.85], [700, 760, 0.6]].forEach(([x, y, s], i) => thread([395, 1130], [x - 60 * s, y + 70 * s], t, { sag: 30, progress: n, w: 5, glow: 0.3, seed: 690 + i }));
    }
  });
  cue(tNice, 'tap', { gain: 0.45 });

  // S8 · so he learns to hide it (grown man, patch slides over his light)
  const tHide = at('hide', 7);
  add({
    id: 'S8', at: L(7) - 0.2, note: 'him · patch slides over his light on "hide"', transitionIn: { type: 'leaves', dur: 0.7 },
    camera: keyframeCamera([{ t: 0, x: 460, y: 840, zoom: 1.12 }, { t: 1, x: 460, y: 840, zoom: 1.18 }]),
    draw: (lt, d, t) => { pal('dusk'); close(t, HIM, { light: 1, cover: eo(seg(t, tHide - 0.2, tHide + 0.5)), pose: { blink: 0, sad: 0.3 } }); }
  });
  cue(tHide, 'thud', { gain: 0.45 });

  // S9 · and she learns to hold it for everyone (clouds stack above her on "hold")
  const tHold = at('hold', 8);
  add({
    id: 'S9', at: L(8) - 0.15, note: 'her · clouds stack above her on "hold"', transitionIn: { type: 'leaves', dur: 0.7 },
    camera: keyframeCamera([{ t: 0, x: 620, y: 760, zoom: 1.06 }, { t: 1, x: 620, y: 780, zoom: 1.12 }]),
    draw: (lt, d, t) => {
      pal('dusk');
      const a = eo(seg(t, tHold - 0.4, tHold + 0.2)), b = eo(seg(t, tHold, tHold + 0.6)), c = eo(seg(t, tHold + 0.3, tHold + 0.9));
      const cl = [];
      if (a > 0.02) cl.push([-170, 50, 0.6 * a, { heavy: 0.8, rain: 0.3 }]); if (b > 0.02) cl.push([170, 30, 0.62 * b, { heavy: 0.8, rain: 0.3 }]); if (c > 0.02) cl.push([0, -90, 0.75 * c, { heavy: 0.9, rain: 0.5 }]);
      close(t, HER, { clouds: cl, light: 0.9, pose: { sad: 0.5 * c, blink: 0 } });
    }
  });
  cue(tHold, 'rustle', { gain: 0.55 });

  // S10 · research window: speech bubbles (what people *report*: hers big, his small) → hearts (what the body does: equal)
  const tRep = at('report', 9), tReact = at('reactions', 10), tGap = at('gap', 10);
  add({
    id: 'S10', at: L(9) - 0.25, note: 'window · bubbles on "report" (hers big, his small); equal hearts on "reactions"', transitionIn: { type: 'iris', cx: 540, cy: 820, dur: 0.6 },
    camera: keyframeCamera([{ t: 0, x: 540, y: 860, zoom: 1.0 }, { t: 1, x: 540, y: 840, zoom: 1.05 }]),
    capY: 1500,
    draw: (lt, d, t) => {
      pal('dusk'); wall(t); ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 0.3; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      insetWindow(540, 820, 400, t, (cx, cy) => {
        const r = eo(seg(t, tRep - 0.3, tRep + 0.5)), h = eo(seg(t, tReact - 0.3, tReact + 0.6)), g = eo(seg(t, tGap - 0.2, tGap + 0.6));
        person(cx - 180, cy + 170, 0.42, t, { ...HER, blink: 0 });
        person(cx + 190, cy + 170, 0.42, t, { ...HIM, facing: -1, blink: 0 });
        bubble(cx - 140, cy - 150, r * lerp(1.0, 0.85, g), 1);
        bubble(cx + 150, cy - 100, r * lerp(0.42, 0.85, g), 1);
        if (h > 0) { const beat = 1 + 0.08 * Math.max(0, Math.sin(t * TAU * 1.1)) ** 8; heart(cx - 150, cy + 120, 30 * h * beat); heart(cx + 160, cy + 120, 30 * h * beat); }
      });
    }
  });
  cue(tRep, 'tap', { gain: 0.45 });
  cue(tReact, 'heartbeat', { gain: 0.55 });
  cue(tGap, 'chime', { gain: 0.4 });

  // S11 · he doesn't feel less (patch slides off: his light is as bright as hers), he learned not to show it
  const tLess = at('less', 11);
  add({
    id: 'S11', at: L(11) - 0.25, note: 'him · patch slides off on "less", bright light', transitionIn: { type: 'leaves', dur: 0.7 },
    camera: keyframeCamera([{ t: 0, x: 460, y: 840, zoom: 1.16 }, { t: 1, x: 460, y: 820, zoom: 1.08 }]),
    draw: (lt, d, t) => { pal(lerpPalette('dusk', 'red', 0.15)); const o = eio(seg(t, tLess - 0.2, tLess + 0.7)); close(t, HIM, { light: 0.6 + 0.8 * o, cover: 1 - o, pose: { blink: 0, sad: 0.2 } }); }
  });
  cue(tLess, 'swish', { gain: 0.45 });

  // S12 · the quiet one: your feelings are allowed (halo; a single tear; eyes close; small smile). Palette warms.
  const tAllow = at('allowed', 12);
  add({
    id: 'S12', at: L(12) - 0.3, note: 'him · halo, tear and smile on "allowed"', transitionIn: { type: 'leaves', dur: 0.7 },
    camera: keyframeCamera([{ t: 0, x: 460, y: 840, zoom: 1.1 }, { t: 1, x: 460, y: 860, zoom: 1.02 }]),
    draw: (lt, d, t) => {
      const k = eio(seg(t, L(12), tAllow + 0.6)) * 0.6; pal(lerpPalette('dusk', 'red', 0.15 + k));
      const a = eo(seg(t, tAllow - 0.3, tAllow + 0.6));
      close(t, HIM, { ring: eo(seg(t, L(12), L(12) + 1.2)), light: 1.2, pose: { closed: a > 0.4, smile: a * 0.8, tear: a > 0 ? lerp(0.2, 0.7, a) : 0 } });
    }
  });
  cue(tAllow, 'chime', { gain: 0.5 });

  // S13 · the one holding everyone: you can put it down (her clouds lift away; she exhales; halo)
  const tDown = at('down', 13);
  add({
    id: 'S13', at: L(13) - 0.3, note: 'her · clouds lift away on "down", halo, smile', transitionIn: { type: 'leaves', dur: 0.7 },
    camera: keyframeCamera([{ t: 0, x: 620, y: 780, zoom: 1.08 }, { t: 1, x: 620, y: 820, zoom: 1.02 }]),
    draw: (lt, d, t) => {
      pal(lerpPalette('dusk', 'red', 0.8));
      const u = eio(seg(t, tDown - 0.3, tDown + 1.1));
      close(t, HER, { ring: 1, light: 1.2, clouds: [[-170 - u * 600, 50 - u * 300, 0.6, { heavy: 0.8 * (1 - u), light: u }], [170 + u * 600, 30 - u * 280, 0.62, { heavy: 0.8 * (1 - u), light: u }], [0, -90 - u * 500, 0.75, { heavy: 0.9 * (1 - u), light: u }]], pose: { closed: u > 0.3, smile: u, blush: 1.1 } });
    }
  });
  cue(tDown, 'whoosh', { gain: 0.45 });

  // S14 · different rules, same heart: the warm room, both lit equally, a calm thread each way, a felt heart. Loops.
  const tHeart = at('heart', 14);
  add({
    id: 'S14', at: L(14) - 0.3, note: 'warm room · both lights, heart on "heart", still hold', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 540, y: 980, zoom: 1.1 }, { t: 0.6, x: 540, y: 980, zoom: 1.0 }, { t: 1, x: 540, y: 980, zoom: 1.0 }]),
    draw: (lt, d, t) => {
      pal('red');
      sadRoom(t, { ease: 1, lift: 1, thread: 1, lights: 1.2, hearts: eob(seg(t, tHeart - 0.3, tHeart + 0.4)), her: { smile: 1, closed: t > tHeart, blush: 1.1 }, him: { smile: 1, closed: t > tHeart + 0.2 } });
      dust(t, { n: 16, alpha: 0.5 });
    }
  });
  cue(tHeart, 'chime', { gain: 0.6 });

  return { shots, cues };
}
