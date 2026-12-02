// Main Orchestrator: Canvas lifecycle, fonts, audio clock, camera drift & capture API
import { W, H, setCtx, ctx, clamp, eo, eio, clearDrawnProps, getDrawnProps, markProp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));

const OP = (window.OP = { ready: false, _minScale: 1.0, _scaleLessThanOneDetected: false });

function renderSingleShot(shIndex, sLt, sD, gT) {
  const shItem = OP._shots[shIndex];
  if (!shItem) return;

  let cx = 540, cy = 960, zoom = 1, rot = 0;
  if (typeof shItem.camera === 'function') {
    const cam = shItem.camera(sLt, sD) || {};
    cx = cam.x ?? 540;
    cy = cam.y ?? 960;
    if (cam.zoom != null && cam.zoom < 1.0 - 1e-4) {
      OP._scaleLessThanOneDetected = true;
      OP._minScale = Math.min(OP._minScale, cam.zoom);
    }
    zoom = Math.max(1, cam.zoom ?? 1);
    rot = cam.rot ?? 0;
  } else {
    if (shItem.cam) [cx, cy] = shItem.cam;
    rot = shItem.rot ?? 0;
    if (shItem.zoom) {
      const legacyScale = 1 + shItem.zoom * eio(clamp(sD > 0 ? sLt / sD : 0));
      if (legacyScale < 1.0 - 1e-4) {
        OP._scaleLessThanOneDetected = true;
        OP._minScale = Math.min(OP._minScale, legacyScale);
      }
      zoom = Math.max(1, legacyScale);
    }
  }

  let scale = Math.max(1, zoom);
  if (shItem.punch) {
    const punch = 1 + 0.04 * (1 - eo(clamp(sLt / 0.18)));
    scale *= punch;
  }

  let hx = 0, hy = 0;
  if (shItem.handheld) {
    hx = Math.sin(gT * 1.37) * 3.2 + Math.sin(gT * 2.71) * 1.8;
    hy = Math.cos(gT * 1.09) * 2.5 + Math.cos(gT * 3.13) * 1.4;
  }

  // Strictly clamp scale >= 1 so no void border is ever exposed
  scale = Math.max(1, scale);

  ctx.save();
  ctx.translate(cx + hx, cy + hy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.translate(-(cx + hx), -(cy + hy));

  shItem.draw(sLt, sD, gT);

  ctx.restore();
}

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.letterSpacing = '0px';

  // Base: deep indigo void Ã¢â‚¬â€ paper-lantern shadow-box background
  ctx.fillStyle = '#04070f';
  ctx.fillRect(0, 0, W, H);

  const S = OP._shots;
  let i = S.length - 1;
  while (i > 0 && S[i].at > t) i--;

  const sh = S[i];
  const end = i < S.length - 1 ? S[i + 1].at : T.dur;
  const d = end - sh.at;
  const lt = t - sh.at;

  const trans = (i > 0 && sh.transitionIn) ? sh.transitionIn : null;
  const transDur = trans ? (trans.dur ?? (trans.type === 'dip' ? 0.2 : 0.45)) : 0;

  if (trans && lt < transDur) {
    const p = clamp(lt / transDur);
    const prevIdx = i - 1;
    const prevSh = S[prevIdx];
    const prevEnd = sh.at;
    const prevStart = prevSh.at;
    const prevD = prevEnd - prevStart;
    const prevLt = prevD; // clamped past its end

    if (trans.type === 'iris') {
      // 1. Draw previous shot
      renderSingleShot(prevIdx, prevLt, prevD, t);

      // 2. Clip growing circle and draw new shot
      const cx = trans.cx ?? 540;
      const cy = trans.cy ?? 960;
      const maxR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
      const r = eio(p) * maxR;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      renderSingleShot(i, lt, d, t);

      // Glowing paper cut edge along iris circle
      ctx.strokeStyle = 'rgba(255, 184, 98, 0.85)';
      ctx.lineWidth = 4;
      ctx.shadowColor = 'rgba(255, 184, 98, 0.6)';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();
    } else if (trans.type === 'curtain') {
      // 1. Draw previous shot
      renderSingleShot(prevIdx, prevLt, prevD, t);

      // 2. Cardstock sheet sweeps from right to left revealing new shot
      const sweepX = W * (1 - eio(p));

      ctx.save();
      ctx.beginPath();
      ctx.rect(sweepX, 0, W - sweepX + 4, H);
      ctx.clip();
      renderSingleShot(i, lt, d, t);
      ctx.restore();

      // Cardstock leading edge with drop shadow and amber rim
      ctx.save();
      ctx.shadowColor = 'rgba(2, 4, 10, 0.85)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetX = -8;
      ctx.strokeStyle = 'rgba(255, 184, 98, 0.9)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(sweepX, 0);
      ctx.lineTo(sweepX, H);
      ctx.stroke();
      ctx.restore();
    } else if (trans.type === 'dip') {
      // Short dip to void
      if (p < 0.5) {
        renderSingleShot(prevIdx, prevLt, prevD, t);
        ctx.fillStyle = '#04070f';
        ctx.globalAlpha = p * 2;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      } else {
        renderSingleShot(i, lt, d, t);
        ctx.fillStyle = '#04070f';
        ctx.globalAlpha = (1 - p) * 2;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }
    } else {
      renderSingleShot(i, lt, d, t);
    }
  } else {
    // Default boundary = hard cut
    renderSingleShot(i, lt, d, t);
  }

  ctx.globalAlpha = 1;
  if (OP._overlay) OP._overlay(t);   // frame + grain drawn outside the camera

  // Gentle fade in on open and fade out at end (deeper, warmer for paper-lantern)
  const fadeIn = clamp(t / 0.40);
  const fadeOut = clamp((T.dur - t) / 0.55);
  const fade = Math.min(fadeIn, fadeOut);
  if (fade < 1) {
    ctx.fillStyle = '#04070f';
    ctx.globalAlpha = 1 - fade;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  // Draw responsive glowing cut-paper captions with optional shot capY override
  drawCaption(t, sh.capY);
}

(async () => {
  try {
    // Load typography
    await Promise.allSettled([
      document.fonts.load("700 80px 'Fraunces'"),
      document.fonts.load("700 80px 'Caladea'"),
      document.fonts.load("900 80px 'Inter'"),
      document.fonts.load("400 80px 'Instrument Serif'")
    ]);

    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);

    const { shots, cues, overlay } = buildShots();
    OP._overlay = overlay || null;
    shots.sort((a, b) => a.at - b.at);

    OP._shots = shots;
    OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => {
      draw(t);
      return cv.toDataURL('image/jpeg', q);
    };
    OP.shots = () =>
      shots.map((s, i) => ({
        id: s.id,
        at: +s.at.toFixed(3),
        end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3),
        note: s.note || '',
        props: s.props || []
      }));
    OP.captions = () =>
      captionList().map((c) => ({
        s: +c.s.toFixed(3),
        e: +c.e.toFixed(3),
        text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ')
      }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);

    OP.markProp = markProp;
    OP.clearDrawnProps = clearDrawnProps;
    OP.getDrawnProps = getDrawnProps;
    OP.minScaleDetected = () => OP._minScale ?? 1.0;
    OP.scaleLessThanOne = () => OP._scaleLessThanOneDetected;

    OP.auditFrame = (t) => {
      clearDrawnProps();
      draw(t);
      const imgData = cv.getContext('2d').getImageData(0, 0, W, H);
      const data = imgData.data;
      let totalLum = 0;
      let nonVoidCount = 0;
      const len = data.length;
      const totalPixels = len / 4;
      for (let i = 0; i < len; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        totalLum += lum;
        if (r > 16 || g > 20 || b > 28) {
          nonVoidCount++;
        }
      }
      return {
        meanLum: +(totalLum / totalPixels).toFixed(2),
        nonVoidFrac: +(nonVoidCount / totalPixels).toFixed(4),
        drawnProps: getDrawnProps()
      };
    };

    OP.frameDiff = (t1, t2) => {
      draw(t1);
      const d1 = cv.getContext('2d').getImageData(0, 0, W, H).data;
      draw(t2);
      const d2 = cv.getContext('2d').getImageData(0, 0, W, H).data;
      let diffSum = 0;
      const step = 16;
      let count = 0;
      for (let i = 0; i < d1.length; i += step) {
        diffSum += Math.abs(d1[i] - d2[i]) + Math.abs(d1[i + 1] - d2[i + 1]) + Math.abs(d1[i + 2] - d2[i + 2]);
        count++;
      }
      return +(diffSum / (count * 3)).toFixed(3);
    };

    OP.ready = true;

    // Preview mode: Realtime playback with audio
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) {
        draw(+q.get('t'));
      } else {
        const audio = new Audio('data/mix.wav');
        let t0 = null;
        const btn = document.getElementById('play');
        btn.hidden = false;
        btn.onclick = () => {
          btn.hidden = true;
          t0 = performance.now();
          audio.currentTime = 0;
          audio.play().catch(() => {});
        };
        const loop = (now) => {
          const t = t0 == null ? 0 : (now - t0) / 1000;
          draw(t0 == null ? 0 : t);
          if (t0 != null && t > T.dur) {
            t0 = null;
            btn.hidden = false;
          }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) {
    OP.bootError = String((e && e.stack) || e);
    console.error('Boot error:', e);
  }
})();

