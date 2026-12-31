// ============ player: boot, render loop, seeking, review-page hooks ============
const audio = new Audio();
let CC = true;
const CAN = document.getElementById('c');
ctx = CAN.getContext('2d');
buildShots();
capSetup((id, t) => { const s = SHOTS.find(s => t >= s.t0 - .01 && t < s.t1) || SHOTS[SHOTS.length - 1]; return s.cap; });
window.CHAPTERS = CHAP.slice().sort((a, b) => a[0] - b[0]).map(([t, n]) => [Math.max(0, +t.toFixed(2)), n]);
function render(t, scrub = false) {
  T = t; SCRUB = scrub; for (const k in WANT) delete WANT[k];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; fillBg(C.ink);
  const s = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  try { s.draw(); } catch (e) { console.error('shot', s.id, e); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); captions();
  let fo = 0; for (const f of CUES.flash) { const d = t - f; if (d >= -.01 && d < .16) fo = Math.max(fo, .75 * (1 - d / .16)); }
  if (fo) { ctx.fillStyle = `rgba(255,255,255,${fo})`; ctx.fillRect(0, 0, W, H); }
  finish();
  syncVids();
  document.getElementById('fill').style.width = (100 * t / TOTAL) + '%';
  document.getElementById('time').textContent = `${t.toFixed(1)} / ${TOTAL.toFixed(1)} s`;
  const ne = document.getElementById('note'); if (ne._n !== s.note) { ne.textContent = s.note; ne._n = s.note; }
  let cc = ''; TL.lines.forEach(l => { if (t >= l.t0 - .1 && t < l.t0 + l.dur + .3) cc = l.text; });
  if (CLIP && t >= CLIP.t0 && t < CLIP.t1) cc = '(the women, in their own voices) “Humidity has declared war on my hair”';
  cc = CC ? cc : ''; const ce = document.getElementById('cc'); if (ce._c !== cc) { ce.textContent = cc; ce._c = cc; }
}
function fit() {
  const w = document.getElementById('wrap'), s = Math.min((w.clientWidth - 16) / 1080, (w.clientHeight - 16) / 1920);
  const f = document.getElementById('frame'); f.style.width = 1080 * s + 'px'; f.style.height = 1920 * s + 'px';
}
const wait = (p, ms) => Promise.race([p, new Promise(res => setTimeout(res, ms))]);
async function boot() {
  const ld = document.getElementById('loading');
  for (const f of ['900 40px Sign', '900 40px Cap', '800 40px Body']) await document.fonts.load(f);
  const list = [];
  for (const k of ['w1', 'w2', 'w3', 'w4']) list.push([k, 'assets/img/' + k + '.jpg']);
  if (window.HAS_PAGE) list.push(['page_muse', 'assets/img/page_muse.jpg']);   // optional: a real capture of the page, once the owner approves one
  for (const st in GM) if (st !== '_props') for (const m of ['closed', 'mbp', 'small', 'wide', 'O', 'teeth', 'fv', 'blink']) list.push(['g_' + st + '_' + m, `assets/ghost/${st}_${m}.webp`]);
  for (const p in GM._props) list.push(['x_' + p, `assets/ghost/x_${p}.png`]);
  let n = 0;
  await wait(Promise.all(list.map(([k, u]) => new Promise(res => { const i = new Image(); i.onload = () => { IM[k] = i; n++; ld.textContent = `loading ${n}/${list.length}`; res(); }; i.onerror = () => res(); i.src = u; }))), 30000);
  ld.textContent = 'loading the reel…';
  await wait(Promise.all([0, 1, 2, 3, 4].map(i => new Promise(res => { const v = document.createElement('video'); v.src = 'assets/vid/reel.mp4'; v.muted = true; v.playsInline = true; v.preload = 'auto'; VIDS[i] = v; v.onloadeddata = v.onerror = res; v.load(); }))), 30000);
  audio.src = 'assets/mix.mp3'; audio.preload = 'auto';
  ld.remove(); fit(); window.addEventListener('resize', fit);
  const bar = document.getElementById('bar');
  window.CHAPTERS.forEach(([t, nm]) => { const d = document.createElement('div'); d.className = 'sec'; d.style.left = (100 * t / TOTAL) + '%'; d.textContent = nm; bar.appendChild(d); });
  const seekTo = e => { const b = bar.getBoundingClientRect(); audio.currentTime = clamp((e.clientX - b.left) / b.width) * TOTAL; render(audio.currentTime, true); };
  bar.onmousedown = e => { seekTo(e); const mv = ev => seekTo(ev); window.addEventListener('mousemove', mv); window.addEventListener('mouseup', () => window.removeEventListener('mousemove', mv), { once: true }); };
  const pp = document.getElementById('pp');
  const toggle = () => { if (audio.paused) { if (audio.currentTime >= TOTAL - .05) audio.currentTime = 0; audio.play(); } else audio.pause(); };
  pp.onclick = toggle; document.getElementById('frame').onclick = toggle;
  document.getElementById('ccb').onclick = e => { CC = !CC; e.target.textContent = 'Lines: ' + (CC ? 'on' : 'off'); render(audio.currentTime, true); };
  window.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); toggle(); } if (e.code === 'ArrowRight') audio.currentTime += 2; if (e.code === 'ArrowLeft') audio.currentTime -= 2; });
  audio.onplay = () => { PLAYING = true; pp.textContent = '❚❚ Pause'; }; audio.onpause = () => { PLAYING = false; pp.textContent = '▶ Play'; render(audio.currentTime, true); };
  audio.onseeked = () => { if (audio.paused) render(audio.currentTime, true); };
  audio.onended = () => { PLAYING = false; pp.textContent = '▶ Play'; };
  const loop = () => { if (!audio.paused) render(Math.min(audio.currentTime, TOTAL - .001)); requestAnimationFrame(loop); }; loop();
  render(0, true); setTimeout(() => render(audio.currentTime, true), 400);
  window.__ready = true;
}
// still at time t (storyboard and the review page): render, wait for the video slots to land, render again
window.__seek = async t => {
  audio.pause(); PLAYING = false; audio.currentTime = t; render(t, true);
  await wait(Promise.all(VIDS.map(v => v.seeking ? new Promise(res => v.addEventListener('seeked', res, { once: true })) : 0)), 3000);
  await new Promise(res => setTimeout(res, 60));
  render(t, true);
};
window.__cues = () => ({ sfx: CUES.sfx, music: CUES.music, flash: CUES.flash, TOTAL, chapters: window.CHAPTERS, clip: CLIP,
  scenes: SHOTS.map(s => [+s.t0.toFixed(2), +s.t1.toFixed(2), s.id, s.note]) });
boot();
