// Style Comparison Sheet: 4 Distinct Visual Aesthetics for "Sensing Danger 10s Early"
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const W = 2160, H = 1920;
const TAU = Math.PI * 2;

// ── Utility Drawing Primitives ─────────────────────────────────────────────
const circle = (x, y, r, fill, stroke, sw = 2) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.stroke(); }
};

const line = (pts, color, w = 2, dash = []) => {
  if (pts.length < 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dash.length) ctx.setLineDash(dash);
  ctx.stroke();
  ctx.restore();
};

// Clean inline subtitle renderer that prevents any word overlap
function drawSubtitlePill(fullText, highlightWord, cx, cy, opts = {}) {
  ctx.save();
  const font = opts.font || "900 32px 'Inter', sans-serif";
  ctx.font = font;
  ctx.textBaseline = 'middle';
  
  const mainCol = opts.mainColor || '#FFFFFF';
  const highCol = opts.highlightColor || '#FFCC00';
  
  let parts = [];
  if (highlightWord && fullText.includes(highlightWord)) {
    const idx = fullText.indexOf(highlightWord);
    const before = fullText.slice(0, idx);
    const highlight = highlightWord;
    const after = fullText.slice(idx + highlightWord.length);
    if (before) parts.push({ text: before, color: mainCol });
    parts.push({ text: highlight, color: highCol, glow: true });
    if (after) parts.push({ text: after, color: mainCol });
  } else {
    parts.push({ text: fullText, color: mainCol });
  }
  
  const totalW = parts.reduce((acc, p) => acc + ctx.measureText(p.text).width, 0);
  const pillW = Math.max(totalW + 60, opts.minW || 0);
  const pillH = opts.pillH || 64;
  
  // Outer shadow / glow
  if (opts.shadowColor) {
    ctx.shadowColor = opts.shadowColor;
    ctx.shadowBlur = opts.shadowBlur || 20;
  }
  
  // Background card
  ctx.fillStyle = opts.bg || 'rgba(10, 14, 24, 0.9)';
  ctx.beginPath();
  ctx.roundRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, opts.radius ?? 14);
  ctx.fill();
  
  // Border
  if (opts.borderColor) {
    ctx.strokeStyle = opts.borderColor;
    ctx.lineWidth = opts.borderWidth || 2;
    ctx.stroke();
  }
  
  // Reset shadow for crisp text
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  
  // Render text segments sequentially
  let currentX = cx - totalW / 2;
  ctx.textAlign = 'left';
  for (const p of parts) {
    if (p.glow && opts.glowColor) {
      ctx.save();
      ctx.shadowColor = opts.glowColor;
      ctx.shadowBlur = 16;
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, currentX, cy);
      ctx.restore();
    } else {
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, currentX, cy);
    }
    currentX += ctx.measureText(p.text).width;
  }
  
  ctx.restore();
}

// Header banner for each quadrant
function drawQuadrantHeader(badgeText, subtitleText, cx, cy, badgeColor, borderColor) {
  ctx.save();
  ctx.translate(cx, cy);
  
  ctx.font = "900 24px 'Inter', sans-serif";
  const tw1 = ctx.measureText(badgeText).width;
  ctx.font = "700 18px 'Inter', sans-serif";
  const tw2 = ctx.measureText(subtitleText).width;
  const pillW = Math.max(tw1, tw2) + 70;
  
  ctx.fillStyle = 'rgba(8, 12, 20, 0.92)';
  ctx.beginPath();
  ctx.roundRect(-pillW / 2, -34, pillW, 68, 16);
  ctx.fill();
  
  ctx.strokeStyle = borderColor || 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  
  // Title badge
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = "900 24px 'Inter', sans-serif";
  ctx.fillStyle = badgeColor || '#FFFFFF';
  ctx.fillText(badgeText, 0, -10);
  
  // Subtitle
  ctx.font = "700 16px 'Inter', sans-serif";
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.fillText(subtitleText, 0, 16);
  
  ctx.restore();
}

// ═════════════════════════════════════════════════════════════════════════════
// QUADRANT 1: OPTION 1 - DEEP DIVE 3D (Zack D. Films Anatomical X-Ray Style)
// ═════════════════════════════════════════════════════════════════════════════
function renderDeepDive3D(ox, oy, w, h) {
  ctx.save();
  ctx.translate(ox, oy);

  // 1. Realistic sunlit street background with shallow depth of field (DoF blur)
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#5C8AB8');
  sky.addColorStop(0.35, '#A3C4DC');
  sky.addColorStop(0.65, '#E2D9CB');
  sky.addColorStop(1, '#7C7368');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Out-of-focus background buildings
  ctx.save();
  ctx.filter = 'blur(18px)';
  ctx.fillStyle = 'rgba(120, 95, 80, 0.55)';
  ctx.fillRect(60, 160, 240, 560);
  ctx.fillStyle = 'rgba(85, 115, 135, 0.5)';
  ctx.fillRect(720, 200, 300, 520);
  // Blurred sidewalk tree
  circle(240, 620, 130, 'rgba(65, 105, 55, 0.45)');
  ctx.restore();

  // Sunlight flare beam across camera lens
  const sunBeam = ctx.createRadialGradient(880, 80, 30, 880, 80, 750);
  sunBeam.addColorStop(0, 'rgba(255, 250, 220, 0.7)');
  sunBeam.addColorStop(0.4, 'rgba(255, 225, 160, 0.25)');
  sunBeam.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = sunBeam;
  ctx.fillRect(0, 0, w, h);

  // Sidewalk concrete pavement
  ctx.fillStyle = '#9C948A';
  ctx.fillRect(0, 750, w, 210);
  ctx.fillStyle = '#C0B8AC';
  ctx.fillRect(0, 742, w, 12); // curb highlight
  line([[0, 840], [w, 850]], 'rgba(60, 55, 50, 0.3)', 2);

  // 2. Impending Hazard: Falling Air-Conditioner Unit (Top Right, dropping fast)
  const acX = 760, acY = 280;
  
  // Downward trajectory line & speed motion lines
  line([[acX, 0], [acX, acY]], 'rgba(255, 80, 50, 0.6)', 3, [8, 8]);
  line([[acX - 70, acY - 120], [acX - 70, acY - 20]], 'rgba(255, 255, 255, 0.4)', 2);
  line([[acX + 70, acY - 120], [acX + 70, acY - 20]], 'rgba(255, 255, 255, 0.4)', 2);

  // 3D Air Conditioner Unit (Chunky metallic casing with drop shadow)
  ctx.save();
  ctx.translate(acX, acY);
  ctx.rotate(-0.06);

  // Hazard drop shadow / speed trail
  ctx.fillStyle = 'rgba(20, 20, 25, 0.25)';
  ctx.fillRect(-95, -75, 190, 135);

  // Main metal body gradient
  const acGrad = ctx.createLinearGradient(-90, -70, 90, 60);
  acGrad.addColorStop(0, '#E8E8E8');
  acGrad.addColorStop(0.3, '#CCCCCC');
  acGrad.addColorStop(0.8, '#888892');
  acGrad.addColorStop(1, '#50505A');
  ctx.fillStyle = acGrad;
  ctx.beginPath();
  ctx.roundRect(-90, -65, 180, 125, 6);
  ctx.fill();
  ctx.strokeStyle = '#33333A';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Front ventilation grilles
  ctx.fillStyle = '#222228';
  ctx.beginPath();
  ctx.roundRect(-75, -50, 95, 95, 4);
  ctx.fill();
  for (let gy = -42; gy <= 38; gy += 10) {
    line([[-72, gy], [15, gy]], '#555562', 3);
  }

  // Right-side fan intake circle & warning label
  circle(45, -2, 34, '#1C1C22', '#3A3A45', 3);
  circle(45, -2, 10, '#444450');
  // Danger red LED
  circle(72, -45, 5, '#FF2222', '#FFAAAA', 1.5);

  // Trajectory warning cone down to pavement
  ctx.restore();

  // Sidewalk impact prediction target
  ctx.save();
  ctx.translate(acX, 765);
  ctx.fillStyle = 'rgba(255, 60, 40, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 90, 25, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#FF3B30';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  // Center crosshair
  line([[-30, 0], [30, 0]], '#FF3B30', 2);
  line([[0, -12], [0, 12]], '#FF3B30', 2);
  ctx.restore();

  // 3. 3D Sculpted Human Figure (Medium Bust Shot, Waist Up)
  const px = 380, py = 760;

  // Cast shadow on ground
  ctx.fillStyle = 'rgba(30, 25, 20, 0.4)';
  ctx.beginPath();
  ctx.ellipse(px + 30, py, 190, 38, 0, 0, TAU);
  ctx.fill();

  // Torso / Blue Cotton Shirt with 3D anatomical shading and shoulder slope
  const torsoG = ctx.createLinearGradient(px - 180, 0, px + 180, 0);
  torsoG.addColorStop(0, '#122D4B');
  torsoG.addColorStop(0.3, '#245284');
  torsoG.addColorStop(0.65, '#3C73AD');
  torsoG.addColorStop(1, '#1A3C62');
  ctx.fillStyle = torsoG;
  ctx.beginPath();
  // Left shoulder curve
  ctx.moveTo(px - 220, py);
  ctx.quadraticCurveTo(px - 200, py - 240, px - 110, py - 310);
  ctx.lineTo(px - 45, py - 340);
  // Collar
  ctx.quadraticCurveTo(px + 10, py - 325, px + 65, py - 335);
  // Right shoulder slope
  ctx.lineTo(px + 160, py - 290);
  ctx.quadraticCurveTo(px + 230, py - 220, px + 240, py);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Collar seam
  ctx.strokeStyle = '#20456E';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(px + 10, py - 335, 45, 0.15, Math.PI * 0.9);
  ctx.stroke();

  // Neck with realistic shadow under chin
  const neckG = ctx.createLinearGradient(px - 40, 0, px + 50, 0);
  neckG.addColorStop(0, '#B07B5A');
  neckG.addColorStop(0.5, '#DDA37D');
  neckG.addColorStop(1, '#A06846');
  ctx.fillStyle = neckG;
  ctx.fillRect(px - 28, py - 400, 72, 85);

  // Head: 3D sculpted profile tilted upward
  const headCX = px + 15, headCY = py - 460;
  
  // Base 3D Shaded Skin
  const skinG = ctx.createRadialGradient(headCX - 30, headCY - 40, 20, headCX, headCY, 130);
  skinG.addColorStop(0, '#F5C6A5');
  skinG.addColorStop(0.6, '#DFA37E');
  skinG.addColorStop(0.95, '#B2724D');
  skinG.addColorStop(1, '#7C482A');
  ctx.fillStyle = skinG;
  ctx.beginPath();
  ctx.arc(headCX, headCY, 105, 0, TAU);
  ctx.fill();

  // Hair (3D dark brown volume)
  ctx.fillStyle = '#2A1A10';
  ctx.beginPath();
  ctx.arc(headCX - 15, headCY - 15, 112, Math.PI * 0.75, Math.PI * 1.95);
  ctx.quadraticCurveTo(headCX + 85, headCY - 90, headCX + 95, headCY - 20);
  ctx.quadraticCurveTo(headCX + 50, headCY - 60, headCX - 15, headCY - 15);
  ctx.fill();

  // Nose and Jaw contour
  ctx.fillStyle = '#D69874';
  ctx.beginPath();
  ctx.moveTo(headCX + 85, headCY - 20);
  ctx.lineTo(headCX + 115, headCY + 5);
  ctx.lineTo(headCX + 80, headCY + 25);
  ctx.lineTo(headCX + 75, headCY + 65);
  ctx.quadraticCurveTo(headCX + 20, headCY + 105, headCX - 25, headCY + 95);
  ctx.closePath();
  ctx.fill();

  // Ear
  ctx.fillStyle = '#C68763';
  circle(headCX - 25, headCY + 15, 22, '#C68763', '#945838', 2);

  // 4. ANATOMICAL CUTAWAY: Glowing Brain & Synaptic Flash (Zack D. Signature!)
  ctx.save();
  ctx.beginPath();
  // Cutaway window into the cranium
  ctx.arc(headCX + 10, headCY - 15, 78, 0, TAU);
  ctx.clip();

  // Deep neurological interior cavity
  const brainBg = ctx.createRadialGradient(headCX + 10, headCY - 15, 10, headCX + 10, headCY - 15, 80);
  brainBg.addColorStop(0, '#0F2642');
  brainBg.addColorStop(0.7, '#071322');
  brainBg.addColorStop(1, '#00050D');
  ctx.fillStyle = brainBg;
  ctx.fillRect(headCX - 80, headCY - 100, 180, 180);

  // 3D Brain Cortex Folds
  ctx.strokeStyle = '#2A5A88';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(headCX + 10, headCY - 20, 52, 0.2, Math.PI * 0.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(headCX + 15, headCY - 35, 36, 0.4, Math.PI * 0.85);
  ctx.stroke();

  // Glowing Turquoise & Gold Synapses Firing
  const synapses = [
    [headCX - 30, headCY - 25], [headCX - 10, headCY - 45], [headCX + 20, headCY - 50],
    [headCX + 45, headCY - 30], [headCX + 35, headCY + 5], [headCX + 5, headCY + 20],
    [headCX - 20, headCY + 10], [headCX + 10, headCY - 15]
  ];
  for (let i = 0; i < synapses.length - 1; i++) {
    line([synapses[i], synapses[i + 1]], '#00F2FE', 3);
  }
  line([synapses[0], synapses[synapses.length - 1]], '#00F2FE', 3);

  for (const s of synapses) {
    ctx.shadowColor = '#00F2FE';
    ctx.shadowBlur = 14;
    circle(s[0], s[1], 5, '#FFFFFF', '#00F2FE', 2);
  }

  // Holographic 10s Premonition Clock inside Temporal Lobe
  ctx.shadowColor = '#FFD200';
  ctx.shadowBlur = 20;
  circle(headCX + 12, headCY - 12, 32, 'rgba(255, 210, 0, 0.25)', '#FFD200', 3);
  // Clock hands spinning fast
  line([[headCX + 12, headCY - 12], [headCX + 12, headCY - 34]], '#FFF', 3);
  line([[headCX + 12, headCY - 12], [headCX + 28, headCY - 8]], '#FFD200', 3);
  ctx.restore();

  // Cutaway glowing rim
  ctx.save();
  ctx.shadowColor = '#00F2FE';
  ctx.shadowBlur = 18;
  circle(headCX + 10, headCY - 15, 79, null, '#00F2FE', 4);
  ctx.restore();

  // Precognition HUD Telemetry Line connecting Eye to Falling Hazard
  line([[headCX + 85, headCY - 5], [acX - 40, acY + 30]], 'rgba(0, 242, 254, 0.7)', 2.5, [6, 6]);
  circle(headCX + 85, headCY - 5, 6, '#00F2FE', '#FFFFFF', 2);

  // Telemetry tag
  drawSubtitlePill("PREMONITION: T-10.00s", "10.00s", headCX + 170, headCY - 60, {
    font: "900 18px 'Inter', sans-serif",
    pillH: 36,
    bg: 'rgba(0, 30, 50, 0.85)',
    borderColor: '#00F2FE',
    mainColor: '#FFFFFF',
    highlightColor: '#FFD200'
  });

  // Header Badge
  drawQuadrantHeader(
    "OPTION 1: DEEP DIVE 3D",
    "Zack D. Films Anatomical X-Ray Style",
    w / 2, 60,
    "#FFD200",
    "rgba(255, 210, 0, 0.4)"
  );

  // Subtitle Pill at bottom
  drawSubtitlePill(
    "HE SENSES THE FALLING A/C 10 SECONDS EARLY",
    "10 SECONDS EARLY",
    w / 2, 895,
    {
      font: "900 30px 'Inter', sans-serif",
      mainColor: '#FFFFFF',
      highlightColor: '#FFE033',
      glowColor: '#FFE033',
      bg: 'rgba(10, 16, 28, 0.94)',
      borderColor: 'rgba(255, 224, 51, 0.4)'
    }
  );

  ctx.restore();
}

// ═════════════════════════════════════════════════════════════════════════════
// QUADRANT 2: OPTION 2 - INSIDE OUT 2D (Clean Vector Explainer / Kurzgesagt)
// ═════════════════════════════════════════════════════════════════════════════
function renderInsideOut2D(ox, oy, w, h) {
  ctx.save();
  ctx.translate(ox, oy);

  // 1. Deep Matte Slate Navy Background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0B132B');
  bg.addColorStop(0.5, '#1C2541');
  bg.addColorStop(1, '#0B132B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Elegant subtle vector grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1.5;
  for (let x = 60; x < w; x += 60) line([[x, 0], [x, h]], 'rgba(255,255,255,0.04)', 1);
  for (let y = 60; y < h; y += 60) line([[0, y], [w, y]], 'rgba(255,255,255,0.04)', 1);

  // Ground baseline
  line([[60, 750], [w - 60, 750]], '#3A506B', 4);

  // 2. Proportional Vector Character in Pure Profile
  const px = 280, py = 750;

  // Legs in wide braced stance (character halting mid-stride)
  // Left leg back
  line([[px - 20, py - 230], [px - 60, py - 110], [px - 80, py]], '#1C2541', 26);
  line([[px - 20, py - 230], [px - 60, py - 110], [px - 80, py]], '#5BC0BE', 18);
  // Right leg forward, braced
  line([[px + 20, py - 230], [px + 40, py - 110], [px + 60, py]], '#1C2541', 26);
  line([[px + 20, py - 230], [px + 40, py - 110], [px + 60, py]], '#5BC0BE', 18);

  // Torso / Cobalt Blue Jacket
  ctx.fillStyle = '#3A86FF';
  ctx.beginPath();
  ctx.roundRect(px - 50, py - 430, 100, 200, 24);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();

  // White collar detail
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(px - 20, py - 430);
  ctx.lineTo(px + 20, py - 430);
  ctx.lineTo(px, py - 400);
  ctx.closePath();
  ctx.fill();

  // Arm braced back in alert
  line([[px - 30, py - 410], [px - 90, py - 350], [px - 110, py - 270]], '#3A86FF', 20);
  circle(px - 110, py - 270, 12, '#F4A261');

  // Head in crisp geometric side-profile
  const hcX = px + 10, hcY = py - 490;
  circle(hcX, hcY, 56, '#F4A261', '#FFFFFF', 3);

  // Stylized Hair
  ctx.fillStyle = '#264653';
  ctx.beginPath();
  ctx.arc(hcX - 8, hcY - 10, 58, Math.PI * 0.8, Math.PI * 1.9);
  ctx.fill();

  // Eye with glowing Cyan Precognitive Flare
  ctx.save();
  ctx.shadowColor = '#00F5FF';
  ctx.shadowBlur = 18;
  circle(hcX + 32, hcY - 6, 12, '#00F5FF', '#FFFFFF', 3);
  ctx.restore();

  // 3. Crisp Cyan Vision Cone Emanating Forward into the Future
  ctx.save();
  const coneGrad = ctx.createRadialGradient(hcX + 32, hcY - 6, 10, hcX + 300, hcY, 500);
  coneGrad.addColorStop(0, 'rgba(0, 245, 255, 0.45)');
  coneGrad.addColorStop(0.5, 'rgba(0, 245, 255, 0.15)');
  coneGrad.addColorStop(1, 'rgba(0, 245, 255, 0)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(hcX + 32, hcY - 6);
  ctx.lineTo(w - 80, hcY - 220);
  ctx.lineTo(w - 80, hcY + 280);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. FLOATING FUTURE TIMELINE BOX: [ T + 10 SECONDS ]
  const boxX = 620, boxY = 240, boxW = 380, boxH = 460;
  
  // Outer glowing dashed container
  ctx.save();
  ctx.shadowColor = 'rgba(255, 75, 75, 0.4)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = 'rgba(28, 37, 65, 0.85)';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 20);
  ctx.fill();
  ctx.strokeStyle = '#FF3B30';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.stroke();
  ctx.restore();

  // Timeline Header Pill inside the box
  drawSubtitlePill("TIMELINE: +10 SECONDS", "+10 SECONDS", boxX + boxW / 2, boxY + 45, {
    font: "900 20px 'Inter', sans-serif",
    pillH: 40,
    bg: '#FF3B30',
    mainColor: '#FFFFFF',
    highlightColor: '#FFFFFF',
    borderColor: 'transparent'
  });

  // Simulated Future Event inside Box: Crashing Red Hazard Block
  const hazX = boxX + boxW / 2, hazY = boxY + 210;
  
  // Downward red trajectory vector arrow
  line([[hazX, boxY + 90], [hazX, hazY - 50]], '#FF3B30', 4);
  // Arrow head
  ctx.fillStyle = '#FF3B30';
  ctx.beginPath();
  ctx.moveTo(hazX, hazY - 40);
  ctx.lineTo(hazX - 14, hazY - 65);
  ctx.lineTo(hazX + 14, hazY - 65);
  ctx.closePath();
  ctx.fill();

  // Crashing Hazard Block
  ctx.fillStyle = '#E63946';
  ctx.beginPath();
  ctx.roundRect(hazX - 70, hazY - 35, 140, 70, 12);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Hazard Icon (Exclamation Mark)
  ctx.font = "900 36px 'Inter', sans-serif";
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("CRASH", hazX, hazY);

  // Impact Ground Zone in future box
  line([[boxX + 40, boxY + 360], [boxX + boxW - 40, boxY + 360]], '#FF3B30', 4);
  // Shockwave rings
  circle(hazX, boxY + 360, 40, null, 'rgba(255, 59, 48, 0.6)', 3);
  circle(hazX, boxY + 360, 65, null, 'rgba(255, 59, 48, 0.3)', 2);

  // Warning text
  ctx.font = "900 18px 'Inter', sans-serif";
  ctx.fillStyle = '#FF3B30';
  ctx.fillText("FATAL IMPACT PREDICTED", hazX, boxY + 410);

  // 5. Tactical Reaction Arrow on Current Ground: [-2 STEPS TO SAFETY]
  line([[px + 60, py + 25], [px - 90, py + 25]], '#00F5FF', 4, [6, 6]);
  ctx.font = "900 18px 'Inter', sans-serif";
  ctx.fillStyle = '#00F5FF';
  ctx.textAlign = 'center';
  ctx.fillText("◄ RETREAT 2 STEPS", px - 15, py + 55);

  // Header Badge
  drawQuadrantHeader(
    "OPTION 2: INSIDE OUT 2D",
    "Clean Vector Infographic (Kurzgesagt Style)",
    w / 2, 60,
    "#00F5FF",
    "rgba(0, 245, 255, 0.4)"
  );

  // Subtitle Pill at bottom
  drawSubtitlePill(
    "PRECOGNITION: SEEING 10s INTO THE TIMELINE",
    "10s",
    w / 2, 895,
    {
      font: "900 30px 'Inter', sans-serif",
      mainColor: '#FFFFFF',
      highlightColor: '#00F5FF',
      glowColor: '#00F5FF',
      bg: 'rgba(10, 16, 28, 0.94)',
      borderColor: 'rgba(0, 245, 255, 0.4)'
    }
  );

  ctx.restore();
}

// ═════════════════════════════════════════════════════════════════════════════
// QUADRANT 3: OPTION 3 - PSYCHOLOGICAL HORROR (CCTV Subject 7 Found Footage)
// ═════════════════════════════════════════════════════════════════════════════
function renderHorrorCCTV(ox, oy, w, h) {
  ctx.save();
  ctx.translate(ox, oy);

  // 1. Dark, gritty surveillance cell background with CRT scanlines
  ctx.fillStyle = '#08080A';
  ctx.fillRect(0, 0, w, h);

  // CRT Scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 2);
  }

  // Surveillance Red Ambient Emergency Wash
  const redWash = ctx.createRadialGradient(w / 2, 350, 40, w / 2, 350, 650);
  redWash.addColorStop(0, 'rgba(180, 20, 20, 0.35)');
  redWash.addColorStop(0.6, 'rgba(80, 0, 10, 0.2)');
  redWash.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = redWash;
  ctx.fillRect(0, 0, w, h);

  // Concrete Cell Perspective Grid
  ctx.strokeStyle = 'rgba(120, 30, 30, 0.35)';
  ctx.lineWidth = 2;
  // Floor horizon line
  line([[0, 720], [w, 720]], 'rgba(180, 40, 40, 0.4)', 2);
  // Perspective lines to vanishing point
  line([[0, 880], [w / 2, 720]], 'rgba(120, 30, 30, 0.25)', 2);
  line([[w, 880], [w / 2, 720]], 'rgba(120, 30, 30, 0.25)', 2);
  line([[w * 0.2, 960], [w / 2, 720]], 'rgba(120, 30, 30, 0.25)', 2);
  line([[w * 0.8, 960], [w / 2, 720]], 'rgba(120, 30, 30, 0.25)', 2);

  // 2. Realistic CCTV HUD Overlays (positioned at top edge y=30)
  circle(55, 32, 9, '#FF1E1E');
  ctx.font = "900 20px monospace";
  ctx.fillStyle = '#FF1E1E';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText("● REC", 74, 32);

  ctx.font = "700 16px monospace";
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fillText("CAM-07 // ANOMALY WARD 4B", 180, 32);
  ctx.textAlign = 'right';
  ctx.fillText("2026-11-10  03:14:22.09 UTC", w - 45, 32);

  // 3. Falling Threat: Heavy Steel Ceiling Girder Snapping Loose
  const gX = 420, gY = 260;
  // Snapped cable sparks
  line([[gX - 10, 0], [gX - 25, gY - 60]], '#555560', 4);
  line([[gX + 10, 0], [gX + 5, gY - 70]], '#FF5500', 2, [4, 4]);
  // Sparks
  circle(gX - 25, gY - 60, 6, '#FFE600', '#FF3300', 2);
  circle(gX - 15, gY - 45, 4, '#FF8800');
  circle(gX - 35, gY - 50, 3, '#FFAA00');

  // Heavy Steel Beam Silhouette falling straight down
  ctx.save();
  ctx.translate(gX, gY);
  ctx.rotate(0.08);
  ctx.fillStyle = '#0F0F12';
  ctx.beginPath();
  ctx.roundRect(-60, -40, 120, 90, 4);
  ctx.fill();
  ctx.strokeStyle = '#FF3333';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Rivets on girder
  circle(-40, -20, 4, '#33333A');
  circle(-40, 20, 4, '#33333A');
  circle(40, -20, 4, '#33333A');
  circle(40, 20, 4, '#33333A');
  ctx.restore();

  // Downward trajectory laser
  line([[gX, gY + 50], [gX, 730]], 'rgba(255, 30, 30, 0.7)', 2, [6, 6]);

  // Target impact containment ring on the floor
  ctx.save();
  ctx.translate(gX, 730);
  ctx.fillStyle = 'rgba(255, 0, 0, 0.15)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 110, 32, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#FF1E1E';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.restore();

  // 4. Physical Subject 7: Standing Stark Still on the Ground
  const px = 420, py = 730;

  // Stark silhouette figure looking straight up
  // Legs
  line([[px, py - 180], [px - 35, py]], '#050508', 16);
  line([[px, py - 180], [px + 35, py]], '#050508', 16);
  // Torso
  line([[px, py - 180], [px, py - 320]], '#050508', 22);
  // Arms rigid at sides
  line([[px, py - 300], [px - 45, py - 200]], '#050508', 12);
  line([[px, py - 300], [px + 45, py - 200]], '#050508', 12);
  // Head tilted straight up
  circle(px, py - 365, 36, '#050508');

  // Reactive Stark White Eyeballs (Looking UP at the ceiling)
  ctx.shadowColor = '#FFFFFF';
  ctx.shadowBlur = 14;
  circle(px - 10, py - 378, 7, '#FFFFFF');
  circle(px + 10, py - 378, 7, '#FFFFFF');
  ctx.shadowBlur = 0;

  // Bounding box on Physical Subject
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px - 70, py - 420, 140, 440);
  ctx.font = "700 14px monospace";
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText("[PHYSICAL: IMMOBILE]", px - 60, py - 430);

  // 5. THE PRECOGNITIVE PHANTOM: 10s Ahead, Diving to Safety!
  const ghX = 730, ghY = 730;

  // Crimson Glitch Ghost / Premonition Wireframe
  ctx.save();
  ctx.shadowColor = '#FF003C';
  ctx.shadowBlur = 24;

  // Motion echo trails
  for (let trail = 1; trail <= 3; trail++) {
    const tx = px + (ghX - px) * (trail * 0.25);
    line([[tx, py - 180], [tx - 20, py]], 'rgba(255, 0, 60, 0.15)', 8);
    line([[tx, py - 180], [tx + 20, py]], 'rgba(255, 0, 60, 0.15)', 8);
    line([[tx, py - 180], [tx + 20, py - 300]], 'rgba(255, 0, 60, 0.15)', 10);
  }

  // Main Phantom Figure in mid-dive sprint
  ctx.strokeStyle = '#FF003C';
  ctx.lineWidth = 5;
  // Bent running legs
  line([[ghX, ghY - 170], [ghX - 50, ghY - 90], [ghX - 80, ghY]], '#FF003C', 8);
  line([[ghX, ghY - 170], [ghX + 60, ghY - 100], [ghX + 80, ghY]], '#FF003C', 8);
  // Forward-leaning torso
  line([[ghX, ghY - 170], [ghX + 50, ghY - 300]], '#FF003C', 10);
  // Pumping arms
  line([[ghX + 40, ghY - 280], [ghX + 110, ghY - 250]], '#FF003C', 6);
  line([[ghX + 40, ghY - 280], [ghX - 30, ghY - 220]], '#FF003C', 6);
  // Head leaning forward
  circle(ghX + 75, ghY - 340, 30, 'rgba(255, 0, 60, 0.3)', '#FF003C', 3);

  // Glowing red eyes
  circle(ghX + 90, ghY - 345, 6, '#FFFFFF', '#FF003C', 2);
  circle(ghX + 102, ghY - 345, 6, '#FFFFFF', '#FF003C', 2);
  ctx.restore();

  // Glitching Target Reticle on Phantom
  ctx.strokeStyle = '#FF003C';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 4]);
  ctx.strokeRect(ghX - 90, ghY - 390, 220, 410);
  ctx.setLineDash([]);
  
  // Tactical telemetry tag
  ctx.font = "900 16px monospace";
  ctx.fillStyle = '#FF003C';
  ctx.fillText("PREVISION: T+10.000s", ghX - 80, ghY - 402);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText("EVASION VECTOR: +3.2m/s", ghX - 80, ghY + 45);

  // Header Badge
  drawQuadrantHeader(
    "OPTION 3: PSYCHOLOGICAL HORROR",
    "Analog CCTV Subject 7 Found Footage",
    w / 2, 85,
    "#FF003C",
    "rgba(255, 0, 60, 0.4)"
  );

  // Subtitle Pill at bottom
  drawSubtitlePill(
    "[LOG: SUBJECT REACTS 10s BEFORE CEILING FAILURE]",
    "10s BEFORE",
    w / 2, 895,
    {
      font: "900 26px monospace",
      mainColor: '#FFFFFF',
      highlightColor: '#FF003C',
      glowColor: '#FF003C',
      bg: 'rgba(20, 0, 8, 0.94)',
      borderColor: '#FF003C'
    }
  );

  ctx.restore();
}

// ═════════════════════════════════════════════════════════════════════════════
// QUADRANT 4: OPTION 4 - REFINED PAPER-LANTERN (Pure Silhouette & Warm Glow)
// ═════════════════════════════════════════════════════════════════════════════
function renderMinimalistLantern(ox, oy, w, h) {
  ctx.save();
  ctx.translate(ox, oy);

  // 1. Deep Indigo Shadow-Box Cavity
  const bg = ctx.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, 700);
  bg.addColorStop(0, '#0F1A30');
  bg.addColorStop(0.5, '#0A1120');
  bg.addColorStop(1, '#04070D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle translucent paper grain mottling
  ctx.fillStyle = 'rgba(255, 230, 200, 0.02)';
  for (let i = 0; i < 200; i++) {
    const rx = (i * 137.5) % w;
    const ry = (i * 271.3) % h;
    circle(rx, ry, (i % 4) + 1, 'rgba(255, 230, 200, 0.03)');
  }

  // 2. Giant Backlit Amber Paper Moon / Light Well
  const moonX = 540, moonY = 480;
  
  // Diffuse Backlight Corona
  const corona = ctx.createRadialGradient(moonX, moonY, 100, moonX, moonY, 480);
  corona.addColorStop(0, 'rgba(255, 184, 98, 0.55)');
  corona.addColorStop(0.4, 'rgba(255, 140, 50, 0.22)');
  corona.addColorStop(0.8, 'rgba(180, 70, 20, 0.08)');
  corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = corona;
  circle(moonX, moonY, 480, corona);

  // Sharp Cut-Paper Backlit Disc
  const moonCore = ctx.createRadialGradient(moonX, moonY - 30, 40, moonX, moonY, 260);
  moonCore.addColorStop(0, '#FFF5DD');
  moonCore.addColorStop(0.4, '#FFD285');
  moonCore.addColorStop(0.8, '#FFB862');
  moonCore.addColorStop(1, '#E67E22');
  ctx.save();
  ctx.shadowColor = 'rgba(255, 184, 98, 0.6)';
  ctx.shadowBlur = 40;
  circle(moonX, moonY, 260, moonCore);
  ctx.restore();

  // 3. Falling Danger: Collapsing Cut-Paper Victorian Spire / Monolith
  // Sharply cut card silhouette tumbling through the amber disc
  const spX = 740, spY = 320;
  ctx.save();
  ctx.translate(spX, spY);
  ctx.rotate(0.24);

  // Realistic card drop shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetX = 12;
  ctx.shadowOffsetY = 16;

  // Intricate cut-paper Gothic Spire silhouette
  ctx.fillStyle = '#060B14';
  ctx.beginPath();
  ctx.moveTo(0, -180); // needle tip
  ctx.lineTo(24, -90);
  ctx.lineTo(45, -30);
  ctx.lineTo(60, 90);
  ctx.lineTo(85, 180); // wide base
  ctx.lineTo(-85, 180);
  ctx.lineTo(-60, 90);
  ctx.lineTo(-45, -30);
  ctx.lineTo(-24, -90);
  ctx.closePath();
  ctx.fill();

  // Reset shadow for internal paper cut filigree
  ctx.shadowColor = 'transparent';

  // Hollowed-out filigree clock/arch cutouts showing amber moon through the card
  ctx.fillStyle = '#FFD285';
  ctx.beginPath();
  circle(0, 50, 26, '#FFD285');
  // Gothic arch slits
  ctx.beginPath();
  ctx.roundRect(-25, -20, 14, 45, 6);
  ctx.roundRect(11, -20, 14, 45, 6);
  ctx.fill();

  // Spire clock hands pointing to impending moment
  line([[0, 50], [0, 32]], '#060B14', 3);
  line([[0, 50], [12, 56]], '#060B14', 3);
  ctx.restore();

  // Downward tumble motion dashes in cut-paper style
  line([[spX - 30, spY - 240], [spX - 30, spY - 120]], 'rgba(255, 184, 98, 0.4)', 2.5, [10, 8]);
  line([[spX + 50, spY - 210], [spX + 50, spY - 90]], 'rgba(255, 184, 98, 0.4)', 2.5, [10, 8]);

  // 4. Background Cut-Paper Hill / Bridge Layers
  // Layer 3 (Far hill)
  ctx.save();
  ctx.fillStyle = '#0C1728';
  ctx.beginPath();
  ctx.moveTo(0, 780);
  ctx.quadraticCurveTo(w * 0.4, 710, w, 770);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Layer 2 (Mid-ground arch bridge)
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = -6;
  ctx.fillStyle = '#070E1A';
  ctx.beginPath();
  ctx.moveTo(0, 770);
  ctx.quadraticCurveTo(280, 740, 560, 760);
  ctx.quadraticCurveTo(800, 780, w, 750);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 5. Hero Character: Articulated Lotte Reiniger Puppet in Striking Profile
  const px = 340, py = 760;

  // Cast shadow of puppet on paper bridge
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(px + 10, py + 8, 140, 22, 0, 0, TAU);
  ctx.fill();

  // Hero Silhouette with Cardstock Shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 8;

  // Legs in wide, braced profile stance (alert retreat)
  // Back leg
  line([[px - 10, py - 180], [px - 75, py - 90], [px - 115, py]], '#030509', 20);
  // Front leg braced forward
  line([[px + 10, py - 180], [px + 45, py - 95], [px + 65, py]], '#030509', 20);

  // Torso Card Piece (tapered Victorian silhouette with waist and chest)
  ctx.fillStyle = '#030509';
  ctx.beginPath();
  ctx.moveTo(px - 22, py - 180); // waist left
  ctx.lineTo(px + 22, py - 180); // waist right
  ctx.lineTo(px + 36, py - 340); // chest right
  ctx.lineTo(px + 12, py - 370); // right shoulder / neck base
  ctx.lineTo(px - 12, py - 370); // left shoulder / neck base
  ctx.lineTo(px - 38, py - 340); // chest left
  ctx.closePath();
  ctx.fill();

  // Articulated Neck
  ctx.fillRect(px - 6, py - 400, 16, 35);

  // Left Arm: Braced backwards for balance
  line([[px - 28, py - 345], [px - 90, py - 270], [px - 125, py - 200]], '#030509', 14);

  // Right Arm: Raised forward towards danger
  line([[px + 26, py - 345], [px + 85, py - 380], [px + 145, py - 430]], '#030509', 14);

  // Delicate Pointed Hands in Reiniger style
  ctx.beginPath();
  ctx.moveTo(px + 145, py - 430);
  ctx.lineTo(px + 175, py - 455);
  ctx.lineTo(px + 165, py - 425);
  ctx.closePath();
  ctx.fill();

  // Head in Sharp Profile: Head tilted upward watching the falling spire
  const headX = px + 12, headY = py - 425;
  ctx.beginPath();
  // Skull dome
  ctx.arc(headX, headY, 40, Math.PI * 0.7, Math.PI * 1.85);
  // Pointed nose tilted up toward spire
  ctx.lineTo(headX + 58, headY - 14);
  // Delicate jawline
  ctx.lineTo(headX + 40, headY + 12);
  ctx.lineTo(headX + 18, headY + 34);
  ctx.lineTo(headX - 10, headY + 32);
  ctx.closePath();
  ctx.fill();

  ctx.restore(); // reset puppet shadow

  // Brass Eyelet Pivot Rivets at joints (Lotte Reiniger hallmark)
  const joints = [
    [px, py - 180], // pelvis
    [px - 70, py - 90], // left knee
    [px - 110, py], // left ankle
    [px + 30, py - 95], // right knee
    [px + 45, py], // right ankle
    [px - 28, py - 340], // left shoulder
    [px - 85, py - 270], // left elbow
    [px + 28, py - 340], // right shoulder
    [px + 90, py - 370] // right elbow
  ];
  for (const j of joints) {
    circle(j[0], j[1], 4.5, '#FFD285', '#2A1805', 1.5);
  }

  // 6. Glowing Chest Lantern Aperture (Ornate Filigree Cutout)
  const chestX = px - 2, chestY = py - 265;
  ctx.save();
  ctx.shadowColor = '#FFB862';
  ctx.shadowBlur = 32;

  // Internal warm amber light radiating from inside chest cavity
  circle(chestX, chestY, 26, '#FFB862', '#FFE5B4', 2.5);

  // Delicate crossbar / filigree lantern frame
  line([[chestX, chestY - 26], [chestX, chestY + 26]], '#030509', 3);
  line([[chestX - 26, chestY], [chestX + 26, chestY]], '#030509', 3);
  circle(chestX, chestY, 8, null, '#030509', 2);
  ctx.restore();

  // 7. Psychic Amber Eye Flare & Directional Beam to Falling Spire
  const eyeX = headX + 38, eyeY = headY - 18;
  
  // Concentrated searchlight beam from psychic eye to the spire
  ctx.save();
  const beamGrad = ctx.createRadialGradient(eyeX, eyeY, 5, spX, spY, 600);
  beamGrad.addColorStop(0, 'rgba(255, 230, 160, 0.85)');
  beamGrad.addColorStop(0.35, 'rgba(255, 184, 98, 0.35)');
  beamGrad.addColorStop(0.7, 'rgba(255, 150, 60, 0.1)');
  beamGrad.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(eyeX, eyeY);
  ctx.lineTo(spX - 45, spY + 50);
  ctx.lineTo(spX + 55, spY - 50);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Glowing eye flare point
  ctx.save();
  ctx.shadowColor = '#FFB862';
  ctx.shadowBlur = 24;
  circle(eyeX, eyeY, 8, '#FFFDF8', '#FFB862', 2.5);
  ctx.restore();

  // Foreground Cut-Paper Ledge Layer with Deep Soft Shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = -10;
  ctx.fillStyle = '#020306';
  ctx.beginPath();
  ctx.moveTo(0, 840);
  ctx.quadraticCurveTo(w * 0.35, 805, w * 0.7, 825);
  ctx.quadraticCurveTo(w * 0.88, 835, w, 815);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Header Badge
  drawQuadrantHeader(
    "OPTION 4: REFINED PAPER-LANTERN",
    "Lotte Reiniger Silhouette & Ambient Shadow-Box",
    w / 2, 60,
    "#FFB862",
    "rgba(255, 184, 98, 0.45)"
  );

  // Subtitle: Cut-Paper Strip Banner with Gold Warmth
  drawSubtitlePill(
    "THE SHADOW MOVES 10 SECONDS BEFORE THE FALL",
    "10 SECONDS BEFORE",
    w / 2, 895,
    {
      font: "700 28px 'Fraunces', serif",
      mainColor: '#FFF8E7',
      highlightColor: '#FFB862',
      glowColor: '#FFB862',
      bg: 'rgba(6, 11, 20, 0.94)',
      borderColor: 'rgba(255, 184, 98, 0.55)',
      shadowColor: 'rgba(255, 184, 98, 0.35)',
      shadowBlur: 24
    }
  );

  ctx.restore();
}

// ═════════════════════════════════════════════════════════════════════════════
// MASTER COMPOSITOR: 2x2 QUADRANT LAYOUT WITH GRID DIVIDERS
// ═════════════════════════════════════════════════════════════════════════════
function renderAll() {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  // Render the 4 Quadrants
  renderDeepDive3D(0, 0, 1080, 960);
  renderInsideOut2D(1080, 0, 1080, 960);
  renderHorrorCCTV(0, 960, 1080, 960);
  renderMinimalistLantern(1080, 960, 1080, 960);

  // High-contrast Golden/Charcoal Grid Divider lines
  line([[1080, 0], [1080, H]], 'rgba(255, 184, 98, 0.5)', 6);
  line([[0, 960], [W, 960]], 'rgba(255, 184, 98, 0.5)', 6);

  // Outer framing border
  ctx.strokeStyle = 'rgba(255, 184, 98, 0.7)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, W - 10, H - 10);
}

// Draw once fonts are ready
document.fonts.ready.then(() => {
  renderAll();
  window.__READY = true;
});
