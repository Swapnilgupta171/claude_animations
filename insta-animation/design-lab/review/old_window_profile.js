// REFERENCE (old look): the engine's "portrait" frame, redrawn here with the engine's own parts.
// Wren in profile facing right, window + lamp + branch. Used for the old-vs-new side-by-side.
import { wall } from '/engine/core/paper.js';
import { branch } from '/engine/core/kit.js';
import { person } from '/engine/core/people.js';
import { windowFrame, lamp, innerLight } from '/engine/core/intuition.js';

export const meta = { title: 'OLD: Wren at the window (profile)', palette: 'dusk', dur: 6, times: [2.5], caption: 'YOU NOTICE EVERYTHING.' };

export function draw(t) {
  const x = 610, cx = x + 80;
  wall(t);
  windowFrame(80, 240, 380, 600, t, { night: true });
  lamp(820, 140, 0.9, t, 0.9);
  branch({ x: 1120, y: 620, ang: -2.6, len: 480, leaves: 5, leafL: 150, leafW: 52, seed: 5, z: 0.3, fade: 0.38, sway: 0.025 }, t);
  person(x, 830, 1.15, t, { preset: 'girl', sad: 0.3 });
  innerLight(cx, 940, 26, t, 0.6);
}
