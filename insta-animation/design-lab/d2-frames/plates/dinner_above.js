// D2 · FAMILY DINNER, FROM ABOVE. The table from the ceiling: three people lean into the talk (felt speech bubbles
// pass between them across the table), Wren at the left edge, chair pulled back, head bowed, plate untouched, both hands
// round a glass. New: top-down group shot; people as crowns + shoulders + hands; talk as objects ON the table plane.
import { ctx, W, H, plane, TAU } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from '/engine/core/paper.js';
import { withCam, cut, rect, ellPath, lightPiece, win, rnd, lerp, clamp } from '/d2-frames/parts/felt.js';
import { topFigure } from '/d2-frames/parts/figures.js';

export const meta = { title: 'Family dinner from above', palette: 'olive', dur: 8, times: [2, 5.5], caption: 'NOBODY ASKS HOW YOU ARE.' };

function plate(x, y, r, full, seed) {
  sheet(circlePath(x, y, r), mix(P.cream, P.wall, 0.12), { z: 0.4, seed });
  sheet(circlePath(x, y, r * 0.72), mix(P.cream, P.earth, 0.12), { z: 0.41, seed: seed + 1, rim: 0.6, shadowScale: 0.3 });
  const food = full ? [[-0.25, -0.1, 0.34, 2], [0.22, -0.18, 0.26, 3], [0.05, 0.28, 0.3, 1]] : [[-0.3, 0.2, 0.16, 2], [0.25, 0.1, 0.12, 1]];
  food.forEach(([dx, dy, rr, c], i) => sheet(closedSmooth([...Array(7)].map((_, k) => { const a = k / 7 * TAU, q = rr * r * (0.85 + rnd(seed + k + i * 9) * 0.3); return [x + dx * r + Math.cos(a) * q, y + dy * r + Math.sin(a) * q]; })), c === 1 ? mix(P.cream, P.earth, 0.5) : P.leaf[c], { z: 0.42, seed: seed + 2 + i, rim: 0.8, shadowScale: 0.4 }));
}
function bubble(x, y, s, k, seed) {
  if (k <= 0.02) return;
  const sc = s * (0.7 + 0.3 * k);
  const p = closedSmooth([[x - 80 * sc, y], [x - 56 * sc, y - 44 * sc], [x + 56 * sc, y - 44 * sc], [x + 80 * sc, y], [x + 44 * sc, y + 40 * sc], [x - 44 * sc, y + 40 * sc]]);
  sheet(p, mix(P.cream, '#FFFFFF', 0.2), { z: 0.8, seed, alpha: k > 0.97 ? undefined : k });
  if (k > 0.97) for (let i = 0; i < 3; i++) sheet(circlePath(x - 30 * sc + i * 30 * sc, y - 2 * sc, 7 * sc), P.leaf[1], { z: 0.81, seed: seed + 1 + i, rim: 0.4, shadowScale: 0.3 });
}
function chairBack(x, y, ang, s, seed) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  sheet(cut([[-250 * s, -240 * s], [-205 * s, -240 * s], [-205 * s, 240 * s], [-250 * s, 240 * s]], 18 * s, seed), shade(P.earth, -0.28), { z: 0.45, seed });
  ctx.restore();
}

export function draw(t) {
  const push = win(t, 0, 8);
  withCam({ zoom: 1.03 + 0.06 * push, panX: -40 * push, panY: 20 * push, rot: lerp(-0.03, -0.012, push) }, () => {
    ctx.translate(0, 110);
    // floor + a rug under the table
    const fl = shade(P.wallDeep, -0.15);
    ctx.fillStyle = fl; ctx.fillRect(-400, -400, W + 800, H + 800);
    sheet(rect(-200, -400, W + 400, H + 800, 0, 1), fl, { z: 0, noShadow: true, rim: 0, grain: 0.9, seed: 5 });
    sheet(rect(60, 120, 960, 1500, 40, 2), mix(P.earth, P.wallDeep, 0.55), { z: 0.1, seed: 4001, noShadow: true });
    sheet(rect(100, 160, 880, 1420, 32, 3), mix(P.earth, P.wallDeep, 0.7), { z: 0.11, seed: 4002, noShadow: true });

    // chairs (backs behind each sitter)
    chairBack(540, 150, Math.PI / 2, 0.8, 4010);
    chairBack(980, 600, Math.PI, 0.8, 4011);
    chairBack(980, 1110, Math.PI, 0.8, 4012);
    chairBack(100, 830, 0, 0.8, 4013);
    // the table: planks of felt + the lamp's light pool on it (paler stacked pieces, a warm dye in the middle)
    const tb = mix(P.earth, P.wallDeep, 0.25);
    sheet(rect(280, 330, 520, 1060, 36, 4), tb, { z: 0.3, seed: 4020 });
    for (let i = 0; i < 4; i++) sheet(rect(290 + i * 127, 340, 120, 1040, 10, 10 + i), shade(tb, (rnd(i * 4.1) - 0.5) * 0.08), { z: 0.31, seed: 4021 + i, noShadow: true, rim: 0.8 });
    lightPiece(ellPath(560, 820, 250, 340), tb, 0.12, { tint: '#FFE6B0', z: 0.32, seed: 4030 });
    lightPiece(ellPath(560, 810, 160, 230), tb, 0.22, { tint: '#FFE6B0', z: 0.33, seed: 4031, spot: [560, 800, 240], spotA: 0.18 });
    // shared dish in the middle, a jug
    sheet(circlePath(560, 820, 88), mix(P.cream, P.leaf[3], 0.3), { z: 0.4, seed: 4040 });
    sheet(circlePath(560, 820, 64), P.leaf[1], { z: 0.41, seed: 4041, rim: 0.6, shadowScale: 0.3 });
    sheet(circlePath(430, 1230, 46), mix(P.cream, P.wall, 0.3), { z: 0.42, seed: 4042 });
    sheet(circlePath(430, 1230, 32), mix(P.leaf[3], P.cream, 0.4), { z: 0.43, seed: 4043, rim: 0.5, shadowScale: 0.3 });
    // plates: theirs half eaten, hers untouched
    plate(540, 480, 78, false, 4050);
    plate(705, 600, 78, false, 4060);
    plate(705, 1110, 78, false, 4070);
    plate(385, 830, 82, true, 4080);

    // the family: father (top), mother (right), brother (right, lower) — all lean in toward each other
    const fam = { muted: 0.12 };
    topFigure(540, 205, 0.72, Math.PI / 2 - 0.25, t, { ...fam, hair: 'short', hairColor: (p) => mix(p.hair, p.earth, 0.35), coat: 'earth', coatLight: (p) => shade(p.earth, 0.1), hands: [[460, 400], [630, 410]], phase: 1 });
    topFigure(950, 600, 0.7, Math.PI + 0.2, t, { ...fam, hair: 'bun', hairColor: (p) => mix(p.hair, p.earth, 0.2), coat: (p) => mix(p.earth, p.cream, 0.35), coatLight: (p) => mix(p.earth, p.cream, 0.5), hands: [[800, 520], [790, 680]], phase: 2 });
    topFigure(955, 1110, 0.66, Math.PI - 0.3, t, { ...fam, hair: 'tufts', hairColor: (p) => mix(p.hair, p.earth, 0.3), coat: 'leaf0', coatLight: (p) => shade(p.leaf[0], 0.12), hands: [[790, 1020], [805, 1170]], phase: 3 });
    // Wren: chair pulled back to the edge, head bowed, hands round a glass, the star dim
    const gx = 330, gy = 980;
    sheet(circlePath(gx, gy, 40), mix(P.cream, P.wall, 0.2), { z: 0.6, seed: 4090 });
    sheet(circlePath(gx, gy, 28), mix(P.cream, P.leaf[3], 0.25), { z: 0.61, seed: 4091, rim: 0.5, shadowScale: 0.3 });
    topFigure(150, 860, 0.76, 0.12, t, { scarf: true, bow: 0.8, hands: [[300, 930], [296, 1040]], curl: 0.55, star: 0.35 });

    // the talk passes across the table between them (never to her)
    const cyc = (t0) => { const u = ((t - t0) % 4 + 4) % 4; return clamp(u / 0.6) * clamp((3.2 - u) / 0.6); };
    bubble(690, 400, 0.85, cyc(0.2), 4100);
    bubble(820, 860, 0.8, cyc(1.5), 4110);
    bubble(640, 1290, 0.75, cyc(2.7), 4120);
  });
}
