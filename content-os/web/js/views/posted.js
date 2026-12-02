// Posted: the results. Channel totals at the top, then one card per live post with its poster, platform, when it
// went live, the link, the latest numbers and a small trend. YouTube numbers arrive by themselves (at most twice a
// day, see app/ytstats.py) and "Refresh numbers" asks for them within the same limit; Instagram stays by hand.

import { esc, safeUrl, num, lsGet, lsSet } from '../util.js';
import { icon } from '../ui/icons.js';
import * as api from '../api.js';
import { S, items, channels, platformLabel, platformTz, chOk, postsOf, adoptFull, notify } from '../state.js';
import { onClick } from '../ui/actions.js';
import { statsBlock, latest, formOpen } from '../ui/stats.js';
import { poster, em, chEm, pfEm, EMOJI } from '../ui/poster.js';
import { toast } from '../ui/toast.js';
import { ms, dual, ymd, mondayOf, addDays, todayYmd, displayTz, ago, full } from '../time.js';

const P = { pf: lsGet('cos.postedPf', ''), sort: 'new', stats: null, loading: false, busy: false };

function livePosts() {
  const out = [];
  for (const it of items()) {
    if (!chOk(it.channel)) continue;
    for (const [pf, post] of postsOf(it)) {
      if (post.status !== 'posted') continue;
      out.push({ it, pf, post, at: post.posted_at || post.at });
    }
  }
  return out;
}

const sum = (list, k) => list.reduce((s, o) => { const l = latest(o.post); return s + (l && l[k] ? l[k] : 0); }, 0);

function totals(all) {
  const c = S.data.challenge;
  const wk = mondayOf(todayYmd());
  const wkEnd = addDays(wk, 6);
  const cEnd = addDays(c.start, c.days_total - 1);
  return channels().filter((ch) => chOk(ch.id)).map((ch) => {
    const mine = all.filter((o) => o.it.channel === ch.id);
    const day = (o) => (o.at ? ymd(ms(o.at), displayTz()) : '');
    const week = mine.filter((o) => day(o) >= wk && day(o) <= wkEnd).length;
    const inChal = mine.filter((o) => day(o) >= c.start && day(o) <= cEnd).length;
    const fig = (label, v, e) => `<div class="tot-fig"><span class="label">${em(e)}${label}</span><b class="num-display">${v}</b></div>`;
    return `<section class="tot ch-${esc(ch.id)}"><div class="tot-name">${chEm(ch.id)}<h2>${esc(ch.name)}</h2><span class="small tot-sub">${mine.length} live ${mine.length === 1 ? 'post' : 'posts'}</span></div>
      <div class="tot-figs">${fig('This week', week, '📆')}${fig('Challenge', inChal, EMOJI.milestone)}${fig('Views', num(sum(mine, 'views')), '👁️')}${fig('Likes', num(sum(mine, 'likes')), '❤️')}${fig('Comments', num(sum(mine, 'comments')), '💬')}</div></section>`;
  }).join('');
}

/** A single-series trend of views: a 2 px line, the last point marked, no axes (the numbers sit beside it). */
function spark(rows) {
  const pts = rows.filter((r) => r.views != null);
  if (pts.length < 2) return '';
  const W = 120, H = 34, pad = 3;
  const vs = pts.map((r) => r.views);
  const lo = Math.min(...vs), hi = Math.max(...vs);
  const x = (i) => pad + (i * (W - pad * 2)) / (pts.length - 1);
  const y = (v) => (hi === lo ? H / 2 : H - pad - ((v - lo) * (H - pad * 2)) / (hi - lo));
  const d = pts.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(r.views).toFixed(1)}`).join(' ');
  const area = `${d} L${x(pts.length - 1).toFixed(1)} ${H} L${x(0).toFixed(1)} ${H} Z`;
  const tip = `Views over ${pts.length} checks: ${pts.map((r) => num(r.views)).join(' → ')}`;
  return `<span class="spark" data-tip="${esc(tip)}" role="img" aria-label="${esc(tip)}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <path class="spark-area" d="${area}"/><path class="spark-line" d="${d}"/></svg>
    <i class="spark-dot" style="left:${((x(pts.length - 1) / W) * 100).toFixed(1)}%;top:${((y(vs[vs.length - 1]) / H) * 100).toFixed(1)}%"></i></span>`;
}

function postCard({ it, pf, post, at }) {
  const d = at ? dual(at, platformTz(it.channel, pf)) : null;
  const url = post.url ? safeUrl(post.url) : null;
  const rows = post.stats || [];
  const l = latest(post);
  const prev = rows.length > 1 ? rows[rows.length - 2] : null;
  const delta = l && prev && l.views != null && prev.views != null ? l.views - prev.views : null;
  const fig = (e, v, label) => `<span class="pc-fig"><span aria-hidden="true">${e}</span><b class="num">${v == null ? '–' : num(v)}</b><span class="sr">${label}</span></span>`;
  const auto = (pf === 'youtube' && (post.youtube || {}).video_id) || (pf.startsWith('instagram') && (post.instagram || {}).media_id);
  const src = l ? (l.by === 'youtube' || l.by === 'instagram' ? `${em('🤖')}from ${l.by === 'youtube' ? 'YouTube' : 'Instagram'} ${l.taken_at ? esc(ago(ms(l.taken_at))) : ''}` : `${em('✍️')}added by hand ${l.taken_at ? esc(ago(ms(l.taken_at))) : ''}`) : (auto ? 'Numbers arrive by themselves' : 'No numbers yet');
  const open = formOpen(it.id, pf);
  return `<article class="pc ch-${esc(it.channel)} ${it.kind === 'long' ? 'is-long' : ''}" data-title="${esc(it.title)}">
    <button class="pc-pic" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(pf)}" aria-label="Open ${esc(it.title)}">${poster(it, { size: 'sm', fill: true })}<span class="pc-live">${em(pf === 'youtube' ? EMOJI.st.live : EMOJI.st.posted)}Live</span></button>
    <div class="pc-body">
      <div class="pc-top small"><span class="pc-pf">${pfEm(pf)}${esc(platformLabel(it.channel, pf))}</span><span class="faint">${chEm(it.channel)}</span></div>
      <button class="pc-title" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(pf)}">${esc(it.title)}</button>
      <div class="pc-when small muted">${d ? `${esc(d.primary)}${d.secondary ? ` <span class="faint">· ${esc(d.secondary)}</span>` : ''}` : 'no time recorded'}</div>
      <div class="pc-link small">${url ? `<a class="link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${icon('link', 14)} ${esc(new URL(url).host + new URL(url).pathname)}</a>`
        : `<button class="btn-link" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(pf)}">${icon('link', 14)} Add link</button>`}</div>
      <div class="pc-nums"><div class="pc-figs">${fig('👁️', l && l.views, 'views')}${fig('❤️', l && l.likes, 'likes')}${fig('💬', l && l.comments, 'comments')}
        ${delta ? `<span class="delta ${delta > 0 ? 'up' : ''}" data-tip="Views since the last check">${delta > 0 ? '▲ +' : ''}${num(delta)}</span>` : ''}</div>${spark(rows)}</div>
      <div class="pc-foot small"><span class="faint pc-src">${src}</span>
        ${open ? '' : `<button class="btn btn-sm" data-act="stats-open" data-id="${esc(it.id)}" data-p="${esc(pf)}">${icon('plus', 14)} Add numbers</button>`}</div>
      ${open ? `<div class="pc-form">${statsBlock(it, pf, { history: false })}</div>` : ''}
    </div></article>`;
}

function refreshBar() {
  const st = P.stats;
  let line = 'Checking when YouTube numbers last came in…';
  let can = false;
  if (st) {
    const last = st.last_run ? `Last fetched ${ago(ms(st.last_run))}` : 'Not fetched yet';
    can = st.allowed && st.channels && st.channels.length > 0;
    const next = st.allowed ? 'a refresh is allowed now' : `next refresh from ${full(st.next_at)}`;
    line = st.channels && st.channels.length ? `${last} · ${next} · at most ${st.per_day} a day, ${st.gap_hours} hours apart` : 'No YouTube channel is connected, so numbers are added by hand.';
  }
  const ig = st && st.instagram;
  let igLine = 'Instagram numbers are added by hand.';
  if (ig && ig.channels && ig.channels.length) {
    igLine = `Instagram numbers: ${ig.last_run ? `last fetched ${ago(ms(ig.last_run))}` : 'not fetched yet'} · twice a day by themselves${ig.unmatched ? ` · ${ig.unmatched} reel${ig.unmatched === 1 ? '' : 's'} not matched to a video` : ''}.`;
    can = can || ig.manual_allowed;
  }
  return `<div class="refresh"><span class="small muted">${em('🤖')}YouTube numbers: ${esc(line)}. ${em('📸')}${esc(igLine)}</span>
    <button class="btn btn-sm ${can ? 'btn-primary' : ''}" data-act="stats-refresh" ${P.busy ? 'disabled' : ''}>${icon('sync', 14)}<span>${P.busy ? 'Refreshing…' : 'Refresh numbers'}</span></button></div>`;
}

export function render() {
  const all = livePosts();
  const shown = all.filter((o) => !P.pf || o.pf === P.pf);
  if (P.sort === 'views') shown.sort((a, b) => ((latest(b.post) || {}).views || 0) - ((latest(a.post) || {}).views || 0));
  else shown.sort((a, b) => (b.at ? ms(b.at) : 0) - (a.at ? ms(a.at) : 0));
  const pfs = [['', '✨', 'All'], ['instagram', EMOJI.pf.instagram, 'IG main'], ['instagram_trial', EMOJI.pf.instagram_trial, 'IG trial'], ['youtube', EMOJI.pf.youtube, 'YouTube']]
    .map(([k, e, l]) => `<button class="${P.pf === k ? 'is-on' : ''}" aria-pressed="${P.pf === k}" data-act="posted-pf" data-pf="${k}">${em(e)}${l} <span class="count-pill">${k ? all.filter((o) => o.pf === k).length : all.length}</span></button>`).join('');
  const sorts = [['new', 'Newest'], ['views', 'Most views']].map(([k, l]) => `<button class="${P.sort === k ? 'is-on' : ''}" aria-pressed="${P.sort === k}" data-act="posted-sort" data-s="${k}">${l}</button>`).join('');
  return `<div class="view-head"><h1>${em('🏆')}Posted</h1><p class="muted">${all.length} live ${all.length === 1 ? 'post' : 'posts'} · ${num(sum(all, 'views'))} views so far</p></div>
    <div class="totals">${totals(all)}</div>
    ${refreshBar()}
    <div class="lib-tools"><div class="seg-switch" role="group" aria-label="Platform">${pfs}</div><span class="grow"></span><div class="seg-switch" role="group" aria-label="Sort">${sorts}</div></div>
    <div class="pc-grid">${shown.map(postCard).join('') || `<div class="empty-state"><p>${em('🌱')}Nothing is posted yet. Mark a video posted on its card once it is live.</p></div>`}</div>`;
}

let loadedAt = 0;
export function after() {
  if (P.loading || Date.now() - loadedAt < 60000) return;
  P.loading = true;
  api.statsStatus().then((s) => { P.stats = s; loadedAt = Date.now(); notify(); })
    .catch(() => { loadedAt = Date.now(); })
    .finally(() => { P.loading = false; });
}

onClick({
  'posted-pf': (el) => { P.pf = el.dataset.pf; lsSet('cos.postedPf', P.pf); notify(); },
  'posted-sort': (el) => { P.sort = el.dataset.s; notify(); },
  'stats-refresh': async () => {
    if (P.busy) return;
    P.busy = true;
    notify();
    try {
      const r = await api.statsRefresh();
      P.stats = r.status || P.stats;
      loadedAt = Date.now();
      if (r.state) adoptFull(r.state);
      const igm = r.instagram ? ` ${r.instagram.message}` : '';
      const ok = r.ran || (r.instagram && r.instagram.ran);
      toast(`${ok ? EMOJI.posted + ' ' : ''}${r.message}${igm}`, ok || !(r.errors && r.errors.length) ? 'ok' : 'error');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      P.busy = false;
      notify();
    }
  },
});
