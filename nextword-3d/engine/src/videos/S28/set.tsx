// S28 SET + LOOK + OVERLAYS: the night road world, the truck, the dash-cam HUD, rule stamps and Next Word captions.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {NightEnv, Road, Forest, Truck, dashScreen, type NightLight} from '../../engine/kits/nightroad/world';
import {WORDS, CAPS} from './timeline';
import {TT, SCARE, mph, distAt} from './stage';
import {setupAt} from '../../engine/camera/camera';
import {intensityAt, darknessAt} from './intensity';
import * as THREE from 'three';
import {LIGHT} from './light';
import {PRESETS, moodAt, lookOf, keyDir} from '../../engine/light/presets';
import {applyLook} from '../../engine/light/shade';

export const AUDIO = {mix: 'S28/mix_v2.wav'};
export const NO_CAPTIONS = true;
export const useSetData = () => null;
const DASH_TAKES = ['dash', 'dash2', 'road', 'callback'];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };

/** is this camera inside the cab? (interior keys get the dash glow and the warmer character tint) */
const inside = (cc: any) => cc.p.z < 0.75 && cc.p.z > -0.65 && Math.abs(cc.p.x) < 0.95 && cc.p.y < 2.14 && cc.p.y > 0.7;

/** NW3D light layer: the take's preset (light.ts) at the story's darkness, key frozen per take */
function moodOf(rt: number, cc: any) {
  const T = LIGHT.takes[cc.shot] ?? LIGHT.base;
  return {T, m: moodAt(PRESETS[T.preset], darknessAt(rt), T.lift)};
}
function lightAt(rt: number, cc: any): NightLight {
  const scare = rt >= SCARE[0] && rt < SCARE[1], handle = rt >= TT.door - 0.1 && rt < TT.mirror - 0.2;
  const dk = darknessAt(rt), {T, m} = moodOf(rt, cc), kd = keyDir(cc.shot, T.az, T.el);
  return {key: [kd.x, kd.y, kd.z], keyCol: m.keyCol, moon: m.keyI, amb: 1, fogCol: m.fog, fogNear: m.fogNear, fogFar: m.fogFar,
    head: 140 * (1 - 0.2 * dk), dash: inside(cc) || DASH_TAKES.includes(cc.shot) ? 1.4 : 0.5, red: scare ? 9 : handle ? 2.2 : 0,
    redP: scare ? [-0.9, 1.5, 0.15] : [-1.3, 1.25, 0.6]};
}
/** only the primary picture sets the shared material uniforms (during a dissolve both pictures would fight over them) */
export const Env: React.FC<{cc: any; rt: number; primary?: boolean}> = ({cc, rt, primary}) => {
  if (primary !== false) applyLook(lookOf(moodOf(rt, cc).m));
  return <NightEnv L={lightAt(rt, cc)} />;
};
// (charTint removed in v4: characters take the preset tint through the light layer)

function screenAt(rt: number) {
  const menu = (rt >= TT.saves - 0.3 && rt < TT.rule1) || rt >= TT.gas + 0.4;
  const thumbs = rt >= TT.eleven - 0.36 ? Math.min(11, Math.floor((rt - (TT.eleven - 0.36)) / 0.08) + 1) : 0;
  return dashScreen({page: menu ? 'menu' : 'rec', locked: thumbs, thumbs, lock: rt >= TT.beeps && rt < TT.gas + 0.4, red: thumbs >= 11, blink: Math.floor(rt * 1.6) % 2 === 0});
}
export const SetBefore: React.FC<{f: number; rt: number; cc: any}> = ({rt}) => {
  const d = distAt(rt), cb = rt >= TT.one - 0.2;
  return (<>
    <Road dist={d} /><Forest dist={d} />
    <Truck p={{dist: d, t: rt, screen: screenAt(rt), hand: cb ? 0.95 : 0.28, handRed: cb ? sm((rt - TT.one + 0.2) / 0.5) : 0, handle: rt >= TT.door - 0.1 && rt < TT.mirror - 0.2 ? 1 : 0}} />
  </>);
};
export const SetAfter: React.FC = () => null;

// ---------------- 2D layers ----------------
const MONO = '"Consolas", "Courier New", monospace', HEAVY = '"Arial Black", "Segoe UI Black", Impact, sans-serif';
const pad2 = (n: number) => String(Math.floor(n)).padStart(2, '0');
/** the dash cam HUD + footage grade (only on the dash-cam takes) */
/** the story grade: darkness only grows; contrast + desaturation + vignette follow it; energy (intensity) adds a cold push */
const Grade: React.FC<{rt: number}> = ({rt}) => {
  // NW3D light layer: the darkening now happens in the 3D light (presets calm -> dread). The grade only adds contrast,
  // a violet cast in the shadows (soft-light) and a closing vignette. No global brightness / desaturation crush:
  // highlights (headlights, eyes, the dash screen) stay bright.
  const dk = darknessAt(rt), en = intensityAt(rt);
  return (<>
    <AbsoluteFill style={{backdropFilter: `brightness(${1 - 0.08 * dk}) contrast(${1.04 + 0.2 * dk}) saturate(${1.08 - 0.08 * dk})`}} />
    <AbsoluteFill style={{background: '#3a2c7c', mixBlendMode: 'soft-light', opacity: 0.12 + 0.22 * dk}} />
    <AbsoluteFill style={{background: '#7c7cb8', mixBlendMode: 'multiply', opacity: 0.04 + 0.12 * en}} />
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) ${60 - 22 * dk}%, rgba(4,2,12,${0.4 + 0.4 * dk}) 100%)`}} />
  </>);
};
export const Overlay: React.FC<{rt: number; f: number; cc: any; width: number; height: number; op: number}> = (props) => <><Grade rt={props.rt} /><Overlay0 {...props} /></>;
const Overlay0: React.FC<{rt: number; f: number; cc: any; width: number; height: number; op: number}> = ({rt, f, cc, width, height}) => {
  const k = width / 1080, dashT = DASH_TAKES.includes(cc.shot), cbk = cc.shot === 'callback';
  const scare = rt >= SCARE[0] && rt < SCARE[1];
  const grade = null;
  // the scare: charcoal monochrome (the face is grey + white + blood red), a blood-red closing vignette, film grain
  if (scare) return <AbsoluteFill><AbsoluteFill style={{backdropFilter: 'saturate(0.25) contrast(1.35) brightness(1.04)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 44%, rgba(0,0,0,0) 34%, rgba(70,0,6,.75) 72%, rgba(8,0,1,.97) 100%)'}} />
    <svg width={width} height={height} style={{position: 'absolute', opacity: 0.18, mixBlendMode: 'overlay'}}><filter id={'sg' + (f % 5)}><feTurbulence type="fractalNoise" baseFrequency={0.8} numOctaves={2} seed={f % 5} /></filter><rect width="100%" height="100%" filter={`url(#sg${f % 5})`} /></svg></AbsoluteFill>;
  if (!dashT) return grade;
  const clipT = cbk ? 13 + (rt - 37.59) : rt;                              // the callback replays the first clip's clock
  const secs = 47 * 60 + 13 + clipT, sp = Math.round(mph(rt)), locked = rt >= TT.beeps && rt < TT.gas + 0.4;
  const seed = f % 9, txt = (s: number) => ({fontFamily: MONO, fontSize: s * k, color: '#e9eef2', textShadow: `0 0 ${4 * k}px rgba(0,0,0,.9)`, letterSpacing: 1.5 * k});
  return (<AbsoluteFill>
    <AbsoluteFill style={{background: 'rgba(30,80,70,.10)', mixBlendMode: 'screen'}} />
    {cbk && <AbsoluteFill style={{backdropFilter: 'saturate(0.35) contrast(1.08)', background: 'rgba(40,30,60,.12)'}} />}
    <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.16) 0px, rgba(0,0,0,.16) 1px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 4px)', opacity: 0.6}} />
    <svg width={width} height={height} style={{position: 'absolute', opacity: 0.13, mixBlendMode: 'screen'}}>
      <filter id={'g' + seed}><feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={seed} /></filter><rect width="100%" height="100%" filter={`url(#g${seed})`} /></svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,.78) 100%)'}} />
    <div style={{position: 'absolute', left: 60 * k, top: 120 * k, display: 'flex', alignItems: 'center', gap: 14 * k, ...txt(40)}}>
      {locked ? <span style={{color: '#ff3b4a'}}>&#128274; LOCKED</span> : <><span style={{display: 'inline-block', width: 26 * k, height: 26 * k, borderRadius: '50%', background: Math.floor(rt * 1.6) % 2 ? '#ff3b4a' : 'transparent'}} /> REC</>}
    </div>
    <div style={{position: 'absolute', right: 60 * k, top: 120 * k, textAlign: 'right', ...txt(34)}}>2026/11/22<br />{`02:${pad2(secs / 60 % 60)}:${pad2(secs % 60)}`}</div>
    <div style={{position: 'absolute', left: 60 * k, bottom: 150 * k, ...txt(64), fontWeight: 700, color: sp < 50 ? '#ff3b4a' : '#e9eef2'}}>{sp} <span style={{fontSize: 30 * k}}>MPH</span></div>
    <div style={{position: 'absolute', right: 60 * k, bottom: 160 * k, textAlign: 'right', ...txt(28)}}>G-SENSOR: HIGH<br />LOOP REC</div>
    {cbk && <div style={{position: 'absolute', left: 0, right: 0, top: 220 * k, textAlign: 'center', ...txt(30), color: '#c9b6ff'}}>&#9664;&#9664; CLIP 01 / 11</div>}
  </AbsoluteFill>);
};

/** rule stamps + Next Word karaoke captions (above everything, never dissolved) */
const RULES: [number, string, string, number][] = [[TT.rule1, 'RULE 1', "DON'T SLOW DOWN", TT.under], [TT.rule2, 'RULE 2', "DON'T LOOK RIGHT", TT.every], [TT.rule3, 'RULE 3', "DON'T WAKE HIM", TT.which - 0.4]];
export const Top: React.FC<{rt: number; width: number; height: number}> = ({rt, width, height}) => {
  const k = width / 1080, rule = RULES.find(([a, , , b]) => rt >= a - 0.05 && rt < b);
  if (rt >= SCARE[0] && rt < SCARE[1]) return null;   // the jumpscare frame stays clean: nothing over the face
  let ci = -1; for (let i = 0; i < CAPS.length; i++) if (WORDS[CAPS[i][0]][1] <= rt + 0.02) ci = i;
  let cap: React.ReactNode = null;
  if (ci >= 0) { const [a, b] = CAPS[ci], end = WORDS[b][2] + 0.5, next = CAPS[ci + 1] ? WORDS[CAPS[ci + 1][0]][1] : 1e9;
    if (rt <= Math.min(end, next)) cap = WORDS.slice(a, b + 1).map((w, i) => { const on = rt >= w[1] - 0.02;
      return <React.Fragment key={i}>{i > 0 ? ' ' : ''}<span style={{color: on ? '#ffd23f' : '#ffffff', textDecoration: on && rt < w[2] + 0.05 ? `underline ${7 * k}px` : 'none', textUnderlineOffset: 14 * k}}>{w[0].replace(/[.,]$/, '').toUpperCase()}</span></React.Fragment>; }); }
  const ru = rule ? sm((rt - rule[0] + 0.05) / 0.16) : 0;
  return (<AbsoluteFill style={{pointerEvents: 'none'}}>
    {rule && <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.085, display: 'flex', flexDirection: 'column', alignItems: 'center',
      transform: `scale(${1.6 - 0.6 * ru}) rotate(-3deg)`, opacity: ru}}>
      <div style={{fontFamily: HEAVY, fontSize: 96 * k, color: '#fff', border: `${10 * k}px solid #ff2a3c`, padding: `${4 * k}px ${36 * k}px`, background: 'rgba(10,6,10,.55)', letterSpacing: 4 * k}}>{rule[1]}</div>
      <div style={{fontFamily: HEAVY, fontSize: 46 * k, color: '#ff2a3c', marginTop: 12 * k, textShadow: `0 ${4 * k}px ${10 * k}px rgba(0,0,0,.9)`}}>{rule[2]}</div>
    </div>}
    {cap && <div style={{position: 'absolute', left: 40 * k, right: 40 * k, top: height * 0.7, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: HEAVY, fontSize: 70 * k,
      WebkitTextStroke: `${12 * k}px #000`, paintOrder: 'stroke fill', lineHeight: 1.15}}>{cap}</div>}
  </AbsoluteFill>);
};
void setupAt;
