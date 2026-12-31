// "Are you okay?" Two people at a café table, over the friend's shoulder: the friend's back fills the near corner,
// Wren faces her (and almost us). The friend's hand comes across the table and rests on Wren's hand.
// New: an over-the-shoulder framing, a back view, two people who actually face each other, a touch between hands.
import { wall, P, shade, mix, sheet } from '/engine/core/paper.js';
import { windowFrame, lamp, plant } from '/engine/core/intuition.js';
import { eio, seg, lerp } from '/engine/core/lib.js';
import { front, faceMix, capsule, mitten } from '/d1-faces/parts/front.js';
import { tableFront } from '/d1-faces/parts/props.js';
import { mugFront } from '/d1-faces/parts/props.js';

export const meta = { title: '"Are you okay?" (over the shoulder)', palette: 'olive', dur: 7, times: [1, 4.5], caption: '"ARE YOU OKAY?"' };

const WREN = [760, 860, 1.08];
const wrenPose = {
  L: { e: [-250, 420], w: [-150, 400], a: 2.55, th: 1, curl: 0.3 },        // her hand lies on the table, toward the friend
  R: { e: [250, 420], w: [150, 390], a: Math.PI - 0.2, th: 1, curl: 0.4 }
};

export function draw(t) {
  wall(t);
  windowFrame(580, 300, 360, 760, t, { night: true, moon: false });
  lamp(330, 150, 0.85, t, 0.9);
  plant(140, 1000, 1.0, t);
  const touch = eio(seg(t, 1.6, 3.2));           // the friend's hand arrives
  const soft = eio(seg(t, 2.6, 4.4));            // and Wren softens: tears, then the start of relief
  const [wx, wy, ws] = WREN;
  front(wx, wy, ws, t, {
    cast: 'wren', turn: -0.5, gaze: [lerp(-0.2, -0.75, touch), lerp(0.6, 0.25, touch)], tilt: lerp(0.02, -0.06, soft),
    face: faceMix({ lid: 0.3, brow: 0.6, mouth: -0.25, mouthW: 0.8, press: 0.6, nod: 0.25 }, { lid: 0.12, brow: 0.85, browIn: 0.5, mouth: 0.05, mouthW: 0.8, well: 1, blush: 1.3 }, soft),
    pose: wrenPose, starState: { dim: 0.5 * (1 - soft), glow: 0.25 * soft },
    under: () => { tableFront(1300, { color: mix(P.earth, P.cream, 0.15) }); mugFront(880, 1262, 0.62, t); }
  });
  // the friend's reaching arm (under her back), then her hand on Wren's
  const hand = [wx - 150 * ws - 52, wy + 400 * ws + 34];          // where Wren's hand lies on the table
  const el = [lerp(560, 575, touch), lerp(1560, 1500, touch)];
  const wr = [lerp(520, hand[0] + 34, touch), lerp(1560, hand[1] + 74, touch)];
  const sleeve = mix(shade(P.leaf[0], -0.05), P.leaf[1], 0.55);
  if (touch > 0.01) {
    sheet(capsule(el, wr, 96, 80), sleeve, { z: 0.82, seed: 92, grain: 0.9 });
    sheet(capsule([wr[0] + 8, wr[1] + 16], [wr[0] - 2, wr[1] - 2], 76, 74), mix(P.cream, P.leaf[3], 0.3), { z: 0.84, seed: 93, grain: 0.95, rim: 1 });
    mitten(wr[0] - 3, wr[1] - 6, -1.95, 1.12, { th: -1, curl: 0.15, z: 0.86, thumbBehind: true });
  }
  // the friend, seen from behind (big, near, a little darker: the near plane)
  front(250, 1330, 1.55, t, { cast: 'friend', view: 'back', muted: 0.18, mutedTo: shade(P.wallDeep, -0.3), z: 0.7 });
}
