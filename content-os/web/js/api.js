// One function per route in production.md section 7. Errors carry the server's own sentence.
// With ?sample=1 nothing is sent to the server: the state comes from web/dev/sample-state.json and
// every write is applied to that in-memory copy only (development aid).

import { enc } from './util.js';
import { slotsFor, nowMs, ms, isoIn, displayTz, todayYmd, addDays } from './time.js';

export const sample = new URLSearchParams(location.search).get('sample') === '1';

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data || null;
  }
}

async function req(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the Content OS server. Is start.bat still running?', 0);
  }
  let data = null;
  try { data = await res.json(); } catch { /* not JSON */ }
  if (!res.ok) throw new ApiError((data && data.error) || `The server answered with an error (${res.status}).`, res.status, data);
  return data;
}

// ---------- sample mode ----------
let SAMPLE = null;
async function sampleState() {
  if (!SAMPLE) {
    const r = await fetch('dev/sample-state.json');
    if (!r.ok) throw new ApiError('web/dev/sample-state.json could not be loaded.', r.status);
    SAMPLE = await r.json();
  }
  return SAMPLE;
}
const clone = (x) => JSON.parse(JSON.stringify(x));
const sampleItem = (id) => {
  const it = SAMPLE.items.find((i) => i.id === id);
  if (!it) throw new ApiError('That video is not in the ledger.', 404);
  return it;
};
const samplePost = (id, p) => {
  const it = sampleItem(id);
  if (!it.posts[p]) throw new ApiError(`That video has no ${p} post.`, 404);
  return [it, it.posts[p]];
};
function sampleFree(it, platform, count) {
  const pf = SAMPLE.config.channels[it.channel].platforms[platform];
  const slots = slotsFor(SAMPLE.config, SAMPLE.items, addDays(todayYmd(), -1), 60)
    .filter((s) => s.channel === it.channel && s.platform === platform && s.kind === it.kind && !s.item_id && ms(s.at) > nowMs());
  void pf;
  return slots.slice(0, count).map((s) => s.at);
}
function sampleReply(it) {
  return { item: clone(it), warnings: clone(SAMPLE.warnings), challenge: clone(SAMPLE.challenge), write_back_warning: null };
}
const SAMPLE_COPY = (it, platform) => {
  const body = 'This is sample text so the card can be checked without the engines.\n\nA second paragraph, to see how long text is clipped after eight lines.\n\nOne more paragraph.\n\nAnd another line of text.\n\nAnd another.\n\nAnd another.\n\nThe last line.';
  if (it.channel === 'next-word') {
    return { fields: [{ key: 'title', label: 'Title', text: it.title }, { key: 'description', label: 'Description', text: body }, { key: 'pinned_comment', label: 'Pinned comment', text: 'Which rule would you break first?' }, { key: 'related_video', label: 'Related video', text: 'https://youtu.be/sample' }], reference: null, problem: null };
  }
  const f = [{ key: 'title', label: 'Title', text: it.title }, { key: platform === 'instagram' ? 'caption' : 'description', label: platform === 'instagram' ? 'Caption' : 'Description', text: body }];
  return { fields: f, reference: 'Sources:\n- A sample source line (not copied)', problem: null };
};

const SAMPLE_JOBS = {};
const SAMPLE_STATS = { runs: [] };
const sampleApi = {
  async getState() { return clone(await sampleState()); },
  async sync() { const s = await sampleState(); return { added: [], changed: [], missing: [], skipped: [], state: clone(s) }; },
  async patchPost(id, p, body) {
    await sampleState();
    const [it, post] = samplePost(id, p);
    for (const k of ['status', 'at', 'url', 'notes', 'checks', 'posted_at']) if (k in body) post[k] = body[k];
    if ('at' in body && !('status' in body)) {
      if (post.at && post.status === 'ready') post.status = 'planned';
      if (!post.at && post.status === 'planned') post.status = 'ready';
    }
    if (body.status === 'ready') post.at = null;
    if (post.status === 'posted' && !post.posted_at) post.posted_at = isoIn(nowMs(), displayTz());
    if (post.status !== 'posted' && !('posted_at' in body)) post.posted_at = null;
    post.confirmed = true;
    return sampleReply(it);
  },
  async tick(id, p, body) {
    await sampleState();
    const [it, post] = samplePost(id, p);
    const { box, on, at, manual } = body;
    if (box === 'scheduled' && on) {
      const ycfg = (SAMPLE.config.channels[it.channel].platforms.youtube || {}).youtube_upload || {};
      if (p === 'youtube' && ycfg.enabled && !manual && !['scheduled', 'posted'].includes(post.status) && !(post.youtube && post.youtube.video_id)) {
        throw new ApiError('Scheduled needs an upload. Use Schedule on YouTube.', 400, { needs_upload: true, connected: true, reschedule: false });
      }
      if (at) post.at = at;
      if (!post.at) {
        const free = sampleFree(it, p, 1);
        throw new ApiError('Pick a time for this post first.', 400, { error: 'Pick a time for this post first.', needs_time: true, suggested_at: free[0] || null });
      }
      post.status = 'scheduled';
    } else if (box === 'posted' && on) {
      if (at) post.at = at;
      post.status = 'posted';
      post.posted_at = post.at && ms(post.at) <= nowMs() ? post.at : isoIn(nowMs(), displayTz());
    } else if (box === 'posted') {
      post.status = 'scheduled';
      post.posted_at = null;
    } else {
      post.status = post.at ? 'planned' : 'ready';
    }
    post.confirmed = true;
    return sampleReply(it);
  },
  async stats(id, p, row) {
    await sampleState();
    const [it, post] = samplePost(id, p);
    (post.stats = post.stats || []).push({ taken_at: isoIn(nowMs(), displayTz()), ...row });
    return { item: clone(it) };
  },
  async patchItem(id, body) { await sampleState(); const it = sampleItem(id); if ('notes' in body) it.notes = body.notes; return { item: clone(it) }; },
  async copy(id, p) { await sampleState(); return SAMPLE_COPY(sampleItem(id), p); },
  async ytStatus() {
    const s = await sampleState();
    const out = {};
    for (const [id, c] of Object.entries(s.config.channels)) {
      const on = !!((c.platforms.youtube || {}).youtube_upload || {}).enabled;
      out[id] = { enabled: on, has_client_secret: true, connected: on, channel_title: on ? `${c.name} (sample channel)` : null, needs_reconnect: false, can_update: on };
    }
    return { channels: out };
  },
  async ytSend(id) {
    await sampleState();
    const [, post] = samplePost(id, 'youtube');
    if (!post.at) throw new ApiError('Pick a time for this post first.', 400, { needs_time: true });
    SAMPLE_JOBS[id] = { state: 'uploading', sent: 0, total: 100, message: 'Uploading to YouTube.' };
    return { progress: clone(SAMPLE_JOBS[id]) };
  },
  async ytProgress(id) {
    const j = SAMPLE_JOBS[id];
    if (!j) return { progress: { state: 'idle' } };
    if (j.state === 'uploading') {
      j.sent += 34;
      if (j.sent >= 100) {
        j.state = 'done';
        const [, post] = samplePost(id, 'youtube');
        post.youtube = { video_id: 'sample123', uploaded_at: isoIn(nowMs(), displayTz()), publish_at: post.at, channel_title: 'Sample channel' };
        post.url = 'https://youtu.be/sample123';
        post.status = 'scheduled';
        post.confirmed = true;
      }
    }
    return { progress: clone(j) };
  },
  async ytPreview(id) {
    await sampleState();
    const [it, post] = samplePost(id, 'youtube');
    const problems = [];
    if (!post.at) problems.push({ code: 'no_time', message: 'This post has no time yet. Pick a time first.' });
    else if (ms(post.at) < nowMs() + 15 * 60000) problems.push({ code: 'too_soon', message: 'That time is less than 15 minutes away. YouTube needs a later time to schedule.' });
    return { channel_title: `${SAMPLE.config.channels[it.channel].name} (sample channel)`, connected: true, can_update: true, title: it.title,
      description: SAMPLE_COPY(it, 'youtube').fields[1].text, at: post.at, publish_at: post.at, on_youtube: !!(post.youtube && post.youtube.video_id),
      video_id: post.youtube ? post.youtube.video_id : null, cover_uploaded: false, problems, can_send: !problems.length };
  },
  async ytMove(id, body) {
    await sampleState();
    const [it, post] = samplePost(id, 'youtube');
    post.at = body.at;
    if (post.status !== 'scheduled' && body.schedule) post.status = 'scheduled';
    post.youtube = { ...(post.youtube || {}), publish_at: body.at };
    return sampleReply(it);
  },
  async ytUnschedule(id) {
    await sampleState();
    const [it, post] = samplePost(id, 'youtube');
    post.status = post.at ? 'planned' : 'ready';
    post.youtube = { ...(post.youtube || {}), publish_at: null };
    return sampleReply(it);
  },
  async statsStatus() {
    await sampleState();
    const last = SAMPLE_STATS.runs[SAMPLE_STATS.runs.length - 1] || null;
    const next = last ? Math.max(nowMs(), ms(last) + 6 * 3600000) : nowMs();
    return { last_run: last, next_at: isoIn(next, displayTz()), allowed: next <= nowMs(), per_day: 2, gap_hours: 6, channels: ['next-word'] };
  },
  async statsRefresh() {
    const st = await sampleApi.statsStatus();
    if (!st.allowed) return { ran: false, updated: 0, errors: [], next_at: st.next_at, message: `Numbers refresh at most ${st.per_day} times a day, ${st.gap_hours} hours apart. Next refresh from ${st.next_at.slice(11, 16)} IST.`, status: st };
    let n = 0;
    for (const it of SAMPLE.items) {
      const post = it.posts.youtube;
      if (!post || post.status !== 'posted' || !(post.youtube && post.youtube.video_id)) continue;
      const rows = post.stats || (post.stats = []);
      const last = rows[rows.length - 1] || { views: 0, likes: 0, comments: 0 };
      rows.push({ views: (last.views || 0) + 137, likes: (last.likes || 0) + 9, comments: (last.comments || 0) + 1, taken_at: isoIn(nowMs(), displayTz()), by: 'youtube' });
      n++;
    }
    SAMPLE_STATS.runs.push(isoIn(nowMs(), displayTz()));
    return { ran: true, updated: n, errors: [], message: `Numbers refreshed for ${n} videos.`, status: await sampleApi.statsStatus(), state: clone(SAMPLE) };
  },
  async ytCheck() { return { summary: { matched: 0, updated: 0, warnings: 0 }, write_back_warnings: [], state: clone(await sampleState()) }; },
  async ytDisconnect() { return { channels: (await sampleApi.ytStatus()).channels }; },
  async open() { return { ok: true }; },
  async slots(from, days) { const s = await sampleState(); return { slots: slotsFor(s.config, s.items, from, days) }; },
  async freeSlots(id, p, count) { await sampleState(); return { slots: sampleFree(sampleItem(id), p, count) }; },
};

// ---------- live server ----------
const liveApi = {
  getState: () => req('GET', '/api/state'),
  sync: () => req('POST', '/api/sync'),
  patchPost: (id, p, body) => req('PATCH', `/api/items/${enc(id)}/posts/${enc(p)}`, body),
  tick: (id, p, body) => req('POST', `/api/items/${enc(id)}/posts/${enc(p)}/tick`, body),
  stats: (id, p, row) => req('POST', `/api/items/${enc(id)}/posts/${enc(p)}/stats`, row),
  patchItem: (id, body) => req('PATCH', `/api/items/${enc(id)}`, body),
  copy: (id, p) => req('GET', `/api/items/${enc(id)}/copy?platform=${enc(p)}`),
  open: (id, what) => req('POST', `/api/items/${enc(id)}/open`, { what }),
  slots: (from, days) => req('GET', `/api/slots?from=${enc(from)}&days=${days}`),
  freeSlots: (id, p, count = 12) => req('GET', `/api/free-slots?item=${enc(id)}&platform=${enc(p)}&count=${count}`),
  ytStatus: () => req('GET', '/api/youtube/status'),
  ytSend: (id, body) => req('POST', `/api/items/${enc(id)}/posts/youtube/send`, body),
  ytProgress: (id) => req('GET', `/api/items/${enc(id)}/posts/youtube/send`),
  ytDisconnect: (channel) => req('POST', '/api/youtube/disconnect', { channel }),
  ytPreview: (id) => req('GET', `/api/items/${enc(id)}/posts/youtube/preview`),
  ytMove: (id, body) => req('POST', `/api/items/${enc(id)}/posts/youtube/move`, body),
  ytUnschedule: (id) => req('POST', `/api/items/${enc(id)}/posts/youtube/unschedule`, {}),
  ytCheck: () => req('POST', '/api/youtube/check', {}),
  statsStatus: () => req('GET', '/api/stats/status'),
  igPreview: (id, p) => req('GET', `/api/items/${enc(id)}/posts/${enc(p)}/instagram/preview`),
  igPublish: (id, p, body) => req('POST', `/api/items/${enc(id)}/posts/${enc(p)}/instagram/publish`, body),
  igProgress: (id, p) => req('GET', `/api/items/${enc(id)}/posts/${enc(p)}/instagram/publish`),
  igSchedule: (id, p, body) => req('POST', `/api/items/${enc(id)}/posts/${enc(p)}/instagram/schedule`, body),
  igUnschedule: (id, p) => req('POST', `/api/items/${enc(id)}/posts/${enc(p)}/instagram/unschedule`, {}),
  igClearCheck: (id, p) => req('POST', `/api/items/${enc(id)}/posts/${enc(p)}/instagram/clear-check`, {}),
  statsRefresh: () => req('POST', '/api/stats/refresh', {}),
};

const impl = sample ? sampleApi : liveApi;

export const getState = () => impl.getState();
export const sync = () => impl.sync();
export const patchPost = (id, p, body) => impl.patchPost(id, p, body);
export const tick = (id, p, box, on, at, manual) => impl.tick(id, p, { box, on, ...(at ? { at } : {}), ...(manual ? { manual: true } : {}) });
export const addStats = (id, p, row) => impl.stats(id, p, row);
export const patchItem = (id, body) => impl.patchItem(id, body);
export const getCopy = (id, p) => impl.copy(id, p);
export const openPath = (id, what) => impl.open(id, what);
export const getSlots = (from, days) => impl.slots(from, days);
export const getFreeSlots = (id, p, count) => impl.freeSlots(id, p, count);
export const ytStatus = () => impl.ytStatus();
export const ytSend = (id, body) => impl.ytSend(id, body);
export const ytProgress = (id) => impl.ytProgress(id);
export const ytDisconnect = (channel) => impl.ytDisconnect(channel);
export const ytPreview = (id) => impl.ytPreview(id);
export const ytMove = (id, body) => impl.ytMove(id, body);
export const ytUnschedule = (id) => impl.ytUnschedule(id);
export const ytCheck = () => impl.ytCheck();
export const statsStatus = () => impl.statsStatus();
export const statsRefresh = () => impl.statsRefresh();
const noSample = () => Promise.reject(new ApiError('Instagram posting is not available in sample mode.', 400));
const igLive = (fn) => (sample ? noSample : fn);
export const igPreview = igLive((id, p) => liveApi.igPreview(id, p));
export const igPublish = igLive((id, p, body) => liveApi.igPublish(id, p, body));
export const igProgress = igLive((id, p) => liveApi.igProgress(id, p));
export const igSchedule = igLive((id, p, body) => liveApi.igSchedule(id, p, body));
export const igUnschedule = igLive((id, p) => liveApi.igUnschedule(id, p));
export const igClearCheck = igLive((id, p) => liveApi.igClearCheck(id, p));
export const hasMedia = !sample; // sample items have no files on disk
export const mediaUrl = (id, which) => `/media/${enc(id)}/${which}`;
/** Insights for one channel (Phase 3). Sample mode has no numbers to score: it answers null. */
export const getInsights = (q) => (sample ? Promise.resolve(null) : req('GET', `/api/insights?${new URLSearchParams(q)}`));
// ---------- Telegram: send a day's reels to the owner's phone ----------
const tgLive = (fn) => (...a) => (sample ? Promise.reject(new ApiError('Telegram is not available in sample mode.', 0)) : fn(...a));
export const tgStatus = tgLive(() => req('GET', '/api/telegram/status'));
export const tgToken = tgLive((token) => req('POST', '/api/telegram/token', { token }));
export const tgLink = tgLive(() => req('POST', '/api/telegram/link', {}));
export const tgDisconnect = tgLive(() => req('POST', '/api/telegram/disconnect', {}));
export const tgDay = tgLive((date) => req('GET', `/api/telegram/day?date=${enc(date)}`));
export const tgSend = tgLive((date, cancelAuto) => req('POST', '/api/telegram/send', { date, cancel_auto: !!cancelAuto }));
export const tgJob = tgLive(() => req('GET', '/api/telegram/job'));
