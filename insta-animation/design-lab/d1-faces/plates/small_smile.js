// The ending: morning, both hands around a warm mug; she looks up from it, finds us, and a small real smile arrives.
// New: the smile reached in the eyes first (lower lids lift), then the mouth; eye contact as the last beat. Rose palette.
import { wall, P, mix } from '/engine/core/paper.js';
import { windowFrame } from '/engine/core/intuition.js';
import { eio, seg, lerp } from '/engine/core/lib.js';
import { front, faceMix } from '/d1-faces/parts/front.js';
import { mugFront, fairyLights } from '/d1-faces/parts/props.js';

export const meta = { title: 'The small real smile (mug, eye contact)', palette: 'rose', dur: 7, times: [0.8, 5], caption: 'YOU ARE SEEN.' };

export function draw(t) {
  wall(t);
  windowFrame(650, 250, 380, 620, t, { night: false });
  fairyLights(-20, 150, 1100, 210, t, 1);
  const up = eio(seg(t, 1.4, 2.6));       // eyes come up from the mug to us
  const sm = eio(seg(t, 2.4, 4.2));       // the smile arrives (eyes first, then mouth)
  const face = faceMix(faceMix('calm', 'look', up), 'smile', sm);
  face.mouth = lerp(face.mouth, 0.85, eio(seg(t, 3.0, 4.6)));
  face.blush = lerp(1, 1.12, sm);
  front(500, 860, 1.3, t, {
    cast: 'wren', turn: 0.22, tilt: lerp(0.0, 0.07, sm), nod: lerp(0.4, 0, up),
    gaze: [lerp(0.1, -0.55, up), lerp(0.9, 0, up)],
    face, pose: 'mug', prop: (tt) => mugFront(0, 0, 1, tt, { steam: false }),
    starState: { glow: 0.2 * sm }
  });
}
