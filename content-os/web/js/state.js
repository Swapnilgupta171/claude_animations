// The last good state, the channel filter, and the helpers every view uses to read it.

import * as api from './api.js';
import { setClock, setDisplayTz } from './time.js';
import { lsGet, lsSet } from './util.js';
import { toast } from './ui/toast.js';

export const S = {
  data: null,        // { config, items, warnings, challenge, now, last_sync }
  error: null,       // set when the very first load failed
  version: 0,        // bumps whenever the data changed
  channel: lsGet('cos.channel', 'all'), // 'all' | channel id
  search: '',
  syncing: false,
  syncedAt: null,    // ms of the last successful sync or load
};

const listeners = new Set();
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach((fn) => fn());
export const notify = emit;

let sig = '';
let byId = null;
let lastErrorShown = '';

function adopt(d) {
  setDisplayTz(d.config.display_tz);
  setClock(d.now);
  S.data = d;
  S.error = null;
  S.syncedAt = d.last_sync ? Date.parse(d.last_sync) : S.syncedAt;
  byId = null;
  S.version++;
}

/** Fetch the state. Re-renders only when something visible changed. */
export async function refresh({ force = false } = {}) {
  try {
    const d = await api.getState();
    const next = JSON.stringify([d.items, d.warnings, d.challenge, d.last_sync, d.config]);
    setClock(d.now);
    lastErrorShown = '';
    if (next !== sig || force || !S.data) {
      sig = next;
      adopt(d);
      emit();
    }
  } catch (e) {
    if (!S.data) { S.error = e; emit(); } else if (lastErrorShown !== e.message) { lastErrorShown = e.message; toast(e.message, 'error'); }
  }
}

export function adoptFull(d) { // used after a sync: the reply carries the whole state
  sig = JSON.stringify([d.items, d.warnings, d.challenge, d.last_sync, d.config]);
  adopt(d);
  emit();
}

/** Merge the reply of a PATCH or tick into the state. */
export function applyReply(r) {
  if (!S.data) return;
  if (r.item) replaceItem(r.item);
  if (r.warnings) S.data.warnings = r.warnings;
  if (r.challenge) S.data.challenge = r.challenge;
  sig = '';
  S.version++;
  emit();
}

export function applyItem(item) {
  if (!S.data) return;
  replaceItem(item);
  sig = '';
  S.version++;
  emit();
}

function replaceItem(item) {
  const list = S.data.items;
  const i = list.findIndex((x) => x.id === item.id);
  if (i >= 0) list[i] = item; else list.push(item);
  byId = null;
}

// ---------- reading ----------
export const config = () => S.data.config;
export const items = () => S.data.items;
export function getItem(id) {
  if (!byId) byId = new Map(S.data.items.map((i) => [i.id, i]));
  return byId.get(id);
}
export const channels = () => Object.entries(S.data.config.channels).map(([id, c]) => ({ id, ...c }));
export const channelName = (id) => (S.data.config.channels[id] || {}).name || id;
export const channelColor = (id) => (S.data.config.channels[id] || {}).color || 'var(--faint)';
export const platformCfg = (channel, platform) => ((S.data.config.channels[channel] || {}).platforms || {})[platform] || {};
export const platformLabel = (channel, platform) => platformCfg(channel, platform).label || platform;
export const platformTz = (channel, platform) => platformCfg(channel, platform).tz || S.data.config.display_tz;
export const chOk = (channel) => S.channel === 'all' || S.channel === channel;

export function setChannel(id) {
  S.channel = id;
  lsSet('cos.channel', id);
  emit();
}

export const STATUS_WORD = { making: 'Making', ready: 'Ready', planned: 'Planned', scheduled: 'Scheduled', posted: 'Posted', skipped: 'Skipped' };

/** The posts of an item as [platform, post] pairs in config order. */
export function postsOf(item) {
  const order = Object.keys(((S.data.config.channels[item.channel] || {}).platforms) || {});
  return Object.entries(item.posts || {}).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
}

/** Warnings that apply under the channel filter. Group warnings carry no item; they match on the channel name. */
export function visibleWarnings() {
  const all = S.data.warnings || [];
  if (S.channel === 'all') return all;
  const name = channelName(S.channel);
  const other = channels().filter((c) => c.id !== S.channel).map((c) => c.name);
  return all.filter((w) => {
    if (w.items && w.items.length) return w.items.some((id) => (getItem(id) || {}).channel === S.channel);
    if (w.message.includes(name)) return true;
    return !other.some((n) => w.message.includes(n));
  });
}
