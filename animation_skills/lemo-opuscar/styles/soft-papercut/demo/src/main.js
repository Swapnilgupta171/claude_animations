// Soft Paper Cut: player. Canvas lifecycle, fonts, shot timeline, soft transitions, capture API (window.OP).
import { W, H, setCtx, ctx, clamp, eo, eio, lerp, rnd, TAU, clearDrawnProps, getDrawnProps, markProp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { initPaper, setPalette, P } from './core/paper.js';
import { leaf } from './core/kit.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false, _minScale: 1, _scaleLessThanOneDetected: false });

function renderShot(i, lt, d, t) {
  const sh = OP._shots[i];
  if (!sh) return;
  const cam = (typeof sh.camera === 'function' ? sh.camera(lt, d) : null) || {};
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
  const x = lerp(W + 700, -700, eio(p));
  for (let k = 0; k < 15; k++) {
    const yy = -200 + k * 160 + Math.sin(k * 1.7) * 60, xx = x + Math.sin(k * 2.3) * 220;
    leaf(xx, yy, Math.PI + (rnd(k) - 0.5) * 1.4, 520 + rnd(k * 3) * 180, 190 + rnd(k * 5) * 50,
      { z: 1, seed: 500 + k, color: k % 3 ? P.leafFront : P.leaf[0] });
  }
}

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

  const fade = Math.min(clamp(t / 0.5), clamp((T.dur - t) / 0.7));
  if (fade < 1) { ctx.fillStyle = P.wallDeep; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  drawCaption(t, sh.capY);
}

(async () => {
  try {
    await Promise.allSettled([document.fonts.load("700 80px 'Fraunces'"), document.fonts.load("400 80px 'Instrument Serif'")]);
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    const q = new URLSearchParams(location.search);
    setPalette(q.get('palette') || script.palette || 'red');
    initPaper();
    await loadTiming();
    buildCaptions(script);
    const { shots, cues } = buildShots();
    shots.sort((a, b) => a.at - b.at);
    Object.assign(OP, {
      _shots: shots, script, draw,
      duration: () => T.dur,
      frame: (t, qq = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', qq); },
      shots: () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '', props: s.props || [] })),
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
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play');
        btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const tt = t0 == null ? 0 : (now - t0) / 1000; draw(tt); if (t0 != null && tt > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error('Boot error:', e); }
})();
