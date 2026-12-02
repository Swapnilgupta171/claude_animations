// Example short: "Why Your Cheeks Turn Red in the Cold". Every time comes from L() / Le() / Wd(): no typed seconds.
import { W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, keyframeCamera } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { P, wall, softSpot, mix, branch, girl, disc, birds, foliageBand, fallingLeaves, dust, skinCutaway, heart, frost } from './core/kit.js';

// ───────── reusable compositions (a new short re-uses these and writes its own) ─────────

/** The signature frame: girl in profile, centred, framed by branches (mid soft behind, front dark and sharp). */
export function portrait(t, o = {}) {
  const gust = o.gust ?? 0, flow = 0.55 + gust * 1.4;
  wall(t);
  if (o.glow) softSpot(700, 760, 620, P.wallLight, 0.5 * o.glow);
  // midground (soft, faded toward the wall, behind her)
  branch({ x: 150, y: 2000, ang: -1.4, len: 1250, leaves: 8, leafL: 190, leafW: 66, seed: 3, z: 0.3, fade: 0.32, sway: 0.02, gust: gust * 0.05 }, t);
  branch({ x: 1010, y: 2000, ang: -1.85, len: 1150, leaves: 8, leafL: 180, leafW: 62, seed: 4, z: 0.3, fade: 0.32, sway: 0.02, gust: gust * 0.05 }, t);
  branch({ x: 1120, y: 620, ang: -2.6, len: 520, leaves: 5, leafL: 150, leafW: 52, seed: 5, z: 0.3, fade: 0.38, sway: 0.025 }, t);
  branch({ x: -40, y: 330, ang: 0.12, len: 420, leaves: 5, leafL: 140, leafW: 50, seed: 6, z: 0.3, fade: 0.38, sway: 0.025 }, t);
  girl(o.gx ?? 610, o.gy ?? 820, o.gs ?? 1.18, t, { flow, blush: o.blush ?? 0.9, closed: o.closed, smile: o.smile, tilt: o.tilt ?? 0 });
  if (o.particles) fallingLeaves(t, { n: o.particles, wind: 0.3 + gust, z: 0.7 });
  // foreground (sharp, darkest, biggest): frames the edges, never crosses the face
  branch({ x: -40, y: 1960, ang: -1.36, len: 1380, leaves: 10, leafL: 250, leafW: 88, seed: 7, z: 0.85, sway: 0.028, gust: gust * 0.06, thick: 22, bend: 0.35 }, t);
  branch({ x: -70, y: 560, ang: -0.32, len: 400, leaves: 5, leafL: 190, leafW: 66, seed: 8, z: 0.85, sway: 0.035, gust: gust * 0.08 }, t);
  branch({ x: 1140, y: 1480, ang: -2.55, len: 600, leaves: 7, leafL: 220, leafW: 78, seed: 9, z: 0.9, sway: 0.035, gust: -gust * 0.06, colors: [P.leaf[0], P.leaf[1], P.leaf[2]] }, t);
  branch({ x: 1140, y: 1960, ang: -2.15, len: 640, leaves: 6, leafL: 240, leafW: 84, seed: 10, z: 0.95, sway: 0.03, colors: [P.leafFront, P.leaf[0], P.leaf[1]] }, t);
}

/** The wide frame: paper disc, birds, rolling foliage bands, a small bust of the girl among them. */
export function wide(t, o = {}) {
  const sx = o.shift ?? 0;
  wall(t);
  disc(o.dx ?? 760, o.dy ?? 470, o.dr ?? 118, { color: o.discColor });
  birds(o.bx ?? 300, 420, 4, t, { scale: 0.9 });
  foliageBand(930, { color: mix(P.leaf[3], P.wall, 0.35), seed: 1, r: 90, shift: sx * 0.15, z: 0.2, amp: 40 });
  foliageBand(1060, { color: P.leaf[2], seed: 2, r: 100, shift: sx * 0.3, z: 0.3, amp: 50 });
  girl(o.gx ?? 560, 1095, 0.7, t, { flow: o.flow ?? 0.8, blush: o.blush ?? 0.9, closed: o.closed, smile: o.smile, tilt: o.tilt ?? 0.06, z: 0.45 });
  foliageBand(1330, { color: P.leaf[1], seed: 3, r: 120, shift: sx * 0.55, z: 0.55, amp: 55 });
  if (o.frost) for (let k = 0; k < 9; k++) {
    const y = ((rnd(k * 3) * H + t * (40 + rnd(k) * 30)) % (H * 0.8)), x = rnd(k * 7) * W + Math.sin(t + k) * 30;
    frost(x, y, 14 + rnd(k * 2) * 12, t * 0.4 + k, { z: 0.5 });
  }
  foliageBand(1580, { color: P.leaf[0], seed: 4, r: 140, shift: sx * 0.85, z: 0.75, amp: 60 });
  if (o.particles) fallingLeaves(t, { n: o.particles, wind: 0.4, z: 0.8, size: 40 });
  branch({ x: -70, y: 1150, ang: -0.3, len: 400, leaves: 5, leafL: 210, leafW: 74, seed: 12, z: 0.9, sway: 0.03 }, t);
  branch({ x: 1150, y: 760, ang: Math.PI + 0.25, len: 520, leaves: 6, leafL: 200, leafW: 70, seed: 13, z: 0.9, sway: 0.03, colors: [P.leafFront, P.leaf[0]] }, t);
}

/** The cutaway: a round window into the cheek, a felt heart below, frost on the wall when cold. */
export function cutaway(t, o = {}) {
  wall(t);
  branch({ x: -60, y: 600, ang: -0.3, len: 420, leaves: 5, leafL: 150, leafW: 52, seed: 21, z: 0.4, fade: 0.3 }, t);
  branch({ x: 1140, y: 1900, ang: -2.3, len: 520, leaves: 6, leafL: 170, leafW: 58, seed: 22, z: 0.4, fade: 0.3 }, t);
  if (o.frost) for (let k = 0; k < 7; k++) frost(120 + rnd(k * 4) * 840, 160 + rnd(k * 9) * 360 + (k % 2) * 760, (18 + rnd(k) * 16) * o.frost, t * 0.2 + k, { z: 0.35 });
  const hb = o.beat ? 1 + 0.08 * Math.max(0, Math.sin(t * TAU * 1.1)) ** 8 : 1;
  if (o.heart != null) {
    softSpot(540, 1190, 190, P.bloodLight, 0.45 * o.heart);
    heart(540, 1180, 80 * hb, {});
  }
  skinCutaway(540, 720, 330, t, { open: o.open, heat: o.heat, cells: o.cells });
}

// ───────── the timeline ─────────
export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t: +t.toFixed(3), type, ...o });
  const at = (w, l) => Wd(w, l);

  // 1 · hook: the signature portrait. The blush blooms on "rosy"; a cold gust on "cold".
  const tRosy = at('rosy', 0), tCold = at('cold', 1);
  add({
    id: 'S1', at: 0, note: 'portrait · blush blooms on "rosy", gust on "cold"',
    camera: keyframeCamera([{ t: 0, x: 600, y: 900, zoom: 1.0 }, { t: 1, x: 640, y: 820, zoom: 1.07 }]),
    draw: (lt, d, t) => {
      const gust = Math.max(0, Math.sin(clamp((t - tCold + 0.3) / 2.2) * Math.PI));
      portrait(t, { blush: lerp(0.15, 1.15, eo(seg(t, tRosy - 0.2, tRosy + 0.8))), gust, particles: Math.round(3 + gust * 6) });
    }
  });
  cue(tRosy, 'chime', { gain: 0.5 });
  cue(tCold - 0.2, 'rustle', { gain: 0.8 });

  // 2 · the wide world, cold: pale winter sun, frost stars drifting
  add({
    id: 'S2', at: L(2) - 0.35, note: 'wide · frost, birds, slow lateral drift', transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 500, y: 980, zoom: 1.06 }, { t: 1, x: 600, y: 960, zoom: 1.0 }]),
    draw: (lt, d, t) => wide(t, { shift: lt * 40, frost: true, flow: 1.1 })
  });
  cue(L(2) - 0.35, 'swish', { gain: 0.6 });

  // 3 · cutaway: vessels squeeze shut, warmth goes deep (heart)
  const tSqueeze = at('squeeze', 3), tInside = at('inside', 4);
  add({
    id: 'S3', at: L(3) - 0.3, note: 'cutaway · vessels squeeze shut on "squeeze", heart warms on "inside"',
    transitionIn: { type: 'iris', cx: 540, cy: 720, dur: 0.75 },
    camera: keyframeCamera([{ t: 0, x: 540, y: 820, zoom: 1.05 }, { t: 0.5, x: 540, y: 860, zoom: 1.0 }, { t: 1, x: 540, y: 960, zoom: 1.03 }]),
    capY: 1500,
    draw: (lt, d, t) => cutaway(t, {
      open: lerp(0.75, 0.08, eob(seg(t, tSqueeze - 0.1, tSqueeze + 0.6))),
      cells: lerp(1, 0.35, seg(t, tSqueeze, tSqueeze + 0.6)),
      frost: eo(seg(t, L(3), L(3) + 1.2)),
      heart: eo(seg(t, tInside - 0.3, tInside + 0.5)), beat: t > tInside - 0.3, heat: 0
    })
  });
  cue(L(3) - 0.3, 'whoosh', { gain: 0.5 });
  cue(tSqueeze, 'tap', { gain: 0.7 });
  cue(tInside, 'heartbeat', { gain: 0.6 });

  // 4 · same window, closer: the vessels flash open, warmth floods back
  const tOpen = at('open', 6), tRush = at('rush', 7);
  add({
    id: 'S4', at: L(5) - 0.2, note: 'cutaway close · vessels flash open on "open", cells flood on "rush"',
    camera: keyframeCamera([{ t: 0, x: 540, y: 760, zoom: 1.12 }, { t: 1, x: 540, y: 720, zoom: 1.22 }]),
    capY: 1500,
    draw: (lt, d, t) => cutaway(t, {
      open: lerp(0.08, 1, eob(seg(t, tOpen - 0.15, tOpen + 0.55))),
      cells: lerp(0.35, 2.2, eo(seg(t, tRush - 0.3, tRush + 0.8))),
      heat: eo(seg(t, tOpen, tRush + 1.2)),
      frost: 1 - eo(seg(t, tOpen, tOpen + 1.0)), heart: 1, beat: true
    })
  });
  cue(tOpen, 'snip', { gain: 0.6 });
  cue(tRush - 0.1, 'swish', { gain: 0.55 });

  // 5 · back to her, close on the cheek (the window shrinks into the blush)
  const tClose = at('close', 9);
  add({
    id: 'S5', at: L(8) - 0.25, note: 'portrait close on the cheek · blush deepens on "close"',
    transitionIn: { type: 'iris', cx: 695, cy: 655, dur: 0.75 },
    camera: keyframeCamera([{ t: 0, x: 690, y: 690, zoom: 1.75 }, { t: 1, x: 680, y: 700, zoom: 1.62 }]),
    draw: (lt, d, t) => portrait(t, { blush: lerp(0.8, 1.35, eo(seg(t, tClose - 0.3, tClose + 0.8))), gust: 0.1 })
  });
  cue(L(8) - 0.25, 'whoosh', { gain: 0.4 });

  // 6 · the glow: the whole wall warms behind her
  const tGlow = at('glow', 10);
  add({
    id: 'S6', at: L(10) - 0.2, note: 'portrait medium · wall warms, dust glows on "glow"',
    camera: keyframeCamera([{ t: 0, x: 620, y: 820, zoom: 1.18 }, { t: 1, x: 600, y: 880, zoom: 1.05 }]),
    draw: (lt, d, t) => {
      const g = eo(seg(t, tGlow - 0.8, tGlow + 0.6));
      portrait(t, { blush: 1.2 + 0.3 * g, glow: g, gust: 0.15, particles: 3 });
      dust(t, { n: 22, alpha: 0.4 + g });
    }
  });
  cue(tGlow, 'chime', { gain: 0.6 });

  // 7 · end: the wide world again, warm now; she closes her eyes and smiles. Loops to the hook.
  add({
    id: 'S7', at: L(11) - 0.3, note: 'wide · eyes closed, smile, falling leaves; settles to a still hold',
    transitionIn: { type: 'leaves', dur: 0.8 },
    camera: keyframeCamera([{ t: 0, x: 560, y: 1000, zoom: 1.14 }, { t: 0.75, x: 560, y: 960, zoom: 1.0 }, { t: 1, x: 560, y: 960, zoom: 1.0 }]),
    draw: (lt, d, t) => wide(t, { shift: lt * 18, closed: lt > 1.0, smile: 1, blush: 1.2, particles: 6, flow: 0.5, tilt: 0.06 })
  });
  cue(L(11) - 0.3, 'swish', { gain: 0.55 });
  cue(at('safe', 11), 'chime', { gain: 0.7 });

  return { shots, cues };
}
