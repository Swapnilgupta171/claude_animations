(function () {
  'use strict';
  const kinds = ['section','clip','vo','text','caption','sfx','music','fx','grade'];
  const priority = ['caption','text','clip','fx','sfx','vo','music','section','grade'];
  const fmt = value => { const n = Math.max(0, Math.floor((Number(value) || 0) * 10 + 1e-6)); return Math.floor(n / 600) + ':' + String(Math.floor(n / 10) % 60).padStart(2, '0') + '.' + n % 10; };
  const el = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text != null) node.textContent = text; return node; };
  const button = (text, cls, action) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', action); return b; };
  function mount(container, options) {
    const o = options || {}, version = String(o.version || ''), storageKey = String(o.storageKey || 'review-notes');
    let elements = Array.isArray(o.elements) ? o.elements.slice() : [], notes = [], now = 0, lastScroll = 0, saveTimer, saveSequence = 0, editing = null;
    const enabled = new Set(kinds);
    const root = el('aside', 'rp'); root.setAttribute('aria-label', 'Review panel'); container.appendChild(root);
    const head = el('header', 'rp-header'); head.append(el('div', 'rp-title', 'Review'), el('span', 'rp-version', version));
    const status = el('span', 'rp-status', ''); status.setAttribute('aria-live', 'polite'); head.append(status); root.append(head);
    const timeline = el('div', 'rp-timeline'); timeline.tabIndex = 0; timeline.setAttribute('role', 'slider'); timeline.setAttribute('aria-label', 'Timeline'); timeline.setAttribute('aria-valuemin', '0');
    const playhead = el('span', 'rp-playhead'); timeline.append(playhead); root.append(timeline);
    const timebar = el('div', 'rp-timebar'); const current = el('span', '', '0:00.0'); const duration = el('span'); timebar.append(current, duration); root.append(timebar);
    const noteButton = button('', 'rp-primary rp-new', openNew); root.append(noteButton);
    const editor = el('div', 'rp-editor'); editor.hidden = true; root.append(editor);
    const content = el('div', 'rp-content'); root.append(content);
    const notesHeading = el('div', 'rp-section-heading'); notesHeading.append(el('h2', '', 'Notes')); const count = el('span', 'rp-count'); notesHeading.append(count); content.append(notesHeading);
    const noteList = el('div', 'rp-notes'); content.append(noteList);
    const exports = el('div', 'rp-exports');
    const copy = button('Copy as text', '', copyText), download = button('Download JSON', '', downloadJSON);
    const file = el('input', 'rp-file'); file.type = 'file'; file.accept = '.json,application/json'; file.setAttribute('aria-label', 'Import JSON'); file.addEventListener('change', importJSON);
    const importButton = button('Import JSON', '', () => file.click()); exports.append(copy, download, importButton, file); content.append(exports);
    const elementHeading = el('div', 'rp-section-heading'); elementHeading.append(el('h2', '', 'Elements')); content.append(elementHeading);
    const search = el('input', 'rp-search'); search.type = 'search'; search.placeholder = 'Search labels and details'; search.setAttribute('aria-label', 'Search elements'); content.append(search);
    const filters = el('div', 'rp-filters'); filters.setAttribute('aria-label', 'Filter element kinds'); content.append(filters);
    const elementList = el('div', 'rp-elements'); content.append(elementList);
    kinds.forEach(kind => { const b = button(kind, 'rp-chip rp-kind-' + kind, () => { enabled.has(kind) ? enabled.delete(kind) : enabled.add(kind); b.setAttribute('aria-pressed', String(enabled.has(kind))); renderElements(); }); b.setAttribute('aria-pressed', 'true'); filters.append(b); });
    search.addEventListener('input', renderElements);
    content.addEventListener('scroll', e => { if (e.isTrusted) lastScroll = Date.now(); }, { passive: true });
    function maxTime() { return Math.max(0, ...elements.map(x => Number(x.t1) || 0)); }
    function seek(t) { if (typeof o.seek === 'function') o.seek(Math.max(0, Math.min(maxTime(), Number(t) || 0))); }
    function active(t) { return elements.filter(x => Number(x.t0) <= t && t < Number(x.t1)); }
    function currentTime() { const t = typeof o.getTime === 'function' ? Number(o.getTime()) : now; return Number.isFinite(t) ? Math.max(0, t) : now; }
    function data() { return { version, storageKey, exportedAt: new Date().toISOString(), notes: notes.slice().sort((a,b) => a.t - b.t) }; }
    function persist(post = true) {
      try { localStorage.setItem(storageKey, JSON.stringify(data())); status.textContent = o.saveUrl && post ? 'saving…' : 'saved'; } catch (_) { status.textContent = 'not saved'; }
      if (post && o.saveUrl) { const seq = ++saveSequence; clearTimeout(saveTimer); saveTimer = setTimeout(async () => { try { const res = await fetch(o.saveUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data()) }); if (!res.ok) throw Error(); if (seq === saveSequence) status.textContent = 'saved'; } catch (_) { if (seq === saveSequence) status.textContent = 'not saved'; } }, 800); }
    }
    function merge(incoming) {
      if (!Array.isArray(incoming)) return false;
      const map = new Map(notes.map(n => [n.id, n])); let changed = false;
      incoming.forEach(n => { if (!n || typeof n.id !== 'string' || !Number.isFinite(Number(n.t))) return; const old = map.get(n.id); if (!old || String(n.updatedAt || '') > String(old.updatedAt || '')) { map.set(n.id, Object.assign({}, n, { t: Number(n.t) })); changed = true; } });
      notes = Array.from(map.values()); return changed;
    }
    function parsePayload(value) { return Array.isArray(value) ? value : value && value.notes; }
    try { const stored = localStorage.getItem(storageKey); if (stored) merge(parsePayload(JSON.parse(stored))); } catch (_) { status.textContent = 'not saved'; }
    function renderElements() {
      elementList.replaceChildren(); const query = search.value.trim().toLowerCase();
      const sorted = elements.slice().sort((a,b) => Number(a.t0) - Number(b.t0)); const groups = new Map();
      sorted.forEach(item => { if (!enabled.has(item.kind) || (query && !((item.label || '') + ' ' + (item.detail || '')).toLowerCase().includes(query))) return; const name = item.section || 'Other'; if (!groups.has(name)) groups.set(name, []); groups.get(name).push(item); });
      groups.forEach((items, name) => { const group = el('section', 'rp-group'); group.append(el('h3', '', name)); items.forEach(item => { const row = button('', 'rp-row', () => seek(item.t0)); row.dataset.elementId = item.id; row.classList.toggle('is-active', active(now).includes(item)); const top = el('div', 'rp-row-top'); top.append(el('span', 'rp-chip rp-kind-' + item.kind, item.kind), el('span', 'rp-range', fmt(item.t0) + '–' + fmt(item.t1))); row.append(top, el('div', 'rp-label', item.label || item.id), el('div', 'rp-detail', item.detail || '')); group.append(row); }); elementList.append(group); });
      if (!groups.size) elementList.append(el('p', 'rp-empty', 'No matching elements.'));
    }
    function renderNotes() {
      noteList.replaceChildren(); const sorted = notes.slice().sort((a,b) => a.t - b.t); count.textContent = String(sorted.length);
      if (!sorted.length) noteList.append(el('p', 'rp-empty', 'No notes yet. Press N to add one.'));
      sorted.forEach(n => { const item = el('article', 'rp-note' + (n.status === 'done' ? ' is-done' : '')); const line = el('div', 'rp-note-head'); const time = button(fmt(n.t), 'rp-note-time', () => seek(n.t)); const label = el('span', 'rp-note-label', (n.tag || 'Change') + (n.mark ? ' · marked on frame' : '') + ' · ' + (n.elementLabel || 'Whole frame')); line.append(time, label); const done = button(n.status === 'done' ? 'Reopen' : 'Done', '', () => { n.status = n.status === 'done' ? 'open' : 'done'; n.updatedAt = new Date().toISOString(); changed(); }); done.setAttribute('aria-label', (n.status === 'done' ? 'Reopen' : 'Mark done') + ' note at ' + fmt(n.t)); line.append(done); item.append(line, el('p', 'rp-note-text', n.text || '')); const actions = el('div', 'rp-note-actions'); actions.append(button('Edit', '', () => openEditor(n)), button('Delete', '', () => { if (window.confirm('Delete this note?')) { notes = notes.filter(x => x.id !== n.id); if (editing && editing.id === n.id) closeEditor(); changed(); } })); item.append(actions); noteList.append(item); });
      renderTimeline();
    }
    function renderTimeline() { timeline.querySelectorAll('.rp-marker').forEach(x => x.remove()); const max = maxTime(); notes.forEach(n => { const mark = el('span', 'rp-marker' + (n.status === 'done' ? ' is-done' : '')); mark.style.left = (max ? Math.max(0, Math.min(100, n.t / max * 100)) : 0) + '%'; mark.title = fmt(n.t) + ' ' + (n.text || ''); timeline.append(mark); }); timeline.setAttribute('aria-valuemax', String(max)); update(now, false); }
    function changed() { persist(); renderNotes(); if (o.onChange) o.onChange(notes); }
    function closeEditor() { if (o.clearMark) o.clearMark(); editing = null; editor.hidden = true; editor.replaceChildren(); noteButton.focus(); }
    function openNew() { openEditor(null); }
    function openEditor(note) {
      if (typeof o.pause === 'function') o.pause(); const t = note ? Number(note.t) : currentTime(); const candidates = active(t).slice().sort((a,b) => { const ai = priority.indexOf(a.kind), bi = priority.indexOf(b.kind); return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi); });
      editing = note || { t }; editor.hidden = false; editor.replaceChildren(); const title = el('div', 'rp-editor-title', (note ? 'Edit note' : 'New note') + ' · ' + fmt(t)); const select = el('select'); select.setAttribute('aria-label', 'Note element'); const whole = el('option', '', 'Whole frame'); whole.value = ''; select.append(whole);
      candidates.forEach(x => { const opt = el('option', '', (x.label || x.id) + ' (' + x.kind + ')'); opt.value = x.id; select.append(opt); });
      if (note && note.elementId && !candidates.some(x => x.id === note.elementId)) { const opt = el('option', '', note.elementLabel || note.elementId); opt.value = note.elementId; select.append(opt); }
      select.value = note ? (note.elementId || '') : (candidates[0] ? candidates[0].id : '');
      const tag = el('select'); tag.setAttribute('aria-label', 'Kind of feedback'); ['Change', 'Cut', 'Sound', 'Text', 'Keep this'].forEach(x => { const opt = el('option', '', x); opt.value = x; tag.append(opt); }); tag.value = note && note.tag ? note.tag : 'Change';
      const textarea = el('textarea'); textarea.placeholder = 'Write a note…'; textarea.setAttribute('aria-label', 'Note text'); textarea.value = note ? (note.text || '') : ''; const actions = el('div', 'rp-editor-actions');
      function save() { const text = textarea.value.trim(); if (!text) { textarea.focus(); return; } const stamp = new Date().toISOString(); const selected = elements.find(x => x.id === select.value); const label = select.value ? (selected ? (selected.label || selected.id) : (note && note.elementLabel || select.value)) : 'Whole frame'; if (note) { Object.assign(note, { tag: tag.value, elementId: select.value || null, elementLabel: label, text, updatedAt: stamp }); } else { notes.push({ tag: tag.value, mark: o.getMark ? o.getMark() : null, id: (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)), t, tc: fmt(t), elementId: select.value || null, elementLabel: label, text, status: 'open', createdAt: stamp, updatedAt: stamp, version }); } closeEditor(); changed(); }
      textarea.addEventListener('keydown', e => { if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); save(); } }); editor.onkeydown = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeEditor(); } };
      actions.append(button('Cancel', '', closeEditor), button('Save', 'rp-primary', save)); editor.append(title, tag, select, textarea, actions); textarea.focus();
    }
    async function copyText() { const text = notes.slice().sort((a,b) => a.t - b.t).map(n => '[' + fmt(n.t) + '] ' + (n.tag || 'Change') + (n.mark ? ' (marked)' : '') + ' (' + (n.elementLabel || 'Whole frame') + ') ' + String(n.text || '').replace(/\s*\n\s*/g, ' ')).join('\n'); try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; } catch (_) { const temp = el('textarea'); temp.value = text; temp.style.position = 'fixed'; temp.style.opacity = '0'; root.append(temp); temp.select(); try { copy.textContent = document.execCommand('copy') ? 'Copied' : 'Copy failed'; } catch (_) { copy.textContent = 'Copy failed'; } temp.remove(); } setTimeout(() => { copy.textContent = 'Copy as text'; }, 1500); }
    function downloadJSON() { const url = URL.createObjectURL(new Blob([JSON.stringify(data(), null, 2)], { type: 'application/json' })); const a = el('a'); a.href = url; a.download = 'notes_' + version.replace(/[\\/:*?"<>|]/g, '_') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
    async function importJSON() { try { const parsed = JSON.parse(await file.files[0].text()); if (!Array.isArray(parsePayload(parsed))) throw Error(); if (merge(parsePayload(parsed))) changed(); } catch (_) { status.textContent = 'invalid JSON'; } file.value = ''; }
    timeline.addEventListener('click', e => { const rect = timeline.getBoundingClientRect(); seek((e.clientX - rect.left) / rect.width * maxTime()); });
    timeline.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); seek(currentTime() + (e.key === 'ArrowLeft' ? -2 : 2)); } });
    document.addEventListener('keydown', e => { const target = e.target; if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)))) return; const key = e.key.toLowerCase(); if (key === 'n') { e.preventDefault(); openNew(); } else if (key === 'j' || key === 'l') { e.preventDefault(); seek(currentTime() + (key === 'j' ? -2 : 2)); } else if (key === '[' || key === ']') { const t = currentTime(); const starts = Array.from(new Set(elements.map(x => Number(x.t0)).filter(Number.isFinite))).sort((a,b) => a-b); const next = key === '[' ? starts.filter(x => x < t - 0.001).pop() : starts.find(x => x > t + 0.001); if (next != null) { e.preventDefault(); seek(next); } } });
    function update(seconds, scroll = true) { now = Math.max(0, Number(seconds) || 0); current.textContent = fmt(now); duration.textContent = fmt(maxTime()); noteButton.textContent = '+ Note at ' + fmt(now); timeline.setAttribute('aria-valuenow', String(Math.min(now, maxTime()))); timeline.setAttribute('aria-valuetext', fmt(now)); playhead.style.left = (maxTime() ? Math.min(100, now / maxTime() * 100) : 0) + '%'; const activeIds = new Set(active(now).map(x => String(x.id))); let first; elementList.querySelectorAll('.rp-row').forEach(row => { const on = activeIds.has(row.dataset.elementId); row.classList.toggle('is-active', on); if (on && !first) first = row; }); if (scroll && first && Date.now() - lastScroll > 3000) { const a = first.getBoundingClientRect(), b = content.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) content.scrollTop += a.top - b.top - 8; } }
    renderElements(); renderNotes(); update(currentTime(), false);
    if (o.loadUrl) fetch(o.loadUrl).then(r => { if (!r.ok) throw Error(); return r.json(); }).then(payload => { if (merge(parsePayload(payload))) { persist(false); renderNotes(); } }).catch(() => {});
    return { update, getNotes() { return notes; }, setElements(list) { elements = Array.isArray(list) ? list.slice() : []; renderElements(); renderTimeline(); } };
  }
  window.ReviewPanel = { mount };
}());

