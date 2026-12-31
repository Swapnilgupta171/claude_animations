// 2 AM: Wren sitting up in bed, the phone in both hands, its light on her face. Tired. Teal night.
// New: front view in bed, two hands on a held phone, screen light from below. Engine: a "bed" scene + pose 'phone'.
import { wall, P, shade, mix, softSpot } from '/engine/core/paper.js';
import { ctx, W, H } from '/engine/core/lib.js';
import { front } from '/d1-faces/parts/front.js';
import { phoneHeld, bedBack, blanket, nightWindow } from '/d1-faces/parts/props.js';

export const meta = { title: '2 AM, phone in bed', palette: 'teal', dur: 6, times: [2.5], caption: "IT'S 2 AM." };

export function draw(t) {
  wall(t, { color: shade(P.wallDeep, -0.28) });
  nightWindow(660, 150, 320, 360, t, { city: true });
  bedBack(540, 560, 940);
  const info = front(530, 900, 1.36, t, {
    cast: 'wren', pose: 'phone', face: 'tired', turn: 0.12, gaze: [0, 0.6], nod: 0.35,
    prop: (tt) => phoneHeld(0, 0, 1, tt, { glow: 1 }), starState: { dim: 0.6 }
  });
  // the screen light on her face and hands (a cool cream wash from below; no new colour)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const [fx, fy] = info.face;
  softSpot(fx, fy + 130, 190, mix(P.cream, P.leaf[3], 0.4), 0.26);
  softSpot(530, 900 + 262 * 1.36 - 150, 220, mix(P.cream, P.leaf[3], 0.4), 0.12);
  ctx.restore();
  blanket(1330, t, { color: shade(P.leaf[1], -0.1), knee: 0 });
}
