// Preview Desk. One clock (the media element) drives the picture, the layers and the sound.
import { Sound } from './sound.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  for (const [k, v] of Object.entries(props.data || {})) n.dataset[k] = v;
  if (props.pressed != null) n.setAttribute('aria-pressed', props.pressed);
  n.append(...kids.filter((k) => k != null));
  return n;
};
const fill = (box, ...kids) => box.replaceChildren(...kids.filter((k) => k != null && k !== ''));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const fmt = (t, d = 2) => { t = Math.max(0, t || 0) + 1e-6; const m = Math.floor(t / 60); return `${m}:${(Math.floor((t - m * 60) * 10 ** d) / 10 ** d).toFixed(d).padStart(d ? 3 + d : 2, '0')}`; };
const FPS = 30;
const CH = { fs: 'Felt Sense', nw: 'Next Word', nr: 'Nudge Reports' };
const STATUS = { open: 'Not sent yet', sent: 'Sent to Claude', fixed: 'Fixed, please check', approved: 'Approved' };
const KINDS = {   // what can be asked of each layer
  scene: ['Change picture', 'Change motion', 'Change colour', 'Too long', 'Too short', 'Remove'],
  camera: ['Change motion', 'Slower', 'Keep still'], transition: ['Change', 'Hard cut instead'],
  hook: ['Change words', 'Move', 'Resize', 'Stay longer', 'Remove'], caption: ['Change words', 'Move', 'Resize', 'Wrong moment', 'Remove'],
  text: ['Change words', 'Move', 'Resize', 'Wrong moment', 'Remove'], credit: ['Change words', 'Wrong moment'],
  nudge: ['Change pose', 'Change face', 'Wrong moment'], moves: ['Move', 'Wrong moment'],
  voice: ['Change words', 'Say it differently', 'Slower', 'Faster', 'Longer pause', 'Remove'],
  music: ['Quieter', 'Louder', 'Different music', 'Stop here'], sfx: ['Quieter', 'Louder', 'Different sound', 'Wrong moment', 'Remove'],
  picture: ['Change', 'Move', 'Resize', 'Wrong moment', 'Remove'], none: ['Change', 'Add something', 'Too long', 'Too short', 'Remove'],
};

const S = { lib: [], filter: 'all', p: null, notes: [], view: 'video', video: null, before: false, sel: null, range: null, loop: false, draw: false, mark: null, edit: null, off: {}, live: null, pps: 10, noteFilter: 'todo', stems: null };
const V = $('video'), IF = $('live'), INK = $('ink');
const sound = new Sound(V, () => renderHearing());
let dur = 0;

async function api(path, body, raw) {
  const r = await fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'X-Desk': '1', 'Content-Type': raw ? 'image/jpeg' : 'application/json' }, body: raw ? body : JSON.stringify(body) });
  const j = await r.json().catch(() => ({ error: `The desk answered with an error (${r.status}).` }));
  if (!r.ok) throw new Error(j.error || 'Something went wrong.');
  return j;
}
const k = () => encodeURIComponent(S.p.key);
let toastT;
function toast(msg) { $('toast').textContent = msg; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 3200); }
const guard = (fn) => async (...a) => { try { return await fn(...a); } catch (e) { toast(e instanceof TypeError ? 'The desk is not answering. Is its window still open?' : e.message); console.error(e); } };

// ------------------------------------------------------------------ library
async function loadLibrary() { S.lib = await api('/api/library'); renderLibrary(); }
function renderLibrary() {
  const n = (c) => S.lib.filter((p) => c === 'all' || (c === 'changes' ? waiting(p) : p.channel === c)).length;
  const names = { all: 'All', ...CH, changes: 'With changes' };
  $('filters').replaceChildren(...Object.entries(names).filter(([c]) => n(c)).map(([c, name]) => el('button', { className: 'chip', textContent: name, pressed: S.filter === c, onclick: () => { S.filter = c; renderLibrary(); } })));
  const q = $('search').value.trim().toLowerCase();
  const list = S.lib.filter((p) => (S.filter === 'all' || (S.filter === 'changes' ? waiting(p) : p.channel === S.filter)) && (!q || `${p.title} ${p.name}`.toLowerCase().includes(q)));
  $('libList').replaceChildren(...list.map((p) => {
    const c = p.notes || {}, badge = c.fixed ? ['fixed', c.fixed, 'fixed, ready to check'] : c.open ? ['open', c.open, 'not sent yet'] : c.sent ? ['sent', c.sent, 'sent'] : null;
    const when = new Date(p.mtime * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const b = el('button', { className: 'vid', onclick: guard(() => open(p.key)) },
      p.video_count ? el('img', { src: `/poster?key=${encodeURIComponent(p.key)}`, loading: 'lazy', alt: '', onerror: (e) => e.target.replaceWith(el('span', { className: 'noimg' })) }) : el('span', { className: 'noimg' }),
      el('span', {}, el('b', { textContent: p.title }), el('small', { textContent: `${CH[p.channel]}, ${when}${p.video_count ? '' : ', ' + p.stage}` })),
      badge && el('span', { className: `badge ${badge[0]}`, textContent: badge[1], title: `${badge[1]} ${badge[2]}` }));
    if (S.p && S.p.key === p.key) b.setAttribute('aria-current', 'true');
    return b;
  }));
  if (!list.length) $('libList').append(el('p', { className: 'meta', textContent: 'No video matches.' }));
}
const newer = (p) => p.before && p.videos.length && p.before.url.split('?v=')[1] !== p.videos[0].url.split('?v=')[1];   // a new render exists since the changes were sent
const waiting = (p) => p.notes && (p.notes.open || p.notes.sent || p.notes.fixed);

// ------------------------------------------------------------------ open a video
let opening = 0;
async function open(key, at = 0) {
  const turn = ++opening;
  const p = await api(`/api/project?key=${encodeURIComponent(key)}`);
  if (turn !== opening) return;
  V.pause(); sound.reset(); closeComposer(true);
  Object.assign(S, { p, notes: p.notes.notes, view: 'video', before: false, sel: null, range: null, loop: false, off: {}, live: null, stems: null });
  dur = p.duration || 0;
  IF.src = 'about:blank'; IF.hidden = true;
  document.title = `${p.title} · Preview Desk`;
  $('title').textContent = p.title; $('sub').textContent = `${CH[p.channel]}, ${p.stage}`;
  $('empty').hidden = true; $('frame').hidden = false; $('app').classList.remove('idle');
  $('version').replaceChildren(...p.videos.map((v) => el('option', { value: v.id, textContent: v.label })));
  $('versionWrap').hidden = p.videos.length < 2;
  $('beforeBtn').hidden = !newer(p);
  $('viewSeg').hidden = !p.live;
  S.video = p.videos[0] || null;
  setSource(at);
  if (!S.video && p.live) setView('live'); else setView('video');
  renderTimeline(); renderNotes(); renderSelected(); renderLibrary(); renderRange(); fit(); tick(true);
  history.replaceState(null, '', '#' + encodeURIComponent(key));
  loadStems(turn);
}
function setSource(at = V.currentTime) {
  const v = S.before ? S.p.before : S.video, url = v ? v.url : S.p.mix_url || S.p.voice_url;
  const playing = !V.paused;
  V.removeAttribute('poster');
  if (url) V.src = url; else V.removeAttribute('src');
  sound.setFile(v ? v.sound : !!url);
  V.playbackRate = +$('speed').value;
  V.addEventListener('loadedmetadata', () => { V.currentTime = Math.min(at, V.duration || at); V.playbackRate = +$('speed').value; if (Math.abs((V.duration || 0) - dur) > 0.05 && V.duration) { dur = v ? V.duration : Math.max(dur, V.duration); renderTimeline(); } if (playing) play(); fit(); tick(true); }, { once: true });
  $('beforeBtn').textContent = S.before ? 'Show after' : 'Show before';
  $('beforeBtn').setAttribute('aria-pressed', S.before);
  stageNote();
}
V.addEventListener('error', () => { if (V.getAttribute('src')) stageNote('This file could not be played. It may still be rendering.', true); });

async function loadStems(turn, start = false) {
  const p = S.p;
  if (!p.stems) {   // no separate layers for this engine: the clean voice recording can still be soloed
    if (p.voice_url && dur <= 180) { S.stems = { state: 'voice', files: { voice: p.voice_url }, peaks: {} }; await sound.load(S.stems.files, dur, S.stems.peaks); if (turn === opening) renderTimeline(); }
    return;
  }
  let st = p.stems_state;
  if (st.state === 'missing' && (start || dur <= 120)) st = await api(`/api/stems?key=${k()}`, {});
  while (st.state === 'working' && turn === opening) {
    S.stems = st; renderHearing();
    await new Promise((r) => setTimeout(r, 1200));
    if (turn !== opening) return;
    st = await api(`/api/stems?key=${k()}`);
    if (st.state === 'missing') st = await api(`/api/stems?key=${k()}`, {});
  }
  if (turn !== opening) return;
  S.stems = st;
  if (st.state === 'ready') await sound.load(st.files, dur, st.peaks);
  if (turn !== opening) return;
  renderTimeline(); renderHearing();
}
const safeStems = guard(loadStems);

// ------------------------------------------------------------------ picture: finished file or live layers
function setView(view) {
  S.view = view;
  for (const b of $('viewSeg').children) b.setAttribute('aria-pressed', b.dataset.view === view);
  V.style.visibility = view === 'live' ? 'hidden' : 'visible';
  IF.hidden = view !== 'live';
  if (view === 'live' && !S.live) startLive();
  stageNote(); renderHeads(); tick(true);
}
async function startLive() {
  const p = S.p;
  IF.src = p.live.url;
  S.live = { ready: false, layers: [] };
  stageNote('Drawing the layers…');
  const t0 = Date.now();
  while (S.p === p && S.live && !S.live.ready) {
    const D = IF.contentWindow && IF.contentWindow.DESK;
    if (D && D.ready()) { S.live = { ready: true, layers: D.layers, D }; Object.assign(D.off, S.off); break; }
    const boot = IF.contentWindow && IF.contentWindow.OP && IF.contentWindow.OP.bootError;
    if (boot || Date.now() - t0 > 45000) { S.live = null; setView('video'); stageNote('The live layers could not be drawn for this video. ' + (boot ? String(boot).split('\n')[0] : ''), true); return; }
    await new Promise((r) => setTimeout(r, 150));
  }
  if (S.p !== p) return;
  stageNote(); renderHeads(); drawLive(true);
  setTimeout(() => drawLive(true), 400);   // pictures that were still loading on the first draw
}
let liveT = -1;
function drawLive(force) {
  if (S.view !== 'live' || !S.live || !S.live.ready) return;
  const t = Math.min(V.currentTime, dur - 0.001);
  if (!force && t === liveT) return;
  liveT = t;
  try { S.live.D.draw(t, !V.paused); } catch (e) { console.error(e); stageNote('This moment could not be drawn live.', true); }
}
function toggleLayer(id) {
  S.off[id] = !S.off[id];
  if (S.view !== 'live') setView('live');
  if (S.live && S.live.ready) { S.live.D.off[id] = S.off[id]; drawLive(true); }
  renderHeads();
}
function stageNote(msg, bad) {
  const n = $('stageNote'); n.classList.toggle('bad', !!bad);
  if (msg) { n.textContent = msg; return; }
  if (!S.p) { n.textContent = ''; return; }
  n.textContent = S.before ? 'This is the version you marked up, before the changes.' : S.view === 'live' ? 'Drawn now from the project files. It can be newer than the finished video.' : S.video && S.video.sound === false ? 'This file has no sound of its own.' : 'Click the picture to point at something, or drag a box around it.';
}
function fit() {
  if (!S.p) return;
  const box = $('stage').getBoundingClientRect(), [w, h] = V.videoWidth ? [V.videoWidth, V.videoHeight] : S.p.size;
  const s = Math.min((box.width - 32) / w, (box.height - 24) / h), f = $('frame');
  f.style.width = Math.floor(w * s) + 'px'; f.style.height = Math.floor(h * s) + 'px';
  INK.width = Math.floor(w * s * devicePixelRatio); INK.height = Math.floor(h * s * devicePixelRatio);
  drawInk();
}

// ------------------------------------------------------------------ pointing at the picture
function paintMark(g, m, w, h, scale) {
  if (!m) return;
  g.lineWidth = 3 * scale; g.strokeStyle = '#ff5a1f'; g.fillStyle = '#ff5a1f'; g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 6 * scale;
  if (m.type === 'point') { g.beginPath(); g.arc(m.x * w, m.y * h, 15 * scale, 0, 7); g.stroke(); g.beginPath(); g.arc(m.x * w, m.y * h, 3.5 * scale, 0, 7); g.fill(); }
  if (m.type === 'box') g.strokeRect(m.x * w, m.y * h, m.w * w, m.h * h);
  if (m.type === 'draw') for (const line of m.lines) { g.beginPath(); line.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h))); g.stroke(); }
}
function drawInk() {
  const g = INK.getContext('2d'); g.clearRect(0, 0, INK.width, INK.height);
  let m = S.mark;
  if (!m && S.on != null) { const n = S.notes.find((x) => x.n === S.on); if (n && n.mark && Math.abs(V.currentTime - n.t0) < 0.6) m = n.mark; }
  paintMark(g, m, INK.width, INK.height, devicePixelRatio);
}
let drag = null;
const at = (e) => { const r = INK.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };
INK.addEventListener('pointerdown', (e) => {
  if (e.button || !S.p) return;
  V.pause(); INK.setPointerCapture(e.pointerId); const p = at(e); drag = { a: p };
  if (S.draw) { if (!S.mark || S.mark.type !== 'draw') S.mark = { type: 'draw', lines: [] }; S.mark.lines.push([p]); } else S.mark = { type: 'point', x: p[0], y: p[1] };
  drawInk();
});
INK.addEventListener('pointermove', (e) => {
  if (!drag) return; const p = at(e);
  if (S.draw) S.mark.lines.at(-1).push(p);
  else { const [x, y] = drag.a, w = Math.abs(p[0] - x), h = Math.abs(p[1] - y); S.mark = w > 0.02 || h > 0.02 ? { type: 'box', x: Math.min(x, p[0]), y: Math.min(y, p[1]), w, h } : { type: 'point', x, y }; }
  drawInk();
});
INK.addEventListener('pointerup', () => {
  if (!drag) return; drag = null;
  let hit = null; const m = S.mark;
  if (S.view === 'live' && S.live && S.live.ready && m.type !== 'draw') {
    const x = m.x + (m.w || 0) / 2, y = m.y + (m.h || 0) / 2;
    try { hit = S.live.D.pick(x, y, V.currentTime); drawLive(true); } catch (e) { console.error(e); }
  }
  if (!$('composer').hidden) { drawComposerMark(); return; }
  let target = null;
  if (hit) { const tr = track(hit.track); target = tr && (tr.items.find((i) => i.id === hit.item) || active(tr)[0]); if (target) target = ref(tr, target); }
  compose({ target: target || defaultTarget(), what: hit && hit.what });
});
INK.addEventListener('pointercancel', () => { drag = null; });

async function snapshot() {
  const w = 720, [vw, vh] = V.videoWidth ? [V.videoWidth, V.videoHeight] : S.p.size, h = Math.round((w * vh) / vw), c = el('canvas', { width: w, height: h }), g = c.getContext('2d');
  const live = S.view === 'live' && S.live && S.live.ready && S.live.D.canvas;
  try { if (live) g.drawImage(S.live.D.canvas(), 0, 0, w, h); else if (V.videoWidth) g.drawImage(V, 0, 0, w, h); else return null; } catch { return null; }
  paintMark(g, S.mark, w, h, 1.6);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
  return (await api(`/api/shot?key=${k()}`, blob, true)).shot;
}

// ------------------------------------------------------------------ layers and targets
const track = (id) => S.p && (S.p.tracks || []).find((t) => t.id === id);
const active = (tr, t = V.currentTime) => tr.items.filter((i) => i.t0 <= t + 0.01 && t < i.t1);
const ref = (tr, i) => ({ track: tr.name, trackId: tr.id, id: i.id, label: i.label, src: i.src });
const itemOf = (r) => { const tr = r && track(r.trackId); return tr && tr.items.find((i) => i.id === r.id); };
function defaultTarget() {
  if (S.sel) return S.sel;
  const tr = track('scene'); const i = tr && active(tr)[0];
  return i ? ref(tr, i) : null;
}
function select(r, seekTo) {
  S.sel = r; if (seekTo != null) seek(seekTo);
  document.querySelectorAll('.clip.sel').forEach((c) => c.classList.remove('sel'));
  if (r) document.querySelector(`.clip[data-id="${CSS.escape(r.trackId + '/' + r.id)}"]`)?.classList.add('sel');
  renderSelected();
}
function renderSelected() {
  const box = $('selected'), i = itemOf(S.sel);
  box.hidden = !i || !$('composer').hidden; if (!i) return;
  fill(box, el('div', { className: 'meta', textContent: `${S.sel.track}, ${fmt(i.t0)} to ${fmt(i.t1)}` }), el('h3', { textContent: i.label }),
    i.detail ? el('div', { className: 'meta', textContent: i.detail }) : null, dropped(i) ? el('div', { className: 'meta', textContent: 'The mixer leaves this sound out because another one is too close, so you will not hear it.' }) : null,
    el('div', { className: 'src', textContent: i.src }),
    el('div', { className: 'row' }, el('button', { className: 'btn outline small', textContent: 'Change this', onclick: () => compose({ target: S.sel, t0: i.t0, t1: i.t1 }) }),
      el('button', { className: 'btn ghost small', textContent: 'Loop it', onclick: () => { S.range = [i.t0, Math.max(i.t1, i.t0 + 0.4)]; S.loop = true; renderRange(); seek(i.t0); play(); } }),
      el('button', { className: 'btn ghost small', textContent: 'Close', onclick: () => select(null) })));
}
const dropped = (i) => i.ref && S.stems && S.stems.kept && !S.stems.kept.some(([a, b]) => a === i.ref[0] && Math.abs(b - i.ref[1]) < 0.02);

// ------------------------------------------------------------------ writing a change
function compose({ target = null, t0 = null, t1 = null, note = null, change = null, kind = null, text = '', what = null } = {}) {
  if (!S.p) return;
  V.pause();
  const d = S.edit = note ? { n: note.n, t0: note.t0, t1: note.t1, target: note.target, kind: note.kind, text: note.text, priority: note.priority, change: Object.fromEntries((note.change || []).map((c) => [c.name, c.to])), shot: note.shot }
    : { t0: t0 ?? (S.range ? S.range[0] : V.currentTime), t1: t1 ?? (S.range ? S.range[1] : null), target, kind, text: text || (what && what !== 'a face' ? `${what}: ` : ''), priority: 'must', change: change || {} };
  if (note) { S.mark = note.mark || null; seek(note.t0); }
  drawInk();
  const f = $('composer'), whole = '__whole';
  const pick = el('select', { ariaLabel: 'Layer' });
  const layers = () => {
    pick.replaceChildren(el('option', { value: whole, textContent: 'The whole picture or video' }));
    for (const tr of S.p.tracks || []) {
      const its = tr.items.filter((i) => i.t0 < (d.t1 ?? d.t0 + 0.02) && i.t1 > d.t0 - 0.01).slice(0, 14);
      if (d.target && d.target.trackId === tr.id && !its.some((i) => i.id === d.target.id)) { const i = itemOf(d.target); if (i) its.unshift(i); }
      if (its.length) pick.append(el('optgroup', { label: tr.name }, ...its.map((i) => el('option', { value: `${tr.id}/${i.id}`, textContent: i.label.slice(0, 70) }))));
    }
    pick.value = d.target ? `${d.target.trackId}/${d.target.id}` : whole; if (!pick.value) pick.value = whole;
  };
  const when = el('div', { className: 'when' }), chips = el('div', { className: 'chips' }), swaps = el('div', { className: 'swap' }), markRow = el('div', { className: 'when', id: 'markRow' });
  const area = el('textarea', { value: d.text || '', placeholder: 'What should change? Plain words are fine.', ariaLabel: 'What should change' });
  area.oninput = () => { d.text = area.value; };
  const drawWhen = () => fill(when, el('b', { textContent: d.t1 ? `${fmt(d.t0)} to ${fmt(d.t1)}` : `At ${fmt(d.t0)}` }),
    el('button', { type: 'button', className: 'btn ghost small', textContent: 'Start here', title: 'Use the moment you are at now', onclick: () => { d.t0 = V.currentTime; if (d.t1 && d.t1 <= d.t0) d.t1 = null; drawWhen(); layers(); } }),
    el('button', { type: 'button', className: 'btn ghost small', textContent: 'End here', onclick: () => { if (V.currentTime > d.t0) { d.t1 = V.currentTime; drawWhen(); layers(); } else toast('Move to a later moment first.'); } }),
    d.t1 ? el('button', { type: 'button', className: 'btn ghost small', textContent: 'One moment', onclick: () => { d.t1 = null; drawWhen(); layers(); } }) : null);
  const drawChips = () => {
    const tr = d.target && track(d.target.trackId), list = KINDS[tr ? tr.id : 'none'] || KINDS.picture;
    if (!list.includes(d.kind) && !note) d.kind = d.kind && list.includes(d.kind) ? d.kind : null;
    chips.replaceChildren(...list.map((x) => el('button', { type: 'button', className: 'chip', textContent: x, pressed: d.kind === x, onclick: () => { d.kind = d.kind === x ? null : x; drawChips(); } })));
  };
  const drawSwaps = () => {
    const i = itemOf(d.target); swaps.replaceChildren(); swaps.hidden = !i || !i.fields.length; if (swaps.hidden) return;
    swaps.append(el('span', { textContent: 'Now' }), el('span', { textContent: 'Edit a value to ask for the new one' }));
    for (const x of i.fields) {
      const inp = el('input', { type: 'text', value: d.change[x.name] ?? x.value, ariaLabel: x.name }), mark = () => inp.classList.toggle('changed', inp.value !== String(x.value));
      inp.oninput = () => { if (inp.value === String(x.value)) delete d.change[x.name]; else d.change[x.name] = inp.value; mark(); }; mark();
      swaps.append(el('span', { textContent: x.name }), inp);
    }
  };
  pick.onchange = () => { const [a, ...b] = pick.value.split('/'), tr = track(a), i = tr && tr.items.find((q) => q.id === b.join('/')); d.target = i ? ref(tr, i) : null; d.change = {}; drawChips(); drawSwaps(); };
  const pri = el('div', { className: 'seg' });
  const drawPri = () => pri.replaceChildren(...[['must', 'Must change'], ['nice', 'Nice to have']].map(([v, l]) => el('button', { type: 'button', textContent: l, pressed: d.priority === v, onclick: () => { d.priority = v; drawPri(); } })));
  layers(); drawWhen(); drawChips(); drawSwaps(); drawPri();
  f.replaceChildren(el('h2', { textContent: note ? `Change ${note.n}` : 'New change' }), when, el('label', { className: 'f' }, 'Which layer', pick), chips, area, swaps, markRow,
    el('div', { className: 'foot stick' }, pri, el('span', { className: 'sp' }), el('button', { type: 'button', className: 'btn ghost', textContent: 'Cancel', onclick: () => closeComposer() }), el('button', { className: 'btn primary', textContent: 'Save', title: 'Ctrl + Enter' })));
  f.hidden = false; $('selected').hidden = true; drawComposerMark();
  $('side').scrollTop = 0; area.focus();
}
function drawComposerMark() {
  const row = $('markRow'); if (!row) return;
  const m = S.mark;
  fill(row, m ? `Marked on the picture: ${{ point: 'a point', box: 'a box', draw: 'your drawing' }[m.type]}` : 'Click or drag on the picture to show where.',
    m ? el('button', { type: 'button', className: 'btn ghost small', textContent: 'Remove mark', onclick: () => { S.mark = null; drawInk(); drawComposerMark(); } }) : '');
}
function closeComposer(silent) { $('composer').hidden = true; $('composer').replaceChildren(); S.edit = null; S.mark = null; setDraw(false); drawInk(); if (!silent) renderSelected(); }
let saving = false;
$('composer').addEventListener('submit', guard(async (e) => {
  e.preventDefault(); const d = S.edit; if (!d || saving) return;
  const i = itemOf(d.target), change = i ? i.fields.filter((x) => d.change[x.name] != null && d.change[x.name] !== String(x.value)).map((x) => ({ name: x.name, from: x.value, to: d.change[x.name] })) : [];
  if (!d.text.trim() && !change.length && !d.kind) { toast('Say what should change, or pick one of the buttons.'); return; }
  saving = true;
  try {
    const back = V.currentTime;
    if (Math.abs(back - d.t0) > 0.04) { seek(d.t0); await new Promise((r) => { V.addEventListener('seeked', r, { once: true }); setTimeout(r, 1500); }); drawLive(true); }
    const shot = await snapshot();
    const note = { t0: +d.t0.toFixed(3), t1: d.t1 ? +d.t1.toFixed(3) : null, target: d.target, kind: d.kind || 'Change', text: d.text.trim(), priority: d.priority, change, mark: S.mark, shot: shot || d.shot || null,
      video: S.view === 'live' ? null : S.before ? S.p.before.id : S.video && S.video.id, view: S.view, status: 'open', asked: false };
    setNotes(await api(`/api/notes?key=${k()}`, d.n ? { op: 'update', n: d.n, note } : { op: 'create', note }));
    closeComposer(); toast(d.n ? 'Change updated.' : 'Change saved.');
  } finally { saving = false; }
}));
$('composer').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('composer').requestSubmit(); } });

// ------------------------------------------------------------------ the list of changes
function setNotes(doc) { S.notes = doc.notes; renderNotes(); renderPins(); markAsked(); loadLibrary().catch(() => {}); }
const patch = guard(async (n, note) => setNotes(await api(`/api/notes?key=${k()}`, { op: 'update', n, note })));
function renderNotes() {
  const c = { open: 0, sent: 0, fixed: 0, approved: 0 }; S.notes.forEach((n) => c[n.status]++);
  $('sendBtn').disabled = !c.open; $('sendBtn').textContent = c.open ? `Send ${c.open} change${c.open > 1 ? 's' : ''}` : 'Send changes';
  $('noteFilters').replaceChildren(...(S.notes.length ? [['todo', 'To do'], ['all', 'All']].map(([v, l]) => el('button', { className: 'chip', textContent: l, pressed: S.noteFilter === v, onclick: () => { S.noteFilter = v; renderNotes(); } })) : []));
  const list = S.notes.filter((n) => S.noteFilter === 'all' || n.status !== 'approved').sort((a, b) => a.t0 - b.t0);
  const B = (t, fn, cls = 'ghost') => el('button', { className: `btn small ${cls}`, textContent: t, onclick: fn });
  $('notesList').replaceChildren(...list.map((n) => {
    const acts = {
      open: () => [B('Edit', () => compose({ note: n })), B('Delete', () => { if (confirm(`Delete change ${n.n}?`)) guard(async () => setNotes(await api(`/api/notes?key=${k()}`, { op: 'delete', n: n.n })))(); })],
      sent: () => [B('Take back', () => patch(n.n, { status: 'open' }))],
      fixed: () => [B('Approve', () => patch(n.n, { status: 'approved' }), 'outline'), B('Not right yet', () => compose({ note: n }))],
      approved: () => [B('Open again', () => patch(n.n, { status: 'open' }))],
    }[n.status]();
    const go = () => { S.on = n.n; seek(n.t0); renderPins(); drawInk(); document.querySelectorAll('.note').forEach((x) => x.classList.toggle('on', +x.dataset.n === n.n)); };
    return el('article', { className: `note ${n.status}${S.on === n.n ? ' on' : ''}`, data: { n: n.n } }, el('button', { className: 'num', textContent: n.n, onclick: go, title: 'Go to this moment' }),
      el('div', {}, el('button', { className: 't', textContent: n.t1 ? `${fmt(n.t0)} to ${fmt(n.t1)}` : fmt(n.t0), onclick: go }), ' ', el('span', { className: 'st', textContent: n.asked && n.status === 'open' ? 'Claude has a question' : STATUS[n.status] }),
        el('div', { className: 'meta', textContent: [n.kind, n.target ? `${n.target.track}: ${n.target.label}` : 'Whole picture', n.priority === 'nice' ? 'nice to have' : null].filter(Boolean).join(' · ') })),
      n.shot ? el('img', { src: `/shots/${S.p.key.replace(/[^A-Za-z0-9._-]+/g, '_')}/${n.shot}`, alt: 'The moment you marked', onclick: (e) => showPicture(e.target.src) }) : el('span'),
      el('div', { className: 'in' }, n.text ? el('p', { className: 'txt', textContent: n.text }) : null,
        ...(n.change || []).map((x) => el('div', { className: 'chg' }, `${x.name}: `, el('del', { textContent: x.from }), ' to ', el('b', { textContent: x.to }))),
        n.reply ? el('div', { className: 'reply', textContent: `Claude: ${n.reply}` }) : null, el('div', { className: 'acts' }, ...acts)));
  }));
  if (!list.length) $('notesList').append(el('div', { className: 'hint' }, ...(S.p ? (S.notes.length ? ['Every change here is approved.'] : ['No changes yet.', 'Pause where something is wrong, then click the picture, click a layer below, or press C.', 'When you are done, Send hands the whole list to Claude with the exact file and line for each one.']) : ['Changes you ask for will be listed here.']).map((x) => el('p', { textContent: x }))));
}
function showPicture(src) { const d = $('dialog'); d.className = 'pic'; d.replaceChildren(el('img', { src, alt: 'The moment you marked' })); d.onclick = () => d.close(); d.showModal(); }
function dialog(...kids) { const d = $('dialog'); d.className = ''; d.onclick = null; d.replaceChildren(...kids); d.showModal(); }

$('sendBtn').onclick = guard(async () => {
  const r = await api(`/api/send?key=${k()}`, {});
  let copied = false; try { await navigator.clipboard.writeText(r.prompt); copied = true; } catch { /* the text is on screen */ }
  const fresh = await api(`/api/project?key=${k()}`); S.p.before = fresh.before; $('beforeBtn').hidden = !newer(S.p); setNotes(fresh.notes);
  const btn = el('button', { className: 'btn primary', textContent: copied ? 'Copied' : 'Copy', onclick: async () => { try { await navigator.clipboard.writeText(r.prompt); btn.textContent = 'Copied'; } catch { toast('Select the text and copy it by hand.'); } } });
  dialog(el('h2', { textContent: `${r.count} change${r.count > 1 ? 's' : ''} ready for Claude` }), el('p', { textContent: 'Paste this line into a Claude Code chat. Claude works through the list, and each change turns to "Fixed" here for you to check.' }), el('pre', { textContent: r.prompt }),
    r.before ? el('p', { textContent: 'This version is kept, so you can switch between before and after once the new one is rendered.' }) : null,
    el('div', { className: 'foot' }, el('span', { className: 'sp' }), el('button', { className: 'btn ghost', textContent: 'Close', onclick: () => $('dialog').close() }), btn));
});

// ------------------------------------------------------------------ timeline
const ROW = 26;
function rows(tr) {   // things that overlap in time sit on separate rows
  const ends = [], max = tr.kind === 'sound' ? 1 : 4;
  tr.items.forEach((i) => { let r = ends.findIndex((e) => e <= i.t0 + 0.02); if (r < 0) r = ends.length < max ? ends.length : ends.indexOf(Math.min(...ends)); ends[r] = Math.max(ends[r] || 0, i.t1); i.row = r; });
  return Math.max(1, ends.length);
}
const laneH = (tr) => (tr.kind === 'sound' ? ROW + 24 : rows(tr) * ROW + 4);
function renderTimeline() {
  if (!S.p) return;
  const wrap = $('lanes'), w = Math.max(100, wrap.clientWidth - 14);
  const fitPps = w / Math.max(1, dur), z = +$('zoom').value / 100; S.pps = fitPps * Math.pow(Math.max(1, 160 / fitPps), z);
  const X = (t) => t * S.pps, W = Math.max(w, X(dur)) + 12, inn = $('lanesIn');
  inn.style.width = W + 'px';
  const ruler = el('div', { id: 'ruler' }), step = [0.5, 1, 2, 5, 10, 15, 30, 60].find((s) => s * S.pps > 58) || 120;
  for (let t = 0; t <= dur + 0.01; t += step) { const x = el('span', { className: 'tick', textContent: fmt(t, step < 1 ? 1 : 0) }); x.style.left = X(t) + 'px'; ruler.append(x); }
  const lanes = (S.p.tracks || []).map((tr) => {
    const h = laneH(tr), lane = el('div', { className: `lane ${tr.kind}`, data: { track: tr.id } }); lane.style.height = h + 'px';
    if (tr.kind === 'sound') { const c = el('canvas'); lane.append(c); paintWave(c, tr, W, 22); }
    tr.items.forEach((i) => {
      const b = el('button', { className: 'clip' + (dropped(i) ? ' cut' : ''), textContent: i.label, title: `${i.label}\n${fmt(i.t0)} to ${fmt(i.t1)}${i.detail ? '\n' + i.detail : ''}`, data: { id: `${tr.id}/${i.id}` } });
      b.style.left = X(i.t0) + 'px'; b.style.width = Math.max(5, X(i.t1 - i.t0) - 1) + 'px'; b.style.top = 2 + (tr.kind === 'sound' ? 0 : i.row * ROW) + 'px'; i.el = b;
      return lane.append(b);
    });
    return lane;
  });
  inn.replaceChildren(ruler, ...lanes, el('div', { id: 'span', hidden: true }), el('div', { id: 'head' }));
  if (!(S.p.tracks || []).length) inn.append(el('p', { className: 'meta', textContent: 'This video was made without layer files, so only the finished picture and sound can be shown. You can still ask for changes at any moment.', style: 'padding:14px' }));
  renderHeads(); renderPins(); renderRange(); markAsked(); if (S.sel) select(S.sel); tick(true);
}
function paintWave(c, tr, W, h) {
  const pk = S.stems && S.stems.peaks && S.stems.peaks[tr.stem]; c.width = Math.min(16000, W); c.height = h; c.style.width = W + 'px'; if (!pk) return;
  const g = c.getContext('2d'), rate = S.stems.peak_rate || 40, kx = W / c.width; g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--snd'); g.globalAlpha = 0.75;
  for (let x = 0; x < c.width; x++) { const a = Math.floor(((x * kx) / S.pps) * rate), b = Math.max(a + 1, Math.floor((((x + 1) * kx) / S.pps) * rate)); let m = 0; for (let i = a; i < b && i < pk.length; i++) m = Math.max(m, pk[i]); const y = (m / 255) * h; g.fillRect(x, h - y, 1, y); }
}
function renderHeads() {
  if (!S.p) return;
  const can = S.live && S.live.ready ? S.live.layers : null;
  $('heads').replaceChildren(el('div', { className: 'head top' }, el('span'), 'Your changes'), ...(S.p.tracks || []).map((tr) => {
    const h = el('div', { className: `head ${tr.kind}` }), ctl = el('div', { className: 'ctl' }); h.style.height = laneH(tr) + 'px';
    h.append(el('i'), el('span', { className: 'nm', textContent: tr.name, title: tr.name }), ctl);
    if (tr.kind === 'picture') {
      const ok = S.p.live && (can ? can.includes(tr.id) : tr.id !== 'moves');
      if (ok) ctl.append(el('button', { className: 'tog', textContent: S.off[tr.id] ? 'Show' : 'Hide', pressed: !!S.off[tr.id], onclick: () => toggleLayer(tr.id), title: 'Hide or show this layer (switches to live layers)' }));
      h.classList.toggle('off', !!S.off[tr.id]);
      document.querySelector(`.lane[data-track="${tr.id}"]`)?.classList.toggle('off', !!S.off[tr.id]);
    } else {
      const has = sound.has(tr.stem), m = sound.mix[tr.stem] || {};
      const why = has ? '' : S.stems && S.stems.state === 'working' ? 'Separating the sound layers…' : 'This sound is only inside the finished mix';
      ctl.append(el('button', { className: 'tog', textContent: 'Mute', disabled: !has || S.stems.state === 'voice', title: why || 'Silence this layer', pressed: !!m.mute, onclick: () => { sound.set(tr.stem, { mute: !m.mute }); renderHeads(); } }),
        el('button', { className: 'tog', textContent: 'Solo', disabled: !has, title: why || 'Hear only this layer', pressed: !!m.solo, onclick: () => { sound.set(tr.stem, { solo: !m.solo }); renderHeads(); } }));
      if (has && S.stems.state !== 'voice') {
        const out = el('span', { textContent: `${m.db > 0 ? '+' : ''}${m.db || 0} dB` }), r = el('input', { type: 'range', min: -18, max: 12, step: 1, value: m.db || 0, ariaLabel: `${tr.name} level` });
        r.oninput = () => { sound.set(tr.stem, { db: +r.value }); out.textContent = `${r.value > 0 ? '+' : ''}${r.value} dB`; }; r.onchange = () => renderHeads();
        h.append(el('div', { className: 'lvl' }, r, out, m.db ? el('button', { textContent: 'Ask for this', onclick: () => askLevel(tr, m.db) }) : null));
      }
      h.classList.toggle('off', has && !sound.audible(tr.stem)); document.querySelector(`.lane[data-track="${tr.id}"]`)?.classList.toggle('off', has && !sound.audible(tr.stem));
    }
    return h;
  }));
}
function askLevel(tr, db) {
  const i = (tr.id === 'sfx' ? null : tr.items[0]), f = i && i.fields.find((x) => x.name === 'music_db');
  compose({ target: i ? ref(tr, i) : tr.items[0] ? ref(tr, tr.items[0]) : null, t0: 0, t1: dur, kind: db < 0 ? 'Quieter' : 'Louder', text: `${tr.name}, whole video: ${Math.abs(db)} dB ${db < 0 ? 'quieter' : 'louder'}.`, change: f ? { music_db: String(+f.value + db) } : {} });
}
function renderPins() {
  const r = $('ruler'); if (!r) return; r.querySelectorAll('.pin').forEach((x) => x.remove());
  [...S.notes].sort((a, b) => (b.t1 || b.t0) - b.t0 - (a.t1 || a.t0) + a.t0).forEach((n) => { const b = el('button', { className: `pin ${n.status}${S.on === n.n ? ' on' : ''}`, textContent: n.n, title: `${n.kind}: ${n.text || (n.target && n.target.label) || ''}`, onclick: (e) => { e.stopPropagation(); S.on = n.n; if (n.status === 'approved') S.noteFilter = 'all'; seek(n.t0); renderPins(); renderNotes(); drawInk(); document.querySelector(`.note[data-n="${n.n}"]`)?.scrollIntoView({ block: 'nearest' }); } });
    b.style.left = n.t0 * S.pps + 'px'; if (n.t1) b.style.width = Math.max(19, (n.t1 - n.t0) * S.pps) + 'px'; r.append(b); });
}
function markAsked() { const ids = new Set(S.notes.filter((n) => n.status !== 'approved' && n.target).map((n) => `${n.target.trackId}/${n.target.id}`)); document.querySelectorAll('.clip').forEach((c) => c.classList.toggle('asked', ids.has(c.dataset.id))); }

$('lanes').addEventListener('click', (e) => { const c = e.target.closest('.clip'); if (!c) return; const [a, ...b] = c.dataset.id.split('/'), tr = track(a), i = tr.items.find((x) => x.id === b.join('/')); select(ref(tr, i), Math.min(i.t0 + 0.06, (i.t0 + i.t1) / 2)); });
$('lanes').addEventListener('dblclick', (e) => { if (e.target.closest('.clip') && S.sel) { const i = itemOf(S.sel); compose({ target: S.sel, t0: i.t0, t1: i.t1 }); } });
let rd = null;
const tAt = (e) => clamp((e.clientX - $('lanesIn').getBoundingClientRect().left) / S.pps, 0, dur);
$('lanes').addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('.clip,.pin') || !e.target.closest('#lanesIn')) return; rd = { t: tAt(e), x: e.clientX, ruler: !!e.target.closest('#ruler') }; seek(rd.t); $('lanes').setPointerCapture(e.pointerId); });
$('lanes').addEventListener('pointermove', (e) => { if (!rd) return; const t = tAt(e); if (Math.abs(e.clientX - rd.x) > 5) { S.range = [Math.min(rd.t, t), Math.max(rd.t, t)]; renderRange(); } });
$('lanes').addEventListener('pointerup', () => { if (rd && S.range && S.range[1] - S.range[0] > 0.05) seek(S.range[0]); rd = null; });
$('lanes').addEventListener('pointercancel', () => { rd = null; });
$('lanes').addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); const t = tAt(e), x = e.clientX - $('lanes').getBoundingClientRect().left; $('zoom').value = +$('zoom').value - Math.sign(e.deltaY) * 7; renderTimeline(); $('lanes').scrollLeft = t * S.pps - x; }, { passive: false });
$('zoom').oninput = () => { const t = V.currentTime; renderTimeline(); $('lanes').scrollLeft = t * S.pps - $('lanes').clientWidth / 2; };

function renderRange() {
  const s = $('span'), r = S.range; $('rangeBox').style.visibility = r ? 'visible' : 'hidden'; if (s) { s.hidden = !r; if (r) { s.style.left = r[0] * S.pps + 'px'; s.style.width = (r[1] - r[0]) * S.pps + 'px'; } }
  if (r) $('rangeText').textContent = `${fmt(r[0])} to ${fmt(r[1])}`; $('loopBtn').setAttribute('aria-pressed', S.loop);
}
function renderHearing() {
  const h = $('hearing'); if (!S.p) { h.textContent = ''; return; }
  if (S.stems && S.stems.state === 'working') { h.textContent = 'Separating voice, music and effects…'; return; }
  if (sound.custom()) { h.replaceChildren('Hearing your own layer mix', el('button', { textContent: 'Back to the finished sound', onclick: () => { sound.clear(); renderHeads(); } })); return; }
  const st = S.p.stems_state && S.p.stems_state.state;
  if ((!S.stems || S.stems.state === 'missing') && st === 'missing' && dur > 120) { h.replaceChildren('Hearing the finished sound', el('button', { textContent: 'Separate the sound layers', onclick: () => safeStems(opening, true) })); return; }
  h.textContent = S.stems && S.stems.state === 'error' ? `The sound layers could not be separated: ${S.stems.error}` : sound.fileSound ? 'Hearing the finished sound' : sound.has('voice') ? 'No finished sound yet: hearing the layers' : 'No sound';
}

// ------------------------------------------------------------------ playing
const play = () => { sound.wake(); return V.play().catch(() => toast('This file could not be played.')); };
function seek(t) { V.currentTime = clamp(t, 0, Math.max(0, (V.duration || dur) - 0.001)); sound.sync(true); tick(true); }
const step = (n) => { V.pause(); seek((Math.round(V.currentTime * FPS) + n) / FPS + 0.002); };
let lastT = -1;
function tick(force) {
  if (!S.p) return; const t = V.currentTime;
  if (S.loop && S.range && !V.paused && (t >= S.range[1] || t < S.range[0] - 0.3)) { seek(S.range[0]); return; }
  if (!force && t === lastT) return; lastT = t;
  $('now').textContent = fmt(t); $('total').textContent = `/ ${fmt(dur)}`;
  const x = t * S.pps, h = $('head'), L = $('lanes'); if (h) h.style.left = x + 'px';
  if (!V.paused && !rd && (x < L.scrollLeft || x > L.scrollLeft + L.clientWidth - 40)) L.scrollLeft = x - 60;
  for (const tr of S.p.tracks || []) for (const i of tr.items) { const on = i.t0 <= t && t < i.t1; if (i.el && i.on !== on) { i.on = on; } if (i.el) i.el.classList.toggle('now', on); }
  drawLive(force); drawInk();
}
(function loop() { tick(); requestAnimationFrame(loop); })();
V.addEventListener('play', () => { $('play').innerHTML = '&#10073;&#10073;'; $('play').ariaLabel = 'Pause'; });
V.addEventListener('pause', () => { $('play').innerHTML = '&#9654;'; $('play').ariaLabel = 'Play'; tick(true); });
V.addEventListener('seeked', () => tick(true));

const setDraw = (on) => { S.draw = on; $('drawBtn').setAttribute('aria-pressed', on); };
const toggleBefore = () => { if (S.p && newer(S.p)) { S.before = !S.before; if (S.view === 'live') setView('video'); setSource(); } };
$('play').onclick = () => S.p && (V.paused ? play() : V.pause());
$('stepB').onclick = () => step(-1); $('stepF').onclick = () => step(1);
$('speed').onchange = () => { V.playbackRate = +$('speed').value; sound.sync(true); };
$('drawBtn').onclick = () => { setDraw(!S.draw); if (S.draw) V.pause(); };
$('changeBtn').onclick = () => compose({ target: S.sel && active(track(S.sel.trackId)).some((i) => i.id === S.sel.id) ? S.sel : null });
$('loopBtn').onclick = () => { S.loop = !S.loop; renderRange(); }; $('rangeClear').onclick = () => { S.range = null; S.loop = false; renderRange(); };
$('version').onchange = () => { S.video = S.p.videos.find((v) => v.id === $('version').value); S.before = false; setSource(); };
$('beforeBtn').onclick = toggleBefore;
$('viewSeg').onclick = (e) => { if (e.target.dataset.view) setView(e.target.dataset.view); };
$('libBtn').onclick = () => { const c = $('app').classList.toggle('nolib'); $('libBtn').setAttribute('aria-expanded', !c); fit(); renderTimeline(); };
$('search').oninput = renderLibrary;
const KEYS = [['Space', 'Play or pause'], ['← →', 'One frame back or forward'], ['Shift + ← →', 'One second back or forward'], ['J L', 'Two seconds back or forward'], ['C', 'Ask for a change here'], ['D', 'Draw on the picture'], ['I O', 'Set the start and end of a stretch'], ['X', 'Clear the stretch'], ['B', 'Switch between before and after'], ['Ctrl + Enter', 'Save the change you are writing'], ['Esc', 'Cancel'], ['Ctrl + wheel', 'Zoom the timeline']];
$('helpBtn').onclick = () => dialog(el('h2', { textContent: 'Keyboard shortcuts' }), el('dl', {}, ...KEYS.flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })])), el('div', { className: 'foot' }, el('span', { className: 'sp' }), el('button', { className: 'btn primary', textContent: 'Close', onclick: () => $('dialog').close() })));
document.addEventListener('keydown', (e) => {
  if ($('dialog').open) return;
  if (e.key === 'Escape' && !$('composer').hidden) { closeComposer(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || !S.p || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range') return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key, t = V.currentTime;
  const act = { ' ': () => $('play').click(), ArrowLeft: () => (e.shiftKey ? seek(t - 1) : step(-1)), ArrowRight: () => (e.shiftKey ? seek(t + 1) : step(1)), j: () => seek(t - 2), l: () => seek(t + 2), c: () => $('changeBtn').click(), d: () => $('drawBtn').click(), b: toggleBefore,
    i: () => { S.range = [t, S.range && S.range[1] > t ? S.range[1] : Math.min(dur, t + 1)]; renderRange(); }, o: () => { S.range = [S.range && S.range[0] < t ? S.range[0] : Math.max(0, t - 1), t]; renderRange(); }, x: () => $('rangeClear').click(), '?': () => $('helpBtn').click() }[key];
  if (act) { e.preventDefault(); act(); }
});
$('splitter').addEventListener('pointerdown', (e) => { const s = $('splitter'); s.setPointerCapture(e.pointerId); s.onpointermove = (m) => { document.documentElement.style.setProperty('--bottom', clamp(innerHeight - m.clientY - 3, 110, innerHeight - 330) + 'px'); fit(); }; s.onpointerup = () => { s.onpointermove = null; }; });
new ResizeObserver(() => fit()).observe($('stage'));
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(renderTimeline, 120); });

// Claude marks changes as fixed from outside the page, and may render a new file: look for both now and then.
setInterval(async () => {
  if (document.hidden || !S.p) return;
  try {
    const key = S.p.key, doc = await api(`/api/notes?key=${k()}`);
    if (S.p.key !== key || JSON.stringify(doc.notes) === JSON.stringify(S.notes)) return;
    const was = S.notes.filter((n) => n.status === 'fixed').length; setNotes(doc);
    const now = doc.notes.filter((n) => n.status === 'fixed').length;
    if (now > was) { toast(`${now} change${now > 1 ? 's are' : ' is'} ready to check.`); if ($('composer').hidden && V.paused) { const t = V.currentTime; open(key, t); } }
  } catch { /* the desk window was closed; the next click says so */ }
}, 5000);

renderNotes(); renderRange();
guard(async () => { await loadLibrary(); const key = decodeURIComponent(location.hash.slice(1)); if (key) await open(key); })();
