// The picker: a centred modal in two modes.
//   video mode: "Pick a video for this slot"  -> openPickVideo({ channel, platform, kind, at })
//   slot mode:  "Pick a slot for this video"  -> openPickSlot(itemId, platform)

import { esc, dur } from '../util.js';
import { items, getItem, channelName, platformLabel, platformTz, postsOf } from '../state.js';
import { getFreeSlots } from '../api.js';
import { showModal, modalHead } from './modal.js';
import { thumb } from './ticks.js';
import { planAt } from '../ops.js';
import { full, slotTime, dayOf, dayShort, ms, fromLocalInput, toLocalInput, zoneLabel, nowMs, displayTz } from '../time.js';
import { toast } from './toast.js';

const byNewest = (a, b) => (b.made || '').localeCompare(a.made || '') || b.id.localeCompare(a.id);

export function openPickVideo(slot) {
  const label = `${platformLabel(slot.channel, slot.platform)} · ${full(slot.at)}`;
  const m = showModal(`${modalHead('Pick a video for this slot')}
    <div class="modal-body">
      <p class="muted modal-sub">${esc(channelName(slot.channel))} · ${esc(label)}</p>
      <input class="input" type="search" placeholder="Search titles" aria-label="Search titles" data-autofocus id="pk-search">
      <div class="pick-list" id="pk-list"></div>
    </div>`, { label: 'Pick a video', cls: 'modal-md' });
  const list = m.el.querySelector('#pk-list');
  const q = m.el.querySelector('#pk-search');
  const draw = () => {
    const term = q.value.trim().toLowerCase();
    const all = items().filter((it) => it.channel === slot.channel && it.kind === slot.kind && !it.missing
      && it.posts[slot.platform] && it.posts[slot.platform].status === 'ready').sort(byNewest);
    const rows = all.filter((it) => !term || it.title.toLowerCase().includes(term) || it.id.toLowerCase().includes(term));
    if (!all.length) { list.innerHTML = '<p class="empty-note">No ready videos for this channel. Make or sync one.</p>'; return; }
    if (!rows.length) { list.innerHTML = '<p class="empty-note">No title matches that search.</p>'; return; }
    list.innerHTML = rows.map((it) => `<button class="pick-row" data-id="${esc(it.id)}">${thumb(it)}
      <span class="pick-title">${esc(it.title)}</span><span class="muted num">${esc(dur(it.duration_s))}</span></button>`).join('');
  };
  draw();
  q.addEventListener('input', draw);
  list.addEventListener('click', async (e) => {
    const b = e.target.closest('.pick-row');
    if (!b) return;
    b.disabled = true;
    const r = await planAt(b.dataset.id, slot.platform, slot.at);
    if (r) m.close(); else b.disabled = false;
  });
}

export function openPickSlot(itemId, platform) {
  const item = getItem(itemId);
  if (!item) return;
  const candidates = postsOf(item).filter(([, p]) => p.status !== 'posted' && p.status !== 'skipped');
  if (!candidates.length) { toast('Nothing left to plan for this video.', 'error'); return; }
  let p = candidates.some(([k]) => k === platform) ? platform : (candidates.find(([, post]) => post.status === 'ready') || candidates[0])[0];
  const m = showModal(`${modalHead('Pick a slot for this video')}
    <div class="modal-body"><p class="modal-sub"><b>${esc(item.title)}</b></p><div id="ps-tabs"></div><div id="ps-body"></div></div>`,
  { label: 'Pick a slot', cls: 'modal-md' });
  const tabs = m.el.querySelector('#ps-tabs');
  const body = m.el.querySelector('#ps-body');
  let token = 0;

  const load = async () => {
    const mine = ++token;
    tabs.innerHTML = candidates.length > 1 ? `<div class="tabs">${candidates.map(([k]) =>
      `<button class="tab ${k === p ? 'is-on' : ''}" data-p="${esc(k)}">${esc(platformLabel(item.channel, k))}</button>`).join('')}</div>` : `<p class="label">${esc(platformLabel(item.channel, p))}</p>`;
    body.innerHTML = '<div class="skel skel-lines"></div>';
    let slots = [];
    try { slots = (await getFreeSlots(item.id, p, 12)).slots || []; } catch (e) { if (mine === token) body.innerHTML = `<p class="alert-line">${esc(e.message)}</p>`; return; }
    if (mine !== token) return;
    const tz = platformTz(item.channel, p);
    const days = new Map();
    for (const iso of slots) {
      const d = dayOf(ms(iso));
      if (!days.has(d)) days.set(d, []);
      days.get(d).push(iso);
    }
    let html = slots.length ? '' : '<p class="empty-note">No free slots are left in the coming months.</p>';
    for (const [d, list] of days) {
      html += `<div class="slot-day"><span class="label">${esc(dayShort(d))}</span><div class="slot-btns">${list.map((iso) => {
        const t = slotTime(iso, tz, d);
        return `<button class="btn" data-at="${esc(iso)}">${esc(t.primary)}${t.secondary ? ` <span class="muted">· ${esc(t.secondary)}</span>` : ''}</button>`;
      }).join('')}</div></div>`;
    }
    html += `<div class="slot-other"><button class="btn btn-quiet" id="ps-other">Another time…</button>
      <div class="when-pick" id="ps-other-box" hidden><label class="field grow"><span class="label">Date and time (${esc(zoneLabel(tz))})</span>
      <input type="datetime-local" class="input" id="ps-dt" value="${esc(toLocalInput(new Date(nowMs() + 3600000).toISOString(), tz))}"></label>
      <button class="btn btn-primary" id="ps-go">Plan</button></div></div>`;
    body.innerHTML = html;
  };
  void displayTz;

  m.el.addEventListener('click', async (e) => {
    const tab = e.target.closest('.tab[data-p]');
    if (tab) { p = tab.dataset.p; load(); return; }
    if (e.target.closest('#ps-other')) {
      const box = body.querySelector('#ps-other-box');
      box.hidden = !box.hidden;
      return;
    }
    const go = e.target.closest('#ps-go');
    const slot = e.target.closest('button[data-at]');
    let at = null;
    if (slot) at = slot.dataset.at;
    if (go) {
      at = fromLocalInput(body.querySelector('#ps-dt').value, platformTz(item.channel, p));
      if (!at) { toast('Pick a date and time first.', 'error'); return; }
    }
    if (!at) return;
    const btn = slot || go;
    btn.disabled = true;
    const r = await planAt(item.id, p, at);
    if (r) m.close(); else btn.disabled = false;
  });
  load();
}
