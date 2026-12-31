// Cast board: the front rig's people (Wren, the friend, the mother, a man), each with a different face and pose,
// in one palette so they can be compared. Shows the rig is a family, not one girl.
import { wall, sheet, P, mix, closedSmooth } from '/engine/core/paper.js';
import { ctx } from '/engine/core/lib.js';
import { front } from '/d1-faces/parts/front.js';
import { mugFront } from '/d1-faces/parts/props.js';

export const meta = { title: 'Front cast: Wren, friend, mother, man', palette: 'amber', dur: 6, times: [2.5] };

const CELLS = [
  ['wren', 'look', 'elbow', 0.15, 'WREN'], ['friend', 'worry', 'reach', -0.3, 'THE FRIEND'],
  ['mother', 'calm', 'mug', 0.25, 'THE MOTHER'], ['man', 'smile', 'rest', -0.2, 'A MAN']
];

export function draw(t) {
  wall(t);
  CELLS.forEach(([cast, face, pose, turn, label], i) => {
    const cx = 290 + (i % 2) * 500, cy = 470 + Math.floor(i / 2) * 900;
    ctx.save(); ctx.beginPath(); ctx.rect(cx - 240, cy - 420, 480, 800); ctx.clip();
    sheet(closedSmooth([[cx - 235, cy - 415], [cx + 235, cy - 415], [cx + 235, cy + 375], [cx - 235, cy + 375]]), mix(P.wall, P.wallDeep, 0.45), { z: 0.1, seed: i, rim: 0 });
    front(pose === 'reach' ? cx - 60 : cx, cy - 60, 0.66, t, { cast, face, pose, turn, gaze: [-turn * 1.2, 0], phase: i * 1.3,
      prop: pose === 'mug' ? (tt) => mugFront(0, 0, 1, tt, { steam: false }) : null });
    ctx.restore();
    ctx.font = "700 32px 'Fraunces', serif"; ctx.fillStyle = P.cream; ctx.textAlign = 'center'; ctx.fillText(label, cx, cy + 420);
  });
}
