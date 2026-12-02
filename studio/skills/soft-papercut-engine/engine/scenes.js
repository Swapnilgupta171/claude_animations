// SCENE TEMPLATES. A shot in scenes.json names one template + who plays each slot + beats on words.
// Layouts and coordinates live HERE (tested), never in the spec. Each template:
//   desc, slots {name: what it is}, beats [scene-level beats it reads] (actor beats work on any slot),
//   focus(S) → [x, y] where push-ins and iris transitions aim, draw(t, S).
// S = shot state: S.v(who, name, default) value now · S.look(who) cast look · S.pose(who) person() pose
//     S.opt(name, default) template option from the shot · S.clouds(who, x, y, s) · S.has(who)
import { ctx, setCtx, W, H, TAU, clamp, lerp, rnd, eo, eio, eob, plane, pOf } from './core/lib.js';
import { P, sheet, closedSmooth, softSpot, mix, shade, circlePath, ribbon, smoothTo } from './core/paper.js';
import { wall, branch, person, fallingLeaves, dust, heart, disc, birds, foliageBand, frost } from './core/kit.js';
import { thread, innerLight, moodCloud, boundaryRing, insetWindow, windowFrame, lamp, table, mug, phone, plant, cafeSet, librarySet, classroomSet, bedroomSet, floor,
  scar, crackedHeart, rainField, umbrella, balance, magnifier, benchBack, benchFront, streetLamp } from './core/intuition.js';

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
    options: {},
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
          person(x, y, s * k, t, { facing: f, phase: x * 0.01, ...S.look(slot), ...S.pose(slot, ease) });
        });
      }
      const MEF = ME[1] + 540 * ME[2];
      S.body('me', ME[0], MEF, 1, () => {
        person(ME[0], ME[1], ME[2], t, { ...S.look('me'), ...S.pose('me') });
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
    options: { items: 'list of up to 2 items for the windows, e.g. ["grip_cup","phone_down"]' },
    beats: ['open', 'open2'],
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
      if (items[0]) insetWindow(290, 470, 200, t, (cx, cy) => ITEMS[items[0]](cx, cy, t, o1), { open: o1 });
      if (items[1]) insetWindow(300, 960, 170, t, (cx, cy) => ITEMS[items[1]](cx, cy, t, o2), { open: o2 });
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
    options: { crowd: 'small faded people far behind, 0-5 (default 0)', crowd_side: '"around", "left" or "right": where the crowd stands (default "around")', spot: 'a soft pool of light behind ME (default true)' },
    beats: ['thread_out'],
    focus: (S) => (S.has('other') ? [570, 900] : [540, 880]),
    points: (S) => ({ top: [540, 360], left: [240, 640], right: [840, 640], crowd: [S.opt('crowd_side', 'around') === 'left' ? 260 : S.opt('crowd_side', 'around') === 'right' ? 820 : 540, 1120] }),
    draw(t, S) {
      wall(t);
      const two = S.has('other'), mx = two ? 360 : 540, ox = 800;
      if (S.opt('spot', true)) softSpot(mx, 860, 560, P.cream, 0.2);
      const n = clamp(Math.round(S.opt('crowd', 0)), 0, 5), side = S.opt('crowd_side', 'around');
      const xs = side === 'left' ? [90, 210, 330, 150, 270] : side === 'right' ? [750, 870, 990, 810, 930] : [120, 960, 260, 820, 40];
      for (let k = 0; k < n; k++) {
        const x = xs[k], back = k >= 3 ? 1 : 0;
        person(x, 1150 - back * 40, 0.42 - back * 0.05, t, { preset: k % 2 ? 'man' : 'bob', muted: 0.5 + back * 0.12, facing: x < 540 ? 1 : -1, phase: k * 1.3, blush: 0 });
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
    beats: ['weigh_theirs', 'weigh_mine', 'level'],
    focus: () => [540, 820],
    points: () => ({ beam: [540, 560], mine: [180, 860], theirs: [900, 860] }),
    draw(t, S) {
      wall(t); softSpot(540, 760, 620, P.cream, 0.14); lamp(540, 90, 0.7, t, 0.7);
      const L = S.opt('left', 'heart'), R = S.opt('right', 'cloud');
      balance(540, 560, t, S.v('scene', 'tip', 0), (side, x, y) => ICON(side < 0 ? L : R, x, y - ((side < 0 ? L : R) === 'cloud' ? 70 : 52), 0.8, t, 'man'));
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

/** Small felt pictures for cards, pans and windows. (cx, cy) centre, s = 1 fits a ~200 px box. */
function ICON(name, cx, cy, s, t, who = 'man') {
  switch (name) {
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
