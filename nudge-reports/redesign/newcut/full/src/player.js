// ============ player: render loop, seeking, boot, review-page hooks ============
const NOTES = SC.map(s => [s.t0, s.note]);
const audio = new Audio();
let CC = true;
window.CHAPTERS = CHAP.slice().sort((a, b) => a[0] - b[0]).map(([t, n]) => [Math.max(0, +t.toFixed(2)), n]);
function worldFx(t) {
  let wx = 0, wb = 0;
  for (const [T, dir] of CUES.whip) {
    const d = t - T; if (d <= -.13 || d >= .16) continue;
    if (d < 0) { const p = E.in((d + .13) / .13); wx = -dir * 760 * p; wb = p; } else { const p = 1 - E.out(d / .16); wx = dir * 760 * p; wb = p; }
  }
  WORLD.style.transform = wx ? `translateX(${wx}px)` : '';
  if (wb > .03) { MBB.setAttribute('stdDeviation', `${(70 * wb).toFixed(1)} 0`); WORLD.style.filter = 'url(#mb)'; } else WORLD.style.filter = '';
  let fo = 0; for (const T of CUES.flash) { const d = t - T; if (d >= -.02 && d < .2) fo = Math.max(fo, .9 * (1 - clamp(d / .2))); }
  FLASH.style.opacity = fo;
}
let LASTCC = '';
function render(t, scrub = false) {
  for (const k in VUSE) delete VUSE[k];
  DRAWS.length = 0;
  for (const s of SC) { const on = t >= s.t0 && t < s.t1; s.el.style.display = on ? 'block' : 'none'; if (on) { try { s.update(t, s.ctx, s); } catch (e) { console.error('scene', s.t0.toFixed(2), e); } camApply(s, t); } }
  worldFx(t);
  syncVids(scrub); flushDraws();
  document.getElementById('fill').style.width = (100 * t / TOTAL) + '%';
  const m = Math.floor(t / 60), sec = (t % 60).toFixed(1).padStart(4, '0');
  document.getElementById('time').textContent = `${m}:${sec} / ${Math.floor(TOTAL / 60)}:${String(Math.round(TOTAL % 60)).padStart(2, '0')}`;
  let note = ''; NOTES.forEach(([t0, n]) => { if (t >= t0) note = n; }); const ne = document.getElementById('note'); if (ne._n !== note) { ne.textContent = note; ne.title = note; ne._n = note; }
  let cc = ''; TL.lines.forEach(l => { if (t >= l.t0 - .1 && t < l.t0 + l.dur + .3) cc = SCRIPT[l.id] || ''; });
  cc = CC ? cc : ''; if (cc !== LASTCC) { document.getElementById('cc').textContent = cc; LASTCC = cc; }
  const gr = document.getElementById('grain'); gr.style.backgroundPosition = `${(t * 997) % 300}px ${(t * 571) % 300}px`;
}
function fit() {
  const w = document.getElementById('wrap'), W0 = w.clientWidth - 20, H0 = w.clientHeight - 20, s = Math.min(W0 / 1920, H0 / 1080);
  const f = document.getElementById('frame'); f.style.width = 1920 * s + 'px'; f.style.height = 1080 * s + 'px'; STAGE.style.transform = `scale(${s})`;
}
const wait = (p, ms) => Promise.race([p, new Promise(res => setTimeout(res, ms))]);
async function boot() {
  const ld = document.getElementById('loading');
  // pictures
  const imgs = [...document.querySelectorAll('img[data-k]')];
  let n = 0; await wait(Promise.all(imgs.map(i => new Promise(res => { i.onload = i.onerror = () => { n++; ld.textContent = `loading pictures ${n}/${imgs.length}`; res(); }; i.src = IMG(i.dataset.k); }))), 30000);
  // ghost sprites
  const gk = []; for (const st in GM) for (const m of ['closed', 'mbp', 'small', 'wide', 'O', 'teeth', 'fv', 'blink']) gk.push(GURL(st, m));
  await wait(Promise.all(gk.map(u => new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = u; }))), 20000);
  // clips
  ld.textContent = 'loading clips…';
  await wait(Promise.all(Object.keys(VLEN).map(k => new Promise(res => { const v = document.createElement('video'); v.src = 'assets/vid/' + k + '.mp4'; v.muted = true; v.playsInline = true; v.preload = 'auto';
    Object.assign(v.style, { width: '100%', height: '100%', objectFit: 'cover', left: 0, top: 0 }); VID[k] = v; HOLD.appendChild(v); v.onloadeddata = v.onerror = res; v.load(); }))), 30000);
  audio.src = 'assets/mix.mp3'; audio.preload = 'auto';
  ld.remove();
  fit(); window.addEventListener('resize', fit);
  const bar = document.getElementById('bar');
  window.CHAPTERS.forEach(([t, nm]) => mk('div', bar, { left: (100 * t / TOTAL) + '%' }, 'sec', nm));
  const seekTo = e => { const b = bar.getBoundingClientRect(); audio.currentTime = clamp((e.clientX - b.left) / b.width) * TOTAL; render(audio.currentTime, true); };
  bar.onmousedown = e => { seekTo(e); const mv = ev => seekTo(ev); window.addEventListener('mousemove', mv); window.addEventListener('mouseup', () => window.removeEventListener('mousemove', mv), { once: true }); };
  const pp = document.getElementById('pp');
  const toggle = () => { if (audio.paused) { if (audio.currentTime >= TOTAL - .05) audio.currentTime = 0; audio.play(); } else audio.pause(); };
  pp.onclick = toggle; document.getElementById('frame').onclick = toggle;
  document.getElementById('ccb').onclick = e => { CC = !CC; e.target.textContent = 'Lines: ' + (CC ? 'on' : 'off'); render(audio.currentTime, true); };
  window.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); toggle(); } if (e.code === 'ArrowRight') audio.currentTime += 5; if (e.code === 'ArrowLeft') audio.currentTime -= 5; });
  audio.onplay = () => { PLAYING = true; pp.textContent = '❚❚ Pause'; }; audio.onpause = () => { PLAYING = false; pp.textContent = '▶ Play'; render(audio.currentTime, true); };
  audio.onseeked = () => { if (audio.paused) render(audio.currentTime, true); };
  const loop = () => { if (!audio.paused) render(audio.currentTime); requestAnimationFrame(loop); }; loop();
  render(0, true);
  window.__ready = true;
}
// still at time t (storyboard capture and the review page): render, wait for the clips to land, render again
window.__seek = async t => {
  audio.pause(); PLAYING = false; audio.currentTime = t; render(t, true);
  await wait(Promise.all(Object.values(VID).map(v => v.seeking ? new Promise(res => v.addEventListener('seeked', res, { once: true })) : 0)), 3000);
  render(t, true);
  await wait(new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res))), 150);   // rAF stalls in a hidden tab
};
window.__cues = () => ({ whip: CUES.whip, flash: CUES.flash, punch: CUES.punch, sfx: CUES.sfx, music: CUES.music, TOTAL, chapters: window.CHAPTERS,
  scenes: SC.map(s => [+s.t0.toFixed(2), +s.t1.toFixed(2), s.note]) });
boot();
