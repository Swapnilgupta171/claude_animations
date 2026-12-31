// Expression board: Wren's front head in the six asked-for states (rig test + owner reference).
import { wall, sheet, P, mix, closedSmooth } from '/engine/core/paper.js';
import { ctx } from '/engine/core/lib.js';
import { front } from '/d1-faces/parts/front.js';

export const meta = { title: 'Wren front: expressions', palette: 'dusk', dur: 6, times: [2.5] };

const CELLS = [
  ['look', 'LOOKING AT YOU', 0], ['tired', 'TIRED', 0], ['tears', 'HOLDING BACK TEARS', 0],
  ['relief', 'RELIEF', 0], ['smile', 'A SMALL REAL SMILE', 0], ['look', 'THREE-QUARTER', 0.6]
];

export function draw(t) {
  wall(t);
  CELLS.forEach(([face, label, turn], i) => {
    const cx = 290 + (i % 2) * 500, cy = 300 + Math.floor(i / 2) * 600;
    ctx.save(); ctx.beginPath(); ctx.rect(cx - 240, cy - 260, 480, 520); ctx.clip();
    sheet(closedSmooth([[cx - 235, cy - 255], [cx + 235, cy - 255], [cx + 235, cy + 255], [cx - 235, cy + 255]]), mix(P.wall, P.wallDeep, 0.5), { z: 0.1, seed: i, rim: 0 });
    front(cx, cy + 150, 0.95, t, { cast: 'wren', face, turn, gaze: turn ? [-0.8, 0] : [0, 0], noArms: true, phase: i });
    ctx.restore();
    ctx.font = "700 30px 'Fraunces', serif"; ctx.fillStyle = P.cream; ctx.textAlign = 'center'; ctx.fillText(label, cx, cy + 300);
  });
}
