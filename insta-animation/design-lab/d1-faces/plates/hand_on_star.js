// The warm turn, close: Wren lays a hand over the star on her chest, closes her eyes, breathes out.
// The star glows through and around her fingers; the palette turns dusk -> amber while it happens.
// New: a hand acting on the star (pose 'heart'), relief, the warm turn on a front face. Engine: scene "star" with a front cast.
import { wall, P, warmTurn } from '/engine/core/paper.js';
import { eio, seg, lerp } from '/engine/core/lib.js';
import { branch } from '/engine/core/kit.js';
import { front, faceMix, poseMix, POSES } from '/d1-faces/parts/front.js';
// in a close-up the resting arm hangs out of frame
const low = { e: [-262, 420], w: [-270, 800], a: 1.62, th: 1, curl: 0.35 };
const REST = { L: low, R: { ...low, e: [262, 420], w: [270, 800], a: Math.PI - 1.62, th: -1 } }, HEART = { L: low, R: POSES.heart.R };

export const meta = { title: 'Hand over the star (warm turn)', palette: 'dusk', dur: 8, times: [0.8, 4, 6.5], caption: "YOU'RE ALLOWED TO REST." };
const K = (t) => eio(seg(t, 2.2, 6.0));
export function palette(t) { return warmTurn('dusk', 'amber', K(t)); }

export function draw(t) {
  wall(t);
  branch({ x: -40, y: 360, ang: -0.35, len: 420, leaves: 5, leafL: 140, leafW: 48, seed: 9, z: 0.3, fade: 0.35, sway: 0.02 }, t);
  branch({ x: 1120, y: 1180, ang: -2.7, len: 380, leaves: 4, leafL: 130, leafW: 46, seed: 12, z: 0.3, fade: 0.35, sway: 0.02 }, t);
  const h = eio(seg(t, 0.6, 2.2));               // the hand rises to the star
  const k = K(t);
  front(540, 770, 1.62, t, {
    cast: 'wren', turn: 0.08, tilt: lerp(0.02, -0.07, k), gaze: [0, 0.3],
    pose: poseMix(REST, HEART, h),
    face: faceMix('tired', 'relief', eio(seg(t, 1.8, 3.6))),
    starState: { dim: 0.5 * (1 - h), glow: lerp(0.15, 0.85, k) }
  });
}
