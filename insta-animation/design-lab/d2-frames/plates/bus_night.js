// D2 · THE NIGHT BUS, INSIDE (round 2). Wren in a window seat, three-quarter toward the rain-streaked glass, the city
// sliding past as soft felt lights. Each street lamp sweeps a warm light across her face; a faint reflection of her
// sits in the dark glass. New: front rig (D1, read-only) in a D2 place; light passing over a face; rain on glass as felt.
import { ctx, W, H, plane, TAU } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from '/engine/core/paper.js';
import { front, faceMix } from '/d1-faces/parts/front.js';
import { withCam, cut, rect, win, rnd, lerp, clamp } from '/d2-frames/parts/felt.js';

export const meta = { title: 'Night bus, inside, at the window', palette: 'dusk', dur: 8, times: [1.2, 4.6], caption: 'ON THE BUS HOME,' };

const WX0 = -80, WX1 = 690, WY0 = 250, WY1 = 1060;   // the window
const warm = () => mix(P.cream, '#FFD892', 0.55);
const LAMP = 2.9;
const LAP = { L: { e: [-250, 430], w: [-70, 600], a: 0.5, th: -1, curl: 0.4 }, R: { e: [250, 430], w: [70, 610], a: Math.PI - 0.5, th: 1, curl: 0.4 } };   // hands in her lap (hidden by the seat in front)                                      // a street lamp passes every LAMP seconds

// outside: dark sky, two rows of city, passing lights (soft felt discs), scrolled by the bus
function outside(t) {
  const night = shade(P.wallDeep, -0.5);
  ctx.fillStyle = night; ctx.fillRect(WX0 - 40, WY0 - 40, WX1 - WX0 + 80, WY1 - WY0 + 80);
  sheet(rect(WX0 - 40, WY0 - 40, WX1 - WX0 + 80, WY1 - WY0 + 80, 0), night, { z: 0, noShadow: true, rim: 0, grain: 0.9, seed: 8000 });
  softSpot(320, WY1 - 120, 520, mix(P.wall, '#FFD892', 0.25), 0.22);   // the city's glow low in the sky
  const span = 1300;
  const row = (off, base, k, seed, n, hmin, hvar) => {
    for (let i = 0; i < n; i++) {
      const x = (((i * span / n + rnd(seed + i) * 60 - off) % span) + span) % span - 300;
      const bw = 110 + rnd(seed + i * 3) * 90, bh = hmin + rnd(seed + i * 7) * hvar;
      const c = mix(shade(P.wallDeep, -0.35), P.wall, k);
      sheet(rect(x, base - bh, bw, bh + 300, 6, seed + i), c, { z: 0.12, seed: seed + i, grain: 0.75, rim: 0.6 });
      for (let q = 0; q < 12; q++) if (rnd(seed * 3 + i * 17 + q) > 0.72)
        sheet(rect(x + 14 + (q % 3) * (bw / 3 - 2), base - bh + 24 + Math.floor(q / 3) * 50, 18, 24, 3, q), mix(warm(), c, 0.35 + k * 0.3), { z: 0.13, seed: seed + 40 + q, rim: 0.2, shadowScale: 0.15 });
    }
  };
  row(t * 30, WY1 - 120, 0.35, 8100, 7, 300, 320);      // far: slow, pale
  row(t * 95 + 200, WY1 + 10, 0.1, 8200, 6, 220, 260);  // near: faster, darker
  // passing lights: felt discs, soft and big (out of focus), at three speeds
  const lights = [[0.9, 44, 0.55], [1.6, 64, 0.45], [2.6, 84, 0.35]];
  lights.forEach(([sp, sz, a], L) => {
    for (let i = 0; i < 7; i++) {
      const x = (((i * 240 + rnd(L * 9 + i) * 200 - t * 90 * sp) % 1650) + 1650) % 1650 - 300;
      const y = WY0 + 220 + rnd(L * 13 + i * 5) * (WY1 - WY0 - 300), r = sz * (0.25 + rnd(L + i * 3) * 0.2);
      const col = rnd(L * 7 + i) > 0.75 ? mix(P.cream, P.leaf[3], 0.5) : warm();
      softSpot(x, y, r * 3.2, col, 0.3 * a);
      sheet(circlePath(x, y, r), col, { z: 0.14, seed: 8300 + L * 10 + i, noShadow: true, rim: 0, alpha: a });
    }
  });
  // the street lamp that sweeps past (its light then crosses her face)
  const u = (t % LAMP) / LAMP, lx = lerp(WX1 + 260, WX0 - 300, u);
  sheet(ribbon([[lx, WY0 - 40], [lx, WY1 + 60]], 26), shade(P.wallDeep, -0.55), { z: 0.16, seed: 8400, rim: 0.4 });
  softSpot(lx - 60, WY0 + 120, 240, '#FFD892', 0.45);
  sheet(circlePath(lx - 60, WY0 + 120, 16), mix(warm(), '#FFFFFF', 0.3), { z: 0.17, seed: 8401, noShadow: true, rim: 0.3 });
}

// rain on the glass: drops (felt beads) and slow streaks (thin felt ribbons), very pale
function rain(t) {
  for (let i = 0; i < 34; i++) {
    const x = WX0 + 40 + rnd(i * 2.7) * (WX1 - WX0 - 60), y0 = WY0 + 30 + rnd(i * 4.1) * (WY1 - WY0 - 80);
    const slide = rnd(i * 6.3) > 0.7 ? ((t * (14 + rnd(i) * 20)) % 260) : 0, r = 3 + rnd(i * 8.9) * 5;
    sheet(circlePath(x + slide * 0.12, y0 + slide, r), mix(P.cream, P.leaf[3], 0.4), { z: 0.3, seed: 8500 + i, rim: 0.6, shadowScale: 0.25, alpha: 0.42 });
    if (slide > 0) sheet(ribbon([[x, y0], [x + slide * 0.06, y0 + slide * 0.5], [x + slide * 0.12, y0 + slide - r]], (v) => 1 + v * r * 0.7), mix(P.cream, P.leaf[3], 0.4), { z: 0.3, seed: 8540 + i, rim: 0, noShadow: true, alpha: 0.22 });
  }
}

export function draw(t) {
  const u = win(t, 0, 8), bob = Math.sin(t * 2.3) * 2.5 + Math.sin(t * 5.3) * 1;
  const inner = mix(P.coat, P.wallDeep, 0.35);
  withCam({ zoom: 1.03 + 0.07 * u, panX: lerp(10, 50, u), panY: lerp(20, -30, u) }, () => {
    // the bus wall and ceiling (dim inside, cool)
    ctx.fillStyle = inner; ctx.fillRect(-300, -300, W + 600, H + 600);
    sheet(rect(-300, -300, W + 600, H + 600, 0), inner, { z: 0, noShadow: true, rim: 0, grain: 0.9, seed: 8600 });
    ctx.save(); ctx.translate(0, bob);
    // ceiling: a curved panel and a long dim light strip
    sheet(cut([[-300, -300], [W + 300, -300], [W + 300, 150], [-300, 200]], 30, 8601), shade(inner, 0.08), { z: 0.2, seed: 8601 });
    sheet(rect(-200, 100, W + 400, 34, 14, 8602), mix(P.cream, inner, 0.35), { z: 0.24, seed: 8602, rim: 0.6 });
    softSpot(540, 140, 600, P.cream, 0.08);
    // the window: outside, clipped; then the rain on the glass, the frame and a slider bar
    const pane = rect(WX0, WY0, WX1 - WX0, WY1 - WY0, 40, 8610);
    sheet(rect(WX0 - 34, WY0 - 34, WX1 - WX0 + 68, WY1 - WY0 + 68, 56, 8611), shade(inner, -0.25), { z: 0.34, seed: 8612 });   // the rubber seal (the glass sits in it)
    ctx.save(); ctx.clip(pane);
    plane(0.7, () => outside(t));
    rain(t);
    ctx.restore();
    sheet(rect(WX0, WY0 + 150, WX1 - WX0, 22, 8, 8613), shade(inner, -0.15), { z: 0.35, seed: 8613, rim: 0.8 });   // the slider bar
    sheet(rect(WX0 + 230, WY0 + 150, 22, WY1 - WY0 - 150, 6, 8614), shade(inner, -0.15), { z: 0.35, seed: 8614, rim: 0.8 });
    // the panel under the window and a handrail along it
    sheet(rect(-200, WY1 + 34, W + 400, 1200, 10, 8620), shade(inner, -0.06), { z: 0.3, seed: 8620 });
    sheet(rect(-200, WY1 + 70, W + 400, 26, 13, 8621), mix(P.earth, inner, 0.35), { z: 0.36, seed: 8621, rim: 0.8 });

    // her seat: a tall seat back behind her with a pale headrest cover
    const sx = 620;
    sheet(cut([[sx - 260, 860], [sx + 260, 860], [sx + 280, H + 200], [sx - 280, H + 200]], 70, 8630), P.leaf[0], { z: 0.4, seed: 8630 });
    sheet(cut([[sx - 230, 880], [sx + 230, 880], [sx + 230, 1010], [sx - 230, 1010]], 40, 8631), mix(P.cream, P.wall, 0.45), { z: 0.42, seed: 8631 });
    // Wren: three-quarter to the glass, head leaning toward it, arms round herself; eyes on the passing lights
    const look = 0.25 + 0.25 * Math.sin(t * 0.5);
    const info = front(612, 952, 1.16, t, {
      cast: 'wren', turn: -0.62, face: faceMix('look', 'tired', look), gaze: [-0.9, -0.1], tilt: 0.1, nod: 0.08,
      pose: LAP, z: 0.5, flow: 0.25, starState: { dim: 0.55 }
    });
    // the dim side of her (away from the window) falls into the bus's dark
    softSpot(info.face[0] + 300, info.face[1] + 300, 460, shade(inner, -0.4), 0.4);
    softSpot(info.face[0] + 150, info.face[1] + 10, 150, shade(inner, -0.3), 0.22);
    // the window light: a cool rim on the near cheek, and the lamp's warm sweep across her face as it passes
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    softSpot(info.face[0] - 120, info.face[1] - 10, 210, mix(P.cream, P.leaf[3], 0.5), 0.12);
    const lu = (t % LAMP) / LAMP, sweep = Math.sin(clamp((lu - 0.3) / 0.5) * Math.PI);
    if (sweep > 0.01) {
      const fx = lerp(info.face[0] + 140, info.face[0] - 220, clamp((lu - 0.3) / 0.5));
      softSpot(fx, info.face[1] + 20, 230, '#FFC878', 0.2 * sweep);
      softSpot(fx + 40, info.face[1] + 330, 320, '#FFC878', 0.1 * sweep);
    }
    ctx.restore();
    ctx.restore();
    // near: the seat back of the row in front (hides her lap; the caption sits on it)
    plane(1.08, () => {
      const fy = 1330 + bob * 0.5;
      sheet(cut([[-160, fy + 40], [120, fy], [860, fy], [940, fy + 60], [960, H + 200], [-160, H + 200]], 80, 8640), shade(P.leaf[0], -0.08), { z: 0.7, seed: 8640 });
      for (let k = 0; k < 3; k++) sheet(cut([[-60 + k * 320, fy + 190], [200 + k * 320, fy + 190], [210 + k * 320, H + 200], [-70 + k * 320, H + 200]], 40, 8643 + k), shade(P.leaf[0], 0.04 + 0.03 * (k % 2)), { z: 0.71, seed: 8643 + k, rim: 0.9, shadowScale: 0.4 });
      sheet(cut([[40, fy + 16], [760, fy + 16], [780, fy + 150], [20, fy + 150]], 46, 8641), mix(P.cream, P.wall, 0.5), { z: 0.72, seed: 8641 });
    });
    // near: the aisle pole and a hanging strap (lead the camera a little)
    plane(1.15, () => {
      const px = 1010 + bob * 0.2;
      sheet(ribbon([[px, -200], [px, H + 200]], 34), mix(P.earth, P.cream, 0.25), { z: 0.8, seed: 8650 });
      softSpot(px - 8, 700, 90, P.cream, 0.12);
      const sw = Math.sin(t * 1.4) * 0.06;
      ctx.save(); ctx.translate(880, 120); ctx.rotate(sw);
      sheet(ribbon([[0, 0], [0, 220]], 22), shade(P.coat, -0.1), { z: 0.82, seed: 8651, rim: 0.6 });
      const ringP = new Path2D(); ringP.ellipse(0, 280, 52, 62, 0, 0, TAU); ringP.ellipse(0, 280, 34, 44, 0, 0, TAU, true);
      sheet(ringP, mix(P.earth, P.cream, 0.15), { z: 0.84, seed: 8652, rim: 0.8 });
      ctx.restore();
    });
  });
}
