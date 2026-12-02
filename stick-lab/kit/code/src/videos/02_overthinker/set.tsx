// set: the paper strip (stage · café · board · home) + story symbols timed to the words.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {T, SHOT_REAL, END_REAL} from '../../engine/core/clock';
import {Paper, Cafe, Home, Board, Bubble, Tag, Phone, Dots} from '../../engine/kits/stick/paper';
import {X, POS, type Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '02_overthinker/mix.wav', bed: null};
export const useSetData = () => null;
type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (t: number, t0: number, dur = 0.35) => cl((t - t0) / dur);
const shotOf = (t: number) => { let n = 'hook'; for (const [k, v] of Object.entries(SHOT_REAL)) if (t >= v - 1e-6 && v >= SHOT_REAL[n]) n = k; return n; };

export const SetBefore: React.FC<P> = ({f}) => {
  const t = f / 30, sh = shotOf(t);
  const night = sh === 'price' || sh === 'quiet' ? 1 : 0;
  const pins = [T('ahead', 'games'), T('ahead', 'ahead'), T('ahead', 'ending')].map((a) => ramp(t, a, 0.4));
  return (<>
    <Paper />
    <Cafe x={X.cafe} />
    <Board x={X.board} pins={pins} link={ramp(t, T('ahead', 'happened'), 1.1)} />
    <Home x={X.home} night={night} />
    <Phone p={POS.phone} from="PM · Sam" texts={['you seem off today', 'did i do something?']} reply="why did you lie to me"
      msg={2 * ramp(t, T('price', 'fights'), 1.5)} typed={ramp(t, T('quiet', 'argue'), 2.2)} down={ramp(t, T('quiet', 'quiet'), 0.3)} />
  </>);
};

export const SetAfter: React.FC<P> = ({f, cam}) => {
  const t = f / 30, sh = shotOf(t);
  return (<>
    {sh === 'hook' && <Bubble p={[0.78, 1.42, 0.05]} text="trust me" cam={cam} k={ramp(t, T('hook', 'fooled'))} cross={ramp(t, T('hook', 'overthinker'), 0.3)} />}
    {sh === 'catch' && <Bubble p={[0.78, 1.42, 0.05]} text="i'm fine" cam={cam} k={ramp(t, T('catch', 'words'))} cross={ramp(t, T('catch', 'changed'), 0.3)} />}
    {sh === 'aware' && <Tag p={[-5.45, 1.28, 0.05]} text="paranoid" cam={cam} k={ramp(t, T('aware', 'paranoia'))} cross={ramp(t, T('aware', 'awareness'), 0.3)} />}
    {sh === 'right' && <Bubble p={[0.8, 1.42, 0.05]} text="i'll tell you" cam={cam} k={ramp(t, T('right', 'read'))} warm w={0.7} />}
    {sh === 'notice' && <Dots p={[-5.3, 1.45, 0.05]} k={ramp(t, T('notice', 'notice'), Math.max(1, END_REAL - T('notice', 'notice') - 1))} />}
  </>);
};
