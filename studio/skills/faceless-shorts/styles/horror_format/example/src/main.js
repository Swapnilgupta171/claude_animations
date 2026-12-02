// Horror Format Boot & Render Pipeline
// Renders deterministic film state Frame(t) = f(t) at 30 fps.
// Integrates CCTV overlay, camera drift, Subject 7 kinematics, and audio-synced captions.
import { W, H, setCtx, ctx, clamp, eo, eio, C } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { cctvOverlay } from './core/kit.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.letterSpacing = '0px';

  // Clear background to ink black
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, W, H);

  const S = OP._shots;
  let i = S.length - 1;
  while (i > 0 && S[i].at > t) i--;
  const sh = S[i];
  const end = i < S.length - 1 ? S[i + 1].at : T.dur;
  const d = end - sh.at;
  const lt = t - sh.at;

  // Security CCTV Camera Kinematics:
  // Micro-jitter + slow ominous push (Rule: No whip pans or snap zooms)
  const punch = 1 + 0.04 * (1 - eo(clamp(lt / 0.25)));
  const drift = 1 + (sh.zoom ?? 0.05) * eio(clamp(lt / d));
  const [cx, cy] = sh.cam || [540, 900];

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(punch * drift, punch * drift);
  ctx.translate(-cx, -cy);

  // Render shot scene
  sh.draw(lt, d, t);

  ctx.restore();
  ctx.globalAlpha = 1;

  // Render Persistent Security CCTV HUD (Timestamps, brackets, REC, scanlines)
  cctvOverlay(t, { glitch: sh.glitch ? sh.glitch(lt, d) : 0 });

  // Render Subtitles (Lower-third Ink Box)
  drawCaption(t);

  // Black fade in / out
  const fade = Math.min(clamp(t / 0.25), clamp((T.dur - t) / 0.35));
  if (fade < 1) {
    ctx.fillStyle = C.ink;
    ctx.globalAlpha = 1 - fade;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
}

(async () => {
  try {
    await document.fonts.load('900 100px Inter');
    await document.fonts.load('800 100px Inter');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);
    const { shots, cues } = buildShots();
    shots.sort((a, b) => a.at - b.at);

    OP._shots = shots;
    OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => {
      draw(t);
      return cv.toDataURL('image/jpeg', q);
    };
    OP.shots = () => shots.map((s, i) => ({
      id: s.id,
      at: +s.at.toFixed(3),
      end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3),
      note: s.note || ''
    }));
    OP.captions = () => captionList().map((c) => ({
      s: +c.s.toFixed(3),
      e: +c.e.toFixed(3),
      text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ')
    }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;

    // Interactive browser preview mode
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
    console.error(e);
  }
})();

