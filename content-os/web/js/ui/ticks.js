// Small shared pieces: thumbnails, status pills and badges, channel dots.
// (The Scheduled / Posted tick boxes were replaced by the status control in ui/status.js.)

import { esc } from '../util.js';
import { STATUS_WORD } from '../state.js';
import { poster, EMOJI, em } from './poster.js';

/** A small poster thumbnail (picker rows, lists). */
export function thumb(item, cls = '') {
  return `<span class="thumb ${item.kind === 'long' ? 'is-wide' : ''} ${cls}">${poster(item, { size: 'xs', fill: true })}</span>`;
}

export const pill = (status) => `<span class="pill st-${esc(status)}">${em(EMOJI.st[status])}${esc(STATUS_WORD[status] || status)}</span>`;
export const badge = (status) => `<span class="badge st-${esc(status)}"><i></i>${esc(STATUS_WORD[status] || status)}</span>`;
export const dot = (status) => `<i class="sdot st-${esc(status)}" title="${esc(STATUS_WORD[status] || status)}"></i>`;

export const chDot = (color) => `<i class="chdot" style="--ch:${esc(color)}"></i>`;
