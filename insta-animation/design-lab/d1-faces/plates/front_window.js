// REQUIRED PLATE: the old reference moment (Wren at the window, night, dusk), but Wren faces us.
// Same set and camera as review/old_window_profile.js (window 80,240 / lamp 820 / branch from the right).
// The beat: she is looking out of the window, then her eyes come round to us and stay. A soft self-hug.
import { wall } from '/engine/core/paper.js';
import { branch } from '/engine/core/kit.js';
import { windowFrame, lamp } from '/engine/core/intuition.js';
import { eio, seg, lerp } from '/engine/core/lib.js';
import { front, faceMix } from '/d1-faces/parts/front.js';

export const meta = { title: 'NEW: Wren at the window (front / three-quarter)', palette: 'dusk', dur: 7, times: [0.8, 3.5, 5.5], caption: 'YOU NOTICE EVERYTHING.' };

export function draw(t) {
  wall(t);
  windowFrame(80, 240, 380, 600, t, { night: true });
  lamp(820, 140, 0.9, t, 0.9);
  branch({ x: 1120, y: 620, ang: -2.6, len: 480, leaves: 5, leafL: 150, leafW: 52, seed: 5, z: 0.3, fade: 0.38, sway: 0.025 }, t);
  const k = eio(seg(t, 1.5, 3.1));                 // she turns from the window to us
  const g = eio(seg(t, 1.9, 2.8));                 // the eyes arrive a beat before the head settles
  // round 2: closer camera (her figure fills the frame like the old profile one), a soft self-hug, shoulders a little up,
  // a small asymmetry (head tilt ~4 deg, one brow higher) so she is not a symmetric sticker
  const face = faceMix('calm', 'look', k); face.browSkew = lerp(0.3, 0.7, k);
  front(600, 800, 1.46, t, {
    cast: 'wren', pose: 'hug', hunch: 0.35, closeBelow: 470,
    turn: lerp(-0.55, -0.3, k), bodyTurn: lerp(-0.25, -0.12, k), tilt: lerp(0.0, 0.075, k),
    gaze: [lerp(-0.7, 0.75, g), lerp(-0.4, 0, g)],
    face, starState: {}
  });
}
