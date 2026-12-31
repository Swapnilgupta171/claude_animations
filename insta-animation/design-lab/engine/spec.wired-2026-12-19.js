// SPEC READER: scenes.json + word timings → shots (camera, transition, palette, draw) + sound cues.
// Nothing here is per-video. A video is only script.json + scenes.json.
import { clamp, lerp, eo, eio, eob, keyframeCamera, ctx, QA, WHO, CAM } from './core/lib.js';
import { T, L, Le } from './core/timing.js';
import { setPalette, lerpPalette, warmTurn, PALETTES, P, mix, shade } from './core/paper.js';
import { PRESETS } from './core/people.js';
import { SCENES } from './scenes.js';
import { moodCloud as moodCloud_ } from './core/intuition.js';
import { EFFECTS, CUE_FOR, TRANSITION_CUE } from './beats.js';
import { makeDirector, MOVES, ROLES, ROLE_MOVES, AREA } from './direct.js';
import { SERIES } from './series.js';
import { SYMBOLS, AREAS, PLACES, planSymbols, arrangeSymbols, drawSymbols, HOLD } from './symbols.js';
import { GROWTH_SCENES, GROWTH_BEATS, GROWTH_CUES } from './growth.js';
// 2026-12-19 growth phase (growth.js): new scene + beats are added alongside the old ones; nothing existing changes
for (const [k, v] of Object.entries(GROWTH_SCENES)) if (!SCENES[k]) SCENES[k] = v;
for (const [k, v] of Object.entries(GROWTH_BEATS)) if (!EFFECTS[k]) EFFECTS[k] = v;
for (const [k, v] of Object.entries(GROWTH_CUES)) if (!CUE_FOR[k]) CUE_FOR[k] = v;

const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
const EASE = { eo, io: eio, bounce: eob, lin: (x) => clamp(x) };

/** Camera presets. f = the template's focus point. All zooms ≥ 1 (the frame never shows an edge). */
export const CAMERAS = {
  hold:        (f) => [{ t: 0, x: f[0], y: f[1], zoom: 1.03 }, { t: 1, x: f[0], y: f[1], zoom: 1.06 }],
  push_in:     (f) => [{ t: 0, x: 540, y: 960, zoom: 1.0 }, { t: 1, x: f[0], y: f[1], zoom: 1.12 }],
  pull_out:    (f) => [{ t: 0, x: f[0], y: f[1], zoom: 1.14 }, { t: 1, x: 540, y: 960, zoom: 1.0 }],
  drift_left:  (f) => [{ t: 0, x: f[0] + 50, y: f[1], zoom: 1.08 }, { t: 1, x: f[0] - 50, y: f[1], zoom: 1.08 }],
  drift_right: (f) => [{ t: 0, x: f[0] - 50, y: f[1], zoom: 1.08 }, { t: 1, x: f[0] + 50, y: f[1], zoom: 1.08 }],
  drift_up:    (f) => [{ t: 0, x: f[0], y: f[1] + 60, zoom: 1.08 }, { t: 1, x: f[0], y: f[1] - 40, zoom: 1.1 }],
  drift_down:  (f) => [{ t: 0, x: f[0], y: f[1] - 40, zoom: 1.08 }, { t: 1, x: f[0], y: f[1] + 60, zoom: 1.1 }],
  close:       (f) => [{ t: 0, x: f[0], y: f[1] - 120, zoom: 1.5 }, { t: 1, x: f[0], y: f[1] - 130, zoom: 1.62 }],
  settle:      (f) => [{ t: 0, x: f[0], y: f[1], zoom: 1.12 }, { t: 0.7, x: 540, y: 960, zoom: 1.0 }, { t: 1, x: 540, y: 960, zoom: 1.0 }],
  // ── added 2026-11-12: new angles for openings ──
  // eye_open: starts on an extreme close-up of the eye and pulls back to the whole frame (scenes with an eye point: portrait, room, mirror, bench)
  eye_open:    (f, e) => [{ t: 0, ...centerOn(e, 2.7), zoom: 2.7 }, { t: 0.45, ...centerOn(e, 1.9), zoom: 1.9 }, { t: 1, x: f[0], y: f[1], zoom: 1.04 }],
  // crane_down: starts high on the top of the set and sinks down to the subject (a slow reveal from above)
  crane_down:  (f) => [{ t: 0, x: f[0], y: 120, zoom: 1.32 }, { t: 1, x: f[0], y: f[1], zoom: 1.06 }],
  // crane_up: starts low on the ground and rises to the subject
  crane_up:    (f) => [{ t: 0, x: f[0], y: 1860, zoom: 1.3 }, { t: 1, x: f[0], y: f[1], zoom: 1.06 }],
  // dutch: a tilted frame that slowly rights itself (unease, inner conflict)
  dutch:       (f) => [{ t: 0, x: f[0], y: f[1], zoom: 1.16, rot: -0.035 }, { t: 1, x: f[0], y: f[1], zoom: 1.22, rot: 0.012 }],
  // pan_across: a slow sideways pan at a closer zoom, left to right
  pan_across:  (f) => [{ t: 0, x: 120, y: f[1], zoom: 1.28 }, { t: 1, x: 960, y: f[1], zoom: 1.28 }],
  // snap_in: a quick push to the subject in the first fifth, then a held close frame (emphasis)
  snap_in:     (f) => [{ t: 0, x: f[0], y: f[1], zoom: 1.0 }, { t: 0.2, x: f[0], y: f[1], zoom: 1.3, ease: eo }, { t: 1, x: f[0], y: f[1], zoom: 1.36 }]
};
/** Camera anchor that puts point p in the middle of the screen at zoom z (clamped so the frame never shows an edge). */
function centerOn(p, z) {
  const ax = (z * p[0] - 540) / (z - 1), ay = (z * p[1] - 960) / (z - 1);
  return { x: clamp(ax, 0, 1080), y: clamp(ay, 0, 1920) };
}
export const TRANSITIONS = ['cut', 'leaves', 'iris', 'soft', 'sheet', 'whip', 'through', 'travel', 'dissolve'];
export const SHEET_FROM = ['left', 'right', 'top', 'bottom'];
const MOOD = { sad: { sad: 1, cloud: 0.6, rain: 0.3 }, happy: { eyes: 1, smile: 1 }, calm: {}, tired: { blink: 0.4, sad: 0.4 } };
const LOOK_KEYS = new Set(['preset', 'facing', 'hair', 'hairColor', 'mustache', 'beard', 'glasses', 'beanie', 'collar', 'shirt', 'scarf', 'scarfColor', 'scarfDark', 'coat', 'coatLight', 'muted', 'phase', 'blush', 'childK']);

/** Find when `word` is spoken inside `lines` (nth occurrence). Throws a clear error for the linter-less path. */
export function wordTime(word, lines, nth = 1) {
  const n = norm(word); let k = 0;
  for (const w of T.words) if (lines.includes(w.line) && norm(w.w).startsWith(n) && ++k === nth) return w.s;
  throw new Error(`word "${word}" is not spoken in line(s) ${lines.join(',')}`);
}

function castOf(spec, shot, slot) {
  const c = (shot.cast || {})[slot];
  if (c == null) return null;
  return typeof c === 'string' ? { preset: c } : c;
}

/** Build a shot's state: values that beats move over time. */
function makeState(spec, shot, tpl) {
  const ev = {};                 // `${who}.${var}` → [{t, to, dur, ease, pulse}]
  const pops = new Set();
  const enters = {};             // who → starting sideways offset (px) for enter_left / enter_right
  for (const b of shot.beats || []) {
    const eff = EFFECTS[b.do];
    if (!eff) throw new Error(`unknown beat "${b.do}"`);
    const who = eff.scope === 'scene' ? 'scene' : (b.who || 'me');
    const tb = wordTime(b.on, shot.lines, b.nth || 1) + (b.delay || 0) - (eff.lead ?? 0.15);
    for (const [v, to, dur, mode] of eff.set) {
      (ev[`${who}.${v}`] ||= []).push({ t: tb, to, dur: dur * (b.slow || 1), ease: EASE[mode] || eo, pulse: mode === 'pulse' });
      if (v === 'in') pops.add(who);
    }
    if (eff.enter) enters[who] = eff.enter;   // enter_left / enter_right: this person starts off-screen
  }
  Object.values(ev).forEach((a) => a.sort((x, y) => x.t - y.t));
  const S = {
    t: 0,
    has: (who) => !!castOf(spec, shot, who),
    look(who) {
      const c = castOf(spec, shot, who) || { preset: 'girl' };
      const out = {}; for (const [k, v] of Object.entries(c)) if (LOOK_KEYS.has(k)) out[k] = v;
      if (c.preset === 'child' || c.preset === 'boy') out.castChild = true;   // drawn at child size (people.js)
      out[WHO] = who;   // kit 3: lets person() report where this slot is drawn
      return out;
    },
    opt: (name, def) => (shot.options && shot.options[name] != null ? shot.options[name] : def),
    v(who, name, def = 0) {
      const c = who === 'scene' ? null : castOf(spec, shot, who);
      let val = (who === 'scene' ? shot.start?.[name] : c?.start?.[name]) ?? MOOD[c?.mood]?.[name] ?? (name === 'in' && pops.has(who) ? 0 : def);
      let pulse = 0;
      for (const e of ev[`${who}.${name}`] || []) {
        if (S.t < e.t) break;
        const k = clamp((S.t - e.t) / e.dur);
        if (e.pulse) pulse += Math.sin(Math.PI * k) * e.to; else val = lerp(val, e.to, e.ease(k));
      }
      return val + pulse;
    },
    pose(who, ease = 0) {
      const c = castOf(spec, shot, who) || {};
      const eyes = S.v(who, 'eyes', 0), blink = S.v(who, 'blink', 0);
      return {
        sad: S.v(who, 'sad', 0) * (1 - ease), tear: ease > 0.2 ? 0 : S.v(who, 'tear', 0), sob: ease > 0.2 ? 0 : S.v(who, 'sob', 0), ...(S.v(who, 'laugh', 0) > 0.01 ? { laugh: S.v(who, 'laugh', 0) } : {}),
        closed: eyes > 0.5 || ease > 0.6, smile: Math.max(S.v(who, 'smile', 0), ease),
        blink: blink > 0.01 ? blink : undefined, blush: S.v(who, 'blush', c.blush ?? 0.9),
        flow: 0.45 + S.v(who, 'wind', 0) * 1.4, tilt: S.v(who, 'tilt', 0)
      };
    },
    /** kit 3 BODY: where a person stands, as a transform about their feet (ax, ay). f = the way they face in this template.
     *  Values (set by the body beats in beats.js): fwd px and lean rad (both toward where they face), dy px, grow (scale - 1),
     *  turn 0..1 (a paper-card flip to face the other way), slide px on screen (walking in and out). Returns null when still. */
    bodyT(who, ax, ay, f = 1) {
      const slide = S.v(who, 'slide', enters[who] || 0), fwd = S.v(who, 'fwd', 0), lean = S.v(who, 'lean', 0);
      const dy = S.v(who, 'dy', 0), g = S.v(who, 'grow', 0), turn = clamp(S.v(who, 'turn', 0));
      if (!slide && !fwd && !lean && !dy && !g && !turn) return null;
      let bob = 0;
      if (slide) {   // a small walking bob while the person is moving sideways
        const t0 = S.t; S.t = t0 - 0.05; const prev = S.v(who, 'slide', enters[who] || 0); S.t = t0;
        bob = -Math.abs(Math.sin(t0 * 9)) * 16 * Math.min(1, Math.abs(slide - prev) / 20);
      }
      return { tx: ax + f * fwd + slide, ty: ay + dy + bob, rot: lean * f, sx: Math.cos(Math.PI * turn) * (1 + g), sy: 1 + g, ax, ay };
    },
    /** Draw everything that belongs to one person (body, inner light, scar, patch, clouds) so it moves together. */
    body(who, ax, ay, f, fn) {
      const b = S.bodyT(who, ax, ay, f);
      if (!b) return fn();
      ctx.save(); ctx.translate(b.tx, b.ty); ctx.rotate(b.rot); ctx.scale(b.sx, b.sy); ctx.translate(-ax, -ay);
      try { return fn(); } finally { ctx.restore(); }
    },
    /** A point attached to a person (where a thread meets the chest), moved with their body. */
    pt(who, ax, ay, f, p) {
      const b = S.bodyT(who, ax, ay, f);
      if (!b) return p;
      const x = (p[0] - ax) * b.sx, y = (p[1] - ay) * b.sy, c = Math.cos(b.rot), n = Math.sin(b.rot);
      return [b.tx + x * c - y * n, b.ty + x * n + y * c];
    },
    clouds(who, x, y, s, ease = 0) {
      if (!S.has(who)) return;
      const away = S.v(who, 'away', 0), stack = S.v(who, 'stack', 0), c = S.v(who, 'cloud', 0), rain = S.v(who, 'rain', 0) * (1 - ease);
      const cl = Math.max(S.v(who, 'clight', 0), ease), heavy = Math.max(0, c * (1 - ease));
      if (stack > 0.05) {
        [[-150, 40, 0.7], [150, 10, 0.75], [0, -110, 0.9]].forEach(([dx, dy, k], i) => {
          const g = clamp(stack - i); if (g <= 0.02) return;
          const ax = i === 2 ? 0 : (i === 0 ? -1 : 1) * 700 * away, ay = -300 * away;
          moodCloud_(x + (dx + ax) * s, y + (dy + ay) * s, k * s * g, S.t, { heavy: Math.max(0.8, heavy), rain: Math.max(0.4, rain), light: cl, seed: i * 7 });
        });
      } else if (c > 0.02 || cl > 0.02) moodCloud_(x - 700 * away, y - 300 * away, s, S.t, { heavy, rain, light: cl });
    }
  };
  return S;
}

/** Turn the spec into the player's shot list + sound cues. */
/** kit 3: draw the template once with a plain camera and collect where each cast slot's face is (frame coordinates). */
function probe(tpl, S, pal, times) {
  const pts = {}, was = CAM.on;
  CAM.on = false;
  for (const tt of times) {
    QA.probe = []; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    try { setPalette(PALETTES[pal] ? pal : 'red'); S.t = tt; tpl.draw(tt, S); } finally { ctx.restore(); }
    for (const p of QA.probe) pts[p.who] = p;   // the last one drawn wins (a reflection is drawn before the real person)
  }
  QA.probe = null; CAM.on = was;
  return pts;
}

/**
 * Where the scene is already full: draw the template once without a camera at time tt, shrink it to a 54 x 96 grid and
 * mark every cell that is not plain wall (people, windows, plants, furniture, floors). The caption band and the chapter
 * note count as full too. Returns busy(x0, y0, x1, y1) → 0..1, the share of that box that is full.
 */
function busyMap(tpl, S, pal, tt, chapter) {
  const was = CAM.on; CAM.on = false;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  try { setPalette(PALETTES[pal] ? pal : 'red'); S.t = tt; tpl.draw(tt, S); } finally { ctx.restore(); CAM.on = was; }
  const gw = 54, gh = 96, cs = 20, sm = document.createElement('canvas'); sm.width = gw; sm.height = gh;
  const g = sm.getContext('2d'); g.drawImage(ctx.canvas, 0, 0, gw, gh);
  const d = g.getImageData(0, 0, gw, gh).data;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const refs = [P.wall, P.wallDeep, P.wallLight, mix(P.wall, P.wallDeep, 0.5), shade(P.wall, 0.12), shade(P.wall, -0.12), shade(P.wallDeep, -0.12), shade(P.wallLight, 0.1)].map(hex);
  const grid = new Float32Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const k = (y * gw + x) * 4, yy = y * cs + cs / 2;
    let m = 1e9; for (const r of refs) m = Math.min(m, Math.abs(d[k] - r[0]) + Math.abs(d[k + 1] - r[1]) + Math.abs(d[k + 2] - r[2]));
    grid[y * gw + x] = m < 42 ? 0 : 1;
    if (yy > 1395 && yy < 1550) grid[y * gw + x] = 1;          // the caption band
    if (chapter && yy < 270 && Math.abs(x * cs - 540) < 470) grid[y * gw + x] = 1;   // the chapter note
  }
  return (x0, y0, x1, y1) => {
    let n = 0, b = 0;
    for (let y = Math.max(0, Math.floor(y0 / cs)); y <= Math.min(gh - 1, Math.floor(y1 / cs)); y++)
      for (let x = Math.max(0, Math.floor(x0 / cs)); x <= Math.min(gw - 1, Math.floor(x1 / cs)); x++) { n++; b += grid[y * gw + x]; }
    return n ? b / n : 0;
  };
}

export function buildFromSpec(spec, script = {}) {
  const shots = [], cues = [], chapters = [];
  HOLD.frames = +spec.hand_hold || 0;   // 2026-11-26: optional stop-motion build for symbols (6 lively / 9 calm)
  const k3 = (spec.kit || 0) >= 3, list = spec.shots || [];
  const ats = list.map((sh, j) => (j === 0 ? 0 : L(sh.lines[0]) - (sh.lead ?? 0.3)));
  const director = k3 ? makeDirector(spec, script) : null;
  const nLines = T.lines.length;
  let prevPlan = null;   // ONE-TAKE: the push-through leaves the last shot where its subject ended
  const warm = spec.warm_turn || null;
  (spec.shots || []).forEach((shot, i) => {
    const tpl = SCENES[shot.scene];
    if (!tpl) throw new Error(`shot ${i + 1}: unknown scene "${shot.scene}"`);
    const lines = shot.lines;
    const at = ats[i];
    const S = makeState(spec, shot, tpl);
    const focus = tpl.focus(S);
    const camName = shot.camera || (i === 0 ? 'pull_out' : i === spec.shots.length - 1 ? 'settle' : 'push_in');
    if (!CAMERAS[camName]) throw new Error(`shot ${i + 1}: unknown camera "${camName}"`);
    const prev = spec.shots[i - 1];
    let trName = i === 0 ? null : (shot.transition || (prev && prev.scene === shot.scene ? 'cut' : 'leaves'));
    const basePal = shot.palette || tpl.palette || spec.palette || 'red';
    const eyePt = tpl.eye ? tpl.eye(S) : [focus[0] + 60, focus[1] - 160];
    let camera = keyframeCamera(CAMERAS[camName](focus, eyePt)), plan = null;
    const end = i < list.length - 1 ? ats[i + 1] : T.dur;
    S.at = at; S.end = end;   // 2026-12-19: shot times for scenes that run by themselves (growth.js star)
    // symbols: felt metaphor props that build on a word (symbols.js); they find their person live, so body beats carry them
    const tagS = `shot ${i + 1}`;
    const syms = planSymbols(shot, (w, nth) => wordTime(w, lines, nth), (slot) => !!castOf(spec, shot, slot), tpl.points ? tpl.points(S) : {}, tagS);
    const pts = k3 || syms.length ? probe(tpl, S, basePal, [end - 0.05, at + 0.05]) : {};
    const still = {};   // fallback anchors (frame coordinates without a camera) for symbols, from the probe
    for (const [who, p] of Object.entries(pts)) still[who] = { x: p.face[0], y: p.face[1], cx: p.chest[0], cy: p.chest[1], h: p.h, f: p.f };
    const liveSyms = syms.some((y) => y.anchor.slot);
    if (syms.length) {   // find empty wall for every symbol before the shot plays (symbols.js arrangeSymbols)
      const tt = Math.min(end - 0.1, Math.max(at + 0.2, syms[0].t0 + 0.5));
      arrangeSymbols(syms, busyMap(tpl, S, basePal, tt, !!shot.chapter && !!spec.chapter_tags), (who) => still[who] || null);
    }
    if (shot.chapter) {
      const last = chapters[chapters.length - 1];
      if (last && last.text === shot.chapter && Math.abs(last.e - at) < 0.01) last.e = end; else chapters.push({ s: at, e: end, text: String(shot.chapter) });
    }
    if (k3) {   // the director decides camera and transition from role / move / at / from
      const beatsT = (shot.beats || []).map((b) => ({ t: wordTime(b.on, lines, b.nth || 1) + (b.delay || 0) - at, key: !!b.key, scope: EFFECTS[b.do].scope, who: b.who || 'me', keys: EFFECTS[b.do].set.map((x) => x[0]) }));
      const symT = syms.map((y) => ({ t: y.t0 - at, at: y.at, person: !!y.anchor.slot, wide: !!y.def.wide || y.place === 'list' }));
      const pathT = (shot.path || []).map((q) => ({ ...q, t: q.on ? wordTime(q.on, lines, q.nth || 1) - at + (q.after ?? 0.1) : 0 }));
      plan = director.shot(i, { shot, tpl, S, pts, focus, d: end - at, beats: beatsT, path: pathT, symbols: symT, prev, legacyCam: shot.camera && !shot.move ? camera : null });
      camera = plan.camera; trName = plan.transition;
      if (tpl.camera) { camera = tpl.camera(S, end - at); plan.note += ' · fixed camera'; }   // 2026-12-19: a scene with its own fixed camera (growth.js star)
      var kicks = spec.direction === 'take' ? beatsT.filter((b) => b.key).map((b) => b.t + 0.05) : [];
    }
    shots.push({
      id: `S${i + 1}`, at, world: tpl.world || null, kicks: (k3 && kicks) || [], capY: shot.capY ?? tpl.capY, v3: k3, note: `${shot.scene} · ${(shot.beats || []).map((b) => `${b.do}@${b.on}`).join(' ')}${plan ? '   [' + plan.note + ']' : ''}`,
      camera,
      transitionIn: trName && trName !== 'cut' ? { type: trName, from: plan ? plan.dir : null, cx: focus[0], cy: focus[1],
        p0: prevPlan ? prevPlan.pin1 : null, p1: plan ? plan.pin0 : null,
        dur: { soft: 0.5, iris: 0.7, sheet: 0.65, whip: 0.38, through: 0.62, travel: 0.85, dissolve: 0.2 }[trName] ?? 0.8 } : null,
      draw: (lt, d, t) => {
        let pal = PALETTES[basePal] ? basePal : 'red';
        if (warm) {
          const a = L(warm.from_line), b = Le(Math.min(nLines - 1, warm.from_line + (warm.over_lines || 2) - 1));
          const k = eio(clamp((t - a) / Math.max(0.5, b - a)));
          if (k > 0) pal = warm.mode === 'flood' ? lerpPalette(pal, warm.to || 'red', k) : warmTurn(pal, warm.to || 'red', k, warm.env ?? 0.75);   // 2026-11-26: accent warm turn by default
        }
        setPalette(pal);
        S.t = t;
        if (!syms.length) { tpl.draw(t, S); return; }
        // find where each person is on screen right now (camera and body beats move them); symbols are drawn on the screen
        const M0 = ctx.getTransform(), found = {};
        const proj = (q) => { const r = M0.transformPoint(new DOMPoint(q[0], q[1])); return [r.x, r.y]; }, zs = Math.hypot(M0.a, M0.b) || 1;
        if (liveSyms) QA.probe = [];
        try { tpl.draw(t, S); } finally {
          if (liveSyms) { for (const p of QA.probe || []) found[p.who] = { x: p.face[0], y: p.face[1], cx: p.chest[0], cy: p.chest[1], h: p.h, f: p.f }; QA.probe = null; }
        }
        const anchorOf = (who) => found[who] || (still[who] && (() => { const s0 = still[who], [x, y] = proj([s0.x, s0.y]), [cx, cy] = proj([s0.cx, s0.cy]); return { x, y, cx, cy, h: s0.h * zs, f: s0.f }; })()) || null;
        const was = CAM.on; CAM.on = false; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        try { drawSymbols(syms, t, anchorOf, proj); } finally { ctx.restore(); CAM.on = was; }
      }
    });
    prevPlan = plan;
    for (const y of syms) y.ev.forEach((e, j) => {
      if (e.sound === false) return;
      const c = j === 0 ? y.def.cue : e.cross || e.cut ? ['snip', 0.45] : e.gone ? ['rustle', 0.4] : e.tick || e.mend ? ['chime', 0.4] : ['tap', 0.4];
      cues.push({ t: +Math.max(0, e.t + 0.12).toFixed(3), type: c[0], gain: c[1] });
    });
    if (tpl.cues) cues.push(...tpl.cues(S, at, end));   // 2026-12-19: cues of a scene that runs by itself (growth.js star)
    if (trName && TRANSITION_CUE[trName]) cues.push({ t: +Math.max(0, at).toFixed(3), type: TRANSITION_CUE[trName][0], gain: TRANSITION_CUE[trName][1] });
    for (const b of shot.beats || []) {
      if (b.sound === false) continue;
      const c = typeof b.sound === 'string' ? [b.sound, 0.5] : CUE_FOR[b.do];
      if (c) cues.push({ t: +wordTime(b.on, lines, b.nth || 1).toFixed(3), type: c[0], gain: c[1] });
    }
  });
  return { shots, cues, chapters };
}

/** Machine-readable catalog for agents and linters. */
export function catalog() {
  return {
    scenes: Object.fromEntries(Object.entries(SCENES).map(([k, s]) => [k, { desc: s.desc, slots: s.slots, options: s.options || {}, scene_beats: s.beats, palette: s.palette || null }])),
    actor_beats: Object.fromEntries(Object.entries(EFFECTS).filter(([, e]) => e.scope === 'actor').map(([k, e]) => [k, e.doc])),
    scene_beats: Object.fromEntries(Object.entries(EFFECTS).filter(([, e]) => e.scope === 'scene').map(([k, e]) => [k, e.doc])),
    scene_points: Object.fromEntries(Object.entries(SCENES).map(([k, s]) => [k, s.points ? Object.keys(s.points({ look: () => ({}), opt: (n, d) => d, v: (w, n, d = 0) => d, has: () => true })) : []])),
    symbols: Object.fromEntries(Object.entries(SYMBOLS).map(([k, v]) => [k, { doc: v.doc, place: v.place, updates: v.updates }])), symbol_areas: Object.keys(AREAS), symbol_places: PLACES,
    area_scenes: [...AREA], moves: MOVES, roles: ROLES, role_moves: ROLE_MOVES, series: SERIES, sheet_from: SHEET_FROM,
    cameras: Object.keys(CAMERAS), transitions: TRANSITIONS,
    presets: Object.keys(PRESETS), moods: Object.keys(MOOD), palettes: Object.keys(PALETTES)
  };
}
