// The frame: rail, top bar, routing, keyboard, tooltips, popovers, sync. Views render into #view.

import { esc, $, $$, lsGet, lsSet } from './util.js';
import { EMOJI, em } from './ui/poster.js';
import './ui/status.js';
import { icon } from './ui/icons.js';
import * as api from './api.js';
import {
  S, subscribe, refresh, adoptFull, notify, channels, setChannel, visibleWarnings,
} from './state.js';
import { parseHash, setRouteHandler, go, openCard, closeCard, VIEWS } from './nav.js';
import { onClick } from './ui/actions.js';
import { toast } from './ui/toast.js';
import { hasModal, closeTop } from './ui/modal.js';
import { syncDrawer, isOpen as drawerOpen } from './ui/drawer.js';
import { openPickVideo, openPickSlot } from './ui/picker.js';
import './ui/phone.js';
import * as tonight from './views/tonight.js';
import * as pipeline from './views/pipeline.js';
import * as insights from './views/insights.js';
import * as home from './views/home.js';
import * as calendar from './views/calendar.js';
import * as library from './views/library.js';
import * as posted from './views/posted.js';
import { clockLine, ago, displayTz, ms, dayOf } from './time.js';

const views = { tonight, pipeline, insights, home, calendar, library, posted };
const NAV = [
  ['tonight', 'Tonight', 'moon', '1'],
  ['pipeline', 'Pipeline', 'columns', '2'],
  ['insights', 'Insights', 'chart', '3'],
  ['home', '100 Days', 'grid', '4'],
  ['calendar', 'Calendar', 'calendar', '5'],
  ['library', 'Library', 'list', '6'],
  ['posted', 'Posted', 'check-circle', '7'],
];

// ---------- the frame, built once ----------
const THEMES = [['auto', 'monitor', 'Theme: follows Windows'], ['light', 'sun', 'Theme: light'], ['dark', 'moon', 'Theme: dark']];
let theme = lsGet('cos.theme', 'auto');
function applyTheme() {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme; else delete root.dataset.theme;
  const b = $('#themeBtn');
  if (b) {
    const t = THEMES.find((x) => x[0] === theme) || THEMES[0];
    b.innerHTML = `${icon(t[1], 20)}<span>${theme === 'auto' ? 'Auto' : theme === 'light' ? 'Light' : 'Dark'}</span>`;
    b.setAttribute('aria-label', `${t[2]}. Press to change.`);
    b.dataset.tip = t[2];
  }
}

function buildFrame() {
  $('#rail').innerHTML = `<a class="rail-logo" href="#tonight" aria-label="Content OS, tonight" data-tip="Content OS"><span class="logo-mark" aria-hidden="true">${icon('flame', 20)}</span></a>
    ${NAV.map(([v, label, ic, key]) => `<a class="rail-item" href="#${v}" data-view="${v}" data-tip="${label} · press ${key}">${icon(ic, 22)}<span>${label}</span></a>`).join('')}
    <span class="grow"></span>
    <button class="rail-item rail-theme" id="themeBtn" data-act="theme"></button>`;
  applyTheme();
  $('#topbar').innerHTML = `
    <div class="chips" id="chips" role="group" aria-label="Channel filter"></div>
    <label class="search">${icon('search', 16)}<input id="search" type="search" placeholder="Search videos" aria-label="Search videos" autocomplete="off"></label>
    <span class="grow"></span>
    ${api.sample ? '<span class="sample-tag" title="Nothing here is saved to the server">🧪 Sample data · not saved</span>' : ''}
    <span class="yt-group" id="ytGroup"><button class="btn btn-ghost" id="ytBtn" data-act="yt-accounts" data-tip="YouTube accounts">${em('▶️')}<span>YouTube</span></button>
    <button class="btn btn-ghost icon-only" id="ytCheckBtn" data-act="yt-check" data-tip="Check YouTube: make this app agree with the channel" aria-label="Check YouTube">${icon('sync', 16)}<span class="sr">Check YouTube</span></button></span>
    <button class="btn btn-ghost warn-btn" id="warnBtn" data-act="warn-pop" aria-haspopup="true" aria-expanded="false" aria-label="Warnings">${em(EMOJI.warn)}<span id="warnCount">0</span></button>
    <div class="sync"><button class="btn btn-ghost" id="syncBtn" data-act="sync">${icon('sync', 16)}<span>Sync</span></button><span class="small faint" id="syncAgo"></span></div>
    <span class="clock num" id="clock"></span>`;
  $('#search').addEventListener('input', (e) => {
    S.search = e.target.value;
    if (parseHash().view !== 'library') go('library'); else notify();
  });
}

function updateTopbar() {
  if (!S.data) return;
  $('#chips').innerHTML = [['all', 'All', null], ...channels().map((c) => [c.id, c.name, c.color])].map(([id, name]) =>
    `<button class="chip-btn ${id !== 'all' ? `ch-${esc(id)}` : ''} ${S.channel === id ? 'is-on' : ''}" data-act="set-channel" data-id="${esc(id)}" aria-pressed="${S.channel === id}">${id === 'all' ? em('✨') : em(EMOJI.ch[id] || '🎬')}<span>${esc(name)}</span></button>`).join('');
  const root = document.documentElement;
  if (S.channel === 'all') delete root.dataset.mood; else root.dataset.mood = S.channel;
  $('#ytGroup').hidden = !channels().some((c) => ((c.platforms.youtube || {}).youtube_upload || {}).enabled);
  const ws = visibleWarnings();
  const worst = ws.some((w) => w.level === 'error') ? 'error' : ws.length ? 'warn' : 'none';
  const wb = $('#warnBtn');
  wb.className = `btn btn-ghost warn-btn is-${worst}`;
  $('#warnCount').textContent = ws.length;
  wb.setAttribute('aria-label', `${ws.length} warnings`);
  tickClock();
}

function tickClock() {
  if (!S.data) return;
  const tzs = [displayTz(), ...new Set(Object.values(S.data.config.channels).flatMap((c) => Object.values(c.platforms).map((p) => p.tz)).filter((z) => z !== displayTz()))];
  $('#clock').textContent = clockLine(tzs.slice(0, 2));
  $('#syncAgo').textContent = S.syncedAt ? `synced ${ago(S.syncedAt)}` : 'not synced yet';
}

// ---------- rendering ----------
let lastKey = '';
let lastHtml = '';

function skeleton(view) {
  const b = (h, w = '100%') => `<div class="skel" style="height:${h}px;width:${w}"></div>`;
  if (view === 'tonight') return `${b(48, '40%')}<div class="skel-gap"></div><div class="skel-cols">${b(520)}${b(520)}</div>`;
  if (view === 'pipeline') return `${b(40, '30%')}<div class="skel-gap"></div><div class="skel-cols">${b(480)}${b(480)}${b(480)}</div>`;
  if (view === 'home') return `${b(220)}<div class="skel-gap"></div><div class="skel-cols">${b(260)}${b(260)}${b(260)}</div><div class="skel-gap"></div>${b(420)}`;
  if (view === 'calendar') return `${b(40, '40%')}<div class="skel-gap"></div>${b(520)}`;
  return `${b(40, '30%')}<div class="skel-gap"></div>${b(360)}`;
}

function focusSig(el) {
  if (!el || !el.dataset || !el.dataset.act) return null;
  return ['act', 'id', 'p', 'date', 'box', 'at', 'key', 'i'].map((k) => (el.dataset[k] != null ? `[data-${k}="${CSS.escape(el.dataset[k])}"]` : '')).join('');
}

function render() {
  const route = parseHash();
  $$('.rail-item').forEach((a) => {
    const on_ = a.dataset.view === route.view;
    a.classList.toggle('is-on', on_);
    if (on_) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const rootEl = $('#view');
  const main = $('#main');
  if (!S.data) {
    if (S.error) {
      rootEl.innerHTML = `<div class="empty-state big"><h2>The app could not load its data</h2><p>${esc(S.error.message)}</p><button class="btn btn-primary" data-act="retry">Try again</button></div>`;
    } else {
      rootEl.innerHTML = `<div class="loading">${skeleton(route.view)}</div>`;
    }
    lastKey = ''; lastHtml = '';
    return;
  }
  updateTopbar();
  const key = `${route.view}|${route.arg || ''}`;
  const html = views[route.view].render(route);
  if (key !== lastKey || html !== lastHtml) {
    const sig = focusSig(document.activeElement);
    const inView = rootEl.contains(document.activeElement);
    const scroll = main.scrollTop;
    rootEl.innerHTML = html;
    rootEl.className = `view view-${route.view}${route.view !== lastKey.split('|')[0] ? ' view-enter' : ''}`;
    main.scrollTop = key === lastKey ? scroll : 0;
    if (inView && sig) { const again = rootEl.querySelector(sig); if (again) again.focus({ preventScroll: true }); }
    lastKey = key; lastHtml = html;
  }
  if (views[route.view].after) views[route.view].after(route, rootEl);
  syncDrawer(route);
}

setRouteHandler(() => { closePop(); render(); });
subscribe(render);

// ---------- shared actions ----------
onClick({
  'open-card': (el) => openCard(el.dataset.id, el.dataset.p || null),
  'pick-video': (el) => openPickVideo({
    channel: el.dataset.channel || el.dataset.ch, platform: el.dataset.platform || el.dataset.pf,
    kind: el.dataset.kind, at: el.dataset.at,
  }),
  'plan-item': (el) => openPickSlot(el.dataset.id, el.dataset.p),
  'set-channel': (el) => setChannel(el.dataset.id),
  retry: () => refresh({ force: true }),
  theme: () => {
    const i = THEMES.findIndex((t) => t[0] === theme);
    theme = THEMES[(i + 1) % THEMES.length][0];
    lsSet('cos.theme', theme);
    applyTheme();
  },
  sync: async (el) => {
    if (S.syncing) return;
    S.syncing = true;
    el.disabled = true;
    el.classList.add('is-busy');
    try {
      const r = await api.sync();
      adoptFull(r.state);
      const n = (x) => (Array.isArray(x) ? x.length : Number(x) || 0);
      let msg = `Sync done: ${n(r.added)} new, ${n(r.changed)} changed`;
      if (n(r.missing)) msg += `, ${n(r.missing)} missing`;
      if (n(r.skipped)) msg += `, ${n(r.skipped)} skipped`;
      toast(msg);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      S.syncing = false;
      el.disabled = false;
      el.classList.remove('is-busy');
    }
  },
});

// ---------- warnings popover ----------
function closePop() {
  const root = $('#pop-root');
  if (root.firstChild) root.innerHTML = '';
  const b = $('#warnBtn');
  if (b) b.setAttribute('aria-expanded', 'false');
}
const popOpen = () => !!$('#pop-root').firstChild;

onClick({
  'warn-pop': (el) => {
    if (popOpen()) { closePop(); return; }
    const ws = visibleWarnings();
    const r = el.getBoundingClientRect();
    const rows = ws.length ? ws.map((w, i) => `<button class="warn-row lvl-${esc(w.level)}" data-act="pop-warn" data-i="${i}"><span class="wicon">${em(w.level === 'error' ? EMOJI.error : w.level === 'info' ? EMOJI.info : EMOJI.warn)}</span><span>${esc(w.message)}</span></button>`).join('')
      : '<p class="muted pop-empty">Nothing needs you right now.</p>';
    $('#pop-root').innerHTML = `<div class="popover" style="top:${r.bottom + 8}px;right:${Math.max(8, window.innerWidth - r.right)}px" role="dialog" aria-label="Warnings"><div class="pop-head label">Warnings · ${ws.length}</div>${rows}</div>`;
    el.setAttribute('aria-expanded', 'true');
  },
  'pop-warn': (el) => {
    const w = visibleWarnings()[+el.dataset.i];
    closePop();
    if (!w) return;
    if (w.items && w.items.length) openCard(w.items[0]);
    else go('calendar', w.at ? dayOf(ms(w.at)) : null);
  },
});
document.addEventListener('mousedown', (e) => {
  if (popOpen() && !e.target.closest('.popover, #warnBtn')) closePop();
});

// ---------- tooltips ----------
const tip = $('#tip');
let tipTimer = 0;
function hideTip() { clearTimeout(tipTimer); tip.hidden = true; }
document.addEventListener('mouseover', (e) => {
  const el = e.target instanceof Element ? e.target.closest('[data-tip]') : null;
  clearTimeout(tipTimer);
  if (!el) { tip.hidden = true; return; }
  tipTimer = setTimeout(() => {
    if (!el.isConnected) return;
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = Math.min(Math.max(8, r.left + r.width / 2 - tw / 2), window.innerWidth - tw - 8);
    let y = r.top - th - 8;
    if (y < 8) y = r.bottom + 8;
    tip.style.left = `${x}px`; tip.style.top = `${y}px`;
  }, 300);
});
document.addEventListener('mousedown', hideTip);
document.addEventListener('scroll', hideTip, true);

// ---------- keyboard ----------
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (popOpen()) { closePop(); return; }
    if (hasModal()) { closeTop(); return; }
    if (drawerOpen()) { closeCard(); return; }
    return;
  }
  const a = document.activeElement;
  const typing = a && (a.matches('input:not([type=checkbox]):not([type=radio]), textarea, select') || a.isContentEditable);
  if (typing || e.ctrlKey || e.metaKey || e.altKey || hasModal()) return;
  if (e.key >= '1' && e.key <= '7') { go(VIEWS[+e.key - 1]); return; }
  if (e.key === 't' || e.key === 'T') {
    const v = parseHash().view;
    go(v === 'calendar' ? 'calendar' : 'home', null, { keepCard: true });
  }
});
// ---------- go ----------
buildFrame();
render();
window.addEventListener('hashchange', () => { closePop(); render(); });
window.addEventListener('focus', () => refresh());
setInterval(() => refresh(), 60000);
setInterval(() => { tickClock(); }, 15000);
refresh({ force: true });
