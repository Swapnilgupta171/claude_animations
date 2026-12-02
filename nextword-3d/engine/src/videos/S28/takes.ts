// S28 CAMERA (the director's take list, see DIRECTION.md). 8 takes instead of 18 hard cuts:
// one camera travels from subject to subject and lands on the spoken word; dissolves only at a place/time change;
// hard cuts only for the motivated head turn, the scare in, and the scare out.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {TT} from './stage';
import {DASHCAM, PASS_HANDLE} from '../../engine/kits/nightroad/world';

type V3 = [number, number, number];
const DASH_P: V3 = [0, 1.9, 0.44];                                // the dash cam's lens (just behind the glass)
const dash = (l: V3) => ({raw: {p: DASH_P, l}});
const FLANK = {raw: {p: [-1.45, 1.85, 1.8] as V3, l: [-2.3, 1.15, -4.0] as V3}};   // over the passenger mirror, looking back along the truck
const POV = {raw: {p: [0.8, 1.8, -0.45] as V3, l: [-1.0, 1.7, 0.55] as V3}};     // the driver's eyes, toward the passenger window

export const PROPS: Props = {
  road: [[-0.4, 1.2, 25], [3, 2, 1]], truck: [[0, 1.2, -0.2], [1.05, 1.05, 2.9]], cab: [[0, 1.55, 0.1], [1.0, 0.7, 0.8]],
  dashcam: [DASHCAM, 0.1], flank: [[-2.2, 1.1, -3.6], 0.5], mirror: [[-1.16, 1.55, 0.72], 0.15], window: [[-1.0, 1.72, 0.45], 0.3], handle: [PASS_HANDLE, 0.12], door: [[-1.0, 1.2, 0.15], [0.05, 0.5, 0.75]],
};

export const TAKES: Take[] = [
  {name: 'dash', why: 'HOOK: frame 1 already shows it - a pale figure sprinting in the headlight spill; snap-zoom onto it on "running"', keys: [
    K(R.dash, 'prop:road', 'WS', 0, 0, 70, {...dash([-1.5, 1.4, 20]), fov1: 64, ease: 'lin'}),
    K(TT.running, 'entity', 'WS', 0, 0, 40, {...dash([-2.3, 1.5, 7.2]), move: 'dolly', lead: 0.1, dur: 0.45})]},
  {name: 'chase', why: 'HOOK payoff (hard cut on dont slow down): low roadside tracking shot, it runs at the lens, the truck headlights behind it', keys: [
    K(TT.dont, 'entity', 'FS', 0, 0, 46, {raw: {p: [-7.4, 0.75, 9.4], l: [-2.3, 1.3, 6.9]}, fov: 46, fov1: 39, ease: 'lin', occOK: true})]},
  {name: 'dash2', why: 'cut back into the footage on "Fifty-five": the speedo climbs, it keeps up; tighter on "keeping"', keys: [
    K(TT.fifty5, 'entity', 'WS', 0, 0, 56, {...dash([-2.3, 1.45, 7.5]), fov1: 52, ease: 'lin'}),
    K(TT.keeping, 'entity', 'WS', 0, 0, 40, {...dash([-2.2, 1.5, 6.5]), move: 'dolly', lead: 0.15, dur: 0.6, fov1: 37})]},
  {name: 'cab', into: 'dissolve', dis: 6, why: 'one 20 s take: cab -> brother -> through the glass to the dash cam -> out and up to the road -> the door -> down to you -> the flank -> the brother -> the handle', keys: [
    K(R.cab, ['driver', 'brother'], 'MS', 0, 6, 34, {push: 1.04}),
    K(TT.asleep, 'brother', 'MCU', 14, 4, 34, {move: 'arc', lead: 0.25, dur: 0.85, push: 1.05}),
    K(TT.saves, 'prop:dashcam', 'CU', 180, 0, 44, {raw: {p: [0.02, 1.8, 0.06], l: DASHCAM}, fov1: 38, move: 'dolly', lead: 0.3, dur: 1.0}),
    K(TT.hits, 'prop:cab', 'FS', 6, 14, 36, {move: 'dolly', lead: 0.2, dur: 0.75, push: 1.03}),
    K(TT.rule1, ['prop:truck', 'entity'], 'WS', 32, 36, 40, {move: 'arc', lead: 0.25, dur: 1.15, push: 1.04}),
    K(TT.doors, ['entity', 'prop:door'], 'FS', -40, 40, 36, {move: 'arc', lead: 0.45, dur: 0.85, push: 1.05}),
    K(TT.rule2, 'driver', 'MCU', 6, 2, 32, {move: 'arc', lead: 0.25, dur: 1.0, push: 1.06, sy: -0.3}),
    K(TT.every, 'entity', 'FS', 0, 0, 34, {...FLANK, move: 'dolly', lead: 0.2, dur: 1.0, fov1: 32}),
    K(TT.closer, 'entity', 'FS', 0, 0, 31, {...FLANK, move: 'dolly', lead: 0.1, dur: 0.45}),
    K(TT.rule3, 'brother', 'MCU', -88, 4, 34, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05, sy: -0.32}),
    K(TT.which, ['entity', 'prop:handle'], 'FS', -70, 10, 38, {move: 'arc', lead: 0.35, dur: 0.8, push: 1.06})]},
  {name: 'relief', into: 'dissolve', why: 'the passenger mirror in close-up: an empty moonlit road in the glass; hold the silence', keys: [
    K(R.relief, 'prop:mirror', 'CU', 0, 0, 44, {raw: {p: [-1.03, 1.66, 0.12], l: [-1.2, 1.52, 0.78]}, fov: 62, fov1: 54, ease: 'lin', occOK: true})]},
  {name: 'road', into: 'dissolve', why: 'back in the footage: empty road; the beep locks a clip (snap zoom)', keys: [
    K(R.road, 'prop:road', 'WS', 0, 0, 72, {...dash([-0.2, 1.45, 30]), fov1: 66, ease: 'lin'}),
    K(TT.beeps, 'prop:road', 'WS', 0, 0, 58, {...dash([-0.3, 1.45, 30]), move: 'dolly', lead: 0.05, dur: 0.35})]},
  {name: 'turn', why: 'HARD CUT (motivated): you turn your head; whip to the passenger glass on "head"', keys: [
    K(R.turn, 'prop:window', 'MS', 0, 0, 60, {...POV, occOK: true}),
    K(TT.head, 'prop:window', 'MS', 0, 0, 44, {raw: {p: [0.78, 1.8, -0.43], l: [-1.1, 1.75, 0.5]}, move: 'whip', lead: 0.12, dur: 0.3, blur: 8, occOK: true})]},
  {name: 'scare', why: 'HARD CUT: the face at the glass, 0.5 s', keys: [
    K(R.scare, 'entity', 'CU', 90, 0, 66, {raw: {p: [-0.1, 1.62, 0.36], l: [-1.34, 1.74, 0.42]}, fov1: 56, ecu: true, occOK: true})]},
  {name: 'clips', why: 'HARD CUT: the twist on the dash cam screen', keys: [
    K(TT.gas + 0.52, 'prop:dashcam', 'CU', 180, 0, 24, {raw: {p: [0.02, 1.84, 0.12], l: DASHCAM}, fov: 48, fov1: 41, ease: 'out'})]},
  {name: 'callback', into: 'dissolve', dis: 6, why: 'shot 1 again (same frame), the handprint lit red; slow pull out to the question', keys: [
    K(R.callback, 'prop:road', 'WS', 0, 0, 70, {...dash([-0.25, 1.45, 30]), fov1: 66, ease: 'lin'}),
    K(TT.would, 'prop:road', 'WS', 0, 0, 86, {...dash([-0.25, 1.5, 30]), move: 'dolly', lead: 0.1, dur: 1.6})]},
];
// camera hits on the existing sound cues (booms / thuds of the S28 mix)
export const KICKS: Kick[] = [{t: TT.running, a: 1.2, z: 0.02}, {t: TT.keeping, a: 0.8, z: 0.01}, {t: TT.doors, a: 0.8, z: 0.01}, {t: TT.closer, a: 1, z: 0.015},
  {t: TT.beeps, a: 0.9, z: 0.01}, {t: TT.head, a: 1.6, z: 0.02}, {t: TT.gas, a: 2.2, z: 0.03}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
