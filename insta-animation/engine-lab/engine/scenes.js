// SCENE TEMPLATES. A shot in scenes.json names one template + who plays each slot + beats on words.
// Layouts and coordinates live HERE (tested), never in the spec. Each template:
//   desc, slots {name: what it is}, beats [scene-level beats it reads] (actor beats work on any slot),
//   focus(S) → [x, y] where push-ins and iris transitions aim, draw(t, S).
// S = shot state: S.v(who, name, default) value now · S.look(who) cast look · S.pose(who) person() pose
//     S.opt(name, default) template option from the shot · S.clouds(who, x, y, s) · S.has(who)
import { ctx, setCtx, W, H, TAU, clamp, lerp, rnd, eo, eio, eob, plane, pOf, CAM, haze, seg } from './core/lib.js';
import { P, sheet, closedSmooth, softSpot, mix, shade, circlePath, ribbon, smoothTo, wallSpan, shadowRGBA } from './core/paper.js';
import { wall, branch, person, fallingLeaves, dust, heart, disc, birds, foliageBand, frost } from './core/kit.js';
import { thread, innerLight, moodCloud, boundaryRing, insetWindow, windowFrame, lamp, table, mug, phone, plant, cafeSet, librarySet, classroomSet, bedroomSet, floor,
  scar, crackedHeart, rainField, books, umbrella, balance, magnifier, benchBack, benchFront, streetLamp } from './core/intuition.js';

import { MIRROR_SCENES } from './scenes_mirror.js';   // 2026-12-22: MIRROR30 wave 1 sets (additive)

// ───────── shared bits ─────────
const chest = (x, y, s, f = 1) => [x + 62 * s * f, y + 70 * s];
function patch(x, y, r, k, color) {
  if (k <= 0.01) return;
  const px = lerp(x - r * 3.2, x, eio(clamp(k)));
  const p = new Path2D(); p.roundRect(px - r * 1.5, y - r * 1.3, r * 3, r * 2.6, r * 0.9);
  sheet(p, color, { z: 0.82, seed: 650, grain: 0.85 });
  for (let i = 0; i < 4; i++) sheet(circlePath(px - r * 1.1 + i * r * 0.72, y - r * 1.05, r * 0.08), shade(color, -0.25), { z: 0.83, seed: 651 + i, rim: 0, shadowScale: 0.2 });
}
function bubble(x, y, s) {
  if (s <= 0.02) return;
  const p = closedSmooth([[x - 90 * s, y], [x - 60 * s, y - 52 * s], [x + 60 * s, y - 52 * s], [x + 90 * s, y], [x + 50 * s, y + 42 * s], [x - 6 * s, y + 44 * s], [x - 28 * s, y + 80 * s], [x - 40 * s, y + 40 * s], [x - 70 * s, y + 36 * s]]);
  sheet(p, P.cream, { z: 0.6, seed: 660 + Math.round(x) });
  for (let i = 0; i < 3; i++) sheet(circlePath(x - 36 * s + i * 36 * s, y - 4 * s, 8 * s), P.leaf[1], { z: 0.62, seed: 663 + i, rim: 0.4, shadowScale: 0.3 });
}
function gripHand(x, y, s, t, grip) {
  mug(x, y, s, t, { steam: true });
  const k = 1 - grip * 0.18;
  for (let f = 0; f < 4; f++) { const fy = y - 78 * s + f * 20 * s; sheet(closedSmooth([[x - 60 * s, fy - 9 * s], [x + 10 * s * k, fy - 10 * s], [x + 22 * s * k, fy], [x + 10 * s * k, fy + 10 * s], [x - 60 * s, fy + 9 * s]]), P.skin, { z: 0.7, seed: 600 + f, grain: 0.4, tex: 'paper' }); }
  sheet(closedSmooth([[x - 150 * s, y - 100 * s], [x - 56 * s, y - 92 * s], [x - 44 * s, y - 10 * s], [x - 150 * s, y - 4 * s]]), P.skin, { z: 0.68, seed: 610, grain: 0.4, tex: 'paper' });
  sheet(closedSmooth([[x - 300 * s, y - 110 * s], [x - 140 * s, y - 108 * s], [x - 140 * s, y + 4 * s], [x - 300 * s, y + 8 * s]]), P.coatLight, { z: 0.66, seed: 611 });
}
/** Items that can sit inside a detail window. */
const ITEMS = {
  grip_cup: (cx, cy, t, k) => gripHand(cx + 60, cy + 90, 1.25, t, k),
  phone_down: (cx, cy, t) => { table(cx - 220, cy + 30, 440, { leg: 200 }); phone(cx, cy + 30, 1.6, { faceUp: false }); mug(cx - 120, cy + 30, 0.7, t, { steam: false }); },
  phone_up: (cx, cy, t) => { table(cx - 220, cy + 30, 440, { leg: 200 }); phone(cx, cy + 30, 1.6, { faceUp: true }); },
  mug: (cx, cy, t) => mug(cx, cy + 80, 1.6, t),
  heart: (cx, cy, t) => heart(cx, cy, 70 * (1 + 0.06 * Math.max(0, Math.sin(t * TAU)) ** 6)),
  light: (cx, cy, t) => innerLight(cx, cy, 40, t, 1.2),
  cloud: (cx, cy, t) => moodCloud(cx, cy, 1.0, t, { heavy: 0.9, rain: 0.7 }),
  plate_cold: (cx, cy, t, k, S) => {   // a full steel thali, untouched; 'cool' kills the steam (N_strong_one)
    const cool = S ? clamp(S.v('scene', 'cool', 0)) : 0, steel = mix(P.cream, '#8f989c', 0.55), rim = shade(steel, 0.12);
    const ell = (x, y, rx, ry, n = 24) => closedSmooth([...Array(n)].map((_, i) => { const a = i / n * TAU; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; }));
    sheet(ell(cx, cy + 40, 170, 92), rim, { z: 0.5, seed: 720 });
    sheet(ell(cx, cy + 40, 150, 78), steel, { z: 0.51, seed: 721 });
    sheet(closedSmooth([[cx - 110, cy + 60], [cx - 70, cy + 18], [cx - 10, cy + 22], [cx + 10, cy + 70], [cx - 50, cy + 92], [cx - 100, cy + 88]]), P.cream, { z: 0.53, seed: 722 });
    for (const [dx, dy, col, sd] of [[60, 8, P.leaf[3], 723], [95, 62, P.earth, 725]]) {
      sheet(ell(cx + dx, cy + dy, 42, 22, 14), shade(steel, -0.12), { z: 0.54, seed: sd });
      sheet(ell(cx + dx, cy + dy - 2, 33, 15, 14), col, { z: 0.55, seed: sd + 1 });
    }
    sheet(ell(cx - 20, cy + 100, 52, 26, 16), mix(P.earth, P.cream, 0.45), { z: 0.56, seed: 727 });
    const st = 1 - cool;
    if (st > 0.03) for (let j = 0; j < 3; j++) {
      const pts = [...Array(7)].map((_, i) => [cx - 60 + j * 55 + Math.sin(t * 1.3 + i * 0.9 + j * 2) * 12, cy - 10 - i * 26 * (0.4 + 0.6 * st)]);
      sheet(ribbon(pts, (u) => 13 * (1 - u) * st), mix(P.cream, P.wall, 0.25), { z: 0.58, seed: 730 + j, rim: 0, shadowScale: 0.3, alpha: 0.8 * st });
    }
  },
  bandage: (cx, cy, t, k, S) => {   // her hand, a pale bandage on one finger; 'tuck' slides it down out of the window (N_strong_one)
    const tk = S ? eio(clamp(S.v('scene', 'tuck', 0))) : 0, y = cy + 20 + tk * 300, x = cx + 10;
    sheet(closedSmooth([[x - 260, y - 40], [x - 90, y - 46], [x - 90, y + 70], [x - 260, y + 76]]), P.coatLight, { z: 0.6, seed: 740 });
    sheet(closedSmooth([[x - 100, y - 50], [x + 10, y - 44], [x + 20, y + 40], [x - 100, y + 60]]), P.skin, { z: 0.62, seed: 741, grain: 0.4, tex: 'paper' });
    for (let f = 0; f < 4; f++) { const fy = y - 36 + f * 24, L = [70, 82, 76, 58][f];
      sheet(closedSmooth([[x - 4, fy - 10], [x + L, fy - 9], [x + L + 10, fy + 1], [x + L, fy + 11], [x - 4, fy + 10]]), P.skin, { z: 0.63, seed: 742 + f, grain: 0.4, tex: 'paper' }); }
    const fy = y - 12;
    sheet(closedSmooth([[x + 36, fy - 13], [x + 66, fy - 13], [x + 66, fy + 13], [x + 36, fy + 13]]), mix(P.cream, '#ffffff', 0.3), { z: 0.65, seed: 750, rim: 0.5 });
    sheet(circlePath(x + 51, fy, 6), mix(P.coat, '#c0392b', 0.5), { z: 0.66, seed: 751, rim: 0, shadowScale: 0.2, alpha: 0.7 });
  },
  clock: (cx, cy, t) => {   // hands are ribbons (a bare line path fills nothing, so the old hands were invisible)
    sheet(circlePath(cx, cy, 110), P.cream, { z: 0.5, seed: 700 });
    for (let h = 0; h < 12; h++) { const a = h * Math.PI / 6, r0 = h % 3 ? 92 : 84; sheet(ribbon([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * 100, cy + Math.sin(a) * 100]], h % 3 ? 5 : 8), P.earth, { z: 0.51, seed: 702 + h, rim: 0, shadowScale: 0.2 }); }
    for (const [a, l, w] of [[-Math.PI / 2 + t * 0.3, 80, 9], [0.6 + t * 0.03, 55, 13]]) sheet(ribbon([[cx, cy], [cx + Math.cos(a) * l, cy + Math.sin(a) * l]], w), P.eye, { z: 0.52, seed: 701, rim: 0, shadowScale: 0.3 });
    sheet(circlePath(cx, cy, 12), P.eye, { z: 0.53, seed: 715, rim: 0 });
  }
};
const poly = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
const rrect = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const darken = (a) => { ctx.fillStyle = P.wallDeep; ctx.globalAlpha = a; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.globalAlpha = 1; };
const FRONT = (t, side = 0) => {
  if (side >= 0) branch({ x: -40, y: 1960, ang: -1.36, len: 1300, leaves: 9, leafL: 240, leafW: 84, seed: 7, z: 0.85, sway: 0.028, thick: 22, bend: 0.35 }, t);
  if (side <= 0) branch({ x: W + 60, y: 1960, ang: -2.15, len: 640, leaves: 6, leafL: 240, leafW: 84, seed: 10, z: 0.95, sway: 0.03 }, t);
};


// ───────── off-screen layers (2026-11-20): draw people into a buffer, then use them as a flat shadow or as a paper doll ─────────
let BUFS = null;   // made on first use (node loads this module for the catalog, where there is no document)
/** Run fn into buffer k (frame coordinates, same depth planes) and return the canvas. */
function layer(k, fn) {
  BUFS ||= [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
  const main = ctx, g = BUFS[k].getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, W, H);
  setCtx(g); try { fn(); } finally { setCtx(main); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  return BUFS[k];
}
/** Draw fn as a flat cast shadow (or a flat fill) of one colour. */
function silhouette(fn, color, alpha, blur = 0) {
  if (alpha <= 0.01) return;
  const c = layer(0, fn), g = c.getContext('2d');
  g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalAlpha *= alpha; if (blur) ctx.filter = `blur(${blur}px)`; ctx.drawImage(c, 0, 0); ctx.restore();
}

// ───────── templates ─────────
export const SCENES = {

  portrait: {
    desc: 'Close portrait of ONE person (the signature frame): window, lamp, branches at the edges. Faces right by default; cast "facing": -1 turns them left. Shows inner light, patch, halo, clouds above the head, threads in/out, a wall that comes and goes.',
    slots: { me: 'the person in close-up' },
    options: { night: 'window shows night (default false)', leaves: 'falling leaves 0-6 (default 0)' },
    beats: ['thread_in', 'thread_out', 'wall'],
    focus: (S) => (S.look('me').facing ?? 1) > 0 ? [660, 800] : [460, 800],
    eye: (S) => (S.look('me').facing ?? 1) > 0 ? [723, 623] : [357, 623],
    points: (S) => ((S.look('me').facing ?? 1) > 0 ? { window: [270, 520], lamp: [820, 170] } : { window: [810, 520], lamp: [260, 170] }),
    draw(t, S) {
      const f = S.look('me').facing ?? 1, x = f > 0 ? 610 : 470, cx = x + 80 * f;
      wall(t);
      windowFrame(f > 0 ? 80 : 620, 240, 380, 600, t, { night: S.opt('night', false) });
      lamp(f > 0 ? 820 : 260, 140, 0.9, t, 0.9);
      const halo = S.v('me', 'halo', 0); if (halo > 0) boundaryRing(x + 10 * f, 760, 470, t, halo, { warm: true, thick: 22 });
      branch({ x: f > 0 ? 1120 : -40, y: 620, ang: f > 0 ? -2.6 : -0.54, len: 480, leaves: 5, leafL: 150, leafW: 52, seed: 5, z: 0.3, fade: 0.38, sway: 0.025 }, t);
      S.body('me', x, 1430, f, () => {
        S.clouds('me', x, 330, 0.85);
        person(x, 830, 1.15, t, { ...S.look('me'), ...S.pose('me') });
        const li = S.v('me', 'light', 0.5); if (li > 0.02) innerLight(cx, 940, 26, t, li);
        scar(cx, 950, 1.15, t, S.v('me', 'scar', 0), S.v('me', 'heal', 0));
        patch(cx, 940, 34, S.v('me', 'cover', 0), S.look('me').preset === 'girl' ? P.coatLight : shade(mix(P.leaf[3], P.cream, 0.3), -0.08));
      });
      const heart = S.pt('me', x, 1430, f, [cx, 940]);
      const tin = S.v('scene', 'inThread', 0); if (tin > 0.01) thread([f > 0 ? W + 80 : -80, 880], heart, t, { sag: 40, progress: tin, glow: 0.5, w: 7 });
      const tout = S.v('scene', 'out', 0); if (tout > 0.01) [[300], [700], [1150]].forEach(([ty], i) => thread(heart, [f > 0 ? W + 80 : -80, ty], t, { sag: 30, progress: clamp(tout * 1.4 - i * 0.2), glow: 0.5, w: 6, seed: 670 + i }));
      FRONT(t, f > 0 ? 0 : -1);   // facing left, the big left branch would sit in front of the face in close-ups
      const lv = S.opt('leaves', 0) + Math.round(S.v('me', 'wind', 0) * 6); if (lv) fallingLeaves(t, { n: lv, wind: 0.2 + S.v('me', 'wind', 0), size: 40 });
      const wl = S.v('scene', 'wall', 0); if (wl > 0.01) { const wx = lerp(W + 60, 560, wl * 0.62 / 0.62); sheet(closedSmooth([[wx, -40], [wx + 700, -40], [wx + 700, H + 40], [wx, H + 40]]), mix(P.coat, P.wallDeep, 0.5), { z: 1, seed: 640 }); }
    }
  },

  cafe: {
    desc: 'Café with two tables: ME at the left table facing right, OTHER at the right table facing left. A cloud can hang over the other; a thread can join them. Great hook and warm ending.',
    slots: { me: 'left person (the one who notices)', other: 'right person (the one who feels something)' },
    options: { leaves: 'falling leaves 0-6' },
    beats: ['thread_draw', 'thread_tangle', 'thread_calm', 'phone_down', 'ease_all'],
    focus: () => [560, 960],
    points: () => ({ thread: [545, 1080], phone: [930, 1270], window: [540, 500] }),
    draw(t, S) {
      const ease = S.v('scene', 'ease', 0);
      cafeSet(t, { lamp: 0.8 + 0.2 * ease, wx: 360, wy: 230, shelf: false, lx: 160 });
      floor(1480);
      const th = S.v('scene', 'thread', 0);
      if (S.has('other')) S.body('other', 790, 1390, -1, () => {
        S.clouds('other', 860, 600 - ease * 60, 0.8, ease);
        person(790, 1000, 0.75, t, { facing: -1, ...S.look('other'), ...S.pose('other', ease) });
      });
      S.body('me', 300, 1390, 1, () => {
        S.clouds('me', 240, 620, 0.7, ease);
        person(300, 1000, 0.75, t, { ...S.look('me'), ...S.pose('me') });
        const li = S.v('me', 'light', th > 0 ? 0.6 : 0); if (li > 0.02) innerLight(335, 1040, 16, t, li);
      });
      if (th > 0.01 && S.has('other')) thread(S.pt('me', 300, 1390, 1, [345, 1050]), S.pt('other', 790, 1390, -1, [745, 1050]), t, { sag: 70, progress: th, tangle: S.v('scene', 'tangle', 0), glow: 0.4 + ease * 0.4, w: 6 });
      table(20, 1290, 420, { leg: 420 }); mug(250, 1290, 0.75, t);
      table(640, 1290, 420, { leg: 420 }); mug(760, 1290, 0.75, t); phone(930, 1290, 0.9, { faceUp: S.v('scene', 'phone', 0) > 0.5 });
      const lv = S.opt('leaves', 0) + Math.round(ease * 4); if (lv) fallingLeaves(t, { n: lv, wind: 0.2, size: 38 });
      if (ease > 0.05) dust(t, { n: 16, alpha: 0.5 * ease });
    }
  },

  circle: {
    desc: 'ME in the middle of a café, up to four people around (f1 left, f2 back-left, f3 right, f4 front-right), each with a cloud. Threads can run from all of them into my chest. For "everyone tells me…", friendships, crowds.',
    slots: { me: 'centre person', f1: 'left friend', f2: 'back-left, smaller', f3: 'right friend', f4: 'front-right' },
    options: { alone: 'lab: ME drawn faded, alone among them (default false)' },
    beats: ['thread_draw', 'thread_tangle', 'thread_calm', 'ease_all'],
    focus: () => [540, 960],
    points: () => ({ window: [540, 480], heart: [565, 1060], table: [880, 1360] }),
    draw(t, S) {
      const ease = S.v('scene', 'ease', 0);
      cafeSet(t, { lamp: 0.7 + 0.3 * ease, wx: 360, wy: 200, shelf: false, lx: 140 });
      floor(1500);
      const ME = [520, 1010, 0.72], me = chest(...ME);
      const halo = S.v('me', 'halo', 0); if (halo > 0) boundaryRing(me[0] - 20, 840, 300, t, halo, { warm: true, thick: 16 });
      const POS = { f1: [175, 1060, 0.56, 1], f2: [250, 760, 0.42, 1], f3: [885, 990, 0.6, -1], f4: [905, 1270, 0.5, -1] };
      for (const [slot, [x, y, s, f]] of Object.entries(POS)) {
        if (!S.has(slot)) continue;
        const k = eob(clamp(S.v(slot, 'in', 1))); if (k <= 0.01) continue;
        S.body(slot, x, y + 540 * s, f, () => {
          S.clouds(slot, x + 20 * f, y - 460 * s, 0.75 * s / 0.6 * k, ease);
          const lg = S.opt('alone', false) ? Math.abs(Math.sin(t * 7 + x)) : -1;
          person(x, y - (lg > 0 ? lg * 6 : 0), s * k, t, { facing: f, phase: x * 0.01, ...S.look(slot), ...S.pose(slot, ease), ...(lg >= 0 ? { smile: 1, closed: true, laugh: 0.5 + 0.5 * lg, tilt: 0.16 + 0.05 * lg } : {}) });
        });
      }
      const MEF = ME[1] + 540 * ME[2];
      S.body('me', ME[0], MEF, 1, () => {
        person(ME[0], ME[1], ME[2], t, { ...S.look('me'), ...S.pose('me'), ...(S.opt('alone', false) ? { muted: 0.5 } : {}) });
        const li = S.v('me', 'light', 0.6); if (li > 0.02) innerLight(me[0] - 6, me[1] - 6, 16, t, li);
      });
      const th = S.v('scene', 'thread', 0), meP = S.pt('me', ME[0], MEF, 1, me);
      if (th > 0.01) Object.entries(POS).forEach(([slot, [x, y, s, f]], i) => { if (S.has(slot) && S.v(slot, 'in', 1) > 0.6) thread(S.pt(slot, x, y + 540 * s, f, chest(x, y, s, f)), meP, t, { sag: 40 + i * 12, progress: th, tangle: S.v('scene', 'tangle', 0), glow: 0.3 + ease * 0.4, w: 5, seed: 300 + i }); });
      table(-20, 1330, 300, { leg: 300 }); mug(150, 1330, 0.6, t);
      table(760, 1360, 360, { leg: 300 }); mug(880, 1360, 0.6, t, { steam: false });
      if (ease > 0.05) { fallingLeaves(t, { n: 4, wind: 0.2, size: 36 }); dust(t, { n: 16, alpha: 0.5 * ease }); }
    }
  },

  room: {
    desc: 'ME at home at night by the window, lamp, plant; a small table with mug and phone in front. For carrying feelings home, rest, being alone, saying no.',
    slots: { me: 'the person at home' },
    options: { table: 'show the table with mug and phone (default true)' },
    beats: ['phone_down'],
    focus: () => [580, 900],
    eye: () => [653, 929],
    points: () => ({ phone: [900, 1285], window: [570, 560], lamp: [200, 330] }),
    draw(t, S) {
      bedroomSet(t, { lamp: 0.5 + 0.5 * S.v('me', 'eyes', 0) });
      floor(1460);
      S.body('me', 560, 1610, 1, () => {
        S.clouds('me', 560, 560, 1.0);
        person(560, 1100, 0.95, t, { flow: 0.25, ...S.look('me'), ...S.pose('me') });
        const li = S.v('me', 'light', 0.6); if (li > 0.02) innerLight(620, 1160, 18, t, li);
        scar(620, 1170, 0.95, t, S.v('me', 'scar', 0), S.v('me', 'heal', 0));
      });
      if (S.opt('table', true)) { table(640, 1300, 380, { leg: 300 }); mug(760, 1300, 0.7, t); phone(900, 1300, 0.9, { faceUp: S.v('scene', 'phone', 1) > 0.5 }); }
    }
  },

  inner_window: {
    desc: 'A big round window into the inner world: ME (left) and OTHER (right) small inside, joined by a thread. For explaining research or what happens inside: contagion (transfer), overwhelm (tangle), say vs feel (bubbles, equal, hearts).',
    slots: { me: 'left figure', other: 'right figure' },
    options: {},
    beats: ['open', 'thread_tangle', 'thread_calm', 'transfer', 'bubbles', 'equal', 'hearts'],
    focus: () => [540, 820],
    points: () => ({ window: [540, 820], bubbles: [540, 690], thread: [552, 1035], hearts: [545, 940] }),
    draw(t, S) {
      wall(t); darken(0.3);
      insetWindow(540, 820, 400, t, (cx, cy) => {
        const tangle = S.v('scene', 'tangle', 0), tr = S.v('scene', 'transfer', 0);
        person(cx - 170 + tangle * 30, cy + 170, 0.42, t, { ...S.look('me'), ...S.pose('me'), flow: 0.2 });
        person(cx + 190, cy + 170, 0.42, t, { facing: -1, ...S.look('other'), ...S.pose('other'), flow: 0.2 });
        S.clouds('other', cx + 190, cy - 110, 0.55);
        S.clouds('me', cx - 160, cy - 110, 0.5);
        if (tr > 0.01) moodCloud(lerp(cx + 190, cx - 160, tr), cy - 110 - Math.sin(tr * Math.PI) * 60, 0.5, t, { heavy: 0.8, rain: 0.4 });
        thread([cx - 140 + tangle * 30, cy + 215], [cx + 165, cy + 215], t, { sag: 40, tangle, glow: 0.4 + (1 - tangle) * 0.5, w: 6 });
        innerLight(cx - 140 + tangle * 30, cy + 205, 10, t, S.v('me', 'light', lerp(1.1, 0.35, tangle)));
        const b = S.v('scene', 'bubbles', 0), e = S.v('scene', 'equal', 0);
        bubble(cx - 140, cy - 150, b * lerp(1.0, 0.85, e)); bubble(cx + 150, cy - 100, b * lerp(0.42, 0.85, e));
        const h = S.v('scene', 'hearts', 0); if (h > 0.01) { const beat = 1 + 0.08 * Math.max(0, Math.sin(t * TAU * 1.1)) ** 8; heart(cx - 150, cy + 120, 30 * h * beat); heart(cx + 160, cy + 120, 30 * h * beat); }
      }, { open: S.v('scene', 'open', 1) });
    }
  },

  details: {
    desc: 'OTHER in close-up (facing left) with up to two round detail windows that open on words, showing small clues. options.items = two of: grip_cup, phone_down, phone_up, mug, heart, light, cloud, clock.',
    slots: { other: 'the person whose clues we notice' },
    options: { items: 'list of up to 2 items for the windows, e.g. ["grip_cup","phone_down"]. Also plate_cold (a full thali; beat cool kills the steam) and bandage (a hand with a bandaged finger; beat tuck hides it)' },
    beats: ['open', 'open2', 'cool', 'tuck'],
    focus: () => [520, 820],   // between the clue windows and the face, so a push-in keeps both windows in frame
    points: () => ({ clue: [290, 470], clue2: [300, 960], window: [740, 460], lamp: [240, 120] }),
    draw(t, S) {
      wall(t); windowFrame(560, 200, 360, 520, t, {}); lamp(240, 120, 0.8, t, 0.8);
      S.body('other', 720, 1620, -1, () => {
        S.clouds('other', 640, 300, 0.85);
        person(720, 1060, 1.05, t, { facing: -1, ...S.look('other'), ...S.pose('other') });
      });
      branch({ x: -60, y: 1960, ang: -1.2, len: 1000, leaves: 8, leafL: 220, leafW: 78, seed: 31, z: 0.85, sway: 0.03 }, t);
      const items = S.opt('items', ['grip_cup', 'phone_down']);
      const o1 = S.v('scene', 'open', 0), o2 = S.v('scene', 'open2', 0);
      if (items[0]) insetWindow(290, 470, 200, t, (cx, cy) => ITEMS[items[0]](cx, cy, t, o1, S), { open: o1 });
      if (items[1]) insetWindow(300, 960, 170, t, (cx, cy) => ITEMS[items[1]](cx, cy, t, o2, S), { open: o2 });
    }
  },

  split: {
    desc: 'The frame split in two: ME close on the left half, OTHER close on the right half. For comparisons ("same gift, different rules"), two reactions to one moment. A divider can drop between them.',
    slots: { me: 'left half (faces right)', other: 'right half (faces left)' },
    options: {},
    beats: ['divider'],
    focus: () => [540, 800],
    points: () => ({ divider: [540, 960] }),
    draw(t, S) {
      const half = (slot, f, dx) => {
        ctx.save(); ctx.beginPath(); ctx.rect(dx > 0 ? W / 2 : 0, 0, W / 2, H); ctx.clip(); ctx.translate(dx, 0);
        const x = f > 0 ? 600 : 480, cx = x + 80 * f;
        wall(t); windowFrame(f > 0 ? 80 : 620, 240, 380, 600, t, {}); lamp(f > 0 ? 820 : 260, 140, 0.9, t, 0.9);
        S.body(slot, x, 1430, f, () => {
          S.clouds(slot, x, 330, 0.8);
          person(x, 830, 1.15, t, { ...S.look(slot), facing: f, ...S.pose(slot) });
          const li = S.v(slot, 'light', 0.5); if (li > 0.02) innerLight(cx, 940, 26, t, li);
          patch(cx, 940, 34, S.v(slot, 'cover', 0), shade(mix(P.leaf[3], P.cream, 0.3), -0.08));
        });
        FRONT(t, f > 0 ? 1 : -1);
        ctx.restore();
      };
      half('me', 1, -270); half('other', -1, 270);
      const dv = S.v('scene', 'divider', 0);
      if (dv > 0.01) { const y = lerp(-H, 0, clamp(dv)); sheet(closedSmooth([[W / 2 - 12, y - 40], [W / 2 + 12, y - 40], [W / 2 + 14, y + H + 40], [W / 2 - 14, y + H + 40]]), P.wallDeep, { z: 0.9, seed: 680 }); }
    }
  },

  lineup: {
    desc: 'Rows of people (default: four women on top, four men below); the "lit" ones glow from inside and tiny sparks drift to them. For statistics ("one in five", "as often in men as in women"). options.set "library" = one row of five at a library table, me in the middle.',
    slots: { me: 'only for set "library": the lit person in the middle' },
    options: { set: '"wall" (two rows, default) or "library"', rows: 'two lists of presets', lit: 'index of the lit person in each row, e.g. [2,1]' },
    beats: ['glow', 'signals'],
    focus: () => [540, 1000],
    points: (S) => { if (S.opt('set', 'wall') === 'library') return { lit: [560, 1000], table: [540, 1240] }; const l = S.opt('lit', [2, 1]); return { top_row: [545, 680], bottom_row: [545, 1160], lit: [190 + l[0] * 250, 700], lit2: [190 + l[1] * 250, 1180] }; },
    draw(t, S) {
      const g = S.v('scene', 'glow', 0), sig = S.v('scene', 'signals', 0);
      if (S.opt('set', 'wall') === 'library') {
        librarySet(t, { lamp: 0.9 }); floor(1500);
        const xs = [150, 340, 540, 740, 930], others = ['figure', 'man', 'figure', 'woman'];
        xs.forEach((x, i) => {
          const me = i === 2;
          if (me) softSpot(x + 20, 1000, 260, P.cream, 0.3 * g);
          person(x, 1080, 0.48, t, me ? { ...S.look('me'), ...S.pose('me'), flow: 0.3 } : { preset: others[i > 2 ? i - 1 : i], muted: 0.3 + 0.2 * g, phase: i * 1.3, flow: 0.2 });
          if (me && g > 0.01) innerLight(x + 30, 1110, 16, t, g * 1.3);
          if (!me && sig > 0) for (let k = 0; k < 3; k++) { const u = clamp(sig * 1.6 - k * 0.25 - rnd(i * 3 + k) * 0.2); if (u <= 0) continue; const sx = lerp(x + 20, xs[2] + 30, eio(u)), sy = lerp(900, 1100, eio(u)) - Math.sin(u * Math.PI) * 160; sheet(new Path2D(`M${sx} ${sy - 9} L${sx + 4} ${sy - 3} L${sx + 10} ${sy} L${sx + 4} ${sy + 3} L${sx} ${sy + 9} L${sx - 4} ${sy + 3} L${sx - 10} ${sy} L${sx - 4} ${sy - 3} Z`), P.cream, { z: 0.75, seed: 620 + k, rim: 0.4, grain: 0.2, shadowScale: 0.4 }); }
        });
        table(40, 1240, 1000, { leg: 400 });
        return;
      }
      wall(t);
      const rows = S.opt('rows', [['woman', 'bob', 'girl', 'elder'], ['man', 'bearded', 'man', 'boy']]), lit = S.opt('lit', [2, 1]);
      rows.forEach((cast, r) => cast.forEach((preset, i) => {
        const x = 170 + i * 250, y = r === 0 ? 760 : 1240, me = i === lit[r];
        if (me) softSpot(x + 20, y - 40, 200, P.cream, 0.3 * g);
        person(x, y, 0.42, t, { preset, muted: me ? 0 : 0.15 + 0.2 * g, phase: i + r * 2, flow: 0.2 });
        if (me && g > 0.01) innerLight(x + 26, y + 30, 12, t, g * 1.3);
      }));
    }
  },

  memory: {
    desc: 'A childhood memory in a classroom (palette defaults to plum): ME is the child (use preset "boy" or "child") on the left, OTHER is a grown-up on the right. For "as kids we were told…". Threads can run from the child to the grown-up.',
    slots: { me: 'the child (boy or child)', other: 'the grown-up (bearded, woman, elder…)' },
    options: {},
    beats: ['thread_draw'],
    palette: 'plum',
    focus: () => [420, 900],
    points: () => ({ board: [540, 510], clock: [900, 190] }),
    draw(t, S) {
      classroomSet(t); floor(1480);
      if (S.has('other')) S.body('other', 880, 1410, -1, () => {
        S.clouds('other', 860, 560, 0.6);
        person(880, 900, 0.95, t, { facing: -1, muted: 0.3, ...S.look('other'), ...S.pose('other') });
      });
      S.body('me', 340, 1520, 1, () => {
        person(340, 1060, 0.85, t, { ...S.look('me'), ...S.pose('me') });
        const li = S.v('me', 'light', 0.8); if (li > 0.02) innerLight(400, 1110, 16, t, li);
        patch(400, 1110, 24, S.v('me', 'cover', 0), P.leaf[2]);
      });
      const th = S.v('scene', 'thread', 0); if (th > 0.01 && S.has('other')) thread(S.pt('me', 340, 1520, 1, [400, 1120]), S.pt('other', 880, 1410, -1, [826, 970]), t, { sag: 30, progress: th, w: 5, glow: 0.3 });
    }
  },

  wide: {
    desc: 'Outdoor landscape: a paper sun/moon, birds, rolling felt hills; ME small among them. For time passing, a walk, calm openings and endings.',
    slots: { me: 'the person among the hills' },
    options: { frost: 'cold: drifting frost stars (default false)', leaves: 'falling leaves 0-8' },
    beats: [],
    focus: () => [560, 1000],
    points: () => ({ sun: [760, 470], birds: [300, 420], hills: [540, 1250] }),
    draw(t, S) {
      wall(t);
      disc(760, 470, 118); birds(300, 420, 4, t, { scale: 0.9 });
      foliageBand(930, { color: mix(P.leaf[3], P.wall, 0.35), seed: 1, r: 90, shift: t * 6, z: 0.2, amp: 40 });
      foliageBand(1060, { color: P.leaf[2], seed: 2, r: 100, shift: t * 12, z: 0.3, amp: 50 });
      S.body('me', 560, 1470, 1, () => {
        S.clouds('me', 560, 760, 0.6);
        person(560, 1095, 0.7, t, { tilt: 0.06, ...S.look('me'), ...S.pose('me') });
      });
      foliageBand(1330, { color: P.leaf[1], seed: 3, r: 120, shift: t * 20, z: 0.55, amp: 55 });
      if (S.opt('frost', false)) for (let k = 0; k < 9; k++) frost(rnd(k * 7) * W + Math.sin(t + k) * 30, (rnd(k * 3) * H + t * (40 + rnd(k) * 30)) % (H * 0.8), 14 + rnd(k * 2) * 12, t * 0.4 + k, { z: 0.5 });
      foliageBand(1580, { color: P.leaf[0], seed: 4, r: 140, shift: t * 30, z: 0.75, amp: 60 });
      const lv = S.opt('leaves', 4) + Math.round(S.v('me', 'wind', 0) * 6); if (lv) fallingLeaves(t, { n: lv, wind: 0.4, z: 0.8, size: 40 });
      branch({ x: -70, y: 1150, ang: -0.3, len: 400, leaves: 5, leafL: 210, leafW: 74, seed: 12, z: 0.9, sway: 0.03 }, t);
      branch({ x: 1150, y: 760, ang: Math.PI + 0.25, len: 520, leaves: 6, leafL: 200, leafW: 70, seed: 13, z: 0.9, sway: 0.03, colors: [P.leafFront, P.leaf[0]] }, t);
    }
  },

  // ═══════════ added 2026-11-13: the bare stage (rhythm: rich, bare, rich; room for symbols) ═══════════
  stage: {
    desc: 'A bare stage: ONE person on a plain felt wall with lots of empty space above and beside them, made for symbols, tags and list cards. Optional OTHER on the right and a quiet faded crowd far behind (a group, everyone else). Use it between richer scenes so the picture breathes.',
    slots: { me: 'the person (centre; left when OTHER is there)', other: 'a second person on the right (optional)' },
    options: { crowd: 'small faded people far behind, 0-5 (default 0)', crowd_side: '"around", "left" or "right": where the crowd stands (default "around")', spot: 'a soft pool of light behind ME (default true)', me_x: 'x of ME (default 540, or 360 with OTHER); e.g. 860 with crowd_side left leaves an empty floor between' },
    beats: ['thread_out', 'applause'],
    focus: (S) => (S.has('other') ? [570, 900] : [540, 880]),
    points: (S) => ({ top: [540, 360], left: [240, 640], right: [840, 640], crowd: [S.opt('crowd_side', 'around') === 'left' ? 260 : S.opt('crowd_side', 'around') === 'right' ? 820 : 540, 1120] }),
    draw(t, S) {
      wall(t);
      const two = S.has('other'), mx = S.opt('me_x', two ? 360 : 540), ox = 800;
      if (S.opt('spot', true)) softSpot(mx, 860, 560, P.cream, 0.2);
      const n = clamp(Math.round(S.opt('crowd', 0)), 0, 5), side = S.opt('crowd_side', 'around');
      const xs = side === 'left' ? [90, 210, 330, 150, 270] : side === 'right' ? [750, 870, 990, 810, 930] : [120, 960, 260, 820, 40];
      for (let k = 0; k < n; k++) {
        const x = xs[k], back = k >= 3 ? 1 : 0;
        person(x, 1150 - back * 40, 0.42 - back * 0.05, t, { preset: k % 2 ? 'man' : 'bob', muted: 0.5 + back * 0.12, facing: x < 540 ? 1 : -1, phase: k * 1.3, blush: 0 });
        const cl = S.v('scene', 'clap', 0);
        if (cl > 0.02) {   // applause: little paper sparks pop over each pair of hands, out of step with each other
          const ph = ((t * 2.6 + k * 0.37) % 1), hx = x + (x < 540 ? 40 : -40), hy = 1150 - back * 40 + 150;
          for (let a = 0; a < 3; a++) { const ang = -Math.PI / 2 + (a - 1) * 0.6, r0 = 24 + ph * 34;
            sheet(ribbon([[hx + Math.cos(ang) * r0, hy + Math.sin(ang) * r0], [hx + Math.cos(ang) * (r0 + 30), hy + Math.sin(ang) * (r0 + 30)]], 10), P.cream, { z: 0.5, seed: 760 + a, rim: 0, shadowScale: 0.2, alpha: cl * (1 - ph) * 0.9 }); }
        }
      }
      floor(1560, { color: shade(P.wallDeep, -0.06) });
      S.body('me', mx, 1900, 1, () => {
        S.clouds('me', mx + 40, 470, 0.8);
        person(mx, 1060, two ? 0.86 : 0.95, t, { ...S.look('me'), ...S.pose('me') });
        const s = two ? 0.86 : 0.95, cx = mx + 62 * s, cy = 1060 + 75 * s;
        const li = S.v('me', 'light', 0); if (li > 0.02) innerLight(cx, cy, 22, t, li);
        scar(cx, cy + 10, s, t, S.v('me', 'scar', 0), S.v('me', 'heal', 0));
        patch(cx, cy, 30, S.v('me', 'cover', 0), P.coatLight);
      });
      if (two) S.body('other', ox, 1900, -1, () => {
        S.clouds('other', ox - 30, 560, 0.7);
        person(ox, 1130, 0.8, t, { facing: -1, ...S.look('other'), ...S.pose('other') });
        const li = S.v('other', 'light', 0); if (li > 0.02) innerLight(ox - 50, 1190, 18, t, li);
      });
      const tout = S.v('scene', 'out', 0);
      if (tout > 0.01) { const hp = S.pt('me', mx, 1900, 1, [mx + 59, 1131]); [[300], [760], [1180]].forEach(([ty], i) => thread(hp, [W + 80, ty], t, { sag: 30, progress: clamp(tout * 1.4 - i * 0.2), glow: 0.5, w: 6, seed: 680 + i })); }
    }
  },

  // ═══════════ added 2026-11-12 (kit 2): seeing why, discernment, walking away ═══════════

  pinboard: {
    desc: 'A felt pinboard with up to four pinned cards (a face, a cloud, a child, a cracked heart…) and red threads joining them, ME in front looking up at it. For "you see their patterns, their pain, their past", "connect the dots", "a whole profile on why…". Cards pop in on pin…pin4; connect draws the threads; thread_tangle knots them.',
    slots: { me: 'the one reading the board (bottom-left, facing right)' },
    options: { cards: 'list of up to 4 icons, default ["face","cloud","child","crack"]. Icons: face, child, cloud, crack, heart, house, clock, light, stone, alone', who: 'preset drawn on the "face" card (default "man")' },
    beats: ['pin', 'pin2', 'pin3', 'pin4', 'connect', 'thread_tangle', 'thread_calm'],
    focus: () => [540, 640],
    points: () => ({ board: [540, 644], card: [300, 445], card2: [770, 415], card3: [330, 835], card4: [760, 815] }),
    draw(t, S) {
      wall(t); lamp(880, 110, 0.7, t, 0.8);
      sheet(rrect(86, 212, 912, 864, 26), shade(P.earth, -0.3), { z: 0.2, seed: 840 });
      sheet(rrect(118, 244, 848, 800, 14), mix(P.earth, P.leaf[3], 0.25), { z: 0.22, seed: 841, grain: 1 });
      const C = [[300, 440, -0.06], [770, 410, 0.05], [330, 830, 0.04], [760, 810, -0.05]];
      const K = [S.v('scene', 'pin', 0), S.v('scene', 'pin2', 0), S.v('scene', 'pin3', 0), S.v('scene', 'pin4', 0)];
      const cards = S.opt('cards', ['face', 'cloud', 'child', 'crack']);
      C.forEach(([x, y, r], i) => {
        const k = eob(clamp(K[i])); if (k <= 0.01 || !cards[i]) return;
        ctx.save(); ctx.translate(x, y - 90); ctx.rotate(r + Math.sin(t * 1.1 + i) * 0.01); ctx.scale(k, k); ctx.translate(0, 90);
        const card = new Path2D(); card.roundRect(-125, -100, 250, 210, 10);
        sheet(card, P.cream, { z: 0.4, seed: 845 + i, tex: 'paper' });
        ctx.save(); ctx.clip(card); ICON(cards[i], 0, 10, 0.85, t, S.opt('who', 'man')); ctx.restore();
        ctx.restore();
      });
      const con = S.v('scene', 'connect', 0), tg = S.v('scene', 'tangle', 0);
      if (con > 0.01) [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3], [1, 2]].forEach(([a, b], i) => {
        if (K[a] < 0.6 || K[b] < 0.6 || !cards[a] || !cards[b]) return;
        thread([C[a][0], C[a][1] - 88], [C[b][0], C[b][1] - 88], t, { sag: 30 + i * 8, progress: clamp(con * 1.7 - i * 0.14), tangle: tg * 0.8, color: P.blood, w: 5, z: 0.46, seed: 850 + i });
      });
      C.forEach(([x, y], i) => { if (K[i] > 0.3 && cards[i]) sheet(circlePath(x, y - 88, 13), P.blood, { z: 0.5, seed: 856 + i, rim: 0.8 }); });
      plant(930, 1420, 1.0, t);
      const pose = S.pose('me');
      S.body('me', 220, 1700, 1, () => {
        person(220, 1300, 0.75, t, { ...S.look('me'), ...pose, tilt: pose.tilt + 0.1 });
        const li = S.v('me', 'light', 0.5); if (li > 0.02) innerLight(266, 1352, 16, t, li);
      });
    }
  },

  mirror: {
    desc: 'ME in front of a tall oval mirror, the reflection looking back. For self-respect, self-abandonment, "if this is you". fog = the reflection fades behind a mist (losing yourself); unfog brings it back; reflect_glow lights the mirror (meeting yourself). The reflection copies my face and light.',
    slots: { me: 'the person at the mirror (left, facing right)' },
    options: {},
    beats: ['fog', 'unfog', 'reflect_glow'],
    focus: () => [560, 860],
    points: () => ({ mirror: [760, 800], reflection: [772, 870], table: [760, 1220] }),
    eye: () => [413, 889],
    draw(t, S) {
      wall(t); lamp(200, 120, 0.8, t, 0.8);
      const glow = S.v('scene', 'glow', 0), fog = S.v('scene', 'fog', 0);
      softSpot(760, 800, 520, P.cream, 0.12 + 0.2 * glow);
      const halo = S.v('me', 'halo', 0); if (halo > 0) boundaryRing(330, 900, 360, t, halo, { warm: true, thick: 18 });
      const glass = new Path2D(); glass.ellipse(760, 800, 230, 380, 0, 0, TAU);
      const frame = new Path2D(); frame.ellipse(760, 800, 268, 418, 0, 0, TAU); frame.ellipse(760, 800, 230, 380, 0, 0, TAU, true);
      ctx.save(); ctx.clip(glass);
      ctx.fillStyle = mix(P.wall, P.cream, 0.38); ctx.fillRect(500, 400, 540, 800);
      softSpot(620, 520, 240, P.cream, 0.3);
      const look = S.look('me'), pose = S.pose('me'), li = S.v('me', 'light', 0.5) * (1 - fog);
      S.body('me', 840, 1570, -1, () => {
        person(840, 1060, 0.95, t, { ...look, ...pose, facing: -1, muted: 0.12 });
        if (li > 0.02) innerLight(781, 1127, 18, t, li);
        scar(781, 1137, 0.95, t, S.v('me', 'scar', 0), S.v('me', 'heal', 0));
      });
      if (glow > 0.01) softSpot(760, 860, 300, P.cream, 0.35 * glow);
      if (fog > 0.01) { ctx.globalAlpha = clamp(fog) * 0.9; ctx.fillStyle = mix(P.cream, P.wall, 0.5); ctx.fillRect(500, 400, 540, 800); ctx.globalAlpha = 1; for (let k = 0; k < 5; k++) softSpot(640 + k * 60, 600 + rnd(k) * 400, 160, P.cream, 0.25 * fog); }
      ctx.restore();
      sheet(frame, shade(P.earth, -0.2), { z: 0.4, seed: 860 });
      table(520, 1220, 480, { leg: 320 }); mug(640, 1220, 0.6, t, { steam: false }); plant(920, 1220, 0.6, t);
      S.body('me', 320, 1570, 1, () => {
        S.clouds('me', 320, 560, 0.8);
        person(320, 1060, 0.95, t, { ...look, ...pose });
        const li2 = S.v('me', 'light', 0.5); if (li2 > 0.02) innerLight(379, 1127, 18, t, li2);
        scar(379, 1137, 0.95, t, S.v('me', 'scar', 0), S.v('me', 'heal', 0));
      });
    }
  },

  umbrella: {
    desc: 'A rainy street at dusk: ME (left) and OTHER (right) under one storm cloud. I hold a felt umbrella: shelter_other = it covers them and the rain falls on me (defending them over myself); shelter_me = I keep myself dry; shelter_both = it widens over both. ease_all thins the rain. Starts over the other.',
    slots: { me: 'left, holding the umbrella', other: 'right' },
    options: {},
    beats: ['shelter_other', 'shelter_me', 'shelter_both', 'ease_all'],
    focus: () => [550, 880],
    points: (S) => ({ umbrella: [lerp(370, 730, S.v('scene', 'shelter', 1)), 640], storm: [540, 330], puddle: [640, 1400] }),
    draw(t, S) {
      const ease = S.v('scene', 'ease', 0), pos = S.v('scene', 'shelter', 1);
      wall(t);
      plane(pOf(0.15), () => { for (let k = 0; k < 6; k++) {
        const x = -60 + k * 200, w = 170, h = 230 + rnd(k * 3.3) * 190, col = mix(P.leaf[0], P.wall, 0.45);
        sheet(poly([[x, 1090], [x, 1090 - h], [x + w / 2, 1090 - h - 70], [x + w, 1090 - h], [x + w, 1090]]), col, { z: 0.15, seed: 870 + k });
        for (let j = 0; j < 2; j++) { const on = rnd(k * 5 + j) > 0.4; const wp = new Path2D(); wp.roundRect(x + 30 + j * 70, 1090 - h + 50, 40, 52, 6); if (on) softSpot(x + 50 + j * 70, 1090 - h + 76, 60, P.cream, 0.3); sheet(wp, on ? mix(P.cream, '#FFE7B0', 0.3) : shade(col, -0.15), { z: 0.17, seed: 880 + j, rim: 0.5 }); }
      } });
      floor(1330);
      for (const [px, pw] of [[180, 160], [640, 220], [930, 120]]) { const p = new Path2D(); p.ellipse(px, 1400, pw, 18, 0, 0, TAU); sheet(p, mix(P.wallDeep, P.cream, 0.25), { z: 0.32, seed: 890 + px, rim: 0.6 }); }
      moodCloud(540, 330 - ease * 40, 2.1, t, { heavy: 1 - ease * 0.8, rain: 0, light: ease });
      S.clouds('me', 330, 620, 0.6);
      person(330, 1010, 0.68, t, { ...S.look('me'), ...S.pose('me', ease) });
      if (S.has('other')) S.body('other', 770, 1380, -1, () => {
        S.clouds('other', 770, 620, 0.6);
        person(770, 1010, 0.68, t, { facing: -1, ...S.look('other'), ...S.pose('other', ease) });
      });
      const li = S.v('me', 'light', 0.5); if (li > 0.02) innerLight(372, 1058, 14, t, li);
      const ux = lerp(370, 730, pos), ur = lerp(175, 330, clamp(1 - Math.abs(pos - 0.5) * 2)), uy = 700;
      rainField(-40, W + 40, 440, 1340, t, 1 - ease * 0.85, { skip: (x, y) => Math.abs(x - ux) < ur * 0.96 && y > uy - 40 });
      umbrella(ux, uy, ur, t, 455, 1125);
      if (ease > 0.05) dust(t, { n: 14, alpha: 0.5 * ease });
    }
  },

  doorway: {
    desc: 'ME inside by the wall; an open door on the right with OTHER standing in the doorway (a storm outside, a cloud over them). door_close swings the door gently shut (a boundary, "they don\'t get access"); door_try swings it half shut and back open (a boundary that never holds); door_open opens it.',
    slots: { me: 'inside (left, facing right)', other: 'in the doorway (facing left)' },
    options: { open: 'starting door: 0 open (default) … 1 shut' },
    beats: ['door_close', 'door_open', 'door_try'],
    focus: () => [600, 900],
    points: () => ({ door: [740, 880], storm: [740, 560], picture: [220, 445] }),
    draw(t, S) {
      wall(t); lamp(260, 140, 0.8, t, 0.85);
      const pic = new Path2D(); pic.roundRect(110, 360, 220, 170, 8); sheet(pic, shade(P.earth, -0.2), { z: 0.2, seed: 900 });
      sheet(closedSmooth([[130, 512], [190, 430], [235, 480], [270, 440], [312, 512]]), P.leaf[2], { z: 0.22, seed: 901 });
      floor(1440);
      sheet(poly([[556, 1404], [556, 336], [924, 336], [924, 1404]]), shade(P.wallDeep, -0.08), { z: 0.2, seed: 902 });
      ctx.save(); ctx.beginPath(); ctx.rect(590, 370, 300, 1034); ctx.clip();
      ctx.fillStyle = shade(P.wallDeep, -0.38); ctx.fillRect(590, 370, 300, 1034);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,240,228,0.6)'; ctx.beginPath(); ctx.arc(610 + rnd(i * 3) * 260, 400 + rnd(i * 5) * 260, 2 + rnd(i) * 1.5, 0, TAU); ctx.fill(); }
      rainField(590, 890, 370, 1404, t, 0.5);
      if (S.has('other')) S.body('other', 770, 1390, -1, () => {
        S.clouds('other', 745, 640, 0.6);
        person(770, 1010, 0.7, t, { facing: -1, ...S.look('other'), ...S.pose('other') });
      });
      ctx.restore();
      const d = clamp(S.v('scene', 'door', S.opt('open', 0)));
      const fx = lerp(1130, 590, eio(d)), ty = lerp(300, 370, d), by = lerp(1470, 1404, d);
      const Q = (u, v) => [lerp(890, fx, u), lerp(lerp(370, ty, u), lerp(1404, by, u), v)];
      const quad = (u0, u1, v0, v1) => { const p = new Path2D(); [Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)].forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
      const leafCol = fx > 890 ? shade(P.leaf[1], 0.06) : P.leaf[1];
      if (Math.abs(fx - 890) > 6) {
        sheet(quad(0, 1, 0, 1), leafCol, { z: 0.5, seed: 905 });
        if (Math.abs(fx - 890) > 60) { sheet(quad(0.18, 0.82, 0.08, 0.42), shade(leafCol, -0.1), { z: 0.52, seed: 906, rim: 0.8 }); sheet(quad(0.18, 0.82, 0.52, 0.92), shade(leafCol, -0.1), { z: 0.52, seed: 907, rim: 0.8 }); const [kx, ky] = Q(0.86, 0.5); sheet(circlePath(kx, ky, 12), P.earth, { z: 0.55, seed: 908 }); }
      }
      if (d > 0.9) softSpot(590, 880, 120, P.cream, 0.25 * (d - 0.9) * 10);
      S.body('me', 290, 1520, 1, () => {
        const halo = S.v('me', 'halo', 0); if (halo > 0) boundaryRing(330, 920, 330, t, halo, { warm: true, thick: 16 });
        S.clouds('me', 300, 640, 0.6);
        person(290, 1080, 0.82, t, { ...S.look('me'), ...S.pose('me') });
        const li = S.v('me', 'light', 0.5); if (li > 0.02) innerLight(341, 1137, 16, t, li);
        scar(341, 1147, 0.82, t, S.v('me', 'scar', 0), S.v('me', 'heal', 0));
      });
    }
  },

  scales: {
    desc: 'A big felt balance scale: what is mine (left pan) against what is theirs (right pan). weigh_theirs tips their side down (their pain outranks mine), weigh_mine tips mine down, level evens it out. Optional ME bottom-left and OTHER bottom-right watching. options.left / options.right pick the icons.',
    slots: { me: 'optional, small bottom-left', other: 'optional, small bottom-right' },
    options: { left: 'icon on my pan (default "heart")', right: 'icon on their pan (default "cloud")' },
    beats: ['weigh_theirs', 'weigh_mine', 'level', 'tears_land'],
    focus: () => [540, 820],
    points: () => ({ beam: [540, 560], mine: [180, 860], theirs: [900, 860] }),
    draw(t, S) {
      wall(t); softSpot(540, 760, 620, P.cream, 0.14); lamp(540, 90, 0.7, t, 0.7);
      const L = S.opt('left', 'heart'), R = S.opt('right', 'cloud');
      const tip = S.v('scene', 'tip', 0);
      balance(540, 560, t, tip, (side, x, y) => ICON(side < 0 ? L : R, x, y - ((side < 0 ? L : R) === 'cloud' ? 70 : 52), 0.8, t, 'man'));
      // tears_land (2026-11-28): drops rain onto THEIR pan, bounce off and fade; the beam does not move (it weighs nothing)
      const dk = S.v('scene', 'drops', 0);
      if (dk > 0.001 && dk < 0.999) {
        const a = tip * 0.26 + Math.sin(t * 1.3) * 0.012, px = 540 + Math.cos(a) * 360, py = 560 + Math.sin(a) * 360 + 320 - 70;
        for (let i = 0; i < 7; i++) {
          const p = (dk - i / 10) / 0.25; if (p <= 0 || p >= 1.5) continue;
          const x0 = px + ((i * 53) % 140) - 70;
          let x = x0, y, al = 1;
          if (p < 1) y = 200 + (py - 200) * p * p;
          else { const q = (p - 1) / 0.5; y = py - Math.sin(q * Math.PI) * 70; x = x0 + (i % 2 ? 1 : -1) * q * 60; al = 1 - q; }
          tearDrop(x, y, 16, mix(P.cream, '#FFFFFF', 0.3), al, 960 + i);
        }
      }
      if (S.has('me')) S.body('me', 170, 1600, 1, () => { person(170, 1330, 0.5, t, { ...S.look('me'), ...S.pose('me'), tilt: 0.08 }); const li = S.v('me', 'light', 0.5); if (li > 0.02) innerLight(201, 1365, 12, t, li); S.clouds('me', 170, 1060, 0.45); });
      if (S.has('other')) S.body('other', 910, 1600, -1, () => { person(910, 1330, 0.5, t, { facing: -1, ...S.look('other'), ...S.pose('other'), tilt: 0.08 }); S.clouds('other', 910, 1060, 0.45); });
    }
  },

  peel: {
    desc: 'What hides behind behaviour. One person in close-up (only "other") or a row of two-three (other, other2, other3), each with a felt patch on the chest; peel, peel2, peel3 flip the patches open to show a small round window with what is underneath (a crying child, a lonely figure, a cracked heart…). For "the wound behind the sarcasm", "the fear behind the distance".',
    slots: { other: 'first (or only) person', other2: 'second in the row', other3: 'third in the row' },
    options: { inside: 'icons under the patches, default ["child","alone","crack"]. Icons: face, child, cloud, crack, heart, house, clock, light, stone, alone' },
    beats: ['peel', 'peel2', 'peel3'],
    focus: (S) => (S.has('other2') ? [540, 1000] : [690, 1000]),
    points: (S) => { const n = ['other', 'other2', 'other3'].filter((k) => S.has(k)).length; const LAY = n <= 1 ? [[700, 820, 1.0, -1]] : n === 2 ? [[300, 860, 0.7, 1], [790, 860, 0.7, -1]] : [[185, 860, 0.6, 1], [540, 820, 0.62, -1], [895, 860, 0.6, -1]]; const o = {}; LAY.slice(0, Math.max(1, n)).forEach(([x, y, s, f], i) => { o[i ? 'patch' + (i + 1) : 'patch'] = [x + 10 * s * f, y + 360 * s]; }); return o; },
    draw(t, S) {
      wall(t);
      const slots = ['other', 'other2', 'other3'].filter((k) => S.has(k)), n = slots.length;
      const LAY = n <= 1 ? [[700, 820, 1.0, -1]] : n === 2 ? [[300, 860, 0.7, 1], [790, 860, 0.7, -1]] : [[185, 860, 0.6, 1], [540, 820, 0.62, -1], [895, 860, 0.6, -1]];
      const K = [S.v('scene', 'peel', 0), S.v('scene', 'peel2', 0), S.v('scene', 'peel3', 0)];
      const items = S.opt('inside', ['child', 'alone', 'crack']);
      slots.forEach((slot, i) => {
        const [x, y, s, f] = LAY[i];
        softSpot(x, y - 120 * s, 420 * s, P.cream, 0.16);
        if (n > 1) lamp(x, 110, 0.55, t, 0.6 + 0.4 * clamp(K[i]));
        S.body(slot, x, y + 900 * s, f, () => {
          S.clouds(slot, x - 10 * f, y - 470 * s, 0.75 * s);
          person(x, y, s, t, { facing: f, ...S.look(slot), ...S.pose(slot) });
        });
        const cx = x + 10 * s * f, cy = y + 360 * s, r = 150 * s, k = clamp(K[i]);
        if (k > 0.02) insetWindow(cx, cy, r, t, (ix, iy) => ICON(items[i] || 'child', ix, iy + 10 * s, r / 110, t, 'man'), { open: 1, ring: shade(P.coat, -0.1) });
        const c = Math.cos(k * Math.PI * 0.5), hx = cx - r * 1.2;
        if (c < 0.03) return;
        ctx.save(); ctx.translate(hx, cy); ctx.scale(c, 1); ctx.rotate(-0.06 * Math.sin(k * Math.PI));
        const pp = new Path2D(); pp.roundRect(0, -r * 1.2, r * 2.4, r * 2.4, r * 0.7);
        const col = mix(shade(mix(P.coatLight, P.earth, 0.4), 0.05), shade(P.coat, -0.12), k * 0.8);
        sheet(pp, col, { z: 0.8, seed: 910 + i });
        for (let j = 0; j < 10; j++) { const a = (j / 10) * TAU; sheet(circlePath(r * 1.2 + Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, 4 * s + 1.5), P.cream, { z: 0.81, seed: 915 + j, rim: 0, shadowScale: 0.2, grain: 0.2 }); }
        ctx.restore();
      });
    }
  },

  shadow: {
    desc: "A lamp throws a circle of warm light on the wall. OTHER (an adult, right, facing left) stands in front of it, and on the wall behind is their shadow. shadow_child turns the grown-up shadow into the shadow of a small child (the child you see behind the adult). shadow_hold: ME (bottom-left, optional) and her shadow appears beside the child shadow and bends down to it (care, holding the child, or saying goodbye to it). shadow_adult turns it back. For 'you see the child inside them', 'you can't unsee who they were'.",
    slots: { other: 'the adult in front of the wall (right, facing left)', me: 'optional: the one who sees (bottom-left, facing right)' },
    options: { glow: 'strength of the lamp circle 0.5-1.2 (default 1)' },
    beats: ['shadow_child', 'shadow_adult', 'shadow_hold'],
    focus: () => [470, 930],
    points: () => ({ wall: [440, 860], child: [430, 1000], lamp: [1000, 1500] }),
    draw(t, S) {
      const k = eio(clamp(S.v('scene', 'shade', 0))), hold = eio(clamp(S.v('scene', 'hold', 0))), g = S.opt('glow', 1);
      wall(t);
      softSpot(450, 880, 470, P.cream, 0.55 * g);          // the lamp's circle of light on the wall
      softSpot(450, 880, 300, P.cream, 0.35 * g);
      softSpot(1060, 1560, 380, P.cream, 0.4 * g);         // the lamp itself, off-frame bottom right
      const look = S.look('other'), pose = S.pose('other');
      const dark = mix(P.wallDeep, '#000000', 0.25);
      // the grown-up shadow: bigger and higher than the person (the lamp is low)
      silhouette(() => person(470, 830, 1.12, t, { facing: -1, ...look, castChild: false, sad: 0, tear: 0, flow: 0.3 }), dark, 0.5 * (1 - k), 4);
      // the child's shadow, small, head bowed, inside the light
      const bob = Math.sin(t * 1.3) * 3;
      silhouette(() => person(440, 1180 + bob, 0.6, t, { preset: 'child', facing: -1, sad: 1, flow: 0.25, tilt: -0.12 }), dark, 0.62 * k, 3);
      // her shadow joins it and bends toward the child
      if (S.has('me')) silhouette(() => person(lerp(150, 230, hold), 1020, 0.95, t, { ...S.look('me'), facing: 1, flow: 0.3, tilt: 0.22 * hold }), dark, 0.5 * hold, 4);
      S.clouds('other', 760, 560, 0.6);
      S.body('other', 790, 1700, -1, () => person(790, 1060, 0.95, t, { facing: -1, ...look, ...pose }));
      if (S.has('me')) S.body('me', 160, 1700, 1, () => { person(160, 1290, 0.7, t, { ...S.look('me'), ...S.pose('me') }); const li = S.v('me', 'light', 0.4); if (li > 0.02) innerLight(203, 1339, 14, t, li); });
    }
  },

  unfold: {
    desc: "A paper doll: OTHER (an adult, centre) is cut from paper. unfold splits them down the middle and the two halves swing open like little doors, and inside, in a warm hollow the shape of their body, stands a small child (the child they still are). child_smile: the child looks up and smiles, a small light in its chest. fold closes the doll again. ME (bottom-left, optional) watches. For 'behind the anger is a kid', 'you see who they were before the world hurt them'.",
    slots: { other: 'the adult paper doll (centre, facing left)', me: 'optional: the one who sees (bottom-left)' },
    options: { mood: 'the child before child_smile: "sad" (default) or "calm"' },
    beats: ['unfold', 'fold', 'child_smile'],
    focus: () => [540, 1000],
    points: () => ({ child: [520, 1060], doll: [560, 820] }),
    draw(t, S) {
      const k = eio(clamp(S.v('scene', 'unfold', 0))), cs = eio(clamp(S.v('scene', 'csmile', 0)));
      wall(t); softSpot(560, 980, 520, P.cream, 0.3);
      const cx = 600, cy = 860, s = 1.0, look = S.look('other'), pose = S.pose('other');
      const doll = () => person(cx, cy, s, t, { facing: -1, ...look, ...pose, castChild: false });
      S.clouds('other', 560, 380, 0.6);
      if (k < 0.01) { S.body('other', cx, 1900, -1, doll); }
      else {
        const paper = layer(1, doll);                       // the doll itself, kept for the two halves
        // the hollow: the doll's own outline, filled warm, with the child standing in it
        silhouette(doll, mix(P.cream, P.wallDeep, 0.38), 1, 0);
        silhouette(doll, P.cream, 0.55 * k, 18);
        const sad = S.opt('mood', 'sad') === 'sad' ? 1 - cs : 0;
        person(cx - 40, cy + 470, 0.5, t, { preset: 'child', facing: -1, sad, smile: cs, closed: cs > 0.6, blush: 1.2 + 0.4 * cs, flow: 0.25, tilt: 0.1 * cs });
        if (cs > 0.02) innerLight(cx - 71, cy + 505, 11, t, cs);
        // the two halves of the doll swing open on their outer edges
        const L = cx - 300, R = cx + 270, mid = cx - 20, sx = 1 - 0.62 * k;   // the halves stay visible as two open paper doors
        const half = (hinge, x0, x1, dir) => {
          ctx.save();
          ctx.translate(hinge, 0); ctx.transform(sx, dir * 0.12 * k, 0, 1, 0, 0); ctx.translate(-hinge, 0);
          ctx.beginPath(); ctx.rect(x0, -200, x1 - x0, H + 400); ctx.clip();
          ctx.drawImage(paper, 0, 0);
          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 0.3 * k; ctx.fillRect(x0, -200, x1 - x0, H + 400);
          ctx.restore();
        };
        half(L, L - 60, mid, -1);
        half(R, mid, R + 60, 1);
      }
      if (S.has('me')) S.body('me', 150, 1700, 1, () => { person(150, 1320, 0.66, t, { ...S.look('me'), ...S.pose('me') }); const li = S.v('me', 'light', 0.4); if (li > 0.02) innerLight(191, 1366, 13, t, li); });
    }
  },

  lens: {
    desc: 'ME (bottom-left) lifts a big felt magnifying glass to OTHER (right). Inside the lens you see what is under their surface: a crying child, a cloud, a cracked heart (options.inside). lens_in raises the lens ("you see WHY"), lens_out lowers it. For cognitive empathy, "you can\'t unsee their pain".',
    slots: { me: 'the one holding the lens (bottom-left)', other: 'the person being understood (right, facing left)' },
    options: { inside: 'icon seen through the lens: child (default), cloud, crack, alone, heart' },
    beats: ['lens_in', 'lens_out'],
    focus: () => [600, 980],
    points: (S) => { const k = eio(clamp(S.v('scene', 'lens', 0))); return { lens: [lerp(330, 640, k), lerp(1760, 1130, k)], window: [260, 470] }; },
    draw(t, S) {
      wall(t); windowFrame(110, 230, 300, 480, t, {}); lamp(860, 110, 0.7, t, 0.8);
      const look = S.look('other'), pose = S.pose('other');
      S.clouds('other', 660, 470, 0.7);
      person(680, 900, 0.95, t, { facing: -1, ...look, ...pose });
      if (S.has('me')) S.body('me', 190, 1560, 1, () => { person(190, 1180, 0.7, t, { ...S.look('me'), ...S.pose('me'), tilt: 0.06 }); const li = S.v('me', 'light', 0.5); if (li > 0.02) innerLight(233, 1229, 14, t, li); });
      const k = eio(clamp(S.v('scene', 'lens', 0))), x = lerp(330, 640, k), y = lerp(1760, 1130, k);
      const inside = S.opt('inside', 'child');
      magnifier(x, y, 200, t, S.has('me') ? 236 : x - 320, S.has('me') ? 1236 : y + 320, () => {
        person(680, 900, 0.95, t, { facing: -1, ...look, ...pose, muted: 0.6 });
        softSpot(650, 1150, 160, P.cream, 0.4);
        if (inside === 'child') person(668, 1215, 0.4, t, { preset: 'child', facing: -1, sad: 1, tear: (t * 0.45) % 1.25, flow: 0.2 });
        else ICON(inside, 650, 1140, 1.1, t, 'man');
      });
    }
  },

  bench: {
    desc: 'An evening park bench under a street lamp: ME on the left end, OTHER on the right end, a gap between them, the moon low over the hills. A thread can join them; clouds over either. For distance, quiet hurt, sitting with someone you understand. ease_all warms it.',
    slots: { me: 'left end (facing right)', other: 'right end (facing left)' },
    options: { leaves: 'falling leaves 0-6' },
    beats: ['thread_draw', 'thread_tangle', 'thread_calm', 'ease_all'],
    focus: () => [540, 940],
    points: () => ({ moon: [330, 420], lamp: [950, 960], gap: [540, 1035] }),
    eye: () => [399, 882],
    draw(t, S) {
      const ease = S.v('scene', 'ease', 0);
      wall(t); disc(330, 420, 84); birds(560, 360, 3, t, { scale: 0.7 });
      foliageBand(1000, { color: mix(P.leaf[3], P.wall, 0.4), seed: 21, r: 90, shift: t * 4, z: 0.2, amp: 40 });
      foliageBand(1110, { color: P.leaf[2], seed: 22, r: 100, shift: t * 7, z: 0.28, amp: 40 });
      streetLamp(950, 1390, 440, t, 0.8 + 0.2 * ease);
      foliageBand(1330, { color: P.leaf[1], seed: 23, r: 120, shift: 0, z: 0.35, amp: 30 });
      benchBack(140, 940, 1190);
      S.body('me', 340, 1190, 1, () => S.clouds('me', 330, 650, 0.6, ease));
      S.body('other', 740, 1190, -1, () => S.clouds('other', 740, 650, 0.6, ease));
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1210); ctx.clip();
      S.body('me', 340, 1190, 1, () => person(340, 990, 0.6, t, { ...S.look('me'), ...S.pose('me') }));
      if (S.has('other')) S.body('other', 740, 1190, -1, () => person(740, 990, 0.6, t, { facing: -1, ...S.look('other'), ...S.pose('other', ease) }));
      ctx.restore();
      const th = S.v('scene', 'thread', 0); if (th > 0.01 && S.has('other')) thread(S.pt('me', 340, 1190, 1, [377, 1035]), S.pt('other', 740, 1190, -1, [703, 1035]), t, { sag: 50, progress: th, tangle: S.v('scene', 'tangle', 0), glow: 0.4 + ease * 0.4, w: 5 });
      S.body('me', 340, 1190, 1, () => {
        const li = S.v('me', 'light', th > 0 ? 0.6 : 0.3); if (li > 0.02) innerLight(377, 1032, 14, t, li);
        scar(377, 1040, 0.6, t, S.v('me', 'scar', 0), S.v('me', 'heal', 0));
      });
      benchFront(140, 940, 1190);
      foliageBand(1640, { color: P.leaf[0], seed: 24, r: 140, shift: 0, z: 0.75, amp: 50 });
      const lv = S.opt('leaves', 0) + Math.round(ease * 4); if (lv) fallingLeaves(t, { n: lv, wind: 0.2, size: 36 });
      if (ease > 0.05) dust(t, { n: 16, alpha: 0.5 * ease });
    }
  },

  road: {
    desc: 'A winding path into the hills at dawn, mist over the fields. walk takes ME up the path into the distance (walking away, moving on); sunrise lifts the sun; clear burns the mist off (clarity). Optional OTHER stands small at the bottom-left, left behind. A calm, open ending.',
    slots: { me: 'the walker', other: 'optional: left behind at the bottom-left' },
    options: { mist: 'starting mist 0-1 (default 0.6)', sun: 'starting sun height 0-1 (default 0.3)' },
    beats: ['walk', 'sunrise', 'clear'],
    focus: () => [560, 1080],
    points: (S) => ({ sun: [560, lerp(1040, 560, eio(clamp(S.v('scene', 'sun', S.opt('sun', 0.3)))))], path: [560, 1300], distance: [580, 1070] }),
    draw(t, S) {
      wall(t);
      const sun = S.v('scene', 'sun', S.opt('sun', 0.3)), mist = S.v('scene', 'mist', S.opt('mist', 0.6));
      const sy = lerp(1040, 560, eio(clamp(sun)));
      softSpot(560, sy, 560, P.cream, 0.18 + 0.25 * sun); disc(560, sy, 120);
      birds(300, 520, 3, t, { scale: 0.8 });
      foliageBand(960, { color: mix(P.leaf[3], P.wall, 0.4), seed: 31, r: 100, shift: t * 4, z: 0.2, amp: 46 });
      foliageBand(1060, { color: P.leaf[2], seed: 32, r: 120, shift: 0, z: 0.28, amp: 30 });
      const cl = (v) => [540 + Math.sin(v * 5.2) * 110 * (1 - v) + v * 50, lerp(1990, 1040, Math.pow(v, 0.75))], wd = (v) => lerp(640, 14, Math.pow(v, 0.6));
      const Lp = [], Rp = []; for (let i = 0; i <= 24; i++) { const v = i / 24, [x, y] = cl(v), w = wd(v) / 2; Lp.push([x - w, y]); Rp.push([x + w, y]); }
      const path = new Path2D(); smoothTo(path, Lp, true); const Rr = Rp.reverse(); path.lineTo(Rr[0][0], Rr[0][1]); smoothTo(path, Rr, false); path.closePath();
      sheet(path, mix(P.cream, P.earth, 0.2), { z: 0.33, seed: 930, grain: 0.9 });
      if (mist > 0.01) for (let k = 0; k < 4; k++) {
        const y = 900 + k * 110, sh = Math.sin(t * 0.3 + k) * 60 + (k % 2 ? 1 : -1) * (1 - mist) * 500;
        sheet(closedSmooth([[-200 + sh, y], [300 + sh, y - 40], [800 + sh, y - 10], [1300 + sh, y - 30], [1300 + sh, y + 50], [600 + sh, y + 70], [-200 + sh, y + 50]]), mix(P.cream, P.wall, 0.3), { z: 0.4, seed: 935 + k, alpha: 0.7 * clamp(mist) });
      }
      const w = eio(clamp(S.v('scene', 'walk', 0))), v = lerp(0.13, 0.7, w), [px, py] = cl(v), s = lerp(0.6, 0.17, w);
      const bob = Math.abs(Math.sin(t * 5.5)) * 14 * s * clamp(Math.sin(w * Math.PI) * 3);
      S.clouds('me', px + 20 * s, py - 1450 * s, s);
      person(px, py - 1000 * s - bob, s, t, { ...S.look('me'), ...S.pose('me') });
      const li = S.v('me', 'light', 0.6); if (li > 0.02) innerLight(px + 62 * s, py - 1000 * s - bob + 70 * s, 26 * s, t, li);
      if (S.has('other')) person(140, 1240, 0.56, t, { muted: 0.2, ...S.look('other'), ...S.pose('other') });
      branch({ x: -60, y: 1980, ang: -1.0, len: 460, leaves: 6, leafL: 170, leafW: 60, seed: 41, z: 0.85, sway: 0.03 }, t);
      branch({ x: W + 60, y: 1980, ang: -2.1, len: 460, leaves: 6, leafL: 170, leafW: 60, seed: 42, z: 0.85, sway: 0.03 }, t);
    }
  }
};

/** A felt tear drop centred at (x, y), radius r (2026-11-28: tears_land, the `tear` icon). */
function tearDrop(x, y, r, col, alpha = 1, seed = 960) {
  const d = new Path2D(); d.moveTo(x, y - r * 2.2); d.bezierCurveTo(x + r * 1.2, y - r * 0.6, x + r, y + r, x, y + r); d.bezierCurveTo(x - r, y + r, x - r * 1.2, y - r * 0.6, x, y - r * 2.2);
  sheet(d, col, { z: 0.7, seed, rim: 0.8, grain: 0.2, shadowScale: 0.4, alpha });
}

/** Small felt pictures for cards, pans and windows. (cx, cy) centre, s = 1 fits a ~200 px box. */
function ICON(name, cx, cy, s, t, who = 'man') {
  switch (name) {
    case 'tear': tearDrop(cx, cy + 14 * s, 34 * s, mix(P.cream, '#FFFFFF', 0.25), 1, 958); break;
    case 'face': person(cx - 14 * s, cy + 70 * s, 0.32 * s, t, { preset: who, flow: 0.2 }); break;
    case 'child': person(cx - 14 * s, cy + 74 * s, 0.3 * s, t, { preset: 'child', sad: 1, tear: (t * 0.45) % 1.25, flow: 0.2 }); break;
    case 'alone': softSpot(cx, cy, 90 * s, P.wallDeep, 0.25); person(cx - 6 * s, cy + 50 * s, 0.17 * s, t, { preset: 'figure', muted: 0, sad: 1, flow: 0.1 }); moodCloud(cx + 4 * s, cy - 52 * s, 0.22 * s, t, { heavy: 0.9, rain: 0.6 }); break;
    case 'cloud': moodCloud(cx, cy - 10 * s, 0.55 * s, t, { heavy: 0.9, rain: 0.8 }); break;
    case 'crack': crackedHeart(cx, cy, 58 * s); break;
    case 'heart': heart(cx, cy, 58 * s * (1 + 0.06 * Math.max(0, Math.sin(t * TAU)) ** 6)); break;
    case 'light': innerLight(cx, cy, 30 * s, t, 1.2); break;
    case 'stone': sheet(closedSmooth([[cx - 70 * s, cy + 40 * s], [cx - 60 * s, cy - 20 * s], [cx - 10 * s, cy - 50 * s], [cx + 50 * s, cy - 36 * s], [cx + 74 * s, cy + 20 * s], [cx + 50 * s, cy + 46 * s]]), P.coat, { z: 0.55, seed: 940 }); break;
    case 'house': { sheet(closedSmooth([[cx - 60 * s, cy + 60 * s], [cx - 60 * s, cy - 10 * s], [cx, cy - 66 * s], [cx + 60 * s, cy - 10 * s], [cx + 60 * s, cy + 60 * s]]), P.leaf[1], { z: 0.5, seed: 941 }); const d = new Path2D(); d.roundRect(cx - 16 * s, cy + 10 * s, 32 * s, 50 * s, 6 * s); sheet(d, P.coat, { z: 0.52, seed: 942 }); break; }
    case 'clock': sheet(circlePath(cx, cy, 64 * s), P.earth, { z: 0.5, seed: 943 }); for (const [a, l] of [[-Math.PI / 2 + t * 0.4, 46], [0.7, 30]]) sheet(ribbon([[cx, cy], [cx + Math.cos(a) * l * s, cy + Math.sin(a) * l * s]], 6 * s), P.eye, { z: 0.52, seed: 944, rim: 0, shadowScale: 0.3 }); break;
    default: heart(cx, cy, 50 * s);
  }
}


// ═════════════════════════ WORLD (lab, 2026-11-24): one continuous place the camera travels through ═════════════════════════
// A world template is wider than one frame ("world": [w, h]); the camera pans across it (direct.js toCam / main.js clamp).
// Library helpers keep their own coordinates (their plane() parallax is switched off inside a world); the world does its
// own depth: par(p) layers, p < 1 far (the city outside), p > 1 near (pillars and leaves that pass the lens).
function par(p, fn) {
  if (!CAM.on) return fn();
  ctx.save(); ctx.translate(CAM.panX * (1 - p), CAM.panY * (1 - p) * 0.4);
  if (p < 0.97) ctx.filter = haze(p);   // 2026-11-26: far world layers are paler (depth by value)
  try { return fn(); } finally { ctx.restore(); }
}
function typed(str, k) { return str.slice(0, Math.round(clamp(k) * str.length)); }
/** The laptop with a readable email on it. mode 'draft' (rewrites, sorry, softer) or 'clear' (one clear email, sent). */
function laptop(x, y, t, S, mode) {
  const w = 270, h = 180;
  sheet(closedSmooth([[x - w / 2 - 30, y + h / 2 + 8], [x + w / 2 + 30, y + h / 2 + 8], [x + w / 2 + 40, y + h / 2 + 24], [x - w / 2 - 40, y + h / 2 + 24]]), shade(P.coat, -0.2), { z: 0.6, seed: 1301 });
  const lid = new Path2D(); lid.roundRect(x - w / 2 - 12, y - h / 2 - 12, w + 24, h + 24, 14);
  sheet(lid, shade(P.coat, -0.3), { z: 0.58, seed: 1302 });
  const scr = new Path2D(); scr.roundRect(x - w / 2, y - h / 2, w, h, 6);
  sheet(scr, mix(P.cream, '#E9F1FF', 0.35), { z: 0.59, seed: 1303, tex: 'paper', grain: 0.4, rim: 0.4 });
  ctx.save(); ctx.clip(scr);
  const L = x - w / 2 + 16, ink = mix(P.eye, P.coat, 0.2);
  ctx.fillStyle = mix(P.leaf[1], P.cream, 0.3); ctx.fillRect(x - w / 2, y - h / 2, w, 26);
  ctx.fillStyle = P.cream; ctx.font = "700 12px 'Fraunces'"; ctx.fillText(mode === 'clear' ? 'New message' : 'Draft', L, y - h / 2 + 18);
  ctx.fillStyle = mix(ink, P.cream, 0.45); ctx.font = "400 13px 'Instrument Serif'"; ctx.fillText('To: Manager', L, y - h / 2 + 44);
  ctx.fillStyle = mix(ink, P.cream, 0.7); ctx.fillRect(L, y - h / 2 + 52, w - 32, 1.5);
  const cur = (Math.floor(t * 2.4) % 2) ? '|' : '';
  let yy = y - h / 2 + 78;
  const line = (txt, size, col, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.font = `700 ${size}px 'Fraunces'`; ctx.fillText(txt, L, yy); yy += size * 1.45; ctx.globalAlpha = 1; };
  if (mode === 'clear') {
    const k = S.v('scene', 'tc', 0), A = 'Hi, can we talk about', B = 'my raise this week?';
    line(typed(A, k * 2) + (k < 0.5 ? cur : ''), 16, ink); line(typed(B, k * 2 - 1) + (k >= 0.5 && k < 1 ? cur : ''), 16, ink);
    const sn = S.v('scene', 'sent', 0);
    if (sn > 0.02) {
      ctx.save(); ctx.translate(x + w / 2 - 58, y + h / 2 - 28); ctx.scale(sn, sn);
      const pill = new Path2D(); pill.roundRect(-44, -15, 88, 30, 15); ctx.fillStyle = P.leaf[1]; ctx.fill(pill);
      ctx.fillStyle = P.cream; ctx.font = "700 14px 'Fraunces'"; ctx.fillText('Sent', -17, 5); ctx.restore();
    }
  } else {
    const rw = S.v('scene', 'rw', 0), soft = S.v('scene', 'soft', 0), so = S.v('scene', 'sorry', 0);
    const c = Math.floor(rw), f = rw - c, k = rw <= 0 ? 0 : rw >= 4 ? 1 : (f < 0.62 ? f / 0.62 : 1 - (f - 0.62) / 0.38);
    if (soft < 0.6) {
      const a = 1 - soft / 0.6, sz = 16 - 4 * soft;
      line(typed('Hi, could we talk about', k * 2) + (k < 0.5 ? cur : ''), sz, ink, a);
      const B = typed('my raise?', k * 2 - 1);
      ctx.globalAlpha = a; ctx.fillStyle = ink; ctx.font = `700 ${sz}px 'Fraunces'`; ctx.fillText(B + (k >= 0.5 && k < 1 && rw > 0 ? cur : ''), L, yy);
      if (so > 0.02) { const bw = ctx.measureText(B + ' ').width; ctx.globalAlpha = a * so; ctx.fillStyle = P.blood; ctx.fillText('Sorry!', L + bw, yy); }
      ctx.globalAlpha = 1; yy += sz * 1.45;
    }
    if (soft > 0.4) {
      const a = clamp((soft - 0.4) / 0.4) * 0.95, t1 = S.v('scene', 't1', 0), t2 = S.v('scene', 't2', 0), col = mix(ink, P.cream, 0.2);
      yy = y - h / 2 + 78;
      line(typed('Sorry to bother you,', t1) + (t1 > 0 && t1 < 1 ? cur : ''), 14, col, a);
      line(typed('just checking in :)', t2) + (t2 > 0 && t2 < 1 ? cur : ''), 14, col, a);
    }
  }
  ctx.restore();
}
SCENES.office = {
  desc: 'WORLD (lab): one open office the camera travels through, left to right: a pinboard wall (cards pin up), ME at her desk with a laptop whose email you can read, and OTHER (the manager) behind a glass wall. Use with "direction": "world" and a "path".',
  slots: { me: 'at her desk (facing right)', other: 'the manager behind the glass (facing left)' },
  options: { cards: 'pinboard icons (3)', email: '"draft" (default) or "clear"', morning: 'daylight in the window (default false)' },
  beats: ['pin', 'pin2', 'pin3', 'rewrite', 'add_sorry', 'soften', 'type_sorry', 'type_check', 'type_clear', 'sent', 'walk_door'],
  world: [2900, 1920],
  focus: () => [1450, 900],
  points: () => ({ screen: [1820, 1120], board: [520, 640], card: [380, 470], card2: [670, 450], card3: [520, 780], door: [2090, 860], window: [1340, 560], office: [2400, 860], desk: [1640, 1180], room: [1925, 900] }),
  draw(t, S) {
    const was = CAM.depth; CAM.depth = 1;   // library helpers draw where they are told; this world does its own parallax
    try {
      const morning = S.opt('morning', false), Wd = 2900;
      wallSpan(-200, Wd + 200, { pools: [520, 1420, 2420] });
      // ceiling
      ctx.fillStyle = shade(P.wallDeep, -0.1); ctx.fillRect(-200, -200, Wd + 400, 300);
      sheet(closedSmooth([[-200, 96], [Wd + 200, 96], [Wd + 200, 118], [-200, 118]]), shade(P.wall, -0.18), { z: 0.2, seed: 1310, rim: 0.6 });
      // window behind her, with the city far away (parallax 0.55)
      const wx = 1110, wy = 290, ww = 460, wh = 600, win = new Path2D(); win.rect(wx, wy, ww, wh);
      sheet(rrect(wx - 22, wy - 22, ww + 44, wh + 44, 10), shade(P.wallDeep, -0.05), { z: 0.15, seed: 1311 });
      ctx.save(); ctx.clip(win);
      ctx.fillStyle = morning ? mix(P.cream, P.wall, 0.35) : shade(P.wallDeep, -0.4); ctx.fillRect(wx, wy, ww, wh);
      par(0.55, () => {
        if (morning) softSpot(wx + 330, wy + 160, 140, '#FFF3D6', 0.8);
        else { ctx.fillStyle = 'rgba(255,240,228,0.85)'; ctx.beginPath(); ctx.arc(wx + 340, wy + 110, 30, 0, TAU); ctx.fill(); }
        for (let b = 0; b < 14; b++) {
          const bx = wx - 300 + b * 85 + rnd(b) * 30, bh = 160 + rnd(b * 3) * 260, by = wy + wh - bh;
          ctx.fillStyle = morning ? mix(P.wall, P.wallDeep, 0.35 + rnd(b) * 0.2) : shade(P.wallDeep, -0.2 - rnd(b) * 0.15); ctx.fillRect(bx, by, 74, bh);
          if (!morning) for (let q = 0; q < 10; q++) if (rnd(b * 31 + q) > 0.55) { ctx.fillStyle = 'rgba(255,226,170,0.75)'; ctx.fillRect(bx + 10 + (q % 3) * 22, by + 18 + Math.floor(q / 3) * 34, 10, 14); }
        }
      });
      ctx.restore();
      for (const r of [ribbon([[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 12), ribbon([[wx, wy + wh * 0.42], [wx + ww, wy + wh * 0.42]], 12)]) sheet(r, shade(P.wallDeep, -0.05), { z: 0.17, seed: 1312, rim: 0.5 });
      sheet(rrect(wx - 40, wy + wh + 8, ww + 80, 26, 6), shade(P.wall, -0.15), { z: 0.25, seed: 1313 });
      // the pinboard wall (left bay)
      sheet(rrect(200, 290, 640, 660, 22), shade(P.earth, -0.3), { z: 0.2, seed: 840 });
      sheet(rrect(226, 316, 588, 608, 12), mix(P.earth, P.leaf[3], 0.25), { z: 0.22, seed: 841, grain: 1 });
      const C = [[380, 470, -0.06], [670, 450, 0.05], [520, 790, 0.04]], K = [S.v('scene', 'pin', 0), S.v('scene', 'pin2', 0), S.v('scene', 'pin3', 0)], cards = S.opt('cards', ['light', 'house', 'heart']);
      C.forEach(([x, y, r], i) => {
        const k = eob(clamp(K[i])); if (k <= 0.01 || !cards[i]) return;
        ctx.save(); ctx.translate(x, y - 90); ctx.rotate(r + Math.sin(t * 1.1 + i) * 0.01); ctx.scale(k * 0.9, k * 0.9); ctx.translate(0, 90);
        const card = new Path2D(); card.roundRect(-125, -100, 250, 210, 10);
        sheet(card, P.cream, { z: 0.4, seed: 845 + i, tex: 'paper' });
        ctx.save(); ctx.clip(card); ICON(cards[i], 0, 10, 0.85, t, 'man'); ctx.restore(); ctx.restore();
        sheet(circlePath(x, y - 82, 12), P.blood, { z: 0.5, seed: 856 + i, rim: 0.8 });
      });
      sheet(rrect(180, 1150, 680, 300, 12), shade(P.earth, -0.12), { z: 0.3, seed: 1314 });
      books(210, 1150, 300, 3, { z: 0.32 }); mug(700, 1150, 0.6, t, { steam: false });
      // the manager's glass office (right bay): back wall, shelf, the manager, his desk
      sheet(rrect(1990, 230, 930, 1240, 0), mix(P.wall, P.wallDeep, 0.35), { z: 0.12, seed: 1320, rim: 0 });
      books(2520, 560, 330, 9, { z: 0.2 }); sheet(rrect(2500, 560, 380, 20, 4), P.earth, { z: 0.22, seed: 1321 });
      lamp(560, 130, 0.7, t, 0.7); lamp(1450, 130, 0.8, t, 0.9); lamp(2420, 130, 0.75, t, 0.75);
      const floorY = 1460;
      sheet(closedSmooth([[-200, floorY], [Wd + 200, floorY - 8], [Wd + 200, H + 80], [-200, H + 80]]), shade(P.wallDeep, -0.1), { z: 0.3, seed: 510 });
      if (S.has('other')) S.body('other', 2400, 1390, -1, () => {
        S.clouds('other', 2340, 600, 0.7);
        person(2400, 1000, 0.78, t, { facing: -1, ...S.look('other'), ...S.pose('other') });
      });
      table(2190, 1270, 560, { leg: 420 }); mug(2270, 1270, 0.7, t, { steam: true }); phone(2620, 1270, 0.8, {});
      // glass wall with an open door gap (1995-2275)
      const glass = new Path2D(); glass.rect(2160, 240, 750, 1220);
      ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = P.cream; ctx.fill(glass); ctx.restore();
      ctx.save(); ctx.clip(glass); ctx.globalAlpha = 0.18; ctx.fillStyle = '#FFFFFF';
      for (const gx of [2300, 2650]) { ctx.beginPath(); ctx.moveTo(gx, 240); ctx.lineTo(gx + 70, 240); ctx.lineTo(gx - 180, 1460); ctx.lineTo(gx - 250, 1460); ctx.fill(); }
      ctx.restore();
      for (let b = 0; b < 7; b++) sheet(rrect(2165, 250 + b * 22, 740, 9, 3), mix(P.cream, P.wall, 0.4), { z: 0.6, seed: 1330 + b, rim: 0.3, shadowScale: 0.3, alpha: 0.85 });
      for (const px of [1990, 2160, 2905]) sheet(rrect(px - 12, 230, 24, 1240, 4), shade(P.coat, -0.25), { z: 0.62, seed: 1340 + px });
      sheet(rrect(1978, 222, 940, 22, 4), shade(P.coat, -0.25), { z: 0.62, seed: 1345 });
      // ME: at her desk, or walking to the glass door
      const wk = S.v('scene', 'walk', 0), ew = clamp(wk), mx = lerp(1500, 2010, ew);
      const bob = wk > 0.02 && wk < 0.98 ? -Math.abs(Math.sin(t * 8)) * 14 : 0;
      softSpot(1680, 1080, 300, mix(P.cream, '#E9F1FF', 0.4), 0.18 * (1 - ew));
      S.body('me', mx, 1610, 1, () => {
        S.clouds('me', mx, 600, 0.6);
        person(mx, 1000 + bob - 30 * ew, 0.78, t, { ...S.look('me'), ...S.pose('me') });
        const li = S.v('me', 'light', 0.5); if (li > 0.02) innerLight(mx + 50, 1060, 16, t, li);
        const halo = S.v('me', 'halo', 0); if (halo > 0) boundaryRing(mx + 50, 880, 300, t, halo, { warm: true, thick: 14 });
      });
      table(1360, 1270, 560, { leg: 420 });
      laptop(1820, 1120, t, S, S.opt('email', 'draft'));
      mug(1460, 1270, 0.7, t, { steam: true });
      plant(1220, 1460, 1.0, t);
      // NEAR layer: things between us and the room, sliding faster than the room as the camera travels
      par(1.35, () => {
        sheet(rrect(1040, -200, 120, H + 400, 6), shade(P.wallDeep, -0.18), { z: 0.95, seed: 1350 });
        plant(2050, 2050, 2.2, t);
        plant(260, 2050, 2.0, t);
      });
    } finally { CAM.depth = was; }
  }
};


// ═════════════════════════ WORLD: home (lab, 2026-11-24) ═════════════════════════
// Left to right: the entry (front door, coat hooks, key bowl) · the living room (sofa under a big window, floor lamp,
// a phone on the side table you can read) · the kitchen (kettle, tea, the sink where dishes pile up).
const HOME = { W: 3000, floor: 1460, me: 1330, phone: [2035, 1095], door: [470, 860] };
function msgBubble(x, y, w, txt, mine, k, size = 13) {
  if (k <= 0.02) return;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
  ctx.font = `700 ${size}px 'Fraunces'`;
  const tw = Math.min(w, ctx.measureText(txt).width + 22), bx = mine ? x + w - tw : x, by = y + (1 - eob(clamp(k))) * 12;
  const b = new Path2D(); b.roundRect(bx, by, tw, size + 14, 11);
  ctx.fillStyle = mine ? P.leaf[1] : mix(P.cream, P.wall, 0.25); ctx.fill(b);
  ctx.fillStyle = mine ? P.cream : mix(P.eye, P.coat, 0.2); ctx.fillText(txt, bx + 11, by + size + 4);
  ctx.restore();
}
/** The phone in its little stand, screen to us. S3 mode 'reply'; S1 shows photo → messages → search as their values rise. */

/** A glass jar of held-back tears: stones = how full (0-1), lift = the stones float out and fade (0-1). */
function tearJar(x, y, s, t, stones, lift = 0) {
  const w = 96 * s, h = 132 * s;
  const glass = new Path2D(); glass.roundRect(x - w / 2, y - h, w, h, 18 * s);
  sheet(glass, mix(P.cream, P.wall, 0.55), { z: 0.55, seed: 1601, rim: 0.5, grain: 0.2 });
  sheet(rrect(x - w / 2 - 6 * s, y - h - 16 * s, w + 12 * s, 20 * s, 6 * s), shade(P.earth, -0.1), { z: 0.56, seed: 1602 });
  const n = Math.round(clamp(stones) * 11);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / 3), col = i % 3, up = eio(clamp(lift * 1.6 - i * 0.05));
    const sx = x - w / 2 + 20 * s + col * 28 * s + (row % 2) * 8 * s, sy = y - 16 * s - row * 22 * s - up * 420 * s + Math.sin(t * 2 + i) * 6 * up;
    ctx.globalAlpha = 1 - up;
    sheet(closedSmooth([[sx - 13 * s, sy], [sx - 6 * s, sy - 12 * s], [sx + 9 * s, sy - 11 * s], [sx + 14 * s, sy + 2 * s], [sx + 2 * s, sy + 9 * s]]), i % 2 ? mix(P.coat, P.wallDeep, 0.4) : mix(P.wallDeep, P.eye, 0.3), { z: 0.57, seed: 1610 + i, rim: 0.5 });
    if (up > 0.05) softSpot(sx, sy, 30 * s, '#FFE2A8', 0.5 * up * (1 - up));
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 0.35; ctx.fillStyle = P.cream; ctx.fillRect(x - w / 2 + 10 * s, y - h + 16 * s, 8 * s, h - 40 * s); ctx.globalAlpha = 1;   // glass shine
}
/** A paper crack down her body (k 0-1): a jagged pale split that grows from the shoulder down. */
function paperCrack(x0, y0, len, k, t) {
  if (k < 0.01) return;
  const pts = []; const N = 9;
  for (let i = 0; i <= N; i++) pts.push([x0 + (i % 2 ? 26 : -18) + rnd(i + 70) * 14, y0 + (len * i) / N]);
  const m = Math.max(1, Math.round(N * eio(clamp(k))));
  ctx.save(); ctx.lineJoin = 'miter'; ctx.lineCap = 'round';
  ctx.strokeStyle = shade(P.wallDeep, -0.4); ctx.lineWidth = 14; ctx.beginPath(); pts.slice(0, m + 1).forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
  ctx.strokeStyle = mix(P.cream, P.wall, 0.2); ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
}
function homePhone(x, y, t, S, mode) {
  const w = 150, h = 270, dn = clamp(S.v('scene', 'down', 0) - S.v('scene', 'up', 0));
  sheet(closedSmooth([[x - 46, y + h / 2 + 4], [x + 46, y + h / 2 + 4], [x + 56, y + h / 2 + 26], [x - 56, y + h / 2 + 26]]), shade(P.earth, -0.2), { z: 0.6, seed: 1401 });
  const body = new Path2D(); body.roundRect(x - w / 2 - 8, y - h / 2 - 8, w + 16, h + 16, 22);
  sheet(body, shade(P.coat, -0.35), { z: 0.6, seed: 1402 });
  if (dn > 0.5) {   // face down: only its back, quiet
    sheet(circlePath(x - 40, y - h / 2 + 30, 12), shade(P.coat, -0.15), { z: 0.62, seed: 1403, rim: 0.4 });
    return;
  }
  const scr = new Path2D(); scr.roundRect(x - w / 2, y - h / 2, w, h, 16);
  const lit = mix(P.cream, '#EEF3FF', 0.3);
  sheet(scr, lit, { z: 0.61, seed: 1404, tex: 'paper', grain: 0.35, rim: 0.3 });
  softSpot(x, y, 220, lit, 0.16 + 0.35 * Math.sin(Math.PI * clamp(S.v('scene', 'ping', 0))));   // the screen flares when a message lands
  ctx.save(); ctx.clip(scr);
  const L = x - w / 2 + 10, ink = mix(P.eye, P.coat, 0.2);
  const bat = mode === 'reply' ? lerp(0.02, 1, clamp(S.v('scene', 'charge', 0))) : S.v('scene', 'bat', 1);
  const batCol = (v) => v > 0.5 ? P.leaf[1] : v > 0.2 ? mix(P.earth, '#E0A040', 0.5) : P.blood;
  const statusBat = () => {   // the small battery top-right, on every screen
    const bx = x + w / 2 - 34, by = y - h / 2 + 8;
    ctx.strokeStyle = mix(ink, P.cream, 0.2); ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, 22, 10); ctx.fillStyle = mix(ink, P.cream, 0.2); ctx.fillRect(bx + 22, by + 3, 2, 4);
    ctx.fillStyle = batCol(bat); ctx.fillRect(bx + 2, by + 2, Math.max(1.5, 18 * bat), 6);
    if (mode === 'reply' && S.v('scene', 'charge', 0) > 0.05) { ctx.fillStyle = P.cream; ctx.beginPath(); ctx.moveTo(bx + 12, by + 1); ctx.lineTo(bx + 8, by + 6); ctx.lineTo(bx + 12, by + 5); ctx.lineTo(bx + 10, by + 10); ctx.lineTo(bx + 15, by + 4); ctx.lineTo(bx + 11, by + 5); ctx.fill(); }
  };
  if (mode === 'call' || mode === 'ask') {
    // NIGHT: the 2 AM chat. 'call' = a friend needs her; 'ask' = she finally asks back.
    ctx.fillStyle = shade(P.wallDeep, -0.35); ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = mix(P.cream, P.wallDeep, 0.15); ctx.font = "700 30px 'Fraunces'"; ctx.textAlign = 'center';
    const C = Object.assign({ time: mode === 'call' ? '2:14' : '6:40', from: 'AM · Maya', in: ['are you up?', 'i need to talk'], out: ["I'm here", 'tell me everything'], typed: "i'm not ok either" }, S.opt('chat', {}) || {});   // lab 2026-11-25: options.chat overrides the texts
    ctx.fillText(C.time, x, y - h / 2 + 44); ctx.font = "400 11px 'Instrument Serif'"; ctx.fillText(C.from, x, y - h / 2 + 60); ctx.textAlign = 'left';
    const msg = S.v('scene', 'msg', 0), hp = S.v('scene', 'help', 0), un = S.v('scene', 'undo', 0);
    if (mode === 'call') {
      // scroll_back (2026-11-28): the chat slides down and an old message appears above, highlighted (options.chat.old)
      const ob = C.old ? eio(clamp(S.v('scene', 'old', 0))) : 0, oy = 120 * ob;
      if (ob > 0.01) {
        ctx.globalAlpha = ob; ctx.fillStyle = mix(P.cream, P.wallDeep, 0.45); ctx.font = "400 10px 'Instrument Serif'"; ctx.textAlign = 'center';
        ctx.fillText(C.old.when || '3 weeks ago', x, y - h / 2 + 76 - 120 + oy); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
        softSpot(x, y - h / 2 + 104 - 120 + oy, 90, '#FFE6A0', 0.35 * ob);
        msgBubble(L, y - h / 2 + 88 - 120 + oy, w - 20, C.old.text, false, ob);
      }
      msgBubble(L, y - h / 2 + 76 + oy, w - 20, C.in[0], false, msg);
      msgBubble(L, y - h / 2 + 110 + oy, w - 20, C.in[1], false, msg - 0.5);
      if (C.out[0]) msgBubble(L, y - h / 2 + 144 + oy, w - 20, C.out[0], true, hp);
      if (C.out[1]) msgBubble(L, y - h / 2 + 178 + oy, w - 20, C.out[1], true, hp - 0.5);
      if (un > 0.01 && un < 0.99) {   // her own words, typed and deleted
        const k = un < 0.55 ? un / 0.55 : 1 - (un - 0.55) / 0.4;
        ctx.fillStyle = mix(P.cream, P.wallDeep, 0.1); ctx.font = "700 12px 'Fraunces'";
        ctx.fillText(typed(C.typed, k) + (Math.floor(t * 2.4) % 2 ? '|' : ''), L + 2, y + h / 2 - 20);
        ctx.fillStyle = mix(P.cream, P.wallDeep, 0.5); ctx.fillRect(L, y + h / 2 - 36, w - 20, 1.2);
      }
    } else {
      const tc = S.v('scene', 'tc', 0), sent = S.v('scene', 'sent', 0), rp = S.v('scene', 'reply', 0);
      if (sent > 0.02) msgBubble(L, y - h / 2 + 84, w - 20, 'can I talk too?', true, sent);
      else if (tc > 0.01) { ctx.fillStyle = mix(P.cream, P.wallDeep, 0.1); ctx.font = "700 12px 'Fraunces'"; ctx.fillText(typed('can I talk too?', tc) + (Math.floor(t * 2.4) % 2 ? '|' : ''), L + 2, y + h / 2 - 20); ctx.fillStyle = mix(P.cream, P.wallDeep, 0.5); ctx.fillRect(L, y + h / 2 - 36, w - 20, 1.2); }
      if (sent > 0.5 && rp < 0.05) for (let d = 0; d < 3; d++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 4 + d)); ctx.fillStyle = P.cream; ctx.beginPath(); ctx.arc(L + 16 + d * 12, y - h / 2 + 136, 3.5, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
      msgBubble(L, y - h / 2 + 126, w - 20, 'always.', false, rp);
      msgBubble(L, y - h / 2 + 160, w - 20, "I'm coming over", false, rp - 0.4);
      if (rp > 0.9) { ctx.globalAlpha = clamp((rp - 0.9) * 3); ctx.fillStyle = P.blood; const hx = L + 26, hy = y - h / 2 + 214; ctx.beginPath(); ctx.moveTo(hx, hy + 9); ctx.bezierCurveTo(hx - 14, hy, hx - 9, hy - 11, hx, hy - 4); ctx.bezierCurveTo(hx + 9, hy - 11, hx + 14, hy, hx, hy + 9); ctx.fill(); ctx.globalAlpha = 1; }
    }
    ctx.restore(); return;
  }
  if (mode !== 'reply' && S.v('scene', 'pic', 0) < 0.5 && S.v('scene', 'search', 0) < 0.02) {
    // THE HOOK: a big battery that drains while she sinks
    ctx.fillStyle = shade(P.wallDeep, -0.3); ctx.fillRect(x - w / 2, y - h / 2, w, h);
    const bw = 74, bh = 132, bx = x - bw / 2, by = y - bh / 2 - 6, v = clamp(bat);
    const out = new Path2D(); out.roundRect(bx, by, bw, bh, 12); ctx.strokeStyle = P.cream; ctx.lineWidth = 5; ctx.stroke(out);
    ctx.fillStyle = P.cream; ctx.fillRect(x - 14, by - 11, 28, 9);
    const fh = (bh - 14) * v; ctx.fillStyle = batCol(v); const f = new Path2D(); f.roundRect(bx + 7, by + bh - 7 - fh, bw - 14, Math.max(2, fh), 6); ctx.fill(f);
    if (v < 0.1 && Math.floor(t * 3) % 2) { ctx.globalAlpha = 0.35; ctx.fillStyle = P.blood; ctx.fill(out); ctx.globalAlpha = 1; }
    ctx.fillStyle = P.cream; ctx.font = "700 24px 'Fraunces'"; ctx.textAlign = 'center'; ctx.fillText(Math.max(1, Math.round(v * 100)) + '%', x, by + bh + 34);
    if (v < 0.1) { ctx.font = "400 13px 'Instrument Serif'"; ctx.fillText('low battery', x, by + bh + 54); }
    ctx.textAlign = 'left'; ctx.restore(); return;
  }
  if (mode === 'reply') {
    ctx.fillStyle = mix(P.leaf[1], P.cream, 0.25); ctx.fillRect(x - w / 2, y - h / 2, w, 34);
    ctx.fillStyle = P.cream; ctx.font = "700 13px 'Fraunces'"; ctx.fillText('Friends', L + 4, y - h / 2 + 23);
    msgBubble(L, y - h / 2 + 48, w - 20, 'you ok?', false, 1);
    const tc = S.v('scene', 'tc', 0), sent = S.v('scene', 'sent', 0);
    const typing = typed('I had fun. I just', tc * 2) + (tc > 0.5 ? '' : (Math.floor(t * 2.4) % 2 ? '|' : '')), typing2 = typed('need a day.', tc * 2 - 1);
    if (sent > 0.02) { msgBubble(L, y - h / 2 + 90, w - 20, 'I had fun.', true, sent); msgBubble(L, y - h / 2 + 124, w - 20, 'I just need a day.', true, sent); }
    else if (tc > 0.01) { ctx.fillStyle = ink; ctx.font = "700 12px 'Fraunces'"; ctx.fillText(typing, L + 2, y + h / 2 - 38); ctx.fillText(typing2, L + 2, y + h / 2 - 20); ctx.fillStyle = mix(ink, P.cream, 0.7); ctx.fillRect(L, y + h / 2 - 54, w - 20, 1.2); }
    msgBubble(L, y - h / 2 + 170, w - 20, 'take your time', false, S.v('scene', 'reply', 0));
    msgBubble(L, y - h / 2 + 204, w - 20, 'we love you', false, S.v('scene', 'reply', 0) * 1.0 - 0.3);
  } else {
    const msg = S.v('scene', 'msg', 0), srch = S.v('scene', 'search', 0);
    if (srch > 0.02) {
      ctx.fillStyle = mix(P.cream, '#FFFFFF', 0.4); ctx.fillRect(x - w / 2, y - h / 2, w, h);
      const sb = new Path2D(); sb.roundRect(L, y - h / 2 + 18, w - 20, 34, 17); ctx.fillStyle = mix(P.wall, P.cream, 0.6); ctx.fill(sb);
      ctx.fillStyle = ink; ctx.font = "400 12px 'Instrument Serif'";
      ctx.fillText(typed('why so tired after', srch * 1.6), L + 12, y - h / 2 + 34); ctx.fillText(typed('a good night?', srch * 1.6 - 0.6), L + 12, y - h / 2 + 47);
      const r = clamp(srch * 2 - 1.1);
      if (r > 0) { ctx.globalAlpha = r; ctx.fillStyle = P.blood; ctx.font = "700 15px 'Fraunces'"; ctx.fillText('Overstimulation', L + 2, y - h / 2 + 92);
        ctx.fillStyle = mix(ink, P.cream, 0.3); ctx.font = "400 12px 'Instrument Serif'";
        ['Too much input for', 'the nervous system;', 'it needs time to', 'settle afterwards.'].forEach((s, i) => ctx.fillText(s, L + 2, y - h / 2 + 114 + i * 16));
        ctx.globalAlpha = 1; }
    } else {
      // the photo from last night: three friends laughing, warm
      ctx.fillStyle = mix(P.wallDeep, '#E8A060', 0.25); ctx.fillRect(x - w / 2, y - h / 2, w, h * 0.62);
      softSpot(x, y - h / 2 + 60, 90, '#FFE2A8', 0.5);
      ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h * 0.62); ctx.clip();
      // they are LAUGHING: eyes squeezed, mouths open, heads thrown back and bouncing
      const hb = (k) => Math.abs(Math.sin(t * 9 + k)) ;
      person(x - 58, y - h / 2 + 88 - hb(0) * 3, 0.15, t, { preset: 'woman', smile: 1, closed: true, laugh: 0.6 + 0.4 * hb(0), tilt: 0.18 + 0.06 * hb(0) });
      person(x + 46, y - h / 2 + 86 - hb(1.3) * 3, 0.15, t, { preset: 'man', facing: -1, smile: 1, closed: true, laugh: 0.6 + 0.4 * hb(1.3), tilt: 0.2 + 0.06 * hb(1.3) });
      person(x + 2, y - h / 2 + 112 - hb(2.1) * 3, 0.18, t, { preset: 'girl', smile: 1, closed: true, laugh: 0.5 + 0.5 * hb(2.1), tilt: 0.14 + 0.06 * hb(2.1) });
      for (let k = 0; k < 3; k++) { const ph = (t * 0.9 + k / 3) % 1; ctx.globalAlpha = Math.sin(Math.PI * ph) * 0.8; ctx.fillStyle = P.cream; ctx.font = "700 13px 'Fraunces'"; ctx.fillText('ha', x - 60 + k * 44, y - h / 2 + 40 - ph * 26); ctx.globalAlpha = 1; }
      ctx.restore();
      ctx.fillStyle = ink; ctx.font = "400 12px 'Instrument Serif'"; ctx.fillText('last night', L, y + h * 0.12 + 14);
      msgBubble(L, y + 10, w - 20, 'you ok??', false, msg);
      msgBubble(L, y + 46, w - 20, 'you went so quiet', false, msg - 0.4);
      msgBubble(L, y + 82, w - 20, 'did we do something?', false, msg - 0.8);
    }
  }
  statusBat();
  ctx.restore();
}
SCENES.home = {
  desc: 'WORLD (lab): one home the camera travels through. Entry (front door that opens on the night rain) · living room (ME on the sofa under a big window whose sky can pass several days, a floor lamp, a phone you can read on the side table) · kitchen (kettle, tea, dishes piling in the sink). Use with "direction": "world" and a "path".',
  slots: { me: 'on the sofa (facing right)' },
  options: { morning: 'daylight (default false)', mode: '"night" (photo, messages, search on the phone) or "reply"', blanket: 'blanket over her lap (default false)', dark: '2 AM: room dark, the phone is the only light', jar: 'a jar of held-back tears on the side table (stones, stones_lift)', chat: 'mode call/ask: {time, from, in:[2 texts], out:[2 texts], typed} overrides the 2 AM chat texts' },
  beats: ['notify', 'battery_drain', 'show_photo', 'charge_full', 'help_reply', 'type_delete', 'scroll_back', 'stone_add', 'stones_lift', 'front_door', 'days_pass', 'msgs', 'search', 'dishes_pile', 'lamp_on', 'kettle_on', 'phone_flip', 'phone_back', 'type_clear', 'sent', 'reply'],
  world: [3000, 1920],
  focus: () => [1500, 900],
  points: () => ({ jar: [1935, 1150], phone: [2035, 1095], door: [470, 860], window: [1450, 560], sofa: [1450, 1080], couch: [1690, 1000], hook: [1650, 1000], lamp: [2050, 640], kitchen: [2560, 900], tea: [1930, 1200], sink: [2800, 1110], room: [1520, 960] }),
  draw(t, S) {
    const was = CAM.depth; CAM.depth = 1;
    try {
      const morning = S.opt('morning', false), Wd = 3000;
      const days = S.v('scene', 'days', 0), dayK = morning ? 1 : (1 - Math.cos(TAU * days * 0.5 - 0)) / 2 * (days > 0 ? 1 : 0);
      const dark = S.opt('dark', false), lampOn = S.v('scene', 'lamp', morning ? 0.2 : dark ? 0 : 0.75);
      wallSpan(-200, Wd + 200, { pools: [470, 1450, 2550] });
      ctx.fillStyle = shade(P.wallDeep, -0.1); ctx.fillRect(-200, -200, Wd + 400, 290);
      sheet(closedSmooth([[-200, 86], [Wd + 200, 86], [Wd + 200, 104], [-200, 104]]), shade(P.wall, -0.18), { z: 0.2, seed: 1410, rim: 0.6 });
      // ── entry: the front door (opens a crack on the rain) ──
      sheet(rrect(250, 330, 440, 1135, 10), shade(P.wallDeep, -0.08), { z: 0.15, seed: 1411 });
      const fd = clamp(S.v('scene', 'front', 0));
      ctx.save(); ctx.beginPath(); ctx.rect(280, 360, 380, 1100); ctx.clip();
      ctx.fillStyle = shade(P.wallDeep, -0.45); ctx.fillRect(280, 360, 380, 1100);
      rainField(280, 660, 360, 1460, t, 0.6);
      ctx.restore();
      const dw = lerp(380, 120, eio(fd));
      sheet(rrect(280, 360, dw, 1100, 6), P.leaf[0], { z: 0.4, seed: 1412 });
      if (dw > 200) { sheet(rrect(310, 400, dw - 60, 420, 8), shade(P.leaf[0], -0.1), { z: 0.42, seed: 1413, rim: 0.8 }); sheet(rrect(310, 880, dw - 60, 520, 8), shade(P.leaf[0], -0.1), { z: 0.42, seed: 1414, rim: 0.8 }); }
      sheet(circlePath(280 + dw - 34, 920, 13), P.earth, { z: 0.45, seed: 1415 });
      // coat hooks with her wet coat, a console with the key bowl, shoes
      sheet(rrect(740, 420, 200, 16, 4), P.earth, { z: 0.3, seed: 1416 });
      sheet(closedSmooth([[790, 440], [860, 440], [900, 900], [760, 900]]), P.coat, { z: 0.35, seed: 1417 });
      sheet(closedSmooth([[800, 445], [850, 445], [835, 600], [815, 600]]), P.scarf || P.leaf[1], { z: 0.36, seed: 1418 });
      sheet(rrect(720, 1150, 220, 22, 6), P.earth, { z: 0.4, seed: 1419 }); table(720, 1150, 220, { leg: 300 });
      sheet(closedSmooth([[790, 1150], [870, 1150], [860, 1120], [800, 1120]]), P.cream, { z: 0.45, seed: 1420 });
      for (const sx of [700, 770]) sheet(closedSmooth([[sx, 1440], [sx + 60, 1440], [sx + 66, 1462], [sx - 4, 1462]]), shade(P.coat, -0.2), { z: 0.5, seed: 1421 + sx });
      // ── living room: the big window (nights and days pass), floor lamp ──
      const wx = 1080, wy = 270, ww = 760, wh = 640;
      sheet(rrect(wx - 24, wy - 24, ww + 48, wh + 48, 12), shade(P.wallDeep, -0.05), { z: 0.15, seed: 1430 });
      const win = new Path2D(); win.rect(wx, wy, ww, wh);
      ctx.save(); ctx.clip(win);
      const night = shade(P.wallDeep, -0.42), day = mix(P.cream, P.wall, 0.3);
      ctx.fillStyle = mix(night, day, dayK); ctx.fillRect(wx, wy, ww, wh);
      par(0.5, () => {
        const sunX = wx + 120 + ((days * 0.5) % 1) * 520;
        if (dayK > 0.05) softSpot(morning ? wx + 560 : sunX, wy + 140, 150, '#FFF0CC', 0.85 * dayK);
        if (dayK < 0.95) { ctx.globalAlpha = 1 - dayK; ctx.fillStyle = 'rgba(255,240,228,0.9)'; ctx.beginPath(); ctx.arc(wx + 560, wy + 120, 32, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
        for (let b = 0; b < 16; b++) {   // rooftops across the street
          const bx = wx - 300 + b * 90 + rnd(b + 40) * 30, bh = 120 + rnd(b * 5 + 3) * 200, by = wy + wh - bh;
          const bh2 = bh * (1 - 0.45 * dayK), by2 = wy + wh - bh2;   // by day the street is lower and paler, with roofs and windows
          ctx.fillStyle = mix(shade(P.wallDeep, -0.22), mix(P.cream, P.wall, 0.55 + 0.25 * rnd(b + 7)), dayK); ctx.fillRect(bx, by2, 80, bh2);
          if (dayK > 0.3) { ctx.globalAlpha = dayK; ctx.fillStyle = mix(P.wall, P.wallDeep, 0.3); ctx.beginPath(); ctx.moveTo(bx - 6, by2); ctx.lineTo(bx + 40, by2 - 34); ctx.lineTo(bx + 86, by2); ctx.fill();
            ctx.fillStyle = mix(P.wall, P.wallDeep, 0.25); for (let q = 0; q < 6; q++) ctx.fillRect(bx + 12 + (q % 3) * 22, by2 + 22 + Math.floor(q / 3) * 36, 11, 16); ctx.globalAlpha = 1; }
          if (dayK < 0.5) for (let q = 0; q < 6; q++) if (rnd(b * 17 + q) > 0.6) { ctx.fillStyle = `rgba(255,226,170,${0.75 * (1 - dayK * 2)})`; ctx.fillRect(bx + 12 + (q % 3) * 22, by + 20 + Math.floor(q / 3) * 34, 10, 14); }
        }
      });
      if (!morning && dayK < 0.4) rainField(wx, wx + ww, wy, wy + wh, t, 0.4 * (1 - dayK));
      ctx.restore();
      for (const r of [ribbon([[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 14), ribbon([[wx, wy + wh * 0.4], [wx + ww, wy + wh * 0.4]], 12)]) sheet(r, shade(P.wallDeep, -0.05), { z: 0.17, seed: 1431, rim: 0.5 });
      sheet(closedSmooth([[wx - 60, wy - 40], [wx + 70, wy - 40], [wx + 40, wy + wh + 40], [wx - 50, wy + wh + 40]]), P.leaf[1], { z: 0.3, seed: 1432 });   // curtain
      sheet(rrect(wx - 50, wy + wh + 8, ww + 100, 26, 6), shade(P.wall, -0.15), { z: 0.25, seed: 1433 });
      // frames on the wall
      sheet(rrect(1900, 380, 160, 200, 8), shade(P.earth, -0.2), { z: 0.2, seed: 1434 }); sheet(rrect(1916, 396, 128, 168, 4), mix(P.cream, P.leaf[3], 0.3), { z: 0.21, seed: 1435 });
      // floor lamp (warm light) beside the side table
      if (lampOn > 0.02) softSpot(2050, 760, 520, '#FFD9A0', 0.24 * lampOn);
      sheet(ribbon([[2050, 700], [2050, 1460]], 10), shade(P.coat, -0.3), { z: 0.3, seed: 1436, rim: 0 });
      sheet(closedSmooth([[1990, 590], [2110, 590], [2150, 700], [1950, 700]]), mix(P.cream, '#FFE0B0', 0.4 * lampOn), { z: 0.35, seed: 1437 });
      // ── kitchen ──
      sheet(rrect(2200, 230, 760, 260, 10), shade(P.leaf[0], -0.05), { z: 0.2, seed: 1440 });
      for (let c = 0; c < 4; c++) sheet(rrect(2215 + c * 186, 245, 172, 230, 6), shade(P.leaf[0], 0.06), { z: 0.22, seed: 1441 + c, rim: 0.7 });
      const kx = 2420, ky = 560, kw = 300, kh = 380, kwin = new Path2D(); kwin.rect(kx, ky, kw, kh);
      sheet(rrect(kx - 18, ky - 18, kw + 36, kh + 36, 8), shade(P.wallDeep, -0.05), { z: 0.15, seed: 1446 });
      ctx.save(); ctx.clip(kwin); ctx.fillStyle = mix(night, day, dayK); ctx.fillRect(kx, ky, kw, kh); par(0.5, () => { for (let b = 0; b < 5; b++) { ctx.fillStyle = mix(shade(P.wallDeep, -0.22), mix(P.wall, P.wallDeep, 0.45), dayK); ctx.fillRect(kx - 60 + b * 90, ky + kh - 110 - rnd(b + 9) * 90, 76, 300); } }); ctx.restore();
      sheet(ribbon([[kx + kw / 2, ky], [kx + kw / 2, ky + kh]], 10), shade(P.wallDeep, -0.05), { z: 0.17, seed: 1447, rim: 0.4 });
      lamp(2560, 120, 0.7, t, 0.5 + 0.5 * lampOn);
      sheet(rrect(2180, 1190, 800, 290, 8), shade(P.leaf[0], -0.1), { z: 0.4, seed: 1450 });
      sheet(rrect(2160, 1170, 840, 30, 6), mix(P.cream, P.wall, 0.4), { z: 0.45, seed: 1451 });
      for (let c = 0; c < 4; c++) sheet(rrect(2200 + c * 196, 1220, 176, 230, 6), shade(P.leaf[0], 0.04), { z: 0.42, seed: 1452 + c, rim: 0.6 });
      // kettle, tea, the sink and its dishes
      sheet(closedSmooth([[2290, 1170], [2390, 1170], [2380, 1060], [2340, 1040], [2300, 1060]]), shade(P.coat, -0.15), { z: 0.5, seed: 1460 });
      sheet(ribbon([[2390, 1100], [2440, 1070]], 12), shade(P.coat, -0.15), { z: 0.5, seed: 1461 });
      const kt = S.v('scene', 'kettle', 0);
      if (kt > 0.02) for (let i = 0; i < 4; i++) { const ph = (t * 0.5 + i / 4) % 1; ctx.globalAlpha = kt * 0.5 * Math.sin(Math.PI * ph); ctx.fillStyle = P.cream; ctx.beginPath(); ctx.arc(2445 + Math.sin(ph * 6 + i) * 14, 1060 - ph * 200, 14 + ph * 22, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
      mug(2520, 1170, 0.8, t, { steam: S.v('scene', 'kettle', 0) > 0.3 });
      sheet(rrect(2680, 1150, 240, 26, 6), shade(P.wallDeep, -0.1), { z: 0.46, seed: 1462 });
      const dish = S.v('scene', 'dishes', morning ? 0.2 : 0.15), nd = Math.round(1 + dish * 6);
      for (let i = 0; i < nd; i++) sheet(closedSmooth([[2700 + (i % 2) * 18, 1150 - i * 18], [2880 + (i % 2) * 18, 1150 - i * 18], [2866 + (i % 2) * 18, 1132 - i * 18], [2714 + (i % 2) * 18, 1132 - i * 18]]), i % 3 ? P.cream : mix(P.cream, P.leaf[2], 0.4), { z: 0.47 + i * 0.002, seed: 1463 + i, rim: 0.6 });
      if (dish > 0.5) sheet(closedSmooth([[2760, 1150 - nd * 18], [2830, 1150 - nd * 18], [2840, 1050 - nd * 18], [2750, 1050 - nd * 18]]), mix(P.cream, P.wall, 0.2), { z: 0.5, seed: 1470 });
      // floor
      sheet(closedSmooth([[-200, HOME.floor], [Wd + 200, HOME.floor - 8], [Wd + 200, H + 80], [-200, H + 80]]), shade(P.wallDeep, -0.1), { z: 0.3, seed: 510 });
      sheet(closedSmooth([[1050, 1500], [1950, 1490], [2000, 1640], [1000, 1650]]), mix(P.leaf[3], P.wall, 0.4), { z: 0.31, seed: 1471 });   // rug
      // ── the sofa, with her ──
      sheet(rrect(1010, 1050, 900, 330, 60), shade(P.leaf[2], -0.12), { z: 0.38, seed: 1480 });   // back
      S.body('me', HOME.me, 1610, 1, () => {
        S.clouds('me', HOME.me + 20, 600, 0.65);
        person(HOME.me, 1010, 0.8, t, { ...S.look('me'), ...S.pose('me') });
        const li = S.v('me', 'light', 0.4); if (li > 0.02) innerLight(HOME.me + 50, 1066, 16, t, li);
        const halo = S.v('me', 'halo', 0); if (halo > 0) boundaryRing(HOME.me + 50, 900, 300, t, halo, { warm: true, thick: 14 });
        paperCrack(HOME.me + 40, 960, 360, S.v('me', 'crack', 0), t);
      });
      if (S.opt('blanket', false)) sheet(closedSmooth([[1150, 1260], [1560, 1240], [1600, 1420], [1120, 1430]]), mix(P.cream, P.blood, 0.15), { z: 0.6, seed: 1481 });
      sheet(rrect(990, 1300, 940, 180, 40), shade(P.leaf[2], -0.02), { z: 0.62, seed: 1482 });   // seat front
      sheet(rrect(960, 1180, 120, 300, 50), shade(P.leaf[2], -0.18), { z: 0.64, seed: 1483 });
      sheet(rrect(1860, 1180, 120, 300, 50), shade(P.leaf[2], -0.18), { z: 0.64, seed: 1484 });
      // 2 AM: the room goes dark, the phone is the only light (it lights her face)
      if (dark) { const dk = 1 - clamp(S.v('scene', 'lamp', 0)); ctx.globalAlpha = 0.66 * dk; ctx.fillStyle = shade(P.wallDeep, -0.6); ctx.fillRect(-200, -200, Wd + 400, H + 400); ctx.globalAlpha = 1;
        softSpot(HOME.phone[0], HOME.phone[1], 420, '#CFE0FF', 0.28 * dk); softSpot(HOME.me + 80, 820, 260, '#CFE0FF', 0.16 * dk); }
      // side table + the phone (and the jar of held-back tears, if this reel uses it)
      table(1880, 1250, 250, { leg: 210 });
      if (S.opt('jar', false)) tearJar(1935, 1250, 0.85, t, S.v('scene', 'stones', 0), S.v('scene', 'lift', 0)); else mug(1925, 1250, 0.6, t, { steam: S.v('scene', 'kettle', 0) > 0.3 });
      homePhone(HOME.phone[0], HOME.phone[1], t, S, S.opt('mode', 'night'));
      // NEAR layer
      par(1.35, () => {
        sheet(rrect(960, -200, 110, H + 400, 6), shade(P.wallDeep, -0.18), { z: 0.95, seed: 1490 });
        sheet(rrect(2650, -200, 90, H + 400, 6), shade(P.wallDeep, -0.2), { z: 0.95, seed: 1491 });
        plant(1700, 2080, 2.3, t);
        plant(3000, 2050, 2.0, t);
      });
    } finally { CAM.depth = was; }
  }
};

/** Childhood memory (lab): a small bedroom, a half-open door onto the warm kitchen where the grown-ups are tired. */
SCENES.kidhome = {
  desc: 'MEMORY (lab): ME is the child (preset child) in her dark bedroom at a half-open door. Beyond it the warm kitchen: OTHER (a tired grown-up) at the table, head in hands. A jar on her shelf fills with stones (stone_add); door_shut closes the door.',
  slots: { me: 'the child at the door (left, facing right)', other: 'the tired grown-up in the kitchen' },
  options: {},
  beats: ['door_shut', 'stone_add', 'tear'],
  palette: 'plum',
  focus: () => [520, 900],
  points: () => ({ door: [700, 860], child: [360, 1040], jar: [170, 700], kitchen: [760, 900] }),
  draw(t, S) {
    const shut = eio(clamp(S.v('scene', 'shut', 0)));
    wall(t); floor(1480);
    softSpot(200, 400, 360, shade(P.wallDeep, -0.3), 0.4);
    // the shelf with the jar
    sheet(rrect(60, 720, 260, 22, 6), P.earth, { z: 0.4, seed: 1620 });
    tearJar(170, 720, 1.0, t, S.v('scene', 'stones', 0));
    sheet(rrect(250, 650, 52, 70, 6), mix(P.leaf[3], P.cream, 0.3), { z: 0.42, seed: 1621 });   // a small book
    // the door frame and the warm kitchen beyond
    const dx = 560, dy = 330, dw = 400, dh = 1150;
    sheet(rrect(dx - 26, dy - 26, dw + 52, dh + 26, 8), shade(P.wallDeep, -0.1), { z: 0.3, seed: 1622 });
    const open = new Path2D(); open.rect(dx, dy, dw, dh);
    ctx.save(); ctx.clip(open);
    ctx.fillStyle = mix(P.wall, '#F0B070', 0.45); ctx.fillRect(dx, dy, dw, dh);
    softSpot(dx + 220, dy + 200, 320, '#FFE0A8', 0.7);
    sheet(rrect(dx + 150, dy + 120, 120, 30, 6), shade(P.earth, -0.1), { z: 0.31, seed: 1623 });   // a hanging lamp shade
    sheet(rrect(dx + 40, dy + 770, 360, 24, 6), shade(P.earth, -0.05), { z: 0.33, seed: 1624 });  // kitchen table
    if (S.has('other')) S.body('other', dx + 230, dy + 1000, -1, () => {
      S.clouds('other', dx + 230, dy + 420, 0.4);
      person(dx + 230, dy + 690, 0.46, t, { facing: -1, muted: 0.15, ...S.look('other'), ...S.pose('other'), tilt: -0.2 });
    });
    sheet(rrect(dx + 40, dy + 794, 360, 200, 4), shade(P.earth, -0.18), { z: 0.34, seed: 1625 });
    ctx.restore();
    // the door leaf: half open, closes on door_shut
    const leaf = lerp(150, dw, shut);
    sheet(rrect(dx, dy, leaf, dh, 4), shade(P.leaf[0], -0.05), { z: 0.5, seed: 1626 });
    sheet(circlePath(dx + leaf - 30, dy + 600, 12), P.earth, { z: 0.52, seed: 1627 });
    // the light from the gap, on her floor
    ctx.globalAlpha = 0.5 * (1 - shut); ctx.fillStyle = '#FFE0A8';
    ctx.beginPath(); ctx.moveTo(dx + leaf, dy + dh); ctx.lineTo(dx + dw, dy + dh); ctx.lineTo(dx + dw - 160, 1920); ctx.lineTo(dx + leaf - 360, 1920); ctx.fill(); ctx.globalAlpha = 1;
    // the child, in the dark, at the door
    S.body('me', 380, 1500, 1, () => {
      person(380, 1060, 0.85, t, { ...S.look('me'), ...S.pose('me') });
    });
    if (shut > 0.6) { ctx.globalAlpha = (shut - 0.6) * 0.6; ctx.fillStyle = shade(P.wallDeep, -0.5); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
};

// ───────── WORLD stream (lab, 2026-12-11, projects/O_never_texts_first): paper boats on a night stream ─────────
// Her bank on the left (Wren sits at its right end, old paper boats beached in the reeds below), open water to the right,
// a far bank with one small house whose window can light up. Dawn turns the sky and water gold.
const STREAM = { W: 3200, hz: 1000, bankTop: 1350, shore: 1548, meX: 1280, meY: 1030, lap: [1440, 1258], ground: [1110, 1336], chest: [1350, 1150], win: [2200, 862] };
const OLD_BOATS = [[170, 1522, -0.2, 1], [335, 1534, 0.12, 2], [505, 1516, -0.07, 3], [665, 1532, 0.15, 1], [830, 1518, -0.11, 2], [990, 1530, 0.06, 3]];

/** The new boat's place now: in her lap, set down on the bank (set), or held to her chest (hold). */
function streamBoatAt(S) {
  const set = eio(clamp(S.v('scene', 'set', 0))), hold = eio(clamp(S.v('scene', 'hold', 0)));
  let x = lerp(STREAM.lap[0], STREAM.ground[0], set), y = lerp(STREAM.lap[1], STREAM.ground[1], set);
  return [lerp(x, STREAM.chest[0], hold), lerp(y, STREAM.chest[1], hold)];
}

/** A paper boat, or the open note it is folded from. o: fold 0 (open note) → 1 (boat), flip 0 → 1 (turned face down),
 *  tear (the "hey" corner is gone), creases 0-4 (read again and again), color, alpha, stain (an old, water-stained boat). */
function paperBoat(x, y, s, t, o = {}) {
  const fold = clamp(o.fold ?? 1), flip = clamp(o.flip ?? 0), base = o.color || P.cream;
  const fy = Math.cos(Math.PI * eio(flip)), sy = Math.sign(fy || 1) * Math.max(0.06, Math.abs(fy));
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s * sy);
  const a0 = o.alpha ?? 1, under = fy < 0;
  if (fold < 0.99) {   // the open note
    const k = 1 - eio(fold), w = lerp(110, 250, k), h = lerp(56, 168, k), tear = clamp(o.tear ?? 0) > 0.5;
    const L = -w / 2, T = -h / 2 - 20;
    const pts = tear
      ? [[L + 78, T], [L + w, T], [L + w, T + h], [L, T + h], [L, T + 58], [L + 14, T + 50], [L + 26, T + 55], [L + 38, T + 34], [L + 52, T + 30], [L + 60, T + 12], [L + 70, T + 8]]
      : [[L, T], [L + w, T], [L + w, T + h], [L, T + h]];
    sheet(poly(pts), shade(base, 0.04), { z: 0.66, seed: 1711, tex: 'paper', grain: 0.5, rim: 0.7, alpha: a0 * clamp(k * 1.4) });
    if (k > 0.55) {
      const ta = a0 * clamp((k - 0.55) / 0.3);
      ctx.save(); ctx.globalAlpha *= ta;
      ctx.strokeStyle = mix(base, P.wallDeep, 0.18); ctx.lineWidth = 1.4;   // faint ruled lines
      for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.moveTo(L + 16, T + 44 + r * 34); ctx.lineTo(L + w - 16, T + 44 + r * 34); ctx.stroke(); }
      ctx.fillStyle = mix(P.wallDeep, '#1C2430', 0.55); ctx.font = "400 30px 'Instrument Serif'";
      if (!tear) ctx.fillText('hey,', L + 20, T + 40);
      ctx.fillText('how was your day?', L + 20, T + 76);
      const cr = clamp(o.creases ?? 0, 0, 4);   // read again and again: creases and a thumb along the line
      ctx.strokeStyle = shadowRGBA(0.22); ctx.lineWidth = 1.2;
      for (let c = 0; c < Math.floor(cr); c++) { ctx.beginPath(); ctx.moveTo(L + 30 + c * 52, T + 6); ctx.lineTo(L + 44 + c * 50, T + h - 6); ctx.stroke(); }
      if (cr > 0.02 && cr < 3.98) { const u = cr % 1; sheet(closedSmooth([[L + 24 + u * (w - 70), T + 82], [L + 56 + u * (w - 70), T + 80], [L + 60 + u * (w - 70), T + 112], [L + 22 + u * (w - 70), T + 114]]), P.skin, { z: 0.7, seed: 1712, grain: 0.3 }); }
      ctx.restore();
    }
  }
  if (fold > 0.01) {   // the boat
    const k = eio(fold), g = lerp(0.7, 1, k), aa = a0 * clamp(k * 1.3);
    ctx.save(); ctx.scale(g, g);
    const hull = poly([[-108, 0], [108, 0], [72, 50], [-72, 50]]), sail = poly([[-64, 2], [0, -94], [64, 2]]);
    if (under) {   // face down: only the hull's flat bottom shows, darker
      sheet(poly([[-108, 0], [108, 0], [80, 34], [-80, 34]]), shade(base, -0.22), { z: 0.66, seed: 1713, tex: 'paper', grain: 0.5, rim: 0.6, alpha: aa });
    } else {
      sheet(sail, base, { z: 0.66, seed: 1714, tex: 'paper', grain: 0.5, rim: 0.8, alpha: aa });
      sheet(poly([[0, -94], [64, 2], [10, 2]]), shade(base, -0.08), { z: 0.665, seed: 1715, tex: 'paper', grain: 0.4, rim: 0.3, alpha: aa });   // the shaded fold
      sheet(hull, shade(base, -0.05), { z: 0.67, seed: 1716, tex: 'paper', grain: 0.5, rim: 0.8, alpha: aa });
      ctx.save(); ctx.globalAlpha *= aa * 0.35; ctx.strokeStyle = shadowRGBA(0.6); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(0, 48); ctx.stroke(); ctx.restore();
      if (o.stain) { ctx.save(); ctx.clip(hull); ctx.globalAlpha *= aa; softSpot(-30, 52, 70, shade(base, -0.35), 0.45); softSpot(50, 48, 50, shade(base, -0.3), 0.35); ctx.restore(); }
    }
    ctx.restore();
  }
  ctx.restore();
}
/** Her two hands at the sides of the boat (k = how visible). */
function boatHands(x, y, k) {
  if (k <= 0.02) return;
  for (const sx of [-1, 1]) sheet(closedSmooth([[x + sx * 96, y - 10], [x + sx * 128, y - 22], [x + sx * 140, y + 18], [x + sx * 104, y + 34]]), P.skin, { z: 0.7, seed: 1720 + sx, grain: 0.35, alpha: k });
}
/** A band of reeds along y = base, swaying. */
function reeds(x0, x1, base, t, n, seed, hMin, hMax, col, z) {
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * (i + rnd(seed + i) * 0.85) / n, h = lerp(hMin, hMax, rnd(seed + i * 3)), sw = Math.sin(t * 0.8 + i * 1.7) * h * 0.035, b = base + rnd(seed + i * 7) * 22;
    sheet(ribbon([[x, b], [x + sw * 0.4, b - h * 0.5], [x + sw, b - h]], (u) => lerp(13, 2, u)), col, { z, seed: seed + i, rim: 0.6, grain: 0.5 });
    if (rnd(seed + i * 11) > 0.62) sheet(closedSmooth([[x + sw - 7, b - h * 0.86], [x + sw + 7, b - h * 0.86], [x + sw + 8, b - h * 0.66], [x + sw - 8, b - h * 0.66]]), shade(P.earth, -0.25), { z: z + 0.01, seed: seed + i + 50, grain: 0.6 });
  }
}

SCENES.stream = {
  desc: 'WORLD (lab): a night stream. HER BANK on the left: ME sits at its right end with a paper boat (or the open note) in her lap; old paper boats lie beached in the reeds along her shore (left). Open water to the right, and the FAR BANK with one small house whose window can light up. Dawn turns sky and water gold. Use with "direction": "world" and a "path".',
  slots: { me: 'sits on the bank (facing right, toward the water)' },
  options: {},
  beats: ['boat_fold', 'boat_open', 'reread', 'tear_hey', 'window_lit', 'boat_flip', 'boat_unflip', 'boat_set', 'boat_hold', 'dawn', 'old_glow'],
  world: [STREAM.W, 1920],
  focus: () => [1740, 1100],
  points: (S) => {
    const b = S ? streamBoatAt(S) : STREAM.lap, dr = S ? clamp(S.v('scene', 'drift', 0)) : 0;
    return { boat: [b[0], b[1] - 30], note: [b[0], b[1] - 30], window: STREAM.win, house: [2200, 900], farbank: [2300, 960], water: [1900, 1250],
      drift: [lerp(1750, 2350, dr), lerp(1560, 1200, dr)], oldboats: [580, 1500], oldest: [170, 1500], ground: [STREAM.ground[0], STREAM.ground[1] - 30], bank: [1000, 1280], wide: [1740, 1080], peace: [1560, 1080] };
  },
  draw(t, S) {
    const was = CAM.depth; CAM.depth = 1;
    try {
      const Wd = STREAM.W, hz = STREAM.hz, dawn = eio(clamp(S.v('scene', 'dawn', 0))), lit = clamp(S.v('scene', 'lit', 0)), oglow = clamp(S.v('scene', 'oglow', 0));
      const night = shade(P.wallDeep, -0.42), dawnSky = mix('#F4C58C', P.cream, 0.3);
      // ── sky ──
      ctx.fillStyle = mix(night, dawnSky, dawn); ctx.fillRect(-200, -200, Wd + 400, hz + 300);
      const sg = ctx.createLinearGradient(0, hz - 700, 0, hz); sg.addColorStop(0, 'rgba(255,236,214,0)'); sg.addColorStop(1, `rgba(255,226,190,${0.12 + 0.35 * dawn})`);
      ctx.fillStyle = sg; ctx.fillRect(-200, hz - 700, Wd + 400, 700);
      par(0.4, () => {
        if (dawn < 0.95) { for (let i = 0; i < 70; i++) { const sx = rnd(i * 3 + 1) * (Wd + 400) - 200, sy = rnd(i * 5 + 2) * (hz - 260); ctx.globalAlpha = (1 - dawn) * (0.35 + 0.5 * rnd(i + 9)) * (0.8 + 0.2 * Math.sin(t * 1.3 + i)); ctx.fillStyle = '#FFF4E0'; ctx.beginPath(); ctx.arc(sx, sy, 1.6 + rnd(i + 4) * 2.2, 0, TAU); ctx.fill(); }
          ctx.globalAlpha = 1 - dawn; softSpot(760, 300, 150, '#FFF0D8', 0.35); sheet(circlePath(760, 300, 46), '#FFF2E2', { z: 0.1, seed: 1730, grain: 0.3, rim: 0, alpha: 1 - dawn }); ctx.globalAlpha = 1; }
      });
      if (dawn > 0.02) { const sunY = lerp(hz + 80, hz - 260, dawn); softSpot(1880, sunY, 900, '#FFD49A', 0.75 * dawn); sheet(circlePath(1880, sunY, 70), '#FFE6BC', { z: 0.1, seed: 1731, rim: 0, grain: 0.2, alpha: dawn }); }   // the sun rises over the open water, between her and the house
      // ── the far bank: low hills, trees, one small house (no parallax: the camera lands on its window) ──
      {
        const hill = mix(shade(P.wallDeep, -0.3), mix(P.wall, '#D9925A', 0.45), dawn * 0.7);
        sheet(closedSmooth([[-200, hz + 6], [300, hz - 40], [900, hz - 20], [1500, hz - 55], [2050, hz - 30], [2050, hz + 20], [-200, hz + 20]]), mix(hill, P.cream, 0.18), { z: 0.12, seed: 1732, rim: 0.5 });
        sheet(closedSmooth([[1950, hz + 12], [2080, hz - 90], [2300, hz - 150], [2650, hz - 165], [3050, hz - 120], [3500, hz - 60], [3500, hz + 24], [1950, hz + 24]]), hill, { z: 0.15, seed: 1733, rim: 0.6 });
        for (const [tx, ts] of [[1990, 0.8], [2400, 1.0], [2540, 0.8], [3080, 1.1], [3190, 0.85]]) { sheet(ribbon([[tx, hz - 60], [tx, hz - 60 - 120 * ts]], 12), shade(hill, -0.25), { z: 0.16, seed: 1734 + tx }); sheet(closedSmooth([[tx - 70 * ts, hz - 140 * ts], [tx, hz - 290 * ts], [tx + 70 * ts, hz - 140 * ts], [tx, hz - 110 * ts]]), shade(hill, -0.12), { z: 0.17, seed: 1735 + tx, rim: 0.6 }); }
        const hx = 2130, hy = hz - 150;
        sheet(rrect(hx, hy - 150, 150, 150, 4), mix(shade(P.wallDeep, -0.15), mix(P.cream, '#E7B07A', 0.4), dawn * 0.7), { z: 0.18, seed: 1736 });
        sheet(poly([[hx - 22, hy - 146], [hx + 75, hy - 230], [hx + 172, hy - 146]]), shade(hill, -0.3), { z: 0.19, seed: 1737 });
        const [wx, wy] = STREAM.win;
        if (lit > 0.02) softSpot(wx, wy, 190, '#FFD08A', 0.55 * lit);
        sheet(rrect(wx - 26, wy - 30, 52, 60, 3), mix(shade(P.wallDeep, -0.5), '#FFD58F', lit), { z: 0.2, seed: 1738, rim: 0.4, grain: 0.3 });
        sheet(ribbon([[wx, wy - 30], [wx, wy + 30]], 4), shade(P.wallDeep, -0.35), { z: 0.21, seed: 1739, rim: 0 });
      }
      // ── water ──
      const deep = mix(shade(P.leaf[0], -0.3), '#B9773E', dawn * 0.5), lite = mix(shade(P.leaf[1], -0.08), '#F3C37A', dawn * 0.75);
      ctx.fillStyle = deep; ctx.fillRect(-200, hz, Wd + 400, H + 120 - hz);
      for (let i = 0; i < 11; i++) {
        const y = hz + 10 + i * 22 + i * i * 6, amp = 2 + i * 1.6, sp = 0.35 + i * 0.05, pts = [];
        for (let x = -240; x <= Wd + 240; x += 160) pts.push([x, y + Math.sin(x * 0.0045 + t * sp + i * 1.3) * amp]);
        sheet(ribbon(pts, 3 + i * 1.6), lite, { z: 0.2, seed: 1740 + i, rim: 0, alpha: 0.16 + 0.025 * i, noShadow: true });
      }
      if (lit > 0.02) for (let j = 0; j < 9; j++) { const yy = hz + 16 + j * 34, ww = 26 + j * 6, ox = Math.sin(t * 1.1 + j * 1.9) * (6 + j * 2); ctx.globalAlpha = lit * (0.5 - j * 0.04); ctx.fillStyle = '#FFD58F'; ctx.fillRect(STREAM.win[0] - ww / 2 + ox, yy, ww, 7); ctx.globalAlpha = 1; }
      if (dawn > 0.02) for (let j = 0; j < 12; j++) { const yy = hz + 12 + j * 40, ww = 120 + j * 30, ox = Math.sin(t * 0.9 + j * 1.4) * (10 + j * 3); ctx.globalAlpha = dawn * (0.45 - j * 0.03); ctx.fillStyle = '#FFE1A8'; ctx.fillRect(1880 - ww / 2 + ox, yy, ww, 9); ctx.globalAlpha = 1; }
      par(0.6, () => { for (let m = 0; m < 4; m++) { const off = ((t * (6 + m * 3) + m * 500) % 900) - 450, y = hz - 50 + m * 34; sheet(ribbon([[-300 + off, y], [1200 + off, y - 12], [2600 + off, y + 8], [3700 + off, y - 6]], 26 + m * 8), P.cream, { z: 0.22, seed: 1760 + m, rim: 0, alpha: (0.1 + 0.03 * m) * (1 - 0.75 * dawn), noShadow: true }); } });
      // ── her bank ──
      const earth = mix(shade(P.earth, -0.35), shade(P.wallDeep, -0.2), 0.4), grass = mix(shade(P.leaf[0], -0.15), mix(P.leaf[2], '#C9A55A', 0.4), dawn * 0.6);
      const bankPath = closedSmooth([[-260, STREAM.bankTop + 6], [380, STREAM.bankTop - 14], [880, STREAM.bankTop + 4], [1300, STREAM.bankTop - 6], [1570, STREAM.bankTop + 30], [1680, STREAM.shore - 40], [1750, STREAM.shore + 14], [-260, STREAM.shore + 14]]);
      sheet(bankPath, earth, { z: 0.4, seed: 1770, rim: 1.0 });
      reeds(-200, 1150, STREAM.bankTop + 10, t, 26, 1780, 60, 170, mix(grass, P.cream, 0.08), 0.42);
      // the old boats, beached along her shore (the oldest catches the warm light at the reveal)
      if (oglow > 0.02) softSpot(OLD_BOATS[0][0], OLD_BOATS[0][1] - 30, 300, '#FFD9A0', 0.6 * oglow);
      OLD_BOATS.forEach(([ox, oy, rot, li], i) => paperBoat(ox, oy, 0.62, t, { color: mix(P.cream, P.leaf[li], 0.32 + 0.05 * i), rot, stain: true, alpha: 0.9 - i * 0.03 }));
      // ── Wren on the bank, facing the water ──
      S.body('me', STREAM.meX, STREAM.bankTop, 1, () => {
        ctx.save(); ctx.beginPath(); ctx.rect(-600, -600, STREAM.W + 1200, STREAM.bankTop + 610); ctx.clip();   // she sits: nothing below the bank top
        person(STREAM.meX, STREAM.meY, 0.8, t, { ...S.look('me'), ...S.pose('me') });
        ctx.restore();
        const li = S.v('me', 'light', 0); if (li > 0.02) innerLight(STREAM.meX + 50, 1086, 16, t, li);
      });
      sheet(ribbon([[1100, STREAM.bankTop - 2], [1350, STREAM.bankTop - 10], [1570, STREAM.bankTop + 20]], 46), grass, { z: 0.5, seed: 1790, rim: 0.8 });   // grass lip over her hips
      sheet(closedSmooth([[1210, 1296], [1430, 1284], [1525, 1300], [1540, 1342], [1220, 1356]]), shade(P.coat, -0.14), { z: 0.55, seed: 1791 });   // her knees
      sheet(closedSmooth([[1495, 1304], [1548, 1312], [1588, 1432], [1540, 1446]]), shade(P.coat, -0.2), { z: 0.54, seed: 1792 });   // shins over the edge
      // ── the new boat ──
      const [bx, by] = streamBoatAt(S), set = clamp(S.v('scene', 'set', 0)), tear = S.v('scene', 'tear', 0);
      paperBoat(bx, by, 1.0, t, { fold: S.v('scene', 'fold', 1), flip: S.v('scene', 'flip', 0), tear, creases: S.v('scene', 'reread', 0) });
      boatHands(bx, by, 1 - clamp(set * 2));
      // the torn "hey," drifts off on the water
      const dr = clamp(S.v('scene', 'drift', 0));
      if (tear > 0.05 && dr < 0.995) {
        const fall = eio(seg(dr, 0, 0.18)), on = seg(dr, 0.18, 1);
        const x = fall < 1 ? lerp(STREAM.lap[0] - 90, 1750, fall) : lerp(1750, 2350, on), y = fall < 1 ? lerp(STREAM.lap[1] - 70, 1565, fall) : lerp(1565, 1200, on) + Math.sin(t * 2.2) * 5;
        const sc = lerp(1, 0.45, on), al = 1 - seg(dr, 0.82, 1);
        ctx.save(); ctx.translate(x, y); ctx.rotate(-0.2 + Math.sin(t * 1.6) * 0.12 * on); ctx.scale(sc, sc);
        sheet(poly([[-36, -26], [30, -28], [38, -6], [24, 4], [32, 22], [-34, 24]]), shade(P.cream, 0.04), { z: 0.6, seed: 1793, tex: 'paper', grain: 0.4, rim: 0.6, alpha: al });
        ctx.globalAlpha = al; ctx.fillStyle = mix(P.wallDeep, '#1C2430', 0.55); ctx.font = "400 26px 'Instrument Serif'"; ctx.fillText('hey,', -26, 8);
        ctx.restore();
      }
      // ── NEAR: the water in front, reeds that pass the lens ──
      par(1.25, () => {
        reeds(-300, 1850, 1640, t, 30, 1800, 160, 360, shade(grass, -0.2), 0.9);
        reeds(2700, 3500, 1700, t, 7, 1840, 200, 420, shade(grass, -0.25), 0.92);
      });
    } finally { CAM.depth = was; }
  }
};

// ───────── monster (lab, 2026-12-12, Guilt Flip dark endings): she goes cold. Two pictures, options.kind ─────────
//   'shadow': a low lamp; her shadow on the wall grows tall and its edge tears into jagged spikes, two pale eyes (shadow_grow)
//   'mask'  : close on her; she lifts a calm paper mask to her face (mask_on), then it cracks at the edges (mask_crack)
function calmMask(cx, cy, r, crack, t, smile = false) {
  ctx.save();
  const m = new Path2D(); m.ellipse(cx, cy, r * 0.74, r, 0, 0, TAU);
  sheet(m, mix(P.cream, '#DCE3EA', 0.25), { z: 0.7, seed: 1901, tex: 'paper', grain: 0.5, rim: 0.9 });
  ctx.strokeStyle = shade(P.wallDeep, -0.25); ctx.lineCap = 'round'; ctx.lineWidth = r * 0.035;
  if (smile) {   // the fake one: happy upturned eyes and a wide painted smile
    for (const ex of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + ex * r * 0.3, cy - r * 0.1, r * 0.13, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.2, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else {
  for (const ex of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + ex * r * 0.3, cy - r * 0.16, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }  // closed, peaceful eyes
  ctx.beginPath(); ctx.moveTo(cx - r * 0.17, cy + r * 0.42); ctx.lineTo(cx + r * 0.17, cy + r * 0.42); ctx.stroke();                              // a flat, polite mouth
  }
  softSpot(cx - r * 0.38, cy + r * 0.18, r * 0.14, '#E9A9A0', 0.35); softSpot(cx + r * 0.38, cy + r * 0.18, r * 0.14, '#E9A9A0', 0.35);   // painted cheeks
  if (crack > 0.01) {   // cracks run in from the edge; the dark shows through them
    const k = eio(clamp(crack));
    for (let j = 0; j < 5; j++) {
      const a = [-2.4, -0.9, 0.5, 1.9, 2.8][j], n = 5, pts = [];
      for (let q = 0; q <= n; q++) { const rr = r * (1 - 0.55 * q / n * k), w = (q % 2 ? 1 : -1) * 0.09 * (q / n); pts.push([cx + Math.cos(a + w) * rr * 0.74, cy + Math.sin(a + w) * rr]); }
      ctx.strokeStyle = '#0D0F14'; ctx.lineWidth = r * (0.05 - 0.008 * j); ctx.lineJoin = 'miter';
      ctx.beginPath(); pts.forEach(([x, y], q) => q ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    }
  }
  ctx.restore();
}
SCENES.monster = {
  desc: 'End picture for "I have become the monster they said I was". options.kind "shadow": ME small in front of a wall, a low lamp; shadow_grow makes her shadow rise tall and dark, its edge tears into jagged paper spikes and two pale eyes open, the light turns cold. options.kind "mask": ME close; mask_on lifts a calm paper mask (closed eyes, flat mouth) up over her face; mask_crack splits it from the edges, dark showing through; mask_off lets it fall away (the face underneath). Cast any preset in ME (e.g. a fake friend with options.face "smile" and scene start {mask:1}). Slow beats; hold at the end. No warm turn.',
  slots: { me: 'the one who went cold (left-centre, facing right)' },
  options: { kind: '"shadow" (default) or "mask"', face: 'mask face: "calm" (closed eyes, flat mouth; default) or "smile" (a fake painted smile)' },
  beats: ['shadow_grow', 'mask_on', 'mask_crack', 'mask_off'],
  focus: (S) => S && S.opt && S.opt('kind', 'shadow') === 'mask' ? [520, 900] : [520, 1000],
  points: () => ({ shadow: [560, 760], wall: [540, 900], her: [330, 1150], face: [560, 760], mask: [560, 760], body: [520, 1000] }),
  draw(t, S) {
    const kind = S.opt('kind', 'shadow'), look = S.look('me');
    wall(t);
    if (kind === 'mask') {
      const k = eio(clamp(S.v('scene', 'mask', 0))), cr = S.v('scene', 'mcrack', 0);
      softSpot(560, 760, 620, mix(P.cream, '#BCD0E4', 0.6 * k + 0.2), 0.42);
      softSpot(560, 760, 300, mix(P.cream, '#BCD0E4', k), 0.3);
      const x = 470, y = 950, s = 1.15;
      S.body('me', x, 1900, 1, () => {
        person(x, y, s, t, { ...look, ...S.pose('me'), sad: 0, tear: 0, sob: 0 });
        // the face centre of person() is about (72,-200) in its own units
        const fx = x + 86 * s, fy = y - 196 * s, hx = x + 150 * s, hy = y + 330 * s;
        const drop = eio(clamp(S.v('scene', 'mdrop', 0)));   // mask_off: the mask falls away, the real face underneath
        const mx = lerp(hx, fx, k) - 60 * drop, my = lerp(hy, fy, k) + Math.sin(t * 0.9) * 3 * (1 - k) + 1300 * drop * drop;
        ctx.save(); ctx.translate(mx, my); ctx.rotate(-0.9 * drop); ctx.translate(-mx, -my);
        calmMask(mx, my, 138 * s * lerp(0.9, 1, k), cr, t, S.opt('face', 'calm') === 'smile');
        ctx.restore();
        if (drop > 0.05) return;
        const hand = new Path2D(); hand.ellipse(mx + 70 * s, my + 150 * s * lerp(1.05, 0.95, k), 46 * s, 34 * s, -0.4, 0, TAU);   // her hand holding it
        sheet(hand, P.skin, { z: 0.72, seed: 1902, grain: 0.5 });
      });
      return;
    }
    const k = eio(clamp(S.v('scene', 'mon', 0)));
    const lampCol = mix(P.cream, '#BCD0E4', k);
    softSpot(560, 980, 560, lampCol, 0.45 * (1 - 0.35 * k));
    softSpot(980, 1640, 360, lampCol, 0.35);   // the lamp itself, low on the right
    const dark = mix(P.wallDeep, '#000000', 0.35 + 0.3 * k);
    // the shadow (v3): one smooth shape. It turns to face her, grows, its hair lifts, and one long arm reaches over her
    // head with thin fingers curling down. Drawn as a single silhouette so the parts never show seams.
    const sx = lerp(600, 690, k), sy = lerp(900, 800, k), ss = lerp(1.05, 1.5, k), fc = k > 0.5 ? -1 : 1;
    const bezier = (A, C, B, u) => [(1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * C[0] + u * u * B[0], (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * C[1] + u * u * B[1]];
    const taper = (A, C, B, w0, w1, n = 18) => {   // a tapered limb along a curve, as one closed shape
      const pts = []; for (let i = 0; i <= n; i++) pts.push(bezier(A, C, B, i / n));
      const L = [], R = [];
      pts.forEach((pt, i) => { const q = pts[Math.min(n, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / n) / 2; L.push([pt[0] - dy / d * w, pt[1] + dx / d * w]); R.push([pt[0] + dy / d * w, pt[1] - dx / d * w]); });
      ctx.beginPath(); [...L, ...R.reverse()].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill();
    };
    silhouette(() => {
      ctx.fillStyle = '#000';
      person(sx, sy, ss, t, { ...look, preset: undefined, hair: 'long', facing: fc, sad: 0, tear: 0, sob: 0, flow: 0.4 + 1.6 * k });
      if (k > 0.02 && S.opt('arm', false)) {
        const sh = [sx - 110 * ss, sy + 70 * ss], el = [lerp(sh[0], sx - 430 * ss, k), lerp(sh[1] + 200, sy - 330 * ss + Math.sin(t * 0.6) * 8, k)], hand = [lerp(sh[0], 400, k), lerp(sh[1] + 300, 740, k)];
        taper(sh, el, hand, 95, 42);
        for (let f = 0; f < 4; f++) {   // long thin fingers curling down toward her head
          const a = 1.05 + f * 0.3, len = (150 + 30 * (f % 2)) * k, c = 0.55 + 0.08 * Math.sin(t * 0.8 + f);
          const tip = [hand[0] + Math.cos(a) * len, hand[1] + Math.sin(a) * len], mid = [hand[0] + Math.cos(a - c) * len * 0.65, hand[1] + Math.sin(a - c) * len * 0.65];
          taper(hand, mid, tip, 26, 3);
        }
      }
    }, dark, 0.45 + 0.4 * k, 3);
    if (k > 0.3) {   // two narrow pale slit eyes on the shadow's face (it faces left, towards her, after the turn)
      ctx.save(); ctx.globalAlpha = 0.9 * clamp((k - 0.3) / 0.5); ctx.fillStyle = '#E8EEF6';
      ctx.beginPath(); ctx.ellipse(sx - 100 * ss, sy - 188 * ss, 14 * ss, 4 * ss, -0.2, 0, TAU); ctx.fill();
      ctx.restore();
    }
    floor(1640);
    S.body('me', 330, 1700, 1, () => {
      person(330, 1160, 0.82, t, { ...look, ...S.pose('me') });
      paperCrack(372, 1200, 380, S.v('me', 'crack', 0), t);
    });
  }
};
Object.assign(SCENES, MIRROR_SCENES);
