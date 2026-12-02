// Pipeline: every story on one board, from script to revival. A story is one idea told one way; its cuts (remakes,
// hook variants, re-cuts) stack under one card. The card sits in the column of its newest cut.
//
//   Script     lab projects at concept / scripted / voiced (not packaged yet)
//   Rendering  lab projects rendered but not packaged, and videos still being made
//   Ready      a finished cut that is not planned anywhere
//   Trial      the newest cut is planned, scheduled or out as a trial reel
//   Main       the newest cut is planned, scheduled or out as the main post
//   Revival    the main post went out 30–60 days ago: time to post it again or remake it

import { esc, plural, lsGet, lsSet } from '../util.js';
import { S, items, chOk, notify } from '../state.js';
import { onClick } from '../ui/actions.js';
import { poster, em, chEm, EMOJI } from '../ui/poster.js';
import { ms, nowMs, dateShort, addDays, todayYmd, clock, displayTz, dayOf } from '../time.js';
import { pickChips, pickRank } from '../ui/picks.js';

const COLS = [
  ['script', 'Script', '✍️', 'Lab projects with a script or voice, not rendered yet'],
  ['render', 'Rendering', '🛠️', 'Rendered in the lab but not packaged, or still being made'],
  ['ready', 'Ready', EMOJI.st.ready, 'Finished and not planned anywhere'],
  ['trial', 'Trial', EMOJI.pf.instagram_trial, 'The newest cut is going out, or went out, as a trial reel'],
  ['main', 'Main', '🌙', 'The newest cut is the main post (planned, scheduled or out)'],
  ['revival', 'Revival', '♻️', 'The main post went out 30–60 days ago'],
];
const CAP = 8;
const LIVE = new Set(['planned', 'scheduled', 'posted']);
const DAY = 86400000;
const open = new Set(); // columns showing all their cards
let showExp = lsGet('cos.pipe.exp', '0') === '1';

const madeT = (it) => (it.made ? ms(it.made) || 0 : 0);
const mainOf = (it) => (it.channel === 'felt-sense' ? 'instagram' : 'youtube');

/** Which column one cut belongs in, and when it last moved (for sorting). */
function cutStage(it) {
  const main = it.posts[mainOf(it)];
  const trial = it.posts.instagram_trial;
  if (main && LIVE.has(main.status)) {
    const at = main.posted_at || main.at;
    const age = at ? (nowMs() - ms(at)) / DAY : 0;
    if (main.status === 'posted' && age >= 30 && age <= 60) return { col: 'revival', t: ms(at), post: main, p: mainOf(it) };
    return { col: 'main', t: at ? ms(at) : 0, post: main, p: mainOf(it) };
  }
  if (trial && LIVE.has(trial.status)) {
    const at = trial.posted_at || trial.at;
    return { col: 'trial', t: at ? ms(at) : 0, post: trial, p: 'instagram_trial' };
  }
  const posts = Object.values(it.posts);
  if (posts.some((p) => p.status === 'ready')) return { col: 'ready', t: madeT(it), p: mainOf(it) };
  if (posts.some((p) => p.status === 'making')) return { col: 'render', t: madeT(it), p: mainOf(it) };
  return null; // every post skipped: off the board
}

function experimentItems() {
  const out = new Set();
  for (const p of Object.values(S.data.projects || {})) if (p.experiment && p.item_id) out.add(p.item_id);
  return out;
}

function buildBoard() {
  const exp = experimentItems();
  const groups = new Map(); // story id -> cuts
  for (const it of items()) {
    if (!chOk(it.channel) || it.missing) continue;
    if (!showExp && exp.has(it.id)) continue;
    const key = it.story || `i:${it.id}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(it);
  }
  const cols = Object.fromEntries(COLS.map(([k]) => [k, []]));
  for (const [key, cuts] of groups) {
    cuts.sort((a, b) => String(b.made || '').localeCompare(String(a.made || '')) || b.id.localeCompare(a.id));
    const stages = cuts.map((c) => ({ it: c, st: cutStage(c) })).filter((x) => x.st);
    if (!stages.length) continue;
    const lead = stages[0];
    const s = (S.data.stories || {})[key];
    cols[lead.st.col].push({ kind: 'story', key, title: (s && s.title) || lead.it.title, cuts, lead, sortT: lead.st.t || madeT(lead.it) });
  }
  for (const [key, p] of Object.entries(S.data.projects || {})) {
    if (p.gone || p.item_id || p.stage === 'packaged' || !chOk(p.channel)) continue;
    if (p.experiment && !showExp) continue;
    const col = p.stage === 'rendered' ? 'render' : 'script';
    cols[col].push({ kind: 'project', key, p, title: p.title || p.name, sortT: (p.mtime || 0) * 1000 });
  }
  for (const k of Object.keys(cols)) cols[k].sort((a, b) => b.sortT - a.sortT);
  return cols;
}

const STAGES = ['concept', 'scripted', 'voiced', 'rendered'];
function projectCard(c) {
  const p = c.p;
  const i = STAGES.indexOf(p.stage);
  const dots = STAGES.map((s, n) => `<i class="pd ${n <= i ? 'is-on' : ''}" title="${s}"></i>`).join('');
  const tags = [p.series, p.hook_type, p.script_method].filter(Boolean);
  return `<li class="pcard is-project ch-${esc(p.channel)}">
    <div class="pc-head">${chEm(p.channel)}<span class="pc-proj num">${esc(p.name)}</span>${p.experiment ? '<span class="pc-exp">experiment</span>' : ''}</div>
    <p class="pcard-title">${esc(c.title)}</p>
    <div class="pc-stage"><span class="pdots" aria-hidden="true">${dots}</span><span class="small muted">${esc(p.stage)}</span></div>
    ${tags.length ? `<div class="pc-tags">${tags.map((t) => `<span class="tag">${esc(String(t).replace(/_/g, ' '))}</span>`).join('')}</div>` : ''}
  </li>`;
}

function when(c) {
  const st = c.lead.st;
  if (!st.post) return c.lead.it.made ? `made ${dateShort(c.lead.it.made)}` : '';
  const at = st.post.posted_at || st.post.at;
  if (!at) return st.post.status;
  if (st.post.status === 'posted') return `out ${dateShort(dayOf(ms(at)))}`;
  const d = dayOf(ms(at));
  return `${st.post.status} ${d === todayYmd() ? 'today' : dateShort(d)} ${clock(ms(at), displayTz())}`;
}

function storyCard(c) {
  const it = c.lead.it;
  const n = c.cuts.length;
  const t = it.tags || {};
  const tags = [t.series, t.hook_type, t.script_method, t.length_s ? `${Math.round(t.length_s)} s` : null].filter(Boolean);
  // the plan tag: on Ready cards the best-placed cut of the story that is not out as a main yet; elsewhere only the
  // cut that is going out (a sibling's tag there would describe a different reel)
  const fresh = c.lead.st.col === 'ready'
    ? c.cuts.filter((x) => x.posts[mainOf(x)]?.status !== 'posted').sort((a, b) => pickRank(a) - pickRank(b))
    : [it];
  const pick = fresh.length && pickRank(fresh[0]) < 9 ? pickChips(fresh[0]) : '';
  const revive = c.lead.st.col === 'revival' ? `<span class="small pc-revive">${em('♻️')}revive by ${esc(dateShort(addDays(dayOf(c.lead.st.t), 60)))}</span>` : '';
  return `<li class="pcard is-story ch-${esc(it.channel)} ${n > 1 ? 'is-stack' : ''}" data-title="${esc(it.title)}" style="--cuts:${Math.min(n, 3)}">
    <button class="pc-hit" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(c.lead.st.p)}" aria-label="${esc(c.title)}${n > 1 ? `, ${n} cuts` : ''}">
      <span class="pc-poster">${poster(it, { size: 'xs', fill: true })}${n > 1 ? `<span class="pc-cuts num">${n} cuts</span>` : ''}</span>
      <span class="pc-text"><span class="pcard-title">${esc(c.title)}</span>
        <span class="small muted">${esc(when(c))}</span>${revive}${pick}
        ${tags.length ? `<span class="pc-tags">${tags.slice(0, 3).map((x) => `<span class="tag">${esc(String(x).replace(/_/g, ' '))}</span>`).join('')}</span>` : ''}</span>
    </button></li>`;
}

function column([key, label, e, help], cards) {
  const all = open.has(key);
  const shown = all ? cards : cards.slice(0, CAP);
  let empty = '<p class="pc-empty small faint">Nothing here.</p>';
  if (key === 'revival') {
    const firsts = items().filter((it) => chOk(it.channel) && it.posts[mainOf(it)]?.status === 'posted')
      .map((it) => ms(it.posts[mainOf(it)].posted_at || it.posts[mainOf(it)].at)).filter(Boolean);
    if (firsts.length) {
      const first = Math.min(...firsts) + 30 * DAY;
      if (first > nowMs()) empty = `<p class="pc-empty small faint">Nothing to revive yet. The first main reel reaches 30 days on ${esc(dateShort(dayOf(first)))}.</p>`;
    }
  }
  return `<section class="pcol col-${key}" aria-labelledby="pcol-${key}">
    <header class="pcol-head" data-tip="${esc(help)}"><h2 id="pcol-${key}">${em(e)}${esc(label)}</h2><span class="pcol-n num">${cards.length}</span></header>
    <ol class="pcol-list">${shown.length ? shown.map((c) => (c.kind === 'story' ? storyCard(c) : projectCard(c))).join('') : ''}</ol>
    ${shown.length ? '' : empty}
    ${cards.length > CAP ? `<button class="btn btn-sm btn-ghost pcol-more" data-act="pipe-more" data-col="${key}">${all ? 'Show fewer' : `Show all ${cards.length}`}</button>` : ''}
  </section>`;
}

export function render() {
  const cols = buildBoard();
  const stories = COLS.slice(2).reduce((s, [k]) => s + cols[k].length, 0);
  const exp = Object.values(S.data.projects || {}).filter((p) => p.experiment && !p.gone && chOk(p.channel)).length;
  return `<div class="pipe">
    <header class="view-head"><h1>Pipeline</h1><span class="muted">${plural(stories, 'story', 'stories')} on the board · newest first in each column</span>
      <span class="grow"></span>
      ${exp ? `<label class="pipe-exp small"><input type="checkbox" data-act="pipe-exp" ${showExp ? 'checked' : ''}> Show experiments (${exp})</label>` : ''}</header>
    <div class="pboard">${COLS.map((c) => column(c, cols[c[0]])).join('')}</div></div>`;
}

onClick({
  'pipe-more': (el) => {
    const k = el.dataset.col;
    if (open.has(k)) open.delete(k); else open.add(k);
    notify();
  },
  'pipe-exp': (el) => {
    showExp = el.checked;
    lsSet('cos.pipe.exp', showExp ? '1' : '0');
    notify();
  },
});
