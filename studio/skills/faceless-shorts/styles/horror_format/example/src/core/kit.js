// Horror Format: The Component Zoo
// Implements Digital Horror v1.1 & Visual Style Sheet (R.E.D. Systems):
// Subject 7 stick hero, 12 core icons, 3 room templates, CCTV HUD, physics & lighting.
import { ctx, W, H, C, TAU, lerp, clamp, rnd, rr, circle, ell, line } from './lib.js';

export const FLOOR = 1350;     // wall meets floor in room frames
export const GROUND = 1560;    // hero standing plane

// ═════════════════════════ SUBJECT 7 (HERO) ═════════════════════════
const rad = (d) => d * Math.PI / 180;

function limb(x, y, len1, a1, len2, a2, dir, w, color = C.ink) {
  const k = [x + Math.sin(rad(a1)) * len1 * dir, y + Math.cos(rad(a1)) * len1];
  const e = [k[0] + Math.sin(rad(a1 + a2)) * len2 * dir, k[1] + Math.cos(rad(a1 + a2)) * len2];
  line([[x, y], k, e], color, w);
  return e;
}

/**
 * Subject 7: A stick hero with an oversized emergency red head and reactive eyes.
 * Body is ink-black to blend into shadows.
 */
export function person(o = {}) {
  const h = o.h || 680, d = o.dir || 1, w = h * 0.032, wk = o.walk;
  const hipY = o.y - h * 0.46, shY = o.y - h * 0.77, r = h * 0.115;

  ctx.save();
  // Optional red rim glow from the key lamp
  if (o.glow) {
    ctx.shadowColor = C.glow;
    ctx.shadowBlur = Math.round(h * 0.02);
  }

  ctx.translate(o.x, hipY);
  ctx.rotate(rad((o.lean || 0) * d));
  ctx.translate(-o.x, -hipY);

  const sw = wk != null ? Math.sin(wk) : 0;
  const legs = o.legs || {
    L: [wk != null ? sw * 24 : 6, wk != null ? Math.max(0, -sw) * 28 + 6 : 4],
    R: [wk != null ? -sw * 24 : -6, wk != null ? Math.max(0, sw) * 28 + 6 : 4]
  };
  const arms = o.arms || {
    L: [wk != null ? -sw * 20 : -8, 12],
    R: [wk != null ? sw * 20 : 10, 16]
  };

  // Back limbs
  limb(o.x, hipY, h * 0.25, legs.L[0], h * 0.23, -legs.L[1], d, w, C.ink);
  limb(o.x, shY + h * 0.02, h * 0.17, arms.L[0], h * 0.16, arms.L[1], d, w, C.ink);

  // Spine
  line([[o.x, hipY], [o.x, shY]], C.ink, w * 1.15);

  // Front limbs
  limb(o.x, hipY, h * 0.25, legs.R[0], h * 0.23, -legs.R[1], d, w, C.ink);
  const hand = limb(o.x, shY + h * 0.02, h * 0.17, arms.R[0], h * 0.16, arms.R[1], d, w, C.ink);
  circle(hand[0], hand[1], w * 0.9, C.ink);

  if (o.hold) o.hold(hand[0], hand[1]);

  // Head: Solid Emergency Red Circle
  const hx = o.x + d * r * 0.08, hy = shY - r * 1.12;
  circle(hx, hy, r, C.emergency);

  // Subtle rim light highlight on lit side
  if (o.rim) {
    ctx.beginPath();
    ctx.arc(hx, hy, r, Math.PI * 0.5, Math.PI * 1.5, false);
    ctx.strokeStyle = C.glow;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Reactive face
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  face(hx + d * r * 0.15, hy, r, d, o);

  ctx.restore();
}

/**
 * Subject 7's Reactive Eye & Expression System
 * 6 States: calm, happy, worried, scared, determined, sleepy
 */
export function face(fx, fy, r, d, o = {}) {
  const m = o.mood || 'calm';
  const lk = o.look || [d * 0.3, 0];
  const blink = o.blink || 0;
  const isScared = m === 'scared', isWorried = m === 'worried';
  const scleraScale = isScared ? 1.25 : 1.0;
  const ex = r * 0.32, ey = -r * 0.06;

  // Eyes (Off-white sclera + black pupils)
  for (const s of [-1, 1]) {
    const cx = fx + s * ex, cy = fy + ey;

    if (m === 'happy') {
      ctx.beginPath();
      ctx.arc(cx, cy + r * 0.06, r * 0.18, Math.PI * 1.1, Math.PI * 1.9);
      ctx.strokeStyle = C.eye;
      ctx.lineWidth = r * 0.09;
      ctx.lineCap = 'round';
      ctx.stroke();
      continue;
    }

    const ry = r * 0.32 * scleraScale * (1 - blink * 0.92) * (m === 'sleepy' ? 0.4 : 1);
    ell(cx, cy, r * 0.24 * scleraScale, Math.max(1, ry), C.eye);

    if (blink < 0.6) {
      // Pupils shrink pinpoint when scared
      const pupilR = isScared ? r * 0.06 : (m === 'sleepy' ? r * 0.09 : r * 0.11);
      const px = cx + lk[0] * r * 0.08;
      const py = cy + lk[1] * r * 0.09 + (m === 'sleepy' ? r * 0.04 : 0);
      circle(px, py, pupilR, C.ink);
    }
  }

  // Brows
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = r * 0.08;
  ctx.lineCap = 'round';

  if (isWorried || isScared) {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      // Inner brows raised up
      ctx.moveTo(fx + s * ex - r * 0.2, fy - r * 0.44 + (s > 0 ? -r * 0.06 : 0));
      ctx.lineTo(fx + s * ex + r * 0.2, fy - r * 0.44 + (s > 0 ? 0 : -r * 0.06));
      ctx.stroke();
    }
  } else if (m === 'determined') {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      // Angled down-inward
      ctx.moveTo(fx + s * ex - r * 0.2 * s, fy - r * 0.52);
      ctx.lineTo(fx + s * ex + r * 0.2 * s, fy - r * 0.38);
      ctx.stroke();
    }
  }

  // Mouth
  ctx.beginPath();
  if (m === 'happy') {
    ctx.arc(fx, fy + r * 0.38, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI);
  } else if (isScared) {
    // Small open "o" mouth
    ell(fx, fy + r * 0.48, r * 0.09, r * 0.13, C.ink);
    return;
  } else if (isWorried) {
    // Wobbly tremoring mouth
    ctx.moveTo(fx - r * 0.14, fy + r * 0.52);
    ctx.quadraticCurveTo(fx, fy + r * 0.42, fx + r * 0.14, fy + r * 0.52);
  } else {
    // Neutral flat mouth
    ctx.moveTo(fx - r * 0.12, fy + r * 0.46);
    ctx.lineTo(fx + r * 0.12, fy + r * 0.46);
  }
  ctx.stroke();
}

/** Close-up frame on Subject 7's head */
export function bigHead(x, y, r, o = {}) {
  circle(x, y, r, C.emergency);
  face(x + (o.dir || 1) * r * 0.1, y, r, o.dir || 1, o);
}

// ═════════════════════════ ROOMS & SCENES ═════════════════════════

function shell() {
  // Back wall
  ctx.fillStyle = C.dark;
  ctx.fillRect(-300, -300, W + 600, FLOOR + 300);

  // Shadow base / wainscot
  ctx.fillStyle = C.stark;
  ctx.fillRect(-300, FLOOR - 60, W + 600, 60);

  // Floor
  ctx.fillStyle = C.blood;
  ctx.fillRect(-300, FLOOR, W + 600, H - FLOOR + 300);

  // Floor plank lines
  ctx.strokeStyle = C.stark;
  ctx.lineWidth = 5;
  for (let y = FLOOR + 80; y < H + 300; y += 100) {
    ctx.beginPath();
    ctx.moveTo(-300, y);
    ctx.lineTo(W + 300, y);
    ctx.stroke();
  }
}

/** Emergency Red Moon through window */
export function windowPane(x, y, w, h, moonAlpha = 1) {
  // Window frame
  rr(x - 14, y - 14, w + 28, h + 28, 12);
  ctx.fillStyle = C.stark;
  ctx.fill();

  // Glass background
  rr(x, y, w, h, 6);
  ctx.fillStyle = C.ink;
  ctx.fill();

  // Red Moon
  if (moonAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = moonAlpha;
    circle(x + w * 0.72, y + h * 0.32, 42, C.emergency);
    // Moon halo
    ctx.globalAlpha = 0.25 * moonAlpha;
    circle(x + w * 0.72, y + h * 0.32, 65, C.glow);
    // Distant stars
    ctx.globalAlpha = 0.5 * moonAlpha;
    for (let i = 0; i < 9; i++) {
      circle(x + rnd(i) * (w - 20) + 10, y + rnd(i + 5) * (h * 0.7) + 10, 2.5, C.emergency);
    }
    ctx.restore();
  }

  // Cross panes
  ctx.fillStyle = C.stark;
  ctx.fillRect(x + w / 2 - 6, y, 12, h);
  ctx.fillRect(x, y + h / 2 - 6, w, 12);
}

/** Red Key Floor Lamp */
export function floorLamp(x, y, on = true) {
  if (on) {
    // Light bloom cone casting across the room
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.moveTo(x, y - 430);
    ctx.lineTo(x + 750, y + 200);
    ctx.lineTo(x - 100, y + 200);
    ctx.closePath();
    ctx.fillStyle = C.glow;
    ctx.fill();

    // Bulb glow halo
    ctx.globalAlpha = 0.25;
    circle(x, y - 430, 90, C.glow);
    ctx.restore();
  }

  // Stem & Base
  line([[x, y], [x, y - 430]], C.ink, 10);
  ell(x, y, 64, 14, C.ink);

  // Shade
  ctx.beginPath();
  ctx.moveTo(x - 45, y - 430);
  ctx.lineTo(x + 45, y - 430);
  ctx.lineTo(x + 75, y - 520);
  ctx.lineTo(x - 75, y - 520);
  ctx.closePath();
  ctx.fillStyle = on ? C.emergency : C.crimson;
  ctx.fill();
}

export function sofa(x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Backrest
  rr(-310, -240, 620, 160, 36);
  ctx.fillStyle = C.blood;
  ctx.fill();
  // Cushions
  rr(-340, -130, 680, 130, 28);
  ctx.fillStyle = C.deep;
  ctx.fill();
  // Armrests
  rr(-370, -190, 90, 190, 26);
  ctx.fillStyle = C.blood;
  ctx.fill();
  rr(280, -190, 90, 190, 26);
  ctx.fill();
  // Legs
  ctx.fillStyle = C.ink;
  ctx.fillRect(-310, 0, 20, 28);
  ctx.fillRect(290, 0, 20, 28);
  ctx.restore();
}

export function plant(x, y) {
  for (const [dx, dy, r] of [[-30, -90, -0.4], [0, -120, 0], [30, -90, 0.4], [-15, -145, -0.2], [20, -150, 0.25]]) {
    ell(x + dx, y + dy, 26, 65, C.stark, r);
  }
  rr(x - 55, y - 40, 110, 120, 14);
  ctx.fillStyle = C.deep;
  ctx.fill();
}

export function frameArt(x, y, w, h) {
  rr(x, y, w, h, 6);
  ctx.fillStyle = C.ink;
  ctx.fill();
  rr(x + 10, y + 10, w - 20, h - 20, 3);
  ctx.fillStyle = C.blood;
  ctx.fill();
  // Anomaly icon inside frame
  circle(x + w / 2, y + h / 2, 28, C.emergency);
}

export function door(x, y, open = 0) {
  rr(x - 150, y - 560, 300, 560, [16, 16, 0, 0]);
  ctx.fillStyle = C.ink;
  ctx.fill();

  ctx.save();
  ctx.translate(x - 130, 0);
  ctx.scale(1 - open * 0.75, 1);
  rr(0, y - 540, 260, 540, [10, 10, 0, 0]);
  ctx.fillStyle = C.blood;
  ctx.fill();

  rr(30, y - 500, 200, 200, 8);
  ctx.strokeStyle = C.stark;
  ctx.lineWidth = 8;
  ctx.stroke();

  rr(30, y - 260, 200, 200, 8);
  ctx.stroke();

  circle(225, y - 270, 14, C.emergency);
  ctx.restore();
}

export function contactShadow(x, y, w = 180, height = 0) {
  const alpha = Math.max(0.1, 0.7 - height * 0.003);
  const sw = Math.max(20, w * (1 - height * 0.002));
  ctx.save();
  ctx.globalAlpha = alpha;
  ell(x, y, sw, 18, C.ink);
  ctx.restore();
}

// Scene 1: Living Room (Static Locked-off)
export function livingRoom(o = {}) {
  shell();
  windowPane(640, 360, 360, 420);
  frameArt(120, 420, 240, 180);
  floorLamp(160, FLOOR + 40, o.lampOn ?? true);
  sofa(540, FLOOR + 120, 0.95);
  plant(960, FLOOR + 40);
}

// Scene 2: Hallway (Side-Profile Walk)
export function hallway(o = {}) {
  shell();
  door(260, FLOOR + 40, o.openA || 0);
  door(820, FLOOR + 40, o.openB || 0);
  // Red ceiling emergency lamps
  for (const cx of [260, 540, 820]) {
    ell(cx, 160, 60, 16, C.stark);
    circle(cx, 175, 12, C.emergency);
    ctx.save();
    ctx.globalAlpha = 0.15;
    circle(cx, 175, 40, C.glow);
    ctx.restore();
  }
}

// Scene 3: Bedroom (Close-up push-in)
export function bedroom(o = {}) {
  shell();
  windowPane(540, 320, 440, 500);
  // Curtain
  rr(490, 300, 90, 540, 12);
  ctx.fillStyle = C.blood;
  ctx.fill();
  // Bed frame & mattress
  rr(120, FLOOR - 240, 840, 240, 24);
  ctx.fillStyle = C.deep;
  ctx.fill();
  // Pillow
  rr(160, FLOOR - 280, 240, 100, 20);
  ctx.fillStyle = C.blood;
  ctx.fill();
}

// ═════════════════════════ 12 PROPS & ICONS ═════════════════════════

export function cctvCamera(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-50, -30, 90, 50, 8); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.moveTo(40, -15); ctx.lineTo(75, -35); ctx.lineTo(75, 35); ctx.lineTo(40, 15); ctx.closePath(); ctx.fill();
  line([[-20, 20], [-20, 50], [10, 50]], col, 10);
  circle(10, -5, 12, C.ink);
  circle(10, -5, 5, col);
  ctx.restore();
}

export function smartphone(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-35, -60, 70, 120, 14); ctx.fillStyle = col; ctx.fill();
  rr(-28, -48, 56, 96, 6); ctx.fillStyle = C.ink; ctx.fill();
  circle(0, 40, 4, col);
  ctx.restore();
}

export function laptop(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-50, -45, 100, 65, 8); ctx.fillStyle = col; ctx.fill();
  rr(-42, -37, 84, 49, 4); ctx.fillStyle = C.ink; ctx.fill();
  rr(-65, 20, 130, 14, 6); ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}

export function usbDrive(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-18, -25, 36, 60, 6); ctx.fillStyle = col; ctx.fill();
  rr(-12, -45, 24, 22, 2); ctx.fillStyle = C.ash; ctx.fill();
  circle(0, 15, 5, C.ink);
  ctx.restore();
}

export function monitor(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-60, -45, 120, 80, 10); ctx.fillStyle = col; ctx.fill();
  rr(-52, -37, 104, 64, 4); ctx.fillStyle = C.ink; ctx.fill();
  ctx.fillRect(-12, 35, 24, 25);
  rr(-35, 55, 70, 10, 4); ctx.fill();
  ctx.restore();
}

export function radio(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-60, -35, 120, 75, 12); ctx.fillStyle = col; ctx.fill();
  line([[-40, -35], [-40, -80]], col, 6); circle(-40, -82, 5, col);
  circle(-25, 5, 24, C.ink);
  circle(-25, 5, 10, col);
  for (let i = 0; i < 3; i++) {
    rr(15, -15 + i * 16, 35, 8, 4); ctx.fillStyle = C.ink; ctx.fill();
  }
  ctx.restore();
}

export function folder(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-50, -30); ctx.lineTo(-15, -30); ctx.lineTo(-5, -15); ctx.lineTo(50, -15);
  ctx.lineTo(50, 35); ctx.lineTo(-50, 35); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}

export function envelope(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-50, -32, 100, 64, 8); ctx.fillStyle = col; ctx.fill();
  line([[-46, -28], [0, 8], [46, -28]], C.ink, 5);
  ctx.restore();
}

export function warningTriangle(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -50); ctx.lineTo(50, 35); ctx.lineTo(-50, 35); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.fillRect(-4, -18, 8, 26);
  circle(0, 20, 5, C.ink);
  ctx.restore();
}

export function antennaTower(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, -60], [0, 45]], col, 6);
  line([[-30, 45], [0, -30], [30, 45]], col, 6);
  circle(0, -62, 7, col);
  // Signal waves
  for (const r of [25, 45]) {
    ctx.beginPath(); ctx.arc(0, -60, r, -Math.PI * 0.75, -Math.PI * 0.25);
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
  }
  ctx.restore();
}

export function audioWaveform(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const hs = [16, 32, 54, 78, 40, 65, 85, 50, 35, 18];
  hs.forEach((h, i) => {
    const px = -55 + i * 12;
    rr(px, -h / 2, 7, h, 3); ctx.fillStyle = col; ctx.fill();
  });
  ctx.restore();
}

export function eyeIcon(x, y, s = 1, col = C.emergency) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-55, 0);
  ctx.quadraticCurveTo(0, -42, 55, 0);
  ctx.quadraticCurveTo(0, 42, -55, 0);
  ctx.fillStyle = col; ctx.fill();
  circle(0, 0, 18, C.ink);
  circle(0, 0, 8, col);
  ctx.restore();
}

// ═════════════════════════ CCTV / HUD OVERLAY ═════════════════════════

function formatTime(sec) {
  const baseH = 1, baseM = 10, totalS = baseH * 3600 + baseM * 60 + Math.floor(sec);
  const h = String(Math.floor(totalS / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalS % 3600) / 60)).padStart(2, '0');
  const s = String(totalS % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function cctvOverlay(t = 0, opts = {}) {
  ctx.save();
  ctx.letterSpacing = '1px';

  // 1. Corner brackets
  ctx.strokeStyle = C.emergency;
  ctx.lineWidth = 3;
  const bw = 50, bh = 50, mx = 40, my = 50;

  // Top-left
  ctx.beginPath(); ctx.moveTo(mx, my + bh); ctx.lineTo(mx, my); ctx.lineTo(mx + bw, my); ctx.stroke();
  // Top-right
  ctx.beginPath(); ctx.moveTo(W - mx - bw, my); ctx.lineTo(W - mx, my); ctx.lineTo(W - mx, my + bh); ctx.stroke();
  // Bottom-left
  ctx.beginPath(); ctx.moveTo(mx, H - my - bh); ctx.lineTo(mx, H - my); ctx.lineTo(mx + bw, H - my); ctx.stroke();
  // Bottom-right
  ctx.beginPath(); ctx.moveTo(W - mx - bw, H - my); ctx.lineTo(W - mx, H - my); ctx.lineTo(W - mx, H - my - bh); ctx.stroke();

  // 2. Top-center Hexagon 'X' badge (matching reference sheet)
  const hx = W / 2, hy = 56;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const px = hx + 22 * Math.cos(a), py = hy + 22 * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = C.emergency;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  line([[hx - 8, hy - 8], [hx + 8, hy + 8]], C.emergency, 3);
  line([[hx + 8, hy - 8], [hx - 8, hy + 8]], C.emergency, 3);

  // 3. Top-left Metadata
  ctx.font = '800 24px monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = C.emergency;
  ctx.fillText('HERO_ID: SUBJECT_7', mx + 20, my + 30);
  ctx.font = '700 18px monospace';
  ctx.fillStyle = C.crimson;
  ctx.fillText('STATUS: CRITICAL', mx + 20, my + 56);

  // 4. Top-right & Bottom-right real-time ticking timestamp
  const ts = formatTime(t);
  ctx.font = '800 24px monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = C.emergency;
  ctx.fillText(ts, W - mx - 20, my + 30);
  ctx.fillText(ts, W - mx - 20, H - my - 24);

  // 5. Bottom-right REC indicator (blinks at 1 Hz)
  const recOn = (t % 1.0) < 0.65;
  if (recOn) {
    circle(W - mx - 180, H - my - 32, 8, C.emergency);
  }
  ctx.font = '800 20px monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = recOn ? C.emergency : C.stark;
  ctx.fillText('REC', W - mx - 135, H - my - 24);

  // 6. Ambient System Error labels (low opacity)
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.font = '800 18px monospace';
  ctx.fillStyle = C.emergency;
  ctx.textAlign = 'left';
  ctx.fillText('CCTV / CRITICAL FAILURE', mx + 20, 140);
  ctx.fillText('ANOMALY DETECTED', mx + 20, H - my - 70);
  ctx.fillText('UNAUTHORIZED ACCESS', mx + 20, H - my - 24);
  ctx.textAlign = 'right';
  ctx.fillText('SYS.ERR: 0xRED_07', W - mx - 20, 140);
  ctx.restore();

  // 7. Scanlines (3px pitch, 8% opacity)
  ctx.save();
  ctx.fillStyle = 'rgba(7, 4, 5, 0.12)';
  for (let y = 0; y < H; y += 4) {
    ctx.fillRect(0, y, W, 1.5);
  }
  ctx.restore();

  // 8. Perimeter Vignette
  ctx.save();
  const grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.65);
  grad.addColorStop(0, 'rgba(7, 4, 5, 0)');
  grad.addColorStop(1, 'rgba(7, 4, 5, 0.45)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // 9. Glitch effect when anomaly triggers
  if (opts.glitch && opts.glitch > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.4, opts.glitch);
    for (let i = 0; i < 8; i++) {
      const gy = rnd(i + t) * H;
      const gh = rnd(i + 12) * 20 + 4;
      const shift = (rnd(i + 33) - 0.5) * 60;
      ctx.fillStyle = C.emergency;
      ctx.fillRect(shift, gy, W, gh);
    }
    ctx.restore();
  }

  ctx.restore();
}

