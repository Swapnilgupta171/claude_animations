// After the family call: the phone lies face down on the table; a hand goes to her mouth; she holds the tears back.
// New: a hand acting on the face (pose 'mouth'), welling eyes, one tear that slides. Plum palette, table seen from the front.
import { wall, P, shade } from '/engine/core/paper.js';
import { lamp } from '/engine/core/intuition.js';
import { eio, seg, lerp } from '/engine/core/lib.js';
import { front, faceMix, poseMix } from '/d1-faces/parts/front.js';
import { tableFront, phoneDown, nightWindow } from '/d1-faces/parts/props.js';
import { mug } from '/engine/core/intuition.js';

export const meta = { title: 'After the family call', palette: 'plum', dur: 7, times: [0.8, 4.5], caption: '"I\'M FINE," YOU SAID.' };

export function draw(t) {
  wall(t);
  nightWindow(110, 300, 300, 380, t, { moon: true });
  lamp(700, 150, 0.85, t, 0.75);
  const k = eio(seg(t, 1.2, 2.6));     // the hand rises to her mouth
  const f = eio(seg(t, 1.6, 3.4));     // the face gives way
  front(560, 850, 1.34, t, {
    cast: 'wren', turn: 0.22, gaze: [-0.2, 0.5], tilt: 0.04,
    pose: poseMix('table', 'mouth', k),
    face: { ...faceMix('tired', 'tears', f), tear: clamp01((t - 3.6) / 2.4) },
    starState: { dim: 0.35 + 0.45 * f },
    under: () => { tableFront(1348, {}); phoneDown(270, 1358, 1.3); mug(900, 1366, 0.9, t, { steam: false }); }
  });
}
function clamp01(v) { return Math.max(0, Math.min(1, v)); }
