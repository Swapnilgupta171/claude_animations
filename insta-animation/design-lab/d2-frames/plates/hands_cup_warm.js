// D2 · HANDS ROUND A CUP (the warm turn; round 2: D1's mitten hands). A close-up that is only hands: Wren holds a mug
// with both hands. Then another hand comes in and rests on hers, the room turns from dusk to amber, the steam
// rises, and a small star shows in the tea. New: hands-only close-up, touch as the payoff, palette turn inside the shot.
import { ctx, W, H, plane, TAU } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath, warmTurn, wall } from '/engine/core/paper.js';
import { withCam, cut, rect, ellPath, lightPiece, win, rnd, lerp, clamp } from '/d2-frames/parts/felt.js';
import { mitten, capsule } from '/d1-faces/parts/front.js';   // D1's paper-doll arm + mitten hand (one hand language for the page)

export const meta = { title: 'Hands round a cup, warm turn', palette: 'dusk', dur: 8, times: [1.5, 6.5], caption: (t) => (t < 4 ? 'YOU HOLD IT ALL IN.' : 'YOU DON\'T HAVE TO.') };

const kOf = (t) => win(t, 3.4, 6.2);
export function palette(t) { return warmTurn('dusk', 'rose', kOf(t), 0.92); }

const MX = 540, MT = 790, MB = 1230, MR = 200;   // mug: centre x, rim y, base y, half width

function star(x, y, r, k) {
  if (k <= 0.02) return;
  softSpot(x, y, r * 4, P.cream, 0.35 * k);
  const p = new Path2D();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU - Math.PI / 2, rr = r * (i % 2 ? 0.55 : 1); i ? p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.5) : p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.5); }
  p.closePath();
  sheet(p, mix(P.cream, '#FFF3C8', 0.5), { z: 0.6, seed: 6090, rim: 0.6, grain: 0.3, shadowScale: 0.3, alpha: k > 0.97 ? undefined : k });
}

export function draw(t) {
  const k = kOf(t), come = win(t, 2.6, 4.4), u = win(t, 0, 8);
  withCam({ zoom: 1.04 + 0.06 * u, panX: 0, panY: lerp(-30, 30, u) }, () => {
    // far: the wall with a soft window glow (pale, hazed), table top in front
    wall(t);
    plane(0.82, () => {
      sheet(cut([[640, 90], [1000, 90], [1000, 640], [640, 640]], 18, 1), mix(P.wallLight, P.cream, 0.25 + 0.15 * k), { z: 0.1, seed: 6000, grain: 0.8 });
      sheet(rect(812, 90, 16, 550, 4, 2), P.wallDeep, { z: 0.11, seed: 6001, rim: 0.6 });
      sheet(rect(640, 356, 360, 16, 4, 3), P.wallDeep, { z: 0.11, seed: 6002, rim: 0.6 });
      softSpot(820, 360, 420, P.cream, 0.12 + 0.12 * k);
    });
    const tb = mix(P.earth, P.wallDeep, 0.4);
    plane(0.95, () => {
      sheet(cut([[-200, 1080], [W + 200, 1060], [W + 200, H + 200], [-200, H + 200]], 10, 4), tb, { z: 0.3, seed: 6010 });
      sheet(cut([[-200, 1080], [W + 200, 1060], [W + 200, 1100], [-200, 1120]], 8, 5), shade(tb, 0.08), { z: 0.31, seed: 6011, rim: 0.8 });
    });
    // light pool on the table under the cup (grows warm at the turn)
    lightPiece(ellPath(MX, MB + 20, 420, 110), tb, 0.12 + 0.12 * k, { tint: '#FFE8BC', z: 0.32, seed: 6012 });
    // the mug: body, rim, the tea seen inside, a felt handle at the right side (behind her hand)
    const body = closedSmooth([[MX - MR, MT], [MX + MR, MT], [MX + MR - 6, MB - 60], [MX + MR - 40, MB], [MX - MR + 40, MB], [MX - MR + 6, MB - 60]]);
    sheet(ribbon([[MX + MR - 10, MT + 80], [MX + MR + 90, MT + 100], [MX + MR + 96, MT + 230], [MX + MR - 10, MT + 260]], 46), mix(P.cream, P.leaf[3], 0.35), { z: 0.5, seed: 6040 });
    sheet(body, mix(P.cream, P.leaf[3], 0.35), { z: 0.52, seed: 6041 });
    sheet(cut([[MX - MR + 4, MT + 120], [MX + MR - 4, MT + 120], [MX + MR - 5, MT + 170], [MX - MR + 5, MT + 170]], 6, 6), P.leaf[1], { z: 0.53, seed: 6042, rim: 0.8 });   // a band
    ctx.save(); ctx.clip(body); softSpot(MX - MR * 0.5, MT + 120, 220, '#FFFFFF', 0.14); ctx.restore();
    sheet(ellPath(MX, MT, MR, 54), mix(P.cream, '#FFFFFF', 0.2), { z: 0.54, seed: 6043 });
    const tea = ellPath(MX, MT + 6, MR - 22, 40);
    sheet(tea, mix(P.earth, P.hair, 0.45), { z: 0.53, seed: 6044, noShadow: true });
    ctx.save(); ctx.clip(tea); sheet(ellPath(MX - 50, MT - 6, 90, 12), mix(P.earth, P.cream, 0.4), { z: 0.535, seed: 6045, noShadow: true, rim: 0 }); ctx.restore();
    star(MX + 40, MT + 6, 40, k);
    // steam: a few soft felt ribbons, more and taller after the turn
    const st = 0.5 + 0.5 * k;
    for (let j = 0; j < 3; j++) {
      const pts = [...Array(8)].map((_, i) => [MX - 70 + j * 70 + Math.sin(t * 1.1 + i * 0.8 + j * 2) * 18, MT - 40 - i * 46 * st]);
      sheet(ribbon(pts, (v) => 20 * (1 - v)), mix(P.cream, P.wall, 0.2), { z: 0.55, seed: 6050 + j, rim: 0, shadowScale: 0.3 });
    }

    // her hands (D1 mittens): coat sleeves from the bottom corners, a knit cuff, the mittens round the front of the mug
    const sq = 0.025 * Math.sin(t * TAU / 4.6), sc = 2.2;
    const arm = (E, Wr, ang, th, col, cuff, skin, z, seed, behind) => {
      const ca = Math.atan2(Wr[1] - E[1], Wr[0] - E[0]);
      sheet(capsule(E, Wr, 210, 150), col, { z, seed, grain: 0.9 });
      sheet(capsule([Wr[0] - Math.cos(ca) * 26, Wr[1] - Math.sin(ca) * 26], [Wr[0] + Math.cos(ca) * 2, Wr[1] + Math.sin(ca) * 2], 128, 122), cuff, { z: z + 0.02, seed: seed + 1, grain: 0.95, rim: 1 });
      mitten(Wr[0] + Math.cos(ang) * 4, Wr[1] + Math.sin(ang) * 4, ang, sc, { th, curl: 0.3, z: z + 0.04, color: skin, thumbBehind: behind });
    };
    const knit = mix(P.earth, P.cream, 0.35);
    arm([-140, 1720], [322, 1040], -0.2 + sq, -1, P.coat, knit, P.skin, 0.6, 6060);
    arm([1220, 1720], [758, 1040], Math.PI + 0.2 - sq, 1, P.coat, knit, P.skin, 0.6, 6064);

    // the other person's hand: arrives from the upper right in its own sleeve (a camel cardigan, a cream cuff)
    // and rests on hers
    if (come > 0.01) {
      const wr = [lerp(1360, 880, come), lerp(640, 930, come)], el = [wr[0] + 500, wr[1] - 330];
      arm(el, wr, 2.62, 1, mix(P.earth, '#B88A5E', 0.55), mix(P.cream, P.earth, 0.12), mix(P.skin, P.earth, 0.14), 0.68, 6070, true);
    }
    softSpot(MX, MT + 200, 640, '#FFE2A8', 0.16 * k);
  });
}
