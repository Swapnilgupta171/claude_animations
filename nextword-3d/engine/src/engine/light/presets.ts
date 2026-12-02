// NW3D LIGHT LAYER (2/2): presets + the per-video light plan.
// Every preset has a CALM and a DREAD version; the story's darkness curve (0..1) slides between them, so each video
// gets its own lighting arc without new code. The key light (moon / sun) is placed RELATIVE TO EACH TAKE'S FIRST CAMERA
// and frozen for the take: az 0 = straight ahead of the camera (backlight / silhouette), 90 = screen right, 180 = behind.
import * as THREE from 'three';
import {TAKE_SPANS, camAtTake} from '../camera/camera';
import type {LookState} from './shade';

type C3 = [number, number, number];
export type Mood = {
  shade: C3;            // linear multiplier of albedo where the key does not reach (violet at night)
  skyK: number;         // down-facing share of the shade (1 = flat)
  keyCol: string; keyI: number;
  fog: string; fogNear: number; fogFar: number;
  people: {tint: string; floor: number; local: number; face: number};
  entity: {tint: string; floor: number; local: number; face: number};
  worldLocal: number;   // how strongly headlights / dash / red pools show on the world
};
export type Preset = {calm: Mood; dread: Mood};

const night = (o: Partial<Mood> = {}): Mood => ({shade: [0.05, 0.042, 0.1], skyK: 0.7, keyCol: '#b8bad6', keyI: 3.4, fog: '#1a1a36', fogNear: 30, fogFar: 170,
  people: {tint: '#c6c0f2', floor: 0.82, local: 0.55, face: 0.45}, entity: {tint: '#b4b9cc', floor: 0.5, local: 0.35, face: 1}, worldLocal: 1, ...o});
export const PRESETS: Record<string, Preset> = {
  /** open road, moon as key */
  'night-moon': {calm: night(), dread: night({shade: [0.026, 0.017, 0.068], keyCol: '#8088cc', keyI: 1.7, fog: '#0c0a1e', fogNear: 16, fogFar: 95,
    people: {tint: '#9f97d6', floor: 0.66, local: 0.6, face: 0.55}, entity: {tint: '#9ea2bb', floor: 0.38, local: 0.3, face: 1}})},
  /** footage through the dash cam: closer fog, a touch greener shade (cheap sensor) */
  'night-dashcam': {calm: night({shade: [0.04, 0.05, 0.1], fog: '#141c2a', fogNear: 12, fogFar: 95}),
    dread: night({shade: [0.022, 0.024, 0.06], keyCol: '#7f8cc4', keyI: 1.8, fog: '#080a14', fogNear: 7, fogFar: 55,
      people: {tint: '#9aa0c8', floor: 0.66, local: 0.6, face: 0.55}, entity: {tint: '#a2a8bc', floor: 0.42, local: 0.35, face: 1}})},
  /** inside the cab: dash glow carries the faces, moon on one side */
  'night-cab': {calm: night({people: {tint: '#d6c8ee', floor: 0.84, local: 0.6, face: 0.35}}),
    dread: night({shade: [0.03, 0.02, 0.07], keyCol: '#858cd0', keyI: 2.0, fog: '#0c0a1e', fogNear: 16, fogFar: 95,
      people: {tint: '#aea4dc', floor: 0.7, local: 0.65, face: 0.45}, entity: {tint: '#9ea2bb', floor: 0.38, local: 0.3, face: 1}})},
  /** the false relief: more open, cooler, still night */
  'night-relief': {calm: night({shade: [0.07, 0.07, 0.15], keyI: 4.2}), dread: night({shade: [0.05, 0.045, 0.12], keyI: 3.4})},
  /** the scare: red replaces the shade colour */
  'scare-red': {calm: night({shade: [0.16, 0.005, 0.012], keyCol: '#ff5a66', keyI: 2, fog: '#1a0004', fogNear: 6, fogFar: 40,
    people: {tint: '#ff8a8a', floor: 0.8, local: 0.5, face: 0.6}, entity: {tint: '#ffd0d0', floor: 0.62, local: 0.6, face: 1}}),
    dread: night({shade: [0.16, 0.005, 0.012], keyCol: '#ff5a66', keyI: 2, fog: '#1a0004', fogNear: 6, fogFar: 40,
      people: {tint: '#ff8a8a', floor: 0.8, local: 0.5, face: 0.6}, entity: {tint: '#ffd0d0', floor: 0.62, local: 0.6, face: 1}})},
};

export type TakeLight = {preset: string; az: number; el: number; lift?: number};
export type LightPlan = {base: TakeLight; takes: Record<string, TakeLight>};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpC = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const mixG = (a: Mood['people'], b: Mood['people'], t: number) => ({tint: lerpC(a.tint, b.tint, t), floor: lerp(a.floor, b.floor, t), local: lerp(a.local, b.local, t), face: lerp(a.face, b.face, t)});
export function moodAt(P: Preset, dark: number, lift = 0): Mood {
  const a = P.calm, b = P.dread, t = Math.min(1, Math.max(0, dark));
  const m: Mood = {shade: [0, 1, 2].map((i) => lerp(a.shade[i], b.shade[i], t)) as C3, skyK: lerp(a.skyK, b.skyK, t), keyCol: lerpC(a.keyCol, b.keyCol, t), keyI: lerp(a.keyI, b.keyI, t),
    fog: lerpC(a.fog, b.fog, t), fogNear: lerp(a.fogNear, b.fogNear, t), fogFar: lerp(a.fogFar, b.fogFar, t), people: mixG(a.people, b.people, t), entity: mixG(a.entity, b.entity, t), worldLocal: lerp(a.worldLocal, b.worldLocal, t)};
  if (lift) { m.shade = m.shade.map((x) => x * (1 + lift)) as C3; m.keyI *= 1 + lift * 0.6; m.people.floor = Math.min(0.9, m.people.floor * (1 + lift * 0.3)); }
  return m;
}
export const lookOf = (m: Mood): LookState => ({shade: m.shade, skyK: m.skyK, worldLocal: m.worldLocal, people: m.people, entity: m.entity});

/** the key direction (unit, world, pointing TO the light) for a take: relative to the take's first camera, frozen */
const KEYDIR = new Map<string, THREE.Vector3>();
export function keyDir(take: string, az: number, el: number): THREE.Vector3 {
  const k = `${take}:${az}:${el}`, hit = KEYDIR.get(k); if (hit) return hit;
  const i = TAKE_SPANS.findIndex((s) => s.name === take);
  let fx = 0, fz = 1;
  if (i >= 0) { const c = camAtTake(TAKE_SPANS[i].t0 + 0.02, i); fx = c.l.x - c.p.x; fz = c.l.z - c.p.z; const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n; }
  const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
  const rx = -fz, rz = fx;                                     // screen right on the ground plane
  const hx = fx * Math.cos(a) + rx * Math.sin(a), hz = fz * Math.cos(a) + rz * Math.sin(a);
  const d = new THREE.Vector3(hx * Math.cos(e), Math.sin(e), hz * Math.cos(e)).normalize(); KEYDIR.set(k, d); return d;
}
