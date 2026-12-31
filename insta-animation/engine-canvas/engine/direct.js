// THE DIRECTOR (kit 3). scenes.json says what each shot is DOING (role) and optionally how the camera behaves (move).
// This file turns that into real framings, so no model ever writes a camera number:
//   1. anchors   where each cast slot's face / chest / eye is (probed from the template by spec.js) + named scene points
//   2. size      wide / mid / close / detail, computed from the real face size, always different from the last shot
//   3. carry     a shot starts with its subject near the screen position where the last subject ended (no eye jump)
//   4. move      framings over time; some moves fire on the key beat's word (punch, follow)
//   5. variety   never the same move twice in a row, least-used first, biased by the series, seeded by the title
//   6. transition  cut inside a scene; iris into windows; a paper `sheet` from a side that fits the role; leaves rarely
// A framing = { x, y: a point in the picture · zoom · sx, sy: where that point sits on screen (0..1) · rot }.
// To add a move: add it to MOVES (doc) + MOVE (builder) + ROLE_MOVES, then run node tools/catalog.mjs.
import { clamp, lerp, eo, eio, W, H } from './core/lib.js';
import { SERIES } from './series.js';

export const ROLES = {
  hook: 'the opening question or statement the viewer recognises',
  feel: 'what it feels like from the inside',
  cost: 'the hidden cost, the pain',
  fact: 'the psychology fact or reframe',
  help: 'what helps, the turn',
  warm: 'the warm ending'
};
export const MOVES = {
  lean:     'the camera slowly leans closer (attention, intimacy)',
  withdraw: 'the camera slowly backs away and the subject sinks a little (loneliness, distance, cost)',
  arrive:   'starts beside the subject, travels to them and settles (entering a place, meeting someone)',
  follow:   'holds on "from", then travels to "at" on the key word (cause to effect: their feeling to my chest)',
  punch:    'a quick step closer on the key word, then holds (the sting, the fact)',
  sink:     'the camera sinks from above the subject down to the heart (weight, heaviness)',
  lift:     'the camera rises from the heart up past the face (relief, hope)',
  drift:    'a slow sideways slide past the subject, layers sliding at different speeds (time passing, observing)',
  rest:     'almost still, only breathing (reading windows, a quiet landing)',
  open:     'starts close and opens out to the whole scene, then rests (always the last shot)',
  reveal:   'starts on a very close detail and pulls back to show the scene (hooks)',
  tilt:     'a tilted frame that rights itself (unease, inner conflict)',
  snap:     'opens on an extreme close-up (the eye), then snaps back with a small overshoot on the key word (scroll-stopping hooks)',
  swing:    'the angle changes: the frame tilts and travels across, as if the camera walks around them (feelings shifting, a second look)',
  watch:    'the camera goes to whatever changes: it travels to each beat\'s person or to the whole scene just before the word (needs 2+ beats on different things; the director uses it by itself when it fits)'
};
/** Moves the director may pick for each role when a shot has no "move". */
export const ROLE_MOVES = {
  hook: ['reveal', 'arrive', 'drift', 'sink'],
  feel: ['lean', 'drift', 'follow', 'sink'],
  cost: ['withdraw', 'sink', 'tilt', 'punch'],
  fact: ['punch', 'rest', 'follow', 'lean'],
  help: ['lift', 'arrive', 'follow', 'lean'],
  warm: ['lift', 'lean', 'rest', 'drift']
};
/** Scenes whose subject is the whole picture, not one face (the camera frames the scene's focus unless "at" is given). */
export const AREA = new Set(['inner_window', 'details', 'lineup', 'pinboard', 'scales', 'split', 'peel', 'lens', 'road', 'wide', 'umbrella', 'shadow', 'unfold']);
const WINDOWS = new Set(['inner_window', 'details', 'lens']);
const CX = W / 2, CY = H / 2;
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const soft = (u) => lerp(clamp(u), eio(u), 0.5);
const k = (t, f, ease) => ({ t, f, ease });
/** ONE-TAKE (lab): an ease whose speed peaks at 40 % of the move and settles slowly, like a hand-held operator. */
export const e40 = (u) => eio(Math.pow(clamp(u), 0.757));
/** 2026-11-26 (timing & spacing: each segment gets its own ease, FUNDAMENTALS.md Part 4). A path stop may say "ease";
 *  otherwise the shot's role picks one. snap = favour-spaced, arrives fast and lands (hooks); soft = sine in/out (weight, cost);
 *  settle = leaves quickly and takes a long time to come to rest (the warm ending); e40 = the human operator (default). */
export const STOP_EASES = {
  e40,
  snap: (u) => 1 - Math.pow(1 - clamp(u), 4),
  soft: (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u)),
  settle: (u) => eio(Math.pow(clamp(u), 0.62))
};
const ROLE_EASE = { hook: 'snap', cost: 'soft', warm: 'settle' };
/** ONE-TAKE: moves per role. No 'rest' (the camera is never parked); push-ins that land on the word come first. */
const TAKE_ROLE_MOVES = {
  hook: ['snap', 'reveal', 'arrive'],
  feel: ['watch', 'follow', 'lean', 'drift'],
  cost: ['withdraw', 'sink', 'punch'],
  fact: ['punch', 'follow', 'lean'],
  help: ['lift', 'arrive', 'follow'],
  warm: ['lift', 'lean']
};
const zoomBy = (f, m) => ({ ...f, zoom: clamp(f.zoom * m, 1.04, 2.4) });
const pointOf = (a) => a.face || a.p;
/** Beat values drawn ABOVE or AROUND a person (clouds, the boundary ring, popping in): the camera must not be too close to see them. */
const HIGH = new Set(['cloud', 'rain', 'stack', 'away', 'clight', 'halo', 'in']);
/** One anchor that holds several people: the camera may only come as close as still fits them all. */
function group(list) {
  const xs = list.map((a) => a.face[0]), ys = list.map((a) => a.face[1]), h = Math.max(...list.map((a) => a.h));
  const fit = clamp(Math.min(W * 0.8 / (Math.max(...xs) - Math.min(...xs) + 1.5 * h), H * 0.5 / (Math.max(...ys) - Math.min(...ys) + 2.2 * h)), 1.05, 1.6);
  return { p: [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2 + 0.4 * h], zooms: { mid: Math.min(fit, 1.14), close: fit, detail: fit }, wideOnly: true };
}

/** A framing of anchor `a` at a named size. `focus` is the scene's focus point (used for wide). */
export function frame(a, size, focus) {
  if (size === 'wide') return { x: focus[0], y: focus[1], zoom: 1.05, sx: lerp(focus[0] / W, 0.5, 0.5), sy: lerp(focus[1] / H, 0.5, 0.5), rot: 0 };
  if (a.h) {   // a person: sizes follow the real face height, so "close" looks the same in every scene
    const f = a.f || 1;
    if (size === 'mid') return { x: a.face[0], y: a.face[1] + 0.45 * a.h, zoom: clamp(250 / a.h, 1.1, 1.45), sx: 0.5 - 0.05 * f, sy: 0.43, rot: 0 };
    if (size === 'close') return { x: a.face[0], y: a.face[1], zoom: clamp(400 / a.h, 1.28, 1.9), sx: 0.5 - 0.07 * f, sy: 0.37, rot: 0 };
    return { x: a.eye[0], y: a.eye[1], zoom: clamp(520 / a.h, 1.6, 2.3), sx: 0.5 - 0.03 * f, sy: 0.38, rot: 0 };
  }
  const z = a.zooms || (a.pt ? { mid: 1.3, close: 1.7, detail: 2.1 } : { mid: 1.12, close: 1.22, detail: 1.45 });
  const tight = a.pt || a.zooms;
  return { x: a.p[0], y: a.p[1], zoom: z[size], sx: tight ? 0.5 : lerp(a.p[0] / W, 0.5, 0.6), sy: tight ? 0.43 : lerp(a.p[1] / H, 0.44, 0.6), rot: 0 };
}
/** Framing → camera { panX, panY, zoom, rot }. The pan is limited so the frame can never show past the picture's edge. */
export function toCam(f, ww = W) {
  const Z = Math.max(1, f.zoom), room = f.rot ? 0.35 : 1;
  const mx = CX * (1 - 1 / Z) * room, my = CY * (1 - 1 / Z) * room;
  return { panX: clamp(f.x - CX - (f.sx * W - CX) / Z, -mx, mx + (ww - W)), panY: clamp(f.y - CY - (f.sy * H - CY) / Z, -my, my), zoom: Z, rot: f.rot || 0 };
}
const mixF = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), sx: lerp(a.sx, b.sx, u), sy: lerp(a.sy, b.sy, u), rot: lerp(a.rot || 0, b.rot || 0, u), zoom: a.zoom * Math.pow(b.zoom / a.zoom, u) });
function camOf(kfs, take, ww = W, ease0 = null) {
  return (lt) => {
    let i = 0; while (i < kfs.length - 2 && kfs[i + 1].t <= lt) i++;
    const a = kfs[i], b = kfs[i + 1], u = clamp((lt - a.t) / Math.max(1e-3, b.t - a.t));
    const f = mixF(a.f, b.f, (b.ease || ease0 || (take ? e40 : eio))(u));
    if (take) f.zoom = f.zoom * (1 + 0.014 * lt);   // the creep: even a 'hold' keeps sliding in (never frozen)
    return toCam(f, ww);
  };
}

// Move builders. c = { sub, from, d (shot seconds), tk (seconds of the key beat), dir (±1), F(anchor, size), pick([sizes]) }
const MOVE = {
  lean: (c) => { const A = c.F(c.sub, c.pick(['mid', 'wide', 'close'])); return [k(0, A), k(c.d, zoomBy(A, 1.15))]; },
  withdraw: (c) => { const A = c.F(c.sub, c.pick(['close', 'mid'])); return [k(0, A), k(c.d, { ...zoomBy(A, 1 / 1.2), sy: A.sy + 0.03 })]; },
  arrive: (c) => {
    const B = c.F(c.sub, 'mid'), p = pointOf(c.sub), A = { x: p[0] - 280 * c.side, y: p[1] - 130, zoom: 1.24, sx: 0.5, sy: 0.45, rot: 0 };
    return [k(0, A), k(Math.min(c.d * 0.6, 1.8), B, eo), k(c.d, zoomBy(B, 1.05))];
  },
  follow: (c) => {
    const size = c.pick(['close', 'mid']);
    const A = c.F(c.from || c.sub, size);
    const B = c.from ? c.F(c.sub, size) : { x: c.sub.chest[0], y: c.sub.chest[1], zoom: clamp(A.zoom * 1.12, 1.3, 2.2), sx: 0.5, sy: 0.42, rot: 0 };
    const t0 = clamp(c.tk - 0.3, 0.35, Math.max(0.4, c.d - 1.2)), t1 = Math.min(c.d - 0.15, t0 + 0.85);
    return [k(0, A), k(t0, zoomBy(A, 1.03)), k(t1, B), k(c.d, zoomBy(B, 1.04))];
  },
  punch: (c) => {
    const A = c.F(c.sub, c.pick(['mid', 'wide'])), B = zoomBy(A, 1.22), t0 = clamp(c.tk - 0.12, 0.3, Math.max(0.35, c.d - 0.7));
    return [k(0, A), k(t0, zoomBy(A, 1.03)), k(t0 + 0.32, B, eo), k(Math.max(c.d, t0 + 0.4), zoomBy(B, 1.03))];
  },
  sink: (c) => { const A = c.F(c.sub, c.pick(['mid', 'close'])), z = c.whole ? 1.2 : Math.max(A.zoom, 1.28), m = c.whole ? 0.6 : 1; return [k(0, { ...A, zoom: z, y: A.y - 190 * m }), k(c.d, { ...A, zoom: z * 1.04, y: A.y + 40 * m })]; },
  lift: (c) => { const A = c.F(c.sub, c.pick(['mid', 'close'])), z = c.whole ? 1.2 : Math.max(A.zoom, 1.28), m = c.whole ? 0.6 : 1; return [k(0, { ...A, zoom: z * 1.05, y: A.y + 170 * m }), k(c.d, { ...A, zoom: z, y: A.y - 50 * m })]; },
  drift: (c) => {
    const A = c.F(c.sub, c.pick(['mid', 'close'])), z = Math.max(A.zoom, 1.34);
    return [k(0, { ...A, zoom: z, sx: 0.5, x: A.x - 120 * c.dir }), k(c.d, { ...A, zoom: z, sx: 0.5, x: A.x + 120 * c.dir }, soft)];
  },
  rest: (c) => { const A = c.F(c.sub, c.pick(['mid', 'wide'])); return [k(0, A), k(c.d, zoomBy(A, 1.04))]; },
  open: (c) => { const A = c.F(c.sub, c.pick(['close', 'mid'])), B = c.F(c.sub, 'wide'); return [k(0, A), k(c.d * 0.7, B), k(c.d, B)]; },
  reveal: (c) => {
    const A = c.F(c.sub, 'detail'), B = c.F(c.sub, 'mid');
    return [k(0, A), k(Math.min(0.5, c.d * 0.15), zoomBy(A, 0.97)), k(clamp(c.d * 0.55, 1.0, 2.6), B), k(Math.max(c.d, 2.7), zoomBy(B, 0.96))];
  },
  snap: (c) => {
    const eye = c.sub.h ? c.sub : c.me && c.me.h ? c.me : null;   // with two people, start on HER eye and pull back to show both
    const A = eye ? { ...c.F(eye, 'detail'), rot: 0.045 * c.dir } : { ...zoomBy(c.F(c.sub, 'mid'), 1.6), rot: 0.045 * c.dir }, B = c.F(c.sub, c.sub.h ? 'mid' : c.sub.zooms ? 'mid' : 'wide'), t0 = clamp(c.tk - 0.1, 0.35, Math.max(0.4, c.d - 0.8));
    const over = { ...zoomBy(B, 0.93), rot: -0.012 * c.dir };
    return [k(0, A), k(t0, zoomBy(A, 1.05)), k(t0 + 0.26, over, eo), k(t0 + 0.6, B), k(Math.max(c.d, t0 + 0.7), zoomBy(B, 1.05))];
  },
  swing: (c) => {
    const A = c.F(c.sub, c.pick(['mid', 'close'])), z = c.whole ? 1.18 : Math.max(A.zoom, 1.3);
    return [k(0, { ...A, zoom: z, sx: 0.5, x: A.x - 150 * c.dir, rot: -0.06 * c.dir }), k(c.d, { ...A, zoom: z * 1.06, sx: 0.5, x: A.x + 70 * c.dir, rot: 0.03 * c.dir }, soft)];
  },
  tilt: (c) => { const A = c.F(c.sub, c.pick(['mid', 'close'])), z = c.whole ? 1.2 : Math.max(A.zoom, 1.22); return [k(0, { ...A, zoom: z, rot: -0.035 * c.dir }), k(c.d, { ...A, zoom: z * 1.05, rot: 0.01 * c.dir })]; }
};
MOVE.watch = (c) => {
  const T = c.targets, out = [k(0, c.F(T[0].a, T[0].size))];
  for (let j = 1; j < T.length; j++) {
    const prev = out[out.length - 1], t0 = Math.max(prev.t + 0.5, T[j].t - 0.8);
    out.push(k(t0, zoomBy(prev.f, 1.03)), k(t0 + 0.7, c.F(T[j].a, T[j].size)));
  }
  const last = out[out.length - 1];
  out.push(k(Math.max(c.d, last.t + 0.3), zoomBy(last.f, 1.04)));
  return out;
};
/** WORLD: the camera visits each stop of shot.path, arriving on its word (speed peaks at 40 %), creeping gently between. */
MOVE.path = (c) => {
  const Q = c.path, F = (q) => {
    const a = c.need(q.at), p = pointOf(a);
    let f = q.size === 'wide' ? { x: p[0], y: q.y ?? 960, zoom: 1.0, sx: 0.5, sy: 0.5, rot: 0 } : c.F(a, q.size || 'mid');
    if (q.zoom) f = { ...f, zoom: q.zoom };
    return f;
  };
  const out = [k(0, F(Q[0]))];
  for (let j = 1; j < Q.length; j++) {
    const prev = out[out.length - 1], B = F(Q[j]);
    const dist = Math.abs(B.x - prev.f.x) + Math.abs(B.y - prev.f.y) + 500 * Math.abs(Math.log(B.zoom / prev.f.zoom));
    const en = Q[j].ease || ROLE_EASE[c.role] || 'e40', ease = STOP_EASES[en] || e40;
    const dur = Q[j].dur ?? clamp(0.75 + dist / 1500, 0.9, 1.7) * (en === 'settle' ? 1.3 : en === 'snap' ? 0.8 : 1);
    const t1 = Math.max(prev.t + 0.5, Q[j].t), t0 = Math.max(prev.t + 0.3, t1 - dur);
    out.push(k(t0, zoomBy(prev.f, 1 + 0.015 * (t0 - prev.t))));
    out.push(k(t1, B, ease));
  }
  const last = out[out.length - 1];
  out.push(k(Math.max(c.d, last.t + 0.3), zoomBy(last.f, 1 + 0.015 * Math.max(0.3, c.d - last.t)), (u) => u));
  return out;
};
const NO_CARRY = new Set(['path', 'arrive', 'drift', 'reveal', 'watch', 'snap', 'swing']);   // these start somewhere else on purpose
const NEEDS_TIME = new Set(['arrive', 'follow', 'reveal', 'snap']);
const NOT_WHOLE = new Set(['drift', 'arrive', 'follow']);   // moves that travel too far when the whole scene must stay in view

/** One director per video. Call .shot() for every shot, in order. */
export function makeDirector(spec, script = {}) {
  const seed = hash(script.title || 'felt'), series = SERIES[script.series] || null, n = (spec.shots || []).length;
  // look "kinetic" (scenes.json): a snap-out hook, swinging angles and whip transitions instead of the calm paper language
  const kinetic = spec.look === 'kinetic';
  const take = spec.direction === 'take', world = spec.direction === 'world';   // ONE-TAKE lab mode (insta-animation/PLAN.md)
  const st = { prevMove: null, counts: {}, leaves: 0, prevTr: null, flip: seed % 2 ? 1 : -1, carry: null, prevDx: 0, prevRole: null, endF: null, thr: 0 };
  return {
    /** info = { shot, tpl, S, pts (probed person anchors), focus, d, beats: [{t, key}], prev (previous shot spec), legacyCam } */
    shot(i, info) {
      const { shot, tpl, S, pts, focus, d, prev } = info;
      const tag = `shot ${i + 1}`;
      const anchors = { ...pts, scene: { p: focus } };
      for (const [name, p] of Object.entries(tpl.points ? tpl.points(S) : {})) anchors[name] = { p, pt: true };
      const need = (name) => { if (!anchors[name]) throw new Error(`${tag}: "${name}" is not a cast slot or point of scene "${shot.scene}". Use one of: ${Object.keys(anchors).join(', ')}`); return anchors[name]; };
      const same = !!prev && prev.scene === shot.scene;
      // Keep the action in view. A beat that changes the scene itself (a door, a thread, a card) needs the whole scene;
      // a beat on another person needs both people; clouds and rings need room above the head.
      const B = info.beats, base = !AREA.has(shot.scene) && (anchors.me || anchors.other);
      const baseName = base === anchors.me ? 'me' : 'other';
      const sceneBeat = B.some((b) => b.scope === 'scene') && shot.scene !== 'portrait';
      // symbols (symbols.js) sit around a person or in an area: keep them in the frame, and keep the camera calm while they build
      const SY = info.symbols || [];
      const syPeople = SY.filter((y) => y.person && anchors[y.at] && anchors[y.at].h).map((y) => y.at);
      const syWide = SY.some((y) => !y.person || y.wide);
      const others = [...new Set(B.filter((b) => b.scope === 'actor' && b.who !== baseName && anchors[b.who] && anchors[b.who].h).map((b) => b.who).concat(syPeople.filter((w) => w !== baseName)))];
      const roomy = B.some((b) => b.scope === 'actor' && b.keys.some((x) => HIGH.has(x))) || syPeople.length > 0;
      let sub;
      if (shot.at) sub = need(shot.at);
      else if (!base || sceneBeat || syWide) sub = anchors.scene;
      else if (others.length) sub = group([base, ...others.map((w) => anchors[w])]);
      else sub = base;
      const whole = !sub.h && !sub.pt;   // framing an area or a group, not one face
      const from = shot.from ? need(shot.from) : (!whole && sub === anchors.me && anchors.other && !shot.at ? anchors.other : null);
      const role = ROLES[shot.role] ? shot.role : (i === 0 ? 'hook' : i === n - 1 ? 'warm' : 'feel');

      // what the camera would visit if it followed the beats (the `watch` move)
      const targets = [];
      for (const b of B.slice().sort((x, y) => x.t - y.t)) {
        // in area scenes (windows, boards, scales) the people are small parts of the picture: watch the whole picture, not them
        const person = b.scope === 'actor' && !AREA.has(shot.scene) && anchors[b.who] && anchors[b.who].h ? anchors[b.who] : null;
        const a = person || anchors.scene, size = person ? (b.keys.some((x) => HIGH.has(x)) ? 'mid' : 'close') : 'mid';
        if (!targets.length || targets[targets.length - 1].a !== a) targets.push({ a, size, t: b.t });
      }
      const canWatch = targets.length >= 2 && d >= 3.5 && !shot.at;

      // ── which move ──
      let move = shot.path ? 'path' : shot.move;
      if (move && !MOVE[move]) throw new Error(`${tag}: unknown move "${move}". Use one of: ${Object.keys(MOVES).join(', ')}`);
      const can = (m) => !(m === 'follow' && !from && !sub.h) && !(NEEDS_TIME.has(m) && d < 2.2) && !(m === 'tilt' && i === n - 1)
        && !(whole && NOT_WHOLE.has(m)) && !(m === 'reveal' && (roomy || sub.wideOnly)) && !(m === 'snap' && !sub.h && !(anchors.me && anchors.me.h))
        && !(m === 'rest' && d > 4.5) && !(m === 'swing' && whole) && !(take && m === 'rest');   // a long still shot fails QA ("barely moves"); rest is for short reading moments
      if (!move && !info.legacyCam) {
        if (i === n - 1) move = 'open';
        else if (kinetic && i === 0 && can('snap')) move = 'snap';
        else if (kinetic && !SY.length && i % 3 === 1 && can('swing') && st.prevMove !== 'swing' && !whole) move = 'swing';
        else if (SY.length) {   // a symbol is building: the meaning moves, so the camera stays gentle (REFERENCE-REELS.md)
          const calm = (kinetic ? ['swing', 'lean', 'rest', 'withdraw', 'lift'] : ['lean', 'rest', 'withdraw', 'lift']).filter((m) => m !== st.prevMove && can(m) && (m !== 'withdraw' || role === 'cost') && (m !== 'lift' || role === 'help' || role === 'warm'));
          calm.sort((a, b) => (st.counts[a] || 0) - (st.counts[b] || 0));
          move = calm[0] || 'lean';
        }
        else if (canWatch && st.prevMove !== 'watch') move = 'watch';
        else {
          let cand = (take ? TAKE_ROLE_MOVES : ROLE_MOVES)[role].slice();
          const r = (seed + i) % cand.length; cand = cand.slice(r).concat(cand.slice(0, r));
          const bias = (series ? series.moves : []).filter((m) => cand.includes(m));
          cand = [...bias, ...cand.filter((m) => !bias.includes(m))].filter((m) => m !== st.prevMove && can(m));
          cand.sort((a, b) => (st.counts[a] || 0) - (st.counts[b] || 0));
          move = cand[0] || ['lean', 'punch', 'rest', 'withdraw'].filter((m) => m !== st.prevMove).sort((a, b) => (st.counts[a] || 0) - (st.counts[b] || 0))[0];
        }
      }
      if (move === 'follow' && !can('follow')) move = 'lean';
      if (move === 'watch' && targets.length < 2) move = 'lean';

      // ── the camera ──
      let camera, note, picked = '';
      if (move) {
        const carry = st.carry, F = (a, size) => frame(a, size, focus);
        const c = {
          sub, from, d, F, whole, targets, need, role, path: info.path || [], me: anchors.me, dir: ((seed + i) % 2 ? 1 : -1), side: sub.f || ((seed + i) % 2 ? 1 : -1),
          tk: clamp((info.beats.find((b) => b.key) || info.beats[0] || { t: d * 0.45 }).t, 0.4, Math.max(0.5, d - 0.6)),
          // size contrast: start as far as possible (in size) from where the last shot ended
          pick(opts) {
            if (roomy && sub.h) opts = opts.filter((o) => o !== 'close' && o !== 'detail').concat('mid').slice(0, Math.max(1, opts.length - 1));
            let best = opts[0];
            if (carry) { let bd = -1; for (const o of opts) { const dd = Math.abs(Math.log(F(sub, o).zoom / carry.zoom)); if (dd > bd + 0.02) { bd = dd; best = o; } } }
            picked = best; return best;
          }
        };
        const kfs = MOVE[move](c);
        const cap = move === 'watch' ? 2.4 : whole ? (sub.zooms ? sub.zooms.close * 1.08 : 1.24) : roomy && sub.h ? frame(sub, 'mid', focus).zoom * 1.22 : 2.4;
        kfs.forEach((q, j) => { if (move !== 'path' && q.f.zoom > cap && !(move === 'snap' && j < 2)) q.f = { ...q.f, zoom: cap }; });   // the snap's opening close-up may be closer than the shot's cap
        // carry: begin with the subject near where the last subject ended on screen, then glide to this shot's own composition
        if (carry && !NO_CARRY.has(move) && kfs[0].f.zoom > 1.08) kfs[0].f = { ...kfs[0].f, sx: lerp(kfs[0].f.sx, carry.sx, 0.6), sy: lerp(kfs[0].f.sy, carry.sy, 0.6) };
        // ONE-TAKE: the same place twice in a row is not a cut, the camera simply keeps going from where it was
        if (take && same && st.endF) kfs[0].f = { ...st.endF };
        st.endF = kfs[kfs.length - 1].f;
        camera = camOf(kfs, take, tpl.world ? tpl.world[0] : W, world ? e40 : null);
        const z0 = kfs[0].f.zoom, z1 = kfs[kfs.length - 1].f.zoom;
        note = `${role} · ${move}${picked ? ' from ' + picked : ''} (zoom ${z0.toFixed(2)}→${z1.toFixed(2)})`;
        st.counts[move] = (st.counts[move] || 0) + 1;
      } else {
        const lc = info.legacyCam;   // an old camera preset used inside a kit-3 video
        camera = (lt) => { const o = lc(lt, d), Z = Math.max(1, o.zoom ?? 1); return { panX: ((o.x ?? CX) - CX) * (1 - 1 / Z), panY: ((o.y ?? CY) - CY) * (1 - 1 / Z), zoom: Z, rot: o.rot || 0 }; };
        note = `${role} · camera ${shot.camera}`;
      }
      const c0 = camera(0), c1 = camera(d), p = pointOf(sub);
      st.carry = { zoom: c1.zoom, sx: clamp((CX + c1.zoom * (p[0] - CX - c1.panX)) / W, 0.3, 0.7), sy: clamp((CY + c1.zoom * (p[1] - CY - c1.panY)) / H, 0.3, 0.5) };
      const dx = c1.panX - c0.panX;

      // ── the transition into this shot ──
      let tr = shot.transition || null, dir = shot.transition_from || null;
      if (i === 0) tr = null;
      else if (world && !tr) tr = 'soft';   // WORLD: the only edit is a slow felt dissolve at a place/time change
      else if (take && !tr) {
        // ONE-TAKE transitions: the camera never stops between places.
        //   same place  -> none (keeps rolling)    new chapter (place/time change) -> 'travel' (slides along the paper strip)
        //   otherwise   -> 'through' (pushes into this subject, comes out of the next one); a 4-frame 'dissolve' breaks a run of three
        const newChapter = !!shot.chapter && shot.chapter !== (prev && prev.chapter);
        if (same) tr = 'cut';
        else if (newChapter && st.prevTr !== 'travel') tr = 'travel';
        else if (st.thr >= 2) tr = 'dissolve';
        else tr = 'through';
        st.thr = tr === 'through' ? st.thr + 1 : 0;
      }
      else if (!tr) {
        // 2026-11-26 (one consistent transition signal, FUNDAMENTALS.md Part 7): the paper sheet is THE "next point" edit.
        // leaves and iris are no longer picked by the director (a scenes.json "transition" can still ask for them).
        if (same) tr = 'cut';
        else tr = kinetic && st.prevTr !== 'whip' ? 'whip' : 'sheet';
      }
      if ((tr === 'sheet' || tr === 'whip' || tr === 'travel') && !dir) {
        if (role !== st.prevRole && role === 'cost') dir = 'top';                    // the weight comes down
        else if (role !== st.prevRole && (role === 'help' || role === 'warm')) dir = 'bottom';   // the warm sheet rises
        else if (Math.abs(st.prevDx) > 25) dir = st.prevDx > 0 ? 'right' : 'left';   // keep travelling the way the camera was going
        else { st.flip = -st.flip; dir = st.flip > 0 ? 'right' : 'left'; }
      }
      if (tr === 'leaves') st.leaves++;
      st.prevTr = tr; st.prevMove = move || null; st.prevDx = dx; st.prevRole = role;
      // where the subject sits on screen at the start and end (the push-through aims at these points)
      const scr = (c) => [clamp(CX + c.zoom * (p[0] - CX - c.panX), 80, W - 80), clamp(CY + c.zoom * (p[1] - CY - c.panY), 200, H - 400)];
      return { camera, transition: tr, dir, pin0: scr(c0), pin1: scr(c1), note: note + (tr ? ` · in: ${tr}${dir ? ' from ' + dir : ''}` : '') };
    }
  };
}
