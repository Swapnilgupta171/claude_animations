// NW3D HORROR HEAD: the entity's one face (the scare). Replaces the cartoon head + features for the scare frames.
// Style taken from the user's references: a sketched, charcoal-grey head (lighter centre, dark scribbled rim),
// two huge HOLLOW eyes (soot-black smudged sockets around flat white discs, no pupils, uneven sizes), an ear-to-ear
// STITCHED grin, scratches, and dark-red blood specks. Monochrome except the blood. Drawn on its own canvas (no ink
// ribbon pass) so the hatching stays thin and scratchy. Same frame as headTex: anchor = head centre.
import * as THREE from 'three';
import type {PartTex} from './charparts';

const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
const cache = new Map<string, PartTex>();

/** rx, ry = the head radii of the cartoon head this replaces (m) */
export function horrorHeadTex(rx: number, ry: number): PartTex {
  const key = `horror:${rx.toFixed(3)}:${ry.toFixed(3)}`, hit = cache.get(key); if (hit) return hit;
  const w = rx * 2.8, h = ry * 3.0, ax = rx * 1.4, ay = ry * 1.6, ppm = 2200;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * ppm); c.height = Math.ceil(h * ppm);
  const g = c.getContext('2d')!; g.lineCap = 'round'; g.lineJoin = 'round';
  g.translate(ax * ppm, ay * ppm); g.scale(ppm, ppm);
  // the head reads rounder than the cartoon egg, wide at the brow, tilted (reference 1)
  const R = Math.min(rx * 1.22, ry * 1.12), RX = R * 1.0, RY = R * 1.12, TILT = -0.16;
  g.rotate(TILT);
  const shape = (j = 0, s = 1) => { g.beginPath(); const n = 64;
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, wob = 1 + (rnd(i * 3 + j) - 0.5) * 0.025 * s;
      const bulge = 1 + 0.07 * Math.max(0, -Math.sin(a));   // wider brow
      const x = Math.cos(a) * RX * wob * bulge, y = Math.sin(a) * RY * wob;
      if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); };
  // soot halo just inside the alpha cut (opaque) - gives the dark ragged rim
  shape(); g.fillStyle = '#121012'; g.fill();
  // skin: lighter in the middle, dark at the rim
  g.save(); shape(0, 0); g.clip();
  const sk = g.createRadialGradient(-RX * 0.18, -RY * 0.25, R * 0.1, 0, 0, R * 1.08);
  sk.addColorStop(0, '#c9c6c0'); sk.addColorStop(0.4, '#9a9792'); sk.addColorStop(0.75, '#57544f'); sk.addColorStop(1, '#262325');
  g.translate(0, 0); g.beginPath(); g.arc(0, 0, R * 1.3, 0, 7); g.fillStyle = sk; g.fill();
  // paper grain
  for (let i = 0; i < 9000; i++) { const x = (rnd(i) - 0.5) * RX * 2.2, y = (rnd(i + 0.5) - 0.5) * RY * 2.2, d = rnd(i + 0.7);
    g.fillStyle = d > 0.55 ? `rgba(20,18,20,${0.05 + rnd(i + 0.2) * 0.12})` : `rgba(255,255,255,${0.03 + rnd(i + 0.3) * 0.06})`; g.fillRect(x, y, 0.0025, 0.0025); }
  // scribbled hatching along the rim (charcoal strokes following the curve)
  g.lineWidth = 0.0022;
  for (let i = 0; i < 260; i++) { const a = rnd(i * 7) * Math.PI * 2, r0 = 0.78 + rnd(i * 7 + 1) * 0.2, len = 0.15 + rnd(i * 7 + 2) * 0.35;
    g.strokeStyle = `rgba(14,12,14,${0.18 + rnd(i * 7 + 3) * 0.35})`; g.beginPath();
    for (let k = 0; k <= 6; k++) { const aa = a + (k / 6) * len, rr = r0 + (rnd(i * 7 + k) - 0.5) * 0.03; const x = Math.cos(aa) * RX * rr, y = Math.sin(aa) * RY * rr; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke(); }
  // the stitched grin: one long thin slit, ear to ear, corners hooked up, stitches across it
  const MY = RY * 0.42, MW = RX * 0.82;
  const mouthY = (x: number) => MY + 0.06 * R * Math.cos((x / MW) * Math.PI * 0.5) - 0.2 * R * Math.pow(Math.abs(x / MW), 3.2);
  g.strokeStyle = 'rgba(30,26,28,.35)'; g.lineWidth = 0.012; g.beginPath(); for (let k = 0; k <= 50; k++) { const x = -MW + (k / 50) * MW * 2; const y = mouthY(x) + 0.006; if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
  g.strokeStyle = '#0c0a0c'; g.lineWidth = 0.0065; g.beginPath(); for (let k = 0; k <= 50; k++) { const x = -MW + (k / 50) * MW * 2; const y = mouthY(x) + (rnd(k) - 0.5) * 0.002; if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
  const NS = 17; g.lineWidth = 0.0042;
  for (let i = 0; i < NS; i++) { const x = -MW * 0.94 + (i / (NS - 1)) * MW * 1.88, y = mouthY(x), L = R * (0.07 + rnd(i * 5) * 0.035), a = (rnd(i * 5 + 1) - 0.5) * 0.5;
    g.strokeStyle = '#141114'; g.beginPath(); g.moveTo(x - Math.sin(a) * L, y - Math.cos(a) * L); g.lineTo(x + Math.sin(a) * L, y + Math.cos(a) * L); g.stroke(); }
  // scratches
  g.lineWidth = 0.0018; g.strokeStyle = 'rgba(16,14,16,.6)';
  for (let i = 0; i < 9; i++) { let x = (rnd(i * 13) - 0.5) * RX * 1.4, y = (rnd(i * 13 + 1) - 0.5) * RY * 1.4; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (rnd(i * 13 + k + 2) - 0.5) * R * 0.12; y += R * (0.03 + rnd(i + k) * 0.05); g.lineTo(x, y); } g.stroke(); }
  // blood: dark-red specks (denser on one cheek and under the mouth) + one drip from the mouth corner
  for (let i = 0; i < 70; i++) { const cl = rnd(i * 17) < 0.5, x = cl ? RX * (0.15 + rnd(i * 17 + 1) * 0.6) : (rnd(i * 17 + 1) - 0.5) * RX * 1.8, y = cl ? RY * (0.1 + rnd(i * 17 + 2) * 0.6) : (rnd(i * 17 + 2) - 0.5) * RY * 1.8;
    const r = 0.002 + Math.pow(rnd(i * 17 + 3), 3) * 0.012; g.fillStyle = rnd(i) > 0.4 ? 'rgba(122,12,18,.9)' : 'rgba(70,6,10,.85)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  { const x0 = MW * 0.86, y0 = mouthY(x0); g.fillStyle = 'rgba(105,8,14,.92)'; g.beginPath(); g.moveTo(x0 - 0.006, y0); g.quadraticCurveTo(x0 - 0.004, y0 + R * 0.25, x0, y0 + R * 0.32); g.quadraticCurveTo(x0 + 0.004, y0 + R * 0.25, x0 + 0.006, y0); g.fill();
    g.beginPath(); g.arc(x0, y0 + R * 0.32, 0.007, 0, 7); g.fill(); }
  // eyes: big soot sockets, flat white discs (no pupils), the left one bigger and lower
  const EYES: [number, number, number][] = [[-RX * 0.36, -RY * 0.1, R * 0.27], [RX * 0.33, -RY * 0.04, R * 0.23]];
  for (const [ex, ey, er] of EYES) {
    const so = g.createRadialGradient(ex, ey, er * 0.9, ex, ey, er * 1.85);
    so.addColorStop(0, 'rgba(6,5,6,1)'); so.addColorStop(0.45, 'rgba(10,9,10,.85)'); so.addColorStop(1, 'rgba(10,9,10,0)');
    g.fillStyle = so; g.beginPath(); g.arc(ex, ey, er * 1.9, 0, 7); g.fill();
    // ragged socket rim strokes
    g.lineWidth = 0.003; for (let k = 0; k < 40; k++) { const a = rnd(ex * 100 + k) * 7, r = er * (1.05 + rnd(k + ey * 50) * 0.35);
      g.strokeStyle = 'rgba(8,7,8,.55)'; g.beginPath(); g.arc(ex, ey, r, a, a + 0.5 + rnd(k) * 0.8); g.stroke(); }
    g.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * Math.PI * 2, r = er * (1 + (rnd(k + ex * 31) - 0.5) * 0.05); const x = ex + Math.cos(a) * r, y = ey + Math.sin(a) * r * 0.96; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
    g.closePath(); g.fillStyle = '#fbfbf7'; g.fill();
    const sh = g.createLinearGradient(ex, ey - er, ex, ey); sh.addColorStop(0, 'rgba(60,58,60,.35)'); sh.addColorStop(1, 'rgba(60,58,60,0)'); g.fillStyle = sh; g.fill();
  }
  g.restore();
  // loose sketchy outline passes
  for (let j = 0; j < 3; j++) { shape(j * 11 + 5, 2.2); g.lineWidth = 0.006 - j * 0.0015; g.strokeStyle = `rgba(10,8,10,${0.9 - j * 0.25})`; g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const p = {key, tex: t, w, h, ax, ay}; cache.set(key, p); return p;
}
