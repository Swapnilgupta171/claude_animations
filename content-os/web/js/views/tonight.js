// Tonight: the 6–10 PM run sheet for Felt Sense, how the recent trials are doing, and which trial could become
// tonight's main reel. The verdicts come from the server (app/tonight.py); this view only shows them.
//
// Layout: a vertical run sheet on the left (big times, a node line, a live "now" marker, the main reel's row wider
// and in the accent colour) and two panels on the right: "Tonight's main" and "Last night's trials".

import { esc, num, plural, dur } from '../util.js';
import { icon } from '../ui/icons.js';
import { S, getItem, chOk, channelName } from '../state.js';
import { onClick } from '../ui/actions.js';
import { statusMini } from '../ui/status.js';
import { poster, em, EMOJI } from '../ui/poster.js';
import { planAt } from '../ops.js';
import { go } from '../nav.js';
import { ms, nowMs, clock, displayTz, dayShort, ago } from '../time.js';

const FS = 'felt-sense';
const MAIN = 'instagram';
const TRIAL = 'instagram_trial';
const VERDICT = {
  winner: ['Winner', 'Could be tonight’s main'],
  keep: ['Keep', 'About usual'],
  drop: ['Drop', 'Below usual'],
  early: ['Too early', 'Needs 12 hours and 3 older trials to compare with'],
};

const timeParts = (at) => {
  const [hm, ap] = clock(ms(at), displayTz()).split(' ');
  return `${esc(hm)}<small>${esc(ap || '')}</small>`;
};
const pct = (v) => (v == null ? '–' : `${Math.round(v * 10) / 10}%`);
const secs = (v) => (v == null ? '–' : v < 60 ? `${Math.round(v * 10) / 10} s` : dur(v));

/** Tonight's Felt Sense slots (main + trials), merged and in time order. */
function sheetRows(day) {
  const rows = [];
  for (const t of day.targets) {
    if (t.channel !== FS || (t.platform !== MAIN && t.platform !== TRIAL)) continue;
    t.slots.forEach((s) => rows.push({ t, at: s.at, item_id: s.item_id, extra: false }));
    (t.extra || []).forEach((s) => rows.push({ t, at: s.at, item_id: s.item_id, extra: true }));
  }
  rows.sort((a, b) => ms(a.at) - ms(b.at));
  let n = 0;
  rows.forEach((r) => { if (r.t.platform === TRIAL) r.n = ++n; });
  return rows;
}

function rowHtml(r) {
  const it = r.item_id ? getItem(r.item_id) : null;
  const isMain = r.t.platform === MAIN;
  const past = ms(r.at) < nowMs();
  const label = isMain ? `${em('🌙')}Main reel` : `${em(EMOJI.pf[TRIAL])}Trial ${r.n}${r.extra ? ' · extra' : ''}`;
  let body;
  if (it && it.posts[r.t.platform]) {
    const st = it.posts[r.t.platform].status;
    body = `<div class="rs-card" data-title="${esc(it.title)}">
      <button class="rs-poster" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(r.t.platform)}" tabindex="-1" aria-hidden="true">${poster(it, { size: 'xs', fill: true })}</button>
      <div class="rs-info"><button class="slot-title" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(r.t.platform)}">${esc(it.title)}</button>
      ${statusMini(it, r.t.platform)}</div></div>`;
    r.state = st === 'posted' ? 'posted' : past ? 'late' : 'set';
  } else if (past) {
    body = '<p class="rs-missed">Nothing went out</p>';
    r.state = 'missed';
  } else {
    body = `<button class="rs-pick" data-act="pick-video" data-channel="${FS}" data-platform="${esc(r.t.platform)}" data-kind="${esc(r.t.kind)}" data-at="${esc(r.at)}" aria-label="Pick a video for the ${isMain ? 'main reel' : `trial ${r.n}`} at ${esc(clock(ms(r.at), displayTz()))}">${icon('plus', 16)}<span>Pick a video</span></button>`;
    r.state = 'open';
  }
  return `<li class="rs-row ${isMain ? 'is-main' : 'is-trial'} is-${r.state}">
    <time class="rs-time num-display" datetime="${esc(r.at)}">${timeParts(r.at)}</time>
    <span class="rs-node" aria-hidden="true"></span>
    <div class="rs-body"><span class="rs-label">${label}</span>${body}</div></li>`;
}

function nowRow() {
  return `<li class="rs-now" aria-label="Now"><span class="rs-time num-display">${timeParts(new Date(nowMs()).toISOString())}</span><span class="rs-now-line" aria-hidden="true"></span><span class="rs-now-word">now</span></li>`;
}

function runSheet(day) {
  const rows = sheetRows(day);
  if (!rows.length) return '<p class="muted">Felt Sense has no Instagram slots today.</p>';
  const now = nowMs();
  let html = '';
  let placed = false;
  for (const r of rows) {
    if (!placed && ms(r.at) > now) { html += nowRow(); placed = true; }
    html += rowHtml(r);
  }
  if (!placed && rows.length) html += nowRow();
  return `<ol class="runsheet">${html}</ol>`;
}

function nwLine(day) {
  if (!chOk('next-word') || !S.data.config.channels['next-word']) return '';
  const ts = day.targets.filter((t) => t.channel === 'next-word');
  if (!ts.length) return '';
  const posted = ts.reduce((s, t) => s + t.posted, 0);
  const need = ts.reduce((s, t) => s + t.need, 0);
  const lined = ts.reduce((s, t) => s + t.lined_up, 0);
  return `<button class="tn-nw" data-act="tn-nw">${em(EMOJI.ch['next-word'])}<span><b>${esc(channelName('next-word'))}</b> · ${posted}/${need} Shorts out today${lined ? `, ${lined} lined up` : ''}</span><span class="faint small">bonus · see 100 Days</span></button>`;
}

// ---------- right column ----------
function trialNumbers(t) {
  const l = t.latest || {};
  const u = t.usual || {};
  const cell = (label, v, usual, better) => `<div class="tr-num"><span class="tr-k">${label}</span><b class="num">${v}</b>${usual != null ? `<span class="tr-u ${better == null ? '' : better ? 'is-up' : 'is-down'}">usual ${usual}</span>` : ''}</div>`;
  return `<div class="tr-nums">
    ${cell('Views', num(l.views), u.views != null ? num(Math.round(u.views)) : null, u.views != null && l.views != null ? l.views >= u.views : null)}
    ${cell('Skip', pct(l.skip_pct), u.skip_pct != null ? pct(u.skip_pct) : null, u.skip_pct != null && l.skip_pct != null ? l.skip_pct <= u.skip_pct : null)}
    ${cell('Avg watch', secs(l.avg_watch_s), u.avg_watch_s != null ? secs(u.avg_watch_s) : null, u.avg_watch_s != null && l.avg_watch_s != null ? l.avg_watch_s >= u.avg_watch_s : null)}
  </div>`;
}

function trialRow(t) {
  const it = getItem(t.item_id);
  if (!it) return '';
  const [word, why] = VERDICT[t.verdict] || [t.verdict, ''];
  const age = t.age_h != null ? `${Math.round(t.age_h)} h old when last read` : `posted ${ago(ms(t.posted_at))}`;
  const x = t.views_x != null ? ` · ${t.views_x}× usual views` : '';
  return `<li class="tr-row v-${esc(t.verdict)}" data-title="${esc(it.title)}">
    <button class="tr-poster" data-act="open-card" data-id="${esc(it.id)}" data-p="${TRIAL}" tabindex="-1" aria-hidden="true">${poster(it, { size: 'xs', fill: true })}</button>
    <div class="tr-main">
      <div class="tr-top"><button class="slot-title" data-act="open-card" data-id="${esc(it.id)}" data-p="${TRIAL}">${esc(it.title)}</button>
        <span class="verdict v-${esc(t.verdict)}" data-tip="${esc(why)}">${esc(word)}</span></div>
      <span class="small muted">${esc(age)}${esc(x)}</span>
      ${t.latest ? trialNumbers(t) : '<span class="small faint">No numbers yet. They come with the next Instagram fetch.</span>'}
    </div></li>`;
}

function mainPanel(day) {
  const target = day.targets.find((t) => t.channel === FS && t.platform === MAIN);
  if (!target) return '';
  const slot = target.slots[0];
  const filled = [...target.slots, ...(target.extra || [])].find((s) => s.item_id && getItem(s.item_id));
  const tn = S.data.tonight || { candidates: [] };
  let body;
  if (filled) {
    const it = getItem(filled.item_id);
    body = `<p class="mp-line">${em(EMOJI.posted)}Tonight's main is set.</p>
      <div class="mp-cand" data-title="${esc(it.title)}"><span class="mp-poster">${poster(it, { size: 'sm', fill: true })}</span>
      <div class="mp-info"><button class="slot-title" data-act="open-card" data-id="${esc(it.id)}" data-p="${MAIN}">${esc(it.title)}</button>${statusMini(it, MAIN)}</div></div>`;
  } else if (tn.candidates.length) {
    const byId = Object.fromEntries((tn.trials || []).map((t) => [t.item_id, t]));
    body = `<p class="mp-line">${tn.candidates.length === 1 ? 'One trial beat the usual trial' : `${tn.candidates.length} trials beat the usual trial`}. Pick one for ${esc(clock(ms(slot.at), displayTz()))}.</p>
      ${tn.candidates.slice(0, 3).map((id) => {
        const it = getItem(id);
        if (!it) return '';
        const t = byId[id];
        return `<div class="mp-cand" data-title="${esc(it.title)}"><span class="mp-poster">${poster(it, { size: 'sm', fill: true })}</span>
          <div class="mp-info"><button class="slot-title" data-act="open-card" data-id="${esc(it.id)}" data-p="${TRIAL}">${esc(it.title)}</button>
          ${t && t.views_x != null ? `<span class="small"><b class="num">${t.views_x}×</b> usual views${t.latest && t.latest.skip_pct != null ? ` · skip ${pct(t.latest.skip_pct)}` : ''}</span>` : ''}
          <button class="btn btn-sm btn-primary" data-act="tn-make-main" data-id="${esc(it.id)}" data-at="${esc(slot.at)}">Make it tonight's main</button></div></div>`;
      }).join('')}
      <p class="small muted mp-how">${icon('info', 14)}This plans the main post. At ${esc(clock(ms(slot.at), displayTz()))}, open the trial in Instagram and use <b>Share to profile</b>, then tick it as posted.</p>`;
  } else {
    const early = (tn.trials || []).filter((t) => t.verdict === 'early').length;
    const why = (tn.trials || []).length
      ? early ? `${plural(early, 'trial is', 'trials are')} still too young to judge.` : 'No recent trial beat the usual trial clearly.'
      : 'No trial was posted in the last 3 days.';
    body = `<p class="mp-line">No trial has earned the main slot yet. ${esc(why)}</p>
      ${ms(slot.at) > nowMs() ? `<button class="btn btn-sm" data-act="pick-video" data-channel="${FS}" data-platform="${MAIN}" data-kind="${esc(target.kind)}" data-at="${esc(slot.at)}">${icon('plus', 14)}Pick the main reel yourself</button>` : ''}`;
  }
  return `<section class="tn-panel tn-mainpanel" aria-labelledby="mp-h"><h2 id="mp-h">${em('🌙')}Tonight's main</h2>${body}</section>`;
}

function trialsPanel() {
  const tn = S.data.tonight;
  if (!tn) return '';
  const list = (tn.trials || []).filter((t) => getItem(t.item_id));
  return `<section class="tn-panel" aria-labelledby="tr-h"><h2 id="tr-h">${em(EMOJI.pf[TRIAL])}Trials from the last 3 days</h2>
    ${list.length ? `<ol class="tr-list">${list.map(trialRow).join('')}</ol>` : '<p class="muted small">No trial reels were posted in the last 3 days.</p>'}
    <p class="small faint tn-rule">${esc(tn.rule || '')}</p></section>`;
}

// ---------- the page ----------
export function render() {
  const c = S.data.challenge;
  const day = c.days.find((d) => d.date === c.today);
  if (!chOk(FS)) {
    return `<div class="empty-state big"><h2>Tonight is the Felt Sense run sheet</h2><p>The channel filter is set to another channel.</p><button class="btn btn-primary" data-act="set-channel" data-id="all">Show all channels</button></div>`;
  }
  const sub = c.today_n
    ? `Day ${c.today_n} of ${c.days_total} · ${c.streak ? `${EMOJI.streak} ${plural(c.streak, 'day')} streak` : 'no streak yet'} · the main reel decides the day`
    : esc(c.name);
  return `<div class="tn">
    <header class="tn-head"><h1>Tonight <span class="tn-date">${esc(dayShort(c.today))}</span></h1><p class="muted">${sub}</p><span class="grow"></span><button class="btn btn-sm" data-act="tn-phone" data-tip="Send the day's reels, times and captions to your Telegram, to post from your phone">${em('📱')}Send to my phone</button></header>
    <div class="tn-grid">
      <section class="tn-sheet" aria-label="Tonight's run sheet">${day ? runSheet(day) : '<p class="muted">The challenge has no plan for today.</p>'}${day ? nwLine(day) : ''}</section>
      <aside class="tn-side">${day ? mainPanel(day) : ''}${trialsPanel()}</aside>
    </div></div>`;
}

onClick({
  'tn-make-main': async (el) => {
    el.disabled = true;
    await planAt(el.dataset.id, MAIN, el.dataset.at);
    el.disabled = false;
  },
  'tn-nw': () => go('home'),
});

