// Render composition: light rig + set + characters + captions.
// NW3D: a story may take over the look by exporting from '@story/set':
//   Env      (inside the 3D canvas: lights, sky, fog, world)        replaces the kit's day lights + sky colour
//   Overlay  (DOM layer on top: HUD, stamps, captions, grading)     NO_CAPTIONS = true hides the kit captions
//   charTint (rt, take) -> colour multiplied into every character    AUDIO.mix (one finished mix) or voice + bed
// Dissolves: during a take's `into: 'dissolve'` window the scene is rendered twice (outgoing + incoming camera) and blended.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {LOOK_LIGHT, LOOK_SKY} from '../look/look';
import {TOTAL, warp} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {camAt, camAtTake, dissolveAt, applyCam, flashAt, Cam} from '../camera/camera';
import {Character, setCharTint} from '../chars/rig';
import {WORDS, CAPS} from '@story/timeline';
import * as STORY from '@story/set';
export {TOTAL};
const SS = STORY as any;
const AUDIO = SS.AUDIO ?? {};
const Env: React.FC<any> | undefined = SS.Env, Overlay: React.FC<any> | undefined = SS.Overlay;
const {SetBefore, SetAfter, useSetData} = SS;

const Rig: React.FC<{c: Cam}> = ({c}) => { const {camera} = useThree(); camera.layers.enableAll(); applyCam(camera as THREE.PerspectiveCamera, c); return null; };   // characters live on a separate layer (NOINK)

/** kit default: one warm key sun (casts shadows) + cool sky fill + a little ambient (references/07_BASIC_LIGHT.md) */
const Lights: React.FC<{at: THREE.Vector3}> = ({at}) => {
  const L = LOOK_LIGHT, target = React.useMemo(() => new THREE.Object3D(), []);
  target.position.set(at.x, 0, at.z);
  return (<>
    <primitive object={target} />
    <ambientLight intensity={L.ambI} color={L.amb} />
    <hemisphereLight args={[L.skyFill, L.groundFill, L.hemiI]} />
    <directionalLight position={[at.x + L.sunOff[0], L.sunOff[1], at.z + L.sunOff[2]]} target={target} intensity={L.sunI} color={L.sun} castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-bias={-0.0004} />
  </>);
};

/** kit captions: 1-3 words, white heavy + black outline, centred at 70 % height */
const Caption: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const t = f / 30; let ci = -1;
  for (let i = 0; i < CAPS.length; i++) if (WORDS[CAPS[i][0]][1] <= t) ci = i;
  if (ci < 0) return null;
  const [a, b] = CAPS[ci], end = WORDS[b][2] + 0.6, next = CAPS[ci + 1] ? WORDS[CAPS[ci + 1][0]][1] : 1e9;
  if (t > Math.min(end, next)) return null;
  const txt = WORDS.slice(a, b + 1).map((w) => w[0]).join(' ').toLowerCase(), k = width / 1080;
  return <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.7, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: 'Impact, "Arial Black", sans-serif',
    fontSize: 74 * k, color: '#fff', WebkitTextStroke: `${11 * k}px #000`, paintOrder: 'stroke fill', padding: `0 ${50 * k}px`}}>{txt}</div>;
};

/** one full 3D picture for camera cc */
const Scene: React.FC<{cc: Cam; f: number; rt: number; width: number; height: number; d: any; primary?: boolean}> = ({cc, f, rt, width, height, d, primary = true}) => {
  const st = stage(f), cam = cc.p, vel = velocities(f, st);
  if (SS.charTint) setCharTint(new THREE.Color(SS.charTint(rt, cc.shot)));
  return (
    <ThreeCanvas width={width} height={height} shadows camera={{fov: 38, near: 0.05, far: 450}}>
      {!Env && <color attach="background" args={[LOOK_SKY.day.cap]} />}
      <Rig c={cc} />
      {Env ? <Env cc={cc} f={f} rt={rt} st={st} primary={primary} /> : <Lights at={cc.anchor} />}
      <SetBefore d={d} f={f} st={st} cam={cam} vel={vel} tod="day" rt={rt} cc={cc} />
      {st.people.map((p: any, i: number) => <Character key={i} c={p} f={f} cam={cam} vel={vel[i]} />)}
      <SetAfter d={d} f={f} st={st} cam={cam} vel={vel} tod="day" rt={rt} cc={cc} />
    </ThreeCanvas>
  );
};

export const Video: React.FC = () => {
  const fr = useCurrentFrame(), {width, height} = useVideoConfig(), rt = fr / 30, f = warp(rt) * 30;
  const d = useSetData(), cc = camAt(rt), fl = flashAt(rt), dz = dissolveAt(rt);
  const other = dz ? camAtTake(rt, dz.other) : null;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {AUDIO.mix && <Audio src={staticFile(AUDIO.mix)} />}
      {!AUDIO.mix && AUDIO.voice && <Audio src={staticFile(AUDIO.voice)} />}
      {!AUDIO.mix && AUDIO.bed && <Audio src={staticFile(AUDIO.bed)} />}
      <AbsoluteFill><Scene cc={cc} f={f} rt={rt} width={width} height={height} d={d} /></AbsoluteFill>
      {Overlay && <Overlay rt={rt} f={f} cc={cc} width={width} height={height} op={dz ? 1 - dz.op : 1} />}
      {other && <AbsoluteFill style={{opacity: dz!.op}}>
        <Scene cc={other} f={f} rt={rt} width={width} height={height} d={d} primary={false} />
        {Overlay && <Overlay rt={rt} f={f} cc={other} width={width} height={height} op={1} />}
      </AbsoluteFill>}
      {fl > 0 && <AbsoluteFill style={{backgroundColor: '#fff', opacity: fl}} />}
      {SS.Top && <SS.Top rt={rt} f={f} cc={cc} width={width} height={height} />}
      {!SS.NO_CAPTIONS && <Caption f={fr} width={width} height={height} />}
    </AbsoluteFill>
  );
};
