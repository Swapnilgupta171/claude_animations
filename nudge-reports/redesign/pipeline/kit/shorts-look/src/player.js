// Player: builds the timeline and the mix, then draws the frame for audio.currentTime on every animation frame.
// ?still = no sound (for the storyboard capture). Exposes audio, TOTAL, TL, SCRIPT, CHAPTERS, __seek, __ready, __drawAt for the review page.
var audio = new Audio(); audio.preload = 'auto';
const STILL = /[?&]still/.test(location.search);
(() => {
  const $ = id => document.getElementById(id), cv = $('c'), fmt = t => { t = Math.max(0, t); return Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0'); };
  let last = -1, force = true;
  function fit() { const wr = $('wrap').getBoundingClientRect(), h = Math.min(wr.height - 16, (wr.width - 16) * 16 / 9), w = h * 9 / 16; Object.assign($('frame').style, { width: w + 'px', height: h + 'px' }); }
  window.addEventListener('resize', () => { fit(); force = true; }); fit();
  window.__seek = t => { audio.currentTime = Math.max(0, Math.min(TOTAL - .02, t)); force = true; };
  window.__drawAt = t => { drawAt(t); return true; };
  function ui(T) {
    $('fill').style.width = (T / TOTAL * 100) + '%'; $('time').textContent = fmt(T) + ' / ' + fmt(TOTAL);
    const l = TL.lines.filter(q => T >= q.t0 - .05).pop(); $('cc').textContent = l && T < l.t0 + l.dur + .4 ? l.text : '';
    const s = shotAt(T); $('note').textContent = (s.i + 1) + '/' + SHOTS.length + '  ' + (s.note || '');
  }
  function loop() {
    const T = audio.currentTime;
    if (T !== last || force) { try { drawAt(T); } catch (e) { console.error(e); } ui(T); last = T; force = false; }
    requestAnimationFrame(loop);
  }
  function bar() {
    const b = $('bar'); for (const [t, n] of CHAPTERS) { const d = document.createElement('div'); d.className = 'sec'; d.style.left = (t / TOTAL * 100) + '%'; d.textContent = n; b.append(d); }
    for (const s of SHOTS) { const d = document.createElement('div'); d.className = 'tick'; d.style.left = (s.t0 / TOTAL * 100) + '%'; b.append(d); }
    const go = e => { const r = b.getBoundingClientRect(); __seek((e.clientX - r.left) / r.width * TOTAL); };
    let drag = false; b.addEventListener('pointerdown', e => { drag = true; b.setPointerCapture(e.pointerId); go(e); }); b.addEventListener('pointermove', e => drag && go(e)); b.addEventListener('pointerup', () => drag = false);
  }
  const pp = $('pp'); pp.onclick = () => { if (audio.paused) { if (audio.currentTime >= TOTAL - .05) audio.currentTime = 0; audio.play(); } else audio.pause(); };
  audio.addEventListener('play', () => pp.textContent = 'Pause'); audio.addEventListener('pause', () => { pp.textContent = 'Play'; force = true; }); audio.addEventListener('seeked', () => force = true);
  $('safe').onclick = () => { const on = $('zones').style.display !== 'block'; $('zones').style.display = on ? 'block' : 'none'; $('safe').setAttribute('aria-pressed', on); };
  document.addEventListener('keydown', e => {
    if (/^(INPUT|TEXTAREA|BUTTON)$/.test(e.target.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); pp.click(); }
    if (e.key === 'ArrowLeft') __seek(audio.currentTime - (e.shiftKey ? 1 / FPS : 1)); if (e.key === 'ArrowRight') __seek(audio.currentTime + (e.shiftKey ? 1 / FPS : 1));
  });
  (async () => {
    try {
      $('loading').textContent = 'loading fonts and drawings…';
      await loadFonts(); ctx = cv.getContext('2d'); await buildTimeline(); await loadGhosts(); if (SHORT.load) await SHORT.load();
      document.title = SHORT.title + ' · preview'; $('title').textContent = SHORT.title;
      bar(); drawAt(0); ui(0);
      if (!STILL) { const wav = await buildMix(p => $('loading').textContent = 'building the sound: ' + p + '…'); audio.src = URL.createObjectURL(wav); window.__wav = audio.src; await new Promise(r => audio.addEventListener('loadedmetadata', r, { once: true })); }
      $('loading').remove(); window.__ready = true; requestAnimationFrame(loop);
    } catch (e) { $('loading').textContent = 'error: ' + e.message; console.error(e); }
  })();
})();
