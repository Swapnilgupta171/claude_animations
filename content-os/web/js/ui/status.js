// The status control: one per post, everywhere. It shows where the post is on its road
//   Planned → Scheduled (On YouTube) → Posted (Live)
// and offers exactly one next action. Undo lives in the large control on the upload card.
// Every action goes through the same code as before (tickPost, the YouTube flow, the picker), so every
// confirm dialog, "I already scheduled it in Studio" and the move/unschedule questions still apply.

import { esc } from '../util.js';
import { S, platformLabel, platformTz } from '../state.js';
import { onClick } from './actions.js';
import { tickPost } from '../ops.js';
import { ytState, ytEnabled, onYouTube, scheduleBlock } from './ytstate.js';
import { igManaged, igArmed, onInstagram, winnerBlock } from './instagram.js';
import { EMOJI, em } from './poster.js';
import { full, dual } from '../time.js';
import { burst } from './fx.js';
import { toast } from './toast.js';

/** The words for the three steps of this post. */
function steps(item, p) {
  if (igManaged(item, p)) return [['planned', 'Planned', EMOJI.st.planned], ['scheduled', 'Scheduled for Instagram', EMOJI.st.scheduled], ['posted', 'On Instagram', EMOJI.st.posted]];
  return ytEnabled(item.channel) && p === 'youtube'
    ? [['planned', 'Planned', EMOJI.st.planned], ['scheduled', 'On YouTube', EMOJI.st.scheduled], ['posted', 'Live', EMOJI.st.live]]
    : [['planned', 'Planned', EMOJI.st.planned], ['scheduled', 'Scheduled', EMOJI.st.scheduled], ['posted', 'Posted', EMOJI.st.posted]];
}

/** { key, word, emoji } of the post's state right now. */
export function stateOf(item, p) {
  const st = item.posts[p].status;
  const ys = ytState(item, p);
  if (ys) {
    if (ys.key === 'live') return { key: 'posted', word: 'Live', emoji: EMOJI.st.live };
    if (ys.key === 'on-yt') return { key: 'scheduled', word: 'On YouTube', emoji: EMOJI.st.scheduled };
    if (ys.key === 'manual') return { key: 'scheduled', word: 'Scheduled in Studio', emoji: EMOJI.st.scheduled };
    if (ys.key === 'planned') return { key: 'planned', word: 'Planned', emoji: EMOJI.st.planned };
  }
  if (igManaged(item, p)) {
    const post = item.posts[p];
    if (st === 'posted' && onInstagram(post)) return { key: 'posted', word: 'On Instagram', emoji: EMOJI.st.posted };
    if (igArmed(post)) return { key: 'scheduled', word: 'Scheduled for Instagram', emoji: EMOJI.st.scheduled };
  }
  const words = { making: 'Making', ready: 'Ready', planned: 'Planned', scheduled: 'Scheduled', posted: 'Posted', skipped: 'Skipped' };
  return { key: st, word: words[st] || st, emoji: EMOJI.st[st] || '' };
}

/** The one next action, or null. { act, label, short, emoji, attrs, blocked } */
export function nextAction(item, p) {
  const post = item.posts[p];
  const id = esc(item.id), pp = esc(p);
  switch (post.status) {
    case 'ready':
      return item.missing ? null : { act: 'plan-item', label: 'Pick a slot', short: 'Plan', emoji: '📅', attrs: `data-id="${id}" data-p="${pp}"` };
    case 'planned':
      if (p === 'youtube' && ytEnabled(item.channel)) {
        const why = scheduleBlock(item);
        return { act: 'yt-schedule', label: 'Schedule on YouTube', short: 'Schedule', emoji: '▶️', tone: 'is-yt', blocked: why,
          attrs: `data-id="${id}"${why ? ` aria-disabled="true" data-tip="${esc(why)}"` : ''}` };
      }
      if (igManaged(item, p) && !winnerBlock(item, p) && !(post.instagram && post.instagram.needs_check)) {
        return { act: 'ig-schedule', label: 'Schedule for Instagram', short: 'Schedule', emoji: '📲', tone: 'is-yt', attrs: `data-id="${id}" data-p="${pp}"` };
      }
      return { act: 'st-tick', label: 'Mark scheduled', short: 'Scheduled it', emoji: EMOJI.st.scheduled, attrs: `data-id="${id}" data-p="${pp}" data-box="scheduled" data-on="1"` };
    case 'scheduled': {
      if (igManaged(item, p) && igArmed(post)) return null; // it posts by itself; cancel lives in the Instagram block
      const yt = p === 'youtube' && ytEnabled(item.channel);
      return { act: 'st-tick', label: yt ? 'Mark live' : 'Mark posted', short: "It's live", emoji: EMOJI.st.posted, tone: 'is-go',
        attrs: `data-id="${id}" data-p="${pp}" data-box="posted" data-on="1"` };
    }
    case 'skipped':
      return { act: 'unskip', label: 'Unskip', short: 'Unskip', emoji: '↩', attrs: `data-id="${id}" data-p="${pp}"` };
    default:
      return null;
  }
}

function note(item, p) {
  const post = item.posts[p];
  const tz = platformTz(item.channel, p);
  const pf = platformLabel(item.channel, p);
  const when = (iso) => { const d = dual(iso, tz); return `${d.primary}${d.secondary ? ` (${d.secondary})` : ''}`; };
  const ys = ytState(item, p);
  switch (post.status) {
    case 'making': return 'Still being made in the engine.';
    case 'ready': return item.missing ? 'The folder was not found, so it cannot be planned.' : 'Not planned yet. Pick a slot to put it on the calendar.';
    case 'planned':
      if (igManaged(item, p) && post.at && !winnerBlock(item, p)) return `Planned for ${when(post.at)}, only in Content OS. Schedule it for Instagram to post it by itself, or post it now.`;
      if (ys) { const why = scheduleBlock(item); return `Planned only in Content OS, not on YouTube yet.${why ? ` ${why}` : ''}`; }
      return post.at ? `Planned for ${when(post.at)}. Schedule it on ${pf}, then mark it scheduled.` : 'Planned, with no time yet.';
    case 'scheduled':
      if (igManaged(item, p) && igArmed(post)) return `Scheduled for Instagram: Content OS posts it at ${when(post.at)}, as long as this PC and Content OS are running.`;
      if (ys && ys.key === 'on-yt') return `On YouTube as Private. It goes public by itself${post.at ? ` at ${when(post.at)}` : ''}.`;
      if (ys && ys.key === 'manual') return 'Scheduled by hand in YouTube Studio. Content OS did not upload this one.';
      return `Scheduled on ${pf}${post.at ? ` for ${when(post.at)}` : ''}. Mark it posted once it is live.`;
    case 'posted':
      if (igManaged(item, p) && onInstagram(post)) return `On Instagram since ${full(post.posted_at || post.at)}.`;
      return `Live${post.posted_at || post.at ? ` since ${full(post.posted_at || post.at)}` : ''}. Nice work.`;
    case 'skipped': return `This video will not go out on ${pf}.`;
    default: return '';
  }
}

function actBtn(a, item, p, cls, short = false) {
  const label = `${a.label}: ${item.title}, ${platformLabel(item.channel, p)}`;
  const tip = short && !a.blocked ? ` data-tip="${esc(a.label)}"` : '';
  return `<button class="${cls} ${a.tone || ''} ${a.blocked ? 'is-off' : ''}" data-act="${a.act}" ${a.attrs}${tip} aria-label="${esc(label)}">${em(a.emoji)}<span>${esc(short ? a.short : a.label)}</span></button>`;
}

/**
 * The compact control: the state word and the one next action, side by side.
 * opts.state: false hides the state part (the card already shows it).
 */
export function statusMini(item, p, { state = true, cls = '' } = {}) {
  const s = stateOf(item, p);
  const a = nextAction(item, p);
  const stateHtml = state ? `<span class="scs-state">${em(s.emoji)}<span>${esc(s.word)}</span></span>` : '';
  if (!a && !state) return '';
  return `<div class="scs st-${esc(s.key)} ${cls}" data-stop>${stateHtml}${a ? actBtn(a, item, p, 'scs-go', !state) : ''}</div>`;
}

/** The large control for the upload card: the three steps, a sentence, the next action, and undo. */
export function statusLarge(item, p, extraHtml = '') {
  const post = item.posts[p];
  const s = stateOf(item, p);
  const order = ['planned', 'scheduled', 'posted'];
  const idx = order.indexOf(post.status);
  const list = steps(item, p).map(([key, word, e], i) => {
    const cls = idx < 0 ? '' : i < idx ? 'is-done' : i === idx ? 'is-now' : '';
    return `<li class="sc-step ${cls}" ${i === idx ? 'aria-current="step"' : ''}><span class="sc-dot">${i < idx ? '✓' : `<span aria-hidden="true">${e}</span>`}</span><span class="sc-word">${esc(word)}</span></li>`;
  }).join('<li class="sc-line" aria-hidden="true"></li>');
  const a = nextAction(item, p);
  const id = esc(item.id), pp = esc(p);
  let undo = '';
  if (post.status === 'scheduled') undo = `<button class="btn-link sc-undo" data-act="st-tick" data-id="${id}" data-p="${pp}" data-box="scheduled" data-on="0">↩ Back to planned</button>`;
  if (post.status === 'posted' && !(igManaged(item, p) && onInstagram(post))) undo = `<button class="btn-link sc-undo" data-act="st-tick" data-id="${id}" data-p="${pp}" data-box="posted" data-on="0">↩ Not live yet</button>`;
  const manual = post.status === 'planned' && p === 'youtube' && ytEnabled(item.channel) && !onYouTube(post)
    ? `<button class="btn-link sc-manual" data-act="yt-manual" data-id="${id}">I already scheduled it in YouTube Studio</button>` : '';
  const pf = platformLabel(item.channel, p);
  const special = idx < 0 ? `<div class="sc-badge">${em(s.emoji)}<b>${esc(s.word)}</b></div>` : '';
  return `<section class="sc st-${esc(s.key)}" role="group" aria-label="Status on ${esc(pf)}: ${esc(s.word)}">
    ${special}<ol class="sc-steps">${list}</ol>
    <p class="sc-note">${esc(note(item, p))}</p>
    ${a || manual || undo ? `<div class="sc-actions">${a ? actBtn(a, item, p, 'btn btn-lg sc-go') : ''}${manual}${undo}</div>` : ''}
    ${extraHtml}</section>`;
}

// ---------- the action ----------
onClick({
  'st-tick': async (el) => {
    if (el.disabled) return;
    const { id, p, box } = el.dataset;
    const on = el.dataset.on === '1';
    const r0 = el.getBoundingClientRect();
    const at = { x: r0.left + r0.width / 2, y: r0.top + r0.height / 2 };
    const before = S.data && S.data.challenge ? { streak: S.data.challenge.streak, done: S.data.challenge.days_done } : null;
    el.disabled = true;
    el.classList.add('is-busy');
    const r = await tickPost(id, p, box, on);
    if (el.isConnected) { el.disabled = false; el.classList.remove('is-busy'); }
    if (!r || !(box === 'posted' && on)) return;
    burst(at, { emoji: EMOJI.party });
    const c = r.challenge;
    if (c && before && c.streak > before.streak) {
      setTimeout(() => toast(`${EMOJI.streak} ${c.streak}-day streak! Keep it burning.`), 300);
    } else if (c && before && c.days_done > before.done) {
      setTimeout(() => toast(`${EMOJI.posted} Day done. That is ${c.days_done} of ${c.days_total}.`), 300);
    }
  },
});
