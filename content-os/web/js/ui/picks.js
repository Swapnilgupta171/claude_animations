// The owner's posting plan on each reel (tags `pick`, `daypart`, `pick_note`, set 2026-12-01):
//   pick     main (a trial that won: Share to profile at 7 PM) · best · decent · backup
//   daypart  afternoon (office, friends, relatives) · evening (emotional)
// Shown on Pipeline cards, in the Calendar's ready tray and on planned Calendar cards.

import { esc } from '../util.js';

const PICK = {
  main: { rank: 0, emoji: '🌙', word: 'Main pick' },
  best: { rank: 1, emoji: '⭐', word: 'Best bet' },
  decent: { rank: 2, emoji: '👍', word: 'Decent' },
  backup: { rank: 3, emoji: '🗃️', word: 'Backup' },
};
const PART = {
  afternoon: { emoji: '☀️', word: 'Afternoon' },
  evening: { emoji: '🌆', word: 'Evening' },
};

/** The tags as the server shows them: the files' tags, then the owner's edits (null removes). */
export function tagsOf(it) {
  const out = { ...(it.tags || {}) };
  for (const [k, v] of Object.entries(it.tag_edits || {})) {
    if (v === null) delete out[k];
    else out[k] = v;
  }
  return out;
}

/** 0 main … 3 backup; 9 = not sorted yet. */
export function pickRank(it) {
  const p = PICK[tagsOf(it).pick];
  return p ? p.rank : 9;
}

/** Small chips: pick + time of day, the reason as a tooltip. '' when the reel has no pick. */
export function pickChips(it, { cls = '' } = {}) {
  const t = tagsOf(it);
  const p = PICK[t.pick];
  const d = PART[t.daypart];
  if (!p && !d) return '';
  const tip = t.pick_note ? ` data-tip="${esc(t.pick_note)}" title="${esc(t.pick_note)}"` : '';
  return `<span class="pk ${cls}"${tip}>${p ? `<span class="pk-pick pk-${esc(t.pick)}">${p.emoji} ${p.word}</span>` : ''}${d ? `<span class="pk-part pk-${esc(t.daypart)}">${d.emoji} ${d.word}</span>` : ''}</span>`;
}

/** Words for the tray filter: "best", "afternoon" and so on match. */
export function pickWords(it) {
  const t = tagsOf(it);
  return [t.pick && PICK[t.pick] ? `${t.pick} ${PICK[t.pick].word}` : '', t.daypart || ''].join(' ').toLowerCase();
}
