// Library: every video as a visual board, grouped by what it needs next (ready to plan, planned, scheduled,
// posted, making), with filters, search, sort, a list layout, and quick actions on every card.

import { esc, dur, lsGet, lsSet } from '../util.js';
import { icon } from '../ui/icons.js';
import { S, items, platformLabel, chOk, postsOf, setChannel, notify } from '../state.js';
import { onClick, onChange } from '../ui/actions.js';
import { statusMini, stateOf } from '../ui/status.js';
import { poster, em, chEm, pfEm, EMOJI } from '../ui/poster.js';
import { ms, ymd, dayShort, clock, displayTz, dateShort } from '../time.js';

const F = { group: '', kind: '', sort: 'made', dir: -1, showOld: false, layout: lsGet('cos.libLayout', 'board') };
export function setFilter(obj) { Object.assign(F, { group: '', kind: '', showOld: false }, obj); }

const KIND = { reel: 'Reel', short: 'Short', long: 'Long' };
const GROUPS = [
  ['ready', '🎞️', 'Ready to plan', 'Made and waiting for a slot.'],
  ['planned', EMOJI.st.planned, 'Planned · to schedule', 'In a slot. Schedule them on the platform next.'],
  ['scheduled', EMOJI.st.scheduled, 'Scheduled · On YouTube', 'Waiting to go live by themselves.'],
  ['posted', EMOJI.st.posted, 'Posted', 'Live everywhere they were planned.'],
  ['making', EMOJI.st.making, 'Making', 'Still in the engine.'],
  ['skipped', EMOJI.st.skipped, 'Skipped', 'Not going out.'],
  ['missing', EMOJI.warn, 'Folder not found', 'Moved or renamed on disk. Press Sync.'],
];

/** The group an item belongs to: the most actionable status among its posts. */
export function groupOf(it) {
  if (it.missing) return 'missing';
  const sts = postsOf(it).map(([, p]) => p.status);
  for (const k of ['ready', 'planned', 'scheduled', 'posted', 'making']) if (sts.includes(k)) return k;
  return 'skipped';
}

/** The post to act on first for an item (the one its group came from). */
function leadPost(it) {
  const g = groupOf(it);
  const hit = postsOf(it).find(([, p]) => p.status === g);
  return (hit || postsOf(it)[0] || [null])[0];
}

function whenOf(it) {
  const ps = postsOf(it).map(([, p]) => p);
  const live = ps.filter((p) => (p.status === 'planned' || p.status === 'scheduled') && p.at).sort((a, b) => ms(a.at) - ms(b.at));
  if (live.length) return live[0].at;
  const done = ps.filter((p) => p.status === 'posted' && (p.posted_at || p.at)).map((p) => p.posted_at || p.at).sort();
  return done.length ? done[done.length - 1] : null;
}

const SORTS = [['made', 'Newest made'], ['when', 'Next date'], ['title', 'Title'], ['length', 'Length']];
const SORTERS = {
  title: (a, b) => a.title.localeCompare(b.title),
  length: (a, b) => (a.duration_s || 0) - (b.duration_s || 0),
  when: (a, b) => (whenOf(a) ? ms(whenOf(a)) : 9e15) - (whenOf(b) ? ms(whenOf(b)) : 9e15),
  made: (a, b) => (a.made || '').localeCompare(b.made || '') || a.id.localeCompare(b.id),
};

function base() {
  const q = S.search.trim().toLowerCase();
  let list = items().filter((it) => chOk(it.channel));
  if (!F.showOld) list = list.filter((it) => it.shelf !== 'old');
  if (F.kind) list = list.filter((it) => it.kind === F.kind);
  if (q) list = list.filter((it) => it.title.toLowerCase().includes(q) || it.id.toLowerCase().includes(q) || String((it.source || {}).dir || '').toLowerCase().includes(q));
  const cmp = SORTERS[F.sort] || SORTERS.made;
  const dir = F.sort === 'when' ? 1 : F.dir;
  return list.sort((a, b) => cmp(a, b) * dir);
}

function postLine(it, p, post) {
  const s = stateOf(it, p);
  const at = post.status === 'posted' ? (post.posted_at || post.at) : post.at;
  const when = at && ['planned', 'scheduled', 'posted'].includes(post.status) ? ` · ${dayShort(ymd(ms(at), displayTz()))}, ${clock(ms(at), displayTz())}` : '';
  return `<span class="lp st-${esc(s.key)}" title="${esc(platformLabel(it.channel, p))}: ${esc(s.word)}">${pfEm(p)}<b>${esc(s.word)}</b><span class="faint num">${esc(when)}</span></span>`;
}

// A video still in Making says why (the engine's blocked_by), so a rendered file does not look finished.
function blockedLine(it) {
  const pr = it.production || {};
  if (groupOf(it) !== 'making' || !pr.blocked_by) return '';
  return `<div class="lc-block small" title="${esc(pr.blocked_by)}${pr.next ? ` · Next: ${esc(pr.next)}` : ''}">${em('⛔')}<span>Blocked: ${esc(pr.blocked_by)}</span></div>`;
}

function libCard(it) {
  const lead = leadPost(it);
  const idPart = it.id.split(':')[1] || it.id;
  const made = it.made ? `Made ${dateShort(it.made)}` : '';
  return `<article class="lc ch-${esc(it.channel)} ${it.missing ? 'is-missing' : ''} ${it.kind === 'long' ? 'is-long' : ''}" data-title="${esc(it.title)}">
    <button class="lc-pic" data-act="open-card" data-id="${esc(it.id)}" ${lead ? `data-p="${esc(lead)}"` : ''} aria-label="Open ${esc(it.title)}">
      ${poster(it, { size: 'md', fill: true })}
      <span class="lc-ch" aria-hidden="true">${EMOJI.ch[it.channel] || '🎬'}</span>
      <span class="lc-kind">${esc(KIND[it.kind] || it.kind)}</span><span class="lc-len num">${esc(dur(it.duration_s))}</span></button>
    <div class="lc-body">
      <button class="lc-title" data-act="open-card" data-id="${esc(it.id)}" ${lead ? `data-p="${esc(lead)}"` : ''}>${esc(it.title)}</button>
      <div class="lc-meta small faint"><span>${esc(made)}</span><span class="mono" title="${esc(idPart)}">${esc(idPart)}</span></div>
      ${blockedLine(it)}
      <div class="lc-posts">${postsOf(it).map(([p, post]) => postLine(it, p, post)).join('')}</div>
      <div class="lc-actions">${lead && !it.missing ? statusMini(it, lead, { state: false, cls: 'scs-lib' }) : ''}
        ${it.missing ? '' : `<button class="icon-btn sm" data-act="open-path" data-what="folder" data-id="${esc(it.id)}" data-tip="Open the folder" aria-label="Open the folder of ${esc(it.title)}">${icon('folder', 16)}</button>`}</div>
    </div></article>`;
}

function listRow(it) {
  const w = whenOf(it);
  return `<tr class="${it.missing ? 'is-missing' : ''}" data-act="open-card" data-id="${esc(it.id)}" data-title="${esc(it.title)}">
    <td class="c-thumb"><span class="lr-pic">${poster(it, { size: 'xs', fill: true })}</span></td>
    <td class="c-title"><button class="row-title" data-act="open-card" data-id="${esc(it.id)}">${esc(it.title)}</button>
      <div class="small faint mono">${esc(it.id.split(':')[1] || it.id)}${it.missing ? ' · <span class="alert-text">Folder not found</span>' : ''}</div></td>
    <td>${chEm(it.channel)}<span class="small">${esc(KIND[it.kind] || it.kind)}</span></td>
    <td class="num small">${esc(dur(it.duration_s))}</td>
    <td class="c-status">${postsOf(it).map(([p, post]) => postLine(it, p, post)).join('')}</td>
    <td class="num small">${w ? `${esc(dayShort(ymd(ms(w), displayTz())))}<br><span class="muted">${esc(clock(ms(w), displayTz()))}</span>` : '<span class="faint">–</span>'}</td>
    <td class="c-act">${it.missing ? '' : `<button class="icon-btn sm" data-act="open-path" data-what="folder" data-id="${esc(it.id)}" aria-label="Open the folder of ${esc(it.title)}">${icon('folder', 16)}</button>`}</td></tr>`;
}

export function render() {
  const all = base();
  const counts = Object.fromEntries(GROUPS.map(([k]) => [k, 0]));
  for (const it of all) counts[groupOf(it)]++;
  const list = F.group ? all.filter((it) => groupOf(it) === F.group) : all;
  const tabs = [['', '✨', 'All', all.length], ...GROUPS.filter(([k]) => counts[k] || F.group === k).map(([k, e, l]) => [k, e, l.split(' · ')[0], counts[k]])]
    .map(([k, e, l, n]) => `<button class="gtab ${F.group === k ? 'is-on' : ''} ${k ? `st-${k}` : ''}" data-act="lib-group" data-g="${k}" aria-pressed="${F.group === k}">${em(e)}<span>${esc(l)}</span><span class="count-pill">${n}</span></button>`).join('');
  const kinds = [['', 'All'], ['reel', 'Reels'], ['short', 'Shorts'], ['long', 'Long']].map(([k, l]) =>
    `<button class="${F.kind === k ? 'is-on' : ''}" aria-pressed="${F.kind === k}" data-act="lib-kind" data-k="${k}">${l}</button>`).join('');
  const tools = `<div class="lib-tools">
      <div class="seg-switch" role="group" aria-label="Kind">${kinds}</div>
      <label class="sort">${icon('sort', 14)}<span class="sr">Sort</span><select class="input select" data-act="lib-sort" aria-label="Sort">${SORTS.map(([v, l]) => `<option value="${v}" ${F.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="switch"><input type="checkbox" data-act="lib-old" ${F.showOld ? 'checked' : ''}><span class="tick-box sm">${icon('check', 12)}</span><span>Show old</span></label>
      <span class="grow"></span>
      ${S.search ? `<span class="search-note small">Search: “${esc(S.search)}” <button class="btn-link" data-act="clear-search">Clear</button></span>` : ''}
      <div class="seg-switch" role="group" aria-label="Layout">
        <button class="${F.layout === 'board' ? 'is-on' : ''}" aria-pressed="${F.layout === 'board'}" data-act="lib-layout" data-l="board" aria-label="Board">${icon('grid', 16)}</button>
        <button class="${F.layout === 'list' ? 'is-on' : ''}" aria-pressed="${F.layout === 'list'}" data-act="lib-layout" data-l="list" aria-label="List">${icon('list', 16)}</button></div>
    </div>`;
  let body;
  if (!items().length) body = `<div class="empty-state"><p>${em('📦')}No videos yet. Press Sync.</p></div>`;
  else if (!list.length) body = `<div class="empty-state"><p>No video matches these filters.</p><button class="btn" data-act="lib-reset">Reset filters</button></div>`;
  else if (F.layout === 'list') {
    body = `<div class="table-wrap"><table class="lib"><thead><tr><th></th><th>Title</th><th>Channel</th><th class="num">Length</th><th>Status</th><th class="num">When</th><th></th></tr></thead>
      <tbody>${list.map(listRow).join('')}</tbody></table></div>`;
  } else {
    const groups = F.group ? GROUPS.filter(([k]) => k === F.group) : GROUPS;
    body = groups.map(([k, e, l, sub]) => {
      const mine = list.filter((it) => groupOf(it) === k);
      if (!mine.length) return '';
      return `<section class="lib-group st-${k}"><div class="lg-head"><h2>${em(e)}${esc(l)}</h2><span class="count-pill">${mine.length}</span><span class="small faint">${esc(sub)}</span></div>
        <div class="lib-grid">${mine.map(libCard).join('')}</div></section>`;
    }).join('');
  }
  const n = (k) => counts[k] || 0;
  return `<div class="view-head"><h1>${em('🎬')}Library</h1><p class="muted">${all.length} videos · ${n('ready')} ready to plan · ${n('planned')} planned · ${n('scheduled')} scheduled · ${n('posted')} posted</p></div>
    <div class="gtabs" role="group" aria-label="Group">${tabs}</div>${tools}${body}`;
}

onClick({
  'lib-group': (el) => { F.group = el.dataset.g; notify(); },
  'lib-kind': (el) => { F.kind = el.dataset.k; notify(); },
  'lib-layout': (el) => { F.layout = el.dataset.l; lsSet('cos.libLayout', F.layout); notify(); },
  'lib-reset': () => { setFilter({}); S.search = ''; const i = document.getElementById('search'); if (i) i.value = ''; setChannel('all'); },
  'clear-search': () => { S.search = ''; const i = document.getElementById('search'); if (i) i.value = ''; notify(); },
});
onChange({
  'lib-sort': (el) => { F.sort = el.value; F.dir = el.value === 'made' ? -1 : 1; notify(); },
  'lib-old': (el) => { F.showOld = el.checked; notify(); },
});
