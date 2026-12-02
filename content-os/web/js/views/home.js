// Home: the 100-day challenge as a game you want to keep winning.
// Hero (day number, today's quest ring, streak / best / posted / next milestone, the 100-day track) →
// "Did this go live?" → today's plan with real posters → the 100 days board → needs you + ready shelf.

import { esc, lsGet, lsSet, plural } from '../util.js';
import { icon } from '../ui/icons.js';
import {
  S, getItem, items, channelName, platformLabel, platformTz, chOk, visibleWarnings, postsOf,
} from '../state.js';
import { go, openCard } from '../nav.js';
import { onClick } from '../ui/actions.js';
import { stateWord } from '../ui/ytstate.js';
import { statusMini, stateOf } from '../ui/status.js';
import { poster, EMOJI, em, chEm, pfEm } from '../ui/poster.js';
import { burst, pop } from '../ui/fx.js';
import { getSlots } from '../api.js';
import { flash } from '../ops.js';
import {
  dayLong, dayShort, dateShort, slotTime, ms, nowMs, ago, ymd, addDays, dayOf, MON, diffDays, clock, displayTz,
} from '../time.js';

let animated = false; // the draw-in motion plays once per page load
const dismissed = new Set();
const shownThisVisit = new Set();
let celebrate = null; // a milestone to throw confetti for, once

const MARK = (ch, pf) => (ch === 'next-word' ? 'NW' : pf === 'instagram' ? 'IG' : 'YT');
const STATE_WORD = { done: 'done', partial: 'partly done', missed: 'missed', today: 'today', lined_up: 'lined up', thin: 'thinly filled', empty: 'empty' };
const MILESTONE_TEXT = {
  7: 'Day 7 done. One week straight.', 30: 'Day 30 done. A full month of posting.', 50: 'Day 50 done. Halfway there.',
  75: 'Day 75 done. Three quarters of the way.', 100: 'Day 100 done. The 100 days are complete.',
};

export function defaultDay(c) {
  if (c.days.some((d) => d.date === c.today)) return c.today;
  return c.today < c.start ? c.days[0].date : c.days[c.days.length - 1].date;
}

/** Today's totals over the targets visible under the channel filter. */
function questOf(day) {
  const ts = (day ? day.targets : []).filter((t) => chOk(t.channel));
  const need = ts.reduce((s, t) => s + t.need, 0);
  const posted = ts.reduce((s, t) => s + Math.min(t.posted, t.need), 0);
  const lined = ts.reduce((s, t) => s + Math.min(t.lined_up, Math.max(0, t.need - t.posted)), 0);
  return { need, posted, lined, empty: Math.max(0, need - posted - lined) };
}

// ---------- hero ----------
function hero(c) {
  const today = c.days.find((d) => d.date === c.today);
  const q = questOf(today);
  const pct = c.days_total ? c.days_done / c.days_total : 0;
  const next = c.milestones.find((m) => !m.reached);
  let left;
  if (c.today_n) {
    let line;
    if (!q.need) line = `${em('🌙')}No posting target today. A good day to make videos.`;
    else if (q.posted >= q.need) line = `${em(EMOJI.posted)}<b>Today is done.</b> The ${EMOJI.streak} streak is safe. See you tomorrow.`;
    else if (!q.empty) line = `${em(EMOJI.st.scheduled)}<b>Everything is lined up.</b> ${plural(q.need - q.posted, 'post')} still to go live today.`;
    else line = `${em(EMOJI.st.planned)}<b>${plural(q.empty, 'slot')} still empty today.</b> Fill ${q.empty === 1 ? 'it' : 'them'} to keep the ${c.streak ? `${c.streak}-day ` : ''}streak going.`;
    left = `<div class="hero-day">
        <div class="eyebrow">${em(EMOJI.today)}${esc(dayLong(c.today))}</div>
        <div class="day-row"><span class="day-label">Day</span><span class="day-num num-display">${c.today_n}</span><span class="day-of num-display">/${c.days_total}</span></div>
        <p class="hero-line">${line}</p></div>`;
  } else if (c.today < c.start) {
    left = `<div class="hero-day"><div class="eyebrow">${esc(c.name)}</div>
        <div class="hero-wait num-display">Starts in ${diffDays(c.today, c.start)} ${diffDays(c.today, c.start) === 1 ? 'day' : 'days'}</div>
        <p class="hero-line">The challenge starts on ${esc(dayLong(c.start))}.</p></div>`;
  } else {
    left = `<div class="hero-day"><div class="eyebrow">${em('🏁')}${esc(c.name)}</div>
        <div class="hero-wait num-display">100 days complete</div>
        <p class="hero-line">${c.days_done} days done, best run ${c.best_streak}.</p></div>`;
  }
  // today's quest ring
  const R = 54, C = 2 * Math.PI * R;
  const qp = q.need ? q.posted / q.need : 0;
  const ql = q.need ? (q.posted + q.lined) / q.need : 0;
  const ring = `<div class="quest" aria-label="Today: ${q.posted} of ${q.need} posts out, ${q.lined} lined up">
      <div class="ring"><svg viewBox="0 0 132 132" width="132" height="132" aria-hidden="true">
        <circle class="ring-track" cx="66" cy="66" r="${R}"/>
        <circle class="ring-lined" cx="66" cy="66" r="${R}" style="--c:${C.toFixed(2)};--off:${(C * (1 - ql)).toFixed(2)}"/>
        <circle class="ring-prog" cx="66" cy="66" r="${R}" style="--c:${C.toFixed(2)};--off:${(C * (1 - qp)).toFixed(2)}"/></svg>
        <div class="ring-text"><b class="num-display">${q.posted}<small>/${q.need}</small></b><span>out today</span></div></div>
      <div class="quest-key small"><span><i class="k k-posted"></i>${q.posted} live</span><span><i class="k k-lined"></i>${q.lined} lined up</span>${q.empty ? `<span><i class="k k-empty"></i>${q.empty} empty</span>` : ''}</div></div>`;
  const hot = c.streak >= 3 ? 'is-hot' : c.streak >= 1 ? 'is-warm' : '';
  const toNext = next ? next.n - (c.today_n || 0) : 0;
  const prevN = [...c.milestones].reverse().find((m) => m.reached);
  const span = next ? next.n - (prevN ? prevN.n : 0) : 1;
  const into = next ? (c.days_done - (prevN ? prevN.n : 0)) : 1;
  const stat = (cls, e, label, value, unit, extra = '') => `<div class="hstat ${cls}"><span class="stat-em" aria-hidden="true">${e}</span>
      <span class="stat-label">${label}</span><span class="stat-num num-display">${value}<small>${unit}</small></span>${extra}</div>`;
  const stats = `<div class="hero-stats">
      ${stat(`stat-streak ${hot}`, EMOJI.streak, 'Streak', c.streak, c.streak === 1 ? 'day' : 'days')}
      ${stat('stat-best', EMOJI.best, 'Best streak', c.best_streak, c.best_streak === 1 ? 'day' : 'days')}
      ${stat('stat-posted', EMOJI.posted, 'Videos posted', c.posted_total, '')}
      ${next ? stat('stat-next', EMOJI.milestone, 'Next milestone', `Day ${next.n}`, '', `<span class="stat-bar" aria-hidden="true"><i style="width:${Math.max(4, Math.min(100, (into / span) * 100)).toFixed(0)}%"></i></span><span class="stat-sub">${toNext > 0 ? `in ${plural(toNext, 'day')}` : 'today'}</span>`)
    : stat('stat-next', '🏁', 'Milestones', 'All', '')}
    </div>`;
  const segs = c.days.map((d) => `<i class="seg st-${d.state}${d.n === c.today_n ? ' is-today' : ''}" data-tip="${esc(`Day ${d.n} · ${dayShort(d.date)} · ${STATE_WORD[d.state] || d.state}`)}"></i>`).join('');
  const marks = c.milestones.map((m) => `<span class="ms-mark ${m.reached ? 'is-reached' : ''}" style="left:${((m.n - 0.5) / c.days_total) * 100}%"><b>${m.reached ? '🏅' : '🎯'} ${m.n}</b></span>`).join('');
  return `<section class="hero ${animated ? '' : 'anim'}" aria-label="Challenge progress">
    <div class="hero-grid">${left}${ring}${stats}</div>
    <div class="track">
      <div class="track-head small"><span><b>${c.days_done}</b> of ${c.days_total} days done</span><span class="muted">${Math.round(pct * 100)}%</span></div>
      <div class="ms-marks" aria-hidden="true">${marks}</div>
      <div class="segbar" role="img" aria-label="${c.days_done} of ${c.days_total} days done">${segs}</div></div>
  </section>`;
}

function banner(c) {
  const seen = new Set((lsGet('cos.milestones', '') || '').split(',').filter(Boolean));
  const show = c.milestones.filter((m) => m.reached && !dismissed.has(m.n) && (shownThisVisit.has(m.n) || !seen.has(String(m.n))));
  if (!show.length) return '';
  const m = show[show.length - 1];
  if (!shownThisVisit.has(m.n)) {
    shownThisVisit.add(m.n);
    seen.add(String(m.n));
    lsSet('cos.milestones', [...seen].join(','));
    celebrate = m.n;
  }
  return `<div class="ms-banner" role="status"><span class="ms-em" aria-hidden="true">🏅</span><span><b>${esc(MILESTONE_TEXT[m.n] || `Day ${m.n} done.`)}</b> Milestone reached.</span>
    <button class="icon-btn" data-act="dismiss-ms" data-n="${m.n}" aria-label="Dismiss">${icon('close', 16)}</button></div>`;
}

// ---------- today's plan ----------
function timeHtml(at, ptz, refDay) {
  const t = slotTime(at, ptz, refDay);
  return `<span class="num">${esc(t.primary)}</span>${t.secondary ? ` <span class="faint">· ${esc(t.secondary)}</span>` : ''}`;
}

function filledSlot(item, platform, at, ptz, refDay) {
  const post = item.posts[platform];
  const s = stateOf(item, platform);
  const overdue = (post.status === 'planned' || post.status === 'scheduled') && ms(at) < nowMs();
  return `<div class="slot is-filled st-${esc(s.key)} ${overdue ? 'is-overdue' : ''}" data-title="${esc(item.title)}">
    <button class="slot-poster" data-act="open-card" data-id="${esc(item.id)}" data-p="${esc(platform)}" tabindex="-1" aria-hidden="true">${poster(item, { size: 'sm', fill: true })}<span class="slot-st">${em(s.emoji)}</span></button>
    <div class="slot-body">
      <div class="slot-time small">${timeHtml(at, ptz, refDay)}</div>
      <button class="slot-title" data-act="open-card" data-id="${esc(item.id)}" data-p="${esc(platform)}">${esc(item.title)}</button>
      ${overdue ? `<span class="due">${em(EMOJI.warn)}Was due ${esc(ago(ms(at)))}</span>` : ''}${post.confirmed ? '' : '<span class="faint small">not confirmed</span>'}
      ${statusMini(item, platform)}
    </div></div>`;
}

function emptySlot(target, at, ptz, refDay) {
  const past = ms(at) < nowMs();
  if (past) return `<div class="slot is-empty is-past"><span class="slot-plus" aria-hidden="true">–</span><span class="small">${timeHtml(at, ptz, refDay)}</span><span class="small faint">Nothing went out</span></div>`;
  return `<button class="slot is-empty" data-act="pick-video" data-channel="${esc(target.channel)}" data-platform="${esc(target.platform)}" data-kind="${esc(target.kind)}" data-at="${esc(at)}" aria-label="Pick a video for ${esc(platformLabel(target.channel, target.platform))} at ${esc(slotTime(at, ptz, refDay).primary)}">
    <span class="slot-plus" aria-hidden="true">${icon('plus', 16)}</span><span class="small">${timeHtml(at, ptz, refDay)}</span><span class="slot-cta">Pick a video</span></button>`;
}

function panelHead(channel, platform, title, posted, need) {
  const met = posted >= need;
  return `<header class="panel-head"><h3>${pfEm(platform)}<span>${esc(title)}</span></h3>
      <span class="ch-badge ch-${esc(channel)} sm">${chEm(channel)}${esc(channelName(channel))}</span>
      <span class="count ${met ? 'is-met' : ''}">${met ? em('✅') : ''}<b class="num">${posted}/${need}</b> posted</span></header>`;
}

function panel(target, day) {
  const ptz = platformTz(target.channel, target.platform);
  const rows = [];
  for (const s of target.slots) {
    const it = s.item_id ? getItem(s.item_id) : null;
    const overdue = !!it && (s.status === 'planned' || s.status === 'scheduled') && ms(s.at) < nowMs();
    rows.push({ at: s.at, overdue, html: it && it.posts[target.platform] ? filledSlot(it, target.platform, s.at, ptz, day.date) : emptySlot(target, s.at, ptz, day.date) });
  }
  rows.sort((a, b) => (b.overdue - a.overdue) || ms(a.at) - ms(b.at));
  const ex = (target.extra || []).filter((e) => e.item_id && getItem(e.item_id));
  const extra = ex.length ? `<div class="panel-sub label">Outside the slot times</div>${ex.map((e) => filledSlot(getItem(e.item_id), target.platform, e.at, ptz, day.date)).join('')}` : '';
  return `<section class="panel ch-${esc(target.channel)}">
    ${panelHead(target.channel, target.platform, platformLabel(target.channel, target.platform), target.posted, target.need)}
    <div class="panel-rows">${rows.map((r) => r.html).join('')}${extra}</div></section>`;
}

const weekCache = new Map(); // week start -> { slots, version }

function weekPanel(c, selDate) {
  const wk = c.weeks.find((w) => w.start <= selDate && selDate < addDays(w.start, 7));
  if (!wk) return '';
  const target = wk.targets.find((t) => t.kind === 'long' && chOk(t.channel));
  if (!target) return '';
  const cached = weekCache.get(wk.start);
  return `<section class="panel panel-week ch-${esc(target.channel)}" data-week="${esc(wk.start)}" data-channel="${esc(target.channel)}" data-platform="${esc(target.platform)}">
    ${panelHead(target.channel, target.platform, 'Long videos this week', target.posted, target.need)}
    <div class="panel-rows" id="week-rows">${cached ? weekRows(cached.slots, target) : '<div class="skel skel-row"></div><div class="skel skel-row"></div>'}</div></section>`;
}

function weekRows(slots, target) {
  const mine = slots.filter((s) => s.channel === target.channel && s.platform === target.platform && s.kind === 'long');
  if (!mine.length) return '<p class="muted small">No long-video slots this week.</p>';
  const ptz = platformTz(target.channel, target.platform);
  return mine.map((s) => {
    const it = s.item_id ? getItem(s.item_id) : null;
    const ref = ymd(ms(s.at), ptz);
    if (it && it.posts[target.platform]) return filledSlot(it, target.platform, s.at, ptz, ref);
    return emptySlot({ channel: target.channel, platform: target.platform, kind: 'long' }, s.at, ptz, ref);
  }).join('');
}

function askLive(c) {
  const list = (c.ask_live || []).filter((a) => { const it = getItem(a.item_id); return it && chOk(it.channel) && it.posts[a.platform]; });
  if (!list.length) return '';
  return `<section class="ask" aria-label="Did this go live?"><h3>${em('👀')}Did ${list.length === 1 ? 'this' : 'these'} go live?</h3>
    <div class="ask-rows">${list.map((a) => {
      const it = getItem(a.item_id);
      const t = slotTime(a.at, platformTz(it.channel, a.platform), null);
      return `<div class="ask-row" data-title="${esc(it.title)}"><span class="ask-poster">${poster(it, { size: 'xs', fill: true })}</span>
        <div class="ask-main"><button class="slot-title" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(a.platform)}">${esc(it.title)}</button>
        <span class="small muted">${pfEm(a.platform)}${esc(platformLabel(it.channel, a.platform))} · was due ${esc(t.primary)}${t.secondary ? ` · ${esc(t.secondary)}` : ''}</span></div>
        <button class="btn btn-sm btn-go" data-act="st-tick" data-id="${esc(it.id)}" data-p="${esc(a.platform)}" data-box="posted" data-on="1" aria-label="Yes, it is live: ${esc(it.title)}">${em('✅')}Yes, it's live</button>
        <button class="btn btn-sm" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(a.platform)}">Not yet</button></div>`;
    }).join('')}</div></section>`;
}

function plan(c, sel) {
  const day = c.days.find((d) => d.date === sel);
  if (!day) return '<section class="block"><p class="muted">There is no plan to show before the challenge starts.</p></section>';
  const isToday = sel === c.today;
  const q = questOf(day);
  const head = isToday
    ? `<h2>${em('🗓️')}Today's plan</h2><span class="muted">${esc(dayShort(sel))} · ${q.posted}/${q.need} out</span>`
    : `<h2>${em('🗓️')}Day ${day.n} · ${esc(dayShort(sel))}</h2><span class="muted">${q.posted}/${q.need} out</span><button class="btn btn-sm" data-act="back-today">${em(EMOJI.today)}Back to today</button>`;
  const targets = day.targets.filter((t) => chOk(t.channel));
  const panels = targets.map((t) => panel(t, day)).join('');
  return `<section class="block">
    <div class="block-head">${head}</div>
    ${isToday ? askLive(c) : ''}
    <div class="panels">${panels || '<p class="muted">No posting target applies to this channel on this day.</p>'}${weekPanel(c, sel)}</div></section>`;
}

// ---------- the 100 days ----------
function pipsFor(t) {
  const posts = [...t.slots, ...(t.extra || [])].filter((s) => s.status === 'planned' || s.status === 'scheduled');
  posts.sort((a, b) => (a.status === 'scheduled' ? 0 : 1) - (b.status === 'scheduled' ? 0 : 1));
  const n = Math.max(t.need, t.posted + posts.length);
  let out = '';
  for (let i = 0; i < n; i++) {
    if (i < t.posted) out += '<i class="pip is-posted"></i>';
    else {
      const o = posts[i - t.posted];
      out += o ? `<i class="pip is-lined st-${o.status}"></i>` : '<i class="pip is-need"></i>';
    }
  }
  return out;
}

function tileTip(d) {
  const lines = [`Day ${d.n} · ${dayShort(d.date)} · ${STATE_WORD[d.state] || d.state}`];
  for (const t of d.targets) {
    if (!chOk(t.channel)) continue;
    lines.push(`${MARK(t.channel, t.platform)}  ${t.posted} of ${t.need} posted`);
    for (const s of [...t.slots, ...(t.extra || [])]) {
      const it = s.item_id ? getItem(s.item_id) : null;
      if (it) lines.push(`   ${clock(ms(s.at), displayTz())} ${it.title} (${stateWord(it, t.platform)})`);
    }
  }
  return lines.join('\n');
}

function tilePoster(d) {
  const rank = { posted: 0, scheduled: 1, planned: 2 };
  let best = null;
  for (const t of d.targets) {
    if (!chOk(t.channel)) continue;
    for (const s of [...t.slots, ...(t.extra || [])]) {
      if (!s.item_id || !(s.status in rank)) continue;
      const it = getItem(s.item_id);
      if (it && (!best || rank[s.status] < best.r)) best = { it, r: rank[s.status] };
    }
  }
  return best ? best.it : null;
}

const TILE_EM = { done: '✅', missed: '✖', today: EMOJI.today, partial: '◐' };

function tile(d, c, sel) {
  const ms_ = c.milestones.find((m) => m.n === d.n);
  const rows = d.targets.filter((t) => chOk(t.channel)).map((t) => `<span class="pip-row"><span class="mark ch-${esc(t.channel)}">${MARK(t.channel, t.platform)}</span>${pipsFor(t)}</span>`).join('');
  const justDone = flash.doneDay === d.date && d.state === 'done';
  const pic = d.state !== 'missed' ? tilePoster(d) : null;
  return `<button class="tile st-${d.state} ${d.date === sel ? 'is-sel' : ''} ${justDone ? 'just-done' : ''} ${pic ? 'has-pic' : ''}" data-act="select-day" data-date="${esc(d.date)}" data-tip="${esc(tileTip(d))}" aria-label="Day ${d.n}, ${esc(dayShort(d.date))}, ${esc(STATE_WORD[d.state] || d.state)}" aria-pressed="${d.date === sel}" ${pic ? `data-title="${esc(pic.title)}"` : ''}>
    ${pic ? `<span class="tile-pic">${poster(pic, { size: 'xs', fill: true })}</span>` : ''}
    <span class="tile-top"><span class="tile-n num-display">${d.n}</span><span class="tile-date">${esc(dateShort(d.date))}</span></span>
    ${ms_ ? `<span class="ms-badge ${ms_.reached ? 'is-reached' : ''}" aria-hidden="true">${ms_.reached ? '🏅' : '🎯'}${ms_.n}</span>` : ''}
    ${TILE_EM[d.state] ? `<span class="tile-em" aria-hidden="true">${TILE_EM[d.state]}</span>` : ''}
    <span class="tile-pips">${rows}</span></button>`;
}

function board(c, sel) {
  const byDate = new Map(c.days.map((d) => [d.date, d]));
  const head = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => `<span>${w}</span>`).join('');
  let rows = '';
  c.weeks.forEach((w, wi) => {
    let monthLabel = '';
    for (let i = 0; i < 7; i++) {
      const date = addDays(w.start, i);
      if (date.endsWith('-01') && byDate.has(date)) monthLabel = MON[+date.slice(5, 7) - 1];
    }
    if (wi === 0 && !monthLabel) monthLabel = MON[+c.days[0].date.slice(5, 7) - 1];
    const cells = [];
    let quiet = true; // a week with nothing posted, lined up or missed yet folds to slim tiles
    for (let i = 0; i < 7; i++) {
      const d = byDate.get(addDays(w.start, i));
      if (d && (d.state !== 'empty' || d.date === sel || c.milestones.some((m) => m.n === d.n))) quiet = false;
      cells.push(d ? tile(d, c, sel) : '<span class="tile-blank"></span>');
    }
    const lt = (w.targets || []).find((t) => t.kind === 'long' && chOk(t.channel));
    const mark = lt ? `<span class="wk-mark ${lt.posted >= lt.need ? 'is-met' : ''}" data-tip="${esc(`Week of ${dateShort(w.start)}: ${lt.posted} of ${lt.need} long videos posted, ${lt.lined_up} lined up`)}"><span class="mark ch-${esc(lt.channel)}">LONG</span><b class="num">${lt.posted}/${lt.need}</b>${lt.lined_up ? `<small>+${lt.lined_up} lined up</small>` : ''}</span>` : '<span></span>';
    rows += `<div class="grid-row ${quiet ? 'is-quiet' : ''}"><span class="month-label">${esc(monthLabel)}</span>${cells.join('')}${mark}</div>`;
  });
  const done = c.days.filter((d) => d.state === 'done').length;
  return `<section class="block"><div class="block-head"><h2>${em('🎮')}The 100 days</h2><span class="muted">${done} done · ${c.days.filter((d) => d.state === 'missed').length} missed · press a day to see its plan</span></div>
    <div class="board"><div class="grid-head"><span></span>${head}<span></span></div>${rows}
    <div class="legend small muted">
      <span><i class="pip is-posted"></i> posted</span><span><i class="pip is-lined st-scheduled"></i> scheduled</span><span><i class="pip is-lined st-planned"></i> planned</span><span><i class="pip is-need"></i> still needed</span>
      <span class="sep"></span>
      <span><i class="key st-done"></i>done</span><span><i class="key st-partial"></i>partly</span><span><i class="key st-missed"></i>missed</span><span><i class="key st-today"></i>today</span><span><i class="key st-lined_up"></i>lined up</span><span><i class="key st-thin"></i>thin</span><span><i class="key st-empty"></i>empty</span>
    </div></div></section>`;
}

// ---------- needs you, ready ----------
function needs() {
  const ws = visibleWarnings();
  const body = ws.length ? ws.slice(0, 8).map((w, i) => `<button class="warn-row lvl-${esc(w.level)}" data-act="warn-go" data-i="${i}">
      <span class="wicon">${em(w.level === 'error' ? EMOJI.error : w.level === 'info' ? EMOJI.info : EMOJI.warn)}</span><span>${esc(w.message)}</span></button>`).join('')
    + (ws.length > 8 ? `<p class="small muted more">And ${ws.length - 8} more in the warnings list at the top.</p>` : '')
    : `<p class="calm">${em('🧘')}Nothing needs you right now.</p>`;
  return `<section class="block"><div class="block-head"><h2>${em('🔔')}Needs you</h2>${ws.length ? `<span class="count-pill">${ws.length}</span>` : ''}</div><div class="card-plain needs">${body}</div></section>`;
}

export function readyItems() {
  return items().filter((it) => chOk(it.channel) && !it.missing && it.shelf !== 'old' && postsOf(it).some(([, p]) => p.status === 'ready'))
    .sort((a, b) => (b.made || '').localeCompare(a.made || '') || b.id.localeCompare(a.id));
}

function ready() {
  const list = readyItems();
  const chans = Object.entries(S.data.config.channels).filter(([id]) => chOk(id));
  const counts = chans.map(([id, ch]) => `<span class="ch-badge ch-${esc(id)} sm">${chEm(id)}${esc(ch.name)} <b class="num">${list.filter((x) => x.channel === id).length}</b></span>`).join('');
  const cards = list.slice(0, 8).map((it) => {
    const p = postsOf(it).find(([, post]) => post.status === 'ready')[0];
    return `<div class="shelf-card" data-title="${esc(it.title)}">
      <button class="shelf-poster" data-act="open-card" data-id="${esc(it.id)}" data-p="${esc(p)}" aria-label="Open ${esc(it.title)}">${poster(it, { size: 'sm', fill: true })}</button>
      <span class="shelf-title">${esc(it.title)}</span>
      <button class="btn btn-sm btn-plan" data-act="plan-item" data-id="${esc(it.id)}" data-p="${esc(p)}">${em('📅')}Plan</button></div>`;
  }).join('');
  return `<section class="block"><div class="block-head"><h2>${em(EMOJI.st.ready)}Ready, no slot</h2>${counts}<span class="grow"></span><button class="btn btn-sm" data-act="see-ready">See all</button></div>
    <div class="card-plain">${cards ? `<div class="shelf">${cards}</div>` : `<p class="calm">${em('🎉')}Every ready video has a slot.</p>`}</div></section>`;
}

// ---------- the view ----------
export function render(route) {
  const c = S.data.challenge;
  const sel = route.arg && c.days.some((d) => d.date === route.arg) ? route.arg : defaultDay(c);
  return `${hero(c)}${banner(c)}${plan(c, sel)}${board(c, sel)}<div class="two-col">${needs()}${ready()}</div>`;
}

export function after(route, root) {
  animated = true;
  const c = S.data.challenge;
  if (flash.popDay) {
    const tileEl = root.querySelector(`.tile[data-date="${flash.popDay}"]`);
    if (tileEl) { const pips = tileEl.querySelectorAll('.pip.is-posted'); if (pips.length) pips[pips.length - 1].classList.add('pop'); pop(tileEl); }
    flash.popDay = null; flash.doneDay = null;
  }
  if (celebrate != null) {
    const b = root.querySelector('.ms-banner');
    if (b) setTimeout(() => burst(b.querySelector('.ms-em') || b, { count: 26, emoji: '🏅' }), 250);
    celebrate = null;
  }
  const wp = root.querySelector('.panel-week');
  if (wp) {
    const start = wp.dataset.week;
    const wk = c.weeks.find((w) => w.start === start);
    const target = wk && wk.targets.find((t) => t.kind === 'long' && t.channel === wp.dataset.channel);
    const cached = weekCache.get(start);
    if (target && (!cached || cached.version !== S.version)) {
      getSlots(start, 7).then((r) => {
        weekCache.set(start, { slots: r.slots || [], version: S.version });
        const cur = document.querySelector(`.panel-week[data-week="${start}"] #week-rows`);
        if (cur) cur.innerHTML = weekRows(r.slots || [], target);
      }).catch(() => {
        const cur = document.querySelector(`.panel-week[data-week="${start}"] #week-rows`);
        if (cur && !weekCache.get(start)) cur.innerHTML = '<p class="muted small">The slots could not be loaded.</p>';
      });
    }
  }
}

onClick({
  'select-day': (el, e) => {
    const c = S.data.challenge;
    go('home', el.dataset.date === c.today ? null : el.dataset.date, { keepCard: true });
    e.preventDefault();
  },
  'back-today': () => go('home', null, { keepCard: true }),
  'dismiss-ms': (el) => { dismissed.add(+el.dataset.n); el.closest('.ms-banner').remove(); },
  'see-ready': () => { import('./library.js').then((m) => { m.setFilter({ group: 'ready' }); go('library'); }); },
  'warn-go': (el) => {
    const w = visibleWarnings()[+el.dataset.i];
    if (!w) return;
    if (w.items && w.items.length) openCard(w.items[0]);
    else go('calendar', w.at ? dayOf(ms(w.at)) : null);
  },
});

