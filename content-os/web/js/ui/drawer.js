// The drawer: opens the upload card over the main area. The URL hash says which card is open.

import { getCopy, getFreeSlots } from '../api.js';
import { S, getItem, platformCfg, postsOf } from '../state.js';
import { onClick, onChange, on } from './actions.js';
import { icon } from './icons.js';
import { topHtml, bodyHtml } from './card.js';
import { patchPost, planAt, openPath, changeTime } from '../ops.js';
import { closeCard, openCard } from '../nav.js';
import { toast } from './toast.js';
import { checkJob } from './youtube.js';
import { checkIgJob } from './instagram.js';
import { fromLocalInput, toLocalInput } from '../time.js';
import { platformTz } from '../state.js';
import { safeUrl, $, $$ } from '../util.js';

const D = {
  id: null, p: null, playing: false, opener: null,
  copy: null, copyKey: '', free: null, freeKey: '',
  expanded: new Set(), lastTop: '', lastBody: '', dirty: false,
};

const root = () => document.getElementById('drawer');

function shell() {
  const el = root();
  if (el.dataset.ready) return;
  el.dataset.ready = '1';
  el.innerHTML = `<div class="drawer-bar"><span class="label">Upload card</span><span class="drawer-keys small faint">Esc to close</span>
    <button class="icon-btn" data-act="close-card" aria-label="Close the upload card">${icon('close', 18)}</button></div>
    <div class="drawer-scroll" id="drawerScroll"><div id="cardTop"></div><div id="cardBody"></div></div>`;
}

export const isOpen = () => !!D.id;
export const currentCard = () => (D.id ? { id: D.id, p: D.p } : null);

/** Called on every route change and every state change with the route's item and platform. */
export function syncDrawer(route) {
  shell();
  const el = root();
  if (!route.item || !S.data) {
    if (D.id) {
      el.classList.remove('is-open');
      el.setAttribute('aria-hidden', 'true');
      const back = D.opener;
      D.id = null; D.p = null; D.playing = false; D.lastTop = ''; D.lastBody = '';
      $('#cardTop').innerHTML = ''; $('#cardBody').innerHTML = '';
      if (back && back.isConnected && back.focus) back.focus();
      D.opener = null;
    }
    return;
  }
  const item = getItem(route.item);
  if (!item) {
    openShell(el, route.item);
    $('#cardTop').innerHTML = '';
    $('#cardBody').innerHTML = '<section class="card-sec"><p class="alert-line">This video is not in the ledger any more. Close the card and press Sync.</p></section>';
    D.lastTop = ''; D.lastBody = '';
    return;
  }
  const posts = postsOf(item);
  const p = route.p && item.posts[route.p] ? route.p : (posts[0] ? posts[0][0] : null);
  if (!p) return;
  const switched = D.id !== item.id;
  if (switched) { D.playing = false; D.expanded = new Set(); D.lastTop = ''; D.lastBody = ''; $('#drawerScroll').scrollTop = 0; }
  if (switched || D.p !== p) { D.copy = null; D.copyKey = ''; D.free = null; D.freeKey = ''; D.lastBody = ''; }
  openShell(el, item.id);
  el.dataset.ch = item.channel;
  D.p = p;
  render();
  fetchCopy();
  fetchFree();
  checkJob(item.id, p);
  checkIgJob(item.id, p);
}

function openShell(el, id) {
  if (!D.id || D.id !== id) {
    if (!D.id) D.opener = document.activeElement;
    D.id = id;
  }
  const wasOpen = el.classList.contains('is-open');
  el.classList.add('is-open');
  el.setAttribute('aria-hidden', 'false');
  if (!wasOpen) requestAnimationFrame(() => { const b = el.querySelector('[data-act="close-card"]'); if (b) b.focus({ preventScroll: true }); });
}

function typing() {
  const a = document.activeElement;
  return !!(a && root().contains(a) && a.matches('input:not([type=checkbox]), textarea'));
}

function render() {
  const item = getItem(D.id);
  if (!item || !D.p) return;
  const top = topHtml(item, D.playing);
  if (top !== D.lastTop) { D.lastTop = top; $('#cardTop').innerHTML = top; }
  const body = bodyHtml(item, D.p, D.copy, D.expanded, D.free ? D.free.slots : null);
  if (body === D.lastBody) return;
  if (typing()) { D.dirty = true; return; }
  D.dirty = false;
  D.lastBody = body;
  const scroller = $('#drawerScroll');
  const keep = scroller.scrollTop;
  $('#cardBody').innerHTML = body;
  scroller.scrollTop = keep;
  measureClips();
}

function measureClips() {
  for (const t of $$('#cardBody .fb-text')) {
    const more = t.parentElement.querySelector('.fb-more');
    if (!more) continue;
    const lh = parseFloat(getComputedStyle(t).lineHeight) || 20;
    more.hidden = !(t.scrollHeight > lh * 8 + 4);
  }
}

function fetchCopy() {
  const key = `${D.id}|${D.p}`;
  if (D.copyKey === key) return;
  D.copyKey = key;
  D.copy = null;
  getCopy(D.id, D.p).then((r) => { if (D.copyKey === key) { D.copy = r; render(); } })
    .catch((e) => { if (D.copyKey === key) { D.copy = { error: e.message }; render(); } });
}

function fetchFree() {
  const item = getItem(D.id);
  if (!item || !D.p) return;
  const post = item.posts[D.p];
  if (!['ready', 'planned', 'scheduled'].includes(post.status)) { D.free = null; D.freeKey = ''; return; }
  const key = `${D.id}|${D.p}|${post.status}|${post.at}`;
  if (D.freeKey === key) return;
  D.freeKey = key;
  getFreeSlots(D.id, D.p, 4).then((r) => { if (D.freeKey === key) { D.free = { slots: r.slots || [] }; render(); } })
    .catch(() => { if (D.freeKey === key) { D.free = { slots: [] }; render(); } });
}

async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove();
    return ok;
  }
}

onClick({
  'close-card': () => closeCard(),
  tab: (el) => { openCard(D.id, el.dataset.p); },
  play: () => { D.playing = true; render(); },
  'stop-play': () => { D.playing = false; render(); },
  'open-path': async (el) => {
    el.disabled = true;
    const ok = await openPath(el.dataset.id, el.dataset.what);
    el.disabled = false;
    if (ok) toast(el.dataset.what === 'folder' ? 'Opened the folder' : `Showing the ${el.dataset.what} file`);
  },
  copy: async (el) => {
    const f = D.copy && D.copy.fields && D.copy.fields[+el.dataset.i];
    if (!f) return;
    const ok = await copyText(f.text);
    if (!ok) { toast('Copy failed. Select the text and press Ctrl+C.', 'error'); return; }
    const label = el.querySelector('span');
    el.classList.add('is-copied');
    label.textContent = 'Copied';
    toast(`${f.label} copied`);
    setTimeout(() => { if (el.isConnected) { el.classList.remove('is-copied'); label.textContent = 'Copy'; } }, 1500);
  },
  'show-all': (el) => {
    const k = `${D.p}:${el.dataset.key}`;
    if (D.expanded.has(k)) D.expanded.delete(k); else D.expanded.add(k);
    D.lastBody = '';
    render();
  },
  'clear-time': async (el) => { el.disabled = true; await patchPost(el.dataset.id, el.dataset.p, { status: 'ready' }, 'Time cleared'); },
  'quick-slot': async (el) => { el.disabled = true; await planAt(el.dataset.id, el.dataset.p, el.dataset.at); },
  skip: async (el) => { el.disabled = true; await patchPost(el.dataset.id, el.dataset.p, { status: 'skipped' }, 'Skipped'); },
  unskip: async (el) => { el.disabled = true; await patchPost(el.dataset.id, el.dataset.p, { status: 'ready' }, 'Back on the list as ready'); },
});

onChange({
  'set-time': async (el) => {
    const item = getItem(el.dataset.id);
    const iso = fromLocalInput(el.value, platformTz(item.channel, el.dataset.p));
    if (!iso) return;
    el.disabled = true;
    const r = await changeTime(el.dataset.id, el.dataset.p, el.dataset.field, iso);
    if (el.isConnected) {
      el.disabled = false;
      if (!r) { // declined or failed: show the time that is really saved
        const now = getItem(el.dataset.id).posts[el.dataset.p];
        el.value = toLocalInput(el.dataset.field === 'posted_at' ? (now.posted_at || now.at) : now.at, platformTz(item.channel, el.dataset.p));
      }
    }
  },
  check: async (el) => {
    const item = getItem(el.dataset.id);
    const lines = platformCfg(item.channel, el.dataset.p).checklist || [];
    const ticked = $$('input[data-act="check"]', el.closest('.checks')).filter((i) => i.checked).map((i) => lines[+i.dataset.i]);
    await patchPost(el.dataset.id, el.dataset.p, { checks: ticked });
  },
});

async function saveField(el, key) {
  const orig = el.dataset.orig || '';
  let value = el.value.trim();
  if (key === 'notes') value = el.value; // keep the owner's own spacing in notes
  if (value === orig) return;
  if (key === 'url' && value && !safeUrl(value)) {
    toast('A link must start with http:// or https://', 'error');
    el.value = orig;
    return;
  }
  const r = await patchPost(el.dataset.id, el.dataset.p, { [key]: key === 'url' ? (value || null) : value });
  if (r) el.dataset.orig = value;
}

on('focusout', 'save-url', (el) => saveField(el, 'url'));
on('focusout', 'save-notes', (el) => saveField(el, 'notes'));

// Something changed while the owner was typing: draw it once the field is left.
document.addEventListener('focusout', () => {
  setTimeout(() => { if (D.dirty && !typing()) render(); }, 150);
});
