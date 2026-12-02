// Posters and the small emoji markers used across the app.
// A poster is always the real picture: the cover, else a frame from the video (GET /media/<id>/poster does both,
// and answers a designed placeholder when neither works). Sample mode and a broken image get the same designed
// placeholder in HTML, so the page never shows a grey box.

import { esc, enc } from '../util.js';
import { hasMedia } from '../api.js';

export const EMOJI = {
  ch: { 'felt-sense': '🌸', 'next-word': '👁️' },
  pf: { instagram: '📸', instagram_trial: '🧪', youtube: '▶️' },
  st: { making: '🛠️', ready: '🎞️', planned: '📝', scheduled: '⏰', posted: '✅', skipped: '💤', live: '🟢', 'on-yt': '⏰' },
  streak: '🔥', best: '🏆', posted: '🎬', milestone: '🎯', today: '📍', warn: '⚠️', error: '⛔', info: '💡', party: '🎉',
};

/** An emoji that is decoration next to a word: hidden from screen readers. */
export const em = (e, cls = '') => (e ? `<span class="em ${cls}" aria-hidden="true">${e}</span>` : '');
export const chEm = (ch) => em(EMOJI.ch[ch] || '🎬');
export const pfEm = (pf) => em(EMOJI.pf[pf] || '📺');

export const posterUrl = (item) => {
  const s = item.source || {};
  return `/media/${enc(item.id)}/poster?v=${enc(`${s.cover || ''}|${s.video || ''}|${item.duration_s || ''}`)}`;
};

function phInner(item, withTitle) {
  const t = String(item.title || '').replace(/#shorts/gi, '').trim();
  return `<span class="ph-tag">${item.channel === 'next-word' ? 'NEXT WORD' : item.channel === 'felt-sense' ? 'FELT SENSE' : 'VIDEO'}</span>${withTitle ? `<span class="ph-title">${esc(t)}</span>` : ''}`;
}

/**
 * opts.size: 'xs' | 'sm' | 'md' | 'lg' (only changes the placeholder's text); opts.fill: fill the parent box
 * (object-fit cover) instead of keeping 9:16; opts.cls: extra classes.
 */
export function poster(item, { size = 'sm', fill = false, cls = '', eager = false } = {}) {
  const wide = item.kind === 'long';
  const ch = esc(item.channel || 'x');
  const base = `poster ch-${ch} ${wide ? 'is-wide' : ''} ${fill ? 'is-fill' : ''} pz-${size} ${cls}`;
  const withTitle = size !== 'xs';
  if (!hasMedia) return `<span class="${base} is-ph" aria-hidden="true">${phInner(item, withTitle)}</span>`;
  return `<span class="${base}" aria-hidden="true" data-ph-title="${withTitle ? 1 : 0}"><img src="${esc(posterUrl(item))}" alt="" ${eager ? '' : 'loading="lazy"'} decoding="async"></span>`;
}

// A failed image becomes the designed placeholder (error events do not bubble, so capture on the document).
document.addEventListener('error', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLImageElement)) return;
  const holder = t.closest('.poster');
  if (!holder) return;
  holder.classList.add('is-ph');
  const fake = { channel: (holder.className.match(/ch-([\w-]+)/) || [])[1], title: holder.closest('[data-title]')?.dataset.title || '' };
  t.remove();
  holder.insertAdjacentHTML('beforeend', phInner(fake, holder.dataset.phTitle === '1'));
}, true);
