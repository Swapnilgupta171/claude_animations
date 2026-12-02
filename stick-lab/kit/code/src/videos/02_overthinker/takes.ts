// camera: one continuous take per beat; the camera travels inside a beat and cuts between beats.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {POS} from './stage';
const [px, py, pz] = POS.phone;
export const PROPS: Props = {
  board: [POS.board, [0.9, 0.62, 0.1]],
  phone: [[px, py + 0.12, pz], 0.16],
  sofa: [[10, 0.5, -0.55], [0.8, 0.5, 0.3]],
  bubbleHim: [[0.8, 1.62, 0.05], [0.38, 0.24, 0.05]],
  aboveHer: [[-5.25, 1.62, 0], [0.42, 0.3, 0.1]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'café two-shot; his TRUST ME bubble, then arc in on her smirk', keys: [
    K(R.hook, ['youngman', 'youngwoman', 'prop:bubbleHim'], 'FS', 0, 6, 40, {push: 1.04}),
    K(T('hook', 'overthinker'), 'youngwoman', 'MCU', 18, 3, 40, {move: 'arc', lead: 0.1, dur: 0.8, push: 1.05})]},
  {name: 'ahead', why: 'pin board: cards pin up one by one, threads connect, end wide on her', keys: [
    K(R.ahead, ['prop:board', 'youngwoman'], 'FS', -10, 4, 40, {push: 1.04}),
    K(T('ahead', 'ending'), 'prop:board', 'MS', 8, 2, 40, {move: 'arc', dur: 1.0, push: 1.04}),
    K(T('ahead', 'happened'), ['prop:board', 'youngwoman'], 'FS', 20, 6, 40, {move: 'dolly', dur: 1.0})]},
  {name: 'catch', why: 'close on his face while the tells play, then her quiet read', keys: [
    K(R.catch, ['youngman', 'prop:bubbleHim'], 'MS', -20, 3, 40, {push: 1.06}),
    K(T('catch', 'story'), 'youngwoman', 'MCU', 22, 3, 40, {move: 'pan', dur: 0.7, push: 1.05})]},
  {name: 'aware', why: 'bare paper: PARANOID tag crossed, she stands taller', keys: [
    K(R.aware, ['youngwoman', 'prop:aboveHer'], 'MS', 0, 4, 40, {push: 1.08})]},
  {name: 'price', why: 'home: she sinks into the sofa, the texts land, push in on her face', keys: [
    K(R.price, ['youngwoman', 'prop:sofa'], 'FS', -8, 6, 40, {push: 1.04}),
    K(T('price', 'fights'), 'prop:phone', 'MS', 6, 8, 40, {move: 'dolly', dur: 0.9}),
    K(T('price', 'hurt'), 'youngwoman', 'MCU', -12, 3, 40, {move: 'dolly', dur: 0.9, push: 1.05})]},
  {name: 'quiet', why: 'her typed reply is deleted, the phone goes face down, slow pull back', keys: [
    K(R.quiet, 'prop:phone', 'MS', 4, 8, 40, {push: 1.04}),
    K(T('quiet', 'quiet'), ['youngwoman', 'prop:phone'], 'MS', -10, 4, 40, {move: 'dolly', dur: 0.8}),
    K(T('quiet', 'away'), ['youngwoman', 'prop:sofa'], 'WS', 0, 7, 40, {move: 'dolly', dur: 1.6})]},
  {name: 'right', why: 'warm café: the friend says I\'LL TELL YOU, she smiles', keys: [
    K(R.right, ['baker', 'youngwoman', 'prop:bubbleHim'], 'FS', 0, 5, 40, {push: 1.04}),
    K(T('right', 'lines'), ['youngwoman', 'baker'], 'MS', 12, 3, 40, {move: 'arc', dur: 0.9})]},
  {name: 'notice', why: 'bare paper, warm: gold dots join above her, slow pull back to the end', keys: [
    K(R.notice, ['youngwoman', 'prop:aboveHer'], 'MS', 0, 3, 40, {push: 1.05}),
    K(T('notice', 'hide'), ['youngwoman', 'prop:aboveHer'], 'FS', 0, 6, 40, {move: 'dolly', dur: 2.4})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
