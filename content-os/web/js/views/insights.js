// Insights: which reels worked, read at the same age, and what to make next. The numbers come from the server
// (app/insights.py): the Reel Lab score from Content OS's own Instagram numbers, a live baseline, groups by tag,
// a remake queue, and Reel Lab's concepts judged automatically (Reel Lab's own files are only read).
//
// Layout: one line saying what "typical" is right now, then a leaderboard (left, the bold element: score bars
// with the 1.0 = typical mark) beside the remake queue and "what's working" (right), then Reel Lab's concepts.

import { esc, num, plural, lsGet, lsSet } from '../util.js';
import { S, getItem, channelName, notify } from '../state.js';
import { onClick } from '../ui/actions.js';
import { poster, em, EMOJI } from '../ui/poster.js';
import { getInsights } from '../api.js';
import { ms, dateShort, dayOf } from '../time.js';

const AGES = [['24', '24 h'], ['72', '72 h'], ['168', '7 days'], ['latest', 'Latest']];
const PF_WORD = { instagram: 'Main', instagram_trial: 'Trials', youtube: 'YouTube' };
const VERDICT = {
  winner: ['Winner', 'v-winner'], dropped: ['Dropped', 'v-drop'], waiting: ['Waiting for 72 h', 'v-keep'], untested: ['Not posted yet', 'v-early'],
};
const CAP = 12;
let age = lsGet('cos.in.age', '72');
let pf = lsGet('cos.in.pf', '');
let showAll = false;
const cache = new Map(); // query -> { data, at } | { loading } | { error }

function channel() {
  const on = Object.keys(S.data.config.channels);
  if (S.channel !== 'all' && on.includes(S.channel)) return S.channel;
  return on.includes('felt-sense') ? 'felt-sense' : on[0];
}
const qOf = (ch) => ({ channel: ch, age, ...(pf && S.data.config.channels[ch].platforms[pf] ? { platform: pf } : {}) });
const keyOf = (q) => JSON.stringify(q);

function load(q, force = false) {
  const k = keyOf(q);
  const c = cache.get(k);
  if (!force && c && (c.loading || (c.data !== undefined && Date.now() - c.at < 120000))) return;
  cache.set(k, { loading: true, data: c && c.data, at: c && c.at });
  getInsights(q).then((data) => { cache.set(k, { data, at: Date.now() }); notify(); })
    .catch((e) => { cache.set(k, { error: e.message, at: Date.now() }); notify(); });
}

// ---------- small parts ----------
const fmtPct = (v, d = 1) => (v == null ? '–' : `${Number(v).toFixed(d)}%`);
const titleOf = (id) => (getItem(id) || {}).title || id;

function scoreBar(s, hit) {
  if (s == null) return '<span class="sbar is-none"><span class="small faint">no score</span></span>';
  const w = Math.max(2, Math.min(100, (s / 2) * 100));
  return `<span class="sbar ${s >= 1 ? 'is-up' : 'is-down'}" role="img" aria-label="Score ${s.toFixed(2)}, 1.00 is a typical reel">
    <span class="sbar-track"><i style="width:${w.toFixed(1)}%"></i><b class="sbar-one" aria-hidden="true"></b></span>
    <span class="sbar-n num">${s.toFixed(2)}</span>${hit ? '<span class="hit">HIT</span>' : ''}</span>`;
}

function cell(label, val, base, higherIsBetter, borrowed) {
  let cls = '';
  if (val != null && base != null) cls = (higherIsBetter ? val >= base : val <= base) ? 'is-up' : 'is-down';
  return `<span class="imc ${cls}" ${borrowed ? 'data-tip="Borrowed from the nearest reading that has it (skip rate was only fetched from 30 Nov)"' : ''}><span class="imc-k">${label}</span><b class="num">${borrowed ? '≈' : ''}${val}</b></span>`;
}

function metricCells(m, b, borrowed = []) {
  return `<span class="imcs">
    ${cell('Views', num(m.views), null, true)}
    ${cell('Skip', fmtPct(m.skip), b.skip != null && m.skip != null ? b.skip : null, false, borrowed.includes('skip_pct'))}
    ${cell('Watched', fmtPct(m.watch_pct, 0), b.watch_pct != null && m.watch_pct != null ? b.watch_pct : null, true, borrowed.includes('avg_watch_s'))}
    ${cell('Shares', fmtPct(m.share, 2), b.share != null && m.share != null ? b.share : null, true)}
    ${cell('Saves', fmtPct(m.save, 2), b.save != null && m.save != null ? b.save : null, true)}
  </span>`;
}

// ---------- sections ----------
function baselineLine(d) {
  const b = d.baseline;
  const at = d.age == null ? 'at their latest reading' : `at ${d.age >= 168 ? `${d.age / 24} days` : `${d.age} h`}`;
  const src = b.source === 'live'
    ? `the median of ${plural(b.n, 'reel')} ${at}, worked out live`
    : `Reel Lab's page baseline (only ${plural(b.n || 0, 'reel')} read ${at}, ${8} are needed for a live one)`;
  return `<p class="in-base"><span class="in-base-k">A typical reel</span>
    <span><b class="num">${num(Math.round(b.views || 0))}</b> views</span><span>skip <b class="num">${fmtPct(b.skip)}</b></span>
    <span>watched <b class="num">${fmtPct(b.watch_pct, 0)}</b></span><span>shares <b class="num">${fmtPct(b.share, 2)}</b></span>
    <span>saves <b class="num">${fmtPct(b.save, 2)}</b></span><span class="faint small">${esc(src)}. A score of 1.00 is a typical reel.</span></p>`;
}

function board(d) {
  const rows = d.reels.filter((r) => getItem(r.item_id));
  if (!rows.length) return `<p class="muted">No posted reel has numbers ${d.age == null ? 'yet' : 'at this age'}.</p>`;
  const shown = showAll ? rows : rows.slice(0, CAP);
  return `<ol class="lb">${shown.map((r, i) => {
    const it = getItem(r.item_id);
    const read = r.age_h != null ? `read at ${r.age_h >= 48 ? `${Math.round(r.age_h / 24)} d` : `${Math.round(r.age_h)} h`}` : '';
    return `<li class="lb-row" data-title="${esc(it.title)}">
      <span class="lb-rank num">${i + 1}</span>
      <button class="lb-poster" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(r.platform)}" tabindex="-1" aria-hidden="true">${poster(it, { size: 'xs', fill: true })}</button>
      <span class="lb-main"><button class="slot-title" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(r.platform)}">${esc(it.title)}</button>
        <span class="small muted">${esc(r.tags.platform)} · out ${esc(dateShort(dayOf(ms(r.posted_at))))}${read ? ` · ${esc(read)}` : ''}${r.variant ? ` · ${esc(r.variant)}` : ''}</span></span>
      ${scoreBar(r.score, r.hit)}
      ${metricCells(r.m, d.baseline, r.borrowed)}
    </li>`;
  }).join('')}</ol>
  ${rows.length > CAP ? `<button class="btn btn-sm btn-ghost lb-more" data-act="in-all">${showAll ? 'Show the top 12' : `Show all ${rows.length}`}</button>` : ''}
  ${d.not_read ? `<p class="small faint">${plural(d.not_read, 'posted reel has', 'posted reels have')} no reading near this age and ${d.not_read === 1 ? 'is' : 'are'} left out.</p>` : ''}`;
}

function remake(d) {
  const list = d.remake.filter((r) => getItem(r.item_id)).slice(0, 8);
  const body = list.length ? `<ol class="rq">${list.map((r) => {
    const it = getItem(r.item_id);
    const chips = [];
    if (r.hit) chips.push('<span class="hit">HIT</span>');
    if (r.waiting.length) chips.push(`<button class="chip-mini is-wait" data-act="open-card" data-id="${esc(r.waiting[0])}">${r.waiting.length === 1 ? 'a newer cut is waiting' : `${r.waiting.length} newer cuts waiting`}</button>`);
    else if (r.remade) chips.push(`<span class="chip-mini">remade ${r.remade}×</span>`);
    const why = [];
    if (r.ratios.share >= 1.2) why.push(`shares ${fmtPct(r.m.share, 2)}`);
    if (r.ratios.watch >= 1.1) why.push(`watched ${fmtPct(r.m.watch_pct, 0)}`);
    if (r.ratios.hold >= 1.05) why.push(`skip ${fmtPct(r.m.skip)}`);
    if (r.ratios.views >= 1.3) why.push(`${num(r.m.views)} views`);
    return `<li class="rq-row ${r.waiting.length ? 'is-waiting' : ''}" data-title="${esc(it.title)}">
      <button class="rq-poster" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(r.platform)}" tabindex="-1" aria-hidden="true">${poster(it, { size: 'xs', fill: true })}</button>
      <span class="rq-main"><button class="slot-title" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(r.platform)}">${esc(r.title)}</button>
        <span class="small muted">score <b class="num">${r.score.toFixed(2)}</b>${why.length ? ` · ${esc(why.join(' · '))}` : ''} · ${r.days_since} days ago</span>
        ${chips.length ? `<span class="rq-chips">${chips.join('')}</span>` : ''}</span></li>`;
  }).join('')}</ol>` : '<p class="muted small">No story is strong enough yet (1,000+ views and a score of 1.05 or more).</p>';
  return `<section class="in-panel" aria-labelledby="rq-h"><h2 id="rq-h">${em('♻️')}Tell these again</h2>
    <p class="small muted in-sub">Stories whose best post beat a typical reel. A story with a newer cut that is not posted yet goes last.</p>${body}</section>`;
}

function working(d) {
  if (!d.groups.length) return '';
  return `<section class="in-panel" aria-labelledby="ww-h"><h2 id="ww-h">${em('🧭')}What's working</h2>
    <p class="small muted in-sub">Median score per group. A group of one reel is a hint, not a finding.</p>
    ${d.groups.map((g) => `<div class="ww"><h3>${esc(g.label)}</h3><ul>${g.values.map((v) => {
      const s = v.median_score;
      const w = s == null ? 0 : Math.max(2, Math.min(100, (s / 2) * 100));
      return `<li class="ww-row ${v.n < 2 ? 'is-thin' : ''}"><span class="ww-v">${esc(String(v.value).replace(/_/g, ' '))}</span>
        <span class="sbar ${s != null && s >= 1 ? 'is-up' : 'is-down'} is-mini"><span class="sbar-track"><i style="width:${w.toFixed(1)}%"></i><b class="sbar-one"></b></span><span class="sbar-n num">${s == null ? '–' : s.toFixed(2)}</span></span>
        <span class="ww-n small faint">${plural(v.n, 'reel')}</span></li>`;
    }).join('')}</ul></div>`).join('')}</section>`;
}

// The stock test (instagram_api.test_since): every trial since then, read at 24 h, by topic, hook, time posted,
// content mood and reference vs original. The question it answers: what should the next batch be made of?
function testReadout(d) {
  const t = d.test;
  if (!t) return '';
  const word = (v) => String(v).replace(/_/g, ' ');
  const cols = t.dims.map((g) => {
    const rows = g.values.length ? `<ul>${g.values.map((v) => {
      const s = v.median_score;
      const w = s == null ? 0 : Math.max(2, Math.min(100, (s / 2) * 100));
      const thin = v.n < 3;
      return `<li class="tx-row ${thin ? 'is-thin' : ''}" ${thin ? 'data-tip="Fewer than 3 reels: a hint, not a finding yet"' : ''}>
        <span class="tx-v">${esc(word(v.value))}</span>
        <span class="sbar ${s != null && s >= 1 ? 'is-up' : 'is-down'} is-mini"><span class="sbar-track"><i style="width:${w.toFixed(1)}%"></i><b class="sbar-one"></b></span><span class="sbar-n num">${s == null ? '–' : s.toFixed(2)}</span></span>
        <span class="tx-n small faint">${v.beat} of ${plural(v.n, 'reel')} beat typical${v.early ? ` · ${v.early} early` : ''}</span></li>`;
    }).join('')}</ul>` : '<p class="small faint">No trial yet.</p>';
    return `<div class="tx-col"><h3>${esc(g.label)}</h3>${rows}${g.untagged ? `<p class="small faint">${plural(g.untagged, 'reel')} without this tag</p>` : ''}</div>`;
  }).join('');
  const lead = t.dims.map((g) => g.values.find((v) => v.n >= 3 && v.median_score != null)).filter(Boolean);
  return `<section class="block tx" aria-labelledby="tx-h"><div class="block-head"><h2 id="tx-h">${em('🧪')}The stock test, since ${esc(dateShort(t.since))}</h2>
    <span class="muted small">${plural(t.n, 'trial reel')} read at 24 h${t.early ? ` (${t.early} still under 20 h, may move)` : ''}${t.not_read ? `, ${t.not_read} with no reading yet` : ''}. Trials only, so every reel faced the same non-follower audience. Median score per group, 1.00 = a typical reel. Groups of fewer than 3 reels are faded: a hint, not a finding.</span></div>
    ${lead.length ? '' : '<p class="small tx-wait">No group has 3 reels yet. Give it 2 to 3 more days of trials.</p>'}
    <div class="tx-grid">${cols}</div></section>`;
}

// By lab and series (2026-12-20): the growth phase's four labs (felt-sense-growth/SERIES.md), each series judged by
// its own "Good" line, plus the reels from before the labs for comparison. Same reels, age and filter as the board.
const per1k = (v) => (v == null ? '–' : (v * 10).toFixed(1));
function target(t) {
  const [cls, mark] = t.met == null ? ['is-wait', '…'] : t.met ? ['is-met', '✓'] : ['is-miss', '✗'];
  const tip = t.met == null ? 'Not enough numbers yet' : `${t.met ? 'Met' : 'Not met yet'}`;
  return `<span class="lx-t ${cls}" data-tip="${esc(tip)}"><b aria-hidden="true">${mark}</b>${esc(t.words)}<span class="sr-only"> (${esc(tip)})</span></span>`;
}
function labs(d) {
  if (!d.labs || !d.labs.length) return '';
  const cards = d.labs.map((l) => {
    const rows = l.series.map((s) => {
      const sc = s.median_score;
      const w = sc == null ? 0 : Math.max(2, Math.min(100, (sc / 2) * 100));
      const m = s.m || {};
      const state = s.n ? `${plural(s.n, 'reel')}${s.n < 3 ? ' · a hint, not a finding' : ''}`
        : s.scripted ? `not posted yet · ${s.scripted} scripted` : 'not posted yet';
      const best = s.best && getItem(s.best) ? `<button class="slot-title small" data-act="open-card" data-id="${esc(s.best)}">best: ${esc(titleOf(s.best))}</button>` : '';
      return `<li class="lx-row ${s.n ? '' : 'is-empty'} ${s.n && s.n < 3 ? 'is-thin' : ''}">
        <div class="lx-name"><b>${esc(s.name)}</b>${s.name !== s.code.replace(/_/g, ' ') ? ` <span class="faint small">${esc(s.code)}</span>` : ''}</div>
        ${s.n ? `<span class="sbar ${sc != null && sc >= 1 ? 'is-up' : 'is-down'} is-mini"><span class="sbar-track"><i style="width:${w.toFixed(1)}%"></i><b class="sbar-one"></b></span><span class="sbar-n num">${sc == null ? '–' : sc.toFixed(2)}</span></span>` : '<span></span>'}
        <span class="small faint lx-state">${esc(state)}</span>
        ${s.n ? `<div class="lx-m small"><span>views <b class="num">${num(Math.round(m.views || 0))}</b></span><span>skip <b class="num">${fmtPct(m.skip)}</b></span>
          <span>watched <b class="num">${m.avg_watch_s == null ? '–' : `${m.avg_watch_s}s`}</b></span><span>shares/1K <b class="num">${per1k(m.share)}</b></span>
          <span>saves/1K <b class="num">${per1k(m.save)}</b></span><span>comments/1K <b class="num">${per1k(m.comment)}</b></span></div>` : ''}
        ${s.targets.length ? `<div class="lx-ts">${s.targets.map(target).join('')}</div>` : ''}
        ${best ? `<div class="lx-best">${best}</div>` : ''}</li>`;
    }).join('');
    const head = l.n ? `${plural(l.n, 'reel')} · median score <b class="num">${l.median_score == null ? '–' : l.median_score.toFixed(2)}</b> · ${l.beat} beat typical` : 'nothing posted yet';
    return `<article class="lx-lab ${l.lab === 'before' ? 'is-before' : ''}"><header><h3>${esc(l.label)}</h3><span class="small muted">${head}</span></header>
      <p class="small faint lx-job">${esc(l.job)}</p><ul>${rows}</ul></article>`;
  }).join('');
  return `<section class="block lx" aria-labelledby="lx-h"><div class="block-head"><h2 id="lx-h">${em('🗂️')}By lab and series</h2>
    <span class="muted small">Each series has its own job, so it is checked against its own target from SERIES.md, besides the overall score (1.00 = a typical reel). Same reels, age and filter as the board below. ✓ met · ✗ not met yet · … not enough numbers.</span></div>
    <div class="lx-grid">${cards}</div></section>`;
}

function concepts(d) {
  if (!d.concepts.length) return '';
  const t = d.thresholds || {};
  return `<section class="block in-lab" aria-labelledby="lab-h"><div class="block-head"><h2 id="lab-h">${em('🧪')}Reel Lab concepts</h2>
    <span class="muted small">Judged here at 72 h with Reel Lab's rule: a HIT wins at once, otherwise the best hook wins if it scores ${t.min_score ?? 0.95} or more. Only hooks that were posted count. Reel Lab's own files are read, never changed.</span></div>
    <div class="lab-grid">${d.concepts.map((c) => `<article class="lab-idea"><header><span class="lab-id num">${esc(c.id)}</span><h3>${esc(c.title || '')}</h3></header>
      ${c.angles.map((a) => {
        const [word, cls] = VERDICT[a.verdict] || [a.verdict, ''];
        const posted = a.variants.filter((v) => v.posted).length;
        return `<div class="lab-angle"><div class="lab-ahead"><span class="lab-letter num">${esc(a.id.slice(-1))}</span>
          <span class="small"><b>${esc((a.lens || '–').replace(/_/g, ' '))}</b>${a.tag ? ` · ${esc(a.tag.replace(/_/g, ' '))}` : ''}</span>
          <span class="verdict ${cls}">${esc(word)}</span></div>
          <div class="lab-vars">${a.variants.map((v) => {
            const win = a.winner === v.vid;
            const label = `${v.vid.slice(-2)}${v.hook_type ? ` ${v.hook_type}` : ''}`;
            const sc = v.score != null ? `<b class="num">${v.score.toFixed(2)}</b>` : v.posted ? '<span class="faint">wait</span>' : '<span class="faint">not posted</span>';
            const tag = v.item_id ? `button data-act="open-card" data-id="${esc(v.item_id)}"${v.platform ? ` data-p="${esc(v.platform)}"` : ''}` : 'span';
            return `<${tag} class="lab-var ${win ? 'is-win' : ''} ${v.posted ? '' : 'is-off'}" ${v.item_id ? `aria-label="${esc(titleOf(v.item_id))}"` : ''}>${win ? em('🏆') : ''}<span>${esc(label)}</span>${sc}${v.hit ? '<span class="hit">HIT</span>' : ''}</${tag.split(' ')[0]}>`;
          }).join('')}</div>
          <p class="small faint lab-note">${posted} of ${a.variants.length} hooks posted${a.lab_status && a.lab_status !== 'open' ? ` · Reel Lab says ${esc(a.lab_status)}` : ''}</p></div>`;
      }).join('')}</article>`).join('')}</div></section>`;
}

// ---------- the page ----------
export function render() {
  const ch = channel();
  const q = qOf(ch);
  const c = cache.get(keyOf(q));
  const pfs = Object.keys(S.data.config.channels[ch].platforms).filter((p) => PF_WORD[p]);
  const controls = `<div class="in-controls">
    <div class="seg-switch" role="group" aria-label="Read every reel at">${AGES.map(([v, l]) => `<button data-act="in-age" data-v="${v}" class="${age === v ? 'is-on' : ''}" aria-pressed="${age === v}">${l}</button>`).join('')}</div>
    ${pfs.length > 1 ? `<div class="seg-switch" role="group" aria-label="Posted as">${[['', 'All'], ...pfs.map((p) => [p, PF_WORD[p]])].map(([v, l]) => `<button data-act="in-pf" data-v="${v}" class="${pf === v || (!S.data.config.channels[ch].platforms[pf] && v === '') ? 'is-on' : ''}">${l}</button>`).join('')}</div>` : ''}</div>`;
  const head = `<header class="view-head in-head"><h1>Insights</h1><span class="muted">${esc(channelName(ch))}${S.channel === 'all' ? ' (pick a channel in the top bar for another)' : ''}</span><span class="grow"></span>${controls}</header>`;
  if (!c || (c.data === undefined && !c.error)) {
    return `${head}<div class="loading"><div class="skel" style="height:56px"></div><div class="skel-gap"></div><div class="skel-cols"><div class="skel" style="height:520px"></div><div class="skel" style="height:520px"></div></div></div>`;
  }
  if (c.error) return `${head}<div class="empty-state"><h2>Insights could not load</h2><p>${esc(c.error)}</p><button class="btn btn-primary" data-act="in-retry">Try again</button></div>`;
  const d = c.data;
  if (!d) return `${head}<div class="empty-state"><h2>No numbers in sample mode</h2><p>Insights needs the real server.</p></div>`;
  return `${head}${testReadout(d)}${baselineLine(d)}${labs(d)}
    <div class="in-grid">
      <section class="in-board" aria-labelledby="lb-h"><h2 id="lb-h" class="in-h2">${em(EMOJI.best)}Best ${d.channel === 'next-word' ? 'videos' : 'reels'} ${d.age == null ? 'at their latest reading' : `at ${AGES.find((a) => a[0] === String(d.age))?.[1] || `${d.age} h`}`}</h2>${board(d)}</section>
      <aside class="in-side">${remake(d)}${working(d)}</aside>
    </div>${concepts(d)}`;
}

export function after() {
  if (!S.data) return;
  load(qOf(channel()));
}

onClick({
  'in-age': (el) => { age = el.dataset.v; lsSet('cos.in.age', age); notify(); },
  'in-pf': (el) => { pf = el.dataset.v; lsSet('cos.in.pf', pf); notify(); },
  'in-all': () => { showAll = !showAll; notify(); },
  'in-retry': () => { load(qOf(channel()), true); notify(); },
});

