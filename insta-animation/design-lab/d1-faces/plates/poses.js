// Pose board: Wren's hands doing things (rig test + owner reference). Six cells, half figures.
import { wall, sheet, P, mix, closedSmooth } from '/engine/core/paper.js';
import { ctx } from '/engine/core/lib.js';
import { front } from '/d1-faces/parts/front.js';
import { mugFront, phoneHeld } from '/d1-faces/parts/props.js';

export const meta = { title: 'Wren front: hands', palette: 'teal', dur: 6, times: [2.5] };

const CELLS = [
  ['hug', 'look', 'ARMS AROUND HERSELF'], ['heart', 'relief', 'HAND OVER THE STAR'], ['mug', 'smile', 'BOTH HANDS ON A MUG'],
  ['phone', 'tired', 'HOLDING THE PHONE'], ['mouth', 'tears', 'HAND OVER HER MOUTH'], ['reach', 'worry', 'REACHING OUT']
];

export function draw(t) {
  wall(t);
  CELLS.forEach(([pose, face, label], i) => {
    const cx = 290 + (i % 2) * 500, cy = 300 + Math.floor(i / 2) * 600;
    ctx.save(); ctx.beginPath(); ctx.rect(cx - 240, cy - 260, 480, 520); ctx.clip();
    sheet(closedSmooth([[cx - 235, cy - 255], [cx + 235, cy - 255], [cx + 235, cy + 255], [cx - 235, cy + 255]]), mix(P.wall, P.wallDeep, 0.5), { z: 0.1, seed: i, rim: 0 });
    const prop = pose === 'mug' ? (tt) => mugFront(0, 0, 1, tt) : pose === 'phone' ? (tt) => phoneHeld(0, 0, 1, tt) : null;
    front(pose === 'reach' ? cx - 90 : cx, cy - 20, 0.6, t, { cast: 'wren', face, pose, prop, phase: i, starState: pose === 'heart' ? { glow: 0.5 } : {} });
    ctx.restore();
    ctx.font = "700 28px 'Fraunces', serif"; ctx.fillStyle = P.cream; ctx.textAlign = 'center'; ctx.fillText(label, cx, cy + 298);
  });
}
