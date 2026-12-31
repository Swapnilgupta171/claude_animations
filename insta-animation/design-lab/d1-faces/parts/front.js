// Soft Paper Cut: the FRONT / THREE-QUARTER cast (design lab d1-faces, 19 Dec 2026).
// Same family as engine/core/people.js: palette tokens, sheet() material, blinkAt(), the same 4.2 s breath.
// New: two dot eyes that act (lids, smiling lower lid, closed arcs, welling tears), brows, a tiny mouth, a turn for
// three-quarter views, arms cut in two paper pieces (upper arm + forearm, like a paper doll) and mitten hands.
//
//   front(x, y, s, t, spec) -> info
//   origin (x, y) = the base of the neck (where the scarf sits). At s = 1 the head is ~300 px tall, shoulders ~520 wide.
//   spec: cast 'wren'|'friend'|'mother'|'man' (+ any look field), face 'look'|'tired'|'tears'|'relief'|'smile'|'worry'|'calm'
//         or a face object (see FACES), turn -1..1 (+ = face turns to screen right), gaze [gx, gy] -1..1, tilt (rad),
//         nod (-1 up .. 1 down), pose 'rest'|'hug'|'heart'|'mug'|'phone'|'mouth'|'reach'|'table'|'elbow'|'cheek' or
//         { L: arm, R: arm } (arm = { w: [x, y] wrist in body units, a: finger angle, th: thumb side ±1, curl 0..1 }),
//         star { dim, tight, glow } (Wren), prop(t) drawn between sleeves and hands (mug, phone) in body units,
//         under(t) drawn in frame coords between body and arms (a table the hands rest on),
//         view 'front'|'back', muted 0..1 (fade to the wall), z, phase, breathe, flow.
//         Round 2 (optional, defaults keep round 1 looks): bodyTurn -1..1 (torso turns with the head: narrower, the
//         sweater slides), light -1|1 (side the light comes from: face shade goes to the other side), lightK 0..1,
//         face.browSkew (+ = screen-right brow higher), arm.bow (forearm curves, body units), arm.fw [w1, w2], closeBelow (body y: the coat wraps closed below it).
//   info = { at(bx, by) -> [screen x, y], star: [x, y], face: [x, y], eyes: [[x,y],[x,y]], hands: { L, R } }
// FACES and POSES can be blended with faceMix(a, b, k) and poseMix(a, b, k) for slow changes inside a hold.
import { ctx, TAU, clamp, lerp } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from '/engine/core/paper.js';
import { tok, blinkAt } from '/engine/core/people.js';
import { chestStar, seep } from './star.js';

// ───────────── cast ─────────────
export const CAST = {
  wren:   { hair: 'long', scarf: true, star: true, coat: 'coat', coatLight: 'coatLight', inner: (p) => mix(p.earth, p.cream, 0.35), sleeve: (p) => mix(p.coat, p.coatLight, 0.55) },
  friend: { hair: 'bob', scarf: false, collar: 'round', hairColor: (p) => mix(p.hair, p.earth, 0.22), hairLight: (p) => mix(p.hairLight, p.earth, 0.3),
            coat: (p) => shade(p.leaf[0], -0.05), coatLight: (p) => p.leaf[1], inner: (p) => mix(p.cream, p.leaf[3], 0.3), sleeve: (p) => mix(p.leaf[0], p.leaf[1], 0.55), phase: 1.7, blush: 1.05 },
  mother: { hair: 'bun', scarf: false, collar: 'point', glasses: true, elder: true, hairColor: (p) => mix(mix(p.cream, p.hair, 0.42), p.earth, 0.2), hairLight: (p) => mix(p.cream, p.earth, 0.25),
            coat: (p) => mix(p.earth, p.coat, 0.55), coatLight: (p) => mix(p.earth, p.coat, 0.3), inner: (p) => mix(p.cream, p.blush, 0.18), sleeve: (p) => mix(p.earth, p.coat, 0.42), phase: 3.1, blush: 0.75, jaw: 0.9 },
  man:    { hair: 'short', scarf: false, collar: 'point', mustache: false, browW: 8.5, broad: 1.1, jaw: 0.55, headK: 1.04, hairColor: (p) => mix(p.hair, p.earth, 0.3),
            coat: (p) => mix(p.coat, p.leaf[0], 0.35), coatLight: (p) => mix(p.coatLight, p.leaf[1], 0.35), inner: (p) => mix(p.leaf[3], p.cream, 0.45), sleeve: (p) => mix(p.coat, p.leaf[1], 0.4), phase: 2.3, blush: 0.6 }
};

// ───────────── faces ─────────────
// lid 0..1 (upper lid down), smileEye 0..1 (cheeks push the lower lid up), closed 0..1, brow (inner end up = sad/soft),
// browY (+ = lower, heavier), browIn (inner ends pull together = worry), mouth -1 (down) .. 1 (up), mouthW (width k),
// press (lips pressed), well 0..1 (tears standing in the eyes), tear 0..1 (one drop slides), under (tired shade),
// blush (k), tremble (chin/mouth), plus body: tilt, nod, hunch, slump.
export const FACES = {
  calm:   { lid: 0.14, brow: 0.05, mouth: 0.05, mouthW: 0.9 },
  look:   { lid: 0.06, brow: 0.28, mouth: 0.0, mouthW: 0.85 },
  tired:  { lid: 0.5, brow: 0.35, browY: 4, mouth: -0.2, mouthW: 0.75, under: 1, tilt: 0.07, nod: 0.25, slump: 0.8 },
  tears:  { lid: 0.2, brow: 1, browIn: 1, mouth: -0.45, mouthW: 0.7, press: 1, well: 1, blush: 1.3, hunch: 0.45, tremble: 1, nod: 0.1 },
  relief: { closed: 1, brow: 0.45, mouth: 0.4, mouthW: 0.95, blush: 1.2, tilt: -0.06, nod: -0.2, slump: 0.5 },
  smile:  { lid: 0.1, smileEye: 0.75, brow: 0.3, mouth: 0.85, mouthW: 1.1, blush: 1.35, tilt: 0.05 },
  worry:  { lid: 0, brow: 0.8, browIn: 1, mouth: -0.25, mouthW: 0.65, hunch: 0.5 }
};
const FACE_KEYS = ['lid', 'smileEye', 'closed', 'brow', 'browY', 'browIn', 'mouth', 'mouthW', 'press', 'well', 'tear', 'under', 'blush', 'tremble', 'tilt', 'nod', 'hunch', 'slump', 'browSkew'];
const FACE0 = { lid: 0.1, smileEye: 0, closed: 0, brow: 0, browY: 0, browIn: 0, mouth: 0, mouthW: 1, press: 0, well: 0, tear: 0, under: 0, blush: 1, tremble: 0, tilt: 0, nod: 0, hunch: 0, slump: 0, browSkew: 0 };
export const faceOf = (f) => ({ ...FACE0, ...(typeof f === 'string' ? FACES[f] : f || FACES.calm) });
export function faceMix(a, b, k) {
  const A = faceOf(a), B = faceOf(b), o = {};
  for (const key of FACE_KEYS) o[key] = lerp(A[key], B[key], clamp(k));
  return o;
}

// ───────────── poses (body units: origin = neck base, +y down; R = screen-right arm) ─────────────
// e = elbow, w = wrist (body units). A short forearm reads as foreshortened (coming toward us), so no IK is needed;
// an arm without e is solved with a two-bone reach.
const rest = { e: [-258, 372], w: [-262, 630], a: 1.62, th: 1, curl: 0.35 };
const mir = (A) => A && { ...A, e: A.e && [-A.e[0], A.e[1]], w: [-A.w[0], A.w[1]], a: Math.PI - A.a, th: -(A.th ?? 1) };
export const POSES = {
  rest:   { L: rest, R: mir(rest) },
  hug:    { L: { e: [-206, 392], w: [176, 316], a: -1.22, th: -1, curl: 0.5, bow: 26, fw: [92, 82], thumbBehind: true },                                    // a self-hug: soft forearms stacked,
            R: { e: [210, 438], w: [-178, 352], a: Math.PI + 1.18, th: 1, curl: 0.5, bow: 24, fw: [92, 82], thumbBehind: true } },                          // hands resting on the opposite upper arms
  hugX:   { L: { e: [-232, 410], w: [142, 286], a: 0.32, th: -1, curl: 0.35, thumbBehind: true }, R: { e: [234, 436], w: [-146, 326], a: Math.PI - 0.36, th: 1, curl: 0.35, thumbBehind: true } },   // round 1 crossed arms (kept)
  heart:  { L: rest, R: { e: [236, 380], w: [62, 222], a: -2.62, th: 1, curl: 0.1, thumbBehind: true } },                                                  // a hand over the star
  mug:    { L: { e: [-246, 384], w: [-118, 362], a: -0.2, th: -1, curl: 0.25 }, R: { e: [246, 384], w: [118, 362], a: Math.PI + 0.2, th: 1, curl: 0.25 }, prop: [0, 330] },
  phone:  { L: { e: [-242, 392], w: [-96, 330], a: -0.75, th: -1, curl: 0.3 }, R: { e: [242, 392], w: [96, 330], a: Math.PI + 0.75, th: 1, curl: 0.3 }, prop: [0, 262] },
  mouth:  { L: { e: [-238, 388], w: [110, 368], a: -0.35, th: -1, curl: 0.2 }, R: { e: [178, 150], w: [86, -96], a: -2.72, th: 1, curl: 0.12, over: true, thumbBehind: true } },   // a hand over the mouth, the other arm across the waist
  reach:  { L: rest, R: { e: [318, 262], w: [500, 300], a: -0.08, th: -1, curl: 0.05 } },
  table:  { L: { e: [-250, 420], w: [-128, 384], a: 0.12, th: -1, curl: 0.35 }, R: { e: [250, 420], w: [128, 384], a: Math.PI - 0.12, th: 1, curl: 0.35 } },
  elbow:  { L: { e: [-238, 400], w: [138, 380], a: 0.4, th: -1, curl: 0.35, thumbBehind: true }, R: mir(rest) },                                            // holding her own arm
  cheek:  { L: { e: [-150, 470], w: [-84, 40], a: -1.4, th: -1, curl: 0.2, over: true }, R: { e: [240, 420], w: [-40, 440], a: Math.PI + 0.2, th: 1, curl: 0.3 } }  // chin resting on a hand
};
const armOf = (p, side) => (typeof p === 'string' ? POSES[p] : p)?.[side];
export function poseMix(a, b, k) {
  const A = typeof a === 'string' ? POSES[a] : a, B = typeof b === 'string' ? POSES[b] : b, out = { prop: k < 0.5 ? A.prop : B.prop };
  for (const s of ['L', 'R']) {
    const x = A[s], y = B[s];
    if (!x || !y) { out[s] = k < 0.5 ? x : y; continue; }
    out[s] = { ...(k < 0.5 ? x : y), e: x.e && y.e ? [lerp(x.e[0], y.e[0], k), lerp(x.e[1], y.e[1], k)] : undefined, w: [lerp(x.w[0], y.w[0], k), lerp(x.w[1], y.w[1], k)], a: lerp(x.a, y.a, k), curl: lerp(x.curl ?? 0.2, y.curl ?? 0.2, k) };
  }
  return out;
}

// ───────────── geometry ─────────────
const HCY = -192, RX = 117, RY = 133;   // head centre y and radii (body units)
const SH = 204, UA = 292, FA = 262;      // shoulder joint x, upper-arm and forearm length

/** Tapered capsule from A (width w1) to B (width w2), as one cut sheet path. */
export function capsule(A, B, w1, w2) {
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const r1 = w1 / 2, r2 = w2 / 2, q = 0.72;
  return closedSmooth([
    [A[0] + nx * r1, A[1] + ny * r1], [A[0] + (-ux * q + nx * q) * r1, A[1] + (-uy * q + ny * q) * r1], [A[0] - ux * r1, A[1] - uy * r1], [A[0] + (-ux * q - nx * q) * r1, A[1] + (-uy * q - ny * q) * r1],
    [A[0] - nx * r1, A[1] - ny * r1], [lerp(A[0], B[0], 0.5) - nx * (r1 + r2) / 2, lerp(A[1], B[1], 0.5) - ny * (r1 + r2) / 2], [B[0] - nx * r2, B[1] - ny * r2],
    [B[0] + (ux * q - nx * q) * r2, B[1] + (uy * q - ny * q) * r2], [B[0] + ux * r2, B[1] + uy * r2], [B[0] + (ux * q + nx * q) * r2, B[1] + (uy * q + ny * q) * r2],
    [B[0] + nx * r2, B[1] + ny * r2], [lerp(A[0], B[0], 0.5) + nx * (r1 + r2) / 2, lerp(A[1], B[1], 0.5) + ny * (r1 + r2) / 2]
  ]);
}
/** A capsule that bows: A -> B through a control point offset by `bow` (screen down = +), rounded ends. */
export function bentCapsule(A, B, bow, w1, w2) {
  const C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + bow], q = (u) => [(1 - u) * (1 - u) * A[0] + 2 * u * (1 - u) * C[0] + u * u * B[0], (1 - u) * (1 - u) * A[1] + 2 * u * (1 - u) * C[1] + u * u * B[1]];
  const Lp = [], Rp = [], N = 6;
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = q(u), a = q(Math.max(0, u - 0.02)), b = q(Math.min(1, u + 0.02)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = lerp(w1, w2, u) / 2;
    Lp.push([p[0] + nx * r, p[1] + ny * r]); Rp.push([p[0] - nx * r, p[1] - ny * r]);
  }
  const t0 = [C[0] - A[0], C[1] - A[1]], l0 = Math.hypot(...t0) || 1, t1 = [B[0] - C[0], B[1] - C[1]], l1 = Math.hypot(...t1) || 1;
  return closedSmooth([[A[0] - t0[0] / l0 * w1 / 2, A[1] - t0[1] / l0 * w1 / 2], ...Lp, [B[0] + t1[0] / l1 * w2 / 2, B[1] + t1[1] / l1 * w2 / 2], ...Rp.reverse()]);
}
/** Two-bone reach: elbow for shoulder S and wrist target T; out = -1 bends the elbow to screen left, +1 to the right. */
function ik(S, T, a, b, out) {
  const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 1, dm = clamp(d, Math.abs(a - b) + 1, (a + b) * 0.995);
  const ang = Math.atan2(dy, dx), al = Math.acos(clamp((a * a + dm * dm - b * b) / (2 * a * dm), -1, 1));
  const e1 = [S[0] + Math.cos(ang + al) * a, S[1] + Math.sin(ang + al) * a], e2 = [S[0] + Math.cos(ang - al) * a, S[1] + Math.sin(ang - al) * a];
  const E = e1[0] * out > e2[0] * out ? e1 : e2;
  const ea = Math.atan2(T[1] - E[1], T[0] - E[0]);
  return [E, [E[0] + Math.cos(ea) * b, E[1] + Math.sin(ea) * b]];
}

/**
 * A mitten hand: wrist at (0, 0), fingers along +x. th = thumb side (+1 = +y), curl 0..1 (holding / a soft fist).
 * Paper-simple: one mitten sheet, one thumb sheet, two scored creases for the fingers, a soft knuckle shade.
 */
export function mitten(x, y, ang, sc, o = {}) {
  const th = o.th ?? 1, curl = clamp(o.curl ?? 0.2), L = 104 * (1 - 0.3 * curl), w = 31, z = o.z ?? 0.7, col = o.color || P.skin;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc);
  const tipR = lerp(16, 22, curl);
  const palm = closedSmooth([[-6, -w + 9], [24, -w + 1], [L - tipR - 8, -w + 3], [L - 4, -w + tipR * 0.55], [L + 2, 0], [L - 4, w - tipR * 0.55], [L - tipR - 8, w - 2], [26, w - 1], [-6, w - 8]]);
  const thumbIn = () => sheet(capsule([22, th * 14], [lerp(58, 50, curl), th * lerp(40, 30, curl)], 28, 23), shade(col, -0.04), { z: z + 0.02, seed: 611, grain: 0.45, tex: 'paper', rim: 1.1, shadowScale: 0.5 });
  if (o.thumbBehind) thumbIn();
  sheet(palm, col, { z, seed: 610, grain: 0.45, tex: 'paper', rim: 1.3, shadowScale: 0.7 });
  ctx.save(); ctx.clip(palm);
  softSpot(L * 0.62, 0, 34, shade(col, -0.25), 0.16);   // knuckle shade: a faint felt dip, not anatomy
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(60,30,30,0.13)'; ctx.lineWidth = 1.6;   // one faint score between the fingers
  ctx.beginPath(); ctx.moveTo(L * 0.7, 0); ctx.quadraticCurveTo(L * 0.86, 0, L - 6, -1); ctx.stroke();
  ctx.restore();
  if (!o.thumbBehind) thumbIn();
  ctx.restore();
}

// ───────────── the person ─────────────
export function front(x, y, s, t, spec = {}) {
  const o = { ...(CAST[spec.cast] || CAST.wren), ...spec };
  const F = faceOf(o.face);
  const muted = o.muted ?? 0, mutedTo = o.mutedTo || P.wall;
  const C = (c, fb) => { const v = tok(c, fb); return muted ? mix(v, mutedTo, muted) : v; };
  const hairC = C(o.hairColor, P.hair), hairL = C(o.hairLight, P.hairLight), skin = C(o.skin, P.skin);
  const coat = C(o.coat, P.coat), coatL = C(o.coatLight, P.coatLight), inner = C(o.inner, P.cream), sleeve = C(o.sleeve, P.coat);
  const scarfC = C(o.scarfColor, P.scarf), scarfD = C(o.scarfDark, P.scarfDark);
  const ph = o.phase ?? 0, flow = o.flow ?? 0.5, z = o.z ?? 0.5, broad = o.broad ?? 1;
  const breathe = Math.sin(t * TAU / 4.2 + ph) * (o.breathe ?? 1);
  const turn = clamp(o.turn ?? 0, -1, 1), tw = turn * 0.62, bt = clamp(o.bodyTurn ?? 0, -1, 1), bk = 1 - 0.14 * Math.abs(bt), bx = turn * 30 + bt * 56;
  const hunch = (o.hunch ?? 0) + F.hunch, slump = (o.slump ?? 0) + F.slump;
  const tilt = (o.tilt ?? 0) + F.tilt + Math.sin(t * 0.5 + ph) * 0.012;
  const nod = (o.nod ?? 0) + F.nod;
  const gaze = o.gaze || [0, 0];
  const shY = 70 - hunch * 26 + slump * 14 + breathe * 2.4;   // shoulder line
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  const M = ctx.getTransform(), at = (a, b) => [M.a * a + M.c * b + M.e, M.b * a + M.d * b + M.f];
  const info = { at, hands: {}, star: at(bx - 4, 178), face: at(turn * 22, HCY) };
  const Xm = (L) => RX * 0.97 * Math.sin(L + tw);          // where a feature at face-longitude L lands
  const Fk = (L) => Math.max(0.3, Math.cos(L + tw));       // its foreshortening

  // 1. back hair
  if (o.view === 'back') { backView(o, { hairC, hairL, coat, coatL, scarfC, scarfD, broad, shY, t, z, flow }); ctx.restore(); return info; }
  if (o.hair === 'long') {
    const sw = Math.sin(t * 0.9 + ph) * 4 * flow;
    sheet(closedSmooth([[-RX - 18, HCY - 30], [-RX + 14, HCY - RY - 14], [RX - 14, HCY - RY - 14], [RX + 18, HCY - 30], [RX + 26, -30], [RX + 40 + sw, 110], [RX + 14, 150], [60, 70], [-60, 70], [-RX - 14, 150], [-RX - 40 + sw, 110], [-RX - 26, -30]]), hairC, { z, seed: 11, grain: 0.75, rim: 1.4 });
  } else if (o.hair === 'bob') {
    sheet(closedSmooth([[-RX - 34, HCY - 30], [-RX + 6, HCY - RY - 24], [RX - 6, HCY - RY - 24], [RX + 34, HCY - 30], [RX + 40, -36], [RX - 30, -20], [-RX + 30, -20], [-RX - 40, -36]]), hairC, { z, seed: 11, grain: 0.75, rim: 1.4 });
  }

  // 2. body (torso, lapels, sweater)
  ctx.save(); ctx.translate(0, breathe * 2.4); ctx.scale(broad * bk, 1);
  const sy = shY - breathe * 2.4;
  sheet(closedSmooth([[-60, -14], [-150, sy - 40], [-222, sy - 6], [-262, sy + 70], [-276, 380], [-288, 1200], [288, 1200], [276, 380], [262, sy + 70], [222, sy - 6], [150, sy - 40], [60, -14]]), coat, { z, seed: 21, grain: 0.9 });
  sheet(closedSmooth([[bx - 74, 0], [bx + 74, 0], [bx + 104, 520], [bx + 90, 1200], [bx - 90, 1200], [bx - 104, 520]]), inner, { z: z + 0.03, seed: 23, grain: 0.95 });
  // a few knit ribs on the sweater: scored lines, like the leaf veins
  ctx.save(); ctx.clip(closedSmooth([[bx - 74, 0], [bx + 74, 0], [bx + 104, 520], [bx + 90, 1200], [bx - 90, 1200], [bx - 104, 520]]));
  for (const k of [-1, 1]) { ctx.strokeStyle = 'rgba(60,30,30,0.045)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(bx + k * 30, 60); ctx.lineTo(bx + k * 36, 1200); ctx.stroke(); }   // two faint ribs, no more
  ctx.restore();
  for (const sd of [-1, 1]) {
    const lk = 1 - 0.3 * sd * bt;   // body turn: the far lapel narrows, the near one widens
    const lp = [[bx + sd * 60, -6], [bx + sd * lk * 150, sy - 30], [bx + sd * lk * 182, sy + 120], [bx + sd * lk * 170, 560], [bx + sd * lk * 130, 1200], [bx + sd * 76, 1200], [bx + sd * 92, 560], [bx + sd * 70, 160]];
    sheet(closedSmooth(lp), coatL, { z: z + 0.06, seed: 24 + sd, grain: 0.9 });
  }
  if (o.closeBelow != null) {   // the coat wraps closed below this line: one coat panel over the sweater, a soft overlap edge
    const cy = o.closeBelow;
    sheet(closedSmooth([[bx - 150, cy + 40], [bx - 40, cy - 10], [bx + 60, cy - 30], [bx + 172, cy + 30], [bx + 150, 1200], [bx - 160, 1200]]), coatL, { z: z + 0.07, seed: 28, grain: 0.9 });
  }
  if (o.collar === 'point' || o.collar === 'round') {
    for (const sd of [-1, 1]) {
      const pts = o.collar === 'point' ? [[bx + sd * 8, -6], [bx + sd * 70, -26], [bx + sd * 96, 10], [bx + sd * 30, 70]] : [[bx + sd * 4, 8], [bx + sd * 64, -22], [bx + sd * 92, 14], [bx + sd * 46, 44]];
      sheet(closedSmooth(pts), C('cream', P.cream), { z: z + 0.09, seed: 26 + sd, grain: 0.6 });
    }
  }
  ctx.restore();

  // 3. scarf back + neck
  if (o.scarf) sheet(closedSmooth([[-118, -6], [-80, -70], [0, -84], [80, -70], [118, -6], [40, -20], [-40, -20]]), scarfD, { z: z + 0.04, seed: 70 });
  sheet(closedSmooth([[-40 + turn * 6, -110], [40 + turn * 6, -110], [46, 10], [-46, 10]]), shade(skin, -0.1), { z: z + 0.02, seed: 31, grain: 0.55, tex: 'paper' });
  if (o.star && !o.scarf) { /* star without a scarf: same place */ }

  // 4. head
  ctx.save();
  ctx.translate(turn * 16 + bt * 24, breathe * 1.2 + slump * 12 + hunch * 14 + nod * 6 + (o.scarf ? 0 : 30));   // no scarf: a short neck, not a stalk
  ctx.translate(0, -60); ctx.rotate(-tilt); ctx.translate(0, 60);
  if (o.headK && o.headK !== 1) { ctx.translate(0, -60); ctx.scale(o.headK, o.headK); ctx.translate(0, 60); }
  head(o, F, t, { hairC, hairL, skin, Xm, Fk, tw, turn, nod, gaze, z, flow, ph, muted });
  const HM = ctx.getTransform();
  info.eyes = [-0.42, 0.42].map((L) => [HM.a * Xm(L) + HM.c * (HCY + 18) + HM.e, HM.b * Xm(L) + HM.d * (HCY + 18) + HM.f]);
  ctx.restore();

  // 5. long hair tucked under the scarf, falling out below it over the coat (near side)
  if (o.hair === 'long') {
    const sw = Math.sin(t * 1.1 + ph) * 5 * flow, hx = turn * 10;
    const L = [[hx - 120, 0], [hx - 168, 60], [-186 + sw * 0.4, 160], [-184 + sw * 0.8, 250], [-168 + sw, 330], [-150 + sw, 362], [-150 + sw * 0.8, 300], [-140 + sw * 0.5, 210], [hx - 120, 120], [hx - 86, 40]];
    sheet(closedSmooth(L), hairC, { z: z + 0.1, seed: 66, grain: 0.75, rim: 1.2 });
    sheet(ribbon([[hx - 150, 70], [-170 + sw * 0.4, 170], [-164 + sw * 0.8, 290]], (u) => 4.5 * (1 - u * 0.7)), mix(hairL, hairC, 0.35), { z: z + 0.11, seed: 67, rim: 0, noShadow: true, grain: 0.4 });
  }
  // 5b. scarf front roll and tail
  if (o.scarf) {
    ctx.save(); ctx.translate(bx * 0.6, breathe * 2);
    sheet(closedSmooth([[-164, 14], [-132, -34], [-40, -52], [56, -50], [138, -32], [170, 12], [156, 58], [74, 82], [-36, 84], [-138, 66]]), scarfC, { z: z + 0.14, seed: 71 });
    sheet(closedSmooth([[-150, 42], [-36, 62], [74, 60], [162, 38], [156, 62], [74, 86], [-36, 88], [-138, 70]]), scarfD, { z: z + 0.15, seed: 72, rim: 1.2 });
    const tail = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; tail.push([84 + u * 30 + Math.sin(t * 1.2 + u * 2.4 + ph) * 10 * u * flow, 70 + u * 360]); }
    sheet(ribbon(tail, (u) => lerp(92, 106, u)), scarfC, { z: z + 0.12, seed: 41 });
    sheet(ribbon(tail.slice(6), (u) => lerp(40, 56, u)), scarfD, { z: z + 0.13, seed: 42, rim: 1 });
    ctx.restore();
  }
  // 6. the star (Wren)
  if (o.star) {
    const st = o.starState || {};
    ctx.save(); ctx.translate(0, breathe * 2.4);
    chestStar(bx - 4, 178, o.starR ?? 23, t, st);
    ctx.restore();
  }

  // 6b. something between the body and the arms (a table top the hands rest on), drawn in frame coordinates
  if (o.under) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); o.under(t); ctx.restore(); }

  // 7. arms: sleeves, then the prop, then hands (an `over` arm is drawn last, above the face)
  const pose = typeof o.pose === 'string' ? POSES[o.pose] : (o.pose || POSES.rest);
  const arms = [];
  for (const side of ['L', 'R']) {
    const A = armOf(pose, side); if (!A || o.noArms) continue;
    const sd = side === 'L' ? -1 : 1, S = [sd * SH * broad * bk + bt * 10, shY + 34];
    const [E, Wr] = A.e ? [A.e, A.w] : ik(S, A.w, UA, FA, A.out ?? sd);
    arms.push({ side, sd, A, S, E, Wr });
  }
  const sleeveSheets = (r) => {
    sheet(capsule(r.S, r.E, 88, 80), sleeve, { z: z + 0.18, seed: 80 + r.sd, grain: 0.9 });
    const fw = r.A.fw || [80, 66];
    sheet(r.A.bow ? bentCapsule(r.E, r.Wr, r.A.bow, fw[0], fw[1]) : capsule(r.E, r.Wr, fw[0], fw[1]), sleeve, { z: z + 0.22, seed: 82 + r.sd, grain: 0.9, shadowScale: r.A.bow ? 0.75 : 1 });
  };
  const handSheets = (r) => {
    const a = r.A.a, hk = o.handK ?? 1.02, ca = Math.atan2(r.Wr[1] - r.E[1], r.Wr[0] - r.E[0]);
    // a thin knit cuff at the sleeve end (the sweater peeking out), under the hand
    sheet(capsule([r.Wr[0] - Math.cos(ca) * 12, r.Wr[1] - Math.sin(ca) * 12], [r.Wr[0] + Math.cos(ca) * 4, r.Wr[1] + Math.sin(ca) * 4], 64, 62), inner, { z: z + 0.24, seed: 84 + r.sd, grain: 0.95, rim: 1 });
    mitten(r.Wr[0] + Math.cos(a) * 2, r.Wr[1] + Math.sin(a) * 2, a, hk, { th: r.A.th ?? 1, curl: r.A.curl, z: z + 0.26, color: skin, thumbBehind: r.A.thumbBehind });
    info.hands[r.side] = at(r.Wr[0] + Math.cos(a) * 60 * hk, r.Wr[1] + Math.sin(a) * 60 * hk);
  };
  const under = arms.filter((r) => !r.A.over), over = arms.filter((r) => r.A.over);
  under.forEach((r) => sleeveSheets(r));
  if (o.prop) { const pp = pose.prop || [0, 300]; ctx.save(); ctx.translate(pp[0], pp[1] + breathe * 2); o.prop(t); ctx.restore(); }
  under.forEach((r) => handSheets(r));
  over.forEach((r) => { sleeveSheets(r); handSheets(r); });
  if (o.star && (o.starState?.glow ?? 0) > 0) { const near = arms.some((r) => Math.hypot(r.Wr[0] - bx, r.Wr[1] - 178) < 170); if (near) seep(bx - 4, 178, 23, t, o.starState.glow); }
  ctx.restore();
  return info;
}

// ───────────── the head ─────────────
function head(o, F, t, k) {
  const { hairC, hairL, skin, Xm, Fk, tw, turn, nod, gaze, z, flow, ph, muted } = k;
  const jaw = o.jaw ?? 1;
  // bun on top (behind the hair cap)
  if (o.hair === 'bun') sheet(circlePath(RX + 6 - turn * 30, HCY + 18, 46), hairC, { z: z + 0.03, seed: 64 });   // hair tied back: a low bun peeking out at one side
  // ears (only where hair does not cover them)
  if (o.hair === 'short' || o.hair === 'bun') {
    for (const sd of [-1, 1]) {
      if (sd * turn > 0.55) continue;
      const ex = sd * (RX - 4) + turn * -6 * sd + turn * 8;
      sheet(closedSmooth([[ex, HCY - 30], [ex + sd * 20, HCY - 34], [ex + sd * 26, HCY - 6], [ex + sd * 16, HCY + 22], [ex, HCY + 14]]), shade(skin, -0.06), { z: z + 0.03, seed: 52 + sd, grain: 0.5, tex: 'paper' });
    }
  }
  // face: a soft egg, the chin follows the turn
  const pts = [];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU, ca = Math.cos(a), sa = Math.sin(a), low = Math.max(0, -ca);
    let px = sa * RX * (1 - 0.05 * Math.abs(turn)) * (1 - 0.21 * jaw * low * low), py = HCY - ca * RY * (ca < 0 ? 1.02 : 1);
    if (sa * turn > 0) px *= 1 - 0.1 * Math.abs(turn) + 0.08 * Math.abs(turn) * Math.max(0, 1 - Math.abs(ca + 0.25) * 2.2);   // far cheek: rounder
    else px *= 1 - 0.04 * Math.abs(turn);
    px += turn * RX * 0.2 * low;
    pts.push([px, py]);
  }
  const face = closedSmooth(pts);
  sheet(face, skin, { z: z + 0.04, seed: 51, grain: 0.5, tex: 'paper' });
  ctx.save(); ctx.clip(face);
  // a faint felt shade on the side turned away (no anatomy, only light)
  if (o.light) {   // a light source on one side: shade on the other cheek, a warm lift on the lit one
    const ls = Math.sign(o.light), lk = o.lightK ?? 0.6;
    softSpot(-ls * RX * 1.05, HCY + 20, RX * 0.75, shade(skin, -0.3), 0.26 * lk);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; softSpot(ls * RX * 0.55, HCY - 10, RX * 0.95, mix(P.cream, '#FFC27A', 0.5), 0.13 * lk); ctx.restore();
  } else if (Math.abs(turn) > 0.05) softSpot(Math.sign(turn) * RX * 1.05, HCY + 20, RX * 0.7, shade(skin, -0.3), 0.22 * Math.abs(turn));
  const bl = (o.blush ?? 1) * F.blush;
  const ey = HCY + 18 + nod * 12;
  for (const L of [-0.6, 0.6]) softSpot(Xm(L), ey + 42, 36 * Fk(L) + 6, P.blush, clamp(0.42 * bl * (1 - muted), 0, 0.9));
  if (F.under > 0) for (const L of [-0.42, 0.42]) softSpot(Xm(L), ey + 17, 17 * Fk(L), shade(skin, -0.35), 0.28 * F.under);
  if (Math.abs(turn) > 0.2) softSpot(Xm(0.02) + Math.sign(turn) * 6, ey + 34, 10, shade(skin, -0.2), 0.22 * Math.abs(turn));   // a nose only as a faint felt shade
  ctx.restore();
  // elder: soft lines at the outer eye corners
  if (o.elder) for (const L of [-0.42, 0.42]) { const sd = Math.sign(L), x0 = Xm(L) + sd * 18 * Fk(L); for (let j = 0; j < 2; j++) sheet(ribbon([[x0, ey - 2 + j * 8], [x0 + sd * 9 * Fk(L), ey + 1 + j * 10]], 2.2), shade(skin, -0.16), { z: z + 0.05, seed: 67 + j, rim: 0, noShadow: true, grain: 0 }); }
  // eyes
  const blink = clamp(o.blink ?? blinkAt(t, ph), 0, 1);
  for (const L of [-0.42, 0.42]) eye(Xm(L), ey, Fk(L), F, blink, gaze, z, t, L < 0 ? -1 : 1, o);
  // brows
  for (const L of [-0.42, 0.42]) {
    const sd = L < 0 ? -1 : 1, f = Fk(L), ex = Xm(L), by = ey - 36 + F.browY - nod * 2 - sd * F.browSkew * 3.5;
    const inX = ex - sd * (12 - F.browIn * 3) * f, outX = ex + sd * 15 * f;
    const lift = F.brow;
    const pts = [[inX, by - lift * 10 + F.browIn * 1.5], [ex + sd * 2 * f, by - 4 - lift * 3], [outX, by + 1 + lift * 3]];
    sheet(ribbon(pts, (u) => (o.browW ?? 6.5) * (1 - u * 0.5)), hairC, { z: z + 0.05, seed: 53 + sd, rim: 0, noShadow: true, grain: 0.3 });
  }
  // mouth: tiny; pressed when holding back tears
  {
    const tr = F.tremble * Math.sin(t * 11) * 0.9, f = Fk(0), mx = Xm(0.02), my = ey + 62 + nod * 4 + (o.mustache ? 8 : 0);
    const hw = 12 * F.mouthW * f * (1 - 0.2 * F.press), m = F.mouth;
    const pts = [[mx - hw, my - m * 5 + tr], [mx, my + m * 2.5], [mx + hw, my - m * 5 - tr]];
    sheet(ribbon(pts, (u) => (3.8 + F.press * 1.2) * (1 - 0.6 * Math.pow(Math.abs(2 * u - 1), 2))), mix(P.eye, P.blush, 0.42), { z: z + 0.05, seed: 58, rim: 0, noShadow: true, grain: 0.2 });
  }
  if (o.mustache) {
    const mx = Xm(0.02), my = ey + 50, f = Fk(0);
    sheet(closedSmooth([[mx - 30 * f, my + 6], [mx - 16 * f, my - 6], [mx, my - 3], [mx + 16 * f, my - 6], [mx + 30 * f, my + 6], [mx + 14 * f, my + 4], [mx, my + 6], [mx - 14 * f, my + 4]]), hairC, { z: z + 0.07, seed: 65, grain: 0.7, rim: 0.8, shadowScale: 0.4 });
  }
  // a tear sliding (near eye)
  if (F.tear > 0) {
    const L = turn > 0 ? -0.42 : 0.42, tx = Xm(L) + (L < 0 ? -4 : 4), ty = ey + 14 + clamp(F.tear) * 62, r = 6.5;
    const d = new Path2D(); d.moveTo(tx, ty - r * 2.2); d.bezierCurveTo(tx + r * 1.2, ty - r * 0.6, tx + r, ty + r, tx, ty + r); d.bezierCurveTo(tx - r, ty + r, tx - r * 1.2, ty - r * 0.6, tx, ty - r * 2.2);
    sheet(d, mix(P.cream, '#FFFFFF', 0.35), { z: z + 0.12, seed: 70, rim: 0.8, grain: 0.2, shadowScale: 0.3, alpha: F.tear > 0.95 ? clamp((1.25 - F.tear) / 0.3) : 1 });
  }
  // front hair
  frontHair(o, t, { hairC, hairL, Xm, tw, turn, z, flow, ph });
  // glasses
  if (o.glasses) {
    for (const L of [-0.42, 0.42]) {
      const f = Fk(L), g = new Path2D(); g.ellipse(Xm(L), ey, 25 * f, 23, 0, 0, TAU); g.ellipse(Xm(L), ey, 20 * f, 18, 0, 0, TAU, true);
      sheet(g, P.eye, { z: z + 0.11, seed: 68, rim: 0.5, grain: 0.3, shadowScale: 0.35 });
    }
    sheet(ribbon([[Xm(-0.42) + 24 * Fk(-0.42), ey - 3], [Xm(0), ey - 7], [Xm(0.42) - 24 * Fk(0.42), ey - 3]], 3.5), P.eye, { z: z + 0.11, seed: 69, rim: 0, shadowScale: 0.3 });
  }
}

function eye(ex, ey, f, F, blink, gaze, z, t, sd, o) {
  const rx = 9.5 * (0.45 + 0.55 * f), ry = 11.5;
  const shut = Math.max(F.closed, blink);
  if (shut > 0.62) {   // closed: a soft downward arc of felt (lashes down, calm)
    const w = 13 * (0.4 + 0.6 * f) + 2, c = F.smileEye > 0.3 ? -5 : 5;
    sheet(ribbon([[ex - w, ey + 1], [ex, ey + c + 1], [ex + w, ey + 1]], (u) => 4.4 * (1 - 0.55 * Math.pow(Math.abs(2 * u - 1), 2))), P.eye, { z: z + 0.05, seed: 55, rim: 0, noShadow: true, grain: 0.2 });
    return;
  }
  const lid = clamp(F.lid + (1 - F.lid) * (shut / 0.62) * 0.85);
  const gx = (gaze[0] ?? 0) * 3.5, gy = (gaze[1] ?? 0) * 2.5;
  ctx.save();
  const cut = ey - ry + 2 * ry * lid;
  const clip = new Path2D(); clip.rect(ex - 40, cut, 80, 80);
  if (F.smileEye > 0.01) clip.arc(ex, ey + ry + 13 - F.smileEye * 14, ry * 1.25, 0, TAU);
  ctx.clip(clip, 'evenodd');
  ctx.fillStyle = P.eye; ctx.beginPath(); ctx.ellipse(ex + gx, ey + gy, rx, ry, 0, 0, TAU); ctx.fill();
  if (lid < 0.55 && F.smileEye < 0.4) { ctx.fillStyle = 'rgba(255,250,245,0.72)'; ctx.beginPath(); ctx.arc(ex + gx + 2.6 * f, ey + gy - 4, 2.3, 0, TAU); ctx.fill(); }
  ctx.restore();
  // heavy lid line (tired)
  if (lid > 0.25) sheet(ribbon([[ex - rx - 2, cut + 1], [ex, cut - 1.5], [ex + rx + 2, cut + 1 + sd * 1.5]], 3), P.eye, { z: z + 0.05, seed: 56, rim: 0, noShadow: true, grain: 0.2 });
  // tears standing in the eye: a wet cream line along the lower rim and a second, brighter glint
  if (F.well > 0.02) {
    const shim = 0.85 + 0.15 * Math.sin(t * 3.1 + sd);
    sheet(ribbon([[ex - rx - 3, ey + ry * 0.55], [ex, ey + ry + 3], [ex + rx + 3, ey + ry * 0.55]], (u) => 3.6 * (1 - 0.5 * Math.pow(Math.abs(2 * u - 1), 2))), mix(P.cream, '#FFFFFF', 0.5), { z: z + 0.06, seed: 57, rim: 0.3, shadowScale: 0.15, grain: 0.1, alpha: 0.92 * F.well * shim });
    ctx.fillStyle = `rgba(255,252,248,${0.75 * F.well})`; ctx.beginPath(); ctx.arc(ex + gx - 3, ey + gy + 4, 1.7, 0, TAU); ctx.fill();
  }
}

function frontHair(o, t, k) {
  const { hairC, hairL, Xm, turn, z, flow, ph } = k;
  const fr = (i, a) => Math.sin(t * 1.1 + i + ph) * a * flow;
  const strand = (pts, w, a, seed) => sheet(ribbon(pts, (u) => w * (1 - u * 0.8)), mix(hairL, hairC, a), { z: z + 0.09, seed, rim: 0, noShadow: true, grain: 0.4 });
  // a felt lock: root -> tip, soft rounded end, bend = sideways bow. Drawn BEFORE the cap, so the roots tuck under it and
  // only the uneven tips show on the brow; tiny shadow, so there is no brim line
  const lock = (r, tp, w, bend, col, seed, clipY) => {
    const dx = tp[0] - r[0], dy = tp[1] - r[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, m = [(r[0] + tp[0]) / 2 + nx * bend, (r[1] + tp[1]) / 2 + ny * bend];
    if (clipY != null) { ctx.save(); ctx.beginPath(); ctx.rect(-600, clipY, 1200, 900); ctx.clip(); }   // cut the root off flat: it melts into the cap
    sheet(closedSmooth([[r[0] - ux * w * 0.3, r[1] - uy * w * 0.3], [r[0] + nx * w / 2, r[1] + ny * w / 2], [m[0] + nx * w * 0.44, m[1] + ny * w * 0.44], [tp[0] + nx * w * 0.2 - ux * 4, tp[1] + ny * w * 0.2 - uy * 4], [tp[0] + ux * 3, tp[1] + uy * 3], [tp[0] - nx * w * 0.14 - ux * 5, tp[1] - ny * w * 0.14 - uy * 5], [m[0] - nx * w * 0.34, m[1] - ny * w * 0.34], [r[0] - nx * w / 2, r[1] - ny * w / 2]]),
      col, { z: z + 0.085, seed, grain: 0.75, rim: 0.9, shadowScale: 0.22 });
    if (clipY != null) ctx.restore();
  };
  const top = HCY - RY - 24;
  if (o.hair === 'long') {
    // a side part on her right (screen left) and a soft fringe swept across to the other temple
    const outer = [[RX + 12, -56], [RX + 18, HCY + 40], [RX + 16, HCY - 44], [RX - 2, HCY - 104], [RX * 0.55, top + 6], [0, top], [-RX * 0.55, top + 6], [-RX + 2, HCY - 104], [-RX - 16, HCY - 44], [-RX - 18, HCY + 40], [-RX - 12, -56]];
    const inner = [[Xm(-1.42) + 2, -60], [Xm(-1.44), HCY + 30], [Xm(-1.26), HCY - 50], [Xm(-0.82), HCY - 100], [Xm(-0.36), HCY - 122 + fr(1, 1.5)],
      [Xm(0.08), HCY - 92], [Xm(0.6), HCY - 66 + fr(2, 2)], [Xm(1.04), HCY - 34], [Xm(1.3), HCY + 24], [Xm(1.4) - 2, -60]];
    sheet(closedSmooth([...outer, ...inner]), hairC, { z: z + 0.08, seed: 61, grain: 0.75 });
    strand([[Xm(-0.36), HCY - 124], [Xm(-0.7), top + 16], [-RX + 6, HCY - 96], [-RX - 12, HCY - 10]], 5, 0.25, 62);
    strand([[Xm(-0.3), HCY - 116], [Xm(0.2), HCY - 98], [Xm(0.7), HCY - 70], [Xm(1.08), HCY - 20]], 4.5, 0.3, 63);
    strand([[Xm(-0.1), top + 12], [Xm(0.5), top + 30], [RX - 6, HCY - 80]], 4, 0.4, 64);
    const lift = Math.sin(t * 1.7 + ph) * 3 * flow;
    sheet(ribbon([[Xm(-0.36), HCY - 120], [Xm(-0.2), HCY - 140 - lift], [Xm(0.05), HCY - 138 - lift], [Xm(0.2), HCY - 124]], (u) => 15 * (1 - u * 0.7)), hairC, { z: z + 0.1, seed: 69, rim: 0.8, grain: 0.5 });
  } else if (o.hair === 'bob') {
    // a chin-length bob: the cap stops high, the fringe is soft felt locks of uneven length (no hard brim line)
    const outer = [[RX + 26, -40], [RX + 24, HCY + 40], [RX + 20, HCY - 50], [RX - 2, HCY - 110], [40, top + 4], [-40, top + 4], [-RX + 2, HCY - 110], [-RX - 20, HCY - 50], [-RX - 24, HCY + 40], [-RX - 26, -40]];
    const inner = [[Xm(-1.32) + 6, -52], [Xm(-1.36), HCY + 20], [Xm(-1.24), HCY - 44], [Xm(-0.92), HCY - 88], [Xm(-0.4), HCY - 100], [Xm(0.1), HCY - 102], [Xm(0.6), HCY - 98], [Xm(0.95), HCY - 86], [Xm(1.24), HCY - 44], [Xm(1.36), HCY + 20], [Xm(1.32) - 6, -52]];
    const FR = [[-0.92, 30, -6, 66], [-0.42, 40, 4, 72], [0.1, 32, 10, 72], [0.62, 38, 12, 66]];
    sheet(closedSmooth([...outer, ...inner]), hairC, { z: z + 0.08, seed: 61, grain: 0.75, shadowScale: 0.12, rim: 0.7 });
    FR.forEach(([L, len, dx, w], i) => lock([Xm(L), HCY - 130], [Xm(L) + dx + fr(i, 1.2), HCY - 72 + len], w, i % 2 ? 5 : -5, i % 2 ? mix(hairC, hairL, 0.1) : hairC, 120 + i, HCY - 106));
    for (const sd of [-1, 1]) lock([sd * (RX + 4), HCY - 30], [sd * (RX - 2), -46], 44, -sd * 8, mix(hairC, hairL, 0.1), 130 + sd);
  } else if (o.hair === 'bun') {
    // pulled back from a centre part; soft swept locks overlap the forehead corners instead of a hard hairline
    const outer = [[RX + 4, HCY + 4], [RX + 8, HCY - 60], [RX - 8, HCY - 118], [44, top + 12], [0, top + 8], [-44, top + 12], [-RX + 8, HCY - 118], [-RX - 8, HCY - 60], [-RX - 4, HCY + 4]];
    const inner = [[Xm(-1.4), HCY + 2], [Xm(-1.28), HCY - 40], [Xm(-0.95), HCY - 74], [Xm(-0.45), HCY - 92], [Xm(-0.08), HCY - 106], [Xm(0), HCY - 120], [Xm(0.08), HCY - 106], [Xm(0.45), HCY - 92], [Xm(0.95), HCY - 74], [Xm(1.28), HCY - 40], [Xm(1.4), HCY + 2]];
    for (const sd of [-1, 1]) {
      lock([Xm(sd * 0.1), HCY - 124], [Xm(sd * 1.02), HCY - 54 + fr(sd, 1)], 46, -sd * 10, mix(hairC, hairL, sd > 0 ? 0.32 : 0.12), 140 + sd);
      lock([Xm(sd * 0.7), HCY - 112], [Xm(sd * 1.34), HCY - 8], 34, -sd * 6, mix(hairC, hairL, sd > 0 ? 0.2 : 0), 142 + sd);
    }
    sheet(closedSmooth([...outer, ...inner]), hairC, { z: z + 0.08, seed: 61, grain: 0.75, shadowScale: 0.12, rim: 0.7 });
    for (const sd of [-1, 1]) strand([[Xm(0) + sd * 6, top + 16], [Xm(sd * 0.6), HCY - 118], [sd * (RX - 8), HCY - 66]], 3.5, 0.5, 62 + sd);
  } else if (o.hair === 'short') {
    // short felt hair: hugs the skull; the front is a few short locks that dip onto the forehead, swept to one side
    const outer = [[RX + 4, HCY - 4], [RX + 8, HCY - 70], [RX - 6, HCY - 120], [74, top + 12], [44, top - 2], [12, top + 8], [-22, top - 4], [-58, top + 10], [-RX + 6, HCY - 120], [-RX - 8, HCY - 70], [-RX - 4, HCY - 4]];
    const inner = [[Xm(-1.44), HCY + 4], [Xm(-1.36), HCY - 44], [Xm(-1.14), HCY - 86], [Xm(-0.7), HCY - 100], [Xm(0), HCY - 106], [Xm(0.7), HCY - 108], [Xm(1.14), HCY - 92], [Xm(1.36), HCY - 44], [Xm(1.44), HCY + 4]];
    const TU = [[-0.8, HCY - 74, 22, 52], [-0.3, HCY - 66, 30, 56], [0.2, HCY - 74, 32, 52], [0.66, HCY - 86, 24, 46]];
    TU.forEach(([L, ty, dx, w], i) => lock([Xm(L) - 6, HCY - 120], [Xm(L) + dx, ty + fr(i, 0.8)], w, -7, i % 2 ? mix(hairC, hairL, 0.22) : hairC, 150 + i));
    sheet(closedSmooth([...outer, ...inner]), hairC, { z: z + 0.08, seed: 61, grain: 0.8, shadowScale: 0.12, rim: 0.7 });
    strand([[Xm(-0.45), top + 8], [Xm(-0.9), HCY - 108], [Xm(-1.2), HCY - 70]], 4, 0.35, 63);
  }
}

/** The back of a person (over-the-shoulder foreground): hair mass, shoulders, no face. */
function backView(o, k) {
  const { hairC, hairL, coat, coatL, broad, shY, t, z, flow } = k;
  ctx.save(); ctx.scale(broad, 1);
  sheet(closedSmooth([[-60, -14], [-150, shY - 40], [-222, shY - 6], [-262, shY + 70], [-276, 380], [-288, 1200], [288, 1200], [276, 380], [262, shY + 70], [222, shY - 6], [150, shY - 40], [60, -14]]), coat, { z, seed: 21, grain: 0.9 });
  sheet(closedSmooth([[-200, shY + 20], [-120, shY - 10], [-90, 600], [-150, 1200], [-250, 1200], [-250, 500]]), coatL, { z: z + 0.04, seed: 22, grain: 0.9 });
  ctx.restore();
  sheet(closedSmooth([[-40, -110], [40, -110], [46, 10], [-46, 10]]), shade(P.skin, -0.12), { z: z + 0.02, seed: 31, grain: 0.55, tex: 'paper' });
  const long = o.hair === 'long', bot = long ? 240 : o.hair === 'bob' ? 16 : -60;
  const sw = Math.sin(t * 0.9) * 4 * flow;
  sheet(closedSmooth([[-RX - 12, HCY + 20], [-RX + 4, HCY - 90], [-40, HCY - RY - 20], [40, HCY - RY - 20], [RX - 4, HCY - 90], [RX + 12, HCY + 20], [RX + 26 + sw, bot], [-RX - 26 + sw, bot]]), hairC, { z: z + 0.06, seed: 61, grain: 0.75 });
  for (let i = 0; i < 3; i++) sheet(ribbon([[-50 + i * 40, HCY - RY + 4], [-60 + i * 46, HCY], [-66 + i * 52 + sw, bot - 30]], (u) => 5 * (1 - u * 0.7)), mix(hairL, hairC, 0.4), { z: z + 0.07, seed: 62 + i, rim: 0, noShadow: true, grain: 0.4 });
  if (o.hair === 'bun') sheet(circlePath(0, HCY - RY - 4, 54), hairC, { z: z + 0.08, seed: 64 });
}
