// D2 · THE OFFICE, LATE. Over Wren's shoulder: she is the last one at her desk; her screen is the only light,
// the rows behind it are empty and dark, the city is in the windows. New: over-the-shoulder framing (her back fills the
// lower left, near plane), a screen drawn as lit felt, depth by parallax between her, the screen and the empty rows.
import { ctx, W, H, plane, TAU } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from '/engine/core/paper.js';
import { withCam, cut, rect, lightPiece, nightWall, win, rnd, lerp, clamp } from '/d2-frames/parts/felt.js';
import { backFigure } from '/d2-frames/parts/figures.js';

export const meta = { title: 'Office, late, over the shoulder', palette: 'plum', dur: 8, times: [1, 6], caption: 'STILL HERE AT 9 PM.' };

const SX = 470, SY = 520, SW = 520, SH = 360;   // the screen

function farDesks(y, s, n, x0, gap, seed) {
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gap;
    sheet(rect(x - 70 * s, y - 120 * s, 140 * s, 100 * s, 8 * s, seed + i), shade(P.wallDeep, -0.35), { z: 0.2, seed: seed + i });          // dark monitor
    sheet(rect(x - 10 * s, y - 24 * s, 20 * s, 28 * s, 4, seed + i + 9), shade(P.wallDeep, -0.3), { z: 0.2, seed: seed + i + 20 });
    sheet(rect(x - 120 * s, y, 240 * s, 22 * s, 6, seed + i + 3), mix(P.earth, P.wallDeep, 0.6), { z: 0.22, seed: seed + i + 40 });
    sheet(rect(x - 50 * s, y + 40 * s, 100 * s, 110 * s, 22 * s, seed + i + 5), shade(P.coat, 0.05), { z: 0.24, seed: seed + i + 60 });    // empty chair back
  }
}

export function draw(t) {
  const u = win(t, 0, 8);
  const blink = (t % 1.1) < 0.55;
  withCam({ zoom: 1.08, panX: lerp(50, -50, u), panY: lerp(10, -10, u) }, () => {
    nightWall(t, 0.4, 0.8);
    // ── far: the window wall with the night city (palest, hazed)
    plane(0.78, () => {
      for (let k = 0; k < 4; k++) {
        const wx = -60 + k * 300;
        sheet(rect(wx, 120, 270, 640, 10, 70 + k), shade(P.wallDeep, -0.25), { z: 0.12, seed: 5000 + k, grain: 0.7 });
        ctx.save(); ctx.clip(rect(wx, 120, 270, 640, 10, 70 + k));
        for (let b = 0; b < 3; b++) {
          const bx = wx + b * 100 - 20, bh = 240 + rnd(k * 7 + b) * 260;
          sheet(rect(bx, 760 - bh, 96, bh + 20, 4, k * 3 + b), mix(shade(P.wallDeep, -0.1), P.wall, 0.3), { z: 0.13, seed: 5010 + k * 3 + b, grain: 0.7 });
          for (let q = 0; q < 8; q++) if (rnd(k * 31 + b * 7 + q) > 0.62) sheet(rect(bx + 16 + (q % 2) * 40, 760 - bh + 30 + Math.floor(q / 2) * 52, 20, 26, 3, q), mix(P.cream, '#FFE3A8', 0.5), { z: 0.14, seed: 5040 + q, rim: 0.3, shadowScale: 0.2 });
        }
        ctx.restore();
      }
      sheet(rect(-200, 760, W + 400, 30, 4, 9), shade(P.wallDeep, -0.2), { z: 0.15, seed: 5060 });   // sill
    });
    // ── mid: two empty rows of desks, monitors off
    plane(0.88, () => {
      farDesks(890, 0.62, 6, -40, 230, 5100);
      farDesks(1010, 0.8, 5, 60, 290, 5200);
    });
    // ── her desk + the lit screen
    plane(1.0, () => {
      const dk = mix(P.earth, P.wallDeep, 0.35);
      // the desk top recedes toward us (a big paler plane), its front edge just below the frame
      sheet(rect(-200, 1040, W + 400, 1000, 10, 1), dk, { z: 0.36, seed: 5300 });
      sheet(rect(-200, 1700, W + 400, 400, 6, 2), shade(dk, -0.25), { z: 0.37, seed: 5301 });
      // the screen's light lying on the desk: stacked paler felt pieces, brightest under the screen
      lightPiece(cut([[SX - 120, 1044], [SX + SW + 120, 1044], [SX + SW + 260, 1560], [SX - 200, 1560]], 30, 3, 2), dk, 0.12, { tint: '#FFF0DC', z: 0.38, seed: 5302 });
      lightPiece(cut([[SX - 40, 1044], [SX + SW + 40, 1044], [SX + SW + 110, 1300], [SX - 90, 1300]], 24, 4, 2), dk, 0.22, { tint: '#FFF0DC', z: 0.385, seed: 5303 });
      // keyboard + mouse, papers
      sheet(rect(SX + 30, 1150, 400, 90, 14, 11), mix(P.cream, P.wall, 0.55), { z: 0.4, seed: 5304 });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) sheet(rect(SX + 48 + c * 42, 1162 + r * 26, 34, 18, 5, r * 9 + c), mix(P.cream, P.wall, 0.35), { z: 0.41, seed: 5305 + r * 9 + c, rim: 0.4, shadowScale: 0.15 });
      sheet(cut([[SX + SW + 20, 1080], [SX + SW + 190, 1070], [SX + SW + 210, 1260], [SX + SW + 40, 1270]], 8, 12), mix(P.cream, P.leaf[3], 0.25), { z: 0.39, seed: 5306 });
      // monitor
      sheet(rect(SX + SW / 2 - 26, SY + SH, 52, 1040 - SY - SH, 6, 4), shade(P.coat, -0.1), { z: 0.42, seed: 5310 });
      sheet(rect(SX + SW / 2 - 110, 1020, 220, 26, 10, 5), shade(P.coat, -0.1), { z: 0.43, seed: 5311 });
      sheet(rect(SX - 20, SY - 20, SW + 40, SH + 40, 22, 6), shade(P.coat, -0.2), { z: 0.44, seed: 5312 });
      const scr = rect(SX, SY, SW, SH, 12, 7);
      sheet(scr, mix(P.cream, '#FFF4E4', 0.3), { z: 0.43, seed: 5313, noShadow: true, grain: 0.55 });
      ctx.save(); ctx.clip(scr); softSpot(SX + SW * 0.4, SY + SH * 0.3, 360, '#FFFFFF', 0.25);
      // an email being written: felt strips for lines, a send button, the cursor
      sheet(rect(SX + 30, SY + 30, SW - 60, 34, 8, 8), mix(P.leaf[3], P.cream, 0.5), { z: 0.45, seed: 5314, rim: 0.4, shadowScale: 0.2 });
      [0.86, 0.7, 0.92, 0.5].forEach((w, i) => sheet(rect(SX + 40, SY + 100 + i * 44, (SW - 80) * w, 16, 8, 20 + i), mix(P.leaf[1], P.cream, 0.45), { z: 0.45, seed: 5320 + i, rim: 0.3, shadowScale: 0.15 }));
      if (blink) sheet(rect(SX + 40 + (SW - 80) * 0.5 + 10, SY + 100 + 3 * 44 - 6, 8, 28, 3, 30), P.leaf[0], { z: 0.46, seed: 5330, rim: 0, shadowScale: 0.1 });
      sheet(rect(SX + SW - 150, SY + SH - 64, 110, 38, 18, 31), mix(P.leaf[1], P.cream, 0.15), { z: 0.46, seed: 5331, rim: 0.4, shadowScale: 0.2 });
      ctx.restore();
      // a sticky note on the bezel and a cold mug
      sheet(cut([[SX + SW - 10, SY - 16], [SX + SW + 70, SY - 10], [SX + SW + 66, SY + 66], [SX + SW - 12, SY + 60]], 4, 9), mix(P.cream, P.leaf[3], 0.35), { z: 0.47, seed: 5340 });
      sheet(rect(SX + SW + 70, 1000, 80, 92, 12, 10), mix(P.cream, P.wall, 0.35), { z: 0.45, seed: 5341 });
      sheet(ribbon([[SX + SW + 146, 1020], [SX + SW + 172, 1032], [SX + SW + 170, 1066], [SX + SW + 146, 1072]], 13), mix(P.cream, P.wall, 0.35), { z: 0.44, seed: 5342 });
      // the screen dyes the room a little
      softSpot(SX + SW / 2, SY + SH / 2, 640, '#FFF0DC', 0.08);
    });
    // ── near: Wren from behind, her back fills the lower left (leads the camera)
    plane(1.16, () => {
      backFigure(330, 1330, 1.0, t, { tilt: 0.05, light: [150, -230, 1.3], flow: 0.2, z: 0.75 });
    });
  });
}
