/* ===== Step 2 intro scenes (studio look from round 2). Times come from timeline.json. ===== */
const HF = { x: 240, y: 70, w: 1440, h: 810, r: 18 };                 // horizontal clip frame (ffmpeg overlays the clip here)
const PH = { cx: 660, top: 70, w: 470, h: 940 };                       // phone for vertical clips
const PS = { x: PH.cx - PH.w / 2 + 14, y: PH.top + 14, w: PH.w - 28, h: PH.h - 28, r: 52 };   // phone screen
const IMG = {};   // optional product stills: IMG.brick / cloth / pouch / calendar
function tick(cx, cy, p, col){ stroke([[cx - 26, cy], [cx - 8, cy + 20], [cx + 30, cy - 26]], p, col, 6); }
function cross(cx, cy, p, col){ stroke([[cx - 22, cy - 22], [cx + 22, cy + 22]], pr(p, 0, .5), col, 6); stroke([[cx + 22, cy - 22], [cx - 22, cy + 22]], pr(p, .5, 1), col, 6); }
const LN = (vo, i) => TL.lines.filter(l => l.vo === vo)[i];             // narration line i of block vo
const at = (vo, i) => LN(vo, i).start;
const end = (vo, i) => LN(vo, i).end;

function wrapText(s, x0, y0, maxW, lh, opts){ const f = opts.f || SERIF; x.font = `${opts.it ? "italic " : ""}${opts.w || 400} ${opts.s}px ${f}`;
  const words = s.split(" "); let line = "", y = y0, out = [];
  for (const wd of words){ const test = line ? line + " " + wd : wd; if (x.measureText(test).width > maxW && line){ out.push(line); line = wd; } else line = test; }
  out.push(line); out.forEach((l, i) => txt(l, x0, y0 + i * lh, opts)); return out.length; }

/* ---------- product drawing: photo still if available, else the round 2 stand-in ---------- */
function product(kind, cx, by, s = 1){
  const im = IMG[kind];
  if (im && im.complete && im.naturalWidth){
    // visible object bounds measured from each still's alpha: [x0, x1, y0, y1], and the drawn width on screen
    const B = { brick: [109, 1336, 207, 925, 310], cloth: [81, 1152, 220, 1044, 290], pouch: [107, 1149, 34, 1226, 300], calendar: [79, 1171, 131, 1145, 520], trash: [203, 1046, 59, 1204, 250] }[kind];
    const sw = B[1] - B[0], sh = B[3] - B[2], dw = B[4] * s, dh = dw * sh / sw;
    shadow(cx + 8, by + 2, dw * .55, 14 * s, .32);
    x.drawImage(im, B[0], B[2], sw, sh, cx - dw / 2, by - dh + 4 * s, dw, dh);
    if (kind === "brick"){ const k = dw / sw, lx = cx - dw / 2 + (340 + 965 - 2 * B[0]) / 2 * k, ly = by - dh + 4 * s + ((410 + 765) / 2 - B[2]) * k;
      txt("Supreme", lx, ly + 18 * k * 4, { w: 700, s: 150 * k * 1.1, f: SANS, c: "#C4301F", a: "center", it: true }); }
    return; }
  x.save(); x.translate(cx, by); x.scale(s, s); x.translate(-cx, -by);
  if (kind === "brick") brick(cx, by); else if (kind === "cloth") cloth(cx, by); else if (kind === "pouch") pouch(cx, by); else calendar(cx, by, .8, 0);
  x.restore(); }
function trashBag(cx, by){ shadow(cx + 10, by + 2, 160, 14, .3);
  x.fillStyle = vgrad(by - 300, by, "#4A4D52", "#2B2D30"); x.beginPath(); x.moveTo(cx - 140, by); x.bezierCurveTo(cx - 180, by - 140, cx - 110, by - 240, cx - 40, by - 270);
  x.lineTo(cx, by - 300); x.lineTo(cx + 40, by - 270); x.bezierCurveTo(cx + 110, by - 240, cx + 180, by - 140, cx + 140, by); x.closePath(); x.fill();
  x.strokeStyle = "rgba(255,255,255,.1)"; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 60, by - 30); x.quadraticCurveTo(cx - 40, by - 150, cx - 20, by - 240); x.stroke(); }

/* ---------- clip scenes: frame + credit + what is said; the video itself is added in the edit ---------- */
function clipScene(seg, u){
  studio(W * .5, H * .4);
  const qa = pr(u, .05, .35);
  if (seg.shape === "h"){
    x.save(); x.shadowColor = "rgba(30,20,12,.42)"; x.shadowBlur = 70; x.shadowOffsetY = 26; x.fillStyle = "#121110"; rr(HF.x, HF.y, HF.w, HF.h, HF.r); x.fill(); x.restore();
    alpha(qa, () => { x.fillStyle = P.orange; x.fillRect(HF.x, 912, 5, 28); txt(seg.credit, HF.x + 20, 936, { w: 500, s: 24, f: SANS, c: P.ink2 }); });
    if (seg.qwords) popWords(seg.qwords[0], HF.x, 1004, 1440, 56, { w: 400, s: 44, c: P.ink, it: true }, u);
    else rise(pr(u, .4, 1.1), HF.x, 1010, 56, () => txt("“" + seg.quote + "”", HF.x, 1004, { w: 400, s: 44, c: P.ink, it: true }));
  } else {
    x.save(); x.shadowColor = "rgba(20,14,8,.45)"; x.shadowBlur = 70; x.shadowOffsetY = 30; x.fillStyle = "#18191B"; rr(PH.cx - PH.w / 2, PH.top, PH.w, PH.h, 64); x.fill(); x.restore();
    x.strokeStyle = "rgba(255,255,255,.12)"; x.lineWidth = 2; rr(PH.cx - PH.w / 2 + 1, PH.top + 1, PH.w - 2, PH.h - 2, 63); x.stroke();
    x.fillStyle = "#0B0B0C"; rr(PS.x, PS.y, PS.w, PS.h, PS.r); x.fill();
    const parts = seg.quote.split("|"), split = seg.parts.length > 1 ? seg.parts[1].at - seg.start : 1e9;
    const k = u < split ? 0 : 1, q = parts[Math.min(k, parts.length - 1)], ku = k ? u - split : u;
    let who = seg.credit, line = q; const m = q.match(/^([^:]+): (.*)$/); if (m){ who = m[1]; line = m[2]; }
    alpha(pr(ku, .02, .3), () => { x.fillStyle = P.orange; x.fillRect(1040, 404, 5, 28); txt(who, 1060, 428, { w: 500, s: 26, f: SANS, c: P.ink2 }); });
    if (seg.qwords) popWords(seg.qwords[Math.min(k, seg.qwords.length - 1)], 1040, 520, 720, 76, { w: 400, s: 62, c: P.ink, it: true }, u);
    else rise(pr(ku, .25, 1), 1040, 520, 300, () => wrapText("“" + line + "”", 1040, 520, 720, 76, { w: 400, s: 62, c: P.ink, it: true }));
    if (m) alpha(qa, () => txt(seg.credit, 1040, 1010, { w: 400, s: 22, f: SANS, c: P.soft }));
  }
}

/* ---------- v1: the calendar, the price, the opening ---------- */
function v1(t){
  studio();
  const t0 = at("v1", 0), tP = at("v1", 1), tS = at("v1", 2), tO = at("v1", 3), tE = end("v1", 3);
  const push = eio(pr(t, t0, tE)), toPrice = eio(pr(t, tP - .4, tP + .6)), toOpen = eio(pr(t, tO - .3, tO + .9));
  cam(1 + .06 * push + .22 * toOpen, 1060 - 260 * toPrice * (1 - toOpen) + 120 * toOpen, 560 - 80 * toOpen, () => {
    const by = FLOOR + 10;
    calendar(1180, by, 1, pr(t, tO + .1, tE + .2), pr(t, t0 + .4, t0 + 2.4));
    for (let i = 0; i < 4; i++){ const p = eio(pr(t, tO + 1.2 + i * .2, tO + 2 + i * .2)); if (p <= 0) continue;
      const ex = 1180 + [-420, -330, 420, 520][i], ey = by + 30 + i * 6; shadow(ex, ey + 6, 40 * p, 8, .3 * p); alpha(p, () => hairTie(ex, ey - (1 - p) * 60, 22, i)); }
  });
  const ta = 1 - pr(t, tO - .3, tO + .2);
  alpha(ta, () => {
    rise(pr(t, t0 + .3, t0 + 1.2), L, 300, 40, () => txt("Skims accessories advent calendar, 2026", L, 300, { w: 500, s: 30, f: SANS, c: P.ink2 }));
    { const tH = WT("v1", "$148") ?? WT("v1", "hundred") ?? tP, sp = pr(t, tH - .02, tH + .16); if (sp > 0){ const e = eo(sp), k = 1 + .7 * (1 - e); x.save(); x.globalAlpha *= cl(sp * 4);
      x.translate(L + 230, 470); x.scale(k, k); x.translate(-(L + 230), -470); txt("$", L, 470, { w: 400, s: 90, c: P.ink }); txt("148", L + 62, 560, { w: 400, s: 250, c: P.ink }); x.restore(); } }
    rise(pr(t, tS, tS + .9), L, 660, 70, () => txt("Twelve days of “surprises.”", L, 660, { w: 400, s: 58, c: P.ink, it: true }));
  });
  rise(pr(t, tO, tO + .8), L, 230, 80, () => alpha(1 - pr(t, tE + .1, tE + .4), () => txt("Then people opened it.", L, 230, { w: 400, s: 70, c: P.ink, it: true })));
  source("Price: The Daily Beast, 9 Nov 2026", fade(t, tP + .5, tP + 1, tO - .4, tO));
}

/* ---------- v2: the headlines, then ten days to a refund ---------- */
function v2(t){
  const tR = at("v2", 3), dk = 1 - eio(pr(t, tR - .3, tR + .4));
  if (dk < 1){ studio(W * .5, H * .38);
    const p0 = eio(pr(t, tR - .1, tR + .8));
    alpha(p0, () => {
      // date strip: 29 Oct -> 8 Nov
      const x0 = 360, x1 = 1560, y = 560, lp = eio(pr(t, tR + .5, tR + 2));
      x.fillStyle = "rgba(29,27,25,.25)"; x.fillRect(x0, y, (x1 - x0) * lp, 2);
      x.fillStyle = P.ink; x.beginPath(); x.arc(x0, y + 1, 9, 0, 7); x.fill();
      if (lp > .98){ x.fillStyle = P.orange; x.beginPath(); x.arc(x1, y + 1, 11, 0, 7); x.fill(); }
      txt("29", x0, y - 60, { w: 400, s: 150, c: P.ink, a: "center" }); txt("October · on sale", x0, y + 70, { w: 500, s: 26, f: SANS, c: P.ink2, a: "center" });
      rise(pr(t, tR + 1.6, tR + 2.4), x1, y - 60, 150, () => txt("8", x1, y - 60, { w: 400, s: 150, c: P.orange, a: "center" }));
      rise(pr(t, tR + 1.8, tR + 2.6), x1, y + 70, 36, () => txt("November · refunds", x1, y + 70, { w: 500, s: 26, f: SANS, c: P.ink2, a: "center" }));
      rise(pr(t, tR + 1, tR + 1.8), (x0 + x1) / 2, y - 24, 50, () => txt("about ten days", (x0 + x1) / 2, y - 24, { w: 400, s: 44, c: P.ink, a: "center", it: true }));
      rise(pr(t, tR + 2.8, tR + 3.6), W / 2, 850, 70, () => txt("Full refund or store credit, offered to every buyer.", W / 2, 850, { w: 400, s: 50, c: P.ink, a: "center" }));
      source("Refund: Skims statement to TODAY, 8 Nov 2026", pr(t, tR + 2.8, tR + 3.4));
    }); }
  if (dk > 0) alpha(dk, () => {
    darkStudio(); const d = (t - at("v2", 0)) * 9;
    clipping(720, 330, -.035, "Page Six, November 2026", "“Scam”", true, pr(t, (WT("v2", "scam") ?? at("v2", 1)) - .03, (WT("v2", "scam") ?? at("v2", 1)) + .57), d * .6);
    clipping(1250, 560, .025, "The Daily Beast, November 2026", "Humiliating backlash", false, pr(t, (WT("v2", "like") ?? at("v2", 1) + .9) - .03, (WT("v2", "like") ?? at("v2", 1) + .9) + .57), d);
    clipping(800, 800, -.02, "The Cheat Sheet, November 2026", "“Skams”", true, pr(t, (WT("v2", "loudly") ?? at("v2", 2)) - .03, (WT("v2", "loudly") ?? at("v2", 2)) + .57), d * 1.3);
  });
}

/* ---------- v3: TMZ card ---------- */
function v3(t){
  darkStudio(W * .5, H * .45); const t0 = at("v3", 0);
  rise(pr(t, t0, t0 + .7), W / 2, 430, 40, () => txt("TMZ, about 10 November 2026", W / 2, 430, { w: 500, s: 28, f: SANS, c: "rgba(237,233,227,.6)", a: "center" }));
  rise(pr(t, t0 + .3, t0 + 1.1), W / 2, 590, 140, () => txt("Emma Grede", W / 2, 580, { w: 400, s: 130, c: P.paper, a: "center" }));
  rise(pr(t, t0 + .7, t0 + 1.4), W / 2, 680, 50, () => txt("Skims co-founder", W / 2, 670, { w: 400, s: 44, c: P.orange, a: "center", it: true }));
}

/* ---------- v4: the easy take ---------- */
function v4(t){
  studio(W * .62, H * .38);
  const T = i => at("v4", i), strike = eio(pr(t, at("v5", 0), at("v5", 0) + .7));
  const rows = [["Skims got greedy.", 1], ["Logo on cheap stuff.", 2], ["Charged way too much.", 2.55], ["Overpriced basics always flop.", 3]];
  rise(pr(t, T(0), T(0) + .8), L, 200, 50, () => txt("The easy take", L, 200, { w: 500, s: 34, f: SANS, c: P.ink2 }));
  x.fillStyle = "rgba(29,27,25,.25)"; x.fillRect(L, 236, 700 * eio(pr(t, T(0) + .2, T(0) + 1.2)), 2);
  rows.forEach(([s, k], i) => { const t1 = k === 2.55 ? T(2) + 1.8 : T(Math.floor(k));
    rise(pr(t, t1, t1 + .8), L, 330 + i * 110, 80, () => txt(s, L, 330 + i * 110, { w: 400, s: 66, c: P.ink })); });
  rise(pr(t, T(4), T(4) + .6), L, 330 + 4 * 110 + 20, 90, () => txt("Case closed.", L, 330 + 4 * 110 + 20, { w: 400, s: 74, c: P.orange, it: true }));
  // right side: one hair tie with a SKIMS tag, then the tag price
  const vp = eio(pr(t, T(2) - .2, T(2) + .8));
  alpha(vp, () => { shadow(1430, FLOOR - 40, 220, 22, .35); x.save(); x.translate(1430, FLOOR - 120 - (1 - vp) * 40); hairTie(0, 0, 120, .2); x.restore();
    x.strokeStyle = "rgba(29,27,25,.5)"; x.lineWidth = 2; x.beginPath(); x.moveTo(1480, FLOOR - 160); x.lineTo(1560, 300); x.stroke();
    hangTag(1560, 160, .05 * Math.sin(t * 1.3), "SKIMS", t > T(2) + 1.8 ? "$148" : "", 1); });
  // the doubt: a flat line that dives (overpriced -> flop)
  const fp = pr(t, T(3), T(3) + 1.2); if (fp > 0) stroke([[1100, 900], [1300, 905], [1420, 935], [1520, 1010]], fp, P.ink2, 3);
  if (strike > 0){ x.fillStyle = "rgba(231,228,223,.55)"; x.globalAlpha = strike * .6; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    rows.forEach((r, i) => stroke([[L - 10, 310 + i * 110], [L + 1100, 310 + i * 110]], pr(t, at("v5", 0) + i * .1, at("v5", 0) + .5 + i * .1), P.orange, 5)); }
}

/* ---------- v5: the plinths ---------- */
const PLN = [{ cx: 440, kind: "brick", name: "Supreme, 2016", price: "$30", verdict: "Sold out", src: "Brick: The Outline and Hypebeast, 2016" },
             { cx: 960, kind: "cloth", name: "Apple, 2021", price: "$19", verdict: "Sold out", src: "Cloth: MacRumors, 19 Oct 2021" },
             { cx: 1480, kind: "pouch", name: "Balenciaga, 2022", price: "$1,790", verdict: "Mocked, still sold", src: "Pouch: Hypebeast, August 2022" }];
function v5(t){
  const T = i => at("v5", i);
  if (t < T(2) - .2){ studio(W / 2, H * .4);
    v4(t); alpha(pr(t, T(0) + .4, T(0) + 1), () => { x.fillStyle = "rgba(231,228,223,.8)"; x.fillRect(0, 0, W, H); });
    rise(pr(t, T(0) + .2, T(0) + 1), W / 2, 560, 150, () => txt("Except…", W / 2, 560, { w: 400, s: 150, c: P.ink, a: "center", it: true }));
    rise(pr(t, T(1), T(1) + .7), W / 2, 680, 60, () => txt("be so for real.", W / 2, 680, { w: 400, s: 52, c: P.orange, a: "center", it: true }));
    return; }
  studio(W / 2, H * .35);
  // camera: plinth 1 (brick) -> closer on the brick -> plinth 2 -> plinth 3 -> trash-bag comparison -> wide
  const focus = [[T(2), 440, 1.55, 520], [T(3), 440, 1.85, 470], [T(4), 440, 1.5, 560], [T(6) - .1, 960, 1.55, 520], [T(7), 960, 1.85, 470], [T(8), 960, 1.5, 560],
                 [T(9) - .1, 1480, 1.5, 480], [T(9) + 3, 1480, 1.35, 560], [T(9) + 5.2, 1640, 1.3, 560], [T(10) - .2, 960, 1, 560]];
  let k = 0; while (k < focus.length - 1 && t >= focus[k + 1][0]) k++;
  const a = focus[k], b = focus[Math.max(0, k - 1)], m = eio(pr(t, a[0], a[0] + 1));
  const fx = lerp(b[1], a[1], m), s = lerp(b[2], a[2], m), fy = lerp(b[3], a[3], m);
  const ON = [T(2), T(6), T(9)];
  cam(s, fx, fy, () => {
    PLN.forEach((p, i) => { const ap = eio(pr(t, ON[i] - .3, ON[i] + .6)); spotlight(p.cx, 120, 520, .35 + .65 * ap);
      const top = plinth(p.cx, 300, 250);
      alpha(ap, () => product(p.kind, p.cx, top - (1 - ap) * 30, 1));
      const pt = [T(4), T(6) + 1.6, T(9) + 2.6][i], vt = [T(5), T(8), T(9) + 2.6 + 1.2][i];
      rise(pr(t, ON[i] + .3, ON[i] + 1), p.cx - 120, top + 70, 40, () => txt(p.name, p.cx - 120, top + 70, { w: 500, s: 24, f: SANS, c: P.ink2 }));
      rise(pr(t, pt, pt + .8), p.cx - 120, top + 150, 80, () => txt(p.price, p.cx - 120, top + 150, { w: 500, s: 72, c: P.ink }));
      rise(pr(t, vt, vt + .8), p.cx - 120, top + 204, 44, () => txt(p.verdict, p.cx - 120, top + 204, { w: 400, s: 36, c: P.orange, it: true }));
    });
    // "a bag that looks exactly like a trash bag": an ordinary bag slides in beside it
    const tb = eio(pr(t, T(9) + 5.2, T(9) + 6.2)) * (1 - eio(pr(t, T(10) - .4, T(10) + .3)));
    if (tb > 0) alpha(tb, () => { if (IMG.trash) product("trash", 1900 + (1 - tb) * 60, FLOOR, 1); else trashBag(1900 + (1 - tb) * 60, FLOOR); rise(tb, 1900, FLOOR + 60, 40, () => txt("an actual trash bag", 1900, FLOOR + 60, { w: 500, s: 26, f: SANS, c: P.ink2, a: "center" })); });
  });
  rise(pr(t, T(10), T(10) + .8), W / 2, 210, 90, () => txt("Nobody got a refund.", W / 2, 210, { w: 500, s: 84, c: P.ink, a: "center" }));
  rise(pr(t, T(11), T(11) + .5), W / 2, 300, 60, () => txt("Nobody.", W / 2, 300, { w: 400, s: 56, c: P.orange, a: "center", it: true }));
  source(t < T(6) ? PLN[0].src : t < T(9) ? PLN[1].src : PLN[2].src, fade(t, T(2) + .6, T(2) + 1.2, T(10) - .4, T(10)));
}

/* ---------- v6: so the price isn't the problem ---------- */
function v6(t){
  const T = i => at("v6", i); studio(W / 2, H * .35);
  rise(pr(t, T(0), T(0) + .7), W / 2, 200, 80, () => txt("Hear me out.", W / 2, 200, { w: 400, s: 70, c: P.ink, a: "center", it: true }));
  const chips = ["Big name", "High price", "Simple product"];
  chips.forEach((c, i) => { const cx = 440 + i * 520, p = pr(t, T(1) + i * .7, T(1) + .6 + i * .7);
    rise(p, cx, 470, 90, () => txt(c, cx, 460, { w: 400, s: 66, c: P.ink, a: "center" }));
    if (i < 2) alpha(p, () => txt("+", cx + 260, 455, { w: 300, s: 60, c: P.soft, a: "center" })); });
  rise(pr(t, T(2), T(2) + .7), W / 2, 600, 70, () => txt("≠ the problem", W / 2, 600, { w: 400, s: 62, c: P.orange, a: "center", it: true }));
  // the three winners, small, each ticked; then Skims alone in the light
  const row = eio(pr(t, T(3) - .2, T(3) + .6)), solo = eio(pr(t, T(4) - .2, T(4) + .6));
  if (row > 0){ alpha(row * (1 - solo * .75), () => ["brick", "cloth", "pouch"].forEach((k, i) => { const cx = 480 + i * 330;
      shadow(cx, FLOOR + 10, 120, 12, .25); product(k, cx, FLOOR + 6, .5); tick(cx + 90, FLOOR - 190, pr(t, T(3) + .4 + i * .3, T(3) + .9 + i * .3), P.ink); }));
    alpha(row, () => { spotlight(1500, 150, 480 * (.5 + solo * .5), .3 + solo * .7); calendar(1500, FLOOR + 6, .55, 0, pr(t, T(4), T(4) + 1.6));
      rise(pr(t, T(4) + .2, T(4) + 1), 1500, FLOOR + 80, 60, () => txt("Something else went wrong.", 1500, FLOOR + 80, { w: 400, s: 44, c: P.orange, a: "center", it: true })); }); }
}

/* ---------- v7: the plan ---------- */
const PLAN = ["How it fell apart, day by day", "The one idea that explains it", "Eight brands that tried the same move", "A four-question test for anything viral"];
function v7(t){
  const T = i => at("v7", i); studio(W * .7, H * .4);
  rise(pr(t, T(0), T(0) + .8), L, 200, 80, () => txt("Here’s the plan.", L, 200, { w: 400, s: 76, c: P.ink, it: true }));
  let cur = -1; for (let i = 0; i < 4; i++) if (t >= T(i + 1) - .1) cur = i;
  PLAN.forEach((s, i) => { const y = 350 + i * 150, p = pr(t, T(i + 1) - .1, T(i + 1) + .7), on = i === cur;
    x.fillStyle = "rgba(29,27,25,.18)"; x.fillRect(L, y - 70, 1120 * eio(p), 1.5);
    rise(p, L, y + 10, 70, () => { txt(String(i + 1), L, y + 10, { w: 600, s: 56, c: on ? P.orange : P.soft });
      wrapText(s, L + 80, y + 4, 1120, 52, { w: 400, s: 44, c: on ? P.ink : P.soft }); }); });
  // a picture for the step being described
  const vx = 1560, vy = 560, show = i => fade(t, T(i + 1) - .1, T(i + 1) + .6, i < 3 ? T(i + 2) - .2 : 1e9, i < 3 ? T(i + 2) + .2 : 1e9);
  alpha(show(0), () => { ["29 Oct", "3 Nov", "8 Nov", "10 Nov"].forEach((d, j) => { const yy = vy - 210 + j * 140, pp = pr(t, T(1) + j * .5, T(1) + .5 + j * .5);
      x.fillStyle = j === 2 ? P.orange : P.ink; alpha(pp, () => { x.beginPath(); x.arc(vx - 140, yy, 10, 0, 7); x.fill(); txt(d, vx - 100, yy + 16, { w: 400, s: 48, c: P.ink }); }); });
    x.fillStyle = "rgba(29,27,25,.25)"; x.fillRect(vx - 141, vy - 210, 2, 420 * eio(pr(t, T(1), T(1) + 2))); });
  alpha(show(1), () => { const sp = eio(pr(t, T(2) + .3, T(2) + 1.3));
    hangTag(vx + 120 * sp, 220, .04 * sp, "THE NAME", "", sp, P.orange, "#FFFFFF"); hangTag(vx - 120 * sp, 250, -.04 * sp, "THE THING", "", 1); });
  alpha(show(2), () => { for (let j = 0; j < 8; j++){ const cx = vx - 240 + (j % 4) * 160, by = vy - 40 + Math.floor(j / 4) * 300;
      box3d(cx, by, 140, 110, 18, vgrad(by - 110, by, "#F2EFEA", "#DCD7D0"), "#FAF8F5", "#CEC8C0");
      const pp = pr(t, T(3) + .5 + j * .35, T(3) + .9 + j * .35); if (j < 5) tick(cx, by - 150, pp, P.ink); else cross(cx, by - 150, pp, P.orange); } });
  alpha(show(3), () => { for (let j = 0; j < 4; j++){ const yy = vy - 200 + j * 120; x.fillStyle = "rgba(29,27,25,.22)"; x.fillRect(vx - 220, yy, 520 * eio(pr(t, T(4) + j * .3, T(4) + .6 + j * .3)), 1.5);
      txt(String(j + 1), vx - 210, yy + 78, { w: 600, s: 44, c: P.orange }); txt("?", vx + 240, yy + 78, { w: 400, s: 60, c: P.ink, a: "center", it: true }); } });
}
