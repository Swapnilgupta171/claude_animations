// MIRROR SCENES (2026-12-22, MIRROR30 wave 1, projects MW01-MW10). Quiet two-person sets in the look of "The Self-Sabotaging
// Empath": one plain felt wall, one or two figures, ONE object that carries the idea. scenes.js merges these into SCENES, so
// they obey the same contract (desc, slots, options, beats, focus, points, draw). Their beats live in beats_mirror.js.
import { ctx, setCtx, W, H, TAU, clamp, lerp, rnd, eio, eob, WHO } from './core/lib.js';
import { P, sheet, closedSmooth, softSpot, mix, shade, circlePath, ribbon } from './core/paper.js';
import { wall, person, heart, disc, foliageBand, leaf, dust } from './core/kit.js';
import { tok, PRESETS } from './core/people.js';
import { thread, innerLight, moodCloud, windowFrame, lamp, table, mug, plant, floor, scar, crackedHeart, rainField, books, umbrella, streetLamp, boundaryRing } from './core/intuition.js';

// ───────── shared bits ─────────
const box = (x, y, w, h, r = 6) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const poly = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
const put = (path, col, z, seed, o = {}) => sheet(path, col, { z, seed, ...o });
const v = (S, n, d = 0) => S.v('scene', n, d);
const WARM = () => mix(P.cream, '#FFD98A', 0.35);           // lamplight on paper
const NIGHT = () => shade(P.wallDeep, -0.35);
const coatOf = (S, slot) => { const l = S.look(slot), p = PRESETS[l.preset] || PRESETS.girl; return tok(l.coatLight || p.coatLight, P.coatLight); };
const pop = (S, n, i, d = 0) => eob(clamp(v(S, n, d) - i));   // item i of a list that a beat counts up

/** One cast slot: body, inner light, scar and cloud, moving together. (x, y) = neck, s = scale, f = the way they face. */
function who(S, t, slot, x, y, s, f = 1, o = {}) {
  if (!S.has(slot)) return;
  const k = eob(clamp(S.v(slot, 'in', 1))); if (k <= 0.01) return;
  const halo = S.v(slot, 'halo', 0); if (halo > 0) boundaryRing(x + 20 * f, y - 90 * s, 380 * s, t, halo, { warm: true, thick: 16 });
  S.body(slot, x, o.foot ?? y + 560 * s, f, () => {
    if (o.cloud !== false) S.clouds(slot, x + 30 * f, y - (o.cy ?? 500) * s, (o.cs ?? 0.95) * s * k, o.ease || 0);
    if (o.under) o.under();
    person(x, y, s * k, t, { facing: f, phase: x * 0.013, ...S.look(slot), ...S.pose(slot, o.ease || 0), flow: 0.25 + S.v(slot, 'wind', 0), ...(o.pose || {}) });
    const cx = x + 62 * s * f, cy = y + 76 * s;
    const li = S.v(slot, 'light', o.light ?? 0); if (li > 0.02) innerLight(cx, cy, 24 * s, t, li);
    scar(cx, cy + 10 * s, s, t, S.v(slot, 'scar', 0), S.v(slot, 'heal', 0));
    if (o.over) o.over();
  });
}
/** A child standing on the ground line F (s = scale of the drawing itself; about 420 * s tall in the head, 880 * s to the feet). */
function kid(S, t, slot, x, F, s, f = 1, o = {}) {
  who(S, t, slot, x, F - 880 * s, s, f, { foot: F, cy: 560, ...o, pose: { castChild: false, ...(o.pose || {}) } });
}
/** An arm: a felt sleeve from the shoulder a to the hand b, with a round paper hand. */
function arm(a, b, s, col, o = {}) {
  const m = [(a[0] + b[0]) / 2 + (o.bx ?? 0), (a[1] + b[1]) / 2 + (o.by ?? 50 * s)];
  sheet(circlePath(b[0], b[1], 34 * s), P.skin, { z: 0.67, seed: 1201, grain: 0.4, tex: 'paper' });
  sheet(ribbon([a, m, [lerp(m[0], b[0], 0.86), lerp(m[1], b[1], 0.86)]], (u) => lerp(104, 76, u) * s * Math.sqrt(clamp(0.02 + u / 0.16))), col, { z: 0.68, seed: 1200 });
}
/** Knees and shins of someone sitting on a tread or a seat. */
function lap(x, y, s, f, col) {
  sheet(closedSmooth([[x - 170 * s * f, y - 110 * s], [x + 60 * s * f, y - 130 * s], [x + 270 * s * f, y - 80 * s], [x + 310 * s * f, y + 40 * s], [x + 300 * s * f, y + 330 * s], [x + 170 * s * f, y + 330 * s], [x + 150 * s * f, y + 70 * s], [x - 160 * s * f, y + 26 * s]]), col, { z: 0.62, seed: 1205 });
}
/** Someone sitting: the coat is cut at the seat and the knees come forward. seat = y of the seat. */
function sit(S, t, slot, x, seat, s, f = 1, o = {}) {
  if (!S.has(slot)) return;
  const col = coatOf(S, slot), y = seat - (o.torso ?? 330) * s;
  ctx.save(); if (!o.whole) { const c = new Path2D(); c.rect(-2000, -2000, 5000, 2000 + seat + 24 * s); ctx.clip(c); }   // the coat ends at the seat
  who(S, t, slot, x, y, s, f, { foot: seat, ...o, pose: { castChild: false, ...(o.pose || {}) }, over: () => { if (o.over) o.over(y); } });
  ctx.restore();
  const k = clamp(S.v(slot, 'in', 1)); if (k > 0.6) S.body(slot, x, seat, f, () => lap(x, seat, s, f, shade(col, -0.05)));
}
/** Flat shadow of fn on the wall (drawn into its own buffer, then tinted). */
let BUF = null;
function silhouette(fn, color, alpha, blur = 0) {
  if (alpha <= 0.01) return;
  if (!BUF) { BUF = document.createElement('canvas'); BUF.width = W; BUF.height = H; }
  const main = ctx, g = BUF.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  setCtx(g); try { fn(); } finally { setCtx(main); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalAlpha *= alpha; if (blur) ctx.filter = `blur(${blur}px)`; ctx.drawImage(BUF, 0, 0); ctx.restore();
}
const anon = (look) => { const l = { ...look }; delete l[WHO]; return l; };   // a person the director should not track (shadows, photos, someone lying down)
/** A small cut figure (head and shoulders): a gap in a photo, a face in a lit window. */
function bust(x, y, s, col, o = {}) {
  sheet(closedSmooth([[x - 62 * s, y + 130 * s], [x - 54 * s, y + 40 * s], [x - 18 * s, y + 8 * s], [x + 18 * s, y + 8 * s], [x + 54 * s, y + 40 * s], [x + 62 * s, y + 130 * s]]), col, { z: 0.3, seed: 1210, rim: 1, ...o });
  sheet(circlePath(x, y - 30 * s, 40 * s), col, { z: 0.3, seed: 1211, rim: 1, ...o });
}
/** A phone held upright, its screen glowing by k. */
function handset(x, y, s, k, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0);
  if (k > 0.02) softSpot(0, 0, 260 * s, WARM(), 0.5 * k);
  put(box(-46 * s, -84 * s, 92 * s, 168 * s, 14 * s), P.eye, 0.7, 1220, { grain: 0.3 });
  put(box(-38 * s, -74 * s, 76 * s, 148 * s, 8 * s), mix(shade(P.wallDeep, -0.3), P.cream, 0.08 + 0.9 * clamp(k)), 0.71, 1221, { grain: 0.2, rim: 0 });
  if (o.draw) o.draw(s);
  ctx.restore();
}
/** A jagged paper shout: a spiky star cut from dark felt. */
function shout(x, y, r, seed, col, a = 1, rot = 0) {
  if (a <= 0.02) return;
  const p = new Path2D(), n = 18;
  for (let i = 0; i < n; i++) { const an = rot + (i / n) * TAU, rr = r * (i % 2 ? 0.6 : 0.92 + rnd(seed + i) * 0.35); i ? p.lineTo(x + Math.cos(an) * rr * 1.25, y + Math.sin(an) * rr) : p.moveTo(x + Math.cos(an) * rr * 1.25, y + Math.sin(an) * rr); }
  p.closePath(); sheet(p, col, { z: 0.6, seed, alpha: a < 0.98 ? a : undefined });
}
/** A round speech bubble (no words): `f` = which side its tail points to. dots = three small dots; star = something bright inside. */
function say(x, y, s, f, col, o = {}) {
  if (s <= 0.02) return;
  ctx.save(); ctx.translate(x, 0); ctx.scale(f, 1); ctx.translate(-x, 0);
  sheet(closedSmooth([[x - 100 * s, y], [x - 70 * s, y - 60 * s], [x + 70 * s, y - 60 * s], [x + 100 * s, y], [x + 70 * s, y + 52 * s], [x - 18 * s, y + 56 * s], [x - 58 * s, y + 100 * s], [x - 52 * s, y + 48 * s], [x - 84 * s, y + 36 * s]]), col, { z: o.z ?? 0.72, seed: o.seed ?? 1230 }); ctx.restore();
  if (o.star) innerLight(x, y - 4 * s, 26 * s, o.t || 0, o.star);
  else for (let i = 0; i < 3; i++) sheet(circlePath(x - 38 * s + i * 38 * s, y - 4 * s, 9 * s), o.ink || P.leaf[0], { z: 0.74, seed: 1231 + i, rim: 0.4, shadowScale: 0.2 });
}
/** THE STORY: a small pop-up card with a moon, a hill and a boat. k 0 = folded to a square, 1 = fully open. dim 0..1 takes its light. */
function story(x, y, s, k, dim, t) {
  k = clamp(k); const gl = 1 - clamp(dim);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  softSpot(0, -70, 130 + 210 * k, WARM(), (0.25 + 0.35 * k) * gl);
  const w = lerp(36, 175, k), h = lerp(52, 170, k), c0 = mix(P.cream, P.wall, 0.45 * (1 - gl)), c1 = shade(c0, -0.08);
  if (k > 0.12) {
    const u = eio(clamp((k - 0.12) / 0.88));
    ctx.save(); ctx.translate(0, -h * 0.98); ctx.scale(u, u);
    put(circlePath(66, -128, 34), mix(WARM(), P.wall, 0.4 * (1 - gl)), 0.76, 1241);
    put(closedSmooth([[-150, 30], [-100, -60], [-40, -20], [20, -86], [80, -26], [150, 30]]), P.leaf[2], 0.77, 1242);
    put(closedSmooth([[-60, -30], [40, -30], [22, 8], [-42, 8]]), P.scarf, 0.79, 1243);
    put(poly([[-8, -36], [-8, -112], [42, -40]]), c0, 0.79, 1244);
    for (let i = 0; i < 4; i++) put(circlePath(-120 + i * 46, -120 - (i % 2) * 44 + Math.sin(t * 1.5 + i) * 4, 6), WARM(), 0.78, 1245 + i, { shadowScale: 0.3 });
    ctx.restore();
  }
  put(poly([[0, 10], [-w, -14], [-w, -14 - h], [0, 10 - h * 0.86]]), c1, 0.8, 1239);
  put(poly([[0, 10], [w, -14], [w, -14 - h], [0, 10 - h * 0.86]]), c0, 0.8, 1240);
  for (let i = 0; i < 3 && k > 0.4; i++) put(ribbon([[w * 0.2, -h * 0.22 - i * h * 0.2 + 4], [w * 0.8, -h * 0.28 - i * h * 0.2]], 5), mix(P.leaf[1], c0, 0.4), 0.81, 1249, { rim: 0, noShadow: true, alpha: 0.7 });
  ctx.restore();
}
/** A polaroid with small people; who sits where is up to the scene. */
function photoCard(x, y, s, rot, t, people, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 0.8 + x) * 0.015); ctx.scale(s, s);
  put(box(-130, -140, 260, 300, 6), P.cream, 0.5, 1260 + Math.round(x) % 20);
  ctx.save(); ctx.beginPath(); ctx.rect(-112, -122, 224, 218); ctx.clip();
  ctx.fillStyle = o.sky || P.leaf[2]; ctx.fillRect(-112, -122, 224, 218);
  softSpot(0, -40, 170, WARM(), 0.4);
  people();
  ctx.restore();
  if (o.pin !== false) put(box(-9, -168, 18, 46, 4), P.earth, 0.56, 1262);
  ctx.restore();
}
const mini = (x, y, s, t, preset, f = 1, o = {}) => person(x, y, s, t, { preset, facing: f, flow: 0.1, closed: true, smile: 1, ...o });
/** String lights across the top of a set. */
function bulbs(y, t, on = 1, seed = 1) {
  const pts = [...Array(13)].map((_, i) => [-40 + i * 97, y + Math.sin((i / 4) * Math.PI) ** 2 * 60]);
  sheet(ribbon(pts, 4), P.hair, { z: 0.25, seed: 1270, rim: 0 });
  pts.forEach(([x, yy], i) => { if (on > 0.02) softSpot(x, yy + 22, 70, WARM(), 0.32 * on * (0.85 + 0.15 * Math.sin(t * 1.4 + i * 2 + seed))); put(circlePath(x, yy + 20, 12), mix(P.leaf[1], WARM(), 0.25 + 0.75 * on), 0.28, 1271 + i, { shadowScale: 0.4 }); });
}
/** The balance of a set: a framed picture. */
function picture(x, y, w, h, seed = 0) { put(box(x, y, w, h, 8), shade(P.earth, -0.2), 0.2, 1280 + seed); put(closedSmooth([[x + 14, y + h - 14], [x + w * 0.35, y + h * 0.4], [x + w * 0.55, y + h * 0.7], [x + w * 0.75, y + h * 0.45], [x + w - 14, y + h - 14]]), P.leaf[2], 0.22, 1290 + seed); }
/** A big wooden hourglass, turned by `rot` (radians) about its middle; run 0..1 = how much sand has fallen to the lower bulb. */
function glass(cx, cy, s, rot, run, t, o = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  const bulb = (sg) => closedSmooth([[-12, 0], [-60, sg * 60], [-128, sg * 170], [-128, sg * 290], [-90, sg * 318], [90, sg * 318], [128, sg * 290], [128, sg * 170], [60, sg * 60], [12, 0]]);
  if (o.glow) softSpot(0, 0, 460, WARM(), 0.35 * o.glow);
  for (const sg of [-1, 1]) sheet(bulb(sg), mix(P.cream, P.wall, 0.35), { z: 0.55, seed: 1300 + sg, alpha: 0.55 });
  // the sand: `local up` is wherever screen-up is, so the full bulb is always the one that was turned up
  const flipped = Math.cos(rot) < 0 ? -1 : 1, lying = Math.abs(Math.cos(rot)) < 0.5;
  for (const sg of [-1, 1]) {
    const upper = sg * flipped < 0, a = lying ? 0.5 : upper ? 1 - run : run; if (a < 0.02) continue;
    ctx.save(); ctx.clip(bulb(sg));
    const col = o.sand || mix(P.scarf, WARM(), 0.35);
    if (lying) put(box(8, sg > 0 ? 20 : -320, 130, 300, 30), col, 0.56, 1304);
    else if (upper) put(box(-140, sg > 0 ? 40 : -40 - 230 * a, 280, 230 * a, 10), col, 0.56, 1304);
    else put(closedSmooth([[-150, sg * 330], [-120, sg * (320 - 190 * a)], [0, sg * (300 - 250 * a)], [120, sg * (320 - 190 * a)], [150, sg * 330]]), col, 0.56, 1305);
    ctx.restore();
  }
  if (!lying && run < 0.98) put(ribbon([[0, flipped * -20], [Math.sin(t * 20) * 2, flipped * 260]], 9), o.sand || mix(P.scarf, WARM(), 0.35), 0.57, 1306, { rim: 0, shadowScale: 0.2 });
  for (const sg of [-1, 1]) put(box(-170, sg > 0 ? 312 : -352, 340, 40, 12), P.earth, 0.62, 1307 + sg);
  for (const sx of [-1, 1]) put(box(sx * 150 - 11, -318, 22, 636, 8), shade(P.earth, -0.12), 0.6, 1309 + sx);
  ctx.restore();
}
/** One ice crystal: six thin arms with small barbs. */
function crystal(x, y, r, rot, col, seed = 0) {
  for (let i = 0; i < 6; i++) {
    const a = rot + (i / 6) * TAU, c = Math.cos(a), s = Math.sin(a);
    sheet(ribbon([[x, y], [x + c * r * 0.5, y + s * r * 0.5], [x + c * r, y + s * r]], (u) => r * 0.07 * (1 - u * 0.7)), col, { z: 0.36, seed: 1311 + seed, rim: 0.5, shadowScale: 0.4 });
    for (const q of [0.42, 0.68]) for (const d of [-1, 1]) { const b = a + d * 0.85, l = r * (0.42 - q * 0.32); sheet(ribbon([[x + c * r * q, y + s * r * q], [x + c * r * q + Math.cos(b) * l * 0.5, y + s * r * q + Math.sin(b) * l * 0.5], [x + c * r * q + Math.cos(b) * l, y + s * r * q + Math.sin(b) * l]], r * 0.04), col, { z: 0.36, seed: 1312 + seed, rim: 0, shadowScale: 0.3 }); }
  }
}
function flowerHead(x, y, r, col, wilt = 0) {
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; put(circlePath(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62 * (1 - wilt * 0.4), r * (0.5 - wilt * 0.12)), col, 0.66, 1320 + i, { shadowScale: 0.4 }); }
  put(circlePath(x, y, r * 0.38), WARM(), 0.68, 1327, { shadowScale: 0.4 });
}
const plate = (x, y, k, burnt, t) => {
  put(closedSmooth([[x - 92, y - 16], [x + 92, y - 16], [x + 58, y + 2], [x - 58, y + 2]]), P.cream, 0.64, 1330);
  if (k <= 0.02) return;
  const c = mix(P.leaf[3], P.eye, 0.75 * burnt);
  put(closedSmooth([[x - 58 * k, y - 14], [x - 40 * k, y - 48 * k], [x, y - 62 * k], [x + 44 * k, y - 44 * k], [x + 60 * k, y - 14]]), c, 0.65, 1331);
  put(circlePath(x + 14, y - 40 * k, 15 * k), mix(P.scarf, P.eye, 0.7 * burnt), 0.66, 1332);
  for (let j = 0; j < 2; j++) { const pts = [...Array(6)].map((_, i) => [x - 20 + j * 40 + Math.sin(t * 1.4 + i + j * 2) * 10, y - 70 - i * 20]); sheet(ribbon(pts, (u) => 11 * (1 - u)), mix(P.cream, P.eye, 0.7 * burnt), { z: 0.6, seed: 1333 + j, rim: 0, shadowScale: 0.3, alpha: 0.7 * k }); }
};

// ── wave 2 helpers (2026-12-24) ──
const eo2 = (u) => 1 - (1 - clamp(u)) ** 2;
/** A cracked grey stone standing on y (the heavy thing). */
function stone(x, y, s, t) {
  const g = mix(P.earth, P.eye, 0.35);
  put(closedSmooth([[x - 86 * s, y], [x - 100 * s, y - 60 * s], [x - 50 * s, y - 132 * s], [x + 34 * s, y - 146 * s], [x + 94 * s, y - 84 * s], [x + 88 * s, y]]), g, 0.7, 2730);
  put(closedSmooth([[x - 60 * s, y - 60 * s], [x - 30 * s, y - 116 * s], [x + 30 * s, y - 122 * s], [x + 6 * s, y - 78 * s]]), shade(g, 0.12), 0.71, 2731, { shadowScale: 0.2 });
  put(ribbon([[x + 30 * s, y - 140 * s], [x + 12 * s, y - 100 * s], [x + 38 * s, y - 70 * s], [x + 20 * s, y - 30 * s]], (u) => 9 * s * (1 - u * 0.7)), P.eye, 0.72, 2732, { rim: 0, noShadow: true });
}
/** The crooked old house, standing on (0,0), about 430 wide and 520 tall. l = how loud, warm = its windows made peace. */
function crooked(x, y, s, t, l, warm = 0) {
  const d = mix(NIGHT(), P.wallDeep, 0.35 * warm), j = Math.sin(t * 9) * 3 * l;
  put(poly([[x - 180 + j, y], [x - 200, y - 300], [x + 170, y - 330], [x + 190 - j, y]]), d, 0.5, 2740); put(poly([[x - 250, y - 280], [x - 40, y - 500], [x + 220, y - 320]]), shade(d, -0.2), 0.55, 2741); put(poly([[x + 70, y - 420], [x + 74, y - 520], [x + 124, y - 516], [x + 122, y - 370]]), shade(d, -0.1), 0.45, 2742);
  const wc = mix(mix(P.scarf, WARM(), 0.25), WARM(), warm); for (const [a, b, r] of [[-130, -240, -0.06], [60, -250, 0.07], [-110, -110, 0.04]]) { softSpot(x + a + 35, y + b + 40, 90, wc, 0.35 + 0.3 * l); ctx.save(); ctx.translate(x + a + 35, y + b + 40); ctx.rotate(r); put(box(-35, -40, 70, 80, 4), wc, 0.6, 2743); put(box(-3, -40, 6, 80, 1), d, 0.61, 2744, { rim: 0, noShadow: true }); ctx.restore(); }
  put(box(x + 50, y - 130, 84, 130, 6), mix(wc, d, 0.45 * (1 - warm)), 0.6, 2745);
  if (l > 0.04) [[-300, -330, 62], [300, -380, 70], [270, -160, 48], [-290, -120, 44], [-170, -560, 50]].forEach(([a, b, r], i) => { const p = (Math.sin(t * 3 + i * 1.9) + 1) / 2; shout(x + a * (0.96 + 0.08 * p), y + b, r * s * (0.55 + 0.35 * l + 0.2 * p), 2746 + i, i % 2 ? P.scarf : P.scarfDark, clamp(l * 2.5), i); });
}
/** A round paper lantern with ribs; k = its light. */
function lanternAt(x, y, s, t, k) {
  if (k > 0.02) softSpot(x, y, 230 * s, WARM(), 0.6 * k); const c = mix(mix(P.cream, P.wall, 0.45), WARM(), 0.25 + 0.75 * clamp(k));
  put(closedSmooth([[x - 52 * s, y - 106 * s], [x + 52 * s, y - 106 * s], [x + 100 * s, y - 40 * s], [x + 100 * s, y + 40 * s], [x + 52 * s, y + 106 * s], [x - 52 * s, y + 106 * s], [x - 100 * s, y + 40 * s], [x - 100 * s, y - 40 * s]]), c, 0.7, 2750);
  for (const d of [-56, 0, 56]) put(ribbon([[x + d * 0.6 * s, y - 100 * s], [x + d * 1.2 * s, y], [x + d * 0.6 * s, y + 100 * s]], 4 * s), shade(c, -0.14), 0.71, 2751, { rim: 0, noShadow: true });
  for (const d of [-1, 1]) put(box(x - 46 * s, y + d * 108 * s - 9 * s, 92 * s, 18 * s, 5 * s), P.scarf, 0.72, 2752 + d);
}
/** Someone made only of light: a bright soft outline (k), the inside cut out so the room shows through (hollow 1 = only the line). */
let GB = null;
function ghost(fn, k, hollow = 0.8) {
  if (k <= 0.01) return; if (!GB) { GB = document.createElement('canvas'); GB.width = W; GB.height = H; }
  const main = ctx, g = GB.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  setCtx(g); try { silhouette(fn, '#FFD97F', 1, 30); silhouette(fn, '#FFE7AE', 1, 12); for (let i = 0; i < 8; i++) { g.save(); g.translate(Math.cos(i * TAU / 8) * 7, Math.sin(i * TAU / 8) * 7); silhouette(fn, '#FFF6DD', 1, 0); g.restore(); } g.globalCompositeOperation = 'destination-out'; silhouette(fn, '#000', 0.6 + 0.3 * hollow, 0); } finally { g.globalCompositeOperation = 'source-over'; setCtx(main); }
  main.save(); main.globalAlpha *= k; main.drawImage(GB, 0, 0); main.restore();
}

// ───────── the scenes ─────────
export const MIRROR_SCENES = {

  supper: {
    desc: 'A long table seen from the side: ME at the left end, F1 opposite at the right end, F2 and F3 behind the table, optional W (a waiter) arriving behind. options.set: home, restaurant or party. The table can hold plates, a pop-up STORY card, and a centrepiece. Beats: serve (food arrives), wrong_theirs / wrong_mine (a burnt plate), wave (ME raises an arm), story_open / story_fold / story_dim, phones (friends look at their phones), phones_away, count (a light dot over every head), reveal_centre (the covered thing in the middle shows).',
    slots: { me: 'left end (faces right)', f1: 'right end (faces left)', f2: 'behind, centre left', f3: 'behind, centre right', w: 'the waiter, standing behind' },
    options: { set: '"home" (default), "restaurant" or "party"', centre: '"house" (a dark little house under a cloth), "hourglass" or "cake"', plates: 'show plates (default true)' },
    beats: ['serve', 'wrong_theirs', 'wrong_mine', 'wave', 'story_open', 'story_fold', 'story_dim', 'phones', 'phones_away', 'count', 'reveal_centre', 'turn_glass', 'ease_all'],
    focus: () => [540, 940],
    points: () => ({ centre: [540, 1120], story: [420, 1060], myplate: [300, 1170], theirplate: [800, 1170] }),
    draw(t, S) {
      const set = S.opt('set', 'home'), ease = v(S, 'ease'), ph = v(S, 'phones');
      wall(t);
      if (set === 'home') { windowFrame(370, 150, 340, 440, t, { night: true }); lamp(540, 90, 0.9, t, 0.9); picture(90, 330, 170, 130, 1); picture(830, 300, 150, 170, 2); }
      else if (set === 'restaurant') { windowFrame(80, 240, 270, 420, t, { night: true }); windowFrame(730, 240, 270, 420, t, { night: true, moon: false }); bulbs(130, t, 0.9); lamp(540, 200, 0.8, t, 0.9); }
      else { bulbs(110, t, 1); for (let i = 0; i < 9; i++) { const x = 20 + i * 130, y = 260 + Math.sin((i / 8) * Math.PI) * 70; put(poly([[x - 44, y], [x + 44, y], [x, y + 84]]), [P.scarf, P.cream, P.leaf[3]][i % 3], 0.3, 1400 + i); } }
      floor(1500);
      const TY = 1210, dn = (slot) => ({ blink: S.v(slot, 'blink', 0) || (ph > 0.05 ? 0.42 * ph : undefined), tilt: -0.12 * ph + S.v(slot, 'tilt', 0) });
      const cnt = (x, y, i) => { const k = pop(S, 'count', i); if (k > 0.02) { softSpot(x, y, 60, WARM(), 0.4 * k); put(circlePath(x, y, 15 * k), WARM(), 0.8, 1412 + i); } };
      const glowph = (x, y) => { if (ph > 0.03) handset(x, y, 0.5 * clamp(ph), ph, { rot: 0.2 }); };
      who(S, t, 'w', 560, 850, 0.6, 1, { foot: TY, ease, over: () => put(closedSmooth([[520, 930], [640, 930], [660, 1240], [510, 1240]]), P.cream, 0.6, 1416) });
      who(S, t, 'f2', 420, 895, 0.52, 1, { foot: TY, ease, pose: dn('f2'), over: () => glowph(505, 985) });
      who(S, t, 'f3', 655, 895, 0.52, -1, { foot: TY, ease, pose: dn('f3'), over: () => glowph(585, 985) });
      who(S, t, 'f1', 905, 960, 0.68, -1, { foot: TY, ease, pose: dn('f1'), over: () => glowph(770, 1080) });
      const up = v(S, 'wave');
      who(S, t, 'me', 195, 960, 0.68, 1, { foot: TY, ease, light: 0.5, over: () => { if (up > 0.02) arm([215, 1040], [lerp(330, 372, up), lerp(1150, 730, up)], 0.72, coatOf(S, 'me'), { by: 20, bx: 40 }); } });
      const c = S.opt('centre', null);
      put(box(30, TY, 1020, 44, 10), P.earth, 0.62, 1420); put(closedSmooth([[60, TY + 30], [1020, TY + 30], [1000, 1360], [820, 1330], [640, 1362], [450, 1330], [260, 1362], [84, 1334]]), P.leaf[1], 0.6, 1421);
      if (S.opt('plates', true)) {
        const sv = v(S, 'serve', 1);
        [['me', 300, v(S, 'badm')], ['f2', 440, 0], ['f3', 640, 0], ['f1', 795, v(S, 'badt')]].forEach(([slot, x, bad], i) => { if (S.has(slot) && !(c && (slot === 'f2' || slot === 'f3'))) plate(x, TY, eob(clamp(sv * 4 - i)) || 0, clamp(bad), t); });
      }
      if (c === 'cake') { put(box(470, TY - 90, 150, 90, 10), P.cream, 0.66, 1430); put(box(464, TY - 100, 162, 30, 12), P.scarf, 0.67, 1431); for (let i = 0; i < 3; i++) { put(box(500 + i * 40, TY - 146, 10, 48, 3), P.leaf[3], 0.68, 1432 + i); softSpot(505 + i * 40, TY - 160, 50, WARM(), 0.6); put(closedSmooth([[505 + i * 40, TY - 176 + Math.sin(t * 9 + i) * 2], [512 + i * 40, TY - 156], [498 + i * 40, TY - 156]]), WARM(), 0.7, 1436 + i); } }
      if (c === 'hourglass') { const r = v(S, 'flip'); glass(540, TY - 128, 0.36, Math.PI * r, r > 0.02 ? clamp(v(S, 'run')) : 1, t, { glow: 0.4 }); }
      if (c === 'house') {
        const k = clamp(v(S, 'centre')), x = 540, y = TY;
        if (k > 0.02) softSpot(x, y - 90, 260, WARM(), 0.4 * k);
        put(box(x - 74, y - 120, 148, 120, 4), shade(P.wallDeep, -0.3), 0.64, 1440); put(poly([[x - 98, y - 112], [x, y - 206], [x + 98, y - 112]]), shade(P.wallDeep, -0.42), 0.65, 1441);
        for (const dx of [-36, 36]) put(box(x + dx - 18, y - 92, 36, 40, 3), mix(NIGHT(), WARM(), k), 0.66, 1442 + dx);
        put(box(x - 15, y - 48, 30, 48, 3), mix(NIGHT(), P.scarf, 0.4), 0.66, 1443);
        const lift = eio(k) * 190; if (k < 0.97) sheet(closedSmooth([[x - 138, y + 4 - lift], [x - 116, y - 150 - lift], [x, y - 236 - lift], [x + 116, y - 150 - lift], [x + 138, y + 4 - lift], [x + 60, y - 14 - lift], [x, y + 6 - lift], [x - 70, y - 12 - lift]]), P.cream, { z: 0.72, seed: 1445, alpha: k > 0.03 ? 1 - k : undefined });
      }
      const st = v(S, 'story'); if (st > 0.02) story(430, TY - 12, 0.92, st, v(S, 'sdim'), t);
      cnt(235, 690, 0); cnt(445, 690, 1); cnt(640, 690, 2); cnt(840, 690, 3);
      if (ease > 0.05) dust(t, { n: 16, alpha: 0.5 * ease });
    }
  },

  keep: {
    desc: 'ME close, holding their STORY (a small glowing pop-up card) in both hands. story_fold folds it down to a square; tuck_story slides it inside the coat; story_open opens it again. options.crowd: faded people behind who face away.',
    slots: { me: 'the one with the story (faces right)' },
    options: { crowd: 'people behind, 0-4 (default 0)' },
    beats: ['story_open', 'story_fold', 'story_dim', 'tuck_story'],
    focus: () => [540, 900],
    points: () => ({ story: [700, 1120], chest: [520, 1040] }),
    draw(t, S) {
      const st = v(S, 'story', 1), tk = eio(clamp(v(S, 'tuck'))), n = S.opt('crowd', 0);
      wall(t); softSpot(500, 820, 620, P.cream, 0.18);
      if (!n) { windowFrame(700, 230, 280, 420, t, {}); }
      [[110, 960, 0.46, -1], [900, 930, 0.48, 1], [985, 1010, 0.42, 1], [30, 1020, 0.42, -1]].slice(0, n).forEach(([x, y, s, f], i) => person(x, y, s, t, { preset: ['man', 'woman', 'figure', 'figure'][i], facing: f, muted: 0.45, blush: 0, phase: i * 1.4, flow: 0.2 }));
      floor(1540);
      const hx = lerp(730, 520, tk), hy = lerp(1130, 1110, tk), sc = lerp(1, 0.55, tk);
      who(S, t, 'me', 430, 960, 0.98, 1, { foot: 1700, light: 0 + 0.5 * tk });
      if (tk < 0.97) { if (tk > 0.02) { ctx.save(); ctx.globalAlpha = 1 - tk * tk; } story(hx, hy, 1.05 * sc, st, v(S, 'sdim'), t); if (tk > 0.02) ctx.restore(); }
      const c = coatOf(S, 'me'); arm([420, 1090], [hx - 40 * sc, hy + 14], 0.95, c, { by: 90 }); arm([520, 1140], [hx + 50 * sc, hy + 24], 0.9, shade(c, -0.06), { by: 90 });
    }
  },

  ride: {
    desc: 'A ride. options.kind "bus": ME sits at a big bus window while the town slides past and the day turns from morning to dusk (day_passes), the folded STORY glowing in their lap. options.kind "car": a small paper car on a rainy night road, OTHER driving, ME in the back seat, nobody talking; rain_stops clears the sky.',
    slots: { me: 'the passenger (faces right)', other: 'the driver (car only, faces right)' },
    options: { kind: '"bus" (default) or "car"', dry: 'car: true starts after the rain' },
    beats: ['day_passes', 'rain_stops', 'story_open'],
    focus: () => [540, 900],
    points: () => ({ story: [640, 1080], me: [380, 860], driver: [740, 860] }),
    draw(t, S) {
      const car = S.opt('kind', 'bus') === 'car';
      if (!car) {
        const d = clamp(v(S, 'day'));
        wall(t, { color: P.wall });
        const sky = mix(mix(P.cream, P.wall, 0.3), shade(P.wallDeep, -0.1), d);
        ctx.save(); ctx.clip(box(90, 270, 900, 620, 60)); ctx.fillStyle = sky; ctx.fillRect(80, 260, 920, 640);
        const sx = lerp(200, 880, d), sy = 700 - Math.sin(Math.PI * (0.2 + d * 0.75)) * 330; softSpot(sx, sy, 220, WARM(), 0.5); put(circlePath(sx, sy, 56), WARM(), 0.12, 1600);
        for (let i = 0; i < 12; i++) { const w = 120 + rnd(i) * 80, h = 170 + rnd(i * 3) * 240, x = ((i * 190 - t * 70) % 2280 + 2280) % 2280 - 300; put(box(x, 900 - h, w, h + 20, 4), i % 2 ? P.leaf[1] : P.leaf[2], 0.2, 1601 + i); for (let q = 0; q < 4; q++) put(box(x + 22 + (q % 2) * 50, 930 - h + Math.floor(q / 2) * 70, 26, 36, 3), mix(P.leaf[0], WARM(), 0.2 + 0.8 * d * (rnd(i * 9 + q) > 0.35 ? 1 : 0)), 0.22, 1615 + q, { shadowScale: 0.2 }); }
        ctx.restore();
        const fr = new Path2D(); fr.roundRect(66, 246, 948, 668, 78); fr.moveTo(154, 280); fr.quadraticCurveTo(100, 280, 100, 334); fr.lineTo(100, 826); fr.quadraticCurveTo(100, 880, 154, 880); fr.lineTo(926, 880); fr.quadraticCurveTo(980, 880, 980, 826); fr.lineTo(980, 334); fr.quadraticCurveTo(980, 280, 926, 280); fr.closePath(); sheet(fr, shade(P.wallDeep, -0.15), { z: 0.4, seed: 1620 });
        put(box(-40, 150, 1200, 24, 10), P.earth, 0.5, 1621); for (const x of [210, 520, 860]) { const sw = Math.sin(t * 1.8 + x) * 8; put(ribbon([[x, 170], [x + sw, 240]], 12), P.coat, 0.5, 1622); const r = new Path2D(); r.arc(x + sw, 274, 36, 0, TAU); r.arc(x + sw, 274, 24, 0, TAU, true); sheet(r, P.cream, { z: 0.52, seed: 1623 }); }
        floor(1450);
        put(box(180, 900, 96, 520, 36), P.leaf[0], 0.5, 1625); put(box(180, 1240, 480, 90, 30), P.leaf[0], 0.52, 1626);
        put(box(930, -40, 22, 1500, 8), P.earth, 0.75, 1627);
        sit(S, t, 'me', 400, 1250 + Math.sin(t * 5) * 1.5, 0.86, 1, { torso: 330, light: 0, whole: true });   // whole: MW03 was rendered this way
        story(610, 1150, 0.8, v(S, 'story', 0.16), v(S, 'sdim'), t); arm([430, 1060], [566, 1140], 0.8, coatOf(S, 'me'), { by: 80 });
        return;
      }
      const clear = S.opt('dry', false) ? 1 : clamp(v(S, 'clear')), b = Math.sin(t * 6) * 2;
      wall(t); if (clear > 0.02) { softSpot(800, 380, 420, WARM(), 0.5 * clear); ctx.save(); ctx.globalAlpha = clear; disc(800, 380, 84); ctx.restore(); }
      foliageBand(820, { color: mix(P.leaf[2], P.wall, 0.4), seed: 31, r: 110, shift: -t * 26, z: 0.2, amp: 50 }); foliageBand(1010, { color: P.leaf[1], seed: 33, r: 120, shift: -t * 60, z: 0.3, amp: 40 });
      { const x = ((1500 - t * 210) % 1500 + 1500) % 1500 - 180; streetLamp(x, 1300, 470, t, 1 - 0.6 * clear); }
      if (clear < 0.98) for (const [x, y, s, sd] of [[250, 330, 1.15, 0], [620, 250, 1.4, 3], [930, 350, 1.0, 5]]) moodCloud(x - 300 * clear, y - 420 * clear, s, t, { heavy: 0.9, seed: sd });
      put(box(-60, 1290, 1200, 700, 4), shade(P.wallDeep, -0.3), 0.3, 1630); for (let i = 0; i < 6; i++) put(box(((i * 260 - t * 240) % 1560 + 1560) % 1560 - 200, 1385, 130, 14, 6), P.cream, 0.32, 1631 + i, { alpha: 0.7 });
      ctx.save(); ctx.translate(0, b);
      put(closedSmooth([[150, 1000], [210, 700], [330, 600], [760, 600], [900, 720], [960, 990], [900, 1040], [180, 1040]]), P.leaf[2], 0.5, 1640);
      const win = (x0, x1, a, c) => closedSmooth([[x0 + a, 660], [x1 - c, 660], [x1, 1000], [x0, 1000]]);
      const glassP = poly([[236, 1010], [262, 740], [330, 654], [754, 654], [836, 740], [890, 1010]]);
      ctx.save(); ctx.clip(glassP); ctx.fillStyle = mix(NIGHT(), mix(P.cream, WARM(), 0.4), 0.12 + 0.6 * clear); ctx.fillRect(200, 600, 740, 440); softSpot(560, 720, 340, WARM(), 0.22 + 0.3 * clear);
      who(S, t, 'me', 380, 960, 0.56, 1, { foot: 1200, cloud: false, light: 0.3 }); who(S, t, 'other', 730, 955, 0.56, 1, { foot: 1200, cloud: false });
      ctx.restore();
      put(box(548, 640, 26, 380, 6), P.leaf[2], 0.55, 1642);
      put(closedSmooth([[36, 1040], [120, 990], [500, 985], [900, 985], [1030, 1050], [1050, 1180], [1010, 1250], [70, 1250], [30, 1160]]), P.scarf, 0.6, 1643); put(box(56, 1180, 972, 34, 14), P.scarfDark, 0.61, 1644); put(box(470, 1070, 62, 16, 8), P.cream, 0.62, 1645); put(box(840, 1070, 62, 16, 8), P.cream, 0.62, 1646);
      softSpot(1040, 1110, 230, WARM(), 0.5 * (1 - 0.6 * clear)); put(circlePath(1016, 1104, 28), WARM(), 0.63, 1647);
      for (const x of [260, 830]) { put(circlePath(x, 1262, 96), P.coat, 0.66, 1648); put(circlePath(x, 1262, 42), P.cream, 0.68, 1649); put(ribbon([[x + Math.cos(t * 5) * 34, 1262 + Math.sin(t * 5) * 34], [x - Math.cos(t * 5) * 34, 1262 - Math.sin(t * 5) * 34]], 10), P.earth, 0.69, 1650, { rim: 0 }); }
      ctx.restore();
      if (clear < 0.95) rainField(0, W, 300, 1420, t, 0.9 * (1 - clear));
    }
  },

  talkover: {
    desc: 'Being talked over. SP stands in the middle and says something small and bright (a little bubble with a light in it); L and R on both sides talk above them: talk_over brings two big bubbles in that cover the small one. hush: the big bubbles draw back and the small one grows (someone said: let her finish). options.hand "l": L raises a hand while hushing.',
    slots: { sp: 'the one who is talking (centre; a child or an adult)', l: 'left, faces right', r: 'right, faces left' },
    options: { hand: '"l" = the left person raises a hand on hush' },
    beats: ['talk_over', 'hush', 'speak'],
    focus: () => [540, 880],
    points: () => ({ bubble: [560, 520], speaker: [540, 900] }),
    draw(t, S) {
      const ov = eio(clamp(v(S, 'over'))) * (1 - eio(clamp(v(S, 'hush')))), hs = eio(clamp(v(S, 'hush'))), sp = eob(clamp(v(S, 'speak', 1)));
      wall(t); softSpot(540, 860, 520, P.cream, 0.2); lamp(540, 60, 0.8, t, 0.9); floor(1470);
      const child = ['child', 'boy'].includes(S.look('sp').preset);
      if (child) kid(S, t, 'sp', 530, 1500, 0.6, 1, { light: 0.4 * sp }); else who(S, t, 'sp', 520, 1000, 0.7, 1, { foot: 1700, light: 0.4 * sp });
      who(S, t, 'l', 175, 940, 0.76, 1, { foot: 1700, over: () => { if (S.opt('hand') === 'l' && hs > 0.02) arm([205, 1040], [lerp(300, 372, hs), lerp(1180, 850, hs)], 0.78, coatOf(S, 'l'), { by: 30, bx: 30 }); } });
      who(S, t, 'r', 905, 940, 0.76, -1, { foot: 1700 });
      const by = child ? 620 : 545; say(560, by - 30 * hs, (0.78 + 0.45 * hs) * sp, 1, P.cream, { t, star: (1 - 0.65 * ov) * 1.1, z: 0.62 });
      if (ov > 0.02) { say(lerp(-260, 350, ov), by - 150 + Math.sin(t * 1.4) * 6, 1.9, 1, mix(P.leaf[0], P.wallDeep, 0.3), { ink: P.leaf[3], seed: 1660, z: 0.8 }); say(lerp(1340, 672, ov), by - 8 + Math.cos(t * 1.2) * 6, 1.5, -1, P.leaf[1], { ink: P.leaf[3], seed: 1665, z: 0.82 }); }
    }
  },

  shield: {
    desc: 'ME on the left holds a round felt shield. Paper darts keep falling from the dark above. By default the shield covers OTHER on the right and the darts reach ME (they stick to her coat, darts_stick). shield_up raises it over the friend; shield_both makes it wide enough to cover both. Optional F2 and F3 stand behind OTHER.',
    slots: { me: 'the one with the shield (left, faces right)', other: 'the friend under the shield (right)', f2: 'optional, far right behind', f3: 'optional, far left behind' },
    options: {},
    beats: ['shield_up', 'shield_both', 'darts_stick', 'darts_stop'],
    focus: () => [540, 880],
    points: () => ({ shield: [740, 560], chest: [340, 1080] }),
    draw(t, S) {
      const up = eio(clamp(v(S, 'sup', 0))), both = eio(clamp(v(S, 'both'))), stk = v(S, 'stick'), stop = clamp(v(S, 'stop'));
      wall(t); softSpot(560, 900, 560, P.cream, 0.16 + 0.2 * both);
      { const g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.globalAlpha *= 1 - both; ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, 960); ctx.restore(); }
      floor(1480);
      who(S, t, 'f3', 90, 1010, 0.5, 1, { foot: 1700 }); who(S, t, 'f2', 985, 1000, 0.52, -1, { foot: 1700 });
      const cx = lerp(lerp(560, 760, up), 540, both), cy = lerp(lerp(900, 585, up), 530, both), rx = lerp(lerp(150, 225, up), 470, both), ry = rx * lerp(0.95, 0.42, Math.max(up * 0.62, both));
      // darts
      const col = mix(P.cream, P.wallDeep, 0.3);
      for (let i = 0; i < 13; i++) {
        const sp = 0.42 + rnd(i * 2.2) * 0.25, u = (t * sp + rnd(i * 6.1)) % 1, x = 60 + rnd(i * 3.7) * 960, land = Math.abs(x - cx) < rx * 0.95 && up + both > 0.3 ? cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) - 30 : 1180, y = -80 + u * 1700;
        if (y > land || stop > 0.95) continue;
        ctx.save(); ctx.translate(x, y); ctx.rotate(0.1); put(poly([[0, 34], [-15, -26], [0, -14], [15, -26]]), col, 0.6, 1670 + i, { alpha: 0.95 * (1 - stop) }); ctx.restore();
      }
      who(S, t, 'other', 780, 1000, 0.76, -1, { foot: 1700 });
      who(S, t, 'me', 320, 1000, 0.8, 1, { foot: 1700, light: 0.6, over: () => {
        [[230, 1130, -0.5], [330, 1230, 0.3], [250, 1300, -0.2]].forEach(([x, y, r], i) => { const k = eob(clamp(stk - i)) * (1 - both * 0.98); if (k > 0.03) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(k, k); put(poly([[0, 42], [-19, -34], [0, -18], [19, -34]]), col, 0.8, 1690 + i); ctx.restore(); } });
      } });
      arm([360, 1100], [lerp(cx - rx * 0.55, 565, both), cy + ry * 0.55], 0.82, coatOf(S, 'me'), { by: lerp(-10, 60, both), bx: lerp(30, 95, both) });
      const ell = (kx, ky) => closedSmooth([...Array(28)].map((_, i) => { const a = (i / 28) * TAU; return [cx + Math.cos(a) * rx * kx, cy + Math.sin(a) * ry * ky]; }));
      if (both > 0.02) softSpot(cx, cy + 120, 560, WARM(), 0.4 * both);
      put(ell(1, 1), P.scarfDark, 0.8, 1700); put(ell(0.88, 0.86), P.scarf, 0.82, 1701); put(ell(0.5, 0.48), mix(P.scarf, P.cream, 0.18), 0.83, 1702); heart(cx, cy, 34 + 14 * both, { color: P.cream, z: 0.86 });
    }
  },

  facade: {
    desc: 'Night, the outside of an apartment house. ME sits up in one big lit window; other windows go dark one by one (others_dark). phone_glow: the phone on the sill lights up. lights_out: her lamp goes off and she sleeps. windows_lit: every window lights, each with someone waiting up (belonging).',
    slots: { me: 'the one awake in the lit window' },
    options: {},
    beats: ['others_dark', 'phone_glow', 'lights_out', 'windows_lit'],
    focus: () => [540, 900],
    points: () => ({ window: [540, 890], phone: [690, 1090], moon: [850, 190] }),
    draw(t, S) {
      const dk = v(S, 'dark'), lit = v(S, 'lit'), out = v(S, 'out'), pg = v(S, 'glowp');
      wall(t); disc(850, 190, 74); for (let i = 0; i < 16; i++) { ctx.fillStyle = 'rgba(255,244,232,0.7)'; ctx.beginPath(); ctx.arc(rnd(i * 3.3) * W, rnd(i * 5.1) * 300, 2 + rnd(i) * 2, 0, TAU); ctx.fill(); }
      put(box(70, 330, 940, 1700, 10), P.wallDeep, 0.3, 1340); put(box(40, 296, 1000, 54, 10), shade(P.wallDeep, -0.18), 0.35, 1341);
      const small = [[130, 430], [330, 430], [570, 430], [770, 430], [130, 690], [820, 690], [130, 970], [820, 970], [130, 1240], [330, 1240], [570, 1240], [770, 1240]];
      small.forEach(([x, y], i) => {
        const base = 1 - clamp(dk * 1.5 - (i * 5 % 12) / 24), on = Math.max(base * (i % 3 ? 1 : 0), clamp(lit * 1.6 - (i * 7 % 12) / 20));
        const w = 130, h = 170;
        put(box(x, y, w, h, 8), shade(P.wallDeep, -0.22), 0.34, 1342 + i);
        put(box(x + 10, y + 10, w - 20, h - 20, 5), mix(NIGHT(), WARM(), 0.85 * on), 0.35, 1360 + i, { rim: 0.6 });
        if (on > 0.05) softSpot(x + w / 2, y + h / 2, 150, WARM(), 0.28 * on);
        const wb = clamp(lit * 1.6 - (i * 7 % 12) / 20 - 0.3); if (wb > 0.05) { ctx.save(); ctx.clip(box(x + 10, y + 10, w - 20, h - 20, 5)); bust(x + w / 2, y + 90 + (1 - wb) * 60, 0.72, P.coat, { alpha: 0.9 }); ctx.restore(); }
        put(box(x - 8, y + h, w + 16, 14, 4), P.earth, 0.4, 1380 + i);
      });
      const on = 1 - out;
      softSpot(540, 880, 520, WARM(), 0.3 * on);
      put(box(318, 670, 444, 510, 16), shade(P.wallDeep, -0.28), 0.42, 1395);
      ctx.save(); ctx.clip(box(340, 692, 400, 466, 10));
      ctx.fillStyle = mix(shade(P.wallDeep, -0.3), mix(P.wallLight, WARM(), 0.5), 0.25 + 0.75 * on); ctx.fillRect(330, 680, 420, 490);
      softSpot(430, 770, 300, WARM(), 0.5 * on);
      who(S, t, 'me', 510, 1010, 0.56, 1, { light: 0.4 });
      if (out > 0.02) { ctx.fillStyle = shade(P.wallDeep, -0.4); ctx.globalAlpha = 0.4 * out; ctx.fillRect(330, 680, 420, 490); ctx.globalAlpha = 1; }
      ctx.restore();
      put(closedSmooth([[334, 684], [404, 684], [386, 900], [402, 1166], [334, 1166]]), P.leaf[1], 0.5, 1396); put(closedSmooth([[746, 684], [690, 684], [704, 900], [688, 1000], [746, 1060]]), P.leaf[1], 0.5, 1397);
      put(box(296, 1160, 488, 30, 8), P.earth, 0.55, 1398);
      handset(690, 1108, 0.62, pg, { rot: 0.12 });
    }
  },

  bed: {
    desc: 'ME lying awake in bed at night, face up, the moon in the window. options.phone: a phone held above the face; phone_glow lights it (someone is home safe). options.above "photos": photos of a night out float over the bed; gap_show leaves an empty shape of her in each. options.above "answers": small bubbles float over the bed; best_answer lights the right one.',
    slots: { me: 'lying in bed (head left)' },
    options: { phone: 'true = she holds a phone', above: '"photos" or "answers"', people: 'three presets in the photos' },
    beats: ['phone_glow', 'gap_show', 'answers', 'best_answer'],
    focus: () => [540, 960],
    points: () => ({ face: [330, 1040], phone: [520, 850], above: [540, 620] }),
    draw(t, S) {
      const pg = v(S, 'glowp'), ab = S.opt('above', null);
      wall(t); if (ab !== 'photos') windowFrame(600, 200, 340, 480, t, { night: true });
      ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 0.28; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.globalAlpha = 1;
      floor(1440);
      put(box(30, 860, 54, 560, 14), P.earth, 0.4, 1450); put(box(60, 1230, 990, 90, 20), shade(P.earth, -0.1), 0.45, 1451); put(box(76, 1160, 960, 96, 30), P.cream, 0.46, 1452);
      for (const x of [110, 980]) put(box(x, 1310, 30, 110, 6), shade(P.earth, -0.2), 0.42, 1453);
      put(closedSmooth([[96, 1120], [140, 1072], [330, 1064], [424, 1100], [430, 1160], [330, 1190], [120, 1186]]), mix(P.cream, P.wallLight, 0.25), 0.5, 1454);
      ctx.save(); ctx.translate(400, 1130 + Math.sin(t * 1.5) * 2); ctx.rotate(-Math.PI / 2); ctx.translate(0, 0);
      person(0, 0, 0.7, t, { ...anon(S.look('me')), ...S.pose('me'), scarf: false, collar: true, flow: 0, facing: 1 });
      ctx.restore();
      put(closedSmooth([[452, 1068], [620, 1016 + Math.sin(t * 1.5) * 5], [820, 1050], [1030, 1086], [1056, 1290], [760, 1330], [470, 1300], [440, 1180]]), P.leaf[1], 0.62, 1455);
      put(closedSmooth([[446, 1066], [520, 1030], [560, 1050], [540, 1180], [560, 1300], [474, 1304], [438, 1180]]), P.leaf[2], 0.64, 1456);
      if (S.opt('phone', false)) { arm([540, 1090], [505, 890], 0.7, coatOf(S, 'me'), { by: 0, bx: 46 }); softSpot(330, 980, 260, WARM(), 0.4 * pg); handset(480, 846, 0.9, 0.06 + pg, { rot: -0.5, draw: (s) => { if (pg > 0.2) heart(0, 0, 20 * s * clamp(pg) * (1 + 0.08 * Math.sin(t * 5)), { color: P.scarf, z: 0.75 }); } }); }
      if (ab === 'photos') {
        const g = v(S, 'gap'), ps = S.opt('people', ['girl', 'man', 'woman']);
        [[210, 440, -0.12, 1], [560, 330, 0.05, 1.08], [890, 480, 0.13, 1], [560, 730, -0.05, 0.86]].forEach(([x, y, r, s], i) => photoCard(x, y + Math.sin(t * 0.9 + i * 1.7) * 10, s, r, t, () => {
          mini(-68, 50, 0.23, t, ps[i % 3], 1); mini(70, 50, 0.23, t, ps[(i + 1) % 3], -1);
          if (g > 0.02) { ctx.save(); ctx.globalAlpha = g; bust(0, 26, 0.95, mix(P.cream, P.wall, 0.15), { z: 0.05 }); ctx.restore(); }
        }, { pin: false }));
      }
      if (ab === 'answers') {
        const n = v(S, 'answers'), b = v(S, 'best');
        [[150, 640], [300, 480], [130, 380], [330, 260], [500, 380], [480, 580], [720, 760], [900, 640], [930, 820], [660, 560]].forEach(([x, y], i) => { const k = eob(clamp(n * 11 - i)), hit = i === 5; if (k > 0.02) say(x, y + Math.sin(t + i * 2) * 8, (hit ? lerp(0.5, 0.86, b) : lerp(0.5, 0.42, b)) * k, i % 2 ? 1 : -1, hit ? mix(mix(P.cream, P.wall, 0.4), WARM(), b) : mix(P.cream, P.wall, 0.4 + 0.25 * b), { seed: 1460 + i, t, star: hit && b > 0.3 ? b : 0 }); });
      }
    }
  },

  frontdoor: {
    desc: 'The outside of a home at night: OTHER stands before their own front door with a key. unlock swings it open and warm light spills out over them (they got home safe). Optional text_sent: the phone in their hand lights.',
    slots: { other: 'the one coming home (faces the door, right)' },
    options: { rain: 'rain 0-1 (default 0.4)' },
    beats: ['unlock', 'text_sent'],
    focus: () => [560, 920],
    points: () => ({ door: [770, 900], phone: [520, 1040] }),
    draw(t, S) {
      const k = clamp(v(S, 'unlock')), tx = v(S, 'sent2'), rain = S.opt('rain', 0.4);
      wall(t); for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) if (rnd(r * 7 + c) > 0.6) put(box(60 + c * 180 + (r % 2) * 80, 200 + r * 130, 110, 44, 8), mix(P.wall, P.wallDeep, 0.35), 0.1, 1470 + r, { shadowScale: 0.3, alpha: 0.8 });
      put(box(570, 380, 410, 1010, 12), shade(P.wallDeep, -0.1), 0.25, 1480);
      ctx.save(); ctx.clip(box(610, 420, 330, 970, 6)); ctx.fillStyle = mix(NIGHT(), mix(P.wallLight, WARM(), 0.75), 0.3 + 0.7 * k); ctx.fillRect(600, 400, 360, 1000); softSpot(780, 860, 420, WARM(), 0.7 * k); put(box(700, 1010, 160, 24, 5), P.earth, 0.3, 1481); plant(780, 1010, 0.7, t); ctx.restore();
      if (k > 0.02) { softSpot(690, 1000, 640, WARM(), 0.4 * k); }
      const fx = lerp(610, 890, eio(k)), sk = eio(k) * 46;
      put(poly([[fx, 420 - sk], [940, 420], [940, 1390], [fx, 1390 + sk]]), P.leaf[1], 0.5, 1482);
      if (k < 0.6) { put(poly([[lerp(fx, 940, 0.16), 480], [lerp(fx, 940, 0.84), 480], [lerp(fx, 940, 0.84), 820], [lerp(fx, 940, 0.16), 820]]), shade(P.leaf[1], -0.12), 0.52, 1483); put(poly([[lerp(fx, 940, 0.16), 930], [lerp(fx, 940, 0.84), 930], [lerp(fx, 940, 0.84), 1320], [lerp(fx, 940, 0.16), 1320]]), shade(P.leaf[1], -0.12), 0.52, 1484); }
      put(circlePath(lerp(fx, 940, 0.12), 900, 14), P.earth, 0.56, 1485);
      put(closedSmooth([[540, 330], [1010, 330], [970, 400], [580, 400]]), P.leaf[0], 0.6, 1486);
      floor(1390); put(box(590, 1376, 370, 34, 8), P.earth, 0.5, 1487);
      if (rain) rainField(0, 540, 0, 1420, t, rain);
      who(S, t, 'other', 330, 1010, 0.8, 1, { foot: 1500, light: 0.3 + 0.5 * k, over: () => { arm([360, 1110], [lerp(560, 480, k), lerp(940, 1080, k)], 0.8, coatOf(S, 'other')); if (tx > 0.02) handset(500, 1030, 0.6 * clamp(tx), tx, { rot: 0.2 }); else put(ribbon([[lerp(560, 480, k), lerp(930, 1070, k)], [lerp(604, 524, k), lerp(918, 1058, k)]], 12), WARM(), 0.7, 1488); } });
    }
  },

  stairs: {
    desc: 'A staircase at night, seen from the side, going down to a lit door at the bottom left where two grown-up shadows argue (noise). ME sits on a stair looking down; OTHER sits two steps above (cast them child/boy as children, or adults as the grown siblings). house_warm: the door below turns warm and quiet.',
    slots: { me: 'on the lower stair (faces left, down the stairs)', other: 'on the higher stair, the sibling' },
    options: { quiet: 'true = no argument below (the grown-up version)' },
    beats: ['noise', 'hush', 'house_warm', 'thread_draw'],
    focus: () => [560, 900],
    points: () => ({ door: [110, 1130], sibling: [780, 700], me: [520, 900] }),
    draw(t, S) {
      const warm = v(S, 'hwarm'), nz = S.opt('quiet', false) ? 0 : clamp(v(S, 'noise', 0.55)) * (1 - warm);
      wall(t); picture(130, 300, 180, 150, 3); picture(400, 200, 150, 190, 4); picture(660, 120, 140, 130, 5);
      if (warm > 0.02) softSpot(420, 760, 620, WARM(), 0.25 * warm);
      // the door at the bottom
      put(box(14, 820, 200, 600, 8), shade(P.wallDeep, -0.15), 0.22, 1500);
      const lit = mix(mix(P.scarf, WARM(), 0.35), WARM(), warm);
      ctx.save(); ctx.clip(box(36, 844, 156, 576, 4)); ctx.fillStyle = lit; ctx.fillRect(30, 840, 170, 590);
      if (!S.opt('quiet', false) && warm < 0.9) { const j = Math.sin(t * 5) * 8 * nz; ctx.globalAlpha = 0.85 * (1 - warm); bust(76 + j, 1010, 0.95, NIGHT(), { z: 0.1 }); bust(156 - j, 1040, 0.85, NIGHT(), { z: 0.1 }); ctx.globalAlpha = 1; }
      ctx.restore();
      softSpot(200, 1130, 420, lit, 0.35 + 0.15 * Math.sin(t * 6) * nz);
      if (nz > 0.03) [[262, 900, 40], [330, 760, 30], [235, 700, 26]].forEach(([x, y, r], i) => { const p = (Math.sin(t * 2.4 + i * 1.8) + 1) / 2; shout(x + p * 16, y - p * 20, r * (0.7 + p * 0.5) * (0.6 + nz), 1510 + i, mix(P.scarf, P.wallDeep, 0.25), clamp(nz * 1.6) * (0.55 + 0.4 * p), t * 0.2 + i); });
      // the stairs: tread k spans x 250+150k .. 400+150k at y 1370-118k
      const X = (k) => 250 + 150 * k, Y = (k) => 1370 - 118 * k;
      // banister behind the children
      for (let k = 0; k < 7; k++) put(box(X(k) + 66, Y(k) - 330, 14, 330, 4), shade(P.earth, -0.25), 0.36, 1516 + k);
      put(ribbon([[X(0) + 20, Y(0) - 300], [X(6) + 120, Y(6) - 360]], 26), P.earth, 0.38, 1524);
      const st = new Path2D(); st.moveTo(X(0), 2000); for (let k = 0; k < 7; k++) { st.lineTo(X(k), Y(k)); st.lineTo(X(k + 1), Y(k)); } st.lineTo(1400, Y(6)); st.lineTo(1400, 2000); st.closePath();
      put(st, shade(P.wallDeep, -0.12), 0.42, 1525);
      for (let k = 0; k < 7; k++) put(box(X(k) - 14, Y(k), 166, 22, 6), P.earth, 0.46, 1526 + k);
      floor(1420);
      const young = (sl) => ['child', 'boy'].includes(S.look(sl).preset), sz = (sl) => (young(sl) ? 0.5 : 0.62), th = v(S, 'thread');
      const A = [600, Y(2)], B = [900, Y(4)];
      sit(S, t, 'other', B[0], B[1], sz('other'), -1, { torso: young('other') ? 270 : 330, light: 0.35 });
      sit(S, t, 'me', A[0], A[1], sz('me'), -1, { torso: young('me') ? 270 : 330, light: 0.35 });
      if (th > 0.01) thread([A[0] - 20, A[1] - 150], [B[0] - 20, B[1] - 150], t, { sag: 40, progress: th, glow: 0.6, w: 6 });
    }
  },

  tworooms: {
    desc: 'A dollhouse cut open at night: two small bedrooms side by side under one roof and a dark hall below. ME (child) on the left turns the TV up (tv_up); OTHER (child) on the right sits with an ear to the door, listening (listen). footsteps: paper footprints walk along the hall.',
    slots: { me: 'left room, the one with the TV', other: 'right room, the one who listens' },
    options: {},
    beats: ['footsteps', 'tv_up', 'listen'],
    focus: () => [540, 860],
    points: () => ({ left: [300, 880], right: [780, 880], hall: [540, 1270] }),
    draw(t, S) {
      const fs = v(S, 'steps'), tv = v(S, 'tv', 0.15), ls = v(S, 'listen');
      wall(t); disc(890, 180, 66);
      put(poly([[20, 520], [540, 210], [1060, 520]]), shade(P.wallDeep, -0.3), 0.4, 1540); put(box(50, 510, 980, 880, 8), P.wallDeep, 0.38, 1541);
      const room = (x, w, k) => { put(box(x, 560, w, 590, 8), mix(P.wall, P.wallDeep, 0.35), 0.42, 1542 + k); softSpot(x + w / 2, 860, 300, k ? P.cream : WARM(), 0.12); };
      room(84, 440, 0); room(556, 440, 1);
      put(box(84, 1180, 912, 180, 8), NIGHT(), 0.42, 1545);
      // left: bunk, window, TV
      put(box(112, 600, 120, 150, 6), NIGHT(), 0.45, 1546); put(circlePath(188, 646, 18), P.cream, 0.46, 1547);
      softSpot(420, 1030, 300 * (0.5 + tv), WARM(), 0.45 * tv * (0.85 + 0.15 * Math.sin(t * 11)));
      put(box(376, 950, 130, 110, 12), P.coat, 0.6, 1548); put(box(390, 964, 102, 80, 10), mix(P.leaf[2], WARM(), clamp(tv) * (0.75 + 0.25 * Math.sin(t * 9))), 0.61, 1549); put(box(396, 1060, 90, 90, 6), P.earth, 0.58, 1550);
      for (let i = 0; i < 3; i++) if (tv > 0.3) put(ribbon([...Array(7)].map((_, j) => { const a = Math.PI * (0.95 + j * 0.085), r = 74 + i * 34 + Math.sin(t * 6 + i) * 4; return [390 + Math.cos(a) * r, 950 + Math.sin(a) * r]; }), 8), P.cream, 0.62, 1551 + i, { alpha: clamp(tv - 0.3) * (0.9 - i * 0.22), rim: 0 });
      kid(S, t, 'me', 240, 1150, 0.42, 1, {});
      // right: a door on the left wall, bed
      put(box(850, 1020, 140, 130, 14), P.leaf[1], 0.5, 1556); put(box(836, 1000, 60, 44, 14), P.cream, 0.52, 1557);
      put(box(576, 740, 116, 410, 6), P.leaf[0], 0.5, 1558); put(circlePath(672, 950, 9), P.earth, 0.52, 1559);
      put(box(576, 1140, 116, 10, 2), mix(P.scarf, WARM(), 0.4), 0.53, 1560); softSpot(634, 1140, 120, WARM(), 0.4);
      kid(S, t, 'other', lerp(800, 762, ls), 1150, 0.42, -1, { pose: { tilt: 0.18 * ls } });
      if (ls > 0.05) for (let i = 0; i < 2; i++) put(ribbon([...Array(6)].map((_, j) => { const a = Math.PI * (0.8 + j * 0.08), r = 90 + i * 26; return [742 + Math.cos(a) * r, 880 + Math.sin(a) * r]; }), 6), P.cream, 0.55, 1562 + i, { alpha: 0.7 * ls, rim: 0 });
      for (let i = 0; i < 9; i++) { const k = clamp(fs * 9 - i); if (k > 0.02) { const x = 960 - i * 104, y = 1262 + (i % 2) * 44; put(closedSmooth([[x - 34, y - 12], [x + 6, y - 16], [x + 14, y], [x + 6, y + 14], [x - 34, y + 12]]), mix(P.scarf, P.cream, 0.25), 0.5, 1565 + i, { alpha: k * 0.95 }); put(circlePath(x + 30, y, 10), mix(P.scarf, P.cream, 0.25), 0.5, 1575 + i, { alpha: k * 0.95 }); } }
    }
  },

  grownshadow: {
    desc: 'A lamp and a wall. options.mode "grown" (default): ME is a child in front of the light and her shadow grows into a grown woman (shadow_up). options.mode "child": ME is the grown woman and her shadow shrinks into the child she was (shadow_up); shadow_light makes the small shadow glow warm.',
    slots: { me: 'the child, or the grown woman (faces right)', kid: 'mode "child": who the shadow is (default the child preset)' },
    options: { mode: '"grown" (default) or "child"' },
    beats: ['shadow_up', 'shadow_light'],
    focus: () => [560, 860],
    points: () => ({ shadow: [640, 640], me: [400, 1080] }),
    draw(t, S) {
      const grown = S.opt('mode', 'grown') === 'grown', k = eio(clamp(v(S, 'sgrow'))), gl = v(S, 'sglow');
      wall(t); ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 0.35; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.globalAlpha = 1;
      softSpot(610, 780, 720, WARM(), 0.45); put(circlePath(610, 780, 470), mix(P.wallLight, WARM(), 0.38), 0.12, 1710, { shadowScale: 0.2 });
      const dark = shade(P.wallDeep, -0.3), look = anon(S.look('me')), pose = { ...S.pose('me'), flow: 0.2 };
      if (grown) { const s = lerp(0.58, 1.02, k), F = lerp(1370, 1980, k), kidA = 1 - clamp(k * 1.6);
        silhouette(() => person(660, 1370 - 880 * 0.62, 0.62, t, { ...look, castChild: false, ...pose }), dark, 0.72 * kidA, 3);
        silhouette(() => person(650, lerp(1000, 780, k), s, t, { preset: 'woman', hair: look.hair === 'long' ? 'long' : 'bun', ...pose, tilt: 0 }), dark, 0.72 * clamp(k * 1.6), 3);
      } else {
        silhouette(() => person(720, 780, 1.0, t, { ...look, ...pose }), dark, 0.68 * (1 - clamp(k * 1.6)), 3);
        const kl = S.has('kid') ? anon(S.look('kid')) : { preset: 'child' };
        silhouette(() => person(760, 1400 - 880 * 0.72, 0.72, t, { ...kl, castChild: false, flow: 0.2 }), mix(dark, WARM(), 0.75 * gl), clamp(k * 1.6) * 0.8, 3);
        if (gl > 0.02) softSpot(770, 900, 380, WARM(), 0.45 * gl);
      }
      floor(1400);
      if (grown) kid(S, t, 'me', 420, 1450, 0.62, 1, { light: 0.4 }); else who(S, t, 'me', 330, 1010, 0.84, 1, { foot: 1800, light: 0.4 });
      put(closedSmooth([[90, 1420], [190, 1420], [172, 1330], [108, 1330]]), P.earth, 0.7, 1712); softSpot(150, 1320, 150, WARM(), 0.8); put(circlePath(140, 1318, 34), WARM(), 0.72, 1713);
    }
  },

  kidkitchen: {
    desc: 'A kitchen from a child\'s height. ME (child) stands on a stool at a counter that is too high. lunches: three packed lunchboxes appear; shoes: three pairs of small shoes; reach: she stretches for the top shelf. F1 and F2 are the younger ones in front of the counter. Optional P: a grown-up behind the counter who says nothing and slides over a plate of cut fruit (fruit): love that is shown, not said.',
    slots: { me: 'the child on the stool (faces right)', p: 'optional grown-up behind the counter (faces left)', f1: 'younger sibling, front right', f2: 'younger sibling, front right' },
    options: {},
    beats: ['lunches', 'shoes', 'reach', 'fruit'],
    focus: () => [540, 900],
    points: () => ({ shelf: [640, 480], counter: [660, 1040], fruit: [520, 1040] }),
    draw(t, S) {
      const ln = v(S, 'lunch'), sh = v(S, 'shoes'), rc = eio(clamp(v(S, 'reach'))), fr = v(S, 'fruit');
      wall(t); windowFrame(90, 190, 230, 330, t, { night: S.has('p') });
      put(box(420, 520, 600, 26, 6), P.earth, 0.35, 1720); [[480, P.leaf[2], 96], [590, P.cream, 120], [710, P.leaf[3], 84], [820, P.scarf, 130], [930, P.leaf[2], 100]].forEach(([x, c, h], i) => { put(box(x - 36, 520 - h, 72, h, 14), c, 0.36, 1721 + i); put(box(x - 30, 508 - h, 60, 20, 8), P.earth, 0.37, 1727 + i); });
      lamp(700, 60, 0.7, t, 0.8); floor(1420);
      ctx.save(); { const c = new Path2D(); c.rect(-200, -200, W + 400, 1290); ctx.clip(c); } who(S, t, 'p', 800, 830, 0.7, -1, { foot: 1100 }); ctx.restore();
      put(box(400, 1070, 700, 380, 6), P.leaf[1], 0.5, 1735); put(box(380, 1044, 740, 40, 8), P.earth, 0.52, 1736); for (const x of [440, 670, 900]) put(box(x, 1120, 190, 270, 8), shade(P.leaf[1], -0.08), 0.53, 1737 + x % 7);
      for (let i = 0; i < 3; i++) { const k = eob(clamp(ln * 3 - i)); if (k > 0.02) { const x = 590 + i * 150; ctx.save(); ctx.translate(x, 1044); ctx.scale(k, k); put(box(-54, -78, 108, 78, 12), [P.scarf, P.cream, P.leaf[3]][i], 0.6, 1740 + i); put(ribbon([[-24, -78], [-18, -106], [18, -106], [24, -78]], 9), P.coat, 0.6, 1743 + i); ctx.restore(); } }
      if (fr > 0.02) { const x = lerp(720, 500, eio(clamp(fr))); softSpot(x, 1010, 170, WARM(), 0.45 * fr); put(closedSmooth([[x - 100, 1026], [x + 100, 1026], [x + 64, 1046], [x - 64, 1046]]), P.cream, 0.62, 1746); for (let i = 0; i < 5; i++) { const px = x - 60 + i * 30; ctx.save(); ctx.translate(px, 1024); ctx.beginPath(); const w = new Path2D(); w.arc(0, 0, 27, Math.PI, 0); w.closePath(); put(w, mix('#E8863C', P.scarf, 0.15), 0.64, 1747 + i); const w2 = new Path2D(); w2.arc(0, 0, 18, Math.PI, 0); w2.closePath(); put(w2, mix('#F4B15C', P.cream, 0.2), 0.65, 1752 + i, { shadowScale: 0.2 }); ctx.restore(); } if (S.has('p')) arm([770, 950], [x + 104, 1010], 0.66, coatOf(S, 'p'), { by: 10 }); }
      for (let i = 0; i < 3; i++) { const k = eob(clamp(sh * 3 - i)); if (k > 0.02) for (const d of [0, 46]) { const x = 440 + i * 116 + d; put(closedSmooth([[x - 22 * k, 1390], [x - 20 * k, 1390 - 34 * k], [x, 1390 - 34 * k], [x + 26 * k, 1390 - 14 * k], [x + 28 * k, 1390]]), [P.scarf, P.leaf[3], P.cream][i], 0.72, 1757 + i); } }
      put(box(150, 1250, 240, 34, 10), P.earth, 0.58, 1762); for (const x of [176, 340]) put(box(x, 1280, 24, 170, 5), shade(P.earth, -0.15), 0.56, 1763);
      const up = rc * 40; kid(S, t, 'me', 270, 1254 - up, 0.6, 1, { light: 0.3, pose: { tilt: 0.12 * rc }, over: () => { if (rc > 0.02) arm([300, 830 - up], [lerp(360, 430, rc), lerp(900, 590, rc)], 0.56, coatOf(S, 'me'), { by: 0, bx: 20 }); } });
      kid(S, t, 'f1', 800, 1450, 0.31, -1, {}); kid(S, t, 'f2', 940, 1450, 0.27, -1, {});
    }
  },

  shift: {
    desc: 'ME in an armchair under a big wall clock that never stops: she tries to rest with a long to-do list still in her hand, running over the floor. clock_stop: the hands stop and the clock goes warm. list_down: she lets the list go; it rolls up on the floor. Optional KID stands beside the chair (the child she was).',
    slots: { me: 'in the armchair (faces right)', kid: 'optional: the child she was, on the right (faces her)' },
    options: {},
    beats: ['clock_stop', 'list_down'],
    focus: () => [540, 900],
    points: () => ({ clock: [780, 430], list: [700, 1250], me: [380, 840] }),
    draw(t, S) {
      const st = clamp(v(S, 'cstop')), ld = eio(clamp(v(S, 'ldown'))), run = t * (1 - st);
      wall(t); lamp(230, 120, 0.9, t, 0.5 + 0.5 * st);
      const cx = 780, cy = 430; if (st > 0.02) softSpot(cx, cy, 330, WARM(), 0.45 * st);
      put(circlePath(cx, cy, 168), P.earth, 0.3, 1770); put(circlePath(cx, cy, 142), mix(P.cream, WARM(), 0.5 * st), 0.34, 1771);
      for (let h = 0; h < 12; h++) { const a = h * TAU / 12, r = h % 3 ? 122 : 114; put(ribbon([[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a) * 132, cy + Math.sin(a) * 132]], h % 3 ? 6 : 10), P.earth, 0.35, 1772 + h, { rim: 0, shadowScale: 0.2 }); }
      const a1 = lerp(run * 2.6, -Math.PI / 2, st), a2 = lerp(run * 0.22 + 0.6, 0.0, st); for (const [a, l, w] of [[a1, 106, 11], [a2, 72, 16]]) put(ribbon([[cx, cy], [cx + Math.cos(a) * l, cy + Math.sin(a) * l]], w), P.eye, 0.38, 1785, { rim: 0, shadowScale: 0.3 }); put(circlePath(cx, cy, 14), P.scarf, 0.4, 1786);
      floor(1400);
      put(box(120, 780, 210, 560, 70), P.leaf[1], 0.42, 1787); put(box(130, 1180, 520, 200, 40), P.leaf[1], 0.44, 1788);
      sit(S, t, 'me', 380, 1200, 0.88, 1, { torso: 330, light: 0.3 + 0.4 * ld });
      put(closedSmooth([[150, 1070], [400, 1064], [470, 1096], [462, 1180], [450, 1370], [150, 1370]]), P.leaf[2], 0.7, 1789);
      // the list
      const col = P.cream, hx = 600, hy = 1060;
      if (ld < 0.96) {
        const pts = [[hx, hy], [hx + 30, hy + 130 + ld * 120], [hx + 20, 1300], [hx + 130, 1396], [hx + 300, 1390], [hx + 520, 1402]].map(([x, y]) => [x + ld * 60, lerp(y, 1396, ld * 0.9)]);
        sheet(ribbon(pts, 96), col, { z: 0.74, seed: 1790, alpha: ld > 0.6 ? 1 - (ld - 0.6) * 2.4 : undefined });
        if (ld < 0.3) for (let i = 0; i < 5; i++) { const y = hy + 40 + i * 44; put(box(hx - 24 + i * 4, y, 56, 7, 3), P.leaf[1], 0.75, 1791, { rim: 0, noShadow: true }); put(circlePath(hx - 38 + i * 4, y + 3, 6), P.scarf, 0.75, 1792, { rim: 0, noShadow: true }); }
      }
      if (ld > 0.4) { const k = clamp((ld - 0.4) / 0.6); put(circlePath(790, 1378, 40 * k), col, 0.76, 1793); put(circlePath(790, 1378, 18 * k), shade(col, -0.18), 0.77, 1794); }
      arm([400, 1010], [lerp(hx, 470, ld), lerp(hy, 1090, ld)], 0.86, coatOf(S, 'me'), { by: 60 });
      kid(S, t, 'kid', 800, 1450, 0.58, -1, { light: 0.6 });
    }
  },

  mobile: {
    // drawn through a template name (catalog.mjs reads this line): v(S, 'sg1') v(S, 'sg2') v(S, 'sg3')
    desc: 'A quiet wall with three small paper signs hanging from strings above ME like a baby\'s mobile: a phone with a two-letter reply, a car, a door. sign1, sign2, sign3 drop them in one by one, each with its own small storm cloud. replay: a loose thread of everything she said loops round and round above her head.',
    slots: { me: 'below, looking up (faces right)' },
    options: {},
    beats: ['sign1', 'sign2', 'sign3', 'replay'],
    focus: () => [540, 840],
    points: () => ({ signs: [540, 460], head: [500, 900] }),
    draw(t, S) {
      wall(t); softSpot(500, 940, 520, P.cream, 0.16); floor(1500);
      put(box(120, 150, 840, 18, 8), P.earth, 0.4, 1800); put(ribbon([[540, -40], [540, 160]], 5), P.hair, 0.38, 1801);
      const it = [
        (s) => { put(box(-54, -88, 108, 176, 16), P.eye, 0.62, 1802); put(box(-44, -74, 88, 148, 8), P.cream, 0.63, 1803); put(box(-34, -30, 56, 40, 14), P.leaf[2], 0.64, 1804); ctx.fillStyle = P.eye; ctx.font = "700 26px 'Fraunces', serif"; ctx.textAlign = 'center'; ctx.fillText('ok.', -6, -2); },
        () => { put(closedSmooth([[-60, 0], [-40, -56], [30, -56], [58, 0]]), P.leaf[2], 0.6, 1805); put(box(-94, -6, 188, 52, 20), P.scarf, 0.62, 1806); for (const x of [-50, 52]) { put(circlePath(x, 48, 24), P.coat, 0.64, 1807); put(circlePath(x, 48, 10), P.cream, 0.65, 1808); } },
        () => { put(box(-64, -96, 128, 192, 6), shade(P.wallDeep, -0.2), 0.6, 1809); put(box(-52, -84, 104, 180, 4), P.leaf[1], 0.62, 1810); put(box(-34, -66, 68, 60, 4), shade(P.leaf[1], -0.12), 0.63, 1811); put(circlePath(36, 16, 8), P.earth, 0.65, 1812); }
      ];
      [[220, 500], [545, 400], [860, 500]].forEach(([x, y], i) => {
        const k = clamp(v(S, `sg${i + 1}`)); if (k <= 0.01) return;
        const yy = lerp(-260, y, eob(k)), sw = Math.sin(t * 1.1 + i * 1.7) * 0.05;
        ctx.save(); ctx.translate(x, 160); ctx.rotate(sw); put(ribbon([[0, 0], [0, yy - 250]], 4), P.hair, 0.4, 1813, { rim: 0 }); ctx.translate(0, yy - 160);
        put(closedSmooth([[-126, -132], [126, -132], [130, 130], [-130, 130]]), mix(P.cream, P.wall, 0.18), 0.55, 1814 + i); it[i](1); ctx.restore();
        const c = clamp(v(S, `sg${i + 1}`) * 1.4 - 0.5); if (c > 0.02 && k > 0.5) moodCloud(x + 40, yy + 175, 0.62 * c, t, { heavy: 0.9, rain: 0.35 * c, seed: i * 5 });
      });
      who(S, t, 'me', 470, 1120, 0.86, 1, { foot: 1800, light: 0.4 });
      const rp = clamp(v(S, 'replay')); if (rp > 0.01) { const n = Math.round(rp * 110), pts = [...Array(Math.max(3, n))].map((_, i) => { const a = i * 0.26 + t * 1.2, r = 0.55 + 0.45 * (i / 110); return [510 + Math.cos(a) * 235 * r, 790 + Math.sin(a) * 64 * r - i * 0.35]; }); sheet(ribbon(pts, 6), P.cream, { z: 0.8, seed: 1820, rim: 0.6, shadowScale: 0.5 }); }
    }
  },

  forecast: {
    desc: 'A child reads a grown-up like the sky. ME (child) stands small on the left with a paper weather vane; OTHER (the grown-up) is large on the right; the big round window between them shows that person\'s weather: sun, then storm_in turns it dark in a second. sun_back brings the sun again.',
    slots: { me: 'the child with the weather vane (faces right)', other: 'the grown-up (faces left)' },
    options: {},
    beats: ['storm_in', 'sun_back'],
    focus: () => [540, 880],
    points: () => ({ sky: [410, 480], vane: [420, 1090] }),
    draw(t, S) {
      const k = clamp(v(S, 'storm')); wall(t); softSpot(410, 480, 480, mix(WARM(), P.wallDeep, k), 0.3);
      ctx.save(); ctx.clip(circlePath(410, 480, 280)); ctx.fillStyle = mix(mix(P.cream, P.wall, 0.25), shade(P.wallDeep, -0.35), k); ctx.fillRect(120, 190, 580, 580);
      const sy = lerp(440, 860, eio(k)); softSpot(410, sy, 260, WARM(), 0.7 * (1 - k * 0.6)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.15; put(poly([[410 + Math.cos(a - 0.12) * 104, sy + Math.sin(a - 0.12) * 104], [410 + Math.cos(a) * 150, sy + Math.sin(a) * 150], [410 + Math.cos(a + 0.12) * 104, sy + Math.sin(a + 0.12) * 104]]), WARM(), 0.2, 1830 + i); } put(circlePath(410, sy, 92), WARM(), 0.25, 1843);
      if (k > 0.02) { moodCloud(lerp(-60, 330, k), 420, 1.15, t, { heavy: 1, rain: 0.8 * k }); moodCloud(lerp(900, 520, k), 520, 1.0, t, { heavy: 1, rain: 0.8 * k, seed: 4 }); if (k > 0.8 && Math.sin(t * 2.1) > 0.9) put(poly([[430, 520], [380, 640], [420, 640], [390, 740], [480, 610], [436, 610], [470, 520]]), WARM(), 0.4, 1844); }
      ctx.restore(); const r = new Path2D(); r.arc(410, 480, 308, 0, TAU); r.arc(410, 480, 278, 0, TAU, true); sheet(r, P.earth, { z: 0.45, seed: 1845 });
      floor(1430);
      who(S, t, 'other', 800, 930, 0.98, -1, { foot: 1900, cloud: false, pose: { sad: Math.max(S.v('other', 'sad', 0), k * 0.4), smile: 0 } });
      kid(S, t, 'me', 250, 1450, 0.6, 1, { light: 0.3 });
      put(box(446, 1090, 12, 340, 4), P.earth, 0.66, 1846); ctx.save(); ctx.translate(452, 1088); ctx.scale(Math.cos(k > 0.05 ? t * 7 * k + 0.2 : 0.2 + Math.sin(t) * 0.2), 1); put(poly([[-90, -10], [40, -10], [40, -34], [96, 0], [40, 34], [40, 10], [-90, 10], [-116, 32], [-116, -32]]), P.scarf, 0.7, 1847); ctx.restore(); put(circlePath(452, 1062, 12), P.cream, 0.72, 1848);
      arm([285, 1010], [440, 1190], 0.52, coatOf(S, 'me'), { by: 40 });
    }
  },

  weatherfaces: {
    // drawn through a template name (catalog.mjs reads this line): v(S, 'wx1') v(S, 'wx2') v(S, 'wx3')
    desc: 'ME (left) under her own small umbrella, indoors, in front of three people. weather1-3: over each face a tiny weather appears (sun, cloud, rain) as she checks them one by one. umbrella_down: she lowers the umbrella (safe to relax).',
    slots: { me: 'the one who checks (left, faces right)', f1: 'first face', f2: 'second face', f3: 'third face' },
    options: {},
    beats: ['weather1', 'weather2', 'weather3', 'umbrella_down', 'ease_all'],
    focus: () => [560, 900],
    points: () => ({ faces: [760, 860], umbrella: [260, 600] }),
    draw(t, S) {
      const ease = v(S, 'ease'), dn = eio(clamp(v(S, 'udown'))); wall(t); picture(640, 210, 260, 180, 6); lamp(470, 80, 0.7, t, 0.8); floor(1480); softSpot(760, 900, 420, P.cream, 0.15);
      [['f1', 575, 1010, 0.5], ['f2', 755, 985, 0.54], ['f3', 945, 1015, 0.5]].forEach(([sl, x, y, s], i) => {
        who(S, t, sl, x, y, s, -1, { foot: 1700, ease, cloud: false }); const k = eob(clamp(v(S, `wx${i + 1}`))); if (k <= 0.02) return; const wy = 650 + (i === 1 ? -40 : 0) + Math.sin(t + i) * 6;
        if (i === 0) { softSpot(x, wy, 90 * k, WARM(), 0.5); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU + t * 0.3; put(ribbon([[x + Math.cos(a) * 44 * k, wy + Math.sin(a) * 44 * k], [x + Math.cos(a) * 64 * k, wy + Math.sin(a) * 64 * k]], 9), WARM(), 0.6, 1850 + q, { shadowScale: 0.3 }); } put(circlePath(x, wy, 34 * k), WARM(), 0.62, 1859); }
        else moodCloud(x, wy, 0.5 * k, t, { heavy: i === 1 ? 0.4 : 1, rain: i === 2 ? 0.9 * (1 - ease) : 0, light: Math.max(ease, i === 1 ? 0.3 : 0), seed: i * 3 });
      });
      who(S, t, 'me', 250, 1030, 0.78, 1, { foot: 1800, light: 0.35 + 0.5 * dn, cloud: false });
      ctx.save(); const ux = lerp(350, 90, dn), uy = lerp(700, 1380, dn); ctx.translate(ux, uy); ctx.rotate(-2.2 * dn); ctx.translate(-ux, -uy); umbrella(ux, uy, lerp(200, 130, dn), t, ux + 75, uy + lerp(450, 230, dn), { color: P.leaf[0] }); ctx.restore();
      if (dn < 0.5) arm([270, 1130], [418, 1130], 0.7, coatOf(S, 'me'), { by: 50 });
    }
  },

  hourglass: {
    desc: 'A big wooden hourglass stands between ME (left) and OTHER (right). turn_glass flips it over and the sand starts again (one more last chance). options.waiting: a small cracked heart sits on a stool on the right, waiting; hurt_up makes it glow (the hurt that never gets a turn). lay_glass: she lays it on its side, the sand stops.',
    slots: { me: 'left (faces right)', other: 'optional, right (faces left)', f2: 'optional: a friend at the far right (instead of OTHER)', f3: 'optional: a second friend, behind the glass' },
    options: { waiting: 'true = the cracked heart waits on a stool (use without OTHER)', spent: 'true = the sand has already run out at the start (default true)' },
    beats: ['turn_glass', 'lay_glass', 'hurt_up'],
    focus: () => [540, 880],
    points: () => ({ glass: [570, 860], heart: [890, 1080] }),
    draw(t, S) {
      const r = v(S, 'flip'), ly = eio(clamp(v(S, 'lay'))), h = v(S, 'hurt'); wall(t); softSpot(570, 860, 600, P.cream, 0.18); windowFrame(80, 200, 220, 330, t, { night: true }); floor(1330);
      who(S, t, 'other', 905, 1010, 0.74, -1, { foot: 1700 });
      who(S, t, 'f3', 655, 985, 0.56, -1, { foot: 1700 }); who(S, t, 'f2', 905, 1005, 0.7, -1, { foot: 1700 });
      if (S.opt('waiting', false)) { put(box(800, 1190, 180, 30, 10), P.earth, 0.5, 1860); for (const x of [822, 938]) put(box(x, 1216, 22, 180, 5), shade(P.earth, -0.15), 0.48, 1861); if (h > 0.02) softSpot(890, 1090, 260, P.blush, 0.6 * h); crackedHeart(890, 1100 + Math.sin(t * 2) * 3, 78 * (1 + 0.12 * h * Math.max(0, Math.sin(t * 5))), { color: mix(P.scarfDark, P.scarf, clamp(0.3 + h)) }); }
      glass(lerp(570, 590, ly), lerp(880, 1222, ly), lerp(1, 0.62, ly), Math.PI * r + ly * Math.PI / 2, r > 0.02 ? clamp(v(S, 'run')) : S.opt('spent', true) ? 1 : clamp(t * 0.12), t, { glow: 0.5 * (1 - ly) });
      who(S, t, 'me', 210, 1010, 0.82, 1, { foot: 1750, light: 0.5, over: () => { if (ly < 0.5 && r < 0.999 && S.v('scene', 'flip', 0) > 0.01) arm([240, 1110], [410, 940], 0.8, coatOf(S, 'me')); } });
    }
  },

  bouquets: {
    desc: 'A small table: ME left, OTHER right. Every apology is a fresh paper flower: bloom1, bloom2, bloom3 put one more into the vase between them. On the shelf above stand all the earlier ones, dried out.',
    slots: { me: 'left (faces right)', other: 'right (faces left), the one who is sorry' },
    options: { old: 'dried bunches on the shelf, 0-6 (default 6)' },
    beats: ['bloom1', 'bloom2', 'bloom3'],
    focus: () => [540, 880],
    points: () => ({ vase: [540, 1040], shelf: [540, 420] }),
    draw(t, S) {
      wall(t); lamp(540, 40, 0.6, t, 0.9); put(box(90, 500, 900, 28, 8), P.earth, 0.4, 1870);
      for (let i = 0; i < S.opt('old', 6); i++) { const x = 165 + i * 150, c = mix(P.earth, P.wallDeep, 0.35); put(closedSmooth([[x - 30, 500], [x - 36, 440], [x - 18, 414], [x + 18, 414], [x + 36, 440], [x + 30, 500]]), mix(P.leaf[2], P.wall, 0.25), 0.45, 1871 + i); for (let q = 0; q < 3; q++) { const a = -Math.PI / 2 + (q - 1) * 0.55, dx = Math.cos(a) * 96, dy = Math.sin(a) * 96, ex = x + dx * 1.15 + (q - 1) * 16, ey = 420 + dy + 44; put(ribbon([[x, 420], [x + dx * 0.8, 420 + dy], [ex, ey]], 6), c, 0.43, 1880 + q, { rim: 0 }); put(circlePath(ex, ey, 17), c, 0.44, 1884 + q); } }
      floor(1480);
      who(S, t, 'other', 860, 990, 0.76, -1, { foot: 1300 }); who(S, t, 'me', 220, 990, 0.76, 1, { foot: 1300, light: 0.4 });
      put(box(330, 1230, 420, 38, 10), P.earth, 0.62, 1890); put(box(515, 1264, 50, 200, 8), shade(P.earth, -0.15), 0.58, 1891); put(box(420, 1440, 240, 26, 10), P.earth, 0.6, 1892);
      const n = v(S, 'bloom'); [[0, -1.57, 220, P.scarf], [1, -1.98, 196, P.cream], [2, -1.16, 200, P.blush]].forEach(([i, a, L, col]) => { const k = eob(clamp(n - i)); if (k <= 0.02) return; const x = 540 + Math.cos(a) * L * k, y = 1120 + Math.sin(a) * L * k + Math.sin(t + i) * 3; softSpot(x, y, 120, WARM(), 0.35 * k); put(ribbon([[540, 1130], [540 + Math.cos(a) * L * 0.5 * k, 1120 + Math.sin(a) * L * 0.55 * k], [x, y]], 9), P.leaf[0], 0.6, 1893 + i, { rim: 0.6 }); leaf(lerp(540, x, 0.55), lerp(1130, y, 0.55), a + 0.9, 58 * k, 22 * k, { z: 0.61, seed: 1896 + i, color: P.leaf[1] }); flowerHead(x, y, 46 * k, col); });
      put(closedSmooth([[500, 1230], [484, 1150], [512, 1104], [568, 1104], [596, 1150], [580, 1230]]), mix(P.cream, P.leaf[3], 0.35), 0.66, 1899);
    }
  },

  groupshot: {
    desc: 'A night out under string lights. F1, F2, F3 squeeze together for a photo; ME stands outside the frame, holding up the phone. The view-finder corners are drawn around the group. closer: the group moves in; shutter: the flash. options.turned: F1 now holds the phone and ME stands in the middle of the group.',
    slots: { me: 'the one taking the picture (left), or in the group when turned', f1: 'in the group; the photographer when turned', f2: 'in the group', f3: 'in the group' },
    options: { turned: 'true = somebody else takes the picture and ME is in it' },
    beats: ['closer', 'shutter', 'ease_all'],
    focus: () => [560, 900],
    points: () => ({ group: [755, 880], phone: [450, 850], frame: [755, 900] }),
    draw(t, S) {
      const tu = S.opt('turned', false), cl = eio(clamp(v(S, 'closer', tu ? 0.6 : 0))), fl = clamp(v(S, 'flash')), ease = v(S, 'ease');
      wall(t); bulbs(150, t, 1); bulbs(300, t, 0.8, 5); foliageBand(1010, { color: mix(P.leaf[2], P.wall, 0.45), seed: 41, r: 90, z: 0.2, amp: 30 }); floor(1400, { color: P.wallDeep });
      softSpot(760, 900, 420, WARM(), 0.35);
      const g = tu ? ['f2', 'me', 'f3'] : ['f1', 'f2', 'f3'], held = tu ? 'f1' : 'me';
      const X = [lerp(590, 625, cl), 765, lerp(945, 900, cl)];
      who(S, t, g[2], X[2], 1000, 0.52, -1, { foot: 1500, ease }); who(S, t, g[0], X[0], 1000, 0.52, 1, { foot: 1500, ease }); who(S, t, g[1], X[1], tu ? 960 : 950, tu ? 0.58 : 0.54, tu ? 1 : -1, { foot: 1500, ease, light: tu ? 0.6 + 0.6 * ease : 0 });
      const A = 1 - 0.15 * Math.sin(t * 3); for (const [x, y, dx, dy] of [[500, 640, 1, 1], [1040, 640, -1, 1], [500, 1280, 1, -1], [1040, 1280, -1, -1]]) put(poly([[x, y], [x + 84 * dx, y], [x + 84 * dx, y + 12 * dy], [x + 12 * dx, y + 12 * dy], [x + 12 * dx, y + 84 * dy], [x, y + 84 * dy]]), P.cream, 0.7, 1900, { alpha: 0.95 * A });
      who(S, t, held, 190, 1040, 0.84, 1, { foot: 1800, light: held === 'me' ? 0.3 : 0, over: () => { arm([220, 1140], [418, 930], 0.84, coatOf(S, held), { by: 60 }); handset(440, 880, 0.78, 0.7, { rot: 0.1 }); } });
      if (fl > 0.01) { ctx.fillStyle = '#FFF6EA'; ctx.globalAlpha = 0.75 * fl; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.globalAlpha = 1; }
    }
  },

  photos: {
    desc: 'Photos of a night out pegged on two strings, ME below looking up. eyes_check: a small light checks every face in turn. send_all: the pictures fly off to everyone one by one (one stays). gap_show: every picture has an empty shape where she should be; gap_fill: she appears in it.',
    slots: { me: 'below, looking up (faces right)' },
    options: { people: 'three presets in the photos' },
    beats: ['eyes_check', 'send_all', 'gap_show', 'gap_fill'],
    focus: () => [540, 820],
    points: () => ({ photos: [540, 460], middle: [540, 620] }),
    draw(t, S) {
      const ck = v(S, 'check'), sd = v(S, 'send'), g = v(S, 'gap'), fi = clamp(v(S, 'fill')), ps = S.opt('people', ['girl', 'man', 'woman']); wall(t); softSpot(540, 520, 560, WARM(), 0.2);
      for (const y of [160, 520]) put(ribbon([...Array(9)].map((_, i) => [-40 + i * 145, y + Math.sin(i / 8 * Math.PI) * 34]), 5), P.hair, 0.35, 1910, { rim: 0 });
      floor(1500); const look = S.has('me') ? anon(S.look('me')) : {};
      [[190, 330, -0.05], [540, 350, 0.03], [890, 330, 0.06], [300, 690, 0.04], [800, 690, -0.04]].forEach(([x, y, r], i) => {
        const k = i === 3 ? 0 : eio(clamp(sd * 4 - [0, 1, 2, 9, 3][i])); if (k > 0.98) return;
        ctx.save(); ctx.translate(k * 900, -k * 700); photoCard(x, y, 1.02 - 0.3 * k, r + k * 0.6, t, () => {
          mini(-70, 50, 0.23, t, ps[i % 3], 1); mini(72, 50, 0.23, t, ps[(i + 1) % 3], -1);
          if (g > 0.02) { ctx.save(); ctx.globalAlpha = g * (1 - fi); bust(0, 26, 0.95, mix(P.cream, P.wall, 0.15), { z: 0.05 }); ctx.restore(); }
          if (fi > 0.02) { ctx.save(); ctx.globalAlpha = fi; mini(-6, 46, 0.24, t, look.preset || 'girl', 1, look); ctx.restore(); }
        });
        ctx.restore(); const c = clamp(ck * 5 - i), a = Math.sin(Math.PI * c); if (a > 0.03) { const rr = new Path2D(); rr.arc(x, y - 20, 86, 0, TAU); rr.arc(x, y - 20, 74, 0, TAU, true); softSpot(x, y - 20, 150, WARM(), 0.6 * a); sheet(rr, WARM(), { z: 0.7, seed: 1915, alpha: a }); }
      });
      who(S, t, 'me', 470, 1130, 0.8, 1, { foot: 1800, light: 0.3 + 0.6 * fi, pose: { tilt: 0.1 + S.v('me', 'tilt', 0) } });
    }
  },

  quarrel: {
    desc: 'A living room, an argument. OTHER (right) is loud: spiky paper shouts keep coming (loud). ME (left) goes quiet: voice_drop makes their words fall out of the air and lie on the floor as small paper pieces. hush: the shouts fade. soft_line: one small warm bubble crosses the gap from ME to OTHER.',
    slots: { me: 'the one who goes quiet (left, faces right)', other: 'the loud one (right, faces left)' },
    options: { calm: 'true = starts without shouts' },
    beats: ['loud', 'voice_drop', 'hush', 'soft_line', 'ease_all'],
    focus: () => [540, 900],
    points: () => ({ gap: [540, 760], floor: [430, 1350] }),
    draw(t, S) {
      const hs = eio(clamp(v(S, 'hush'))), ld = S.opt('calm', false) ? 0 : clamp(v(S, 'loud', 0.6)) * (1 - hs), dr = clamp(v(S, 'drop')), sl = clamp(v(S, 'soft')), ease = v(S, 'ease');
      wall(t); windowFrame(400, 190, 280, 420, t, { night: true }); lamp(860, 90, 0.7, t, 0.8); picture(90, 330, 190, 150, 7); floor(1300);
      put(box(300, 1010, 480, 210, 50), P.leaf[1], 0.32, 1920); put(box(270, 1120, 540, 190, 40), P.leaf[2], 0.34, 1921);
      who(S, t, 'other', 860, 990, 0.8, -1, { foot: 1700, ease, cloud: false }); who(S, t, 'me', 225, 1000, 0.8, 1, { foot: 1700, ease, light: 0.5, cloud: false });
      if (ld > 0.02) [[600, 800, 74], [560, 610, 62], [690, 560, 84], [470, 730, 46]].forEach(([x, y, r], i) => { const p = (Math.sin(t * 3 + i * 1.7) + 1) / 2; shout(x - p * 22, y, r * (0.55 + 0.45 * ld + p * 0.16), 1922 + i, i % 2 ? P.scarfDark : P.scarf, clamp(ld * 1.5), i + t * 0.15); });
      // their words: small paper pieces that hang by the mouth, then drop
      [[400, 850], [450, 890], [390, 920], [470, 830], [430, 950], [500, 910]].forEach(([x, y], i) => { const u = clamp(dr * 1.7 - i * 0.12), fall = u * u, yy = lerp(y, 1262 + (i % 3) * 22, fall), xx = x + Math.sin(i * 2.1) * 90 * fall + (1 - fall) * Math.sin(t * 1.5 + i) * 5; if (sl > 0.4) return; ctx.save(); ctx.translate(xx, yy); ctx.rotate((i - 2.5) * 0.7 * fall); put(box(-24, -15, 48, 30, 8), P.cream, 0.7, 1930 + i); put(box(-14, -4, 28, 7, 3), P.leaf[1], 0.71, 1936, { rim: 0, noShadow: true }); ctx.restore(); });
      if (sl > 0.01) { const x = lerp(400, 640, eio(sl)), y = 840 - Math.sin(sl * Math.PI) * 60; softSpot(x, y, 200, WARM(), 0.55 * clamp(sl * 3)); say(x, y, 0.8 * eob(clamp(sl * 3)), 1, P.cream, { t, star: 1 }); }
      if (ease > 0.05) dust(t, { n: 16, alpha: 0.5 * ease });
    }
  },

  flood: {
    desc: 'Everything arriving at once. ME stands in the middle; from all sides layers press in: layer1 = the words (pale strips), layer2 = the tone (sharp red wedges), layer3 = the hurt underneath (a cracked heart at the bottom, glowing). ebb pushes them back.',
    slots: { me: 'the one it all arrives at (faces right)' },
    options: {},
    beats: ['layer1', 'layer2', 'layer3', 'ebb'],
    focus: () => [540, 880],
    points: () => ({ head: [560, 800], heart: [860, 1160] }),
    draw(t, S) {
      const e = 1 - 0.6 * clamp(v(S, 'ebb')); wall(t); softSpot(520, 880, 420, P.cream, 0.18); floor(1500);
      const a = clamp(v(S, 'ly1')) * e, b = clamp(v(S, 'ly2')) * e, c = clamp(v(S, 'ly3'));
      [[150, 330], [420, 230], [760, 270], [960, 420], [90, 560], [950, 640], [70, 800], [980, 860]].forEach(([x, y], i) => { const k = eio(clamp(a * 1.6 - i * 0.07)); if (k < 0.02) return; const dx = x - 540, dy = y - 760, m = lerp(2.1, 1, k), X = 540 + dx * m, Y = 760 + dy * m + Math.sin(t * 1.6 + i) * 7; ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.sin(i * 3) * 0.2); put(box(-105, -30, 210, 60, 18), P.cream, 0.6, 1940 + i); put(box(-76, -6, 110 + (i % 3) * 20, 11, 5), P.leaf[1], 0.61, 1948, { rim: 0, noShadow: true }); ctx.restore(); });
      if (b > 0.02) for (let i = 0; i < 9; i++) { const an = Math.PI * (0.93 + i * 0.142), k = eio(clamp(b * 1.5 - (i % 4) * 0.1)), r0 = lerp(1000, 350 + Math.sin(t * 3 + i) * 14, k), x = 545 + Math.cos(an) * r0, y = 790 + Math.sin(an) * r0; ctx.save(); ctx.translate(x, y); ctx.rotate(an + Math.PI); put(poly([[96, 0], [-84, -42], [-56, 0], [-84, 42]]), i % 2 ? P.scarf : P.scarfDark, 0.66, 1950 + i); ctx.restore(); }
      who(S, t, 'me', 480, 1000, 0.8, 1, { foot: 1800, light: 0.4 });
      if (c > 0.02) { softSpot(850, 1140, 300 * c, P.blush, 0.6 * c); crackedHeart(850, 1140, 100 * eob(c) * (1 + 0.05 * Math.sin(t * 4)), { color: P.scarf, z: 0.72 }); }
    }
  },

  loudwalls: {
    desc: 'An old, louder room: ME as a child, small at the bottom, while two huge grown-up shadows argue on the wall above. shadows_rise makes them loom and spiky shouts break between them; shadows_fade lets them sink away.',
    slots: { me: 'the child (faces right)' },
    options: {},
    beats: ['shadows_rise', 'shadows_fade'],
    focus: () => [540, 900],
    points: () => ({ shadows: [540, 560], child: [530, 1150] }),
    draw(t, S) {
      const k = eio(clamp(v(S, 'loom', 0.1))) * (1 - clamp(v(S, 'lfade'))); wall(t); softSpot(540, 700, 760, mix(WARM(), P.scarf, 0.4 * k), 0.42);
      const dark = shade(P.wallDeep, -0.35), dy = lerp(420, 0, k), j = Math.sin(t * 4) * 10 * k;
      silhouette(() => { person(170 + j, 740 + dy, 1.12, t, { preset: 'man', tilt: -0.08 - 0.05 * Math.sin(t * 3), flow: 0.2 }); person(930 - j, 760 + dy, 1.08, t, { preset: 'woman', facing: -1, tilt: -0.06 - 0.05 * Math.cos(t * 3.3), flow: 0.2 }); }, dark, 0.72 * clamp(k * 1.4), 3);
      if (k > 0.2) [[540, 470, 96], [470, 640, 58], [630, 330, 60]].forEach(([x, y, r], i) => shout(x + Math.sin(t * 5 + i) * 6, y, r * (0.85 + 0.15 * Math.sin(t * 6 + i * 2)) * clamp((k - 0.2) * 1.6), 1960 + i, i ? P.scarf : P.scarfDark, 1, i + t * 0.1));
      floor(1330); put(box(700, 1210, 240, 160, 18), P.leaf[0], 0.5, 1965); put(box(716, 1196, 90, 44, 16), P.cream, 0.52, 1966);
      kid(S, t, 'me', 520, 1440, 0.54, 1, { light: 0.4 });
    }
  },

  frostglass: {
    desc: 'ME seen from outside through a tall pane of glass. freeze: frost grows over it, so from outside they look cold. thaw: a hand-sized warm patch opens in the frost and the light inside shows (not cold: still).',
    slots: { me: 'behind the glass (faces right)' },
    options: {},
    beats: ['freeze', 'thaw'],
    focus: () => [540, 860],
    points: () => ({ chest: [560, 1040], face: [580, 760] }),
    draw(t, S) {
      const fz = clamp(v(S, 'freeze')), th = clamp(v(S, 'thaw')); wall(t); put(box(150, 210, 780, 1190, 30), shade(P.wallDeep, -0.2), 0.3, 1970);
      ctx.save(); ctx.clip(box(186, 246, 708, 1118, 16)); ctx.fillStyle = mix(P.wallLight, P.cream, 0.15); ctx.fillRect(180, 240, 720, 1130); softSpot(560, 960, 480, WARM(), 0.3 + 0.35 * th); lamp(330, 330, 0.6, t, 0.8);
      who(S, t, 'me', 490, 960, 0.98, 1, { foot: 1700, light: 0.7 + 0.5 * th, cloud: false });
      if (fz > 0.02) {
        const ice = mix(P.cream, '#CFE0EE', 0.55); ctx.save(); const hole = new Path2D(); hole.rect(100, 200, 900, 1300); if (th > 0.02) hole.arc(552, 1040, 170 * eob(th), 0, TAU, true); ctx.clip(hole, 'evenodd');
        ctx.fillStyle = ice; ctx.globalAlpha = 0.4 * fz; ctx.fillRect(180, 240, 720, 1130); ctx.globalAlpha = 1;
        [[220, 290, 130], [840, 300, 150], [240, 1290, 160], [850, 1290, 140], [200, 700, 100], [880, 760, 110], [540, 270, 90], [560, 1330, 100], [330, 470, 60], [780, 1040, 66]].forEach(([x, y, r], i) => { const k = eob(clamp(fz * 1.8 - i * 0.08)); if (k > 0.02) crystal(x, y, r * 1.15 * k, i * 0.5, ice, i); }); ctx.restore();
      }
      ctx.restore(); put(box(528, 246, 0.1, 0.1, 0), P.earth, 0.3, 1971, { noShadow: true, rim: 0 }); put(box(120, 1390, 840, 40, 10), P.earth, 0.6, 1972);
    }
  },

  maze: {
    desc: 'A big paper maze pinned on the wall; ME stands in front of it with a pointer. route: she draws the whole way out, perfectly, in red. walk_in: a small paper version of her walks the same way in again and stops at the sore heart in the middle.',
    slots: { me: 'bottom left, looking up (faces right)' },
    options: {},
    beats: ['route', 'walk_in'],
    focus: () => [560, 780],
    points: () => ({ maze: [580, 540], centre: [580, 540] }),
    draw(t, S) {
      const rt = clamp(v(S, 'route')), wk = eio(clamp(v(S, 'walkin'))), cx = 580, cy = 540; wall(t); lamp(160, 60, 0.6, t, 0.8);
      put(box(cx - 390, cy - 390, 780, 780, 12), P.cream, 0.4, 1980); for (const [x, y] of [[-360, -360], [360, -360]]) put(circlePath(cx + x, cy + y, 14), P.scarf, 0.5, 1981);
      const R = [330, 252, 174, 96], ink = mix(P.leaf[0], P.coat, 0.3), g = 42;
      R.forEach((r, i) => { const down = i % 2 === 0; const seg = down ? [[-g, r], [-r, r], [-r, -r], [r, -r], [r, r], [g, r]] : [[-g, -r], [-r, -r], [-r, r], [r, r], [r, -r], [g, -r]]; for (let q = 0; q < seg.length - 1; q++) { const [a, b] = [seg[q], seg[q + 1]]; put(box(cx + Math.min(a[0], b[0]) - 8, cy + Math.min(a[1], b[1]) - 8, Math.abs(a[0] - b[0]) + 16, Math.abs(a[1] - b[1]) + 16, 6), ink, 0.46, 1983 + i, { shadowScale: 0.5 }); } });
      heart(cx, cy, 34 * (1 + 0.06 * Math.sin(t * 3)), { color: P.scarfDark, z: 0.5 });
      const m = [291, 213, 135], way = [[0, 385], [0, m[0]], [-m[0], m[0]], [-m[0], -m[0]], [0, -m[0]], [0, -m[1]], [m[1], -m[1]], [m[1], m[1]], [0, m[1]], [0, m[2]], [-m[2], m[2]], [-m[2], -m[2]], [0, -m[2]], [0, -50]];
      const len = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1])), tot = len.reduce((a, b) => a + b, 0);
      const at = (u) => { let d = u * tot; for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) { const q = clamp(d / len[i]); return [cx + lerp(way[i][0], way[i + 1][0], q), cy + lerp(way[i][1], way[i + 1][1], q), i]; } d -= len[i]; } };
      let tip = at(0); if (rt > 0.01) { tip = at(rt); for (let i = 0; i <= tip[2]; i++) { const a = [cx + way[i][0], cy + way[i][1]], b = i === tip[2] ? tip : [cx + way[i + 1][0], cy + way[i + 1][1]]; put(box(Math.min(a[0], b[0]) - 7, Math.min(a[1], b[1]) - 7, Math.abs(a[0] - b[0]) + 14, Math.abs(a[1] - b[1]) + 14, 7), P.scarf, 0.48, 1990, { shadowScale: 0.4, rim: 0.6 }); } }
      floor(1480);
      if (v(S, 'walkin') > 0.01) { const p = at(wk); softSpot(p[0], p[1], 80, WARM(), 0.5); person(p[0] - 6, p[1] + 8 - Math.abs(Math.sin(t * 7)) * 6 * (wk < 0.99 ? 1 : 0), 0.15, t, { ...anon(S.look('me')), flow: 0.2 }); }
      who(S, t, 'me', 220, 1190, 0.84, 1, { foot: 1800, light: 0.4, pose: { tilt: 0.1 + S.v('me', 'tilt', 0) }, over: () => { if (rt > 0.01 && rt < 0.995) { const h = [lerp(430, tip[0], 0.25), lerp(1090, tip[1], 0.25)]; put(ribbon([h, [lerp(h[0], tip[0], 0.9), lerp(h[1], tip[1], 0.9)]], (u) => 15 - u * 8), P.earth, 0.72, 1995); arm([260, 1290], h, 0.84, coatOf(S, 'me'), { by: 60 }); } } });
    }
  },

  stagewatch: {
    desc: 'ME alone in the front row of a tiny paper theatre, watching herself on the stage. curtain: the curtains open on MINI (cast the same look); detail: the footlights come up and every detail is clear. The seats beside her stay empty.',
    slots: { me: 'in the audience (left, faces right)', mini: 'the same person, small, on the stage (faces left)' },
    options: {},
    beats: ['curtain', 'detail'],
    focus: () => [560, 880],
    points: () => ({ stage: [680, 640], seats: [740, 1230] }),
    draw(t, S) {
      const cu = eio(clamp(v(S, 'curtain', 0.35))), dt = clamp(v(S, 'detail')); wall(t); ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 0.35; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.globalAlpha = 1;
      put(box(350, 250, 670, 760, 16), P.earth, 0.35, 2000); ctx.save(); ctx.clip(box(390, 300, 590, 660, 6)); ctx.fillStyle = mix(P.wallLight, P.cream, 0.2 + 0.2 * dt); ctx.fillRect(380, 290, 610, 680); softSpot(685, 640, 380, WARM(), 0.35 + 0.4 * dt); put(box(380, 880, 610, 100, 0), P.leaf[1], 0.3, 2001);
      who(S, t, 'mini', 690, 720, 0.5, -1, { foot: 960 });
      const w = lerp(300, 86, cu); for (const sd of [0, 1]) for (let i = 0; i < 4; i++) { const x = sd ? 980 - (i + 1) * w / 4 : 390 + i * w / 4; put(box(x - 4, 290, w / 4 + 8, 660, 14), i % 2 ? P.scarf : P.scarfDark, 0.5, 2002 + i); } ctx.restore();
      put(closedSmooth([[350, 250], [1020, 250], [1020, 350], [900, 384], [790, 346], [685, 386], [580, 346], [470, 384], [350, 350]]), P.scarfDark, 0.55, 2010); for (let i = 0; i < 6; i++) { const x = 440 + i * 98; softSpot(x, 960, 90, WARM(), 0.5 * dt); put(closedSmooth([[x - 24, 984], [x - 20, 954], [x + 20, 954], [x + 24, 984]]), mix(P.leaf[0], WARM(), dt), 0.58, 2011 + i); }
      floor(1440); who(S, t, 'me', 215, 1080, 0.8, 1, { foot: 1700, light: 0.35 });
      for (const x of [60, 390, 640, 890]) { put(box(x, 1190, 210, 250, 50), P.leaf[0], 0.72, 2020 + x % 7); put(box(x + 22, 1212, 166, 90, 30), P.leaf[1], 0.73, 2024); }
    }
  },

  selves: {
    desc: 'One room, three of her. ME sits left with a notepad (her own therapist), P sits in the middle chair (her own patient), J leans over a high bench on the right with a gavel (her own judge). Pop them in on their words; gavel knocks. The low chair in front stays empty.',
    slots: { me: 'the therapist (left, faces right)', p: 'the patient (centre, faces left)', j: 'the judge (right, high, faces left)' },
    options: {},
    beats: ['gavel', 'ease_all'],
    focus: () => [540, 880],
    points: () => ({ patient: [560, 920], judge: [870, 640] }),
    draw(t, S) {
      const gv = v(S, 'gavel'); wall(t); lamp(300, 90, 0.7, t, 0.9); picture(420, 300, 180, 140, 8); floor(1400);
      who(S, t, 'j', 870, 720, 0.6, -1, { foot: 1000 }); put(box(710, 880, 400, 560, 10), shade(P.earth, -0.12), 0.5, 2030); put(box(690, 850, 440, 44, 10), P.earth, 0.54, 2031); put(box(760, 960, 260, 330, 10), shade(P.earth, -0.22), 0.52, 2032);
      if (S.v('j', 'in', 1) > 0.5) { ctx.save(); ctx.translate(790, 836); ctx.rotate(-0.7 + 0.7 * Math.abs(Math.cos(gv * Math.PI * 1.5)) * (gv > 0.01 && gv < 0.99 ? 1 : gv > 0.5 ? 1 : 0)); put(box(-90, -12, 100, 16, 5), P.hair, 0.6, 2033); put(box(-118, -36, 44, 64, 10), P.hair, 0.62, 2034); ctx.restore(); }
      put(box(560, 900, 60, 440, 24), P.leaf[1], 0.45, 2035); sit(S, t, 'p', 520, 1190, 0.66, -1, { torso: 330, light: 0.4 }); put(box(400, 1190, 230, 60, 20), P.leaf[1], 0.6, 2036); for (const x of [420, 580]) put(box(x, 1240, 24, 170, 6), P.earth, 0.55, 2037);
      put(box(40, 850, 60, 480, 24), P.leaf[0], 0.45, 2038); sit(S, t, 'me', 165, 1190, 0.72, 1, { torso: 330, light: 0.4 }); put(box(50, 1190, 230, 60, 20), P.leaf[0], 0.6, 2039); ctx.save(); ctx.translate(330, 1070); ctx.rotate(-0.25); put(box(-50, -66, 100, 126, 6), P.cream, 0.75, 2040); for (let i = 0; i < 4; i++) put(box(-34, -42 + i * 24, 66 - (i % 2) * 20, 7, 3), P.leaf[1], 0.76, 2041, { rim: 0, noShadow: true }); ctx.restore(); arm([185, 1040], [296, 1108], 0.62, coatOf(S, 'me'), { by: 40 });
    }
  },

  gather: {
    desc: 'THE BELONGING ENDING. ME stands in the middle; your people come in around her one after another, each with their own small light (people_in), and hers glows (glow). options.set "hills": a quiet hill under a big moon. "fire": sitting-round-the-campfire light in the dark, nobody has to talk.',
    slots: { me: 'in the middle' },
    options: { set: '"hills" (default) or "fire"', people: 'presets of the others, up to 6' },
    beats: ['people_in', 'glow'],
    focus: () => [540, 940],
    points: () => ({ me: [560, 900], fire: [540, 1250] }),
    draw(t, S) {
      const fire = S.opt('set', 'hills') === 'fire', n = v(S, 'come'), g = v(S, 'glow'), ps = S.opt('people', ['man', 'bob', 'woman', 'elder', 'boy', 'bearded']); wall(t);
      disc(fire ? 830 : 540, fire ? 260 : 470, fire ? 80 : 190); if (fire) for (let i = 0; i < 22; i++) { ctx.fillStyle = 'rgba(255,244,232,0.7)'; ctx.beginPath(); ctx.arc(rnd(i * 3.3) * W, rnd(i * 5.1) * 620, 2 + rnd(i) * 2.4, 0, TAU); ctx.fill(); }
      foliageBand(860, { color: mix(P.leaf[2], P.wall, 0.45), seed: 51, r: 110, z: 0.2, amp: 50 }); foliageBand(1040, { color: P.leaf[1], seed: 53, r: 130, z: 0.3, amp: 30 });
      if (fire) softSpot(540, 1180, 720, WARM(), 0.42 + 0.05 * Math.sin(t * 7));
      const pos = [[330, 1000, 0.5, 1], [750, 1000, 0.5, -1], [150, 1040, 0.52, 1], [930, 1040, 0.52, -1], [440, 930, 0.42, 1], [650, 930, 0.42, -1]];
      [4, 5, 0, 1, 2, 3].forEach((i) => { const k = clamp(n * 6 - i); if (k <= 0.02 || !ps[i]) return; const [x, y, s, f] = pos[i], e = eio(k), yy = y + (1 - e) * 90, kidP = ps[i] === 'boy' || ps[i] === 'child', ks = kidP ? s * 0.82 : s; ctx.save(); ctx.globalAlpha = clamp(k * 1.5); person(x, yy + (kidP ? 60 : 0), ks, t, { preset: ps[i], facing: f, phase: i * 1.3, flow: 0.25, muted: 0.08, smile: e, closed: e > 0.9 && i % 2 === 0 }); innerLight(x + 58 * ks * f, yy + (kidP ? 60 : 0) + 74 * ks, 15, t, e); ctx.restore(); });
      softSpot(560, 1020, 300, WARM(), 0.4 * g); who(S, t, 'me', 520, 1040, 0.66, 1, { foot: 1600, light: 0.5 + 0.7 * g });
      foliageBand(1330, { color: P.leaf[0], seed: 57, r: 130, z: 0.6, amp: 24 });
      if (fire) { for (const [a, b] of [[[430, 1330], [650, 1280]], [[430, 1280], [650, 1330]]]) put(ribbon([a, b], 34), P.earth, 0.72, 2050); for (const [w, h, c, sd] of [[80, 190, P.scarf, 0], [56, 140, mix(P.scarf, WARM(), 0.55), 1], [30, 86, WARM(), 2]]) { const f = Math.sin(t * 8 + sd * 2) * 10; put(closedSmooth([[540 - w, 1286], [540 - w * 0.8, 1286 - h * 0.45], [540 + f, 1286 - h], [540 + w * 0.8, 1286 - h * 0.4], [540 + w, 1286], [540, 1300]]), c, 0.74 + sd * 0.02, 2052 + sd); } }
      dust(t, { n: 18, alpha: 0.4 + 0.4 * g });
    }
  },

  // ───────── WAVE 2 (2026-12-24, MW11-MW20) ─────────
  yarn: {
    desc: 'ME (left) has a tangle of wool above her head; OTHER (right) quietly winds it into a ball (wind_wool). options.nest: at the end the wool has become a big soft nest and both sit in it.',
    slots: { me: 'under the tangle (left, faces right)', other: 'the one winding (right, faces left)' },
    options: { nest: 'true = both sit in a wool nest' },
    beats: ['wind_some', 'wind_wool', 'nest_glow'],
    focus: () => [540, 880],
    points: () => ({ tangle: [360, 520], ball: [690, 1090] }),
    draw(t, S) {
      const w = clamp(v(S, 'wound')), wool = P.scarf; wall(t);
      if (S.opt('nest', false)) {
        const g = v(S, 'nestg'); windowFrame(380, 150, 320, 420, t, { night: true }); softSpot(540, 980, 620, WARM(), 0.3 + 0.35 * g); floor(1330);
        const ring = (y0, rx, ry, a0, a1, n, sd) => { for (let i = 0; i < n; i++) { const q = i / n, pts = [...Array(26)].map((_, j) => { const a = lerp(a0, a1, j / 25); return [540 + Math.cos(a) * (rx - q * 26 + Math.sin(j * 1.3 + i * 2) * 13), y0 + q * 190 + Math.sin(a) * (ry - q * 20) + Math.sin(j * 1.7 + i) * 7]; }); sheet(ribbon(pts, 30), i % 3 === 1 ? shade(wool, 0.12) : i % 3 ? wool : P.scarfDark, { z: 0.5, seed: sd + i, shadowScale: 0.6 }); } };
        ring(1050, 440, 90, Math.PI, TAU, 4, 2100);
        ctx.save(); { const c = new Path2D(); c.rect(-300, -300, W + 600, 1480); ctx.clip(c); } who(S, t, 'me', 385, 955, 0.74, 1, { foot: 1180, light: 0.4 + 0.5 * g }); who(S, t, 'other', 715, 955, 0.74, -1, { foot: 1180 }); ctx.restore();
        ring(1100, 450, 110, 0, Math.PI, 8, 2110);
        put(ribbon([...Array(12)].map((_, i) => [900 + i * 18, 1330 + Math.sin(i * 0.9) * 14]), 13), wool, 0.6, 2125); return;
      }
      lamp(620, 60, 0.7, t, 0.8); floor(1480); softSpot(370, 520, 330, P.cream, 0.2);
      const R = lerp(205, 26, eio(w)), pts = [...Array(150)].map((_, i) => { const a = i * 0.71 + Math.sin(t * 0.6 + i) * 0.03; return [360 + Math.cos(a) * R * (0.45 + 0.55 * Math.sin(i * 1.13)) * 1.15, 505 + Math.sin(a * 1.31) * R * (0.5 + 0.45 * Math.cos(i * 0.77)) * 0.85]; });
      if (w < 0.98) sheet(ribbon(pts.slice(0, Math.max(8, Math.round(150 * (1 - w * 0.9)))), 11), wool, { z: 0.5, seed: 2130, shadowScale: 0.5 });
      const bx = 672, by = 1080, br = 46 + 62 * w;
      if (w < 0.98) put(ribbon([[360 + R * 0.7, 520], [560, 700 + Math.sin(t) * 8], [bx, by - br]], 10), wool, 0.6, 2131);
      who(S, t, 'me', 255, 1010, 0.8, 1, { foot: 1800, light: 0.2 + 0.5 * w }); who(S, t, 'other', 860, 1000, 0.82, -1, { foot: 1800 });
      put(circlePath(bx, by, br), wool, 0.7, 2132); for (let i = 0; i < 5; i++) put(ribbon([...Array(9)].map((_, j) => { const a = lerp(-1.2, 1.2, j / 8) + i * 0.7 + w * 5; return [bx + Math.cos(a) * br * 0.84, by + Math.sin(a) * br * (0.2 + i * 0.15)]; }), 6), i % 2 ? P.scarfDark : shade(wool, 0.14), 0.72, 2133 + i, { rim: 0, shadowScale: 0.3 });
      arm([830, 1100], [bx + br * 0.8, by + 26], 0.8, coatOf(S, 'other'), { by: 60 });
    }
  },

  endpage: {
    desc: 'One short reply in her hand, and the pages write themselves: write_ending sends sheets up out of ME one after another until the last big page says THE END, long before anything happened.',
    slots: { me: 'left, looking up (faces right)' }, options: {}, beats: ['write_ending'],
    focus: () => [560, 800], points: () => ({ last: [700, 470], phone: [560, 1160] }),
    draw(t, S) {
      const k = clamp(v(S, 'wend')); wall(t); floor(1500); softSpot(680, 480, 420, P.cream, 0.2 * k);
      for (let i = 0; i < 9; i++) { const q = eio(clamp(k * 1.7 - i * 0.09)); if (q < 0.02) continue; const a = -2.75 + i * 0.36, x = lerp(400, 640 + Math.cos(a) * 350, q), y = lerp(880, 510 + Math.sin(a) * 300, q); ctx.save(); ctx.translate(x, y + Math.sin(t + i) * 6); ctx.rotate((rnd(i * 3) - 0.5) * 0.7 * q); ctx.scale(0.3 + 0.7 * q, 0.3 + 0.7 * q); put(box(-62, -80, 124, 160, 4), mix(P.cream, P.wall, 0.22), 0.45, 2140 + i); for (let j = 0; j < 5; j++) put(box(-42, -52 + j * 24, 84 - (j * 17 + i * 11) % 36, 7, 3), P.leaf[1], 0.46, 2150, { rim: 0, noShadow: true }); ctx.restore(); }
      const e = eob(clamp(k * 2.4 - 1.3)); if (e > 0.02) { ctx.save(); ctx.translate(690, 490); ctx.rotate(0.03 + Math.sin(t * 0.8) * 0.01); ctx.scale(e, e); put(box(-165, -205, 330, 410, 6), P.cream, 0.7, 2160); moodCloud(0, -70, 0.62, t, { heavy: 1, rain: 0.7 }); ctx.fillStyle = P.eye; ctx.textAlign = 'center'; ctx.font = "800 58px 'Fraunces', serif"; ctx.fillText('THE END', 0, 130); ctx.restore(); }
      who(S, t, 'me', 300, 1090, 0.86, 1, { foot: 1800, light: 0.3, pose: { tilt: 0.1 + S.v('me', 'tilt', 0) } });
      arm([330, 1200], [540, 1230], 0.84, coatOf(S, 'me'), { by: 60 }); handset(572, 1165, 0.9, 0.9, { rot: 0.12, draw: (s) => { put(box(-30 * s, -30 * s, 44 * s, 36 * s, 12 * s), P.leaf[2], 0.75, 2161); ctx.fillStyle = P.eye; ctx.textAlign = 'center'; ctx.font = `700 ${24 * s}px 'Fraunces', serif`; ctx.fillText('ok', -8 * s, -5 * s); } });
    }
  },

  jigsaw: {
    desc: 'A big nine-piece puzzle on the wall between two people, its middle piece missing. OTHER holds it: piece_in slides it into place (the missing piece, as if it costs nothing).',
    slots: { me: 'left (faces right)', other: 'right (faces left), holds the piece' }, options: {}, beats: ['piece_in'],
    focus: () => [540, 820], points: () => ({ hole: [540, 560] }),
    draw(t, S) {
      const k = eio(clamp(v(S, 'piece'))), C = 150, cx = 540, cy = 560; wall(t); floor(1480); softSpot(cx, cy, 480, WARM(), 0.12 + 0.35 * k);
      const pc = (x, y, col, sd, z) => { const p = new Path2D(); p.roundRect(x - C / 2, y - C / 2, C, C, 12); put(p, col, z, sd); put(circlePath(x + C / 2, y, 25), col, z, sd, { noShadow: true, rim: 0 }); put(circlePath(x, y - C / 2, 25), col, z, sd, { noShadow: true, rim: 0 }); };
      put(box(cx - 1.5 * C - 44, cy - 1.5 * C - 44, 3 * C + 88, 3 * C + 88, 14), shade(P.wallDeep, -0.2), 0.3, 2170);
      for (let j = 2; j >= 0; j--) for (let i = 0; i < 3; i++) if (i !== 1 || j !== 1) { ctx.save(); ctx.clip(box(cx - 1.5 * C - 6, cy - 1.5 * C - 6, 3 * C + 12, 3 * C + 12, 14)); pc(cx + (i - 1) * C, cy + (j - 1) * C, [P.leaf[2], P.cream, P.leaf[3]][(i + j * 2) % 3], 2171 + i + j * 3, 0.42); ctx.restore(); }
      if (k < 0.99) put(box(cx - C / 2 + 4, cy - C / 2 + 4, C - 8, C - 8, 12), shade(P.wallDeep, -0.3), 0.3, 2180, { noShadow: true });
      who(S, t, 'me', 190, 1040, 0.8, 1, { foot: 1800, light: 0.3 + 0.6 * k }); who(S, t, 'other', 890, 1040, 0.82, -1, { foot: 1800 });
      const x = lerp(625, cx, k), y = lerp(1090, cy, k); if (k < 0.75) arm([860, 1140], [lerp(x + 60, 720, k), lerp(y + 60, 900, k)], 0.8, coatOf(S, 'other'), { by: 40 }); else arm([860, 1140], [lerp(720, 750, (k - 0.75) * 4), lerp(900, 1180, (k - 0.75) * 4)], 0.8, coatOf(S, 'other'), { by: 50 });
      ctx.save(); ctx.translate(x, y); ctx.rotate((1 - k) * 0.25); pc(0, 0, P.scarf, 2181, 0.75); heart(0, 0, 36, { color: P.cream, z: 0.8 }); ctx.restore();
    }
  },

  couch: {
    desc: 'A big soft sofa at home. ME left, OTHER right, optional KID between them, optional F2 standing behind. blanket lays one blanket over both laps. options.item on the low table: mugs, stone (an ugly grey stone, unwrapped), clock. options.tv: the light of a film flickers on them.',
    slots: { me: 'left on the sofa (faces right)', other: 'right on the sofa (faces left)', kid: 'optional, between them', f2: 'optional, standing behind' },
    options: { item: '"mugs", "stone" or "clock"', tv: 'true = film light', night: 'window night (default true)' },
    beats: ['blanket', 'ease_all'],
    focus: () => [540, 920], points: () => ({ item: [540, 1260] }),
    draw(t, S) {
      const bl = eio(clamp(v(S, 'blanket'))), it = S.opt('item', null), tv = S.opt('tv', false); wall(t);
      if (!tv) { windowFrame(390, 170, 300, 420, t, { night: S.opt('night', true) }); lamp(130, 230, 0.8, t, 0.9); picture(790, 290, 170, 200, 11); } else { picture(180, 300, 190, 150, 12); picture(700, 260, 170, 210, 13); ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 0.3; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.globalAlpha = 1; softSpot(540, 1180, 720, P.cream, 0.3 + 0.07 * Math.sin(t * 5) + 0.04 * Math.sin(t * 13)); }
      floor(1390); who(S, t, 'f2', 545, 800, 0.56, -1, { foot: 1100 });
      put(box(110, 850, 860, 420, 80), P.leaf[1], 0.4, 2190); for (const x of [120, 540]) put(box(x, 1130, 415, 150, 36), P.leaf[2], 0.46, 2191 + x % 7);
      sit(S, t, 'kid', 545, 1190, 0.5, 1, { torso: 270 });
      sit(S, t, 'other', 770, 1190, 0.78, tv ? 1 : -1, { torso: 330, light: 0.2 }); sit(S, t, 'me', 310, 1190, ['child', 'boy'].includes(S.look('me').preset) || S.look('me').castChild ? 0.56 : 0.78, 1, { torso: 330, light: 0.4 });
      for (const x of [60, 920]) put(box(x, 1010, 110, 330, 46), P.leaf[1], 0.66, 2200 + x % 7);
      if (bl > 0.02) { const y = lerp(1420, 1100, bl); sheet(closedSmooth([[190, y + 20], [360, y - 14], [540, y + 24], [720, y - 14], [890, y + 20], [900, 1330], [740, 1366], [540, 1340], [340, 1366], [180, 1330]]), P.scarf, { z: 0.7, seed: 2205, alpha: bl < 0.98 ? bl : undefined }); for (let i = 0; i < 4 && bl > 0.9; i++) put(ribbon([[200, y + 70 + i * 48], [540, y + 84 + i * 48], [880, y + 70 + i * 48]], 8), P.cream, 0.71, 2206 + i, { rim: 0, noShadow: true, alpha: 0.5 }); }
      if (it) { put(box(330, 1300, 420, 30, 12), P.earth, 0.74, 2210); for (const x of [360, 700]) put(box(x, 1326, 22, 90, 5), shade(P.earth, -0.15), 0.72, 2211); }
      if (it === 'mugs') { mug(460, 1300, 0.6, t); mug(620, 1300, 0.6, t); }
      if (it === 'stone') stone(540, 1300, 0.8, t);
      if (it === 'clock') { put(circlePath(540, 1236, 62), P.earth, 0.76, 2212); put(circlePath(540, 1236, 50), P.cream, 0.77, 2213); const a = t * 0.5; put(ribbon([[540, 1236], [540 + Math.cos(a) * 36, 1236 + Math.sin(a) * 36]], 6), P.eye, 0.78, 2214, { rim: 0 }); put(ribbon([[540, 1236], [540, 1210]], 8), P.eye, 0.78, 2215, { rim: 0 }); }
    }
  },

  evidence: {
    desc: 'PLAYFUL. A cork board of evidence against the quiet one: exhibit1 (a photo of her howling with laughter), exhibit2 (a voice note), exhibit3 (a traffic cone nobody can explain). ME (left) is the best friend presenting it; HER (right) looks innocent. lock_note puts a padlock on the voice note while the sound still leaks out.',
    slots: { me: 'the best friend (left, faces right)', her: 'the quiet one (right, faces left)' }, options: {}, beats: ['exhibit1', 'exhibit2', 'exhibit3', 'lock_note'],
    focus: () => [540, 760], points: () => ({ board: [540, 500], note: [540, 500] }),
    draw(t, S) {
      const lk = eob(clamp(v(S, 'lockn'))); wall(t); floor(1480); put(box(90, 210, 900, 610, 18), P.earth, 0.3, 2220); put(box(118, 238, 844, 554, 10), mix(P.earth, P.wallLight, 0.45), 0.32, 2221);
      const X = [260, 540, 820]; if (v(S, 'exh') > 1) put(ribbon([[260, 300], [400, 330], [540, 300]], 6), P.scarf, 0.66, 2222); if (v(S, 'exh') > 2) put(ribbon([[540, 300], [680, 330], [820, 300]], 6), P.scarf, 0.66, 2223);
      X.forEach((x, i) => { const k = pop(S, 'exh', i); if (k < 0.02) return; ctx.save(); ctx.translate(x, 500); ctx.rotate([-0.05, 0.02, 0.06][i] + Math.sin(t * 0.8 + i) * 0.008); ctx.scale(k, k);
        put(box(-116, -170, 232, 340, 6), P.cream, 0.5, 2224 + i);
        if (i === 0) { ctx.save(); ctx.clip(box(-98, -152, 196, 226, 3)); ctx.fillStyle = P.leaf[2]; ctx.fillRect(-98, -152, 196, 226); softSpot(0, -40, 150, WARM(), 0.5); person(-14, 50, 0.44, t, { ...anon(S.look('her')), laugh: 1, closed: true, smile: 1, tilt: -0.2, flow: 0.6 }); ctx.restore(); }
        if (i === 1) { put(box(-62, -146, 124, 214, 18), P.eye, 0.6, 2228); put(box(-50, -130, 100, 182, 8), mix(P.cream, P.leaf[2], 0.35), 0.61, 2229); put(circlePath(0, -84, 24), P.scarf, 0.62, 2230); put(poly([[-7, -97], [14, -84], [-7, -71]]), P.cream, 0.63, 2231); for (let j = 0; j < 9; j++) { const h = 10 + 34 * Math.abs(Math.sin(j * 1.9 + t * 4)); put(box(-42 + j * 10, -10 - h / 2, 6, h, 3), P.leaf[0], 0.62, 2232, { rim: 0, noShadow: true }); }
          if (lk > 0.02) { ctx.save(); ctx.translate(0, 10); ctx.rotate(Math.sin(t * 11) * 0.05); ctx.scale(lk, lk); const sh = new Path2D(); sh.arc(0, -34, 40, Math.PI, 0); sh.arc(0, -34, 24, 0, Math.PI, true); sh.closePath(); put(sh, P.coat, 0.8, 2233); put(box(-56, -36, 112, 88, 14), WARM(), 0.82, 2234); put(circlePath(0, 2, 11), P.eye, 0.83, 2235); ctx.restore(); } }
        if (i === 2) { put(box(-80, 40, 160, 26, 8), P.scarfDark, 0.6, 2236); put(poly([[-56, 42], [-14, -130], [14, -130], [56, 42]]), P.scarf, 0.62, 2237); put(poly([[-41, -20], [-29, -68], [29, -68], [41, -20]]), P.cream, 0.63, 2238); }
        ctx.fillStyle = P.eye; ctx.textAlign = 'center'; ctx.font = "800 32px 'Fraunces', serif"; ctx.fillText('EXHIBIT ' + 'ABC'[i], 0, 132); put(circlePath(0, -170, 13), P.scarf, 0.7, 2239); ctx.restore(); });
      if (lk > 0.3) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) put(ribbon([...Array(6)].map((_, j) => { const a = (d > 0 ? 0 : Math.PI) - 0.5 + j * 0.2, r = 140 + i * 30 + Math.sin(t * 6) * 5; return [540 + Math.cos(a) * r, 490 + Math.sin(a) * r]; }), 7), P.scarf, 0.7, 2240, { rim: 0 });
      who(S, t, 'her', 850, 1130, 0.76, -1, { foot: 1900 }); who(S, t, 'me', 220, 1110, 0.8, 1, { foot: 1900, over: () => arm([250, 1210], [400, 900], 0.8, coatOf(S, 'me'), { by: 50 }) });
    }
  },

  burst: {
    desc: 'ME (left) stands neat and faded among polite people; when OTHER arrives (enter_right) burst_out throws bright paper shapes everywhere and ME gets all her colour back. options.word: one private word in a bubble between them (word_pop) while F1 and F2 behind only have question marks.',
    slots: { me: 'left (faces right)', other: 'right (faces left)', f1: 'polite stranger, back left', f2: 'polite stranger, back right' }, options: { word: 'the private word, e.g. "SPOON"' }, beats: ['burst_out', 'word_pop'],
    focus: () => [540, 860], points: () => ({ middle: [540, 640] }),
    draw(t, S) {
      const k = clamp(v(S, 'burst')), wd = eob(clamp(v(S, 'wordp'))), w = S.opt('word', null); wall(t); floor(1470); softSpot(540, 700, 640, WARM(), 0.4 * Math.max(k, wd));
      who(S, t, 'f1', 110, 850, 0.46, 1, { foot: 1400, pose: { muted: 0.35 } }); who(S, t, 'f2', 975, 850, 0.46, -1, { foot: 1400, pose: { muted: 0.35 } });
      if (w && wd > 0.4) [[190, 600], [890, 600]].forEach(([x, y], i) => { ctx.save(); ctx.translate(x, y + Math.sin(t * 1.4 + i) * 5); ctx.scale(clamp(wd * 1.6 - 0.6), clamp(wd * 1.6 - 0.6)); put(circlePath(0, 0, 46), mix(P.cream, P.wall, 0.25), 0.5, 2250 + i); ctx.fillStyle = P.leaf[0]; ctx.textAlign = 'center'; ctx.font = "800 60px 'Fraunces', serif"; ctx.fillText('?', 0, 21); ctx.restore(); });
      const C = [P.scarf, P.cream, WARM(), P.leaf[3], P.blush, P.leaf[0]];
      if (k > 0.01) for (let i = 0; i < 60; i++) { const a = rnd(i * 3.1) * TAU, r = (230 + rnd(i * 7.7) * 640) * eo2(k), x = 540 + Math.cos(a) * r, y = 640 + Math.sin(a) * r * 0.95 + Math.sin(t * 0.8 + i) * 10; if (y > 1330) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(i) * 6 + Math.sin(t * 0.5 + i) * 0.3); const z = 14 + rnd(i * 5) * 18, c = C[i % 6]; if (i % 4 === 0) put(circlePath(0, 0, z * 0.8), c, 0.55, 2255 + i % 9); else if (i % 4 === 1) put(poly([[-z, z * 0.7], [z, z * 0.7], [0, -z]]), c, 0.55, 2255 + i % 9); else if (i % 4 === 2) put(box(-z, -z * 0.35, z * 2, z * 0.7, 5), c, 0.55, 2255 + i % 9); else heart(0, 0, z * 0.9, { color: c, z: 0.55 }); ctx.restore(); }
      who(S, t, 'other', 800, 1000, 0.82, -1, { foot: 1800 }); who(S, t, 'me', 285, 1000, 0.82, 1, { foot: 1800, light: 0.8 * k, pose: w ? {} : { muted: 0.6 * (1 - k) } });
      if (w && wd > 0.02) { ctx.save(); ctx.translate(540, 520); ctx.scale(wd, wd); ctx.rotate(Math.sin(t * 2) * 0.02); say(0, 0, 2.1, 1, P.cream, { t, star: 0.001, seed: 2270 }); ctx.fillStyle = P.scarfDark; ctx.textAlign = 'center'; ctx.font = "900 92px 'Fraunces', serif"; ctx.fillText(w, 0, 26); ctx.restore(); }
    }
  },

  lighthouse: {
    desc: 'ME among people with a tiny lighthouse on top of her head, its beam always sweeping round the room to check every face. beam_off: it switches off and she is simply there.',
    slots: { me: 'centre (faces right)', other: 'optional: the one it switches off for (right, faces left)' }, options: { crowd: 'faded people behind, 0-6 (default 6)' }, beats: ['beam_off'],
    focus: () => [540, 820], points: () => ({ lamp: [440, 590] }),
    draw(t, S) {
      const off = clamp(v(S, 'beamoff')), on = 1 - off, x = S.has('other') ? 330 : 440, y = 1040; wall(t); ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 0.35; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.globalAlpha = 1; floor(1480);
      [[90, 960, 0.5, 1], [955, 960, 0.5, -1], [240, 900, 0.44, 1], [800, 900, 0.44, -1], [655, 930, 0.42, -1], [540, 880, 0.4, 1]].slice(0, S.opt('crowd', 6)).forEach(([a, b, s, f], i) => person(a, b, s, t, { preset: ['man', 'woman', 'bearded', 'elder', 'boy', 'figure'][i], castChild: false, facing: f, muted: 0.4, blush: 0, phase: i, flow: 0.15 }));
      who(S, t, 'other', 800, 1010, 0.84, -1, { foot: 1800 });
      const L = [x + 14, 592]; if (on > 0.02) { const a = Math.sin(t * 0.9) * 0.62 + 0.12, d = 1; ctx.save(); const g = ctx.createRadialGradient(L[0], L[1], 20, L[0], L[1], 900); g.addColorStop(0, 'rgba(255,226,160,0.75)'); g.addColorStop(1, 'rgba(255,226,160,0)'); ctx.fillStyle = g; ctx.globalAlpha = on; for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(L[0] + s * Math.cos(a - 0.17) * 1100, L[1] + d * Math.sin(a - 0.17) * 1100); ctx.lineTo(L[0] + s * Math.cos(a + 0.17) * 1100, L[1] + d * Math.sin(a + 0.17) * 1100); ctx.fill(); } ctx.restore(); }
      put(poly([[x - 34, 812], [x + 62, 812], [x + 42, 628], [x - 14, 628]]), P.cream, 0.6, 2280); for (const q of [0, 1]) put(poly([[x - 28 + q * 9, 778 - q * 74], [x + 56 - q * 9, 778 - q * 74], [x + 53 - q * 9, 742 - q * 74], [x - 24 + q * 9, 742 - q * 74]]), P.scarf, 0.61, 2281 + q);
      put(box(x - 26, 616, 80, 16, 5), P.eye, 0.62, 2284); put(box(x - 12, 568, 52, 50, 8), mix(P.wallDeep, WARM(), on), 0.62, 2285); if (on > 0.02) softSpot(L[0], L[1], 90, WARM(), 0.8 * on); put(poly([[x - 26, 570], [x + 54, 570], [x + 14, 530]]), P.scarfDark, 0.63, 2286);
      who(S, t, 'me', x, y, 0.88, 1, { foot: 1900, light: 0.2 + 0.7 * off });
    }
  },

  hanger: {
    desc: 'PLAYFUL. The polite version of ME hangs on a coat rail like a pressed coat with a tag that says MANNERS (hang_up drops it on the rail), while the real ME and OTHER are helpless with laughter beside it.',
    slots: { me: 'middle (faces right)', other: 'right (faces left)', f2: 'optional, behind them' }, options: {}, beats: ['hang_up'],
    focus: () => [540, 880], points: () => ({ coat: [250, 760] }),
    draw(t, S) {
      const k = eob(clamp(v(S, 'hang'))); wall(t); softSpot(720, 860, 520, WARM(), 0.3); floor(1440); put(box(70, 420, 22, 1000, 8), P.earth, 0.4, 2290); put(box(410, 420, 22, 1000, 8), P.earth, 0.4, 2291); put(box(50, 408, 404, 24, 10), shade(P.earth, -0.12), 0.42, 2292);
      if (k > 0.02) { ctx.save(); ctx.translate(250, 432); ctx.rotate(Math.sin(t * 1.1) * 0.035 * (2 - k)); ctx.translate(0, (1 - k) * -260); put(ribbon([[0, -4], [0, 40]], 8), P.eye, 0.5, 2293, { rim: 0 }); put(ribbon([[-104, 92], [0, 38], [104, 92]], 13), P.earth, 0.5, 2294);
        const g = mix(P.leaf[2], P.wall, 0.35); put(closedSmooth([[-112, 96], [0, 62], [112, 96], [140, 420], [128, 640], [0, 662], [-128, 640], [-140, 420]]), g, 0.55, 2295); put(ribbon([[0, 80], [2, 360], [0, 650]], 5), shade(g, -0.2), 0.56, 2296, { rim: 0, noShadow: true }); for (let i = 0; i < 4; i++) put(circlePath(20, 190 + i * 96, 9), P.cream, 0.57, 2297 + i);
        for (const d of [-1, 1]) { put(poly([[0, 74], [d * 58, 84], [d * 34, 150]]), P.cream, 0.58, 2301); put(closedSmooth([[d * 108, 100], [d * 150, 180], [d * 158, 440], [d * 112, 444], [d * 98, 220]]), shade(g, -0.05), 0.57, 2303 + d); }
        ctx.save(); ctx.translate(-6, 330); ctx.rotate(-0.08); put(box(-86, -34, 172, 68, 8), P.cream, 0.7, 2306); ctx.fillStyle = P.eye; ctx.textAlign = 'center'; ctx.font = "800 31px 'Fraunces', serif"; ctx.fillText('MANNERS', 0, 11); ctx.restore(); ctx.restore(); }
      who(S, t, 'f2', 720, 890, 0.5, -1, { foot: 1500 }); who(S, t, 'other', 925, 1010, 0.76, -1, { foot: 1800 }); who(S, t, 'me', 570, 1010, 0.76, 1, { foot: 1800, light: 0.8 });
    }
  },

  milk: {
    desc: 'A kitchen table. KID (right) has a glass of milk; spill tips it over. held_breath: behind the PARENT the old red shouts rise for one second; towel: they vanish and a towel comes instead. options.hall: a dark hallway on the left where an old noise comes from; noise_end crumbles it at the threshold and the doorway turns warm.',
    slots: { me: 'the parent (left, faces right)', kid: 'the child behind the table (faces left)', f2: 'optional second child' }, options: { hall: 'true = the old hallway on the left' }, beats: ['spill', 'held_breath', 'towel', 'noise_end'],
    focus: () => [540, 900], points: () => ({ glass: [560, 1090], hall: [130, 800] }),
    draw(t, S) {
      const hall = S.opt('hall', false), sp = eio(clamp(v(S, 'spill'))), tw = eio(clamp(v(S, 'towel'))), hb = clamp(v(S, 'breath')) * (1 - tw), en = clamp(v(S, 'nend')); wall(t); windowFrame(620, 190, 300, 380, t, { night: false }); lamp(470, 70, 0.7, t, 0.9); floor(1440);
      if (hall) {
        put(box(-60, 360, 330, 1080, 6), shade(P.wallDeep, -0.1), 0.3, 2310); ctx.save(); ctx.clip(box(-60, 390, 296, 1050, 4)); ctx.fillStyle = mix(NIGHT(), mix(P.wallLight, WARM(), 0.7), en); ctx.fillRect(-60, 380, 310, 1070); ctx.restore(); if (en > 0.02) softSpot(120, 900, 420, WARM(), 0.45 * en);
        [[70, 560, 62], [150, 740, 78], [60, 900, 58], [160, 1050, 50]].forEach(([x, y, r], i) => { const q = clamp(en * 1.8 - i * 0.2), p = (Math.sin(t * 2.6 + i * 2) + 1) / 2; if (q < 0.4) shout(x + p * 12, y, r * (0.85 + 0.2 * p) * (1 - q), 2311 + i, i % 2 ? P.scarf : P.scarfDark, 1, i); for (let j = 0; j < 5; j++) if (q > 0.05) { const xx = x + (j - 2) * 26 + 40 * q, yy = lerp(y + (j % 2) * 20, 1412 + (j % 3) * 8, q * q); put(poly([[xx - 10, yy + 7], [xx + 10, yy + 7], [xx, yy - 10]]), mix(P.scarf, P.cream, 0.5 * q), 0.6, 2316 + j); } });
      }
      const px = hall ? 440 : 235, kx = hall ? 745 : 770;
      if (hb > 0.02) [[120, 640, 80], [330, 560, 70], [90, 850, 56], [430, 720, 46]].forEach(([x, y, r], i) => shout(x, y, r * (0.8 + 0.2 * Math.sin(t * 7 + i)) * eob(hb), 2322 + i, i % 2 ? P.scarf : P.scarfDark, clamp(hb), i));
      who(S, t, 'f2', 935, 985, 0.4, -1, { foot: 1200, pose: { castChild: false } }); who(S, t, 'kid', kx, 960, 0.54, -1, { foot: 1200, pose: { castChild: false }, light: 0.3 });
      const TX = hall ? 600 : 400; put(box(TX, 1130, 1160 - TX, 40, 10), P.earth, 0.6, 2330); for (const x of [TX + 40, 960]) put(box(x, 1166, 30, 290, 5), shade(P.earth, -0.15), 0.56, 2331);
      const gx = hall ? 700 : 600, pud = sp * (1 - tw * 0.95); if (pud > 0.03) { const w = 170 * pud; put(closedSmooth([[gx - w, 1126], [gx - w * 0.5, 1116], [gx + w * 0.7, 1116], [gx + w, 1128], [gx + w * 0.4, 1138], [gx - w * 0.6, 1138]]), '#FFFDF8', 0.66, 2333); for (const [dx, l] of [[-70, 90], [10, 150], [60, 64]]) if (pud > 0.5) put(ribbon([[gx + dx, 1130], [gx + dx, 1130 + l * (pud - 0.5) * 2]], 16), '#FFFDF8', 0.66, 2334, { rim: 0 }); }
      ctx.save(); ctx.translate(gx - 26, 1130); ctx.rotate(-1.52 * sp * (1 - tw * 0)); ctx.translate(26, 0); put(box(-34, -104, 60, 104, 8), mix(P.cream, P.wall, 0.4), 0.7, 2336, { alpha: 0.85 }); if (sp < 0.6) put(box(-29, -80, 50, 75, 6), '#FFFDF8', 0.71, 2337); ctx.restore();
      who(S, t, 'me', px, 960, 0.84, 1, { foot: 1800, light: 0.4 + 0.4 * Math.max(tw, en) });
      if (tw > 0.02) { const x = lerp(430, gx - 30, tw); arm([px + 30, 1070], [x - 60, 1100], 0.82, coatOf(S, 'me'), { by: 60 }); put(closedSmooth([[x - 90, 1112], [x - 60, 1076], [x + 10, 1090], [x + 80, 1074], [x + 104, 1120], [x + 60, 1136], [x - 70, 1136]]), P.leaf[3], 0.76, 2338); put(ribbon([[x - 60, 1096], [x + 80, 1098]], 8), P.scarf, 0.77, 2339, { rim: 0, noShadow: true }); }
    }
  },

  oldhouse: {
    desc: 'Night. A crooked dark house on a hill with red windows, still shouting (house_loud). In front ME, a parent, walks away from it holding a lantern and the hand of a small KID; house_far makes it smaller and quieter.',
    slots: { me: 'the grown-up (faces right)', kid: 'the child beside them (faces right)' }, options: {}, beats: ['house_loud', 'house_far'],
    focus: () => [540, 880], points: () => ({ house: [330, 560] }),
    draw(t, S) {
      const l = clamp(v(S, 'hsl', 0.4)), f = eio(clamp(v(S, 'hsf'))); wall(t); disc(870, 230, 70); foliageBand(960, { color: mix(P.leaf[2], P.wall, 0.4), seed: 61, r: 120, z: 0.2, amp: 60 });
      ctx.save(); ctx.translate(lerp(340, 220, f), 900); ctx.scale(lerp(1, 0.55, f), lerp(1, 0.55, f)); crooked(0, 0, 1, t, l * (1 - f * 0.7)); ctx.restore();
      foliageBand(1130, { color: P.leaf[1], seed: 63, r: 130, z: 0.4, amp: 36 }); softSpot(700, 1160, 420, WARM(), 0.5);
      const b = Math.abs(Math.sin(t * 2.2)) * 5; who(S, t, 'me', 560, 930 - b, 0.7, 1, { foot: 1700, light: 0.5 }); kid(S, t, 'kid', 830, 1440 + b - 5, 0.42, 1, { light: 0.4 });
      foliageBand(1370, { color: P.leaf[0], seed: 67, r: 120, z: 0.6, amp: 20 });
      arm([600, 1020], [752, 1150], 0.66, coatOf(S, 'me'), { by: 20 });
      put(ribbon([[520, 1080], [500, 1130]], 5), P.eye, 0.7, 2350, { rim: 0 }); lanternAt(500, 1180, 0.55, t, 1);
    }
  },

  knock: {
    desc: 'A house cut open: a dark hallway on the left, a child\'s bright room on the right, a closed door between. ME, the parent, knocks before coming in (knock_soft); the child looks up and the door opens (let_in).',
    slots: { me: 'the parent in the hallway (faces right)', kid: 'the child in the room (faces left)' }, options: {}, beats: ['knock_soft', 'let_in'],
    focus: () => [540, 880], points: () => ({ door: [520, 900] }),
    draw(t, S) {
      const kn = v(S, 'knock'), op = eio(clamp(v(S, 'letin'))); wall(t); ctx.fillStyle = NIGHT(); ctx.globalAlpha = 0.5 * (1 - op * 0.5); ctx.fillRect(-300, -300, 820, H + 600); ctx.globalAlpha = 1; softSpot(810, 860, 460, WARM(), 0.42);
      put(box(490, -40, 60, 520, 4), shade(P.wallDeep, -0.25), 0.4, 2360); windowFrame(680, 220, 260, 320, t, { night: true }); floor(1400);
      put(box(620, 700, 340, 22, 6), P.earth, 0.36, 2361); [[660, P.scarf], [720, P.cream], [780, P.leaf[3]]].forEach(([x, c], i) => put(box(x, 620 - i * 6, 40, 80 + i * 6, 5), c, 0.37, 2362 + i)); put(circlePath(890, 662, 36), P.leaf[2], 0.37, 2365);
      const w = lerp(26, 210, op); put(poly([[508, 480], [508 + w, 480 + op * 36], [508 + w, 1400 + op * 30], [508, 1400]]), P.leaf[1], 0.55, 2366); put(circlePath(508 + w * 0.82, 950, 11), WARM(), 0.6, 2367); if (op > 0.1) softSpot(430, 1000, 380, WARM(), 0.4 * op);
      kid(S, t, 'kid', 840, 1420, 0.46, -1, { light: 0.4 }); for (const [x, y, c] of [[950, 1372, P.scarf], [1000, 1372, P.cream], [975, 1326, P.leaf[3]]]) put(box(x - 23, y - 23, 46, 46, 6), c, 0.6, 2368);
      who(S, t, 'me', 220, 960, 0.84, 1, { foot: 1800, light: 0.4 }); const h = [452 + Math.sin(clamp(kn) * Math.PI * 6) * 14 * (kn < 1 ? 1 : 0) - 50 * op, 900 + 230 * op]; arm([250, 1060], h, 0.8, coatOf(S, 'me'), { by: 70 });
      if (kn > 0.02 && kn < 1.01) for (let i = 0; i < 3; i++) put(ribbon([...Array(6)].map((_, j) => { const a = -0.55 + j * 0.22, r = 60 + i * 30; return [530 + Math.cos(a) * r, 890 + Math.sin(a) * r]; }), 8), P.cream, 0.7, 2370 + i, { rim: 0, alpha: 0.85 * Math.sin(Math.PI * clamp(kn * 1.5 - i * 0.15)) + 0.001 });
    }
  },

  eyelevel: {
    desc: 'ME, the parent, sits down on the floor so their eyes are level with a small KID. offer_sorry: one small warm bubble goes from the parent to the child. options.hole: the parent has a heart-shaped hole in the chest; give_heart: the heart that was never given to them goes to the child.',
    slots: { me: 'the parent, sitting on the floor (left, faces right)', kid: 'the child, standing (right, faces left)' }, options: { hole: 'true = heart-shaped hole in the parent' }, beats: ['offer_sorry', 'give_heart'],
    focus: () => [540, 940], points: () => ({ between: [560, 960] }),
    draw(t, S) {
      const so = eio(clamp(v(S, 'osorry'))), g = eio(clamp(v(S, 'gheart'))), hole = S.opt('hole', false); wall(t); windowFrame(400, 190, 290, 380, t, { night: true }); softSpot(560, 960, 520, WARM(), 0.3); floor(1350);
      put(box(935, 560, 40, 790, 6), P.cream, 0.3, 2380); for (let i = 0; i < 9; i++) put(box(935, 600 + i * 84, i % 2 ? 16 : 26, 6, 2), P.earth, 0.31, 2381, { rim: 0, noShadow: true });
      kid(S, t, 'kid', 770, 1390, 0.5, -1, { light: hole ? 0.05 + 0.9 * clamp(g * 1.5 - 0.5) : 0.3 }); sit(S, t, 'me', 290, 1340, 0.92, 1, { torso: 330, light: 0 });
      const cx = 350, cy = 1130; if (hole) { heart(cx, cy, 62, { color: NIGHT(), z: 0.4 }); const x = lerp(cx, 725, g), y = lerp(cy, 1010, g) - Math.sin(g * Math.PI) * 90; softSpot(x, y, 190, WARM(), 0.6); heart(x, y, lerp(58, 38, g) * (1 + 0.04 * Math.sin(t * 3)), { color: P.scarf, z: 0.85 }); }
      else { arm([320, 1130], [470, 1120], 0.82, coatOf(S, 'me'), { by: 50 }); if (so > 0.01) { const x = lerp(530, 585, so), y = lerp(1040, 790, so); softSpot(x, y, 170, WARM(), 0.5); say(x, y, 0.95 * eob(clamp(so * 3)), 1, P.cream, { t, star: 1 }); } }
    }
  },

  blocks: {
    desc: 'On the floor ME (the parent) and KID build a word with letter blocks: S O R Y. It is spelled wrong; block_in: the child pushes the missing R into place.',
    slots: { me: 'the parent (left, faces right)', kid: 'the child (right, faces left)' }, options: {}, beats: ['block_in'],
    focus: () => [540, 1000], points: () => ({ word: [560, 1290] }),
    draw(t, S) {
      const k = eio(clamp(v(S, 'blockin'))); wall(t); lamp(540, 90, 0.9, t, 0.9); picture(140, 330, 200, 160, 14); picture(740, 300, 170, 200, 15); softSpot(540, 1050, 560, WARM(), 0.35); floor(1330);
      sit(S, t, 'me', 215, 1290, 0.88, 1, { torso: 330, light: 0.4 }); kid(S, t, 'kid', 880, 1390, 0.52, -1, { light: 0.4 });
      const L = [['S', 0, P.scarf], ['O', 1, P.cream], ['R', 2, P.leaf[3]], ['Y', lerp(3, 4, eob(clamp(k * 2))), P.cream]], b = (x, y, r, ch, c, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); put(box(-50, -50, 100, 100, 10), c, 0.8, 2390 + i); put(box(-39, -39, 78, 78, 6), shade(c, 0.06), 0.81, 2396 + i, { shadowScale: 0.2 }); ctx.fillStyle = P.eye; ctx.textAlign = 'center'; ctx.font = "900 66px 'Fraunces', serif"; ctx.fillText(ch, 0, 24); ctx.restore(); };
      L.forEach(([ch, i, c], j) => b(335 + i * 104, 1312, (rnd(j * 3 + 1) - 0.5) * 0.12, ch, c, j)); b(lerp(800, 335 + 3 * 104, k), lerp(1190, 1312, k), lerp(0.4, -0.03, k), 'R', P.scarf, 5); if (k < 0.97) arm([850, 1010], [lerp(812, 700, k), lerp(1150, 1240, k)], 0.46, coatOf(S, 'kid'), { by: 10 });
    }
  },

  housewithin: {
    desc: 'ME very close, and in his chest a round window: inside it stands the loud old house he grew up in, small, with red windows. house_loud2 makes it shout; house_calm: he decides, the shouting stops and the windows turn warm; boy_out: the boy he was steps out of the door. OTHER and KID may lean in from the right.',
    slots: { me: 'the man, close (faces right)', other: 'optional, right (faces left)', kid: 'optional small child, right front' }, options: {}, beats: ['house_loud2', 'house_calm', 'boy_out'],
    focus: () => [540, 900], points: () => ({ house: [500, 1160] }),
    draw(t, S) {
      const l = clamp(v(S, 'hin', 0.5)), c = clamp(v(S, 'hcalm')), bo = eob(clamp(v(S, 'boyout'))), cx = 470, cy = 1160; wall(t); softSpot(480, 820, 620, WARM(), 0.12 + 0.3 * c); windowFrame(760, 200, 250, 380, t, { night: true });
      who(S, t, 'other', 905, 960, 0.8, -1, { foot: 1800 }); who(S, t, 'me', 420, 860, 1.2, 1, { foot: 2200, light: 0 });
      const r = new Path2D(); r.arc(cx, cy, 206, 0, TAU); put(r, P.earth, 0.7, 2400); ctx.save(); ctx.clip(circlePath(cx, cy, 186)); ctx.fillStyle = mix(NIGHT(), mix(P.wallLight, WARM(), 0.5), 0.75 * c); ctx.fillRect(cx - 200, cy - 200, 400, 400); softSpot(cx, cy, 240, c > 0.5 ? WARM() : P.scarf, 0.3); put(closedSmooth([[cx - 220, cy + 110], [cx, cy + 88], [cx + 220, cy + 112], [cx + 220, cy + 240], [cx - 220, cy + 240]]), mix(P.leaf[0], NIGHT(), 0.4 * (1 - c)), 0.3, 2401); ctx.save(); ctx.translate(cx - 10, cy + 112); ctx.scale(0.5, 0.5); crooked(0, 0, 1, t, l * (1 - c), c); ctx.restore(); if (bo > 0.02) person(cx + 78, cy + 118 - 880 * 0.12, 0.12 * bo, t, { preset: 'boy', castChild: false, scarf: true, smile: 1 }); ctx.restore();
      kid(S, t, 'kid', 790, 1470, 0.44, -1, { light: 0.4 });
    }
  },

  handle: {
    desc: 'A dark corridor at night. ME, a big careful man, turns a door handle so slowly that the little sound rings shrink to nothing (turn_slow); the door opens a hand wide and we see who is asleep behind it (open_slow).',
    slots: { me: 'at the door (left, faces right)' }, options: {}, beats: ['turn_slow', 'open_slow'],
    focus: () => [540, 880], points: () => ({ handle: [640, 940] }),
    draw(t, S) {
      const h = clamp(v(S, 'hturn')), o = eio(clamp(v(S, 'hopen'))); wall(t); ctx.fillStyle = NIGHT(); ctx.globalAlpha = 0.35; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.globalAlpha = 1; picture(120, 300, 190, 240, 16); floor(1410);
      put(box(586, 330, 430, 1084, 8), shade(P.wallDeep, -0.2), 0.3, 2410); ctx.save(); ctx.clip(box(616, 360, 370, 1050, 4)); ctx.fillStyle = mix(P.wall, WARM(), 0.35); ctx.fillRect(600, 350, 400, 1070); softSpot(800, 760, 330, WARM(), 0.5); put(circlePath(800, 560, 46), WARM(), 0.3, 2411); put(box(640, 1040, 330, 60, 30), P.cream, 0.4, 2412); put(circlePath(716, 1022, 48), P.skin, 0.45, 2413, { tex: 'paper' }); put(closedSmooth([[668, 1030], [668, 978], [716, 958], [764, 984], [752, 1000], [700, 996], [686, 1034]]), P.hair, 0.47, 2414); put(ribbon([[726, 1026], [736, 1030], [746, 1026]], 4), P.eye, 0.48, 2415, { rim: 0, noShadow: true }); put(closedSmooth([[756, 1046], [850, 1006 + Math.sin(t * 1.4) * 4], [1000, 1030], [1000, 1180], [640, 1180], [650, 1080]]), P.scarf, 0.5, 2416); put(box(620, 1170, 380, 60, 8), P.earth, 0.52, 2417); ctx.restore();
      const x0 = 616 + 215 * o; put(poly([[x0, 360 - 22 * o], [986, 360], [986, 1410], [x0, 1410 + 22 * o]]), P.leaf[1], 0.6, 2418); if (o < 0.5) for (const [a, b] of [[440, 380], [900, 400]]) put(poly([[lerp(x0, 986, 0.2), a], [lerp(x0, 986, 0.82), a], [lerp(x0, 986, 0.82), a + b], [lerp(x0, 986, 0.2), a + b]]), shade(P.leaf[1], -0.1), 0.62, 2419);
      const hx = x0 + 34; put(circlePath(hx, 940, 17), WARM(), 0.7, 2420); put(ribbon([[hx, 940], [hx + 56 * Math.cos(h * 0.9), 940 + 56 * Math.sin(h * 0.9)]], 15), WARM(), 0.71, 2421);
      for (let i = 0; i < 3; i++) { const a0 = (1 - h) * (0.9 - i * 0.22); if (a0 > 0.03) put(ribbon([...Array(7)].map((_, j) => { const a = -2.3 + j * 0.24, r = 64 + i * 32 + Math.sin(t * 5) * 3; return [hx + 10 + Math.cos(a) * r, 930 + Math.sin(a) * r]; }), 8), P.cream, 0.7, 2422 + i, { rim: 0, alpha: a0 }); }
      who(S, t, 'me', 270, 910, 1.0, 1, { foot: 2000, light: 0.4 }); arm([310, 1030], [lerp(hx - 6, 540, o), lerp(975, 1090, o)], 0.95, coatOf(S, 'me'), { by: 90 });
    }
  },

  headlights: {
    desc: 'A boy\'s dark bedroom. car_in: headlights swing across the wall in the shape of the window. ME (a boy) sits up in bed and listens; promise_light: he closes his hands around one small light, a promise nobody else heard.',
    slots: { me: 'the boy, sitting up in bed (faces right)' }, options: {}, beats: ['car_in', 'promise_light'],
    focus: () => [540, 880], points: () => ({ wall: [520, 520], hands: [520, 1080] }),
    draw(t, S) {
      const c = clamp(v(S, 'carin')), p = clamp(v(S, 'promise')); wall(t); ctx.fillStyle = NIGHT(); ctx.globalAlpha = 0.6; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.globalAlpha = 1;
      const x = lerp(-420, 640, eio(c)), a = Math.sin(Math.PI * clamp(c * 0.8 + 0.08)) * (c > 0.005 ? 1 : 0) * (1 - 0.6 * p); if (a > 0.02) { ctx.save(); ctx.globalAlpha = 0.75 * a; ctx.fillStyle = WARM(); for (const d of [0, 1]) for (const q of [0, 1]) { const X = x + d * 175, Y = 330 + q * 215; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + 158, Y - 34); ctx.lineTo(X + 158 + 26, Y + 164); ctx.lineTo(X + 26, Y + 198); ctx.fill(); } ctx.restore(); softSpot(x + 180, 540, 430, WARM(), 0.3 * a); }
      floor(1430); put(box(60, 860, 46, 560, 12), P.earth, 0.4, 2430); put(box(70, 1240, 940, 90, 16), shade(P.earth, -0.1), 0.45, 2431); put(box(90, 1160, 900, 100, 34), P.cream, 0.46, 2432); put(box(110, 1050, 210, 130, 46), mix(P.cream, P.wall, 0.2), 0.48, 2433);
      ctx.save(); { const k = new Path2D(); k.rect(-300, -300, W + 600, 1490); ctx.clip(k); } who(S, t, 'me', 400, 930, 0.72, 1, { foot: 1200, light: 0, pose: { castChild: false } }); ctx.restore();
      put(closedSmooth([[330, 1130], [480, 1100], [640, 1060], [800, 1110], [990, 1150], [1010, 1300], [330, 1310], [300, 1200]]), P.leaf[1], 0.62, 2434);
      if (p > 0.02) { softSpot(520, 1060, 330 * p, WARM(), 0.7 * p); innerLight(520, 1050, 34 * p, t, 1); } arm([420, 1020], [488, 1082], 0.6, coatOf(S, 'me'), { by: 40 }); arm([470, 1030], [556, 1082], 0.6, shade(coatOf(S, 'me'), -0.06), { by: 30 });
    }
  },

  lantern: {
    desc: 'ME holds up her good news: a paper lantern. lantern_up makes it shine. F1, F2, F3 (right) each take a little of its light away (dull1-3; let them turn_away). OTHER is the friend who stands in its light. lantern_cover: she hides it under a cloth; lantern_free: the cloth comes off and it is brighter than before.',
    slots: { me: 'left, holds the lantern (faces right)', other: 'the glad friend (right, faces left)', f1: 'right 1', f2: 'right 2', f3: 'right 3' }, options: {}, beats: ['lantern_up', 'dull1', 'dull2', 'dull3', 'lantern_cover', 'lantern_free'],
    focus: () => [540, 860], points: () => ({ lantern: [530, 640] }),
    draw(t, S) {
      const g = clamp(v(S, 'lit', 0.45)), cv = eio(clamp(v(S, 'lcover'))); wall(t); ctx.fillStyle = NIGHT(); ctx.globalAlpha = 0.45 * (1 - 0.6 * g * (1 - cv)); ctx.fillRect(-300, -300, W + 600, H + 600); ctx.globalAlpha = 1; floor(1480);
      const x = 545, y = 650, k = g * (1 - 0.85 * cv); softSpot(x, y, 300 + 560 * k, WARM(), 0.25 + 0.6 * k);
      [['f2', 815, 930, 0.54], ['f3', 975, 1060, 0.56], ['f1', 665, 1060, 0.56]].forEach(([s, a, b, c]) => who(S, t, s, a, b, c, -1, { foot: 1700 })); who(S, t, 'other', 845, 990, 0.82, -1, { foot: 1800, light: 0.9 * k });
      who(S, t, 'me', 245, 1000, 0.82, 1, { foot: 1800, light: 0.6 * k }); arm([280, 1100], [500, 810], 0.8, coatOf(S, 'me'), { by: 40 }); put(ribbon([[498, 822], [505, 470], [x, 468]], 13), P.earth, 0.66, 2440); lanternAt(x, y, 1.05, t, k);
      if (cv > 0.02) { const d = (1 - cv) * -260; sheet(closedSmooth([[x - 122, y + 150 + d], [x - 104, y - 60 + d], [x, y - 142 + d], [x + 104, y - 60 + d], [x + 122, y + 150 + d], [x + 60, y + 128 + d], [x, y + 154 + d], [x - 62, y + 130 + d]]), P.leaf[2], { z: 0.8, seed: 2442, alpha: cv < 0.97 ? cv : undefined }); }
    }
  },

  call: {
    desc: 'A phone call seen from both ends, one paper wall between them. ME (left) calls with good news; OTHER (right) screams with joy into the phone: joy_burst sends bright paper through the wall to her side. mess_show: only then do we see OTHER\'s own side: a leaking ceiling, a bucket, unpaid papers.',
    slots: { me: 'left end of the call (faces right)', other: 'right end (faces left)' }, options: {}, beats: ['joy_burst', 'mess_show'],
    focus: () => [540, 880], points: () => ({ other: [820, 860] }),
    draw(t, S) {
      const j = clamp(v(S, 'joy')), m = clamp(v(S, 'mess')); wall(t); ctx.fillStyle = NIGHT(); ctx.globalAlpha = 0.28 + 0.2 * m; ctx.fillRect(540, -300, 900, H + 600); ctx.globalAlpha = 1; softSpot(260, 760, 420, WARM(), 0.3); windowFrame(110, 210, 240, 330, t, { night: true }); floor(1470);
      if (m > 0.02) { ctx.save(); ctx.globalAlpha = m; put(closedSmooth([[690, -20], [980, -20], [960, 60], [880, 96], [800, 70], [720, 84]]), shade(P.wallDeep, -0.25), 0.3, 2450); for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; put(closedSmooth([[655, 330 + u * 960 - 18], [664, 330 + u * 960 + 6], [655, 330 + u * 960 + 14], [646, 330 + u * 960 + 6]]), P.cream, 0.6, 2451); } put(ribbon([[655, 90], [655, 330]], 4), P.cream, 0.5, 2452, { rim: 0, alpha: 0.4 }); put(poly([[604, 1290], [706, 1290], [690, 1390], [620, 1390]]), P.earth, 0.7, 2453); for (let i = 0; i < 6; i++) put(box(890 + (i % 2) * 14, 400 + i * 15, 130, 14, 2), i % 3 ? P.cream : P.scarf, 0.4, 2454 + i); put(box(870, 490, 190, 16, 4), P.earth, 0.4, 2460); ctx.restore(); }
      const C = [P.scarf, WARM(), P.cream, P.leaf[3], P.blush]; put(box(526, -40, 28, 1520, 4), P.cream, 0.5, 2461);
      if (j > 0.01) for (let i = 0; i < 30; i++) { const u = clamp(j * 1.6 - rnd(i * 2.7) * 0.6), y0 = 850, x = lerp(700, 130 + rnd(i * 5) * 360, eo2(u)), y = y0 + (rnd(i * 9) - 0.62) * 760 * eo2(u) + Math.sin(t + i) * 7; if (u <= 0.02 || y > 1300) continue; const z = 13 + rnd(i) * 16; ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(i * 4) * 6 + t * 0.2); if (i % 3 === 0) heart(0, 0, z, { color: C[i % 5], z: 0.75 }); else put(i % 3 === 1 ? poly([[-z, z * 0.6], [z, z * 0.6], [0, -z]]) : box(-z, -z * 0.35, z * 2, z * 0.7, 4), C[i % 5], 0.75, 2462 + i % 6); ctx.restore(); }
      who(S, t, 'other', 875, 1010, 0.8, -1, { foot: 1800 }); who(S, t, 'me', 200, 1010, 0.8, 1, { foot: 1800, light: 0.4 + 0.5 * j });
      arm([235, 1110], [404, 1000], 0.76, coatOf(S, 'me'), { by: 80 }); handset(414, 940, 0.62, 0.6, { rot: 0.25 }); arm([840, 1110], [672, 1000], 0.76, coatOf(S, 'other'), { by: 80 }); handset(662, 940, 0.62, 0.6, { rot: -0.25 });
    }
  },

  shine: {
    desc: 'ME stands on top of a hill with a big sun behind her (shine_up). OTHER stands below in her light and is glad. options.sky: night version; paper lanterns rise from everyone into the sky (sky_lights), F2 and F3 join.',
    slots: { me: 'on the hill top (faces right)', other: 'below right (faces left)', f2: 'below left (faces right)', f3: 'far right' }, options: { sky: 'true = night with rising lanterns' }, beats: ['shine_up', 'sky_lights'],
    focus: () => [540, 860], points: () => ({ me: [520, 700] }),
    draw(t, S) {
      const k = eio(clamp(v(S, 'shine'))), n = clamp(v(S, 'skyl')), sky = S.opt('sky', false); wall(t); const sy = lerp(900, 560, k);
      if (!sky) { softSpot(520, sy, 780, WARM(), 0.25 + 0.5 * k); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 0.05, r1 = 300 + 60 * k; put(poly([[520 + Math.cos(a - 0.09) * 268, sy + Math.sin(a - 0.09) * 268], [520 + Math.cos(a) * r1 * 1.12, sy + Math.sin(a) * r1 * 1.12], [520 + Math.cos(a + 0.09) * 268, sy + Math.sin(a + 0.09) * 268]]), WARM(), 0.2, 2470 + i, { alpha: 0.35 + 0.6 * k }); } put(circlePath(520, sy, 244), WARM(), 0.24, 2485); }
      else { disc(850, 220, 64); for (let i = 0; i < 13; i++) { const q = eio(clamp(n * 1.6 - i * 0.05)); if (q < 0.02) continue; const x0 = [520, 830, 210, 960][i % 4], x = lerp(x0, 80 + rnd(i * 3.3) * 920, q), y = lerp(900, 130 + rnd(i * 7.1) * 470, q) - (t * 7 % 50) * 0.4; softSpot(x, y, 110, WARM(), 0.5 * q); lanternAt(x, y + Math.sin(t * 0.9 + i) * 8, 0.24 + rnd(i) * 0.2, t, 1); } }
      const hill = closedSmooth([[-200, 1290], [150, 1200], [360, 1075], [530, 1060], [660, 1090], [880, 1210], [1280, 1280], [1280, 2100], [-200, 2100]]);
      who(S, t, 'me', 500, 780, 0.6, 1, { foot: 1100, light: 0.5 + 0.5 * k });
      put(hill, P.leaf[1], 0.4, 2490); who(S, t, 'f3', 965, 1075, 0.46, -1, { foot: 1700, light: 0.5 }); who(S, t, 'f2', 200, 1050, 0.62, 1, { foot: 1700, light: 0.6 }); who(S, t, 'other', 775, 1050, 0.66, -1, { foot: 1700, light: 0.6 }); foliageBand(1400, { color: P.leaf[0], seed: 71, r: 120, z: 0.6, amp: 18 });
    }
  },

  standup: {
    desc: 'A small stage: red curtain, one spotlight, a microphone. ME tells a joke. crowd_laugh: the audience (dark heads in front) shakes and paper HAs float up. crowd_silent: the laughter drops, the light turns cold and small.',
    slots: { me: 'at the microphone (faces right)' }, options: {}, beats: ['crowd_laugh', 'crowd_silent'],
    focus: () => [540, 800], points: () => ({ mic: [680, 860] }),
    draw(t, S) {
      const si = eio(clamp(v(S, 'silent'))), l = clamp(v(S, 'crowdl')) * (1 - si); wall(t); ctx.fillStyle = NIGHT(); ctx.globalAlpha = 0.45 + 0.2 * si; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.globalAlpha = 1;
      for (let i = 0; i < 12; i++) { const x = -60 + i * 100; put(box(x, -60, 108, 1190, 26), mix(i % 2 ? P.scarf : P.scarfDark, NIGHT(), 0.35 + 0.35 * si), 0.2, 2500 + i); }
      ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, 1180); g.addColorStop(0, 'rgba(255,240,205,0.5)'); g.addColorStop(1, 'rgba(255,240,205,0.12)'); ctx.fillStyle = g; const hw = lerp(330, 190, si); ctx.beginPath(); ctx.moveTo(480, -20); ctx.lineTo(600, -20); ctx.lineTo(540 + hw, 1180); ctx.lineTo(540 - hw, 1180); ctx.fill(); ctx.restore();
      put(box(-60, 1120, 1200, 700, 6), P.earth, 0.35, 2515); sheet(closedSmooth([[540 - hw, 1160], [540, 1128], [540 + hw, 1160], [540, 1198]]), WARM(), { z: 0.2, seed: 2516, alpha: 0.5, noShadow: true });
      ctx.save(); { const c = new Path2D(); c.rect(-300, -300, W + 600, 1470); ctx.clip(c); } who(S, t, 'me', 480, 760, 0.62, 1, { foot: 1170, light: 0.4 }); ctx.restore(); put(ribbon([[660, 740], [664, 1160]], 11), P.eye, 0.6, 2517); put(box(610, 1150, 108, 14, 6), P.eye, 0.6, 2518); put(ribbon([[660, 744], [626, 716]], 11), P.eye, 0.6, 2519); put(circlePath(616, 706, 22), P.cream, 0.62, 2520);
      if (l > 0.02) for (let i = 0; i < 9; i++) { const u = (t * 0.22 + i / 9) % 1, x = 90 + (i * 227) % 900, y = 1180 - u * 760; if (Math.abs(x - 520) < 190 && y > 560) continue; ctx.save(); ctx.globalAlpha = l * Math.sin(Math.PI * u); ctx.translate(x, y); ctx.rotate(Math.sin(i * 3 + t) * 0.15); ctx.fillStyle = i % 2 ? P.cream : WARM(); ctx.textAlign = 'center'; ctx.font = `900 ${52 + (i % 3) * 16}px 'Fraunces', serif`; ctx.fillText('HA', 0, 0); ctx.restore(); }
      const dk = shade(P.wallDeep, -0.5); for (let i = 0; i < 8; i++) { const b = Math.abs(Math.sin(t * 5 + i * 1.3)) * 14 * l; bust(40 + i * 146, 1290 + (i % 2) * 26 - b, 1.12, mix(dk, P.wallDeep, 0.15 * (i % 2)), { z: 0.8 }); }
    }
  },

  wrap: {
    desc: 'ME at a table with something heavy: a cracked grey stone (her worst week). wrap_up folds bright paper and a ribbon round it so it looks like a present; unwrap: the paper opens again and the stone may just be a stone. OTHER (right) can be the one it is passed to, or the one who stays.',
    slots: { me: 'behind the table (left, faces right)', other: 'optional (right, faces left)' }, options: {}, beats: ['wrap_up', 'unwrap', 'ease_all'],
    focus: () => [540, 900], points: () => ({ stone: [570, 1080] }),
    draw(t, S) {
      const k = clamp(v(S, 'wrapped')), x = 560, y = 1190, u = eio(clamp(k * 1.35)), r = eob(clamp(k * 3 - 2)); wall(t); lamp(540, 80, 0.9, t, 0.9); picture(110, 320, 190, 170, 17); floor(1440); softSpot(x, 1080, 420, k > 0.5 ? WARM() : P.cream, 0.25);
      who(S, t, 'other', 885, 960, 0.8, -1, { foot: 1250, light: 0.3 }); who(S, t, 'me', 225, 960, 0.82, 1, { foot: 1250, light: 0.3 });
      put(box(40, y, 1000, 44, 10), P.earth, 0.6, 2530); for (const a of [90, 960]) put(box(a, y + 40, 32, 230, 5), shade(P.earth, -0.15), 0.56, 2531);
      if (u < 0.99) stone(x, y, 1.35, t);
      if (u < 0.97 && u > 0.01) { for (const d of [-1, 1]) put(poly([[x + d * 20, y], [x + d * lerp(300, 132, u), y - 4], [x + d * lerp(330, 134, u), y - lerp(20, 226, u)], [x + d * lerp(210, 6, u), y - lerp(24, 230, u)]]), d > 0 ? P.scarf : shade(P.scarf, 0.08), 0.72, 2534 + d); }
      if (u >= 0.97) { put(box(x - 134, y - 230, 268, 230, 8), P.scarf, 0.72, 2536); for (let i = 0; i < 12; i++) put(circlePath(x - 104 + (i % 4) * 70, y - 196 + Math.floor(i / 4) * 78, 9), P.cream, 0.73, 2537, { rim: 0, shadowScale: 0.2 }); }
      if (r > 0.02) { put(box(x - 15, y - 230, 30, 230, 3), WARM(), 0.74, 2538); put(box(x - 134, y - 130, 268, 28, 3), WARM(), 0.74, 2539); for (const d of [-1, 1]) put(closedSmooth([[x, y - 232], [x + d * 50 * r, y - 300 * r - 8], [x + d * 108 * r, y - 270], [x + d * 70 * r, y - 226]]), WARM(), 0.76, 2540 + d); put(circlePath(x, y - 234, 19), WARM(), 0.78, 2542); }
      arm([255, 1060], [lerp(x - 190, x - 150, u), y - 60], 0.78, coatOf(S, 'me'), { by: 50 }); if (S.has('other') && S.v('other', 'in', 1) > 0.5) arm([858, 1060], [x + 175, y - 40], 0.76, coatOf(S, 'other'), { by: 50 });
    }
  },

  carry: {
    desc: 'ME holds the whole evening up: on her two hands rests a platform with a tiny party on it, table, lamps, laughing people. load_up makes it heavier and it sinks a little; share_load: OTHER and F2 come in and take a side.',
    slots: { me: 'underneath, centre (faces right)', other: 'optional helper right', f2: 'optional helper left' }, options: { people: 'three presets on the platform' }, beats: ['load_up', 'share_load'],
    focus: () => [540, 840], points: () => ({ party: [540, 520] }),
    draw(t, S) {
      const l = clamp(v(S, 'load')), h = clamp(v(S, 'share')), y = 730 + 40 * l * (1 - h), r = Math.sin(t * 0.9) * 0.022 * (1 - h) * (1 + l), ps = S.opt('people', ['man', 'bob', 'bearded', 'woman']); wall(t); floor(1500); softSpot(540, y - 160, 520, WARM(), 0.4);
      who(S, t, 'f2', 150, 1110, 0.7, 1, { foot: 1900 }); who(S, t, 'other', 930, 1110, 0.7, -1, { foot: 1900 }); who(S, t, 'me', 505, 1120, 0.8, 1, { foot: 1900, light: 0.4, pose: { sad: Math.max(S.v('me', 'sad', 0), 0.2 * l * (1 - h)) } });
      ctx.save(); ctx.translate(540, y); ctx.rotate(r); ctx.translate(-540, -y);
      for (const x of [170, 910]) put(box(x - 6, y - 430, 12, 430, 4), P.eye, 0.4, 2550); const lp = [...Array(9)].map((_, i) => [170 + i * 92.5, y - 425 + Math.sin(i / 8 * Math.PI) * 70]); put(ribbon(lp, 5), P.eye, 0.4, 2551, { rim: 0 }); lp.forEach(([x, yy], i) => { softSpot(x, yy + 14, 48, WARM(), 0.45); put(circlePath(x, yy + 14, 12), WARM(), 0.5, 2552 + i, { shadowScale: 0.4 }); });
      ctx.save(); ctx.clip(box(100, y - 600, 880, 600, 0)); [[250, 1], [420, -1], [660, 1], [830, -1]].forEach(([x, f], i) => mini(x, y - 200, 0.42, t, ps[i % ps.length], f, { laugh: i % 2 ? 0.8 : 0, tilt: Math.sin(t * 2 + i) * 0.04 })); put(box(330, y - 96, 420, 22, 6), P.earth, 0.6, 2562); put(box(530, y - 80, 24, 90, 4), P.earth, 0.58, 2563); for (const x of [400, 540, 680]) put(box(x - 15, y - 134, 30, 38, 5), P.scarf, 0.62, 2564); ctx.restore();
      put(box(110, y - 6, 860, 40, 12), P.earth, 0.7, 2565); ctx.restore();
      const c = coatOf(S, 'me'); for (const d of [-1, 1]) arm([520 + d * 60, 1220], [530 + d * 220, y + 60 + d * r * 220], 0.8, d > 0 ? c : shade(c, -0.05), { by: 20, bx: d * 70 }); if (h > 0.4) { if (S.has('f2')) arm([175, 1200], [215, y + 58], 0.7, coatOf(S, 'f2'), { by: 10, bx: 10 }); if (S.has('other')) arm([905, 1200], [865, y + 58], 0.7, coatOf(S, 'other'), { by: 10, bx: -10 }); }
    }
  },

  outline: {
    desc: 'Potential. Beside an ordinary man (OTHER) stands a tall glowing outline of who he could be (outline_on); ME looks at the outline, not at him. outline_off lets it go. options.own: the outline is ME\'s own, in the middle, and own_step: she walks into it and fills it; F2 and F3 join.',
    slots: { me: 'left (faces right)', other: 'the real man (faces left)', f2: 'own: a friend left', f3: 'own: a friend right' }, options: { own: 'true = her own outline' }, beats: ['outline_on', 'outline_off', 'own_step'],
    focus: () => [540, 860], points: () => ({ glow: [860, 760], man: [610, 940] }),
    draw(t, S) {
      const k = clamp(v(S, 'oline')), own = S.opt('own', false), st = eio(clamp(v(S, 'ostep'))); wall(t); floor(1480);
      if (own) { softSpot(560, 900, 560, WARM(), 0.35 + 0.35 * st); who(S, t, 'f2', 170, 1010, 0.66, 1, { foot: 1800 }); who(S, t, 'f3', 920, 1010, 0.66, -1, { foot: 1800 }); ghost(() => person(540, 960, 0.96, t, { ...anon(S.look('me')), flow: 0.2 }), 1, 1 - st); who(S, t, 'me', lerp(120, 540, st), 960 + (1 - st) * 40, lerp(0.8, 0.96, st), 1, { foot: 1900, light: 0.4 + 0.6 * st }); return; }
      softSpot(870, 780, 520, WARM(), 0.45 * k); if (k > 0.02) ghost(() => person(835, 860, 0.96, t, { ...anon(S.look('other')), facing: -1, smile: 1, flow: 0.25 }), k, 0.9);
      who(S, t, 'other', 545, 1070, 0.68, -1, { foot: 1800, pose: { tilt: 0.1 + S.v('other', 'tilt', 0) } }); who(S, t, 'me', 200, 1010, 0.8, 1, { foot: 1800, light: 0.4 + 0.3 * k });
    }
  },

  setplace: {
    desc: 'A table laid for two and an empty chair. ME waits on the left while the candle burns down (candle_down). guest_glow: a figure of light sits in the chair for a moment (the good evening); guest_gone: it goes out again. ME can be a child: the same chair, long ago.',
    slots: { me: 'waiting (left, faces right)', guest: 'whose light-figure comes (preset only)' }, options: {}, beats: ['guest_glow', 'guest_gone', 'candle_down'],
    focus: () => [540, 900], points: () => ({ chair: [830, 940], candle: [540, 1080] }),
    draw(t, S) {
      const g = clamp(v(S, 'guest')), c = clamp(v(S, 'burn')), yng = ['child', 'boy'].includes(S.look('me').preset); wall(t); windowFrame(400, 180, 290, 420, t, { night: true }); floor(1440);
      put(box(900, 760, 44, 660, 14), P.earth, 0.4, 2570); put(box(760, 1100, 180, 34, 10), P.earth, 0.42, 2571); for (const y of [800, 880, 960]) put(box(820, y, 90, 24, 8), shade(P.earth, -0.08), 0.38, 2572);
      if (g > 0.02) { softSpot(800, 860, 420, WARM(), 0.6 * g); ctx.save(); { const q = new Path2D(); q.rect(-300, -300, W + 600, 1500); ctx.clip(q); } ghost(() => person(800, 940, 0.82, t, { ...anon(S.has('guest') ? S.look('guest') : { preset: 'man' }), facing: -1, smile: 1, flow: 0.2 }), g, 0.6); ctx.restore(); }
      ctx.save(); { const q = new Path2D(); q.rect(-300, -300, W + 600, 1510); ctx.clip(q); } who(S, t, 'me', 235, yng ? 1020 : 960, yng ? 0.58 : 0.82, 1, { foot: 1250, light: 0.4, pose: { castChild: false } }); ctx.restore();
      put(box(60, 1190, 960, 44, 10), P.earth, 0.62, 2575); put(closedSmooth([[90, 1220], [990, 1220], [970, 1350], [790, 1322], [620, 1352], [450, 1322], [270, 1352], [110, 1326]]), P.cream, 0.6, 2576); for (const x of [330, 760]) { put(closedSmooth([[x - 88, 1176], [x + 88, 1176], [x + 54, 1192], [x - 54, 1192]]), mix(P.cream, P.leaf[3], 0.3), 0.66, 2577); }
      const h = lerp(150, 34, c); put(box(520, 1176, 50, 16, 5), WARM(), 0.66, 2579); put(box(532, 1178 - h, 26, h, 6), P.cream, 0.67, 2580); const f = Math.sin(t * 7) * 3; softSpot(545, 1160 - h, 190, WARM(), 0.55); put(closedSmooth([[545 + f * 0.6, 1118 - h], [558, 1156 - h], [545, 1176 - h], [532, 1156 - h]]), WARM(), 0.7, 2581);
    }
  },

  familycloud: {
    desc: 'The family sofa. Above everyone hangs a small grey cloud that only ME, a child standing at the side, looks at. cloud_grow: it gets bigger while the others keep laughing; look_up_all: at last everybody looks up and the cloud turns pale and light (they saw it too).',
    slots: { me: 'the one who sees it (left, standing, faces right; child or grown)', f1: 'on the sofa', f2: 'on the sofa', f3: 'on the sofa' }, options: { size: 'starting size of the cloud 0-1 (default 0.25)', toward: 'true = the sofa faces ME instead of away' }, beats: ['cloud_grow', 'look_up_all'],
    focus: () => [540, 820], points: () => ({ cloud: [620, 480] }),
    draw(t, S) {
      const g = Math.max(S.opt('size', 0.25), eio(clamp(v(S, 'fcloud')))), up = clamp(v(S, 'lookup')); wall(t); picture(110, 250, 160, 200, 18); floor(1420); if (up > 0.02) softSpot(620, 640, 560, WARM(), 0.45 * up);
      put(box(330, 850, 720, 400, 76), P.leaf[1], 0.4, 2590); put(box(345, 1150, 690, 130, 34), P.leaf[2], 0.45, 2591);
      [['f1', 480], ['f2', 685], ['f3', 885]].forEach(([s, x], i) => sit(S, t, s, x, 1200, 0.56, S.opt('toward', false) ? -1 : 1, { torso: 330, cloud: false, pose: { tilt: S.v(s, 'tilt', 0) - 0.16 * up } })); put(box(1000, 1010, 100, 330, 44), P.leaf[1], 0.66, 2592);
      moodCloud(610, lerp(560, 470, g), lerp(0.55, 2.0, g), t, { heavy: 1 - 0.6 * up, rain: 0.55 * g * (1 - up), light: up, seed: 3 });
      if (['child', 'boy'].includes(S.look('me').preset)) kid(S, t, 'me', 190, 1440, 0.56, 1, { cloud: false, light: 0.4, pose: { tilt: -0.1 + S.v('me', 'tilt', 0) } }); else who(S, t, 'me', 190, 960, 0.78, 1, { foot: 1800, cloud: false, light: 0.4 + 0.5 * up, pose: { tilt: -0.08 + S.v('me', 'tilt', 0) } });
    }
  },

  barometer: {
    desc: 'A big wall barometer: sun on the left, cloud at the top, rain on the right. ME stands beside it, a small person who reads the room exactly right. needle_storm moves the needle to rain before anybody says so; needle_gold: it glows, it was right all along.',
    slots: { me: 'left below (faces right; child or grown)' }, options: {}, beats: ['needle_storm', 'needle_gold'],
    focus: () => [560, 780], points: () => ({ dial: [610, 540] }),
    draw(t, S) {
      const n = clamp(v(S, 'needle')), g = clamp(v(S, 'ngold')), cx = 610, cy = 540; wall(t); floor(1450); softSpot(cx, cy, 520, WARM(), 0.12 + 0.5 * g); put(circlePath(cx, cy, 330), P.earth, 0.4, 2600); put(circlePath(cx, cy, 292), mix(P.cream, WARM(), 0.5 * g), 0.45, 2601);
      const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; put(ribbon([at(a, i % 4 ? 262 : 248), at(a, 280)], i % 4 ? 5 : 9), P.leaf[0], 0.46, 2602, { rim: 0, noShadow: true }); }
      const s1 = at(Math.PI * 1.1, 190), s2 = at(Math.PI * 1.5, 190), s3 = at(Math.PI * 1.9, 190); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU; put(ribbon([[s1[0] + Math.cos(a) * 38, s1[1] + Math.sin(a) * 38], [s1[0] + Math.cos(a) * 54, s1[1] + Math.sin(a) * 54]], 8), WARM(), 0.5, 2603, { rim: 0 }); } put(circlePath(s1[0], s1[1], 30), WARM(), 0.5, 2604); moodCloud(s2[0], s2[1], 0.5, t, { heavy: 0.4 }); moodCloud(s3[0], s3[1], 0.5, t, { heavy: 1, rain: 0.8, seed: 5 });
      const a = lerp(Math.PI * 1.12, Math.PI * 1.88, eob(n)) + Math.sin(t * 5) * 0.012, tip = at(a, 226), b1 = at(a + Math.PI / 2, 15), b2 = at(a - Math.PI / 2, 15), tl = at(a + Math.PI, 66); put(poly([b1, tip, b2, tl]), mix(P.scarf, WARM(), 0.6 * g), 0.7, 2605); put(circlePath(cx, cy, 25), P.eye, 0.74, 2606);
      put(box(cx - 100, cy + 120, 200, 60, 12), mix(P.cream, P.wall, 0.3), 0.5, 2607); heart(cx, cy + 150, 20, { color: P.scarf, z: 0.6 });
      if (['child', 'boy'].includes(S.look('me').preset)) kid(S, t, 'me', 260, 1470, 0.58, 1, { light: 0.4 }); else who(S, t, 'me', 250, 1080, 0.82, 1, { foot: 1900, light: 0.4 + 0.5 * g });
    }
  },

  cloudcoat: {
    desc: 'ME hides a small storm cloud inside her coat (tuck_cloud); the rain still drips out at the hem. let_cloud: she lets it out again and it floats up, pale.',
    slots: { me: 'centre (faces right; child or grown)' }, options: {}, beats: ['tuck_cloud', 'let_cloud'],
    focus: () => [540, 880], points: () => ({ coat: [560, 1100] }),
    draw(t, S) {
      const o = eio(clamp(v(S, 'letc'))), k = eio(clamp(v(S, 'ctuck'))) * (1 - o), yng = ['child', 'boy'].includes(S.look('me').preset); wall(t); softSpot(520, 880, 560, P.cream, 0.16); windowFrame(740, 220, 240, 350, t, { night: true }); floor(1490);
      const s = yng ? 0.86 : 0.98, y = yng ? 970 : 930, x = 430, cx = lerp(790, x + 80, k), cy = lerp(lerp(900, 560, o), y + 260 * s, k);
      who(S, t, 'me', x, y, s, 1, { foot: 1900, cloud: false, light: 0.2, pose: { castChild: false } });
      if (k > 0.75) { const q = (k - 0.75) * 4; moodCloud(x + 130, y + 150 * s, 1.0 * q, t, { heavy: 1, seed: 2 }); const c = coatOf(S, 'me'); put(closedSmooth([[x - 30, y + 190 * s], [x + 90, y + 160 * s], [x + 210 * q + 20, y + 235 * s], [x + 190, y + 400 * s], [x + 60, y + 440 * s], [x - 30, y + 380 * s]]), shade(c, -0.03), 0.7, 2610); for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i * 0.27) % 1, dx = x + 30 + i * 50, yy = y + 420 * s + u * 130; if (yy < 1400) put(closedSmooth([[dx, yy - 16], [dx + 8, yy + 5], [dx, yy + 13], [dx - 8, yy + 5]]), P.cream, 0.75, 2611 + i, { alpha: q * (1 - u) + 0.01 }); } }
      if (k < 0.96) moodCloud(cx, cy + Math.sin(t * 1.2) * 6, lerp(1.2, 0.7, k), t, { heavy: 1 - o, rain: 0.7 * (1 - o) * (1 - k), light: o, seed: 2 });
      const c2 = coatOf(S, 'me'); if (o < 0.5) arm([x + 30, y + lerp(110, 250, k) * s], [lerp(690, x + 165, k), lerp(980, y + 300 * s, k)], 0.88 * s, c2, { by: lerp(70, 45, k) });
    }
  },

  menu: {
    desc: 'A restaurant table for two. Both hold a big paper menu. menu_blank: every line on ME\'s menu fades until the page is empty; menu_pass: she slides it over to OTHER.',
    slots: { me: 'left (faces right)', other: 'right (faces left)' }, options: { blank: 'true = her menu starts empty' }, beats: ['menu_blank', 'menu_pass'],
    focus: () => [540, 920], points: () => ({ menu: [420, 1040] }),
    draw(t, S) {
      const b = Math.max(S.opt('blank', false) ? 1 : 0, clamp(v(S, 'mblank'))), p = eio(clamp(v(S, 'mpass'))); wall(t); bulbs(140, t, 1); windowFrame(390, 250, 300, 380, t, { night: true }); lamp(540, 60, 0.6, t, 0.9); floor(1440); softSpot(540, 980, 460, WARM(), 0.25);
      who(S, t, 'other', 880, 960, 0.8, -1, { foot: 1250 }); who(S, t, 'me', 200, 960, 0.8, 1, { foot: 1250, light: 0.3 });
      const page = (x, y, r, bl, c) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); put(box(-124, -168, 248, 336, 10), P.scarf, 0.7, 2620 + c); put(box(-108, -152, 216, 304, 5), P.cream, 0.72, 2622 + c); const a = 1 - bl; if (a > 0.02) { ctx.globalAlpha *= a; for (let i = 0; i < 5; i++) { put(circlePath(-78, -108 + i * 54, 14), [P.leaf[1], P.scarf, P.leaf[2]][i % 3], 0.73, 2624, { rim: 0, noShadow: true }); put(box(-50, -118 + i * 54, 120 - (i * 23) % 44, 9, 4), P.leaf[0], 0.73, 2625, { rim: 0, noShadow: true }); put(box(-50, -101 + i * 54, 84 - (i * 13) % 30, 6, 3), P.leaf[1], 0.73, 2626, { rim: 0, noShadow: true }); } } ctx.restore(); };
      page(728, 1020, 0.07, 0, 3); page(lerp(410, 610, p), lerp(1020, 1036, p), lerp(-0.07, 0.02, p), b, 0); put(box(40, 1190, 1000, 44, 10), P.earth, 0.76, 2630);
      arm([230, 1060], [lerp(300, 470, p), 1130], 0.76, coatOf(S, 'me'), { by: 60 }); arm([852, 1060], [838, 1120], 0.74, coatOf(S, 'other'), { by: 50 });
    }
  },

  conveyor: {
    desc: 'Choices on a belt, like small dishes going past: dinner, a film, a pillow, a cup. ME (behind the belt) lets every one of them go by to somebody else (belt_run). pick_it: the belt has stopped, one dish lights up in front of her and she takes it.',
    slots: { me: 'behind the belt, left of the middle (faces right)', f1: 'right end (faces left)', f2: 'left end (faces right)' }, options: {}, beats: ['belt_run', 'pick_it'],
    focus: () => [540, 900], points: () => ({ belt: [560, 1090] }),
    draw(t, S) {
      const m = v(S, 'belt') * 900, k = eio(clamp(v(S, 'pick'))); wall(t); bulbs(170, t, 1, 3); picture(180, 330, 200, 160, 19); picture(700, 300, 180, 220, 20); floor(1480); softSpot(520, 980, 520, WARM(), 0.2 + 0.3 * k);
      who(S, t, 'f2', 105, 980, 0.58, 1, { foot: 1250 }); who(S, t, 'f1', 930, 960, 0.7, -1, { foot: 1250 }); who(S, t, 'me', 400, 930, 0.84, 1, { foot: 1250, light: 0.3 + 0.6 * k });
      put(box(-60, 1150, 1200, 50, 24), P.eye, 0.6, 2640); for (let i = 0; i < 16; i++) put(box(((i * 80 + m) % 1280 + 1280) % 1280 - 90, 1158, 44, 10, 5), P.leaf[1], 0.61, 2641, { rim: 0, noShadow: true }); put(box(-60, 1196, 1200, 170, 6), P.earth, 0.58, 2642); for (let i = 0; i < 6; i++) put(circlePath(60 + i * 200, 1280, 30), shade(P.earth, -0.15), 0.6, 2643 + i);
      const D = [() => { put(closedSmooth([[-50, -14], [-36, -50], [6, -62], [44, -44], [52, -14]]), P.leaf[3], 0.72, 2650); put(circlePath(8, -44, 14), P.scarf, 0.73, 2651); }, () => { put(box(-56, -76, 112, 62, 6), P.eye, 0.72, 2652); put(poly([[-56, -80], [56, -98], [58, -82], [-54, -64]]), P.cream, 0.73, 2653); put(poly([[-12, -60], [18, -45], [-12, -30]]), P.cream, 0.74, 2654); }, () => { put(closedSmooth([[-68, -20], [-60, -70], [0, -62], [60, -70], [68, -20], [0, -28]]), P.cream, 0.72, 2655); put(ribbon([[-40, -46], [0, -42], [40, -46]], 6), P.scarf, 0.73, 2656, { rim: 0, noShadow: true }); }, () => { put(box(-36, -82, 66, 68, 10), P.scarf, 0.72, 2657); const r = new Path2D(); r.arc(34, -50, 20, 0, TAU); r.arc(34, -50, 11, 0, TAU, true); put(r, P.scarf, 0.71, 2658); }];
      for (let i = 0; i < 6; i++) { let x = ((i * 250 + 20 + m) % 1500 + 1500) % 1500 - 190; const it = i === 2 && k > 0, lift = it ? k * 34 : 0; if (it) softSpot(x, 1080, 200, WARM(), 0.7 * k); ctx.save(); ctx.translate(x, 1150 - lift); if (it) ctx.scale(1 + 0.2 * k, 1 + 0.2 * k); put(closedSmooth([[-86, -18], [86, -18], [54, 0], [-54, 0]]), mix(P.cream, P.leaf[3], 0.25), 0.7, 2659); D[i % 4](); ctx.restore(); }
      if (k > 0.02) arm([430, 1030], [450, 1110], 0.78, coatOf(S, 'me'), { by: 40 });
    }
  },

  spark: {
    desc: 'ME close, and an answer: a tiny spark over her open hand. spark_on: it appears; spark_cover: a cup comes down over it, fast. spark_shout: something loud and jagged falls on it (why she learned to hide it). spark_stay: the cup lifts and the spark is still there, bigger.',
    slots: { me: 'left (faces right; child or grown)', other: 'optional: the one who waits (right, faces left)' }, options: { covered: 'true = starts under the cup' }, beats: ['spark_on', 'spark_cover', 'spark_shout', 'spark_stay'],
    focus: () => [540, 880], points: () => ({ spark: [650, 1010] }),
    draw(t, S) {
      const st = eio(clamp(v(S, 'sstay'))), cv = Math.max(S.opt('covered', false) ? 1 : 0, eio(clamp(v(S, 'scov')))) * (1 - st), sh = clamp(v(S, 'sshout')), on = Math.max(S.opt('covered', false) ? 0.8 : 0, eob(clamp(v(S, 'son')))), yng = ['child', 'boy'].includes(S.look('me').preset), x = 640, y = 1010; wall(t); floor(1490); lamp(300, 60, 0.7, t, 0.8); const vis = on * (1 - cv) * (1 - 0.75 * sh);
      softSpot(x, y, 240 + 340 * vis * (0.6 + st), WARM(), 0.15 + 0.6 * vis); who(S, t, 'other', 925, 980, 0.82, -1, { foot: 1800 }); who(S, t, 'me', 320, yng ? 1000 : 950, yng ? 0.74 : 0.92, 1, { foot: 1900, light: 0.2, pose: { castChild: false } });
      if (on > 0.02 && cv < 0.9) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 1); ctx.rotate(t * 0.2); const R = (50 + 46 * st) * on * (1 - 0.55 * sh), p = new Path2D(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? R * 0.45 : R * (i % 4 ? 0.8 : 1.15); i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(r, 0); } p.closePath(); put(p, WARM(), 0.76, 2660); put(circlePath(0, 0, R * 0.36), P.cream, 0.77, 2661); ctx.restore(); }
      arm([350, 1080], [x - 34, y + 92], yng ? 0.7 : 0.86, coatOf(S, 'me'), { by: 70 }); put(closedSmooth([[x - 84, y + 72], [x + 40, y + 78], [x + 92, y + 60], [x + 84, y + 92], [x + 20, y + 112], [x - 66, y + 110]]), P.skin, 0.72, 2662, { tex: 'paper' });
      if (cv > 0.02 || st > 0.02) { const q = Math.max(cv, 0), yy = lerp(y - 560, y + 74, q); if (q > 0.02) { put(poly([[x - 72, yy], [x + 72, yy], [x + 54, yy - 150], [x - 54, yy - 150]]), P.leaf[1], 0.82, 2663); put(box(x - 62, yy - 164, 124, 20, 8), shade(P.leaf[1], -0.12), 0.83, 2664); if (S.opt('covered', false) || on > 0.5) softSpot(x, yy + 4, 110, WARM(), 0.5 * q); } }
      if (sh > 0.02) { const yy = lerp(-200, 700, eob(sh)); shout(x + 110, yy, 200 * (1 + 0.03 * Math.sin(t * 8)), 2665, P.scarfDark, 1, 0.2); shout(x + 270, yy - 190, 110, 2666, P.scarf, 1, 0.7); shout(x - 60, yy - 200, 90, 2667, P.scarf, 1, 1.2); }
    }
  },

  pages: {
    desc: 'ME\'s memories leave her as paper sheets (drift_off). OTHER (right) catches every one (gather_up) and later hands them back as one bound book (hand_back). options.book: the ending: a giant open book, and both sit in the fold of it, F2 and F3 look over the edge.',
    slots: { me: 'left (faces right)', other: 'right, the keeper (faces left)', f2: 'book: over the left edge', f3: 'book: over the right edge' }, options: { book: 'true = the big open book' }, beats: ['drift_off', 'gather_up', 'hand_back', 'book_glow'],
    focus: () => [540, 860], points: () => ({ stack: [700, 1070], air: [540, 480] }),
    draw(t, S) {
      wall(t); if (S.opt('book', false)) {
        const g = v(S, 'bglow'); softSpot(540, 860, 640, WARM(), 0.3 + 0.35 * g); floor(1380); who(S, t, 'f2', 130, 800, 0.56, 1, { foot: 1300 }); who(S, t, 'f3', 950, 800, 0.56, -1, { foot: 1300 });
        put(closedSmooth([[20, 860], [540, 960], [1060, 860], [1072, 1290], [540, 1380], [8, 1290]]), P.scarfDark, 0.4, 2670); for (const d of [-1, 1]) for (let i = 2; i >= 0; i--) put(closedSmooth([[540, 950 + i * 5], [540 + d * 180, 890 - i * 8], [540 + d * 490, 866 + i * 10], [540 + d * 496, 1262 + i * 8], [540 + d * 200, 1290 + i * 6], [540, 1352]]), shade(P.cream, -0.05 * i), 0.46, 2671 + i); for (const d of [-1, 1]) for (let i = 0; i < 5; i++) put(ribbon([[540 + d * 330, 970 + i * 56], [540 + d * 460, 956 + i * 56]], 8), P.leaf[2], 0.5, 2675, { rim: 0, noShadow: true });
        sit(S, t, 'me', 400, 1210, 0.74, 1, { torso: 330, light: 0.4 + 0.5 * g }); sit(S, t, 'other', 690, 1210, 0.74, -1, { torso: 330, light: 0.3 });
        for (const d of [-1, 1]) put(closedSmooth([[540, 1236], [540 + d * 180, 1180], [540 + d * 400, 1170], [540 + d * 497, 1190], [540 + d * 497, 1290], [540 + d * 200, 1312], [540, 1366]]), P.cream, 0.7, 2720 + d); put(ribbon([[540, 1236], [540, 1364]], 7), P.leaf[2], 0.72, 2723, { rim: 0, noShadow: true }); put(closedSmooth([[8, 1284], [340, 1316], [540, 1370], [740, 1316], [1072, 1284], [1066, 1322], [740, 1352], [540, 1408], [340, 1352], [14, 1322]]), P.scarfDark, 0.74, 2724); return; }
      floor(1480); const d = clamp(v(S, 'drift')), g = clamp(v(S, 'gather')), h = eio(clamp(v(S, 'hback'))); softSpot(560, 700, 500, P.cream, 0.2);       const page = (i, x, y, r, s) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); put(box(-58, -74, 116, 148, 5), i % 3 === 2 ? P.leaf[3] : P.cream, 0.66, 2680 + i); if (i % 4 === 0) heart(0, -18, 22, { color: P.scarf, z: 0.7 }); else if (i % 4 === 1) { put(circlePath(12, -34, 15), WARM(), 0.7, 2690); put(closedSmooth([[-40, 14], [-10, -18], [14, 2], [40, -14], [40, 18]]), P.leaf[2], 0.7, 2691); } else if (i % 4 === 2) { ctx.save(); ctx.clip(box(-44, -60, 88, 84, 3)); mini(-8, 4, 0.2, t, 'child', 1, { ...anon(S.look('me')), castChild: false }); ctx.restore(); } for (let j = 0; j < 2; j++) put(box(-36, 32 + j * 16, 72 - j * 22, 6, 3), P.leaf[1], 0.7, 2692, { rim: 0, noShadow: true }); ctx.restore(); };
      for (let i = 0; i < 10; i++) { const q = eio(clamp(d * 1.7 - i * 0.07)), c = eio(clamp(g * 1.7 - i * 0.07)); if (q < 0.03 || c > 0.97) continue; const ax = 200 + rnd(i * 3.7) * 720, ay = 220 + rnd(i * 5.9) * 330, x = lerp(lerp(290, ax, q), 690, c), y = lerp(lerp(860, ay, q), 1060 - i * 6, c) + Math.sin(t * 0.9 + i * 2) * 10 * (1 - c); page(i, x, y, lerp((rnd(i) - 0.5) * 1.1 + Math.sin(t * 0.5 + i) * 0.08, 0, c), lerp(1, 0.9, c)); }
      who(S, t, 'other', 865, 1010, 0.82, -1, { foot: 1800, light: 0.3 }); who(S, t, 'me', 235, 1010, 0.82, 1, { foot: 1800, light: 0.2 + 0.7 * h });
      const n = Math.round(clamp(g) * 9); const bx = lerp(690, 450, h), by = lerp(1130, 1110, h); if (n > 0 && h < 0.02) for (let i = 0; i < n; i++) put(box(620 + (i % 2) * 8, 1130 - i * 11, 140, 12, 3), i % 3 ? P.cream : P.leaf[3], 0.72, 2693 + i);
      if (h >= 0.02) { softSpot(bx, by - 40, 230, WARM(), 0.6); ctx.save(); ctx.translate(bx, by - 40); ctx.rotate(-0.06); put(box(-92, -112, 184, 224, 10), P.scarf, 0.78, 2703); put(box(-92, -112, 26, 224, 6), P.scarfDark, 0.79, 2704); heart(14, -8, 34, { color: P.cream, z: 0.82 }); ctx.restore(); arm([265, 1110], [bx - 84, by + 30], 0.78, coatOf(S, 'me'), { by: 50 }); }
      arm([835, 1110], [lerp(700, bx + 96, h), by + 14], 0.78, coatOf(S, 'other'), { by: 60 });
    }
  },

  versions: {
    desc: 'Every version of HER, like paper dolls in frames on a string: version1 the loud one, version2 the lost one, version3 that haircut. The friend, ME, stands below and looks at all of them the same way (keep_all: every frame gets a small gold light).',
    slots: { me: 'the friend below (faces right)', her: 'whose versions they are (look only)' }, options: {}, beats: ['version1', 'version2', 'version3', 'keep_all'],
    focus: () => [540, 780], points: () => ({ frames: [540, 480] }),
    draw(t, S) {
      const kp = clamp(v(S, 'keepv')); /* state: v(S, 'vers') */ wall(t); floor(1500); put(ribbon([...Array(9)].map((_, i) => [-40 + i * 145, 210 + Math.sin(i / 8 * Math.PI) * 40]), 6), P.hair, 0.3, 2710, { rim: 0 }); const look = anon(S.look('her'));
      [[225, { laugh: 1, closed: true, tilt: -0.18, flow: 0.8 }, P.leaf[3]], [540, { sad: 0.8, tilt: 0.14 }, P.leaf[1]], [855, { hair: 'tufts', sad: 0.1, tuft: 1.15 }, P.leaf[2]]].forEach(([x, o, c], i) => { const k = pop(S, 'vers', i); if (k < 0.02) return; ctx.save(); ctx.translate(x, 250 + (i === 1 ? 24 : 0)); ctx.rotate(Math.sin(t * 0.9 + i * 1.7) * 0.02); ctx.scale(k, k); if (kp > 0.02) softSpot(0, 230, 290, WARM(), 0.6 * kp); put(box(-10, -34, 20, 50, 4), P.earth, 0.6, 2711); put(box(-148, 0, 296, 430, 10), P.cream, 0.5, 2712 + i); ctx.save(); ctx.clip(box(-128, 20, 256, 390, 6)); ctx.fillStyle = c; ctx.fillRect(-130, 18, 260, 394); softSpot(0, 170, 210, WARM(), 0.25 + 0.3 * kp); person(-26, 268, 0.66, t, { ...look, ...o, phase: i }); if (i === 1) moodCloud(10, 74, 0.5, t, { heavy: 0.9, rain: 0.5 }); if (i === 2) { ctx.save(); ctx.translate(70, 330); ctx.rotate(0.5 + Math.sin(t * 3) * 0.1); for (const d of [-1, 1]) { ctx.save(); ctx.rotate(d * 0.28); put(ribbon([[0, 0], [0, -92]], 13), P.cream, 0.7, 2716); const r = new Path2D(); r.arc(d * 6, 26, 25, 0, TAU); r.arc(d * 6, 26, 13, 0, TAU, true); put(r, P.scarf, 0.7, 2717); ctx.restore(); } ctx.restore(); } ctx.restore(); if (kp > 0.02) innerLight(108, 392, 20, t, kp); ctx.restore(); });
      who(S, t, 'me', 500, 1140, 0.82, 1, { foot: 1900, light: 0.4 + 0.5 * kp, pose: { tilt: -0.1 + S.v('me', 'tilt', 0) } });
    }
  },

  crowdfade: {
    desc: 'A wall full of faces. crowd_fade: one by one they grow pale and go, until a single face is left, ONE, in a warm circle (you just thought of someone).',
    slots: { one: 'the face that stays (centre, faces left)' }, options: {}, beats: ['crowd_fade'],
    focus: () => [540, 800], points: () => ({ one: [540, 780] }),
    draw(t, S) {
      const k = clamp(v(S, 'cfade')); wall(t); floor(1500); softSpot(520, 800, 620, WARM(), 0.1 + 0.55 * k); const ps = ['man', 'woman', 'elder', 'bearded', 'boy', 'girl', 'figure'];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const i = r * 6 + c, x = 40 + c * 200 + (r % 2) * 60, y = 480 + r * 250, a = 1 - clamp(k * 2.2 - rnd(i * 4.1) * 1.1); if (a < 0.02 || (r === 2 && Math.abs(x - 540) < 170)) continue; ctx.save(); ctx.globalAlpha = a; ctx.save(); { const q = new Path2D(); q.rect(x - 200, y - 400, 400, 640); ctx.clip(q); } person(x, y, 0.56, t, { preset: ps[(i * 3) % 7], castChild: false, facing: i % 2 ? -1 : 1, muted: 0.3 * k + 0.12, scarf: false, phase: i, flow: 0.15 }); ctx.restore(); ctx.restore(); }
      if (k > 0.05) { const rr = new Path2D(); rr.arc(530, 850, 400, 0, TAU); ctx.save(); ctx.globalAlpha = 0.5 * k; put(rr, mix(P.wallLight, WARM(), 0.5), 0.15, 2720, { shadowScale: 0.2 }); ctx.restore(); }
      who(S, t, 'one', 550, lerp(960, 980, k), lerp(0.64, 1.0, eio(k)), -1, { foot: 1900, light: 0.8 * k });
    }
  }
};
