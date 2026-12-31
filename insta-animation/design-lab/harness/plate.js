// Design lab: boots ONE plate module on the 1080x1920 canvas, with the engine's paper material.
// URL: /harness/plate.html?plate=/d1-faces/plates/front_window.js[&capture=1][&t=2.5]
// A plate module exports:
//   export const meta = { title: 'Front window', palette: 'dusk', dur: 6, times: [1, 3.5], caption: 'OPTIONAL TEXT' }
//   export function draw(t, k) {}   // t = seconds; k = { P, W, H } helpers. Draw everything, wall included.
// Window API for the shooter: PL.ready, PL.meta, PL.frame(t, q) -> JPEG data URL, PL.png(t) -> PNG data URL.
import { setCtx, ctx, W, H, QA } from '/engine/core/lib.js';
import { initPaper, setPalette, P } from '/engine/core/paper.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const PL = (window.PL = { ready: false });
const qs = new URLSearchParams(location.search);

// a caption card in the reel's place (y ~1470), so plates can be judged with the text band in view
function caption(text) {
  if (!text) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = "700 62px 'Fraunces', serif"; const w = ctx.measureText(text).width + 70;
  ctx.translate(540, 1470); ctx.rotate(-0.012);
  ctx.shadowColor = 'rgba(30,10,14,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.fillStyle = P.card || '#F6D9C5'; ctx.fillRect(-w / 2, -52, w, 98);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = P.text || '#3a2020'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2); ctx.restore();
}

async function boot() {
  try {
    await document.fonts.load("700 70px 'Fraunces'"); await document.fonts.load("400 70px 'Instrument Serif'");
    initPaper();
    const mod = await import(qs.get('plate'));
    const meta = { dur: 6, palette: 'dusk', times: [2], ...(mod.meta || {}) };
    PL.meta = meta;
    const draw = (t) => {
      QA.faces = [];
      setPalette(meta.palette);
      if (mod.palette) setPalette(mod.palette(t));            // optional: a palette that turns over time
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
      ctx.fillStyle = P.wallDeep; ctx.fillRect(0, 0, W, H);
      ctx.save(); mod.draw(t, { P, W, H }); ctx.restore();
      if (!qs.has('nocap')) caption(typeof meta.caption === 'function' ? meta.caption(t) : meta.caption);
    };
    PL.draw = draw;
    PL.frame = (t, q = 0.9) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    PL.png = (t) => { draw(t); return cv.toDataURL('image/png'); };
    PL.ready = true;
    if (!qs.has('capture')) {   // live preview: loop the plate
      const t0 = performance.now(), T0 = +(qs.get('t') ?? -1);
      const loop = () => { const t = T0 >= 0 ? T0 : ((performance.now() - t0) / 1000) % meta.dur; draw(t); requestAnimationFrame(loop); };
      loop();
    }
  } catch (e) { PL.bootError = String(e && e.stack || e); console.error(e); }
}
boot();
