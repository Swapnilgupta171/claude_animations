// Style test: "The promise vs the box" (script Step 3.2) in the Data Physicalization style.
// 148 copper coins (1 coin = $1, a brass coin every 10th as the built-in ruler) stacked on a walnut slab,
// next to the Skims calendar box. render(t): coins cascade 0.4–3.4 s, camera creeps, readings and verdict land after.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makePost } from './post.js';
import { clamp, seg, eo, lerp, hash, track } from './lib.js';

const W = 1920, H = 1080;
const BG = new THREE.Color('#c4beb4');
const INK = '#1c1d20', INK2 = 'rgba(28,29,32,.64)', ACC = '#d4521c';
const PRICE = 148, TH = .0118, CR = .17, BRASS_EVERY = 10;
const SX = -.62, SZ = .05;            // coin stack position
const BX = .62, BZ = -.02, BW = .92, BH = .66, BD = .5;   // calendar box
const SLAB_H = .1;

await Promise.all(['200 150px Inter', '300 50px Inter', '400 26px Inter', '500 44px Inter', '500 22px "JetBrains Mono"', '400 20px "JetBrains Mono"'].map(f => document.fonts.load(f)));
await document.fonts.ready;

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = BG.clone(); scene.fog = new THREE.Fog(BG.clone(), 18, 40);
const camera = new THREE.PerspectiveCamera(22, W / H, .05, 80);
const post = makePost(renderer, scene, camera, W, H, { ssaa: new URLSearchParams(location.search).has('preview') ? 1 : 2, ao: true, aoRadius: .1, aoThickness: .4, aoScale: 1.5, aoAmt: .45 });
post.bloom.strength = .06; post.bloom.threshold = 1.6;
post.vig.uniforms.amt.value = .3; post.vig.uniforms.warm.value = .22; post.vig.uniforms.contrast.value = .16;

// ——— studio: room environment for reflections only, warm low key, cool rims, top fill ———
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
const key = new THREE.DirectionalLight('#fff1dc', 3.2); key.position.set(-5.5, 3.6, 2.6); key.castShadow = true;
key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 20 });
key.shadow.bias = -.0001; key.shadow.normalBias = .003; key.shadow.radius = 4;
const rim = new THREE.DirectionalLight('#b9d2ff', 2.0); rim.position.set(4.5, 3.0, -5);
const rim2 = new THREE.DirectionalLight('#c6dbff', .9); rim2.position.set(5, 2.2, 5);
const topL = new THREE.DirectionalLight('#eef2f8', .45); topL.position.set(1, 8, 2);
scene.add(key, key.target, rim, rim2, topL);

// ——— floor (seamless sweep) + walnut slab ———
const TL = new THREE.TextureLoader();
const tex = async (u, srgb) => { const t = await TL.loadAsync(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1.4, .8); return t; };
const [wD, wN, wR] = await Promise.all([tex('assets/walnut_diff.jpg', true), tex('assets/walnut_nor.jpg'), tex('assets/walnut_rough.jpg')]);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#bfb8ad', roughness: .95 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const walnut = new THREE.MeshStandardMaterial({ map: wD, normalMap: wN, roughnessMap: wR, roughness: 1, color: '#a88d78', normalScale: new THREE.Vector2(.6, .6) });
const slab = new THREE.Mesh(new THREE.BoxGeometry(2.9, SLAB_H, 1.5), walnut); slab.position.set(0, SLAB_H / 2, 0); slab.castShadow = slab.receiveShadow = true; scene.add(slab);

// inlay on the slab: a ruler line beside the stack (one tick per 10 coins) and the two place names
{ const C = 2048, c = document.createElement('canvas'); c.width = C; c.height = Math.round(C * 1.5 / 2.9);
  const x = c.getContext('2d'), sx = v => (v / 2.9 + .5) * C, sz = v => (v / 1.5 + .5) * c.height;
  x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 3;
  x.strokeRect(sx(-1.38), sz(-.68), sx(1.38) - sx(-1.38), sz(.68) - sz(-.68));
  x.beginPath(); x.arc(sx(SX), sz(SZ), CR / 2.9 * C + 18, 0, Math.PI * 2); x.stroke();
  x.setLineDash([10, 10]); x.strokeRect(sx(BX - BW / 2 - .04), sz(BZ - BD / 2 - .04), (BW + .08) / 2.9 * C, (BD + .08) / 1.5 * c.height); x.setLineDash([]);
  x.font = '500 46px "JetBrains Mono"'; x.textAlign = 'center';
  x.fillText('THE PROMISE', sx(SX), sz(.5)); x.fillText('THE BOX', sx(BX), sz(.5));
  const t = new THREE.CanvasTexture(c); t.anisotropy = 16;
  const inlay = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.5), new THREE.MeshStandardMaterial({ color: '#efe4cf', alphaMap: t, transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
  inlay.rotation.x = -Math.PI / 2; inlay.position.y = SLAB_H + .0006; inlay.receiveShadow = true; scene.add(inlay); }

// ——— the calendar box: card stock with a printed, embossed front ———
{ const c = document.createElement('canvas'); c.width = 1472; c.height = 1056; const x = c.getContext('2d');
  x.fillStyle = '#d6bfa7'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = 'rgba(40,30,22,.85)'; x.font = '500 54px Inter'; x.textAlign = 'center'; if ('letterSpacing' in x) x.letterSpacing = '22px'; x.fillText('SKIMS', c.width / 2, 120); if ('letterSpacing' in x) x.letterSpacing = '0px';
  x.font = '300 34px Inter'; x.fillStyle = 'rgba(40,30,22,.6)'; x.fillText('Accessories advent calendar', c.width / 2, 180);
  const dw = 280, dh = 220, gx = 36, gy = 34, ox = (c.width - (4 * dw + 3 * gx)) / 2, oy = 240;
  for (let i = 0; i < 12; i++){ const cc = i % 4, r = Math.floor(i / 4), X = ox + cc * (dw + gx), Y = oy + r * (dh + gy);
    x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(X, Y, dw, 3); x.fillStyle = 'rgba(60,40,25,.22)'; x.fillRect(X, Y + dh - 3, dw, 3); x.fillRect(X + dw - 3, Y, 3, dh);
    x.fillStyle = 'rgba(40,30,22,.5)'; x.font = '200 86px Inter'; x.fillText(String(i + 1), X + dw / 2, Y + dh / 2 + 30); }
  const front = new THREE.CanvasTexture(c); front.colorSpace = THREE.SRGBColorSpace; front.anisotropy = 16;
  const card = new THREE.MeshStandardMaterial({ color: '#cfb69c', roughness: .82 });
  const cardTop = new THREE.MeshStandardMaterial({ color: '#dcc6ae', roughness: .8 });
  const face = new THREE.MeshStandardMaterial({ map: front, roughness: .78 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, BD), [card, card, cardTop, card, face, card]);
  box.position.set(BX, SLAB_H + BH / 2, BZ); box.rotation.y = -.12; box.castShadow = box.receiveShadow = true; scene.add(box); }

// ——— the coins: instanced, cascade bottom-to-top, a brass ruler coin every 10th ———
const coinGeo = new THREE.CylinderGeometry(CR, CR, TH * .96, 96, 1);
const copper = new THREE.MeshStandardMaterial({ color: '#e7a982', metalness: 1, roughness: .2, envMapIntensity: 2.2 });
const brass = new THREE.MeshStandardMaterial({ color: '#ecd29a', metalness: 1, roughness: .18, envMapIntensity: 2.4 });
const COINS = []; const groups = { cu: [], br: [] };
const T0 = .4, T1 = 3.4;
for (let k = 0; k < PRICE; k++){ const isB = (k + 1) % BRASS_EVERY === 0; const land = T0 + (T1 - T0) * Math.pow((k + 1) / PRICE, .85);
  const c = { k, isB, land, t0: land - .14, jx: (hash(k * 3.1) - .5) * .005, jz: (hash(k * 7.7) - .5) * .005, shade: .96 + hash(k * 1.7) * .06 };
  const g = isB ? 'br' : 'cu'; c.g = g; c.idx = groups[g].length; groups[g].push(c); COINS.push(c); }
const meshes = {};
for (const [g, mat] of [['cu', copper], ['br', brass]]){ const m = new THREE.InstancedMesh(coinGeo, mat, groups[g].length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  for (const c of groups[g]) m.setColorAt(c.idx, new THREE.Color(c.shade, c.shade, c.shade)); m.instanceColor.needsUpdate = true; scene.add(m); meshes[g] = m; }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), ZERO = new THREE.Vector3();
function coins(t){ for (const c of COINS){ if (t < c.t0) M4.compose(P.set(0, -5, 0), Q.identity(), ZERO);
    else { const u = seg(t, c.t0, c.land); const y = SLAB_H + TH * (c.k + .5) + .09 * (1 - eo(u)); P.set(SX + c.jx, y, SZ + c.jz); Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.k * .7); M4.compose(P, Q, ONE); }
    meshes[c.g].setMatrixAt(c.idx, M4); }
  for (const g in meshes) meshes[g].instanceMatrix.needsUpdate = true; }
const landedN = t => COINS.filter(c => c.land <= t).length;

// ——— camera: macro on the coin edge → three-quarter wide on both objects (monotone keys, never stops) ———
// [px, py, pz, tx, ty, tz, focus distance, aperture]
const CAM = track([
  [0.0, [-.05, .55, 2.15, SX, .45, SZ, 2.2, 26]],
  [3.0, [.05, .95, 2.6, SX, .8, SZ, 2.6, 24]],
  [5.2, [2.6, 2.0, 8.3, -.55, .78, 0, 8.5, 9]],
  [9.0, [2.4, 1.95, 8.5, -.52, .78, 0, 8.7, 9]]]);
function setCamera(t){ const c = CAM(t); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.updateMatrixWorld(); post.dof.focus = c[6]; post.dof.aper = c[7]; post.dof.maxCoc = 16; }
const proj = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };

// ——— overlay: readings pinned to objects, the verdict, the source line ———
const ov = document.getElementById('ov'), g = ov.getContext('2d');
function text(s, x, y, font, color, a = 1, align = 'left'){ if (a <= .01) return 0; g.globalAlpha = a; g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); const w = g.measureText(s).width; g.globalAlpha = 1; return w; }
const width = (s, f) => { g.font = f; return g.measureText(s).width; };
function line(pts, a, color = INK, w = 1.4){ if (a <= .01) return; g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.globalAlpha = 1; }
function dot(x, y, a){ if (a <= .01) return; g.globalAlpha = a; g.fillStyle = INK; g.beginPath(); g.arc(x, y, 3.4, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
function plate(x, y, w, h, a){ if (a <= .01) return; g.globalAlpha = a * .84; g.fillStyle = '#efebe4'; g.beginPath(); g.roundRect(x, y, w, h, 4); g.fill(); g.globalAlpha = 1; }
function swatch(x, y, col, a){ if (a <= .01) return; g.globalAlpha = a; g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 1; g.fillRect(x, y - 15, 15, 15); g.strokeRect(x + .5, y - 14.5, 14, 14); g.globalAlpha = 1; }
function reading(anchor, side, lift, tag, col, val, unit, a){ const [ax, ay] = proj(anchor), k = eo(a), fV = '300 50px Inter', fU = '500 22px "JetBrains Mono"', fT = '400 24px Inter';
  const tw = Math.max(width(val, fV) + 10 + width(unit, fU), width(tag, fT) + 24); let ex = ax + side * 40 * k, ey = ay - lift * k;
  let x0 = side < 0 ? ex - tw : ex; x0 = clamp(x0, 120, W - 120 - tw); ey = Math.max(ey, 150); if (side > 0) ex = Math.min(ex, x0); plate(x0 - 16, ey - 104, tw + 32, 114, a);
  dot(ax, ay, a); line([[ax, ay], [ex, ey], [side < 0 ? x0 - 8 : ex + tw + 8, ey]], a * .85);
  swatch(x0, ey - 72, col, a); text(tag, x0 + 24, ey - 72, fT, INK2, a);
  const wv = text(val, x0, ey - 14, fV, INK, a); text(unit, x0 + wv + 10, ey - 14, fU, INK2, a); }
function overlay(t){ g.clearRect(0, 0, W, H);
  // counter while the coins land (macro)
  const ca = clamp(seg(t, .5, .9) - seg(t, 3.9, 4.4));
  if (ca > 0){ const n = landedN(t); text('$' + n, 120, 300, '200 150px Inter', INK, ca); text('1 coin = $1 · brass = every $10', 128, 352, '500 22px "JetBrains Mono"', INK2, ca); }
  // readings after the pull-back
  const ra = seg(t, 5.3, 5.9), rb = seg(t, 5.7, 6.3);
  reading(new THREE.Vector3(SX - CR, SLAB_H + PRICE * TH * .5, SZ), -1, -10, 'What the price promised', '#c58a62', '$148', 'USD', ra);
  reading(new THREE.Vector3(BX + .1, SLAB_H + BH, BZ), 1, 150, 'What was in the box', '#d6bfa7', 'Hair ties, pins, keychains', '', rb);
  // verdict: upper-left third, accent, growing rule
  const va = seg(t, 6.9, 7.5); if (va > 0){ const s = 'The gap is what people called a scam.', f = '500 44px Inter', w = width(s, f), x = 120, y = 150;
    plate(x - 24, y - 62, w + 48, 94, va); line([[x, y + 16], [x + w * eo(va), y + 16]], va, ACC, 2); text(s, x, y, f, ACC, va); }
  // source line: in frame with the number, corner away from subtitles
  text('Price: The Daily Beast, 9 Nov 2026', W - 120, 80, '400 20px "JetBrains Mono"', INK2, clamp(seg(t, .6, 1.2)), 'right'); }

window.DUR = 9;
window.render = t => { coins(t); setCamera(t); post.composer.render(); overlay(t); };
window.render(+(new URLSearchParams(location.search).get('t') || 8));
window.READY = true;
document.title = 'READY';
