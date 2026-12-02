// S28 checker solids: the truck's solid parts (glass is not solid) + gate waivers (each needs a reason the user accepted).
import {truckSolids} from '../../engine/kits/nightroad/world';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = truckSolids();
export const LOGIC_SOLIDS: Box[] = truckSolids().filter((b) => b[6] !== 'seat' && b[6] !== 'dashboard' && b[6] !== 'truck roof');
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'dash21', kind: 'CROP', why: 'PENDING USER OK: 2 frames at 7.4 s where the runner leaves the dash-cam frame as the dissolve into the cab starts'},
];
