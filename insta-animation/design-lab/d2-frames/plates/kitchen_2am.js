// D2 · KITCHEN, 2 AM. Wide shot from the dark hallway: Wren small, from behind, in the light of the open fridge.
// New: a wide frame where she is small, a full figure from behind with an arm that DOES something (holds the door),
// light as a paler felt piece on the floor, her shadow cut into it. Camera: slow push-in from the doorway.
import { ctx, W, H, plane, TAU } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from '/engine/core/paper.js';
import { withCam, cut, rect, lightPiece, shadowPiece, nightWall, motes, win, rnd } from '/d2-frames/parts/felt.js';
import { backFigure } from '/d2-frames/parts/figures.js';

export const meta = { title: 'Kitchen, 2 AM (wide, from behind)', palette: 'teal', dur: 8, times: [1, 6.5], caption: "IT'S 2 AM." };

const FLOOR = 1250, FX0 = 560, FX1 = 940, FTOP = 230;

function clock(cx, cy, r, t) {
  sheet(circlePath(cx, cy, r + 10), shade(P.wallDeep, -0.2), { z: 0.2, seed: 2001 });
  sheet(circlePath(cx, cy, r), mix(P.cream, P.wall, 0.45), { z: 0.22, seed: 2002, grain: 0.7 });
  for (let h = 0; h < 12; h += 3) { const a = h * Math.PI / 6; sheet(circlePath(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78, 5), shade(P.wallDeep, -0.1), { z: 0.23, seed: 2003 + h, rim: 0, shadowScale: 0.2 }); }
  // hands are small cut felt leaves with real width (never ink lines)
  const hd = (a, l, w, sd) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    sheet(closedSmooth([[-w * 0.6, 0], [l * 0.3, -w / 2], [l, -w * 0.2], [l + w * 0.3, 0], [l, w * 0.2], [l * 0.3, w / 2]]), shade(P.wallDeep, -0.35), { z: 0.24, seed: sd, rim: 0.8, shadowScale: 0.4 }); ctx.restore(); };
  hd(-Math.PI / 2 + Math.PI / 3 + t * 0.0015, r * 0.5, 22, 2010);          // hour hand: 2
  hd(-Math.PI / 2 + 0.06 + t * 0.012, r * 0.74, 16, 2011);                 // minute hand: just past
  sheet(circlePath(cx, cy, 12), shade(P.wallDeep, -0.35), { z: 0.25, seed: 2012, rim: 0.6 });
}

export function draw(t) {
  const push = win(t, 0, 8);
  const flick = 0.96 + 0.04 * Math.sin(t * 7.1) * Math.sin(t * 2.3);
  withCam({ zoom: 1 + 0.1 * push, panX: 60 * push, panY: -40 * push }, () => {
    nightWall(t, 0.45, 0.82);
    // ── back wall: window with the sleeping city, the clock, a shelf
    plane(0.86, () => {
      const wx = 90, wy = 380, ww = 360, wh = 440;
      sheet(rect(wx - 22, wy - 22, ww + 44, wh + 44, 14, 3), shade(P.wallDeep, -0.3), { z: 0.15, seed: 2020 });
      sheet(rect(wx, wy, ww, wh, 8, 4), shade(P.wallDeep, -0.42), { z: 0.16, seed: 2021, grain: 0.7, noShadow: true });
      ctx.save(); ctx.clip(rect(wx, wy, ww, wh, 8, 4));
      // far blocks, paler (haze by value); a few windows still lit
      [[wx - 20, 220, 120], [wx + 90, 300, 110], [wx + 190, 180, 130], [wx + 300, 260, 100]].forEach(([bx, bh, bw], i) => {
        sheet(rect(bx, wy + wh - bh, bw, bh + 20, 4, 30 + i), mix(shade(P.wallDeep, -0.4), P.wall, 0.25), { z: 0.17, seed: 2030 + i, grain: 0.7 });
        for (let k = 0; k < 6; k++) if (rnd(i * 9 + k) > 0.68) sheet(rect(bx + 18 + (k % 2) * 46, wy + wh - bh + 30 + Math.floor(k / 2) * 56, 22, 28, 3, k), mix(P.cream, '#FFE3A8', 0.4), { z: 0.18, seed: 2040 + k, rim: 0.4, grain: 0.4, shadowScale: 0.3 });
      });
      ctx.restore();
      sheet(ribbon([[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 14), shade(P.wallDeep, -0.3), { z: 0.2, seed: 2022, rim: 0.8 });
      clock(270, 220, 70, t);
    });
    // ── counter + cabinets (left) and the open fridge (right)
    plane(0.93, () => {
      const top = 960;
      sheet(rect(-60, top + 34, 640, FLOOR - top - 34 + 10, 6, 11), shade(P.wallDeep, -0.18), { z: 0.3, seed: 2050 });
      for (let k = 0; k < 3; k++) sheet(rect(-30 + k * 200, top + 70, 176, FLOOR - top - 110, 10, 12 + k), shade(P.wallDeep, -0.1), { z: 0.32, seed: 2051 + k });
      sheet(rect(-70, top, 660, 40, 8, 15), mix(P.earth, P.wallDeep, 0.35), { z: 0.36, seed: 2055 });
      // kettle (cold) + one mug left out
      sheet(closedSmooth([[300, top], [312, top - 120], [350, top - 150], [400, top - 150], [438, top - 120], [450, top]]), mix(P.leaf[2], P.cream, 0.15), { z: 0.38, seed: 2056 });
      sheet(ribbon([[440, top - 110], [492, top - 150], [506, top - 162]], (u) => 18 - u * 8), mix(P.leaf[2], P.cream, 0.15), { z: 0.37, seed: 2057 });
      sheet(rect(355, top - 172, 40, 26, 8, 17), shade(P.leaf[1], -0.1), { z: 0.39, seed: 2058 });
      sheet(rect(130, top - 84, 70, 84, 10, 18), mix(P.cream, P.wall, 0.4), { z: 0.38, seed: 2059 });

      // fridge body, then the lit inside
      sheet(rect(FX0 - 24, FTOP - 20, FX1 - FX0 + 48, FLOOR - FTOP + 20, 26, 20), mix(P.cream, P.wallDeep, 0.62), { z: 0.34, seed: 2060 });
      const inside = rect(FX0, FTOP + 10, FX1 - FX0, FLOOR - FTOP - 30, 12, 21);
      sheet(inside, mix(P.cream, '#FFF1D2', 0.35), { z: 0.3, seed: 2061, grain: 0.55, noShadow: true });
      ctx.save(); ctx.clip(inside); softSpot(750, 360, 420 * flick, '#FFFFFF', 0.28); ctx.restore();
      for (const sy of [520, 800, 1060]) sheet(rect(FX0 + 6, sy, FX1 - FX0 - 12, 16, 4, sy), mix(P.cream, P.earth, 0.35), { z: 0.33, seed: 2062 + sy });
      // a few jars and a carton (palette leaf tones, never red)
      [[600, 520, 60, 90, 2], [680, 520, 44, 120, 1], [850, 520, 70, 70, 3], [620, 800, 110, 60, 0], [840, 800, 60, 130, 2], [880, 1060, 40, 90, 1]].forEach(([x, y, w, h, c], i) =>
        sheet(rect(x, y - h, w, h, 10, 40 + i), mix(P.leaf[c], P.cream, 0.25), { z: 0.34, seed: 2070 + i, grain: 0.7 }));
      // the open door, swung toward us at the right edge
      sheet(cut([[FX1 + 30, FTOP - 20], [FX1 + 150, FTOP - 70], [FX1 + 150, FLOOR + 60], [FX1 + 30, FLOOR + 10]], 20, 22), mix(P.cream, P.wallDeep, 0.55), { z: 0.5, seed: 2080 });
      sheet(cut([[FX1 + 44, FTOP + 10], [FX1 + 136, FTOP - 30], [FX1 + 136, FLOOR + 20], [FX1 + 44, FLOOR - 20]], 14, 23), mix(P.cream, '#FFF1D2', 0.2), { z: 0.48, seed: 2081, noShadow: true, grain: 0.6 });
      for (const sy of [560, 860]) sheet(cut([[FX1 + 48, sy], [FX1 + 134, sy - 30], [FX1 + 134, sy + 20], [FX1 + 48, sy + 44]], 6, sy), mix(P.cream, P.earth, 0.4), { z: 0.52, seed: 2082 + sy });
    });
    // ── floor, the light that spills onto it, her shadow inside the light
    const floorC = shade(mix(P.earth, P.wallDeep, 0.72), -0.3);
    sheet(rect(-200, FLOOR - 6, W + 400, H - FLOOR + 300, 0, 50), floorC, { z: 0.2, seed: 2090, grain: 0.9 });
    // the spill: three stacked paler felt cones (stepped like cut paper, brightest at the fridge) + a soft dye in the middle
    const cone = (k, spread, reach, seed) => cut([[FX0 - 6 + k * 24, FLOOR + 4], [FX1 + 30 - k * 24, FLOOR + 4], [FX1 + 30 + spread * 1.15, FLOOR + reach], [FX0 - 10 - spread, FLOOR + reach]], 40, seed, 4);
    lightPiece(cone(0, 320, 720, 1), floorC, 0.2 * flick, { tint: '#FFF1D2', z: 0.08, seed: 901 });
    lightPiece(cone(1, 200, 420, 2), floorC, 0.33 * flick, { tint: '#FFF1D2', z: 0.085, seed: 902 });
    lightPiece(cone(2, 90, 190, 3), floorC, 0.46 * flick, { tint: '#FFF1D2', z: 0.09, seed: 903 });
    softSpot(760, 1400, 480, '#FFF1D2', 0.12 * flick);
    const sx = 760, sy = 1330;
    // her shadow: deep teal felt, falling toward us
    shadowPiece(closedSmooth([[sx - 60, sy + 2], [sx + 60, sy + 2], [sx + 84, sy + 120], [sx + 96, sy + 250], [sx + 50, sy + 300], [sx - 20, sy + 280], [sx - 50, sy + 140]]), mix(P.wallDeep, P.leafFront, 0.5), 0.25);
    // ── Wren from behind, holding the fridge door
    backFigure(sx, 878, 0.38, t, { feet: true, coatLen: 1150, armR: [540, 40], curl: 0.5, tilt: -0.06, light: [-40, -280, 1.2], flow: 0.3 });
    // a cool rim of fridge light around her (felt-dyed, very soft)
    softSpot(sx, 820, 260, '#FFF1D2', 0.07 * flick);
    plane(0.95, () => motes(FX0, FTOP, FX1, FLOOR, t, 12, 0.45));
    // ── near: the dark hallway door frame we look through (leads with the camera)
    plane(1.3, () => {
      const dk = shade(P.wallDeep, -0.55);
      sheet(cut([[-200, -200], [70, -200], [70, H + 200], [-200, H + 200]], 8, 60), dk, { z: 0.95, seed: 2100 });
      sheet(cut([[-200, -200], [W + 200, -200], [W + 200, 90], [-200, 90]], 8, 61), dk, { z: 0.95, seed: 2101 });
      sheet(cut([[W - 40, -200], [W + 200, -200], [W + 200, H + 200], [W - 40, H + 200]], 8, 62), dk, { z: 0.95, seed: 2102 });
    });
  });
}
