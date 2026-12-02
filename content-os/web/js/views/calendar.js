// Calendar: a week of lanes (one per channel · platform · kind) with big poster cards for planned, scheduled and
// posted videos, compact empty slots, collapsed lanes when there is nothing to do, and a ready tray to drag from.
// Month view: posters per day. Columns are IST days.

import { esc, lsGet, lsSet } from '../util.js';
import { icon } from '../ui/icons.js';
import { S, getItem, items, channels, platformLabel, chOk, postsOf, notify } from '../state.js';
import { go } from '../nav.js';
import { onClick, on } from '../ui/actions.js';
import { confirmBox } from '../ui/modal.js';
import { planAt } from '../ops.js';
import { stateWord, onYouTube } from '../ui/ytstate.js';
import { statusMini, stateOf } from '../ui/status.js';
import { poster, em, chEm, pfEm, EMOJI } from '../ui/poster.js';
import { getSlots } from '../api.js';
import { pickChips, pickRank, pickWords } from '../ui/picks.js';
import {
  addDays, mondayOf, todayYmd, ymd, ms, nowMs, clock, parts, dayShort, rangeLabel, dowOf, WD, MONTH, displayTz, zoneLabel,
} from '../time.js';

let trayOpen = null;
let trayQuery = '';
const slotCache = new Map(); // monday -> { slots, version }
const laneState = (() => { try { return JSON.parse(lsGet('cos.lanes', '{}')) || {}; } catch { return {}; } })();

// ---------- routing ----------
function mode(route) {
  const a = route.arg || '';
  if (a.startsWith('m/') && /^\d{4}-\d{2}$/.test(a.slice(2))) return { kind: 'month', ym: a.slice(2) };
  if (/^\d{4}-\d{2}-\d{2}$/.test(a)) return { kind: 'week', monday: mondayOf(a) };
  return { kind: 'week', monday: mondayOf(todayYmd()) };
}

// ---------- lanes ----------
function lanes() {
  const out = [];
  for (const ch of channels()) {
    if (!chOk(ch.id)) continue;
    for (const [pf, cfg] of Object.entries(ch.platforms)) {
      for (const [kind, spec] of Object.entries(cfg.slots || {})) {
        const word = kind === 'short' ? 'Shorts' : kind === 'long' ? 'Long videos' : cfg.label;
        const off = pf === 'youtube' && cfg.youtube_upload && cfg.youtube_upload.enabled === false;
        out.push({ key: `${ch.id}|${pf}|${kind}`, channel: ch.id, platform: pf, kind, label: word, chName: ch.name, times: [...spec.times].sort(), tz: cfg.tz, off });
      }
    }
  }
  return out;
}

const hhmmIn = (t, tz) => { const p = parts(t, tz); return `${String(p.hh).padStart(2, '0')}:${String(p.mm).padStart(2, '0')}`; };

function slotLabel(lane, hh, sampleAt) {
  if (sampleAt && lane.tz !== displayTz()) {
    const t = ms(sampleAt);
    const plus = ymd(t, displayTz()) > ymd(t, lane.tz) ? ' +1' : ymd(t, displayTz()) < ymd(t, lane.tz) ? ' −1' : '';
    return { main: `${clock(t, displayTz())}${plus}`, sub: `${clock(t, lane.tz)} ${zoneLabel(lane.tz)}` };
  }
  const [h, m] = hh.split(':').map(Number);
  return { main: `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`, sub: '' };
}

function cellAttrs(lane, at, state) {
  return `data-cell data-state="${state}" data-ch="${esc(lane.channel)}" data-pf="${esc(lane.platform)}" data-kind="${esc(lane.kind)}" ${at ? `data-at="${esc(at)}"` : ''}`;
}

/** A big poster card for a planned / scheduled / posted video. */
function card(item, platform, at, lane, { offSlot = false } = {}) {
  const post = item.posts[platform];
  const s = stateOf(item, platform);
  const drag = post.status !== 'posted';
  const overdue = (post.status === 'planned' || post.status === 'scheduled') && ms(at) < nowMs();
  return `<div class="cc cell st-${esc(s.key)} ch-${esc(item.channel)} ${overdue ? 'is-overdue' : ''} ${item.kind === 'long' ? 'is-long' : ''}" ${cellAttrs(lane, offSlot ? null : at, offSlot ? 'other' : 'taken')}
      ${drag ? `draggable="true" data-drag-id="${esc(item.id)}" data-drag-p="${esc(platform)}"` : ''} data-title="${esc(item.title)}">
    <button class="cc-main" data-act="open-card" data-id="${esc(item.id)}" data-p="${esc(platform)}" aria-label="${esc(item.title)}, ${esc(clock(ms(at), displayTz()))}, ${esc(stateWord(item, platform))}">
      <span class="cc-pic">${poster(item, { size: 'sm', fill: true })}
        <span class="cc-time num">${esc(clock(ms(at), displayTz()))}</span>
        <span class="cc-st" title="${esc(s.word)}">${em(s.emoji)}<span>${esc(s.word)}</span></span></span>
      <span class="cc-title">${esc(item.title)}</span>${post.status === 'posted' ? '' : pickChips(item, { cls: 'pk-sm' })}</button>
    ${statusMini(item, platform, { state: false, cls: 'scs-card' })}</div>`;
}

function weekView(monday) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const today = todayYmd();
  const cache = slotCache.get(monday);
  const slots = cache ? cache.slots : null;
  const chal = S.data.challenge;
  const dayN = new Map(chal.days.map((d) => [d.date, d.n]));
  const head = '<div class="wk-corner"></div>' + days.map((d) => `<div class="wk-dayhead ${d === today ? 'is-today' : ''} ${d < today ? 'is-past' : ''}">
      <span class="wd">${d === today ? `${em(EMOJI.today)}Today` : WD[dowOf(d)]}</span><span class="wn num-display">${+d.slice(8)}</span>${dayN.has(d) ? `<span class="wday">Day ${dayN.get(d)}</span>` : ''}</div>`).join('');
  if (!slots) return `<div class="week">${head}<div class="wk-skel">${Array.from({ length: 4 }, () => '<div class="skel skel-lane"></div>').join('')}</div></div>`;

  let body = '';
  for (const lane of lanes()) {
    const mine = slots.filter((s) => s.channel === lane.channel && s.platform === lane.platform && s.kind === lane.kind);
    const slotMinutes = new Set(mine.map((s) => Math.floor(ms(s.at) / 60000)));
    const off = items().filter((it) => it.channel === lane.channel && it.kind === lane.kind && it.posts[lane.platform]).map((it) => {
      const post = it.posts[lane.platform];
      if (!['planned', 'scheduled', 'posted'].includes(post.status)) return null;
      const at = post.status === 'posted' ? (post.posted_at || post.at) : post.at;
      if (!at || slotMinutes.has(Math.floor(ms(at) / 60000))) return null;
      const d = ymd(ms(at), displayTz());
      return d >= monday && d <= days[6] ? { it, at, d } : null;
    }).filter(Boolean);
    const filled = mine.filter((s) => s.item_id && getItem(s.item_id)).length + off.length;
    const open = mine.filter((s) => !s.item_id && ms(s.at) > nowMs()).length;
    const auto = filled === 0 && (lane.off || !mine.length) ? 'closed' : 'open';
    const st = laneState[lane.key] || auto;
    const sample = (hh) => mine.find((s) => hhmmIn(ms(s.at), lane.tz) === hh);
    const times = lane.times.map((hh) => { const l = slotLabel(lane, hh, sample(hh) && sample(hh).at); return `<span class="lane-time" ${l.sub ? `data-tip="${esc(l.sub)}"` : ''}>${esc(l.main)}</span>`; }).join('');
    const label = `<div class="lane-label ch-${esc(lane.channel)}">
        <button class="lane-toggle" data-act="lane-toggle" data-key="${esc(lane.key)}" data-now="${st}" aria-expanded="${st === 'open'}" aria-label="${st === 'open' ? 'Collapse' : 'Expand'} ${esc(lane.chName)} ${esc(lane.label)}">${icon(st === 'open' ? 'chevron-down' : 'chevron-right', 14)}</button>
        <div class="lane-name">${chEm(lane.channel)}<b>${esc(lane.chName)}</b></div>
        <div class="lane-pf">${pfEm(lane.platform)}${esc(lane.label)}</div>
        <div class="lane-times">${times}</div>
        <div class="lane-count small faint">${filled} lined up${open ? ` · ${open} open` : ''}</div></div>`;
    if (st === 'closed') {
      const why = lane.off ? 'YouTube sending is off for this channel' : !mine.length ? 'No slots this week' : 'Nothing lined up yet';
      body += `<div class="lane is-closed">${label}<div class="lane-folded"><span>${esc(why)}${open ? ` · ${open} open ${open === 1 ? 'slot' : 'slots'}` : ''}</span>
        <button class="btn btn-sm" data-act="lane-toggle" data-key="${esc(lane.key)}" data-now="closed">Show the slots</button></div></div>`;
      continue;
    }
    let cells = '';
    for (const d of days) {
      const entries = [];
      for (const s of mine) {
        if (ymd(ms(s.at), displayTz()) !== d) continue;
        const it = s.item_id ? getItem(s.item_id) : null;
        if (it && it.posts[lane.platform]) entries.push({ at: s.at, html: card(it, lane.platform, s.at, lane) });
        else if (ms(s.at) < nowMs()) entries.push({ at: s.at, html: `<div class="slot-past cell" ${cellAttrs(lane, s.at, 'past')}><span class="num">${esc(clock(ms(s.at), displayTz()))}</span> –</div>` });
        else entries.push({ at: s.at, html: `<button class="slot-open cell" data-act="pick-video" ${cellAttrs(lane, s.at, 'empty')} data-channel="${esc(lane.channel)}" data-platform="${esc(lane.platform)}" aria-label="Plan a video for ${esc(platformLabel(lane.channel, lane.platform))}, ${esc(dayShort(d))}, ${esc(clock(ms(s.at), displayTz()))}">${icon('plus', 14)}<span class="num">${esc(clock(ms(s.at), displayTz()))}</span></button>` });
      }
      for (const o of off) if (o.d === d) entries.push({ at: o.at, html: card(o.it, lane.platform, o.at, lane, { offSlot: true }) });
      entries.sort((a, b) => ms(a.at) - ms(b.at));
      cells += `<div class="lane-day ${d === today ? 'is-today' : ''}">${entries.map((e) => e.html).join('')}</div>`;
    }
    body += `<div class="lane ch-${esc(lane.channel)}">${label}${cells}</div>`;
  }
  return `<div class="week">${head}${body}</div>`;
}

function trayHtml() {
  const q = trayQuery.trim().toLowerCase();
  const list = items().filter((it) => chOk(it.channel) && !it.missing && it.shelf !== 'old' && postsOf(it).some(([, p]) => p.status === 'ready'))
    .filter((it) => !q || it.title.toLowerCase().includes(q) || pickWords(it).includes(q))
    .sort((a, b) => pickRank(a) - pickRank(b) || (b.made || '').localeCompare(a.made || '') || b.id.localeCompare(a.id));
  let html = '';
  for (const ch of channels()) {
    const mine = list.filter((it) => it.channel === ch.id);
    if (!mine.length) continue;
    html += `<div class="tray-group ch-${esc(ch.id)}"><div class="tray-head">${chEm(ch.id)}<b>${esc(ch.name)}</b><span class="count-pill">${mine.length}</span></div><div class="tray-grid">${mine.map((it) => {
      const need = postsOf(it).filter(([, p]) => p.status === 'ready').map(([k]) => EMOJI.pf[k] || k);
      const first = postsOf(it).find(([, p]) => p.status === 'ready')[0];
      return `<div class="tray-card" draggable="true" data-drag-id="${esc(it.id)}" data-title="${esc(it.title)}">
        <button class="tray-main" data-act="plan-item" data-id="${esc(it.id)}" data-p="${esc(first)}" data-tip="Drag onto a slot, or press to pick one" aria-label="Plan ${esc(it.title)}">
          <span class="tray-pic">${poster(it, { size: 'sm', fill: true })}<span class="tray-need" aria-hidden="true">${need.join(' ')}</span></span>
          <span class="tray-title">${esc(it.title)}</span>${pickChips(it, { cls: 'pk-sm' })}</button></div>`;
    }).join('')}</div></div>`;
  }
  return `<div class="tray-top"><h3>${em(EMOJI.st.ready)}Ready to plan</h3><p class="small faint">Drag a poster onto a slot. Best bets come first.</p>
    <label class="search tray-search">${icon('search', 14)}<input type="search" placeholder="Filter: a title, best, afternoon…" aria-label="Filter the ready tray" value="${esc(trayQuery)}" data-act="tray-q"></label></div>
    <div class="tray-body">${html || `<p class="calm small">${em('🎉')}${q ? 'No ready video matches.' : 'Nothing is ready without a slot.'}</p>`}</div>`;
}

// ---------- month ----------
function monthView(ym) {
  const [y, m] = ym.split('-').map(Number);
  const start = mondayOf(`${ym}-01`);
  const today = todayYmd();
  const dayN = new Map(S.data.challenge.days.map((d) => [d.date, d]));
  const by = new Map();
  for (const it of items()) {
    if (!chOk(it.channel)) continue;
    for (const [pf, post] of postsOf(it)) {
      if (!['planned', 'scheduled', 'posted'].includes(post.status)) continue;
      const at = post.status === 'posted' ? (post.posted_at || post.at) : post.at;
      if (!at) continue;
      const d = ymd(ms(at), displayTz());
      if (!by.has(d)) by.set(d, []);
      by.get(d).push({ it, pf, post, at });
    }
  }
  const lastOfMonth = addDays(`${y + (m === 12 ? 1 : 0)}-${String(m === 12 ? 1 : m + 1).padStart(2, '0')}-01`, -1);
  const weeks = Math.ceil((Math.round((Date.UTC(+lastOfMonth.slice(0, 4), +lastOfMonth.slice(5, 7) - 1, +lastOfMonth.slice(8)) - Date.UTC(+start.slice(0, 4), +start.slice(5, 7) - 1, +start.slice(8))) / 86400000) + 1) / 7);
  let cells = '';
  for (let i = 0; i < weeks * 7; i++) {
    const d = addDays(start, i);
    const inMonth = d.slice(0, 7) === ym;
    const posts = (by.get(d) || []).sort((a, b) => ms(a.at) - ms(b.at));
    const tip = posts.map((o) => `${clock(ms(o.at), displayTz())} ${o.it.title} (${stateWord(o.it, o.pf)})`).join('\n');
    const cd = dayN.get(d);
    const shown = posts.slice(0, 4);
    cells += `<button class="mcell ${inMonth ? '' : 'is-out'} ${d === today ? 'is-today' : ''} ${d < today ? 'is-past' : ''} ${cd ? `cs-${cd.state}` : ''}" data-act="cal-day" data-date="${esc(d)}" ${tip ? `data-tip="${esc(tip)}"` : ''} aria-label="${esc(dayShort(d))}, ${posts.length} posts">
      <span class="mc-top"><span class="mc-date num-display">${+d.slice(8)}</span>${cd ? `<span class="mc-day">${cd.state === 'done' ? '✅ ' : ''}Day ${cd.n}</span>` : ''}</span>
      <span class="mc-posters">${shown.map((o) => `<span class="mc-p st-${esc(stateOf(o.it, o.pf).key)}" data-title="${esc(o.it.title)}">${poster(o.it, { size: 'xs', fill: true })}</span>`).join('')}${posts.length > 4 ? `<span class="mc-more">+${posts.length - 4}</span>` : ''}</span></button>`;
  }
  return `<div class="month"><div class="month-head">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => `<span>${w}</span>`).join('')}</div><div class="month-grid">${cells}</div></div>`;
}

// ---------- the view ----------
export function render(route) {
  const md = mode(route);
  if (trayOpen === null) trayOpen = lsGet('cos.tray', window.innerWidth >= 1280 ? '1' : '0') === '1';
  let title, nav, main;
  if (md.kind === 'week') {
    title = rangeLabel(md.monday, addDays(md.monday, 6));
    nav = { prev: addDays(md.monday, -7), next: addDays(md.monday, 7) };
    main = weekView(md.monday);
  } else {
    const [y, m] = md.ym.split('-').map(Number);
    title = `${MONTH[m - 1]} ${y}`;
    const pv = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
    const nx = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
    nav = { prev: `m/${pv}`, next: `m/${nx}` };
    main = monthView(md.ym);
  }
  const readyN = items().filter((it) => chOk(it.channel) && !it.missing && it.shelf !== 'old' && postsOf(it).some(([, p]) => p.status === 'ready')).length;
  const weekArg = md.kind === 'week' ? md.monday : `${md.ym}-01`;
  const isThis = md.kind === 'week' ? md.monday === mondayOf(todayYmd()) : md.ym === todayYmd().slice(0, 7);
  const legend = ['planned', 'scheduled', 'posted'].map((k) => `<span class="lg st-${k}"><i></i>${em(EMOJI.st[k])}${k === 'planned' ? 'Planned' : k === 'scheduled' ? 'Scheduled' : 'Posted'}</span>`).join('');
  return `<div class="cal-head">
      <div class="cal-nav">
        <button class="icon-btn" data-act="cal-go" data-arg="${esc(nav.prev)}" aria-label="Previous ${md.kind}">${icon('chevron-left', 18)}</button>
        <button class="btn btn-sm ${isThis ? 'is-on' : ''}" data-act="cal-go" data-arg="${md.kind === 'month' ? `m/${esc(todayYmd().slice(0, 7))}` : ''}">${em(EMOJI.today)}${md.kind === 'week' ? 'This week' : 'This month'}</button>
        <button class="icon-btn" data-act="cal-go" data-arg="${esc(nav.next)}" aria-label="Next ${md.kind}">${icon('chevron-right', 18)}</button>
        <h1 class="cal-title">${esc(title)}</h1></div>
      <div class="cal-tools"><span class="legend-inline small">${legend}</span>
        <div class="seg-switch" role="group" aria-label="Calendar view">
          <button class="${md.kind === 'week' ? 'is-on' : ''}" aria-pressed="${md.kind === 'week'}" data-act="cal-go" data-arg="${md.kind === 'week' ? esc(md.monday) : esc(mondayOf(`${md.ym}-01`))}">Week</button>
          <button class="${md.kind === 'month' ? 'is-on' : ''}" aria-pressed="${md.kind === 'month'}" data-act="cal-go" data-arg="m/${esc(weekArg.slice(0, 7))}">Month</button></div>
        ${md.kind === 'week' ? `<button class="btn btn-sm ${trayOpen ? 'is-on' : ''}" data-act="tray-toggle" aria-pressed="${trayOpen}">${em(EMOJI.st.ready)}Ready tray <span class="count-pill">${readyN}</span></button>` : ''}
      </div></div>
    <div class="cal ${md.kind === 'week' && trayOpen ? 'has-tray' : ''}">
      <div class="cal-main">${main}</div>
      ${md.kind === 'week' && trayOpen ? `<aside class="tray" aria-label="Ready tray">${trayHtml()}</aside>` : ''}
    </div>`;
}

export function after(route) {
  const md = mode(route);
  if (md.kind !== 'week') return;
  const c = slotCache.get(md.monday);
  if (c && c.version === S.version) return;
  const key = md.monday;
  const ver = S.version;
  getSlots(addDays(md.monday, -1), 9).then((r) => {
    const mine = (r.slots || []).filter((s) => { const d = ymd(ms(s.at), displayTz()); return d >= md.monday && d <= addDays(md.monday, 6); });
    slotCache.set(key, { slots: mine, version: ver });
    notify();
  }).catch(() => {
    if (!slotCache.get(key)) slotCache.set(key, { slots: [], version: ver });
    import('../ui/toast.js').then((m) => m.toast('The calendar slots could not be loaded.', 'error'));
  });
}

// ---------- events ----------
onClick({
  'cal-go': (el) => go('calendar', el.dataset.arg || null, { keepCard: true }),
  'cal-day': (el) => go('calendar', el.dataset.date, { keepCard: true }),
  'tray-toggle': () => { trayOpen = !trayOpen; lsSet('cos.tray', trayOpen ? '1' : '0'); notify(); },
  'lane-toggle': (el) => {
    laneState[el.dataset.key] = el.dataset.now === 'open' ? 'closed' : 'open';
    lsSet('cos.lanes', JSON.stringify(laneState));
    notify();
  },
});
on('input', 'tray-q', (el) => {
  trayQuery = el.value;
  const body = document.querySelector('.tray');
  if (body) {
    body.innerHTML = trayHtml();
    const i = body.querySelector('[data-act="tray-q"]');
    if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
});

// ---------- drag and drop ----------
let drag = null;

function canDrop(cell) {
  if (!drag || cell.dataset.state !== 'empty') return false;
  const it = getItem(drag.id);
  if (!it || it.channel !== cell.dataset.ch || it.kind !== cell.dataset.kind) return false;
  const post = it.posts[cell.dataset.pf];
  if (!post) return false;
  if (drag.p) return drag.p === cell.dataset.pf && ['planned', 'scheduled'].includes(post.status);
  return post.status === 'ready';
}

document.addEventListener('dragstart', (e) => {
  const c = e.target instanceof Element ? e.target.closest('[data-drag-id]') : null;
  if (!c) return;
  drag = { id: c.dataset.dragId, p: c.dataset.dragP || null };
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', drag.id);
  c.classList.add('is-lifted');
  document.body.classList.add('is-dragging');
  document.querySelectorAll('.cell[data-cell]').forEach((cell) => cell.classList.toggle('is-target', canDrop(cell)));
});

function endDrag() {
  drag = null;
  document.body.classList.remove('is-dragging');
  document.querySelectorAll('.is-lifted').forEach((c) => c.classList.remove('is-lifted'));
  document.querySelectorAll('.cell.is-target, .cell.is-over').forEach((c) => c.classList.remove('is-target', 'is-over'));
}
document.addEventListener('dragend', endDrag);

document.addEventListener('dragover', (e) => {
  const cell = e.target instanceof Element ? e.target.closest('.cell[data-cell]') : null;
  if (!drag || !cell) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = canDrop(cell) ? 'move' : 'none';
});
document.addEventListener('dragenter', (e) => {
  const cell = e.target instanceof Element ? e.target.closest('.cell[data-cell]') : null;
  document.querySelectorAll('.cell.is-over').forEach((c) => { if (c !== cell) c.classList.remove('is-over'); });
  if (drag && cell && canDrop(cell)) cell.classList.add('is-over');
});

document.addEventListener('drop', async (e) => {
  const cell = e.target instanceof Element ? e.target.closest('.cell[data-cell]') : null;
  if (!drag || !cell) return;
  e.preventDefault();
  const d = drag;
  const ok = canDrop(cell);
  endDrag();
  if (!ok) {
    cell.classList.remove('shake');
    void cell.offsetWidth;
    cell.classList.add('shake');
    setTimeout(() => cell.classList.remove('shake'), 260);
    return;
  }
  const it = getItem(d.id);
  const platform = d.p || cell.dataset.pf;
  if (d.p && it.posts[d.p].status === 'scheduled' && !(d.p === 'youtube' && onYouTube(it.posts[d.p]))) {
    const yes = await confirmBox('Move this video?', 'This is already scheduled on the platform. Move it here too?', 'Move it');
    if (!yes) return;
  }
  await planAt(d.id, platform, cell.dataset.at);
});

