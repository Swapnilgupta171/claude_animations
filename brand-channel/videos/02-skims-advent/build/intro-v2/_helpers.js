/* ---------- helpers ---------- */
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pr = (t, a, b) => cl((t - a) / (b - a));
const eo = p => 1 - Math.pow(1 - cl(p), 4);
const eio = p => { p = cl(p); return p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p + 2, 3) / 2; };
const lerp = (a, b, p) => a + (b - a) * p;
const fade = (t, a, b, c, d) => pr(t, a, b) * (1 - pr(t, c, d));
function rr(x0, y0, w, h, r){ x.beginPath(); x.moveTo(x0 + r, y0); x.arcTo(x0 + w, y0, x0 + w, y0 + h, r); x.arcTo(x0 + w, y0 + h, x0, y0 + h, r); x.arcTo(x0, y0 + h, x0, y0, r); x.arcTo(x0, y0, x0 + w, y0, r); x.closePath(); }
function txt(t, x0, y0, { w = 400, s = 60, f = SERIF, c = P.ink, a = "left", b = "alphabetic", ls = 0, it = false } = {}){
  x.font = `${it ? "italic " : ""}${w} ${s}px ${f}`; x.fillStyle = c; x.textAlign = a; x.textBaseline = b;
  if ("letterSpacing" in x) x.letterSpacing = ls + "px"; x.fillText(t, x0, y0); if ("letterSpacing" in x) x.letterSpacing = "0px"; }
function alpha(a, fn){ if (a <= 0) return; x.save(); x.globalAlpha *= cl(a); fn(); x.restore(); }
// text revealed from below through a mask (the "rise" reveal)
function rise(p, x0, y0, h, fn){ if (p <= 0) return; const e = eo(p); x.save(); x.beginPath(); x.rect(-200, y0 - h, W + 400, h + h * .35); x.clip(); x.translate(0, (1 - e) * h * .9); x.globalAlpha *= cl(p * 1.5); fn(); x.restore(); }
function cam(s, fx, fy, fn){ x.save(); x.translate(W/2, H/2); x.scale(s, s); x.translate(-fx, -fy); fn(); x.restore(); }
function source(t, a, dark = false){ alpha(a, () => txt(t, L, H - 56, { w: 400, s: 20, f: SANS, c: dark ? "rgba(237,233,227,.55)" : P.soft })); }

/* ---------- sets ---------- */
function studio(cx = W * .58, cy = H * .4){ const g = x.createRadialGradient(cx, cy, 60, cx, cy, 1350); g.addColorStop(0, P.hi); g.addColorStop(1, P.lo); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const f = x.createLinearGradient(0, FLOOR - 160, 0, H); f.addColorStop(0, "rgba(70,58,46,0)"); f.addColorStop(.45, "rgba(70,58,46,.07)"); f.addColorStop(1, "rgba(70,58,46,.16)"); x.fillStyle = f; x.fillRect(0, FLOOR - 160, W, H); }
function darkStudio(cx = W * .62, cy = H * .42){ const g = x.createRadialGradient(cx, cy, 40, cx, cy, 1250); g.addColorStop(0, P.dHi); g.addColorStop(1, P.dLo); x.fillStyle = g; x.fillRect(0, 0, W, H); }
function shadow(cx, cy, rx, ry, a = .35){ x.save(); x.translate(cx, cy); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(35,25,16,${a})`); g.addColorStop(.6, `rgba(35,25,16,${a * .35})`); g.addColorStop(1, "rgba(35,25,16,0)"); x.fillStyle = g; x.fillRect(-rx, -rx, rx * 2, rx * 2); x.restore(); }
function spotlight(cx, top, w, a){ alpha(a, () => { const g = x.createRadialGradient(cx, top + 180, 10, cx, top + 180, w); g.addColorStop(0, "rgba(255,250,242,.55)"); g.addColorStop(1, "rgba(255,250,242,0)"); x.fillStyle = g; x.fillRect(cx - w, top - w, w * 2, w * 2.4); }); }
function sweep(x0, y0, w, h, p){ if (p <= 0 || p >= 1) return; x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); const sx = lerp(x0 - w * .6, x0 + w * 1.2, p); const g = x.createLinearGradient(sx, y0, sx + w * .35, y0 + h); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(255,255,255,.28)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(x0, y0, w, h); x.restore(); }
function box3d(cx, by, w, h, d, front, top, side){
  x.fillStyle = side; x.beginPath(); x.moveTo(cx + w/2, by - h); x.lineTo(cx + w/2 + d, by - h - d * .5); x.lineTo(cx + w/2 + d, by - d * .5); x.lineTo(cx + w/2, by); x.closePath(); x.fill();
  x.fillStyle = top; x.beginPath(); x.moveTo(cx - w/2, by - h); x.lineTo(cx - w/2 + d, by - h - d * .5); x.lineTo(cx + w/2 + d, by - h - d * .5); x.lineTo(cx + w/2, by - h); x.closePath(); x.fill();
  x.fillStyle = front; x.fillRect(cx - w/2, by - h, w, h); }
function vgrad(y0, y1, a, b){ const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }

/* ---------- objects ---------- */
function hairTie(cx, cy, r = 24, rot = 0){ x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(1, .55);
  x.strokeStyle = P.tie; x.lineWidth = r * .42; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke();
  x.strokeStyle = "rgba(255,240,225,.22)"; x.lineWidth = r * .12; x.beginPath(); x.arc(0, -r * .08, r, Math.PI * 1.1, Math.PI * 1.75); x.stroke(); x.restore(); }
function pin(cx, cy, rot = 0){ x.save(); x.translate(cx, cy); x.rotate(rot); x.strokeStyle = "#2E2C2A"; x.lineWidth = 5; x.lineCap = "round"; x.beginPath(); x.moveTo(-30, -3); x.lineTo(30, -3); x.quadraticCurveTo(36, 0, 30, 4); x.lineTo(-26, 5); x.stroke(); x.restore(); }
function charm(cx, cy){ x.save(); x.translate(cx, cy); x.strokeStyle = "#9A948C"; x.lineWidth = 4; x.beginPath(); x.arc(0, -22, 13, 0, 7); x.stroke(); x.fillStyle = vgrad(cy - 10, cy + 40, "#E6D6C4", "#BFA68D"); rr(-19, -8, 38, 46, 9); x.fill(); x.restore(); }
function calendar(cx, by, s, openP, sw = 0){ x.save(); x.translate(cx, by); x.scale(s, s);
  const w = 600, h = 440, d = 64;
  shadow(30, 4, 420, 40, .38);
  box3d(0, 0, w, h, d, vgrad(-h, 0, P.box, P.boxLo), P.boxTop, P.boxSide);
  txt("SKIMS", 0, -h + 54, { w: 600, s: 26, f: SANS, c: "rgba(29,27,25,.82)", a: "center", ls: 10 });
  txt("Accessories advent calendar", 0, -h + 88, { w: 400, s: 22, c: "rgba(29,27,25,.6)", a: "center", it: true });
  const dw = 118, dh = 92, gx = 14, gy = 14, ox = -(4 * dw + 3 * gx) / 2, oy = -h + 116;
  for (let i = 0; i < 12; i++){ const c = i % 4, r = Math.floor(i / 4), dx = ox + c * (dw + gx), dy = oy + r * (dh + gy);
    const p = eio(cl(openP * 13 - i * .85));
    x.fillStyle = vgrad(dy, dy + dh, "#3B2D23", P.recess); x.fillRect(dx, dy, dw, dh);
    if (p > 0){ const k = i % 3; if (k === 0) hairTie(dx + dw/2, dy + dh/2 + 6, 26, .3); else if (k === 1) pin(dx + dw/2, dy + dh/2 + 4, .15); else charm(dx + dw/2, dy + dh/2); }
    const fw = dw * (1 - p);
    if (fw > 1){ x.fillStyle = vgrad(dy, dy + dh, "#E1CDB8", "#CDB49A"); x.fillRect(dx, dy, fw, dh);
      x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(dx, dy, fw, 2); x.fillStyle = "rgba(60,40,25,.18)"; x.fillRect(dx, dy + dh - 2, fw, 2);
      if (p < .3) alpha(1 - p / .3, () => txt(String(i + 1), dx + dw/2, dy + dh/2 + 13, { w: 400, s: 34, f: SANS, c: "rgba(29,27,25,.5)", a: "center" })); }
  }
  sweep(-w/2, -h, w, h, sw);
  x.restore(); }
function plinth(cx, w = 300, h = 250){ shadow(cx + 16, FLOOR + 4, w * .75, 26, .3); box3d(cx, FLOOR, w, h, 34, vgrad(FLOOR - h, FLOOR, "#F2EFEA", "#DCD7D0"), "#FAF8F5", "#CEC8C0"); return FLOOR - h; }
function brick(cx, by){ shadow(cx + 10, by + 2, 190, 16, .4); box3d(cx, by, 300, 120, 40, vgrad(by - 120, by, "#D2402F", "#A92C20"), "#E25846", "#8E2318");
  x.fillStyle = "#FFFFFF"; x.fillRect(cx - 92, by - 86, 184, 50); txt("Supreme", cx, by - 48, { w: 700, s: 40, f: SANS, c: "#C4301F", a: "center", it: true }); }
function cloth(cx, by){ shadow(cx + 8, by + 2, 170, 14, .3);
  x.fillStyle = vgrad(by - 70, by, "#F1F2F3", "#D6D9DC"); x.beginPath(); x.moveTo(cx - 150, by); x.quadraticCurveTo(cx - 160, by - 40, cx - 136, by - 66); x.lineTo(cx + 140, by - 62); x.quadraticCurveTo(cx + 158, by - 36, cx + 150, by); x.closePath(); x.fill();
  x.strokeStyle = "rgba(0,0,0,.06)"; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 136, by - 34); x.lineTo(cx + 146, by - 30); x.stroke(); }
function pouch(cx, by){ shadow(cx + 10, by + 2, 170, 16, .45);
  const g = x.createLinearGradient(cx - 160, 0, cx + 160, 0); g.addColorStop(0, "#0F1012"); g.addColorStop(.38, "#2D3036"); g.addColorStop(.5, "#15171A"); g.addColorStop(1, "#08090A"); x.fillStyle = g;
  x.beginPath(); x.moveTo(cx - 150, by); x.bezierCurveTo(cx - 190, by - 150, cx - 120, by - 250, cx - 46, by - 286); x.lineTo(cx - 20, by - 322); x.lineTo(cx + 4, by - 292); x.lineTo(cx + 28, by - 324); x.lineTo(cx + 52, by - 284); x.bezierCurveTo(cx + 130, by - 250, cx + 190, by - 150, cx + 150, by); x.closePath(); x.fill();
  x.strokeStyle = "rgba(255,255,255,.14)"; x.lineWidth = 3; [[-80, -30, -50, -230], [10, -12, 2, -260], [86, -36, 60, -220]].forEach(([a1, b1, a2, b2]) => { x.beginPath(); x.moveTo(cx + a1, by + b1); x.quadraticCurveTo(cx + a1 + 28, by + (b1 + b2) / 2, cx + a2, by + b2); x.stroke(); });
  x.strokeStyle = "#0B0C0D"; x.lineWidth = 8; x.lineCap = "round"; x.beginPath(); x.moveTo(cx - 20, by - 322); x.quadraticCurveTo(cx - 80, by - 380, cx - 62, by - 306); x.moveTo(cx + 28, by - 324); x.quadraticCurveTo(cx + 92, by - 380, cx + 74, by - 308); x.stroke(); }
function phone(cx, cy, screen){ const w = 470, h = 940;
  x.save(); x.shadowColor = "rgba(20,14,8,.45)"; x.shadowBlur = 70; x.shadowOffsetY = 30; x.fillStyle = "#18191B"; rr(cx - w/2, cy - h/2, w, h, 64); x.fill(); x.restore();
  x.strokeStyle = "rgba(255,255,255,.12)"; x.lineWidth = 2; rr(cx - w/2 + 1, cy - h/2 + 1, w - 2, h - 2, 63); x.stroke();
  const sx = cx - w/2 + 14, sy = cy - h/2 + 14, sw = w - 28, sh = h - 28; x.save(); rr(sx, sy, sw, sh, 52); x.clip(); x.translate(sx, sy); screen(sw, sh); x.restore();
  x.fillStyle = "#0A0A0B"; rr(cx - 58, sy + 14, 116, 32, 16); x.fill(); }
function clipScreen(id, who, quote, t, t0){ return (w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3A3430"); g.addColorStop(1, "#141211"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  [[.2, .2, 90, .06], [.8, .3, 120, .05], [.6, .14, 60, .07]].forEach(([bx, by, r, a]) => { const bg = x.createRadialGradient(w * bx, h * by, 0, w * bx, h * by, r); bg.addColorStop(0, `rgba(255,220,190,${a})`); bg.addColorStop(1, "rgba(255,220,190,0)"); x.fillStyle = bg; x.fillRect(0, 0, w, h); });
  x.fillStyle = "rgba(205,180,155,.22)"; x.beginPath(); x.arc(w/2, h * .34, 68, 0, 7); x.fill(); x.beginPath(); x.moveTo(w/2 - 140, h * .66); x.bezierCurveTo(w/2 - 120, h * .42, w/2 + 120, h * .42, w/2 + 140, h * .66); x.fill();
  hairTie(w/2 + 96, h * .5 + 6 * Math.sin((t - t0) * 2.4), 30, .4);
  const gg = x.createLinearGradient(0, h * .55, 0, h); gg.addColorStop(0, "rgba(0,0,0,0)"); gg.addColorStop(1, "rgba(0,0,0,.75)"); x.fillStyle = gg; x.fillRect(0, h * .55, w, h * .45);
  x.fillStyle = P.orange; rr(26, 68, 118, 34, 17); x.fill(); txt("Clip " + id, 85, 92, { w: 600, s: 19, f: SANS, c: "#fff", a: "center" });
  txt(who, 30, h - 196, { w: 500, s: 21, f: SANS, c: "rgba(255,255,255,.7)" });
  x.font = `italic 400 34px ${SERIF}`; x.fillStyle = "#FFFFFF"; x.textAlign = "left"; x.textBaseline = "alphabetic";
  const words = quote.split(" "); let line = "", y = h - 146; for (const wd of words){ const test = line ? line + " " + wd : wd; if (x.measureText(test).width > w - 60 && line){ x.fillText(line, 30, y); line = wd; y += 44; } else line = test; } x.fillText(line, 30, y);
  x.fillStyle = "rgba(255,255,255,.22)"; x.fillRect(30, h - 40, w - 60, 3); x.fillStyle = "#fff"; x.fillRect(30, h - 40, (w - 60) * cl((t - t0) / 3.6), 3); }; }
function clipping(cx, cy, rot, outlet, head, hl, p, drift){ if (p <= 0) return; const e = eo(pr(p, 0, .3)), k = 1 + .55 * (1 - e); x.save(); x.globalAlpha = cl(p * 6); x.translate(cx, cy - drift); x.rotate(rot * (1 + 2.5 * (1 - e))); x.scale(k, k);   // v2: slams in (was a soft rise)
  x.font = `700 84px ${SERIF}`; const hw = Math.max(560, x.measureText(head).width + 110);
  x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 40; x.shadowOffsetY = 18; x.fillStyle = "#F3F1EC"; x.fillRect(-hw/2, -120, hw, 240); x.shadowColor = "transparent";
  txt(outlet, -hw/2 + 50, -58, { w: 600, s: 22, f: SANS, c: P.ink2 });
  txt(head, -hw/2 + 50, 40, { w: 700, s: 84, c: P.ink });
  if (hl){ const u = eo(pr(p, .35, .9)); x.fillStyle = P.orange; x.fillRect(-hw/2 + 50, 64, (hw - 100) * u, 6); }
  x.restore(); }
function hangTag(cx, top, rot, txtTop, price, a = 1, fill = "#F4F2EE", ink = P.ink){ alpha(a, () => { x.save(); x.translate(cx, top); x.rotate(rot);
  x.save(); x.shadowColor = "rgba(40,28,18,.32)"; x.shadowBlur = 50; x.shadowOffsetY = 24; x.fillStyle = fill;
  x.beginPath(); x.moveTo(-150, 70); x.lineTo(-90, 0); x.lineTo(90, 0); x.lineTo(150, 70); x.lineTo(150, 520); x.lineTo(-150, 520); x.closePath(); x.fill(); x.restore();
  x.fillStyle = "rgba(0,0,0,.05)"; x.fillRect(-150, 500, 300, 20);
  x.fillStyle = "#C9C2B8"; x.beginPath(); x.arc(0, 54, 17, 0, 7); x.fill(); x.fillStyle = "#6E675F"; x.beginPath(); x.arc(0, 54, 9, 0, 7); x.fill();
  txt(txtTop, 0, 170, { w: 600, s: 22, f: SANS, c: ink, a: "center", ls: 8 });
  txt(price, 0, 340, { w: 500, s: 120, c: ink, a: "center" });
  x.fillStyle = ink; x.globalAlpha *= .25; x.fillRect(-90, 400, 180, 1.5); x.restore(); }); }
function stroke(points, p, col, lw){ if (p <= 0) return; let len = 0; const seg = []; for (let i = 1; i < points.length; i++){ const d = Math.hypot(points[i][0] - points[i-1][0], points[i][1] - points[i-1][1]); seg.push(d); len += d; }
  let rem = len * eo(p); x.strokeStyle = col; x.lineWidth = lw; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length && rem > 0; i++){ const f = Math.min(1, rem / seg[i-1]); x.lineTo(lerp(points[i-1][0], points[i][0], f), lerp(points[i-1][1], points[i][1], f)); rem -= seg[i-1]; } x.stroke(); }

/* ---------- v2 additions: word times, word-by-word pop captions, slams ---------- */
const norm = w => String(w).toLowerCase().replace(/[^a-z0-9$']/g, "");
function WT(vo, word, nth = 0){ const ws = (TL.words || {})[vo] || []; let k = 0; for (const w of ws) if (norm(w.w) === norm(word)){ if (k++ === nth) return w.s; } return null; }
// words: [{w, t, hi}] with t relative to u; pops each word in on its time, wrapping at maxW
function popWords(words, x0, y0, maxW, lh, o, u){
  x.font = `${o.it ? "italic " : ""}${o.w || 400} ${o.s}px ${o.f || SERIF}`; const sp = x.measureText(" ").width;
  let cx = x0, cy = y0; const pos = words.map((wd, i) => { const s = (i === 0 ? "“" : "") + wd.w + (i === words.length - 1 ? "”" : ""), ww = x.measureText(s).width;
    if (cx + ww > x0 + maxW && cx > x0){ cx = x0; cy += lh; } const r = { s, x: cx, y: cy, ww }; cx += ww + sp; return r; });
  words.forEach((wd, i) => { const p = pr(u, wd.t - .02, wd.t + .12); if (p <= 0) return; const e = eo(p), k = 1 + .3 * (1 - e), P0 = pos[i];
    x.save(); x.globalAlpha *= cl(p * 3); x.translate(P0.x + P0.ww / 2, P0.y - o.s * .35); x.scale(k, k); x.translate(-(P0.x + P0.ww / 2), -(P0.y - o.s * .35));
    txt(P0.s, P0.x, P0.y, { ...o, c: wd.hi ? P.orange : o.c }); x.restore(); }); }
