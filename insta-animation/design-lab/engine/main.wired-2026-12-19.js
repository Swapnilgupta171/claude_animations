// Soft Paper Cut: player. Canvas lifecycle, fonts, shot timeline, soft transitions, capture API (window.OP).
import { QA, CAM, W, H, setCtx, ctx, clamp, eo, eio, lerp, rnd, TAU, clearDrawnProps, getDrawnProps, markProp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList, setChapters, drawChapter, setHookCard, drawHookCard, textItemsAt, setCaptionFont, setTypeB, cardsInfo, drawBanner, drawCards } from './core/captions.js';
import { initPaper, setPalette, P, shadowRGBA, smoothTo } from './core/paper.js';
import { leaf } from './core/kit.js';
import { buildFromSpec } from './spec.js';
import { setGrowth, drawGrowth, growthHidesCaption, growthTextAt, growthCues } from './growth.js';   // 2026-12-19 growth phase: end tag, Door card (off unless script.json asks)

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false, _minScale: 1, _scaleLessThanOneDetected: false });

function renderShot(i, lt, d, t) {
  const sh = OP._shots[i];
  if (!sh) return;
  const cam = (typeof sh.camera === 'function' ? sh.camera(lt, d) : null) || {};
  if (sh.v3) {   // kit 3: a pan + zoom camera over depth planes (core/lib.js plane); the layers keep breathing sideways
    // ONE-TAKE kicks: a small breath-in of the lens on each key word (the reference reels hit the camera on the sound)
    let kz = 1; for (const kt of sh.kicks || []) { const u = lt - kt; if (u > -0.08 && u < 0.7) kz += 0.03 * (u < 0 ? (u + 0.08) / 0.08 : Math.exp(-u * 6)); }
    const Z = Math.max(1, (cam.zoom ?? 1) * kz), mx = 540 * (1 - 1 / Z), my = 960 * (1 - 1 / Z), sway = cam.rot ? 0 : 1;
    const px = clamp((cam.panX || 0) + Math.sin(t * 0.23) * 10 * sway, -mx, mx + (sh.world ? sh.world[0] - 1080 : 0)), py = clamp((cam.panY || 0) + Math.cos(t * 0.31) * 6 * sway, -my, my);
    Object.assign(CAM, { on: true, panX: px, panY: py, zoom: Z, depth: 0 });
    ctx.save();
    ctx.translate(540, 960); ctx.rotate(cam.rot || 0); ctx.scale(Z, Z); ctx.translate(-540 - px, -960 - py);
    try { sh.draw(lt, d, t); } finally { ctx.restore(); CAM.on = false; }
    return;
  }
  if (cam.zoom != null && cam.zoom < 1 - 1e-4) { OP._scaleLessThanOneDetected = true; OP._minScale = Math.min(OP._minScale, cam.zoom); }
  const cx = cam.x ?? 540, cy = cam.y ?? 960, z = Math.max(1, cam.zoom ?? 1);
  // a gentle hand-held float: the camera breathes, it never shakes
  const fx = Math.sin(t * 0.37) * 3, fy = Math.cos(t * 0.29) * 3;
  ctx.save();
  ctx.translate(cx + fx, cy + fy); ctx.rotate(cam.rot ?? 0); ctx.scale(z, z); ctx.translate(-cx, -cy);
  sh.draw(lt, d, t);
  ctx.restore();
}

/** Leaf sweep: a dense foreground branch crosses the lens; the cut happens behind its leaves (carry). */
function leafSweep(p, t) {
  if (QA.hideFront) return;
  const x = lerp(W + 700, -700, eio(p));
  for (let k = 0; k < 15; k++) {
    const yy = -200 + k * 160 + Math.sin(k * 1.7) * 60, xx = x + Math.sin(k * 2.3) * 220;
    leaf(xx, yy, Math.PI + (rnd(k) - 0.5) * 1.4, 520 + rnd(k * 3) * 180, 190 + rnd(k * 5) * 50,
      { z: 1, seed: 500 + k, color: k % 3 ? P.leafFront : P.leaf[0] });
  }
}

/** The part of the frame a sliding sheet has covered: k 0 (nothing) .. 1 (everything), with a gently wavy cut edge. */
function sheetPath(from, k, seed) {
  const horiz = from === 'left' || from === 'right', len = horiz ? H : W, span = (horiz ? W : H) + 140;
  const pts = [];
  for (let j = 0; j <= 12; j++) {
    const along = -80 + (j / 12) * (len + 160), wave = Math.sin(j * 1.3 + seed * 2.1) * 26 + (rnd(seed * 7 + j) - 0.5) * 22;
    const edge = -70 + k * span + wave;   // distance travelled from the entry side
    pts.push(from === 'left' ? [edge, along] : from === 'right' ? [W - edge, along] : from === 'top' ? [along, edge] : [along, H - edge]);
  }
  const p = new Path2D(); smoothTo(p, pts, true);
  const far = { left: [[-300, H + 80], [-300, -80]], right: [[W + 300, H + 80], [W + 300, -80]], top: [[W + 80, -300], [-80, -300]], bottom: [[W + 80, H + 300], [-80, H + 300]] }[from];
  for (const q of far) p.lineTo(q[0], q[1]);
  p.closePath();
  return p;
}

// whip: both shots are rendered whole into buffers, then slide past each other fast with a motion blur
const BUF = [0, 1].map(() => { const b = document.createElement('canvas'); b.width = W; b.height = H; return b; });
const grab = (k) => { const g = BUF[k].getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(cv, 0, 0); };

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = P.wallDeep; ctx.fillRect(0, 0, W, H);
  const S = OP._shots;
  let i = S.length - 1;
  while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  const tr = i > 0 ? sh.transitionIn : null, td = tr ? (tr.dur ?? 0.7) : 0;

  if (tr && lt < td) {
    const p = clamp(lt / td), prev = S[i - 1], pd = sh.at - prev.at;
    if (tr.type === 'leaves') {
      // cut behind the leaves at mid-sweep
      if (p < 0.5) renderShot(i - 1, pd + lt, pd, t); else renderShot(i, lt, d, t);
      leafSweep(p, t);
    } else if (tr.type === 'sheet') {
      // the next scene slides in as one cut sheet of felt, its hand-cut edge throwing a soft shadow on the old scene
      renderShot(i - 1, pd + lt, pd, t);
      const path = sheetPath(tr.from || 'right', eio(p), i);
      const [sx, sy] = { left: [26, 0], right: [-26, 0], top: [0, 26], bottom: [0, -26] }[tr.from || 'right'];
      ctx.save(); ctx.shadowColor = shadowRGBA(0.55); ctx.shadowBlur = 60; ctx.shadowOffsetX = sx; ctx.shadowOffsetY = sy; ctx.fillStyle = P.wallDeep; ctx.fill(path); ctx.restore();
      ctx.save(); ctx.clip(path); renderShot(i, lt, d, t); ctx.restore();
    } else if (tr.type === 'whip') {
      renderShot(i - 1, pd + lt, pd, t); grab(0);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
      renderShot(i, lt, d, t); grab(1);
      const e = eio(p), s = { left: -1, right: 1, top: 1, bottom: -1 }[tr.from || 'right'], vert = tr.from === 'top' || tr.from === 'bottom';
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      ctx.fillStyle = P.wallDeep; ctx.fillRect(0, 0, W, H);
      ctx.filter = `blur(${(16 * Math.sin(Math.PI * p)).toFixed(1)}px)`;
      const L = vert ? H : W, o0 = -s * e * L, o1 = s * (1 - e) * L;
      ctx.drawImage(BUF[0], vert ? 0 : o0, vert ? o0 : 0); ctx.drawImage(BUF[1], vert ? 0 : o1, vert ? o1 : 0);
      ctx.filter = 'none';
    } else if (tr.type === 'through') {
      // ONE-TAKE push-through: the lens rushes into where the old subject is, a 4-frame dissolve hides the change,
      // and it comes out of the new subject, which slides from the old screen spot to its own. Reads as ONE move.
      renderShot(i - 1, pd + lt, pd, t); grab(0);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
      renderShot(i, lt, d, t); grab(1);
      const P0 = tr.p0 || [540, 900], P1 = tr.p1 || [540, 900], M = 2.4, mid = 0.42;
      const z0 = Math.pow(M, Math.pow(clamp(p / (mid + 0.1)), 2.2));          // accelerating in
      const q = clamp((p - mid + 0.06) / (1 - mid + 0.06)), z1 = Math.pow(M, Math.pow(1 - q, 2.4));   // decelerating out
      const a = clamp((p - mid + 0.06) / 0.14);                                   // ≈ 4 frames of blend
      const an = [lerp(P0[0], P1[0], eio(q)), lerp(P0[1], P1[1], eio(q))];
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = P.wallDeep; ctx.fillRect(0, 0, W, H);
      ctx.filter = `blur(${(7 * Math.sin(Math.PI * p)).toFixed(1)}px)`;
      ctx.setTransform(z0, 0, 0, z0, P0[0] - z0 * P0[0], P0[1] - z0 * P0[1]); ctx.drawImage(BUF[0], 0, 0);
      ctx.globalAlpha = a; ctx.setTransform(z1, 0, 0, z1, an[0] - z1 * P1[0], an[1] - z1 * P1[1]); ctx.drawImage(BUF[1], 0, 0);
      ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.setTransform(1, 0, 0, 1, 0, 0);
    } else if (tr.type === 'travel') {
      // ONE-TAKE travel: the two places are neighbouring cards on one long paper strip; the camera slides along it
      // (speed peaks at 40 %, long settle) past the cut-paper gutter between them. Used at a chapter (place/time) change.
      renderShot(i - 1, pd + lt, pd, t); grab(0);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
      renderShot(i, lt, d, t); grab(1);
      const e = eio(Math.pow(p, 0.757)), from = tr.from || 'right', s = { left: -1, right: 1, top: 1, bottom: -1 }[from], vert = from === 'top' || from === 'bottom';
      const L = (vert ? H : W) + 60, o0 = -s * e * L, o1 = s * (1 - e) * L;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = P.wallDeep; ctx.fillRect(0, 0, W, H);
      ctx.filter = `blur(${(9 * Math.sin(Math.PI * p)).toFixed(1)}px)`;
      ctx.drawImage(BUF[0], vert ? 0 : o0, vert ? o0 : 0); ctx.drawImage(BUF[1], vert ? 0 : o1, vert ? o1 : 0);
      ctx.filter = 'none';
      // the gutter: the card edge of the new scene throws a soft shadow onto the strip
      ctx.save(); ctx.shadowColor = shadowRGBA(0.6); ctx.shadowBlur = 40; ctx.fillStyle = P.wallDeep;
      if (vert) { const y = s > 0 ? o1 - 60 : o1 + H; ctx.shadowOffsetY = 18 * s; ctx.fillRect(0, y, W, 60); }
      else { const x = s > 0 ? o1 - 60 : o1 + W; ctx.shadowOffsetX = 18 * s; ctx.fillRect(x, 0, 60, H); }
      ctx.restore();
    } else if (tr.type === 'iris') {
      // a round window grows from a point (the blush, the sun): the next shot is seen through it
      renderShot(i - 1, pd + lt, pd, t);
      const cx = tr.cx ?? 540, cy = tr.cy ?? 960, r = eio(p) * Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.05;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Math.max(1, r), 0, TAU); ctx.clip(); renderShot(i, lt, d, t); ctx.restore();
    } else {
      // 'soft': a slow felt dissolve (the only fade the style allows, for quiet beats)
      renderShot(i - 1, pd + lt, pd, t);
      ctx.globalAlpha = eio(p); renderShot(i, lt, d, t); ctx.globalAlpha = 1;
    }
  } else renderShot(i, lt, d, t);

  const fade = clamp((T.dur - t) / 0.7);   // no fade-in: frame 0 is a full picture (viewers decide in the first second)
  if (fade < 1) { ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  drawCards(t);        // Type B ending (2026-12-06): 4 face-down numbered cards
  drawChapter(t);
  drawHookCard(t);
  drawGrowth(t);       // 2026-12-19: Door card + FELT SENSE end tag (only when script.json has them)
  if (!growthHidesCaption(t)) drawCaption(t, sh.capY);
  drawBanner(t);       // Type B: "READ THE CAPTION" banner, whole reel
}

(async () => {
  try {
    await Promise.allSettled([document.fonts.load("700 80px 'Fraunces'"), document.fonts.load("400 80px 'Instrument Serif'")]);
    const script = await (await fetch('/script.json', { cache: 'no-store' })).json();
    const scenes = await (await fetch('/scenes.json', { cache: 'no-store' })).json();
    const q = new URLSearchParams(location.search);
    setPalette(q.get('palette') || script.palette || 'red');
    initPaper();
    await loadTiming();
    setCaptionFont(script);
    if (script.caption_font) await Promise.allSettled([document.fonts.load(`700 80px '${script.caption_font}'`)]);
    buildCaptions(script);
    setHookCard(script);
    setTypeB(script);
    setGrowth(script);   // 2026-12-19: may lengthen the reel for the end tag, so before the shots are built
    const { shots, cues, chapters } = buildFromSpec(scenes, script);
    cues.push(...growthCues());
    if (cardsInfo()) for (let k = 0; k < 4; k++) cues.push({ t: cardsInfo().s + 0.2 + k * 0.22, type: 'rustle', gain: 0.4 });
    setChapters(scenes.chapter_tags ? chapters : []);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    shots.sort((a, b) => a.at - b.at);
    Object.assign(OP, {
      _shots: shots, script, draw,
      duration: () => T.dur,
      frame: (t, qq = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', qq); },
      shots: () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '', tr: s.transitionIn ? (s.transitionIn.dur ?? 0.7) : 0, props: s.props || [] })),
      captions: () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') })),
      cues: () => cues.slice().sort((a, b) => a.t - b.t),
      markProp, clearDrawnProps, getDrawnProps,
      minScaleDetected: () => OP._minScale, scaleLessThanOne: () => OP._scaleLessThanOneDetected,
      auditFrame: (t) => {
        clearDrawnProps(); draw(t);
        const data = cv.getContext('2d').getImageData(0, 0, W, H).data; let lum = 0;
        for (let k = 0; k < data.length; k += 4) lum += 0.299 * data[k] + 0.587 * data[k + 1] + 0.114 * data[k + 2];
        return { meanLum: +(lum / (data.length / 4)).toFixed(2), nonVoidFrac: 1, drawnProps: getDrawnProps() };
      },
      qa: (t) => {   // face coverage: render normally and with front occluders hidden, compare inside each face box
        const c2 = cv.getContext('2d');
        QA.faces = []; QA.symbols = []; QA.hideFront = false; draw(t);
        const symBoxes = QA.symbols; QA.symbols = null;
        const faces1 = QA.faces.slice();   // the faces of the normal render (the second render below adds its own copies)
        const boxes = QA.faces.map((f) => f.map((v, i) => Math.round(clamp(v, 0, i % 2 ? H - 1 : W - 1)))).filter((f) => f[2] - f[0] > 8 && f[3] - f[1] > 8);
        const grab = () => boxes.map(([x0, y0, x1, y1]) => c2.getImageData(x0, y0, x1 - x0, y1 - y0).data);
        const small = document.createElement('canvas'); small.width = 54; small.height = 96;
        const sc = small.getContext('2d'); sc.drawImage(cv, 0, 0, 54, 96); const s = sc.getImageData(0, 0, 54, 96).data;
        let lum = 0; for (let k = 0; k < s.length; k += 4) lum += (s[k] + s[k + 1] + s[k + 2]) / 3;
        const A = grab();
        QA.hideFront = true; draw(t);
        const B = grab();
        sc.drawImage(cv, 0, 0, 54, 96); const s2 = sc.getImageData(0, 0, 54, 96).data;   // whole frame without front leaves
        QA.hideFront = false;
        let fd = 0; for (let k = 0; k < s.length; k += 4) if (Math.abs(s[k] - s2[k]) + Math.abs(s[k + 1] - s2[k + 1]) + Math.abs(s[k + 2] - s2[k + 2]) > 60) fd++;
        const out = boxes.map((box, i) => {
          const a = A[i], b = B[i]; let n = 0, diff = 0;
          for (let k = 0; k < a.length; k += 16) { n++; if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 60) diff++; }
          return { box, covered: n ? +(diff / n).toFixed(3) : 0 };
        });
        // symbols: does one sit on a face, on another symbol, or on the caption band?
        const inter = (p, q) => Math.max(0, Math.min(p[2], q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[3], q[3]) - Math.max(p[1], q[1]));
        const area = (p) => (p[2] - p[0]) * (p[3] - p[1]);
        const sym = [];
        for (const s of symBoxes) {
          for (const f of boxes) { const k = inter(s.box, f) / area(f); if (k > 0.08) sym.push({ what: `${s.type} covers a face`, k: +k.toFixed(2) }); }
          const cap = inter(s.box, [90, 1400, 990, 1545]) / area(s.box); if (cap > 0.15) sym.push({ what: `${s.type} sits on the caption`, k: +cap.toFixed(2) });
          for (const o of symBoxes) if (o !== s && o.type <= s.type) { const k = inter(s.box, o.box) / Math.min(area(s.box), area(o.box)); if (k > 0.15) sym.push({ what: `${s.type} overlaps ${o.type}`, k: +k.toFixed(2) }); }
        }
        // ── 2026-11-26 fundamentals checks (research/motion-fundamentals/FUNDAMENTALS.md) ──
        // squint test: the frame's luminance spread at thumbnail size, caption band left out (a flat, one-value frame scores low)
        const L = []; for (let y = 0; y < 96; y++) { if (y >= 69 && y <= 81) continue; for (let x = 0; x < 54; x++) { const kk = (y * 54 + x) * 4; L.push(0.299 * s[kk] + 0.587 * s[kk + 1] + 0.114 * s[kk + 2]); } }
        L.sort((a, b) => a - b);
        // flat = share of the frame within ±14 of its median lightness. A frame that is mostly one value (wall, coat and board
        // all mid-blue) scores high: there is no figure against ground. Reported as squint = 100 - flat% (higher is better).
        const med = L[Math.floor(L.length / 2)], flat = L.filter((v) => Math.abs(v - med) <= 14).length / L.length;
        const squint = +(100 * (1 - flat)).toFixed(1);
        // framing: a face cut by the frame edge, or under the caption band
        const rawFaces = faces1.filter((f) => f[2] - f[0] > 8 && f[3] - f[1] > 8);
        const frameIssues = [], shAt = OP._shots.filter((q) => q.at <= t).pop(), capAt = (shAt && shAt.capY) ?? 1470;   // the real caption band of this shot
        for (const f of rawFaces) {
          const a0 = area(f), inside = Math.max(0, Math.min(f[2], W) - Math.max(f[0], 0)) * Math.max(0, Math.min(f[3], H) - Math.max(f[1], 0)), cut = 1 - inside / a0;
          if (cut > 0.15 && cut < 0.9) frameIssues.push({ what: 'a face is cut by the frame edge', k: +cut.toFixed(2) });
          const cap = inter(f, [90, capAt - 70, 990, capAt + 75]) / a0; if (cap > 0.1) frameIssues.push({ what: 'the caption sits on a face', k: +cap.toFixed(2) });
        }
        // text budget: caption + hook card + chapter note + every symbol that carries words
        const capOn = captionList().some((c) => t >= c.s && t < c.e) ? 1 : 0;
        const text = textItemsAt(t) - (capOn && growthHidesCaption(t) ? 1 : 0) + growthTextAt(t) + symBoxes.filter((q) => q.text).length;
        return { faces: out, lum: +(lum / (54 * 96)).toFixed(1), front: +(fd / (54 * 96)).toFixed(3), sym, squint, frameIssues, text };   // front = share of the whole frame hidden by front leaves
      },
      motion: (t1, t2) => {   // share of the picture (caption band excluded) that visibly changed between two moments: 0 = frozen
        const w = 135, h = 240, sm = document.createElement('canvas'); sm.width = w; sm.height = h; const g = sm.getContext('2d');
        draw(t1); g.drawImage(cv, 0, 0, w, h); const a = g.getImageData(0, 0, w, h).data;
        draw(t2); g.drawImage(cv, 0, 0, w, h); const b = g.getImageData(0, 0, w, h).data;
        let n = 0, c = 0; for (let y = 0; y < h; y++) { if (y > h * 0.64 && y < h * 0.8) continue; for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; n++; if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 36) c++; } }
        return +(c / n).toFixed(4);
      },
      frameDiff: (t1, t2) => {
        draw(t1); const a = cv.getContext('2d').getImageData(0, 0, W, H).data;
        draw(t2); const b = cv.getContext('2d').getImageData(0, 0, W, H).data;
        let s = 0, n = 0; for (let k = 0; k < a.length; k += 16) { s += Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]); n++; }
        return +(s / (n * 3)).toFixed(3);
      }
    });
    OP.ready = true;
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('/data/mix.wav'); let t0 = null; const btn = document.getElementById('play');
        btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const tt = t0 == null ? 0 : (now - t0) / 1000; draw(tt); if (t0 != null && tt > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error('Boot error:', e); }
})();
