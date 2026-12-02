// S28 cast: every character and its category (engine/chars/cast.ts has the rules per category)
import type {CastMember} from '../../engine/chars/cast';
import {SCARE} from './stage';
export const CAST: CastMember[] = [
  {id: 'you', who: 'driver', role: 'you', label: 'YOU'},
  {id: 'brother', who: 'brother', role: 'loved', label: 'BROTHER'},
  {id: 'it', who: 'entity', role: 'entity', faceWindow: SCARE},
];
