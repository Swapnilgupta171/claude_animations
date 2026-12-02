// NW3D KIT nightroad: a night logging road through a pine forest + a pickup truck with a full cab interior.
// The truck stays at the origin facing +z; the WORLD scrolls past it (dist = metres driven), so every camera and every
// character in or beside the truck can be staged in fixed truck coordinates. US left-hand drive: driver at +x, passenger at -x.
// Look: flat toon materials, inverted-hull ink outlines on the hero objects, moonlight + headlights + fog.
import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {lookToon} from '../../look/look';
import {twoTone} from '../../light/shade';

export const INK = '#0b0d12';
type V3 = [number, number, number];
const MATS = new Map<string, THREE.Material>();
const mat = <T extends THREE.Material>(k: string, mk: () => T): T => { let m = MATS.get(k) as T; if (!m) { m = mk(); MATS.set(k, m); } return m; };
export const toon = (c: string) => mat('toon' + c, () => twoTone(lookToon({color: c})));
const flat = (c: string, o: Partial<THREE.MeshBasicMaterialParameters> = {}) => mat('flat' + c + JSON.stringify(o), () => new THREE.MeshBasicMaterial({color: c, ...o}));
const inkMat = () => mat('ink', () => new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide}));
const BOX = new THREE.BoxGeometry(1, 1, 1);

/** a box with an ink outline (inverted hull) */
export const IBox: React.FC<{p: V3; s: V3; c: string; r?: V3; ink?: number; m?: THREE.Material}> = ({p, s, c, r = [0, 0, 0], ink = 0.022, m}) => (
  <group position={p} rotation={r}>
    <mesh geometry={BOX} material={m ?? toon(c)} scale={s} castShadow receiveShadow />
    {ink > 0 && <mesh geometry={BOX} material={inkMat()} scale={[s[0] + 2 * ink, s[1] + 2 * ink, s[2] + 2 * ink]} />}
  </group>);

// ---------------- canvas textures ----------------
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** road: 7.6 m wide x 30 m per tile. double yellow centre line, white edge lines, patched asphalt */
const ROAD_W = 7.6, ROAD_TILE = 30;
export const ROAD_X0 = -1.9, ROAD_X1 = ROAD_X0 + ROAD_W, CENTRE_X = ROAD_X0 + ROAD_W / 2;
const roadTex = () => canvasTex(256, 1024, (g) => {
  g.fillStyle = '#2b2e35'; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 2600; i++) { const v = 34 + rnd(i) * 22; g.fillStyle = `rgb(${v},${v + 2},${v + 7})`; g.fillRect(rnd(i + 1) * 256, rnd(i + 2) * 1024, 2, 2 + rnd(i + 3) * 3); }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(20,22,27,.55)'; g.fillRect(20 + rnd(i * 7) * 180, rnd(i * 9) * 980, 30 + rnd(i * 3) * 60, 40 + rnd(i * 5) * 90); }   // tar patches
  g.strokeStyle = 'rgba(16,17,21,.8)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); let x = rnd(i * 11) * 256, y = rnd(i * 13) * 1024; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd(i * 17 + k) - 0.5) * 40; y += 18 + rnd(k + i) * 20; g.lineTo(x, y); } g.stroke(); }
  const px = (m: number) => (m / ROAD_W) * 256;
  g.fillStyle = '#e8e4d8'; g.fillRect(px(0.15), 0, px(0.12), 1024); g.fillRect(px(ROAD_W - 0.27), 0, px(0.12), 1024);    // edge lines
  g.fillStyle = '#e3b23c'; g.fillRect(px(ROAD_W / 2 - 0.16), 0, px(0.1), 1024); g.fillRect(px(ROAD_W / 2 + 0.06), 0, px(0.1), 1024);   // double yellow
}, [1, 1]);
const groundTex = (a: string, b: string) => canvasTex(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd(i) > 0.5 ? b : 'rgba(0,0,0,.18)'; g.fillRect(rnd(i + 4) * 256, rnd(i + 8) * 256, 3, 3); } }, [6, 40]);
const skyTex = () => canvasTex(16, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#05070d'); gr.addColorStop(0.42, '#0d1626'); gr.addColorStop(0.5, '#1b2a40'); gr.addColorStop(0.56, '#0b111c'); gr.addColorStop(1, '#05070b'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); });
const handTex = () => canvasTex(128, 128, (g) => {   // a smeared handprint (fingers up)
  g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath(); g.ellipse(64, 84, 26, 30, 0, 0, 7); g.fill();
  const F: [number, number, number, number][] = [[34, 52, 8, -0.5], [48, 34, 8, -0.15], [64, 28, 8, 0], [80, 34, 8, 0.15], [97, 70, 7, 0.9]];
  for (const [x, y, r, a] of F) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r, 22, 0, 0, 7); g.fill(); g.restore(); }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + rnd(i) * 0.6})`; g.fillRect(rnd(i + 3) * 128, rnd(i + 5) * 128, 3, 3); }
}, [1, 1]);
/** what the passenger mirror 'reflects': the empty road behind, moonlit (self-lit, so it reads in any grade) */
const mirrorTex = () => canvasTex(160, 240, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 120); sky.addColorStop(0, '#0c1830'); sky.addColorStop(1, '#2c4466'); g.fillStyle = sky; g.fillRect(0, 0, 160, 240);
  g.fillStyle = '#dfe6f0'; g.beginPath(); g.arc(118, 34, 9, 0, 7); g.fill();
  g.fillStyle = '#0a1412'; for (let i = 0; i < 14; i++) { const x = i * 13 - 6, h = 40 + rnd(i) * 45; g.beginPath(); g.moveTo(x - 9, 128); g.lineTo(x, 128 - h); g.lineTo(x + 9, 128); g.fill(); }
  g.fillStyle = '#2a2e36'; g.beginPath(); g.moveTo(70, 120); g.lineTo(92, 120); g.lineTo(175, 240); g.lineTo(-30, 240); g.fill();
  g.fillStyle = '#3d4552'; g.fillRect(0, 128, 160, 4);
  g.strokeStyle = '#c9cfd8'; g.lineWidth = 3; g.beginPath(); g.moveTo(74, 122); g.lineTo(-10, 240); g.stroke();
  g.strokeStyle = '#d9a93c'; g.lineWidth = 2; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(88, 122); g.lineTo(150, 240); g.stroke();
  const gl = g.createLinearGradient(0, 0, 160, 240); gl.addColorStop(0, 'rgba(255,255,255,.10)'); gl.addColorStop(0.45, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, 160, 240);
}, [1, 1]);
const TEX: Record<string, THREE.Texture> = {};
const tex = (k: string, mk: () => THREE.Texture) => (TEX[k] ??= mk());

// ---------------- environment: sky, moon, stars, fog, lights ----------------
export type NightLight = {key?: V3; keyCol?: string; moon: number; head: number; dash: number; red: number; redP?: V3; fogNear?: number; fogFar?: number; amb?: number; fogCol?: string};
export const NightEnv: React.FC<{L: NightLight}> = ({L}) => {
  const {scene} = useThree();
  scene.fog = new THREE.Fog(L.fogCol ?? '#0a101b', L.fogNear ?? 18, L.fogFar ?? 120);
  scene.background = new THREE.Color('#05070d');
  const tgtL = React.useMemo(() => { const o = new THREE.Object3D(); o.position.set(0.7, 0, 26); return o; }, []);
  const tgtR = React.useMemo(() => { const o = new THREE.Object3D(); o.position.set(-1.4, 0, 26); return o; }, []);
  const moonT = React.useMemo(() => { const o = new THREE.Object3D(); o.position.set(0, 0, 0); return o; }, []);
  const stars = React.useMemo(() => { const g = new THREE.BufferGeometry(), n = 700, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const th = rnd(i) * Math.PI * 2, ph = 0.08 + rnd(i + 7) * 1.2, r = 380; a[i * 3] = r * Math.cos(ph) * Math.sin(th); a[i * 3 + 1] = r * Math.sin(ph); a[i * 3 + 2] = r * Math.cos(ph) * Math.cos(th); }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return g; }, []);
  const kd = new THREE.Vector3(...(L.key ?? [-0.21, 0.34, 0.92])).normalize(), keyP: V3 = [kd.x * 180, kd.y * 180, kd.z * 180];
  const md = new THREE.Vector3(kd.x, Math.max(0.12, kd.y), kd.z).normalize(), moonP: V3 = [md.x * 330, md.y * 330, md.z * 330];
  return (<>
    <mesh scale={420} material={mat('sky', () => new THREE.MeshBasicMaterial({map: tex('sky', skyTex), side: THREE.BackSide, fog: false, depthWrite: false}))}><sphereGeometry args={[1, 24, 16]} /></mesh>
    <points geometry={stars} material={mat('stars', () => new THREE.PointsMaterial({color: '#cfd8ee', size: 1.3, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8}))} />
    {/* the moon disc sits where the key light comes from (NW3D light layer), so the sky never contradicts the shading */}
    <group position={moonP} ref={(g) => g?.lookAt(0, 0, 0)}>
      <mesh material={flat('#e9e4cf', {fog: false})}><circleGeometry args={[11, 40]} /></mesh>
      <mesh position={[0, 0, -1]} material={flat('#3a4a66', {fog: false, transparent: true, opacity: 0.35})}><circleGeometry args={[24, 40]} /></mesh></group>
    <primitive object={tgtL} /><primitive object={tgtR} /><primitive object={moonT} />
    <ambientLight intensity={0.95 * (L.amb ?? 1)} color="#3a4868" />
    <hemisphereLight args={['#4a6492', '#141c18', 1.1 * (L.amb ?? 1)]} />
    <directionalLight position={keyP} target={moonT} intensity={L.moon} color={L.keyCol ?? '#9fb4dc'} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.0005} />
    <spotLight position={[0.72, 1.05, 2.6]} target={tgtL} angle={0.5} penumbra={0.55} intensity={L.head} distance={70} decay={1.2} color="#fff1c8" castShadow />
    <spotLight position={[-0.72, 1.05, 2.6]} target={tgtR} angle={0.5} penumbra={0.55} intensity={L.head} distance={70} decay={1.2} color="#fff1c8" />
    {L.dash > 0 && <pointLight position={[0, 1.5, 0.45]} intensity={L.dash} distance={2.6} decay={1.5} color="#62d6cc" />}
    {L.red > 0 && <pointLight position={L.redP ?? [-1.7, 1.7, 0.1]} intensity={L.red} distance={5} decay={1.4} color="#ff2a3c" />}
  </>);
};

// ---------------- the road and the forest (scrolling by dist) ----------------
const Z0 = -45, ZLEN = 270;
const wrapZ = (z0: number, dist: number) => ((((z0 - dist) - Z0) % ZLEN) + ZLEN) % ZLEN + Z0;
type Tree = {x: number; z: number; h: number; w: number; tone: number};
const TREES: Tree[] = (() => { const o: Tree[] = []; let i = 0;
  for (const side of [-1, 1]) for (let k = 0; k < 230; k++, i++) {
    const edge = side < 0 ? -(ROAD_X0 * -1) - 2.0 : ROAD_X1 + 1.6, far = Math.pow(rnd(i * 3.3), 1.6) * 34;
    o.push({x: side < 0 ? edge - 0.4 - far : edge + 0.4 + far, z: Z0 + rnd(i * 5.1) * ZLEN, h: 5 + rnd(i * 7.7) * 9, w: 0.75 + rnd(i * 2.9) * 0.5, tone: rnd(i * 9.1)});
  } return o; })();
const TIERS: [number, number, number][] = [[0.18, 0.62, 0.34], [0.42, 0.5, 0.3], [0.64, 0.36, 0.28]];   // [base frac, radius frac, height frac]
const coneGeo = new THREE.ConeGeometry(1, 1, 7, 1);
const trunkGeo = new THREE.CylinderGeometry(0.12, 0.16, 1, 6);
export const Forest: React.FC<{dist: number}> = ({dist}) => {
  const refs = React.useRef<(THREE.InstancedMesh | null)[]>([]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const set = (im: THREE.InstancedMesh | null, ti: number, ink: boolean) => { if (!im) return;
    TREES.forEach((t, i) => { const z = wrapZ(t.z, dist);
      if (ti < 0) { P.set(t.x, 0.6, z); S.set(1 + (ink ? 0.35 : 0), 1.2, 1 + (ink ? 0.35 : 0)); }
      else { const [b, r, h] = TIERS[ti], e = ink ? 0.05 : 0; P.set(t.x, t.h * (b + h / 2), z); S.set(t.h * r * t.w * 0.36 + e, t.h * h + e * 2, t.h * r * t.w * 0.36 + e); }
      Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.tone * 6); M.compose(P, Q, S); im.setMatrixAt(i, M); });
    im.instanceMatrix.needsUpdate = true; };
  React.useLayoutEffect(() => { refs.current.forEach((im, k) => set(im, (k % 4) - 1, k >= 4)); });
  const cols = ['#3a2c22', '#1d3a33', '#22433a', '#2a4c40'];
  return (<>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const ti = (k % 4) - 1, ink = k >= 4;
      return <instancedMesh key={k} ref={(r) => { refs.current[k] = r; if (r) set(r, ti, ink); }} args={[ti < 0 ? trunkGeo : coneGeo, ink ? inkMat() : toon(cols[k % 4]), TREES.length]}
        castShadow={!ink} receiveShadow={!ink} frustumCulled={false} />; })}
  </>);
};
/** reflective road studs on the centre line + roadside reflector posts: the strongest speed cue at night */
const STUDS = Array.from({length: 24}, (_, i) => i * 12);
const POSTS = Array.from({length: 14}, (_, i) => i * 20);
export const Road: React.FC<{dist: number}> = ({dist}) => {
  const rt = tex('road', roadTex); rt.repeat.set(1, ZLEN / ROAD_TILE); rt.offset.set(0, (dist / ROAD_TILE) % 1);
  const shoulder = tex('shoulder', () => groundTex('#4a463e', '#625c52')), forest = tex('floor', () => groundTex('#1d2c25', '#2a3a32'));
  shoulder.offset.set(0, (dist / (ZLEN / 40)) % 1); forest.offset.set(0, (dist / (ZLEN / 40)) % 1);
  const zc = Z0 + ZLEN / 2;
  return (<>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[CENTRE_X, 0, zc]} receiveShadow material={mat('roadM', () => twoTone(lookToon({map: rt})))}><planeGeometry args={[ROAD_W, ZLEN]} /></mesh>
    {[[ROAD_X0 - 1.1, 2.2], [ROAD_X1 + 1.1, 2.2]].map(([x, w], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.005, zc]} receiveShadow material={mat('shM', () => twoTone(lookToon({map: shoulder})))}><planeGeometry args={[w, ZLEN]} /></mesh>)}
    {[[ROAD_X0 - 2.2 - 40, 80], [ROAD_X1 + 2.2 + 40, 80]].map(([x, w], i) => <mesh key={'f' + i} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.01, zc]} receiveShadow material={mat('flM', () => twoTone(lookToon({map: forest})))}><planeGeometry args={[w, ZLEN]} /></mesh>)}
    {STUDS.map((z0, i) => <mesh key={'s' + i} position={[CENTRE_X, 0.02, wrapZ(z0, dist)]} material={flat('#ffd36a')}><boxGeometry args={[0.12, 0.03, 0.08]} /></mesh>)}
    {POSTS.map((z0, i) => { const z = wrapZ(z0 + 7, dist); return <group key={'p' + i} position={[ROAD_X0 - 1.0, 0, z]}>
      <mesh position={[0, 0.5, 0]} material={toon('#d8d4c8')}><boxGeometry args={[0.08, 1.0, 0.08]} /></mesh>
      <mesh position={[0, 0.88, 0.045]} material={flat('#ffb04a')}><boxGeometry args={[0.06, 0.12, 0.01]} /></mesh></group>; })}
    {/* distant ridge (no fog): the horizon line */}
    {[-140, -80, -20, 40, 100, 160].map((x, i) => <mesh key={'r' + i} position={[x, 0, 330 + (i % 2) * 40]} scale={[70 + (i % 3) * 20, 48 + (i % 2) * 22, 30]} material={flat('#0e1624', {fog: false})}><coneGeometry args={[1, 1, 5]} /></mesh>)}
  </>);
};

// ---------------- the truck ----------------
export const TRUCK = {body: '#5a6270', trim: '#c9c2b0', dark: '#191d24', seat: '#5a4a3e', tyre: '#141619'};
export const SEAT_Z = -0.3, SEAT_X = 0.45, SEAT_PY = 0.51;          // sitters: p = [+-SEAT_X, SEAT_PY, SEAT_Z] (hips land on the cushion)
export const DASHCAM: V3 = [0, 1.98, 0.5];                           // the dash cam device (screen faces the cab, -z)
export const PASS_WIN: V3 = [-0.99, 1.72, 0.0];                       // passenger window centre
export const PASS_HANDLE: V3 = [-1.02, 1.2, 0.55];                    // passenger door handle
const glassM = () => mat('glass', () => new THREE.MeshBasicMaterial({color: '#9cc0d8', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide}));
const WS_ROT = -0.41, WS_C: V3 = [0, 1.725, 0.735];
export const HOOD_HAND: V3 = [-0.36, 1.296, 1.62];   // the plant: a handprint on the hood, passenger side (in the dash cam's view)
export type TruckP = {dist: number; t: number; screen: THREE.Texture; hand: number; handRed: number; handle: number};
export const Truck: React.FC<{p: TruckP}> = ({p}) => {
  const B = TRUCK, spin = p.dist / 0.42, bob = 0.008 * Math.sin(p.t * 9.1) + 0.006 * Math.sin(p.t * 5.3 + 1);
  const ht = tex('hand', handTex);
  return (
    <group position={[0, bob, 0]}>
      {/* chassis, hood, bumper, grille, lights */}
      <IBox p={[0, 0.62, -0.2]} s={[1.86, 0.18, 5.2]} c={B.dark} ink={0} />
      <IBox p={[0, 0.98, 1.72]} s={[1.96, 0.62, 1.6]} c={B.body} />
      <IBox p={[0, 0.72, 2.6]} s={[2.0, 0.28, 0.16]} c={B.trim} />
      <IBox p={[0, 1.02, 2.53]} s={[1.3, 0.34, 0.04]} c={B.dark} ink={0.012} />
      {[-0.72, 0.72].map((x) => <mesh key={x} position={[x, 1.05, 2.535]} material={flat('#fff3c4')}><boxGeometry args={[0.32, 0.2, 0.03]} /></mesh>)}
      {[-0.85, 0.85].map((x) => <mesh key={'t' + x} position={[x, 1.1, -2.945]} material={flat('#c4192b')}><boxGeometry args={[0.18, 0.26, 0.03]} /></mesh>)}
      {/* cab: floor, doors, dash, back wall, roof, pillars, glass */}
      <IBox p={[0, 0.72, 0.15]} s={[1.9, 0.06, 1.5]} c={B.dark} ink={0} />
      <IBox p={[0.97, 0.99, 0.15]} s={[0.06, 0.62, 1.5]} c={B.body} />
      <IBox p={[-0.97, 0.99, 0.15]} s={[0.06, 0.62, 1.5]} c={B.body} />
      <mesh position={PASS_HANDLE} material={p.handle > 0 ? flat('#ff2a3c') : toon(B.trim)}><boxGeometry args={[0.04, 0.05, 0.2]} /></mesh>
      {p.handle > 0 && <mesh position={PASS_HANDLE} material={flat('#ff2a3c', {transparent: true, opacity: 0.35 * p.handle})}><boxGeometry args={[0.09, 0.14, 0.34]} /></mesh>}
      <IBox p={[0, 1.22, 0.8]} s={[1.86, 0.3, 0.26]} c="#20252d" ink={0.012} />
      <mesh position={[0.45, 1.3, 0.665]} material={flat('#3fd0c2')}><boxGeometry args={[0.32, 0.1, 0.01]} /></mesh>
      <mesh position={[0.45, 1.44, 0.5]} rotation={[-1.05, 0, 0]} material={toon('#15181d')}><torusGeometry args={[0.19, 0.022, 8, 28]} /></mesh>
      <IBox p={[0, 1.0, -0.63]} s={[1.96, 0.6, 0.06]} c={B.body} />
      <mesh position={[0, 1.72, -0.63]} material={glassM()}><boxGeometry args={[1.8, 0.62, 0.02]} /></mesh>
      <IBox p={[0, 2.18, -0.05]} s={[1.98, 0.07, 1.22]} c={B.body} />
      {[-0.96, 0.96].map((x) => <IBox key={'a' + x} p={[x, 1.725, 0.735]} s={[0.07, 0.93, 0.08]} r={[WS_ROT, 0, 0]} c={B.body} ink={0.014} />)}
      {[-0.96, 0.96].map((x) => <IBox key={'b' + x} p={[x, 1.72, -0.6]} s={[0.07, 0.9, 0.08]} c={B.body} ink={0.014} />)}
      <mesh position={WS_C} rotation={[WS_ROT, 0, 0]} material={glassM()}><boxGeometry args={[1.86, 0.93, 0.02]} /></mesh>
      {[-0.985, 0.985].map((x) => <mesh key={'w' + x} position={[x, 1.72, 0.0]} material={glassM()}><boxGeometry args={[0.02, 0.86, 1.12]} /></mesh>)}
      {/* the plant: a faint handprint low on the passenger side of the windshield (the callback lights it red) */}
      {p.hand > 0 && <group position={HOOD_HAND} rotation={[-Math.PI / 2, 0, 0]}><mesh rotation={[0, 0, Math.PI + 0.35]}
        material={mat('handM' + p.handRed.toFixed(2) + p.hand.toFixed(2), () => new THREE.MeshBasicMaterial({map: ht, transparent: true, depthWrite: false, opacity: p.hand,
          color: new THREE.Color('#cfd6dd').lerp(new THREE.Color('#ff2a3c'), p.handRed)}))}><planeGeometry args={[0.34, 0.34]} /></mesh></group>}
      {/* bench seat */}
      <IBox p={[0, 0.86, -0.32]} s={[1.8, 0.3, 0.52]} c={B.seat} ink={0.012} />
      <IBox p={[0, 1.3, -0.54]} s={[1.8, 0.7, 0.12]} c={B.seat} ink={0.012} />
      {/* mirrors */}
      {[-1, 1].map((s) => <group key={'m' + s} position={[s * 1.16, 1.55, 0.82]}>
        <IBox p={[-s * 0.08, -0.05, 0]} s={[0.16, 0.04, 0.04]} c={B.dark} ink={0.008} />
        <IBox p={[0, 0, 0]} s={[0.07, 0.28, 0.2]} c={B.dark} ink={0.012} />
        {s < 0 && <IBox p={[0, 0, -0.06]} s={[0.2, 0.29, 0.08]} c={B.dark} ink={0.01} />}
        {s > 0 ? <mesh position={[0, 0, -0.105]} material={flat('#5d7186')}><boxGeometry args={[0.05, 0.24, 0.01]} /></mesh>
          : <mesh position={[0, 0, -0.106]} rotation={[0, Math.PI, 0]} material={mat('mirrorM', () => new THREE.MeshBasicMaterial({map: tex('mirror', mirrorTex), toneMapped: false}))}><planeGeometry args={[0.17, 0.25]} /></mesh>}</group>)}
      {/* dash cam device on the windshield, its screen faces the cab */}
      <group position={DASHCAM}>
        <IBox p={[0, 0.06, 0.02]} s={[0.04, 0.08, 0.04]} c={B.dark} ink={0.006} />
        <IBox p={[0, 0, 0]} s={[0.17, 0.1, 0.06]} c="#121418" ink={0.008} />
        <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]} material={mat('scr' + p.screen.uuid, () => new THREE.MeshBasicMaterial({map: p.screen, toneMapped: false}))}><planeGeometry args={[0.145, 0.078]} /></mesh>
      </group>
      {/* bed */}
      <IBox p={[0, 0.88, -1.85]} s={[1.9, 0.06, 2.1]} c={B.dark} ink={0} />
      {[-0.95, 0.95].map((x) => <IBox key={'bs' + x} p={[x, 1.07, -1.85]} s={[0.06, 0.5, 2.1]} c={B.body} />)}
      <IBox p={[0, 1.07, -2.9]} s={[1.9, 0.5, 0.06]} c={B.body} />
      {/* wheels */}
      {[[0.92, 1.65], [-0.92, 1.65], [0.92, -1.95], [-0.92, -1.95]].map(([x, z]) => <group key={'wh' + x + z} position={[x, 0.42, z]} rotation={[spin, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={toon(B.tyre)} castShadow><cylinderGeometry args={[0.42, 0.42, 0.3, 18]} /></mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} material={inkMat()}><cylinderGeometry args={[0.44, 0.44, 0.32, 18]} /></mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[x > 0 ? 0.155 : -0.155, 0, 0]} material={toon('#8a8f96')}><cylinderGeometry args={[0.2, 0.2, 0.02, 6]} /></mesh></group>)}
    </group>);
};

/** the dash cam's own screen: REC view or the LOCKED CLIPS menu (canvas texture, redrawn only when the state changes) */
export type ScreenS = {page: 'rec' | 'menu'; locked: number; thumbs: number; lock: boolean; red: boolean; blink: boolean};
const SCREENS = new Map<string, THREE.CanvasTexture>();
export function dashScreen(s: ScreenS) {
  const k = JSON.stringify(s); let t = SCREENS.get(k); if (t) return t;
  const c = document.createElement('canvas'); c.width = 290; c.height = 156; const g = c.getContext('2d')!;
  g.fillStyle = '#0a0d10'; g.fillRect(0, 0, 290, 156); g.font = 'bold 16px monospace';
  if (s.page === 'rec') {
    const gr = g.createLinearGradient(0, 0, 0, 156); gr.addColorStop(0, '#0c1422'); gr.addColorStop(0.55, '#17202c'); gr.addColorStop(1, '#262a2c'); g.fillStyle = gr; g.fillRect(0, 0, 290, 156);
    g.fillStyle = '#3a3f44'; g.beginPath(); g.moveTo(120, 80); g.lineTo(170, 80); g.lineTo(290, 156); g.lineTo(0, 156); g.fill();
    if (s.lock) { g.fillStyle = '#ff3b4a'; g.fillRect(10, 10, 14, 12); g.strokeStyle = '#ff3b4a'; g.lineWidth = 3; g.beginPath(); g.arc(17, 10, 5, Math.PI, 0); g.stroke(); g.fillText('LOCKED', 30, 22); }
    else { if (s.blink) { g.fillStyle = '#ff3b4a'; g.beginPath(); g.arc(17, 16, 6, 0, 7); g.fill(); } g.fillStyle = '#e8e8e8'; g.fillText('REC', 30, 22); }
  } else {
    g.fillStyle = '#9aa6b2'; g.fillText('LOOP REC   ON', 12, 24); g.fillText('G-SENSOR   HIGH', 12, 46);
    g.fillStyle = s.red ? '#ff3b4a' : '#e8e8e8'; g.font = 'bold 22px monospace'; g.fillText(`LOCKED CLIPS: ${s.locked}`, 12, 76);
    for (let i = 0; i < s.thumbs; i++) { const x = 10 + (i % 6) * 46, y = 88 + Math.floor(i / 6) * 32; g.fillStyle = '#1b2430'; g.fillRect(x, y, 42, 28);
      g.fillStyle = '#cfd6dd'; g.beginPath(); g.ellipse(x + 21, y + 17, 6, 7, 0, 0, 7); g.fill(); for (let k = 0; k < 4; k++) g.fillRect(x + 14 + k * 4, y + 4, 2.5, 8); g.strokeStyle = '#ff3b4a'; g.lineWidth = 1.5; g.strokeRect(x, y, 42, 28); }
  }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; SCREENS.set(k, t); return t;
}

/** checker boxes [x0 x1 y0 y1 z0 z1 name]: solid truck parts (glass is NOT solid: cameras may look and travel through it) */
export function truckSolids(): [number, number, number, number, number, number, string][] {
  return [[-0.98, 0.98, 0.55, 1.29, 0.92, 2.68, 'truck hood'], [-0.95, 0.95, 0.53, 0.88, -2.93, -0.7, 'truck bed floor'],
    [-1.0, -0.94, 0.68, 1.3, -0.6, 0.9, 'passenger door'], [0.94, 1.0, 0.68, 1.3, -0.6, 0.9, 'driver door'],
    [-0.99, 0.99, 2.14, 2.22, -0.66, 0.56, 'truck roof'], [-0.98, 0.98, 0.7, 1.3, -0.66, -0.6, 'cab back wall'],
    [-0.93, 0.93, 1.07, 1.37, 0.67, 0.93, 'dashboard'], [-0.9, 0.9, 0.71, 1.01, -0.58, -0.06, 'seat']];
}
