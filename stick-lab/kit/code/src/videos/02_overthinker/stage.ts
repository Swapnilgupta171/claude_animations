// STICK-LAB 02 · "You Can't Fool an Overthinker" (Felt Sense script, stick-man style).
// World on one paper strip: STAGE x=-5 (bare) · CAFE x=0 · BOARD x=5 · HOME x=10.
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export const HER = 'youngwoman', HIM = 'youngman', FRIEND = 'baker';
export const X = {stage: -5, cafe: 0, board: 5, home: 10};
export const POS = {
  herCafe: [-0.55, 0, 0.05] as V3, himCafe: [0.55, 0, 0.05] as V3,
  herBoard: [4.3, 0, -1.15] as V3, herStage: [-5, 0, 0] as V3, herSofa: [9.75, 0, -0.3] as V3,
  board: [5, 1.25, -2.12] as V3, phone: [11.15, 0.5, -0.3] as V3,
};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const w = (word: string) => W(s.name, word);
  switch (s.name) {
    case 'hook':
      P.push({who: HER, p: POS.herCafe, ...seq(lf, [[0, 'idle', 'neutral'], [w('overthinker'), 'cross', 'smirk']]), gaze: POS.himCafe});
      P.push({who: HIM, p: POS.himCafe, ...seq(lf, [[0, 'talk', 'fake'], [w('overthinker'), 'idle', 'worried']]), talk: lf < w('overthinker')});
      break;
    case 'ahead':
      P.push({who: HER, p: POS.herBoard, ...seq(lf, [[0, 'think', 'worried'], [w('happened'), 'proud', 'smug']]), gaze: POS.board});
      break;
    case 'catch':
      P.push({who: HER, p: POS.herCafe, act: 'idle', expr: 'neutral', gaze: POS.himCafe});
      P.push({who: HIM, p: POS.himCafe, ...seq(lf, [[0, 'talk', 'happy'], [w('smile'), 'talk', 'fake'], [w('changed'), 'shrug', 'worried']]), talk: true, gaze: POS.herCafe});
      break;
    case 'aware':
      P.push({who: HER, p: POS.herStage, ...seq(lf, [[0, 'idle', 'sad'], [w('awareness'), 'proud', 'proud']]), gaze: 'cam'});
      break;
    case 'price':
      P.push({who: HER, p: POS.herSofa, sit: true, ...seq(lf, [[0, 'idle', 'tired'], [w('price'), 'slump', 'tired'], [w('hurt'), 'slump', 'sad']]), gaze: POS.phone});
      break;
    case 'quiet':
      P.push({who: HER, p: POS.herSofa, sit: true, ...seq(lf, [[0, 'idle', 'worried'], [w('argue'), 'idle', 'angry'], [w('quiet'), 'slump', 'closed'], [w('away'), 'lookSide', 'sad']]), gaze: POS.phone});
      break;
    case 'right':
      P.push({who: HER, p: POS.herCafe, ...seq(lf, [[0, 'idle', 'neutral'], [w('lines'), 'idle', 'happy']]), gaze: POS.himCafe});
      P.push({who: FRIEND, p: POS.himCafe, ...seq(lf, [[0, 'talk', 'happy'], [w('read'), 'present', 'grin']]), talk: true, gaze: POS.herCafe});
      break;
    case 'notice':
      P.push({who: HER, p: POS.herStage, ...seq(lf, [[0, 'idle', 'neutral'], [w('notice'), 'idle', 'happy'], [w('hide'), 'proud', 'happy']]), gaze: 'cam'});
      break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9, nStoryCars: 0};
}
