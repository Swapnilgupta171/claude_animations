// D2 · THE BED, FROM THE CEILING (round 2). Wren lies on her back, face up to us, the phone held over her chest in
// both hands; its light is on her face. Her hair is spread on the pillow as felt locks, the scarf is on her, the other
// pillow is empty. She types, deletes, types. Camera: a slow turn + push toward her face.
// New: the front rig (D1, read-only) laid down and seen from above; hair spread as cut locks; a duvet the arms come out of.
import { ctx, W, H, TAU } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from '/engine/core/paper.js';
import { front, faceMix } from '/d1-faces/parts/front.js';
import { withCam, cut, rect, lightPiece, win, rnd, lerp, clamp } from '/d2-frames/parts/felt.js';

export const meta = { title: 'Bed from above, phone lit', palette: 'dusk', dur: 8, times: [1.2, 5.5], caption: 'YOU TYPE. YOU DELETE.' };

const BX = 470, BY = 760, BR = -0.1, BS = 1.02;   // her neck base, body rotation, scale (frame coords)
const HCY = -192;

// the phone, held over her chest, screen tilted toward her face (we see it foreshortened), in body units
function phone(t, typed) {
  ctx.save(); ctx.scale(1, 0.8); ctx.rotate(0.05);
  softSpot(0, -150, 190, P.cream, 0.18);
  sheet(rect(-62, -112, 124, 224, 22, 1), shade(P.coat, -0.3), { z: 0.72, seed: 3001, rim: 1 });
  const scr = rect(-52, -100, 104, 200, 14, 2);
  sheet(scr, mix(P.cream, '#FFF4DC', 0.3), { z: 0.71, seed: 3002, noShadow: true, grain: 0.5, rim: 0.6 });
  ctx.save(); ctx.clip(scr); softSpot(0, -20, 120, '#FFFFFF', 0.3); ctx.restore();
  sheet(rect(-42, -82, 66, 22, 11, 3), mix(P.leaf[2], P.cream, 0.45), { z: 0.73, seed: 3003, rim: 0.4, shadowScale: 0.2 });
  sheet(rect(-42, -52, 50, 22, 11, 4), mix(P.leaf[2], P.cream, 0.45), { z: 0.73, seed: 3004, rim: 0.4, shadowScale: 0.2 });
  const w = 14 + 62 * typed;
  if (typed > 0.02) sheet(rect(42 - w, 20, w, 22, 11, 5), mix(P.leaf[1], P.cream, 0.25), { z: 0.73, seed: 3005, rim: 0.4, shadowScale: 0.2 });
  sheet(rect(-48, 58, 96, 34, 6, 6), mix(P.cream, P.wall, 0.25), { z: 0.725, seed: 3006, rim: 0.3, shadowScale: 0.2 });
  ctx.restore();
}

// her hair spread out on the pillow: one cut silhouette with long locks ending in soft points, swept more to one side,
// a smaller lighter layer on it, and S-curved strands running out to the lock tips (body units; head centre (0, HCY))
const HAIR = [[140, 30], [214, -50], [246, -170], [236, -262], [196, -300], [200, -372], [140, -420], [70, -414], [10, -446], [-70, -452],
  [-150, -430], [-206, -440], [-286, -414], [-330, -356], [-344, -300], [-392, -236], [-380, -160], [-350, -120], [-370, -40], [-318, 10], [-220, 24], [-140, 40]];
const TIPS = [3, 6, 9, 12, 15, 18];
function spreadHair(t) {
  const hc = P.hair, hl = P.hairLight, cy = HCY - 10;
  const wav = (i) => [Math.sin(t * 0.5 + i) * 2.5, Math.cos(t * 0.45 + i * 1.3) * 2.5];
  const outer = closedSmooth(HAIR.map(([x, y], i) => { const w = TIPS.includes(i) ? wav(i) : [0, 0]; return [x + w[0], y + w[1]]; }));
  sheet(outer, hc, { z: 0.44, seed: 3100, grain: 0.75, rim: 1.2, shadowScale: 0.6 });
  const inner = closedSmooth(HAIR.map(([x, y], i) => [x * 0.84 + 6, cy + (y - cy) * 0.84 + 8]));
  sheet(inner, mix(hc, hl, 0.1), { z: 0.45, seed: 3101, grain: 0.75, rim: 1, shadowScale: 0.4 });
  ctx.save(); ctx.clip(outer);
  TIPS.forEach((i, k) => {
    const [tx, ty] = HAIR[i], a = Math.atan2(ty - cy, tx), r0 = 150;
    const sx = Math.cos(a) * r0, sy = cy + Math.sin(a) * r0, nx = -Math.sin(a), ny = Math.cos(a), bend = (k % 2 ? 1 : -1) * 22;
    const pts = [[sx, sy], [lerp(sx, tx, 0.35) + nx * bend, lerp(sy, ty, 0.35) + ny * bend], [lerp(sx, tx, 0.7) - nx * bend * 0.7, lerp(sy, ty, 0.7) - ny * bend * 0.7], [lerp(sx, tx, 0.92), lerp(sy, ty, 0.92)]];
    sheet(ribbon(pts, (u) => 6.5 * (1 - u * 0.75)), mix(hl, hc, 0.2 + 0.25 * (k % 3) / 2), { z: 0.46, seed: 3130 + k, rim: 0, noShadow: true, grain: 0.4 });
  });
  ctx.restore();
}

export function draw(t) {
  const push = win(t, 0, 8);
  // she types (pill grows), then deletes (pill shrinks), then types again; the face follows (worry while deleting)
  const typed = t < 2.2 ? win(t, 0.3, 2.2) : t < 4.2 ? 1 - win(t, 2.8, 3.8) : win(t, 4.6, 7.4);
  const del = win(t, 2.4, 3.2) * (1 - win(t, 4.2, 5.2));
  withCam({ zoom: 1.03 + 0.1 * push, panX: lerp(20, -20, push), panY: lerp(30, -60, push), rot: lerp(0.04, 0.012, push) }, () => {
    const Mcam = ctx.getTransform();
    // floor boards (a strip at the left), nightstand with a glass of water
    const fl = shade(P.wallDeep, -0.3);
    ctx.fillStyle = fl; ctx.fillRect(-400, -400, W + 800, H + 800);
    for (let i = -3; i < 9; i++) sheet(rect(i * 170, -400, 166, H + 800, 4, 40 + i), shade(fl, (rnd(i * 3.3) - 0.5) * 0.1), { z: 0.05, seed: 3010 + i, noShadow: true, rim: 0.8, grain: 0.85 });
    sheet(rect(-140, 330, 200, 240, 14, 50), mix(P.earth, P.wallDeep, 0.5), { z: 0.3, seed: 3030 });
    sheet(circlePath(-20, 430, 36), mix(P.cream, P.wall, 0.45), { z: 0.35, seed: 3031 });
    sheet(circlePath(-20, 430, 24), mix(P.cream, P.leaf[3], 0.5), { z: 0.36, seed: 3032, rim: 0.5, shadowScale: 0.3 });
    // bed: headboard, the sheet
    sheet(rect(80, 150, 1300, 120, 20, 60), shade(P.coat, 0.02), { z: 0.3, seed: 3040 });
    sheet(rect(100, 240, 1300, 2000, 34, 61), mix(P.cream, P.wall, 0.5), { z: 0.32, seed: 3041 });
    // pillows: hers under her head, the other one empty (smooth, nobody there)
    const pil = mix(P.cream, P.wall, 0.3);
    sheet(cut([[140, 290], [770, 270], [790, 700], [150, 720]], 70, 62), pil, { z: 0.38, seed: 3042 });
    sheet(cut([[830, 280], [1340, 290], [1340, 690], [840, 700]], 70, 63), pil, { z: 0.38, seed: 3043 });
    sheet(ribbon([[870, 600], [1060, 560], [1300, 590]], 10), shade(pil, -0.06), { z: 0.39, seed: 3044, rim: 0, noShadow: true });   // a soft crease

    // Wren, laid down: the body frame is rotated a little, the rig draws her as if standing; from the ceiling that is
    // exactly what we see of someone lying on her back
    ctx.save(); ctx.translate(BX, BY); ctx.rotate(BR);
    const Mbody = ctx.getTransform();
    ctx.save(); ctx.scale(BS, BS); spreadHair(t); ctx.restore();
    const br = Math.sin(t * TAU / 5);
    const info = front(0, 0, BS, t, {
      cast: 'wren', face: faceMix('tired', 'worry', del * 0.8), gaze: [0.05, 0.75], nod: 0.15, turn: 0.04,
      pose: 'phone', z: 0.5, flow: 0.1, breathe: 0.6, starState: { dim: 0.6 },
      prop: (tt) => phone(tt, typed),
      // the duvet: tucked under her arms (drawn between her body and her arms), moonlight lying across it
      under: () => {
        ctx.setTransform(Mbody); ctx.scale(BS, BS);
        const duv = mix(P.leaf[1], P.coat, 0.25), y0 = 372 + br * 4;
        const edge = [[-760, y0 + 30], [-420, y0 + 6], [-200, y0 - 4], [0, y0 + 10], [220, y0 - 2], [520, y0 + 20], [1000, y0 + 40]];
        sheet(closedSmooth([...edge, [1000, 1900], [-760, 1900]]), duv, { z: 0.6, seed: 3070 });
        sheet(ribbon(edge, 70), shade(duv, 0.14), { z: 0.62, seed: 3073, rim: 1 });   // the folded top edge
        sheet(closedSmooth([[-260, y0 + 120], [-40, y0 + 90], [180, y0 + 130], [240, y0 + 700], [120, y0 + 1200], [-160, y0 + 1180], [-240, y0 + 600]]), shade(duv, 0.06), { z: 0.61, seed: 3071 });   // her body under it
        ctx.setTransform(Mcam);
        const pane = (c, r) => { const x0 = 520 + c * 215 - r * 70, y0p = 1250 + r * 250 - c * 50; return cut([[x0, y0p], [x0 + 200, y0p - 46], [x0 + 130, y0p + 186], [x0 - 70, y0p + 232]], 8, 70 + c * 3 + r, 2); };
        for (let c = 0; c < 2; c++) for (let r = 0; r < 2; r++) lightPiece(pane(c, r), duv, 0.16, { tint: P.cream, z: 0.63, seed: 3080 + c * 2 + r });
      }
    });
    ctx.restore();
    // the phone's light on her face and hands (a cool cream wash; no new colour)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const [fx, fy] = info.face, flick = 0.9 + 0.1 * Math.sin(t * 1.7);
    softSpot(fx, fy + 60, 200, mix(P.cream, P.leaf[3], 0.4), 0.2 * flick);
    const ph = info.at(0, 262); softSpot(ph[0], ph[1] - 40, 240, mix(P.cream, P.leaf[3], 0.4), 0.1 * flick);
    ctx.restore();
    // the rest of the room is dark: the frame edges fall off
    softSpot(1100, 1700, 700, shade(P.wallDeep, -0.5), 0.35);
  });
}
