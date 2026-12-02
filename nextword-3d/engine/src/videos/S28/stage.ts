// S28 STAGING: who / what is where, per frame. The truck is fixed at the origin facing +z; the world scrolls (dist).
// All story timing is pinned to spoken words through T(beat, word).
import {TOTAL, shotAt, T, cl, type V3} from '../../engine/core/clock';
import {PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SEAT_X, SEAT_PY, SEAT_Z} from '../../engine/kits/nightroad/world';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
/** keyed track: [time, value] pairs, smooth between keys */
function track(keys: [number, number][], t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, x] = keys[i - 1], [b, y] = keys[i]; return x + (y - x) * sm((t - a) / Math.max(1e-3, b - a)); }
  return keys[keys.length - 1][1];
}

// ---------------- story tracks (real seconds) ----------------
const w = (b: string, word: string, n = 1) => T(b, word, n);
export const TT = {
  running: w('dash', 'running'), dont: w('dash', "don't"), fifty5: w('dash', 'Fifty-five'), keeping: w('dash', 'keeping'),
  asleep: w('cab', 'asleep'), saves: w('cab', 'saves'), hits: w('cab', 'hits'), rule1: w('cab', 'Rule', 1), under: w('cab', 'Under'), doors: w('cab', 'doors'),
  rule2: w('cab', 'Rule', 2), every: w('cab', 'Every'), closer: w('cab', 'closer'), rule3: w('cab', 'Rule', 3), wake: w('cab', 'wake'), which: w('cab', 'which'), door: w('cab', 'door'),
  mirror: w('relief', 'mirror'), road: w('road', 'road'), beeps: w('road', 'beeps'), turn: w('turn', 'turn'), head: w('turn', 'head'), comes: w('turn', 'comes'), gas: w('scare', 'gas'),
  locked: w('clips', 'Locked'), eleven: w('clips', 'Eleven'), one: w('callback', 'one'), would: w('callback', 'Would'),
};
export const SCARE: [number, number] = [TT.gas, TT.gas + 0.52];

/** speedometer (mph) */
export const mph = (t: number) => {
  if (t >= TT.one - 1.0) return 52;                                       // the callback replays the first clip
  return track([[0, 52], [TT.fifty5 - 0.1, 52], [TT.fifty5 + 0.5, 55], [TT.comes, 55], [TT.gas + 0.4, 40], [TT.locked, 40]], t);
};
/** metres driven (visual speed = 0.55 x real so the forest reads instead of strobing) */
const DIST = (() => { const a = new Float64Array(TOTAL + 2); for (let i = 1; i < a.length; i++) a[i] = a[i - 1] + mph(i / 30) * 0.447 * 0.55 / 30; return a; })();
export const distAt = (t: number) => { const i = cl(t * 30, 0, DIST.length - 1.001), k = Math.floor(i); return DIST[k] + (DIST[k + 1] - DIST[k]) * (i - k); };

/** the entity beside the truck: null = not there. [x, z] in truck coordinates */
export function entityAt(t: number): {p: V3; act: 'run' | 'reach'; lf: number; face: boolean} | null {
  if (t < TT.rule1 - 0.4) return {p: [track([[0, -2.35], [TT.keeping, -2.2]], t), 0, track([[0, 7.2], [TT.fifty5, 6.6], [TT.keeping + 0.4, 5.6], [7.38, 5.6], [7.43, -2.2], [TT.saves, -2.2], [TT.rule1 - 0.5, 1.5]], t)], act: 'run', lf: 0, face: false};
  if (t < TT.rule2 + 0.6) return {p: [track([[0, -2.3], [TT.under, -2.1], [TT.doors, -1.55]], t), 0, track([[0, 2.2], [TT.under, 1.8], [TT.doors, 0.5]], t)], act: 'run', lf: 0, face: false};
  if (t < TT.rule3 - 0.2) return {p: [track([[0, -2.45], [TT.closer - 0.3, -2.4], [TT.closer + 0.3, -2.1]], t), 0, track([[0, -4.2], [TT.closer - 0.3, -3.9], [TT.closer + 0.3, -2.95]], t)], act: 'run', lf: 0, face: false};
  if (t < TT.mirror - 0.15) { const reach = t >= TT.which - 0.2; return {p: [-1.48, 0, track([[0, 1.5], [TT.which - 0.6, 0.3]], t)], act: reach ? 'reach' : 'run', lf: Math.round((t - TT.which + 0.2) * 30), face: false}; }
  if (t < TT.turn) return null;                                           // the false relief: it is gone
  if (t < SCARE[1] + 0.6) return {p: [-1.34, 0, 0.42], act: t >= TT.head - 0.1 ? 'reach' : 'run', lf: Math.round((t - TT.head + 0.1) * 30), face: t >= SCARE[0] && t < SCARE[1]};
  return null;
}

export function stage(f: number): Stage {
  const s = shotAt(f), t = f / 30, P: PersonP[] = [];
  const fwd: V3 = [0, 0, 1];
  // driver ("you") - not in the driver-POV beats (the camera IS the driver's eyes)
  if (s.name !== 'turn' && s.name !== 'scare') {
    const worried = t >= TT.rule2 - 0.2, look = t >= TT.closer - 0.4 && t < TT.rule3;
    P.push({who: 'driver', p: [SEAT_X, SEAT_PY, SEAT_Z], act: 'drive', expr: look ? 'surprised' : worried ? 'worried' : 'tired', sit: true, inCar: true, facing: fwd, view: 'auto',
      gaze: look ? [-2, 1.6, -1] : [SEAT_X, 1.6, 30]});
  }
  // the brother ("loved"): asleep against the passenger window; stirs on "wake"
  const stir = t >= TT.wake && t < TT.wake + 1.3;
  P.push({who: 'brother', p: [-SEAT_X, SEAT_PY, SEAT_Z], act: stir ? 'stir' : 'sleep', lf: stir ? Math.round((t - TT.wake) * 30) : 0, expr: 'closed', sit: true, inCar: true, facing: fwd, view: 'auto', look: 0, turn: -0.2});
  // the entity
  const e = entityAt(t);
  if (e) P.push({who: 'entity', p: e.p, act: e.act, lf: e.lf, pace: 1.45, expr: e.face ? 'creep' : 'neutral', noFace: !e.face, facing: e.face ? [1, 0, 0] : fwd, view: 'auto', seed: 7});
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 2.78 + t / 3600, nStoryCars: 0};
}
