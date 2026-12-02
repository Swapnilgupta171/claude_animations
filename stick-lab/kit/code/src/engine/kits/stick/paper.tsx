// STICK-LAB kit (2026-11-26): a bare cream "paper" stage for stick-man reels.
// Props are simple toon solids with dark ink edges (hand-drawn look); story symbols (speech bubbles, tags, cards,
// a phone screen, gold dots) are canvas textures on camera-facing cards.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';

export const INK = '#241726';
export const PAPER = '#f3ead8', FLOOR = '#e9dcc2', WARM = '#d0532f', GOLD = '#f2b234', SOFT = '#a9c4ee';
type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ---------- materials + inked solids ----------
const toon = new Map<string, THREE.Material>();
export const tm = (c: string) => { let m = toon.get(c); if (!m) { m = lookToon({color: c}); toon.set(c, m); } return m; };
const lineMat = new THREE.LineBasicMaterial({color: INK});
const boxes = new Map<string, {g: THREE.BoxGeometry; e: THREE.EdgesGeometry}>();
const cyls = new Map<string, {g: THREE.CylinderGeometry; e: THREE.EdgesGeometry}>();
/** a box with ink edges: centre p, size s */
export const IBox: React.FC<{p: V3; s: V3; c: string; ry?: number; edges?: boolean}> = ({p, s, c, ry = 0, edges = true}) => {
  const k = s.join(','); let b = boxes.get(k); if (!b) { const g = new THREE.BoxGeometry(...s); b = {g, e: new THREE.EdgesGeometry(g)}; boxes.set(k, b); }
  return <group position={p} rotation={[0, ry, 0]}><mesh geometry={b.g} material={tm(c)} castShadow receiveShadow />{edges && <lineSegments geometry={b.e} material={lineMat} />}</group>;
};
export const ICyl: React.FC<{p: V3; r: number; h: number; c: string; r2?: number}> = ({p, r, h, c, r2}) => {
  const k = `${r},${h},${r2}`; let b = cyls.get(k); if (!b) { const g = new THREE.CylinderGeometry(r2 ?? r, r, h, 20); b = {g, e: new THREE.EdgesGeometry(g, 30)}; cyls.set(k, b); }
  return <group position={p}><mesh geometry={b.g} material={tm(c)} castShadow receiveShadow /><lineSegments geometry={b.e} material={lineMat} /></group>;
};

// ---------- the paper world ----------
export const Paper: React.FC = () => (<>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0, 0]} receiveShadow material={tm(FLOOR)}><planeGeometry args={[60, 30]} /></mesh>
  <mesh position={[3, 6, -2.2]} receiveShadow material={tm(PAPER)}><planeGeometry args={[60, 12]} /></mesh>
  <mesh position={[3, 0.004, -2.19]}><boxGeometry args={[60, 0.012, 0.02]} /><meshBasicMaterial color={INK} /></mesh>
</>);

/** café: a small round table, two cups */
export const Cafe: React.FC<{x: number}> = ({x}) => (<>
  <ICyl p={[x, 0.24, -0.15]} r={0.035} h={0.48} c="#8a5a32" />
  <ICyl p={[x, 0.49, -0.15]} r={0.34} h={0.03} c="#fbf3e0" />
  <ICyl p={[x - 0.14, 0.535, -0.12]} r={0.035} h={0.06} c="#ffffff" r2={0.042} />
  <ICyl p={[x + 0.15, 0.535, -0.18]} r={0.035} h={0.06} c="#ffffff" r2={0.042} />
  <IBox p={[x, 1.55, -2.17]} s={[1.0, 0.8, 0.03]} c="#cfe0f2" /><IBox p={[x, 1.55, -2.15]} s={[0.03, 0.8, 0.02]} c={INK} edges={false} /><IBox p={[x, 1.55, -2.15]} s={[1.0, 0.03, 0.02]} c={INK} edges={false} />
</>);

/** home: sofa, side table + lamp, window */
export const Home: React.FC<{x: number; night: number}> = ({x, night}) => (<>
  <IBox p={[x, 0.22, -0.55]} s={[1.5, 0.44, 0.55]} c="#7a8fb8" />
  <IBox p={[x, 0.52, -0.78]} s={[1.5, 0.3, 0.14]} c="#6c80aa" />
  <IBox p={[x - 0.8, 0.29, -0.55]} s={[0.12, 0.4, 0.55]} c="#6c80aa" /><IBox p={[x + 0.8, 0.29, -0.55]} s={[0.12, 0.4, 0.55]} c="#6c80aa" />
  <IBox p={[x + 1.15, 0.25, -0.35]} s={[0.36, 0.5, 0.36]} c="#c8a070" />
  <ICyl p={[x - 1.25, 0.6, -0.7]} r={0.02} h={1.2} c={INK} /><ICyl p={[x - 1.25, 1.28, -0.7]} r={0.12} r2={0.2} h={0.2} c={night > 0.5 ? '#ffe2a0' : '#f4ead6'} />
  <IBox p={[x + 0.2, 1.65, -2.17]} s={[1.2, 0.85, 0.03]} c={night > 0.5 ? '#2f3d66' : '#cfe0f2'} />
  <IBox p={[x + 0.2, 1.65, -2.15]} s={[0.03, 0.85, 0.02]} c={INK} edges={false} /><IBox p={[x + 0.2, 1.65, -2.15]} s={[1.2, 0.03, 0.02]} c={INK} edges={false} />
</>);

// ---------- canvas cards ----------
type G = CanvasRenderingContext2D;
const texCache = new Map<string, THREE.CanvasTexture>();
function ctex(key: string, w: number, h: number, draw: (g: G) => void) {
  let t = texCache.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; draw(g);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(key, t); return t;
}
const rr = (g: G, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
/** a camera-facing card of width w (m), texture aspect from px size; pivot at its bottom centre */
const Card: React.FC<{p: V3; w: number; px: [number, number]; tex: THREE.Texture; cam: THREE.Vector3; s?: number}> = ({p, w, px, tex, cam, s = 1}) => {
  const h = w * px[1] / px[0], yaw = Math.atan2(cam.x - p[0], cam.z - p[2]);
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, toneMapped: false}), [tex]);
  if (s <= 0.001) return null;
  return <group position={p} rotation={[0, yaw, 0]} scale={[s, s, s]}><mesh position={[0, h / 2, 0]} material={m} renderOrder={5}><planeGeometry args={[w, h]} /></mesh></group>;
};
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };

/** speech bubble (text, crossed out by the red strike as cross 0..1) */
export const Bubble: React.FC<{p: V3; text: string; cam: THREE.Vector3; k: number; cross?: number; w?: number; warm?: boolean}> = ({p, text, cam, k, cross = 0, w = 0.62, warm}) => {
  const q = Math.round(cl(cross) * 10);
  const tex = ctex(`bub:${text}:${q}:${warm}`, 640, 360, (g) => {
    g.lineJoin = 'round'; rr(g, 20, 20, 600, 230, 110); g.moveTo(250, 248); g.lineTo(215, 330); g.lineTo(330, 248);
    g.fillStyle = warm ? '#fff4dc' : '#ffffff'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.font = '900 84px "Arial Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text.toUpperCase(), 320, 137, 540);
    if (q > 0) { g.strokeStyle = WARM; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, 190); g.lineTo(70 + 500 * q / 10, 190 - 110 * q / 10); g.stroke(); }
  });
  return <Card p={p} w={w} px={[640, 360]} tex={tex} cam={cam} s={pop(k)} />;
};
/** paper tag hanging on a string (label crossed by cross 0..1) */
export const Tag: React.FC<{p: V3; text: string; cam: THREE.Vector3; k: number; cross?: number}> = ({p, text, cam, k, cross = 0}) => {
  const q = Math.round(cl(cross) * 10);
  const tex = ctex(`tag:${text}:${q}`, 640, 420, (g) => {
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(320, 0); g.lineTo(320, 150); g.stroke();
    g.beginPath(); g.moveTo(90, 160); g.lineTo(550, 160); g.lineTo(600, 280); g.lineTo(550, 400); g.lineTo(90, 400); g.closePath(); g.fillStyle = '#fbf3e0'; g.fill(); g.lineWidth = 12; g.stroke();
    g.beginPath(); g.arc(320, 160, 14, 0, 7); g.fillStyle = WARM; g.fill();
    g.fillStyle = INK; g.font = '900 86px "Arial Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text.toUpperCase(), 330, 285, 470);
    if (q > 0) { g.strokeStyle = WARM; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(120, 320); g.lineTo(120 + 440 * q / 10, 320 - 80 * q / 10); g.stroke(); }
  });
  return <Card p={p} w={0.7} px={[640, 420]} tex={tex} cam={cam} s={pop(k)} />;
};

/** pin board with up to 3 cards (face / clock / broken heart) that pin up one by one, then red threads connect them */
const ICONS = ['face', 'clock', 'heart'] as const;
function icon(g: G, kind: string) {
  g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'round';
  if (kind === 'face') { g.beginPath(); g.arc(160, 150, 70, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.fillStyle = INK; for (const x of [135, 185]) { g.beginPath(); g.arc(x, 140, 9, 0, 7); g.fill(); } g.beginPath(); g.moveTo(130, 185); g.lineTo(190, 178); g.stroke(); }
  if (kind === 'clock') { g.beginPath(); g.arc(160, 150, 72, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(160, 150); g.lineTo(160, 100); g.moveTo(160, 150); g.lineTo(195, 165); g.stroke(); }
  if (kind === 'heart') { g.beginPath(); g.moveTo(160, 225); g.bezierCurveTo(60, 160, 80, 70, 160, 110); g.bezierCurveTo(240, 70, 260, 160, 160, 225); g.fillStyle = WARM; g.fill(); g.stroke(); g.beginPath(); g.moveTo(160, 112); g.lineTo(145, 150); g.lineTo(172, 170); g.lineTo(152, 215); g.strokeStyle = '#fbf3e0'; g.lineWidth = 10; g.stroke(); }
}
export const BOARD = {c: [0, 1.25, -2.12] as V3, w: 1.7, h: 1.1};
export const boardCard = (x: number, i: number): V3 => [x + [-0.5, 0.48, -0.05][i], BOARD.c[1] + [0.2, 0.22, -0.25][i], BOARD.c[2] + 0.05];
export const Board: React.FC<{x: number; pins: number[]; link: number}> = ({x, pins, link}) => {
  const cards = ICONS.map((k) => ctex(`card:${k}`, 320, 300, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(8, 8, 304, 284); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(8, 8, 304, 284); icon(g, k); g.beginPath(); g.arc(160, 26, 14, 0, 7); g.fillStyle = WARM; g.fill(); }));
  const P = [0, 1, 2].map((i) => boardCard(x, i));
  const thread = (a: V3, b: V3, k: number) => { if (k <= 0) return null; const dx = (b[0] - a[0]) * k, dy = (b[1] - a[1]) * k, L = Math.hypot(dx, dy);
    return <mesh position={[a[0] + dx / 2, a[1] + dy / 2, a[2] + 0.02]} rotation={[0, 0, Math.atan2(dy, dx)]}><boxGeometry args={[L, 0.014, 0.004]} /><meshBasicMaterial color={WARM} /></mesh>; };
  return (<>
    <IBox p={[x, BOARD.c[1], BOARD.c[2] - 0.02]} s={[BOARD.w + 0.1, BOARD.h + 0.1, 0.04]} c="#8a5a32" />
    <IBox p={[x, BOARD.c[1], BOARD.c[2]]} s={[BOARD.w, BOARD.h, 0.03]} c="#c9a274" />
    {P.map((p, i) => pins[i] > 0.001 && <mesh key={i} position={[p[0], p[1] + 0.12 * (1 - pop(pins[i])), p[2]]} scale={[pop(pins[i]), pop(pins[i]), 1]}><planeGeometry args={[0.36, 0.34]} /><meshBasicMaterial map={cards[i]} toneMapped={false} /></mesh>)}
    {thread(P[0], P[1], cl(link * 2))}{thread(P[1], P[2], cl(link * 2 - 1))}{thread(P[2], P[0], cl(link * 2 - 1))}
  </>);
};

/** the phone on the side table: incoming texts (msg 0..2), then typed + deleted reply (typed 0..1), face down (down 0..1) */
export const PHONE = {w: 0.15, h: 0.27};
export const Phone: React.FC<{p: V3; msg: number; typed: number; down: number; from: string; texts: [string, string]; reply: string}> = ({p, msg, typed, down, from, texts, reply}) => {
  const n = Math.round(typed * 20), m = Math.round(cl(msg, 0, 2) * 10), blink = 0;
  const scr = ctex(`phone:${m}:${n}:${from}`, 300, 540, (g) => {
    g.fillStyle = '#1d2238'; g.fillRect(0, 0, 300, 540);
    g.fillStyle = '#f4ead6'; g.font = '700 54px Georgia'; g.textAlign = 'center'; g.fillText('11:48', 150, 80); g.font = '24px Georgia'; g.fillText(from, 150, 112); g.textAlign = 'left';
    texts.forEach((t, i) => { const a = cl(m / 10 - i); if (a <= 0) return; g.globalAlpha = a; rr(g, 18, 150 + i * 78, 264, 60, 26); g.fillStyle = '#e8e2d4'; g.fill(); g.fillStyle = INK; g.font = '700 25px Georgia'; g.fillText(t, 34, 188 + i * 78, 236); g.globalAlpha = 1; });
    if (n > 0) { const k = n <= 12 ? n / 12 : 1 - (n - 12) / 8, s = reply.slice(0, Math.round(reply.length * k));
      g.fillStyle = '#f4ead6'; g.fillRect(18, 470, 264, 2); g.font = '700 25px Georgia'; g.fillText(s + (blink ? '' : '|'), 22, 455, 260); }
  });
  const tilt = -Math.PI / 2 * 0.0 - (Math.PI / 2) * cl(down) * 0.98;
  return (<group position={p}>
    <group rotation={[tilt - 0.35, 0, 0]}>
      <IBox p={[0, PHONE.h / 2, 0]} s={[PHONE.w + 0.02, PHONE.h + 0.02, 0.015]} c="#2a2f45" />
      {down < 0.5 && <mesh position={[0, PHONE.h / 2, 0.009]}><planeGeometry args={[PHONE.w, PHONE.h]} /><meshBasicMaterial map={scr} toneMapped={false} /></mesh>}
    </group>
  </group>);
};

/** gold dots that appear one by one and join into a small constellation (k 0..1) */
export const Dots: React.FC<{p: V3; k: number}> = ({p, k}) => {
  const pts: V3[] = [[-0.22, 0.05, 0], [-0.08, 0.2, 0], [0.1, 0.12, 0], [0.24, 0.26, 0], [0.04, -0.04, 0]];
  return (<group position={p}>
    {pts.map((q, i) => { const a = cl(k * 7 - i); return a > 0 && <mesh key={i} position={q} scale={pop(a)}><sphereGeometry args={[0.03, 14, 10]} /><meshBasicMaterial color={GOLD} toneMapped={false} /></mesh>; })}
    {pts.slice(1).map((q, i) => { const a = cl(k * 7 - 5 - i * 0.4); if (a <= 0) return null; const s = pts[i], dx = (q[0] - s[0]) * a, dy = (q[1] - s[1]) * a;
      return <mesh key={'l' + i} position={[s[0] + dx / 2, s[1] + dy / 2, 0]} rotation={[0, 0, Math.atan2(dy, dx)]}><boxGeometry args={[Math.hypot(dx, dy), 0.008, 0.004]} /><meshBasicMaterial color={GOLD} toneMapped={false} /></mesh>; })}
  </group>);
};
