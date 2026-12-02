// Moonlit Papercut Diorama — Papercut Shadow-Box Render Engine
// Aesthetic: Stacked sheets of cut cardstock in a shallow shadow-box, cool night palettes, warm backlight
// Canvas: 1080 × 1920  |  12 fps stepped stop-motion feel
import { ctx, setCtx, W, H, TAU, lerp, clamp, seg, eo, eio, eob, rnd, circle, line, markProp } from './lib.js';
import { Wd } from './timing.js';

// ══════════════════════════════════════════════════════════
//  PALETTE  — Moonlit Papercut Diorama
// ══════════════════════════════════════════════════════════
export const PAL = {
  preset: 'ember-teal',            // 'ember-teal' | 'slate-dusk' | 'cobalt-violet'
  // style.md §3 tokens
  void: '#081A2B',
  sky: ['#1B4B68', '#245B7A'],
  ridge: ['#2C5F80', '#1F4768', '#15324D'],
  front: '#0C2036',
  light: { key: '#F4DDA6', rim: '#F2A65A', glow: '#FFC45E' },
  accent: ['#E2573F', '#F07C5A', '#F2A64B'],
  paper: { grain: 0.10, edgeLight: 0.35, edgeDark: 0.25 },
  // Compatibility tokens for layer stack
  sky0:      '#7a9ec8',           // Far-back sky layer
  sky1:      '#4e6a9a',           // 2nd layer
  mid0:      '#2a3d6e',           // 3rd layer
  mid1:      '#152040',           // 4th layer
  front0:    '#0a1228',           // 5th layer
  front1:    '#05080f',           // 6th layer (near-black front)
  card:      '#081A2B',           // Cut cardstock silhouette
  cardEdge:  '#2C5F80',           // Lightened crisp edge for card silhouettes
  amber:     '#FFB862',           // Primary warm backlight
  amberHot:  '#FFD080',           // Hotspot center glow
  amberDeep: '#E8832A',           // Warm shadow cast on adjacent layers
  goldPin:   '#C8A860',           // Brass joint rivets
  fog:       'rgba(130,160,210,0.04)', // Subtle translucent paper misting
  sub:       '#0C2036',           // Caption strip background
  subEdge:   'rgba(242,166,90,0.80)',   // Caption strip amber edge
  shadow:    'rgba(8,26,43,0.75)', // Physical drop shadow
  get lanternLight() { return this.light?.glow || this.amber; }
};

// ══════════════════════════════════════════════════════════
//  GRAIN TEXTURE  — Translucent paper-fiber mottling
// ══════════════════════════════════════════════════════════
// Transparent background grain canvas for source-atop compositing
const GRAIN_CANVAS = (() => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const gx = c.getContext('2d');

  // Mottled pulp blobs
  for (let i = 0; i < 480; i++) {
    const px = rnd(i * 3.1) * 512, py = rnd(i * 5.7) * 512;
    const r  = 3 + rnd(i * 2.3) * 20;
    const g  = gx.createRadialGradient(px, py, 0, px, py, r);
    const v  = rnd(i * 7.9) < 0.5 ? 0 : 255;
    g.addColorStop(0, `rgba(${v},${v},${v},0.08)`);
    g.addColorStop(1, 'rgba(128,128,128,0)');
    gx.fillStyle = g;
    gx.beginPath(); gx.arc(px, py, r, 0, TAU); gx.fill();
  }
  // Fiber threads
  gx.lineWidth = 1.1;
  for (let i = 0; i < 200; i++) {
    const sx  = rnd(i * 4.3) * 512, sy = rnd(i * 8.1) * 512;
    const ang = rnd(i * 6.7) * TAU,  len = 12 + rnd(i * 9.2) * 30;
    gx.strokeStyle = rnd(i * 1.5) > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)';
    gx.beginPath();
    gx.moveTo(sx, sy);
    gx.quadraticCurveTo(
      sx + Math.cos(ang + 0.5) * len * 0.5,
      sy + Math.sin(ang + 0.5) * len * 0.5,
      sx + Math.cos(ang) * len,
      sy + Math.sin(ang) * len
    );
    gx.stroke();
  }
  return c;
})();

// ── Fiber mottling overlay (source-atop on sheet pixels) ──
export function applyPaperGrain(alpha = 0.08, targetCtx = ctx) {
  targetCtx.save();
  targetCtx.globalCompositeOperation = 'source-atop';
  targetCtx.globalAlpha = alpha;
  const p = targetCtx.createPattern(GRAIN_CANVAS, 'repeat');
  targetCtx.fillStyle = p;
  targetCtx.fillRect(0, 0, W, H);
  targetCtx.restore();
}

// ── Physical drop shadow between paper layers ──
export function setPaperShadow(z = 1, col = PAL.shadow) {
  ctx.shadowColor = col;
  ctx.shadowBlur    = 18 * z;
  ctx.shadowOffsetX = 4  * z;
  ctx.shadowOffsetY = 8  * z;
}
export function clearPaperShadow() {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = ctx.shadowOffsetX = ctx.shadowOffsetY = 0;
}

// ── Multi-layer paper diorama compositor (style.md §9) ──
// layers: [{ p, z, draw(ctx, t), swayAmp }], ordered back -> front
export function drawDiorama(targetCtx, layers, cam = { x: 540, y: 960, zoom: 0.05 }, t = 0) {
  const c = targetCtx || ctx;
  layers.forEach((L, i) => {
    const sx = Math.sin(t * 0.9 + rnd(i) * 6.28) * (L.swayAmp ?? 0.8) * (0.3 + L.z);
    const sy = Math.cos(t * 0.7 + rnd(i + 50) * 6.28) * (L.swayAmp ?? 0.8) * 0.6 * (0.3 + L.z);
    const s  = 1 + (cam.zoom ?? 0.05) * (0.25 + 0.75 * L.p);

    c.save();
    c.translate(540, 960);
    c.scale(s, s);
    c.translate(-540 - ((cam.x ?? 540) - 540) * L.p + sx,
                -960 - ((cam.y ?? 960) - 960) * L.p * 0.6 + sy);

    setPaperShadow(L.z, PAL.void);   // dx = 3+6z, dy = 5+10z, blur grows with z
    L.draw(c, t);
    clearPaperShadow();
    c.restore();
  });
  applyPaperGrain(PAL.paper?.grain ?? 0.10, c);  // once, camera-locked
}

// ══════════════════════════════════════════════════════════
//  SHEETS SYSTEM  — Independent cut-paper sheets stack
// ══════════════════════════════════════════════════════════
let scratchCanvas = null;
let scratchCtx = null;
function getScratch() {
  if (!scratchCanvas) {
    scratchCanvas = document.createElement('canvas');
    scratchCanvas.width = W;
    scratchCanvas.height = H;
    scratchCtx = scratchCanvas.getContext('2d');
  }
  return { canvas: scratchCanvas, sctx: scratchCtx };
}

// Draw sheets stack: vertical backdrop + backlight + listed sheets with drop shadow
export function drawLayerStack(config = {}) {
  const {
    amberX = W / 2,
    amberY = H * 0.35,
    amberR = 420,
    amberIntensity = 0.55,
    t = 0,
    cutFns = []          // array of [z, fn, opts] entries
  } = config;

  // 1. Vertical-gradient backdrop (PAL.sky1 top -> PAL.mid0 bottom)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, PAL.sky1);
  bg.addColorStop(1, PAL.mid0);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Amber backlight glow emanating from behind sheets
  if (amberIntensity > 0) {
    drawAmberBacklight(amberX, amberY, amberR, amberIntensity, t);
  }

  // 3. Draw listed sheets onto scratch canvas, sorted by z ascending
  // Layers not listed are not drawn
  const sheets = cutFns.slice().sort((a, b) => (a[0] ?? 0) - (b[0] ?? 0));
  const { canvas: scratch, sctx } = getScratch();

  for (const item of sheets) {
    const z = item[0] ?? 0;
    const fn = item[1];
    const opts = item[2] || {};

    const mainCtx = ctx;
    setCtx(sctx);
    try {
      sctx.save();
      sctx.clearRect(0, 0, W, H);
      sctx.setTransform(1, 0, 0, 1, 0, 0);

      // Solid wall if opts.wall is specified; otherwise loose shapes only
      if (opts.wall) {
        sctx.fillStyle = opts.wall;
        sctx.fillRect(0, 0, W, H);
      }

      // Draw the sheet content (destination-out cuts holes in THIS sheet only)
      if (fn) fn();

      // Top-rim backlight on the sheet's own pixels (source-atop)
      if (opts.rim !== false) {
        sctx.save();
        sctx.globalCompositeOperation = 'source-atop';
        const rimG = sctx.createLinearGradient(0, 0, 0, 90 + z * 15);
        rimG.addColorStop(0, `rgba(255, 184, 98, ${Math.max(0, 0.16 - z * 0.02)})`);
        rimG.addColorStop(1, 'rgba(255, 184, 98, 0)');
        sctx.fillStyle = rimG;
        sctx.fillRect(0, 0, W, 90 + z * 15);
        sctx.restore();
      }

      // Paper fiber grain on the sheet's own pixels (source-atop)
      const grainAlpha = opts.grain ?? (0.07 + z * 0.005);
      if (grainAlpha > 0) {
        applyPaperGrain(grainAlpha, sctx);
      }

      sctx.restore();
    } finally {
      setCtx(mainCtx);
    }

    // Composite sheet onto main canvas under current transform with paper drop shadow
    if (opts.shadow !== false) {
      setPaperShadow(1.2 + z * 0.2);
    }
    if (opts.alpha != null) {
      ctx.globalAlpha = opts.alpha;
    }
    ctx.drawImage(scratch, 0, 0);
    clearPaperShadow();
    ctx.globalAlpha = 1;
  }

  // 4. Subtle paper misting (subtle fog)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = PAL.fog;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ══════════════════════════════════════════════════════════
//  AMBER BACKLIGHT  — Warm radial glow (the lantern source)
// ══════════════════════════════════════════════════════════
export function drawAmberBacklight(x, y, r, intensity = 0.6, t = 0) {
  const pulse = 1 + 0.03 * Math.sin(t * 2.3);
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r * pulse);
  gr.addColorStop(0,   `rgba(255,208,128,${intensity})`);
  gr.addColorStop(0.2, `rgba(255,184,98,${intensity * 0.75})`);
  gr.addColorStop(0.55,`rgba(232,131,42,${intensity * 0.35})`);
  gr.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.ellipse(x, y, r * pulse, r * pulse * 1.1, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// ══════════════════════════════════════════════════════════
//  BRASS PIN RIVET  — Joint marker
// ══════════════════════════════════════════════════════════
function drawRivet(x, y, r = 7) {
  ctx.save();
  clearPaperShadow();
  // Outer brass ring
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = PAL.goldPin;
  ctx.fill();
  // Inner hole
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, TAU);
  ctx.fillStyle = '#3a2808';
  ctx.fill();
  // Highlight
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.22, 0, TAU);
  ctx.fillStyle = 'rgba(255,230,160,0.7)';
  ctx.fill();
  ctx.restore();
}

// ══════════════════════════════════════════════════════════
//  PAPER HERO  — Lotte Reiniger Black Cardstock Silhouette
// ══════════════════════════════════════════════════════════
export function drawPaperHero(x, y, scale = 1, pose = {}, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 12 fps stepped motion (authentic stop-motion feel), with pose.smooth flag to opt out
  const time = pose.t ?? t;
  const stT = Math.floor(time * 12) / 12;
  const useT = pose.smooth ? time : stT;
  const evalRot = (v, def = 0) => {
    if (typeof v === 'function') return v(useT);
    if (typeof v === 'number') {
      return pose.smooth ? v : Math.round(v * 24) / 24;
    }
    return def;
  };

  const pelvisY      = pose.pelvisY      ?? -180;
  const tilt         = evalRot(pose.tilt, 0);
  const headRot      = evalRot(pose.headRot, -0.12);
  const leftLegRot   = evalRot(pose.leftLegRot, 0.3);
  const rightLegRot  = evalRot(pose.rightLegRot, -0.2);
  const leftArmRot   = evalRot(pose.leftArmRot, -0.5);
  const rightArmRot  = evalRot(pose.rightArmRot, 0.7);
  const kintsugi     = pose.kintsugi     ?? false;

  const C = PAL.card;
  const CE = PAL.cardEdge;

  setPaperShadow(1.5);

  // ── Far leg (left, slightly lower opacity for depth) ──
  ctx.save();
  ctx.translate(-14, pelvisY);
  ctx.rotate(leftLegRot);
  ctx.globalAlpha = 0.88;
  // Thigh
  ctx.beginPath();
  ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(2, 92); ctx.lineTo(-18, 92);
  ctx.closePath(); ctx.fillStyle = C; ctx.fill();
  // Shin
  ctx.beginPath();
  ctx.moveTo(-18, 92); ctx.lineTo(2, 92); ctx.lineTo(-8, 185); ctx.lineTo(-28, 185);
  ctx.closePath(); ctx.fillStyle = C; ctx.fill();
  // Foot / slipper
  ctx.beginPath();
  ctx.moveTo(-28, 185); ctx.lineTo(-8, 185); ctx.lineTo(10, 196); ctx.lineTo(-40, 196);
  ctx.closePath(); ctx.fillStyle = C; ctx.fill();
  // Knee rivet
  drawRivet(-8, 92, 6);
  ctx.restore();

  // ── Near leg (right, full opacity) ──
  ctx.save();
  ctx.translate(14, pelvisY);
  ctx.rotate(rightLegRot);
  // Thigh
  ctx.beginPath();
  ctx.moveTo(-10, 0); ctx.lineTo(12, 0); ctx.lineTo(20, 92); ctx.lineTo(-2, 92);
  ctx.closePath(); ctx.fillStyle = C; ctx.fill();
  // Shin
  ctx.beginPath();
  ctx.moveTo(-2, 92); ctx.lineTo(20, 92); ctx.lineTo(26, 185); ctx.lineTo(6, 185);
  ctx.closePath(); ctx.fillStyle = C; ctx.fill();
  // Foot / slipper
  ctx.beginPath();
  ctx.moveTo(6, 185); ctx.lineTo(26, 185); ctx.lineTo(50, 196); ctx.lineTo(-14, 196);
  ctx.closePath(); ctx.fillStyle = C; ctx.fill();
  // Crisp edge highlight on near leg
  ctx.strokeStyle = CE; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-10, 0); ctx.lineTo(12, 0); ctx.lineTo(20, 92); ctx.lineTo(-2, 92);
  ctx.stroke();
  drawRivet(9, 92, 6);
  ctx.restore();

  // ── Torso + head group ──
  ctx.save();
  ctx.translate(0, pelvisY);
  ctx.rotate(tilt);

  // Torso (padded jacket silhouette)
  ctx.fillStyle = C;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(30, 0);
  ctx.lineTo(46, -158);
  ctx.lineTo(16, -202);
  ctx.lineTo(-16, -202);
  ctx.lineTo(-46, -158);
  ctx.closePath();
  ctx.fill();

  // Full thin outline on torso
  ctx.strokeStyle = CE;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Warm rim on the lit side of torso
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 208, 128, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-30, 0); ctx.lineTo(-46, -158); ctx.lineTo(-16, -202);
  ctx.stroke();
  ctx.restore();

  // ── Chest lantern: drawn amber disc + glow on top of the card ──
  const chestX = 0, chestY = -100;
  const lanternMode = pose.lantern || (pose.chestGlow === 0 ? 'off' : 'calm');

  if (lanternMode !== 'off') {
    let discR = 17;
    let bloomR = 46;
    let discCol = PAL.amberHot;
    let stops = [];

    if (lanternMode === 'calm') {
      // calm steady gold
      const pulse = 1 + 0.03 * Math.sin(time * 2.2);
      discR = 17 * pulse;
      bloomR = 48 * pulse;
      discCol = '#FFD080';
      stops = [
        [0, 'rgba(255, 225, 140, 0.95)'],
        [0.35, 'rgba(255, 184, 98, 0.70)'],
        [0.7, 'rgba(232, 131, 42, 0.30)'],
        [1, 'rgba(232, 131, 42, 0)']
      ];
    } else if (lanternMode === 'alert') {
      // alert brightens then holds
      const alertP = pose.alertProgress ?? 1.0;
      const b = lerp(0.95, 1.25, alertP);
      discR = 21 * b;
      bloomR = 64 * b;
      discCol = '#FFF0B0';
      stops = [
        [0, 'rgba(255, 255, 200, 1.0)'],
        [0.25, 'rgba(255, 208, 128, 0.88)'],
        [0.6, 'rgba(255, 160, 60, 0.45)'],
        [1, 'rgba(255, 140, 40, 0)']
      ];
    } else if (lanternMode === 'dim') {
      // dim low+small
      discR = 10;
      bloomR = 26;
      discCol = '#D4883A';
      stops = [
        [0, 'rgba(255, 184, 98, 0.50)'],
        [0.5, 'rgba(200, 110, 40, 0.22)'],
        [1, 'rgba(180, 80, 20, 0)']
      ];
    } else if (lanternMode === 'flicker') {
      // flicker alternates gold/blue
      const fVal = Math.sin(time * 9.4);
      const isGold = fVal > 0;
      discR = 16 + 2 * Math.sin(time * 18.0);
      bloomR = 52 + 8 * Math.sin(time * 12.0);
      if (isGold) {
        discCol = '#FFD080';
        stops = [
          [0, 'rgba(255, 220, 140, 0.95)'],
          [0.4, 'rgba(255, 184, 98, 0.70)'],
          [1, 'rgba(232, 131, 42, 0)']
        ];
      } else {
        discCol = '#8cb4ff';
        stops = [
          [0, 'rgba(180, 210, 255, 0.95)'],
          [0.4, 'rgba(100, 160, 255, 0.65)'],
          [1, 'rgba(50, 100, 220, 0)']
        ];
      }
    } else if (lanternMode === 'heavy') {
      // heavy low orange slow pulse
      const pulse = 1 + 0.08 * Math.sin(time * 1.3);
      discR = 14 * pulse;
      bloomR = 36 * pulse;
      discCol = '#E86518';
      stops = [
        [0, 'rgba(240, 110, 30, 0.75)'],
        [0.45, 'rgba(200, 80, 20, 0.40)'],
        [1, 'rgba(120, 40, 10, 0)']
      ];
    } else if (lanternMode === 'open') {
      // open full bloom
      const pulse = 1 + 0.05 * Math.sin(time * 2.8);
      discR = 26 * pulse;
      bloomR = 90 * pulse;
      discCol = '#FFFFFF';
      stops = [
        [0, 'rgba(255, 255, 240, 1.0)'],
        [0.25, 'rgba(255, 225, 140, 0.90)'],
        [0.55, 'rgba(255, 160, 60, 0.55)'],
        [1, 'rgba(255, 130, 30, 0)']
      ];
    }

    // 1. Drawn amber disc on top of cardstock (NO destination-out!)
    ctx.save();
    ctx.beginPath();
    ctx.arc(chestX, chestY, discR, 0, TAU);
    ctx.fillStyle = discCol;
    ctx.fill();

    // Brass/amber rim around aperture
    ctx.strokeStyle = PAL.amberDeep;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 2. Warm bloom glow on top of disc
    const ag = ctx.createRadialGradient(chestX, chestY, 0, chestX, chestY, bloomR);
    for (const [pos, col] of stops) {
      ag.addColorStop(pos, col);
    }
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(chestX, chestY, bloomR, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // ── Kintsugi gold crack seams ──
  if (kintsugi) {
    ctx.save();
    ctx.strokeStyle = PAL.amberHot;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = PAL.amber; ctx.shadowBlur = 14;
    // Diagonal cracks across torso
    const cracks = [
      [[-20, -40], [5, -90], [30, -120]],
      [[10, -130], [-15, -160], [-5, -185]],
      [[-30, -80], [-10, -100], [20, -145]],
    ];
    cracks.forEach(pts => line(pts, PAL.amberHot, 2.5));
    // Gold dots at crack nodes
    for (const pts of cracks) {
      for (const [px, py] of pts) {
        circle(px, py, 2.5, PAL.amberHot);
      }
    }
    ctx.restore();
  }

  // ── Far arm (left) ──
  ctx.save();
  ctx.translate(-40, -160);
  ctx.rotate(leftArmRot);
  ctx.globalAlpha = 0.86;
  // Upper arm
  ctx.beginPath();
  ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(5, 85); ctx.lineTo(-15, 85);
  ctx.closePath(); ctx.fillStyle = C; ctx.fill();
  // Forearm
  ctx.beginPath();
  ctx.moveTo(-15, 85); ctx.lineTo(5, 85); ctx.lineTo(0, 160); ctx.lineTo(-20, 160);
  ctx.closePath(); ctx.fillStyle = C; ctx.fill();
  // Hand
  ctx.beginPath(); ctx.ellipse(-10, 168, 10, 14, 0.2, 0, TAU); ctx.fillStyle = C; ctx.fill();
  drawRivet(-5, 85, 6); // Elbow
  ctx.restore();

  // Shoulder rivet (left)
  drawRivet(-40, -160, 7);

  // ── Near arm (right) ──
  ctx.save();
  ctx.translate(40, -160);
  ctx.rotate(rightArmRot);
  ctx.beginPath();
  ctx.moveTo(-10, 0); ctx.lineTo(12, 0); ctx.lineTo(16, 85); ctx.lineTo(-6, 85);
  ctx.closePath(); ctx.fillStyle = C; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, 85); ctx.lineTo(16, 85); ctx.lineTo(14, 160); ctx.lineTo(-8, 160);
  ctx.closePath(); ctx.fillStyle = C; ctx.fill();
  ctx.beginPath(); ctx.ellipse(3, 168, 10, 14, -0.2, 0, TAU); ctx.fillStyle = C; ctx.fill();
  // Edge highlight near arm
  ctx.strokeStyle = CE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(16, 85); ctx.lineTo(14, 160); ctx.stroke();
  drawRivet(5, 85, 6); // Elbow
  ctx.restore();

  // Shoulder rivet (right)
  drawRivet(40, -160, 7);

  // Hip rivets
  drawRivet(-14, 0, 7);
  drawRivet(14, 0, 7);

  // ── Head ──
  ctx.save();
  ctx.translate(0, -202);
  ctx.rotate(headRot);

  // Neck
  ctx.fillStyle = C;
  ctx.beginPath();
  ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(8, 28); ctx.lineTo(-8, 28);
  ctx.closePath(); ctx.fill();

  // Head silhouette (slightly organic oval)
  ctx.fillStyle = C;
  ctx.beginPath();
  ctx.ellipse(2, -48, 34, 42, 0.05, 0, TAU);
  ctx.fill();

  // Full thin outline on head
  ctx.strokeStyle = CE; ctx.lineWidth = 1.5;
  ctx.stroke();

  // Warm rim on lit side of head
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 208, 128, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(2, -48, 34, 42, 0.05, Math.PI * 0.6, Math.PI * 1.4);
  ctx.stroke();
  ctx.restore();

  // ── Psychic eye ──
  const eyeX = 8, eyeY = -52;
  const flareAmt = typeof pose.eyeFlare === 'number'
    ? clamp(pose.eyeFlare)
    : (pose.eyeFlare ? 0.6 : 0);

  if (flareAmt > 0.01) {
    ctx.save();
    // Cap eyeFlare radius ~400px at max ~0.6 alpha
    const maxR = 400 * Math.max(0.4, flareAmt);
    const gr = ctx.createRadialGradient(eyeX, eyeY, 0, eyeX, eyeY, maxR);
    const a = 0.6 * flareAmt;
    gr.addColorStop(0,    `rgba(255, 255, 255, ${a})`);
    gr.addColorStop(0.08, `rgba(255, 215, 140, ${a * 0.8})`);
    gr.addColorStop(0.30, `rgba(255, 184, 98, ${a * 0.45})`);
    gr.addColorStop(0.70, `rgba(232, 131, 42, ${a * 0.15})`);
    gr.addColorStop(1,    'rgba(0, 0, 0, 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(eyeX, eyeY, maxR, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // White iris dot
  ctx.save();
  ctx.shadowColor = flareAmt > 0.1 ? PAL.amberHot : 'rgba(255,255,255,0.4)';
  ctx.shadowBlur  = flareAmt > 0.1 ? 14 : 6;
  circle(eyeX, eyeY, flareAmt > 0.1 ? 4.5 : 3.5, '#ffffff');
  ctx.restore();

  ctx.restore(); // end head

  ctx.restore(); // end torso group
  clearPaperShadow();
  ctx.restore(); // end hero
}

// ══════════════════════════════════════════════════════════
//  SHARED HELPERS
// ══════════════════════════════════════════════════════════

// Silhouette mini-figure (background crowd)
function drawMiniFigure(x, y, sc = 0.4, col = PAL.card) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.fillStyle = col;
  // Body
  ctx.beginPath(); ctx.ellipse(0, -60, 14, 30, 0, 0, TAU); ctx.fill();
  // Head
  ctx.beginPath(); ctx.arc(0, -105, 18, 0, TAU); ctx.fill();
  // Legs
  ctx.fillRect(-18, -32, 14, 60);
  ctx.fillRect(4,   -32, 14, 60);
  ctx.restore();
}

// Concentric amber ripple rings (premonition / resonance)
function drawRipples(cx, cy, nRings, maxR, t, col = PAL.amber) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < nRings; i++) {
    const phase = (t * 0.8 + i / nRings) % 1;
    const r = phase * maxR;
    const a = (1 - phase) * 0.55;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU);
    ctx.strokeStyle = col.replace(')', `,${a})`).replace('rgb', 'rgba');
    ctx.lineWidth = 2.5 * (1 - phase);
    ctx.stroke();
  }
  ctx.restore();
}

// Concentric amber ripple — using PAL colours correctly
function amberRipple(cx, cy, nRings, maxR, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < nRings; i++) {
    const phase = (t * 0.8 + i / nRings) % 1;
    const r = phase * maxR;
    const a = (1 - phase) * 0.5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU);
    ctx.strokeStyle = `rgba(255,184,98,${a})`;
    ctx.lineWidth = 2.5 * (1 - phase);
    ctx.stroke();
  }
  ctx.restore();
}

// Paper-petal falling (small diamond shapes)
function drawPetals(t, count, col = 'rgba(74,104,154,0.6)') {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const seed = i * 7.13;
    const x = (rnd(seed) * 1.1 * W + (t * (20 + rnd(seed * 2) * 30))) % W;
    const y = ((rnd(seed * 1.3) * H + t * (60 + rnd(seed * 3.1) * 90)) % H);
    const r = 6 + rnd(seed * 4) * 10;
    const rot = t * (0.5 + rnd(seed * 5));
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.lineTo(r * 0.5, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.5, 0);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Wave-cut arc path (decorative layer element)
function waveCut(y0, amplitude, freq, phase) {
  ctx.moveTo(0, y0);
  for (let x = 0; x <= W; x += 8) {
    ctx.lineTo(x, y0 + Math.sin(x * freq + phase) * amplitude);
  }
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
}

// Moon gate arch cutout shape
function moonGatePath(cx, cy, rOuter, rInner) {
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter, 0, TAU);
  ctx.arc(cx, cy, rInner, 0, TAU, true); // inner hole CCW
}

// ══════════════════════════════════════════════════════════
//  SCENE 0 — Telephone Premonition  (Lines 0 – 1)
//  "You knew who was calling before the phone even rang."
//  Black card telephone on illuminated paper shelf
//  Wall sheet with window cutout revealing distant lights
//  Hero reaches hand toward phone as lantern shifts to 'alert'
// ══════════════════════════════════════════════════════════
export function drawScene0_Telephone(t, u) {
  const CE = PAL.cardEdge;
  const callingT = Wd('calling', 0); // ~1.34s
  const rangT = Wd('rang', 1, 's');  // ~3.20s

  const isAlert = t >= callingT;
  const alertProgress = isAlert ? clamp((t - callingT) / 0.40) : 0;
  const lanternMode = isAlert ? 'alert' : 'calm';

  const isRinging = t >= rangT;
  const flareAmt = isRinging ? Math.sin(clamp((t - rangT) / 0.35) * Math.PI) * 0.75 : 0;

  // Layer stack: vertical-gradient backdrop + amber backlight + sheets
  drawLayerStack({
    amberX: W * 0.52, amberY: H * 0.42,
    amberR: 480, amberIntensity: 0.52, t,
    cutFns: [
      // Layer 1: Loose sheet behind wall with distant wallpaper strips and tiny distant window lights
      [1, () => {
        // Distant wallpaper — horizontal paper strips
        for (let i = 0; i < 7; i++) {
          ctx.fillStyle = `rgba(10,20,50,${0.12 + i * 0.03})`;
          ctx.fillRect(0, 150 + i * 180, W, 80);
        }
        // Tiny distant warm lights visible through window hole
        const distantLights = [
          [W * 0.36, H * 0.16, 2.2],
          [W * 0.44, H * 0.21, 1.8],
          [W * 0.50, H * 0.15, 2.6],
          [W * 0.58, H * 0.19, 2.0],
          [W * 0.64, H * 0.23, 2.5],
          [W * 0.40, H * 0.29, 1.9],
          [W * 0.62, H * 0.28, 2.1]
        ];
        for (const [lx, ly, lr] of distantLights) {
          const tw = 1 + 0.18 * Math.sin(t * 3.2 + lx * 0.05);
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr * 5 * tw);
          g.addColorStop(0, 'rgba(255, 240, 180, 0.95)');
          g.addColorStop(0.35, 'rgba(255, 190, 100, 0.50)');
          g.addColorStop(1, 'rgba(255, 184, 98, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lx, ly, lr * 5 * tw, 0, TAU);
          ctx.fill();
          circle(lx, ly, lr * tw, '#fffdf2');
          ctx.restore();
        }
      }, { wall: false, rim: false, shadow: false }],

      // Layer 2: Solid wall sheet (PAL.mid0) with window cutout hole
      [2, () => {
        markProp('window');
        // Cut window opening in this wall sheet using destination-out
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.rect(W * 0.28, H * 0.12, W * 0.44, H * 0.24);
        ctx.fillStyle = 'rgba(0,0,0,1)';
        ctx.fill();
        ctx.restore();

        // Window mullions (cross divider)
        ctx.strokeStyle = PAL.mid1;
        ctx.lineWidth = 12;
        line([[W * 0.50, H * 0.12], [W * 0.50, H * 0.36]], PAL.mid1, 12);
        line([[W * 0.28, H * 0.24], [W * 0.72, H * 0.24]], PAL.mid1, 12);

        // Window outer casing frame with amber rim bleed
        ctx.strokeStyle = PAL.mid1;
        ctx.lineWidth = 8;
        ctx.strokeRect(W * 0.28, H * 0.12, W * 0.44, H * 0.24);
        ctx.strokeStyle = 'rgba(255, 184, 98, 0.30)';
        ctx.lineWidth = 2;
        ctx.strokeRect(W * 0.28 - 4, H * 0.12 - 4, W * 0.44 + 8, H * 0.24 + 8);
      }, { wall: PAL.mid0, rim: true, shadow: true }],

      // Layer 3: Paper shelf on loose sheet (casts shadow onto wall)
      [3, () => {
        markProp('shelf');
        const shelfY = H * 0.52;
        ctx.fillStyle = PAL.mid1;
        ctx.beginPath();
        ctx.rect(W * 0.08, shelfY, W * 0.84, 26);
        ctx.fill();

        // Amber top-edge light rim on shelf
        ctx.strokeStyle = 'rgba(255, 184, 98, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(W * 0.08, shelfY);
        ctx.lineTo(W * 0.92, shelfY);
        ctx.stroke();

        // Left bracket with brass rivet
        ctx.beginPath();
        ctx.moveTo(W * 0.16, shelfY + 26);
        ctx.lineTo(W * 0.16, shelfY + 85);
        ctx.lineTo(W * 0.25, shelfY + 26);
        ctx.closePath();
        ctx.fillStyle = PAL.mid1;
        ctx.fill();
        drawRivet(W * 0.18, shelfY + 48, 5.5);

        // Right bracket with brass rivet
        ctx.beginPath();
        ctx.moveTo(W * 0.84, shelfY + 26);
        ctx.lineTo(W * 0.84, shelfY + 85);
        ctx.lineTo(W * 0.75, shelfY + 26);
        ctx.closePath();
        ctx.fillStyle = PAL.mid1;
        ctx.fill();
        drawRivet(W * 0.82, shelfY + 48, 5.5);
      }, { wall: false, rim: true, shadow: true }]
    ]
  });

  // Amber glow behind the telephone handset
  drawAmberBacklight(W * 0.52, H * 0.44, 180, 0.7 + 0.1 * Math.sin(t * 3.1), t);

  // ── Telephone body (black cardstock) ──
  markProp('phone');
  const telX = W * 0.52, telY = H * 0.44;
  ctx.save();
  setPaperShadow(2);
  ctx.fillStyle = PAL.card;

  // Base / cradle
  ctx.beginPath();
  ctx.moveTo(telX - 110, telY + 60);
  ctx.lineTo(telX + 110, telY + 60);
  ctx.quadraticCurveTo(telX + 130, telY + 60, telX + 130, telY + 30);
  ctx.lineTo(telX + 110, telY - 20);
  ctx.lineTo(telX - 110, telY - 20);
  ctx.quadraticCurveTo(telX - 130, telY - 20, telX - 130, telY + 30);
  ctx.closePath();
  ctx.fill();

  // Dial circle
  circle(telX, telY + 20, 42, PAL.card);
  ctx.strokeStyle = CE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(telX, telY + 20, 42, 0, TAU);
  ctx.stroke();

  // Rotary holes: small dim-amber dots (NO destination-out!)
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU / 10) - Math.PI * 0.6;
    const hx = telX + Math.cos(a) * 28, hy = telY + 20 + Math.sin(a) * 28;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 184, 98, 0.35)';
    circle(hx, hy, 5);
    ctx.fillStyle = 'rgba(255, 215, 130, 0.70)';
    circle(hx, hy, 2.6);
    ctx.restore();
  }

  // Handset (glowing with amber backlight)
  ctx.save();
  ctx.shadowColor = PAL.amber;
  ctx.shadowBlur = 28;
  ctx.fillStyle = PAL.card;
  ctx.beginPath();
  ctx.moveTo(telX - 95, telY - 50);
  ctx.quadraticCurveTo(telX, telY - 100, telX + 95, telY - 50);
  ctx.quadraticCurveTo(telX + 85, telY - 25, telX, telY - 30);
  ctx.quadraticCurveTo(telX - 85, telY - 25, telX - 95, telY - 50);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  clearPaperShadow();
  ctx.restore();

  // Amber ripples radiate from earpiece ONLY when ringing (starting at Wd('rang', 1, 's'))
  if (isRinging) {
    markProp('ripples');
    const rippleT = t - rangT;
    amberRipple(telX - 70, telY - 55, 6, 260, rippleT);
  }

  // ── Hero silhouette: larger (scale ~1.20) and readable ──
  const heroX = W * 0.28, heroY = H * 0.80;
  const reachAmt = eo(alertProgress);

  drawPaperHero(heroX, heroY, 1.20, {
    pelvisY: -175,
    tilt: lerp(0.04, 0.08, reachAmt),
    headRot: lerp(-0.18, -0.32, reachAmt),
    leftArmRot: lerp(-0.35, -1.05, reachAmt),
    rightArmRot: 0.5,
    leftLegRot: 0.15,
    rightLegRot: -0.12,
    lantern: lanternMode,
    alertProgress,
    eyeFlare: flareAmt
  }, t);

  // Premonition shimmer on hero chest
  if (isAlert) {
    drawAmberBacklight(heroX - 30 * reachAmt, heroY - 240, 110, 0.35 * alertProgress, t);
  }
}

// ══════════════════════════════════════════════════════════
//  SCENE 1 — Room Mood Threshold  (4 – 8.85 s)
//  "You walk into a room and feel the mood before anyone says a word."
//  Moon gate arch cut from solid paper wall (PAL.mid1)
//  Arch border frame in PAL.mid0 (differing from wall) with brass rivets
//  3 background figures (alpha 0.5-0.85) visible through arch
//  Hero crosses threshold, chest lantern illuminates ahead
// ══════════════════════════════════════════════════════════
export function drawScene1_RoomMood(t, u) {
  const walk = eo(seg(u, 0.0, 0.85));
  const gateX = W * 0.5, gateY = H * 0.52;
  const gateR = 250;

  drawLayerStack({
    amberX: W * 0.5, amberY: H * 0.38,
    amberR: 500, amberIntensity: 0.45 + 0.1 * walk, t,
    cutFns: [
      // Layer 1: Distant arched ceiling
      [1, () => {
        ctx.fillStyle = PAL.sky1;
        ctx.beginPath();
        ctx.arc(W / 2, -20, W * 0.65, 0, Math.PI);
        ctx.rect(0, 0, W, H * 0.08);
        ctx.fill();
      }, { wall: false, rim: false, shadow: false }],

      // Layer 2: 3 background figures visible through the gate (alpha 0.50 - 0.85)
      [2, () => {
        markProp('backgroundFigures');
        const figureAlpha = lerp(0.50, 0.85, 0.5 + 0.5 * Math.sin(t * 1.4));
        ctx.save();
        ctx.globalAlpha = figureAlpha;
        drawMiniFigure(W * 0.42, H * 0.58, 0.38, PAL.card);
        drawMiniFigure(W * 0.51, H * 0.55, 0.34, PAL.card);
        drawMiniFigure(W * 0.60, H * 0.59, 0.40, PAL.card);
        ctx.restore();

        // Emotional tension mist between background figures
        ctx.save();
        const mistG = ctx.createRadialGradient(W * 0.5, H * 0.52, 0, W * 0.5, H * 0.52, 240);
        mistG.addColorStop(0, 'rgba(80,100,160,0.22)');
        mistG.addColorStop(1, 'rgba(80,100,160,0)');
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = mistG;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }, { wall: false, rim: false, shadow: false }],

      // Layer 3: Solid wall (PAL.mid1) with moon-gate arch cutout + border frame (PAL.mid0)
      [3, () => {
        markProp('moonGate');
        markProp('archBorder');
        // Cut out the moon-gate opening from this solid wall sheet
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(gateX, gateY - gateR * 0.2, gateR, Math.PI, 0);
        ctx.rect(gateX - gateR, gateY - gateR * 0.2, gateR * 2, gateR * 1.05);
        ctx.fillStyle = 'rgba(0,0,0,1)';
        ctx.fill();
        ctx.restore();

        // Moon-gate arch border frame: MUST differ from wall color (use PAL.mid0)
        ctx.save();
        ctx.strokeStyle = PAL.mid0;
        ctx.lineWidth = 26;
        ctx.beginPath();
        ctx.arc(gateX, gateY - gateR * 0.2, gateR + 13, Math.PI, 0);
        ctx.stroke();

        ctx.fillStyle = PAL.mid0;
        ctx.fillRect(gateX - gateR - 13, gateY - gateR * 0.2 - 1, 26, gateR * 1.05 + 1);
        ctx.fillRect(gateX + gateR - 13, gateY - gateR * 0.2 - 1, 26, gateR * 1.05 + 1);

        // Brass rivets on the moon-gate arch frame
        for (let i = 0; i <= 8; i++) {
          const a = Math.PI - (i * Math.PI / 8);
          const rx = gateX + Math.cos(a) * (gateR + 13);
          const ry = gateY - gateR * 0.2 - Math.sin(a) * (gateR + 13);
          drawRivet(rx, ry, 4.5);
        }
        drawRivet(gateX - gateR, gateY + gateR * 0.4, 4.5);
        drawRivet(gateX + gateR, gateY + gateR * 0.4, 4.5);
        ctx.restore();
      }, { wall: PAL.mid1, rim: true, shadow: true }]
    ]
  });

  // Warm amber light flooding through the gate from behind
  drawAmberBacklight(W * 0.5, H * 0.44, 340, 0.65 + 0.12 * walk, t);

  // Hero walking through threshold
  const heroX = lerp(W * 0.18, W * 0.52, walk);
  const heroY = H * 0.76;
  const legSwing = Math.sin(t * 5.2) * 0.28 * (1 - u * 0.3);

  drawPaperHero(heroX, heroY, 0.95, {
    pelvisY: -178,
    tilt: Math.sin(t * 5.2) * 0.04,
    headRot: -0.08,
    leftLegRot: legSwing,
    rightLegRot: -legSwing,
    leftArmRot: -legSwing * 0.6 - 0.25,
    rightArmRot: legSwing * 0.6 + 0.45,
    lantern: 'calm',
    eyeFlare: 0
  }, t);

  // Chest lantern illuminates the space ahead as hero enters
  if (walk > 0.2) {
    const lx = heroX + 35, ly = heroY - 260;
    drawAmberBacklight(lx, ly, 220 * walk, 0.45 * walk, t);
  }
}

// ══════════════════════════════════════════════════════════
//  SCENE 2 — Lunar Calendar & Days Before  (Line 4)
//  "You knew something was off, days before it happened."
//  Moon as filled disc + halo on layer 0 (no hole)
//  Calendar pages loose on PAL.mid1
//  Paper origami crane falling + ground fissure glowing with amber
//  Hero silhouette gazes up
// ══════════════════════════════════════════════════════════
export function drawScene2_DaysBefore(t, u) {
  const mx = W * 0.5, my = H * 0.22, mr = 180;

  drawLayerStack({
    amberX: mx, amberY: my,
    amberR: 460, amberIntensity: 0.55, t,
    cutFns: [
      // Layer 0: Giant paper moon — filled disc + radiant halo (NO hole)
      [0, () => {
        markProp('moon');
        // Moon halo
        const mg = ctx.createRadialGradient(mx, my, mr * 0.75, mx, my, mr * 1.8);
        mg.addColorStop(0, 'rgba(255, 235, 175, 0.75)');
        mg.addColorStop(0.45, 'rgba(255, 184, 98, 0.35)');
        mg.addColorStop(1, 'rgba(255, 184, 98, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = mg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();

        // Filled paper moon disc
        ctx.save();
        ctx.fillStyle = '#FFF7DC';
        ctx.shadowColor = PAL.amber;
        ctx.shadowBlur = 35;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, TAU);
        ctx.fill();

        // Delicate cut-paper lunar mares
        ctx.strokeStyle = 'rgba(232, 131, 42, 0.22)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(mx - 42, my - 28, 48, 0.2, Math.PI * 1.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(mx + 55, my + 38, 58, Math.PI * 0.75, Math.PI * 1.7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(mx - 25, my + 65, 38, -0.3, Math.PI * 0.65);
        ctx.stroke();
        ctx.restore();
      }, { wall: false, rim: false, shadow: false }],

      // Layer 2: Stacked calendar pages silhouettes (loose sheets on PAL.mid1)
      [2, () => {
        markProp('calendarPages');
        for (let i = 0; i < 5; i++) {
          const py = H * 0.35 + i * 46;
          const drift = Math.sin(t * 0.6 + i * 1.4) * 14;
          ctx.save();
          ctx.translate(drift, 0);
          ctx.fillStyle = PAL.mid1;
          ctx.beginPath();
          ctx.roundRect(W * 0.14, py, W * 0.72, 36, 4);
          ctx.fill();

          // Calendar date marks (drawn dots, no destination-out)
          for (let d = 0; d < 7; d++) {
            const cx2 = W * 0.19 + d * (W * 0.62 / 6);
            circle(cx2, py + 18, 7, PAL.sky0);
            circle(cx2, py + 18, 3.5, PAL.amberDeep);
          }
          ctx.restore();
        }
      }, { wall: false, rim: true, shadow: true }],

      // Layer 3: Ground silhouette with jagged paper fissure glowing amber
      [3, () => {
        markProp('groundFissure');
        const gy = H * 0.81;
        const fix = W * 0.52;
        ctx.save();
        ctx.fillStyle = PAL.card;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(fix - 70, gy);
        // Jagged crack opening
        ctx.lineTo(fix - 40, gy + 10);
        ctx.lineTo(fix - 15, gy + 4);
        ctx.lineTo(fix + 5, gy + 18);
        ctx.lineTo(fix + 30, gy + 6);
        ctx.lineTo(fix + 65, gy + 24);
        ctx.lineTo(fix + 90, gy);
        ctx.lineTo(W, gy);
        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        ctx.fill();

        // Glowing fissure veins running down into earth
        ctx.strokeStyle = PAL.amberHot;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = PAL.amber;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(fix + 5, gy + 18);
        ctx.lineTo(fix - 18, gy + 80);
        ctx.lineTo(fix + 12, gy + 140);
        ctx.lineTo(fix - 8, gy + 210);
        ctx.stroke();

        ctx.strokeStyle = PAL.amber;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(fix + 65, gy + 24);
        ctx.lineTo(fix + 45, gy + 95);
        ctx.lineTo(fix + 70, gy + 160);
        ctx.stroke();
        ctx.restore();
      }, { wall: false, rim: true, shadow: true }]
    ]
  });

  // Falling paper origami crane
  markProp('crane');
  const craneProgress = (t * 0.22) % 1;
  const craneY = lerp(H * 0.22, H * 0.72, craneProgress);
  const craneX = W * 0.58 + Math.sin(t * 1.6) * 70 - craneProgress * 40;
  const craneRot = Math.sin(t * 2.0) * 0.15 - 0.08;
  const wingFlap = Math.sin(t * 7.5) * 0.35;

  ctx.save();
  ctx.translate(craneX, craneY);
  ctx.rotate(craneRot);
  setPaperShadow(1);

  // Left wing
  ctx.fillStyle = '#E8E3D8';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-38, -22 - wingFlap * 14);
  ctx.lineTo(-16, 6);
  ctx.closePath();
  ctx.fill();

  // Right wing
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(38, -22 + wingFlap * 14);
  ctx.lineTo(16, 6);
  ctx.closePath();
  ctx.fill();

  // Body & head & tail
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.moveTo(0, -22); // beak
  ctx.lineTo(7, 5);
  ctx.lineTo(0, 28);  // tail
  ctx.lineTo(-7, 5);
  ctx.closePath();
  ctx.fill();

  // Tiny brass eye
  circle(0, -12, 1.8, PAL.amberDeep);
  clearPaperShadow();
  ctx.restore();

  // Shadow clock — days drifting down
  const clockFall = (t * 55 + u * H * 0.3) % (H * 0.55);
  ctx.save();
  ctx.globalAlpha = 0.45;
  for (let d = 1; d <= 6; d++) {
    const dy = H * 0.28 + (clockFall + d * 105) % (H * 0.58);
    const sc2 = 0.6 + d * 0.07;
    ctx.save();
    ctx.translate(W * 0.25, dy);
    ctx.scale(sc2, sc2);
    ctx.fillStyle = PAL.amberDeep;
    ctx.font = `bold ${42 - d * 3}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.18 + 0.06 * (6 - d);
    ctx.fillText(`-${d}d`, 0, 0);
    ctx.restore();
  }
  ctx.restore();

  // Hero gazing upward at the moon and falling crane
  const heroX = W * 0.35, heroY = H * 0.81;
  drawPaperHero(heroX, heroY, 0.88, {
    pelvisY: -175,
    tilt: -0.05,
    headRot: -0.58, // looking up toward moon
    leftArmRot: -0.22,
    rightArmRot: 0.35,
    leftLegRot: 0.1,
    rightLegRot: -0.05,
    lantern: 'calm',
    eyeFlare: 0
  }, t);

  // Premonition shimmer — ripples from hero toward moon
  if (u > 0.2) {
    drawAmberBacklight(heroX, heroY - 240, 180, 0.28 * u, t);
  }
}

// ══════════════════════════════════════════════════════════
//  SCENE 3 — Overthinking Dismissal  (Lines 5 – 6)
//  "But when you said it out loud, they told you, you're just overthinking."
//  Layer 1: Floor sheet with perspective floorboards
//  Two flank figures large and close (scale ~0.95) looming
//  Hero smaller (~0.70) between them; lantern shifts to 'dim' as shards strike
//  Jagged paper word-shards flying from flanks
// ══════════════════════════════════════════════════════════
export function drawScene3_Overthinking(t, u) {
  const hitT = Wd('overthinking', 6, 's');
  const isHit = t >= hitT;
  const hitProgress = isHit ? clamp((t - hitT) / 0.35) : 0;
  const lanternMode = isHit ? 'dim' : 'calm';

  drawLayerStack({
    amberX: W * 0.5, amberY: H * 0.45,
    amberR: 380, amberIntensity: isHit ? 0.20 : 0.40, t,
    cutFns: [
      // Layer 1: Floor sheet (PAL.mid0) with perspective floorboards
      [1, () => {
        markProp('floor');
        const fy = H * 0.75;
        ctx.fillStyle = PAL.mid0;
        ctx.beginPath();
        ctx.moveTo(0, fy);
        ctx.lineTo(W, fy);
        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        ctx.fill();

        // Floorboard lines receding in perspective
        ctx.strokeStyle = PAL.sky0;
        ctx.lineWidth = 1.8;
        for (let i = 0; i <= 6; i++) {
          const bx = i * (W / 6);
          ctx.beginPath();
          ctx.moveTo(bx, H);
          ctx.lineTo(lerp(bx, W * 0.5, 0.42), fy);
          ctx.stroke();
        }
      }, { wall: false, rim: true, shadow: true }]
    ]
  });

  // Word-shard triangles flying in from flanks
  markProp('shards');
  const shardCount = 14;
  ctx.save();
  for (let i = 0; i < shardCount; i++) {
    const side    = i % 2 === 0 ? 1 : -1;
    const seed    = i * 5.13;
    const travel  = eo(seg(u, 0.1, 0.85));
    const startX  = side > 0 ? W * 1.15 : -W * 0.15;
    const endX    = W * 0.5 + side * (40 + rnd(seed) * 80);
    const fy      = H * 0.38 + rnd(seed * 2) * H * 0.28;
    const sx      = lerp(startX, endX, travel);
    const rot     = t * (1.2 + rnd(seed * 3)) * side;
    const sz      = 22 + rnd(seed * 4) * 34;

    ctx.save();
    ctx.translate(sx, fy);
    ctx.rotate(rot);
    ctx.fillStyle = i % 3 === 0 ? PAL.front1 : PAL.mid1;
    ctx.beginPath();
    ctx.moveTo(0, -sz);
    ctx.lineTo(sz * 0.6, sz * 0.5);
    ctx.lineTo(-sz * 0.6, sz * 0.5);
    ctx.closePath();
    ctx.fill();
    // Amber edge highlight on shard
    ctx.strokeStyle = 'rgba(255,184,98,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Left dismissive flank figure: large and close (scale ~0.95)
  markProp('flankFigures');
  drawPaperHero(W * 0.19, H * 0.77, 0.95, {
    pelvisY: -170,
    tilt: 0.12,
    headRot: 0.18,
    leftArmRot: 0.15,
    rightArmRot: -1.25 - 0.08 * Math.sin(t * 2.2), // dismissive pointing gesture
    leftLegRot: 0.12,
    rightLegRot: -0.08,
    lantern: null,
    chestGlow: 0,
    eyeFlare: 0
  }, t);

  // Right dismissive flank figure: large and close (scale ~0.95)
  ctx.save();
  ctx.scale(-1, 1);
  ctx.translate(-W, 0);
  drawPaperHero(W * 0.19, H * 0.77, 0.95, {
    pelvisY: -170,
    tilt: -0.12,
    headRot: -0.18,
    leftArmRot: -1.25 - 0.08 * Math.sin(t * 2.2 + 1),
    rightArmRot: 0.15,
    leftLegRot: -0.08,
    rightLegRot: 0.12,
    lantern: null,
    chestGlow: 0,
    eyeFlare: 0
  }, t);
  ctx.restore();

  // Hero center — smaller (scale ~0.70) between flank figures, lantern shifts to 'dim' as shards land
  const shrink = lerp(1.0, 0.88, eo(hitProgress));
  drawPaperHero(W * 0.5, H * 0.75, 0.70 * shrink, {
    pelvisY: -175,
    tilt: Math.sin(t * 1.4) * 0.04,
    headRot: lerp(-0.06, 0.18, eo(hitProgress)),
    leftArmRot: lerp(-0.45, -0.75, eo(hitProgress)),
    rightArmRot: lerp(0.55, 0.85, eo(hitProgress)),
    leftLegRot: 0.12,
    rightLegRot: -0.08,
    lantern: lanternMode,
    eyeFlare: 0
  }, t);
}

// ══════════════════════════════════════════════════════════
//  SCENE 4 — Intuition vs Anxiety  (Lines 7 – 8)
//  "So now you question everything. Is it intuition, or is it anxiety?"
//  Left half: warm amber glow (intuition)
//  Right half: cold steel-blue (anxiety)
//  Silhouette balance scale tilting gently above
//  Hero at the seam, head oscillating, lantern flickering gold<->blue
// ══════════════════════════════════════════════════════════
export function drawScene4_IntuitionVsAnxiety(t, u) {
  // Fill void background
  ctx.fillStyle = PAL.void;
  ctx.fillRect(0, 0, W, H);

  // Left half — warm amber (intuition)
  ctx.save();
  const leftG = ctx.createLinearGradient(0, 0, W * 0.5, 0);
  leftG.addColorStop(0, '#1a1206');
  leftG.addColorStop(1, '#2a1f0a');
  ctx.fillStyle = leftG;
  ctx.fillRect(0, 0, W * 0.5, H);
  ctx.restore();

  // Right half — cold steel-blue (anxiety)
  ctx.save();
  const rightG = ctx.createLinearGradient(W * 0.5, 0, W, 0);
  rightG.addColorStop(0, '#060f1e');
  rightG.addColorStop(1, '#030810');
  ctx.fillStyle = rightG;
  ctx.fillRect(W * 0.5, 0, W * 0.5, H);
  ctx.restore();

  // Amber backlight left
  drawAmberBacklight(W * 0.22, H * 0.42, 420, 0.5, t);

  // Cold blue glow right
  ctx.save();
  const coldG = ctx.createRadialGradient(W * 0.78, H * 0.42, 0, W * 0.78, H * 0.42, 420);
  coldG.addColorStop(0, 'rgba(80,120,200,0.35)');
  coldG.addColorStop(0.4, 'rgba(50,80,160,0.18)');
  coldG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = coldG;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Central seam divider (jagged tear)
  markProp('seam');
  ctx.save();
  ctx.strokeStyle = 'rgba(255,184,98,0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  for (let iy = 0; iy < H; iy += 20) {
    const jag = rnd(iy * 0.1) * 16 - 8;
    if (iy === 0) ctx.moveTo(W * 0.5 + jag, iy);
    else ctx.lineTo(W * 0.5 + jag, iy);
  }
  ctx.stroke();
  ctx.restore();

  // Balance scale (symbolizing weighing intuition vs anxiety)
  markProp('balanceScale');
  const scaleX = W * 0.5, scaleY = H * 0.24;
  const beamLen = 210;
  const tilt = Math.sin(t * 1.8) * 0.12;
  ctx.save();
  setPaperShadow(1.5);
  ctx.fillStyle = PAL.card;

  // Central vertical pillar & base
  ctx.beginPath();
  ctx.moveTo(scaleX - 8, scaleY + 115);
  ctx.lineTo(scaleX + 8, scaleY + 115);
  ctx.lineTo(scaleX + 5, scaleY);
  ctx.lineTo(scaleX - 5, scaleY);
  ctx.closePath();
  ctx.fill();

  // Triangular fulcrum at top
  ctx.beginPath();
  ctx.moveTo(scaleX, scaleY - 12);
  ctx.lineTo(scaleX + 16, scaleY + 14);
  ctx.lineTo(scaleX - 16, scaleY + 14);
  ctx.closePath();
  ctx.fill();
  drawRivet(scaleX, scaleY, 4.5);

  // Tilting beam
  ctx.save();
  ctx.translate(scaleX, scaleY);
  ctx.rotate(tilt);
  ctx.fillRect(-beamLen, -4, beamLen * 2, 8);
  drawRivet(-beamLen + 10, 0, 3.5);
  drawRivet(beamLen - 10, 0, 3.5);

  // Left pan suspension (warm intuition)
  const leftX = -beamLen + 10;
  ctx.strokeStyle = PAL.amber;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(leftX, 0); ctx.lineTo(leftX - 25, 60);
  ctx.moveTo(leftX, 0); ctx.lineTo(leftX + 25, 60);
  ctx.stroke();
  ctx.fillStyle = PAL.mid0;
  ctx.beginPath();
  ctx.ellipse(leftX, 64, 28, 8, 0, 0, Math.PI);
  ctx.fill();
  circle(leftX, 56, 5.5, PAL.amberHot);

  // Right pan suspension (cold anxiety)
  const rightX = beamLen - 10;
  ctx.strokeStyle = 'rgba(120, 170, 255, 0.65)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(rightX, 0); ctx.lineTo(rightX - 25, 60);
  ctx.moveTo(rightX, 0); ctx.lineTo(rightX + 25, 60);
  ctx.stroke();
  ctx.fillStyle = PAL.mid0;
  ctx.beginPath();
  ctx.ellipse(rightX, 64, 28, 8, 0, 0, Math.PI);
  ctx.fill();
  circle(rightX, 56, 5.5, '#8cb4ff');

  ctx.restore();
  clearPaperShadow();
  ctx.restore();

  // Left side — intuition: warm paper-cut plum blossoms
  markProp('blossoms');
  ctx.save();
  ctx.globalAlpha = 0.38 + 0.1 * Math.sin(t * 1.2);
  for (let i = 0; i < 7; i++) {
    const bx = rnd(i * 3.3) * W * 0.42 + 25;
    const by = rnd(i * 7.7) * H * 0.55 + H * 0.15;
    const br = 20 + rnd(i * 2.1) * 24;
    for (let p = 0; p < 5; p++) {
      const a = (p * TAU / 5);
      const px = bx + Math.cos(a) * br * 0.6;
      const py = by + Math.sin(a) * br * 0.6;
      circle(px, py, br * 0.44, PAL.amberDeep);
    }
    circle(bx, by, br * 0.2, PAL.amberHot);
  }
  ctx.restore();

  // Right side — anxiety: jagged paper fragments
  markProp('anxietyShards');
  ctx.save();
  ctx.globalAlpha = 0.42 + 0.08 * Math.sin(t * 2.5);
  for (let i = 0; i < 9; i++) {
    const ax2 = W * 0.54 + rnd(i * 4.1) * W * 0.42;
    const ay  = rnd(i * 9.3) * H * 0.55 + H * 0.15;
    const ar  = 16 + rnd(i * 6.3) * 28;
    const ang = t * (0.5 + rnd(i * 3)) + i;
    ctx.save();
    ctx.translate(ax2, ay);
    ctx.rotate(ang);
    ctx.fillStyle = PAL.front0;
    ctx.beginPath();
    ctx.moveTo(0, -ar);
    for (let v = 1; v < 7; v++) {
      const a = (v * TAU / 7);
      const r2 = v % 2 === 0 ? ar : ar * 0.45;
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Paper fiber grain on both halves
  applyPaperGrain(0.08);

  // Hero at the seam — head oscillates between warm and cold, lantern flickers gold<->blue
  const osc = Math.sin(t * 2.2) * 0.38 * (1 + u * 0.25);
  drawPaperHero(W * 0.5, H * 0.76, 0.86, {
    pelvisY: -178,
    tilt: osc * 0.08,
    headRot: osc * 0.55,
    leftArmRot: -0.42,
    rightArmRot: 0.62,
    leftLegRot: 0.18,
    rightLegRot: -0.12,
    lantern: 'flicker',
    eyeFlare: 0
  }, t);
}

// ══════════════════════════════════════════════════════════
//  SCENE 5 — Quiet Ache  (Lines 9 – 10)
//  "Being right brings no relief. Just a quiet ache that you saw it coming."
//  Environment layer: hanging paper willow branches + rain of petals
//  Hero close-up at scale 1.9 with chest at y~1000 (heroY~1522)
//  Tear starts AT the chest aperture and falls, lantern 'heavy'
// ══════════════════════════════════════════════════════════
export function drawScene5_QuietAche(t, u) {
  const heroX = W * 0.50;
  const heroY = 1522; // scale 1.9 * (-275) = -522.5 => chest at y ~ 1000

  const acheT = Wd('ache', 10, 's');
  const isAche = t >= acheT;
  const lanternMode = isAche ? 'heavy' : 'calm';

  drawLayerStack({
    amberX: heroX, amberY: 980,
    amberR: 450, amberIntensity: 0.55, t,
    cutFns: [
      // Layer 1: Distant weeping willow branches (environment layer)
      [1, () => {
        markProp('willowBranches');
        ctx.fillStyle = PAL.sky1;
        for (let b = 0; b < 9; b++) {
          const bx = W * 0.1 + b * (W * 0.8 / 8);
          const sway = Math.sin(t * 1.5 + b * 0.8) * 14;
          ctx.save();
          ctx.translate(bx + sway, 0);
          ctx.beginPath();
          ctx.moveTo(-10, 0);
          ctx.quadraticCurveTo(-14, 240, 0, 500);
          ctx.quadraticCurveTo(14, 240, 10, 0);
          ctx.closePath();
          ctx.fill();

          // Delicate leaves along the branch
          for (let l = 1; l <= 6; l++) {
            const ly = l * 72;
            const lx = Math.sin(l * 1.3) * 16;
            circle(lx, ly, 6, PAL.mid0);
          }
          ctx.restore();
        }
      }, { wall: false, rim: false, shadow: false }]
    ]
  });

  // Paper petal rain (small diamond shapes, indigo-blue)
  drawPetals(t, 32, 'rgba(74,104,154,0.55)');

  // Hero — large close-up crop (scale 1.9, chest at y ~ 1000)
  drawPaperHero(heroX, heroY, 1.9, {
    pelvisY: -175,
    tilt: 0.04,
    headRot: 0.12,
    leftArmRot: -0.65,
    rightArmRot: 0.35,  // hand near chest
    leftLegRot: 0.1,
    rightLegRot: -0.08,
    lantern: lanternMode,
    eyeFlare: 0
  }, t);

  // Tear-ember starting AT the chest (y ~ 1000)
  if (isAche) {
    markProp('tearEmber');
    const tearLt = t - acheT;
    const tearProgress = (tearLt * 0.65) % 1;
    const tearStartY = 1005;
    const tearEndY = 1420;
    const tearY = lerp(tearStartY, tearEndY, tearProgress);
    const tearX = heroX + Math.sin(t * 2.2) * 8;

    ctx.save();
    ctx.shadowColor = PAL.amber;
    ctx.shadowBlur = 22;
    ctx.fillStyle = PAL.amberHot;
    ctx.beginPath();
    ctx.moveTo(tearX, tearY - 14);
    ctx.bezierCurveTo(tearX + 8, tearY - 4, tearX + 8, tearY + 8, tearX, tearY + 14);
    ctx.bezierCurveTo(tearX - 8, tearY + 8, tearX - 8, tearY - 4, tearX, tearY - 14);
    ctx.fill();

    // Trailing glow trail
    const trailG = ctx.createLinearGradient(tearX, Math.max(tearStartY, tearY - 70), tearX, tearY);
    trailG.addColorStop(0, 'rgba(255,208,128,0)');
    trailG.addColorStop(1, 'rgba(255,184,98,0.55)');
    ctx.fillStyle = trailG;
    ctx.fillRect(tearX - 3.5, Math.max(tearStartY, tearY - 70), 7, Math.min(70, tearY - tearStartY));
    ctx.restore();
  }

  // Quiet vignette darkening edges
  const vigG = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.25, W * 0.5, H * 0.5, H * 0.72);
  vigG.addColorStop(0, 'rgba(0,0,0,0)');
  vigG.addColorStop(1, 'rgba(2,4,10,0.65)');
  ctx.fillStyle = vigG;
  ctx.fillRect(0, 0, W, H);
}

// ══════════════════════════════════════════════════════════
//  SCENE 6 — Carrying Feelings  (Lines 11 – 12)
//  "And you carry feelings that were never yours, with nowhere to put them down."
//  Four rolling paper hill layers as loose sheets with drop shadows & rims
//  Hero trudging under heavy burden basket, lantern 'heavy'
// ══════════════════════════════════════════════════════════
export function drawScene6_CarryingFeelings(t, u) {
  const trudge = u;

  drawLayerStack({
    amberX: W * 0.5, amberY: H * 0.35,
    amberR: 440, amberIntensity: 0.42, t,
    cutFns: [
      // Hill Layer 1: Distant rolling hills (sky1)
      [1, () => {
        markProp('rollingHills');
        ctx.fillStyle = PAL.sky1;
        ctx.beginPath();
        ctx.moveTo(0, H);
        waveCut(H * 0.62, 55, 0.0032, t * 0.3);
        ctx.fill();
      }, { wall: false, rim: true, shadow: true }],

      // Hill Layer 2: Mid hills (mid0)
      [2, () => {
        ctx.fillStyle = PAL.mid0;
        ctx.beginPath();
        ctx.moveTo(0, H);
        waveCut(H * 0.70, 65, 0.0048, t * 0.4 + 1.2);
        ctx.fill();
      }, { wall: false, rim: true, shadow: true }],

      // Hill Layer 3: Foreground hills (mid1)
      [3, () => {
        ctx.fillStyle = PAL.mid1;
        ctx.beginPath();
        ctx.moveTo(0, H);
        waveCut(H * 0.78, 45, 0.0058, t * 0.5 + 2.1);
        ctx.fill();
      }, { wall: false, rim: true, shadow: true }],

      // Hill Layer 4: Near ground (front0)
      [4, () => {
        ctx.fillStyle = PAL.front0;
        ctx.beginPath();
        waveCut(H * 0.84, 30, 0.007, t * 0.6 + 3.3);
        ctx.fill();
      }, { wall: false, rim: true, shadow: true }]
    ]
  });

  // Hero trudging — weight-bearing sway
  const stepCycle = t * 4;
  const trudgeX = lerp(W * 0.2, W * 0.72, eo(trudge));
  const groundY = H * 0.84;
  const bobY    = Math.abs(Math.sin(stepCycle)) * 8;

  drawPaperHero(trudgeX, groundY + bobY, 0.84, {
    pelvisY: -172,
    tilt: -0.10, // leaning forward under load
    headRot: -0.18,
    leftLegRot: Math.sin(stepCycle) * 0.35,
    rightLegRot: Math.sin(stepCycle + Math.PI) * 0.35,
    leftArmRot: Math.sin(stepCycle + Math.PI) * 0.2 - 0.3,
    rightArmRot: Math.sin(stepCycle) * 0.2 + 1.2, // arm raised holding basket strap
    lantern: 'heavy',
    eyeFlare: 0
  }, t);

  // Burden basket (glowing indigo bundle carried on back)
  markProp('burdenBasket');
  const baskX = trudgeX + 60;
  const baskY = groundY + bobY - 425;
  ctx.save();
  setPaperShadow(1.5);

  // Basket body
  ctx.fillStyle = PAL.card;
  ctx.beginPath();
  ctx.ellipse(baskX, baskY, 58, 45, -0.2, 0, TAU);
  ctx.fill();

  // Basket weave lines
  ctx.strokeStyle = PAL.cardEdge;
  ctx.lineWidth = 1.6;
  for (let bi = 0; bi < 5; bi++) {
    const by2 = baskY - 30 + bi * 15;
    ctx.beginPath();
    ctx.ellipse(baskX, by2, 58 - bi * 3, 6, -0.2, 0, TAU);
    ctx.stroke();
  }

  // Indigo burden-stones glowing inside basket
  const stoneG = ctx.createRadialGradient(baskX, baskY, 0, baskX, baskY, 58);
  stoneG.addColorStop(0, 'rgba(74,104,154,0.75)');
  stoneG.addColorStop(0.6, 'rgba(42,61,110,0.55)');
  stoneG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = stoneG;
  ctx.fillRect(baskX - 65, baskY - 55, 130, 110);
  ctx.restore();

  // Individual stones with brass highlights
  for (let si = 0; si < 6; si++) {
    const sx2 = baskX + (rnd(si * 4.1) - 0.5) * 70;
    const sy2 = baskY + (rnd(si * 7.3) - 0.5) * 36;
    circle(sx2, sy2, 9 + rnd(si * 2.3) * 10, PAL.mid0);
    drawRivet(sx2, sy2, 2.5);
  }
  clearPaperShadow();
  ctx.restore();
}

// ══════════════════════════════════════════════════════════
//  SCENE 7 — Not Broken (Kintsugi)  (Lines 13 – 14)
//  "If this is you, you are not broken. You are not dramatic."
//  Rising dawn sun = filled amber disc + rays (NO destination-out)
//  Hero stands tall, kintsugi gold seams heal, lantern 'open' rising
//  Burden basket resting at side
// ══════════════════════════════════════════════════════════
export function drawScene7_NotBroken(t, u) {
  const rise = eo(seg(u, 0.0, 0.75));
  const brokenT = Wd('broken', 13, 's');
  const isHealed = t >= brokenT;
  const sunY = H * 0.72 - rise * H * 0.45;
  const sunR = 110 + 75 * rise;

  drawLayerStack({
    amberX: W * 0.5, amberY: sunY,
    amberR: 480 + rise * 180, amberIntensity: 0.40 + 0.45 * rise, t,
    cutFns: [
      // Layer 0: Rising dawn sun — filled amber disc + rays (NO destination-out)
      [0, () => {
        markProp('risingSun');
        // Sun rays
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let r2 = 0; r2 < 16; r2++) {
          const ra = (r2 * TAU / 16) + t * 0.12;
          const rLen = 260 + rnd(r2 * 3.1) * 110;
          ctx.strokeStyle = `rgba(255, 215, 130, ${0.28 * rise})`;
          ctx.lineWidth = 5 + rnd(r2) * 4;
          ctx.beginPath();
          ctx.moveTo(W * 0.5, sunY);
          ctx.lineTo(W * 0.5 + Math.cos(ra) * rLen, sunY + Math.sin(ra) * rLen);
          ctx.stroke();
        }
        ctx.restore();

        // Sun halo
        const sg = ctx.createRadialGradient(W * 0.5, sunY, sunR * 0.6, W * 0.5, sunY, sunR * 1.6);
        sg.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
        sg.addColorStop(0.35, 'rgba(255, 195, 90, 0.60)');
        sg.addColorStop(1, 'rgba(232, 131, 42, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();

        // Filled amber sun disc
        ctx.save();
        ctx.fillStyle = '#FFF5CD';
        ctx.shadowColor = PAL.amber;
        ctx.shadowBlur = 36;
        ctx.beginPath();
        ctx.arc(W * 0.5, sunY, sunR, 0, TAU);
        ctx.fill();
        ctx.restore();
      }, { wall: false, rim: false, shadow: false }]
    ]
  });

  // Warm sun glow rising
  drawAmberBacklight(W * 0.5, sunY, 320 + 160 * rise, 0.55 + 0.35 * rise, t);

  // Basket set down (resting on ground at left)
  markProp('restingBasket');
  ctx.save();
  ctx.globalAlpha = 0.85;
  setPaperShadow(1);
  ctx.fillStyle = PAL.card;
  ctx.beginPath();
  ctx.ellipse(W * 0.22, H * 0.82, 52, 38, 0.08, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PAL.cardEdge;
  ctx.lineWidth = 1.5;
  for (let bi = 0; bi < 4; bi++) {
    const by2 = H * 0.82 - 20 + bi * 14;
    ctx.beginPath();
    ctx.ellipse(W * 0.22, by2, 50 - bi * 3, 6, 0.08, 0, TAU);
    ctx.stroke();
  }
  clearPaperShadow();
  ctx.restore();

  // Hero standing tall — kintsugi gold seams healing, lantern 'open' rising
  if (isHealed) markProp('kintsugi');
  const heroX = W * 0.52, heroY = H * 0.77;
  drawPaperHero(heroX, heroY, 0.90, {
    pelvisY: lerp(-160, -188, rise),
    tilt: lerp(0.08, 0, rise),     // straightening up proudly
    headRot: lerp(0.05, -0.28, rise), // head lifting to dawn
    leftArmRot: lerp(-0.6, -1.0, rise),
    rightArmRot: lerp(0.8, 0.5, rise),
    leftLegRot: 0.1,
    rightLegRot: -0.08,
    lantern: isHealed ? 'open' : 'calm',
    eyeFlare: 0,
    kintsugi: isHealed
  }, t);

  // Golden radiance around hero on full kintsugi
  if (isHealed) {
    drawAmberBacklight(heroX, heroY - 260, 200, 0.40 * rise, t);
  }
}

// ══════════════════════════════════════════════════════════
//  SCENE 8 — Never Alone (Finale)  (Lines 15 – 16)
//  "You are simply tuned in, and you were never alone."
//  Corona drawn through layer stack with non-zero intensity
//  Rosette cut into solid wall sheet so amber corona blazes through petals
//  8 silhouette figures in ring holding hands, hero at center with lantern 'open'
// ══════════════════════════════════════════════════════════
export function drawScene8_NeverAlone(t, u) {
  const bloom = eo(seg(u, 0.0, 0.65));
  const glow  = eo(seg(u, 0.1, 0.85));

  // Stacked layer backdrop with amber corona backlight
  markProp('corona');
  drawLayerStack({
    amberX: W * 0.5, amberY: H * 0.5,
    amberR: 560 * bloom + 140,
    amberIntensity: 0.75 * glow + 0.15,
    t,
    cutFns: [
      // Layer 1: Solid wall sheet (PAL.mid1) with 8-petal rosette cut out
      [1, () => {
        markProp('rosetteWall');
        const cx2 = W * 0.5, cy2 = H * 0.5;
        // Cut out the petals and central circle from this wall sheet
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        for (let p = 0; p < 8; p++) {
          const a = (p * TAU / 8) + t * 0.06;
          const px = cx2 + Math.cos(a) * 230 * bloom;
          const py = cy2 + Math.sin(a) * 230 * bloom;
          ctx.beginPath();
          ctx.arc(px, py, 115 * bloom, 0, TAU);
          ctx.fillStyle = 'rgba(0,0,0,1)';
          ctx.fill();
        }
        // Central circle aperture
        ctx.beginPath();
        ctx.arc(cx2, cy2, 160 * bloom, 0, TAU);
        ctx.fillStyle = 'rgba(0,0,0,1)';
        ctx.fill();
        ctx.restore();

        // Delicate paper petal rims with brass rivets
        ctx.save();
        ctx.strokeStyle = `rgba(255, 208, 128, ${0.75 * glow})`;
        ctx.lineWidth = 2.5;
        for (let p = 0; p < 8; p++) {
          const a = (p * TAU / 8) + t * 0.06;
          const px = cx2 + Math.cos(a) * 230 * bloom;
          const py = cy2 + Math.sin(a) * 230 * bloom;
          ctx.beginPath();
          ctx.arc(px, py, 115 * bloom, 0, TAU);
          ctx.stroke();
          drawRivet(px, py, 3.5);
        }
        ctx.restore();
      }, { wall: PAL.mid1, rim: true, shadow: true }]
    ]
  });

  // 8 petal glow rings shining through petals
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let p = 0; p < 8; p++) {
    const a = (p * TAU / 8) + t * 0.06;
    const px = W * 0.5 + Math.cos(a) * 230 * bloom;
    const py = H * 0.5 + Math.sin(a) * 230 * bloom;
    drawAmberBacklight(px, py, 130 * bloom, 0.45 * glow, t);
  }
  ctx.restore();

  // 8 silhouette figures in a ring holding hands around hero
  markProp('figureRing');
  const ringR = 315 * bloom;
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU / 8) + t * 0.04;
    const fx = W * 0.5 + Math.cos(a) * ringR;
    const fy = H * 0.5 + Math.sin(a) * ringR + 155;

    const figScale = 0.44 + bloom * 0.06;
    drawPaperHero(fx, fy, figScale, {
      pelvisY: -165,
      tilt: Math.cos(a) * 0.08,
      headRot: 0,
      leftArmRot: -1.15, // arms wide reaching to neighbors
      rightArmRot: 1.15,
      leftLegRot: 0.08,
      rightLegRot: -0.08,
      lantern: 'calm',
      eyeFlare: 0
    }, t);
  }

  // Hero at center — triumphant with lantern 'open'
  drawPaperHero(W * 0.5, H * 0.5 + 195, 0.92, {
    pelvisY: -180,
    tilt: 0,
    headRot: -0.32,  // head lifted high
    leftArmRot: -1.22, // arms wide open
    rightArmRot: 1.22,
    leftLegRot: 0.12,
    rightLegRot: -0.12,
    lantern: 'open',
    eyeFlare: 0,
    kintsugi: true
  }, t);

  // Concentric amber ripple rings from hero
  amberRipple(W * 0.5, H * 0.5 + 50, 8, 580 * bloom, t);

  // Fine paper petal shower
  drawPetals(t, 24, 'rgba(255,184,98,0.40)');

  // Final warm vignette-bloom
  if (u > 0.65) {
    const bloom2 = eo(seg(u, 0.65, 1.0));
    const finalG = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, H * 0.65);
    finalG.addColorStop(0, `rgba(255,184,98,${0.12 * bloom2})`);
    finalG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = finalG;
    ctx.fillRect(0, 0, W, H);
  }
}
