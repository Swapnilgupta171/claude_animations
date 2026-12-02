// What a YouTube post is, in words, for channels where Schedule means "scheduled on YouTube".
//   Planned           only in Content OS (dashed outline)
//   On YouTube · Scheduled   uploaded as Private with a publish time
//   Live              posted
// Posts of other platforms, and of channels that are switched off, keep the plain status words.

import { platformCfg, STATUS_WORD } from '../state.js';
import { icon } from './icons.js';
import { esc } from '../util.js';
import { nowMs, ms, full } from '../time.js';

export const MIN_LEAD_MS = 15 * 60 * 1000;

export const ytEnabled = (channel) => !!(platformCfg(channel, 'youtube').youtube_upload || {}).enabled;
export const onYouTube = (post) => !!(post && post.youtube && post.youtube.video_id);

/** { key, word } for a post managed by Send to YouTube, else null. */
export function ytState(item, platform) {
  if (platform !== 'youtube' || !ytEnabled(item.channel)) return null;
  const post = item.posts && item.posts.youtube;
  if (!post) return null;
  if (post.status === 'posted') return { key: 'live', word: 'Live' };
  if (post.status === 'scheduled') return onYouTube(post) ? { key: 'on-yt', word: 'On YouTube · Scheduled' } : { key: 'manual', word: 'Scheduled' };
  if (post.status === 'planned') return { key: 'planned', word: 'Planned' };
  return null;
}

export function stateWord(item, platform) {
  const s = ytState(item, platform);
  const st = item.posts[platform].status;
  return s ? s.word : (STATUS_WORD[st] || st);
}

/** The status pill. For YouTube-managed posts it carries the state class, so Planned looks different from On YouTube. */
export function statePill(item, platform) {
  const st = item.posts[platform].status;
  const s = ytState(item, platform);
  if (!s) return `<span class="pill st-${esc(st)}">${esc(STATUS_WORD[st] || st)}</span>`;
  return `<span class="pill st-${esc(st)} yt-${s.key}">${s.key === 'on-yt' ? icon('upload', 12) : ''}${esc(s.word)}</span>`;
}

/** A small word on a chip. '' when the post has no YouTube state. */
export function stateTag(item, platform) {
  const s = ytState(item, platform);
  return s ? `<span class="chip-state yt-${s.key}">${s.key === 'on-yt' ? icon('upload', 10) : ''}${esc(s.word)}</span>` : '';
}

/** Why a planned post cannot be scheduled on YouTube right now ('' when it can). */
export function scheduleBlock(item) {
  const post = item.posts.youtube;
  if (!post.at) return 'Pick a time first.';
  if (ms(post.at) < nowMs()) return `That time has passed (${full(post.at)}). Pick a later one.`;
  if (ms(post.at) < nowMs() + MIN_LEAD_MS) return 'That time is less than 15 minutes away. Pick a later one.';
  if (item.missing || !(item.source && item.source.video)) return 'This video has no file to upload.';
  return '';
}

/** The compact "Schedule on YouTube" action for a planned post. '' for anything else. */
export function scheduleBtn(item, platform) {
  if (platform !== 'youtube' || !ytEnabled(item.channel)) return '';
  const post = item.posts.youtube;
  if (!post || post.status !== 'planned') return '';
  const why = scheduleBlock(item);
  return `<button class="btn btn-sm yt-sched ${why ? 'is-off' : ''}" data-act="yt-schedule" data-id="${esc(item.id)}" ${why ? `aria-disabled="true" data-tip="${esc(why)}"` : ''}>${icon('upload', 12)}<span>Schedule on YouTube</span></button>`;
}
