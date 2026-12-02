// "Numbers": the rows of stats a post has, and the small "Add numbers" form. Used by the card and the Posted view.

import { esc, num } from '../util.js';
import { icon } from './icons.js';
import { full } from '../time.js';
import { onClick } from './actions.js';
import { saveStats } from '../ops.js';
import { notify } from '../state.js';

const FIELDS = [
  ['views', 'Views'], ['likes', 'Likes'], ['comments', 'Comments'], ['saves', 'Saves'],
  ['shares', 'Shares'], ['follows', 'Follows'], ['avg_watch_s', 'Avg watch (s)'], ['skip_pct', 'Skip %'],
];
const open = new Set();
const key = (id, p) => `${id}|${p}`;
export const formOpen = (id, p) => open.has(key(id, p));

export function latest(post) {
  const rows = (post && post.stats) || [];
  return rows.length ? rows[rows.length - 1] : null;
}

/** A compact row of the latest numbers. */
export function statsLine(row) {
  if (!row) return '<span class="faint">No numbers yet</span>';
  const bits = [];
  const add = (v, label, fmt) => { if (v != null) bits.push(`<span class="stat"><b>${fmt ? fmt(v) : num(v)}</b> ${label}</span>`); };
  add(row.views, 'views'); add(row.likes, 'likes'); add(row.comments, 'comments'); add(row.saves, 'saves');
  add(row.shares, 'shares'); add(row.follows, 'follows');
  add(row.avg_watch_s, 'avg watch', (v) => `${v} s`); add(row.skip_pct, 'skip', (v) => `${v}%`);
  return bits.length ? bits.join('') : '<span class="faint">Empty row</span>';
}

export function statsBlock(item, platform, { history = true } = {}) {
  const post = item.posts[platform];
  const rows = (post.stats || []).slice().reverse();
  const id = esc(item.id), p = esc(platform);
  let html = '';
  if (history && rows.length) {
    html += rows.map((r) => `<div class="stats-row"><span class="small muted">${esc(r.taken_at ? full(r.taken_at) : '')}</span><div class="stats-line">${statsLine(r)}</div></div>`).join('');
  } else if (!history) {
    html += `<div class="stats-line">${statsLine(latest(post))}</div>`;
  } else {
    html += '<p class="muted small">No numbers yet.</p>';
  }
  if (formOpen(item.id, platform)) {
    html += `<form class="stats-form" data-id="${id}" data-p="${p}" novalidate>
      <div class="stats-grid">${FIELDS.map(([k, l]) => `<label class="field"><span class="label">${l}</span><input class="input" inputmode="decimal" name="${k}" autocomplete="off"></label>`).join('')}</div>
      <div class="row-end"><button type="button" class="btn btn-quiet" data-act="stats-cancel" data-id="${id}" data-p="${p}">Cancel</button>
      <button type="button" class="btn btn-primary" data-act="stats-save" data-id="${id}" data-p="${p}">Save numbers</button></div></form>`;
  } else {
    html += `<button class="btn btn-sm" data-act="stats-open" data-id="${id}" data-p="${p}">${icon('plus', 14)} Add numbers</button>`;
  }
  return html;
}

onClick({
  'stats-open': (el) => { open.add(key(el.dataset.id, el.dataset.p)); notify(); },
  'stats-cancel': (el) => { open.delete(key(el.dataset.id, el.dataset.p)); notify(); },
  'stats-save': async (el) => {
    const form = el.closest('form');
    const row = {};
    for (const [k] of FIELDS) {
      const raw = form.elements[k].value.trim().replace(',', '.');
      if (raw === '') continue;
      const v = Number(raw);
      if (!isFinite(v)) { form.elements[k].focus(); return; }
      row[k] = v;
    }
    if (!Object.keys(row).length) { open.delete(key(el.dataset.id, el.dataset.p)); notify(); return; }
    el.disabled = true;
    const r = await saveStats(el.dataset.id, el.dataset.p, row);
    if (r) open.delete(key(el.dataset.id, el.dataset.p));
    notify();
  },
});
